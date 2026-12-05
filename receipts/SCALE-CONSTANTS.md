# SCALE CONSTANTS — the second-scale literals in teamjerks.js + bathhouse.js, retired

**Lane:** Second scale constants (doctrine nit named in
receipts/DEAD-FRAME-SWEEP.md), 2026-11-24.
**Result: both dial defaults now read the world's one scale
from DTES_DATA.meta — the jobs.js shape. TEST-VERIFIED
in-tree. NOT deployed** (neither module is wired into the
live tree yet; both receipts already state that boundary).

## The nit

The DEAD-FRAME SWEEP classified teamjerks.js and
bathhouse.js as post-rescale modules carrying the RIGHT
value (32) as a literal second constant:

- `client/js/systems/teamjerks.js` — `TEAMJERKS_DIALS.pixelsPerMeter: 32`
- `client/js/systems/bathhouse.js` — `BATHHOUSE_DIALS.pixelsPerMeter: 32`

Right today, wrong the day the world recompiles at another
scale: every other consumer reads `DTES_DATA.meta
.pixelsPerMeter` (jobs.js, density.js, map.js) and would
follow the recompile; these two would silently keep dealing
territory radii and protest frontages at the dead frame —
the same failure class the sweep convicted in witness.js
and dials.js, caught here before it could bite.

## The fix (smallest targeted change, the jobs.js shape)

Each default now reads the one scale, with the comment in
the jobs.js voice:

```js
import { DTES_DATA } from '../dtes-places.js';
…
pixelsPerMeter: DTES_DATA.meta.pixelsPerMeter,
```

`dtes-places.js` is pure data with no imports — no cycle
risk (density.js already imports it the same way from this
directory). No field names changed; no consumer edited.

**Overridability preserved, by construction and by probe:**
the value is only the DEFAULT of each module's `dials`
parameter (`dealCast(input, dials = TEAMJERKS_DIALS)`,
`dealProtest(input, dials = BATHHOUSE_DIALS)`, …) — a host
passing its own dials object never touches the default.
Probe on the assembled tree: `dealCast` for the Main Event
crew (territory radius 55 m), day 3, hour 21 — default
dials deal 7 bodies out to 1738 px (cap 55 × 32 = 1760);
a host dials object with `pixelsPerMeter: 16` deals the
same 7 bodies out to 869 px (cap 55 × 16 = 880). The
override wins, exactly halved.

## The pins (jobs_test shape)

Each suite gained the scale pin, first check in the file:

- `tools/teamjerks_test.mjs` — `TEAMJERKS_DIALS.pixelsPerMeter === DTES_DATA.meta.pixelsPerMeter && === 32`
- `tools/bathhouse_test.mjs` — same assertion on `BATHHOUSE_DIALS` (now imported by the suite)

The pin's teeth are the source identity: at today's scale a
literal would pass the value half, but the moment
DTES_DATA.meta moves, a literal fails this check while the
read follows — the same pin jobs_test carries for
JOBS_DIALS.

## Proof (this lane's runs)

| Suite | Before | After |
|---|---|---|
| tools/teamjerks_test.mjs | 30/30 | **31/31** (30 + the pin) |
| tools/bathhouse_test.mjs | 58 checks, 0 failures | **59 checks, 0 failures** (58 + the pin) |
| tools/boot_test.mjs | — | **BOOT OK** (180 frames) |

Baseline was taken on the untouched tree minutes before the
edit; both suites were green before and after — the change
is value-identical at the current frame, as designed.

## Files changed

- client/js/systems/teamjerks.js — DTES_DATA import; dial default reads the meta.
- client/js/systems/bathhouse.js — DTES_DATA import; dial default reads the meta.
- tools/teamjerks_test.mjs — DTES_DATA import; the scale pin.
- tools/bathhouse_test.mjs — BATHHOUSE_DIALS + DTES_DATA imports; the scale pin.

## Named remainder (observed, not touched — outside this lane's scope)

`tools/bathhouse_test.mjs` carries its own fixture literal
(`const PPM = 32`) for its unprojection math. That is test
geometry restating the frame, the same class jobs_test's
pin itself hardcodes — not a module dial. Left as found.
