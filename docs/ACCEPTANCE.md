# Release candidate acceptance

Verified baseline: 0e4eaf80a15210dc3fa67362e27364c0bf534316.
CI: https://github.com/srivastavaprisha29-ops/FrenchFeral/actions/runs/47166591483 and https://github.com/srivastavaprisha29-ops/FrenchFeral/actions/runs/47166580730.
Detailed benchmark baseline: https://github.com/srivastavaprisha29-ops/FrenchFeral/actions/runs/47166133693.

## Verified in CI
- Curriculum, persistence, SQLite migration and simulated account API tests.
- Chromium browser regression, keyboard and responsive checks.
- Zero detected configured axe violations across 11 initial learning views.
- Local median cold load: desktop 74.2 ms; mobile emulation 161.1 ms; transfer 712611 bytes.
- Package integrity and dependency checks.
- Tightened gates: load under 2 seconds, navigation under 1 second, transfer under 1 MiB, zero detected configured axe violations.

## Subsequent verification evidence
- Chromium, Firefox and WebKit regression matrix; simulated speech recognition lifecycle and account recovery.
- API request boundary tests and packaged-worker CSP enforcement: https://github.com/srivastavaprisha29-ops/FrenchFeral/actions/runs/47523247382.
- Deletion version marker rejects stale initial and later writes, clears learning content and permits restart: https://github.com/srivastavaprisha29-ops/FrenchFeral/actions/runs/47532030107.
- Privacy disclosure explicitly distinguishes retained account-linked version metadata and separate guest storage: https://github.com/srivastavaprisha29-ops/FrenchFeral/actions/runs/47532855328.
- Browser deletion lifecycle candidate d5771f903b0666ca9ef4f522f2a26f346a077363: one workflow passed, second pending at review. Require both and rerun exact final candidate.
- Simulated account tests do not establish real hosting identity or production database safety.

## Remaining release risks
- Real hosting authentication trust boundary and database migration not validated.
- Operation receipts and local pending checkpoints mitigate lost acknowledgments and reload recovery; storage failure, bounded receipt retention and real hosting behavior remain limitations.
- Legacy progression compatibility is implemented; production learner migration still requires validation.
- Speech provider and physical device behavior, native speaker review, complete CEFR coverage and full accessibility conformance are not certified.
- No production latency measurement.

## Deployment decision
Keep PR #1 unmerged until the hosting owner confirms backup, migration ordering, staging acceptance and whether merging automatically deploys. Follow RELEASE.md. Do not tag or claim production certification before live checks pass. Re-run CI on the exact final candidate after any change.
