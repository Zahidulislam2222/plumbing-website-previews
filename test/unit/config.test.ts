// Regression checks for the configuration boundary (Rule 12) and the deploy templates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import site from '../../config/site.json' with { type: 'json' };
import operations from '../../config/operations.json' with { type: 'json' };

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = (...p: string[]) => readFileSync(join(root, ...p), 'utf8');
const codeFiles = [
  ...readdirSync(join(root, 'src', 'components')).map((f) => join('src', 'components', f)),
  'src/App.tsx',
  'src/main.tsx',
  'src/config/business.ts',
  'scripts/build-pages.mjs',
  'scripts/serve-dist.mjs',
  'scripts/stage-release.mjs',
];

test('no colour literals in components or the page shell: colours come from theme tokens', () => {
  for (const file of readdirSync(join(root, 'src', 'components'))) {
    assert.doesNotMatch(read('src', 'components', file), /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b(?![\w-])|rgba?\(/i, file);
  }
  assert.doesNotMatch(read('index.html'), /#[0-9a-f]{3,6}\b/i, 'index.html');
  assert.equal('theme' in site, false, 'colours have one owner: the @theme block in src/index.css');
});

test('no site URLs, phone numbers or WhatsApp links hardcoded in code', () => {
  for (const file of codeFiles) {
    const source = read(file);
    assert.doesNotMatch(source, /zahidul-islam\.com/, `${file}: site URL belongs in config/site.json`);
    assert.doesNotMatch(source, /\+?1[\s-]?876[\s-]?\d{3}/, `${file}: phone numbers belong in businesses.json`);
    assert.doesNotMatch(source, /wa\.me/, `${file}: build message links with src/lib/contact.ts`);
    assert.doesNotMatch(source, /maps\.google|google\.com\/maps/, `${file}: map URLs belong in config/site.json`);
  }
});

test('the AI Studio leftovers are gone', () => {
  assert.doesNotMatch(read('.env.example'), /GEMINI|APP_URL/);
  assert.doesNotMatch(read('README.md'), /AI Studio|GEMINI/i);
  assert.doesNotMatch(read('index.html'), /fonts\.googleapis/);
});

test('every variable the code reads is documented in .env.example', () => {
  const example = read('.env.example');
  const used = new Set<string>();
  for (const file of [...codeFiles, 'test/e2e/helpers.mjs', 'deploy/compose.yaml']) {
    for (const m of read(file).matchAll(/process\.env\.([A-Z_]+)|\$\{([A-Z_]+):/g)) used.add(m[1] ?? m[2]);
  }
  for (const name of used) assert.match(example, new RegExp(`^${name}=`, 'm'), `${name} missing from .env.example`);
});

test('the Caddy template renders the site file for the public host', () => {
  const rendered = read('deploy', 'plumbing.caddy.template')
    .replace('%%PUBLIC_HOST%%', new URL(site.publicOrigin).host)
    .replace('%%HTTP_PORT%%', '18000');
  assert.equal(rendered, 'plumbing.mehzsolution.com {\n    encode zstd gzip\n    reverse_proxy 127.0.0.1:18000\n    log\n}\n');
  // The origin rate limit comes from config/operations.json, not from literals in the template.
  const nginx = read('deploy', 'nginx.conf.template');
  assert.doesNotMatch(nginx, /rate=\d|burst=\d/);
  const nginxRendered = nginx
    .split('%%ORIGIN_RATE%%').join(String(operations.origin.rateLimitPerSecond))
    .split('%%ORIGIN_BURST%%').join(String(operations.origin.rateLimitBurst));
  assert.match(nginxRendered, new RegExp(`rate=${operations.origin.rateLimitPerSecond}r/s;`));
  assert.match(nginxRendered, new RegExp(`burst=${operations.origin.rateLimitBurst} nodelay;`));
  assert.doesNotMatch(nginxRendered, /%%[A-Z_]+%%/);
});

test('the CSP allows no third-party fonts or images', () => {
  const csp = read('deploy', 'nginx.conf.template').match(/Content-Security-Policy "([^"]+)"/)![1];
  assert.match(csp, /font-src 'self';/);
  assert.match(csp, /img-src 'self' data:;/);
  assert.doesNotMatch(csp, /googleapis|gstatic|unsplash/);
  assert.match(csp, /frame-ancestors 'none'/);
});
