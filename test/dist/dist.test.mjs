// Checks the built output in dist/ (run after `npm run build`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { businessData as data, buildDateString } from '../../scripts/business-data.mjs';
import site from '../../config/site.json' with { type: 'json' };
import { isExpired } from '../../src/lib/validate.ts';
import { findBannedClaims } from '../claims.mjs';

const dist = fileURLToPath(new URL('../../dist', import.meta.url));
const read = (...p) => readFileSync(join(dist, ...p), 'utf8');
// Same "today" as the build, so a preview that expired is expected to be missing, not broken.
const today = new Date(`${buildDateString()}T00:00:00Z`);
const live = data.businesses.filter((b) => !isExpired(b.publishedOn, today, site.preview.maxAgeDays));
const expired = data.businesses.filter((b) => !live.includes(b));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bundles = () => readdirSync(join(dist, 'assets')).filter((f) => f.endsWith('.js'));

test('every live business has its own page with its own title, URL and preview notice', () => {
  assert.ok(live.length > 0, 'at least one preview is live');
  for (const b of live) {
    const html = read(b.slug, 'index.html');
    const name = escapeRe(b.name).replace(/'/g, "(?:'|&#39;)").replace(/&/g, '&amp;');
    assert.match(html, new RegExp(`<title>Preview: ${name} \\|`), b.slug);
    assert.match(html, /<meta property="og:description" content="Website preview for /, b.slug);
    assert.ok(html.includes(`content="${site.publicOrigin}/${b.slug}"`) || process.env.PUBLIC_ORIGIN, b.slug);
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
    assert.doesNotMatch(html, /%%[A-Z_]+%%/);
    assert.match(html, new RegExp(`href="tel:\\${b.phone}"`), `${b.slug} noscript call link`);
    assert.match(html, /<noscript>[\s\S]*website preview[\s\S]*<\/noscript>/, `${b.slug} noscript preview notice`);
  }
  for (const b of expired) assert.equal(existsSync(join(dist, b.slug)), false, `${b.slug} expired`);
});

test('each page carries only its own business; the shared bundle carries none', () => {
  for (const b of live) {
    const block = read(b.slug, 'index.html').match(/<script type="application\/json" id="page-data">([^<]*)<\/script>/);
    assert.ok(block, `${b.slug} has a page-data block`);
    const page = JSON.parse(block[1]);
    assert.equal(page.business.slug, b.slug);
    assert.equal(page.business.phone, b.phone);
    for (const other of data.businesses.filter((o) => o.slug !== b.slug)) {
      assert.ok(!block[1].includes(other.phone), `${b.slug} page leaks ${other.slug}`);
    }
  }
  for (const file of bundles()) {
    const js = read('assets', file);
    for (const b of data.businesses) {
      assert.ok(!js.includes(b.phone) && !js.includes(b.slug), `${file} contains ${b.slug}`);
    }
    // Tooling and server settings (config/operations.json) never reach the pages' code.
    assert.doesNotMatch(js, /rateLimitPerSecond|timeoutMs|devPort/, `${file} contains operations settings`);
  }
});

test('the home page explains the service and lists no business; the 404 page and favicon exist', () => {
  const home = read('index.html');
  assert.match(home, /<title>[^<]+<\/title>/);
  assert.match(home, /<meta name="robots" content="noindex, nofollow">/);
  assert.doesNotMatch(home, /<script/);
  for (const b of data.businesses) assert.ok(!home.includes(b.slug) && !home.includes(b.phone) && !home.includes(b.name), `home lists ${b.slug}`);
  assert.match(read('404.html'), /Page not found/);
  assert.match(read('favicon.svg'), /^<svg /);
});

test('the built pages and bundles reference no third-party fonts or images', () => {
  const files = [...live.map((b) => join(b.slug, 'index.html')), ...bundles().map((f) => join('assets', f)), '404.html', 'index.html'];
  for (const f of files) assert.doesNotMatch(read(f), /fonts\.googleapis|fonts\.gstatic|images\.unsplash/, f);
});

test('the built HTML (titles, link previews, no-JS text, page data) contains no banned claim', () => {
  // The rendered page text is checked with the same rules in the browser tests (test/e2e).
  for (const b of live) assert.deepEqual(findBannedClaims(read(b.slug, 'index.html')), [], b.slug);
  assert.deepEqual(findBannedClaims(read('404.html')), []);
  assert.deepEqual(findBannedClaims(read('index.html')), []);
});
