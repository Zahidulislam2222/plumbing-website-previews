// Shared setup for browser tests: serves dist/ with scripts/serve-dist.mjs on a free port and
// launches an installed Chrome/Chromium through playwright-core (which downloads nothing).
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);

export const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

export function chromePath() {
  const candidates = [process.env.CHROME_PATH, chromium.executablePath()].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error('No Chrome found. Set CHROME_PATH (see .env.example).');
  return found;
}

export async function startServer() {
  const child = spawn(process.execPath, ['scripts/serve-dist.mjs'], {
    cwd: root,
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const origin = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('serve-dist did not start')), 10_000);
    child.stdout.on('data', (chunk) => {
      const match = String(chunk).match(/http:\/\/127\.0\.0\.1:(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve(`http://127.0.0.1:${match[1]}`);
      }
    });
    child.on('exit', (code) => reject(new Error(`serve-dist exited with ${code}`)));
  });
  return { origin, stop: () => child.kill() };
}

export async function launchBrowser() {
  return chromium.launch({ executablePath: chromePath(), headless: true });
}

/** Records console errors, CSP violations and requests that leave the local server. */
export function watchPage(page, origin) {
  const report = { errors: [], external: [], hero3d: false };
  page.on('console', (msg) => {
    if (msg.type() === 'error') report.errors.push(msg.text());
  });
  page.on('pageerror', (err) => report.errors.push(err.message));
  page.on('request', (req) => {
    const url = req.url();
    if (/\/assets\/Hero3D-/.test(url)) report.hero3d = true;
    if (!url.startsWith(origin) && !url.startsWith('data:')) report.external.push(url);
  });
  return report;
}

export async function runAxe(page) {
  await page.evaluate(AXE_SOURCE);
  return page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    const result = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return result.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  });
}
