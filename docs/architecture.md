# Architecture

Status labels used across these documents: **Verified** (tested, with the evidence named),
**Designed** (specified, not yet built) and **Target** (an objective that is measured over time).

## What the system is

A set of static, prerendered pages: one page per plumbing business, plus a home page and a
404 page. There is no application server, database, login, form submission or cookie. All
behaviour a visitor sees (message builder, map on demand, animations) runs in the browser on
data embedded in the page at build time.

## Request path (Verified)

```text
Visitor ──HTTPS──> Cloudflare edge (TLS, DDoS protection, pages cached 5 min, assets 1 year)
                       │  cache miss only
                       ▼
                   Caddy (TLS to origin, Let's Encrypt certificate)
                       │  loopback only
                       ▼
                   nginx container (read-only, unprivileged) ──> static files
```

- Cloudflare terminates visitor TLS and proxies to the origin; the origin port is bound to the
  server's loopback interface and is not reachable from the internet (verified externally).
- Caddy serves only this site's host and forwards to nginx.
- nginx serves files with strict security headers, allows only GET and HEAD, returns 404 for
  unknown paths and redirects non-canonical URLs (trailing slash, `index.html`).

## Build pipeline (Verified)

```text
businesses.json ──validate──> build-pages ──> dist/<business>/index.html  (+ embedded JSON for that business)
site.json (copy)                         ├──> dist/index.html             (home page, lists no business)
@theme tokens (colours)                  ├──> dist/404.html, favicon.svg
React app ──vite build──> dist/assets/*  └── one shared JS/CSS bundle with no business data in it
```

1. `vite build` compiles the React app into hashed assets.
2. `scripts/build-pages.mjs` validates the business list (`src/lib/validate.ts`), drops previews
   older than the configured age, and writes one HTML file per business with its own title,
   description and link-preview tags, plus that business's data as a JSON block.
3. At load, `src/config/page.ts` reads the JSON block. The shared bundle never contains the
   list of businesses; a built-output test fails if any bundle contains a business identifier.

## Components

| Area | Location | Responsibility |
|---|---|---|
| Page sections | `src/components/` | Hero, services, how it works, ratings, reviews summary, areas and map, message builder, FAQ, footer |
| Pure logic | `src/lib/` | Template filling, contact links, message text, validation, star fill |
| Facts and copy | `src/config/`, `src/content/site.json` | Business facts; every word of page copy |
| Site settings | `config/site.json` | Public URL, author, age limits, map URL patterns |
| Design tokens | `src/index.css` (`@theme`) | The only place colours and fonts are defined |
| Build and release | `scripts/` | Page generation, local production-like server, release staging, live probe |
| Delivery | `deploy/` | Container definition, nginx and Caddy templates |

## Data and ownership

| Data | Source of truth | Where it goes |
|---|---|---|
| Business facts | Each business's public Google Maps listing, copied by hand with a check date | One business per page, embedded at build time |
| Page copy | `src/content/site.json` | All pages |
| Visitor messages | Written in the visitor's browser | Only to the visitor's own WhatsApp or SMS app when they tap send; never to this site |
| Access logs | Caddy on the origin | Server logs (IP, path, user agent); nginx access logging is off |

No visitor data is stored by the site. See [privacy-and-legal.md](privacy-and-legal.md).

## Trust boundaries

- **Browser ↔ site:** strict Content Security Policy; no inline script; scripts, fonts and
  images only from the site itself.
- **Third parties, only on visitor action:** WhatsApp or SMS app (message links), phone dialler
  (`tel:`), Google Maps (embedded in a sandboxed frame after the visitor taps "Show the map").
- **Cloudflare:** sees all traffic as the proxy and CDN.
- **Server:** the container runs as an unprivileged user with a read-only filesystem, no Linux
  capabilities, no privilege escalation, and memory, CPU and process limits.

## Why there is no backend

The product's job is to show verified public facts and hand the visitor to the business's own
phone or WhatsApp. A backend would add stored personal data, an attack surface and running
cost without serving that job. Features that would need one (enquiry forms, an assistant that
answers questions, owner self-service) are in the [roadmap](roadmap.md) with the controls they
would require.
