# SHORE-PULL — the true shoreline is IN, measured against the game's anchors

**Lane:** Coal Harbour shoreline — OSM pull, 2026-11-24.
**Result: FOUND and landed.** The extract `receipts/HELIJET-HUNT.md`
named as the unblocker — an Overpass pull of the Burrard Inlet
`natural=coastline` ways — was retrieved from this VM, and the
shoreline now exists as data: `client/data/coal-harbour-shore.json`
(**80 OSM ways, 4,071 points**, geometry verbatim), proven by
`tools/shore_test.mjs` (**14 checks, ALL PASS**; waterfront 32/32
and boot still green).
**Verification boundary: TEST-VERIFIED (headless), NOT wired** —
`waterfront.js` is untouched per the brief; the integration lane
applies the data and decides what moves.

## The pull (attempts recorded, not smoothed)

- `overpass-api.de/api/status` without a User-Agent: **406**. With
  one: empty at the 30 s cap. `overpass.kumi.systems`: **502**.
  `overpass.nchc.org.tw`, `overpass.private.coffee`,
  `overpass.openstreetmap.ru`: empty at timeout through this VM's
  proxy.
- `overpass-api.de/api/interpreter` **works, slowly**: the probe
  (Coal Harbour bbox, `out count`) answered in ~41 s — 9 coastline
  ways. The first full-frame POST hit the server's capacity wall
  (`502 Gateway Timeout — all query workers are busy`).
- The frame bbox (lat 49.24–49.32, lon −123.17–−123.02, per the
  brief) was split at lon −123.095 and pulled as two halves under
  a retry loop: **west succeeded on attempt 2 (191,545 bytes),
  east on attempt 1 (119,001 bytes)**. OSM base timestamps
  2026-11-24T10:05:32Z / 10:06:36Z, recorded in the data's meta.
- The known VM write quirk was handled as prescribed: curl read
  to stdout, a separate python step wrote the bytes, and every
  file was size-checked and JSON-parsed before use (raw pulls
  preserved at `~/workspace/skidz-shore-scratch/`; the merge
  generator is `build_shore.mjs` there). The final data file is
  **203,793 bytes** — not the 0-byte lie.
- Licence: ODbL, © OpenStreetMap contributors — attribution
  carried in the data's meta.

## What the real line says about the game's anchors

Measured by the test, stated at full strength:

- **The Cambie join:** the real shore crosses Cambie's longitude
  (lon −123.10984) at **lat 49.28673**; PORT_GEO's flat waterline
  (PORT_DIALS.shoreLat 49.28430) passes **220.3 m south** of it.
  The lines join in the game's topology — the extension hands
  over to the port band at the right longitude — but the port
  band's flat line is a simplification ~220 m inland of the true
  shore at the seam.
- **The derived Granville foot** (−123.12072, 49.28610) sits
  **432.9 m from the real shoreline**; the true shore at
  Granville's longitude is **lat 49.29017**. The 'derived' label
  in `waterfront.js` was warning about a real gap: the game's
  Coal Harbour waterline runs well inland of the true shore.
- East of Cambie, the flat port line deviates from the real
  shore by **94–359 m** at the sampled in-world longitudes
  (−123.105: 194 m; −123.100: 140 m; −123.090: 359 m;
  −123.080: 94 m). None of this moves any game line by itself —
  it is the measurement integration asked for.

## The data

- One polyline per OSM coastline way, `[lon, lat]` points
  verbatim as served — no smoothing, no clipping, no hand edits.
  Overpass returns whole ways that cross the bbox, so a few ways
  extend past the bbox edges; they are carried whole.
- The span covers the full frame bbox: Stanley Park, both
  Burrard Inlet shores, False Creek, and the Coal Harbour span
  (4 ways touch the Granville→Cambie span; 227/227 of their
  points project inside the compiled world, as do all 2,684
  in-window points overall).

## Remainders (named, not this lane's)

- **Integration:** apply the real line — replace or correct
  `waterfront.js`'s WATERLINE and PORT_GEO's flat shore from
  this data, and re-derive the heliport's "offshore" figure
  (294.4 m against the flat line) against the true shore.
- The WO-2 acceptance walk (Pacific Central → Waterfront) still
  waits on the wiring lane, as before.
