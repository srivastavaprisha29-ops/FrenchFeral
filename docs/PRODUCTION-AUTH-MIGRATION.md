# Production authentication migration

Do not enable AUTH_LINKING_ENABLED or deploy the feature branch until CI passes and production schema is reconciled.

## Preflight
Use the existing frenchferaldb D1 database, not a new database. Record a D1 Time Travel bookmark and export a backup. Inspect:
```sql
SELECT name, sql FROM sqlite_master WHERE type IN ('table','index') ORDER BY name;
SELECT COUNT(*) FROM learner_progress;
SELECT COUNT(*) FROM auth_sessions;
```
Do not export session tokens or learner content into chat. Confirm learner_progress has revision, generation, imported_guest and progress with the 262144 length constraint. Check migration history if present. The original schema may have been initialized manually; do not replay 0000–0002 blindly.

## Upgrade
After confirming baseline schema, apply only missing additive migrations 0003_multi_provider_auth.sql, 0004_link_intents.sql, 0005_link_oauth_states.sql and 0006_link_challenges.sql in order. Inspect actual schema against each file; IF NOT EXISTS does not repair incompatible tables. Recheck learner row counts and schema. Do not delete or recreate learner_progress. Reconcile migration history separately before enabling automated migration application.

## Activation
Configure GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, RESEND_API_KEY and AUTH_FROM_EMAIL in Cloudflare runtime settings; never commit secrets. Google callback: https://frenchferal.srivastavaprisha29.workers.dev/api/auth/google/callback . Verify sender domain and OAuth audience. Deploy only reviewed green code. Keep linking disabled until provider configuration and migration checks pass. After verifying migrations, set AUTH_IDENTITY_SCHEMA_READY=true before enabling AUTH_LINKING_ENABLED=true. Keep AUTH_IDENTITY_SCHEMA_READY=true permanently while identity mappings exist, including when disabling new linking. Verify both login methods still resolve the same account with linking disabled.

## Acceptance
Verify guest mode, existing GitHub account progress, Google login, email registration/verification/login/reset, both linking proofs, invalid/replayed/expired code rejection, cancellation, cross-device progress, logout and deletion. Use disposable test accounts. Verify production smoke and browser tests. Confirm real email delivery and Worker CPU limits for password hashing. Publish v1.0.0 only after all gates pass.

## Rollback
Before activation, redeploy prior known-good code if needed; additive tables may remain. After real links exist, preserve identity mappings and use a compatible rollback build. Never restore a database bookmark without evaluating loss of writes since that bookmark.
