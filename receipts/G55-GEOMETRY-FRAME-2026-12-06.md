# G-55 — the frame of `client/js/dtes-geometry.js`, measured

Date 2026-12-06. Tree: HEAD `4eb3d1a` + working tree.
Command: `node tools/measure_geometry_frame.mjs` (new in this pass).
Comment-only deliverable: a provenance header on the file itself.
**No point in the file was moved.**

## Why the gap existed

`client/js/dtes-geometry.js` is 751,850 bytes of baked pixels with no
meta block, no origin, no scale — while its sibling
`client/js/dtes-places.js` stamps `pixelsPerMeter/originLat/originLon`
in its own meta. G-55 recorded that asymmetry as the root of the frame
confusion. The register could only offer a *derived* baked origin
(49.2850, −123.1130) and labelled it as derived, correctly refusing to
assert it.

It is now measured.

## What the probe says

Program output, verbatim:

```
dtes-geometry: 2157 buildings + 1794 alleys baked
joined to OSM way geometry: 2157 buildings (4830 ways in the extract)
fit: x = 2321964.1*lon + 285998647.1  |residual max 0.02 px|
fit: y = -3562242.6*lat + 175691586.8  |residual max 0.02 px|
implied scale: east-west 31.9997 px/m, north-south 32.0000 px/m
implied origin: lat 49.320500, lon -123.171001
offset from PROJ32: dx mean 2321.49 px (spread 0.90), dy mean 1781.12 px (spread 0.03)
  = 72.5465 m west-east, 55.6600 m north-south, magnitude 91.4386 m
RESULT: the bake is one exact affine frame plus a constant offset — the offset is a translation, not drift.
EXIT=0
```

Method: every one of the 2,157 `DTES_BUILDINGS` centroids joined by OSM
way id to its own geometry in `data/osm-dtes-core-raw.json`, then
least-squares fit. Residual 0.02 px max means the file is exactly one
affine transform of the real coordinates — there is no per-feature
scramble to explain.

## The finding that matters

The frame is **PROJ32 scale** — 32 px/m, with the longitude term
`111320·cos(49.32°)·32` — but baked at origin **(49.3205, −123.171)**,
not the (49.32, −123.17) that `client/js/map.js` projects with and
`dtes-places.js` declares. So all 2,157 footprints and 1,794 alleys sit
a **constant (+2321.49, +1781.12) px** off the plain projection:
magnitude **91.4386 m**, spread ≤ 0.90 px.

That is the estate's "91.447 m shift" (X-68, 17 §0), located — and its
cause is arithmetic, not mystery. `tools/rescale_world.mjs:45-46`:

```js
const OLD = { ppm: 8, originLat: 49.2845, originLon: -123.112 };
const NEW = { ppm: 32, originLat: 49.320, originLon: -123.170 };
```

The migration assumed the pre-rescale bake came from origin
(49.2845, −123.112). It came from **(49.2850, −123.1130)** — the value
the register had derived. The assumption was off by exactly 0.0005° in
latitude and 0.0010° in longitude, and `rescale_world.mjs` folds the old
origin into its translation terms:

- `TY = (NEW.originLat − OLD.originLat) · 111320 · 32` → error
  0.0005 · 111320 · 32 = **1,781.1 px** ✓ matches dy
- `TX = (OLD.originLon − NEW.originLon) · ls(NEW) · 32` → error
  0.0010 · 72,562 · 32 = **2,322.0 px** ✓ matches dx

Both directions check out to the sub-pixel residual, and the register's
derived origin is confirmed as the real V1 one. The scale carries a
0.001% wobble (east-west 31.9997 rather than 32.0000) from the same
source: `ls()` evaluates the cosine at the assumed origin parallel.

## What already handles it, and what does not

`client/js/map.js:722-759` (F-16, "streets win their own ground")
already documents the offset from the drawing side — *"a uniform
(+2322, +1781) px off … measured over all 2,157 footprints against
their OSM geometry: every one, to sub-pixel rounding"* — and carves
back any dealt street a shifted footprint swallows. That comment was
independently reproduced here to the pixel; the two measurements agree.

What is **not** handled: the footprints and alleys still *draw* 91 m off
their real lots, and collision only yields where a swallow happens to
seal a street. Buildings are not on their streets, they are 91 m
south-west of them.

## Repair, and why it is not in this pass

One constant translation over the file — subtract (2321.49, 1781.12) px
from every point in both arrays — puts all 3,951 features on their real
lots, and then F-16's carve becomes belt-and-braces rather than load
bearing. Blast radius is not paperwork:

- `client/js/building-art.js` places art by way id against these pixels;
  every anchor rect moves with it.
- `client/data/corners.json` and `data/corners.json` are compiled from
  `data/derived-anchors.json`, which is plain-projection — the 711/895
  coverage census would have to be re-run, because covered/uncovered
  membership depends on where buildings sit relative to the derived
  rects.
- ~190 `tools/rfc004_art*_test.mjs` suites assert footprint geometry.
- `DTES_ALLEYS` is the alley wedge (WO-B B1); moving it changes
  traversability, which is the whole point of that lane.

So: **recommendation, not action.** It needs its own work order with
the corner recompile and the art tests in scope, and operator sign-off
on moving the authored world 91 m.

## Files touched in this item

- `client/js/dtes-geometry.js` — header comment only (provenance,
  measured frame, offset, root cause, F-16 cross-reference, repair
  pointer). Module still parses; BOM preserved at byte 0; exports
  2,157 + 1,794 unchanged.
- `tools/measure_geometry_frame.mjs` — new, and the header cites it so
  the claim is re-derivable by anyone, not just by this receipt.
