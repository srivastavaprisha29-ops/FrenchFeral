CREATE TABLE IF NOT EXISTS auth_identities (
 provider TEXT NOT NULL CHECK(provider IN ('github','google','email')),
 subject TEXT NOT NULL,
 user_id TEXT NOT NULL,
 PRIMARY KEY(provider,subject)
);
CREATE INDEX IF NOT EXISTS auth_identities_user ON auth_identities(user_id);
CREATE TABLE IF NOT EXISTS email_credentials (
 email TEXT PRIMARY KEY,
 user_id TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL,
 salt TEXT NOT NULL,
 verified INTEGER NOT NULL DEFAULT 0 CHECK(verified IN (0,1))
);
CREATE TABLE IF NOT EXISTS email_auth_tokens (
 token_hash TEXT PRIMARY KEY,
 email TEXT NOT NULL,
 purpose TEXT NOT NULL CHECK(purpose IN ('verify','reset')),
 expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS email_auth_tokens_expiry ON email_auth_tokens(expires);
CREATE TABLE IF NOT EXISTS auth_rate_limits (
 bucket TEXT PRIMARY KEY,
 attempts INTEGER NOT NULL,
 expires INTEGER NOT NULL
);
