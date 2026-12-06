# C2 Tour Re-Anchor — Rigid Translation onto Survey Ground

## What changed

Data only. The 18 demo-tour Point features in `client/odin-viewer/c2.geojson`
(and its identical copy `client/c2/odin_viewer/c2.geojson`) were moved by a
single rigid translation so their centroid lands on the real restored survey
centroid at Salmo River Ranch. Relative layout, feature count (18), geometry
types, and all `properties` (label / node_type / layer_type) are untouched.
No nodes were invented, removed, or re-labeled. No code files were modified.

## Numbers

- Original tour centroid (lat, lng): `49.17938888888888, -117.28013888888889`
- Survey centroid (lat, lng): `49.10110020463766, -117.27216503755231`
- Delta applied to every coordinate (GeoJSON lng,lat order):
  - dLat = `-0.07828868425121982`
  - dLng = `+0.00797385133657258`
- New tour centroid after reload: `49.10110020463766, -117.27216503755234`
  (matches survey centroid; |error| lat = 0, lng = 2.84e-14, well under 1e-9)

## Provenance (because[])

- because[the 18 c2 tour nodes were demo placeholders clustered near
  49.18, -117.28, which is NOT the surveyed festival ground]
- because[the restored survey GIS `geojson_raw/smf_points.geojson`
  (source: `C:/Users/user/northstar/data/shambhala-restoration/extracted/shambhala/geojson_raw/smf_points.geojson`)
  contains 103 Point features — counted live at re-anchor time — whose
  centroid recomputes to 49.101100204637646, -117.27216503755236, matching
  the stated survey centroid 49.10110020463766, -117.27216503755231 to
  floating-point precision]
- because[a rigid translation (same delta added to every coordinate)
  preserves the demo tour's relative layout exactly while honestly placing
  it on real Salmo River Ranch survey ground; the nodes remain a restored
  scout-tour demo, not surveyed feature positions]

## Verification (performed after write, by reloading both files from disk)

```
smf_points features counted live: 103 (Point: 103)
VERIFY odin-viewer/c2.geojson
  feature count: 18 (expect 18) -> PASS
  new centroid (lat,lng): 49.10110020463766 -117.27216503755234
  |err| lat: 0 lng: 2.842170943040401e-14 (<1e-9) -> PASS
  properties untouched -> PASS
VERIFY c2/odin_viewer/c2.geojson
  feature count: 18 (expect 18) -> PASS
  new centroid (lat,lng): 49.10110020463766 -117.27216503755234
  |err| lat: 0 lng: 2.842170943040401e-14 (<1e-9) -> PASS
  properties untouched -> PASS
copies identical -> PASS
```

## Honesty note

This is a re-anchor of a demo tour, not a claim that the 18 labeled venues
were individually surveyed. Individual node positions are the original demo
layout shifted as a block; only the group centroid is survey-accurate.

## Live re-verification (2026-12-05)

Re-measured from the served file at `http://127.0.0.1:8095/odin.geojson` and
from both on-disk copies:

```
feature count: 18 (expect 18) -> PASS
live centroid (lat, lng): 49.101100204637675, -117.27216503755231
on-disk copy client/odin-viewer/c2.geojson: 18 features, same centroid -> PASS
on-disk copy client/c2/odin_viewer/c2.geojson: 18 features, same centroid -> PASS
md5 of both copies: fa0d9aef0058595c1f3ac8e29ca564d1 -> identical -> PASS
```

The live latitude differs from the recorded `…63766` in the last significant
digit and the live longitude from the recorded `…55234` in the last
significant digit. Both are floating-point summation-order artefacts, not
drift: the anchor holds to within 1e-14 degrees.

**Known stale constant (not in this file):** `client/odin-viewer/index.html`
still hard-codes `SALMO = [49.1794, -117.2801]`, the pre-re-anchor centroid,
and its comment still calls that value verified. The viewer corrects itself on
load because the tour layer calls `fitBounds`. The constant and its comment
should be updated to the re-anchored centroid.