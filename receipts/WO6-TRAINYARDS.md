# WO-6 — TRAIN YARDS + TRAINS: the corridor, the yards, the stock, the dealt schedule

**Lane:** WO-6 (Wave B), 2026-11-24. **Result: module + data
landed, TEST-VERIFIED headless (34/34). NOT wired** — nothing
imports the module; map/main wiring is a later integration's,
by brief. Verification boundary: the geometry, rules,
schedule determinism and the tag seam are proven at module
level; nothing here claims the yards render or collide
in-game yet.

## What was built (new files only)

- `client/data/train-yards.json` — 5 yards, 16 tracks,
  40 standing cars, 12 props, 4 schedule templates. Every
  record carries a `provenance` field; the vocabulary
  (estate / published / authored / fictionalized) is defined
  in the file's own meta.
- `client/js/systems/trainyards.js` — compiles the data
  through the estate projection (DTES_DATA.meta, 32 px/m):
  `compileYards`, `pointAtS`, `nearestOnTrack`,
  `classifyGround`, `dealSchedule`, `movementEnvelope`,
  `occupancyAt`, `isSolidAt`, `applyTag`, `carById`, and the
  rules as data (`TRACK_RULES`, `TRAIN_DIALS`).
- `tools/trainyards_test.mjs` — 34 checks, all passing.
  Boot test also run: OK (the harness's pre-existing Merch
  404 note is unrelated — the module is imported by nothing).

## The geography (19.52 km of track)

- **CPKC Burrard Inlet main line** (7,187 m in frame) —
  Waterfront Station throat → Gastown shore → the port
  precinct → Clark → out the east edge as the shore bends
  north. Four provenances along one line, printed in the
  record: published station coordinates; the estate's West
  Waterfront Road places (the line shadows both within
  60 m — test A7); port.js's rail strip through the
  precinct (centreline 17 m from the strip's centre — A5);
  authored-approximate shore curve east of Clark.
- **South Shore sidings** (×2) — the port corridor's working
  sidings, ~7 m / ~14 m south of the main, on the strip's
  ground (estate).
- **Waterfront throat** (×3 platform tracks) — holds a
  parked commuter set (loco + 4 coaches).
- **Pacific Central** (×3 platform tracks + throat) — the
  station east of Main (RFC-004 §1) at its published anchor
  (platform tracks within 30 m of it — A8); a standing
  passenger consist at platform 1; the throat curves
  southeast into the flats.
- **False Creek Flats yards** (lead + 4 yard tracks,
  1,489 m each) — the Main St corridor yards (BNSF/CN):
  grain hoppers, boxcars + switcher, tank cars, flatcars,
  a yard office, fuel rack, light masts, a container row.
- **Grandview Cut** — the below-grade main line from the
  flats' east end to the frame's southeast corner; the
  cut walls are a prop record.

**An estate disagreement, recorded not smoothed:** in
Gastown the estate's two rail sources disagree by ~44 m —
port.js's strip centre (49.2836) vs DTES_DATA's Alexander &
Railway place (49.2839923, −123.0911062; a street-corner
point, and Railway St runs beside the tracks, not on them).
The line follows port.js inside the port precinct and the
place's band outside it, passing 27 m south of the place
(A6). Integration may re-survey; both sources are cited in
the track record.

**Not modelled, named in the data (`meta.notModelled`):**
the Dunsmuir Tunnel (underground — no surface geometry),
everything south of lat 49.269 and east of the frame (the
real yards continue; unknown stays unknown, nothing drawn
off-frame), SkyTrain (the transit layer's), and the port
terminal's internal trackage (WO-5's set piece).

## The track rules (this lane's call, as briefed)

Printed in the module header and exported as `TRACK_RULES`:

- **Ballast is ground** — crossable on foot anywhere, at
  0.75× speed (gravel + ties). Never solid.
- **The rail corridor** (±0.9 m of a centreline) is
  crossable on foot **only while unoccupied** — people cross
  tracks — and **never rideable**, occupied or not.
- **A consist is a wall** — standing stock always, and a
  dealt movement wherever its envelope currently is
  (`isSolidAt`, consist half-width 1.6 m). "Rails solid at
  speed" is occupancy, computed from the same schedule that
  moves the trains. Test C9–C12: a parked well car is solid
  at any minute; a moving freight is solid at its envelope's
  midpoint; the same ground reads crossable at an empty
  minute of the same dealt day.

## The dealt schedule (DEALT, NOT LIVE)

11 movements/day dealt from the date through the estate's
mulberry32 (`createSeededRng('trains:<date>')`, the port's
doctrine): 4 through freights (2 EB / 2 WB, four windows),
3 port switcher runs on an arc window of the main, 2 flats
transfer runs, 2 Pacific Central station turns. The data
says it in plain words (`meta.scheduleProvenance`):
fictional movements on real geometry; freight railways
publish no public timetable; nothing is live data. Test
C1/C2: same date deals byte-identical days; a different
date deals a different one.

## Spray paint (WO-6's acceptance seam)

Trains mostly sit there, and they can be tagged:
`applyTag(compiled, carId, {text, colour, minute})` appends
the tag to the car's own record; re-reading the yard state
returns it (D1–D3: tag 'SKIDZ' on hopper-3, still there on
re-read). A tag on a car that doesn't exist returns null —
refused, not kept (D4). Persisting yard state into the save
file is integration's wiring; the record seam is proven
here, which is the half this lane owns.

## Train pigs

WO-9's jurisdiction data point only: the yards are named
records with railways attached (CPKC waterfront/south-shore,
BNSF/CN flats, CN cut), so the train-pig patrol lane has
real ground to patrol. No pig logic here.

## Remainders for integration (named, not done)

1. Wire the corridor into map.js collision/draw: ballast
   aprons as ground, occupancy from `dealSchedule(date)` +
   `isSolidAt` in the loop, standing stock drawn from the
   compiled records.
2. Reconcile WO-5's single drawn rail strip with the three
   resolved tracks on the same ground (all within 15 m of
   the strip's centre) — one corridor should draw once.
3. Persist yard state (tags) through the save seam.
4. The flats' southern half and the Second Narrows line
   wait on a world extension (WO-2's frame question), not
   on this module.
