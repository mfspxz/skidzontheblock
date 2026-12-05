# WO-7 — WATERFRONT STATION + THE SEABUS (the off-map ride)

**Lane:** WO-7 Lonsdale ride, 2026-11-24.
**Result: the off-map ride exists as NEW FILES ONLY, TEST-VERIFIED
in-tree. NOT wired into main.js/waterfront.js, NOT deployed** —
wiring is the integration lane's work, with WO-2's.
**Verification boundary: TEST-VERIFIED (headless).** Nothing here
claims the ride plays in a browser yet.

## What was built

- `client/data/lonsdale.json` — the dressing + death as data:
  the castle's 10 pieces (keep, 52 m centre spire, four turrets,
  clock tower, gatehouse, banners, gold trim — footprints +
  heights in metres, offset from the apron centre), the
  landing's 7 pieces (quay sign, two crab-pot stacks, lamp row,
  the notice board, gulls, and **the people of north van**,
  waiting on the landing), and the death record (cause `crabs`,
  the message, its exact firing condition).
- `client/js/systems/lonsdale.js` — the module. Castle/landing
  pieces resolved against WO-2's aprons into world-px geometry;
  the ride as pure functions of (dayType, minutes): `planRide`,
  `boardAt`, `rideStateAt`, `rideOutcome`. **The SeaBus is
  consumed, not forked**: sailings come from waterfront.js's
  `nextSeabus`, mid-crossing positions ARE waterfront.js's
  `seabusPosition` (the test asserts coordinate + progress
  equality), and the death message returned is waterfront.js's
  `WO7_DEATH_MESSAGE` constant itself.
- `tools/lonsdale_test.mjs` — **36 checks, ALL PASS.** Boot test
  green; WO-2's own suite untouched and still 32/32.

## The killing, exactly as ordered

WO-7: *"The SeaBus is rideable. Riding it off the map kills you
and leaves the message: 'the people of north van paid them to
feed you to the crabs.'"*

`rideOutcome` fires **iff** a boarded northbound ride's state
reaches `arrived` at Lonsdale — and the test proves the negatives:
alive one minute before landfall, at the departure minute, and
mid-crossing; no death with no ride (a sailing completing
unboarded kills nobody); no death on a missed last sailing
(stranded alive at Waterfront); **no southbound ride exists to
die on** — `planRide('southbound', …)` refuses with
`no-living-boarding-at-lonsdale`, because arriving at Lonsdale
is the death. The death lands on the Lonsdale berth point with
cause `crabs` and the message byte-identical in all three places
it lives (WO-7's text, waterfront.js's carried data, lonsdale.json).

## Boundaries kept

- **North Shore ground stays uncompiled** (WO-2's boundary):
  the far side is the dressed apron + the ride. The test proves
  100 m north and 200 m west of the apron is open water in
  waterfront.js's own answers.
- **Boarding is real**: at the northbound berth, inside a 12 m
  board radius (a metre past it refuses), on the feed's actual
  day types — Sunday 07:00 plans the day's first sailing
  (08:16); after the last sailing the berth boards nobody.
- **Death-cause vocabulary**: stain.js's `DEATH_CAUSES` is
  closed and doesn't carry `crabs`. This lane is new-files-only
  and did not touch stain.js; adding `crabs` (one line, beside
  WO-5's `shipped`/`crushed`) is the wiring lane's call, and is
  recorded in lonsdale.json's death record.

## Remainders (named, not this lane's)

- Wiring (boarding interaction, castle/landing draw, the death
  handed to stain.js's `applyDeath`) — the integration lane's,
  with WO-2's wiring.
- The WO-7 acceptance (board, ride, die, read the message, in
  play) can only be proven once the wiring lands.
