// Read-only check of the live site: every business page answers 200 with its own title and the
// security headers, the root serves the home page (listing no business), unknown paths 404 and
// /favicon.svg is served. Business pages come from PROBE_SLUGS when it is set (comma-separated,
// e.g. a GitHub Actions secret), otherwise from the private list when present. In PROBE_SLUGS
// mode the output never names a slug: pages are reported as "page N of M", because public CI logs
// hide a secret only where its whole value appears. Without either source, only the site-wide
// checks run, and the output says so.
// Exit code 1 on any failure, so it can drive an alert (see .github/workflows/uptime.yml).
// Usage: npm run probe            (PUBLIC_ORIGIN overrides config/site.json publicOrigin)
import site from '../config/site.json' with { type: 'json' };
import operations from '../config/operations.json' with { type: 'json' };
import { businessData, BUSINESS_DATA_SOURCE } from './business-data.mjs';
import { isExpired } from '../src/lib/validate.ts';
import content from '../src/content/site.json' with { type: 'json' };

const origin = process.env.PUBLIC_ORIGIN ?? site.publicOrigin;
const TIMEOUT_MS = operations.probe.timeoutMs;
// Cloudflare's browser-integrity check rejects some non-browser user agents.
const headers = { 'User-Agent': 'Mozilla/5.0 (compatible; plumbing-preview-probe)' };
const today = new Date();
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

async function get(path, redirect = 'manual') {
  return fetch(`${origin}${path}`, { headers, redirect, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

// With PROBE_SLUGS only the slug is known: the title check then looks for the fixed start of the
// title template ("Preview: ") and the page's own data block for that slug.
const slugsOnly = (process.env.PROBE_SLUGS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const secretSlugs = slugsOnly.length > 0;
const businesses = secretSlugs
  ? slugsOnly.map((slug) => ({ slug, name: null, phone: null, publishedOn: null }))
  : BUSINESS_DATA_SOURCE === 'private'
    ? businessData.businesses
    : [];
// How a page is named in messages, and error text with any slug replaced by that name.
const labels = new Map(businesses.map((b, i) => [b, secretSlugs ? `page ${i + 1} of ${businesses.length}` : b.slug]));
const redact = (text) => {
  let out = String(text);
  if (secretSlugs) for (const b of businesses) out = out.split(b.slug).join(labels.get(b));
  return out;
};
for (const b of businesses) {
  const label = labels.get(b);
  const expired = b.publishedOn !== null && isExpired(b.publishedOn, today, site.preview.maxAgeDays);
  try {
    const res = await get(`/${b.slug}`);
    if (expired) {
      check(res.status === 404, `${label}: expired preview should be 404, got ${res.status}`);
      continue;
    }
    const html = await res.text();
    check(res.status === 200, `${label}: status ${res.status}`);
    if (b.name === null) {
      // Slug only: the fixed start of the title template, and this page's own data block.
      const fixedStart = content.page.title.slice(0, content.page.title.indexOf('{name}'));
      check(html.includes(`<title>${fixedStart}`), `${label}: title missing`);
      check(html.includes(`"slug":"${b.slug}"`), `${label}: page data missing`);
    } else {
      // The title starts from the copy template up to {name}, e.g. "Preview: <name> |".
      const titleStart = content.page.title.slice(0, content.page.title.indexOf('{name}') + '{name}'.length).replace('{name}', b.name);
      const escaped = titleStart.replace(/&/g, '&amp;').replace(/'/g, '&#39;');
      check(html.includes(`<title>${escaped}`) || html.includes(`<title>${titleStart.replace(/&/g, '&amp;')}`), `${label}: title missing`);
    }
    check(/noindex/.test(res.headers.get('x-robots-tag') ?? ''), `${label}: X-Robots-Tag missing`);
    check(/default-src 'none'/.test(res.headers.get('content-security-policy') ?? ''), `${label}: CSP missing`);
    check(/max-age=/.test(res.headers.get('strict-transport-security') ?? ''), `${label}: HSTS missing`);
  } catch (error) {
    failures.push(`${label}: ${redact(error.message)}`);
  }
}

try {
  const root = await get('/');
  const rootHtml = await root.text();
  check(root.status === 200 && rootHtml.includes(`<title>${content.home.title}</title>`), `/: expected the home page, got ${root.status}`);
  check(/noindex/.test(root.headers.get('x-robots-tag') ?? ''), '/: X-Robots-Tag missing');
  // The home page must never list the businesses.
  for (const b of businesses) check(!rootHtml.includes(b.slug) && (b.phone === null || !rootHtml.includes(b.phone)), `/: lists ${labels.get(b)}`);
  check((await get('/no-such-plumber')).status === 404, 'unknown path: expected 404');
  const favicon = await get('/favicon.svg');
  check(favicon.status === 200, 'favicon: expected 200');
  check(/default-src 'none'/.test(favicon.headers.get('content-security-policy') ?? ''), 'favicon: CSP missing');
  check(/max-age=/.test(favicon.headers.get('strict-transport-security') ?? ''), 'favicon: HSTS missing');
} catch (error) {
  failures.push(`site: ${redact(error.message)}`);
}

if (failures.length) {
  console.error(`PROBE FAILED for ${origin} (${failures.length}):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`probe ok: ${origin}, ${businesses.length} business pages and the site-wide checks`);
if (businesses.length === 0) console.log('note: no private list and no PROBE_SLUGS, so no business page was checked');
