# WO-14 — SEWERS + CRYPTIDS: the under-map

**Lane:** Wave C, WO-14 (docs/WORK-ORDER-WORLD-EXPANSION.md WO-14;
RFC-004 SS1). **Result: built, TEST-VERIFIED in-tree, NOT wired**
(no map.js / main.js changes — wiring is a later integration,
same discipline as pigs.js / charactergen.js). Nothing deployed.

## What was built (new files only)

- `client/data/sewers.json` (112 KB) — the network as data.
  Generator preserved at `~/workspace/skidz-sewers-scratch/build_sewers.mjs`.
- `client/js/systems/sewers.js` — graph, drainage, placement,
  light/water rules, and the deterministic night dealer.
- `tools/sewers_test.mjs` — **34 checks, ALL PASS** (incl. a
  6,000-night dry soak + 3,000-night storm/dry comparison).

## The network

Geometry is DERIVED, not invented: the generator reads the dealt
street network's own specs (map.js AVENUE_SPECS / CROSS_SPECS —
7 avenues x 13 cross streets) and projects them through the
estate frame (DTES_DATA.meta: origin 49.320 / -123.170, 32 px/m).

- **93 nodes**: a junction under every street junction (91), the
  Burrard Inlet outfall (Main alignment, lat 49.29150), and the
  Heatley combined-sewer-overflow gate.
- **164 pipes**: a main under every street segment. Classes:
  trunk (Main column + Powell row + outfall trunks), collector
  (Hastings row, Cambie/Clark columns), local (the rest);
  diameter/depth/flow per class are data.
- **Drainage is computed, not asserted**: Dijkstra over pipe
  lengths gives every node a `drainageIndexM` and a `drainsTo`
  pointer. The test proves every access point's path strictly
  descends to a sink — no cycles, no uphill flow — and that every
  access point routes over pipes to the outfall.
- Main & Hastings junction lands within 1 px of the projected
  real intersection (test A).

## Access (125 points)

- **91 manholes**, one per junction.
- **30 storm grates** at dealt block midpoints (Hastings +
  Pender rows, Main column), offset 6 m to the curb.
- **2 underground washrooms** — Main & Hastings and Victory
  Square — both verified civic facts per RFC-004 SS1, their
  stairs connecting into the junction nodes beneath them.
- 2 shore access points at the sinks (placement fictionalized,
  labelled so in the data).

## What's down there (dealt, never rolled at spawn)

- **Crews**: City Sewer Crews 3 + 7 (orange vests, day / night
  windows) dealt onto named manholes per shift; washroom
  attendants dealt onto the two washrooms.
- **Dwellers**: six named mole people (Marnie, Tobe, Ansel, Pru,
  Iko, Sam Reyes) dealt nightly into four dry side chambers on
  real junctions. They are residents with notes and routines,
  not an enemy class.
- **Cryptids** (WO-14's list): the Reptilian, the Grey, the
  Robed Ones (Illuminati cultists), the Mole Elder. Encounters
  are EVIDENCE FIRST on a strict ladder — tracks + sounds, then
  a glimpse, then a body; a body is only dealt on a night that
  already dealt that type's glimpse. Dial math: unconditional
  body rate = 0.06 x 0.18 x 0.045 = **0.000486 per type per
  night** (x1.8 storm), capped at one body per night. The soak
  proves the ladder is never skipped, per-type bodies <= 12 in
  6,000 nights, bodies do occur, and storm nights deal > 1.3x
  the evidence of dry nights.
- **The warmage is NOT here.** The concept board in
  client/assets/enemies/official/ is parked, not an enemy
  order; a test asserts no warmage appears in any roster.

## Light + water (rules as data)

- Light: zero ambient below grade. Daylight shafts at access
  points (peak 13:00, hourly falloff), washroom stairwells,
  crew work lights, carried headlamps — radii in
  `rules.light`. Proven: noon lit under a manhole, midnight
  dark, stairwell lit at midnight, headlamp lights mid-pipe.
- Water: flow depth per class per weather in `pipeClasses`;
  past 0.85 m a pipe is flooded. Dry floods nothing; rain
  floods the trunk only; storm floods trunk + collector and
  discharges the Heatley CSO. The outfall's last 30 m are
  tide-gated (rule recorded; tide state is the wiring lane's).

## Placement legality

Legal = inside a chamber (5 m radius) or within 2.2 m of a
pipe centreline. Block interiors and open inlet water test
illegal — below the block is soil and other people's basements.

## Honest boundaries

- Pipe layout follows the street grid by construction; real
  DTES sewer alignments are NOT public open data at this grain
  — layout, depths, diameters, chambers and sink placements are
  fictionalized design data on the real grid, and say so in
  `meta.source` / per-point `provenance`. The washrooms and the
  grid are the verified parts.
- Dealing is deterministic per (seed, weather) via the
  charactergen sha256 discipline; no state persists between
  nights in this module — ladder memory across nights (a block
  that keeps finding tracks should get stranger) is the wiring
  lane's design call.
- One defect found and fixed in-lane: the RNG stream's first
  word could go negative (JS signed bitwise) and crash
  dealing; fixed with `>>> 0`, soak is the proof.
