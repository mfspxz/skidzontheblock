# WATERLINE-CORRECTION — the true shore, tabulated against the game's lines

**Lane:** Waterline reconciliation table, 2026-11-24.
**Result: the correction exists as DATA, TEST-VERIFIED in-tree.**
`client/data/waterline-correction.json` carries everything the
integration lane needs to apply the OSM true shore
(`receipts/SHORE-PULL.md`) to the game's drawn waterlines.
**Nothing was applied**: `waterfront.js`, `port.js` and
`helijet.json` are untouched — the test asserts the premise
(PORT_DIALS.shoreLat still the flat 49.28430) as one of its
checks. **Verification boundary: TEST-VERIFIED (headless).**
Proof: `tools/waterline_correction_test.mjs` — **29 checks,
ALL PASS**, every number recomputed from the source files;
waterfront 32/32, shore 14/14, helijet 28/28 and boot still
green. Generator preserved at
`~/workspace/skidz-waterline-scratch/build_correction.mjs`.

## Two measures, defined once (read this before the table)

- **deviationM** — the vertical separation at a longitude:
  (true shore latitude − game line latitude) × 111320, the true
  latitude taken at the coastline crossing nearest the game
  line (SHORE-PULL's own crossing method).
- **perpendicularM** — the shortest distance from the game-line
  point to any true-shore segment. This is the measure
  SHORE-PULL's headlines use, and the table reconciles with it
  exactly: **Cambie 220.3 m, Granville foot 432.9 m**. The two
  measures differ where the shore runs diagonally or a pier
  face juts toward the line (at −123.090: vertical 534.6 m to
  the main crossing, perpendicular ~359 m to the nearest pier
  face — both real, different questions).

## (1) The true-shore polyline

One polyline, `main-south-shore`: the continuous Burrard Inlet
south shore from the Granville foot (lon −123.12072) to the
PORT_GEO east edge (lon −123.075) — **254 points, OSM verbatim
at full source precision**, in chain (west→east walk) order,
assembled from ways 591277605, 1216968927, 850200730,
1216968926, 591277606, 5455071, 1172622376; only the two span
endpoints are interpolated and are marked `clip-interpolated`.
The line doubles back around piers and dock faces — it is not
a function of longitude and is not sorted into one. Its own
crossings reproduce the deviation table's within **0.2 m**.
Not carried, and named in the data: the detached island shore
west of the span (ways 592834005 + 592834004 — the island in
Coal Harbour at lon −123.1245..−123.1212, lat 49.2940..49.2971,
Deadman's Island by position), disconnected from the mainland
chain and outside the drawn span.

## (2) The deviation table — headline rows

26 sampled longitudes (every 0.0025° plus seven named points).
The true shore is north of the game line at **22 of 22**
sampled longitudes across the extension (Granville→Cambie,
vertical deviation 98.6–484.5 m) and **67 of 70** across the
port band (Cambie→east edge, −59.4..+577.7 m — at three
sampled longitudes the true shore dips south of the flat
line). Named rows:

| lon | game lat | true lat | deviationM | perpendicularM |
|---|---|---|---|---|
| −123.12072 Granville foot | 49.28610 | 49.29017 | +453.2 | 432.9 |
| −123.11421 WATERLINE feed pt | 49.28614 | 49.28795 | +201.2 | 182.0 |
| −123.11131 SeaBus terminal pt | 49.28606 | 49.28684 | +87.2 | 84.3 |
| −123.10984 Cambie join | 49.28430 | 49.28673 | +270.4 | 220.3 |
| −123.10611 heliport lon | 49.28430 | 49.28647 | +241.2 | 225.4 |

## (3) The heliport against the TRUE shore

`helijet.json`'s recorded figure — **294.4 m north of the port
waterline** — is the distance to the game's flat line, as its
own note says. Against the true shore (crossing at the REF
point's longitude: lat 49.28647):

- **REF point: 48.4 m perpendicular / 53.2 m vertical** off the
  true shore, on the water side. The true offshore distance is
  under a quarter of the flat-line figure.
- **The deck stands.** All four corners of the 100 m × 50 m
  deck are water under both lines — but the south-east corner
  is only **7.6 m** from the true shore. The deck geometry
  stands as drawn, with metres to spare, not the ~270 m the
  flat line implied.
- **The shore corridor crosses land — stated plainly.** The
  corridor drawn from the deck's south edge to the flat
  waterline runs **25.9 m over water** to the true shore, then
  **243.5 m over land** to the line it was drawn to. As a
  connector that is the correct shape (deck → shore → land);
  as a strip of water it is not — only its northern 25.9 m is
  water. Integration shortening it to the true shore loses
  nothing real.

## (4) Anchor flips — every WO-2 anchor checked

20 anchors classified under both lines (game:
`waterfront.js isWaterPoint`; true: the shore crossing at the
anchor's longitude, water north of it on the south shore,
south of it at Lonsdale). **Eight flip:**

| anchor | game | true | distance to true shore |
|---|---|---|---|
| Waterfront NB berth (8035) | water | **land** | 83.9 m |
| Waterfront SB berth (8038) | water | **land** | 76.5 m |
| SeaBus NB shape start | water | **land** | 47.5 m |
| Waterfront Station apron | straddles line | **land (whole rect)** | corners 74–154 m |
| Lonsdale Quay station (99958) | water | **land** | 46.5 m |
| Lonsdale NB berth (8036) | water | **land** | 40.7 m |
| Lonsdale SB berth (8037) | water | **land** | 42.9 m |
| Lonsdale apron | water | **land (whole rect)** | corners 11–49 m |

Read at full strength, both directions:

- The two Waterfront berth POINTS and the shape's start sit
  47–84 m south of the true shore — the GTFS stop points stand
  at the terminal, inland of the water's edge the OSM line
  draws. The game berths its ferries at points the true line
  calls land; the water's edge there is ~80 m north of where
  the game draws it.
- The station apron's pier claim fails under the true line:
  the whole 110 m × 60 m rect is land, its north edge 74 m
  from the shore. WO-2's receipt said the apron's north half
  "reaches over the waterline as the pier" — over the GAME's
  waterline, yes; over the true shore, no.
- The Lonsdale flips are the known uncompiled-far-shore
  simplification made precise: the game holds the terminal in
  open water by design; the true line puts the station and its
  apron on land at the shore's edge, 11–49 m from the line.
  The shape's Lonsdale END point (49.309322, −123.084112) does
  not flip — it is water under both, 3.1 m off the shore: the
  crossing's last point already floats just off the pier.
- No flip: Waterfront Station point (land under both, 131.5 m
  from the shore), the four WATERLINE vertices (on the game
  line by construction; all four fall on the LAND side of the
  true shore, 84–433 m from it — the game's line is an inland
  line), PORT_GEO's promenade / Crab Park / yard / shore
  corridor (land under both), and the dock (straddles both
  lines, reaches water under each). PORT_GEO.water itself is a
  band finding, not a corner flip: its southern band is land
  under the true line at 67 of 70 sampled port longitudes,
  as deep as the deviation table states.

## Remainders (integration's, named)

- Apply the polyline to `waterfront.js` WATERLINE and
  PORT_GEO's flat shore; re-derive the promenade/apron ground
  from it (the apron and berths move ~80 m north, or the shore
  does — that is integration's design call, informed by §4).
- Correct `helijet.json`'s offshore note + the corridor's
  `toWaterlineY` (127172 → the true crossing, y ≈ 119381 at the
  corridor's longitude) when the lines move.
- `waterfront.json`'s meta still records the Helijet base as
  UNKNOWN (WO-2's file, pre-hunt) — integration flips that
  note when it wires helijet.json, as the HELIJET receipt
  already named.
