import { test } from 'node:test';
import assert from 'node:assert/strict';
import { businessData as data } from '../../scripts/business-data.mjs';
import site from '../../config/site.json' with { type: 'json' };
import content from '../../src/content/site.json' with { type: 'json' };
import { validateBusinesses, isExpired, parseIsoDate } from '../../src/lib/validate.ts';

const serviceIds = content.services.items.map((s) => s.id);
// "Today" = the newest date in the data, so adding a business checked today never reads as a future date.
const today = new Date(
  Math.max(
    ...(data.businesses as { factsCheckedOn: string; publishedOn: string }[])
      .flatMap((b) => [b.factsCheckedOn, b.publishedOn])
      .map((d) => Date.parse(`${d}T00:00:00Z`))
  )
);
const opts = { today, factsMaxAgeDays: site.preview.factsMaxAgeDays, serviceIds };
const good = data.businesses[0];
const check = (overrides: Record<string, unknown>) => validateBusinesses([{ ...good, ...overrides }], opts);

test('the real business data is valid with no warnings today', () => {
  assert.deepEqual(validateBusinesses(data.businesses, opts), { errors: [], warnings: [] });
});

test('bad fields are rejected', () => {
  const cases: [Record<string, unknown>, RegExp][] = [
    [{ slug: 'Bad Slug' }, /slug/],
    [{ phone: '876-555' }, /phone must be E\.164/],
    [{ phoneDisplay: '+1 876-000-0000' }, /phoneDisplay digits/],
    [{ whatsapp: 'yes' }, /whatsapp/],
    [{ is24h: true, hours: '9-5' }, /hours must be null/],
    [{ rating: 7 }, /rating/],
    [{ reviewCount: 2.5 }, /reviewCount/],
    [{ factsCheckedOn: '2026-02-30' }, /factsCheckedOn must be a real date/],
    [{ factsCheckedOn: '2027-01-01' }, /in the future/],
    [{ services: ['teleportation'] }, /unknown service id/],
    [{ name: '' }, /name/],
  ];
  for (const [override, expected] of cases) {
    const { errors } = check(override);
    assert.ok(errors.some((e) => expected.test(e)), `${JSON.stringify(override)} -> ${errors.join('; ')}`);
  }
});

test('duplicate slugs are rejected', () => {
  const { errors } = validateBusinesses([good, good], opts);
  assert.ok(errors.some((e) => /duplicate slug/.test(e)));
});

test('stale facts warn without failing', () => {
  const { errors, warnings } = check({ factsCheckedOn: '2026-01-01' });
  assert.deepEqual(errors, []);
  assert.equal(warnings.length, 1);
});

test('previews expire after the configured age', () => {
  assert.equal(isExpired('2026-10-29', new Date('2026-12-28T00:00:00Z'), 60), false);
  assert.equal(isExpired('2026-10-29', new Date('2026-12-29T00:00:00Z'), 60), true);
  assert.equal(isExpired('not-a-date', today, 60), true);
  assert.equal(parseIsoDate('2026-13-01'), null);
});
