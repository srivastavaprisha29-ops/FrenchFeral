CREATE TABLE IF NOT EXISTS auth_link_intents (
 token_hash TEXT PRIMARY KEY,
 session_hash TEXT NOT NULL,
 canonical_user_id TEXT NOT NULL,
 candidate_provider TEXT NOT NULL CHECK(candidate_provider IN ('github','google','email')),
 candidate_subject TEXT,
 current_proven INTEGER NOT NULL DEFAULT 0 CHECK(current_proven IN (0,1)),
 expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_link_intents_expiry ON auth_link_intents(expires);
