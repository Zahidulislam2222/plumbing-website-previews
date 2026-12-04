// Runs after `vite build`. Validates the business list (scripts/business-data.mjs), then writes
// dist/<slug>/index.html for every business whose preview has not expired, with that
// business's title and description (so links show the right name in WhatsApp/Facebook
// previews) and its data as a JSON block (so the shared bundle never lists the businesses),
// plus a home page (dist/index.html, replacing Vite's template), dist/404.html and dist/favicon.svg.
// Colours come from the @theme tokens in src/index.css, their only owner.
// Node strips the TypeScript types from the imported .ts modules (Node >= 22.18).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import site from '../config/site.json' with { type: 'json' };
import content from '../src/content/site.json' with { type: 'json' };
import { businessData as data, buildDateString, BUSINESS_DATA_SOURCE } from './business-data.mjs';
import { buildConfig, pageDataFor, PAGE_DATA_ELEMENT_ID } from '../src/config/business.ts';
import { fill } from '../src/lib/template.ts';
import { isExpired, validateBusinesses } from '../src/lib/validate.ts';

const PUBLIC_ORIGIN = process.env.PUBLIC_ORIGIN ?? site.publicOrigin;
// BUILD_DATE lets tests and reproducible rebuilds pin "today" (see buildDateString).
const buildDate = buildDateString();
const today = new Date(`${buildDate}T00:00:00Z`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(buildDate) || Number.isNaN(today.getTime())) {
  throw new Error(`BUILD_DATE must be YYYY-MM-DD, got "${buildDate}"`);
}
const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// JSON inside <script type="application/json">: escaping "<" keeps "</script>" from closing the block.
const jsonForScript = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

function themeColor(name) {
  const css = readFileSync(join(root, 'src', 'index.css'), 'utf8');
  const value = css.match(new RegExp(`--color-${name}:\\s*([^;]+);`))?.[1].trim();
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`Theme token --color-${name} must be a #rrggbb colour, got "${value}"`);
  return value;
}
const pageColor = themeColor('navy');
const textColor = themeColor('page-text');
const linkColor = themeColor('aqua');

const { errors, warnings } = validateBusinesses(data.businesses, {
  today,
  factsMaxAgeDays: site.preview.factsMaxAgeDays,
  serviceIds: content.services.items.map((s) => s.id),
});
for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) throw new Error(`The ${BUSINESS_DATA_SOURCE} business list is invalid:\n- ${errors.join('\n- ')}`);

const built = [];
const expired = [];
for (const b of data.businesses) {
  if (isExpired(b.publishedOn, today, site.preview.maxAgeDays)) {
    expired.push(b.slug);
    continue;
  }
  const pageData = pageDataFor(b, data.kingstonAreas);
  const config = buildConfig(pageData);
  const vars = { ...config.vars, titlePrefix: b.is24h ? content.page.titlePrefixOpen24 : '' };
  const noscript =
    `${escapeHtml(fill(content.page.noscript, vars))} ` +
    `<a href="tel:${escapeHtml(b.phone)}" style="color:inherit">${escapeHtml(b.phoneDisplay)}</a>.`;
  const fills = {
    '%%PAGE_TITLE%%': escapeHtml(fill(content.page.title, vars)),
    '%%PAGE_DESCRIPTION%%': escapeHtml(fill(content.page.description, vars)),
    '%%PAGE_URL%%': escapeHtml(`${PUBLIC_ORIGIN}/${b.slug}`),
    '%%THEME_COLOR%%': pageColor,
    '%%TEXT_COLOR%%': textColor,
    '%%NOSCRIPT_TEXT%%': noscript,
    '<!-- %%PAGE_DATA%% -->': `<script type="application/json" id="${PAGE_DATA_ELEMENT_ID}">${jsonForScript(pageData)}</script>`,
  };

  let html = template;
  for (const [key, value] of Object.entries(fills)) html = html.split(key).join(value);
  if (/%%[A-Z_]+%%/.test(html)) throw new Error(`Unfilled placeholder for ${b.slug}`);

  mkdirSync(join(dist, b.slug), { recursive: true });
  writeFileSync(join(dist, b.slug, 'index.html'), html);
  built.push(b.slug);
}
if (built.length === 0) throw new Error('Every preview has expired; nothing to publish.');

const simplePageStyle =
  `<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:${pageColor};color:${textColor};` +
  `font:16px/1.6 system-ui,sans-serif;padding:24px}main{max-width:44rem}h1{line-height:1.2}a{color:${linkColor}}` +
  `li{margin:.5rem 0}</style>`;
const head = (title, description) =>
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  `<meta name="robots" content="noindex, nofollow"><title>${escapeHtml(title)}</title>` +
  (description ? `<meta name="description" content="${escapeHtml(description)}">` : '') +
  `<meta name="theme-color" content="${pageColor}"><link rel="icon" href="/favicon.svg" type="image/svg+xml">${simplePageStyle}</head>`;

// Home page at the root: what the service is, without listing any business (dist/index.html
// from Vite was only the template for the business pages).
const home = content.home;
writeFileSync(
  join(dist, 'index.html'),
  head(home.title, home.description) +
    `<body><main><h1>${escapeHtml(home.heading)}</h1><p>${escapeHtml(home.intro)}</p><ul>` +
    home.points.map((point) => `<li>${escapeHtml(point)}</li>`).join('') +
    `</ul><p>${escapeHtml(home.linksNote)}</p><p>${escapeHtml(home.contactText)} ` +
    `<a href="${escapeHtml(site.author.contactUrl)}">${escapeHtml(site.author.name)}</a>.</p></main></body></html>\n`
);

writeFileSync(
  join(dist, '404.html'),
  head(content.page.notFoundTitle) +
    `<body><main><h1>${escapeHtml(content.page.notFoundTitle)}</h1><p>${escapeHtml(content.page.notFoundText)} ` +
    `<a href="${escapeHtml(site.author.url)}">${escapeHtml(site.author.name)}</a>.</p></main></body></html>\n`
);
writeFileSync(
  join(dist, 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${pageColor}"/>` +
    `<path d="M16 6c-4 6-7 9.5-7 13a7 7 0 0 0 14 0c0-3.5-3-7-7-13z" fill="${linkColor}"/></svg>\n`
);

console.log(`Wrote ${built.length} business pages from the ${BUSINESS_DATA_SOURCE} list: ${built.join(', ')}`);
if (expired.length) console.log(`Skipped ${expired.length} expired preview(s) (older than ${site.preview.maxAgeDays} days): ${expired.join(', ')}`);
