# Content rules

These pages carry real business names, so every sentence must be true for that business.

## Allowed

- Facts shown on the business's public Google Maps listing: name, phone, rating, review count,
  opening hours, area, and a WhatsApp link only when the listing links to one.
- Neutral advice to the visitor (for example: ask for a written price before work starts).
- Clear statements that the page is a preview, who made it, and how to have it removed.

## Never allowed

Guarantees or warranties, prices, response times, "same-day" or "24/7" unless the listing says
so, staff titles ("master plumber"), equipment or vehicles, "live" chat or availability claims,
AI claims, and stock photos presented as the business's work.

## Enforcement

- `test/claims.mjs` lists banned phrases. Unit tests scan all copy and components; built-output
  tests scan every page's HTML; browser tests scan the rendered text of every page.
- Star icons are filled to the exact rating (a 4.5 shows four and a half stars).
- Facts carry a check date and the build warns when it is older than 45 days. A page is left
  out of the next build 60 days after it was first published, so its address then returns 404.
- Adding a new risky phrase to `test/claims.mjs` is part of any copy change that needs it.
