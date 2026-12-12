CREATE TABLE IF NOT EXISTS rulebook_accounts (
  lookup_key text PRIMARY KEY,
  account_id uuid NOT NULL UNIQUE,
  record bytea NOT NULL,
  UNIQUE (lookup_key, account_id)
);

CREATE TABLE IF NOT EXISTS rulebook_sessions (
  token_hash text PRIMARY KEY,
  lookup_key text NOT NULL,
  account_id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  FOREIGN KEY (lookup_key, account_id)
    REFERENCES rulebook_accounts (lookup_key, account_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS rulebook_sessions_expiry ON rulebook_sessions (expires_at);
CREATE INDEX IF NOT EXISTS rulebook_sessions_account ON rulebook_sessions (lookup_key, account_id);

CREATE TABLE IF NOT EXISTS rulebook_rate_limits (
  bucket text NOT NULL,
  subject text NOT NULL,
  period bigint NOT NULL,
  hits integer NOT NULL,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (bucket, subject, period)
);
CREATE INDEX IF NOT EXISTS rulebook_rate_limits_expiry ON rulebook_rate_limits (expires_at);
