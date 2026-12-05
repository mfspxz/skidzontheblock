# WO-2 — WATERFRONT + SEABUS (extension data + module)

**Lane:** WO-2 waterfront/SeaBus, 2026-11-24.
**Result: the extension exists as NEW FILES ONLY, TEST-VERIFIED
in-tree. NOT wired into map.js/main.js, NOT deployed** — wiring
is a later integration lane's work, per the brief.
**Verification boundary: TEST-VERIFIED (headless).** Nothing in
this receipt claims the waterfront renders or plays — no
in-browser proof exists yet.

## What was built

- `tools/build_waterfront.mjs` — the generator. Extracts the
  SeaBus (route_id 6771, route_type 4) from the same TransLink
  static GTFS feed WO-1 used: feed **26SEP_20261120**, service
  cycle **2026-09-07..2027-01-03**, retrieved 2026-11-23,
  `https://gtfs-static.translink.ca/gtfs/google_transit.zip`.
  Re-runnable against any extracted feed; not a hand list.
- `client/data/waterfront.json` — terminals, both crossing
  shapes, and the full regular departure series per day type.
- `client/js/systems/waterfront.js` — the module: projection
  identical to map.js/port.js (DTES_DATA.meta: 32 px/m, origin
  49.320/−123.170); the extension waterline (Granville → Cambie,
  joining PORT_GEO's shore at Cambie); walkability answers
  (`isWaterPoint` / `isPromenadePoint` / `isWalkableShore`);
  the SeaBus API (`seabusDepartures`, `nextSeabus`,
  `seabusPosition` — interpolation along the feed's real shape);
  dealt harbour traffic (port doctrine: seeded by date, same
  date = same harbour).
- `tools/waterfront_test.mjs` — **32 checks, ALL PASS.**
  Boot test still green (module is imported by nothing yet).

## The SeaBus, as published (feed-extracted, not summarised)

- Crossing: **12 minutes, every sailing in the feed**; shape
  distance 3.1861 km; both direction shapes carried as lat/lon.
- Weekday: **81 sailings/direction** — northbound first **06:01**,
  last **24:46**; southbound first **05:47**, last **24:32**.
  Headways 10–30 min; the 15-minute daytime headway dominates
  (≥30 gaps of exactly 15 in the northbound series).
- Saturday: 67/direction, NB 06:16 → 25:22. Sunday: 57/direction,
  NB 08:16 → 23:22.
- **24 exception-service trips counted, never dealt** — the WO-1
  rule (date-specific services are not the regular series).
- Terminals on the feed's own coordinates: Waterfront Station
  stop **12034** (49.285687, −123.111773 → world (135202,
  122231)), berths 8035/8038; Lonsdale Quay stop **99958**
  (49.310142, −123.083309), berths 8036/8037. A completed
  crossing lands 109 m from the Lonsdale feed stop (the shape's
  end vs the berth point — the feed's own geometry).

## Geography honesty

- The station apron stands where the un-extended twin had only
  water: the real building sits ~45 m south of its berths, and
  the apron (110 × 60 m, centred between the feed station point
  and the berth midpoint) holds both, its north edge a pier
  over the waterline — the test asserts exactly that.
- The extension waterline runs through the **feed-verified**
  terminal points and joins PORT_DIALS.shoreLat at Cambie.
  The Granville foot is held at the terminal waterline latitude
  and marked **'derived'** in the data path: the true Coal
  Harbour shoreline curve is **not in estate data — UNKNOWN**,
  stated in the module header, not smoothed over.
- **The Helijet base is NOT placed.** It appears in no estate
  geo source (GTFS stops, dtes-places.js, data/world.json all
  checked) — recorded as UNKNOWN in the data's meta rather
  than invented. A lane with a real source (OSM extract or City
  open data) can place it later.
- Harbour traffic lanes are **derived** from the crossing
  shape's northern reach; dealt freighter positions claim to
  be traffic, never to be the real anchorages (whose positions
  are UNKNOWN here).
- North Shore ground is not compiled: the Lonsdale apron is a
  landing in open water, which is the truth WO-7's off-map ride
  needs. WO-7's death message is carried verbatim in the module
  as data (`WO7_DEATH_MESSAGE`); the castle dressing, the ride
  and the killing are WO-7's, not built here.

## Remainders (named, not this lane's)

- Wiring into map.js/main.js (collision, draw, boarding) — the
  integration lane's, with WO-7.
- Helijet placement — needs a real geo source.
- The walk from Pacific Central to Waterfront (WO-2's full
  acceptance) can only be proven once the wiring lands; this
  lane proves the extension's own ground, not the joined map.
