# Contributing

Thank you for helping. A few rules keep the pages truthful and the site safe.

## Before you start

- Node 22.18 or newer, then `npm ci`.
- Install the commit hooks: `pre-commit install` (gitleaks, Semgrep, types, lint and unit tests).
  The Semgrep hook needs Semgrep installed (`pip install semgrep`; under WSL on Windows) and
  fails rather than skipping when it is missing.
- A fresh clone uses the fictional businesses in `src/config/businesses.example.json`.

## Making a change

1. One change per branch and pull request.
2. Copy goes in `src/content/site.json`, colours in the `@theme` block of `src/index.css`, site
   settings in `config/site.json`. Components contain no copy, colours, URLs or phone numbers;
   `test/unit/config.test.ts` checks this.
3. Copy must follow [docs/content-rules.md](docs/content-rules.md). If you introduce a new kind
   of risky wording, add it to `test/claims.mjs`.
4. Add or update tests with the change. A bug fix starts with a test that fails.
5. Run `npm run check` and `npm run test:e2e` (set `CHROME_PATH`). Both must pass, and so must CI.
6. Add a dependency only for a stated need with no existing equivalent; check it on the npm
   registry, add it with an exact version (`npm install --save-exact`) and commit the lockfile.

## Reporting problems

Bugs: open an issue with steps to reproduce. Security issues: see [SECURITY.md](SECURITY.md).
