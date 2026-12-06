# Geography — the numbers under the streets

Last verified: 2026-12-06 by probes against the running module
(`V1.getDebugState()`, `Map.isSolid`, `DTES_DATA.meta`) — not by
hand-computing from lat/lon.

## Projection and bodies

- `DTES_DATA.meta = { pixelsPerMeter: 32, originLat: 49.32,
  originLon: -123.17 }`. One pixel is 1/32 m. This is the only
  scale in the world; a real-world distance becomes pixels by
  multiplying, and a spec that says "metres" must be converted
  through this constant (that is how `v1-rides.js` gets its
  px/s).
- `CONFIG.TILE = Map.tileSize = 32`. `Map.isSolid(tx, ty)` takes
  **tile** coordinates, not pixels.
- The player body box is ±6 px wide, ±8 px tall
  (`client/js/player.js:14-15`). `Player.canOccupy(x, y)` and
  `v1.js bodyFitsAt(x, y)` are the same rule across those four
  corners. Rides reuse the pedestrian box — mounting does not
  widen the body, it changes acceleration and top speed.

## Centerlines (pixel space, measured)

Avenues carry `centerY`; cross streets carry `centerX`.

| avenue | centerY | | cross street | centerX |
| --- | --- | --- | --- | --- |
| Powell | 130627 | | Cambie | 139691 |
| Cordova | 134653 | | Abbott | 144428 |
| Hastings | 137111 | | Carrall | 152903 |
| Pender | 139640 | | Columbia | 156850 |
| Keefer | 144805 | | **Main** | **162586** |
| Georgia | 148082 | | Gore | 168344 |

Block pitch on Pender between Main and Gore ≈ 5758 px ≈ 180 m —
the dataset is a 1:1 twin, so a "storefront west" really is a
couple of hundred pixels.

## The rickshaw scene (U-046 story lead)

| anchor | position | how it is placed |
| --- | --- | --- |
| The Rickshaw door (gate) | `166326, 139600` | `rickshawSeats()` reads the Pender frontage off The Rickshaw record |
| old Avella loading lip (the cab) | `166018, 139600` | same, off the Avella record — **308 px west** of the gate |
| kept-cab seat | Main frontage on Pender, `y ≈ pender.centerY + 40 = 139680` | `rickshawCabSeat()` → `fitSeat(frontagePoint(pender, main.centerX, 1), 6, 30)` |
| Eileen | `162402, 137513` | roster |
| Breeki (default) | `162602, 137499` | roster |
| Mira | Hastings approach, north-west of Eileen | roster |
| player spawn | ≈`142813, 139667` | `Map.spawnPoints` first fit |

Real-world basis for the two building records: The Rickshaw
49.2811013 / -123.098369, Avella 49.2811366 / -123.0985017 — they
are ~310 px apart in game space, which is the authored
"a storefront west" beat, not an invented offset. Frontage offset
is `RICK_FRONTAGE_PX = 40` via `frontagePoint(street, x, side)`;
NPCs are seated with `fitSeat()` so they re-seat themselves if the
geometry moves.

Distances that matter: spawn → Rickshaw door = **734 m** of street
(23.5k px, measured along a planned walk); the whole authored
journey (spawn → Mira → Eileen → gate → lip → corner → gate) is
roughly double a day's walking, which is a gameplay fact, not a
test artifact — see findings.

## The reachability doctrine (this is the expensive rule)

RUN-2026-002 shipped a mission marker that was *reachable on paper*
and unfollowable on the street. Since then:

1. A seat must satisfy `bodyFitsAt` — the player's own box, not a
   point sample.
2. A seat must be **plottable**: BFS on a 24 px grid using that
   same rule, from where the body actually is, with an escalating
   bounding box (`[320, 1600, 5000]` px). A tight box excludes the
   only corridor between two points on a block grid; the escalator
   is what makes a leg plot instead of falsely failing.
3. A leg must be **walked** with keyed input and arrive inside the
   tolerance. Distance-to-marker claims prove nothing.
4. An unplottable leg fails the gate. That is the correct verdict
   for a marker stranded in a wall face.

`tools/rickshaw_robbery_test.mjs` is the reference implementation
of all four steps; reuse its walker rather than writing a new one.

## Two bodies, one box (the trap that ate an hour)

Rita stood 14 px from Eileen — two NPCs inside one 12×16 body box,
so `E` at the corner resolved to the wrong person and a stranger's
errand stole the soup delivery. Overlap is an **input-stealing
defect**, which is exactly the class the brief says to fix (as
opposed to deliberate jank). Rita is now seated a metre of
sidewalk down the frontage: `fitSeat(pointOffset(hastings, 96, -30))`,
verified with Eileen 14 px / Rita 50 px / Devon 93 px from the
player at the corner, and `eileen_run_test` still green. When
seating anyone near anyone, print the sorted distances of every NPC
inside ~140 px before believing the seat works.
