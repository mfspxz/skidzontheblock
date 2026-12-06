# RFC-003 — skidzontheblock: Engineering Onboarding

Status: ACTIVE · Date: 2026-11-23 · Author: Luci (Muse), for Zack Cameron
Companions: RFC-001 (Vanity Press — invariants), RFC-002 (The Estate Is
The Engine — dogfood map). This RFC is the engineering contract: how the
game is built, where things live, and what "done" means. It does not
override RFC-001 invariants C1–C6 or the design spec.

## 1. What this is

SkidZ on the Block is a 1:1 digital-twin survival game of Vancouver's
Downtown Eastside, and the vanity press / business card for the Cute
City / Lucidota estate. The estate's real products (VanCan, Noter,
Fourthwheel, ADHkey, Flail My Phone, the crypto work) appear in-game as
literal tie-ins, and the game itself runs on the estate's organelle
system — playing it is using the stack.

Shipping targets, in order:
1. Browser build (`client/`) — the V1 shipping target. Vanilla JS, no
   framework, no build step.
2. Godot project (`godot/`) — the supported desktop foundation.
   Imported, not yet the shipping target.

## 2. Design authority (read in this order)

1. `docs/RFC-001-VANITY-PRESS.md` — the six invariants (C1–C6). A
   deliverable that violates one fails regardless of its own acceptance.
2. `docs/DESIGN-SPEC-2026-11-22.md` — the full game spec (world,
   character/status, factions, press, store, netcode, federation).
3. `docs/DEV-PLAN-WORK-ORDERS-2026-11-22.md` — phases 0–4 as work
   orders WO-001…WO-403 + cross-cutting WO-X01…X05. An order's
   acceptance receipt is the only definition of done. Orders do not
   freelance scope.
4. `docs/RFC-002-THE-ESTATE-IS-THE-ENGINE.md` — which estate organelle
   powers which game system (proof-ledger → papers, Noter → sync
   envelopes, exchange → NPC cognition, SupDox → in-world manuals,
   translink-repeater → live transit, governor → receipts).
5. `FACTORY-QUEUE.md` — the live board. Unit status lives there and
   nowhere else.
6. `docs/production-package/PRODUCTION-PACKAGE.md` — canon expansion:
   150 verified units (U-001…U-150), worked in dependency order after
   the U-0xx queue.

Global gates on every order (from the dev plan):
- G1. RFC-001 invariants hold.
- G2. No D1 polling loops, anywhere, ever. Reads happen on player
  events only.
- G3. Numbers are literal; dials are config, never constants buried
  in code.
- G4. Every deliverable = code + tests + its SupDox manual section,
  or it is not done.

## 3. Architecture

### 3.1 Client (`client/js`, 56,144 lines across 105 files — `find client/js -name '*.js` | xargs wc -l`, re-run 2026-12-06)

Vanilla ES modules + Canvas 2D. `index.html` → `js/main.js` (bootstrap,
frame loop) → the v1 module set, which carries the real weight:

| File | Lines | Role |
|---|---|---|
| `js/dtes-places.js` | 5,456 | GENERATED place data (907 real places, counted 2026-12-06). Never hand-edit; regenerate (§3.3). |
| `js/v1-entities.js` | 2,698 | NPC/entity layer |
| `js/v1.js` | 1,627 | V1 game core |
| `js/map.js` | 1,952 | World rendering, bus/SkyTrain drawing |
| `js/minigames-extra.js` | 436 | Minigames |
| `js/ui.js` | 2,090 | HUD/menus |
| `js/v1-economy.js` | 591 | Economy |
| `js/v1-secret.js` | 452 | Secrets layer |
| `js/juice.js` | 348 | Screen shake, hit flashes, particles, hitstop (wired into main.js) |
| `js/v1-merch.js` / `v1-sros.js` / `v1-native-block.js` / `v1-spray.js` | 218–691 | Merch, SROs, Native Block, spray publishing |
| `js/rag.js` | 223 | The Cute City RAG, issue #1, in-game (R reads/closes) |
| `js/systems/` | mostly stubs | dialogue.js (89) and economy.js (319) are real; day/stealth/trust are 1-line placeholders — the live systems are in the v1 modules. Do not be fooled by the directory name. |

### 3.2 World data (`data/`)

Frozen OSM extracts with provenance (`data/PROVENANCE.md`, ODbL).
Compiled world: 21,537 × 7,563 px at 8 px/m (2,692 × 945 m), 2,157
buildings, 2,490 roads, 1,489 POIs, 4,647 surfaces, 34.2% collision
coverage. Reruns of the compiler are byte-identical (sha256-verified).

### 3.3 Tooling (`tools/`) — 100% Rust

Dev tooling is Rust-only (estate rule; Python retired to
`tools/python-legacy/`, provenance only). `tools/rust/` (crate
`skidz-tools`): compile-world, build-corners, build-dtes-places,
fetch-osm, fetch-sro, nim-package, nim-request, validate-features,
estate-demo. Byte-identical outputs vs the retired Python are the
acceptance bar for any port. The one declared JS carve-out is the
browser-platform test harness:

- **Boot test (the gate):** `node tools/boot_test.mjs` — imports
  main.js headless, pumps 180 frames, must report zero throws.
  No unit is done with a red boot test.

### 3.4 Live services the game consumes

- **translink-repeater** (Cloudflare Worker, estate infra):
  `/v1/vehicles | /v1/trips | /v1/alerts`, GTFS-RT decoded to JSON,
  5-second refresh floor, every response carries
  feed_ts/fetched_at/age_s for client interpolation. Currently
  answers 503 `key_not_configured` — the TRANSLINK_API_KEY Worker
  secret is the principal's dashboard step. Nothing blocks on it:
  the transit client ships on a bundled schedule simulation that is
  honestly labelled as simulation in the UI.
- Phase 1 adds the account service + governor as Workers (D1 index,
  R2 blobs, KV dials, receipt chain) per dev-plan WO-101. Workers
  Paid ($5 base) is assumed from Phase 1; the upgrade decision is
  the principal's.

## 4. How work flows (factory discipline)

Work order → unit → builder → receipt. Concretely:

1. Take ONE unit whole from `FACTORY-QUEUE.md` (or the production
   package, in dependency order). If it's not on the board, it's a
   new order — get it on the board first.
2. Build exactly the unit. File ownership is per-lane when lanes run
   in parallel; `main.js` integration is the coordinator's job, not
   the lane's.
3. Boot test green after every change. Unit tests for the unit's
   acceptance vectors (e.g. WO-007 depot: 1000¢ → 690/210/100).
4. Git commit per finished unit, selective `git add` of your files.
   NEVER `git reset`, `stash`, `clean`, force-push, or any history
   rewrite — estate-wide ban, no exceptions.
5. Receipt: what was built, test output, wiring the coordinator
   must do, blockers named with the exact missing input. A blocked
   lane reports BLOCKED immediately and the board keeps moving —
   there is no back burner.
6. Sign every deliverable: `pl wsign op=sign file=<path> desc=<what>`.
   Unsigned work is unfinished work.
7. Phase exit gates are played by the principal before the next
   phase dispatches. Phase 0 exit: a stranger downloads the game
   and plays a full life offline — hustle, climb, sleep, get dug,
   die, haunt.

## 5. Current state (2026-11-23, receipts in FACTORY-QUEUE.md)

DONE: OSM world data frozen (U-001); Kimi jam baseline imported and
playable (U-002a/b); Godot project imported (U-002c); world compiler
(U-003); corner layouts (U-004); SRO+nightlife pull reviewed, merge
pending the principal's approval (U-005 → U-006); dtes-places repair
+ boot test green (U-007); visual identity + juice wired (U-008/009);
RAG issue #1 in-game; all dev tooling ported to Rust and verified.

Known traps for new engineers:
- `client/js/systems/` looks like the architecture. It isn't (§3.1).
- `dtes-places.js` is generated. Regenerate via build-dtes-places;
  a hand edit will be overwritten and will fail review.
- The repeater's 503 is expected until the principal sets the key.
  Do not "fix" it by hardcoding transit data — build the honest
  fallback.
- The game's depot split (69/21/10) is a locked simulation vector
  set, `is_simulated` always true. It is not the real VanCan split.
  Don't reconcile them in code; flag it in a receipt.

## 6. The point of the exercise

Per RFC-002: every system in this game is an estate organelle doing
its real job. When you build the stain system you are building the
estate's replay/seal primitive; when you build the depot you are
exercising VanCan's payout math. Build it like the estate depends
on it, because it does — and keep it retard-simple for the next
engineer: one unit, one receipt, one signature.
