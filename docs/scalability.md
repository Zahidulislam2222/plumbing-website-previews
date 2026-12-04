# Scalability: toward a 1M+ visitor burst

**Target:** a burst of 1,000,000+ visitors opening pages within about one minute (the way a
shared link spreads), with pages still loading in under 2.5 s on a mid-range phone and no change
to the code. This is a target with a design and a proof plan; it has not been load tested.

This document separates what is **verified today** from the **design** that meets the target
and the **roadmap** steps that prove it.

## Why a static site scales this way

Every page is a prerendered file. Nothing is computed per visitor, no database is read and no
session is held. A visit is a handful of file downloads, which a CDN can serve from memory at
any of its locations, so capacity is set by the CDN, not by the origin server.

## Workload model

| Item | Value | Source |
|---|---|---|
| Requests per first visit (phone) | ~6: page, JS, CSS, 2–3 font files | Browser test request log |
| Bytes per first visit (phone) | 218 KB transferred | Lab measurement, throttled phone (Verified) |
| Page HTML | ~1–3 KB compressed per page | Built output |
| Largest asset | Main JS bundle, ~127 KB compressed, cached for one year (`immutable`) | Built output |
| three.js hero | ~140 KB compressed, desktops only, loaded after the page | Built output |
| Repeat visit | Page only (~2 KB); everything else from the browser cache | Cache headers |

**Burst arithmetic:** 1,000,000 visitors arriving within 60 seconds is about 16,700 visits per
second, about 100,000 requests per second and about 3.6 GB/s at the edge for first visits.
That is ordinary CDN load. The design goal is that almost none of it reaches the origin.

## Design for the target

| Layer | Role in the burst | Status |
|---|---|---|
| Hashed assets (`/assets/*`) | Cached at the edge and in browsers for a year; filenames change on every release, so no purge is needed | Verified: `Cache-Control: public, max-age=31536000, immutable`, served from the edge |
| HTML pages | Cached at the edge for 5 minutes, so each edge location asks the origin about once per page per window; browsers still revalidate (`no-cache`) | Verified: Cloudflare cache rule for this host only; second request shows `cf-cache-status: HIT` |
| Origin (nginx) | Serves cache misses only; static files from memory; isolated container; accepts at most 100 file requests per second in total (burst 250; `origin` in `config/operations.json`) and answers 429 beyond that. Redirects and refused methods are answered before this limit; they cost almost nothing and Cloudflare is in front of them, which protects the shared server | Verified: healthy at 6 MB of its 128 MB limit; limit in `deploy/nginx.conf.template` |
| DDoS and abuse | Cloudflare proxy absorbs volumetric traffic; origin port not exposed | Verified: origin unreachable directly |
| Data | None per visitor, so there is no database or session layer to scale | By design |

Because pages are cached at the edge, origin traffic depends on the number of pages and edge locations,
not on the number of visitors: roughly *pages × edge locations ÷ cache window*. For 8 pages,
about 300 locations and a 5-minute window, that is under 10 requests per second at the origin
during any burst, well inside a single nginx container's capacity.

## Bottlenecks and how each is removed

| Bottleneck | Trigger | Response |
|---|---|---|
| Edge cache misses in a burst exceed the origin limit | 429 responses or origin CPU above 50% | Enable tiered caching so edge locations fill from a regional tier, not the origin |
| Single origin server | Origin outage during a campaign | Second origin or object-storage copy behind the same CDN (roadmap step 4) |
| Bundle size on slow networks | Lab LCP above 2.5 s | Split the main bundle by section; the 3D hero is already separate |
| Pages updating after a release | A release during a burst | Pages refresh at the edge within 5 minutes; hashed assets never need purging |

## Proof plan

Capacity at this scale is proven by measurement, not arithmetic. The roadmap includes a staged
load test (10k, 100k, then 1M simulated visitors over a short window) against the edge, run with
the CDN provider's guidance and a budget agreed in advance, recording edge hit ratio, origin
requests per second, error rate and p95 page load.
