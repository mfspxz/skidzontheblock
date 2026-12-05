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
  wall_count     INTEGER NOT NULL DEFAULT 0,
  cognition_count INTEGER NOT NULL DEFAULT 0,
  store_count    INTEGER NOT NULL DEFAULT 0,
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

-- WO-106: the walls registry (spec 5.4) — the surface
-- store. One row per piece: a signed stroke set on a
-- registered surface (surface ids are the compiled
-- world's, validated against backend/src/surface-registry
-- .js). A piece lives until it is BUFFED (crew event) or
-- COVERED (painted over — the cover ends the covered
-- piece's life, mints its author a letter in wall_letters
-- and any longevity rep it earned into wall_grants, the
-- same claim-then-propose ledger shape as WO-104's
-- rep_grants). wall_buffs is the dawn schedule ledger:
-- one row per (dawn, piece) buffed; the per-dawn count
-- is the operator buff-rate dial enforced server-side.
-- The full signed Noter envelope rides on the piece row
-- so readers re-verify before display (spec 5.1's rule,
-- applied to paint). Stroke sets ride in D1 until the
-- R2 binding of spec 6.6 (ref-file-cas).
CREATE TABLE IF NOT EXISTS wall_pieces (
  piece_id   TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  surface_id TEXT NOT NULL,
  zone       TEXT NOT NULL,
  strokes    TEXT NOT NULL,
  drips      TEXT NOT NULL,
  precip_mm  REAL NOT NULL DEFAULT 0,
  at         INTEGER NOT NULL,
  witnessed  INTEGER NOT NULL DEFAULT 0,
  status     TEXT NOT NULL DEFAULT 'live',
  covers_id  TEXT,
  covered_by TEXT,
  buffed_at  INTEGER,
  buffed_by  TEXT,
  envelope   TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS wall_pieces_by_zone ON wall_pieces (zone, at);
CREATE INDEX IF NOT EXISTS wall_pieces_by_surface ON wall_pieces (surface_id, at);

CREATE TABLE IF NOT EXISTS wall_letters (
  letter_id  TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  kind       TEXT NOT NULL,
  piece_id   TEXT NOT NULL,
  by_account TEXT NOT NULL,
  surface_id TEXT NOT NULL,
  at         INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS wall_letters_by_account ON wall_letters (account_id, created_at);

CREATE TABLE IF NOT EXISTS wall_grants (
  grant_id   TEXT PRIMARY KEY,
  piece_id   TEXT NOT NULL,
  account_id TEXT NOT NULL,
  amount     INTEGER NOT NULL,
  claimed_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS wall_grants_by_account ON wall_grants (account_id, claimed_at);

CREATE TABLE IF NOT EXISTS wall_buffs (
  dawn_key   TEXT NOT NULL,
  piece_id   TEXT NOT NULL,
  by_member  TEXT NOT NULL,
  account_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (dawn_key, piece_id)
);

-- WO-107: the cognition receipt log (spec 6.5). One row
-- per settled model call: the exact-model binding
-- (model/provider/tokenizer verbatim), the line served,
-- and its token cost under the provider's tokenizer.
-- Per-(account, NPC) spend is SUM(cost) over this log —
-- the budget is folded from receipts, never stored as a
-- mutable counter.
CREATE TABLE IF NOT EXISTS cognition_calls (
  call_id    TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  npc_id     TEXT NOT NULL,
  kind       TEXT NOT NULL,
  mode       TEXT NOT NULL,
  model      TEXT NOT NULL,
  provider   TEXT NOT NULL,
  tokenizer  TEXT NOT NULL,
  line_id    TEXT,
  cost       INTEGER NOT NULL DEFAULT 0,
  seal       TEXT NOT NULL,
  at         INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS cognition_calls_by_account ON cognition_calls (account_id, npc_id);
-- WO-106/107 migration for the identities table (run
-- once; a duplicate-column error means it already ran):
--   ALTER TABLE identities ADD COLUMN wall_count INTEGER NOT NULL DEFAULT 0;
--   ALTER TABLE identities ADD COLUMN cognition_count INTEGER NOT NULL DEFAULT 0;
-- WO-201 migration:
--   ALTER TABLE identities ADD COLUMN store_count INTEGER NOT NULL DEFAULT 0;

-- WO-201: the entitlement ledger (spec 7.4) — ownership
-- as a hash-chained ledger per account (proof-ledger
-- pattern): one row per grant/revoke entry, appended and
-- never rewritten; a refund appends the revoke that
-- names the grant's ref. The owned view is folded from
-- these rows on every read. The governor's receipt
-- tables are a different ledger and are never touched
-- by the store (refunds revoke the entry, never the
-- earned world).
CREATE TABLE IF NOT EXISTS entitlements (
  entry_id   TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  seq        INTEGER NOT NULL,
  sku_id     TEXT NOT NULL,
  action     TEXT NOT NULL,
  source     TEXT NOT NULL,
  ref        TEXT NOT NULL,
  prev       TEXT NOT NULL,
  seal       TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (account_id, seq)
);

CREATE INDEX IF NOT EXISTS entitlements_by_account ON entitlements (account_id, seq);

-- WO-302 migration:
--   ALTER TABLE identities ADD COLUMN party_count INTEGER NOT NULL DEFAULT 0;

-- WO-302: block parties (spec 4.4) — scheduled event
-- nights in one zone. A party row fixes the night's
-- window (Vancouver wall-clock, computed by the shared
-- party module) at creation and is never rewritten
-- except by the close, which stamps closed_at and the
-- folded result exactly once. An entrant row fixes the
-- entrant's governor life-chain head (seq + seal) at
-- entry — the baseline anchor the score folds from.
-- The result is a claim over the receipt chains, not a
-- score table: anyone holding the chains re-proves it.
CREATE TABLE IF NOT EXISTS parties (
  party_id   TEXT PRIMARY KEY,
  host       TEXT NOT NULL,
  zone       TEXT NOT NULL,
  night_key  TEXT NOT NULL,
  starts_at  INTEGER NOT NULL,
  ends_at    INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  closed_at  INTEGER,
  result     TEXT
);

CREATE INDEX IF NOT EXISTS parties_by_zone ON parties (zone, starts_at);

CREATE TABLE IF NOT EXISTS party_entrants (
  party_id   TEXT NOT NULL,
  account_id TEXT NOT NULL,
  entry_seq  INTEGER NOT NULL,
  entry_seal TEXT NOT NULL,
  entered_at INTEGER NOT NULL,
  PRIMARY KEY (party_id, account_id)
);

-- WO-402 migration:
--   ALTER TABLE identities ADD COLUMN travel_count INTEGER NOT NULL DEFAULT 0;

-- WO-402: federation (spec 8.2/8.3) — travel documents
-- and their landings. An attestation row is the home
-- block's signed word about one player, stored whole
-- (the envelope is the document; the row is its filing).
-- An arrival row is a foreign attestation honoured
-- here: the weighted standing the receiving block
-- computed from ITS trust dial, and the locker as
-- carried (the entitlement entries themselves live in
-- the entitlements ledger under travel: refs).
-- A defederation row is the operator's signed runtime
-- switch (config can defederate too; either suffices) —
-- appended, never deleted, like everything else here.
CREATE TABLE IF NOT EXISTS federation_attestations (
  attestation_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  dest_block TEXT NOT NULL,
  envelope   TEXT NOT NULL,
  issued_at  INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS federation_arrivals (
  arrival_id     TEXT PRIMARY KEY,
  attestation_id TEXT NOT NULL UNIQUE,
  account_id     TEXT NOT NULL,
  home_block     TEXT NOT NULL,
  raw_rep        INTEGER NOT NULL,
  weighted_rep   INTEGER NOT NULL,
  weight         REAL NOT NULL,
  locker         TEXT NOT NULL,
  arrived_at     INTEGER NOT NULL,
  created_at     INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS federation_arrivals_by_account
  ON federation_arrivals (account_id, arrived_at);

CREATE TABLE IF NOT EXISTS federation_defederations (
  peer_block     TEXT PRIMARY KEY,
  revoke_carried INTEGER NOT NULL,
  envelope       TEXT NOT NULL,
  created_at     INTEGER NOT NULL
);

-- WO-403: syndication (spec 8.2) — papers carried from a
-- peer block into this block's boxes. The row stores the
-- foreign paper's record as republished (its author's
-- signed envelope intact) and this block's endorsement:
-- an operator-signed Noter envelope naming the source
-- block, the paper, its content hash, and the carrier.
-- One carry per (source block, paper): republication is
-- idempotent, and the endorsement on file is the one
-- the box shows.
CREATE TABLE IF NOT EXISTS press_carries (
  carry_id     TEXT PRIMARY KEY,
  source_block TEXT NOT NULL,
  paper_id     TEXT NOT NULL,
  author       TEXT NOT NULL,
  zone         TEXT NOT NULL,
  carried_by   TEXT NOT NULL,
  record       TEXT NOT NULL,
  endorsement  TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  UNIQUE (source_block, paper_id)
);

CREATE INDEX IF NOT EXISTS press_carries_by_zone ON press_carries (zone, created_at);
