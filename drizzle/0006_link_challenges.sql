CREATE TABLE IF NOT EXISTS auth_link_challenges (
 token_hash TEXT PRIMARY KEY,
 intent_hash TEXT NOT NULL,
 session_hash TEXT NOT NULL,
 provider TEXT NOT NULL CHECK(provider IN ('github','google')),
 subject TEXT NOT NULL,
 stage TEXT NOT NULL CHECK(stage IN ('owner','candidate')),
 expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_link_challenges_expiry ON auth_link_challenges(expires);
