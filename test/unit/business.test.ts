import { test } from 'node:test';
import assert from 'node:assert/strict';
// Logic tests run on the fictional example list, so they behave the same in every checkout.
import data from '../../src/config/businesses.example.json' with { type: 'json' };
import content from '../../src/content/site.json' with { type: 'json' };
import { buildConfig, pageDataFor, resolveBusiness, formatDate, type BusinessProfile } from '../../src/config/business.ts';
import { starFills } from '../../src/lib/rating.ts';

const businesses = data.businesses as BusinessProfile[];
const configFor = (b: BusinessProfile) => buildConfig(pageDataFor(b, data.kingstonAreas));
const bySlug = (slug: string) => configFor(businesses.find((b) => b.slug === slug)!);

test('WhatsApp is used only where the listing links to it', () => {
  const whatsapp = businesses.map(configFor).filter((c) => c.channel === 'whatsapp').map((c) => c.slug);
  assert.deepEqual(whatsapp, ['harbour-view-plumbing']);
  assert.equal(bySlug('blue-mountain-pipe-works').channel, 'sms');
});

test('the 24-hour FAQ appears only for 24-hour listings', () => {
  const nightQuestion = content.faq.items.find((i) => 'only24h' in i)!.question;
  assert.ok(bySlug('harbour-view-plumbing').faqs.some((f) => f.question === nightQuestion));
  assert.ok(!bySlug('blue-mountain-pipe-works').faqs.some((f) => f.question === nightQuestion));
});

test('hours come from the listing', () => {
  assert.equal(bySlug('harbour-view-plumbing').hoursText, content.hours.open24);
  assert.equal(bySlug('blue-mountain-pipe-works').hoursText, 'Mon–Fri 8 AM–6 PM, Sat 9 AM–2 PM');
  assert.equal(bySlug('island-wide-drain-care').hoursText, content.hours.unknown);
});

test('rating keeps one decimal and region reads naturally', () => {
  assert.equal(bySlug('seaside-water-tanks').ratingText, '5.0');
  assert.equal(bySlug('island-wide-drain-care').areaServed, 'Jamaica');
  assert.equal(bySlug('blue-mountain-pipe-works').areaServed, 'Portmore, Jamaica');
});

test('only Kingston-area listings get the Kingston neighbourhood chips', () => {
  assert.ok(bySlug('harbour-view-plumbing').areas.length > 0);
  assert.equal(bySlug('blue-mountain-pipe-works').areas.length, 0);
});

test('maps links encode the query', () => {
  const c = bySlug('island-wide-drain-care');
  assert.ok(c.googleMapsLink.endsWith(`query=${encodeURIComponent(c.mapsQuery)}`), c.googleMapsLink);
  assert.ok(c.googleMapsEmbedUrl.includes(`q=${encodeURIComponent(c.mapsQuery)}&`), c.googleMapsEmbedUrl);
  assert.doesNotMatch(c.googleMapsEmbedUrl, /\s/);
});

test('the page resolves its business from the first path segment', () => {
  assert.equal(resolveBusiness(businesses, '/blue-mountain-pipe-works').slug, 'blue-mountain-pipe-works');
  assert.equal(resolveBusiness(businesses, '/blue-mountain-pipe-works/').slug, 'blue-mountain-pipe-works');
  assert.equal(resolveBusiness(businesses, '/').slug, businesses[0].slug);
});

test('the fact-check date is shown in words', () => {
  assert.equal(formatDate('2026-12-04'), '4 December 2026');
});

test('stars never show more than the rating', () => {
  assert.deepEqual(starFills(4.5), [1, 1, 1, 1, 0.5]);
  assert.deepEqual(starFills(3.8), [1, 1, 1, 0.8, 0]);
  assert.deepEqual(starFills(5), [1, 1, 1, 1, 1]);
  for (const b of businesses) {
    const shown = starFills(b.rating).reduce((sum, f) => sum + f, 0);
    assert.ok(Math.abs(shown - b.rating) < 0.011, `${b.slug}: ${shown} stars for ${b.rating}`);
  }
});

test('a page carries only its own business, plus Kingston chips where listed', () => {
  const page = pageDataFor(businesses.find((b) => b.slug === 'blue-mountain-pipe-works')!, data.kingstonAreas);
  assert.deepEqual(new Set(Object.keys(page)), new Set(['business', 'areas']));
  assert.equal(page.areas.length, 0);
});

test('a business can list only some services', () => {
  assert.deepEqual(
    bySlug('island-wide-drain-care').serviceItems.map((x) => x.id),
    ['leak-repair', 'drain-unblocking', 'water-tank-pump']
  );
  assert.equal(bySlug('harbour-view-plumbing').serviceItems.length, content.services.items.length);
});
