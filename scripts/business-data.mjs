// Where the business list comes from (Node only: build, probe and tests).
// The real list lives in src/config/businesses.json, which is private and kept out of git.
// Without it (a fresh clone, CI) everything runs on src/config/businesses.example.json:
// fictional businesses with reserved 555-01xx numbers.
import { existsSync, readFileSync } from 'node:fs';

const PRIVATE_FILE = new URL('../src/config/businesses.json', import.meta.url);
const EXAMPLE_FILE = new URL('../src/config/businesses.example.json', import.meta.url);

/** 'private' when the real list is present, otherwise 'example'. */
export const BUSINESS_DATA_SOURCE = existsSync(PRIVATE_FILE) ? 'private' : 'example';

/** { kingstonAreas, businesses } from the active file. */
export const businessData = JSON.parse(
  readFileSync(BUSINESS_DATA_SOURCE === 'private' ? PRIVATE_FILE : EXAMPLE_FILE, 'utf8')
);

/**
 * The date builds and tests treat as today, as YYYY-MM-DD: BUILD_DATE if set; for the example
 * list its fixed `asOf` date (so its previews never expire in CI); otherwise the real date.
 */
export function buildDateString() {
  if (process.env.BUILD_DATE) return process.env.BUILD_DATE;
  if (BUSINESS_DATA_SOURCE === 'example') return businessData.asOf;
  return new Date().toISOString().slice(0, 10);
}
