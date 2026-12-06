KIMI V1 SCOPE — SkidZ on the Block
Source: Kimi session transcript pasted by Zack, 2026-11-22.
Status: WORKING SCOPE. Kimi presented this as the V1 ship
contract (18:05) and asked for CONFIRM; Zack replied "keep
going but back everything up" + "Continue" — treated as
authorised work-in-progress scope, final confirmation open.
Kimi credits exhausted 2026-11-22 ~18:18; production moves
to the factory (this repo) per Zack's order.

RELATION TO DESIGN-SPEC: this scope is the V1 slice of the
spec. Two reconciliations, recorded not relitigated:
  - V1 MAP = DTES core at real scale (below). The spec's full
    box (Stanley Park → Commercial) becomes episode expansion
    territory (spec §7.1), not V1.
  - RENDER SCALE = 8 px per metre (Kimi build). A 12 m bus is
    96 px. Streets long enough that crossing takes real time.
    This is the imported baseline's frame, recorded as scope
    history; the running client ships at 32 px/m — see
    `docs/WORLD-SCALE.md`, and do not quote the 8 px/m line as
    current.

WHAT KIMI BUILT (on the Windows machine, NOT in this repo yet):
  - Browser build "east-van-web": V1 feature loop wired
    (missions, Brisket fetch, bicycle, shops, digging,
    hazards, fast travel, voice clips, music, save-safe
    respawning). 12/12 browser tests passed pre-expansion.
  - Scaled map mid-integration: OSM import with 2,157 building
    footprints + 1,794 alley/path segments; 1-metre collision
    cells (alleys stay traversable); deterministic per-building
    roof colour/details from stable ID.
  - 62 real business/landmark locations imported (public OSM
    data; convenience stores, pharmacies, Brandiz, The West
    Pub, Carnegie, Rickshaw, Tim Hortons, McDonald's; The
    Dugout + The 44 marked fictional-legacy, addresses
    unverified).
    **Corrected 2026-12-06:** the The-44 half of that
    baseline label is false as a statement of existence. The
    44 is the **Evelyne Saller Centre**, 404 Alexander Street
    (live OSM node 12532262697, 49.2838452/−123.0948183,
    amenity=community_centre, operator City of Vancouver), and
    it serves a **$2 full-course meal daily, 10:00–12:00**
    (operator-attested, corroborated live). The shipped tree
    already carries it as a real civic place
    (`client/js/dtes-places.js:86`,
    `client/dtes-landmarks.json:1771`). What is legacy in this
    scope is the in-game *card* and its position, not the
    restaurant. The Dugout half of the claim is untouched by
    this correction — no verified address of record was found
    for it in the frozen extract (GAP).
    **The Dugout is mislabelled too**, in
    `data/SRO-NIGHTLIFE-REVIEW.md:24`. It is real: a drop-in
    centre operated by the First United Church on the ground
    floor of that church's building at 328 East Hastings (way
    297426484, ART-111), on the site since about 1979-80
    (heritage Register history and the Wikidata alias —
    `receipts/RFC004-ART-052.md:44`). What does not exist is a
    standalone OSM way named "The Dugout": it is a tenant of a
    documented building, so a name-keyed place search returns
    nothing and that is not evidence of fiction.
  - Entities layer (v1-entities.js, +664 lines): generated
    pedestrians/traffic, vendor approaches, service vehicles.
  - Spray system (v1-spray.js, +218 lines): G near a wall locks
    a dedicated canvas section; paint over anything; C cycles
    colours; strokes persist per wall.
  - Audio: 79 original SAPI voice clips (15 showcase, 24
    shared-scene, 40 finale), 8 representative streams decoded
    + verified non-silent; original music tracks.
  - Godot scaffold: 71/71 checks passed earlier (Godot 4.7.2, dated run; not
    re-runnable without a Godot binary on PATH — 2026-12-06 has none).
  - NOT VERIFIED: post-expansion integration, SRO/nightlife
    import review, final packaging (Desktop ZIP invalid from
    the interrupted run), itch publication (never happened).

V1 CONTENT REQUIREMENTS (Zack's words, distilled):
  MAP: streets Powell, Cordova, Hastings, Pender, Keefer,
  Georgia, Prior/Terminal; cross streets Cambie → Clark.
  Businesses by public data only (never owner ethnicity):
  bodega/convenience marts, pharmacies; + Funky Winker Beans,
  Metropole, The Local, Lamplighter, GRETA, Brandiz, Brandiz
  Pub, The West Pub, Carnegie, The Dugout, Tim Horton's,
  McDonald's, The 44; at least 6 real SROs.
  MAIN & HASTINGS CORNERS: merch block = south side Hastings,
  Main → alley halfway to Gore (blankets/cardboard/bags with
  real purchasable merch) + east side of Main down to Pender;
  Native Block = north side Hastings eastward (smoke vendors);
  SW = Carnegie; south benches very busy, dealers; alleys
  (incl. "piss alley") full of users; NW = no hangout crowd,
  smoke vendors + the big pharmacy. Party/uni crowds at the
  bars at night; SRO rotating casts.
  RIDES (shared mount logic, distinct speed/handling):
  wheelchair, e-wheelchair, mobility scooter, scooter, trick
  scooter, e-scooter, BMX, bicycle, e-bike, skateboard,
  e-skate, crutches, skate towed by dog, rollerblades.
  Transit = buses + SkyTrain (map edge, real time). No other
  fast travel.
  TRAFFIC: generated fleet, time-of-day/weather/congestion
  MODEL (labelled modelled, not live). Cars, trucks, cabs
  (yellow/orange/black), Cybertrucks (dumb-looking, reckless
  pedestrian swerves telegraphed), UPS, FedEx, Amazon, Canada
  Post, transport trucks, MOTUS pedicabs (yellow/black/white
  stripes), creepy white vans, spray-painted box trucks.
  SERVICE VEHICLES, separate logic: cop cars (patrol, corner,
  packs, observe, chase → jail; padiwagons too), ambulances
  (always moving except on a medical stop; stop for ODing
  people), fire trucks (respond, return to base, jackknife
  across traffic), white City trucks (engineering, garbage,
  sweepers — confiscate merch).
  PEOPLE GENERATOR (GTA 2-style): hookers, cops, vendors
  (sell bikes/stuff randomly), dealers, bums concentrated on
  Hastings + merch block, uni kids at bars, SRO residents —
  deterministic variety: roles, routines, silhouettes.
  Day business is real: shops open on real hours.
  COPS: ALL cops are literal big fat anthropomorphic pigs,
  very into drag, fishnets, queer culture — super queer,
  femme, Piggy, glamorous and competent. Radio vocabulary:
  Goop Badger, Breeki, 6up, "7 up yo check yo sprite",
  "SODA! SODA!".
  WRITING: maximum jank, belligerent, contradictory politics
  in-world (anti-alcohol, anti-god, anti-government, anti-cop,
  pro-cop when anti-goof). Zack's line: bigots exist on the
  street and stay in. Kimi's build note: bigoted characters
  are the butt of the joke; women and queer people are not
  the punchline. (Recorded as-is; the tension is Zack's call
  at voice pass, not the builder's.)
  LIVE DATA HONESTY: real America/Vancouver clock; weather
  from Open-Meteo (API, with offline fallback); traffic
  labelled modelled; TransLink GTFS-RT only with the key,
  never faked.
  SPRAY PAINT: literally any wall; canvas section locks;
  paint over whatever is there; colour switching; persists.

SHIP CONTRACT (Kimi 18:05, abridged): playable browser build
(desktop + mobile), public URL, itch-ready ZIP (index.html at
root, web-safe paths), Godot build launchable, one-click
Windows launcher, screenshots + tests + docs + attribution,
git checkpoint. Itch publication itself needs Zack's account
session. A reduced release is labelled PREVIEW, not V1.
MANDATORY: the secret ending is part of V1 (Fairy Phone
mission chain, hidden social-network reveal, final choice) —
not a placeholder.
