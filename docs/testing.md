# Testing

Results below are from the current release. Run every gate with `npm run check` and
`npm run test:e2e`.

| Gate | Tool | What it proves | Result |
|---|---|---|---|
| Types | TypeScript 7 (`tsc --noEmit`) | Code and config shapes agree | Pass |
| Lint | oxlint (React, hooks, jsx-a11y, unicorn, import rules), warnings fail | Common bugs and accessibility mistakes in JSX | 0 warnings |
| Unit | Node test runner | Data validation, contact links and encoding, message text, star fill, page data, content placeholders, banned claims, configuration boundaries, probe output never naming a secret slug | 32 pass |
| Built output | Node test runner on `dist/` | One page per live business with its own title, link preview and no-script text; page data holds only that business; bundles hold none; home page lists none; no third-party fonts or images; no banned claim | 5 pass |
| Browser | Chrome via playwright-core, axe-core 4.14 (one load test per business, so the count follows the list) | Each page loads at the top with its facts, correct contact channel, no console error and no third-party request; WCAG 2.2 AA (serious and critical) on phone and desktop; keyboard use, skip link, focus never hidden; reduced motion; map only on request; message builder for SMS and WhatsApp; no-script fallback; 404; home page | 19 pass on the 8 live businesses; 15 on the 4 example businesses |
| Secrets | gitleaks (pre-commit and CI) | No credentials in commits | No leaks |
| Code scanning | Semgrep `p/security-audit` (pre-commit and CI) | Known insecure patterns | Pass |
| Dependencies | `npm audit` | Known vulnerable packages | 0 vulnerabilities |
| Live | `npm run probe` | Every business page, headers, home page, 404, favicon on the public site | Pass |
| Release parity | SHA-256 of every file, server and public | Live bytes equal the reviewed build | Identical |

## Negative controls

Tests are checked to fail when they should: a planted "guarantee" phrase fails the content
test; a planted token commit is blocked by gitleaks; the focus-visibility browser test failed
on three hidden links before the fix that made it pass.

## Data used by tests

A fresh clone runs every test on `src/config/businesses.example.json` (four fictional
businesses covering 24-hour and set hours, WhatsApp and SMS, Kingston neighbourhoods and
island-wide service, and ratings from 3.8 to 5.0). The operator's real list runs through the
same tests before every release.

## Not covered by automation

- Screen-reader use with a real reader (NVDA, VoiceOver).
- Link previews inside WhatsApp and SMS on real phones.
- Field performance from real visitors (lab measurements only).
- Load at the 1M+ visitor target (see [scalability.md](scalability.md)).
