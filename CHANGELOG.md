# Changelog

Newest first. Dates are release dates.

## 2026-12-04: monitoring and configuration hardening

### Fixed
- The uptime probe no longer names business pages in its output when they come from the
  `PROBE_SLUGS` secret (it reports "page N of M"), and the workflow masks each slug, so a failed
  run cannot list the businesses in a public log. A unit test runs the probe against a failing
  server and checks the output.
- The Semgrep commit hook fails when Semgrep is missing instead of passing unchecked.

### Changed
- The origin rate limit, the probe timeout and the dev server port moved into `config/operations.json`,
  which the app never imports, so the published pages are unchanged.
- GitHub Actions are pinned to commit SHAs.

## 2026-12-04: new address, home page, public repository

### Changed
- The site moved to `https://plumbing.mehzsolution.com`; the previous address was retired.
- The root address shows a home page that explains the service and lists no business,
  instead of redirecting elsewhere.
- The real business list is kept out of the repository; a fresh clone builds and tests on four
  fictional businesses (`src/config/businesses.example.json`).
- Pages are cached at the Cloudflare edge for 5 minutes (assets for a year); browsers still
  revalidate pages, so a release reaches visitors within minutes.

### Added
- Uptime workflow checks every business page named in a private repository secret.
- Public documentation: architecture, decisions, security, privacy and legal, scalability,
  reliability, operations, testing, accessibility and performance, content rules, roadmap.
- Licence (Apache-2.0), security policy, contributing guide, third-party notices.

## 2026-12-04: facts-only pages and quality gates

### Changed
- All page copy rewritten to facts from each business's public listing or neutral advice; a
  banned-claims check runs on copy, built pages and rendered text.
- WhatsApp is offered only where the listing links to it; SMS otherwise.
- Each page embeds only its own business; the shared bundle holds none.
- Star ratings are filled to the exact rating.
- Fonts and images self-hosted; no third-party request on load; the map loads on request in a
  sandboxed frame; strict Content Security Policy enforced locally and live.
- Preview notice in the banner, footer, page title, link previews and no-script text, with a
  removal link.
- Accessibility fixes to WCAG 2.2 AA (contrast, names, keyboard, focus not obscured).
- Lab performance on a throttled phone: 528 KB → 218 KB, LCP 3.8 s → 2.3 s, CLS 0.145 → ≤ 0.042.

### Added
- Unit, built-output and real-browser test suites with axe; oxlint; pre-commit secret and code
  scanning; release staging with SHA-256 manifests; live probe; rollback drill.

## 2026-10-29: first release

- One preview page per business, served by nginx behind Caddy and Cloudflare.
