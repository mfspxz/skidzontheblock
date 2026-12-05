# V1-MERCH BURIED CONSTANTS — Lane C, Wave 14, Unit 2

Status: DONE — built, tested, signed, committed.
Behaviour byte-identical: tools/merch_zones_test.mjs
48/48, tools/blanket_pricing_test.mjs 37/37,
tools/economy_core_test.mjs 65/65 — all UNEDITED.
tools/credits_test.mjs 57/57 (door registration proof).
Boot OK.

## 1. The relocation (G3 — a relocation, not a retune)

The DIALS2 scan (receipts/DIALS2-laneA.md) flagged four
tuning numbers in client/js/v1-merch.js living outside
any registry. All four — plus two more of the same class
found by this unit's sweep — now live in a new registry
on the module, values exactly as shipped:

| Dial | Value | Was |
|---|---|---|
| `MERCH_DIALS.interactRangePx` | 72 | `const INTERACT_RANGE` (file head) |
| `MERCH_DIALS.sidewalkOffsetPx` | 16 | `const SIDEWALK_OFFSET` (file head) |
| `MERCH_DIALS.maxSalesRecords` | 120 | `const MAX_SALES_RECORDS` (file head) |
| `MERCH_DIALS.phaseStep` | 0.73 | the literal in install()'s stall construction |
| `MERCH_DIALS.bobRatePerSec` | 2 | the literal in draw()'s label bob (`elapsed * 2`) |
| `MERCH_DIALS.browseNotifySec` | 2.5 | the literal hold in cycle()'s notify |

The module follows its own convention (the MERCH_ZONE_DIALS
pattern): it reads a working copy (`merchDials`), hosts
override via `Merch.setMerchDials` / `getMerchDials`, and
getDebug exposes the live copy beside `zoneDials`. Every
former use site reads the copy — positionFor (both layout
branches), nearestTarget's default range, record()'s
window slide, install()'s phase, draw()'s bob, cycle()'s
notify. The phase expression's shape is preserved
verbatim (`stalls.length * merchDials.phaseStep`): only
the factor moved, nothing about what it computes changed.

Registered at the credits door in this same commit under
the key **`merch`** (credits.js imports MERCH_DIALS from
v1-merch.js beside MERCH_ZONE_DIALS); credits_test proves
it by object identity plus a snapshot read of the shipped
values (72 / 120). No wall panel re-cut is owed:
v1-merch.js carries no organelle panel on CREDITS_WALL.

## 2. The sweep — what stayed, and why

Full numeric-literal scan of v1-merch.js (comments and
strings stripped, registry blocks skipped — the DIALS2
method). Everything not in the table above is structural:

- **FNV-1a seal constants** (0x811c9dc5, 0x01000193, the
  pad/radix in sealText) — the hash algorithm itself, the
  estate-wide pattern's fixed constants.
- **0/1 identities, initializers, ±1 stock increments,
  `Math.max(0, …)` clamps, `schemaVersion !== 1`** — logic
  and protocol constants, not tuning.
- **The `/ 2` centreline halves in positionFor** — the
  road's own geometry (the stall stand-off from that
  centreline is the dial; the half is a definition).
- **All draw() sprite literals** (blanket/cardboard/bag
  rects, arcs, lineWidth, label offsets incl. the 34px
  baseline the bob oscillates around) — authored sprite
  art coordinates, the jam-baseline art pattern; they are
  the picture, not knobs. The two numbers in draw() that
  ARE knobs — phase and bob rate — are the ones that moved.

Observed outside scope, one line for the coordinator:
v1.js, v1-sros.js, and v1-secret.js each carry their own
module-private `INTERACT_RANGE` (78 / 70 / 78) — not this
file's constant, not touched; whether they get the same
treatment is their owners' audit call. And
tools/measure-playable-frame.mjs replicates the sidewalk
offset with its own constant (16, "line for line") — the
dial's shipped value is unchanged, so the replication
stays true.

## 3. FOR LANE A — dial_sheet_test / sheet flip list (updated)

dial_sheet_test.mjs stands at 109/116 after this unit.
The door-side flips from the CREDITS-DOOR receipt stand
(line 143 count → **35 static**, confirmed by the run;
lines 145–149 EXPECTED_MISSING). This unit adds:

- **Line 96 tree count** — MERCH_DIALS makes the tree 36
  committed registries; the live tree currently enumerates
  **37** because of §4's in-flight landing. Lane A sets
  the count at reconciliation.
- **docs/DIAL-SHEET.md** — needs a MERCH_DIALS section +
  snapshot entry (live values are the table in §1), and
  a DIAL-SHEET note that the DIALS2 v1-merch finding is
  closed. The checker's `sheet names MERCH_DIALS` and
  snapshot-coverage checks stay red until then — by
  design, same as the door gap was.

## 4. In-flight registries (named, not wired — updated)

The checker's `missing=` line now reads
`EPISODE_DIALS, ZONE_DIALS`:

- `EPISODE_DIALS` — Lane B WO-203, untracked
  systems/episodes.js (see CREDITS-DOOR receipt §4;
  proposed key `episodes`).
- `ZONE_DIALS` — Lane B WO-301, untracked
  systems/zone-net.js (an Object.freeze registry).
  Proposed door key: **`zoneNet`**.

Both are another lane's uncommitted work; the door wires
them when their modules land, routed by the coordinator.

## G4 manual section (draft)

§MERCH DIALS — A stall's manners are numbers, and numbers
belong in dials. Six of the merch block's were hiding:
how close you must stand to trade, how far off the road
edge a stall sets up, how many sales the sealed book
remembers before its window slides, and the small render
numbers that stagger and bob the stalls' labels. They
were named constants at the head of the file and literals
in the draw — visible, but outside the registry system,
so the door couldn't post them and a host couldn't turn
them. They live in MERCH_DIALS now, at the same values
the game shipped with; the move is proven a non-move by
the merch, pricing, and economy suites passing unedited.
What stayed behind is the picture itself — the sprite
geometry is art, not tuning — and the seal's hash
constants, which are the algorithm, not a setting.
