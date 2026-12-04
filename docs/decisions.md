# Decisions

Each decision lists the alternatives considered and the event that should make us revisit it.

| Decision | Alternatives | Reason | Revisit when |
|---|---|---|---|
| Prerender one static page per business | Server-side rendering; one generic page | Correct name in every link preview; no runtime to operate or attack | Pages need per-visitor content or forms |
| Embed only that page's business in its HTML | One bundle with all businesses | Anyone could otherwise read the full list of businesses from any page | Never: enforced by a built-output test |
| No backend, database or cookies | Contact form with storage; analytics | Nothing to breach, no consent banner, zero running cost | A feature needs stored data (see roadmap) |
| WhatsApp only where the listing links to it; SMS otherwise | WhatsApp for every number | A WhatsApp link to a number without WhatsApp fails for the visitor | A business confirms its WhatsApp number |
| Map loads on tap, in a sandboxed frame | Always-on map; static map image | No visitor IP goes to Google by default; static maps need a paid key | An owner wants a map visible on load |
| Self-hosted fonts and images | Google Fonts; stock photos | No third-party request on load; no implied photos of the business's work | Never for stock photos |
| Scripted message builder, labelled "not a live chat and not AI" | AI chat assistant | An assistant would speak for a business that has not agreed, and costs money per chat | A business signs up (roadmap) |
| Preview pages expire 60 days after publishing; facts flagged after 45 | No expiry | Limits stale facts about third parties | Owner policy changes (`config/site.json`) |
| oxlint for linting | ESLint with typescript-eslint | typescript-eslint does not support TypeScript 7 | typescript-eslint adds support |
| nginx container behind Caddy and Cloudflare | Managed static hosting | Uses an existing server with isolation limits; no new account or cost | Traffic or availability needs exceed one origin (see scalability) |
| Real business list kept out of the public repository | Publish everything | The list names businesses being approached | Never |
| Release folders with SHA-256 manifests and archives | Deploy from a git checkout | Every live byte is traceable and rollback is a folder switch | A CI deploy pipeline replaces manual release |
