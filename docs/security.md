# Security

The site has no backend, login, database or form submission, so the largest classes of web
risk (injection into a database, broken authentication, stored personal data) do not exist
here. The controls below cover what remains: the browser, the content, the delivery path and
the supply chain.

## Controls

| Area | Control | Evidence |
|---|---|---|
| Browser | Content Security Policy: `default-src 'none'`; scripts and fonts only from the site; images from the site or inline `data:` images; inline styles allowed (`style-src 'self' 'unsafe-inline'`, used by animations and SVG gradients) but never inline script; Google Maps the only allowed frame; `frame-ancestors 'none'` | Verified: unit test on the policy; local server enforces the same policy so browser tests fail on any violation; live probe checks the header |
| Browser | HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options DENY`, `Permissions-Policy` (camera, microphone, location, payment off), `Cross-Origin-Opener-Policy` | Verified: nginx template; live probe |
| Output | Visitor input in the message builder is trimmed, length-limited (80 characters per field), shown as text (never as HTML) and URL-encoded into the message link | Verified: unit tests (encoding, emoji at the length limit); browser test with markup in the input |
| Output | Values written into HTML at build time are escaped; embedded JSON escapes `<` so it cannot close its script block; theme colours must match `#rrggbb` | Verified: build script; built-output tests |
| Third parties | Google Maps loads only after a tap, inside `sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"` (no same-origin access) | Verified: browser test; map drawn under the production policy |
| Data exposure | Each page carries only its own business; the shared bundle carries none; the home page lists none | Verified: built-output tests; live probe |
| Server | Only GET and HEAD; 1 KB request body limit; hidden files and backup, key, config and map file extensions return 404; `server_tokens off` | Verified: nginx template; release checks |
| Container | Unprivileged user (UID 101), read-only filesystem, all Linux capabilities dropped, `no-new-privileges`, 128 MB memory, 0.5 CPU, 64 processes, origin port on loopback only | Verified: container inspection after each release |
| Transport | Cloudflare to Caddy over TLS with a Let's Encrypt certificate (Full strict) | Verified: certificate inspected on release |
| Supply chain | Exact versions in `package-lock.json`; `npm audit`; new dependencies checked on the registry before adding; fonts self-hosted from npm packages | Verified: `npm audit` 0 vulnerabilities on the release date |
| Secrets | No secret is needed to build or serve the site. Pre-commit runs gitleaks on every commit; CI runs gitleaks, Semgrep and `npm audit` | Verified: a planted token commit was blocked |
| Release integrity | Every release folder has a SHA-256 manifest; server and public bytes are compared with local after each deploy | Verified: [operations.md](operations.md) |

## Threats considered

| Threat | Mitigation |
|---|---|
| Script injection through business data or copy | All values escaped at build; React renders text; CSP blocks inline script |
| Visitor input breaking out of a message link | `encodeURIComponent` on the whole message; tested with quotes, `<`, `#`, `&`, newlines and emoji |
| Clickjacking | `frame-ancestors 'none'` and `X-Frame-Options DENY` |
| Prospect list scraping | Per-page data; real list not in the repository; no index of businesses |
| Traffic floods | Cloudflare proxy and edge cache in front of a resource-limited container; the origin itself accepts at most 100 file requests per second in total (burst 250; `origin` in `config/operations.json`) and answers 429 beyond that. Redirects and refused methods are answered before this limit; they cost almost nothing and Cloudflare is in front of them, so bursts must be served from the edge (see [scalability.md](scalability.md)) |
| Compromised dependency | Lockfile, audit, minimal runtime dependencies, no build-time network access needed |
| Server compromise spreading | Container isolation limits; the site has no credentials or data to steal |

## Reporting

See [SECURITY.md](../SECURITY.md).
