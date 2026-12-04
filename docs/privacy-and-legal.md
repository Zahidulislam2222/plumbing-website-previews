# Privacy, data protection and platform terms

This document records how the site handles personal data and which rules apply to it. It is a
compliance record kept by the developer, not legal advice.

## What data exists

| Data | Collected? | Detail |
|---|---|---|
| Visitor accounts, forms, cookies, analytics | No | None exist |
| Visitor message text | Not by the site | Written in the visitor's browser; leaves only when the visitor taps send, to their own WhatsApp or SMS app |
| Access logs | Yes, at the edge and origin | IP address, path, user agent and time, for security and operation. nginx access logging is off; Caddy keeps an access log on the server |
| Map | Only on request | Tapping "Show the map" loads Google Maps, which receives the visitor's IP address under Google's own terms |
| Business facts | Yes | Name, phone, rating, review count, hours and area, copied from each business's public Google Maps listing |

## Principles applied

- **Minimisation:** no cookies, no tracking, no third-party request until the visitor asks.
- **Accuracy:** every business fact has a check date and the build warns when it is older than
  45 days; a page is left out of the next build 60 days after it was first published.
- **Transparency:** every page says it is a preview and not the official website, and names who
  made it.
- **Control for the business:** a removal link on every page; a removed business's page returns
  404 after the next release.
- **No impersonation:** pages never state guarantees, prices, response times, staff or
  equipment, and never present stock photos as the business's work (enforced by tests, see
  [content-rules.md](content-rules.md)).

## Jamaica: Data Protection Act, 2020

The Act is in force, and data controllers must register with the Office of the Information
Commissioner (registration opened on 1 December 2023). The business facts used here are
published by the businesses themselves, and the site stores no visitor data beyond access logs.
Whether registration is required for this processing is being confirmed with legal advice;
until then the safeguards above apply in full.

## Visitors from other jurisdictions

The site does not target the EU, UK or US, collects no personal data through the page and sets
no cookies, so no consent banner is needed. Access logs are processed for security under
legitimate interest. Cloudflare acts as a processor under its standard terms.

## Platform terms

- **WhatsApp:** links use the public `wa.me` click-to-chat format, so the visitor starts the
  conversation. A WhatsApp link appears only where the business's own listing links to that number.
- **Google Maps:** the map is embedded only after the visitor's tap. If Google changes the
  embed, the page still offers the "Open in Google Maps" link.
- **Fonts:** Inter and Plus Jakarta Sans under the SIL Open Font License, self-hosted.

## Retention

| Item | Retention |
|---|---|
| Preview pages | Left out of the next build 60 days after first publishing (`publishedOn`) |
| Access logs | Kept by the server log service with size-based rotation; a fixed time limit is being set (see [roadmap.md](roadmap.md)) |
| Release archives | Kept by the operator as deployment evidence |

## Contact

Removal requests and privacy questions: the contact link on every page.
