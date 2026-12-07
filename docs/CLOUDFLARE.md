# Independent Cloudflare release

Production worker: frenchferal
Database binding: DB (frenchferaldb)
Guest learning must remain available without authentication.

## Database initialization
Use Wrangler D1 migrations on the confirmed new database only:
```sh
npx wrangler d1 migrations apply frenchferaldb --remote
npx wrangler d1 migrations list frenchferaldb --remote
```
Run after checking the database ID in wrangler.jsonc and confirming the target is empty. Never target the original managed Sites database.

## Authentication acceptance
Use GitHub OAuth authorization code flow with single-use state, PKCE where supported, server-side token exchange and stable numeric GitHub user ID. Store only an opaque session identifier in a Secure HttpOnly SameSite=Lax cookie. Store hashed session identifiers with expiry in D1. Never accept caller-supplied identity headers on independent hosting. Keep provider tokens out of browser storage and logs. Revoke sessions on logout. Protect writes with origin and learner checks. Guest mode remains available during provider failure.

OAuth callback: https://frenchferal.srivastavaprisha29.workers.dev/api/auth/callback
Secrets must be configured through Cloudflare, never committed or pasted into chat.

## Release gates
Verify exact candidate CI, migration history, OAuth state/replay rejection, session expiry/logout, two-account isolation, guest fallback and live deployment. Do not enable login until these gates pass. Existing managed Sites data is not automatically transferred.
