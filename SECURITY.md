# Security policy

## Reporting a vulnerability

Please report security issues privately through GitHub's **"Report a vulnerability"** button
(Security tab). Do not open a public issue.

Include what you found, how to reproduce it and the impact you expect. You will receive an
acknowledgement within 5 business days and a status update within 14 days.

## Scope

In scope: the site's code, build and release scripts, deployment templates and the live pages
they produce. Out of scope: third-party services (Cloudflare, Google Maps, WhatsApp), social
engineering, and denial-of-service testing against the live site.

## Supported versions

Only the latest commit on `main` and the release built from it are supported.

## How this repository protects data and secrets

- No secrets are needed to build or serve the site; server details and the real business list
  are kept out of the repository.
- gitleaks and Semgrep run before every commit and in CI; `npm audit` runs in CI.
- Controls, threats and evidence: [docs/security.md](docs/security.md).
