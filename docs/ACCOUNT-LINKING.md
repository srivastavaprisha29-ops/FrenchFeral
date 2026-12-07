# Account linking release gate
Existing GitHub IDs (github:<id>) must remain canonical for existing learners. Google and email identities must not be linked by matching email addresses.
Require a fresh proof of the current account and a separate, fresh proof of the candidate identity, bound to a single-use expiring linking intent and the current session. Require same-origin POST for intent creation and final confirmation.
If the candidate identity already owns progress or is linked to another canonical account, reject linking without changing either account. Do not silently merge learning histories.
Linking must be atomic and enforce uniqueness of provider and subject. All login routes must resolve the same canonical identity after linking. Existing sessions for a newly linked identity must be revoked. Recovery must not allow bypassing either proof.
Acceptance tests: expired intent, replay, wrong session, provider mismatch, duplicate identity, concurrent linking, preexisting progress conflict, unchanged canonical progress, login via both providers, session revocation.
Do not expose linking UI until these tests pass. This document is a specification, not an implemented feature.
