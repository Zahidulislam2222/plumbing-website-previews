// Real-browser checks of the built site (run `npm run build` first).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { businessData as data, buildDateString } from '../../scripts/business-data.mjs';
import { launchBrowser, runAxe, startServer, watchPage } from './helpers.mjs';
import { findBannedClaims } from '../claims.mjs';
import site from '../../config/site.json' with { type: 'json' };
import { isExpired } from '../../src/lib/validate.ts';

// Same "today" as the build: expired previews are not built, so they are not opened here.
const today = new Date(`${buildDateString()}T00:00:00Z`);
const live = data.businesses.filter((b) => !isExpired(b.publishedOn, today, site.preview.maxAgeDays));

const DESKTOP = { width: 1280, height: 900 };
const PHONE = { width: 375, height: 812 };
let server;
let browser;

before(async () => {
  server = await startServer();
  browser = await launchBrowser();
});
after(async () => {
  await browser?.close();
  server?.stop();
});

async function open(slug, contextOptions = {}) {
  const context = await browser.newContext({ viewport: DESKTOP, ...contextOptions });
  const page = await context.newPage();
  const report = watchPage(page, server.origin);
  const response = await page.goto(`${server.origin}/${slug}`, { waitUntil: 'networkidle' });
  return { context, page, report, response };
}

for (const b of live) {
  test(`${b.slug}: loads at the top with its own facts, no errors and no third-party requests`, async () => {
    const { context, page, report, response } = await open(b.slug);
    try {
      assert.equal(response.status(), 200);
      assert.ok((await page.title()).startsWith(`Preview: ${b.name} |`), await page.title());
      assert.equal(await page.evaluate(() => window.scrollY), 0);
      const banner = await page.locator('header').first().innerText();
      assert.ok(banner.includes(b.name) && /preview/i.test(banner), banner);
      const body = await page.locator('body').innerText();
      assert.ok(body.includes(b.phoneDisplay), 'phone shown');
      assert.ok(body.includes(`${b.rating.toFixed(1)}★`), 'rating shown');
      assert.ok(body.includes(String(b.reviewCount)), 'review count shown');
      assert.deepEqual(findBannedClaims(body), [], 'rendered text makes no unsupported claim');
      const stars = await page.locator('[data-rating-stars]').first().locator('[data-fill]').evaluateAll((els) =>
        els.reduce((sum, el) => sum + Number(el.dataset.fill), 0)
      );
      assert.ok(Math.abs(stars - b.rating) < 0.011, `stars show ${stars} for a ${b.rating} rating`);
      assert.equal(await page.locator(`a[href="tel:${b.phone}"]`).count() > 0, true);
      const messageLinks = await page.locator(b.whatsapp ? 'a[href^="https://wa.me/"]' : 'a[href^="sms:"]').count();
      assert.ok(messageLinks > 0, 'message links use the right channel');
      assert.equal(await page.locator(b.whatsapp ? 'a[href^="sms:"]' : 'a[href^="https://wa.me/"]').count(), 0);
      assert.deepEqual(report.errors, []);
      assert.deepEqual(report.external, [], 'no request leaves the site before the visitor asks');
    } finally {
      await context.close();
    }
  });
}

test('every page passes axe (WCAG 2.2 AA serious and critical) on desktop and phone', async () => {
  for (const b of live) {
    for (const viewport of [DESKTOP, PHONE]) {
      const { context, page } = await open(b.slug, { viewport, reducedMotion: 'reduce' });
      try {
        assert.deepEqual(await runAxe(page), [], `${b.slug} ${viewport.width}px`);
      } finally {
        await context.close();
      }
    }
  }
});

test('phones: no horizontal scroll, call bar visible, and three.js is never downloaded', async () => {
  for (const b of live) {
    const { context, page, report } = await open(b.slug, { viewport: PHONE, isMobile: true, hasTouch: true });
    try {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 0, `${b.slug} overflows by ${overflow}px`);
      assert.ok(await page.locator(`div.fixed.bottom-0 a[href="tel:${b.phone}"]`).isVisible(), 'sticky call button');
      assert.equal(report.hero3d, false, `${b.slug} downloaded three.js on a phone`);
    } finally {
      await context.close();
    }
  }
});

test('reduced motion on desktop keeps three.js off; normal desktop may load it', async () => {
  const reduced = await open(live[0].slug, { reducedMotion: 'reduce' });
  assert.equal(reduced.report.hero3d, false);
  await reduced.context.close();
  const normal = await open(live[0].slug);
  const webgl = await normal.page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl')));
  assert.equal(normal.report.hero3d, webgl, 'three.js loads exactly when WebGL is available');
  assert.deepEqual(normal.report.errors, []);
  await normal.context.close();
});

test('Google Maps loads only after the visitor asks', async () => {
  const { context, page } = await open(live[1].slug);
  try {
    assert.equal(await page.locator('iframe').count(), 0);
    await page.getByRole('button', { name: 'Show the map' }).click();
    const src = await page.locator('iframe').getAttribute('src');
    assert.match(src, /^https:\/\/maps\.google\.com\/maps\?q=/);
  } finally {
    await context.close();
  }
});

async function completeMessageBuilder(page, location) {
  const builder = page.locator('#quote-assistant');
  await builder.getByRole('button', { name: 'Leak', exact: true }).click();
  await builder.getByLabel('Select or type your area').fill(location);
  await builder.getByRole('button', { name: 'Confirm' }).click();
  await builder.getByRole('button', { name: /^Today/ }).click();
  await builder.getByLabel('Your name').fill('Ann <b>Brown</b> & Co');
  await builder.getByRole('button', { name: 'Next' }).click();
  return builder;
}

test('message builder writes the message and sends it by text when WhatsApp is not listed', { skip: !live.some((x) => !x.whatsapp) && 'every listing has WhatsApp' }, async () => {
  const b = live.find((x) => !x.whatsapp);
  const { context, page, report } = await open(b.slug);
  try {
    const builder = await completeMessageBuilder(page, '  Mona   Heights  ');
    const href = await builder.locator(`a[href^="sms:${b.phone}?body="]`).getAttribute('href');
    const text = decodeURIComponent(href.split('?body=')[1]);
    assert.match(text, new RegExp(`Plumbing request for ${b.name}`));
    assert.match(text, /Name: Ann <b>Brown<\/b> & Co/);
    assert.match(text, /Problem: Leak/);
    assert.match(text, /Location: Mona Heights\n/);
    assert.match(text, /Urgency: Today/);
    // Visitor input is shown as text, never as HTML.
    assert.equal(await builder.locator('b').count(), 0);
    assert.deepEqual(report.external, []);
  } finally {
    await context.close();
  }
});

test('message builder sends on WhatsApp to the number the listing shows', { skip: !live.some((x) => x.whatsapp) && 'no listing with WhatsApp' }, async () => {
  const b = live.find((x) => x.whatsapp);
  const { context, page } = await open(b.slug);
  try {
    const builder = await completeMessageBuilder(page, 'Mona');
    const href = await builder.getByRole('link', { name: 'Send on WhatsApp' }).getAttribute('href');
    assert.ok(href.startsWith(`https://wa.me/${b.whatsapp.slice(1)}?text=`), href);
    await builder.getByRole('button', { name: 'Start over' }).click();
    assert.ok(await builder.getByRole('button', { name: 'Leak', exact: true }).isVisible());
  } finally {
    await context.close();
  }
});

test('keyboard: skip link first, FAQ toggles, mobile menu closes on Escape', async () => {
  const { context, page } = await open(live[0].slug);
  try {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Skip to content');
    const firstFaq = page.locator('#faq-button-0');
    assert.equal(await firstFaq.getAttribute('aria-expanded'), 'true');
    await firstFaq.focus();
    await page.keyboard.press('Enter');
    assert.equal(await firstFaq.getAttribute('aria-expanded'), 'false');
  } finally {
    await context.close();
  }
  const phone = await open(live[0].slug, { viewport: PHONE });
  try {
    await phone.page.getByRole('button', { name: 'Open navigation menu' }).click();
    assert.ok(await phone.page.locator('#mobile-menu').isVisible());
    await phone.page.keyboard.press('Escape');
    assert.equal(await phone.page.locator('#mobile-menu').count(), 0);
  } finally {
    await phone.context.close();
  }
});

test('without JavaScript the page still offers the phone number', async () => {
  const b = live[0];
  const { context, page } = await open(b.slug, { javaScriptEnabled: false });
  try {
    assert.ok(await page.locator(`noscript, body`).first().innerText().then((t) => t.includes(b.phoneDisplay)));
  } finally {
    await context.close();
  }
});

test('unknown paths return the 404 page', async () => {
  const { context, response } = await open('no-such-plumber');
  assert.equal(response.status(), 404);
  await context.close();
});

test('keyboard focus is never hidden under the fixed header or the phone call bar (WCAG 2.4.11)', async () => {
  for (const viewport of [DESKTOP, PHONE]) {
    // A page with the most controls: one with neighbourhood chips when the list has one.
    const slug = (live.find((b) => b.useKingstonAreas) ?? live[0]).slug;
    const { context, page } = await open(slug, { viewport, reducedMotion: 'reduce' });
    try {
      const hidden = [];
      // Tab through the whole page: stop when focus wraps back to the first control (the skip link).
      let steps = 0;
      for (; steps < 400; steps++) {
        await page.keyboard.press('Tab');
        if (steps > 0 && (await page.evaluate(() => document.activeElement?.getAttribute('href') === '#main'))) break;
        const result = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const header = document.querySelector('header');
          const bar = document.querySelector('[data-call-bar]');
          // Elements inside the bars, and fixed ones such as the skip link, sit on top and cannot be covered.
          if (header?.contains(el) || bar?.contains(el) || getComputedStyle(el).position === 'fixed') return null;
          const r = el.getBoundingClientRect();
          const top = header ? header.getBoundingClientRect().bottom : 0;
          const barRect = bar?.getBoundingClientRect();
          const bottom = barRect && barRect.height > 0 ? barRect.top : window.innerHeight;
          const visible = r.bottom > top && r.top < bottom;
          return visible ? null : `${el.tagName} "${(el.textContent ?? '').trim().slice(0, 30)}" at ${Math.round(r.top)}-${Math.round(r.bottom)}, clear area ${Math.round(top)}-${Math.round(bottom)}`;
        });
        if (result) hidden.push(result);
      }
      assert.ok(steps > 20 && steps < 400, `${viewport.width}px: tabbed ${steps} times without wrapping`);
      assert.deepEqual(hidden, [], `${viewport.width}px`);
    } finally {
      await context.close();
    }
  }
});

test('the root shows the home page, with no business listed and no script', async () => {
  const { context, page, report, response } = await open('');
  try {
    assert.equal(response.status(), 200);
    const text = await page.locator('body').innerText();
    for (const b of data.businesses) assert.ok(!text.includes(b.name), `home lists ${b.name}`);
    assert.deepEqual(findBannedClaims(text), []);
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.external, []);
    assert.deepEqual(await runAxe(page), []);
  } finally {
    await context.close();
  }
});
