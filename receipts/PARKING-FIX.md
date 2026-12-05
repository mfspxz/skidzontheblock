# PARKING FIX — footprint fallback in ride placement

**Lane:** parking spot footprint fallback, 2026-11-24.
**Verification boundary: TEST-VERIFIED.** No `dist/` rebuilt and
nothing deployed.

## Defect

`receipts/SMALL-REMAINDERS-V13.md` proved that
`client/js/v1-entities.js` `parkingSpot` returned its unchecked
`nearestWalkable` result (`return first;`) when the footprint-
checked ring search exhausted. That point could itself be inside
a building footprint. The proof case dealt the skateboard at
**(212417.9, 158048.7)**, inside the "DTES building" polygon.

Baseline reproduced by this lane before the fix:
`ride_parking_test` reported **149 checks, FAILURES**, with the
single failure `skateboard: not inside a building footprint`.

## Fix

In `client/js/v1-entities.js`:

- Removed the unchecked fallback from `parkingSpot`.
- When the nearest walkable point is inside a footprint, the
  function now searches expanding rings from the requested
  point and returns only the nearest sampled point that is both
  walkable and footprint-free.
- The historic ring cap is stated in metres: **16 m**
  (`16 * Map.pixelsPerMeter`; 512 px at the current 32 px/m).
  If that first pass exhausts, the search widens to **60 m**,
  the open-ground bound already used by `nearestWalkable`.
- The last-resort spawn corners are also footprint-checked.
  If no footprint-free walkable point exists, the function
  throws instead of returning a point inside a footprint.
- `rideParkingAnchors` restates its historic inset in metres:
  **1.5 m** (`1.5 * Map.pixelsPerMeter`; 48 px at 32 px/m),
  replacing the literal pre-rescale 12 px value.

## Proof

- `node tools/ride_parking_test.mjs` — **149/149, ALL PASS**.
- `node tools/boot_test.mjs` — **BOOT OK**: main.js imported and
  the game loop pumped 180 frames without throwing. The harness
  also printed its existing Merch Block HTTP 404 initialization
  message; that is outside this lane's ownership and did not
  fail the boot gate.
