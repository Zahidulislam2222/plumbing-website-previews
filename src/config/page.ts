/**
 * The business shown on this page. Built pages embed it as a JSON data block
 * (<script type="application/json" id="page-data">), written by scripts/build-pages.mjs,
 * so each page ships only its own business. `npm run dev` has no data block and
 * resolves the business from the URL instead; that branch is removed from production builds.
 */
import { buildConfig, PAGE_DATA_ELEMENT_ID, type BusinessConfig, type PageData } from './business.ts';
import { fill, type Vars } from '../lib/template.ts';

export { CONTENT, SITE, type IconType, type ServiceArea } from './business.ts';

async function loadPageData(): Promise<PageData> {
  const embedded = document.getElementById(PAGE_DATA_ELEMENT_ID)?.textContent;
  if (embedded) return JSON.parse(embedded) as PageData;
  if (import.meta.env.DEV) {
    const { devPageData } = await import('./dev-page-data.ts');
    return devPageData(window.location.pathname);
  }
  throw new Error('This page has no business data.');
}

export const BUSINESS_CONFIG: BusinessConfig = buildConfig(await loadPageData());

/** Fills a content string with this page's business facts plus any local values. */
export function t(template: string, extra: Vars = {}): string {
  return fill(template, { ...BUSINESS_CONFIG.vars, ...extra });
}
