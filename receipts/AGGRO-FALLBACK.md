# AGGRO FALLBACK — the no-governor patrol radius reads the dial

**Lane:** No-governor aggro fallback (SkidZ remainder named in
receipts/DEAD-FRAME-SWEEP.md), 2026-11-24.
**Result: FIXED, TEST-VERIFIED in-tree. NOT deployed** — rides the
next integration with the rest of the tree's undeployed work.
**Verification boundary: TEST-VERIFIED (headless).**

## The defect

`client/js/v1-entities.js` carried the no-governor patrol-pressure
record as a literal in two places (the module-initial value and the
`updatePopulation` fallback):

```js
{ level: 1, suspicionFloor: 0, patrolSpeedScale: 1, aggroRadiusPx: 150, law: null, source: 'no-governor' }
```

150 px was lawBands level 1's value at the old 8 px/m frame. The
DEAD-FRAME SWEEP restated `systems/dials.js` lawBands to
600/880/1200 at the shipped 32 px/m frame, and `Factions.patrolPressure`
delivers the fixed 600 whenever the governor path runs — so with no
governor present, patrols aggroed inside 4.7 m while the governed
game aggroed at 18.75 m: the same street, two different police,
chosen by whether a governor object happened to exist.

## The fix (v1-entities.js only, fallback only)

One derivation, both sites:

```js
function noGovernorPressure() {
  const bands = Dials.get().factions.lawBands;
  const band = bands.find((b) => b.level === 1) || bands[bands.length - 1];
  return { level: 1, suspicionFloor: 0, patrolSpeedScale: 1, aggroRadiusPx: band.aggroRadiusPx, law: null, source: 'no-governor' };
}
```

- `import { Dials } from './systems/dials.js'` — dials.js was already
  in this module's graph (via factions.js, which v1-entities already
  imported); it imports only pure data (dtes-places.js), no cycle.
- The identity blend is untouched: level 1, suspicionFloor 0,
  patrolSpeedScale 1, law null, source 'no-governor'. Only the radius
  changed source — deliberately NOT the band's floor/scale (10 / 0.8):
  the fallback is the neutral blend, the band supplies only the
  observe distance it always mirrored.
- `SERVICE_SPEED_MPS` / `TRAFFIC_SPEED_MPS` in the same file are the
  traffic lanes' landed work — not touched (diff is the import line,
  the helper, and the two call sites).

## Proof

New pin suite `tools/aggro_fallback_test.mjs` — **12 checks, 0
failures**:

- §A the fallback record is the identity blend (source/level/floor/
  scale/law all as shipped);
- §B fallback.aggroRadiusPx === the level-1 lawBand's value ===
  `Factions.patrolPressure(stubGovernor at LAW 0)` delivered value
  === 600;
- §C drift-proof: the level-1 band retuned to a 777 sentinel via
  `Dials.set`, a fresh (cache-busted) module instance's fallback
  follows it, and the governor path follows the same retune — one
  source, both paths, no frozen literal.

Negative proof (before-evidence): with `aggroRadiusPx: 150` spliced
back into the helper, the pin fails exactly 4 checks, each naming the
divergence (`fallback=150 band=600`, `fallback=150 governed=600`,
`fresh=150 sentinel=777`). The fixed file was then restored byte-for-
byte from the pre-splice copy (scratch preserved at
~/workspace/skidz-aggro-scratch/v1-entities.fixed.js).

Regression suites, this lane's runs on the assembled tree (baseline
taken pre-fix in parentheses — identical):

| Suite | Result |
|---|---|
| aggro_fallback_test | 12 checks, 0 failures (new) |
| spawn_traffic_test | 52 checks, 0 failures |
| stale_traffic_test | 10/10 pass |
| live_defects_test | 16 checks, 0 failures |
| dial_test (WO-19) | 47 checks, 0 failures |
| wo006_factions_test | PASS |
| dial_sheet_test | 169/180 — same as baseline; the 11 failures are the sweep receipt's named pre-existing Wave B/C registry backlog. This change touches no dial values, and the sheet proves it. |
| boot_test | BOOT OK (180 frames) |

## Files changed

- client/js/v1-entities.js — Dials import + `noGovernorPressure()`
  derivation replacing both literal fallback records.
- tools/aggro_fallback_test.mjs — new pin suite (12 checks).
- receipts/AGGRO-FALLBACK.md — this receipt.

No dist/, no deploy. Other lanes' in-flight files (economy.js,
dealing/cast tests, FACTORY-QUEUE.md.sig, waterline-correction.json)
were left exactly as found.
