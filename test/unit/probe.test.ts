// The uptime probe runs in public GitHub Actions logs. With PROBE_SLUGS (a secret) it must never
// print a slug, even when every page fails: GitHub masks a secret only where its whole value appears.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { AddressInfo } from 'node:net';

const probe = fileURLToPath(new URL('../../scripts/probe.mjs', import.meta.url));

test('a failing probe in PROBE_SLUGS mode reports pages by position, never by slug', async () => {
  const server = createServer((req, res) => {
    res.writeHead(503, { 'content-type': 'text/plain' });
    res.end(`unavailable ${req.url}`);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  try {
    const result = await new Promise<{ code: number | null; out: string }>((resolve) => {
      const child = spawn(process.execPath, [probe], {
        env: { ...process.env, PUBLIC_ORIGIN: `http://127.0.0.1:${port}`, PROBE_SLUGS: 'secret-alpha-plumbing, secret-beta-drains' },
      });
      let out = '';
      child.stdout.on('data', (d) => (out += d));
      child.stderr.on('data', (d) => (out += d));
      child.on('close', (code) => resolve({ code, out }));
    });
    assert.equal(result.code, 1, result.out);
    assert.doesNotMatch(result.out, /secret-alpha|secret-beta/);
    assert.match(result.out, /page 1 of 2: status 503/);
    assert.match(result.out, /page 2 of 2: status 503/);
  } finally {
    server.close();
  }
});
