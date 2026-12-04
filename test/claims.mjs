// Phrases that state something no Google Maps listing supports (guarantees, prices, response
// times, staff titles, equipment, live service) or that point at third-party assets.
// Used by test/unit/content.test.ts on the source and test/dist/dist.test.mjs on the built bundle.
// Advice to the visitor (for example "ask whether the parts carry any warranty") is allowed.
export const BANNED_CLAIMS = [
  /\b\d+[- ]day (repair )?(guarantee|warranty)/i,
  /\bguaranteed?\b/i,
  /warranty on all/i,
  /100%/,
  /same[- ]day/i,
  /free (quote|whatsapp)/i,
  /upfront pricing/i,
  /master plumb/i,
  /fully (stocked|equipped)/i,
  /mobile (van|workshop)/i,
  /\bour (van|vans|vehicles|technicians|team)\b/i,
  /response time/i,
  /under \d+ minutes/i,
  /priority routing/i,
  /on-duty/i,
  /specialists?\b/i,
  /no hidden/i,
  /shoe covers/i,
  /JMD or USD/i,
  /dispatch/i,
  /fix it today/i,
  /\btrusted\b/i,
  /top rated/i,
  /exceptional/i,
  /\bhigh demand\b/i,
  /plumbers on duty/i,
  /\bLive\b(?! chat)/,
  /unsplash/i,
  /fonts\.googleapis|fonts\.gstatic/i,
];

export function findBannedClaims(text) {
  return BANNED_CLAIMS.filter((re) => re.test(text)).map((re) => re.source);
}
