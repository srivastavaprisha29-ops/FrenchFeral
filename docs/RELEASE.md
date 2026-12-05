# FrenchFeral release candidate runbook

## Scope
Guest-first French practice, 30 core lessons, 546 conjugation exercises, adaptive vocabulary and revision, placement, listening, 11 Paris scenarios, eight advanced reading/writing units, optional account sync. Advanced units are introductory B2-oriented material, not a complete CEFR B2 curriculum. Browser speech recognition is optional and transcript matching is not phonetic assessment.

## Preflight
- Run node scripts/build.mjs and node scripts/release-check.mjs; review package sizes and dependency integrity.
- Review all accessibility findings, including noncritical findings; automated checks are not certification.
- Record measured loading performance on representative devices; package size is not a latency benchmark.
- Require curriculum and browser jobs green for the exact candidate SHA.
- Confirm hosting project and DB binding against .openai/hosting.json.
- Identify the currently deployed revision and record its rollback procedure.
- Confirm migration history; do not rerun an applied migration.
- Obtain an authorized database backup or recovery point and test restoration in a separate environment. Never export learner data into GitHub.
- Confirm hosting authentication headers are injected by trusted infrastructure and cannot be supplied by external clients.

## Staging migration
Apply drizzle/0001_extended_progress.sql through the hosting provider's supported migration mechanism, after 0000. Use transactional migration execution; do not execute individual destructive statements against production manually.
Record row count before and after, compare revision/generation/import flags and verify JSON validity. Use synthetic test accounts to verify payloads over 4096 characters, account isolation, stale revision conflicts, reset and deletion. Do not log private draft text.

## Production rollout
Only after staging acceptance and authorized backup: apply migration before deploying the new worker. The expanded schema accepts old payloads, but the old application may strip extended fields on writes; minimize mixed-version traffic. Verify the exact deployed commit and DB binding.
Run node scripts/production-smoke.mjs against the authorized deployment URL. Check GET /, module MIME types, guest navigation, lesson completion, grammar revision, dictation, conversation and draft reload. Use two authorized test accounts and two browser contexts to check sync, import, reset, deletion and stale writes. Verify unauthenticated API rejection and private/no-store response headers. Test optional microphone permission denial. Record pass/fail, date, candidate SHA and environment without personal data.

## Rollback
Stop writes or use maintenance mode if integrity is at risk. Prefer a forward fix or a compatible worker retaining extended fields. Do not blindly roll back to the old 4096-character schema or old sanitization code: either can lose new data. Restore a backup only with explicit authorization and an assessment of writes since the recovery point. Verify row counts and synthetic account operations after recovery.

## Release gate
No production-ready claim until staging and production smoke checks pass. Record remaining browser/CEFR limitations in release notes. Tag only the verified release commit.
