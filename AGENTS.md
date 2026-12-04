# Plumbing previews: agent rules (Codex and other agents)

Keep this file and `CLAUDE.md` identical in substance. Global rules apply; numbers below refer to them.

## Read first
`memory/MEMORY.md` (current state), `TASKS.md` (tracker), `PROJECT-DOSSIER.md` §2 requirements
and §3 architecture, `DESIGN.md`. All private except `DESIGN.md`. Then verify against source
and tests: documents orient, they do not prove behaviour (Rules 4, 25).

## Commands
- `npm ci`, `npm run dev`, `npm run build`, `npm run serve`
- Gates: `npm run check` (types, oxlint, unit, build, built-output) and `npm run test:e2e`
  (needs `CHROME_PATH`). Run both after every change (Rule 15).
- `npm run probe` checks the live site read-only.
- Release: `npm run build && npm run stage-release`, then follow
  `memory/deployment/CHECKPOINT.md`. Deploying needs the owner's explicit go-ahead (Rule 9).

## Hard rules for this project
1. **Facts only.** A page states only what the business's Google Maps listing shows (name,
   phone, rating, review count, hours, area, WhatsApp link) or neutral advice. Never add
   guarantees, warranties, prices, response times, staff titles, equipment, "live" or
   availability promises. Add any new risky phrase to `test/claims.mjs`.
2. **Recheck before publishing.** Update `factsCheckedOn` when you re-read a listing. Set
   `whatsapp` only if the listing itself links to WhatsApp.
3. **One owner per value (Rule 12).** Copy: `src/content/site.json`. Facts:
   `src/config/businesses.json` (private, never committed; fresh clones use
   `businesses.example.json`). Site settings: `config/site.json`; tooling/server settings (never bundled): `config/operations.json`. Colours/fonts: `@theme` in
   `src/index.css`. Secrets/ports: release `.env` + `CREDENTIALS.md`.
4. **No third-party request on page load.** Fonts and images are self-hosted; the map loads
   on click. Keep the CSP in `deploy/nginx.conf.template` strict; `serve-dist` enforces it locally.
5. **LF line endings** in `deploy/`: files are hashed against the server.
6. Do not add a dependency without a stated need and registry check (Rule 14).
   `typescript-eslint` does not support TypeScript 7; lint is oxlint.

## Protected
- `memory/deployment/` release folders, manifests and archives: evidence, never delete.
- The shared server: touch only this app's release folder and its own Caddy site file.
  Never change the shared Caddyfile, Docker daemon config or other apps.
- The public repository never contains the real business list, server addresses or secrets.
- No outreach message is ever sent by an agent; the owner sends.
- Any future `my-project-view/` stays locked (Rule 6).
