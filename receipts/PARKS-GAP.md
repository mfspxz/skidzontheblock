# PARKS-GAP — the park register audit

**Lane:** SkidZ geography, park register gap hunt, 2026-11-24.
**Result: TWO real in-frame parks were missing from the register. Both
are carried in the patch. TEST-VERIFIED in-tree — not wired, not
deployed; integration merges the patch.**

## The register, as found

The register is `client/js/parks.js`, export `PARKS` — **11 entries**,
not 12: oppenheimer, pigeon, crab, thornton, andy-livingstone,
victory-square, maclean, strathcona, sun-yat-sen, stanley-park,
trillium-north. `BLOOD_ALLEY` is a separate export in the same file
(a park-like lane, not a park entry). Each entry carries real
lat/lon property-line bounds; `client/js/map.js` projects them
through DTES_DATA.meta (32 px/m, origin 49.320 / −123.170), so the
register is frame-independent. (The parks.js header comment still
says "8 px/m" — a stale comment from the old frame; the code path
reads the meta. Not this lane's file to fix; noted here.)

The gap surfaced from WO-15: washroom #24 (Harbour Green Park) was
added to `client/data/washrooms.json` with **no parkId**, because
the park it stands in is not in this register.

## The gaps (both in the patch, `client/data/parks-gap.json`)

1. **Harbour Green Park** (`harbour-green`) — point
   (−123.121779, 49.289337), 1199 W Cordova St. Source:
   `~/workspace/coal-harbour-cute-city/harbour-green-geo.json`,
   feature `harbour_green`, precision *"park-level from search
   result, not surveyed"*, state proven; mirrored in
   `~/workspace/gis/cute-city-geospatial/city/cute-city-geo.json`.
   Its washroom is already dealt in-game (WO-15 #24, anchored to
   this exact point, offset 0 m) — the washroom was in, the park
   was not.
2. **Coal Harbour Park** (`coal-harbour`) — point
   (−123.125019, 49.289966), 323 Jervis St. Same source file,
   feature `coal_harbour_park`, precision *"published place
   result"*. The same file's schematic seawall line starts at
   this point and runs through the Harbour Green point: two
   distinct parks ~400 m apart on one seawall, not one park
   under two names.

Both points project into the world frame onto real ground
(non-solid on the collision grid, elevation 10.5 m / 10.4 m —
above the inlet), and both stand outside every registered park's
bounds. Proven by `tools/parks_gap_test.mjs` — **49/49**.

**Bounds are UNKNOWN, and the patch says so.** No estate source
holds surveyed property lines for either park — only the points,
at park-level precision. The patch therefore carries `bounds:
null` with the UNKNOWN stated, instead of padding a rect out from
the point and dressing it as a property line. Integration sets
the render extent, or a future lane surveys real bounds.

## Sources audited, and what each actually held

- **`data/osm-dtes-core-raw.json`** — covers only the DTES slice
  (lon −123.1120..−123.0751, lat 49.2760..49.2845) and carries
  **no park tagging at all**: the leisure census of the whole
  extract is `stadium ×2`. Named ways confirm the Oppenheimer and
  MacLean field houses (both parks registered); the "Maclean
  Park" way is untagged and its member nodes are not in the
  extract, so it yields no bounds. This source cannot ground a
  park.
- **`data/world.json`** — the old frame (8 px/m, origin
  49.276 / −123.112). Every `/park/i` name hit is a parking
  facility (Impark lots, WestPark Lot 145, Rogers Arena Parking
  Garage, bike parking) or a substring ("Sparkle"). Zero parks.
- **`client/js/dtes-places.js`** (DTES_DATA, 907 places) — the
  same parking false positives only; no park kind exists in its
  census.
- **`~/workspace/gis/cute-city-geospatial/city/cute-city-geo.json`
  + its source `~/workspace/coal-harbour-cute-city/harbour-green-geo.json`**
  — the only estate sources holding park geography beyond the
  register. They hold exactly the two gap parks above (plus
  Harbour Green's restaurant unit, splash pad, and washrooms as
  sub-features of the park point).
- **`client/data/washrooms.json`** — references exactly the 11
  registered parkIds, plus the parkId-less Harbour Green entry
  that exposed the gap.
- **Name census for the other real in-frame parks** — Cathedral
  Square, Devonian Harbour, Nelson Park, Barclay Heritage
  Square, Sunset Beach, Alexandra Park, Morton Park, David Lam
  Park, George Wainborn Park, Emery Barnes Park, Coopers' Park,
  Creekside Park, Vanier Park — searched across `client/`,
  `data/`, `docs/`, `receipts/`, and the gis inventory:
  **zero hits**. No estate source carries them, so they are not
  in the patch — there is no provenance to carry. This records
  absence of a source, not absence of the parks.

## Examined and excluded

- **Maple Tree Square** — Gastown's paved plaza at Water &
  Carrall. It is already on the map as a dealt place in
  dtes-places (flagged in `client/data/corners.json`), not a
  Park Board park, and no estate source holds park bounds for
  it. Not a register gap.
- **Devonian Harbour Park ground** — the register's Stanley Park
  bounds (lonE −123.11944, latS 49.29300) geometrically cover the
  shore strip east of the park entrance where it sits, so that
  ground is already painted as Stanley Park. No estate source
  names it; recorded as covered-by-bounds, not carried.

## What integration owes on merge

- Set washroom #24's `parkId` to `harbour-green` (its park will
  exist; `tools/washrooms_test.mjs` §B requires a washroom for
  every registered park — Harbour Green's is already dealt).
- Coal Harbour Park has **no washroom yet** — the same §B canon
  will owe it one.
- `client/js/assets.js` registers a `park:<id>` art asset per
  PARKS entry; merged entries need art or a labelled fallback,
  and a render extent, since the patch honestly carries none.

**Verification boundary: TEST-VERIFIED (headless).** Nothing here
claims either park renders or plays — no in-browser proof exists
yet, and the register itself was not edited by this lane.
