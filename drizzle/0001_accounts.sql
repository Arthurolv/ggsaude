CREATE TABLE IF NOT EXISTS gg_accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  recovery_hash TEXT NOT NULL,
  auth_version INTEGER NOT NULL DEFAULT 0,
  legacy_player_id TEXT UNIQUE REFERENCES players(id),
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS gg_sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES gg_accounts(id) ON DELETE CASCADE,
  auth_version INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS gg_sessions_expiry ON gg_sessions (expires_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS gg_auth_limits (
  bucket TEXT NOT NULL,
  window_started INTEGER NOT NULL,
  attempts INTEGER NOT NULL,
  PRIMARY KEY (bucket,window_started)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS gg_auth_limits_window ON gg_auth_limits (window_started);

