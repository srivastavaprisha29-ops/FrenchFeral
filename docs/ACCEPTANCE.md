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

## Remaining release risks
- Real hosting authentication trust boundary and database migration not validated.
- Account writes may be ambiguous if a server commits but the response is lost; offline pending writes are not durable across reload.
- Legacy learner progression thresholds changed; existing users may need additional checkpoints.
- Speech provider and physical device behavior, native speaker review, complete CEFR coverage and full accessibility conformance are not certified.
- No production latency measurement.

## Deployment decision
Keep PR #1 unmerged until the hosting owner confirms backup, migration ordering, staging acceptance and whether merging automatically deploys. Follow RELEASE.md. Do not tag or claim production certification before live checks pass. Re-run CI on the exact final candidate after any change.
