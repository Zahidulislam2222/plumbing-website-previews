# Defect log

Bugs that escaped to the live site, the gate that should have caught them, and whether that gate
now exists (global Rule 15). Full stories are in the private dossier's incident log.

| Date found | What escaped | Gate that should have caught it | Gate added? |
|---|---|---|---|
| 2026-10-29 | Release `-01` never started: Docker address pools exhausted on the shared host | Pre-deploy `docker compose config` + start on the real host | Yes: explicit subnet per release; deploy runbook starts and health-checks before switching |
| 2026-10-29 | Page opened scrolled down to the quote chat (`scrollIntoView` scrolled the window) | Browser test asserting `scrollY == 0` after load | Yes: `test/e2e/pages.test.mjs` |
| 2026-12-04 | Invented promises (warranty, same-day, master plumber, response time, stock photos as own work) live under real business names | Content claims check | Yes: `test/claims.mjs` on content and components, built HTML, and rendered page text in the browser |
| 2026-12-04 | WhatsApp button sent messages to the call number; listing gives a different WhatsApp number | Data rule + per-business channel test | Yes: explicit `whatsapp` field, unit and browser tests |
| 2026-12-04 | Live accessibility: white text on WhatsApp green (about 2:1 contrast); controls whose spoken name hid the visible text | Automated axe in the browser suite | Yes: axe on every page, phone and desktop |
| 2026-12-04 | Review summary stars rounded the rating (4.5 showed 5 stars, 3.8 showed 4) | Test that the stars add up to the rating | Yes: `starFills` unit test and browser check on all pages |
| 2026-12-04 | Every page's JavaScript held the full list of businesses, including ones not yet contacted | Built-output test for data per page | Yes: per-page JSON block; dist test fails if any bundle contains a slug or phone |
| 2026-12-04 | Keyboard focus could land under the phone call bar (WCAG 2.4.11); axe does not test this | Tab-through browser test against the fixed bars | Yes: e2e "keyboard focus is never hidden" (failed before the fix) |
