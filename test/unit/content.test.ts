import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import content from '../../src/content/site.json' with { type: 'json' };
import { businessData as data } from '../../scripts/business-data.mjs';
import { buildConfig, pageDataFor, type BusinessProfile } from '../../src/config/business.ts';
import { placeholdersIn, fill } from '../../src/lib/template.ts';
import { findBannedClaims } from '../claims.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const componentsDir = join(root, 'src', 'components');

/** Placeholders filled by component code in addition to the business vars. */
const LOCAL_KEYS = ['service', 'area', 'index', 'customer', 'problem', 'location', 'urgency', 'titlePrefix'];

function allStrings(value: unknown, path = ''): { path: string; text: string }[] {
  if (typeof value === 'string') return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => allStrings(v, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => (k === '_note' ? [] : allStrings(v, path ? `${path}.${k}` : k)));
  }
  return [];
}

test('content uses only known placeholders', () => {
  const known = new Set([...Object.keys(buildConfig(pageDataFor(data.businesses[0] as BusinessProfile, data.kingstonAreas)).vars), ...LOCAL_KEYS]);
  const unknown = allStrings(content).flatMap(({ path, text }) =>
    placeholdersIn(text).filter((key) => !known.has(key)).map((key) => `${path}: {${key}}`)
  );
  assert.deepEqual(unknown, []);
});

test('every content string fills completely for every business', () => {
  for (const b of data.businesses as BusinessProfile[]) {
    const config = buildConfig(pageDataFor(b, data.kingstonAreas));
    const vars = { ...config.vars, ...Object.fromEntries(LOCAL_KEYS.map((k) => [k, 'x'])) };
    for (const { path, text } of allStrings(content)) {
      assert.doesNotMatch(fill(text, vars), /\{\w+\}/, `${b.slug} ${path}`);
    }
  }
});

test('content makes no claim the listing does not support', () => {
  const offending = allStrings(content).flatMap(({ path, text }) => findBannedClaims(text).map((re) => `${path}: ${re}`));
  assert.deepEqual(offending, []);
});

test('components carry no banned claims in their source text', () => {
  for (const file of readdirSync(componentsDir)) {
    const source = readFileSync(join(componentsDir, file), 'utf8');
    // Ignore comments and class names; check only quoted strings and JSX text.
    const visible = [...source.matchAll(/(['"`])((?:(?!\1).){3,})\1|>([^<>{}]{3,})</g)]
      .map((m) => m[2] ?? m[3])
      .filter((s) => !/^[\w\s:/[\]().%#,-]*(?:-\w+)+[\w\s:/[\]().%#,-]*$/.test(s)) // skip Tailwind class lists
      .filter((s) => !/^[\d.]+(%|px|rem|ms|s)$/.test(s)) // skip bare CSS values such as width: '100%'
      .join('\n');
    assert.deepEqual(findBannedClaims(visible), [], file);
  }
});
