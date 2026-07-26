-- Runs inside the SQLCipher-encrypted database. The encryption itself is
-- handled by PRAGMA key (set in db.ts) before this ever executes, so no
-- column here needs its own encryption — the whole file is opaque on disk.

CREATE TABLE IF NOT EXISTS accounts (
  id                TEXT PRIMARY KEY,
  label             TEXT NOT NULL,
  microsoft_email   TEXT,
  gamertag          TEXT,
  minecraft_username TEXT,
  minecraft_uuid    TEXT,
  skin_url          TEXT,
  notes             TEXT,
  tags              TEXT NOT NULL DEFAULT '[]', -- JSON array

  password          TEXT,
  recovery_email    TEXT,
  recovery_codes    TEXT,
  two_factor_secret TEXT,
  date_of_birth     TEXT,

  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL,
  last_verified_at  TEXT
);

CREATE INDEX IF NOT EXISTS idx_accounts_label ON accounts(label);
