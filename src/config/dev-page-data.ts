// Development only (`npm run dev`): picks the business from the URL. Production pages carry
// their own data block instead, so this module and the business lists stay out of the bundle.
// Uses the private businesses.json when present, otherwise the fictional example list.
import { pageDataFor, resolveBusiness, type BusinessProfile, type PageData, type ServiceArea } from './business.ts';

interface BusinessFile {
  kingstonAreas: ServiceArea[];
  businesses: BusinessProfile[];
}

const files = import.meta.glob<BusinessFile>(['./businesses.json', './businesses.example.json'], {
  eager: true,
  import: 'default',
});
const data = files['./businesses.json'] ?? files['./businesses.example.json'];

export function devPageData(pathname: string): PageData {
  return pageDataFor(resolveBusiness(data.businesses, pathname), data.kingstonAreas);
}
