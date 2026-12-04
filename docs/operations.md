# Operations

Server details (host, accounts, ports) are kept in the operator's private release record, not
in this repository. This document gives the procedures.

## Release

1. `npm run check` and `npm run test:e2e` pass; changes are committed.
2. `npm run build && npm run stage-release` creates a numbered release folder (built site,
   container definition, rendered nginx and Caddy files, environment copied from the previous
   release), a SHA-256 manifest and a compressed archive. It refuses to overwrite anything.
3. **Drift check:** hash the files of the live release on the server and compare them with its
   manifest. If they differ, stop and reconcile before deploying.
4. Upload the archive, verify every hash on the server, test the nginx configuration with the
   pinned image, then `docker compose up -d --wait` with the new release and point `current` at it.
5. **Parity check:** download every built file through the public site and compare its bytes
   with the local build; run `npm run probe`.
6. Pages refresh at the Cloudflare edge within 5 minutes (edge cache window); hashed assets
   change name on every release, so nothing needs purging.

## Rollback

Start the previous release folder with `docker compose up -d --wait` and point `current` back.
Drilled: under 10 seconds each way, healthy both ways, byte parity re-checked afterwards. There
is no data to restore.

## Runbooks

| Situation | Steps |
|---|---|
| Add or update a business | Recheck the listing; edit the private business list with today's check date; run the gates; release |
| Remove one page (owner request or expiry) | Delete the entry (or let it expire); release; the address returns 404 |
| Take the whole site offline | `docker compose down` for the current release; to retire it, remove only this site's Caddy file, validate and reload Caddy, and delete its DNS record |
| Certificate error at Cloudflare (525/526) | Check Caddy's log for ACME errors for this host; confirm DNS points at the origin; Caddy retries automatically |
| Probe or uptime alert | Run `npm run probe`; check container health; roll back if the last release is the cause |
| Facts older than 45 days (build warning) | Recheck each listing, update the dates, release |

## Change control

- One change per branch, reviewed before merge; CI must pass.
- Every escaped defect gets a row in [DEFECT-LOG.md](../DEFECT-LOG.md) with the gate added.
- Releases never edit files on the server by hand; the local build is the source of truth.
