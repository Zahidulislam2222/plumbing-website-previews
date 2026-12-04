# Reliability

## Objectives

| Indicator | Objective | How it is measured |
|---|---|---|
| Availability of business pages | **Target 99.9% per month** (at most 43 minutes unavailable), above the 99% floor | External probe: every business page returns 200 with its own title and security headers. Today it runs every 3 hours, which confirms the site is up but cannot measure a 43-minute monthly budget; a one-minute monitor (roadmap) is needed to measure the target |
| Correctness | Every page shows only its own business's checked facts | Built-output tests on every release; live probe |
| Recovery time (RTO) | Under 5 minutes to the previous release | Rollback drill (Verified: under 10 seconds) |
| Data loss (RPO) | Not applicable: the site stores no data; every release is archived | Release manifests and archives |

Error budget: 43 minutes a month. If an incident uses more than half of it, releases pause
until the cause is fixed and a test covering it is added (see [DEFECT-LOG.md](../DEFECT-LOG.md)).

## What keeps the site up

- Static files only: no database, queue or session store that can fail.
- Cloudflare in front: absorbs traffic spikes and attacks; serves pages from its edge cache
  (5-minute window) and assets for a year, so short origin hiccups are not seen by most visitors.
- Health check inside the container (`/healthz`, every 15 s); Docker restarts the container if its process exits (`restart: unless-stopped`).
- Releases switch only after the new container reports healthy; the old release stays on disk.
- Automatic certificate renewal by Caddy, with renewal scheduled weeks before expiry.

## Monitoring

| Check | Frequency | Status |
|---|---|---|
| `npm run probe` (pages, headers, home page, 404, favicon) | Every release and on demand | Verified |
| GitHub Actions `uptime` workflow runs the probe (business pages from the `PROBE_SLUGS` secret) and GitHub emails the owner on failure | Every 3 hours | Active on the public repository |
| One-minute external monitor with alerting | Continuous | Roadmap |

## Failure modes

| Failure | Effect | Response |
|---|---|---|
| Origin container stops | Cloudflare returns an error for pages not cached | Docker restarts it; else start the current release (runbook in [operations.md](operations.md)) |
| Bad release | Wrong or broken pages | Roll back to the previous release folder (under 10 seconds, tested) |
| Certificate renewal fails | Cloudflare 525/526 errors | Caddy retries; runbook checks the ACME log |
| Google Maps embed changes | Map does not draw | The page keeps its "Open in Google Maps" link; no other part depends on it |
| Business facts go stale | Wrong hours or rating | Build warns when a check is older than 45 days; a page is left out of the next build 60 days after it was first published |
