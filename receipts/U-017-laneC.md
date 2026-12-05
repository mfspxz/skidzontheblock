# RECEIPT — U-017 CREDITS ALLEY + DIALS DOOR (Lane C)

Date: 2026-11-23 · Builder: Lane C subagent · Status: DONE

Unit numbering: this is the queue's U-017, which is the brainstorm
doc's U-015 (brainstorm #47 BLOCK ZERO PRINTS ITS DIALS + #48 THE
CREDITS ARE A WALKABLE HALLWAY).

## Built

- `client/js/credits.js` (new) — two surfaces, one module:
  - **The credits wall** (`CREDITS_WALL`): every contributor
    (principal, technical direction, Kimi's baseline, the factory
    lanes), every organelle module with its **proof-ledger
    manifest sha256** (stain, replay, sleep, buff, transit,
    weather, jobs), every data source with its licence (OSM under
    ODbL with its provenance pointer, TransLink GTFS-RT,
    Open-Meteo), and the pigeon.
  - `verifyCreditsWall(wall, manifestEntries)` — a panel verifies
    only when its hash equals the LATEST manifest record for its
    artifact; an old signature over old code does not verify.
  - **The walkable alley** (`buildCreditsAlley`): panels alternate
    down two walls, spaced along an alley whose length is the
    brainstorm's four-minute walk at the §3.4 walking pace
    (dial-driven); the last panel is the door back to Main &
    Hastings, pigeon on it. `panelText` renders a panel's lines
    verbatim for the wall painter.
  - **The dials door** (`createDialsDoor`): aggregates the five
    dial registries the estate modules already export —
    STAIN_DIALS, SLEEP_DIALS, BUFF_DIALS, TRANSIT_CONFIG,
    WEATHER_CONFIG — snapshots them (canonical JSON, deep copy),
    seals each posting (FNV-1a chain, the replay.js pattern), and
    re-posts on the first host tick after ANY dial changes,
    including nested dials. Postings keep a history; a tampered
    posting fails `verifyPosting`.

## Acceptance — proven headless

`node tools/credits_test.mjs` → **40 checks, ALL PASS**:
- Every organelle hash on the wall verifies against the REAL
  proof-ledger manifest (`~/workspace/proof-ledger/signatures/
  manifest.jsonl`, parsed live by the test) AND equals the sha256
  of the file on disk — the brainstorm acceptance, checked three
  ways (wall ↔ manifest ↔ disk).
- The OSM panel carries the ODbL licence; contributors and data
  sources are on the wall.
- Alley: one panel per wall entry exactly once, sides alternate,
  positions strictly advance, walk time == the 4-minute dial, the
  door is last and the pigeon is on it.
- Dials door: initial posting on a bare door; no-change ticks do
  not repost; a flat dial change reposts 30 in-game minutes later
  (acceptance: within one in-game hour) with a new seal and the
  new value; a nested dial change (sleep.digChanceByTier.street)
  is caught the same way; history is kept; tampering fails.

`node tools/boot_test.mjs` → BOOT OK, 180 frames, zero throws.
Full suite, no regressions: jobs 46, stain 38, sleep 21, buff 25,
transit OK, weather OK, wo005 PASS, wo006 PASS.

## Maintenance + swap points (read before editing)

- **The wall is a living panel**: when any organelle module is
  re-signed after a change, its wall hash must be re-cut to the
  new manifest hash or `credits_test` fails — by design. That
  failure is the wall doing its job.
- **Posting seal**: the FNV-1a chain is the in-world seal. The
  production swap (noted in the module header) is a proof-ledger
  wsign Ed25519 signature over the same canonical snapshot when
  the RAG office door is wired to the ledger; the posting shape
  does not change.
- **Licence strings** beyond ODbL (TransLink, Open-Meteo) are
  wall copy marked as open data; confirm exact licence wording
  against each source before the Phase 0 ship — flagged, not
  silently asserted.

## Wiring notes (for the main.js owner — NOT done here by design)

1. Place the alley off the Gastown edge of the twin (surfaces from
   U-003): render `buildCreditsAlley().panels` as wall panels at
   their `atM` positions, text from `panelText(entry)`; the door
   panel is the zone exit back to Main & Hastings.
2. The dials door hangs on the RAG office: create one
   `createDialsDoor()` at boot, call `tick(gameMinutes)` from the
   world clock (Lane A's weather/clock owns game time), render
   `door.current()` on the office door; each repost is also the
   moment to wsign the posting into the proof-ledger (swap point
   above).
3. Nothing in this module polls, fetches, or timers (G2) — the
   manifest reaches `verifyCreditsWall` only from the test harness
   and, in production, from a build-time wall-cutting step.

## G4 manual section (draft — for the docs/manual owner to place)

SKIDZ MANUAL §CREDITS: When you're done playing, walk the alley.
It's off Gastown, it takes four minutes, and everything this game
claims is on its walls: who built it, every organelle with the
hash of its signed code, every data source with its licence —
the map itself is OpenStreetMap, ODbL, and the receipts are in
the provenance file. If a hash on that wall ever stops matching
the ledger, the wall is lying and the test suite will say so.
On the RAG office door you'll find the block's dials, posted and
sealed: the buff rate, the dig chances, the death tithe, all of
it. When the operator turns a dial, the posting changes within
the hour, new seal, no quiet edits. ELI25: the credits aren't a
screen you skip. They're a street you walk, and the street is
the receipt.

## Gates

G1: no invariant touched; offline data model (C3). G2: zero
polling — the door is tick-driven by the host clock. G3: walk
time, pace, and the repost window are dials in CREDITS_DIALS; the
door originates no dials of its own. G4: code + tests here;
manual section drafted above.
