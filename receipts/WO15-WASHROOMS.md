# WO-15 — POOP + WASHROOMS (Wave C)

**Lane:** WO-15 poop + washrooms, new files only, NO wiring into main.js.
**Result: TEST-VERIFIED in-tree, NOT deployed.** `tools/washrooms_test.mjs` — **210 checks, 0 failures.**

## What was built

- `client/data/washrooms.json` — **23 washrooms**, every one at real coordinates.
- `client/js/systems/washrooms.js` — access rules, dealt service state, the bodily system, the street soak. Pure functions, FNV-1a dealt-hash discipline (streetlife/npc idiom), frozen dials.
- `tools/washrooms_test.mjs` — the proof suite below.

## The sites (23)

- **Underground ×2 (RFC-004 canon):** Main & Hastings, Victory Square — both `public`.
- **Parks ×10** covering all 11 registered parks (Victory Square's is the underground entry): Oppenheimer fieldhouse, Pigeon Park, Crab Park, Thornton, Andy Livingstone, MacLean fieldhouse, Strathcona Park, Sun Yat-Sen Garden (`attendant` — the garden gate), Stanley Park Lumbermen's Arch, Trillium North.
- **Community ×5:** Carnegie (`attendant`), Evelyne Saller (`attendant`), Strathcona CC, Creekside, Belzberg Library (VPL).
- **SRO ×3 (`key` — residents + key holders):** Portland, Regent, Astoria shared-floor washrooms.
- **Business ×3 (`customers`):** Funky Winker Beans, New Amsterdam Cafe, Ivanhoe Pub.

**Provenance, stated plainly:** every anchor coordinate is copied from a named in-repo source — RFC-004 canon + the density suite's crossing coordinate, `client/js/parks.js` bounds centres, `client/js/dtes-places.js` (OpenStreetMap extract), `client/data/sros.json` — and each entry's `anchor.source` says which. Each dealt point is the nearest open ground to its anchor on the shipped collision grid (spiral walk, 2 m steps; worst offset 14 m, at the Main & Hastings underground entrance). **The estate holds no City of Vancouver public-washrooms dataset file** (workspace + Drive-inventory name search came up empty), so where the city dataset would be the authority, the in-repo anchor on record is the grounding — flagged here, not worked around.

## The body, in the game's own vocabulary

No parallel stats invented. Need (0–100) fills at 14/game-hour (+7 while a drink is fresh), tiers comfortable/building/urgent/desperate/accident. Facility relief: health +1, sanity +3 (dignity rides the sanity meter — survival.js's own precedent), meter zeroed. Alley relief: health −2, sanity −6, and when witnessed exactly one LAW witness receipt in witness.js's shape (`witness-report` / `public-relief` / `lawDelta −10` = WITNESS_DIALS.reportLawDelta). A refused facility (access or service) relieves nothing and says why.

**WO-15's texture is dealt, not rolled:** service state is a pure function of (site, day, hour) — every site draws exactly one out-of-service window per day (1–4 h); occupancy deals the orange-vest city cleaner (present, site usable) and the passed-out occupant (site unusable) at dealt shares.

**The soak (WO-15 acceptance shape):** `reliefEventsFor` deals one hour of a cast's bladders — desperate members act at the nearest usable washroom inside a 250 m reach (`desperateReachM` dial), or poop in public when nothing in reach will take them. Over the test's 3-day × 60-resident soak: facility uses and public poops both dealt, some poops witnessed, byte-identical across runs. First run of this suite caught the honest version of the bug: with no reach limit everyone teleported to an open door and the street never saw a poop — the reach dial is the fix, and it is the WO's own premise (the washrooms are *few*).

## Proof (tools/washrooms_test.mjs, 210/210)

- **A. Real ground:** every dealt point projects inside the world, is non-solid on the shipped collision grid (no footprint, no water), sits above the inlet on the HRDEM elevation grid (> 0.5 m), lies ≤ 60 m from its sourced anchor; park washrooms stand inside their park's registered bounds.
- **B. Canon:** both underground washrooms present and public; every park in the register has a washroom; all four access types dealt.
- **C. Access:** public/attendant admit strangers; customers refuses non-patrons and patrons of elsewhere; key refuses strangers and other houses' residents, admits residents + key holders.
- **D. Service:** deterministic per (site, day, hour); every site out of service at least once across a week; passed-out never usable; cleaner never locks the door.
- **E. Need cycle:** tickNeed pure/monotonic/clamped; urgency tiers order; facility/alley/refusal outcomes as above, LAW receipt exactly when witnessed.
- **F. Soak:** deterministic; facility uses > 0; public poops > 0; witnessed poops > 0.

## Boundaries

- NOT wired into main.js / the loop — integration lane's job (the host feeds persons + cast in, reads events + receipts out, the streetlife shape).
- NPC stands in the soak are dealt around the Main & Hastings crossing (±600 m) when the host supplies no positions; real cast positions supersede.
- Site hours are not modelled (service windows stand in for closure); the city open-data washroom file, if it ever lands in the estate, should re-anchor the public sites against it.

## Addendum — washroom #24: Harbour Green Park (2026-11-24)

The WO-15 lane's late correction stands: one real site inside the world frame was missed by the original 23 — a public washroom "within Harbour Green Park" (Coal Harbour), recorded as a typed feature in `~/workspace/gis/cute-city-geospatial/city/cute-city-geo.json` (feature `washrooms`, access PUBLIC, its source `harbour-green-geo.json`). It is not a City of Vancouver washrooms dataset, so the provenance claim above stands as written.

Added as entry #24 in `client/data/washrooms.json`: id `harbour-green-park`, kind `park`, access `public`. **Precision is park-level and is stated as such in the entry** (`anchor.precision: "park-level"` + the source text): the anchor (49.289337, −123.121779) is the park's graph point, not a surveyed fixture location, and no more precise point was invented. Re-anchored through the estate projection (32 px/m, origin 49.320/−123.170) with the WO-15 generator's own spiral walk — the anchor itself stands on open ground, so the dealt point is the anchor (offset 0 m; world px 111969, 109229; HRDEM elevation 10.5 m, above the inlet). Harbour Green is not in the `client/js/parks.js` register, so the entry carries no `parkId`.

Proof extended, not replaced: `tools/washrooms_test.mjs` section G — exactly 24 entries; #24 exists, is public, stands on legal ground (non-solid on the collision grid, above the inlet), its provenance names the geospatial graph and states the park-level precision, and a stranger can use it. Full suite: **225 checks, 0 failures** (was 210/210). Boot test still OK. Still NOT wired into main.js, still NOT deployed.
