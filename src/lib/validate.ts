/**
 * Validates src/config/businesses.json. Used by scripts/build-pages.mjs (the build fails on
 * any error) and by the unit tests. Pure functions only: no file or network access.
 */
export interface RawBusiness {
  [key: string]: unknown;
}

export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const E164 = /^\+\d{10,15}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

export function parseIsoDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

export function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / DAY_MS);
}

/** True when the preview is older than the allowed age and must not be built. */
export function isExpired(publishedOn: string, today: Date, maxAgeDays: number): boolean {
  const published = parseIsoDate(publishedOn);
  return published === null || daysBetween(published, today) > maxAgeDays;
}

export function validateBusinesses(
  businesses: unknown,
  options: { today: Date; factsMaxAgeDays: number; serviceIds: string[] }
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!Array.isArray(businesses) || businesses.length === 0) {
    return { errors: ['businesses must be a non-empty array'], warnings };
  }
  const slugs = new Set<string>();
  businesses.forEach((raw: RawBusiness, index) => {
    const at = `businesses[${index}]${typeof raw?.slug === 'string' ? ` (${raw.slug})` : ''}`;
    const fail = (message: string) => errors.push(`${at}: ${message}`);
    if (typeof raw !== 'object' || raw === null) return fail('must be an object');

    if (typeof raw.slug !== 'string' || !SLUG.test(raw.slug)) fail('slug must be lowercase words joined by hyphens');
    else if (slugs.has(raw.slug)) fail('duplicate slug');
    else slugs.add(raw.slug);

    for (const key of ['name', 'region', 'mapsQuery', 'phoneDisplay']) {
      if (typeof raw[key] !== 'string' || (raw[key] as string).trim() === '') fail(`${key} must be a non-empty string`);
    }
    if (typeof raw.phone !== 'string' || !E164.test(raw.phone)) fail('phone must be E.164, e.g. +18765550100');
    else if (typeof raw.phoneDisplay === 'string' && raw.phoneDisplay.replace(/\D/g, '') !== raw.phone.slice(1)) {
      fail('phoneDisplay digits must match phone');
    }
    if (raw.whatsapp !== null && (typeof raw.whatsapp !== 'string' || !E164.test(raw.whatsapp))) {
      fail('whatsapp must be null or E.164 (set it only when the listing links to WhatsApp)');
    }
    if (typeof raw.is24h !== 'boolean') fail('is24h must be true or false');
    if (raw.is24h === true && raw.hours !== null) fail('hours must be null when is24h is true');
    if (raw.hours !== null && (typeof raw.hours !== 'string' || raw.hours.trim() === '')) fail('hours must be null or text');
    if (typeof raw.rating !== 'number' || raw.rating < 1 || raw.rating > 5) fail('rating must be a number from 1 to 5');
    if (!Number.isInteger(raw.reviewCount) || (raw.reviewCount as number) < 0) fail('reviewCount must be a whole number');
    if (typeof raw.useKingstonAreas !== 'boolean') fail('useKingstonAreas must be true or false');
    if (raw.services !== undefined) {
      if (!Array.isArray(raw.services) || raw.services.length === 0) fail('services must be a non-empty list when present');
      else for (const id of raw.services) if (!options.serviceIds.includes(id as string)) fail(`unknown service id ${String(id)}`);
    }

    const published = parseIsoDate(raw.publishedOn);
    const checked = parseIsoDate(raw.factsCheckedOn);
    if (!published) fail('publishedOn must be a real date YYYY-MM-DD');
    if (!checked) fail('factsCheckedOn must be a real date YYYY-MM-DD');
    if (checked && daysBetween(checked, options.today) < 0) fail('factsCheckedOn is in the future');
    if (checked && daysBetween(checked, options.today) > options.factsMaxAgeDays) {
      warnings.push(`${at}: facts last checked ${raw.factsCheckedOn as string}, older than ${options.factsMaxAgeDays} days; recheck the Google Maps listing`);
    }
  });
  return { errors, warnings };
}
