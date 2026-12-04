# Plumbing Website Previews

Personalised preview websites for plumbing businesses in Jamaica, served at
`https://plumbing.mehzsolution.com/<business>`. Each page shows a business owner what their own
website could look like, built only from facts on the business's public Google Maps listing:
name, phone, rating, review count, opening hours and area. Visitors can call the business or
send it a ready-written message (WhatsApp where the listing links to it, SMS otherwise).

Every page states that it is a preview and not the official website, offers a removal link, and
is kept out of search engines. The root address explains the service and lists no business.

| | |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, TypeScript 7, Motion, optional three.js hero |
| Delivery | Prerendered static pages, nginx 1.30 (Alpine, read-only container), Caddy, Cloudflare |
| Backend | None by design: no server code, database, cookies or stored visitor data (see [architecture](docs/architecture.md)) |
| Quality gates | Types, oxlint, 32 unit, 5 built-output and real-browser tests with axe WCAG 2.2 AA (19 with the 8 live businesses, 15 on the 4 example businesses), secret and code scanning on every commit |
| Licence | Apache-2.0 |

## Documentation

| Topic | Document |
|---|---|
| How it works, data flow, trust boundaries | [docs/architecture.md](docs/architecture.md) |
| Why each major choice was made | [docs/decisions.md](docs/decisions.md) |
| Security controls and how they are tested | [docs/security.md](docs/security.md) |
| Privacy, data protection and platform terms | [docs/privacy-and-legal.md](docs/privacy-and-legal.md) |
| Scaling toward a 1M+ visitor burst (target and plan) | [docs/scalability.md](docs/scalability.md) |
| Uptime objective, monitoring, recovery | [docs/reliability.md](docs/reliability.md) |
| Release, rollback and runbooks | [docs/operations.md](docs/operations.md) |
| Test strategy and current results | [docs/testing.md](docs/testing.md) |
| Accessibility and performance | [docs/accessibility-and-performance.md](docs/accessibility-and-performance.md) |
| Rules for page content | [docs/content-rules.md](docs/content-rules.md) |
| Roadmap | [docs/roadmap.md](docs/roadmap.md) |
| Visual system | [DESIGN.md](DESIGN.md) |
| Escaped defects and the gates added | [DEFECT-LOG.md](DEFECT-LOG.md) |
| Reporting a vulnerability | [SECURITY.md](SECURITY.md) |

## Run it

Requires Node 22.18 or newer (the build scripts import TypeScript modules directly).

```powershell
npm ci
npm run dev          # http://127.0.0.1:3000/<business> (devPort in config/operations.json)
npm run build        # dist/<business>/index.html per business that has not expired, plus the home page
npm run serve        # http://127.0.0.1:4175/ (dev.servePort in config/site.json, or PORT): dist/ like production, CSP included
```

A fresh clone builds from `src/config/businesses.example.json`: four fictional businesses with
reserved 555-01xx numbers. The operator's real list lives in `src/config/businesses.json`, which
is kept out of git because it names the businesses being approached. Both files have the same
format; the build uses the real one when it is present.

## Checks

```powershell
npm run check        # types, lint, unit tests, build, built-output tests
npm run test:e2e     # real browser: every page, accessibility (axe), links, privacy, mobile, keyboard
npm run probe        # read-only check of the live site
```

`test:e2e` drives an installed Chrome. Nothing reads a `.env` file locally: set the variable in
your shell first, for example `$env:CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'`
(see `.env.example` for every variable). On GitHub, the `ci` workflow runs the same gates on
every push and pull request, and `uptime` runs the probe every three hours (business pages are
named in the `PROBE_SLUGS` repository secret, so the list stays private).

The build reports the three.js hero as one large chunk. That is expected: it loads only on wide
screens with motion allowed and WebGL available; phones never download it.

## Where things live

| What | File |
|---|---|
| Business facts (one entry per business) | `src/config/businesses.json` (private) or `businesses.example.json`; each built page embeds only its own entry (`src/config/page.ts`) |
| All page copy | `src/content/site.json` |
| Site settings: public URL, author, preview age limits, map URLs | `config/site.json` |
| Tooling and server settings: dev port, probe timeout, origin rate limit (never bundled) | `config/operations.json` |
| Colours and fonts (design tokens) | `src/index.css` `@theme`; usage in `DESIGN.md` |
| Message links (WhatsApp or SMS) | `src/lib/contact.ts` |
| Data validation used by the build | `src/lib/validate.ts` |
| nginx and Caddy | `deploy/*.template`, rendered by `scripts/stage-release.mjs` |
| Claims the pages must never make | `test/claims.mjs` |

## Add or change a business

1. Open the business's Google Maps listing. Copy only what it shows: name, phone, rating,
   review count, hours, area. Set `whatsapp` only if the listing links to WhatsApp.
2. Add or edit the entry in `src/config/businesses.json`, with today's date in
   `factsCheckedOn` and the first publish date in `publishedOn`. `phone` is E.164
   (`+18765550100`); `phoneDisplay` must contain the same digits, country code included
   (`+1 876-555-0100`), or the build stops.
3. `npm run check` and `npm run test:e2e`, then release ([operations](docs/operations.md)).

The build fails on invalid data and warns when facts are older than
`preview.factsMaxAgeDays` (45). A preview older than `preview.maxAgeDays` (60) is left out of
the build, so its address returns 404 after the next release.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Page copy states only what a public listing supports or
gives neutral advice; `npm test` fails on any phrase in `test/claims.mjs`.

## Licence

Apache-2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE). Third-party components and fonts are
listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
