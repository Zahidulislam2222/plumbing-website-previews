# Roadmap

Items are ordered by value. Each lists what "done" means, so progress is checked by evidence,
not by intention. Completed work is recorded in [CHANGELOG.md](../CHANGELOG.md).

## Next

| # | Item | Done when |
|---|---|---|
| 1 | Tiered caching at the CDN, so edge locations fill from a regional tier | Origin requests stay flat during a traffic test |
| 2 | One-minute external uptime monitor with alerts | Monthly availability reported against the 99.9% objective |
| 3 | Fixed retention for server access logs | Logs older than the set period are removed automatically |
| 4 | Container image vulnerability scan in CI | Scan runs on every release; high findings block release |
| 5 | Manual screen-reader pass (NVDA and VoiceOver) and real-phone link-preview check | Findings fixed or recorded |

## Scale

| # | Item | Done when |
|---|---|---|
| 6 | Staged load test: 10k, 100k, then 1M simulated visitors at the edge (budget agreed first) | Error rate, p95 load time, edge hit ratio and origin load recorded at each stage |
| 7 | Second origin (or object storage) behind the same CDN | Either origin can be stopped without errors for visitors |
| 8 | Split the main bundle by section | Lab LCP stays under 2.5 s with more sections |

## Product

| # | Item | Done when |
|---|---|---|
| 9 | Owner sign-up flow: a business that wants its site gets its own domain and a full site from the same build | First business moved from preview to live site |
| 10 | Business-approved assistant for signed businesses only: answers from that business's checked facts, cost caps, AI disclosure, human hand-off, held-out evaluation set | Evaluation thresholds met; the page works with the assistant switched off |
| 11 | Enquiry form for signed businesses with a minimal backend (validation, rate limits, spam protection, retention limits, data processing terms) | Security and privacy review passed; form delivery tested end to end |
| 12 | Real Google reviews shown with the owner's agreement | Reviews stored with source and date; removal honoured |
| 13 | Owner dashboard to update hours and photos | Changes go through the same validation and claims checks |

Items 10–13 add a backend. Each will be designed against [security.md](security.md) and
[privacy-and-legal.md](privacy-and-legal.md) before any code is written.
