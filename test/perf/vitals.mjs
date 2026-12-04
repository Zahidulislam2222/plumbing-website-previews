// Lab measurement of Largest Contentful Paint, Cumulative Layout Shift and bytes transferred on a
// throttled mid-range phone profile (4x CPU slowdown, ~1.6 Mbit/s down, 150 ms RTT).
// Lab numbers, not field data from real visitors. Usage:
//   node test/perf/vitals.mjs <base-url> [slug ...]
// e.g. node test/perf/vitals.mjs http://127.0.0.1:4175 harbour-view-plumbing   (default: the first business)
import { chromium } from 'playwright-core';
import { chromePath } from '../e2e/helpers.mjs';
import { businessData } from '../../scripts/business-data.mjs';

const [base, ...slugs] = process.argv.slice(2);
if (!base) throw new Error('usage: node test/perf/vitals.mjs <base-url> [slug ...]');
const RUNS = 3;

const browser = await chromium.launch({ executablePath: chromePath(), headless: true });
const results = [];
for (const slug of slugs.length ? slugs : [businessData.businesses[0].slug]) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let bytes = 0;
    cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
    await page.addInitScript(() => {
      window.plumbingVitals = { lcp: 0, cls: 0 };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.plumbingVitals.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.plumbingVitals.cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(`${base}/${slug}`, { waitUntil: 'networkidle', timeout: 120_000 });
    await page.waitForTimeout(1500);
    const vitals = await page.evaluate(() => window.plumbingVitals);
    runs.push({ lcp: Math.round(vitals.lcp), cls: Number(vitals.cls.toFixed(3)), kb: Math.round(bytes / 1024) });
    await context.close();
  }
  const median = (k) => runs.map((r) => r[k]).toSorted((a, b) => a - b)[Math.floor(RUNS / 2)];
  results.push({ base, slug, lcpMs: median('lcp'), cls: median('cls'), transferKB: median('kb'), runs });
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
