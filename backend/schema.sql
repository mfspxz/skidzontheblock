-- SkidZ governor (WO-101) — D1 schema for skidz-governor-db.
-- The receipt chain is the game's memory (spec 6.3/6.4): one
-- row per receipt, two live scopes per account (account chain
-- persists across deaths; life chain is per character), plus
-- the archive startLife() moves whole lives into.
-- Reads happen on player events only (G2): the Worker touches
-- D1 only while answering a request. No polling, ever.

CREATE TABLE IF NOT EXISTS accounts (
  account_id    TEXT PRIMARY KEY,
  envelope_head TEXT NOT NULL DEFAULT 'GENESIS',
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS receipts (
  account_id TEXT NOT NULL,
  scope      TEXT NOT NULL,
  seq        INTEGER NOT NULL,
  type       TEXT NOT NULL,
  data       TEXT NOT NULL,
  prev       TEXT NOT NULL,
  seal       TEXT NOT NULL,
  PRIMARY KEY (account_id, scope, seq)
);

CREATE TABLE IF NOT EXISTS archived_lives (
  account_id TEXT NOT NULL,
  life_index INTEGER NOT NULL,
  seq        INTEGER NOT NULL,
  type       TEXT NOT NULL,
  data       TEXT NOT NULL,
  prev       TEXT NOT NULL,
  seal       TEXT NOT NULL,
  PRIMARY KEY (account_id, life_index, seq)
);

CREATE TABLE IF NOT EXISTS rate_counters (
  account_id   TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count        INTEGER NOT NULL,
  PRIMARY KEY (account_id, window_start)
);
