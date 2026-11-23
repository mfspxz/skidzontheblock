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

-- WO-102: identity pins. One Ed25519 public key per account,
-- pinned at registration; a different key is a conflict,
-- never a silent re-pin. The two counters are the author's
-- version-vector positions on their two Noter streams:
-- envelope_count for governor sync, stain_count for the
-- haunting stream (WO-103).
CREATE TABLE IF NOT EXISTS identities (
  account_id     TEXT PRIMARY KEY,
  key_id         TEXT NOT NULL,
  public_key     TEXT NOT NULL,
  envelope_count INTEGER NOT NULL DEFAULT 0,
  stain_count    INTEGER NOT NULL DEFAULT 0,
  note_count     INTEGER NOT NULL DEFAULT 0,
  paper_count    INTEGER NOT NULL DEFAULT 0,
  created_at     INTEGER NOT NULL
);
-- WO-104/105 migration for DBs created before the notes /
-- press streams existed (run once; a duplicate-column error
-- means it already ran):
--   ALTER TABLE identities ADD COLUMN note_count INTEGER NOT NULL DEFAULT 0;
--   ALTER TABLE identities ADD COLUMN paper_count INTEGER NOT NULL DEFAULT 0;

-- WO-103: the haunting registry (spec 4.1). The stain index
-- is zone-keyed (reads on zone entry only, G2); replay blobs
-- are the sealed input logs the stains name — D1 carries
-- them until the Worker grows the R2 binding of spec 6.6.
CREATE TABLE IF NOT EXISTS stains (
  stain_id   TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  zone       TEXT NOT NULL,
  x          REAL NOT NULL,
  y          REAL NOT NULL,
  at         INTEGER NOT NULL,
  cause      TEXT NOT NULL,
  tier       TEXT NOT NULL,
  char_name  TEXT NOT NULL,
  replay_ref TEXT NOT NULL,
  views      INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS stains_by_zone ON stains (zone, at);

CREATE TABLE IF NOT EXISTS replays (
  replay_ref TEXT PRIMARY KEY,
  log        TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- WO-104: the notes registry (spec 4.3). Notes are
-- template-phrase compositions — the parts column is a JSON
-- array of phrase-part ids, validated against the shared
-- grammar before storage; there is no free-text column
-- because a note has no free text. Ratings are one row per
-- (note, rater); rep_grants is the trickle ledger (one row
-- per rating under the cap, claimed exactly once).
CREATE TABLE IF NOT EXISTS notes (
  note_id    TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  zone       TEXT NOT NULL,
  x          REAL NOT NULL,
  y          REAL NOT NULL,
  at         INTEGER NOT NULL,
  parts      TEXT NOT NULL,
  ratings    INTEGER NOT NULL DEFAULT 0,
  rep_issued INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS notes_by_zone ON notes (zone, at);

CREATE TABLE IF NOT EXISTS note_ratings (
  note_id    TEXT NOT NULL,
  rater_id   TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (note_id, rater_id)
);

CREATE TABLE IF NOT EXISTS rep_grants (
  grant_id   TEXT PRIMARY KEY,
  note_id    TEXT NOT NULL,
  account_id TEXT NOT NULL,
  amount     INTEGER NOT NULL,
  claimed_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS rep_grants_by_account ON rep_grants (account_id, claimed_at);

-- WO-105: the press registry (spec 5.1/5.3) — the press
-- ledger. One row per issue, appended on publish and never
-- rewritten. effective_zones is computed at publish from
-- the publisher's server-side tier (distribution reach is
-- the T3+ perk, 5.3); the envelope column carries the full
-- signed Noter envelope so readers can re-verify the issue
-- before displaying it. Issue bodies ride in the pages
-- column until the R2 binding of spec 6.6.
CREATE TABLE IF NOT EXISTS papers (
  paper_id          TEXT PRIMARY KEY,
  account_id        TEXT NOT NULL,
  masthead          TEXT NOT NULL,
  issue_no          INTEGER NOT NULL,
  published_at      TEXT NOT NULL,
  pages             TEXT NOT NULL,
  zone_distribution TEXT NOT NULL,
  home_zone         TEXT NOT NULL,
  effective_zones   TEXT NOT NULL,
  print_cost        INTEGER NOT NULL,
  envelope          TEXT NOT NULL,
  created_at        INTEGER NOT NULL,
  UNIQUE (account_id, masthead, issue_no)
);

CREATE INDEX IF NOT EXISTS papers_by_masthead ON papers (masthead, issue_no);
