# FACTORY QUEUE — SkidZ on the Block

Factory discipline: work order → unit → builder → receipt.
A unit is DONE only when its acceptance receipt exists.
Global gates G1–G4 from docs/DEV-PLAN-WORK-ORDERS apply.

## Status key
QUEUED / RUNNING / BLOCKED(missing input named) / DONE(receipt)

## Units

- U-001 OSM WORLD DATA (spec WO-001, DTES-core V1 extent)
  Fetch + freeze the raw OSM extract for the V1 box
  (49.276,-123.112 → 49.2845,-123.075): highways, buildings,
  alleys/paths, named businesses/amenities. Raw JSON lands in
  data/ unmodified, with a provenance note (source, query,
  timestamp, ODbL).
  Acceptance: file present, parses, feature counts reported.
  Status: DONE 2026-11-23 — data/osm-dtes-core-raw.json,
  4,153,300 bytes, 6,055 elements, 2,157 buildings (matches
  Kimi's import count exactly), 2,490 highways, 1,408 POIs.
  Provenance: data/PROVENANCE.md.

- U-002 IMPORT KIMI SOURCE
  U-002a DONE 2026-11-23 — the jam-era East Van build landed
  (upload east-van-itch-7b30d83b.zip, sha256 7b30d83b…, 36
  files) and is imported as client/ with provenance +
  stub inventory in client/IMPORT.md. All 19 JS files pass
  node --check. This is the playable baseline.
  U-002b DONE 2026-11-23 — Zack uploaded the folder to
  Drive (east-van-web.zip, 32.7 MB); downloaded, verified,
  merged over the baseline. See client/IMPORT.md.
  DEFECT: js/dtes-places.js truncated in source (empty
  DTES_DATA export, syntax error; map.js imports it) —
  repair is U-007.

- U-003 WORLD COMPILER (spec WO-001 second half)
  Project the U-001 extract to the 8 px/m grid; emit tiles,
  1 m collision cells, surface registry, business entities.
  Deps: U-001. (Can run before U-002 against data/.)
  Status: DONE 2026-11-22 — tools/compile_world.py; world
  21,537x7,563 px (2,692x945 m); 2,157 buildings, 2,490
  roads, 1,489 POIs, 4,647 surfaces; collision 34.2% built;
  reruns byte-identical (sha256-verified). Commit e01aaa5.

- U-004 CORNER LAYOUTS (Kimi scope §corners)
  Merch block, Native Block, Carnegie SW, NW pharmacy corner,
  alleys — as data overlays on the compiled world.
  Deps: U-003.
  Status: DONE 2026-11-22 — tools/build_corners.py →
  data/corners.json, 6 zones, all anchors found in the
  compiled world: Main x Hastings at px (7180,2811); the
  merch block's alley 56 m east of Main (Gore at 158 m);
  Carnegie POI asserted inside the SW zone; NW pharmacy =
  Owl Drugs, 26 m from the corner.

- U-005 SRO + NIGHTLIFE IMPORT
  Funky Winker Beans, Metropole, The Local, Lamplighter,
  GRETA + ≥6 verified SROs from OSM/public data.
  Deps: U-001 (second Overpass pull) — review before merge
  (Kimi flagged this import unreviewed).
  Status: PULLED + REVIEWED 2026-11-22, NOT MERGED —
  data/SRO-NIGHTLIFE-REVIEW.md. Verified in OSM: Funky,
  Metropole, Lamplighter, Greta YVR, West Pub, Carnegie +
  8 SRO sites (Patricia, Columbia, Grand Union, Danny's
  Inn, Skwachays, Victorian, Portland, Beacon). Not in
  OSM: Brandiz Pub, The Local, Dugout, The 44.
  Merge = U-006, on Zack's approval of the review.

- U-006 SRO/NIGHTLIFE MERGE (from the review, Zack's word)

- U-006+ Phase 0 work orders WO-002..WO-011 re-point at the
  imported Kimi baseline when U-002 lands; several are partly
  built there (shell, spray, entities) and become
  verify-and-finish units instead of greenfield builds.

- WO-START MACHINE 001 START SCREEN (Zack's order
  2026-11-23 via main chat; ledger 18003/18004/18006)
  The game STARTS on the Machine 001 cabinet: the close-up
  play screen — green pixel PLAY screen, Vancouver skyline —
  is the start screen. The art is used AS ITSELF, in itself
  and of itself: no restyle, no blending into the existing
  game art. The pixel sprite of the cabinet is the in-game
  machine. Assets (Zack-supplied, wsign-signed):
  ~/workspace/cutecity-rebuild/arcade-assets/
  machine-001-closeup-play-screen.jpg (945x1659, sha
  deabede7...), machine-001-sprite.jpg (1024x1536),
  machine-001-skidz-on-the-block.jpg,
  stadium-arcade-downs-venue-concept-01.jpg.
  Close-up rule applies: close-ups gnarlier than the wide
  shot. Owed from Zack, non-blocking: a clean close-up
  without the phone-notification strip over the marquee.
  Deps: none on running lanes; lands at a wave boundary.
  The arcade page (cutecity.cc/city/arcade) already iframes
  play.cutecity.cc — this work is game-side.
  Status: DONE 2026-11-23 (hook worker, never-done-skidz
  wake) — the game starts on the cabinet: #start-screen
  shell surface in index.html shows the close-up art AS
  ITSELF (byte-identical copy in client/assets/machine-001/,
  sha deabede7…), dismissed by the ACTION gestures exactly
  once; client/js/start-screen.js + tools/
  start_screen_test.mjs 24/24, boot OK. Receipt:
  receipts/WO-START-hook.md. NAMED REMAINDER: the sprite's
  in-world draw (MACHINE_SPRITE exported, asset in tree)
  waits on map.js/v1.js — both in another lane's
  uncommitted wave at build time; integration pass owns
  the one draw call. Bundle refresh rides the next bundle
  wave.

## Backup rule (Zack: "back everything up")
Every unit lands as a git commit in this repo. Repo mirrors
to R2 cold storage on the estate's existing discipline once
U-002 lands and the tree is worth mirroring.

- U-007 DTES-PLACES REPAIR — DONE 2026-11-23
  tools/build_dtes_places.py regenerated dtes-places.js:
  895 real places from the repo's three OSM extracts.
  Two more load-time bugs found + fixed on the way:
  v1-spray.js shadowed the built-in Map (new Map() hit the
  game-Map import); map.js called drawBusSimulation /
  drawSkyTrain with rotated arguments. Acceptance MET:
  tools/boot_test.mjs imports main.js and pumps 180 frames
  headless with zero throws — BOOT OK.

- U-002c GODOT PROJECT IMPORT — DONE 2026-11-23
  skidz-on-the-block.zip from Drive (138,851,261 B, 1,196
  entries, integrity clean): godot/project.godot, 57 GDScript
  files, 33 scenes imported as godot/; shared art/audio assets
  as godot-assets/. The browser build stays the V1 shipping
  target; Godot is the supported desktop foundation.

- U-008 VISUAL IDENTITY — DONE 2026-11-23 (agent wave)
  js/juice.js implemented for real (trauma screen shake,
  hit flashes, particle bursts, spray splatter, floaters,
  hitstop; reduced-motion aware) + style.css reskinned
  (CRT phosphor, newsprint HUD, graffiti halftone).
  NOTE: nothing imports Juice yet — wiring into main.js
  is U-009.
  U-009 DONE 2026-11-23: Juice wired into main.js
  (applyShake/restoreShake around the world draw,
  drawWorld/drawScreen, hurt()+shake on health drop,
  hitstop via timeScale on the frame accumulator).
  Boot test still green: 180 frames, zero throws.
- U-009 JUICE WIRING
  Wire Juice into main.js draw loop (applyShake/restore
  around world draw, hurt() on player damage, burst() on
  pickups) per the header comment in juice.js. Acceptance:
  boot_test still green + shake visible in a captured
  frame description. Deps: U-008. Status: QUEUED.

- U-010..U-017 BRAINSTORM UNITS (renumbered from the
  brainstorm doc's U-008..U-015, which collided with the
  visual wave) — full text in docs/BRAINSTORM-2026-11-22.md:
  U-010 live vehicle layer (real GTFS-RT off the repeater,
  labelled sim fallback), U-011 dawn settlement rite,
  U-012 THE BOOKS (governor receipts printed in the RAG),
  U-013 buff crew pass, U-014 stain cinema, U-015 diegetic
  exchange (NPC token budgets), U-016 depot sim on the real
  VanCan payout function (locked 69/21/10 vectors),
  U-017 credits alley + dials door. All QUEUED.

- RFC-002 ADOPTED 2026-11-23: docs/RFC-002-THE-ESTATE-IS-
  THE-ENGINE.md — the dogfood map (proof-ledger papers,
  Noter federation, exchange NPC brains, SupDox manuals,
  repeater transit, governor receipts). Its deliverables
  ride the queue above; SP core still gates (RFC-001 F1).

- PRODUCTION PACKAGE CANON 2026-11-23:
  docs/production-package/PRODUCTION-PACKAGE.md — 150
  units verified (U-001..U-150, 5 per WO, no dups).
  The 85-unit draft is superseded (provenance only).
  Factory works package units in dependency order after
  the U-0xx queue above.
- RAG IN-GAME DONE 2026-11-23: client/js/rag.js renders
  issue #1 into the #menu overlay; R reads/closes;
  labelled fallback when the issue file can't load.

- RUST PORTS VERIFIED 2026-11-23: all 6 tools live in
  tools/rust/ (skidz-tools). Byte-identical: compile-world,
  build-corners, build-dtes-places. Validator PASS.
  nim-package + estate-demo (Rust) PASS. Python retired to
  tools/python-legacy/ (provenance only). One owner fix on
  the way: serde_json::ser::PrettyFormatter path in
  build-corners.
- RUST PORTS ROUND 2 VERIFIED 2026-11-23: fetch-osm +
  fetch-sro live smokes PASS (6,055 elements / 2,157
  buildings; all 10 SRO targets match the U-005 review);
  nim-request BYTE-IDENTICAL (59,971 B). The 3 .py retired.
  SkidZ dev tooling is now 100% Rust (boot_test.mjs =
  declared browser-platform carve-out).
- ROUTER PIN FIX DEPLOYED 2026-11-23 (prove-or-break #1
  RESOLVED): NIM was never down; the router ignored
  body.model. Pins + loud substitution headers live;
  pinned 550B probe served by the 550B in ~4 s.

- FOUR-LANE WAVE 1 (dispatched 2026-11-23 04:54 PST on Zack's
  order; RFC-003 governs; lanes keep their file ownership):
  Lane A U-010→WO-004 RUNNING. Lane B WO-005→WO-006 RUNNING.
  Lane D U-016→U-012→U-011 BLOCKED before starting —
  execution-risk flag on the repo; missing input = Zack's
  explicit go to execute repo content (decision asked in the
  SkidZ side chat 2026-11-23 05:00 PST).
  Lane C DONE + INTEGRATED:
  - WO-010 DONE 2026-11-23 (Lane C) — client/js/stain.js +
    client/js/replay.js: permadeath, account persistence
    (rep −10% tithe dial, locker 4 slots structurally
    undiggable), hash-sealed input logs, stain write/playback
    of the last 30.00 s, ghost sampler. Receipt:
    receipts/WO-010-laneC.md. Commits 4408052. tools/
    stain_test.mjs: 38 checks ALL PASS.
  - U-014 STAIN CINEMA DONE 2026-11-23 (Lane C) — programme
    builder (Pigeon Park, view-count order), ghost skins,
    dream-stain full-log playback. Receipt:
    receipts/U-014-laneC.md. Commit 00e8b88.
  - INTEGRATION DONE 2026-11-23 (coordinator) — main.js wires
    the recorder (per fixed update), game.onDeath →
    applyDeath at the v1.js respawn point (stain + tithe
    before respawn), stain markers + ghost playback rendered
    between V1.draw and Player.draw, proximity touch counts
    a view. Commit 3569b65, main.js + v1.js signed. Boot
    test green (180 frames, 0 throws); stain test 38/38.
  - Lane C Wave 2 DISPATCHED: WO-009 remainder (sleep spots
    + quality ladder, digger NPCs, 100-night sim) → U-013
    buff crew pass.
  - U-010 LIVE VEHICLE LAYER DONE 2026-11-23 (Lane A) —
    client/js/transit.js: repeater GTFS-RT client (contract
    verified against the Worker's source), interpolation +
    dead-reckoning, boarding model (wait→board→ride→alight),
    bundled schedule sim honestly labelled (statusLine:
    "SIMULATED TRANSIT — repeater: key_not_configured");
    flips live automatically when the feed answers.
    tools/transit_test.mjs 23/23. Commit e08128a.
    Receipt: receipts/U-010-laneA.md.
  - WO-004 WEATHER + CLOCK DONE 2026-11-23 (Lane A) —
    client/js/weather.js: America/Vancouver clock re-derived
    per call (zero drift by construction), Open-Meteo client,
    labelled OFFLINE MODEL fallback, survivalEffects() for
    WO-008. Live smoke: LIVE 5.8 °C at check time.
    tools/weather_test.mjs 16/16. Commit 8ba08df.
    Receipt: receipts/WO-004-laneA.md. NOTE: its wiring
    targets v1-entities.js (Lane B's file) — DEFERRED until
    Lane B Wave 1 lands; do not edit mid-flight.
    Caveat in receipt: sandbox tz database reports
    America/Vancouver as UTC−7 on 2026-11-23 (real: UTC−8);
    module renders via the platform tz database, which is
    authoritative in a real browser.
  - Coordinator owner-verified 2026-11-23: boot_test,
    transit_test, weather_test, stain_test all re-run green.
  - Lane A Wave 2 DISPATCHED: U-010 INTEGRATION (transit
    wired into map.js/main.js, boarding replaces the instant
    hop, HUD honesty label) → WO-008 survival + night curve
    (new client/js/survival.js).
  - WO-009 SLEEP + DUG DONE 2026-11-23 (Lane C) —
    client/js/sleep.js: §3.6 quality ladder (street→lockup),
    dig chance 0.80→0.04 as the defence stat, sleep spots,
    sleeper bodies persist, scripted diggers (Shovel, Marla,
    Kid Gloves) + hazard events, simulateNight routing all
    digs through digSleeper. Acceptance: 100 nights/arm —
    rough avg loss 72.9% (dug 99/100), best spot avg loss
    8.0% (dug 16/100); locker deep-equal after all 200
    nights. tools/sleep_test.mjs 21/21. Commit a681371.
    Receipt: receipts/WO-009-laneC.md.
  - U-013 BUFF CREW PASS DONE 2026-11-23 (Lane C) —
    client/js/buff.js: signed stroke-set piece registry
    (drips computed from precipitation at signing — the
    streaked version is what's signed), named dawn crew
    (Doreen, Pete, Alba, Mik the secret painter), dawn route
    to the operator buff-rate dial, §5.4 longevity rep,
    grammar-closed foreman notes past the grievance dial.
    tools/buff_test.mjs 25/25. Commit ad15765.
    Receipt: receipts/U-013-laneC.md.
  - Coordinator owner-verified 2026-11-23: sleep 21/21,
    buff 25/25, stain 38/38, boot OK — all re-run green.
  - Sleep/buff main.js wiring DEFERRED to the combined
    integration pass after Lane A Wave 2 lands (Lane A is
    editing main.js this wave; one integration hand at a
    time). Wiring specs are in the Lane C receipts.
  - Lane C Wave 3 DISPATCHED: WO-007 jobs v1 (trike +
    errands full; depot loop on the locked vectors as the
    marked placeholder binding for Lane D's U-016) →
    U-017 credits alley + dials door.
  - U-010 INTEGRATION DONE 2026-11-23 (Lane A) — transit
    wired into map.js/main.js: boarding replaces the
    instant hop, HUD label = statusLine() verbatim.
    tools/transit_integration_test.mjs 15/15 (wait at
    Cambie → board → pinned 79/79 riding frames → alight
    at a different stop, health unchanged). Commit 621c7a6.
  - WO-008 SURVIVAL + NIGHT CURVE DONE 2026-11-23
    (Lane A) — client/js/survival.js: hunger, wet/cold,
    exhaustion off weather survivalEffects(); hazard
    pressure curve 22:00→04:00 peak→07:00 break (pure
    function, dials in SURVIVAL_DIALS). Neglect case dies
    04:24 at the peak; eat-and-sleep control takes zero
    damage. tools/survival_test.mjs 26/26. Commit 5de754c.
    Remaining wiring (coordinator): survival → main loop
    once WO-005 landed (it has); WO-009 consumes the
    collapse event.
  - WO-005 CHARACTER + STATUS DONE 2026-11-23 (Lane B) —
    systems/dials.js + governor.js (two hash-chained
    receipt chains; totals folded from receipts; propose()
    ignores claimed totals) + character.js + trust.js.
    Forgery suite: claimed totals, ladder skips, tampered
    copies, tampered chains all rejected. Death keeps rep
    + burn knowledge. tools/wo005_status_test.mjs 30/30.
    Commit ffe72da. Receipt: receipts/WO-005-laneB.md.
  - WO-006 FACTIONS + RESPECT DONE 2026-11-23 (Lane B) —
    systems/factions.js: opposed-pair actions as governor
    transitions, gates, dealer price bands, patrolPressure.
    §3.3 examples exact; clamping ±100; LAW boundaries
    probed. tools/wo006_factions_test.mjs 31/31.
    Commit 749ff07. Receipt: receipts/WO-006-laneB.md.
  - Coordinator owner-verified 2026-11-23: WO-005, WO-006,
    transit integration, survival suites all re-run green.
  - CHANCE DOCTRINE 2026-11-23 (Zack's order) —
    docs/CHANCE-DOCTRINE.md (commit caafb26, signed):
    flat output-randomness rolls BANNED. Chance is dealt
    INPUT (tonight's roster/routes/weather, scoutable
    before committing); outcomes emerge from simulated
    detection (exposure × time × perception, capped);
    leftovers are bagged/dealt, never diced; shown numbers
    are true numbers. Offenders: sleep.js digChanceByTier
    0.80→0.04 + prowlChancePerHour 0.55 +
    hazardChancePerHour 0.10; buff.js secretPaintChance
    0.25. CHANCE FIX WAVE dispatched (Lane C territory):
    sleep.js + buff.js rebuilt on dealt nights +
    deterministic detection; acceptance = same-seed
    replay identical, ladder ordering across 100 dealt
    nights, every dig names its cause.
  - Lane D RE-DISPATCHED 2026-11-23 under Zack's standing
    execution order (ledger 17579 — execute his code
    estate-wide, no per-tree asks; supersedes the earlier
    execution-risk hold): U-016 depot sim → U-012 THE
    BOOKS → U-011 dawn settlement.
  - Lane A Wave 3 DISPATCHED: WO-X01 dial sheet + G3
    audit → WO-X04 accessibility + mobile foundations.
  - Lane B Wave 2 DISPATCHED: WO-004 wiring into
    v1-entities.js → WO-011 readiness (offline audit +
    versioned save wrapper).
  - WO-007 JOBS v1 DONE 2026-11-23 (Lane C) —
    client/js/jobs.js: errand board (T0), trike shifts
    (T1), depot runs on a street graph (Dijkstra, no
    teleports); completions emit governor transitions in
    the WO-005 shape; depot payout = marked placeholder
    binding for U-016, computed in BASIS POINTS (float
    math fails the locked vectors: 600 × 0.69 = 413.999…;
    integer passes all four: 1000¢→690/210/100,
    333¢→229/69/35, 600¢→414/126/60, 10000¢→6900/2100/
    1000). tools/jobs_test.mjs 46/46. Commit 224ab36.
    Receipt: receipts/WO-007-laneC.md.
  - U-017 CREDITS ALLEY + DIALS DOOR DONE 2026-11-23
    (Lane C) — client/js/credits.js: the wall carries all
    seven organelle modules with their proof-ledger
    manifest sha256 (test cross-checks wall hash ==
    manifest == file on disk, parsed live); the dials
    door aggregates the five dial registries, FNV-sealed
    postings, repost 30 in-game minutes after any dial
    change. tools/credits_test.mjs 40/40. Commit 119ef0b.
  - Coordinator owner-verified 2026-11-23: jobs 46/46,
    credits 40/40, boot OK.
  - DOCTRINE VIOLATION caught in WO-007 (shipped hours
    before the doctrine landed): trike tips are a flat
    roll — fareTipChance 0.25, jobs.js:303. TIP FIX
    dispatched as Lane C Wave 4 Unit 1: tips become a
    deterministic function of ride quality (time vs par,
    hits, path efficiency), itemized on the fare receipt.
  - Lane C Wave 4 DISPATCHED: TIP FIX (jobs.js) → U-015
    diegetic exchange (NPC token budgets + scripted
    fallback, new client/js/npc-exchange.js).
  - WO-004 WIRING DONE 2026-11-23 (Lane B) —
    v1-entities.js: inline weather object + private fetch
    DELETED; weather.js client + vancouverNow() clock now
    drive it (mode verbatim from survivalEffects; baseline
    rush windows deliberately preserved over weather.js's
    own rush flag, flagged in receipt).
    tools/wo004_wiring_test.mjs 8/8 (fetch forced to fail
    → labelled OFFLINE MODEL). Commit 8ca69dd.
  - WO-011 READINESS DONE 2026-11-23 (Lane B) — offline
    audit of all client/js: exactly TWO external URLs
    (Open-Meteo via weather.js, repeater via transit.js),
    both with labelled fallbacks; no WebSocket/XHR/
    sendBeacon anywhere; everything else same-origin with
    labelled degradations. Verdict: the client degrades
    honestly with networking disabled. Plus
    systems/save.js: version-stamped save envelope,
    legacy v0 saves migrate forward, corrupt/future
    saves refused not guessed; a real unversioned account
    save migrates with locker deep-equal.
    tools/wo011_save_test.mjs 9/9. Commit c71490d.
  - Coordinator owner-verified 2026-11-23: wiring 8/8,
    save 9/9, boot OK.
  - Lane B Wave 3 DISPATCHED: WO-X02 playtest protocol +
    local-only telemetry shape → WO-011 full-life
    acceptance harness (the Phase 0 exit gate in code).
  - U-016 DEPOT SIM DONE 2026-11-23 (Lane D) —
    client/js/depot.js: the real accounting core (basis-
    point integer math), hash-chained depot ledger that
    verifies under the governor's own auditChain, review
    holds settle exactly once (release pays, forfeit to
    house), governorTransitionFor proven against a real
    governor (+210¢). tools/depot_test.mjs 33/33.
    Commit ceaf59f. FLAGGED, not changed: sim split is
    the locked 69/21/10; live VanCan split on record is
    69/26/5 — principal's call.
  - U-012 THE BOOKS DONE 2026-11-23 (Lane D) — rag.js
    foldBooks(): governor chains folded to totals equal
    to governor.totals(), every receipt a sealed one-line
    entry in the paper; a broken chain prints "THE CHAINS
    DO NOT VERIFY". tools/books_test.mjs 16/16.
    Commit 0c6f403.
  - U-011 DAWN SETTLEMENT DONE 2026-11-23 (Lane D) —
    client/js/dawn.js: stains + dig reports + depot runs
    + buff result fold into ONE sealed settlement receipt
    at 07:00; fails closed (double-settle rejected,
    tampered depot book → zero receipts, zero rep). Zero
    dice, zero timers. tools/dawn_test.mjs 15/15.
    Commit dc6335e.
  - Coordinator owner-verified 2026-11-23: depot 33/33,
    books 16/16, dawn 15/15, boot OK.
  - credits_test currently RED — by design, not a
    regression: the U-017 wall compares signed hashes to
    files on disk, and in-flight lanes' files are ahead
    of their signatures. Goes green when the in-flight
    waves sign; the integration pass re-runs it as a
    gate and re-cuts wall panels if needed.
  - DOCTRINE CONFLICT flagged in the production package:
    U-081 specifies "cash loss RNG" for sleep-in-place —
    superseded by the CHANCE DOCTRINE (loss comes from
    digSleeper via simulated detection). Reconcile before
    U-081 is ever scheduled.
  - Lane D Wave 2 DISPATCHED: DEPOT SWAP PROOF (jobs.js
    call pattern vs depot.js core, read-only) → WO-X03
    replay + regression harness.
  - CHANCE FIX DONE 2026-11-23 (fix wave, Lane C
    territory) — the flat rolls are DELETED from the
    code: digChanceByTier, prowlChancePerHour,
    hazardChancePerHour, sweepFindBonus, findBonus,
    secretPaintChance, every rng()<chance find roll.
    sleep.js rebuilt: dealNight(seed) deals the whole
    night from finite seeded bags without replacement
    (weather 7-card bag, roster + blanks, routes,
    windows, sweep) as scoutable street knowledge;
    simulateNight resolves deterministically in 10-min
    ticks — diggers move on routes, pay the spot's
    barrierMin (nerve is now a TIME budget: Kid Gloves
    spends his 10 min against shelter's 20 and walks
    on), detection accumulates as rate × perception ×
    visibility (concealment/light/noise) × weather.
    Every dig names its cause; report.exposures is the
    full ledger; same seed → byte-identical report.
    100 dealt nights: street 51.2% avg loss (dug 88) >
    shelter 28.9% (58) > couch 7.2% (16) > lockup 4.1%
    (9) — rough loses ~12× the best spot, from physics
    alone; locker deep-equal across 400 nights.
    buff.js: dealDawnRoster(seed); Mik answers the best
    piece on his route iff rostered — proven against
    hostile rng both ways. sleep 53/53, buff 35/35,
    boot OK. Commits b87af83, 4d56b23, 7ed9a46.
    Receipt: receipts/CHANCE-FIX-laneC.md.
    Coordinator grep-verified: the deleted names survive
    only in deletion comments + tests asserting they are
    undefined.
  - STALE FIXTURE found by that grep: tools/
    credits_test.mjs:86-88 still mutates the deleted
    digChanceByTier dial as its repost fixture. Fix with
    the credits wall repost in the integration pass
    (point it at a live dial).
  - TIP FIX DONE 2026-11-23 (Lane C) — fareTipChance
    roll DELETED from jobs.js; tips are a pure function
    of the ride driven (fast/clean/direct scores vs par,
    hits, path efficiency), itemized on the fare receipt
    as tipBreakdown. Perfect ride 270¢ vs sloppy 77¢ on
    a 900¢ fare; sabotaged wired fare 44¢ vs 216¢ clean,
    receipt naming the collisions. Remaining rng in
    jobs.js is input dealing only (doctrine-clean).
    tools/tip_test.mjs 24/24. Commit 459ad5c.
  - U-015 DIEGETIC EXCHANGE DONE 2026-11-23 (Lane C) —
    client/js/npc-exchange.js: NPC offers/barks selected
    deterministically from governor totals + faction
    gates/bands + hour windows; token budgets exact to
    the token, scripted fallback at zero, every serve
    returns its reasons. Cast: Vic, Ana, Doyle, Sgt
    Park. tools/npc_exchange_test.mjs 35/35.
    Commit f0ec8ae.
  - WO-X01 DIAL SHEET + G3 AUDIT DONE 2026-11-23
    (Lane A) — docs/DIAL-SHEET.md: 13 exported
    registries, values live-captured by import. G3 fixes
    in transit.js/weather.js (buried constants → dials);
    survival.js clean. Findings in other files:
    systems/economy.js tuning constants (baseline,
    unowned), jobs.js retry cap 8, stain.js ghost-skin
    values, buff.js drip jitter, credits.js
    DIAL_REGISTRIES aggregates only 5 of 13+ (the dials
    door is incomplete). Commit ad86bae.
  - WO-X04 ACCESSIBILITY + MOBILE DONE 2026-11-23
    (Lane A) — input.js INPUT_DIALS + 44px touch targets
    enforced at bind; ui.js A11Y_DIALS + text scaling
    (all 11 font sites route through the scaler) +
    FACTION_CODING for 7 factions (glyph + shape +
    Okabe–Ito, never colour-only).
    tools/wo_x04_a11y_test.mjs 39/39. Commit 5079c26.
    Stated limits: no reflow at 1.6× yet, canvas prompts
    lack hit targets, world-space markers = wiring.
  - Coordinator owner-verified 2026-11-23: tip 24/24,
    npc-exchange 35/35, X04 suite OK, boot OK.
  - Lane A Wave 4 DISPATCHED: WO-X04 follow-through
    (reflow at 1.6× + canvas prompt hit targets) →
    WO-X05 performance slice (frame-budget probe,
    measurement only).
  - Lane C Wave 5 DISPATCHED: credits wall repost +
    fixture fix + DIAL_REGISTRIES completion + stain/
    buff G3 leftovers → U-026 corner zones runtime.
  - DEPOT SWAP PROOF DONE 2026-11-23 (Lane D) — the
    jobs.js placeholder → depot.js core rebind is
    proven: identical payouts (4 vectors + 500 grosses),
    governor parity through a REAL governor, review
    boundary both sides, both flagged placeholder
    decisions preserved. The rebind is ONE call + the
    import in jobs.js. tools/depot_swap_test.mjs 36/36.
    Commits e2fd37f, 381e5e6.
  - WO-X03 REPLAY + REGRESSION HARNESS DONE 2026-11-23
    (Lane D) — tools/replay_regression.mjs: scripted
    life replays frame-identical; the dealt dug night
    reproduces byte-for-byte with its named cause; all
    21 suites run as a manifest — 432/443 checks green,
    the only red being credits_test (Lane C Wave 5
    Unit 1 is on it). Commits 04a7f07, 96ae2e6.
  - WO-X02 PLAYTEST PROTOCOL + TELEMETRY DONE
    2026-11-23 (Lane B) — docs/PLAYTEST-PROTOCOL.md:
    stranger test T1–T7 = one full life; two non-
    waivable gates (T4: the player names the cause of
    their night; T2: shown status == governor receipts).
    systems/telemetry.js: local-only, zero network
    surface grep-proven, claimed totals provably never
    leak. tools/telemetry_test.mjs 29/29. (Unit 1 files
    swept into commit 57741e6 by a git crossing —
    content intact.)
  - NUMBERING: the dev plan's WO-X02 was the ART PASS;
    the directive brief built playtest+telemetry under
    that number. RULING: playtest+telemetry keeps
    WO-X02; the ART PASS is renumbered WO-X06.
  - WO-011 FULL-LIFE HARNESS DONE 2026-11-23 (Lane B) —
    tools/full_life_test.mjs 46/46: one scripted life
    through the REAL modules closes the loop — errands
    pay 488¢ through the governor, promotion T0→T1 from
    receipts, storm survival, the dealt night reproduces
    exactly (Kid Gloves, route-alleys, hour 0), collapse
    at the 3 AM peak, death → stain, locker byte-
    identical, rep persists, new character replays the
    stain to the death frame. Telemetry accounts for
    every governor receipt across both lives, 5/5 seals.
    Coordinator owner-verified: FULL LIFE 46/46,
    TELEMETRY 29/29, BOOT OK.
  - INTEGRATION RULINGS (coordinator, from the harness
    receipt's GAP-1..5): GAP-1 locker lives on the
    ACCOUNT (spec §3.7, stain.js is right); GAP-2 the
    flat shape is canonical — adapter.js normalizes
    jobs.js's nested emissions; GAP-3 tier truth is the
    GOVERNOR's fold — callers mirror from it, never the
    reverse; GAP-4 the governor account chain is the
    canonical rep ledger — the death tithe becomes a
    governor transition at integration, stain.js reads
    rep from the governor; health pool is owned by the
    CHARACTER (survival returns damage, integration
    applies it).
  - Lane B Wave 4 DISPATCHED: GAP fixes (governor
    archived-lives accessor + systems/adapter.js) →
    WO-101 GOVERNOR ONLINE (backend/ Worker + D1,
    §6.3 over the wire).
  - Lane D Wave 3 DISPATCHED: U-018 service worker +
    weather cache → MANUAL CONSOLIDATION v1
    (docs/manual/SKIDZ-MANUAL.md from the receipts' G4
    sections).
  - WO-X04 FOLLOW-THROUGH DONE 2026-11-23 (Lane A) —
    HUD is a dial-driven flow layout (reflows at 1.6×,
    every box inside canvas, recorded layout boxes are
    the probe surface); canvas prompts carry 44px hit
    targets, a tap = exactly one press.
    tools/wo_x04_a11y_test.mjs 56/56. Commit aab7264.
  - WO-X05 PERFORMANCE SLICE DONE 2026-11-23 (Lane A) —
    tools/perf_probe.mjs: whole frame within the
    16.7 ms budget in every run (3.9–5.7 ms); NO system
    over its budget on the lane's runs; map.draw is the
    dominant cost (~85–98% of measured system cost,
    3.1–3.4 ms lane runs, 5.94 ms vs its 6.0 line on a
    coordinator run at load average 17) — the named
    first target if a real-browser profile ever pushes
    the frame over. Headless JS-side cost only.
    Commit 0c08ae6.
  - NUMBERING: the dev plan's WO-X05 was the PRESS KIT;
    the brief built the performance slice under that
    number. RULING: performance slice keeps WO-X05;
    the PRESS KIT is renumbered WO-X07.
  - Coordinator owner-verified 2026-11-23: a11y suite
    OK, perf probe DONE (map.draw at its line under
    load, frame within budget), boot OK.
  - Lane A Wave 5 DISPATCHED: dial-sheet addendum →
    WO-011 offline bundle assembly (dist/ + bundle
    test; itch publish is the principal's gate, not
    part of the unit).
  - CREDITS REPOST + G3 LEFTOVERS DONE 2026-11-23
    (Lane C) — DIAL_REGISTRIES completed 5 → ALL 19
    exported registries (systems/dials.js enters via a
    live getter); the stale digChanceByTier fixture now
    turns sleep.spotPhysics.street.concealment; all 7
    organelle wall panels re-cut to the current
    manifest hashes; stain ghost alphas + buff drip
    jitter moved into dials (arithmetic identical).
    tools/credits_test.mjs 41/41. Commit fbcb718.
  - U-026 CORNER ZONES RUNTIME DONE 2026-11-23
    (Lane C) — client/data/corners.json (U-004 record +
    presentation layer) + client/js/v1-corners.js:
    zoneAt/zonesAt with a deterministic overlap rule
    (smallest containing zone wins; the intersection
    point itself belongs to no zone), corner tracker
    (entered/exited), distinct render styles per kind
    (checker weave / stripes / planks / crosses /
    solid), all render numbers in the JSON (G3).
    v1-native-block.js annotates places with zoneId.
    tools/corners_test.mjs 43/43. Commit ad4cb9a.
  - FACTORY STATE 2026-11-23 ~05:37 PST: the full
    suite is 26/26 test files green (Lane C's final
    regression sweep, coordinator spot-verified:
    credits 41/41, corners 43/43, boot OK).
  - Lane C Wave 6 DISPATCHED: U-027 zone status
    tracking → U-028 zone-specific NPC spawning (both
    on the corner runtime, main.js wiring left to the
    integration pass).
  - U-018 SERVICE WORKER DONE 2026-11-23 (Lane D) —
    extended the Kimi baseline sw.js (found in tree,
    not assumed absent): config.js SW_CACHE stamp,
    weather network-first, stale served with its TRUE
    age labelled (headers + body field, doctrine rule
    4), empty cache rejects honestly → OFFLINE MODEL.
    tools/sw_cache_test.mjs 14/14. Commit 5f1f887.
    INTEGRATION OWES: register the SW in main.js /
    index.html as a MODULE worker
    (navigator.serviceWorker.register('./sw.js',
    {type:'module'})).
  - MANUAL CONSOLIDATION v1 DONE 2026-11-23 (Lane D) —
    SKIDZ-MANUAL.md Part V: census 30/30 receipts —
    21 sections verbatim with attribution, 2 by
    pointer, 7 named GAPS; supersessions marked
    (TIP-FIX over WO-007; chance doctrine over §SLEEP/
    §CREDITS). Parts I–IV untouched. Commit c34f799.
  - DIAL-SHEET ADDENDUM DONE 2026-11-23 (Lane A) — five
    new A11Y_DIALS + PERF_DIALS addendum, values
    live-captured; renumber rulings in the header.
    Commit 71bfc7d.
  - WO-011 OFFLINE BUNDLE DONE 2026-11-23 (Lane A) —
    dist/ assembled (1,513 files, 111 MB, inventory
    diff-verified vs client/, U-018 worker included;
    dist/ is gitignored — the on-disk bundle is the
    deliverable). tools/bundle_test.mjs 15/15,
    coordinator re-ran: BUNDLE OK, attempt log exactly
    3 fetches (1 local rag JSON 200, 2 external
    blocked), weather OFFLINE MODEL, transit
    SIMULATED. Commit 3267c16. REMAINING WO-011 SCOPE:
    the curated-hauntings slot does not exist in the
    client tree and no code reads one — creating it is
    a Lane C (haunting surface) unit, queued for its
    next wave. The itch publish is the principal's
    gate.
  - Lane D Wave 4 DISPATCHED: manual GAPS closure (6
    sections) → Law-of-Root re-cut exemplar set (the 6
    new + §SLEEP).
  - Lane A Wave 6 DISPATCHED: WO-X06 art pass (ui.js +
    juice.js) → transit live-flip proof (fixture
    repeater, everything but the network hop).
  - U-027 ZONE STATUS TRACKING DONE 2026-11-23
    (Lane C) — createZoneStatusFeed on the corner
    tracker: per-zone faction presence derived from
    named parts (zone affinity + governor band + LAW
    patrol pressure + occupant census), every
    component in the record's sources; loop-driven,
    no polling. tools/zone_status_test.mjs 61/61.
    Commit 0547b13. Integration hookup in the receipt
    (one feed update per step; UI reads
    current().presence).
  - U-028 ZONE-SPECIFIC NPC SPAWNING DONE 2026-11-23
    (Lane C) — npc.js is the real spawner: dealCast
    pure from zone + hour + faction state, per-kind
    cast tables in dials, every spawn carries a
    because-trace; compiled rules honoured (no regular
    row on the Native Block). tools/npc_spawn_test.mjs
    674/674 incl. a 144-cast sweep (wrong-zone types
    never appear; sole exception the law under heat,
    cause named). Commit c50cffa.
  - FACTORY STATE 2026-11-23 ~05:44 PST: full suite
    30/30 test files green (Lane C sweep; coordinator
    spot-verified zone status + npc spawn ALL PASS,
    boot OK).
  - Lane C Wave 7 DISPATCHED: U-029 zone encounters →
    curated hauntings slot (the remaining WO-011
    scope: client/data/hauntings-curated.json + the
    stain.js loader). U-030 zone UI waits — its ui.js
    surface is Lane A's live art pass; it folds into
    the integration pass instead.
  - GAP FIXES DONE 2026-11-23 (Lane B) — governor
    archivedLives()/archivedLivesCount() (GAP-5);
    systems/adapter.js normalizeTransition +
    transitionFromReceipt (GAP-2), proven against the
    REAL emitters: a raw nested jobs.js transition is
    rejected by the governor (invalid-amount — the gap
    was real), the adapted one folds the exact pay;
    depot folds identically on both paths.
    tools/gap_fixes_test.mjs 27/27. Commit 3614115.
  - WO-101 GOVERNOR ONLINE DONE 2026-11-23 (Lane B) —
    DEPLOYED LIVE: Worker skidz-governor at
    https://skidz-governor.cutecity.workers.dev, D1
    skidz-governor-db. One semantics by construction:
    the server hydrates the ACTUAL client governor
    module from D1 chains (the fold was ported zero
    times). POST /v1/propose (signed-envelope chain),
    GET /v1/totals, start-life archives over the same
    endpoint; rate limits are env config.
    tools/wo101_governor_test.mjs 43/43 + LIVE SMOKE
    5/5; coordinator re-verified incl. a live /health
    curl from the coordinator side. Commit fe8bf37.
    HONEST SCOPE (receipt): the envelope seal is
    integrity + ordering, NOT identity auth — identity
    is WO-102.
  - Lane B Wave 5 DISPATCHED: WO-102 Noter-envelope
    sync (identity-signed envelopes + systems/sync.js)
    → WO-103 haunting service (stain registry on the
    same Worker/D1 + systems/haunting.js).
  - INTEGRATION PASS UNBLOCKED 2026-11-23: the GAP
    fixes were its gate. Coordinator takes main.js /
    v1.js / jobs.js wiring next (GAP rulings, SW
    registration, zone feed + spawner, depot rebind,
    sleep/buff/survival/governor into the live loop).
  - MANUAL GAPS CLOSURE DONE 2026-11-23 (Lane D) —
    six sections drafted from receipts (§SLEEP-CHANCE,
    §SAVES, §FULL-LIFE, §PERFORMANCE, §WEATHER + CLOCK
    addendum, §CREDITS addendum), silences named not
    filled. Commit 9e4419b. FINDING: the tree outgrew
    the v1 census (37 receipts, not 30) — the manual's
    GAPS tail now names the post-census owes
    (§CORNERS / §ZONE STATUS / §WHO STANDS WHERE
    drafts untranscribed; GAP-FIXES / WO-101 /
    WO-011-bundle / DIAL-SHEET-ADDENDUM with no G4
    section found).
  - LAW-OF-ROOT RE-CUT (exemplar) DONE 2026-11-23
    (Lane D) — §SLEEP re-cut How/Why/ELI25 with a
    programmatic fact-preservation check (all facts
    KEPT, original ELI25 line verbatim); the six new
    sections were already in Root shape; 16 sections
    named as awaiting the re-cut. Commit 2113be6.
    Coordinator spot-verified Part V structure.
  - Lane D Wave 5 DISPATCHED: post-census completion
    (fresh census, transcribe + draft everything
    named) → Law-of-Root re-cut of the remaining 16.
  - WO-X06 ART PASS DONE 2026-11-23 (Lane A) — one
    palette: juice.js exports PALETTE (the U-008
    identity), ui.js imports it, no private colour
    sets remain; panels gained the CSS frame's hard
    offset shadows; FACTION_CODING untouched. A11y
    56/56, perf within budget. Commit 38d8b65.
  - TRANSIT LIVE-FLIP PROOF DONE 2026-11-23 (Lane A) —
    tools/transit_live_test.mjs 28/28: against a
    fixture repeater speaking the real contract, the
    WIRED client flips LIVE (label verbatim),
    interpolates real fixes, completes a full boarding
    cycle on live vehicles. Everything but the network
    hop is proven; the hop waits on the principal's
    TRANSLINK_API_KEY. Commit 1b6dbe3.
  - FINDING → FIXED (coordinator, 2026-11-23): the
    live-flip proof caught a live bus hitting its own
    rider on the alight frame (24 damage). Cause: the
    rect dwelling flag was sim-only. Fix in map.js:
    (1) dwelling derives from reported speed vs the
    transit dwell dial; (2) the hazard is skipped on
    any step whose boarding events include 'alighted'
    (part 1 alone raced on snapshot lag). 3 consecutive
    live-test runs clean, integration + boot green.
    Receipts/TRANSIT-DWELL-FIX-coordinator.md, commit
    b9f4efc. NOTE: one pre-fix live-test run under load
    failed 1 uncharacterized check; not reproduced in
    any post-fix run.
  - U-029 ZONE ENCOUNTERS DONE 2026-11-23 (Lane C) —
    minigames.js is the encounter runner: kind typed
    by the cast row alone (wrong-zone encounters
    unreachable by construction), resolution through
    the existing surfaces (npc-exchange lines,
    Economy.buy at true prices, the bag check inside
    dealer negotiation), every result carries its
    because. Sweep: buy 108 / talk 128 / negotiate 50,
    zero wrong-zone. tools/zone_encounters_test.mjs
    27/27. Commit 3905fe8. NOTE: the package's own
    U-029 line is a merch unit (v1-merch.js) — it is
    worked as U-029b in Lane C Wave 8.
  - CURATED HAUNTINGS DONE 2026-11-23 (Lane C) —
    client/data/hauntings-curated.json (6 curated
    stains, sources named, provenance replayRefs) +
    the stain.js loader: curated records merge flagged,
    never pruned, never counted as the player's own;
    sampler draws them only when asked.
    tools/hauntings_curated_test.mjs 22/22; stain
    38/38; credits re-cut, 41/41. Commit 8ede7d5.
    WO-011 SCOPE IS NOW COMPLETE (bundle + curated
    hauntings + offline labels); the bundle refresh
    carrying the hauntings file is Lane A Wave 7.
  - Lane A Wave 7 DISPATCHED: bundle refresh (delta
    vs Wave 5) → WO-X07 press kit materials (drafts
    only; publishing is the principal's gate).
  - Lane C Wave 8 DISPATCHED: U-030 zone UI (ui.js
    free since the art pass landed) → U-029b merch
    zones (the package's original U-029 line).
  - MANUAL POST-CENSUS COMPLETION DONE 2026-11-23
    (Lane D) — Manual v1.3: fresh census 42/42
    receipts accounted (30 sections, 6 addenda, 2
    pointers, 1 by design, 3 embodied); §CORNERS /
    §ZONE STATUS / §WHO STANDS WHERE / §ENCOUNTERS
    transcribed verbatim; §ADAPTER / §GOVERNOR ONLINE
    / §BUNDLE / §ART PASS drafted in Root shape.
    Commit 2379e88.
  - LAW-OF-ROOT RE-CUT (remaining set) DONE
    2026-11-23 (Lane D) — Manual v1.4: 15 sections
    re-cut How/Why/ELI25; fact preservation checked
    programmatically (99 fact tokens, ALL KEPT — the
    checker's own line-wrap false flags were fixed in
    the checker, not the manual); §DIALS excepted with
    reason recorded. Named remainder: 4 verbatim
    transcriptions + 3 addenda still in draft shape.
    Honest tail: HAUNTINGS-CURATED / TRANSIT-LIVE /
    TRANSIT-DWELL-FIX landed after census. Commit
    0cd65d8. Coordinator spot-verified v1.4 in tree.
  - Lane D Wave 6 DISPATCHED: tail fold-in (fresh
    census incl. WO-102/103 when landed) → final
    re-cut — the manual reaches steady state.
  - BUNDLE REFRESH DONE 2026-11-23 (Lane A) — dist/
    reassembled, sha256-identical to the current
    client tree: 1,515 files, 112,964,240 bytes.
    Delta vs Wave 5: +3 (data/hauntings-curated.json;
    systems/sync.js + systems/haunting.js — Lane B's
    in-flight WO-102/103 surfaces, snapshot rule
    named), 8 changed, 0 removed. bundle_test extended
    to 19/19 incl. 4 curated-hauntings checks, two
    consecutive runs; coordinator re-ran: BUNDLE OK.
    Commit af38c7d.
  - WO-X07 PRESS KIT DONE 2026-11-23 (Lane A) —
    docs/press-kit/: itch page draft, 10-scene shot
    list (all capturable today + a NOT-list for
    unwired scenes), fact sheet with measured numbers.
    DRAFTS ONLY, nothing published. Claims audited
    against the LIVE LOOP, not the spec: 7 softened or
    cut and named (respect system not wired → cut from
    how-to-play; credits wall carried, not loop-
    reachable; curated ghosts scoped — the sampler is
    not called by the loop yet; live transit =
    mechanism + label, not data; tie-ins named as
    awaiting integration). Commit 3c45f4d.
  - FINDING (Lane A, press-kit audit): the SkidZ repo
    has NO LICENSE file (SupDox's MIT/CC0 is SupDox's,
    not this repo's). The kit's licence line was cut
    rather than guessed. GATE (one line): licence
    terms for the repo are the principal's call.
  - Lane A Wave 8 DISPATCHED: U-019 time-weather
    synchronization (systems/day.js; main.js wiring
    notes to the integration pass) → U-020 offline
    weather fallback (weather.js consumes the SW
    stale contract, true age surfaced).
  - WO-102 NOTER-ENVELOPE SYNC DONE 2026-11-23
    (Lane B) — DEPLOYED LIVE. Identity is real Ed25519
    (WebCrypto): keypair client-side, private key only
    in the local save envelope, public key pinned
    server-side (re-register idempotent; a different
    key = 409 identity-key-conflict, never a silent
    re-pin). POST /v1/sync settles noter-federation/1
    envelopes in order with distinct rejection codes;
    client systems/sync.js applies locally at once
    (provisional, §6.7) and drains a persisted outbox
    on reconnect. CONFLICT RULE (tested): server chain
    canonical for totals (GAP-4); sync never writes
    the local governor, never destroys archived lives;
    a settlement rejection moves the transition to a
    persisted rejected list and divergence is REPORTED
    with both folds — resolving a diverged local chain
    is INTEGRATION-LAYER work (added to the pass).
    tools/wo102_sync_test.mjs 50/50. Commit 47df64c.
  - WO-103 HAUNTING SERVICE DONE 2026-11-23 (Lane B) —
    DEPLOYED LIVE on the same Worker/D1: stain submit
    (replay must verify by its own seal + ref match),
    server view counts, prune mirroring stain.js
    (cap asserted equal to STAIN_DIALS), client
    systems/haunting.js merges local/server/curated
    pools flagged; offline degrades labelled (C3).
    tools/wo103_haunting_test.mjs 31/31; LIVE SMOKE
    10/10 incl. a live wrong-key forgery rejected.
    Commit 37e2fd7. DEFERRED (receipt): replay blobs
    ride in D1 until the Worker grows the R2 binding
    §6.6 assigns them (R2 is principal-gated).
  - Coordinator owner-verified 2026-11-23: WO-102
    50/50, WO-103 31/31, replay_regression 21/21
    suites 473/473 ALL PASS, live /v1/totals for the
    smoke account (rep 30, cashHandled 488 — the
    full-life numbers, settled on production).
  - MANUAL STEADY STATE 2026-11-23 (Lane D) — v1.6:
    census 47/47; final re-cut landed (120 fact tokens
    ALL KEPT first run); GAPS Structure CLOSED — every
    Part V section in Law-of-Root shape except §DIALS
    (excepted by design, reason recorded). Commits
    af449f5, 81cce9b.
  - Lane B Wave 6 DISPATCHED: WO-104 notes
    (soapstone layer) → WO-105 papers + newspaper
    boxes (RFC-001: the RAG masthead stays the
    principal's).
  - Lane D Wave 7 DISPATCHED: manual v1.7 fold-in →
    depot live-settlement parity (depot receipts
    settled through WO-102 sync, cent-for-cent).
  - U-030 ZONE UI DONE 2026-11-23 (Lane C) — zone
    plate under the HUD reads the U-027 feed (plate
    only reads; standing derivation flagged when no
    feed); presence composition extracted to ONE home
    (composePresence / deriveStandingStatus in
    v1-corners.js); Native Block renders faction
    markers. tools/zone_ui_test.mjs 27/27 (governor
    dealing moves the plate present→heavy). Commit
    3f57408. NUMBERING: the package's U-030 line is
    Zone Transition Events — the events already fire;
    the remaining A/V feedback hookup is INTEGRATION
    work (added to the pass).
  - U-029b MERCH ZONES DONE 2026-11-23 (Lane C) — the
    package's original U-029 line: in-zone prices
    compose from the zone's presence record (DEALERS
    heavy → sell +15%; LAW heavy → buybacks refused,
    'heat-buyback-refused'); every in-zone result
    carries a zone trace; out-of-zone byte-identical
    legacy. tools/merch_zones_test.mjs 36/36. Commit
    3ea4b10.
  - FINDING + RULING (2026-11-23): the five
    hastings-south stalls (the actual Merch Blanket
    row) stand at y 2719 — OPEN STREET under the
    compiled geometry (merch_block_south ≈ y 2979).
    RULING: the compiled geometry is authoritative
    (built from OSM world data; the package's U-038
    also places the blanket on the south side) — the
    STALLS move into the polygon (Lane C Wave 9),
    the polygons don't. Until then the blanket row
    trades at catalog under the legacy path.
  - Lane C Wave 9 DISPATCHED: stall reconciliation
    (evidence escape hatch if the polygon covers
    roadway) → U-031 NPC identities + core routines.
  - PACKAGE NOTE (coordinator, from the U-03x/04x
    text): several unbuilt package lines carry
    pre-doctrine flat-chance language (U-037 30%/80%
    states, U-040 randomized 70% loss). The CHANCE
    DOCTRINE supersedes wherever they are worked —
    same treatment as U-081; briefs must re-express
    them as dealt/composed state.
  - MANUAL v1.7 DONE 2026-11-23 (Lane D) — census
    54/54; §SYNC, §HAUNTING SERVICE, §ZONE UI,
    §PRESS KIT folded verbatim + §BUNDLE addendum;
    TOC 36=36. §ZONE UI stands in draft shape (no
    why/ELI25 in its source draft) — named in GAPS
    for the next re-cut. Commit cfb132c.
  - DEPOT LIVE-SETTLEMENT PARITY DONE 2026-11-23
    (Lane D) — tools/depot_live_test.mjs 56/56
    (coordinator re-ran): depot transitions settle
    through the real WO-102 sync path; harness fold
    == local fold cent-for-cent (2505¢; release of
    the held 147 → 2652¢); held runs settle NOTHING;
    live smoke on production agrees (210 → 357 after
    release). No divergences, no fix spec owed.
    Commit 8f6c98e. THE MONEY PATH IS PROVEN END TO
    END AGAINST THE LIVE SERVICE.
  - U-019 TIME-WEATHER SYNCHRONIZATION DONE
    2026-11-23 (Lane A) — systems/day.js is the real
    day-cycle module: Vancouver clock + weather state,
    game day 07:00→07:00 (dial asserted equal to
    dawn.js's settleHour), crossing the break returns
    exactly one day-rollover event — the event dawn
    settlement consumes; offline walk produces a
    byte-identical event array. tools/day_cycle_test
    18/18. Commit 2f85467.
  - U-020 OFFLINE WEATHER FALLBACK DONE 2026-11-23
    (Lane A) — weather.js consumes the SW stale
    contract: mode STALE with the TRUE age (ages round
    UP — staleness never understated); STALE is a
    measured reading for survivalEffects; sw.js gained
    one minimal branch (non-ok HTTP falls back to the
    stale envelope too). tools/u020_fallback_test
    19/19. Commit ffda71b. OWES: (1) credits wall
    weather panel re-cut — Lane C, added to Wave 9;
    coordinator verified credits red is weather-only.
    (2) INTEGRATION CALL: v1-entities traffic rain
    normalization keys on mode==='LIVE' only — under
    STALE it uses the offline prior for traffic
    scaling (display already reads STALE verbatim).
    Coordinator's inclination at the pass: widen to
    LIVE||STALE (STALE is measured, survivalEffects
    already treats it so). (3) wo004_wiring_test
    flaked once at load ~19 (50 ms settle window) —
    noted, not chased.
  - Lane A Wave 9 DISPATCHED: U-021 event bus core
    (systems/bus.js module; main.js wiring = the
    integration pass) → U-022 player save contract
    schema (canonical signable JSON riding Lane B's
    save.js envelope).
  - Lane D Wave 8 DISPATCHED: WO-108 manuals
    in-world (systems/manuals.js + generated snapshot
    of the manual) → dawn live-settlement parity.
  - STALL RECONCILIATION STOPPED ON EVIDENCE
    2026-11-23 (Lane C, commit 57a4c13) — the
    coordinator's ruling was WRONG and the lane's
    measurements overturned it: the compiled
    merch_block_south polygon, read in playable
    coordinates, covers BUILDING ground (inside the
    Dawson Building footprint; Garlane Pharmacy sits
    inside it). The compiled zones live in
    world.json's frame (origin Δ≈+197/+148 vs the
    playable projection, and NOT a pure translation —
    compiled road gap 208 px vs playable 80 px). The
    stalls at y≈2719 stand on the playable sidewalk,
    correctly. The Wave 8 benches/Carnegie zone "hits"
    were frame accidents. RULING SUPERSEDED: zones
    get reconciled to the playable frame (Lane C
    Wave 10), stalls never move.
  - U-031 NPC IDENTITIES + ROUTINES DONE 2026-11-23
    (Lane C) — client/data/npc-routines.json identity
    table (the package's dusty_2023 + june_2019);
    routineStateAt is pure dealt state (30-min cycle,
    per-person phase offset); at 00:00 Dusty sells
    tagged merch-block.json#dusty, at 00:30 he loiters
    tagged native-block.json#dusty — same person, no
    re-roll, no Math.random in the module. Spawner
    integration opt-in (default = U-028 byte-
    identical). tools/npc_routines_test.mjs 162/162.
    Commit 9039503.
  - CREDITS WEATHER PANEL RE-CUT DONE 2026-11-23
    (Lane C) — wall hash → weather.js 7da87729e48543b4;
    credits_test 41/41 ALL PASS; the repo's full
    suite is green again. Commit 5f01f5f.
  - Lane C Wave 10 DISPATCHED: zone frame
    reconciliation (all six zones audited against the
    playable projection; corners.json corrected at
    the source; per-zone evidence table) → U-034
    vendor routines + merch cycles. NOTE: U-032 (SRO
    rotating casts) depends on the SRO data layer —
    U-005 sits in the U-006 merge gate (principal's
    approval); U-032 waits behind that gate.
  - U-021 EVENT BUS CORE DONE 2026-11-23 (Lane A) —
    systems/bus.js: emissions are frozen sequenced
    records {seq, type, payload}, payload snapshotted
    on emit, delivery in registration order, a
    throwing subscriber is isolated onto errors() and
    never breaks the loop; zero timer/network surface
    (grep-proven). BUS_EVENTS vocabulary in config.js.
    tools/bus_test.mjs 40/40. Commit b9b8695. Wiring
    notes in the receipt (TIME_TICK in frame()'s
    accumulator; MOVEMENT beside recorder.record();
    COLLISION inside Player.update where the axis is
    known) — integration pass.
  - U-022 SAVE CONTRACT SCHEMA DONE 2026-11-23
    (Lane A) — player state serializes to canonical
    Ed25519-signable JSON (byte-identical across key
    insertion order) riding Lane B's save.js envelope
    (no second envelope); legacy plain states migrate
    in both shapes; signing via the WO-102 Noter
    surface by import. tools/save_schema_test.mjs
    27/27. Commit 61d0cde. (Found en route: player.js's
    Map import shadows the global Map constructor —
    recorded in the receipt.)
  - WO-108 MANUALS IN-WORLD DONE 2026-11-23 (Lane D) —
    systems/manuals.js reader over a GENERATED
    snapshot (client/data/manual-index.json, 57
    sections, regenerates byte-identical — asserted);
    the manual's two Root forms carried faithfully,
    §DIALS as the pointer it is, §ZONE UI as honest
    nulls (draft). tools/manuals_test.mjs 186/186.
    Commit 23b53e3. DRIFT RULE: manual fold-in waves
    re-run the generator in the same commit.
  - DAWN LIVE-SETTLEMENT PARITY DONE 2026-11-23
    (Lane D) — tools/dawn_live_test.mjs 44/44:
    settleDawn's governor move routes through the
    sync client BY COMPOSITION ALONE (propose = the
    sync client's propose; no edits to dawn.js or
    sync.js) — exactly-once both sides, server fold
    == local fold. THIS COMPOSITION IS WHAT THE
    INTEGRATION PASS WIRES. Commit 19b3cf7.
  - Lane A Wave 10 DISPATCHED: U-023 persistent
    clock continuity (harness) → U-025 offline
    fallback chain + U-024 cache-layer acceptance on
    evidence (U-018/U-020 are its build).
  - Lane D Wave 9 DISPATCHED: manual v1.8 fold-in
    (+ snapshot regeneration, same commit) →
    full-life live harness (the whole life settled
    through sync; server fold == local fold).
  - WO-104 NOTES DONE 2026-11-23 (Lane B) — DEPLOYED
    LIVE. Soapstone by construction: notes compose
    from a fixed phrase grammar (notes-grammar.js) —
    property test proves the grammar cannot encode a
    string outside its parts (780 sequences vs an
    independent regex, 0 mismatches). Ratings mint
    rep via claim-then-propose (the reverse order
    could double-pay across devices; the accepted
    loss window is named). tools/wo104_notes_test
    43/43; live smoke 14/14 shared with WO-105.
    Commit 6d26d66.
  - WO-105 PAPERS + BOXES DONE 2026-11-23 (Lane B) —
    DEPLOYED LIVE. Append-only signed press registry
    (rewrite under a taken issue number = 409);
    clients verify hash + signature + manifest
    consistency before display — unverifiable papers
    withheld, never shown. DISTRIBUTION IS
    SERVER-COMPUTED FROM THE GOVERNOR FOLD: below T3
    a paper stocks only its home zone whatever it
    declares (the test publisher earned T3 through
    the real chain). The real RAG issue-001 was filed
    by a TEST identity only — no estate identity has
    filed anything; WO-109 (the principal's first
    issue) stays his act. TRUST GAP (integration):
    print-cost debit is client-side — the governor
    has no spend transition; closing it needs one.
    tools/wo105_papers_test 36/36. Commit fd43728.
    INCIDENT (owned in the receipt): first live notes
    tables were created from stale planning notes,
    not schema.sql — 500s, tables empty, dropped and
    recreated verbatim; FakeD1 validates no columns,
    the live smoke is the only gate for that class.
  - U-023 PERSISTENT CLOCK DONE 2026-11-23 (Lane A) —
    composition exposed a real gap: a 07:00 break
    crossed while the game was closed was silently
    skipped (baseline lived in memory only). day.js
    now takes resumeFromMs (seed from the save
    envelope's savedAt at boot — INTEGRATION) and
    fires one rollover per break crossed, oldest
    first, never compressed. Fresh cycles byte-
    identical to U-019. tools/clock_continuity_test
    18/18. Commit 6f9804a.
  - U-025 OFFLINE FALLBACK CHAIN + U-024 ACCEPTANCE
    DONE 2026-11-23 (Lane A) — one-run proof over the
    real surfaces under total network loss, 20/20:
    shell from cache, weather STALE with true age,
    save loads, transit labelled SIMULATED, sync
    queues without erroring, clock keeps Vancouver
    time. Label audit clean — no unlabelled silent
    fallback anywhere. U-024 (weather cache layer)
    CLOSED on evidence; its build is U-018 + U-020.
    Commit ceed4fd. THE U-021..U-025 WORLD STATE
    BLOCK IS FULLY CLOSED.
  - Lane B Wave 7 DISPATCHED: WO-106 walls (spray
    surfaces service; filing free for everyone per
    RFC-001) → WO-107 NPC cognition (the exchange
    brains behind npc-exchange's swap point).
  - Lane A Wave 11 DISPATCHED: WO-011 bundle refresh
    v2 (dist/ predates sync/haunting/notes/papers/
    manuals/bus/day) → perf baseline v2 (the
    before-integration picture).
  - MANUAL v1.8 DONE 2026-11-23 (Lane D) — census
    67/67; §ZONE UI re-cut landed (12/12 fact tokens
    kept); §THE TWO MAPS records the frame defect and
    claims NO playable-frame truth until Lane C's
    reconciliation lands; §PAPERS named as owed (its
    receipt landed after census). Snapshot
    regenerated in-commit; manuals_test 233/233.
    Commit 68f8dde.
  - FULL-LIFE LIVE HARNESS DONE 2026-11-23 (Lane D) —
    THE PARITY CAPSTONE: tools/full_life_live_test
    119/119 (coordinator re-ran), harness AND live
    production smoke. One whole life — earn 488¢ /
    rep 30 → promotion (server carries T1) → death
    (the GAP-4 tithe executed as a governor
    transition: both ledgers read 27) → dawn settles
    exactly once (final rep 37; wire total frozen at
    8 envelopes) — every move through the real sync
    client, server fold == local fold at EVERY stage,
    and a second client with the same identity and an
    empty local governor pulls identical totals + the
    archived life. Commit c586041.
  - Lane D Wave 10 DISPATCHED: manual v1.9 fold-in
    (§PAPERS + §FULL-LIFE LIVE + the standing tail;
    §THE TWO MAPS resolution note when Lane C's
    frame fix lands) → replay_regression manifest
    refresh (enumerate every suite; fail loudly on
    any unlisted test file; one full all-green gate).
  - BUNDLE REFRESH v2 DONE 2026-11-23 (Lane A) —
    dist/ reassembled: 1,522 files / 113,252,456 B,
    sha256-verified identical to the client tree;
    delta vs Wave 7: +7 files (notes, papers,
    manuals, bus, manual-index, npc-routines),
    12 changed, 0 removed. tools/bundle_test 40/40
    twice — incl. the U-025 offline chain composed
    FROM THE BUNDLE's own modules (the shippable
    artifact degrades honestly on its own). Commit
    4e4d80e.
  - PERF BASELINE v2 DONE 2026-11-23 (Lane A) — whole
    frame best 2.843 ms = 17% of the 16.7 ms budget
    (beats Wave 4's best); map.draw still 94–97% of
    measured cost (the integration pass's first
    target); ui.draw grew with the zone plate, still
    17× under its line. SCOPE NOTE (receipt): boot/
    menu state only — the pass owes a PLAY-STATE perf
    run once the Phase 1 systems are in the loop.
    Commit fb48054.
  - Lane A Wave 12 DISPATCHED: dial-sheet addendum
    v2 (full-tree G3 re-audit, re-runnable checker;
    credits-door gaps are findings for Lane C) →
    WO-004 wiring test determinism (the twice-seen
    load flake, mechanism named).
  - ZONE FRAME RECONCILIATION DONE 2026-11-23
    (Lane C) — FIXED AT THE SOURCE: build-corners now
    compiles the six zones from measured playable
    anchors (data/playable-anchors.json +
    tools/measure-playable-frame.mjs; the old record
    first reproduced byte-identically as baseline).
    Playable Main×Hastings is (6983,2663), not
    (7180,2811). Build-time assertions: Carnegie
    inside carnegie_sw, the intersection in NO zone,
    all five blanket stalls inside merch_block_south.
    THE BLANKET ROW NOW TRADES UNDER ZONE RULES, and
    U-027 presences are re-proven on real geography
    (player standing on the actual bench band / the
    actual Native Block). Suites: corners 45/45,
    merch_zones 48/48, zone_status 61/61, zone_ui
    27/27; npc_spawn/encounters/routines passed
    UNEDITED (they derive from the polys). Commit
    4a05176. Honest wrinkles (receipt): the compiled
    alley edge never contained the row in EITHER
    frame (the south zone's east edge now derives
    from merch-block.json's own maximumAlong); no
    pharmacy stands inside nw_corner in the playable
    frame (Owl Drugs is on Main's east sidewalk; the
    zone rules text is the principal's verbatim and
    unchanged). §THE TWO MAPS' caution is RESOLVED.
  - OPEN ITEM (world data): the playable BUILDING
    layer is a third misalignment — it crosses street
    lines (stalls 01/02 stand inside building
    polygons). Zones anchor on the street grid +
    snapped places; the building layer itself
    (map.js / generated geometry) needs its own
    alignment audit — unscheduled, named here.
  - U-034 VENDOR ROUTINES DONE 2026-11-23 (Lane C) —
    Tina (tina_2010, syringes) runs the 15-minute
    selling → restocking → idle circuit through the
    U-031 machinery (not a fork); her stock is a dealt
    ledger, conservation asserted across the day.
    tools/vendor_cycles_test 47/47. Commit e4de72b.
    ECONOMY GAP RULING (coordinator): option (c) —
    the vendor ledger in Economy history shape IS the
    record for now; per-source stock accounts are
    Phase 2 economy deepening; admitting 'syringes'
    to ITEM_CATALOG is the principal's design call.
  - Lane C Wave 11 DISPATCHED: U-035 weather +
    routine overrides → U-033 uni kids + bar crowds
    (+ the v1-corners header line fix).
  - WO-106 WALLS DONE 2026-11-23 (Lane B) — DEPLOYED
    LIVE. 4,647 spray surfaces registered from
    world.json (generated registry, drift-checked);
    pieces are signed stroke-sets whose drips are
    RECOMPUTED server-side (forged weather rejected);
    cover requires containing the occupant's box,
    the covered author's letter fires, buff is
    crew + dawn-key + per-dawn cap, all server-side.
    Filing/display UNGATED (RFC-001 free publishing;
    the plan names no walls tier gate).
    tools/wo106_walls_test 44/44. Commit 4000857.
  - WO-107 NPC COGNITION DONE 2026-11-23 (Lane B) —
    DEPLOYED LIVE. The server folds its OWN chain
    (claimed state never read); selection runs
    through a model-call interface whose receipts
    bind exact model/provider/tokenizer; budgets fold
    from receipts; exhaustion is a settled fallback
    verdict. Default provider is deterministic
    selection, honestly named
    skidz-local-deterministic-1; the swap point is
    env config. Degradation labelled (offline /
    exchange-unreachable / timeout / budget).
    tools/wo107_cognition_test 23/23; live smoke
    13/13 shared with WO-106. Commit cd2bcde. THE
    PHASE 1 SERVICE ARC (WO-101..108) IS COMPLETE —
    WO-109 (the principal's first RAG issue) is his
    act; the filing path has existed since WO-105.
  - MANUAL v1.9 DONE 2026-11-23 (Lane D) — census
    75/75; §PAPERS folded; §THE TWO MAPS resolution
    landed (geography sections now claim playable-
    frame truth on ZONE-FRAME's evidence); snapshot
    in-commit; manuals_test 247/247. Commit d642e7c.
  - REGRESSION GATE REFRESHED 2026-11-23 (Lane D) —
    tools/replay_regression.mjs now runs 54 SUITES /
    2,795 CHECKS, ALL PASS, with a manifest guard
    that fails loudly BY NAME on any unlisted test
    file (proven with a planted probe, then removed).
    This is the factory's single all-green gate.
    Commit da4d96c. Findings (reported, not fixed):
    dial_sheet_test moved mid-flight during the run
    (in-flight file; green in the standing run);
    transit_live flaked one check under load ~10
    (green in both full runs + twice standalone).
  - Lane B Wave 8 DISPATCHED: governor spend
    transition (closes the WO-105 print-cost trust
    gap) → diverged-chain resolution (the WO-102
    integration-layer piece, built as a sync surface).
  - Lane D Wave 11 DISPATCHED: manual v2.0 (fold the
    tail + close the Root re-cut list) → playtest
    session kit (docs derived strictly from the
    WO-X02 protocol).
  - U-035 WEATHER + ROUTINE OVERRIDES DONE
    2026-11-23 (Lane C) — rain moves the outdoor
    population BY RULE: dealers huddle on
    benches_south, vendors + crowd seek cover at
    carnegie_sw, alley stops vacated with the reason
    named, pharmacy stay-open anchors stand (applied
    by the zone record's RULE). Population conserved:
    bodies move, books don't (vendor stock fold
    byte-identical). No weather input → U-028/U-031
    behaviour byte-for-byte. tools/weather_overrides
    61/61. Commit 1fd2fdb (incl. the v1-corners
    header fix: playable intersection 6983,2663).
  - U-033 UNI KIDS + BAR CROWDS DONE 2026-11-23
    (Lane C) — the Lamplighter record: Fridays
    23:00→01:00, two students, bar-hop, one shared
    dialogue pool (a data property, both kids draw
    the same group), entrance measured off map.js's
    own projection. tools/bar_crowds_test 55/55.
    Commit 716e2a4. v1-entities NOT edited — the
    loop hookup is spec'd in the receipt
    (integration).
  - Lane C Wave 12 DISPATCHED: the ECONOMY arc —
    U-036 economy core + merch registry (one sealed
    transaction history across Economy + Merch;
    street-tax rates as data, application is
    U-039's) → U-038 blanket dynamic pricing closure
    (incl. dealer ask_price by zone, the piece
    U-029b didn't build).
  - POPULATION PASS QUEUED (Lane C Wave 13,
    principal's order 2026-11-23): the six corner
    zones are SET PIECES the principal authored from
    memory — one corner of ~40 blocks. The rest of
    the DTES gets populated by GENERALIZING their
    rules over the real data, not by hand-authoring
    more corners: 895 places in DTES_DATA (food 201,
    pub 55, civic 36, services 33, convenience 27,
    pharmacy 18, place 525) across lon −123.112 →
    −123.075 / lat 49.269 → 49.2845. Shape: (1) the
    corner compiler derives a zone for every block
    face / place cluster map-wide (food strips,
    pub blocks, service clusters, pharmacy anchors,
    SRO doorways, parks) — the six set pieces stay
    authoritative and override the derived layer
    where they overlap; (2) cast tables per derived
    kind in the NPC_SPAWN_DIALS shape, density from
    place counts, hour windows from kind (pubs peak
    late, services peak morning); (3) spawner +
    status feed + routines consume derived zones
    map-wide; acceptance = coverage assertions
    (every place zoned or named open street) +
    map-wide wrong-kind sweeps in the U-028 style.
  - MANUAL v2.0 DONE 2026-11-23 (Lane D) — census
    82/82; §WALLS + §COGNITION folded; the RE-CUT
    LIST IS CLOSED: every Part V section stands in
    Law of Root shape except §DIALS (pointer, by
    design) and the GAPS register itself. Fact
    preservation 110/110 first run. Snapshot
    in-commit (76 sections); manuals_test 282/282;
    TOC 51 = 51. Commit f0df48b.
  - PLAYTEST SESSION KIT DONE 2026-11-23 (Lane D) —
    docs/playtest-kit/: facilitator run sheet, task
    cards T1–T7 (non-waivable gates T4/T2 marked),
    findings log, session verdict — every element
    cited to the WO-X02 protocol, nothing invented.
    The kit names its dependency: bundle refresh v3
    (Lane A) for the post-Wave-10 tree. Commit
    fa94d94.
  - Lane D Wave 12 DISPATCHED: manual v2.1 tail
    fold-in → PHASE0-EXIT-STATUS.md (the principal's
    ship-call sheet: every exit-gate element with
    its evidence pointer or its named owner/gate).
  - DIALS2 / G3 RE-AUDIT DONE 2026-11-23 (Lane A) —
    the tree carries 33 dial registries; the sheet
    now covers all of them (18 new in Addendum v2,
    values live-captured; the checker folded two
    mid-audit landings). tools/dial_sheet_test
    104/104. FINDINGS: 11 registries unreachable
    through the credits.js DIAL_REGISTRIES door
    (Lane C's file — door keys proposed in the
    addendum); buried constants in v1-merch.js
    (INTERACT_RANGE 72, SIDEWALK_OFFSET 16,
    MAX_SALES_RECORDS 120, phase 0.73 — Lane C's);
    systems/economy.js WO-X01 finding stands.
    Commits 4341d41 + 232f944.
  - WIRING DETERMINISM DONE 2026-11-23 (Lane A) —
    the wo004 flake's mechanism is PROVEN, and it is
    a PRODUCT BUG, not a test bug: nothing in the
    client calls Entities.update — v1.js inits once,
    so the entities' clock/weather view is FROZEN AT
    BOOT in the shipped build; the old test sampled
    a live clock against the frozen view and failed
    on any minute boundary (reproduced 3/30, always
    one minute stale). Test rebuilt honestly
    (init-bracket sampling, stricter): 10/10 under
    load 20.19. Commit da03bdc. INTEGRATION OWES:
    wire Entities.update into the loop (it carries
    syncWeather + the 1s clock cadence WO-004
    intended) — added to the integration pass scope.
  - Lane A Wave 13 DISPATCHED: bundle refresh v3
    (discharges the playtest kit's named dependency;
    bundle_test gains a population smoke) → perf
    baseline v3.
  - U-036 ECONOMY CORE DONE 2026-11-23 (Lane C) —
    Green Label / Black Market in the catalog at the
    package's exact arithmetic ($40→35→42, $2 profit
    realized); the economy history is now HASH-SEALED
    (it had no seal — tamper is named at the entry);
    the merch book seals in the same idiom; the two
    books are a PROVEN-CONSISTENT PAIR (cross-footed
    over one shared pool). Street tax rides the
    registry as DATA (merch_block_south 0.10,
    applied: false, appliedBy: U-039 — proven not
    applied: the resale kept its full $7).
    tools/economy_core_test 65/65. Commit e640b3a.
  - U-038 BLANKET PRICING CLOSED 2026-11-23
    (Lane C) — Black Market $9 on the blanket vs $12
    on open Pender (the package's "(50% discount)"
    contradicts its own numbers — the numbers won,
    0.25 in the registry, scoped to the named good);
    dealt dealers now carry an ask price + its
    because (Dusty $9 selling, none loitering); one
    pricing core in v1-economy.js serves both merch
    and npc surfaces (npc.js cannot import v1-merch
    headless — measured, routed around, no fork).
    tools/blanket_pricing_test 37/37. Commit 461ebe2.
  - POPULATION PASS DISPATCHED (Lane C Wave 13, the
    principal's order): Unit 1 derived zones (the
    corner compiler generalizes the set pieces over
    all 895 places; coverage acceptance — every
    place zoned or named open street with its
    reason; set pieces override) → Unit 2 casts
    map-wide (density from place counts, hours by
    kind, map-wide wrong-kind sweeps, census at four
    dealt hours).
  - BUNDLE REFRESH v3 DONE 2026-11-23 (Lane A) —
    dist/ = 1,524 files / 113,397,024 B; BUILD ID
    skidz-bundle-v3-8ae4ec15a878 (the identifier the
    playtest facilitator records). bundle_test
    51/51 incl. a population smoke composed from the
    bundle (Friday Lamplighter pair, Tuesday nobody;
    rain huddles Dusty, covers Tina, vacates the
    alley; population conserved). Commit b2f5501.
    PERF v3: best whole frame 1.820 ms = 11% of
    budget at load ~22 (spread load-dominated,
    printed not buried); play-state run still owed
    by integration. Commit c7c1950.
  - ITCH UPLOAD BLOCKED ON THE PRINCIPAL'S CLICK
    (2026-11-23): the current build is packaged
    (31.7 MB zip, sha 163bf77a…) but itch.io's login
    sits behind a Cloudflare Turnstile checkbox the
    browser could not clear in six attempts — sign-in
    never happened, NOTHING was uploaded or changed.
    The browser tab is left open on the checkbox;
    the principal takes it over, clicks "Verify you
    are human", and the upload resumes from there.
  - SPEND DONE 2026-11-23 (Lane B) — DEPLOYED LIVE:
    the governor has a spend transition (fold =
    earnings − spends, never negative, refused spends
    leave no receipt); papers pre-flight the print
    quote and refuse at the desk, the debit settles
    through sync on publish, re-publish is free; the
    WO-105 trust gap is CLOSED. tools/spend_test
    65/65; live print debit proven (488−9=479).
    Commit f8d2513. Owned incident: first deploy
    shipped a stale bundle (build.sh not executable,
    pipe masked it) — caught by grepping the bundle
    before claiming, rebuilt, redeployed, verified.
  - DIVERGENCE RESOLUTION DONE 2026-11-23 (Lane B) —
    DEPLOYED LIVE: sync.resolveDivergence() — server
    chain canonical, outbox drained first, local
    archives the server lacks are PRESERVED verbatim
    and reported (never dropped), the rejected list
    is retained with its codes, second resolve is a
    no-op. Backend gained GET /v1/chains. Find:
    archived_lives has no scope column — archived
    seals were computed over life scope; the loader
    restores it (this unit's own test caught it
    pre-ship). tools/divergence_test 35/35; live
    smoke 12/12. Commit 5389aba. THE REGRESSION GATE
    NOW STANDS AT 60 SUITES / 3,184 CHECKS, ALL PASS.
  - Lane B Wave 9 DISPATCHED: Phase 2 store
    foundation — WO-201 catalog + entitlements on
    the governor service → WO-202 client store
    surface. No real payment processing, no
    publishing: the purchase step is a named swap
    point that refuses honestly until the principal
    wires a provider.
  - INTEGRATION ACCEPTANCES DONE 2026-11-23
    (Lane A) — two failing-first harnesses now spec
    the coordinator's pass to the line:
    entities_update_test 10/12 (2 expected-red: the
    shipped loop's clock + weather views frozen;
    driven-state green incl. the exact 1 s cadence).
    The call: Entities.update(dt, state) inside
    V1.update (client/js/v1.js:114) — v1 owns the
    state object. stale_traffic_test 7/10 (3
    expected-red): STALE rain must scale traffic
    like LIVE; the site is v1-entities.js
    weatherView() lines 54–56, predicate widens to
    LIVE || STALE. Both suites exit red BY DESIGN
    and flip green when the wiring lands.
    Commits c972c63 + b61720e.
  - Lane A Wave 15 DISPATCHED: map render
    optimization — measure map.draw's per-frame
    composition, then cut it (culling / cached
    static layer as the measurement justifies) under
    a PIXEL-IDENTICAL bar (draw-output comparison
    harness), then perf baseline v4.
  - MANUAL v2.2 DONE 2026-11-23 (Lane D): census
    93 receipts, all accounted; §THE ASK folded
    (fact preservation 26/26); snapshot 80 sections;
    manuals_test 306/306 (coordinator-verified);
    exit sheet element 3 PROVEN (bundle v3, re-run
    at the update). Commit a1e63f2.
  - SESSION ZERO DONE 2026-11-23 (Lane D) — the
    kit walked bundle v3 as a stranger would; the
    ranked findings ARE the integration pass's
    stranger-impact order: F1 NO NIGHT CAN OCCUR in
    the shipped loop (hour pinned at 7, sleep never
    moves — T3/T4 blocked); F2 NO GOVERNOR BOOTED
    (T2 ◆ unholdable — the HUD shows the jam loop's
    own numbers, no receipts exist); F3 the Phase 0
    earn loops aren't in the loop (T1 reached via
    the jam phone-dig only); F4 NEW DEFECT — the
    jam respawn SILENTLY TAKES $10 (Math.min(10,
    cash), no receipt, no notice — a chance-doctrine
    violation inside the death system; the fix is
    the integration pass's: death costs flow through
    applyDeath + governor transitions only); F5 the
    haunt machinery works (stain written at the
    death spot, playback constructs) but nothing
    points a returning player at it. What holds:
    ~12,400 frames zero throws; every network reach
    blocked at the gate landed on a labelled
    fallback. Kit friction K1–K9 logged against the
    kit itself. Commit 04fc81c; findings at
    docs/playtest-kit/SESSION-ZERO-FINDINGS.md.
  - Lane D Wave 14 DISPATCHED: manual v2.3 (§DIVER-
    GENCE fold-in closes the v2.2 tail; census at
    wave start) + playtest kit v2 (K1–K9 fixed, one
    fix per item; protocol amendments proposed in
    an appendix, protocol itself untouched).
  - STORE FOUNDATION DONE 2026-11-23 (Lane B) —
    DEPLOYED LIVE: WO-201 entitlement ledger
    (hash-chained grants/revokes on the governor
    service, folded on read; 15 launch SKUs, real-
    money prices as data — spec §7.1 fixes the
    currency as real money only, so the store never
    touches the governor spend transition) +
    WO-202 client store/cosmetics (another client
    renders your ghost from YOUR entitlements —
    golden skin, trim, pigeon, title; a refund
    undresses it on the next read). Coordinator-
    verified 50/50 + 27/27. THE PAYMENT SWAP POINT
    REFUSES HONESTLY (payment-not-configured):
    nothing can be bought until the principal picks
    and wires a provider (itch verification is the
    named candidate) — principal gate, one line.
    Live smoke 14/14 caught two real client bugs
    the harness missed; both fixed + pinned.
    Commits 705fae5 + 113d90a. NEVER-LIST audit
    (docs/store/NEVER-LIST-AUDIT.md) awaits the
    principal's reviewer signature — his gate.
    Regression gate at this wave's end: 62/63
    suites, 3,290/3,291 (the one red = the known
    transit_live load flake, green on re-run).
  - Lane B Wave 10 DISPATCHED: WO-203 (episode
    entitlement effect — the Gastown SKU learns to
    open its gate) → WO-301 (Phase 3 opener, zone
    netcode per the plan).
  - MAP RENDER DONE 2026-11-23 (Lane A) — the
    three-wave perf finding is CLOSED. Measured
    first: one frame at Main & Hastings emitted
    5,622 canvas ops, 92% of them road centre-
    dashes — drawRoad had NO viewport culling
    (dashes drawn across the full world width and
    height; 81% of the cost persisted at a 1×1
    view). The cut: per-op culling on a dialled
    margin + alley bounds precomputed once; the
    cached static layer was considered and NOT
    taken (reasoning receipted; stays the named
    next cut). PIXEL-IDENTICAL proven against a
    golden fixture captured from the pre-change
    draw (18/18): Main & Hastings 5,622 → 396 ops.
    Perf v4: map.draw best 1.609 → 0.109 ms (~15×),
    share 87–99% → 12–27%; whole frame best
    1.820 → 0.739 ms. Coordinator-verified.
    Commits 6891fc6 + c080c5f. Dial census now 34
    registries; the credits-door gap is 13 keys
    (mapRender + store proposed — Lane C's fix).
  - Lane A Wave 16 DISPATCHED: play-state perf
    baseline, COMPOSED headlessly from the real
    modules (the integration pass's before-number,
    exclusions named) + press-kit technical-claims
    refresh only (gameplay claims untouched — the
    loop is still unwired).
  - POPULATION PASS DONE 2026-11-23 (Lane C) — the
    principal's order ("populate the REST of the
    DTES") is built: the corner compiler now
    generalizes his six set pieces as a RULE BOOK
    over the real data — 74 derived zones (bar 20,
    retail 17, anchored-retail 15, bench 9, service
    8, doorway 5) compiled from the 895 places +
    street grid + SROs; set pieces byte-identical
    and authoritative, derived ground clipped
    against them, zero overlap asserted at compile.
    Coverage: 711/895 places zoned (79.4%); the
    other 184 are ledgered as open streets, EACH
    WITH ITS REASON (isolated 48, no-cluster 60,
    below-minimum 40, dealt-but-outside 36); all 7
    SROs zoned. Casts map-wide: census over all 80
    zones — 376 @ 08:00, 356 @ 14:00, 486 @ 21:00,
    264 @ 00:30 (bar ground 0 by day → 138 late;
    services 52 morning → 0 at night); wrong-kind
    sweep 7,909 bodies × 24 h, ZERO violations;
    weather overrides move derived casts with no
    code forks. Coordinator-verified 42/42 + 34/34.
    Commits 65196b7 + 9ee12ba. Honesty note: the
    place data carries no park POIs (Oppenheimer /
    Pigeon Park are not among the 895), so bench
    ground derives from place clusters + Maple Tree
    Square — stated in the receipt, not papered
    over. Loop consumption of derived zones is
    integration-pass work (drawCorners stays
    set-piece by design).
  - Lane C Wave 14 DISPATCHED: credits-door fix
    (13 dial registries unreachable through
    credits.js — Lane A's audit finding) + the
    v1-merch buried constants move into dials
    (G3 relocation, values unchanged).
  - MANUAL v2.3 DONE 2026-11-23 (Lane D): census
    102 receipts, all accounted; §RESOLUTION
    folded — the divergence tail carried since
    v2.1 is CLOSED (fact preservation 24/24);
    snapshot 84 sections; manuals_test 330/330
    (coordinator-verified). Commit 59fd380.
  - PLAYTEST KIT v2 DONE 2026-11-23 (Lane D): all
    nine Session Zero friction items fixed, one
    per item — BLOCKED is now a first-class
    verdict, the launch path and "it plays"
    criterion are written down, the dry-run
    procedure is sanctioned in the kit (subordinate
    to the protocol for real sessions). Protocol
    itself untouched; seven proposed amendments
    sit in the run sheet's appendix for the
    principal. The kit is ready for a real
    stranger once integration lands.
  - Lane D Wave 15 DISPATCHED: regression manifest
    refresh (the population pair listed; full gate
    re-run and reported) + manual v2.4 fold-in.
  - PERF5 DONE 2026-11-23 (Lane A) — the play-state
    perf debt is answered BEFORE integration: a
    composed play frame (real modules headlessly:
    map + transit + entities driven + population +
    live zone plate + weather + survival) measures
    best 1.241 ms dry / 1.770 ms rain at load ~25 —
    7–11% of the 16.7 ms budget (coordinator
    re-run: 0.988 / 0.494 at lower load). There is
    NO perf obstacle to the integration pass.
    Exclusions named (input, save writes, sync
    traffic; Entities.draw has no caller in the
    shipped client — if integration wires it, its
    cost adds unmeasured). Commit 6aecb71.
    Press-kit technical claims refreshed in the
    same wave (533635a): client code 24,026 lines;
    the stale "sync in flight" line corrected to
    deployed; gameplay claims untouched.
  - Lane A Wave 17 DISPATCHED: bundle refresh v4
    (the kit tests dist/; the tree has population,
    store, episodes, and map culling since v3) +
    the dial-checker flip IF Lane C's credits-door
    receipt has landed (else skipped, not waited
    on).
  - CREDITS DOOR CLOSED 2026-11-23 (Lane C): all
    13 registries Lane A's audits found unreachable
    are wired into credits.js under the proposed
    keys, proven by object identity in credits_test
    (57/57, coordinator-verified). v1-merch's
    buried constants moved into MERCH_DIALS at
    unchanged values (six dials — the four named
    plus two the lane's sweep found); behaviour
    byte-identical on the unedited suites. The
    door's only remaining gaps are Lane B's two
    newest registries (EPISODE_DIALS, ZONE_DIALS),
    named with proposed keys episodes / zoneNet.
    Commits 61a645d + 82b58fb.
  - Lane C Wave 15 DISPATCHED: door follow-through
    (episodes in; zoneNet when Lane B's module
    commits) + U-039 street tax (the registry's
    inert 10% on merch_block_south resales becomes
    applied, named in every taxed record).
  - GATE STANDING 2026-11-23 (Lane D): the manifest
    now runs 68 suites. Full gate: 65/68 green,
    3,445/3,456 checks. The three reds are NAMED,
    not hidden: entities_update + stale_traffic are
    red BY DESIGN (they flip green only when the
    integration pass lands its wiring); dial_sheet
    108/114 is a live finding — the checker names
    EPISODE_DIALS + ZONE_DIALS beyond the sheeted
    gap (Lane A's sheet flip + Lane C's door
    follow-through, both in flight, resolve it).
    Population pair green in the gate (42/42,
    34/34); transit_live flake did not fire.
  - MANUAL v2.4 DONE 2026-11-23 (Lane D): census
    109 receipts, all accounted; §THE REST OF THE
    BLOCK + §THE CENSUS folded (facts 35/35 +
    26/26 kept); snapshot 87 sections;
    manuals_test 348/348 (coordinator-verified).
    The population tail is closed.
  - Lane D Wave 16 DISPATCHED: manual v2.5 +
    exit-sheet FULL re-verification (all 11
    elements re-proven against the current tree,
    or tagged not-re-checked).
  - WO-203 DONE 2026-11-23 (Lane B) — the Gastown
    SKU has its effect: episodes.js gates the
    district on the store fold. The content was
    NOT invented — the manifest resolves against
    four derived-zone records the corner pipeline
    already compiled (Powell St, Cambie→Carrall,
    105 real places, the Steam Clock among them).
    Closed before grant (the Bridge Keeper refuses
    diegetically, the store named as the reason),
    loads after, closes on revoke; a corrupted
    chain WITHHOLDS the district. 25/25, coordina-
    tor-verified. Commit cc2b1b1. PHASE 2 CLOSED.
  - WO-301 DONE 2026-11-23 (Lane B) — DEPLOYED
    LIVE: ZoneRoom Durable Objects, one per zone,
    Hibernation API, 10 Hz broadcast on the DO's
    own alarm (G2-clean: no D1 polling, no
    timers), resume tokens that rebind a player at
    their last anchor. Load acceptance: 100
    concurrent, 410 events/s processed against the
    plan's ≤500 budget. Live smoke 6/6 (two real
    WebSocket clients, live resume at the anchor).
    The estate deploy helper carries no DO
    bindings — the binding + migration went up via
    a one-off through the same credential helper;
    making that path first-class is named debt.
    Harness 26/26, coordinator-verified. Commit
    6d198a7. PHASE 3 OPEN.
  - U-039 STREET TAX DONE 2026-11-23 (Lane C) —
    built to the PACKAGE's design, which the
    coordinator's brief had misread as a resale
    skim (the lane followed the package and named
    the divergence): sales on merch_block_south
    settle in FULL and accrue tax owed at the
    registry's 10%, sealed into the entry; owed
    crossing $15 schedules the City white trucks
    at +10 min; the next sale under the trucks is
    confiscated at 20% ($20 → $4 City / $16 dealer
    / $0 player, split named in the entry);
    confiscation discharges and dismisses the
    trucks. street_tax_test 35/35, coordinator-
    verified. Commit e067ce2.
  - BUNDLE v4 DONE 2026-11-23 (Lane A): build id
    skidz-bundle-v4-1df41524bbdc, 1,528 files,
    113,673,749 B — population, store, episodes,
    zone-net, and map culling all ship in it;
    bundle_test 63/63 incl. a derived-zone smoke
    run from the bundle's own modules (74/74
    centroids resolve to their own zone).
    Coordinator-verified.
  - DIAL GAP AT ONE (2026-11-23): the checker
    reads 119/119 with EXPECTED_MISSING exactly
    ['ZONE_DIALS'] — Lane C wires `zoneNet` in
    Wave 16, Lane A flips the checker to the pure
    closure assertion after. Every other registry
    in the tree (37) is sheeted and doored.
  - Wave 11 Lane B DISPATCHED: WO-302 → WO-303
    (Phase 3, per the plan).
  - Wave 16 Lane C DISPATCHED: zoneNet door wiring
    (door gap → empty) + U-037 disposition (close
    on evidence or build the remainder) + U-040
    (chance doctrine governs its shape).
  - Wave 18 Lane A DISPATCHED: the TransLink
    fallback poller (Rust; the M75q residential-IP
    path, proven against MBTA's keyless feed —
    leaves the key as the only transit unknown) +
    the conditional final dial flip.
  - MANUAL v2.5 DONE 2026-11-23 (Lane D): census
    115 receipts, all accounted; snapshot 89
    sections; manuals_test 360/360 (coordinator-
    verified). Commit 0fd0624.
  - EXIT SHEET RE-VERIFIED 2026-11-23 (Lane D):
    all 11 elements re-proven against the current
    tree. E1 PROVEN (full-life 46/46 + live
    119/119 re-run; gate 65/69 · 3,527/3,535);
    E2 BUILT-UNWIRED re-verified by grep (the
    shipped loop still wires none of it); E3
    PROVEN (bundle v4); E4 OPEN (the stranger
    playtest itself — no session receipt exists);
    E9 re-checked live (key_configured: false).
    The ship sequence stands; step 2's remaining
    obligation is only the integrated-tree bundle.
    Commit 627fbbf.
  - CREDITS DOOR FULLY CLOSED 2026-11-23 (Lane C):
    DOOR3 (e1af06b) wired zoneNet — the door's
    missing list is EMPTY, credits 61/61. Lane A's
    final checker flip (EXPECTED_MISSING → [])
    rides its Wave 18.
  - Lane D Wave 17 DISPATCHED: manifest refresh 3
    (street_tax listed; full gate re-run) +
    manual v2.6 (WO-301, the door closure, §THE
    TAX fold in).
  - MANUAL v2.6 + MANIFEST REFRESH 3 DONE
    2026-11-23 (Lane D): census 124 receipts, all
    accounted; snapshot 94 sections; manuals_test
    387/387 (coordinator-verified). Gate standing
    result: 69/71 suites, 3,666/3,671 — reds are
    ONLY the two red-by-design acceptances; the
    dial_sheet red carried since Refresh 2 is
    CLOSED (Lane A's DIALS4 flip, 122/122 in the
    gate). street_tax + vendor_train listed;
    wo302_party deliberately unlisted (uncommitted
    — the manifest tracks committed suites).
  - Lane D Wave 18 DISPATCHED: manual v2.7 (U-040
    first) + conditional manifest refresh 4 (if
    Lane B's WO-302 commits).
  - POLLER DONE 2026-11-23 (Lane A): the TransLink
    fallback poller (Rust, tools/rust) emits the
    repeater's snapshots BYTE-IDENTICAL to the
    Worker's own decoder on a full live MBTA
    capture (555 vehicles / 1,160 trips / 113
    alerts; the parity hunt found a real float
    tie — JS rounds ties to even, Rust up; fixed
    from the exact decimal expansion, pinned in
    tests). cargo 7/7, coordinator re-ran. KV mode
    config-complete, not live-fired (no token on
    this VM). The key is now the ONLY transit
    unknown. Commit 3885d51.
  - DIALS4 DONE 2026-11-23 (Lane A): the checker
    flip landed — dial_sheet 122/122 in the full
    gate; the door's gap for the DOOR3 set is
    closed. One named remainder: PARTY_DIALS (Lane
    B's in-flight WO-302) is EXPECTED_MISSING with
    proposed door key `party` — Lane C wires it
    when party.js commits. Commit 5f7f07f.
  - INTEGRATION PASS RESTRUCTURED 2026-11-23
    (Zack's direct order — it runs PARALLEL, not
    serialized behind lane traffic): Stream 1 owns
    main.js + index.html + the jobs.js depot
    rebind line — F1 night/dawn/survival, F2
    governor boot + HUD + sync, F3 earn loops +
    rebind, F4 the silent-$10 removal, F5 haunt
    surfacing, SW registration, resumeFromMs, bus
    emissions, manuals shelf, zone feed creation.
    Stream 2 owns v1.js + v1-entities.js —
    Entities.update at v1.js:114 (flips
    entities_update), the weatherView LIVE||STALE
    widen (flips stale_traffic), spawner/derived-
    zone/encounter/bar-crowd hookups, patrol feed.
    Both streams commit per chunk, boot-gated;
    the coordinator verifies each flip as it
    lands. DISPATCHED.
  - INTEGRATION STREAMS 1+2 DONE 2026-11-23 —
    THE SHIPPED LOOP IS WIRED. S1 (main.js): F1
    night/dawn/survival consumed, F2 governor
    booted + HUD reads governor totals + sync with
    resolveDivergence at boot, F3 earn loops + THE
    DEPOT REBIND applied exactly, F4 death tithe
    as a governor transition, F5 haunt surfacing
    ("Your stain waits at (x, y)"), SW registered,
    resumeFromMs, bus emissions, manuals shelf,
    zone feed. S2 (v1.js/v1-entities.js):
    Entities.update wired (acceptance 12/12),
    weatherView LIVE||STALE (acceptance 10/10),
    population in the loop (spawner + derived
    zones + bar crowds + encounters + patrol
    blend), perf in the PERF5 band. Coordinator
    re-ran: both acceptances green, full_life
    46/46, full_life_live 119/119, boot OK. S2's
    gate run: 74/74 suites, 3,788/3,788 — the
    first fully green gate; coordinator's re-run
    under load read 72/74 (transit_live flake +
    in-flight lane edits). Boundary: TEST-
    VERIFIED — the stranger playtest is still the
    operational proof, and it is the principal's.
  - INTEGRATION MICRO-STREAM (S3) DISPATCHED: the
    last named seams — the silent-$10 skim itself
    (v1.js:411, `Math.min(10, state.cash)`; S1
    wired death's accounting but the line lives in
    S2's file), the bus COLLISION emission inside
    Player.update, and the sleep-arrests-movement
    seam (wire or spec precisely).
  - DOOR4 + U-041/U-042 DONE 2026-11-23 (Lane C):
    PARTY_DIALS wired as `party` — the door's
    missing list is EMPTY again (credits 63/63,
    coordinator-verified). Drive-by repair per the
    U-017 wall rule: the integration rebind commit
    changed jobs.js after its last signature; the
    lane re-signed jobs.js as it stands and re-cut
    its wall panel. U-041/U-042: the dialogue
    engine (systems/dialogue.js) — registers T0–T4
    resolving exact → floor → base (42 lines × 5
    tiers, no line ever invented), conversations
    as walks over authored trees emitting on the
    real bus, effects as data for the encounter
    runner; zero randomness, grep-pinned;
    dialogue_test 46/46.
  - Wave 19 Lane A DISPATCHED: DIALS5 (the closure
    flip — EXPECTED_MISSING → [], the checker
    asserts closure outright) + conditional bundle
    v5 (only once S3's skim removal has committed).
  - Wave 18 Lane C DISPATCHED: U-043 (conditional
    on S3 freeing v1-entities.js) + the next
    package unit.
  - DIALS5 DONE 2026-11-23 (Lane A): dial_sheet
    125/125 (coordinator-verified) — the DOOR3+
    PARTY set is closed outright (door 38, missing
    list empty for that set). The tree grew mid-
    flip again: FEDERATION_DIALS (Lane B's WO-402,
    uncommitted) is the one named gap, proposed
    door key `federation`. Bundle v5 skipped on
    its condition (S3's receipt not yet committed;
    its code commit d60c8e3 exists).
  - U-043 + U-044 DONE 2026-11-23 (Lane C):
    dialogue resolves faction → zone → register →
    base, first authored variant wins, winner
    named (DEALERS +80 hears "Boss says you been
    solid lately"; −60 hears the rookie warning;
    the same dealer line opens differently on
    native_block than on the blanket). dialogue_
    test 73/73, coordinator-verified. U-043's
    v1-entities hookup spec'd (§3 of the receipt),
    rides Lane C Wave 19 behind S3.
  - Wave 19 Lane C DISPATCHED: next package unit
    + conditional U-043 hookup (behind S3) +
    conditional federation door wiring (behind
    Lane B's WO-402 commit).
  - U-045 DONE 2026-11-23 (Lane C W19): the
    dialogue UI — conversation box in ui.js
    (speaker, resolved line, numbered options,
    attribution footer), spray-paint drips dealt
    deterministically per line, offline renders
    identically and LABELLED ("OFFLINE — LOCAL
    WORDS"), Digit1–4 choices + real 44px touch
    rows (a found overlap defect fixed at the
    design level: a tap on row 1 had chosen row
    2's option). DIALOGUE_UI_DIALS wired as
    `dialogueUi` (credits 65/65, coordinator-
    verified); the sheet's named gaps are now
    DIALOGUE_UI_DIALS + FEDERATION_DIALS, one
    flip for Lane A once federation commits.
    C19's conditionals were checked before S3's
    receipt committed — W20 (running) carries
    the U-043 hookup; no re-check owed.
  - S3 FULLY ACCOUNTED 2026-11-23: skim dead;
    COLLISION emission wired; sleep gate built
    player-side with the publisher spec'd as two
    lines in main.js (folded into S4 as Unit 0).
    S3 root-caused the pack's F3 to the ambulance
    fee (v1-entities.js:471, a notified mechanic
    billing the death window) and F4 to the
    DOM-prompt surface + overwrite — S4 steered
    with both; F3's guard may route back through
    Lane C (v1-entities is C20's file this wave).
  - ACCEPTANCE PACK + MANUAL v2.8 DONE 2026-11-23
    (Lane D W19): the pack stands at 8/10 on the
    shipped loop (its table is the coordinator's
    own run too). F4's mechanism is now precise:
    handleDeath sets the pointer at main.js:595–
    598, then v1.js:139's UI.showPrompt overwrites
    it in the same step before the first draw —
    one prompt discipline is S4's fix. Manual
    v2.8: census 138 receipts all accounted, 104
    sections, manuals_test 441/441 (coordinator-
    verified); §INTEGRATION + §INTEGRATION
    VERIFICATION folded with both reds named.
  - WO-402 FEDERATION COMMITTED (0d1daad, Lane B
    W12 still running WO-403): FEDERATION_DIALS
    door wiring is unblocked — Lane C W20 Unit 3
    carries it; Lane A's next flip sheets
    FEDERATION_DIALS + DIALOGUE_UI_DIALS together.
  - PRESS KIT FINAL NUMBERS DONE 2026-11-23
    (Lane A W20): FACT-SHEET refreshed to measured
    truth — client 27,379 lines, backend 9,570;
    80 zones / 711 of 895 places; gate standing
    72/74 with both reds named (transit flake;
    dial_sheet lagging the two new registries);
    an "In fix now" line names S4's two defects.
    Bundle v5 skipped on its condition (S4 not yet
    landed) — it stays a clean standalone dispatch
    behind S4's 10/10.
  - Wave 21 Lane A DISPATCHED: DIALS6 — sheet
    DIALOGUE_UI_DIALS (Addendum v7) + conditional
    full-closure flip behind Lane C's federation
    door wiring.
  - MANUAL v2.9 DONE 2026-11-23 (Lane D W20):
    census 143 receipts all accounted; 109
    sections; manuals_test 470/470 (coordinator-
    verified). §INTEGRATION VERIFICATION states
    f3/f4 as FAIL, open, S4-owned — not smoothed.
    Session One skipped on its condition (no
    bundle v5 yet). S4's F4 commit (77aebdb)
    landed during the wave — S4 is mid-close.
  - Wave 21 Lane D DISPATCHED: manual v3.0 (S4's
    pack table takes §INTEGRATION VERIFICATION to
    its final shape) + conditional Session One
    behind bundle v5.
  - DIALS6 DONE 2026-11-23 (Lane A): dial_sheet
    128/128 (coordinator-verified) — DIALOGUE_UI_
    DIALS sheeted from a live capture (values ==
    the U-045 table); tree 40 registries, door 39
    + systems. Federation's committed values ==
    the DIALS5 snapshot exactly (no drift through
    its landing). One flip remains in the whole
    dial programme: `federation` doors → missing
    list empty outright (Lane A W22 Unit 1,
    conditional on Lane C W20 Unit 3).
  - Wave 22 Lane A DISPATCHED: conditional DIALS7
    closure flip + conditional itch zip v5 (the
    principal's upload artifact, packaged from the
    v5 bundle the moment it exists).
  - W22 CLOSED 2026-11-23: both conditionals
    checked, neither met, no waiting — DIALS7
    waits on Lane C's federation door commit;
    the itch zip waits on bundle v5 (which waits
    on S4). Both are pure re-dispatches; Lane A
    fires the specific unit the moment its
    trigger lands. NOTED: the stale jam-era zip
    still sits in ~/workspace/skidz-upload/ — it
    must NOT be uploaded as the current build.
  - U-043 HOOKUP COMMITTED (57993d6, Lane C W20
    Unit 1 — formal handoff pending): dealer
    bodies now open conversations in the loop
    with tier + faction meters live.
  - S4 DONE 2026-11-23 — INTEGRATION ACCEPTANCE
    10/10, COORDINATOR-RE-RUN: F3 closed from
    v1.js (the death check stands at the top of
    V1.update too — a dying body is not treated,
    billed, or revived by the ambulance in the
    same step; respawn stands service vehicles
    down; probe: unexplained 0¢); F4 closed (the
    pointer is a canvas record drawn every frame
    for a named 20s — "You died. Your stain waits
    at (1255, 2663) — go and meet yourself.");
    S3's sleep publisher lines landed (Unit 0).
    Boundary stays TEST-VERIFIED — the human
    playtest is the operational proof.
  - PHASE 4 DONE 2026-11-23 (Lane B W12) — THE
    DEV PLAN'S FINAL PHASE: WO-401 operator kit,
    WO-402 travel + attestation LIVE on two real
    blocks (flagship + gastown.cutecity.cc; rep
    weights by trust, 30→15 at 0.5; carried
    outfit dresses the ghost abroad; coordinator
    re-ran the harness 24/24), WO-403 syndication
    LIVE (a Gastown-born paper sits verified in a
    Main & Hastings box). Every phase of the dev
    plan is now built; Phase 0's exit rests on
    the playtest + publish gates.
  - Wave 23 Lane A DISPATCHED: BUNDLE v5 + ITCH
    ZIP v5 (the tonight build). Wave 13 Lane B
    DISPATCHED: deploy path first-class (DO
    bindings in the estate helper, proof by
    redeploy).
  - PLAY HOST LIVE 2026-11-23: https://play.
    cutecity.cc/ serves the game on the estate's
    own infra (Worker skidz-play, Workers Static
    Assets, $0) — coordinator-verified 200s + the
    profile-path 404. Payload = bundle v4 this
    minute; the v5 swap is one command
    (~/workspace/skidz-play-host/deploy.py) when
    W23 lands. SECURITY CATCH BY THE LANE: the
    bundle inputs carried ~1,303 files / ~66.8 MB
    of `.edge-v1-*` Edge BROWSER PROFILE dirs
    (History, Login Data, caches). Excluded by
    rule in the host deploy (live-proven 404) and
    now in W23's bundle + zip by urgent steering;
    never published anywhere (the stale zip was
    never uploaded). Their path in the tree is
    named in W23's receipt — removal from the
    bundle path is a separate routed step.
  - Lane C W20 DONE 2026-11-23 (coordinator-
    verified dialogue_loop 25/25, credits 67/67):
    U-043 hookup live (dealer bodies open real
    conversations in the loop; effects execute
    through the runner), U-046 rides roster (14
    rides; wheelchair 0.5 m/s, BMX 12 m/s pinned
    for U-047), DOOR5 — FEDERATION_DIALS doored
    as `federation`, the door's missing list
    EMPTY. DIALS7 flip dispatched (Lane A W24);
    S5 dispatched (the U-045 box glue in main.js —
    conversations render through the box).
  - BUNDLE v5 + ITCH ZIP v5 DONE 2026-11-23
    (Lane A W23): Build-Id skidz-bundle-v5-
    0ef791dc614e from HEAD 40a86e2; 229 files /
    47.2 MB CLEAN (profiles excluded by rule);
    acceptance 10/10 quoted against the bundled
    tree. Zip REPLACED: 27,383,006 B, sha256
    090ca002…, index.html at root, zero profiles,
    zero sigs — ready for the principal's click.
  - PLAY HOST SWAPPED TO v5 2026-11-23
    (coordinator-run deploy + verify): live
    BUNDLE-MANIFEST reads the v5 build id and
    /js/main.js is byte-identical to the v5 dist
    (12a712f5…). The first verify's MISMATCH was
    this VM's egress proxy serving a cached v4
    copy — cache-busted fetch proved the swap;
    players off this proxy get v5 directly.
  - EDGE PROFILES QUARANTINED 2026-11-23: the
    five client/.edge-v1-* dirs (1,238 files were
    GIT-TRACKED — committed at some earlier
    point) moved to ~/workspace/quarantine/
    edge-profiles-2026-11-23/ (67 MB, NOT
    deleted), removed from HEAD + .gitignore'd.
    They remain in git HISTORY (no-rewrite
    doctrine) — if this repo ever goes public,
    a history scrub is a scheduled prerequisite.
    A second copy sits in incoming/v1-extract/
    east-van-web/ (not a bundle input).
  - GAP AUDIT DISPATCHED 2026-11-23 (principal's
    order): four parallel auditors — economy &
    crime; body, rides & games; story, missions
    & world; shell & senses — every system
    classified WIRED / BUILT-UNWIRED / PARTIAL /
    DESIGN-ONLY / ABSENT against the design
    docs + the code, incl. systems the order
    didn't name. Register consolidates in docs/
    GAP-AUDIT-2026-11-23.md.
  - MANUAL v3.0 DONE 2026-11-23 (Lane D W21,
    coordinator-verified 485/485): census 150
    receipts, all accounted; §SYNDICATION folded
    (Phase 4 complete in the book); §THE WORD ON
    YOU addendum; §DIALS DIALS6 addendum. Its two
    conditionals skipped on a stale tree state —
    both landings (INTEGRATION-S4 receipt, bundle
    v5) have since committed.
  - Wave 22 Lane D DISPATCHED: §INTEGRATION
    VERIFICATION final shape (S4's 10/10 table
    verbatim) + SESSION ONE against bundle v5
    (the ◆ gates get real verdicts) + manifest
    refresh 5 + the full gate.
  - Lane B W13 DONE 2026-11-23 (coordinator
    spot-verified live): the deploy path is
    first-class — cf-worker-deploy.py carries
    DO bindings + migrations + vars + secret-
    preservation declarations in the same surface
    as KV/D1; proof by live flagship redeploy:
    DO namespace id unchanged, secret preserved
    (never rides a deploy), totals + block reads
    byte-identical, zone counters CONTINUED
    across the redeploy (tick 43→109), both live
    smokes green. Runbook + §THE DEPLOY PATH
    draft in receipts/DEPLOY-PATH-laneB.md.
  - DIALS7 DONE 2026-11-23 (Lane A W24,
    coordinator-verified 128/128): FULL CLOSURE
    of the dial programme — tree 40 registries,
    door 40 + systems, missing list EMPTY, the
    checker asserts closure outright (Addendum
    v8). A future registry reopens the gap by
    name — the bell, by design.
  - S5 DONE 2026-11-23 (coordinator-verified
    dialogue_box_loop 24/24): the U-045 dialogue
    box is host-driven in the shipped loop —
    conversations render in the box (faction-
    resolved line, options, OSM attribution,
    OFFLINE — LOCAL WORDS label from the weather
    client's real mode), choices route to
    Entities.dialogueChoose, pack re-run 10/10.
    Named seam: on a terminal node the box
    clears on ENDED without painting the last
    line (the line still shows via the jam
    prompt; pinned in the suite). The vouch
    effect still has no consumer — named.
  - Wave 25 Lane A DISPATCHED: bundle v6 (S5's
    tree) + play-host swap + itch zip v6.
  - BUNDLE v6 LIVE 2026-11-23 (Lane A W25,
    coordinator-verified off the live manifest):
    Build-Id skidz-bundle-v6-9c44c8ab9246 served
    at play.cutecity.cc — S5's dialogue box ships
    in the playable build; acceptance 10/10
    against the bundle; itch zip v6 packaged
    (27,355,808 B, sha256 78fcf1d8…).
  - GAP AUDIT DELIVERED 2026-11-23: register at
    docs/GAP-AUDIT-2026-11-23.md (1706ad7) +
    four cluster reports. Proposed closure order
    (promotion wire → dealing verb → eat → death
    causes → front door → rides/ending) awaits
    the principal's go.
  - CLOSURE CAMPAIGN ORDERED 2026-11-23 09:29
    PST (principal, verbatim in substance): full
    job system, all vehicles work, all powerups
    work, all missions work, food going, the
    crime-sim canon researched + built, FUN, and
    a really twisted 18+ story — no quitting.
    SEVEN parallel dispatches: RESEARCH (crime-
    sim canon → Wave-2 list); Lane A jobs +
    promotion wire; Lane B dealing verb + bag
    check + supply + heat; Lane C food +
    powerups/effects + death causes + OD/
    naloxone; Lane D rides physics (U-047) +
    fare + SROs/party/episodes/travel wired +
    the Night Depot import; Lane E STORY (bible,
    waves as content, dialogue 43→150+, mission
    writing, RAG drawer) — data + docs only;
    Lane F front door (account recovery, death/
    win screens, night darkness U-088, real
    character creation, shell honesty).
    Coordinator integration stream (S6) wires
    the lanes' named hookup specs; Wave 2 scopes
    from the research + Wave-1 receipts.
  - CRIME-SIM CANON DONE 2026-11-23 (research
    lane): docs/CRIME-SIM-SYSTEMS.md — ~46
    canonical systems in 9 groups cross-tabbed
    against the audit; its Wave-2 ranking
    independently confirms the Wave-1 scopes.
    Two genre staples REFUSED on the record with
    reasons (synchronous co-op — the pitch chose
    haunting; letter-grade scoring — the dawn
    reckoning is this game's form). SkidZ exceeds
    canon in three places (nightly-rented safety,
    player-authored press economy, service-layer
    haunting).
  - Lane G DISPATCHED (from the canon's #3):
    WITNESSES & THE REACTION TABLE — perception
    (cones/noise/exposure, derived never rolled),
    faction reaction table, reports that travel
    into the existing heat path, stealth as a
    real derived state replacing the stub.
  - CLOSURE PROGRESS 2026-11-23: STORY done
    (dialogue 158 lines/8 trees, bible, waves
    data, RAG drawer — coordinator-verified
    76/76). Lane C done + coordinator-verified
    (food_effects/death_causes/survival green):
    food going (useItem verb, food-bank lines),
    powerups as data (acid = 240s hazard
    immunity, dealt rarity), the Night Presses
    In consumed as exposure, death with causes
    (OD + naloxone, downed real), sanity with
    real writers. Lane G's witness suite 50/50
    landed mid-wave. In flight: A (jobs/
    promotion), B (dealing), D (rides/world),
    F (front door), W22 (manual/Session One).
    S6 integration stream wires the lanes'
    hookup specs when the wave closes.
  - CLOSURE WAVE 1 ALL LANDED + coordinator-
    verified (promotion loop 8/8, quests 35/35,
    dealing 47+54+31, food/death/survival green,
    witness WITNESS OK, lighting/identity/
    appearance OK, rides 12/12, secret loop
    21/21, fare 18/18): the ladder climbs, the
    dealing verb exists, food/powerups/death
    causes real, rides rideable, the ending
    reachable, night is dark, accounts
    recoverable.
  - SESSION ONE (W22, vs bundle v6): T1/T2 ◆
    HELD (HUD == fold field-for-field); T3
    HELD; T4 ◆ account HELD, cause BROKEN —
    F1: digger routes live in a 1000x920 design
    space, placements in world px: 0 digs in
    2,400 dealt nights. F2: survival never
    resets at respawn (death-loop at spawn).
    Manual v3.1 (508) + regression refresh 5
    (92/95; reds = wall, dial_sheet, and
    transit_live — the last root-caused to
    Lane D's own fare gate and fixed by it).
  - S6 DISPATCHED in two lanes: S6a INTEGRATION
    (dealing/witness/waves/quest-log/fairy-
    phone/HUD bars wired into the shipped loop
    per the lanes' receipts + the scripted-life
    closure suite) and S6b FIXES (F1 digger
    coordinate worlds, F2 respawn reset,
    DIALS8 closure flip, credits wall repost,
    name facade, manual v3.2, regression
    refresh 6). Then: bundle v7 + Session Two.
  - S6 LANDED + coordinator-verified 2026-11-23:
    S6a integration_closure 21/21 (scripted life
    in the shipped loop: T2 → bag checked → serve
    → fold exact → witnessed act → report lands
    LAW −10 → fairy phone drains battery → eat →
    bus death, stain cause 'bus'); three real
    integration defects fixed in-stream (witness
    perception keyed by re-dealt objects among
    them). S6b: F1 FIXED (665 digs / 3,600 dealt
    nights at loop placements, was 0), F2 FIXED
    (fresh body at respawn), DIALS8 146/146,
    credits 73/73, manual v3.2 (586/586),
    regression refresh 6 run 2 = 103/103 suites,
    4,783/4,783 checks. Acceptance 10/10.
  - FINISH LANE DISPATCHED: bundle v7 + play-
    host swap + itch zip v7 + SESSION TWO (T4
    cause half re-run vs the F1 fix; closure
    surfaces spot-checked in-session) +
    regression refresh 7.
  - CAMPAIGN CLOSED 2026-11-23: BUNDLE v7 LIVE
    at play.cutecity.cc (Build-Id
    skidz-bundle-v7-65f7235c6f9e, coordinator-
    verified off the live manifest); itch zip v7
    packaged (27,528,835 B, sha256 b47bb937…) —
    upload remains the principal's Turnstile
    click. SESSION TWO: T2 ◆ HELD incl. the
    in-session dealt sale; T4 ◆ HELD BOTH HALVES
    (F1 reversed: 607 digs / 3,600 nights at
    Session One's placements); T5 death by named
    cause 'traffic', 0¢ unexplained; eat/ride/
    light spot-checks PASS; witness→LAW passed
    run 1, cast-fragile run 2 (finding F2).
    REGRESSION REFRESH 7: 104/104 suites,
    4,804/4,804 checks, 26/26 scenarios, exit 0
    — first fully clean gate in the series.
    E4 (the stranger playtest) stays OPEN.
  - WAVE-3 LANDED + v8 LIVE 2026-11-23:
    witnessed serves possible (stall crowds),
    stall product from data, grandmothers on
    the benches + summons convenes, move-ons
    were a DEFECT (sweep reach + unreachable
    threshold) — fixed, proven (street 20/600,
    doorway 11/600). §4b hardened (21/21 x3).
    Bundle v8 LIVE (Build-Id
    skidz-bundle-v8-14c3c9b54b8b, coordinator-
    verified); regression refresh 8: 105/105
    suites, 4,852/4,852 checks, exit 0.
  - WEED + LAST REMAINDERS + WAVE-4 LANDED;
    BUNDLE v11 LIVE 2026-11-23 (Build-Id
    skidz-bundle-v11-b4402bde61bd, coordinator-
    verified): weed sourced at Jo's blanket
    (gate 106/106, 4,910/4,910); goof surface +
    true bus cause + the court-verdict bug fix
    (107/107, 4,949/4,949); the Connection holds
    dealer-court at midnight, tribe bodies dealt,
    goof rung built (Wave-4 gate as-run 106/108
    — two non-wave reds, both re-ran green).
    MACHINE BOARD EMPTY: every named remainder
    from the closure campaign is closed. What
    remains is human: E4 the stranger playtest,
    the itch Turnstile click, F3 spawn lethality
    (the principal's design call).
  - WEED SUPPLY LANE DISPATCHED: 'weed' has no
    supply path into holdings (dealers/catalog
    deal side/down/rock only) — the fourth
    product is unreachable. Lane builds the
    fiction-supported source + ships bundle v9.
  - WAVE-3 NAMED (not blocking the ship): a
    witnessed SERVE is geometrically impossible
    today (stall on open street, census zone-
    scoped, bar crowd 2,448px away Fri nights) —
    cast placement unit; merch-block.json lists
    no product for stalls (the bridge would
    carry it unchanged if the data lists it);
    grandmother bodies absent from the cast
    (bench-sight trigger unwired); F3 ambient
    traffic lethality open under Session One.
  - WO-302 + WO-303 DONE 2026-11-23 (Lane B) —
    PHASE 3 CLOSED, both DEPLOYED LIVE. WO-302
    Block Party Mode: scheduled event nights
    (doors 21:00, close 07:00), winner provable
    from governor receipts alone (windowed fold +
    third-party verify), close-on-read freezes the
    standings; harness 42/42, live smoke 9/9.
    WO-303: gifting shipped (both chains verified
    before any write; custody nests in the ref;
    harness 29/29, smoke 7/7) — trade WINDOWS stay
    gated on the plan's O3 review, named, not
    built. Coordinator-verified both suites.
  - Wave 12 Lane B DISPATCHED: Phase 4 federation
    (WO-401..403) — the plan's final phase.
  - Wave 17 Lane C DISPATCHED: PARTY_DIALS door
    wiring (gap → empty again) + the next package
    units after U-040.
  - MANUAL v2.7 + MANIFEST REFRESH 4 DONE
    2026-11-23 (Lane D): census 129 receipts, all
    accounted; snapshot 97 sections; manuals_test
    405/405 (coordinator-verified). Manifest 74
    suites; FULL GATE: 72/74 green, 3,783/3,788 —
    the ONLY reds in the entire gate are the two
    red-by-design integration acceptances
    (entities_update, stale_traffic). dial_sheet
    green; transit flake silent. The gate cannot
    get greener until the integration streams land
    their two flips.
  - Lane D Wave 19 DISPATCHED: the integration
    acceptance pack (one runner: both flips,
    full-life pair, Session Zero F-probes incl.
    the silent-$10 check, perf vs the PERF5
    baseline — run honestly against today's tree)
    + manual v2.8.
  - Lane A Wave 14 DISPATCHED: failing-first
    acceptance harnesses for the integration pass —
    Entities.update loop behaviour (shipped-state red
    / driven-state green) + STALE-traffic widening
    (STALE == LIVE scaling, site named). Tests +
    receipts only; the wiring is the coordinator's.
  - MANUAL v2.1 DONE 2026-11-23 (Lane D) — census
    88/88 (§FRIDAY NIGHT KIDS + §THE BOOKS OF THE
    BLOCK folded and re-cut, 42/42 facts kept;
    §SPEND inline; §DIALS at DIALS2 final: 33
    registries, door gap 11); manuals_test 300/300.
  - PHASE 0 EXIT STATUS DONE 2026-11-23 (Lane D) —
    docs/PHASE0-EXIT-STATUS.md, the ship-call sheet:
    11 elements. PROVEN: full life at module level,
    playtest kit. BUILT-UNWIRED: the shipped loop
    (owner: the coordinator's integration pass).
    OPEN: the stranger playtest itself, play-state
    perf. PRINCIPAL-GATE: itch publish, LICENSE,
    TRANSLINK_API_KEY (live-checked unset,
    non-blocking), WO-109. Central finding, its
    words: "the life is proven in composition and
    unwired in the shipped loop." Commit 70f0a30.
  - Lane D Wave 13 DISPATCHED: manual v2.2 close +
    exit-sheet update to the v3-verified bundle →
    PLAYTEST SESSION ZERO (the kit's shakedown
    against bundle v3 — a facilitator dry run,
    labelled as such everywhere, NOT the exit
    playtest).
  - HOOK CHECK 2026-11-23 (never-done-skidz wake,
    stall 600s): FALSE-POSITIVE STALL — the detector's
    grep hits the word QUEUED in historical entries
    above (U-009's original line, the U-010..U-017
    brainstorm list); every one of those units is
    DONE later in this same file. HEAD 8d62046
    stands: bundle v11 live, MACHINE BOARD EMPTY.
    Hook worker re-verified at this wake: boot_test
    BOOT OK (180 frames, 0 throws), wave4_cast_test
    28/28. NO machine unit remains to dispatch.
    What remains is human/principal-gated only:
    E4 stranger playtest, itch Turnstile upload
    click, F3 spawn lethality (design call), U-006
    merge behind the principal's U-005 approval
    (U-032 waits behind it), LICENSE, and
    TRANSLINK_API_KEY. Detector fix owed (principal/
    coordinator): match QUEUED only in live status
    lines, not the historical record.

- HOOK FIX LANDED 2026-11-23 (coordinator): never-done-skidz.sh work_remaining now reads only the ## Units section and matches "Status: (QUEUED|RUNNING)" — verified both ways (current file: no work; synthetic in-section QUEUED: detected). The false-fire loop is closed.
- SPAWN & TRAFFIC LANDED 2026-11-23; BUNDLE v12 LIVE (Build-Id skidz-bundle-v12-d91039bb6da8, coordinator-verified off the live manifest; spawn_traffic 36/36 + boot OK re-run by coordinator): sidewalk-corner spawns (7a720de), buses on the real TransLink schedule — R5 gaps at the published 9/12 min, zero buses 03:30 (4263107), cars run you over at the full 20 (c0a37ad). PROOFS CAUGHT THE F3 MECHANISM (f222ecd): the cybertruck billed its 12 damage to the player from anywhere on the block — the phantom hits behind Sessions One/Two's "ambient lethality" — now bills only the body it connects with. RECEIPT GAP, named: the lane ended before writing receipts/SPAWN-TRAFFIC.md; evidence = the four commits + coordinator re-runs.
- DOGFOOD CAMPAIGN OPEN 2026-11-23 (Zack's order): SoTA playtesting research landed (docs/SOTA-AGENT-PLAYTESTING.md, c64b6df); the embodied pipeline (WO-P0..P4, 17b3227) drives the real bundle through real inputs; baseline scorecards + the $20-bar fix waves follow. Bar: P-gates green on the shipped Build-Id + zero UNPLAYED systems + funnel targets + a tissue stranger + Zack's written "proud: yes".
- RECEIPT GAPS CLOSED 2026-11-24: receipts/SPAWN-TRAFFIC.md and receipts/WO1718-HUD-ROWS.md written from the git evidence + fresh re-runs at HEAD 1c49aa6 (spawn_traffic 52/52, hud_layout 1269/1269, boot OK; ride_parking 149 checks with the 1 known skateboard-footprint failure, still open, owner WO-18/rides). Both receipts state plainly they are after-the-fact; the WO-17 lane hash b9b1457b does not resolve in this repo and is recorded as such in the receipt, not repeated as fact.
- SMALL REMAINDERS CLOSED 2026-11-24 (receipts/
  SMALL-REMAINDERS-V13.md): blanket_pricing FIXED
  test-side, 37/37 (Pender probe moved 1 m south per the
  world-scale receipt's own prescription). The other two
  suites' failures proven CLIENT defects, named for their
  owners, not fixed by that lane: ride_parking's
  skateboard-in-footprint (parkingSpot's unchecked
  `return first;` fallback) and night_loop_space's zero
  digs (sleep.js projection on the stale full-world
  premise). Both closed by their own lanes below.
- SLEEP PROJECTION FIX DONE 2026-11-24 (receipts/
  SLEEP-PROJECTION-FIX.md): the projection window is now
  the DTES slice read off the dealt street network
  (origin (134675, 126460), extents 85,914 × 55,215).
  night_loop_space 12/12 — 652 digs across 3,600 dealt
  nights (was 0), exposure accumulates (1,021 nights),
  determinism byte-identical, boot OK. TEST-VERIFIED
  in-tree, NOT deployed — rides the next integration.
- PARKING FIX DONE 2026-11-24 (receipts/PARKING-FIX.md):
  the unchecked `return first;` fallback is REMOVED from
  parkingSpot — expanding-ring search (16 m widening to
  60 m), footprint-checked last resort, throws rather
  than violate; anchor inset restated 1.5 m.
  ride_parking 149/149, boot OK. This CLOSES the
  skateboard-footprint remainder named in the
  WO1718-HUD-ROWS receipt and the receipt-gaps entry
  above. TEST-VERIFIED in-tree, NOT deployed.
- WAVE B PIGS + PERCYPHON DONE 2026-11-24 (receipts/
  WAVE-B-PIGS-PERCY.md): client/js/systems/pigs.js —
  16 pigs per docs/ENEMY-ROSTER.md (8 Pig Powers with
  jurisdiction + powers enforced by canAct, 2 base
  ranks, 6 Chauvinist Pigs), two pure behaviour machines
  stepped by (pig, state, event, history) only — a test
  proves a smuggled identity argument changes nothing.
  client/js/systems/charactergen.js — JS port of the
  Percyphon engine derivation (the Rust percy-mcp binary
  is not built on this machine), proven against golden
  vectors generated by the engine's own Rust code:
  768/768 slot coords/valences/roles byte-identical;
  200 residents = 200 unique vuuids, ≥100 distinct
  looks, every named layer file exists on disk. pigs
  28/28, charactergen 14/14. TEST-VERIFIED. NOT wired
  into main.js, NOT deployed — integration owns wiring;
  WO-9's in-world pig behaviour still rides it.
- WO-34 PORTRAIT REGEN DONE 2026-11-24 (receipts/
  WO34-REGEN.md): the three WO-3/4 portraits regenerated
  at exactly 2× their 32 px/m draw rects (carnegie-
  portico 522×2488, rickshaw 1038×2302, carnegie-wide
  2018×1368) by native-pixel compositing from the
  generation masters, zero resampling (pixelart MCP
  evaluated and ruled out as the assembly tool: 1024 px
  canvas cap, no image import — recorded in the
  receipt). Disclosed repairs: rickshaw has one painted
  spacer region (73×550); carnegie-wide's wing is a
  mirror extension of the master's own slice. The v13
  Lanczos versions are preserved in-repo as
  *.v13-lanczos.png; masters untouched, nothing
  deleted. wo34_art 37/37. TEST-VERIFIED (data) + lane
  visual inspection; in-browser appearance unproven.
  In-tree, NOT deployed — the live bundle still serves
  the Lanczos versions until a bundle lane ships these.
  This closes the V13-INTEGRATION WO-34 disclosure
  remainder (portraits were Lanczos-resized, not
  regenerated).
- WO-12 GENDER + HARASSMENT DONE 2026-11-24 (receipts/
  WO12-GENDER.md): client/js/systems/gender.js —
  presentation as player-chosen data (woman/man/
  nonbinary frozen records; pronouns + dialogue
  address; picked, never derived; unchosen defaults to
  they/them); harassment dealt to a SCENE, not a person
  (dealHarassment(context, dials) has no target
  parameter — rate = authored per-domain base ×
  density × hour curve, night 1.35×; harasser drawn
  from pigs.js Chauvinist Pigs); the encounter loop
  consumes pigs.js's machine; intervention table
  (grandmother/SECURITY confront, OUTREACH steps in,
  CIVILIAN watches receipted as evidence, LAW reports
  with a witness.js-shaped receipt {faction: 'LAW',
  delta: -10}); pedicab attention dealt by the same
  scene machinery. gender_test 34/34 incl. the
  counterfactual cast proof (woman/man/unpresented
  targets → byte-identical transcripts, receipts,
  outcomes). The reconciliation with WO-12's original
  sex-keyed text is documented in the module header +
  receipt. TEST-VERIFIED in-tree, NOT wired into
  main.js, NOT deployed. WO-12's drug/weapon/money
  offer asymmetries belong to dealing/economy and were
  not smuggled in.
- WO-2 WATERFRONT + SEABUS DONE 2026-11-24 (receipts/
  WO2-WATERFRONT.md): NEW FILES ONLY — generator
  (tools/build_waterfront.mjs) extracting the SeaBus
  (route 6771) from the same GTFS feed WO-1 used
  (26SEP_20261120, cycle 2026-09-07..2027-01-03);
  client/data/waterfront.json (terminals, both crossing
  shapes, full regular departure series per day type);
  client/js/systems/waterfront.js (waterline Granville
  → Cambie joining PORT_GEO's shore, walkability
  answers, SeaBus API interpolating along the feed's
  real shape, date-seeded harbour traffic). The SeaBus
  as published: 12-min crossing every sailing; weekday
  81/direction (NB first 06:01, last 24:46; headways
  10–30, 15 dominant), Saturday 67, Sunday 57; 24
  exception-service trips counted, never dealt.
  Waterfront Station on the feed's coordinates (stop
  12034 → world (135202, 122231)); a completed crossing
  lands 109 m from the Lonsdale berth stop — the feed's
  own geometry gap, stated in the receipt.
  waterfront_test 32/32, boot OK. TEST-VERIFIED
  in-tree, NOT wired into map.js/main.js, NOT deployed.
  Honest gaps, recorded not smoothed: the Helijet base
  is in NO estate geo source → UNKNOWN in the data, not
  placed; the Granville-foot waterline point is marked
  'derived' (the true Coal Harbour curve isn't in
  estate data); North Shore ground is not compiled —
  the Lonsdale apron is a landing in open water, which
  is what WO-7's off-map ride needs (its death message
  carried verbatim as data, WO7_DEATH_MESSAGE; the
  castle dressing, ride, and killing are WO-7's, not
  built here). WO-2's full Pacific Central → Waterfront
  walk acceptance can only be proven after the wiring
  integration lands.
- WO-13 TEAMJERKS (CREWS) DONE 2026-11-24 (receipts/
  WO13-TEAMJERKS.md): client/data/teamjerks.json — 5
  crews (The Main Event, The Benchwarmers, The Carrall
  Callers, The Pigeon Park Posse, The Umpires) on real
  v13-frame corners, named rosters with behaviour
  roles, routines tiling 0–24, authored temperament,
  escalation ladder/event weights/decay/goodwill
  window, per-level player/resident interaction
  tables; no identity field exists in the data.
  client/js/systems/teamjerks.js — pure functions in
  the streetlife/density discipline: hash-dealt casts
  + interactions, heat as a pure fold over recorded
  history, set-piece captains always dealt, derived
  members scaled by routine presence × host-supplied
  density factor (null ⇒ unscaled), positions settled
  against the host's ground (pixel-space solidAt +
  64 px spawn clearance), witness acts in the
  streetlife vocabulary; dealResidentInteraction reads
  a resident descriptor for `role` and nothing else.
  teamjerks_test 30/30: byte-identical determinism;
  2,700 dealt bodies over a 14-day × 10-hour sweep, 0
  territory violations; density scaling proven against
  the real model (03:00 ebb < 13:00 peak); escalation
  ladder from scripted histories incl. decay and
  de-escalation; counterfactual cast — identity-swapped
  casts deal byte-identical interactions across 420
  deals. One in-lane defect found + fixed (Map.isSolid
  is tile-space; the module's ground contract is now
  explicitly pixel-space). TEST-VERIFIED in-tree, NOT
  wired, NOT deployed. SCOPE FLAG (in the receipt):
  the WO-13 text in docs/WORK-ORDER-WORLD-EXPANSION.md
  specifies the TEAMJERKS BATHHOUSE on Pender — that
  unit was not covered by this lane; it is closed by
  WO-13B below.
- WO-13B TEAMJERKS BATHHOUSE DONE 2026-11-24
  (receipts/WO13B-BATHHOUSE.md): client/js/systems/
  bathhouse.js + client/data/bathhouse.json — the
  venue itself at the real model's ground (Steamworks
  Baths, 123 W Pender; OSM node 4404884612, check_date
  2026-11-02: men's bathhouse, 24/7), anchor (140780,
  139192), door seed (140780, 139560); the test proves
  door + every dealt protester stand on legal Map
  ground, spawn-clear. Schedule citation, honest split:
  Steamworks Pender publishes NO all-genders day (its
  broader night is TM4M, third Mondays — still inside
  the door rule); the real published Vancouver
  all-genders windows are F212 Steam's (Tuesdays 4pm–
  8am, Sundays 12pm–8am) — those two windows are the
  venue's all-genders day in the data, cited as F212's
  in doorPolicy.sources. Both doors play as specified:
  ordinary day — man admitted and healed; woman
  refused, doorman Knell pops out: "Boys Only!".
  All-genders window (incl. past-midnight wraps) —
  everyone in; a woman gets the odyssey (acid buff,
  full belly, max heal) plus a deterministic
  second-person rundown from five authored beat
  shelves; outside, a picket of 4–69 (hash of the day)
  with signs only ever the WO's four. ONE doorFor for
  everyone — reads only the chosen presentation
  (gender.js) + the calendar; counterfactual casts
  differing in every other field deal byte-identical
  answers. Heal math touches exactly the six survival
  stats, clamped [0,100], seventh-stat specs refused
  whole (200-record fuzz green). Turf consumed, not
  forked: bathhouseAt folds host crew history through
  teamjerks.js's own heat/goodwill/interaction
  machinery (goodwill ≥ 3 halves the locker price).
  Staff are six genuine charactergen residents
  (residentKey round-trip proven). bathhouse_test
  58/58. TEST-VERIFIED in-tree, NOT wired, NOT
  deployed. This closes the WO-13 bathhouse unit left
  open by the WO-13 crews receipt.
- WO-14 SEWERS + CRYPTIDS DONE 2026-11-24 (receipts/
  WO14-SEWERS.md): client/data/sewers.json — network
  derived from the dealt street grid's own specs
  (map.js AVENUE_SPECS/CROSS_SPECS, 7 avenues × 13
  cross streets) through the estate projection (origin
  49.320/−123.170, 32 px/m): 93 nodes (junction under
  every street junction + Burrard Inlet outfall +
  Heatley CSO gate), 164 pipes (trunk/collector/local
  classes with diameter/depth/flow as data), drainage
  computed by Dijkstra — every node carries
  drainageIndexM + drainsTo. 125 access points: 91
  manholes, 30 curb-offset storm grates at block
  midpoints, the two verified underground washrooms
  (Main & Hastings + Victory Square, RFC-004 §1,
  provenance cited in-data), 2 shore access points.
  Generator preserved at ~/workspace/skidz-sewers-
  scratch/build_sewers.mjs. client/js/systems/
  sewers.js — graph/drainage/routing, placement
  legality (chamber or ≤2.2 m of a pipe centreline;
  block interiors and open water illegal), light rules
  (zero ambient below grade; access shafts with 13:00
  peak, washroom stairwells, crew lights, headlamps),
  water rules (per-class flow by weather; dry floods
  nothing, rain floods trunk only, storm floods
  trunk+collector and discharges the CSO), and a
  deterministic night dealer (sha256 discipline from
  charactergen.js): crews dealt onto named manholes,
  six named mole-person dwellers dealt into four dry
  chambers. Cryptids are evidence-first on a strict
  ladder — tracks+sounds → glimpse → body; a body is
  only dealt on a night already holding that type's
  glimpse. Types: Reptilian, the Grey, the Robed Ones
  (Illuminati cultists), the Mole Elder. Unconditional
  body rate 0.000486/type/night (×1.8 storm,
  one-body-per-night cap). The parked hobo warmage
  concept is NOT built as anything — a test asserts
  its absence from every roster. sewers_test 34/34:
  every access point drains to a sink with strictly
  descending drainage (no cycles), every access point
  routes over pipes to the outfall, Main & Hastings
  junction within 1 px of the real projected
  intersection, placement legality, light/water
  behaviour, determinism, rarity bounds over a
  6,000-night dry soak + 3,000-night storm comparison
  (ladder never skipped, ≤12 bodies per type, storm
  evidence >1.3× dry). Honest boundary (in the
  receipt): pipe layout/depths/chambers are
  fictionalized design data on the real grid (real
  DTES sewer alignments aren't public at this grain);
  the grid and both washrooms are the verified parts.
  One in-lane defect found + fixed (RNG stream's first
  word could go negative; fixed with >>> 0, the soak
  is the proof). TEST-VERIFIED in-tree, NOT wired into
  map.js/main.js, NOT deployed.
- WO-19 THE DIAL DONE 2026-11-24 (receipts/WO19-DIAL.md):
  client/data/dial.json — five levels (baseline,
  noticed, flagged, targeted, hunted), each a full
  institutional-response parameter set (police
  attention / stop / ID-check / force; service denial
  + wait multiplier; bylaw enforcement; shop refusal +
  surveillance) plus prose describing the INSTITUTIONS'
  behaviour at that level; dial-neutral base rates
  stated in the file as auditable formulas. The
  in-fiction framing ships verbatim: "This is not a
  stat of your character. It is a stat of the city's
  paperwork about your character… Nothing about you
  changes when the dial moves. Everything about them
  does." client/js/systems/dial.js — pure
  institutionalResponse({ dial, behaviour, history,
  rolls }): every output is a response OF an
  institution, computed from the dial + observable
  behaviour + event history and nothing else;
  deterministic, per-channel caps, optional caller
  rolls resolve outcomes, unknown dial/malformed
  inputs throw. Module header documents the exception
  in the RFC-004 addendum's own terms (the documented
  simulation of institutional treatment — not a trait
  of the character). dial_test 47/47: neutral level is
  exactly neutral (all multipliers 1.0, all additions
  0) and reproduces the independently restated
  baseline numerically (stop 0.19, ID 0.48, force
  0.06, denial 0.05, wait 25, fine 0.15, move-along
  0.11, refusal 0.01, surveillance 0.05); omitted dial
  ≡ neutral byte-for-byte; counterfactual with
  deep-frozen behaviour+history held constant — stop
  chance rises at every dial step (0.19 → 0.305 →
  0.4875 → 0.785 → 0.97) and a fixed roll of 0.30 flips
  from not-stopped to stopped; inputs unmutated;
  source scan finds ZERO identity-field names in
  either dial.js or dial.json, response signature
  asserted exactly { dial, behaviour, history, rolls }.
  Boot test stays green. TEST-VERIFIED in-tree, NOT
  wired, NOT deployed. Framing note (in the receipt):
  WO-19 as dictated describes a silent dial coupled to
  the character generator; the governing addendum
  reframes it as this documented simulation — the
  addendum's version is what was built. Remainders:
  how a character's setting is chosen is the
  integration lane's documented design decision (this
  module deliberately contains no rule for it); rates
  are model values, not soak-tuned; the WO-20 manual
  entry is owed by the manuals lane (framing text
  written to lift verbatim).
- WO-6 TRAIN YARDS DONE 2026-11-24 (receipts/
  WO6-TRAINYARDS.md): client/data/train-yards.json —
  5 yards, 16 tracks (19.52 km total), 40 standing
  cars, 12 props, 4 schedule templates; every record
  carries a provenance field (estate / published /
  authored / fictionalized, vocabulary defined in the
  file's meta). client/js/systems/trainyards.js —
  compiles the data through the estate projection
  (DTES_DATA.meta, 32 px/m): compileYards,
  classifyGround, dealSchedule, movementEnvelope,
  occupancyAt, isSolidAt, applyTag; rules exported as
  data (TRACK_RULES). trainyards_test 34/34, boot OK.
  Geography, derived estate-first: the estate holds no
  rail GIS (workspace-wide search — none exists), so
  the CPKC Burrard Inlet main line (7,187 m in frame)
  is anchored on what the repo already asserts:
  port.js's rail strip through the port precinct
  (centreline 17 m off the strip centre), DTES_DATA's
  West Waterfront Road places (shadowed ≤60 m) and
  Alexander & Railway place (line passes 27 m south).
  Recorded, not smoothed: those two estate sources
  disagree by ~44 m in Gastown; the receipt and the
  track record state which is followed where. Also in
  frame: South Shore sidings ×2, Waterfront throat ×3
  (parked commuter set), Pacific Central ×3 platforms
  + throat (published station anchor, platforms within
  30 m), False Creek Flats lead + 4 yard tracks
  (grain/box/tank/flatcar cuts), Grandview Cut. Not
  modelled and named in the data: Dunsmuir Tunnel
  (underground), everything past the frame edges.
  Decisions documented in the module header: ballast
  is crossable ground at 0.75×; the rail corridor
  (±0.9 m) is foot-crossable only while unoccupied and
  never rideable; a consist is a WALL — standing stock
  always, a dealt movement wherever its envelope is
  (isSolidAt) — proven both ways in the tests (solid
  under a moving freight; the same point crossable at
  an empty minute of the same dealt day). Schedule: 11
  movements/day dealt from the date via the estate's
  mulberry32 — same date deals byte-identical days,
  different date deals different. Labelled in the data
  in plain words: fictional movements on real
  geometry, NOT live data, no published freight
  timetable exists. WO-6 acceptance seam: trains sit
  there and take paint — applyTag appends to the car's
  own record and re-reads return it (tag on a
  nonexistent car is refused, not kept). TEST-
  VERIFIED (module level) in-tree, NOT wired, NOT
  deployed. Remainders (integration's): save
  persistence of tags, map/main wiring, reconciling
  WO-5's single drawn strip against the three resolved
  tracks on the same ground. One in-lane defect found
  + fixed (first classifyGround compared against a
  nonexistent field and pinned every query to the
  first track — the suite caught it, 4 failures).
- WO-15 POOP + WASHROOMS DONE 2026-11-24 (receipts/
  WO15-WASHROOMS.md): client/js/systems/washrooms.js +
  client/data/washrooms.json — 23 washrooms, every one
  at real coordinates copied from named in-repo
  sources (RFC-004 canon, parks.js bounds centres,
  dtes-places.js OSM extract, sros.json; each entry's
  anchor.source says which; dealt point = nearest open
  ground on the shipped collision grid, worst offset
  14 m at the Main & Hastings underground entrance).
  Sites: underground ×2 (Main & Hastings + Victory
  Square, both public — RFC-004 canon), parks ×10
  covering all 11 registered parks, community ×5, SRO
  ×3 (key access), business ×3 (customers access). The
  bodily system in the game's own vocabulary (no
  parallel stats): need 0–100 fills 14/game-hour (+7
  while a drink is fresh), tiers comfortable/building/
  urgent/desperate/accident; facility relief health +1,
  sanity +3, meter zeroed; alley relief health −2,
  sanity −6, and when witnessed exactly one LAW witness
  receipt in witness.js's shape (lawDelta −10 =
  WITNESS_DIALS.reportLawDelta); a refused facility
  relieves nothing and says why. Service state is
  dealt, not rolled: a pure function of (site, day,
  hour) — exactly one out-of-service window per site
  per day (1–4 h); occupancy deals the orange-vest city
  cleaner (present, site usable) and the passed-out
  occupant (site unusable) at dealt shares. The soak:
  reliefEventsFor deals one hour of a cast's bladders
  — desperate members act at the nearest usable
  washroom inside a 250 m reach (desperateReachM dial)
  or poop in public when nothing in reach will take
  them; over the test's 3-day × 60-resident soak,
  facility uses and public poops both dealt, some
  poops witnessed, byte-identical across runs (first
  run caught the honest bug: with no reach limit
  everyone teleported to an open door — the reach dial
  is the fix, and it is the WO's own premise).
  washrooms_test 210/210: every dealt point on real
  ground (non-solid on the shipped collision grid,
  above the inlet on the HRDEM elevation grid, ≤60 m
  from its sourced anchor; park washrooms inside their
  park's registered bounds); both underground
  washrooms present and public; all four access types
  dealt and enforced (public/attendant admit strangers;
  customers refuses non-patrons; key refuses strangers
  and other houses' residents); need cycle pure/
  monotonic/clamped. Flagged in the receipt, not
  worked around: the estate holds NO City of Vancouver
  public-washrooms dataset file (workspace + Drive-
  inventory name search came up empty) — where the
  city dataset would be the authority, the in-repo
  anchor on record is the grounding; site hours are
  not modelled (service windows stand in for closure).
  TEST-VERIFIED in-tree, NOT wired into main.js, NOT
  deployed.
- WO-7 THE OFF-MAP RIDE (LONSDALE) DONE 2026-11-24
  (receipts/WO7-LONSDALE.md): NEW FILES ONLY —
  client/data/lonsdale.json (the castle as dressing
  data: 10 pieces anchored on WO-2's Waterfront
  apron — main keep, 52 m centre spire, four turrets,
  clock tower, gatehouse, banner row, gold trim; the
  landing's 7 pieces on the Lonsdale apron) +
  client/js/systems/lonsdale.js — the ride as pure
  functions (planRide / boardAt / rideStateAt /
  rideOutcome); the SeaBus is CONSUMED, not forked
  (sailings from waterfront.js's nextSeabus,
  mid-crossing positions coordinate-identical to its
  seabusPosition, the death returns its
  WO7_DEATH_MESSAGE constant itself). The killing,
  exactly WO-7's condition and no other: a boarded
  northbound ride reaching arrived at Lonsdale —
  cause crabs, message byte-identical across WO-7's
  text, waterfront.js's carried data and
  lonsdale.json; proven negatives: alive at
  departure, mid-crossing, one minute before
  landfall; unboarded sailing kills nobody; missed
  last sailing strands you alive; southbound
  planning refuses (no-living-boarding-at-lonsdale).
  lonsdale_test 36/36, WO-2's suite untouched 32/32,
  boot OK. North Shore stays uncompiled. TEST-
  VERIFIED in-tree, NOT wired into main.js, NOT
  deployed. Remainders (integration's): handing the
  death to stain.js + adding crabs to its closed
  DEATH_CAUSES (one line, flagged), the in-play
  acceptance.
- WO-11 SPRITEGEN DONE 2026-11-24 (receipts/
  WO11.md): the order required PercyphonAI
  generation as gender × size × ethnicity, then
  articles — shoes, tops, bottoms, glasses,
  accessories, hair, gloves, backpacks, hats —
  composed into proper sprite sheets, player scale
  UP so an East Van ball cap logo reads. What
  already stood (re-verified, not rebuilt): Wave B's
  charactergen.js, the Percyphon port proven
  byte-identical to the Rust engine, 5 article
  categories, 43 layers (charactergen 14/14, boot
  OK). Built NEW FILES ONLY:
  client/js/systems/spritegen.js — the axes dealt
  from trunk slots 6–8 (presentation in gender.js's
  own PRESENTATIONS vocabulary, imported; build with
  a host draw-width factor; skinTone as a 4-step
  palette), glasses + gloves tables (slots 9–10),
  composeSheet() — proper sheets, 4 direction rows,
  fixed layer order, sha256 manifest, at native
  64×96 and RFC-004 detailed 128×192 cells. 12 new
  layer PNGs from the preserved deterministic
  generator tools/draw_wo11_layers.mjs (re-run
  reproduces them byte-for-byte): glasses
  (shades/specs), gloves (mitts/work), top_tee_logo
  (the shipped white tee carried NO logo at all —
  the order's "a shirt logo reads" was impossible
  against it; the variant differs from the plain tee
  only inside the chest-mark rect, 98 px of ink),
  head_cap_ev_detail at 128×192. spritegen_test
  50/50: 100 citizens = 100 unique canonical forms,
  99 distinct looks; all nine articles on real
  tables; 1,582 named files on disk; skin-tone swap
  touches exactly the skin ramp. The scale clause,
  honestly split: the native cap's EV mark measures
  19 px, 7×5 — present, not legible (the problem the
  order names); the detailed cap's mark is 127 px,
  24×13, drawn E+V letterforms, and survives
  detailed composition whole. Documented choices:
  the "ethnicity" axis is dealt as a skin-tone
  palette, not an identity label — the art carries
  tones, not peoples; axes are presentation-only
  (source scan asserts no behaviour vocabulary in
  the module). Left/right sheet rows carry the base
  alone — down/up is all the art lane ever shipped;
  only the cap has true detailed art, the rest
  upscale 2× nearest. TEST-VERIFIED in-tree, NOT
  wired into main.js, NOT deployed. The in-game
  street screenshot remains the integration/
  playtest lane's proof.
- WO-16 SATELLITE FURNITURE DONE 2026-11-24
  (receipts/WO16-FURNITURE.md): NEW FILES ONLY —
  client/data/furniture.json (15 furniture types
  with footprints + interaction hooks as data,
  dealing rules, 373 real-coordinate anchors) +
  client/js/systems/furniture.js (one deterministic
  dealer, dealFurniture(ground) → { items, report },
  hash-seeded, no Math.random/clock; two deals
  byte-identical). Anchors extracted from the
  estate-held OpenStreetMap extract
  (data/osm-dtes-core-raw.json, the same source the
  game's places were generated from), OSM node id
  kept on every item: 177 bike racks, 106 benches,
  42 waste baskets, 22 post boxes, 14 washrooms, 8
  drinking fountains, 2 dumpsters, 1 bus shelter —
  plus the VANDU sharps drop as a named anchor from
  the WO-10 record in map.js. The City of Vancouver
  open-data catalogue has no furniture point layer
  the estate holds, and neither OSM extract holds
  hydrant/pay-phone/newspaper-box/planter/memorial
  coordinates — those types are DEALT on the street
  network and every dealt item carries source:
  "dealt" rather than dressing up as surveyed fact.
  Placement law — 946 items, 0 violations
  (independent point-in-polygon in the test): 0
  inside building footprints (centre + 4 footprint
  corners), 0 spawn collisions (≥4 m clearance), 0
  on asphalt, 0 on solid ground, 0 stacked. Anchor
  accounting complete: 190 placed exactly on their
  coordinates, 168 nudged to nearest legal ground
  ≤26 m with the distance recorded per item (OSM
  maps bike corrals on the asphalt and racks inside
  building outlines — 87 of the nudges are bike
  racks), 1 deduped, 14 dropped (all inside
  footprints, no legal ground in reach; reasons
  counted in the deal report). One bus stop's
  shelter was refused by the law and the refusal
  stands (4/5 stops sheltered). Density follows the
  zone model: dealt spacing derives from the sourced
  density model's peak people-present per zone (15
  zone pairs, 0 inverted); a design flaw was caught
  and fixed in-lane (off-model ground originally
  dealt denser than Oppenheimer, the quietest
  counted zone; off-model is unknown, so its factor
  is now the minimum modelled factor by
  construction). Newspaper boxes carry the
  vanity-press hooks as data (read + publish). The
  Ashtray Alley memorial (REST IN PAINT, Trey Helten)
  and 11/11 park shelters stand. furniture_test
  44/44 over the real Map, boot OK. Commit
  disclosure (in the receipt): the four content
  files were staged in the shared index and swept
  into the concurrent WO-15 lane's commit 6d59522;
  the lane's commit e68e519 added the four signed
  .sig sidecars on top — all 8 files committed,
  tracked, verified; no history rewritten, nothing
  lost. TEST-VERIFIED in-tree, NOT wired into
  map.js/main.js, NOT deployed. Named as not done by
  this lane: fire halls (buildings/places, no
  estate-held point source — not furniture items)
  and the urban-decay art pass (rendering work, not
  data/placement). Coverage is the dealt street
  network (the DTES slice); west/north of the slice
  has no dealt streets yet (WO-2 compiler work).
- WO-20 MANUALS THROUGHOUT DONE 2026-11-24
  (receipts/WO20-MANUALS.md): NEW FILES ONLY
  (manuals.js untouched) —
  client/data/manuals-wave-c.json: 19 entries in the
  exact section-record shape manuals.js serves
  ({id, part, title, level, shape:'root', how, why,
  eli25, pointer, body}, format skidz-manual-index/1,
  declared as Part VI), so integration merges the
  data into the snapshot with zero code changes.
  Coverage: 13 systems (density, topography, pigs,
  charactergen/Percyphon, waterfront/SeaBus,
  teamjerks crews, gender, sewers, washrooms, the
  WO-19 dial, furniture, train yards, bathhouse) +
  the 6 named §4 showcase entries (Noter/SupDox,
  Organelles, Proof Ledger, VanCan, PercyphonAI,
  Park Send Wreck), each framed on §4's own
  "Demonstrated in SKIDZ" line and expanded only
  with receipt-verified facts. manuals_wavec_test
  485 checks, ALL PASS: format conformance per
  entry, layer/body verbatim consistency, coverage
  of every named system + showcase project, no id
  collisions with the shipped 131-section index,
  honesty spot-checks (each entry's cited source
  file verified to exist on disk). One material
  event, recorded in the receipt: the bathhouse and
  washroom units landed concurrently from sibling
  lanes while the entries were being written — the
  first-pass entries were stale by commit time, so
  both were rewritten to the built facts (the lane
  re-ran bathhouse_test itself: 58/58) and the
  suite's honesty checks flipped to assert the built
  claims. Unwired systems (pigs, charactergen,
  gender, waterfront, washrooms, bathhouse) state
  that boundary in their entries, matching their
  receipts. TEST-VERIFIED in-tree, NOT wired, NOT
  deployed.
- SERVICE-VEHICLE SPEEDS DONE 2026-11-24 (receipts/
  SERVICE-SPEEDS.md): the fix (client/js/
  v1-entities.js, the only place the constants
  lived) — new exported dial table SERVICE_SPEED_MPS
  beside CAR_TUNING, derivation in comments; init()
  now reads serviceSpeedPx(type) = m/s × 32 (the
  shipped frame). The old literals were authored at
  8 px/m — at 32 px/m the ambulance crawled at
  4.7 m/s and a cross-map re-base took ~19
  game-minutes. Restated from real urban operating
  speeds: ambulance 150 px/s → 17 m/s (61 km/h,
  urban lights-and-sirens) = 544 px/s; fire 135 →
  14 m/s (50 km/h, heavy apparatus) = 448; police
  125 → 15 m/s (54 km/h; patrol cruises 0.65×, LAW
  band composes untouched) = 480; garbage 75 →
  9 m/s (32 km/h) = 288; engineering 85 → 11 m/s
  (40 km/h) = 352; sweeper 60 → 6 m/s (22 km/h) =
  192. Re-base crossing now ~5.2 game-minutes by
  ambulance (was ~18.7). Proof (lane's runs on the
  assembled tree): boot OK, spawn_traffic 52/52,
  stale_traffic 10/10, live_defects 16/16 (§A
  jackknife banner discipline holds at the new
  tempo). No test expectations pinned the old
  speeds, so no test files changed. TEST-VERIFIED
  in-tree, NOT deployed. Flagged, not touched
  (outside this remainder): general traffic's
  baseSpeed (60 + random×75 px/s, same file) is the
  same old-frame class — closed by the
  TRAFFIC-SPEEDS entry below.
- GENERAL TRAFFIC SPEED DONE 2026-11-24 (receipts/
  TRAFFIC-SPEEDS.md): the defect — init() in
  client/js/v1-entities.js dealt each of the 84
  ambient cars baseSpeed: 60 + random × 75 px/s —
  at the shipped 32 px/m frame that's 1.9–4.2 m/s,
  slower than the 180 px/s (5.6 m/s) foot baseline,
  with a 2.25× spread mixing crawl and freeway on
  the same street. The fix (same style as
  SERVICE_SPEED_MPS, which was not touched): new
  exported TRAFFIC_SPEED_MPS dial table +
  trafficBandFor(road) + trafficSpeedPx(road, seed).
  The band follows the road's own cross-section —
  map.js's arterial marker (10 m asphalt = Hastings,
  Prior/Terminal, Main, Clark; 8 m = the rest of the
  DTES grid): arterial 13.9 m/s (50 km/h, posted
  limit) = 400–489 px/s; downtown-core 11.1 m/s
  (40 km/h) = 320–391; residential 8.3 m/s (30 km/h)
  = 239–292. Residential is dealt nowhere in the
  DTES slice yet (WO-2 compiler territory) and
  doubles as the fallback for a road whose
  cross-section is unknown — slowest band, never
  fastest. Per-car variation preserved as a ±10%
  band fraction drawn from the same seeded random
  with the same per-car seed (index * 43 + 11), so
  each car's place in the deal is unchanged.
  Composed with the untouched update-loop scales:
  arterial flows ~42 km/h at cruise (0.85×), ~21
  km/h at rush (0.42×); the slowest car the deal can
  produce (239 px/s) still outruns the player on
  foot. Proof (lane's runs): BOOT OK (180 frames),
  spawn_traffic 52 checks / 0 failures, stale_traffic
  10/10 (weather speed scaling composes unchanged),
  live_defects 16/16. No test pinned the old literal;
  no test files changed. TEST-VERIFIED in-tree, NOT
  deployed — rides the next integration, same as the
  service-speed fix.
- RIDES CONSTANTS + BMX INVERSION DONE 2026-11-24
  (receipts/RIDES-CONSTANTS.md): what was actually
  wrong — the roster code already derived every px
  conversion from the world's one scale
  (DTES_DATA.meta.pixelsPerMeter, now 32), so bodies
  already moved at the new scale — but both suites
  hardcoded the dead 8 px/m frame (rides_test
  pinning PIXELS_PER_METER === 8, wheelchair 4 px/s,
  BMX 96 px/s), and the roster's m/s ladder was
  mis-ordered at the fast end: BMX 12.0 above the
  geared bicycle (8.0) and the e-bike (11.0). The
  fix: roster re-derived in client/js/v1-rides.js
  against the foot baseline (180 px/s = 5.625 m/s at
  32 px/m — a sprint), each value a real-world
  flat-ground top converted honestly: BMX 12.0 →
  10.5 (37.8 km/h, one low gear spins out — under a
  geared bike, never above it), bicycle 8.0 → 11.0,
  e-bike 11.0 → 12.0, skateboard 4.0 → 5.5 (pushed
  top ~20 km/h, a hair under the sprint),
  rollerblades 5.0 → 6.5, dog-skate 6.0 → 7.5,
  e-skate 8.0 → 9.0. Wheelchair keeps the U-047
  package pin (0.5 m/s) verbatim; mobility aids and
  crutches unchanged — they're slowest in the world
  too. Accelerations untouched (never scale-stale).
  Both suites restated in metres at 32 px/m, plus
  new ordering proofs in rides_test (skateboard <
  BMX < bicycle < e-bike; a loop proving every
  instance conversion is exactly m/s × the one scale
  — no px constant lives in the roster). One
  measurement fix named in the receipt: the physics
  braking check stepped clean over the zero-crossing
  at 32 px/m (one frame's accel step ≈1.49 px/s vs
  the old |v| ≤ 0.1 test) and reported a null brake
  time that was a test artefact; it now detects the
  vx crossing. Proofs (lane's runs): rides_test
  29/29 ALL PASS (was 3 failures), rides_physics
  12/12 (was 3/12), boot BOOT OK. The inversion is
  dead embodied: BMX settles at 336 px/s against the
  180 px/s foot snap in the same suite. TEST-
  VERIFIED in-tree, NOT deployed. Named remainders
  (not touched, outside ownership): ambient
  v1-entities.js RIDE_SPECS keep their jam numbers
  (scenery pacing, per the roster header — another
  unit's merge); and a find for the jobs estate —
  client/js/jobs.js still carried pixelsPerMeter: 8
  feeding job distance/fare math at the 32 px/m
  frame (closed by the JOBS-SCALE-FIX entry below).
  No pedicab was added: the roster is the jam's
  fourteen ids by pinned contract.
- JOBS px/m FIX DONE 2026-11-24 (receipts/
  JOBS-SCALE-FIX.md): the defect, proven before
  touching it — JOBS_DIALS.pixelsPerMeter: 8, the
  last holder of the dead frame (transit.js moved to
  32 at v13 integration; the dial's "matches
  TRANSIT_CONFIG" comment was stale). Measured on
  the live wiring's own graph (Map.spawnPoints,
  exactly as main.js builds it; seeded rng, 12
  shifts / 36 fares): a Hastings at Main → Pigeon
  Park ride read 1,097.4 "m" and paid 1,617¢; median
  ride read 2,858 "m" and paid 3,730¢. The fix
  (smallest targeted change): pixelsPerMeter:
  DTES_DATA.meta.pixelsPerMeter — jobs.js now
  imports DTES_DATA from dtes-places.js and reads the
  world's one scale exactly as v1-rides.js/map.js
  do; no second constant. NO rate was touched (fare
  1.2¢/m, errand 0.5, commission 1.0, crew 0.8, all
  bases unchanged). One comment-only restatement:
  walkPxPerSec's comment cited the dead frame; its
  value is unchanged (speeds are px/s dials, never
  fed the distance math). Why the new money is
  right: the rates are design values in ¢/metre,
  authored when the world compiled at 8 px/m and
  px÷8 WAS a true metre — the same dials paid
  629¢-class fares for this geography then. The
  recompile quadrupled route px; the stale divisor
  turned that into quadruple metres and quadruple
  distance pay. After the fix, the same sample ride
  is 274.3 m → 629¢ and the median fare is 1,157¢
  (300¢ flag fall + 1.2¢/m × 714.5 true m) —
  restored authored rates against true metres, not
  a hand rebalance in either direction. Post-fix
  measurement with default dials reproduces the
  true-scale run exactly, proving the live wiring
  (no dial override) now deals true metres. Proof:
  baseline all-green before the edit; after —
  jobs_test 47/47 (46 + a new scale pin:
  JOBS_DIALS.pixelsPerMeter ===
  DTES_DATA.meta.pixelsPerMeter === 32, same pin
  shape as rides_test; fixture comment restated at
  the world scale), jobs2 26/26 (its commission
  expectation derives from JOBS_DIALS and followed
  the dial), tip 24/24, economy_core 71/71,
  depot_swap 36/36, promotion 19/19, gap_fixes
  27/27, full_life 46/46, full_life_live 119/119,
  boot OK. TEST-VERIFIED in-tree, NOT deployed.
  (The "last holder" claim itself is DISPROVEN by
  the DEAD-FRAME SWEEP entry below — four more live
  defects of the same class were still standing.)
- DEAD-FRAME SWEEP DONE 2026-11-24 (receipts/
  DEAD-FRAME-SWEEP.md): headline — the jobs lane's
  "last holder" claim is DISPROVEN. Four more live
  defects, all authored 2026-11-23 against the
  8 px/m world (git blame on each line, pre-rescale
  commit cff6297) and never restated: (1) Witness
  vision (systems/witness.js): visionRangePx 260
  shipped as 8.1 m; authored 32.5 m → 32.5 * PPM =
  1040. (2) Witness noise radii: quiet/street/loud/
  crash 40/90/180/320 shipped as 1.25/2.8/5.6/10 m;
  authored 5/11.25/22.5/40 m → 160/360/720/1280.
  (3) LAW lawBands aggro (systems/dials.js):
  150/220/300 shipped as 4.7/6.9/9.4 m — the
  patrol-radius lever CRIME-SIM-SYSTEMS designs
  around was effectively deleted → 600/880/1200
  (level 0 stays 0). (4) Goof earshot (main.js):
  literal 180, a frozen second copy of witness loud
  → now reads WITNESS_DIALS.noiseRadiusPx.loud
  (= 720) — the same structural shape the wave4 cast
  suite already derives from. (5) v1-merch.js:
  removed the last literal 8 tied to pixelsPerMeter
  (Map.pixelsPerMeter || 8 fallback;
  behaviour-identical today, contradicted its own
  comment). All fixes are metres ×
  DTES_DATA.meta.pixelsPerMeter (the jobs.js way, no
  second constant, no field renames, no consumer
  edits). Proof (lane's runs): boot OK, witness
  50/50, wo006 PASS, dial 47/47, merch_zones 48/48,
  wo10_street 48/48, sleep 59/59, night_loop_space
  12/12, jobs 47/47 + jobs2 26/26, gender 34/34,
  wave3_cast_stock 40/0 and wave4_cast 28/0 — both
  were RED (3 and 2 failures) on the lane's pre-fix
  baseline run and went green on the fixed defaults,
  the independent corroboration. dial_sheet 168/180
  → 169/180 (JOBS_DIALS snapshot closed; no new
  failures; the remaining 11 are the pre-existing
  unsheeted Wave B/C registry backlog). Disclosed in
  the receipt: tools/witness_test.mjs scene geometry
  was itself old-frame (Dusty at 100 px = "just
  past" the old 90 px radius) — restated ×4,
  authored metres preserved, commented in-file (the
  witness system's own suite, not a cast/dialogue
  file); DIAL-SHEET.md sheet maintenance (snapshot
  re-captured for WITNESS_DIALS, Dials and
  JOBS_DIALS — the jobs lane had left
  "pixelsPerMeter":8 in the snapshot — + human rows
  incl. the stale TRANSIT_CONFIG row). Named
  remainder for the traffic estate (not touched —
  its file): v1-entities.js lines 210/236, the
  no-governor fallback aggroRadiusPx: 150 still
  mirrors lawBands level 1's old value; factions.js
  delivers the fixed 600 whenever the governor path
  runs. Sleep dials classified DESIGN, with the
  ambiguity stated plainly: authored pre-rescale,
  but they're dealt-simulation constants (230 px/h
  is a walking speed at no frame) and the
  sleep-projection lane proved the system's designed
  outcomes in the current frame with these values
  (652 digs/3,600 nights; both suites re-run green).
  A future lane wanting the ≈12 m authored reading
  must re-derive the exposure calibration, not
  silently ×4. Everything else swept (full table in
  the receipt): map/transit/port/density/waterfront/
  sewers/washrooms/topo read the one scale
  correctly; streetlife was provably converted at
  integration; teamjerks/bathhouse carry a literal
  pixelsPerMeter: 32 — right value, recorded as a
  doctrine nit for their lanes; speeds, body-scale
  reaches, UI/minigame px vocabularies classified
  DESIGN with per-row evidence. Pre-existing, not
  this lane's: credits_test crashes at import in
  start-screen.js:124 (DOM stub; that file imports
  nothing the lane touched — the P0 lane's surface).
  TEST-VERIFIED in-tree, NOT deployed — the live
  bundle still serves the old-frame witness/aggro
  values until an integration lane ships the tree.
- A1 BYSTANDER ANCHOR DONE 2026-11-24 (receipts/
  A1-ANCHOR.md): DIAGNOSED, FIXED, TEST-VERIFIED
  in-tree, NOT deployed. What the named numbers
  actually were: the V13 receipt's "dealt ~200,629
  vs the stall's ~153,310" — 200,629 px is the
  distance from the wave3 test's stale old-frame
  stall literal (4694, 2714, still at HEAD in the
  cast lane's file) to dealt buyer-1 at (153310,
  137492); 153,310 is buyer-1's x. Underneath it sat
  a real client-side divergence of the same class,
  measured headless: census record stall
  (npc-routines.json, the point dealStallCrowds deals
  the bystanders around): (153438, 137316); runtime
  jam stall (economy.js: Map.stallAnchor +
  STALL_X/Y_OFFSET): (153306.9, 137416.6) — 165.2 px
  = 5.16 m apart. The cast stood around one point;
  the stall the player serves at stood 5.16 m away.
  Which was true — the record. Three independent
  proofs: (1) the record's stallSource documents the
  old construction measured at (4694, 2714) on the
  shipped old map, converted exactly at the rescale;
  (2) record − Map.stallAnchor = (+175.1, −134.6) ≈
  the old offsets (44, −34) × 4 = (+176, −136),
  residual ≤1.4 px of reprojection rounding; (3) the
  record's queue geometry (−128, +176, spacing 100)
  is economy.js's queue constants (−32, +44, 25) × 4
  exactly. The named place is Pigeon Park — the
  dealing stall, off the Carrall × Hastings ground
  point; map.js had already restated the base in
  metres (PIGEON_PARK_BASE) — only economy.js's
  offsets were never converted. The fix (economy.js
  only, module-private constants, only uses are the
  stall + queue in that file): the five constants
  restated in metres off Map.pixelsPerMeter — stall
  (5.5 m, −4.25 m) → (176, −136); queue (−4 m,
  5.5 m, spacing 3.125 m) → (−128, 176, 100),
  byte-identical to the record's dealt geometry.
  Proof: after the fix the runtime stall sits 1.66 px
  (5 cm) from the record anchor; all 5 dealt
  bystanders within the restated witness range (max
  656 px ≤ 1040 px). wave3_cast_stock_test (the
  encounter's suite): 40/40 — run with the cast
  lane's in-flight restated file, untouched by this
  lane. Boot OK, economy_core 71/71, dealing 47/47,
  dealing_crime 31/31, dealing_supply 54/54.
  Disclosed, not smoothed: witness_test had 2
  failures (noise-radius) in a suite that never
  imports economy.js — witness.js/dials.js carried
  other lanes' uncommitted edits (the DEAD-FRAME
  SWEEP's fixes, above); integration_closure_test
  crashed at start-screen dismissal (root.setAttribute
  is not a function) — reproduced identically with
  HEAD's economy.js swapped in, so pre-existing in
  the P0/start-screen lane's surface, not this
  change. Flagged remainder in the receipt:
  STALL_INTERACT_RADIUS = 88 is the same old-frame
  class (11 m then, 2.75 m now) but a gameplay
  radius, not an anchor — left untouched by this
  lane, named for the economy estate (closed by the
  STALL-RADIUS entry below).
- STALL_INTERACT_RADIUS DONE 2026-11-24 (receipts/
  STALL-RADIUS.md): the defect —
  STALL_INTERACT_RADIUS = 88 in
  client/js/systems/economy.js, the gate inside
  isNearStall(player) that decides whether the
  interact press serves the stall's first waiting
  buyer (economy.js update loop; main.js reads the
  same gate). Authored as 11 m at the old 8 px/m
  frame, it had shrunk to 2.75 m at the shipped
  32 px/m — closer than the queue's own head, which
  stands 5.5 m south of the stall. Grep-verified:
  the constant is referenced nowhere outside
  economy.js. The fix (smallest targeted change, A1
  style): Math.round(11 * Map.pixelsPerMeter) =
  352 px = 11 m, with the restatement comment block
  in the same voice as the A1 fix. The A1 lane's
  restated stall/queue constants were not touched;
  no second scale constant introduced. Proof — dealt
  scenario added to tools/dealing_test.mjs (new
  section, 8 checks, through the real Economy.update()
  path: seeded rng, clean-settling checker, interact
  press the only stubbed edge, stall pinned at
  (20000, 20000)): player at exactly 352 px (the
  authored 11 m edge) → isNearStall true, press
  serves the first waiting buyer (served receipted);
  player at 353 px → out of reach, no serve fires;
  player at 200 px (6.25 m) → serves — the band the
  stale 88 px radius refused outright (both scenario
  distances exceed 88, so the section fails against
  the old constant by construction). Suites (baseline
  all-green before the edit, re-run after): dealing
  55/55 (47 baseline + 8 new), economy_core 71/71,
  dealing_crime 31/31, dealing_supply 54/54,
  wave3_cast_stock 40/40, boot BOOT OK. No existing
  test pinned the old radius, so no expectation
  needed restating — the new scenario is the pin.
  The receipt states the honest note on intent: no
  record speaks to this radius directly — 11 m is
  the value the constant held at its authored frame,
  preserved rather than re-tuned. TEST-VERIFIED
  in-tree, NOT deployed.
- HELIJET HUNT DONE 2026-11-24 (receipts/
  HELIJET-HUNT.md): SPLIT result. (1) Helijet base:
  FOUND and placed. The estate absence the WO-2
  receipt recorded is real (re-confirmed), so the
  hunt went to the web leg and found the published
  source: Nav Canada's Canada Flight Supplement,
  entry BCCBC7 — Vancouver / Harbour (Public)
  Heliport, read in full. REF N49 17 13 W123 06 22 →
  49.2869444, −123.1061111, elev 2 ft, operator
  Pacific Heliport Services (Helijet's subsidiary —
  this IS the Helijet base; its site gives 455 West
  Waterfront Road, matching the Port Authority's
  ramp project). Corroborated by Wikipedia's Lower
  Mainland list citing the same CFS entry. The point
  projects with the waterfront module's own formula
  (re-proven against the Waterfront Station anchor)
  to world (148349, 117752) — water in three
  independent answers (waterfront waterline, PORT_GEO
  water rect, HRDEM grid reading 0.1 m through the
  game's own heightAtLatLon), intersecting zero
  PORT_GEO land footprints. Deliverables (new files
  only; waterfront.js untouched):
  client/data/helijet.json — the published point +
  full CFS heli data; the deck extent (100×50 m from
  the CFS FATO dimensions) and the shore corridor to
  the module waterline are labelled derived in the
  data itself — only the point is published.
  helijet_test 28/28 ALL PASS (waterfront 32/32 and
  boot still green). (2) Coal Harbour shoreline:
  UNKNOWN stands — the deliverable is the search
  receipt: every leg recorded (ledger — only
  hex-substring false positives; Drive name-field
  over 97,132 rows — 0 heliport/shoreline hits, the
  only OSM files are Salt Spring Island; estate
  ripgrep — prose mentions only, harbour-green-geo
  has park points, no shoreline; City of Vancouver
  Open Data — no shoreline dataset, floodplain only)
  and the one real in-estate candidate, the HRDEM
  elevation grid, tested and REJECTED on evidence:
  it's a smoothed 20 m DTM whose near-shore values
  are a ramp (berths read ~4 m, station 11 m, Victory
  Square 9.6 vs published 18.8) and whose 0.5
  m-threshold boundary flickers across a ~300 m noise
  band hundreds of metres from the feed-verified
  waterline — a polyline from it would be a threshold
  choice dressed as geometry. What unblocks it is
  named: an OSM extract (Geofabrik BC .pbf or an
  Overpass pull of the coastline way) landed in the
  estate (closed by the SHORE-PULL entry below).
  TEST-VERIFIED (headless), NOT wired — waterfront.js
  untouched; integration applies the data. Named
  remainders for integration: wire helijet.json and
  flip waterfront.json's meta helijet note (still
  reads UNKNOWN there — WO-2's file, not edited).
- SHORE-PULL DONE 2026-11-24 (receipts/SHORE-PULL.md):
  FOUND and landed. Overpass is reachable from this
  VM — slowly, and only via overpass-api.de with a
  real User-Agent. Attempt record (all in the
  receipt): status endpoint 406 without UA / empty
  with UA; kumi.systems 502; nchc/private.coffee/
  openstreetmap.ru dead air through the proxy; the
  interpreter probe answered in ~41 s (9 coastline
  ways in the Coal Harbour bbox); the first
  full-frame POST hit the server's capacity wall
  (502 "all query workers are busy"). Split the bbox
  (49.24–49.32, −123.17–−123.02) at lon −123.095 and
  pulled under a retry loop: west succeeded attempt 2
  (191,545 B), east attempt 1 (119,001 B). The VM
  write quirk was handled as prescribed — curl to
  stdout, separate write step, every file
  size-checked and JSON-parsed before use (final
  data file 203,793 B, not the 0-byte lie). Raw pulls
  + merge generator preserved at
  ~/workspace/skidz-shore-scratch/. Delivered:
  client/data/coal-harbour-shore.json — 80 OSM
  natural=coastline ways, 4,071 points, geometry
  verbatim (no smoothing/clipping/hand edits; whole
  ways carried past bbox edges where they cross),
  each polyline with its OSM way id, provenance in
  meta: Overpass source, retrieval date 2026-11-24,
  OSM base timestamps 2026-11-24T10:05:32Z/10:06:36Z,
  ODbL attribution, the exact query. shore_test
  14/14 ALL PASS (waterfront 32/32 and boot still
  green): formula re-proven on Waterfront Station
  (135202, 122231); all 2,684 in-window points
  project inside the compiled world; the 4 Coal
  Harbour span ways project fully inside (227/227).
  THE HONEST HEADLINE: the game's flat waterline is
  94–578 m off the true OSM shore. The real line does
  join at Cambie's longitude, but the game's anchors
  are well inland of the true shore: the real shore
  crosses lon −123.10984 at lat 49.28673 — PORT_GEO's
  flat waterline (49.28430) passes 220.3 m south of
  the real line at the join; the 'derived' Granville
  foot (−123.12072, 49.28610) sits 432.9 m from the
  real shoreline (true shore at that longitude: lat
  49.29017); east of Cambie the flat port line
  deviates 94–359 m at sampled in-world longitudes.
  Test tolerances state these gaps (250 m / 500 m)
  rather than pretending the anchors were accurate.
  TEST-VERIFIED (headless), NOT wired — waterfront.js
  untouched; the correction is data awaiting
  integration. Named remainders for integration:
  apply the real line to WATERLINE/PORT_GEO and
  re-derive the heliport's 294.4 m "offshore" figure
  (measured against the flat line) against the true
  shore (both tabulated by the WATERLINE-CORRECTION
  entry below).
- WATERLINE RECONCILIATION TABLE DONE 2026-11-24
  (receipts/WATERLINE-CORRECTION.md): the correction
  exists as DATA, TEST-VERIFIED in-tree; NOTHING was
  applied — waterfront.js, port.js and helijet.json
  untouched (the test asserts the premise —
  PORT_DIALS.shoreLat still the flat 49.28430 — as
  one of its checks). New files only:
  client/data/waterline-correction.json +
  tools/waterline_correction_test.mjs — 29/29 ALL
  PASS, every number recomputed from the three
  source files; waterfront 32/32, shore 14/14,
  helijet 28/28, boot OK. Generator preserved at
  ~/workspace/skidz-waterline-scratch/
  build_correction.mjs. Two measures, defined in the
  data and receipt: deviationM = vertical separation
  at the longitude (crossing nearest the game line,
  SHORE-PULL's method); perpendicularM = shortest
  distance to the true shore (SHORE-PULL's headline
  measure). The table reconciles with SHORE-PULL
  exactly — Cambie perpendicular 220.3 m, Granville
  foot 432.9 m — while the vertical separations there
  are 270.4 m / 453.2 m. (1) True-shore polyline: the
  continuous south shore, Granville foot (−123.12072)
  → PORT_GEO east edge (−123.075), 254 points at full
  OSM source precision in chain walk order (7 ways;
  only the two span endpoints interpolated and
  marked). Its own crossings reproduce the table
  within 0.2 m. Not carried, named in the data: the
  detached island shore just west of the span (ways
  592834005 + 592834004 — Deadman's Island by
  position), disconnected from the mainland chain.
  (2) Deviation table: 26 longitudes — true shore
  north of the game line at 22/22 sampled longitudes
  across the extension (vertical +98.6…+484.5 m) and
  67/70 across the port band (−59.4…+577.7 m). (3)
  Heliport — the 294.4 m figure does NOT survive the
  true shore: REF point stands 48.4 m perpendicular /
  53.2 m vertical off the true shore, water side —
  under a quarter of the recorded figure. The deck
  stands: all four corners water under both lines,
  but the SE corner is only 7.6 m from the true
  shore. The corridor crosses land, stated plainly:
  25.9 m over water from the deck's south edge to the
  true shore, then 243.5 m over land to the flat line
  it was drawn to (true crossing at corridor
  longitude: y 119381 vs the recorded toWaterlineY
  127172). (4) Anchor flips — 8 of 20 checked:
  Waterfront NB berth (83.9 m from shore), SB berth
  (76.5 m) and the SeaBus shape start (47.5 m) are
  game-water → true land (the GTFS points stand at
  the terminal, inland of the OSM water's edge); the
  station apron's whole rect is true land (north edge
  74 m from shore — its pier claim holds only against
  the game's line); Lonsdale station, both berths and
  the apron flip to land (11–49 m from the line — the
  uncompiled-far-shore simplification made precise),
  while the shape's Lonsdale end point does not flip
  (water under both, 3.1 m off the shore). No flip:
  the station point, all four WATERLINE vertices (all
  land-side of the true shore, 84–433 m — the game's
  line is an inland line), promenade/Crab Park/yard/
  dock. PORT_GEO.water is recorded as a band finding
  (southern band is true land at 67/70 port
  longitudes), not a corner flip. One process note
  (in the receipt): the first assembly sorted the
  clipped chain by longitude, which welded a phantom
  chord to a detached fragment and produced a false
  1,065.8 m deviation at the Granville foot — caught
  against SHORE-PULL's published crossings, rebuilt
  in walk order with the full-pull crossing method;
  final chain-vs-table disagreement 0.1–0.2 m.
  TEST-VERIFIED in-tree, NOT deployed — the game's
  flat waterline stands 94–578 m off the true OSM
  shore and this correction is data awaiting
  integration.
- PARK REGISTER GAP HUNT DONE 2026-11-24 (receipts/
  PARKS-GAP.md): register shape, as found (corrects
  the lane brief's premise) — there is no
  client/data/parks.json or client/js/systems/
  parks.js. The register is client/js/parks.js,
  export PARKS — 11 entries, not 12 (oppenheimer,
  pigeon, crab, thornton, andy-livingstone,
  victory-square, maclean, strathcona, sun-yat-sen,
  stanley-park, trillium-north; BLOOD_ALLEY is a
  separate export, not a park). Entries carry real
  lat/lon bounds, projected by map.js through
  DTES_DATA.meta (32 px/m, origin 49.320/−123.170).
  GAPS FOUND: TWO real in-frame parks, both in the
  patch — client/data/parks-gap.json: (1) Harbour
  Green Park (harbour-green) — point (−123.121779,
  49.289337), 1199 W Cordova St, from
  ~/workspace/coal-harbour-cute-city/
  harbour-green-geo.json feature harbour_green
  (mirrored in the gis geo file); its washroom was
  already dealt in-game as WO-15 #24 with no parkId
  — the washroom was in, the park wasn't. (2) Coal
  Harbour Park (coal-harbour) — point (−123.125019,
  49.289966), 323 Jervis St, same source file,
  feature coal_harbour_park. The source's seawall
  line runs from this point through Harbour Green's
  — two distinct parks ~400 m apart, not one park
  under two names. Honest boundary, in the data
  itself: no estate source holds surveyed bounds for
  either park — only the points, at park-level
  precision; the patch carries bounds: null with the
  UNKNOWN stated rather than padding a rect from the
  point. Both points project onto real ground
  (non-solid, elevation 10.5/10.4 m, offset 0),
  outside every registered park's bounds. Audit of
  the other sources (all in the receipt): the OSM
  extract covers only the DTES slice and has zero
  park tagging (leisure census: stadium ×2; the
  MacLean way is untagged with its nodes absent);
  world.json and dtes-places yield only parking false
  positives (Impark, WestPark, "Sparkle");
  washrooms.json references exactly the 11 registered
  parkIds plus the gap-exposing Harbour Green entry.
  A name census for 13 other real in-frame parks
  (Cathedral Square, David Lam, Nelson, Vanier,
  Creekside, etc.) across the repo + gis inventory
  returned zero hits — no estate source carries them,
  so they're not in the patch (absence of source
  recorded, not absence of parks). Maple Tree Square
  examined and excluded (already a dealt place in
  dtes-places, not a Park Board park); Devonian
  Harbour ground is already covered by the register's
  Stanley Park bounds. parks_gap_test 49/49 PASS
  (frame match, projection, real ground, no id/name/
  bounds duplication, provenance + precision carried,
  parking-disguise guard); boot OK. TEST-VERIFIED
  in-tree, NOT wired, NOT deployed. What integration
  owes on merge (named in the receipt): set washroom
  #24's parkId to harbour-green (closed by the WO-15
  addendum-2 entry below), deal a washroom for Coal
  Harbour Park (washrooms §B canon — also closed
  below), and supply art/render extent for both.
- WO-15 ADDENDUM — WASHROOM #24 HARBOUR GREEN DONE
  2026-11-24 (receipts/WO15-WASHROOMS.md, addendum
  appended; the original claims were not rewritten):
  one real site inside the world frame was missed by
  the original 23 — a public washroom "within Harbour
  Green Park" (Coal Harbour), recorded as a typed
  feature in ~/workspace/gis/cute-city-geospatial/
  city/cute-city-geo.json (feature washrooms, access
  PUBLIC, source harbour-green-geo.json). It is not a
  City of Vancouver washrooms dataset, so the
  receipt's provenance claim stands as written.
  Entry #24 harbour-green-park in
  client/data/washrooms.json: kind park, access
  public. Provenance states the precision honestly:
  anchor.precision "park-level" plus source text
  naming the geospatial graph and saying outright the
  anchor is the park's graph point, not a surveyed
  fixture location. Re-anchored with the WO-15
  generator's own spiral walk — the anchor itself
  stands on open ground, so the dealt point is the
  anchor: offset 0 m, world px (111969, 109229),
  HRDEM elevation 10.5 m. No parkId at the time —
  Harbour Green was not in the parks.js register, so
  none was claimed (superseded by addendum 2 below,
  on the PARKS-GAP authority). washrooms_test section
  G: exactly 24 entries; #24 exists, is public,
  stands on legal ground (non-solid on the collision
  grid — no footprint, no water — and above the
  inlet), provenance names the graph and states
  park-level precision, a stranger can use it. Full
  suite 225 checks, 0 failures (210 baseline + 15
  new). Boot OK. TEST-VERIFIED in-tree, NOT wired
  into main.js, NOT deployed.
- WO-15 ADDENDUM 2 — WASHROOM #25 COAL HARBOUR PARK
  + #24's parkId DONE 2026-11-24 (receipts/
  WO15-WASHROOMS.md, Addendum 2 appended; no earlier
  claim rewritten): entry #25 coal-harbour-park in
  client/data/washrooms.json: kind park, access
  public, parkId "coal-harbour", fixtures 2. Anchor
  (49.289966, −123.125019) from client/data/
  parks-gap.json (feature coal_harbour_park,
  harbour-green-geo.json). Provenance states
  park-level precision in both anchor.precision and
  the source text (also noting the feature's own
  stated precision, "published place result") — the
  anchor is the park's graph point, not a surveyed
  fixture location. Dealt point resolved with the
  WO-15 generator's spiral walk (preserved at
  ~/workspace/skidz-wo15-scratch/
  resolve_coal_harbour.mjs): the anchor stands on
  open ground, so the dealt point is the anchor —
  offset 0 m, world px (104445, 106988),
  byte-identical to the parks-gap patch's stored
  point, HRDEM elevation 10.4 m. Same file: washroom
  #24 harbour-green-park gains "parkId":
  "harbour-green" (the PARKS-GAP integration item;
  the patch's id is the authority). Nothing else in
  the entry changed. washrooms_test: 247 checks, 0
  failures (was 225); boot OK. New §H: exactly 25
  entries; #25 exists/public/on legal ground
  (non-solid, above the inlet)/provenance names
  parks-gap + harbour-green-geo.json with park-level
  precision/a stranger can use it; every parks-gap
  park has its washroom. §G gains the #24 parkId ===
  'harbour-green' assertion (its old exact-24 count
  moved to §H as 25). One design point recorded:
  setting parkIds forced a test-semantics decision —
  §A previously asserted every parkId resolves in
  client/js/parks.js PARKS, but both gap parks live
  only in the signed gap patch, whose bounds are
  honestly null (UNKNOWN); §A now resolves parkIds
  against the register PLUS the gap patch — register
  parks keep the inside-bounds proof, gap-patch
  washrooms are instead proven at the park's graph
  point (≤60 m). The register merge itself (patch →
  parks.js, art + render extent) remains
  integration's, exactly as PARKS-GAP left it.
  TEST-VERIFIED in-tree, NOT wired, NOT deployed.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24: closure
  pass 1 (commit 9324c8c) signed FACTORY-QUEUE.md
  before commit (key d452a6b7bdefd1ac, sha256
  f54be8b8…) but left FACTORY-QUEUE.md.sig — the
  sidecar — modified in the working tree,
  unstaged: that pass's brief said stage the queue
  file by name alone, and it followed the brief
  literally. Recorded here so the loose end is on
  the books, not silent. THIS pass (closure pass 2)
  signs the updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 3 SCOPE NOTE
  2026-11-24: this pass records the MAX-push
  completions not yet on the books — aggro fallback
  through census determinism, below. Two items in
  the same range were already entered in closure
  pass 2's range and are NOT duplicated here:
  STALL_INTERACT_RADIUS (receipts/STALL-RADIUS.md,
  commit 02e3844) and WATERLINE RECONCILIATION
  TABLE (receipts/WATERLINE-CORRECTION.md, commit
  a9abe9a) — see their entries above. Boundaries
  stand as each receipt states them: TEST-VERIFIED
  in-tree is not deployed, and no entry below
  promotes a boundary its receipt did not.
- AGGRO FALLBACK DONE 2026-11-24 (receipts/
  AGGRO-FALLBACK.md): v1-entities.js's no-governor
  patrol-pressure record carried aggroRadiusPx: 150
  as a literal in two places — lawBands level 1's
  value at the dead 8 px/m frame. The DEAD-FRAME
  SWEEP restated the bands to 600/880/1200 at
  32 px/m and the governor path delivers 600, so
  with no governor present patrols aggroed inside
  4.7 m while the governed game aggroed at
  18.75 m: the same street, two different police,
  chosen by whether a governor object happened to
  exist. Fix (v1-entities.js only, fallback only):
  one noGovernorPressure() derivation reading
  Dials.get().factions.lawBands level 1 at both
  sites; the identity blend is untouched (level 1,
  suspicionFloor 0, patrolSpeedScale 1, law null,
  source 'no-governor') — the band supplies only
  the observe distance it always mirrored,
  deliberately NOT its floor/scale (10 / 0.8).
  New pin suite tools/aggro_fallback_test.mjs
  12/12: §B fallback === level-1 band ===
  Factions.patrolPressure at LAW 0 === 600; §C
  drift-proof — the band retuned to a 777 sentinel
  via Dials.set, a fresh (cache-busted) module
  instance's fallback follows it, and the governor
  path follows the same retune. Negative proof:
  with 150 spliced back into the helper, the pin
  fails exactly 4 checks, each naming the
  divergence. Neighbours at baseline parity
  (spawn_traffic 52/52, stale_traffic 10/10,
  live_defects 16/16, dial 47/47, factions PASS,
  dial_sheet 169/180 = the sweep's named
  pre-existing backlog, boot OK). Commit 77a6eee.
  TEST-VERIFIED in-tree, NOT deployed — rides the
  next integration.
- SCALE CONSTANTS DONE 2026-11-24 (receipts/
  SCALE-CONSTANTS.md): the DEAD-FRAME SWEEP's
  doctrine nit closed — teamjerks.js
  TEAMJERKS_DIALS.pixelsPerMeter and bathhouse.js
  BATHHOUSE_DIALS.pixelsPerMeter carried the RIGHT
  value (32) as literal second constants; both
  defaults now read DTES_DATA.meta.pixelsPerMeter,
  the jobs.js shape (dtes-places.js is pure data
  with no imports — no cycle). No field names
  changed; no consumer edited. Overridability
  proven by probe: Main Event crew, day 3, hour
  21 — default dials deal 7 bodies out to 1738 px
  (cap 55 m × 32); a host dials object with
  pixelsPerMeter: 16 deals the same 7 out to
  869 px (cap 55 × 16) — the override wins,
  exactly halved. Scale pin added as the first
  check in each suite, the jobs_test shape (the
  pin's teeth are source identity: the moment
  DTES_DATA.meta moves, a literal fails while the
  read follows): teamjerks 31/31, bathhouse 59
  checks 0 failures, boot OK — value-identical at
  the current frame, as designed. Named remainder,
  observed not touched: bathhouse_test's own
  fixture literal (const PPM = 32) is test
  geometry restating the frame, not a module dial.
  Commit 17569d4. TEST-VERIFIED in-tree, NOT
  deployed (neither module is wired into the live
  tree yet).
- DIAL-SHEET BACKLOG DONE 2026-11-24 (receipts/
  DIAL-SHEET-BACKLOG.md): the eight Wave B/C
  registries the sweep left unsheeted —
  WATERFRONT_DIALS (WO-2), TRAIN_DIALS (WO-6),
  LONSDALE_DIALS (WO-7), GENDER_DIALS (WO-12),
  TEAMJERKS_DIALS (WO-13), BATHHOUSE_DIALS
  (WO-13b), SEWER_DIALS (WO-14), WASHROOM_DIALS
  (WO-15) — are sheeted + doored. Dial-sheet
  machinery only: no system file touched, no dial
  value changed. docs/DIAL-SHEET.md Addendum v15
  (a faithful section per registry, values read
  from the modules' own source) + the snapshot
  re-captured over all 61 names with credits.js
  canonical() — the diff is exactly +8 lines,
  every pre-existing line byte-identical.
  credits.js door gains the eight imports +
  entries by object identity. dial_sheet_test
  counts flipped 52 → 60 (tree + door static);
  the gap expectation stays [] — the closure
  assertion outright. dial_sheet_test FULLY GREEN
  188/188 (baseline 169/180 — the sweep's 11
  failures closed); boot OK; dialogue_ui 39/39.
  credits_test fails IDENTICALLY to baseline —
  the start-screen.js:124 import crash (its
  harness stub lacks classList; the P0 lane's
  surface) — so its new door assertions were
  verified standalone instead (sorted key list
  matches exactly, 61 keys incl. systems; all
  eight entries object-identical to their
  modules' exports). Four systems checked and NOT
  sheetable, named for their owning lanes (closed
  by the REGISTRY EXPORTS + SHEET THE FOUR entries
  below): pigs.js, dial.js, furniture.js and
  spritegen.js export no const matching the tree
  scan's contract — authored data and tables, no
  dial registry. Commit 58aca7f. TEST-VERIFIED
  in-tree, NOT deployed.
- REGISTRY EXPORTS DONE 2026-11-24 (receipts/
  REGISTRY-EXPORTS.md): the four unsheetable
  systems grow a *DIALS const, each holding its
  system's existing values BY REFERENCE — no
  copied literals, no behaviour change, no
  consumer edited, no field name changed.
  PIGS_DIALS: roster: PIGS + authorityStates /
  authorityTransitions + harasserStates /
  harasserTransitions — the very objects the step
  functions walk (the module's parameters are the
  roster and the two behaviour machines; there
  are no loose tuning numbers). DIAL_DIALS:
  levels: LEVELS (the loaded array dialLevel()
  resolves from) + neutralLevel: NEUTRAL_DIAL_ID
  + baseRates from client/data/dial.json.
  FURNITURE_DIALS: rules / dealRules / types, the
  data file's own tables — the anchors stay out
  (placement data, not dials). SPRITEGEN_DIALS:
  all eight composition tables (builds, skinTones,
  layerTable, articles, cell, detailCell,
  sheetDirs, composeOrder). Each registry
  Object.freeze'd like its siblings. Identity
  asserted three ways: a pin in each system's own
  suite (pigs §5, dial §F, furniture §F,
  spritegen §8); a standalone strict-identity
  probe through the modules' own APIs (all four
  plain-data clean — canonical sizes PIGS 5108,
  DIAL 4005, FURNITURE 3326, SPRITEGEN 1373
  chars, so the follow-on lane can snapshot them
  with canonical()); and the suites before →
  after (pigs 28/0 → 29/0, dial 47/0 → 50/0,
  furniture 44/0 → 46/0, spritegen 50/0 → 51/0,
  boot OK). THE DESIGNED BELL: dial_sheet went
  red on exactly these four — 189/196 (tree 64
  found vs 60 expected, the four "sheet names"
  checks, snapshot 61 vs 65, door gap naming
  DIAL_DIALS / FURNITURE_DIALS / PIGS_DIALS /
  SPRITEGEN_DIALS) — the test's own documented
  design, and the follow-on lane's exact work
  order (closed by SHEET THE FOUR below). This
  lane did NOT touch credits.js or
  docs/DIAL-SHEET.md. Commit 2b19d65.
  TEST-VERIFIED in-tree, NOT deployed.
- CAST TESTS v13 DONE 2026-11-24 (receipts/
  CAST-TESTS-V13.md): the wave3/wave4 cast suites
  restated to the life-size frame, TEST-SIDE ONLY
  — no client code, no data files, no other tests
  touched; file ownership was the two test files.
  Every restated expectation is DERIVED from the
  data/converter, not a new magic number:
  FRAME_SCALE = GameMap.pixelsPerMeter / 8 = 4.
  wave3_cast_stock_test 40/40 (was 10 failures):
  STALL now read from ROUTINES.stallCrowds[0]
  (the test's old-frame literal stood ~200,629 px
  from the dealt bystanders); the queue check
  derived from the record's own queue {count, dx,
  dy, spacing}; witness range =
  WITNESS_DIALS.visionRangePx × FRAME_SCALE
  (1040 px); the grandmother pair derived from
  the record's ±919 offsets off the benches_south
  centroid (the A4 check NAME restated to say what
  it now measures — the only name changed).
  E3/E4 had two stacked causes: the picked pair
  (d = 212 px) sits beyond the visibility-scaled
  vision range at the player's standing-still
  exposure (260 × (0.35 + 0.65 × 0.55) ≈ 184 px),
  and under the suite's async pump() the act's
  perception never landed at all — the test now
  steps the scene's 220-frame observation window
  by hand off the RAF queue at the loop's own
  16.7 ms cadence, reason recorded at the site;
  assertions unchanged. wave4_cast_test 28/28
  (was 9 failures): tribe flag positions derived
  from npc-routines.json (record offsets off zone
  centroids); the hearer scenes (B3, C1/C2, D1/D2)
  now stage the speaker at a hearer's own post —
  rock stands ~330 px from its centroid and the
  shipped earshot (GOOF_EARSHOT_PX = 180 px ≈
  5.6 m) cannot reach it from there; E2 failed
  only cumulatively and passes once staging is
  fixed. DISCLOSED CONFIGURATION, plainly: the
  wave3 unit witness scenes construct the witness
  system through its own designed dials parameter
  with WITNESS_DIALS restated × FRAME_SCALE,
  because the shipped defaults are old-frame px
  (vision 260 px = 8.1 m at this frame) while the
  cast is dealt at converted geometry — on shipped
  defaults the stall-cast scene cannot be seen by
  the cast it names. The loop-level checks (C1/C4)
  construct nothing: they run the shipped defaults
  in the real loop and pass on them. Two
  client-side items flagged for their owners, NOT
  fixed by this lane: (1) shipped WITNESS_DIALS
  defaults are old-frame px; (2) GOOF_EARSHOT_PX
  (client/js/main.js) is the authored loud-noise
  radius unconverted. The §C census caveat this
  receipt recorded (a cold-boot probe sees a
  leaner census than the suite's live census) is
  resolved by the CENSUS DETERMINISM entry below.
  Commit 20c6a91 (ledger 18290). TEST-VERIFIED
  in-tree, NOT deployed.
- RFC-004 CITY RECORDS DONE 2026-11-24 (receipts/
  RFC004-CITY-RECORDS.md): subproject 001–020
  (Geography and world compiler) DISCHARGED IN
  FULL — its §1 final item built: City of
  Vancouver published records as world-compiler
  input (the register read from §1's six items in
  RFC order, audited against receipts first; the
  other five were already discharged by WO-2,
  WO-3, WO-7, WO-1, WO-15 and the park register).
  client/data/city-records.json: the City's
  records VERBATIM, clipped to the shipped frame
  (lon [−123.170, −123.075], lat [49.269, 49.320])
  and projected with the world's one projection —
  fetched live from the opendata.vancouver.ca
  explore API v2.1, retrieved 2026-11-24, Open
  Government Licence — City of Vancouver;
  generator preserved in scratch.
  client/js/systems/cityrecords.js: the reader
  surface in the washrooms.js idiom; unknown kinds
  read null, never a forked guess.
  tools/city_records_test.mjs 23/23 — every
  projection, clip and match classification
  recomputed from washrooms.json + furniture.json
  + DTES_DATA.meta; neighbours unregressed
  (washrooms 247/247, waterline_correction 29/29,
  boot OK). THE RECONCILIATION (the point of the
  input): washrooms 161 citywide → 59 in frame —
  13 within 150 m of a dealt WO-15 site, 46 GAPS
  (real City washrooms the game never dealt:
  Stanley Park fieldhouses, West End APTs, the
  Coopers' Park Portland Loo, downtown APTs at
  Powell & Main, Robson & Granville…), and 7 dealt
  public sites with NO City counterpart, including
  BOTH underground washrooms — the City dataset
  carries no underground entries, so the RFC's
  underground pair remains canon-sourced; that
  asymmetry is pinned by test, not just noted.
  Drinking fountains: 106 City points in frame vs
  WO-16's 8 OSM anchors (6 City / 5 furniture
  points match within 25 m) — the City's amenity
  record is an order of magnitude denser than the
  dealt furniture. Bike racks: the City dataset
  publishes NO coordinates at all (0 of 1,731
  records carry geometry) — recorded in the data
  as an address-side inventory with the finding
  stated, NOT smoothed into a fake zero-coverage
  claim; WO-16's 177 OSM anchors remain the only
  rack coordinates in the estate. Honest edges:
  match is a nearest-site candidate filter, not
  identity (two tolerance-limit pairings named in
  the receipt and left as the data reports them);
  City points are NOT dealt to open ground — a
  City point can stand inside a footprint, the
  dealt site remains the playable one; one City
  record's own location text disagrees with its
  coordinates and is carried verbatim, flagged.
  Owed to integration: deal the 46 washroom gaps +
  the fountain field as playable sites and wire
  cityrecords.js into the compiler path — until
  then this is an input layer with a proven
  reconciliation, not playable content. Commit
  425d7d1. TEST-VERIFIED in-tree, NOT wired, NOT
  deployed.
- SHEET THE FOUR DONE 2026-11-24 (receipts/
  SHEET-THE-FOUR.md): REGISTRY EXPORTS' follow-on
  executed in the DIAL-SHEET-BACKLOG lane's shape
  — dial-sheet machinery only, no system file
  touched, no dial value changed. docs/DIAL-SHEET
  .md Addendum v16: a faithful section per
  registry (the Canonical line of each section is
  the snapshot's own canonical string, filled
  mechanically — the four sizes match the
  REGISTRY-EXPORTS probe exactly: PIGS 5108, DIAL
  4005, FURNITURE 3326, SPRITEGEN 1373 chars) +
  the snapshot re-captured with credits.js
  canonical() over the committed tree (the walk is
  git ls-files). credits.js door: four imports +
  four entries by object identity (pigs, dial,
  furniture, spritegen). dial_sheet counts
  flipped; credits_test door key list superseded
  in place + one identity assertion per new key.
  PLUS A FIFTH, disclosed scope growth:
  CITY_RECORD_DIALS (systems/cityrecords.js) was
  a sibling lane's uncommitted module at this
  lane's baseline; mid-pass it committed
  (425d7d1) unsheeted and undoored, and the bell
  named it in this pass's own runs (tree 65,
  snapshot short one name, door gap
  missing=CITY_RECORD_DIALS). Its registry is two
  reconciliation tolerances (washroomMatchM 150,
  amenityMatchM 25) mirroring city-records.json's
  own tolerances block. Leaving it red would have
  failed this brief's own prove-bar and handed a
  red test forward for the sake of a count written
  before the module landed — so the same pass
  sheeted + doored it too, disclosed in the
  receipt, Addendum v16, the test header and the
  credits comments: snapshot +5 lines total (+4
  the brief's four, +1 the fifth), every
  pre-existing line byte-identical; counts 60 →
  65 (tree) and 60 → 65 (door); door key
  cityRecords. dial_sheet_test FULLY GREEN
  203/203 (baseline at lane start 190/198; tree
  65, snapshot 66/66 values equal, door 65 static
  + systems, gap []); boot OK; dialogue_ui 39/39.
  credits_test fails IDENTICALLY to its
  pre-existing baseline (start-screen.js:124
  import crash, the P0 lane's surface) — its new
  assertions verified standalone (66 keys incl.
  systems; all five new door entries
  object-identical to their modules' exports).
  65 registries now sheeted + doored. Commit
  abe15cc. TEST-VERIFIED in-tree, NOT deployed.
- RFC-004 ART 021 — HARBOUR LIGHT DONE 2026-11-24
  (receipts/RFC004-ART-021.md): subproject 021–040
  (Bespoke architectural art), first order taken
  from it. THE AUDIT (recomputed from the shipped
  geometry): 353 named polygons in
  client/js/dtes-geometry.js; WO-4's own eight
  named buildings ALL already carry art
  (WO34-ART / WO34-REGEN), and 348 named polygons
  had none. Order of taking, defined not vibes:
  WO-4's list first in WO-4's order, then its tail
  ("every other named building the map carries")
  in RFC-004 §6 slice order — distance of the
  polygon centre from the Main × Hastings anchor
  (162586, 137111); 312 Main excluded wherever it
  falls (WO-4 assigns the cop shop to WO-9; it
  falls at 131 m — not first in any case). First
  unbuilt: The Salvation Army — Harbour Light, OSM
  way 299339678, 119 E Cordova St, centre 8 m from
  the anchor — closer than any other undressed
  named building on the map. BUILT:
  client/assets/buildings/harbour-light.png —
  2993×2561 opaque RGB, sha256 5690f153…,
  EXACTLY 2× its draw rect (1497×1280: footprint
  bounds 1497×1230 + heightPx 50 under the WO34
  replication) + one registry entry
  [299339678, 'harbour-light'] in
  client/js/building-art.js — registration IS the
  placement (assets.js loads every BUILDING_ART
  entry, map.js draws it; the integration/bundle
  lane ships it). Portrayed straight from the real
  building's identity (four-to-six-storey brick
  institutional block, Salvation Army shield +
  HARBOUR LIGHT sign over a recessed central
  entrance, Canadian flag on the roof pole — a
  neighbourhood landmark, no satire aimed at the
  people it serves). Production per WO34-REGEN
  discipline: generated style-stack master
  (1408×1584, preserved in scratch) composited to
  the exact target with NATIVE PIXELS ONLY, zero
  resampling — window-bay unit repeats in the
  upper band (the front goes 6 bays → 15; the real
  frontage is 46.8 m, ~3.1 m per bay), storefront
  repeats in the ground band balanced so the
  shield and sign stay aligned, the row-2 floor
  unit repeated ×3 plus one spandrel strip at the
  course line for height. DISCLOSED ARTIFACTS:
  build 1's sign-board filler slices repeated
  lettering fragments as white strokes flanking
  HARBOUR LIGHT, and its spandrel strip read as
  blind keystones — both caught by the lane's own
  visual inspection and FIXED in build 2 (every
  ground-band slice sourced from board-free
  columns; the shipped board and lettering are
  the master's own, untouched). Remaining,
  recorded not retouched: a shallow cap course
  from the strip's lower edge above the shield
  floor's lintels (reads as a stone cap moulding
  course at native res), and the side wall's floor
  bands jog at the filler strip (a sliver the
  renderer's silhouette clip mostly trims).
  Proof: tools/rfc004_art021_test.mjs 15/15
  (audit invariants, name match, exact 2× size,
  full PNG decode, 81.9% painted / 6.2% warm);
  wo34_art_test 41/41 with expectations superseded
  in place per the file's convention (registry
  7 → 8, EXPECTED_NAMES gains Harbour Light —
  disclosed in the receipt, not smoothed); boot
  OK. Next in slice order: Maple Hotel (way
  299338913, 53 m) — closed by the ART 022 entry
  below. Commit 8377fc9. TEST-VERIFIED at the
  data level + the lane's visual inspection of
  the full portrait and native-res seam crops;
  in-browser appearance NOT claimed (that proof
  belongs to the playtest/bundle pipeline). NOT
  deployed; nothing deleted, no other asset
  modified.
- RFC-004 041 — HARBOUR GREEN SURVEYED BOUNDS
  DONE 2026-11-24 (receipts/RFC004-041.md):
  subproject 041–060 (Parks and illustrations),
  order 041 — the register materialized from the
  park register's own unfinished business, in the
  order the receipts queue it: 041 Harbour Green
  survey → 042 Coal Harbour survey → 043–055 the
  thirteen source-less in-frame parks, one survey
  + register-entry order each, in PARKS-GAP census
  order (Cathedral Square, Devonian Harbour,
  Nelson Park, Barclay Heritage Square, Sunset
  Beach, Alexandra Park, Morton Park, David Lam
  Park, George Wainborn Park, Emery Barnes Park,
  Coopers' Park, Creekside Park, Vanier Park) →
  056 Stanley Park reachable ground (a
  world-origin move; explicitly NOT self-contained
  — integration/world lane, no register lane can
  take it) → 057–060 diorama detail passes for the
  vertical-slice parks (Oppenheimer, Pigeon, Andy
  Livingstone, Thornton). 044's lane owes a
  reconciliation: PARKS-GAP recorded Devonian
  Harbour's ground as covered by Stanley Park's
  register bbox. PARKS-GAP left Harbour Green at
  bounds: null (UNKNOWN — no estate source held
  property lines); it now has REAL bounds.
  client/data/park-survey.json (format
  skidz-park-survey/1): Harbour Green Park's
  boundary as OpenStreetMap way 37057434
  (leisure=park, wikidata Q22596778), 31 vertices,
  closed, carried VERBATIM (ODbL; retrieved
  2026-11-24), plus the City of Vancouver parks
  record parkid 21 (1199 W Cordova St, 3.1 ha)
  verbatim as the independent cross-check (Open
  Government Licence — City of Vancouver).
  Generator preserved in scratch. Bounds = the
  surveyed polygon's OWN bbox (lonW −123.1238371,
  lonE −123.1187192, latS 49.2891511, latN
  49.2912320), in exact PARKS field shape — not a
  rect padded out from the gap point. Projected
  rect 11883 × 7412 px, fully inside the world
  frame, intersecting none of the 11 registered
  parks. Containment proven by ray-cast,
  recomputed in the test: the PARKS-GAP point and
  washroom #24's anchor (the same point; its
  parkId is already harbour-green) both sit
  inside the polygon. client/js/systems/
  parksurvey.js: the reader surface in the
  washrooms/cityrecords idiom (surveyedPark /
  registerEntry / parkPolygon / surveySummary;
  unsurveyed ids read null); deliberately NO
  *DIALS export — the module holds no dials, so
  dial_sheet stays green untouched.
  tools/park_survey_test.mjs 27/27, every bound,
  area and containment claim recomputed from the
  shipped polygon + estate sources; neighbours
  unregressed (parks_gap 49/49, washrooms 247/247,
  city_records 23/23, dial_sheet 203/203, boot
  OK). HONEST EDGES: the OSM polygon measures
  23,545 m² vs the City's published 31,000 m²
  (ratio 0.76) — BOTH figures ship side by side,
  the test asserts only magnitude agreement
  (ratio in [0.5, 1.5]), and the lane does not
  adjudicate between its sources. The City
  dataset publishes no polygon; its googlemapdest
  point is carried verbatim as a routing
  destination, never dressed as a boundary or a
  centroid. "Surveyed" means real boundary
  geometry from a named source — not a legal
  survey. This order is bounds, not illustration.
  The gap file stands as the historical record;
  this survey supersedes its boundsState for
  harbour-green and says so rather than editing
  the audit. Owed to integration: merge
  registerEntry('harbour-green') into PARKS and
  register park:harbour-green art (bespoke
  illustration or labelled fallback); the true
  polygon ships for any renderer that wants the
  outline over the bbox. Commit 5ade405.
  TEST-VERIFIED in-tree, NOT wired, NOT deployed.
- RFC-004 042 — COAL HARBOUR PARK SURVEYED BOUNDS
  DONE 2026-11-24 (receipts/RFC004-042.md): order
  042, the second PARKS-GAP entry, in 041's exact
  shape. EXISTENCE CHECK FIRST (this order's
  first job): 041's scratch probe died on
  Overpass 502s (server at capacity, three
  attempts), so the way's existence was
  unconfirmed; retried with the shore-pull
  discipline (overpass-api.de, real User-Agent,
  retry with patience — the successful run itself
  absorbed two 502s first): OpenStreetMap way
  120629480 EXISTS (leisure=park, name "Coal
  Harbour Park"), 25 vertices, closed. The City
  parks dataset holds exactly one record for the
  name (parkid 13). No fallback source was
  needed; nothing was invented. Probe + generator
  preserved in scratch. client/data/park-survey
  .json: second entry appended in the 041 format;
  the harbour-green entry is BYTE-IDENTICAL to
  041's (verified against the pre-042 copy in
  scratch). The boundary is carried verbatim
  (ODbL; retrieved 2026-11-24) with the City
  record verbatim as cross-check. Bounds = the
  polygon's own bbox (lonW −123.1258903, lonE
  −123.1238565, latS 49.2895299, latN 49.2904688)
  in the PARKS field shape; projected rect
  x 102422, y 105197, 4722 × 3345 px — fully
  inside the frame, intersecting none of the 11
  registered parks nor Harbour Green's surveyed
  bounds (the two parks are distinct ground on
  one seawall). Containment proven by ray-cast:
  the PARKS-GAP point and washroom #25's anchor
  (the same point; parkId already coal-harbour)
  both inside the polygon. parksurvey.js surface
  unchanged (header extended to state both
  orders); still deliberately NO *DIALS export.
  tools/park_survey_test.mjs extended to a
  per-entry recomputation over both parks: 56/56
  (was 27/27); neighbours unregressed (parks_gap
  49/49, washrooms 247/247, city_records 23/23,
  dial_sheet 203/203, boot OK). HONEST EDGES:
  area — OSM polygon 9,228 m² vs City 0.95 ha
  (9,500 m²), ratio 0.97, the sources nearly agree
  (unlike Harbour Green's 0.76); both figures ship
  side by side per 041's rule, test asserts only
  magnitude agreement, no adjudication. ADDRESS
  DIVERGENCE on record: the gap patch gives 323
  Jervis St; the City record (parkid 13) gives
  480 Broughton Street — the park sits between
  the two; the entry keeps the gap patch's, the
  City's is carried verbatim with the divergence
  stated, neither smoothed into the other. The
  City record's washrooms flag for parkid 13 is
  "N", yet washroom #25 stands dealt in this park
  on the estate geo source — recorded plainly,
  not adjudicated. City googlemapdest carried
  verbatim as a routing destination, never a
  boundary. "Surveyed" = real boundary geometry
  from a named source, not a legal survey. This
  order is bounds, not illustration. Owed to
  integration: merge registerEntry('coal-harbour')
  into PARKS + register park:coal-harbour art
  (bespoke or labelled fallback). Next: 043
  Cathedral Square, first of the thirteen
  source-less parks. Commit 5e823ae.
  TEST-VERIFIED in-tree, NOT wired, NOT deployed.
- RFC-004 ART 022 — MAPLE HOTEL DONE 2026-11-24
  (receipts/RFC004-ART-022.md): subproject
  021–040, second advance. Maple Hotel, OSM way
  299338913, 177 E Hastings St — centre 53 m from
  Main & Hastings, the next unbuilt entry in
  ART-021's §6 slice order (Dawson Building, way
  295876029 at 80 m, follows it). BUILT:
  client/assets/buildings/maple-hotel.png —
  611×2492 opaque RGB, sha256 b3089060…,
  EXACTLY 2× its draw rect (306×1246: footprint
  bounds 306×1212 + heightPx 34 under the WO34
  replication — the narrow-tall carnegie-portico
  shape) + one registry entry
  [299338913, 'maple-hotel'] in
  client/js/building-art.js — registration is the
  placement. Portrayed straight from the real
  building's identity (web-grounded: the 1912
  Edwardian brick hotel by Parr & Fee, opened as
  Hotel Maple, later the Washington, Maple again
  since the 2013–14 SRO Renewal Initiative;
  PHS-run, 81 units): three-bay red-brick block,
  stone lintels/sills and string courses, dentil
  cornice, MAPLE HOTEL marquee over the recessed
  entrance, "177 EAST HASTINGS ST. VANCOUVER"
  painted over the door — a neighbourhood
  landmark, no satire aimed at the people it
  houses. Production: generated style-stack
  master (800×3200, preserved in scratch)
  composited with NATIVE PIXELS ONLY, zero
  resampling. Where ART-021 EXTENDED a smaller
  master, this master was larger in both
  dimensions, so the surgery was removal at
  architectural seams: width 645 → 611 by a crop
  falling entirely in the dark return wall
  (42 → 8 px; the front face kept whole — no
  pier, cornice or marquee letterform cut);
  height 2832 → 2492 by removing one whole floor
  unit at the sill-course seam (rows 1162–1490 —
  the window above the cut keeps a sill band, the
  join invisible at native resolution), 9
  machine-verified plain-brick rows above the
  marquee, and a 3-row bottom-edge crop. A first
  brick-strip draft caught the sill course's pale
  rows and was REJECTED by the build script's own
  plainness assertion — disclosed in the receipt,
  along with the thinner return wall (the width
  cut, taken deliberately in the shadow zone).
  Proof: tools/rfc004_art022_test.mjs 15/15
  (audit invariants recomputed — 353 named
  polygons, exactly 6 dressed; name match; exact
  2× size; full decode; 88.8% painted / 9.0%
  lit-window warm); ART-021 suite 15/15 and WO34
  suite 45/45 with expectations superseded in
  place per convention (dressed count 5 → 6,
  registry 8 → 9, ART-021's unregistered-building
  example moved to United Rooms — all disclosed);
  boot OK. Visual self-inspection: full portrait
  + native-resolution crops of both seams — both
  joins invisible, marquee lettering crisp. Next
  in slice order: United Rooms (OSM way
  299346078), 62 m from Main & Hastings. Commit
  2547d4b. TEST-VERIFIED at the data level + the
  lane's visual inspection; in-browser appearance
  NOT claimed. NOT deployed; nothing deleted, no
  other asset modified.
- CENSUS DETERMINISM DONE 2026-11-24 (receipts/
  CENSUS-DETERMINISM.md): the CAST-TESTS-V13 §C
  caveat diagnosed (re-dispatch — the first lane
  died in a runtime restart; its one durable
  thing, the experiment probe, was preserved in
  scratch and used as-is). VERDICT: neither a
  defect nor designed history-dependence — the
  census is a deterministic pure function of the
  deal; the apparent history-dependence was a
  concurrent dial change landing mid-diagnosis.
  THE TRACE: the wave4 suite's census() is
  Entities.populationBodies() (v1-entities.js);
  its grandmother and tribe layers are RE-DEALT
  FROM SCRATCH on every updatePopulation() from
  npc.js's pure deal functions ("same minute in →
  same court out"). Grep-verified: zero
  Math.random in npc.js, v1-entities.js,
  v1-corners.js, density.js; the dealt layers'
  only time input is minuteOfDay. The spawner
  layer is likewise a pure function of (zone,
  hour, minuteOfDay, weather, calendar date)
  behind a signature cache — an unchanged deal is
  a no-op, never a re-roll. The only non-minute
  inputs are designed and are NOT run history:
  player position gates the spawner radius
  (CENSUS_RADIUS_PX = 6000 — a
  measurement-position input, controlled in every
  probe by reading the census from the benches
  centroid), and the real calendar date feeds
  density's cheque-day factor for the spawner
  layer only. THE PURE DEAL at 20:30 (minute
  1230) is exactly what the cold probe saw: ONE
  grandmother, grandmothers-benches:
  benches_south:1 at (160707, 137400) — the
  record's evening window (17:00–21:00) deals
  count 1 ("the thinning is the data's, not a
  roll") — plus downs at (161146, 137400) and
  (162106, 137400); nearest grandmother–down pair
  439 px. The probe was measuring the true and
  only census. THREE HISTORIES, ONE CENSUS
  (the shipped loop booted each way, census read
  from the benches centroid at 20:30): cold
  (boot 23:50 → jump to 20:30, no play), warm
  (boot 23:50 → wave4 §B court audience + goof
  replayed → jump), direct (boot straight at
  20:30, a different weekday) — ALL BYTE-IDENTICAL:
  dealt-layer sha256 57edae87…, full census
  20208bfb…, 98 bodies. WHAT ACTUALLY DIFFERED
  WAS THE YARDSTICK: probe-w4c.mjs is timestamped
  2026-11-24 09:33 UTC and ran against pre-sweep
  dials (WITNESS_DIALS.noiseRadiusPx.loud = 180;
  439 > 2 × 180, so "unstageable" was CORRECT
  arithmetic for the tree it measured). The
  DEAD-FRAME SWEEP (commit 1aa75a7, 10:14:51 UTC)
  restated loud to 720 — its authored 22.5 m at
  32 px/m. The suite's green runs are logged
  10:38 / 10:58 UTC — post-sweep, where the
  midpoint seat (219.5 px per hearer) stages
  honestly on the IDENTICAL census. The cast
  receipt's "presents it in sequence" phrasing
  misattributes a dial's history to the census.
  LESSON RECORDED: when a probe and a suite
  disagree on geometry, check git log on the
  dial's file for a concurrent restatement before
  concluding statefulness. THE PIN:
  tools/wave4_census_determinism_test.mjs
  constructs all three histories explicitly in
  child processes and asserts census byte-identity
  (dealt layer and full), the grandmother/down
  rows equal to the pure deals at minute 1230,
  and the §C staging property against the LIVE
  WITNESS_DIALS-derived earshot — 6 checks, 0
  failures. Wave4 suite re-run this lane: 28/28.
  No client code changed — none was needed.
  HONEST BOUNDARY: the full-hash equality is
  same-day evidence (the spawner density factor
  legitimately reads the calendar, so a cross-day
  full-census difference would be designed
  calendar dependence, not history); the
  dealt-layer assertions are date-free and
  load-bearing. Commit 65b9392. TEST-VERIFIED
  in-tree, NOT deployed.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 3): this pass signs the updated
  file and commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 4 SCOPE NOTE
  2026-11-24: this pass records the MAX-push
  completions not yet on the books — ART-023
  through ART-025, surveys 043 through 048, and
  the CONSOLIDATION-60 regression, below. One
  item in the same range is NOT duplicated
  here: CENSUS DETERMINISM (receipts/
  CENSUS-DETERMINISM.md, commit 65b9392) was
  already entered in closure pass 3 — see its
  entry above. Boundaries stand as each receipt
  states them: TEST-VERIFIED in-tree is not
  deployed, and no entry below promotes a
  boundary its receipt did not.
- RFC-004 ART 023 — UNITED ROOMS DONE 2026-11-24
  (receipts/RFC004-ART-023.md): subproject
  021–040 (Bespoke architectural art), third
  advance. United Rooms, OSM way 299346078,
  139 E Cordova St — centre 62 m from the
  Main & Hastings anchor, the next unbuilt
  entry in ART-021's §6 slice order. BUILT:
  client/assets/buildings/united-rooms.png —
  527×2410 opaque RGB, sha256 2e7d9b80…,
  EXACTLY 2× its draw rect (263×1205: footprint
  bounds 263×1171 + heightPx 34 under the WO34
  replication) + one registry entry
  [299346078, 'united-rooms'] in
  client/js/building-art.js — registration IS
  the placement. Portrayed straight from the
  real building's identity (web-grounded:
  Canadian Register of Historic Places — built
  c.1912 as the Harbour Rooms, renamed United
  Rooms sometime 1925–1950; four-storey brick,
  rooms upstairs, cafe on the ground floor,
  still SRO housing today, 44 units): white
  glazed brick, continuous piers with
  decorative brick spandrels, moulded glazed
  terra-cotta stringcourses in Greek-inspired
  patterns, sash windows with divided upper
  panes in two symmetrical columns — the
  heritage statement's own front; the later
  ground floor (black terrazzo tile, large
  single-pane windows, utilitarian door) kept
  as built. Production per WO34-REGEN
  discipline: TWO generated masters preserved
  in scratch, the choice disclosed — master 1
  (1120×2240, a faithful front at 1:2 aspect)
  REJECTED on inspection (reaching 527×2410
  from it would cut window columns at both
  frame edges or add a fifth floor the real
  building does not have); master 2 (800×3200,
  the game frame's own 1:4, the heritage
  statement's two symmetrical columns)
  composited with NATIVE PIXELS ONLY, zero
  resampling, ART-022's removal shape: width
  654 → 527 by a straight crop centred on the
  building's own axis — the entire cut falls in
  the plain white-brick outer piers (64 px off
  the left, 63 off the right; both window
  columns, the central pier, every arch, sill
  and spandrel whole); height 2962 → 2410 by
  removing one whole floor unit (rows
  942–1489, bright brick to bright brick under
  the spandrels, every remaining window keeping
  its arch band, sill and spandrel) + 5
  plain-brick rows machine-verified plain
  before the cut (0 terra-cotta, 0 lit amber
  across the band). The master drew five
  levels; the real building is four storeys, so
  the portrait lands at the real count — three
  window rows over the ground floor, the same
  correction ART-022 made. DISCLOSED ARTIFACTS:
  the middle row's right window has a solid
  boarded lower sash — the master's own
  drawing, kept (reads as a covered window,
  which on a working SRO is the block's truth);
  the parapet's crest row touches the
  portrait's top edge (the building's own
  crown, not surround); light green weathering
  streaks on the white brick are the master's,
  kept — they sit where the real front's
  staining sits. The floor-unit seam and the
  brick-strip seam are both invisible at native
  resolution. Proof: tools/rfc004_art023_test
  .mjs 15/15 (audit invariants recomputed —
  WO-4's eight all resolve, 353 named polygons,
  exactly 7 dressed; name match; exact 2×; full
  decode; 68.4% painted / 8.7% lit-window warm
  — the painted share runs lower than its two
  siblings because this front's tall ground
  floor is black terrazzo and dark storefront
  glass, which the painted test counts as
  surround-dark; it is the building's own face,
  not a frame); ART-021 15/15, ART-022 15/15,
  WO34 49/49 with expectations superseded in
  place per convention (dressed count 6 → 7,
  registry 9 → 10, EXPECTED_NAMES gains United
  Rooms, the unregistered/next-unbuilt examples
  moved to the Dawson Building — disclosed in
  the receipt, not smoothed); boot OK. Next in
  slice order: Dawson Building (way 295876029,
  80 m) — closed by the ART 024 entry below.
  Commit a60c123. TEST-VERIFIED at the data
  level + the lane's visual inspection of the
  full portrait and native-resolution seam
  crops; in-browser appearance NOT claimed.
  NOT deployed; nothing deleted, no other asset
  modified.

- RFC-004 ART 024 — DAWSON BUILDING DONE
  2026-11-24 (receipts/RFC004-ART-024.md):
  subproject 021–040, fourth advance. Dawson
  Building, OSM way 295876029, 375 Main St —
  centre 80 m from the anchor, the next unbuilt
  entry in the slice order; its art rect is the
  WIDE shape, a first for this subproject.
  BUILT: client/assets/buildings/
  dawson-building.png — 2470×1367 opaque RGB,
  sha256 b6b48965…, EXACTLY 2× its draw rect
  (1235×684: footprint bounds 1235×634 +
  heightPx 50 under the WO34 replication) + one
  registry entry [295876029, 'dawson-building']
  in client/js/building-art.js — registration
  IS the placement. Portrayed straight from
  the real building's identity (web-grounded:
  Canadian Register of Historic Places — the
  Dawson Building, also the Ford Building /
  G.W. Dawson Building, on the NW corner of
  Main and Hastings, designed and built
  1911–1912 by architect Bedford Davidson for
  George W. Dawson; an eight-storey masonry
  block, a large example of Chicago-style
  Edwardian commercial development: gridded
  façade with two light wells on the Hastings
  façade (sandstone balustrades), overhanging
  cornice with dentils, corbelling over the
  window openings, ground-floor retail built
  right to the lot line — the Owl Drug Company
  occupied the corner storefront at 199 E
  Hastings from 1912 until very recently;
  converted 1984 to social housing, which it
  remains). Production: one generated master
  (1920×1280, preserved in scratch) composited
  with NATIVE PIXELS ONLY, zero resampling —
  ART-021's EXTENSION shape (the master smaller
  than the target in both dimensions): width
  1752 → 2470 (+718), building cols [80, 1832),
  by window-bay unit repeats, each unit cut at
  pier midpoints (build-script asserted: both
  edge columns plain brick, each unit carries
  exactly one window span) and inserted beside
  its source, running the full height at the
  same columns in every band so the light wells
  stay vertical — left mass +240, centre mass
  +237, right mass +193; each light well
  widened +24 by a repeat of its own recess
  strip (asserted dark, warm-free, bright-
  free). The front goes from 12 bays to 18 —
  the shipped footprint is the whole
  Main-to-Hastings block parcel, ~38.6 m of
  frontage. The OWL DRUGS sign (cols ~1563+) is
  crossed by no cut and is the master's own,
  untouched. Height 1206 → 1367 (+161) by one
  whole floor unit (rows 260–421) inserted
  between floors 2 and 3 — plain brick to plain
  brick at both seams, no glass cut (build-
  script asserted). The master drew six window
  rows; the real Dawson Building is eight
  storeys, so the portrait lands at the real
  count — seven window rows over the ground
  floor, the same correction ART-022/023 made
  in the opposite direction. DISCLOSED
  ARTIFACTS: the inserted bay units are
  pixel-identical to their source bays,
  lit-window patterns included — the ART-021
  repeat class; on this building's strict
  Chicago-style grid the repetition reads as
  the front's own regularity, and no seam is
  visible at any of the six copy/source
  boundaries. Left unit B carries the left
  mass's shaded edge pier (the master's own
  side-wall shading next to light well 1), so a
  shaded pier stands mid-mass as well as at the
  well — at native resolution it reads as a
  pilaster shadow; recorded, not retouched.
  Left unit A's ground-band slice carries the
  right jamb of the left storefront door;
  duplicated, it reads as a dark recessed pier
  between two shop windows. Both floor-unit
  seams invisible at native resolution; the
  cornice dentil rhythm crosses the insert
  seams without a visible jog. Proof:
  tools/rfc004_art024_test.mjs 15/15 (audit
  invariants recomputed — 353 named polygons,
  exactly 8 dressed; name match; exact 2×; full
  decode; 83.6% painted / 14.3% lit-window
  warm); ART-021 15/15, ART-022 15/15, ART-023
  15/15, WO34 53/53 with expectations
  superseded in place per convention (dressed
  count 7 → 8, registry 10 → 11, EXPECTED_NAMES
  gains the Dawson Building, the sibling
  suites' unregistered examples moved to
  Jubilee Rooms); boot OK. Next in slice order:
  Jubilee Rooms (way 295880553, 97 m) — closed
  by the ART 025 entry below. Commit 20a6889.
  TEST-VERIFIED at the data level + the lane's
  visual inspection of the full portrait and
  native-resolution seam, ground, sign and
  cornice crops; in-browser appearance NOT
  claimed. NOT deployed; nothing deleted, no
  other asset modified.
- RFC-004 ART 025 — JUBILEE ROOMS DONE
  2026-11-24 (receipts/RFC004-ART-025.md):
  subproject 021–040, fifth advance — built by
  a COMPLETION lane after the first ART-025
  lane died without landing anything. Jubilee
  Rooms, OSM way 295880553, 235 Main St —
  centre 97 m from the anchor, the next unbuilt
  entry in the slice order; its art rect is the
  flattest shape this subproject has taken.
  BUILT: client/assets/buildings/
  jubilee-rooms.png — 2383×621 opaque RGB,
  sha256 9d66cd5b…, EXACTLY 2× its draw rect
  (1191×310: footprint bounds 1191×260 +
  heightPx 50 under the WO34 replication) + one
  registry entry [295880553, 'jubilee-rooms']
  in client/js/building-art.js — registration
  IS the placement. Portrayed straight from
  the real building's identity (the OSM way's
  own tags name it: 235 Main Street,
  building:levels 4, operator RainCity
  Housing): the Jubilee Rooms is TWO combined
  four-storey SRO hotels at 233/235 and 237/239
  Main Street, 80 rooms; the Province purchased
  both in 2018 for $12.5 million to house
  residents of the closing Regent Hotel (BC Gov
  News 2018MAH0076-001246; RainCity's program
  page and the City's Non-Market Housing
  Inventory agree), and RainCity reopened them
  in August 2018 as supportive housing with
  24/7 staffing. The portrait shows the two
  halves' slightly different brick tones
  meeting at the centre seam, three rows of
  small sash windows over a ground floor of
  storefronts, one entrance under a small
  JUBILEE ROOMS sign. THE NAME COLLISION, on
  record: HistoricPlaces.ca's F. Morgan
  Building (242 East Hastings, built 1910)
  lists "Jubilee Rooms" among its other names
  (New Asia Rooms, Morgan Hotel, Vernon Rooms)
  — a DIFFERENT building (three storeys, glazed
  white brick, bull-nosed corner), NOT way
  295880553. The completion lane's first job
  was an audit of the dead lane's scratch, and
  its verdict stands in the receipt: the first
  lane's five generated masters ALL portray the
  F. Morgan Building — "F. MORGAN BUILDING"
  across the frieze, its documented ground-
  floor trades (pool hall, café, barber shop,
  tobacconist) and, in master2, its three
  storeys. The first lane grounded "Jubilee
  Rooms" to the heritage register's alternate
  name and built the wrong building. The
  masters are preserved in scratch untouched
  (nothing deleted); they are evidence, not
  material. This lane generated fresh: its
  first fresh master carried the right identity
  but mirrored itself (two JUBILEE ROOMS signs,
  two entrances, two 233/235 number sets) and
  was rejected on inspection; the second
  (master-fresh2.png, 2736×912, preserved in
  scratch with the build script) drew one
  continuous building as a low panoramic strip
  and is the master composited here, with
  NATIVE PIXELS ONLY, zero resampling: the
  generator had clipped a partial window bay at
  each end of the façade, so the crop (cols
  529–2283 of the building's 455–2313) starts
  and ends at pier midpoints, both partial bays
  excluded; width 1754 → 2383 (+629) by two
  full-height pier-to-pier segment repeats
  inserted at their own right edges (S1
  [988, 1236] +248, S2 [1715, 2096] +381 —
  neither crosses the two-building seam at col
  1361, the sign, or the door; S2's right edge
  joins mid-glass through a uniform storefront
  panel, asserted frame-free, so that panel
  reads as one wider storefront) — the front
  goes from 15 upper windows per row to 20, and
  the two halves no longer read as equal
  parcels though the seam and brick-tone change
  still mark the join of the two real
  buildings; height 412 → 512 (+100) by
  plain-brick strip repeats in the two
  spandrels (strip rows ×5 in each, brick-to-
  brick at every seam, build-script asserted
  ≥0.946 plain brick across the full widened
  width) — the master's four storeys stay four,
  the deepening is spandrel brick, not a floor;
  the building is pasted bottom-aligned into
  the black surround (109 rows above the
  cornice). DISCLOSED ARTIFACTS: the two
  inserted segments are pixel-identical to
  their sources, lit-window patterns included
  (the ART-021 repeat class; no seam visible at
  any of the four joins); the spandrel strip
  repeats elongate two of the master's
  scattered brick-ornament marks into
  ladder-like patches (they read as brick
  repair patching; recorded, not retouched);
  S2's mid-glass join widens one ground-floor
  storefront panel; the right end pier is 8 px
  — the crop took the end pier near its
  midpoint to exclude the clipped partial bay,
  so the last full window stands close to the
  portrait's right edge (its frame and sill are
  whole); the master's own plain lit storefront
  panels and small sign were kept, not
  decorated away. The centre seam runs unbroken
  from cornice to storefront band; the dentil
  cornice crosses both width joins without a
  visible jog. Proof: tools/rfc004_art025_test
  .mjs 15/15 (audit invariants recomputed —
  353 named polygons, exactly 9 dressed; name
  match; exact 2×; full decode; 73.5% painted /
  6.9% lit-window warm); ART-021 15/15, ART-022
  15/15, ART-023 15/15, ART-024 15/15, WO34
  57/57 with expectations superseded in place
  per convention (dressed count 8 → 9, registry
  11 → 12, EXPECTED_NAMES gains Jubilee Rooms,
  the sibling suites' next-unbuilt examples
  moved to Sequel 138); boot OK. Next in slice
  order: Sequel 138 (OSM way 298465053, 104 m).
  Commit 3721fa7. TEST-VERIFIED at the data
  level + the lane's visual inspection of the
  full portrait and native-resolution left,
  centre, right, right-edge and spandrel crops;
  in-browser appearance NOT claimed. NOT
  deployed; nothing deleted (the rejected
  masters — the first lane's five F. Morgan
  portraits and this lane's mirrored first
  master — all remain in the scratch dir), no
  other asset modified.

- RFC-004 043 — CATHEDRAL SQUARE SURVEYED
  BOUNDS DONE 2026-11-24 (receipts/
  RFC004-043.md): subproject 041–060 (Parks and
  illustrations), order 043 — the FIRST of the
  thirteen source-less in-frame parks (orders
  043–055 in PARKS-GAP census order: Cathedral
  Square, Devonian Harbour, Nelson Park,
  Barclay Heritage Square, Sunset Beach,
  Alexandra Park, Morton Park, David Lam Park,
  George Wainborn Park, Emery Barnes Park,
  Coopers' Park, Creekside Park, Vanier Park).
  How this order differs from 041/042: those
  closed a gap patch — each park already held
  an estate point and a dealt washroom, and the
  survey's job was the missing property lines.
  Cathedral Square has NEITHER: the PARKS-GAP
  audit's name census is the only estate
  evidence for it (zero hits across every
  estate source searched — "absence of a
  source, not absence of the parks"), so this
  register entry is NEW, not a patch closure,
  and every fact in it carries its own
  provenance. EXISTENCE CHECK FIRST: probe
  preserved in scratch, run with the shore-pull
  discipline (overpass-api.de, real User-Agent,
  retry with backoff — the build run absorbed a
  502 first): OpenStreetMap way 37056022 EXISTS
  (leisure=park, name "Cathedral Square", addr
  tags 566 Richards Street), 15 vertices,
  closed. The City of Vancouver parks dataset
  holds exactly one record for the name:
  parkid 12, 0.27 ha, 566 Richards Street. No
  fallback source was needed; nothing was
  invented. client/data/park-survey.json: third
  entry appended in the 041 format; the
  harbour-green and coal-harbour entries are
  BYTE-IDENTICAL to their pre-043 state
  (verified by diff against the pre-change copy
  in scratch — the only other change is the
  purpose line's order list). The boundary is
  carried VERBATIM (ODbL; retrieved 2026-11-24)
  with the City record verbatim as the
  independent cross-check. Bounds = the
  surveyed polygon's OWN bbox (lonW
  −123.1142932, lonE −123.1131424, latS
  49.282114, latN 49.2828703), in exact PARKS
  field shape; projected rect x 129351,
  y 132265, 2672 × 2694 px — fully inside the
  world frame, intersecting none of the 11
  registered parks and none of the other
  surveyed bounds. parksurvey.js: reader
  surface unchanged (it reads the survey
  generically); header extended to state all
  three orders and the dest-point near-miss;
  still deliberately NO *DIALS export.
  tools/park_survey_test.mjs extended to a
  per-entry recomputation over all three parks:
  85/85 (was 56/56); neighbours unregressed
  (parks_gap 49/49, washrooms 247/247,
  city_records 23/23, dial_sheet 203/203, boot
  OK). THE ADDRESS AGREES: 566 Richards St —
  the City record's, corroborated exactly by
  the OSM way's own addr tags; two live
  sources, one address, no divergence to
  record. HONEST EDGES: NO CONTAINMENT CLAIM —
  THE NEAR-MISS SHIPS INSTEAD. 041/042 proved
  their gap points and washroom anchors inside
  their polygons; this order has no such
  anchors, and the one independent named point
  it does have — the City record's
  googlemapdest (−123.113877, 49.282084) —
  falls OUTSIDE the polygon: 3.3 m SOUTH of the
  southern edge, within the bbox's longitude
  span — a routing point at the Dunsmuir Street
  edge, not a point in the parcel. The data
  file records it as the outside it is
  (cityDestPointInsidePolygon: false, the
  offset carried beside it), and the test
  recomputes the offset (3.3 m) and asserts the
  flag is false — the near-miss is measured,
  never smoothed into an "inside" (the
  generator's first run hard-failed on it; the
  check was rewritten to assert the measured
  near-miss). AREA: the OSM polygon measures
  3,300 m² vs the City's published 0.27 ha
  (2,700 m²) — ratio 1.22, the polygon the
  larger (041's ran the other way); both
  figures ship side by side, the test asserts
  only magnitude agreement (ratio in
  [0.5, 1.5]), no adjudication. The City
  record's washrooms flag is "N" for parkid 12
  and no washroom stands dealt for this park —
  the two agree. The City dataset publishes no
  polygon; its googlemapdest is carried
  verbatim as a routing destination, never
  dressed as a boundary or a centroid.
  "Surveyed" = real boundary geometry from a
  named source, not a legal survey. This order
  is bounds, not illustration. Owed to
  integration: merge registerEntry
  ('cathedral-square') into PARKS and register
  park:cathedral-square art (bespoke or
  labelled fallback). Next: 044 Devonian
  Harbour Park. Commit 8cd1f93. TEST-VERIFIED
  in-tree, NOT wired, NOT deployed.
- RFC-004 044 — DEVONIAN HARBOUR PARK SURVEYED
  BOUNDS DONE 2026-11-24 (receipts/
  RFC004-044.md): order 044, the second of the
  thirteen census parks. How this order differs
  from 043: its starting evidence is TWO
  records, not one — the census names it with
  zero estate sources, AND PARKS-GAP's
  "Examined and excluded" section names it
  again, explicitly: the register's Stanley
  Park bounds geometrically cover the shore
  strip east of the park entrance where it
  sits, "so that ground is already painted as
  Stanley Park… recorded as covered-by-bounds,
  not carried." So this order carried a FLAGGED
  RECONCILIATION from the start (041's lane
  already owed it): its surveyed bounds were
  EXPECTED to trip the intersects-the-register
  check on stanley-park, and the job was to
  measure that overlap exactly and ship it —
  not to treat it as a failure, and not to
  silently exclude the park. EXISTENCE CHECK
  FIRST: OpenStreetMap way 37056115 EXISTS
  (leisure=park, name "Devonian Harbour Park",
  wikidata Q22626664), 79 vertices, closed. The
  City parks dataset holds exactly one record
  for the name: parkid 18, 4.42 ha, 1929 W
  Georgia Street. No fallback needed; nothing
  invented. client/data/park-survey.json:
  fourth entry appended (the prior three
  entries BYTE-IDENTICAL, verified against the
  pre-change copy; the only other change is the
  purpose line's order list); the boundary
  carried VERBATIM (ODbL; retrieved 2026-11-24)
  with the City record verbatim as cross-check.
  Generator preserved in scratch (its City fetch
  carries the same backoff as its Overpass
  fetch — the first 044 generator run died on a
  proxy socket close at that fetch, after
  Overpass had succeeded). Bounds = the
  polygon's own bbox (lonW −123.136572, lonE
  −123.1323407, latS 49.2927516, latN
  49.295333), in the PARKS field shape;
  projected rect x 77619, y 87870, 9825 × 9196
  px — fully inside the world frame.
  parksurvey.js surface unchanged (header
  extended to state all four orders, 044's
  inside point and its measured register
  overlap); still NO *DIALS export.
  tools/park_survey_test.mjs: per-entry
  recomputation over all four parks, with 044's
  no-collision check REPLACED by the overlap
  recomputation: 117/117 (was 85/85); neighbours
  unregressed (parks_gap 49/49, washrooms
  247/247, city_records 23/23, dial_sheet
  203/203, boot OK). THE ADDRESS rests on ONE
  source: 1929 W Georgia St is the City
  record's — the OSM way carries NO addr tags
  (leisure, name, wikidata only), so unlike 043
  there is no second source to corroborate it,
  and the data file says so. THE CITY POINT
  STANDS INSIDE: googlemapdest (−123.134654,
  49.294353) falls INSIDE the surveyed polygon
  by ray-cast, recomputed in the test — the
  mirror of 043, whose dest point fell 3.3 m
  outside; recorded as the inside it is
  (cityDestPointInsidePolygon: true). THE
  FLAGGED RECONCILIATION, MEASURED AND SHIPPED:
  the surveyed bbox intersects precisely ONE of
  the 11 registered parks' bounds —
  stanley-park, the trip PARKS-GAP predicted;
  no other register entry is touched, and none
  of the other surveyed bounds intersect this
  one. The intersection bbox is the surveyed
  bbox's whole longitude span against the
  register's latS 49.29300 up to the surveyed
  latN: intersection rect 79,739 m² of the
  surveyed bbox rect's 88,229 m² — a share of
  0.904; the test recomputes the intersection
  bbox exactly and both areas, and asserts the
  file's record agrees. THE COVERAGE IS PARTIAL
  — PARKS-GAP's prose overstates it, and the
  record says so: a southern strip of the
  surveyed bbox, from its latS 49.2927516 up to
  the register's latS 49.29300 — 27.7 m — falls
  SOUTH of Stanley Park's register bounds; the
  register covers 90.4% of this park's bbox,
  not all of it. Both figures ship in
  checks.registerOverlap. HOW THE TWO ENTRIES
  COEXIST IS INTEGRATION'S CALL — this survey
  records the geometry; it does not merge,
  shrink or subordinate either entry. AREA: the
  OSM polygon measures 43,277 m² vs the City's
  4.42 ha (44,200 m²) — ratio 0.98, the sources
  nearly agree; both ship side by side, test
  asserts only magnitude agreement. The City
  record's washrooms flag is "N" for parkid 18
  and no washroom stands dealt — the two agree.
  Owed to integration: merge registerEntry
  ('devonian-harbour') into PARKS + register
  park:devonian-harbour art, and DECIDE how
  devonian-harbour and stanley-park coexist on
  the register (90.4% of the surveyed bbox;
  27.7 m of its southern edge outside the
  register's Stanley bounds) — the survey takes
  no side. Next: 045 Nelson Park. Commit
  9701d52. TEST-VERIFIED in-tree, NOT wired,
  NOT deployed.
- RFC-004 045 — NELSON PARK SURVEYED BOUNDS
  DONE 2026-11-24 (receipts/RFC004-045.md):
  order 045, the third of the thirteen census
  parks. How this order differs from 043/044:
  each carried one surprise the record had to
  hold (043 a dest point that missed its
  polygon, 044 a register overlap the audit
  predicted); 045 carries a third kind — its
  two sources agree on the park and DISAGREE ON
  ITS SIZE, by more than any earlier order's
  did. EXISTENCE CHECK FIRST: OpenStreetMap way
  37056025 EXISTS (leisure=park, name "Nelson
  Park", wikidata Q28232802), 31 vertices,
  closed. The City parks dataset holds exactly
  one record for the name: parkid 203, 1.16 ha,
  1030 Bute Street. No fallback needed; nothing
  invented. client/data/park-survey.json: fifth
  entry appended (the prior four entries
  BYTE-IDENTICAL, verified against the
  pre-change copy; the only other change is the
  purpose line's order list); the boundary
  carried VERBATIM (ODbL; retrieved 2026-11-24)
  with the City record verbatim as cross-check.
  Generator preserved in scratch. Bounds = the
  polygon's own bbox (lonW −123.1311708, lonE
  −123.128137, latS 49.2818516, latN
  49.2838359), in the PARKS field shape;
  projected rect x 90161, y 128825, 7044 × 7069
  px — fully inside the world frame,
  intersecting none of the 11 registered parks'
  bounds (measured against the whole register,
  not assumed) and none of the other surveyed
  bounds. parksurvey.js surface unchanged
  (header extended to state all five orders and
  045's area divergence); still NO *DIALS
  export. tools/park_survey_test.mjs: per-entry
  recomputation over all five parks, with 045's
  area check proving the recorded divergence is
  the measured one: 146/146 (was 117/117);
  neighbours unregressed (parks_gap 49/49,
  washrooms 247/247, city_records 23/23,
  dial_sheet 203/203, boot OK). THE ADDRESS
  rests on ONE source: 1030 Bute St is the City
  record's — the OSM way carries NO addr tags,
  as with 044, and the data file says so. THE
  CITY POINT STANDS INSIDE: googlemapdest
  (−123.129558, 49.282855) falls INSIDE the
  surveyed polygon by ray-cast, recomputed in
  the test — the same inside 044 recorded, the
  mirror of 043's near-miss. AREA — THE
  DIVERGENCE IS THE RECORD (041's rule, both
  figures side by side): the OSM polygon
  measures 21,663 m²; the City's published
  figure is 1.16 ha (11,600 m²) — ratio 1.87,
  OUTSIDE the magnitude band (0.5–1.5) the
  other four orders' sources fell inside (041:
  0.76, 042: 0.97, 043: 1.22, 044: 0.98). Unlike
  the earlier orders, the test does NOT assert
  magnitude agreement for this entry; it
  asserts the divergence itself recomputes
  exactly (both figures, the ratio, and the
  data file's own checks.areaDivergence record
  agreeing). This lane does not adjudicate —
  it does not shrink the polygon toward the
  City figure or inflate the City figure toward
  the polygon. The City record's washrooms flag
  is "N" for parkid 203 and no washroom stands
  dealt — the two agree. Owed to integration:
  merge registerEntry('nelson-park') into PARKS
  + register park:nelson-park art, and DECIDE
  which area figure integration trusts where
  area matters (the polygon's 21,663 m² or the
  City's 11,600 m², ratio 1.87, recorded in
  checks.areaDivergence) — the survey takes no
  side. Next: 046 Barclay Heritage Square.
  Commit 2fa6dee. TEST-VERIFIED in-tree, NOT
  wired, NOT deployed.

- RFC-004 046 — BARCLAY HERITAGE SQUARE
  SURVEYED BOUNDS DONE 2026-11-24 (receipts/
  RFC004-046.md): order 046, the fourth of the
  thirteen census parks. How this order differs
  from 043/044/045: each of those carried one
  surprise; 046 carries TWO disagreements at
  once — its area sources diverge the way 045's
  did, AND its City washrooms flag disagrees
  with its dealt layer, a new kind. On one
  point 046 sides with 043 instead: its OSM way
  DOES carry addr tags, and they corroborate
  the City record's address. EXISTENCE CHECK
  FIRST: OpenStreetMap way 37056114 EXISTS
  (leisure=park, name "Barclay Heritage
  Square", addr 1433 Barclay Street, operator
  Vancouver Board of Parks and Recreation), 55
  vertices, closed (the successful probe run
  absorbed four 502s first). The City parks
  dataset holds exactly one record for the
  name: parkid 200, 0.56 ha, 1433 Barclay
  Street. No fallback needed; nothing invented.
  client/data/park-survey.json: sixth entry
  appended (the prior five entries
  BYTE-IDENTICAL, verified against the
  pre-change copy; the only other change is the
  purpose line's order list); the boundary
  carried VERBATIM (ODbL; retrieved 2026-11-24)
  with the City record verbatim as cross-check.
  Generator preserved in scratch. Bounds = the
  polygon's own bbox (lonW −123.1331401, lonE
  −123.1310819, latS 49.2865969, latN
  49.2879155), in the PARKS field shape;
  projected rect x 85588, y 114293, 4779 × 4697
  px — fully inside the world frame,
  intersecting none of the 11 registered parks'
  bounds (measured against the whole register)
  and none of the other surveyed bounds.
  parksurvey.js surface unchanged (header
  extended to state all six orders, 046's
  inside point, its area divergence and its
  washroom-flag disagreement); still NO *DIALS
  export. tools/park_survey_test.mjs: per-entry
  recomputation over all six parks, with 046's
  area check proving the recorded divergence is
  the measured one, an addr-corroboration check
  in 043's shape, and a washroom-flag check
  proving both halves of the disagreement
  recompute: 179/179 (was 146/146); neighbours
  unregressed (parks_gap 49/49, washrooms
  247/247, city_records 23/23, dial_sheet
  203/203, boot OK). THE ADDRESS IS
  CORROBORATED: 1433 Barclay St — the City
  record's, corroborated by the OSM way's own
  addr tags (addr:housenumber "1433",
  addr:street "Barclay Street"), as 043's was.
  Two sources, one address. THE CITY POINT
  STANDS INSIDE: googlemapdest (−123.132167,
  49.28718) falls INSIDE the surveyed polygon
  by ray-cast, recomputed in the test — the
  same inside 044/045 recorded, the mirror of
  043's near-miss. DIVERGENCE 1 — AREA, THE
  RECORD NOT SMOOTHED: the OSM polygon measures
  9,207 m²; the City's published figure is
  0.56 ha (5,600 m²) — ratio 1.64, outside the
  magnitude band, as 045's was. As with 045,
  the test does NOT assert magnitude agreement
  for this entry; it asserts the divergence
  itself recomputes exactly (both figures, the
  ratio, checks.areaDivergence agreeing).
  DIVERGENCE 2 — THE WASHROOM FLAG, ON RECORD,
  NOT ADJUDICATED: the City record's washrooms
  flag is "Y" for parkid 200, yet the dealt
  washroom layer (client/data/washrooms.json)
  names this park ZERO times and no dealt
  washroom anchor falls inside the surveyed
  polygon — both halves recomputed in the test
  and carried in checks.washroomFlag. The
  earlier census orders' flags ("N" for
  043/044/045) all agreed with their empty
  dealt layers; this one does not, and the
  record says so rather than smoothing either
  side. Owed to integration: merge
  registerEntry('barclay-heritage-square') into
  PARKS + register park:barclay-heritage-square
  art; DECIDE which area figure integration
  trusts where area matters (9,207 m² or
  5,600 m², ratio 1.64); and RECONCILE the
  washroom question at merge — the City record
  says this park has washrooms ("Y", parkid
  200), the dealt layer has none for it;
  whether a dealt washroom stands here is
  integration's §B call, on this entry's
  checks.washroomFlag record. Next: 047 Sunset
  Beach. Commit 3051f93. TEST-VERIFIED in-tree,
  NOT wired, NOT deployed.
- RFC-004 047 — SUNSET BEACH SURVEYED BOUNDS
  DONE 2026-11-24 (receipts/RFC004-047.md):
  order 047, the fifth of the thirteen census
  parks. How this order differs from
  043/044/045/046: every census order has
  carried a surprise, and 047 carries THREE at
  once — plus a first. Its two area sources
  AGREE (the first census park since 044 inside
  the magnitude band); its City routing point
  MISSES THE PARCEL ENTIRELY — not 043's 3.3 m
  near-miss but a quarter-kilometre, on two
  axes, landing in the neighbouring park's
  ground; its washroom disagreement is 046's
  PLUS A THIRD HALF (the City's own washroom
  dataset carries a site for this park,
  unmatched, standing inside the surveyed
  polygon); and it is the survey's first
  WATERFRONT census park, carrying a measured
  shore relation none of the others could.
  EXISTENCE CHECK FIRST, WITH A NAME WRINKLE
  THE RECORD KEEPS: the first probe found NO
  leisure=park way named "Sunset Beach" in OSM,
  and no City parks record carries that exact
  name — what "Sunset Beach" names in OSM is
  the BEACH itself, way 86340766 (natural=
  beach, surface sand, wikidata Q22445781). The
  second probe searched wider and found the
  park under the name both sources actually
  carry: OpenStreetMap way 37063035
  (leisure=park, name "Sunset Beach Park"), 54
  vertices, closed — the only leisure=park
  element bearing the Sunset name in frame. The
  City dataset holds exactly one Sunset record:
  parkid 207, "Sunset Beach Park", 3.61 ha,
  1204 Beach Avenue. No fallback source was
  needed; the name relation is recorded in the
  data file's provenance (the entry is
  sunset-beach, NAMED "Sunset Beach Park" — the
  name both sources carry; the census's shorter
  "Sunset Beach" is the beach's own OSM name),
  not smoothed into a rename, and nothing was
  invented. client/data/park-survey.json:
  seventh entry appended (the prior six entries
  BYTE-IDENTICAL, verified against the
  pre-change copy; the only other change is the
  purpose line's order list); the boundary
  carried VERBATIM (ODbL; retrieved 2026-11-24)
  with the City record verbatim as cross-check.
  Generator preserved in scratch. Bounds = the
  polygon's own bbox (lonW −123.1384217, lonE
  −123.1345431, latS 49.276026, latN
  49.2793398), in the PARKS field shape;
  projected rect x 73324, y 144841, 9006 ×
  11805 px — fully inside the world frame,
  intersecting none of the 11 registered parks'
  bounds (measured against the whole register)
  and none of the other surveyed bounds.
  parksurvey.js surface unchanged (header
  extended to state all seven orders, 047's
  name relation, area agreement, dest-point
  miss, three-half washroom disagreement and
  shore relation); still NO *DIALS export.
  tools/park_survey_test.mjs: per-entry
  recomputation over all seven parks, with 047
  taking the new anchor shape
  'city-dest-outside', its washroom check
  proving all three halves recompute (the third
  from client/data/city-records.json), and a
  shore check recomputing the coastline
  relation from client/data/
  coal-harbour-shore.json: 219/219 (was
  179/179); neighbours unregressed (parks_gap
  49/49, washrooms 247/247, city_records 23/23,
  dial_sheet 203/203, boot OK). THE ADDRESS
  rests on ONE source: 1204 Beach Ave is the
  City record's — the OSM way carries NO addr
  tags, as with 044/045, and the data file says
  so. AREA — AGREEMENT, STATED AT THE SAME
  STRENGTH AS THE DIVERGENCES WERE: the OSM
  polygon measures 39,300 m²; the City's
  published figure is 3.61 ha (36,100 m²) —
  ratio 1.09, inside the magnitude band
  (0.5–1.5). No areaDivergence record is
  carried, because there is none to carry; the
  test asserts the agreement recomputes. (041:
  0.76, 042: 0.97, 043: 1.22, 044: 0.98, 045:
  1.87 divergent, 046: 1.64 divergent.) THE
  CITY POINT MISSES THE PARCEL — ON RECORD, NO
  CONTAINMENT CLAIMED: googlemapdest
  (−123.139681, 49.281211) falls OUTSIDE the
  surveyed polygon AND outside its bounding
  box: 91.4 m west of the west edge, 208.3 m
  north of the north edge, 270.6 m from the
  nearest boundary point — and INSIDE the bbox
  of the neighbouring English Bay Beach Park
  (OSM way 37063024; the generator fetched that
  way live to prove the landing). Recorded in
  checks.cityDestPointOutside with every offset
  recomputed in the test; the point is carried
  verbatim as a routing destination, never
  dressed as a boundary or centroid, and never
  pulled toward the parcel — integration should
  not "correct" it; the record is the miss. THE
  WASHROOM DISAGREEMENT HAS THREE HALVES — ON
  RECORD, NOT ADJUDICATED: the City parks
  record flags washrooms "Y" for parkid 207;
  the dealt washroom layer names this park ZERO
  times and no dealt anchor falls inside the
  polygon (046's disagreement exactly); and the
  third half is new — the City's own washroom
  dataset, as dealt into city-records.json,
  carries a washroom site for this park,
  "Concession" (Park - Field House, −123.13795,
  49.27884) with match: null, one of that lane's
  46 unmatched City sites, and its point falls
  INSIDE the surveyed polygon. The City says
  washrooms stand here twice over; the dealt
  layer has none. All three halves are
  recomputed in the test and carried in
  checks.washroomFlag. THE TRUE SHORE RUNS
  THROUGH THE PARCEL'S EDGE — MEASURED, ON
  RECORD: against the estate's true coastline
  (client/data/coal-harbour-shore.json — the
  SHORE-PULL lane's verbatim OSM
  natural=coastline ways), the surveyed
  boundary TOUCHES the coastline (minimum
  boundary-to-coastline distance 0 m) and 31
  coastline points — all of OSM way 591277597,
  the English Bay shore — fall INSIDE the park
  polygon: the parcel's seaward edge runs along
  and across the mapped waterline, as a beach
  park's should. Recorded in
  checks.shoreRelation, recomputed in the test
  from the shipped shore file. The
  waterline-correction polyline spans only the
  Burrard Inlet south shore (lon
  −123.12072..−123.075) and does not reach
  English Bay; it says nothing here — the shore
  file does. Whether the merged register's
  ground should stop at the waterline is
  INTEGRATION'S CALL; this survey ships the
  boundary as OSM maps it. Owed to integration:
  merge registerEntry('sunset-beach') into
  PARKS + register park:sunset-beach art;
  RECONCILE the washroom question at merge (the
  City parks record "Y" + the City's washroom
  dataset's site inside the parcel vs the dealt
  layer's none — integration's §B call, on
  checks.washroomFlag); DECIDE the ground at
  the waterline (checks.shoreRelation). Next:
  048 Alexandra Park (047's second probe
  already sighted a leisure=park way named
  "Alexandra Park" in its bbox sweep — way
  117240645 — but 048 re-probes from the census
  name as every order here has). Commit
  20f4210. TEST-VERIFIED in-tree, NOT wired,
  NOT deployed.
- RFC-004 048 — ALEXANDRA PARK SURVEYED BOUNDS
  DONE 2026-11-24 (receipts/RFC004-048.md):
  order 048, the sixth of the thirteen census
  parks. How this order differs from 043–047:
  those each carried a surprise the record had
  to hold (043 a dest point that missed, 044 a
  register overlap, 045/046 area divergences,
  047 a miss, a three-half washroom
  disagreement and a shoreline running through
  the parcel); 048's record is mostly
  AGREEMENTS — and they are stated at the same
  strength as the divergences were. The one
  measured relation that is new here is a shore
  relation of the OPPOSITE SIGN to 047's: this
  Beach Ave parcel stands near the true
  coastline but does not touch it, and the
  record carries the clearance instead of
  leaving the question unasked. EXISTENCE CHECK
  FIRST: probe preserved in scratch, run with
  the shore-pull discipline — re-probed FROM
  THE CENSUS NAME, as every order here has (047
  had sighted way 117240645 in its bbox sweep;
  the sighting is confirmed as the park itself
  by the name query, not taken on the earlier
  lane's say-so): the name query returned
  exactly one leisure=park element in frame —
  OpenStreetMap way 117240645 (leisure=park,
  name "Alexandra Park"), 25 vertices, closed.
  The City parks dataset holds exactly one
  record for the name: parkid 199, 0.55 ha,
  1755 Beach Avenue. No fallback needed;
  nothing invented. client/data/park-survey
  .json: eighth entry appended (the prior seven
  entries BYTE-IDENTICAL, verified against the
  pre-change copy; the only other change is the
  purpose line's order list); the boundary
  carried VERBATIM (ODbL; retrieved 2026-11-24)
  with the City record verbatim as cross-check.
  Generator preserved in scratch. Bounds = the
  polygon's own bbox (lonW −123.1427214, lonE
  −123.1414321, latS 49.2847227, latN
  49.2861397), in the PARKS field shape;
  projected rect x 63341, y 120619, 2994 × 5048
  px — fully inside the world frame,
  intersecting none of the 11 registered parks'
  bounds (measured against the whole register)
  and none of the other surveyed bounds.
  parksurvey.js surface unchanged (header
  extended to state all eight orders, 048's
  inside point, area agreement, washroom
  agreement and shore clearance); still NO
  *DIALS export. tools/park_survey_test.mjs:
  per-entry recomputation over all eight parks,
  with 048 taking the anchor shape
  'city-dest-inside' (as 044/045/046), an
  addr-corroboration check in 043/046's shape, a
  shore-CLEARANCE recomputation (no coastline
  point inside; nearest approach 79.7 m), and a
  third-source washroom check proving no City
  washroom site names this park: 254/254 (was
  219/219); neighbours unregressed (parks_gap
  49/49, washrooms 247/247, city_records 23/23,
  dial_sheet 203/203, boot OK). THE ADDRESS IS
  CORROBORATED: 1755 Beach Ave — the City
  record's, corroborated by the OSM way's own
  addr tags (addr:housenumber "1755",
  addr:street "Beach Avenue"), as 043/046's
  were. Two sources, one address. THE CITY
  POINT STANDS INSIDE: googlemapdest
  (−123.14223, 49.28546) falls INSIDE the
  surveyed polygon by ray-cast (25.5 m from the
  nearest boundary point), recomputed in the
  test — the same inside 044/045/046 recorded,
  the mirror of 043's near-miss and 047's
  quarter-kilometre miss. AREA — AGREEMENT,
  STATED AT THE SAME STRENGTH: the OSM polygon
  measures 7,244 m²; the City's published
  figure is 0.55 ha (5,500 m²) — ratio 1.32,
  inside the magnitude band. No areaDivergence
  record is carried, because there is none to
  carry; the test asserts the agreement
  recomputes. (041: 0.76, 042: 0.97, 043: 1.22,
  044: 0.98, 045: 1.87 divergent, 046: 1.64
  divergent, 047: 1.09.) THE WASHROOM SOURCES
  AGREE — ALL THREE OF THEM: the City parks
  record flags washrooms "N" for parkid 199 (as
  043/044/045 carried); the dealt washroom
  layer names this park ZERO times and no dealt
  anchor falls inside the polygon; and the
  third half — the one that disagreed in 047 —
  agrees here too: the City's own washroom
  dataset, as dealt into city-records.json,
  carries NO washroom site for this park. No
  washroomFlag record is carried, because there
  is no disagreement to carry; all three halves
  are recomputed in the test. THE TRUE SHORE IS
  NEAR, NOT TOUCHING — MEASURED, ON RECORD:
  against the estate's true coastline, NO
  coastline point falls inside the park polygon
  and the surveyed boundary's nearest approach
  to the coastline is 79.7 m — the parcel stands
  across Beach Avenue from the English Bay
  water. 047's boundary touched the coastline
  (0 m) and held 31 of its points inside; this
  park does neither. Recorded in
  checks.shoreRelation, recomputed in the test
  from the shipped shore file. Owed to
  integration: merge registerEntry
  ('alexandra-park') into PARKS + register
  park:alexandra-park art — with NO washroom,
  area or waterline decision owed on this entry
  (all sources agree; 79.7 m clear of the
  shore). Next: 049 Morton Park, the seventh of
  the thirteen census parks. Commit ec50bb5.
  TEST-VERIFIED in-tree, NOT wired, NOT
  deployed.

- CONSOLIDATION-60 — SKIDZ FULL REGRESSION DONE
  2026-11-24 (receipts/CONSOLIDATION-60-SKIDZ
  .md): the MAX push's verification batch — a
  READ-ONLY regression lane (nothing fixed,
  nothing repaired; reds are reported, not
  touched). Every suite in tools/ — all
  *_test.mjs, all *_live_smoke.mjs, plus
  integration_acceptance.mjs and
  replay_regression.mjs — run SEQUENTIALLY with
  node, one process per suite, 600 s per-suite
  cap (replay_regression re-run at a 2400 s cap
  after hitting the 600 s cap on its first
  attempt; it completed in 1345 s). 155 SUITES:
  144 GREEN / 11 RED. HEADLINE: boot_test BOOT
  OK; dial_sheet_test 203/203, 65 registries;
  55 commits since the v13 integration commit
  99127c8 at receipt time. Suites green include
  EVERY MAX-push surface: park_survey,
  parks_gap, city_records, washrooms (247
  checks, 0 failures), waterline_correction,
  shore, aggro_fallback, census determinism
  (wave4_census_determinism), wave3/wave4 cast,
  rfc004_art021, rfc004_art022, wo34_art. THE
  TREE WAS LIVE DURING THE PASS — sibling lanes
  committed on top while suites ran (RFC-004
  045 2fa6dee, ART-024 20a6889, RFC-004 046
  3051f93 landed mid-pass); counts are as-run,
  in run order, against the tree as it stood
  when each suite started. Working tree: no
  modified tracked files; untracked = the
  P0/playtest lane's run outputs +
  traffic-probe.mjs + operator-kit/__pycache__
  (owner not identifiable from the path —
  flagged unknown). THE 11 REDS, ATTRIBUTED:
  (1) bundle_test — exit 1, 61/63: the suite
  still expects 74 DERIVED ZONES; the tree
  carries 73 (6 set + 73 derived + 184 open vs
  the expected 6 + 74 + 184; runtime derived=73,
  all=79). The derived-zone merge the V13
  integration receipt documents — dialogue_test
  WAS restated 74 → 73 there; this expectation
  was NOT. (2) credits_test — exit 1, 91
  checks, 4 wall-hash FAILs (every organelle
  hash on the wall verifies against the
  manifest; sleep: wall hash == the file on
  disk; jobs: wall hash == latest manifest hash
  AND == the file on disk — the wall's recorded
  hashes for sleep.js/jobs.js no longer match
  the manifest/disk; the files moved after the
  wall was written; reported, not adjudicated),
  then the process died at the start-screen
  surface: start-screen.js:124,
  root.classList.add on undefined (the harness
  stub lacks classList — the P0 lane's surface).
  (3–7) THE START-SCREEN DISMISS CRASH — ONE
  DEFECT, FIVE SUITES: integration_acceptance,
  integration_closure_test, respawn_body_test,
  secret_loop_test and unwired_world_loop_test
  all die at the IDENTICAL site after their
  earlier checks pass (integration_closure
  passes 16/16 of its printed checks first;
  integration_acceptance's sub-suites (a)–(e)
  and F-probe (f1) all PASS first):
  start-screen.js:108, root.setAttribute is not
  a function, at onDismiss via dismiss /
  dismissKey / onKey — the headless harness's
  dismiss path hands onDismiss a root with no
  setAttribute. This is the start-screen surface
  already flagged as the P0 LANE'S surface (with
  the credits_test :124 crash). One shared
  cause, five suite deaths — NOT a MAX-push
  regression. (8) last_remainders_test — exit 1,
  35/39, 4 failures: the bus/car DEATH-CAUSE
  chain into stain.js does not land — a real bus
  hit landed by the loop's own step deals no
  bus-kill stain across attempts; the stain's
  cause is not 'bus' (cause=undefined); the
  death screen does not speak the bus epitaph
  ("The block took you. It does not say why.");
  a car kill through the damage door still does
  not read 'traffic' (cause=undefined). The
  death-cause wiring is GATED ON THE P0 FIX
  (the refill queue's crabs death cause into
  stain.js DEATH_CAUSES rides the same gate);
  this red is that surface. (9)
  replay_regression — exit 1, 1345 s: 24/26
  scenario checks, 112/120 suites (6642/6654
  checks). Its MANIFEST IS 26 SUITES STALE
  against the current tools/ tree — the manifest
  guard names the 26 unlisted suites (the
  MAX-push suites: aggro_fallback, bathhouse,
  charactergen, city_records, dial, furniture,
  gender, helijet, lonsdale, manuals_wavec,
  park_survey, parks_gap, pigs, rfc004_art021–
  024, sewers, shore, spritegen, teamjerks,
  trainyards, washrooms, waterfront,
  waterline_correction,
  wave4_census_determinism); it re-detects the
  other reds above (bundle corners 73-vs-74,
  the credits wall hashes, the bus/car stain
  chain); and transit_live_test is RED inside
  replay (27/28 — "rider ends at stop B, a
  different stop than the origin") while the
  DIRECT run of transit_live_test in this same
  pass was GREEN (exit 0) — a live-data/timing
  disagreement between the two runs, recorded,
  NOT adjudicated. (10) wo104_wo105_live_smoke —
  exit 1, GOVERNOR SYNC FAIL against the LIVE
  backend: health, registration, cross-world
  note READ, rating and grant mint all passed;
  the note WRITE ("A leaves a note live"), the
  exactly +1 rep trickle and the governor sync
  FAILED, then the smoke died reading totals
  (totals.body.totals undefined). A live-state
  result, recorded as observed. (11)
  wo107_cognition_test — exit 1, 22/23, ONE
  failure: "the world does not stall: 60
  degraded serves in 5907ms (frame budget)" — a
  WALL-CLOCK budget check, run while this pass
  was executing suites sequentially on a shared
  box with sibling lanes active;
  load-dependence is plausible and NOT
  adjudicated. Runner scripts, per-suite logs
  and the counts extract are preserved at
  ~/workspace/skidz-consolidation-scratch/
  (the first runner process was killed by
  SIGTERM at ~54 min with 111 suites complete;
  the remainder ran in a second process to
  completion — every one of the 155 suites has
  exactly one recorded result). BOUNDARY:
  TEST-VERIFIED in-tree at the commits above;
  NOTHING deployed by this lane — live still
  serves bundle v13, and everything the MAX
  push produced remains in-tree. Commit
  6a6ce16 (the receipt + its signature; the
  lane modified no other repo file).
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 4): this pass signs the updated
  file and commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 5 SCOPE NOTE
  2026-11-24: this pass records the completions
  landed since closure pass 4 — surveys 049
  through 055 (the thirteen-park census set
  CLOSED), ART-026 through ART-037, the P0
  playtest wave and the v13.1 deploy, the F-13,
  F-15 and F-16 fixes, the parks register
  integrations, and the death-cause wiring.
  Every entry below was verified against its
  receipt on disk and its commit in HEAD's
  history before writing. One entry is booked
  with a named gap: the playtest wave's receipt
  and baseline (receipts/PLAYTEST-V13.md,
  docs/playtest/BASELINE-V13.md) stand on disk
  UNSIGNED and UNCOMMITTED at the time of this
  pass — see that entry. Boundaries stand as
  each receipt states them: TEST-VERIFIED
  in-tree is not deployed, and no entry below
  promotes a boundary its receipt did not.
- RFC-004 049 — MORTON PARK SURVEY DONE
  2026-11-24 (receipts/RFC004-049.md):
  subproject 041–060 (park surveys), the
  subproject's first TWO-parcel boundary. OSM
  ways 362291266 (2,754 m², primary, ships as
  the entry polygon) + 363907229 (422 m², in
  additionalParcels), disjoint, 14.3 m apart;
  register bounds are the union bbox. City
  parks record parkid 202, 1800 Morton Ave, as
  cross-check only (City record alone —
  neither way carries addr tags). AREA
  AGREEMENT on the combined figure: parcels
  3,176 m² vs City 0.22 ha (2,200 m²), ratio
  1.44 inside the 0.5–1.5 band. City
  googlemapdest falls INSIDE the primary
  parcel only (17.9 m from its boundary),
  recorded as the inside it is, parcel named.
  WASHROOM AGREEMENT on all three sources
  (City flag "N", dealt layer zero, City
  washroom dataset no site). SHORE CLEARANCE
  over both parcels: no coastline point inside
  either, nearest approach 71 m. Register
  overlap none, surveyed-bounds overlap none.
  Proof: park_survey 299/299, neighbours
  unregressed, BOOT OK. One-vs-two register
  entries named as integration's call (closed
  by the parks integration entry below: ONE
  union-bbox entry). Commit 4eb7ebc.
  TEST-VERIFIED in-tree; not wired at this
  commit, not deployed.
- RFC-004 050 — DAVID LAM PARK SURVEY DONE
  2026-11-24 (receipts/RFC004-050.md):
  subproject 041–060. OSM way 37055742
  verbatim (94 vertices, closed); the name
  counted first — exactly one leisure=park
  way bears it, its only other bearer a Mobi
  bike-share node (namesake point, recorded,
  not the park). City parks record parkid 16,
  1300 Pacific Blvd, address CORROBORATED by
  the way's addr tags. AREA AGREEMENT, the
  closest in the survey: OSM polygon 43,466 m²
  vs City 4.34 ha (43,400 m²), ratio 1.00.
  City googlemapdest INSIDE (63.1 m). WASHROOM
  DISAGREEMENT in three halves: City flag "Y",
  dealt layer zero, and the City's own
  washroom site ("West side", match: null)
  standing inside the polygon — recorded in
  checks.washroomFlag, not adjudicated. SHORE
  TOUCH: boundary touches the true coastline
  at 0 m, 12 coastline points of False Creek
  way 850028420 inside — the survey's second
  touch. The way's name:etymology:wikidata
  Q465073 (the person) explicitly NOT promoted
  to a park wikidata claim. Proof: park_survey
  339/339, BOOT OK. Commit 1b2772f.
  TEST-VERIFIED in-tree; not wired at this
  commit, not deployed.
- RFC-004 051 — GEORGE WAINBORN PARK SURVEY
  DONE 2026-11-24 (receipts/RFC004-051.md):
  subproject 041–060, the cleanest name count
  in the survey (exactly one element of any
  kind bears it). OSM way 37055593 verbatim
  (61 vertices, wikidata Q5545799 — the park's
  own). City parks record parkid 225, 450
  Beach Crescent (City record alone, no addr
  tags). AREA AGREEMENT: 23,853 m² vs City
  2.49 ha (24,900 m²), ratio 0.96. City
  googlemapdest INSIDE (70.3 m). WASHROOM
  AGREEMENT on all three sources. SHORE NEAR
  CLEARANCE 8.5 m — a third sign, neither
  touch nor wide clearance (the test gained a
  shoreNearMiss block). Proof: park_survey
  376/376, BOOT OK. Commit d01d3b6.
  TEST-VERIFIED in-tree; not wired at this
  commit, not deployed.
- RFC-004 052 — EMERY BARNES PARK SURVEY DONE
  2026-11-24 (receipts/RFC004-052.md):
  subproject 041–060. The first lane died
  after the probe stage; the completion lane
  built from the preserved probes without
  re-probing. OSM way 37055818 verbatim (21
  vertices, no wikidata, no addr tags; working
  tags ship verbatim). City parks record
  parkid 20, 1170 Richards St (City alone).
  AREA AGREEMENT: 10,357 m² vs City 0.85 ha
  (8,500 m²), ratio 1.22. City googlemapdest
  INSIDE (25.1 m). WASHROOM AGREEMENT on all
  three sources. SHORE INLAND CLEARANCE
  450.4 m — a fourth kind, the survey's
  widest (the relation was run anyway on a
  downtown parcel, recorded honestly). Proof:
  park_survey 414/414, BOOT OK. Commit
  546a9fd. TEST-VERIFIED in-tree; not wired at
  this commit, not deployed.
- RFC-004 053 — COOPERS' PARK SURVEY DONE
  2026-11-24 (receipts/RFC004-053.md):
  subproject 041–060. OSM way 37058200
  verbatim (65 vertices, closed; exactly one
  element of any kind bears the name). City
  parks record parkid 14, 1020 Marinaside
  Crescent, address CORROBORATED by the way's
  addr tags. AREA AGREEMENT: 23,543 m² vs City
  1.71 ha (17,100 m²), ratio 1.38 — the widest
  agreement recorded, still an agreement. City
  googlemapdest INSIDE (20.9 m). WASHROOM
  DISAGREEMENT of a new kind: City flag "N"
  and the dealt layer agree, but the City's
  own washroom dataset carries a site for this
  park ("East side of baskeball court"
  [dataset's spelling], Park - Portland Loo,
  match: null) inside the polygon — the City's
  two halves disagree with EACH OTHER;
  recorded, not adjudicated. SHORE TOUCH
  spanning TWO coastline ways: 0 m, 10
  coastline points inside (1 of way 5455076, 9
  of False Creek way 850028420) — the survey's
  third touch, its first on two ways. The
  parcel runs beneath the Cambie Bridge.
  Proof: park_survey 455/455, BOOT OK. Commit
  92e1d21. TEST-VERIFIED in-tree; not wired at
  this commit, not deployed.
- RFC-004 054 — CREEKSIDE PARK SURVEY DONE
  2026-11-24 (receipts/RFC004-054.md):
  subproject 041–060, the survey's second
  two-parcel boundary. OSM ways 37058199
  (16,025 m², primary) + 363059124 (8,202 m²,
  second), disjoint, 16.5 m apart; register
  bounds the union bbox. City parks record
  parkid 15, 1455 Quebec Street (City record
  alone — neither way carries addr tags). AREA
  AGREEMENT on the combined figure: 24,227 m²
  vs City 2.53 ha (25,300 m²), ratio 0.96
  (neither parcel alone is the park's area).
  City googlemapdest INSIDE the primary parcel
  (40.5 m), not inside the second (153.3 m),
  parcel named. WASHROOM AGREEMENT on all
  three sources, with 053's check run and
  passed (the City's two halves agree with
  each other here). SHORE TOUCH on BOTH
  parcels — the survey's fourth touch, its
  first spanning FOUR coastline ways: 13
  coastline points inside the two parcels
  combined. Proof: park_survey 507/507, BOOT
  OK. Commit f3b0615. TEST-VERIFIED in-tree;
  not wired at this commit, not deployed.
- RFC-004 055 — VANIER PARK SURVEY DONE
  2026-11-24 (receipts/RFC004-055.md):
  subproject 041–060, the THIRTEENTH AND LAST
  of the thirteen census parks — with this
  entry the census set 043–055 is CLOSED. A
  new boundary kind: OSM maps the park not as
  a way but as RELATION 17511676 (multipolygon,
  wikidata Q7914902 — the park's own); its two
  outer member ways ship verbatim as closed
  rings — way 23198536 (124 vertices,
  198,785 m²) as the entry polygon, way
  1275791647 (40 vertices, 12,118 m²) in
  additionalParcels — disjoint, 6.9 m apart,
  register bounds the union bbox. The name's
  only other bearer is a Mobi docking-station
  way (a namesake, not the park). City parks
  record parkid 120, 1000 Chestnut Street
  (City record alone — no addr tags anywhere).
  AREA AGREEMENT on the combined figure:
  210,903 m² vs City 16.95 ha (169,500 m²),
  ratio 1.24. City googlemapdest INSIDE the
  primary ring (143.7 m), not inside the
  second (166.9 m). WASHROOMS: 050's
  combination — City flag "Y", dealt layer
  zero, the City's own "Burrard Civic Marina"
  site (match: null) inside the primary ring;
  the City's two halves checked against each
  other per 053's lesson and agreeing with
  each other. SHORE TOUCH on the primary ring
  only — the survey's fifth touch: 0 m, 12
  coastline points inside spanning two ways;
  the second ring holds none, 218.1 m clear.
  Proof: park_survey 561/561, neighbours
  green, BOOT OK. Commit 5b353e6.
  TEST-VERIFIED in-tree; the register merge
  is booked in the parks integration follow-on
  entry below.
- RFC-004 ART 026 — SEQUEL 138 DONE
  2026-11-24 (receipts/RFC004-ART-026.md):
  subproject 021–040, sixth advance. Sequel
  138, OSM way 298465053, 138 E Hastings — the
  mixed-use block on the old Pantages Theatre
  site (Studio One Architecture, 2015, 97
  units). BUILT:
  client/assets/buildings/sequel-138.png —
  3137×2524, EXACTLY 2× its draw rect, 80.8%
  painted + one registry entry [298465053,
  'sequel-138'] in client/js/building-art.js.
  Identity grounded against a reference photo
  (six-storey light-gray panel block, mustard/
  coral window accents, "138" over the
  entrance) — no collision. LANE HISTORY, on
  the record: the first lane died leaving the
  full build uncommitted in-tree; the
  coordinator verified the suite green
  directly; the record lane ran the battery
  (ART-021..025 15/15 ×5, WO34 61/61, BOOT OK)
  and wrote the receipt, but signing + commit
  were blocked by the write-layer outage; the
  recovery lane waited it out and landed both
  commits. Proof: rfc004_art026_test 15/15,
  WO34 61/61 (dressed count 10). Commits
  1e4ac75 + receipt addendum 5d84123.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 027 — REGENT HOTEL DONE
  2026-11-24 (receipts/RFC004-ART-027.md):
  subproject 021–040, seventh advance. Regent
  Hotel, OSM way 298465051, 160 E Hastings —
  the 1913 eight-storey Chicago-style brick
  hotel (Art Clemes; architect Emil G.
  Guenther), 153-room SRO, closed by city
  order June 2018, city-owned since
  expropriation. BUILT:
  client/assets/buildings/regent-hotel.png —
  893×2506 opaque RGB, sha256 690c039c…,
  EXACTLY 2× its draw rect (446×1253) +
  registry entry [298465051, 'regent-hotel'].
  Identity verified BEFORE generating (the
  ART-025 lesson); no collision (the Balmoral
  opposite is a different, already-dressed
  polygon). Master 1 REJECTED on inspection —
  its blade sign carried SEVEN letter boxes
  (R-E-G-E-N-T-T); master 2 spells REGENT in
  exactly six and was composited with NATIVE
  PIXELS ONLY, zero resampling. DISCLOSED: the
  portrait reads eleven window rows / six bays
  against the real eight storeys / five bays
  (the rect's fiction, ART-021 class). Proof:
  rfc004_art027_test 15/15 (87.4% painted),
  ART-021..026 15/15 each superseded in place,
  WO34 65/65 (dressed count 11), BOOT OK.
  Commit 5e94286. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 028 — COLUMBIA HOTEL DONE
  2026-11-24 (receipts/RFC004-ART-028.md):
  subproject 021–040, eighth advance. The New
  Columbia Hotel, OSM way 299585390, 303
  Columbia St (HistoricPlaces.ca id 7900:
  southern part three storeys 1910–1920,
  northern section six storeys 1925–1950,
  brick with stone trim, ground-floor beer
  parlour; recorded discrepancy: OSM
  start_date=1900 vs the register's dates —
  the register governs). BUILT:
  client/assets/buildings/columbia-hotel.png
  — 1068×2591, sha256 f39d976a…, EXACTLY 2×
  its draw rect (534×1296) + registry entry
  [299585390, 'columbia-hotel']. The first
  lane died after generating two masters; the
  completion lane audited them first — master
  1 REJECTED on massing (wide panorama, 4+2
  storeys against the documented 6+3), master
  2 ACCEPTED (signs read letter-by-letter:
  blade C-O-L-U-M-B-I-A, fascia COLUMBIA
  HOTEL, BEER PARLOUR • PUB) and composited
  native pixels only. DISCLOSED: 63.3%
  painted — the lowest of the advances;
  measured regional dark fractions prove it is
  the master's darker palette, not surround.
  Proof: rfc004_art028_test 15/15,
  ART-021..027 15/15 superseded in place, WO34
  69/69 (dressed count 12), BOOT OK. Commit
  0b980ac. TEST-VERIFIED in-tree. NOT
  deployed. (This delivery was later swept out
  of HEAD by the death-cause lane's first
  commit and restored byte-identical — see the
  death-cause entry below.)
- RFC-004 ART 029 — HAMPTON HOTEL DONE
  2026-11-24 (receipts/RFC004-ART-029.md):
  subproject 021–040, ninth advance. Hampton
  Hotel, OSM way 299348074, 124 Powell St —
  three-storey 1912 rooming house
  (HistoricPlaces.ca id 7883), dark brick in
  four recessed bays, 46 units of MPA
  supportive housing today. BUILT:
  client/assets/buildings/hampton-hotel.png —
  983×2420, sha256 35ee2d3f…, EXACTLY 2× its
  draw rect + registry entry [299348074,
  'hampton-hotel']. Master 1 ACCEPTED (fascia
  HAMPTON HOTEL and 124 POWELL STREET
  letter-exact at native resolution); master 2
  REJECTED on massing/palette. Width came by
  strip REMOVALS (this master was wider than
  its rect). DISCLOSED: the portrait reads
  four window rows vs the real three storeys
  (the standing rect fiction). Proof:
  rfc004_art029_test 15/15 (70.7% painted),
  ART-021..028 15/15 superseded in place, WO34
  73/73 (dressed count 13), BOOT OK. Commit
  30751c9 + append-only receipt correction
  a46fd75 (the ART-028 restoration
  attribution). TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 030 — MOLSON HOTEL DONE
  2026-11-24 (receipts/RFC004-ART-030.md):
  subproject 021–040, tenth advance. Molson
  Hotel, OSM way 298465046, 166 E Hastings —
  the 1911 Molson's Bank East End Branch (H.L.
  Stevens; HistoricPlaces.ca id 8290 as
  "Roosevelt Hotel"), six-storey reinforced-
  concrete Edwardian, yellow brick, operator
  Portland Hotel Society. BUILT:
  client/assets/buildings/molson-hotel.png —
  620×2466, sha256 c08b517a…, EXACTLY 2× its
  draw rect + registry entry [298465046,
  'molson-hotel']. Master 1 ACCEPTED (MOLSON
  HOTEL and 166 EAST HASTINGS letter-exact);
  master 2 REJECTED on documented detail.
  Defects caught by inspection and fixed
  before shipping, disclosed in the receipt:
  the first build's fascia read "IOLSON HOTE"
  (letter span mis-measured) and its ground
  arches were sheared by a zone boundary — the
  final lettering is the master's untouched
  pixels. Proof: rfc004_art030_test 15/15
  (79.2% painted), ART-021..029 15/15
  superseded in place, WO34 77/77 (dressed
  count 14), BOOT OK. Commit 7796b9d.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 031 — OPPENHEIMER BUILDING DONE
  2026-11-24 (receipts/RFC004-ART-031.md):
  subproject 021–040, eleventh advance.
  Oppenheimer Building, OSM way 299348079, 100
  Powell St — Vancouver's OLDEST brick
  building (1886, architect Noble Stonestreet
  Hoffar; HistoricPlaces.ca id 7880),
  three-storey brick warehouse, Oppenheimer
  Brothers wholesale grocery, temporary City
  Hall, today the Warehouse Studio. BUILT:
  client/assets/buildings/
  oppenheimer-building.png — 892×2407, sha256
  f64cf590…, EXACTLY 2× its draw rect +
  registry entry [299348079,
  'oppenheimer-building']. Master 1 ACCEPTED
  (OPPENHEIMER BUILDING and 100 POWELL STREET
  letter-exact); master 2 REJECTED on
  documented detail (open loggia ground floor,
  oversized cornice). Native pixels only.
  DISCLOSED: the portrait reads five window
  rows against the real three storeys (the
  dealt silhouette is 37.6 m tall for a ~15 m
  building — the rect's fiction). Proof:
  rfc004_art031_test 15/15 (80.0% painted),
  ART-021..030 15/15 superseded in place, WO34
  81/81 (dressed count 15), BOOT OK. Commit
  40ae61e. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 032 — BRUCE ERIKSEN PLACE DONE
  2026-11-24 (receipts/RFC004-ART-032.md):
  subproject 021–040, twelfth advance. Bruce
  Eriksen Place, OSM way 295876021, 380 Main
  St — 1996, architect Gregory Henriquez, 35
  self-contained units, operator Neighbourhood
  Housing Society, named for DERA founder
  Bruce Eriksen; character-defining: Blake
  Williams' 15 balcony word panels, six B/W
  silkscreen-photo ceramic murals, red
  entrance drum. BUILT:
  client/assets/buildings/
  bruce-eriksen-place.png — 1927×1210, sha256
  99915b61…, EXACTLY 2× its draw rect +
  registry entry [295876021,
  'bruce-eriksen-place']. Master 1 REJECTED on
  massing/drum/lighting; master 2 ACCEPTED —
  fascia and all 15 words (COMMIT HOPE CHANGE
  / DREAM VOTE ELECT / SHARE HOME TRUST /
  VISION WORK VOICE / DIGNITY RESPECT
  COURAGE) letter-verified at native
  resolution. Defect caught by inspection and
  fixed before shipping: the first build
  sheared the caps off SHARE/HOME/TRUST (glyph
  tops six rows above the slice's first cut);
  boundary moved, rebuilt, re-inspected.
  Proof: rfc004_art032_test 15/15 (83.6%
  painted), ART-021..031 15/15 superseded in
  place, WO34 85/85 (dressed count 16), BOOT
  OK. Commit e9de322. TEST-VERIFIED in-tree.
  NOT deployed.
- RFC-004 ART 033 — FOUR CORNERS COMMUNITY
  BANK DONE 2026-11-24
  (receipts/RFC004-ART-033.md): subproject
  021–040, thirteenth advance. Four Corners
  Community Bank, OSM way 136962414, 390 Main
  St — the 1927 Bank of Montreal temple bank
  at Main & Hastings (province bought the
  building for $900,000; the community bank
  opened April 15, 1996, operated 1996 →
  spring 2004); one-storey neoclassical, light
  stone, giant Ionic colonnade, BANK OF
  MONTREAL carved in the frieze. BUILT:
  client/assets/buildings/four-corners-bank
  .png — 2341×1203, sha256 c5162bd2…, EXACTLY
  2× its draw rect + registry entry
  [136962414, 'four-corners-bank']. Master 1
  ACCEPTED (frieze BANK OF MONTREAL and
  hanging sign FOUR / CORNERS letter-exact);
  master 2 REJECTED on palette/composition/
  surgery depth. Native pixels only: the
  frieze takes all width growth in letter-free
  margins — letters untouched. Proof:
  rfc004_art033_test 15/15 (85.0% painted),
  ART-021..032 15/15 superseded in place, WO34
  89/89 (dressed count 17), BOOT OK. Commit
  44bb13d. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 034 — THE LUX DONE 2026-11-24
  (receipts/RFC004-ART-034.md): subproject
  021–040, fourteenth advance. The Lux, OSM
  way 299584086, 65 E Hastings — 2009
  Gomberoff Bell Lyon, 92 RainCity studio
  units on the old Lux Theatre site. BUILT:
  client/assets/buildings/the-lux.png —
  1944×2486, sha256 4f7a3115…, EXACTLY 2× its
  draw rect + registry entry [299584086,
  'the-lux']. Master 1 ACCEPTED (THE LUX and
  65 letter-verified; massing = the documented
  9 storeys); master 2 REJECTED on massing.
  Two inspection cuts rejected and rebuilt
  before shipping, disclosed: growth first
  placed at the cap slots (blew the narrow
  slots into wide windows), then band
  background slivers carried through the
  widening (navy void stripes) — the shipped
  build grows on the cream piers over per-band
  measured content spans. DISCLOSED: warm
  share 2.1% (documented daytime building,
  most windows dark; suite warm floor set to
  the measured palette per the recalibration
  convention). Proof: rfc004_art034_test 15/15
  (91.9% painted), ART-021..033 15/15
  superseded in place, WO34 93/93 (dressed
  count 18), BOOT OK. Commit 6dffca8.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 035 — McLENNAN AND McFEELY
  BUILDING DONE 2026-11-24
  (receipts/RFC004-ART-035.md): subproject
  021–040, fifteenth advance. McLennan and
  McFeely Building, OSM way 136251336, 55 E
  Cordova (alt_name Koret Lofts;
  HistoricPlaces.ca id 1174) — 1906
  five-storey buff pier-and-spandrel brick
  warehouse, architect Edward Evans Blackmore,
  brick corbelling, Cordova fire escapes.
  BUILT: client/assets/buildings/
  mclennan-mcfeely.png — 4972×2577, sha256
  cb0e3445…, EXACTLY 2× its draw rect +
  registry entry [136251336,
  'mclennan-mcfeely']. Master 1 ACCEPTED
  ("McLENNAN & McFEELY" and "55" letter-exact;
  12 bays × 4 rows + ground = the documented 5
  storeys; escape present); master 2 REJECTED
  on the record (no fire escape, duplicated
  "55", dentil band reading as metal cornice).
  First build rejected on inspection and
  rebuilt — three defects (cornice strip
  stacking, edge-pier donor tiling,
  buzzer-strip stacking down the '55' pier),
  all disclosed. Proof: rfc004_art035_test
  15/15 (82.3% painted), ART-021..034 15/15
  superseded in place, WO34 97/97 (dressed
  count 19), BOOT OK. Commit d273af3.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 036 — COMMERCIAL BLOCK DONE
  2026-11-24 (receipts/RFC004-ART-036.md):
  subproject 021–040, sixteenth advance.
  Commercial Block, OSM way 136251332, 211
  Columbia St (HistoricPlaces.ca id 2808):
  southern part two storeys / nine bays
  (William Blackmore, 1893), northern addition
  three storeys / four bays (c.1905–08), red
  brick with split-faced stone bands, parapet
  name panel. BUILT:
  client/assets/buildings/commercial-block.png
  — 2591×2439, sha256 0493f4ad…, EXACTLY 2×
  its draw rect + registry entry [136251332,
  'commercial-block']. THREE masters
  generated, all preserved: master 1 ACCEPTED
  with surgery (panel letter-exact "COMMERCIAL
  BLOCK"; faults were massing only), masters 2
  and 3 REJECTED. Generation never converged
  on the documented storeys, so massing was
  restored from master 1 by native-pixel band
  deletion + whole-bay repeats; two
  shipped-candidate builds were rejected on
  inspection and rebuilt, disclosed. Proof:
  rfc004_art036_test 16/16 (84.9% painted),
  ART-021..035 15/15 superseded in place, WO34
  101/101 (dressed count 20), BOOT OK. Commit
  1adce03. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 037 — VANCOUVER CRIMINAL COURT
  DONE 2026-11-24 (receipts/RFC004-ART-037.md):
  subproject 021–040, seventeenth advance.
  Vancouver Criminal Court, OSM way 136259209,
  222 Main St — Vancouver Provincial Court
  (criminal), opened May 30, 1975; Brutalist
  multi-storey grey concrete slab, strict
  window grid, deep planter ledges with
  trailing greenery, covered entrance on large
  cylindrical columns, raised "PROVINCIAL
  COURT OF BRITISH COLUMBIA" facade lettering.
  Identity verified three ways (shipped
  geometry, the OSM way's own tags — operator
  Provincial Court of British Columbia,
  wikidata Q7252628 — and the published
  record). BUILT:
  client/assets/buildings/
  vancouver-criminal-court.png — 3300×5296,
  EXACTLY 2× its draw rect + registry entry
  [136259209, 'vancouver-criminal-court'].
  Master 1's lettering verified letter-by-
  letter at native resolution. Proof:
  rfc004_art037_test 16/16 (74.0% painted),
  ART-021..036 superseded in place (dressed
  count 20 → 21), WO34 registry 23 → 24
  footprints, BOOT OK. Next in slice order:
  Hotel Empress (way 297417367). Commit
  3121340 (HEAD at the time of this pass).
  TEST-VERIFIED in-tree. NOT deployed.
- P0 PLAYTEST WAVE + v13.1 DEPLOY — F-14 FIXED
  AND LIVE, WAVE BOOKED WITH A NAMED GAP
  2026-11-24 (receipts/PLAYTEST-V13.md +
  docs/playtest/BASELINE-V13.md): Zack's
  2026-11-24 00:51 PST "No game" was a
  RETURNING-PLAYER defect: v13 shipped the 4×
  world with PLAYER_STATE_SCHEMA still v1 and
  no migration, so a v12-era save resumed at
  old-frame pixels in the empty NW (seeded
  repro: boots (5000, 2662) into void; fresh
  boot correct at (139499, 137335));
  SW_CACHE.version stayed 2, so returning
  browsers could serve the v12 shell
  indefinitely. FIX (verified in HEAD's
  history): PLAYER_STATE_MIGRATIONS[1] scales
  v1 positions ×4 from the old spawn anchor
  onto Map.spawnPoints[0]; schema 1→2,
  SW_CACHE 2→3 — commit 0efaf26, with the
  wave's harness extensions at 1c49aa6. Proof
  on the fix: save_schema 30/30 incl. 3
  migration checks; the seeded save boots at
  (154672, 137108) ON HASTINGS STREET on the
  shipped dist. DEPLOY: Build-Id
  skidz-bundle-v13.1-bdc2e00476f9 LIVE per the
  receipt (deploy.py DEPLOY_DONE, verify.py
  VERIFY_OK byte-identical, cache-busted
  manifest returns v13.1); itch zip refreshed
  to v13.1. BATTERY (v13.1, ≥3 seeds): 28
  runs, 0 PASS / 28 FAIL as-run; SHIP GATE:
  FAIL (19) — stated plainly, not smoothed.
  Verdicts: F-12 corrupted account
  PROVEN-FIXED (3/3); F-02 hunger PROVEN-FIXED
  (starvation deaths watched live twice),
  traffic STILL-PRESENT; F-10 recovery PROVEN
  on v13.0, UNREACHED on v13.1; F-01/F-03/
  F-05/F-07/F-08 STILL-PRESENT; F-13
  STILL-PRESENT, worse (0/811) — fixed since,
  see the F-13 entry below; F-15 NEW (harness
  budgets on the old frame — the largest
  single cause of FAIL rows) — fixed since,
  see below; F-16 NEW (Carter-Cotton wall) —
  fixed since, see below; 03:00 capture STILL
  OWED (renderer crashed in all attempts).
  Regression on the v13.0 tree: 105/120
  suites, 6,396/6,444 checks. NAMED GAP: the
  wave's receipt and baseline stand on disk
  UNSIGNED (no .sig, no manifest entry; wsign
  verify fails at the time of this pass) and
  UNCOMMITTED (untracked in git status) —
  their signing + selective commit were
  blocked by the write-layer outage and the
  detached retry loops did not land them. The
  fix half of this entry is verified against
  commits in history; the deploy + battery
  half rests on the on-disk receipt alone and
  is booked UNVERIFIED against committed
  evidence until the two files are signed and
  committed. OPERATIONALLY-VERIFIED still
  waits on Zack reloading play.cutecity.cc
  (his save migrates on first boot).
- F-13 — EXPLORER COVERAGE DIAGNOSED + FIXED
  2026-11-24 (receipts/F13-EXPLORER.md): the
  v13.1 battery's X1 visited 0 of 811
  waypoints. Diagnosed headless over the
  shipped dist + the game's own collision
  model (no browser — Chromium SIGTRAP-dead on
  this VM). The waypoint set was NOT stale
  (806 headless-countable in the current
  frame); the broken layer was the X1
  session's own targeting + ordering in
  tools/playtest/sessions.mjs: (1) centroid
  targeting — 374/806 points beyond goto's
  60 px arrival radius from walkable ground,
  277/806 ≥160 px away, so the shipped <160 px
  visit check could NEVER fire for them under
  any steering (worst: Steamworks 2,919 px);
  (2) shuffle leg geometry — median leg
  17,417 px = 68 s of the 100 s leg budget at
  full sprint, 25.5% of legs exceed the whole
  budget in free space. A mirror of the as-run
  pilot reproduces 0, 0, 1 visits (as-run: 0);
  both fixes together → 35. FIX IS
  HARNESS-ONLY: new tools/playtest/explorer
  .mjs (bodyFits, standPointFor,
  planExplorerRoute); X1 consumes stand-points
  nearest-first; new metrics
  waypointsReachable/Unreachable name the 277
  every run; the visit check + coverage
  denominator are UNCHANGED (ratios stay
  comparable with v12/v13). Proof:
  explorer_route_test 14/14 (as-run shape
  asserted ≤1 visit; fixed shape ≥30, measured
  35); neighbours green incl. budget_test
  26/26. STRUCTURAL CEILING NAMED: 529/806
  (65.6%) under the shipped <160 check —
  raising it (dealt entrance points or a
  radius change) is a world/data decision, not
  taken. Commit 3cbf489. TEST-VERIFIED at
  harness level; the embodied X1 re-run is
  owed to the next playtest wave (needs
  Chromium).
- F-15 — PLAYTEST HARNESS BUDGETS RESTATED TO
  THE SHIPPED FRAME, FIXED 2026-11-24
  (receipts/F15-BUDGETS.md): F-15 was the
  battery's largest single FAIL cause — step
  budgets were never restated from the old
  8 px/m frame, so errands completed ~5 min
  after the 420 s budget expired (+699¢ late
  pay proven). FIX: new tools/playtest/budget
  .mjs is the single derivation point — scale
  READ from DTES_DATA.meta.pixelsPerMeter (32,
  no second constant), foot baseline 5.625 m/s
  (the game's own 180 px/s; sprint never
  credited), budget = distance / speed ×
  MARGIN 3, FLOOR 30 s, DWELL 60 s, REPLANS 3;
  every flat travel budget in personas/
  sessions/smoke derives or is gone. THE
  SECOND CLOCK (this lane's key find, and its
  own corrected error): a job completes on the
  JOB MACHINE's clock, not the pilot's feet —
  dist/js/jobs.js rides the job marker along
  each phase route at dials.walkPxPerSec =
  111 px/s and pays when the last phase
  finishes; the first derivation keyed to the
  pilot's distance and S8 falsified it in
  95 s; the shipped derivation keys the
  deadline per phase to the remaining phase
  routes at the job's leg speed. The falsified
  first cut is recorded in the receipt, not
  smoothed. Proof: budget_test 26/26 (scale
  provenance, both clocks' arithmetic, the S8
  trap, source scans), BOOT OK. S8's job-step
  re-run is NOT green, said plainly: with the
  phase-derived deadline the job stayed
  legitimately in progress for the full
  1,643 s run (no budget false-kill — the
  F-15 failure mode did not recur), but the
  pilot sat walled at the F-16 Carter-Cotton
  pinch (fixed since, next entry) and this
  VM's frame clamp does the rest. NOTED, out
  of scope, routed: dist/js/jobs.js dials
  still read the 8 px/m frame
  (pixelsPerMeter: 8 — errand pay computed on
  4× the real metres; walkPxPerSec: 111 is
  "5 km/h at 8 px/m") — game-side balance, not
  touched; the harness budgets against the
  game as shipped. Commit 8dcc261.
  TEST-VERIFIED; harness only, no game code
  changed, NOT deployed.
- F-16 — CARTER-COTTON PINCH FIXED: STREETS
  WIN THEIR OWN GROUND 2026-11-24
  (receipts/F16-CARTER-COTTON.md): the
  playtest wave's F-16 — the Carter-Cotton
  Building footprint walled Hastings at band
  centre (x ≈ 142,490–143,010, only a southern
  gutter threading); it held S11's pilot ~4
  game-hours and set up its starvation. ROOT
  CAUSE, measured: the collision grid is built
  from building polygons only — streets are
  never carved — AND the dealt building layer
  sits at a uniform (+2322, +1781) px
  translation from the game's projection
  frame, measured over all 2,157 footprints
  against their OSM geometry (no exceptions).
  Carter-Cotton's true position clears the
  Hastings band by 1,469 px (45.9 m); dealt,
  it covers the band to 9 px from its south
  edge. Before-probe: centre row Cambie→Main
  572/1431 open; band walk BLOCKED.
  Alternatives rejected on evidence
  (translating the whole layer moves pinches,
  doesn't cure them — Hastings has 34
  full-depth sealed runs in BOTH frames;
  moving Carter-Cotton alone is dishonest —
  its true lot is occupied in the dealt
  frame). FIX (client/js/map.js, the port
  precinct's own rule dealt network-wide —
  "the footprint that swallows the street
  loses to the street"): after the port block,
  every dealt avenue and cross street carves
  its own rect back open; no footprint moves
  or shrinks; drawing untouched. One coupled
  side effect, also fixed: the carve made the
  Hastings roadway the nearest fitting ground
  for the Pigeon Park spawn ring search — the
  sidewalk rule is now a stated offRoadway
  predicate required by both outward spawn
  searches. Proof: new suite
  tools/f16_carter_cotton_test.mjs 11/11 —
  centre row 1431/1431, band walk REACHED,
  Carter-Cotton 1550/1550 deep samples solid,
  footprint byte-identical to shipped
  geometry; neighbours green; full regression
  112/120 suites, 6,658/6,670 checks vs the
  v13.0 baseline's 105/120 — the 8 reds are
  all baseline reds, ZERO new reds. The
  layer's uniform offset itself is recorded
  in the receipt as a measured fact and a
  decision above this lane. Commit 21cce57.
  TEST-VERIFIED in-tree at body-box
  resolution; embodied proof owed by the
  playtest pipeline. NOT deployed (lands with
  the next bundle).
- INTEGRATION — PARKS REGISTER MERGE FOR
  SURVEYS 041–054 DONE 2026-11-24
  (receipts/INTEGRATION-PARKS-041-054.md): the
  fourteen surveyed parks enter PARKS
  (client/js/parks.js 11 → 25), bounds
  byte-equal to each shipped registerEntry
  (probe: 14/14, zero duplicate ids). Art
  needed no assets.js edit — assets.js derives
  park:<id> per PARKS entry by construction,
  so merging IS the registration; with no
  bespoke dioramas yet, all fourteen draw
  PARKS-GAP's labelled fallback — no
  placeholder art fabricated. The receipts'
  constraints carried exactly: Morton +
  Creekside each merge as ONE union-bbox entry
  (the two-parcel shape decision, shared with
  049/054, taken as surveyed); Nelson
  (21,663 m² vs City 11,600, ratio 1.87) and
  Barclay (9,207 vs 5,600, ratio 1.64) notes
  carry the SURVEYED figures with the
  divergences named — never the smoothed
  number; the four washroom disagreements
  (Barclay, Sunset Beach, David Lam, Coopers')
  are named in their notes and the dealt
  washroom layer is byte-untouched — nothing
  dealt, moved or removed (the §B washroom
  decisions stay open, named in the receipt);
  Devonian Harbour merges as its own entry as
  surveyed, stanley-park byte-identical (bbox
  intersection 0.904 on record). washrooms §B
  superseded in place: canon still asserted
  for the WO-8 eleven + gap pair (washrooms
  #24/#25 now resolve against the register
  proper), and the twelve census parks pin the
  measured no-washroom state under a named
  list that fails loudly if a future lane
  deals one. Proof: parks_gap 80/80,
  park_survey 561/561, washrooms 261/261,
  city_records 23/23, dial_sheet 203/203, BOOT
  OK — in the working tree AND a clean
  worktree of HEAD; full regression 141/151
  with every red attributed, ZERO reds
  attributable to the merge. Commit 9df1464.
  TEST-VERIFIED in-tree. NOT deployed.
- INTEGRATION FOLLOW-ON — VANIER PARK REGISTER
  MERGE DONE 2026-11-24
  (receipts/INTEGRATION-PARKS-055.md):
  vanier-park enters PARKS (25 → 26) as ONE
  entry spanning both rings of OSM relation
  17511676 (union bbox, bounds byte-equal to
  the survey's shipped registerEntry),
  following the 041–054 idiom exactly; art
  registers by construction (labelled fallback
  until its diorama lands). The note carries
  the surveyed text verbatim plus the riders:
  combined area agreement (210,903 m² vs City
  169,500 m², ratio 1.24), shore touch on the
  primary ring (12 coastline points inside,
  two ways), the 050-pattern washroom clause
  (City flag "Y", its own "Burrard Civic
  Marina" site inside the primary ring, dealt
  layer zero — named, not adjudicated; dealt
  washroom layer byte-untouched), and the Mobi
  namesake. washrooms gains vanier-park on the
  measured-no-washroom list (262/262);
  parks_gap count 25 → 26 (82/82); park_survey
  561/561 with the collision block recomputing
  vanier against the other 25. Proof: probe
  12/12; the six named suites green in the
  working tree AND a clean worktree of HEAD.
  WITH THIS MERGE THE REGISTER HOLDS EVERY
  SURVEYED PARK — the 041–055 register step is
  COMPLETE. Still owed elsewhere, unchanged:
  the §B washroom decisions (046/047/050/053/
  055), the waterline decision for shore-touch
  parks, and the 057–060 diorama passes.
  Commit cd59bbb. TEST-VERIFIED in-tree. NOT
  deployed.
- INTEGRATION — DEATH-CAUSE WIRING DONE
  2026-11-24 (receipts/INTEGRATION-DEATH-
  CAUSES.md): consolidation-60's open red
  closed — last_remainders 35/39 → 39/39, and
  WO-7's 'crabs' cause enters the vocabulary.
  The chain into stain.js was intact; THREE
  separate breaks kept causes from ever
  reaching it (probes preserved in
  ~/workspace/skidz-deathprobe-scratch): (1)
  BUS — a clock mismatch, not a missing wire:
  the test prospected the fleet at a direct
  hour while the shipped loop steps transit at
  game.hour, and the GTFS sim re-anchors on
  >0.5h drift, re-dealing the whole fleet — a
  bus found at hour 12 is gone after 10 steps
  at any other hour; the stain end was proven
  sound independently. (2) CAR — the door's
  downed rule: 'traffic' ∈
  EFFECT_TABLE.survivableCauses, so one lethal
  hit downs the body at 1 HP and the ambulance
  treats it back — no death, ever; that
  downing is the pinned Lane C design, and the
  door's kill shape is a second lethal hit
  while downed. (3) CRABS — a missing key:
  never added to DEATH_CAUSES, so
  normalizeCause('crabs') folded to 'dead',
  and ui.js had no epitaph for it. FIXES
  (smallest, in idiom, ZERO game-behaviour
  change): the bus check prospects at
  game.hour (no assertion changed); the car
  check lands a second clip on the downed
  body; 'crabs' added to DEATH_CAUSES with the
  drip (wet) ghost skin and its verbatim WO-7
  epitaph in ui.js DEATH_CAUSE_LINES. Proof:
  last_remainders 39/39 (runtime 290 s →
  46 s), death_causes OK, stain 38/38, port
  52/52, lonsdale 36/36, waterfront 32/32,
  dial_sheet 203/203, BOOT OK; every cause in
  DEATH_CAUSES now normalizes to itself.
  INCIDENT, disclosed in the receipt addendum:
  the lane's first commit (43ce4e4) chained
  git add && git commit and the shared index's
  staged residue swept ART-028's just-committed
  delivery into it (18 files); repaired
  append-only via temporary index in 84b6d16 —
  all 12 swept paths verified byte-identical
  to ART-028's 0b980ac and restored, final diff
  vs 0b980ac shows exactly the lane's 6 files,
  ART-028's suite passes 15/15 on the final
  tree. Commits 43ce4e4 + repair 84b6d16.
  TEST-VERIFIED in-tree. NOT deployed.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 5): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- ERRATA — PASS 5 P0 PLAYTEST ENTRY
  SUPERSEDED IN PART 2026-11-24: the P0
  PLAYTEST WAVE + v13.1 DEPLOY entry above
  (closure pass 5, commit ecc21fe) booked
  the wave UNVERIFIED against committed
  evidence because, at the moment that pass
  checked, receipts/PLAYTEST-V13.md and
  docs/playtest/BASELINE-V13.md stood on
  disk UNSIGNED and UNCOMMITTED. That gap
  is now CLOSED, verified at the time of
  this errata: both files were signed with
  pl wsign (key d452a6b7bdefd1ac) and
  committed in ab3d2d8 — wsign verify OK on
  both files; the committed blob sha256s
  equal the signed worktree hashes
  (PLAYTEST-V13.md a70ce496…, BASELINE-V13
  .md 5f9b7314…); git log names ab3d2d8 as
  each file's latest commit. The v13.0
  runs set (runs-index + scorecards for
  skidz-bundle-v13-2644e596ab25) landed in
  722e009 as a follow-up to ab3d2d8. The P0
  entry's NAMED GAP paragraph is therefore
  stale and is superseded by this errata;
  the original entry stands unrewritten,
  exactly as written. The wave's
  substantive verdicts are UNCHANGED: the
  F-14 fix is LIVE as v13.1 (Build-Id
  skidz-bundle-v13.1-bdc2e00476f9) and the
  SHIP GATE stands at FAIL (19).
  OPERATIONALLY-VERIFIED still waits on
  Zack reloading play.cutecity.cc (his save
  migrates on first boot).
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (pass 5 errata): this errata re-signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 6 SCOPE NOTE
  2026-11-24: this pass records the completions
  landed since closure pass 5 — ART-038 through
  ART-049 (the art slice continuing outward
  past the 021–040 subproject range), the jobs
  dials frame fix and its budget dial-read
  completion, the credits wall repair, the
  explorer-route and corners-drift
  supersessions, the start-screen red family
  repair, playtest wave 2, the playtest tooling
  repair with the wave-2 runs landing, and the
  F-02 traffic fix. Every entry below was
  verified against its receipt on disk (wsign
  verify OK) and its commit in HEAD's history
  before writing. ART-034 through ART-037 and
  the playtest docs close-out (ab3d2d8) with
  the v13.0 runs landing (722e009) were
  already booked by closure pass 5 and its
  errata — verified again at this pass, not
  re-booked. ART-050 (The Van Horne, way
  136571591) is IN FLIGHT at the time of this
  pass and is NOT booked. Boundaries stand as
  each receipt states them: TEST-VERIFIED
  in-tree is not deployed, and no entry below
  promotes a boundary its receipt did not.
- RFC-004 ART 038 — HOTEL EMPRESS DONE
  2026-11-24 (receipts/RFC004-ART-038.md):
  eighteenth advance of the art slice. Hotel
  Empress, OSM way 297417367, 235 E Hastings —
  1912–13, eight-storey Edwardian hotel for
  L. L. Mills by F. N. Bender (Canadian
  Register place 8465), tallest on the north
  side of the block, known by the painted
  sign on its west corner. BUILT:
  client/assets/buildings/hotel-empress.png —
  636×2634, sha256 f618e6d4…, EXACTLY 2× its
  draw rect + registry entry [297417367,
  'hotel-empress']. FIVE masters: master 2
  REJECTED on a misspelled blade ("HOTEL
  EMPRES", final S missing); master 3 taken
  to a full composite and REJECTED there —
  it drew nine window rows against the
  documented eight storeys, and deleting two
  floor bands amputated the painted sign,
  which runs the full height with a letter in
  every band (the experiment is the proof
  that floor deletion and sign integrity are
  mutually exclusive on this building);
  master 5 ACCEPTED (painted sign H-O-T-E-L-
  E-M-P-R-E-S-S letter-exact, brick showing
  through the weathered paint). DISCLOSED:
  the portrait reads nine apparent levels
  (eight window floors over the ground
  floor) against the register's eight
  storeys — the one-storey divergence stands
  because the alternative was proven to
  amputate the building's defining sign.
  Proof: rfc004_art038_test 17/17 (79.4%
  painted), ART-021..037 superseded in place
  (dressed count 22), WO34 109/109, BOOT OK.
  Commit f94b00d. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 039 — RBC ROYAL BANK DONE
  2026-11-24 (receipts/RFC004-ART-039.md):
  nineteenth advance. RBC Royal Bank, OSM
  way 295874234, 400 Main St — the c.1907
  East End Branch (Canadian Register place
  2747), Beaux-Arts Classicism, cut ashlar
  stone, architect Howard Colton Stone;
  collisions excluded on the record (the
  1903 headquarters at 400 W Hastings,
  ART-033's Bank of Montreal at 390 Main,
  the 1929 Royal Bank Tower). BUILT:
  client/assets/buildings/rbc-royal-bank.png
  — 2417×1752, sha256 fdae8445…, EXACTLY 2×
  its draw rect + registry entry
  [295874234, 'rbc-royal-bank']. Master 1
  REJECTED on fenestration (mezzanine-like
  second floor, short frieze name — its
  lettering was exact); master 2 ACCEPTED:
  pilaster treatment of the Hastings
  elevation, frieze ROYAL BANK OF CANADA —
  all nineteen letters verified one by one
  in the master and again in the shipped
  composite; every frieze letter column
  protected at repeat exactly 1 (792
  asserted undropped). DISCLOSED: windows
  and door read tall (the standing rect
  fiction); the portrait takes the pilaster
  treatment across the whole frontage, so
  the Main Street colonnade is not
  separately shown. Proof: rfc004_art039
  _test 17/17 (81.0% painted), ART-021..038
  superseded in place (dressed count 23),
  WO34 113/113, BOOT OK. Commit c2634b5.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 040 — COLUMBIA HOUSE DONE
  2026-11-24 (receipts/RFC004-ART-040.md):
  twentieth advance — WITH THIS ENTRY THE
  RFC-004 021–040 ART SUBPROJECT RANGE IS
  COMPLETE (twenty advances, ART-021..040);
  the slice continues outward past the
  range (ART-041 onward, below). Columbia
  House, OSM way 136259219, 103 Powell St —
  the Fleck Brothers Building (1910–11,
  James Macfarlane McLuckie; Canadian
  Register place 7893), six-storey warehouse
  for Boyd and Fordham, hardware and
  chandlery suppliers; 85 singles today
  (operator Affordable Housing Societies;
  the way's flats=85 exactly). BUILT:
  client/assets/buildings/columbia-house
  .png — 2458×2041, sha256 44704118…,
  EXACTLY 2× its draw rect + registry entry
  [136259219, 'columbia-house']. The sign
  stack was transcribed from the operator's
  own then-and-now photograph (the register
  lists painted-signage remains as
  character-defining but does not transcribe
  them): GORDON & BELYEA / SHIP CHANDLERY /
  ENGINEERING MINING / MILL & LOGGING
  SUPPLIES / IRON PIPE & FITTINGS /
  WATERWORKS SUPPLIES — all 95 letters and
  3 ampersands verified in the master and
  again in the composite; 392 letter columns
  protected at repeat exactly 1. Master 1
  REJECTED on massing (four upper rows
  against the documented five; its
  lettering was exact); master 2 ACCEPTED.
  DISCLOSED: window grouping reads 3-3-3
  against the documented five-window centre
  group — both masters drew it so against an
  explicit prompt; generation demonstrably
  does not converge, recorded rather than
  silently shipped. Proof: rfc004_art040
  _test 17/17 (68.8% painted), ART-021..039
  superseded in place (dressed count 24),
  WO34 117/117, BOOT OK. Commit 621b913.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 041 — PHOENIX HOTEL DONE
  2026-11-24 (receipts/RFC004-ART-041.md):
  twenty-first advance (the slice past the
  021–040 range). Phoenix Hotel, OSM way
  297417368, 237 E Hastings — 1908, Henry B.
  Watson for V.W. Haywood (Canadian Register
  place 8501), five-storey glazed-brick
  hotel, built as the Empress Hotel and the
  "Old Hotel Empress" after 1912 (the Hotel
  Empress collision excluded on the record —
  ART-038's building, across the shared
  party wall); Toi Shan Benevolent Society
  apartments today. LANE HISTORY, on the
  record: the original lane died silently at
  the finish line — asset built and signed,
  registration, suite and receipt durable
  but uncommitted; the completion lane
  audited every claim firsthand (including
  visual sign inspection: PHOENIX HOTEL
  exact) and committed the exact 25-path
  delta. BUILT: client/assets/buildings/
  phoenix-hotel.png — 474×2578, sha256
  6334bf5c…, EXACTLY 2× its draw rect +
  registry entry [297417368,
  'phoenix-hotel']. FOUR masters: master 3
  REJECTED as a build source on arithmetic —
  its fascia letters span ~485 px against
  the entire 474 px draw target, so no
  native-pixel plan could carry the sign
  without amputating the facade; master 4
  ACCEPTED (documented massing: three bay
  floors over a flat sash floor over the
  storefront; sign letter-exact; 212 letter
  columns protected). DISCLOSED: the fascia
  sign is hotel-era dress — the register
  lists no signage as character-defining;
  the name it carries is the building's own
  documented name, letter-exact. Proof:
  rfc004_art041_test 17/17 (91.4% painted),
  ART-021..040 superseded in place (dressed
  count 25), WO34 121/121, BOOT OK. Commit
  689d0e0. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 042 — VANCOUVER POLICE ANNEX
  DONE 2026-11-24 (receipts/RFC004-ART
  -042.md): twenty-second advance.
  Vancouver Police Annex, OSM way 297829048,
  236 E Cordova — the 312 Main complex's
  Cordova Annex, opened 1978 (City Council
  report RTS 0990; RFP PS20110558). BUILT:
  client/assets/buildings/vancouver-police
  -annex.png — 2899×2184, sha256 e09d50bd…,
  EXACTLY 2× its draw rect + registry entry
  [297829048, 'vancouver-police-annex'].
  Master 1 ACCEPTED (fascia VANCOUVER
  POLICE letter-exact; the crest is the
  department's own — crown, wreath, shield,
  dogwood, its scroll in miniature);
  master 2 REJECTED (its crest scroll read
  SERVAMUS, not this department's; an
  extraneous dogwood device; an undocumented
  darker slab). 984 letter/crest columns
  and 204 rows protected at repeat exactly
  1. FLOORS DISCREPANCY DISCLOSED, not
  silently picked: the City's documents say
  four floors, the OSM way tags
  building:levels=3 — the portrait carries
  four window bands per the City's record
  for its own building. Collisions excluded:
  312 Main itself (WO-9's, a different way),
  the demolished 1914 headquarters, the
  1932 Coroner's Court next door. Proof:
  rfc004_art042_test 16/16 (82.2% painted),
  ART-021..041 superseded in place (dressed
  count 26), WO34 125/125, BOOT OK. Commit
  b3c0175. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 043 — OLIVIA SKYE DONE
  2026-11-24 (receipts/RFC004-ART-043.md):
  twenty-third advance. Olivia Skye, OSM
  way 299584083, 41 E Hastings — 2018,
  Perkins+Will for the Atira Development
  Society, 13 storeys in every source, 198
  homes on the former United We Can bottle
  depot site; named for Marnie
  Crassweller's daughters. BUILT:
  client/assets/buildings/olivia-skye.png —
  1993×2456, sha256 fa445c09…, EXACTLY 2×
  its draw rect + registry entry
  [299584083, 'olivia-skye']. THE SIGN
  AUDIT IS A NEGATIVE: the facade carries
  NO name sign in the developer's record or
  photograph, so none was portrayed — a
  master inventing lettering would have
  been rejected, and neither master did.
  Protection was measured on the artwork
  itself: cell-grid detection found exactly
  the documented FOURTEEN Judy Chartrand
  art-glass panels at their documented
  positions; 408 columns and 872 rows
  intersecting them protected at repeat
  exactly 1. Master 1 ACCEPTED (thirteen
  levels in documented order, panels whole,
  daytime palette); master 2 REJECTED
  (evening palette against the documented
  daytime building; red band one floor
  below the crown). Proof:
  rfc004_art043_test 18/18 (87.9% painted),
  ART-021..042 superseded in place (dressed
  count 27), WO34 129/129, BOOT OK. Commit
  676e299. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 044 — BEIJING BUILDING DONE
  2026-11-24 (receipts/RFC004-ART-044.md):
  twenty-fourth advance. Beijing Building,
  OSM way 299568581, 87 E Pender — 1901,
  two storeys of warm red brick at Pender
  and Columbia (the operator Prospero's own
  record and its three facade photographs;
  no individual Canadian Register entry
  exists in the sources consulted, stated
  as found). BUILT: client/assets/
  buildings/beijing-building.png — 952×2470,
  sha256 f84a8a76…, EXACTLY 2× its draw
  rect + registry entry [299568581,
  'beijing-building']. Identity verified
  three ways before art was trusted (shipped
  geometry, the OSM way's own tags incl.
  its website tag to the operator's page,
  the operator's photographs). THE SIGN
  AUDIT IS A NEGATIVE: the facade carries
  no building name sign — only tenant
  signage — so none was portrayed (the
  ART-043 rule); no master invented one.
  Master 3 ACCEPTED (two storeys exactly,
  textured brick, six tall windows, triple
  recessed banding, continuous white
  canopy); masters 1, 2, 4 REJECTED (flat
  salmon brick and a flying cornice;
  three-storey massing in perspective; the
  chamfer drawn as a second elevation
  plane). No protected feature exists on
  this building, so no line was held at
  repeat 1; width by a −58 column drop
  plan, height by a block-proportional
  +417 row plan. DISCLOSED: the master's
  stepped parapet cap stands in place of
  the real chamfered cornice (chamfer and
  its window not portrayed); a doubled
  canopy slab; a three-bay ground floor
  against the documented five-plus bays.
  Proof: rfc004_art044_test 17/17 (80.4%
  painted), ART-021..043 superseded in
  place (dressed count 28), WO34 133/133,
  BOOT OK. Commit a2874b1. TEST-VERIFIED
  in-tree. NOT deployed.
- RFC-004 ART 045 — CHENG WING YEONG TONG
  SOCIETY BUILDING DONE 2026-11-24
  (receipts/RFC004-ART-045.md): twenty-fifth
  advance. Cheng Wing Yeong Tong Society
  Building, OSM way 299568582, 79 E Pender —
  Canadian Register id 7836: Italianate
  lower floors built 1911 for Lang Kwan
  (Campbell and Dawson; 1915 drawings
  signed by W.H. Chow), third-storey
  extension 1925–26 by Henry Holdsby
  Simmonds as the Tong's purpose-built
  hall; three storeys in every source.
  BUILT: client/assets/buildings/
  cheng-wing-yeong-tong.png — 731×2500,
  sha256 f72b0668…, EXACTLY 2× its draw
  rect + registry entry [299568582,
  'cheng-wing-yeong-tong']. THE GLYPH
  AUDIT, settled on evidence: the
  building's only permanent lettering is
  the pediment inscription, and it is
  Latin — "1926" over "CHENG WING YEONG
  TONG" (digits exact; all 19 letters
  exact, verified in the master and again
  in the shipped composite; 447 name-band
  letter columns measured and protected).
  The Chinese calligraphy in the
  photographic record (balcony banners, the
  Ho Inn-era signboard) is changeable
  dressing transcribed by no source, so no
  glyphs were invented — the signboard is
  portrayed present and blank (the ART-043
  no-invention rule applied to glyphs).
  Master 2 ACCEPTED (three-light sash row,
  recessed loggia with balustrade, blank
  signboard, asymmetrical storefront);
  masters 1, 3, 4 REJECTED (window form;
  two-light windows and floating lit
  rectangles; white surround and
  undocumented bricked-up patches).
  DISCLOSED: the digit-band protection
  measurement returned only 5 columns —
  weak, recorded as such; the digits
  survived on detail-energy steering and
  were verified exact in the composite
  rather than assumed. Proof:
  rfc004_art045_test 18/18 (70.0% painted),
  ART-021..044 superseded in place (dressed
  count 29), WO34 137/137, BOOT OK. Commit
  e277732. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 046 — AFTON HOTEL DONE
  2026-11-24 (receipts/RFC004-ART-046.md):
  twenty-sixth advance. Afton Hotel, OSM
  way 297417371, 249 E Hastings — 1912,
  Arthur Julius Bird for R. B. Hamilton
  (Canadian Register place 8507), four
  storeys; the Ovaltine Café at grade from
  1942, its projecting sign a 1942 Wallace
  Neon arrow — both neon signs
  register-listed character-defining
  elements. BUILT: client/assets/
  buildings/afton-hotel.png — 562×2522,
  sha256 5f14d44c…, EXACTLY 2× its draw
  rect + registry entry [297417371,
  'afton-hotel']. THREE permanent signs
  and a plaque, all letter-exact in the
  master and again in the composite:
  the blade's OVALTINE and the arrow's
  CAFE, the panel's AFTON over HOTEL, the
  storefront script "Ovaltine Cafe", the
  249 plaque. SIX masters: master 1
  ACCEPTED; the rest REJECTED (casement
  window form and panel placement; the
  script reading "Gafe" — G for C; five
  storeys against the documented four; a
  ribbon sign scrambling word order; the
  blade misspelling OVALTINNE). THE
  SURGERY WAS THE SERIES' HARDEST,
  disclosed: the master's measured sign
  ink (~600 columns) overruns the 562
  budget and four global builds were
  composed and rejected on inspection
  (door erased by the detail drop; the
  script's C arc lost; protection
  arithmetic overrun) — the shipped build
  is BAND-SEGMENTED column surgery, seams
  inside the string course, storefront
  cornice and fascia, no sign crossing a
  seam, per-band protection incl. the door
  leaf and 249 plaque. Proof:
  rfc004_art046_test 19/19 (81.8%
  painted), ART-021..045 superseded in
  place (dressed count 30), WO34 137/137
  (registry 33 footprints), BOOT OK.
  Commit 72b2208. TEST-VERIFIED in-tree.
  NOT deployed.
- RFC-004 ART 047 — A. MacDONALD AND
  COMPANY BUILDING DONE 2026-11-24
  (receipts/RFC004-ART-047.md):
  twenty-seventh advance. A. MacDonald and
  Company Building, OSM way 136251319, 40
  Powell St — the Winnipeg wholesale
  grocer's West Coast depot, built 1898 to
  William Blackmore's design (Canadian
  Register place 2257), extended upward in
  1912 by his son Edward Evans Blackmore;
  envelope virtually unaltered. BUILT:
  client/assets/buildings/
  a-macdonald-building.png — 1027×2515,
  sha256 a61b4d53…, EXACTLY 2× its draw
  rect + registry entry [136251319,
  'a-macdonald-building']. THE SIGN AUDIT
  IS A NEGATIVE: no permanent sign in the
  register's elements or either photograph,
  so none was portrayed; the 1910s painted
  "A. MACDONALD WHOLESALE." wall sign
  stands on a side wall in a Hotel Europe
  photograph — not this facade, neither
  transcribed nor invented (the ART-045
  rule). FIVE masters: master 5 ACCEPTED
  (five fenestration rows exactly, clean
  two-pane double-hung sashes, three shop
  windows with the centre widest,
  full-height end doorways, basement
  slots, exactly two windows lit); the
  rest REJECTED (four-pane top lights;
  doorways demoted into the basement band;
  six levels, twice, one with an invented
  face in a lit window). FLOORS
  DISCREPANCY DISCLOSED: the register's
  Description says "five storey" while its
  own narrative says the 1912 work
  extended it "to six storeys"; OSM tags
  6 and a 2025 City DPB report calls it
  six-storey — both photographs show FIVE
  fenestration rows on the Powell
  elevation, matching the register's
  description, and the portrait carries
  five; the six-counts stand unreconciled
  on the record. The surgery was the
  gentlest of the series: repeat only
  (+30 columns, +459 rows, nothing
  dropped). Proof: rfc004_art047_test
  18/18 (71.0% painted), ART-021..046
  superseded in place (dressed count 31),
  WO34 145/145, BOOT OK. Commit 665bca2.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 048 — THE ANCHOR DONE
  2026-11-24 (receipts/RFC004-ART-048.md):
  twenty-eighth advance. The Anchor, OSM
  way 136251321, 189 Columbia St — the
  City Hotel, 90 Alexander (Canadian
  Register place 2812): four-storey brick
  hotel built in stages 1905–1912, first
  City Hotel then Anchor Hotel, Bill
  Swanson's hotel; three-street frontages,
  the flattened corner at Powell &
  Columbia cut for the CPR right-of-way.
  BUILT: client/assets/buildings/
  the-anchor.png — 1755×2323, sha256
  f95506f5…, EXACTLY 2× its draw rect +
  registry entry [136251321, 'the-anchor'].
  THE SIGN AUDIT IS A NEGATIVE: no
  permanent name sign in the register's
  elements or on any facade in the
  photographic record, so none was
  portrayed; tenant banners at the arcade
  are changeable dressing, not portrayed.
  Master 2 ACCEPTED (four storeys exactly,
  six bays plus the chamfered corner bay
  as a flat angled face, cornice wrapping
  the chamfer, six-arch arcade, exactly
  four windows lit); masters 1, 3, 4
  REJECTED (the chamfer drawn as a rounded
  turret, twice; five storeys; perspective
  skew). Repeat-only surgery (+697
  columns, +150 rows, nothing dropped).
  STOREYS DISCLOSED: register + OSM count
  four heritage storeys and the portrait
  carries four; the 2016–2021 redevelopment
  added two setback glass storeys above
  the parapet (real, standing today, NOT
  portrayed) while the current leasing
  record lists five storeys in the same
  breath as describing two added levels —
  the contradiction stands on the record.
  Proof: rfc004_art048_test 18/18 (65.5%
  painted), ART-021..047 superseded in
  place (dressed count 32), WO34 149/149,
  BOOT OK. Commit 8aa1d8e. TEST-VERIFIED
  in-tree. NOT deployed.
- RFC-004 ART 049 — MISSION HOUSE DONE
  2026-11-24 (receipts/RFC004-ART-049.md):
  twenty-ninth advance. Mission House, OSM
  way 136259207, 150 Alexander St —
  Canadian Register place 7951: five-storey
  brick, 1912, Braunton & Leibert for the
  Vancouver Rescue Mission (B.C. Protective
  Association), designed for 300 men a
  night; condo conversion 1982. BUILT:
  client/assets/buildings/mission-house
  .png — 1010×2085, sha256 c7993f2c…,
  EXACTLY 2× its draw rect + registry
  entry [136259207, 'mission-house']. THE
  SIGN AUDIT IS A NEGATIVE: no permanent
  name sign in the register's
  character-defining elements, so none was
  portrayed. Master 2 ACCEPTED (five
  storeys exactly, brick pilasters with
  pale cement cap mouldings at each floor
  band, string courses, stone lintels and
  sills, corbelled cornice, ground floor
  of two huge multi-pane windows flanking
  the central door with transom, exactly
  four windows lit); master 1 REJECTED on
  material (pilasters drawn as full-height
  pale stone classical columns, where the
  register documents brick pilasters with
  stone confined to lintels/sills);
  master 3 REJECTED on invented interior
  vignettes (amber barrel/crate shapes in
  the glass) and an undocumented awning.
  STOREYS DISCLOSED: register + OSM count
  five and the portrait carries five; a
  current strata listing record calls it
  six storeys in the same breath as
  agreeing on 1912/1982 — the six-count
  stands unreconciled on the record.
  Proof: rfc004_art049_test 18/18 (76.6%
  painted), ART-021..048 superseded in
  place (dressed count 33), WO34 153/153,
  BOOT OK. Commit 275a9e4. TEST-VERIFIED
  in-tree. NOT deployed. NEXT IN SLICE
  ORDER: The Van Horne (way 136571591) —
  ART-050, IN FLIGHT at this pass, not
  booked.
- JOBS DIALS FRAME FIX DONE 2026-11-24
  (receipts/JOBS-DIALS-FRAME.md): F-15's
  routed finding closed in the source.
  TWO HALVES, TWO AGES: the pixelsPerMeter
  half was ALREADY fixed in client source
  by the earlier JOBS-SCALE-FIX lane
  (commit d2d485c — client/js/jobs.js reads
  DTES_DATA.meta = 32); the live defect was
  the walk speed: walkPxPerSec 111 →
  44.44 in client/js/jobs.js. Canon twice
  over: DESIGN-SPEC §3.4 "Walk 5 km/h" and
  the DIAL-SHEET's walkMetersPerSec 1.389 —
  5 km/h = 25/18 m/s × 32 px/m = 400/9 =
  44.44 px/s. The old value in the shipped
  frame was 3.47 m/s = 12.49 km/h, 2.5× the
  intent. RECORDED ODDITY: 111 was never
  5 km/h in ANY frame — at 8 px/m it is
  ≈50 km/h, and 5 km/h there would have
  been 11.11; the value reads as a ×10
  slip from its own comment, preserved
  through two restatements. PROBE (seeded,
  a 45,727 px errand on the job machine's
  own clock): marker 110.99 px/s =
  12.49 km/h → 44.44 px/s = 5.00 km/h;
  completion 412 → 1,029 game-s. PRICING
  WAS ALREADY TRUE and no rate was
  touched (the scale-fix half had done
  it). The DIAL-SHEET row + canonical
  snapshot and the credits jobs wall were
  re-captured in the same change (both
  re-capture-by-design surfaces). Proof:
  the lane's full baseline battery
  identical before and after (jobs 47/47,
  jobs2 26/26, dial_sheet 203/203,
  budget_test 26/26, BOOT OK, and the rest
  of the named set). FINDINGS ROUTED FROM
  THIS LANE, all since closed: budget.mjs's
  hardcoded 111 (next entry), the credits
  stain/sleep wall reds (entry after), the
  explorer_route stale pins (entry below).
  Commit 48d3fe4. TEST-VERIFIED in-tree;
  the shipped dist still carries 111 until
  the next assembly. NOT deployed.
- BUDGET DIAL-READ COMPLETION DONE
  2026-11-24 (receipts/BUDGET-DIAL-READ
  .md): the jobs-dials lane's routed
  finding closed. LANE HISTORY, on the
  record: the first lane died silently
  AFTER implementing — budget.mjs and
  budget_test.mjs sat modified and
  uncommitted in the worktree; the
  completion lane audited the inherited
  diff rather than redoing it, and the
  audit verdict was SOUND AS INHERITED, no
  repair needed or made. THE FIX:
  tools/playtest/budget.mjs imports
  JOBS_DIALS from dist/js/jobs.js — the
  TESTED tree, which is the correct tree:
  the harness budgets the shipped bundle,
  and reading client instead would budget
  against a dial the tested game does not
  carry — and derives JOB_LEG_SPEED_PX_S
  from it; the suite's pinned equality is
  replaced by an identity check against
  the tested tree's own dial, so the suite
  now proves DERIVATION, not a number.
  PROOF, BOTH TREES 26/26: shipped dist
  (dial 111) → pure ride 444 s, phase
  budget 1,391 s — bit-identical to the
  pre-fix figures; scratch assembly at
  44.44 → ride 1,108 s, budget 3,384 s,
  nothing restated by hand. At the next
  dist assembly the harness self-adapts —
  no restatement owed by that lane, which
  is the point of the fix. Commit 7045539.
  TEST-VERIFIED in-tree, harness tooling
  only. NOT deployed.
- CREDITS WALL REPAIR DONE 2026-11-24
  (receipts/CREDITS-WALL-REPAIR.md):
  credits_test 91/91 ALL PASS. TWO
  DISTINCT DEBTS, diagnosed hash by hash:
  (1) STAIN — commit 43ce4e4 (death-cause
  wiring) changed stain.js and that lane
  DID re-sign it (manifest latest == disk,
  f99418b9…), but nobody re-captured the
  wall; the wall still carried the
  v13-integration hash. (2) SLEEP —
  commit 13794d9 (the sleep projection
  fix) changed sleep.js, receipted but
  never re-signed and never wall-captured;
  the change was verified legitimate
  landed work, not a regression (its own
  suite passes 12/12 on the current file),
  so sleep.js was re-signed as it stands
  (sha256 854286ad…) and both wall entries
  re-captured from the signed files on
  disk. NO SOURCE FILE EDITED by this
  lane. Proof: credits_test 91/91 (wall
  section 7/7 organelles: wall ==
  manifest == disk), stain 38/38,
  death_causes OK, night_loop_space 12/12,
  BOOT OK. NAMED REMAINDER at booking:
  credits_test exited 1 despite ALL PASS —
  an async straggler crash at
  start-screen.js:124 under the test's DOM
  stub — since closed by the start-screen
  red family repair (entry below).
  Commit 0f73524. TEST-VERIFIED in-tree.
  NOT deployed.
- EXPLORER-ROUTE SUPERSESSION DONE
  2026-11-24 (receipts/EXPLORER-ROUTE
  -SUPERSESSION.md): test-expectation work
  only — no game code changed. F-13's
  pinned split (529 reachable / 277
  unreachable, booked in pass 5) was
  superseded by F-16's street carve: the
  pins now read 661 REACHABLE / 145
  UNREACHABLE. THE EVIDENCE: an old-tree
  reproduction (the current dist tree with
  ONLY the pre-carve map.js swapped back
  in) measures EXACTLY 529/277 — the pin
  was true when written; between F-13's
  pin (3cbf489) and HEAD exactly one
  commit touches the map (21cce57, F-16);
  the per-waypoint delta reconciles cell
  by cell — 132 flipped unreachable →
  reachable, 0 flipped back, and EVERY
  cell that blocked a flipped waypoint in
  the old tree is a cell the carve cleared
  (378,039 cells recomputed from the
  shipped semantics), 132/132 fully
  explained, no other mechanism needed.
  130 of the 132 flipped stand-points sit
  under dealt footprint polygons — the
  swallowed ground itself, which is
  precisely what the carve yields back.
  The suite's convictions are unchanged
  (as-run shape ≤1 visit; fixed shape ≥30,
  measured 50 in the same 12 sim-minutes).
  Proof: explorer_route_test 14/14,
  budget_test 26/26, BOOT OK. Commit
  b3675f8. TEST-VERIFIED in-tree. NOT
  deployed.
- CORNERS DRIFT ADJUDICATION DONE
  2026-11-24 (receipts/CORNERS-DRIFT.md):
  the two reds were TWO DIFFERENT THINGS.
  (a) zone_derivation_test was never a
  count dispute — its only FAIL was the
  build-corners compiler binary MISSING
  (ENOENT): collateral of the Nov 24
  estate-wide stale-target sweep, which
  wiped tools/rust/target. The compiler
  was rebuilt from HEAD (cargo build
  --release --bin build-corners) and the
  suite passes 42/42, exit 0. NAMED
  REMAINDER: any future target-dir sweep
  re-breaks that one check until the
  compiler is rebuilt; the failure mode
  is loud (ENOENT in the check name),
  never silent. (b) bundle_test was a
  STALE EXPECTATION: the Garlane Pharmacy
  face (pender-street_n_main-street-gore
  -avenue) carried two derived entries at
  65196b7 (8 px/m; pieces of 3 + 5
  members); the WORLD-SCALE commit
  cff6297 (8 → 32 px/m) regenerated the
  corners from converted anchors and the
  rescaled geometry decomposes into ONE
  piece holding all 8 members — members
  conserved exactly (3 + 5 = 8, the union
  list), ground conserved (the merged
  polygon spans the union), compiler
  source UNCHANGED across the range, and
  the HEAD compiler reproduces the
  shipped client/data/corners.json BYTE
  FOR BYTE (sha256 1c96a271…). VERDICT:
  legitimate world change, not a
  derivation regression. The pins were
  superseded in place in bundle_test.mjs:
  derived 74 → 73, all-zones 80 → 79,
  anchored-retail 15 → 14, with a
  SUPERSEDED comment block recording the
  old values, the causing commit and the
  conservation evidence. Proof:
  bundle_test 63/63 exit 0 (was 61/63
  exit 1), zone_derivation 42/42 exit 0,
  corners 45/45, dial_sheet 203/203, BOOT
  OK; the before/after sweep shows the
  only suite-state changes are these two
  suites, red → green. Commit 2f16456.
  TEST-VERIFIED in-tree. NOT deployed.
- START-SCREEN RED FAMILY REPAIR DONE
  2026-11-24 (receipts/START-SCREEN-REDS
  .md): the credits_test exit-1 straggler
  and four loop-suite crashes were ONE
  FAMILY with ONE cause. SURVEY: of 163
  suites, exactly 5 reds carried
  start-screen.js frames (credits_test —
  91/91 ALL PASS but exit 1 on the
  straggler — plus integration_closure,
  respawn_body, secret_loop and
  unwired_world_loop, all crashing at
  start-screen's dismissal). DIAGNOSIS:
  THE STUB SIDE OWNS IT. start-screen.js's
  boot entry fires at import wherever a
  suite's document stub answers
  getElementById('start-screen'), and it
  dereferences classList, setAttribute and
  getAttribute on the root — members the
  replicated per-suite elStub lacked
  (census: 44 copies lacked setAttribute;
  exactly ONE, credits_test's, lacked
  classList). In a real browser the root
  is index.html's section element and
  carries all three unconditionally — the
  game code is sound and was NOT TOUCHED.
  FIX: the canonical stub contract in
  tools/boot_test.mjs completed
  (setAttribute, getAttribute: () => null)
  and the 5 red copies brought to it —
  6 files, +13/−0, insertions only; no
  suite logic, no expectation, no game
  file changed. PROOF: all five suites
  green INCLUDING EXIT CODES (credits
  91/91 exit 0; integration_closure 21,
  respawn_body 32, secret_loop 21/21,
  unwired_world_loop 8/8); the after-sweep
  ran 165 suites with 3 red and ZERO
  start-screen frames — bundle_test and
  zone_derivation_test (the corners drift,
  since closed by the adjudication above)
  and transit_live_test. NAMED REMAINDERS:
  transit_live's one red is a LIVE-FEED
  VARIANCE check ("rider ends at stop B"
  against live vehicle 8101's geometry at
  run time; every other live check
  passes) — recorded for the transit
  owner, not a code red and not repaired
  here; and 38 further elStub copies
  still lack the members but never load
  start-screen — the canonical contract
  now carries them; not churned. Commit
  6ca42dc. TEST-VERIFIED in-tree. NOT
  deployed.
- PLAYTEST WAVE 2 DONE 2026-11-24
  (receipts/PLAYTEST-WAVE2.md): embodied
  re-tests on a FRESH dist build of HEAD
  3121340 (Build-Id skidz-bundle-wave2
  -9bc0f1b59364, 466 files, inventory
  sha256 9bc0f1b5…), built the repo's own
  way; dist/ restored byte-identical to
  shipped v13.1 afterwards. NOT deployed.
  STEP 0 SETTLED THE BROWSER QUESTION:
  the harness's Chromium launches and
  boots the wave build (full chrome
  5,417 ms; headless shell 1,095 ms) —
  F-16's receipt's SIGTRAP claim did not
  reproduce in any session all wave.
  VERDICTS: (a) X1 explorer — F-13
  PROVEN-FIXED EMBODIED: PASS, 45 of 811
  waypoints visited (v13.1 as-run: 0;
  F-13's prediction ≥30; its headless
  mirror 35); the run's own plan counts
  666 routable / 145 named unreachable,
  reported with provenance alongside
  F-13's ceiling figures, not merged;
  zero deaths, zero crash-oracle hits.
  (b) S9 recovery — F-10 PROVEN-FIXED on
  this build: PASS 3/3 (UNREACHED on
  v13.1; the navigation race did not
  recur); wipe minted a new account,
  restore returned the original —
  sameAccount=true. (c) F-02 traffic
  probe — STILL-PRESENT, BAND-WIDE: zero
  vehicle contact at all five spots
  across game hours 7–12; S6's dead tile
  is not a tile defect (the one health
  loss, at Carter-Cotton, is proven
  starvation from the snap trail, not
  traffic). Side-proof: post-F-16 the
  pilot could stand on the band centre
  and both Main lanes — the carve holds
  embodied. DISCLOSED IN THE RECEIPT: the
  committed traffic-probe.mjs could not
  run as written (session.ctx() /
  session.close() do not exist on the
  harness Session) — a faithful port ran
  instead; that debt is closed by the
  tooling repair entry below. (d) 03:00
  DARKNESS — CAPTURED, the capture owed
  since v12: 001-night-0300.png, sha256
  9e49ea84…, in-frame HUD reads DAY 1
  03:00, tap agrees (state play,
  exposureBand hidden); near-black beyond
  the player's light radius, all UI
  draws, materially darker than the
  evening frame; the v12-era renderer
  crashes around this capture did not
  recur in any of three runs (run 1
  passed 03:00 unshot — its driver's
  day≥2 condition, the day counter rolls
  at dawn; run 2 killed by a runtime
  restart at hour 2; run 3 completed in
  40.2 wall-min). The harness cannot set
  the clock, so 03:00 was reached by
  playing through the night. Commit
  c4b7f30. TEST-VERIFIED in-tree at
  3121340. OPERATIONALLY-VERIFIED still
  waits on a post-v13.1 deploy + Zack's
  reload.
- PLAYTEST TOOLING REPAIR + WAVE-2 RUNS
  LANDING DONE 2026-11-24
  (receipts/PLAYTEST-TOOLING-REPAIR.md):
  wave 2's two tooling debts closed.
  (1) PROBE REPAIRED AND PROVEN RUNNING:
  tools/playtest/traffic-probe.mjs now
  follows the wave-2 scratch port exactly
  — session.page + session.tap() +
  makePilot(session, 'survivor') from
  personas.mjs in place of the
  nonexistent session.ctx(), and
  session.finish('traffic-probe', []) in
  place of session.close(); the dead
  OUT/mkdir block dropped; per-spot
  records also written via session.log.
  PROOF RUN of the committed file against
  a scratch dist assembled from HEAD
  c4b7f30 (Build-Id skidz-bundle-tooling
  -repair-c4b7f30, DWELL_MS=10000): exit 0,
  no API errors, all five spots executed,
  session.jsonl + summary.json written;
  measured zero vehicle contact at every
  spot (hours 7–10) — consistent with
  wave 2's F-02 verdict; the short dwell
  claims no new F-02 evidence either way,
  named in the receipt. (2) WAVE-2 RUNS
  LANDED in git under tools/playtest/
  runs/skidz-bundle-wave2-9bc0f1b59364/
  (the v13.0 precedent, 722e009):
  runs-index.json + scorecards.json/.md
  REGENERATED from all completed scratch
  summaries through run.mjs's own
  scorecards code path — the set sitting
  in the tree covered only S9 + X1
  (generated before traffic and night
  finished); the landed set covers all
  four completed sessions (S9 PASS, X1
  PASS, traffic-probe, night-0300-capture
  CAPTURED-0300; the two aborted night
  runs have no summary.json and stay
  unindexed, per collectSummaries' own
  rule). Regeneration also put the 03:00
  luminance into the scorecards' visual
  section (night-0300 mean 41.4,
  brightFraction 0.035). The darkness
  capture landed at its scratch-mirrored
  path with sha256 9e49ea84… — identical
  to the scratch original, the wave-2
  receipt's published hash, and the
  committed blob. dist/ restored and
  verified byte-identical to shipped
  v13.1 after the proof run. Commit
  2b32c13. TEST-VERIFIED in-tree. NOT
  deployed.
- F-02 — TRAFFIC DIAGNOSED + FIXED
  2026-11-24 (receipts/F02-TRAFFIC-FIX
  .md): wave 2's STILL-PRESENT band-wide
  verdict (booked above) is SUPERSEDED
  IN-TREE by this fix; the wave's verdict
  stands as the true record of the
  pre-fix build. DIAGNOSIS — THE DEFECT
  WAS THE LOOP, NOT THE COLLISION: the
  collision check exists and fires —
  headless at hour 10 with 360 s dwells,
  the UNMODIFIED code ran the player over
  at the centre spots (Cambie 2 hits,
  Main-centre 3 hits, every hit exactly
  CAR_TUNING.hitDamage 20, cause
  'traffic'). But avenue vehicles were
  dealt across and wrapped around the
  whole WORLD frame (Map.width 220,589
  px) while the dealt avenue network
  spans only x ∈ [134,675, 220,589]
  (85,914 px) — 61% of every car's loop
  ran off-network through open territory
  (cross streets: 70% off-network), so
  under the wave's embodied conditions
  (rush hour, 0.05 s frame clamp, 45
  game-s dwells) the unmodified code
  reproduces wave 2 exactly: zero contact
  at all five spots, nearest Hastings car
  8,028 px away. The bus deck had this
  exact defect and was already fixed for
  it in map.js ("enters and leaves at the
  dealt street network's own edges, not
  the world frame's"); cars never got the
  same fix. Spawn counts, routes, speeds,
  lanes and CAR_TUNING were all innocent
  and untouched. FIX (client/js/
  v1-entities.js only, 3 sites): each
  vehicle now deals and wraps on its own
  road's extent ±150 px — init spawn,
  updateTraffic wrap, and the cybertruck
  cruise wrap — the bus deck's shape.
  PROOF (same probe shape, before →
  after, hour 10 / 360 s): Cambie-centre
  2 → 6 hits; Main-centre 3 → 6 hits;
  Carter-Cotton 0 passes → 4 passes /
  4 run-overs; lane-line controls up
  likewise. Embodied shape post-fix:
  Carter-Cotton takes a run-over inside a
  single 45 game-s rush dwell. SIDEWALK
  CONTROL (spawn point 0): zero contact,
  nearest car 206 px — legitimate
  behaviour intact. Suites identical
  before/after, no expectation moved:
  BOOT OK, spawn_traffic 52/52,
  stale_traffic 10/10, transit OK, fare
  18/18, integration OK, live_defects
  16/16, integration_closure 21/21,
  last_remainders 39/39. NAMED REMAINDERS
  on the receipt: a single short rush
  dwell is still a coin flip per spot
  (per-direction pass interval on
  Hastings is now ~1–2 min at rush speed;
  contact is routine on game-minute
  timescales, not guaranteed inside one
  short dwell); and the two lane-named
  spots (y 137065 / 137175) remain outside
  every vehicle's path under the shipped
  ±18/±15 lane convention — documented,
  suite-pinned design that spawn-safety
  proofs and the service vehicles' lane
  snap also ride on; moving lane lines is
  a geometry decision above this lane,
  recorded as a fact for that call.
  Commit 3e8232a. TEST-VERIFIED in-tree.
  NOT deployed — OPERATIONALLY-VERIFIED
  waits on a post-v13.1 deploy + embodied
  re-probe.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 6): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 7 SCOPE NOTE
  2026-11-24: this pass records the two
  completions landed since closure pass 6 —
  ART-050 (The Van Horne) and ART-051
  (East), the art slice continuing
  outward. ART-050 was noted IN FLIGHT at
  pass 6 and not booked there; it is
  booked here. Every entry below was
  verified against its receipt on disk
  (wsign verify OK), the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file, before
  writing. ART-052 (Alexander Residence,
  way 136251344) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as each receipt states
  them: TEST-VERIFIED in-tree is not
  deployed, and no entry below promotes a
  boundary its receipt did not.
- RFC-004 ART 050 — THE VAN HORNE DONE
  2026-11-24 (receipts/RFC004-ART-050.md):
  thirtieth advance. The Van Horne, OSM
  way 136571591, 22 E Cordova — strata
  LMS2636, 166 homes, brick-and-concrete
  loft building opened 1996 (UBC Allard
  study + DIME Chronicle: "the eight-
  storey Van Horne tower"), same developer
  as Carrall Station across the street
  (the standing confusion risk, excluded
  on the record); named for Sir William
  Cornelius Van Horne of the CPR. BUILT:
  client/assets/buildings/the-vanhorne
  .png — 3450×2577, sha256 0b2db469…,
  EXACTLY 2× its draw rect + registry
  entry [136571591, 'the-vanhorne']. THE
  SIGN AUDIT IS A NEGATIVE: no permanent
  name sign in the photographic record
  and no heritage register names one, so
  none was portrayed; tenant signage is
  changeable dressing, neither
  transcribed nor invented. SIX masters:
  generation ran long on seven-level
  massing — masters 1–4 REJECTED on
  massing (seven, seven, seven, six
  levels against the documented eight;
  master 2 also slit windows, a dome on a
  flat bay, an invented plinth; master 3
  also an unreadable black-lattice ground
  floor; master 4 also a pergola crown
  and most windows lit); master 5
  REJECTED on form (a rail floating
  across the ground floor, cage-lattice
  mullions, pergola crown); master 6
  ACCEPTED (eight levels exactly — seven
  window rows over the ground floor,
  seven string courses measured before
  acceptance; warm red-brown brick, pale
  peach string courses and parapet, dark
  balcony columns, the rounded Carrall
  corner stack of curved bays under a
  smooth pale dome cap, exactly two
  windows lit, no lettering). Repeat-only
  surgery on both axes (content 1782×1269
  → target; columns max 2 copies, rows
  max 3, nothing dropped). STOREYS
  DISCLOSED: every building record counts
  eight and the portrait carries eight;
  the OSM way alone tags building:levels
  13 — the double-height loft floors are
  the plausible source, stated as
  speculation on the receipt, and the
  13-count stands unreconciled. Lesser
  discrepancies ride along: built 1996
  (way + UBC) vs 1997 (most MLS), and the
  UBC study's 147 units vs the strata's
  166. DISCLOSED ARTIFACTS: blue-grey
  glass, balconies on every balcony bay,
  the ground floor reading as glazed
  entries where Cordova also carries
  storefronts, the smooth dome vs the
  real cap's terraces, surround wedges at
  the corner curve. Proof:
  rfc004_art050_test 18/18 (76.1%
  painted), ART-021..049 superseded in
  place (dressed count 34), WO34 157/157,
  BOOT OK. Commit 2a5eff3. TEST-VERIFIED
  in-tree. NOT deployed.
- RFC-004 ART 051 — EAST DONE 2026-11-24
  (receipts/RFC004-ART-051.md):
  thirty-first advance. East (The East),
  OSM way 299568583, 71 E Pender —
  boutique concrete condominium built
  2008, Walter Francl Architecture for
  Jameson Development Corp, strata
  BCS2949; six storeys in every record;
  the site is in Chinatown HA-1 and on
  the Heritage Register, replacing the
  1908 Gim Lee Yuen building that burnt
  down. BUILT: client/assets/buildings/
  the-east.png — 1043×2414, sha256
  934bde9e…, EXACTLY 2× its draw rect +
  registry entry [299568583, 'the-east'].
  SIGN AUDIT: no permanent name sign
  exists on the facade — no "EAST"
  lettering in any photograph — so none
  was portrayed; tenant signage is
  changeable dressing, not transcribed.
  The permanent 71 address plaque IS
  portrayed, its columns and rows
  protected at repeat exactly 1, and it
  reads "71" exactly in the shipped
  asset. SIX masters: generation never
  converged on six storeys (master 1
  seven levels; master 2 eight rows and
  an invented plaque glyph; master 3 an
  ambiguous six-to-seven with a
  double-height top reading; master 4
  eight rows; master 5 eight rows and a
  duplicated 71 plaque; master 6 seven
  rows in a glass curtain-wall read less
  faithful than master 1's pier
  composition); master 1 ACCEPTED — the
  most faithful dress — with massing
  restored by native-pixel BAND DELETION
  (the ART-036 shape): the whole fourth
  floor unit (content rows 985–1264, 280
  rows) deleted, leaving ground + five
  upper floors; every surviving pixel is
  the master's own, nothing resampled or
  repainted. Repeat-only plans after
  deletion (columns 874 → 1043, rows
  1864 → 2414, max 2 copies). DISCLOSED:
  the homes count reads 20 vs 22 vs 24
  across sources, unreconciled; the Site
  Finder page's Wing Sang narrative
  belongs to 51–69 E Pender, a different
  building, excluded (with Hotel East
  and Lord Strathcona "East School");
  the deletion seam reads as an ordinary
  spandrel variation at native
  resolution; balconies carried on one
  floor vs the real facade's scatter.
  Proof: rfc004_art051_test 18/18 (75.9%
  painted), ART-021..050 superseded in
  place (dressed count 35), WO34 161/161,
  BOOT OK. Commit 27702ec. TEST-VERIFIED
  in-tree. NOT deployed. NEXT IN SLICE
  ORDER: Alexander Residence (way
  136251344) — ART-052, IN FLIGHT at
  this pass, not booked.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 7): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 8 SCOPE NOTE
  2026-11-24: this pass records the
  completions landed since closure pass 7 —
  ART-052 through ART-061 (the art slice
  continuing outward), the six phone-
  playtest lanes (NPC density, HUD
  readability, popups, mobile controls,
  journal, camera/roads), the soundtrack
  removal, and the stub-family closure
  with its final three inserts. Every
  entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file, before
  writing — the pass 7 standard. ART-059
  is booked against its errata commit
  46de71c (the original commit 5b0c560
  carries the pre-errata receipt) and the
  HUD lane against its repair commit
  78e7bb1 (94675e3 carries the pre-errata
  receipt), the same supersession shape.
  Playtest wave 2 and the playtest tooling
  repair with the wave-2 runs landing were
  already booked by closure pass 6 —
  verified again at this pass, not
  re-booked. A deploy lane is running
  concurrently (dist/, receipts/DEPLOY-*.md);
  its work is not booked here. ART-062
  (Walton Residence, way 297417374) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as each
  receipt states them: TEST-VERIFIED
  in-tree is not deployed, and no entry
  below promotes a boundary its receipt
  did not.
- RFC-004 ART 052 — ALEXANDER RESIDENCE
  DONE 2026-11-24 (receipts/RFC004-ART
  -052.md): thirty-second advance.
  Alexander Residence, OSM way 136251344,
  58 Alexander St — four-storey hotel
  built 1911-12 to William F. Gardiner's
  designs (Canadian Register id 2811);
  30 SRO rooms, City-acquired 1976, The
  Dugout drop-in on the ground floor
  since about 1979-80. BUILT:
  client/assets/buildings/alexander
  -residence.png — 484×1779, sha256
  477fd830…, EXACTLY 2× its draw rect +
  registry entry [136251344, 'alexander
  -residence']. SIGN AUDIT IS A NEGATIVE:
  no permanent name sign in the Register's
  elements or the photographic record, so
  none was portrayed; The Dugout's signage
  is tenant dressing, not transcribed; the
  east wall's painted-ad remains stand on
  another elevation and were neither
  transcribed nor invented. The Anchor
  operational join handled as an operations
  fact, not an identity (different way,
  entry, address). THREE masters: master 1
  REJECTED (centred door against the
  documented asymmetrical recessed entry);
  master 2 REJECTED (invented stone
  lintels — the western neighbour's read;
  the Register documents stone sills only);
  master 3 ACCEPTED. The narrow rect
  forced a 42% column shed — shipped build
  is a WEIGHTED BLOCK-PROPORTIONAL DROP
  (window blocks 0.55, piers 1.25, door
  block protected) after a global drop and
  a flat block drop were built and rejected
  on inspection. Every source counts four
  storeys; no discrepancy. Proof:
  rfc004_art052_test 19/19 (dressed count
  36), ART-021..051 superseded in place,
  WO34 165/165, BOOT OK. REPAIR RECORDED:
  the new null example's apostrophe
  (Coroner's Court) broke single-quoted
  check strings in thirty suites; escaped
  in place, all re-run green. Commit
  32315e1. TEST-VERIFIED in-tree. NOT
  deployed.
- RFC-004 ART 053 — CORONER'S COURT DONE
  2026-11-24 (receipts/RFC004-ART-053.md):
  thirty-third advance. Coroner's Court,
  OSM way 297829049, 240 E Cordova —
  built 1932, A.J. Bird, Georgian Revival,
  Class A heritage; morgue and City
  Analyst's Laboratory; Vancouver Police
  Museum since 1986. BUILT:
  client/assets/buildings/coroners-court
  .png — 1189×2366, sha256 d9ae266a…,
  EXACTLY 2× its draw rect + registry
  entry [297829049, 'coroners-court'].
  Three levels as the way counts them
  (rusticated stone basement + two brick
  floors). The facade's one piece of
  permanent lettering — the carved stone
  tablet CORONER'S COURT — verified letter
  by letter in the master and again in the
  composite, apostrophe included; 153 ink
  columns + 111 rows protected at repeat
  exactly 1, the entrance door block
  adding 22 further protected columns.
  Master 1 ACCEPTED; masters 2 and 3
  REJECTED on massing (four levels against
  the documented three). Proof:
  rfc004_art053_test 19/19 (dressed count
  37), ART-021..052 superseded in place,
  WO34 169/169, BOOT OK. Commit bba0da5.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 054 — THE GLOBE DONE
  2026-11-24 (receipts/RFC004-ART-054.md):
  thirty-fourth advance. The Globe, OSM
  way 1307085042, 34 Powell St — six-
  storey brick Edwardian warehouse built
  around 1913 (Canadian Register id 7876;
  Henry Disston and Sons' branch works;
  1993-95 rehab to theatre/café + homes).
  BUILT: client/assets/buildings/the
  -globe.png — 503×2511, sha256 1323270d…,
  EXACTLY 2× its draw rect + registry
  entry [1307085042, 'the-globe']. SIGN
  AUDIT IS A NEGATIVE: no permanent name
  sign in the Register's elements, so none
  was portrayed. DISCLOSED GAP (the shape
  ART-055 repeats): the Site Finder
  photograph returned 403 to every fetch
  (one retry timed out awaiting approval
  and was not retried) — no dress claim
  rests on the photograph; the dress rests
  on the Register's character-defining
  elements. Master 1 ACCEPTED; masters 2
  and 4 REJECTED on window form (casement
  crosses / eight-pane grids against the
  documented double-hung sashes), master 3
  on massing (seven storeys). First build
  REJECTED on inspection (the ART-052
  weighted shed closed the left and centre
  bays while the right drifted); the
  shipped build's band edges are MEASURED
  ON THE MASTER, the cornice flanks shed
  to 6-px wedges, the door block protected
  (180 columns). Proof: rfc004_art054_test
  18/18 (dressed count 38), ART-021..053
  superseded in place, WO34 173/173, BOOT
  OK. Commit a8e8d0d. TEST-VERIFIED
  in-tree. NOT deployed.
- RFC-004 ART 055 — BANK OF COMMERCE DONE
  2026-11-24 (receipts/RFC004-ART-055.md):
  thirty-fifth advance. Bank of Commerce,
  OSM way 136962434, 501 Main St — the
  1914-15 temple bank (Canadian Register
  id 2752), monumental Edwardian Baroque,
  Horsburgh with Gardiner supervising;
  the branch still trades (CIBC Main and
  Pender). Collisions excluded incl. the
  Birks Building head office. BUILT:
  client/assets/buildings/bank-of
  -commerce.png — 2152×1213, sha256
  6e03c61b…, EXACTLY 2× its draw rect +
  registry entry [136962434, 'bank-of
  -commerce']. The portrait draws the
  PENDER elevation (the long face, the
  ART-039 shape); the Main façade's
  pediment and corner columns are not
  portrayed. Frieze THE CANADIAN BANK OF
  COMMERCE — all 27 letters verified in
  the master and again in the composite;
  1,111 columns protected at repeat
  exactly 1 (frieze ink 927, the clock
  span, the entrance door block), the
  clock protected likewise under its
  curved hood. Master 1 REJECTED (the
  Main façade's full-height columns, a
  basement-plus-attic read), master 2
  REJECTED (a malformed first M of
  COMMERCE; four levels), master 3
  ACCEPTED. DISCLOSED: the frieze band's
  placement above the banking floor is
  the master's read (the Register fixes
  the inscription to both elevations, not
  the band's height); photographic-record
  gap (the ART-054 shape). Proof:
  rfc004_art055_test 18/18 (dressed count
  39), ART-021..054 superseded in place,
  WO34 177/177, BOOT OK. Commit f180d2b.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 056 — ALEXANDER HOUSE DONE
  2026-11-24 (receipts/RFC004-ART-056.md):
  thirty-sixth advance. Alexander House,
  OSM way 136259216 — the brief's caution
  settled on the way's own tags: it IS
  176 Alexander (81 flats, 8 levels,
  operator Affordable Housing Societies,
  the operator's own page the website
  tag) — the building ART-052 correctly
  excluded there; the Alexander Residence
  at 58 Alexander is a different building.
  NO heritage register entry exists for
  176 Alexander (id 2811 belongs to 58
  Alexander), so the dress rests on the
  operator's own photograph + the OSM
  tags (the ART-054/055 gap shape, with a
  photograph in hand). BUILT:
  client/assets/buildings/alexander-house
  .png — 2472×2271, sha256 9cf07f81…,
  EXACTLY 2× its draw rect + registry
  entry [136259216, 'alexander-house'].
  SIGN AUDIT IS A NEGATIVE: no permanent
  sign in the photograph, so none was
  portrayed. SEVEN masters and generation
  never converged on the documented six
  tower floors (five, seven, nine
  storeys across the set); master 6
  ACCEPTED and the massing restored by
  FLOOR-UNIT DUPLICATION — the mirror of
  ART-036/051 band deletion: one whole
  floor unit duplicated, the unit
  asserted to carry zero strict-lit
  pixels, the duplication disclosed on
  the receipt, not hidden. Two-storey
  podium + six tower floors read exactly.
  Proof: rfc004_art056_test 19/19
  (dressed count 40), ART-021..055
  superseded in place, WO34 181/181, BOOT
  OK. Commit 2c9d7be. TEST-VERIFIED
  in-tree. NOT deployed.
- RFC-004 ART 057 — F. MORGAN BUILDING
  DONE 2026-11-24 (receipts/RFC004-ART
  -057.md): thirty-seventh advance.
  F. Morgan Building, OSM way 295882769,
  242 E Hastings — built 1910 to W.C.
  Stevens' design (Canadian Register id
  8508), three storeys, glazed white
  brick, bull-nosed edges, dentil
  cornices, pivoted windows; Frank W.
  Morgan's Empress Pool Hall. The
  Register's "Jubilee Rooms" alias
  overlap with ART-028 (way 295880553,
  235 Main) disclosed as a names-in-
  history overlap only. BUILT:
  client/assets/buildings/f-morgan
  -building.png — 562×2503, sha256
  f07c2cdd…, EXACTLY 2× its draw rect +
  registry entry [295882769, 'f-morgan
  -building']. The raised F MORGAN
  BUILDING lettering under the upper
  cornice is portrayed letter-exact (15
  glyphs verified on the master and again
  on the composite, F and final G whole);
  letter ink measured 372 columns,
  protected at repeat exactly 1 with a ±2
  margin. SEVEN masters: master 1 letter-
  perfect but REJECTED on buildability
  (ink 767 columns against the 562
  budget); master 6 REJECTED on a figure
  in its doorway despite the closest-to-
  Register letter placement; master 7
  ACCEPTED. Build 1 was rejected on
  inspection (the free drop ate the name
  panel's margins) and rebuilt with a
  SEGMENT-UNIFORM SHED in band A (the
  ART-054 shape). DISCLOSED: the letter
  band spans nearly the full width
  (pilasters vanish inside band A only);
  the name band sits on a pale panel
  against the Register's on-brick
  placement; a middle dentil band is the
  master's read; photographic gap (the
  ART-054/055 shape — no facade photo in
  hand). Proof: rfc004_art057_test 18/18
  (dressed count 41), ART-021..056
  superseded in place, WO34 184/184, BOOT
  OK. Commit e1056e0. TEST-VERIFIED
  in-tree. NOT deployed.
- RFC-004 ART 058 — WING SANG BUILDING
  DONE 2026-11-24 (receipts/RFC004-ART
  -058.md): thirty-eighth advance. Wing
  Sang Building, OSM way 299568579, 51 E
  Pender — Canadian Register id 7835:
  the three-storey brick front building
  (1889 portion, reportedly Chinatown's
  oldest extant building; 1901 addition
  by T.E. Julian; stores below, homes
  above) for Yip Sang's Wing Sang
  Company, with a six-storey 1912 rear
  warehouse inside the same way — the
  portrait draws the Pender elevation
  only. BUILT: client/assets/buildings/
  wing-sang-building.png — 1554×2540,
  sha256 e283233d…, EXACTLY 2× its draw
  rect + registry entry [299568579,
  'wing-sang-building']. The painted
  WING SANG with 1889 beneath it is
  portrayed letter-exact (8 + 4 glyphs
  verified on the master and again on
  the composite; ink held at exactly 1
  copy in both maps); the historic
  "WING SANG & CO." form is NOT
  verifiable on the current facade and
  was not portrayed; the museum's banner
  is tenant dressing. Master 1 REJECTED
  on massing (four storeys), master 2
  ACCEPTED. Build 1 rejected on
  inspection (letter-segment weighting
  leaked into the third-floor band and
  deficit redistribution compressed the
  windows unevenly, 85–132 px) and
  rebuilt — the shipped build's six dark
  third-floor windows measure a uniform
  108–109 px of glass each. DISCLOSED:
  bay cap-hoods are the master's read
  (the real bays are flat-topped);
  lettering dark-on-cream panel against
  the photograph's pale-on-brick. Proof:
  rfc004_art058_test 18/18 (dressed count
  42), ART-021..057 superseded in place,
  WO34 188/188, BOOT OK. Commit f29e6d6.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 059 — CARRALL STATION DONE
  2026-11-24 (receipts/RFC004-ART-059.md):
  thirty-ninth advance. Carrall Station,
  OSM way 871801428, 1 E Cordova — the
  brief's CPR-station billing is
  CONTRADICTED by the way's own evidence
  and the portrait follows the way: a
  1997 Kasian Kennedy condo (strata
  LMS2854), five levels reading at
  eight-storey height (floors 3–5 are
  two-storey lofts), 81 units on the
  Gilmore and Clark Block site, its
  façade meant to match Gastown's
  heritage buildings. DISCLOSED
  UNRECONCILED: listing sources say 82
  units against the way's and Site
  Finder's 81. BUILT: client/assets/
  buildings/carrall-station.png —
  3342×1938, sha256 3e1c84af…, EXACTLY
  2× its draw rect + registry entry
  [871801428, 'carrall-station']. SIGN
  AUDIT IS A NEGATIVE: no permanent
  building-name lettering anywhere on
  the photographed facade, so none was
  portrayed; tenant signage not
  transcribed. The portrait draws the
  photographed East Cordova elevation —
  pale finned glass curtain wall, rounded
  glass corner bay at full height, thin
  curved cornice cap — against the
  sources' "brick" description, the
  disagreement disclosed rather than
  split (the brick reads on the
  Carrall-side piers). SIX masters:
  masters 2, 3 and 6 REJECTED on massing
  (six levels), master 1 on the corner
  drawn as a separate shorter turret,
  master 4 on buildability (panorama-flat
  content inside the two-copy row cap);
  master 5 ACCEPTED. DISCLOSED DEFECT,
  not repainted: FOUR LIT PANES in two
  paired bay windows (measured cx
  1335–1467 and 1569–1704) against the
  series' two-single-window habit; the
  entrance dome is the master's read of
  the documented circular entranceway.
  Proof: rfc004_art059_test 19/19
  (dressed count 43), ART-021..058
  superseded in place, WO34 192/192, BOOT
  OK. Commits 5b0c560 + ERRATA 46de71c:
  the receipt's first printing carried
  pre-run proof tallies; the errata
  commit corrects them to the run's
  actual numbers (19/19, 192/192) and
  the receipt was re-signed; this pass
  verified the errata commit's blob.
  TEST-VERIFIED in-tree. NOT deployed.
- RFC-004 ART 060 — CHINESE BENEVOLENT
  ASSOCIATION BUILDING DONE 2026-11-24
  (receipts/RFC004-ART-060.md): fortieth
  advance. Chinese Benevolent
  Association Building, OSM way
  298845667, 108 E Pender — Canadian
  Register id 7800; the brief's 1902–03
  date is CONTRADICTED by every source:
  construction began 1908 under Yip
  Sang, completed 1909; the first full
  expression of the mature Chinatown
  style. Four storeys (Register, way and
  photograph agree). DISCLOSED: the
  Register's address is 104, the way's
  and the door's 108 — the portrait
  carries 108, as photographed. BUILT:
  client/assets/buildings/chinese
  -benevolent-association.png —
  584×2470, sha256 a3e7f03c…, EXACTLY 2×
  its draw rect + registry entry
  [298845667, 'chinese-benevolent
  -association']. TWO permanent lettered
  elements, both documented character-
  defining elements AND legible in the
  2024 photograph, both portrayed
  letter-exact: the parapet plaque
  CHINESE.B.A. / BUILDING. / 1909. and
  the signboard's four gold characters
  in the board's own traditional
  right-to-left arrangement (displayed
  館會華中, reading 中華會館) — 362
  columns protected absolutely (plaque
  ink, the 205 gold columns, the door
  block), 129 letter rows held at
  exactly 1 copy. NOT transcribed: the
  board's small end inscriptions
  (illegible), the weathered carved pier
  inscription (only 洲大莊號 partially
  readable — the pier is portrayed plain
  rather than guess), tenant signage,
  the red lanterns (changeable dressing;
  the Register's permanent pendant
  globes portrayed instead). DISCLOSED:
  the Register places the characters
  above the fourth-floor balcony, the
  photograph above the third-floor
  balcony — the portrait follows the
  photograph. Master 1 REJECTED on
  lettering (the board drawn in modern
  left-to-right order — the name board
  is load-bearing), master 2 ACCEPTED.
  Proof: rfc004_art060_test 20/20
  (dressed count 44), ART-021..059
  superseded in place, WO34 196/196,
  BOOT OK. Commit 0fb2cf4. TEST-VERIFIED
  in-tree. NOT deployed.
- RFC-004 ART 061 — EUROPE HOTEL ANNEX
  DONE 2026-11-24 (receipts/RFC004-ART
  -061.md): forty-first advance. Europe
  Hotel Annex, OSM way 136251328, 43
  Powell — Canadian Register id 7961.
  The brief's warning confirmed in
  reverse: the way is NOT the flatiron
  (id 7960, a different way) — the annex
  is the OLDER building, a four-storey
  brick hotel built in two phases by
  Angelo B. Calori (first phase 1886,
  among the earliest brick buildings
  completed after the Great Fire;
  extended west in 1890 with an exact
  replica), retained as the annex when
  the flatiron rose in 1908-09; both
  converted to affordable housing 1983.
  BUILT: client/assets/buildings/europe
  -hotel-annex.png — 1024×1349, sha256
  f18e0d80…, EXACTLY 2× its draw rect +
  registry entry [136251328, 'europe
  -hotel-annex']. SIGN AUDIT IS A
  NEGATIVE: no permanent name lettering
  on either photographed facade, so none
  was portrayed; tenant signage and the
  photographed shop numbers 49/51 not
  transcribed; the flatiron's carved
  ANGELO CALORI stone and HOTEL EUROPE
  glass lettering DELIBERATELY EXCLUDED
  as another building's signs. Dress
  fixed by the Register's elements:
  arcaded parapet, corbelled cornice,
  Venetian-style frieze, sawtooth-dentil
  string courses, double-hung sashes,
  symmetry of elevations. Master 1
  REJECTED (the parapet drawn as seven
  freestanding open arches — a loggia
  silhouette the building does not
  have), master 2 ACCEPTED. Proof:
  rfc004_art061_test 18/18 (dressed
  count 45), ART-021..060 superseded in
  place, WO34 200/200, BOOT OK. Commit
  a1fcd74. TEST-VERIFIED in-tree. NOT
  deployed. NEXT IN SLICE ORDER: Walton
  Residence (way 297417374) — ART-062,
  IN FLIGHT at this pass, not booked.
- PLAYTEST NPC DENSITY + MISSING
  ENTITIES DONE 2026-11-24 (receipts/
  PLAYTEST-NPC-DENSITY.md): Zack's
  phone playtest — "barely any people;
  where my pigs / weapons / hoes /
  pedicabs at". Diagnosed embodied on
  the real boot path (census probe, 5
  game hours × 4 core spots): THREE
  defects, all the F-02 class (simulated
  ≠ seen). (A) Entities.draw( had ZERO
  callers in client/ and dist/ — the
  only draw path for traffic, service
  vehicles and the legacy street people;
  everything in that layer simulated
  invisibly: 33–78 traffic vehicles
  incl. 5–7 pedicabs, 3 PIGGY patrol
  cars (arrests worked, cars never
  painted), 202 legacy people — and at
  21:00 Main & Hastings the nearest
  vehicle was 18 px from the player, on
  top of him, unseen. (B) The legacy
  people were dealt across the WORLD
  FRAME (the F-02 shape): measured
  106/202 in the dealt slice, pig-cops
  1/4, sex-workers 2/4, ZERO within
  600 px of spawn at any hour — the
  roster's only pig-cop pedestrians and
  sex-workers live in this layer. (C)
  drawPopulation omitted four dealt
  census layers (stall crowds,
  grandmothers, dealer court, tribes) —
  counted, targetable, summonable,
  never drawn. FIX (client/js/v1
  -entities.js + v1.js only, no dial
  changed): new Entities.drawWorld =
  draw() minus the parked rides (rides
  stay v1's U-047 pass), called from
  v1's draw() before drawPopulation;
  people re-dealt onto Hastings' own
  extent and the street network in the
  traffic deal's rotation, counts
  unchanged; the four layers added to
  drawPopulation with palette entries.
  PROOF: after-probe 202/202 in-slice,
  pig-cops 4/4, sex-workers 4/4, legacy
  people at spawn 0→2 every hour;
  draw-boundary census (recording ctx):
  drawWorld paints 604 fillRects incl.
  7/7 MOTUS pedicab labels and 3/3
  PIGGY labels; drawPopulation 2,030
  fillRects over 145 bodies; Chromium
  zero page errors; FULL SWEEP 185/185
  green. THE FOUR CLASSES: pedicabs
  FIXED; street pigs FIXED (patrol cars
  + pig-cop pedestrians + heat-dealt law
  bodies now visible) — the eight Pig
  Powers / chauvinist machines in
  systems/pigs.js + gender.js have NO
  loop consumer at all; embodying them
  is WO-9 behaviour work, named on the
  receipt, not built here; street NPCs
  FIXED for presence (their talk/buy
  wiring remains a named remainder);
  weapons INTENTIONALLY ABSENT per
  canon — CRIME-SIM-SYSTEMS §E defers
  pickups to Wave 3 behind the attack
  verb and GAP-AUDIT-ECONOMY §4.2
  records them ABSENT; nothing built.
  Commit aec490c. TEST-VERIFIED in-tree.
  NOT deployed.
- PLAYTEST HUD READABILITY DONE
  2026-11-24 (receipts/PLAYTEST-HUD
  -READABILITY.md): four of Zack's
  phone complaints. (a) THE EMPTY BAR
  identified as the DOM #hud-bar in
  client/index.html — grep proved no
  script ever populated its slots; the
  real HUD is canvas-drawn. Markup +
  its 4 CSS rules REMOVED; the space
  goes back to the game. (c) "HI DEF"
  TEXT / DRUGS STOCK: root cause — the
  fixed 960×540 canvas backing is
  CSS-shrunk to phone width (~0.41× on
  a 390 px portrait, so 13 px text
  landed at ~5 CSS px). Fix: a
  display-fit boost in ui.js —
  effective text scale = the player's
  text dial × the shrink ratio, capped
  by the new dial DISPLAY_TEXT_DIALS
  .boostMax = 2 (sheeted + doored the
  same pass, Addendum v17; registry
  count 65→66 superseded in place in
  dial_sheet_test / credits_test). At
  desktop size the boost is exactly 1 —
  WO-X04's pinned font strings pass
  un-superseded. Band A's PRODUCT item
  now carries a ▣ glyph (▣ PRODUCT
  10/100). (b) MINIMAP 176×116 →
  264×172, streets at a 2 px floor,
  player dot ringed and enlarged, stall
  marker paper-backed, bold 12 px zone
  label, MAP header. (d) STATS
  DELINEATION: new STAT_CODING on the
  faction-coding discipline (glyph +
  shape + tint, all distinct) — health
  + cross #ff5f7a, sanity ◐ half-disc
  #b388ff, sleep ☾ crescent #7aa2ff,
  battery ▮ #ffd23f, hunger ◎ ring
  #ffa94d, wet ≋ drop #4dd0e1, cold ❄
  flake #a5e8ff; drawn markers + tinted
  labels + a tint tick per bar cell;
  the bar fill keeps the status ramp
  (tint = which stat, fill = how it is
  doing). No game numbers, prices or
  dials changed. PROOF: new tools/
  hud_readability_test.mjs 33/33;
  hud_layout 1269/1269 with ZERO
  supersessions; dial_sheet 206/206;
  credits 91/91; zone_ui 27/27; BOOT
  OK; before/after screenshots at
  390×844 + 800×500 (bar gone, band A
  and stat labels legible, minimap zone
  label reads). INCIDENT + REPAIR,
  disclosed on the receipt as an
  errata: commit 94675e3 was built on a
  temporary index read BEFORE three
  concurrent commits landed (ART-057,
  soundtrack removal, mobile controls),
  so its tree reverted those lanes'
  files; repair 78e7bb1 re-committed
  the 17 affected paths at worktree
  state — pure-foreign paths verified
  byte-identical to bb87743, shared
  files at the union of both lanes; NO
  history rewritten. Coordinator
  spot-verified HEAD directly after
  (STAT_CODING + touchControlsLikely
  present, hud-bar 0, playMusic 0).
  Commits 94675e3 + 78e7bb1.
  TEST-VERIFIED in-tree. NOT deployed.
- PLAYTEST POPUPS DONE 2026-11-24
  (receipts/PLAYTEST-POPUPS.md): two of
  Zack's phone complaints. (a) THE
  FLOATING RECTANGLE identified: the
  dead DOM #prompt element in
  client/index.html — the real prompt
  is canvas-drawn (ui.js), no code
  anywhere writes to the DOM element,
  so it rendered forever as an empty
  pink-bordered box; measured on the
  before build in play (844×390
  landscape, touch): rect x406 y182,
  32×19 px, textContent "", dead
  centre of the phone screen. REMOVED
  (the style.css #prompt rules are now
  inert, left in place — style.css was
  the HUD lane's active file). After
  build: getElementById('prompt')
  returns null, screenshot clean. (b)
  POPUP COMPETITION: v1's notify()
  (68 call sites) overwrote a SINGLE
  notice slot on every call — in busy
  moments popups clobbered each other
  mid-sentence; no manager existed to
  bypass. The slot is now a FIFO
  QUEUE: state.noticeQueue; a notice
  shows immediately if the slot is
  free, else queues FIFO (cap 4
  pending, overflow sheds the oldest
  pending, consecutive repeats of the
  showing/last-queued text dropped);
  the three expiry sites in update()
  now call one expireNotice() that
  promotes the next notice with its
  own full duration. Content, wording,
  durations and draw position
  untouched. PROOF (same driver, same
  burst on both builds): BEFORE —
  "Paused." and "Back to poor
  decisions." were visible for ZERO
  frames; AFTER — the first notice
  holds while the queue grows 0→1→2,
  then samples walk the queue in
  arrival order, one at a time, full
  durations. Full tools sweep 182/183;
  the one red was dial_sheet_test
  (201/205) — the dial-sheet door not
  yet reaching the HUD lane's
  then-uncommitted DISPLAY_TEXT_DIALS;
  that lane has since closed it
  (206/206 at HEAD). COMMIT PROVENANCE,
  disclosed on the receipt: this lane's
  code delta was swept into the HUD
  lane's commit 94675e3 from the shared
  tree and stands after its forward
  repair 78e7bb1 — HEAD's notify/
  expireNotice block verified
  byte-identical to the authored text;
  receipt committed alone in 830e09a
  (diff vs parent = the receipt only).
  TEST-VERIFIED in-tree on scratch dist
  builds at phone viewport. NOT
  deployed.
- PLAYTEST MOBILE CONTROLS DONE
  2026-11-24 (receipts/PLAYTEST-MOBILE
  -CONTROLS.md): two of Zack's phone
  complaints. (a) TOUCH CONTROLS: the
  keyboard carries 13 actions; the
  touch cluster had buttons for only
  FOUR (journal/mute/interact/action),
  labelled with bare keyboard letters
  (J/M/E/ACT) — SPRINT, PAUSE, SPRAY,
  COLOR and FINISH HAD NO TOUCH PATH
  AT ALL, and the only teaching text
  recited keyboard keys to phone
  players. The cluster now carries all
  nine non-choice actions, WORD-
  LABELLED with aria-labels — JOBS ·
  MUTE · PAUSE / SPRAY · COLOR · DONE /
  USE · RUN · ACT — in a 3×3 grid
  (client/style.css); RUN is a
  dedicated hold-to-sprint button
  through the same [data-action]
  pipeline (isDown('sprint'), exactly
  like Shift). Prompts now teach the
  surface the player has:
  touchControlsLikely() in input.js
  switches the ui.js/v1.js prompt lines
  to the button names on touch devices.
  (b) CHAT NUMBERS — TWO STACKED
  BREAKS: (1) dialogue rows are hit
  targets in the canvas's internal
  960×540 space, but input.js
  hit-tested taps in raw CSS pixels —
  style.css scales the canvas ~2.46×
  on a phone, so taps landed nowhere
  near the rows; (2) #joystick-zone
  (left 50% × bottom 75%) and the
  #touch-buttons container overlay the
  canvas where the dialogue renders and
  swallowed the taps — an aimed tap
  started the joystick instead. FIX:
  canvasPointFromClient() — one
  client→canvas conversion used by the
  canvas handler; a capture-phase
  window router lets a tap on a
  registered canvas target win over
  the overlay (real buttons/panels
  never routed around, misses fall
  through untouched); the button
  container is pointer-events: none
  with only the buttons taking taps.
  PROOF: new tools/mobile_controls
  _test.mjs 42/42; existing suites green
  (boot, wo_x04_a11y, dialogue_ui
  39/39, dialogue_box_loop 24/24,
  hud_layout 1269/1269, start_screen,
  dialogue 76/76), no expectations
  superseded; EMBODIED on a scratch
  phone-shaped build (390×844, touch):
  14/14 — 9 labelled buttons all
  ≥44 px; sprint by multitouch |v| 197
  → 281 px/s (ratio 1.426 against the
  255/180 dial ratio 1.417); a real tap
  at x=98, on the part of dialogue
  option row 1 that renders UNDER the
  joystick zone, picked it (dealer node
  approach → wares) and the player
  moved 0 px. Shared-tree disclosures
  on the receipt (this lane's v1.js
  prompt hunks had already landed via
  the soundtrack lane's disclosed
  sweep-in, 96f1800). Commit bb87743.
  TEST-VERIFIED in-tree + embodied on
  the scratch build. NOT deployed.
- PLAYTEST JOURNAL FIX DONE 2026-11-24
  (receipts/PLAYTEST-JOURNAL-FIX.md):
  Zack: "journal has never ever
  worked." Reproduced before fixing
  (shipped loop booted headless, real
  key events + drawn-text capture).
  DIAGNOSIS — TWO BREAKS, ONE CHAIN:
  (1) Input.isPressed is a CONSUMING
  read, and main.js's step spends the
  'journal' press on cycleJob() BEFORE
  UI.update runs — so ui.js's journal
  toggle can never fire, on any
  platform (since 46761c7; Closure Lane
  F then settled "J is jobs; the
  journal lives in pause" deliberately,
  18e44f3). The renderer and the toggle
  were never broken — they are STARVED:
  the same press handed to UI.update
  first opens the journal with title +
  legit + burn entries rendering. (2)
  ZACK'S PLATFORM: the journal's home
  is the pause menu, pause was
  Escape-only, and the touch controls
  had NO PAUSE BUTTON — on a phone both
  doors were shut. The store was always
  written (the loop had recorded an
  entry before any test seeding;
  existing suites only ever verified
  journal DATA, never the open path —
  that is how the break survived). FIX:
  the missing door was supplied by the
  sibling controls lane (bb87743:
  labelled PAUSE button, data-action
  ="pause", generic input.js wiring) —
  verified at HEAD by this lane rather
  than duplicated; THIS LANE CHANGED NO
  GAME CODE. Its deliverable is the
  diagnosis, the end-to-end
  verification, and the REGRESSION PIN
  tools/journal_open_test.mjs 14/14
  (loop records entries unseeded; the
  touch pause door exists; J does NOT
  open the journal — the settled
  binding pinned; pause→cursor→STREET
  JOURNAL renders title + loop-recorded
  + legit + burn entries; E returns to
  pause; a second pause press resumes;
  the session-scoped persistence
  boundary pinned — no save path
  carries the journal, by design).
  EMBODIED (real Chromium, playtest
  harness, scratch dist of the current
  tree, 390×844): tapped the real PAUSE
  button → pause surface opened;
  cursor+E → STREET JOURNAL rendered
  the pushed entries plus the
  loop-written "CUTE CITY RAG #1"
  entry and THE BOARD's active errand;
  verdict journal-embodied, zero oracle
  hits. Full sweep: 187 suites, 186
  green — the one red is transit_live,
  the known live-feed variance, the
  transit owner's. NAMED REMAINDERS on
  the receipt: ui.js's journal toggle
  branch is unreachable dead code that
  misleads — its repair (re-bind J vs
  delete the branch) is a DESIGN CALL
  ABOVE LANE LEVEL, since re-binding
  overturns Lane F's settled decision;
  J presses while paused cycle jobs
  behind the pause menu (same
  consumption line); at 390 px the
  pause/journal panels render wider
  than the viewport (surfaces operate;
  fit belongs to the HUD readability
  lane). Commit 95a4fc3. TEST-VERIFIED
  in-tree + embodied-verified on a
  scratch dist. NOT deployed.
- PLAYTEST CAMERA + ROADS DONE
  2026-11-24 (receipts/PLAYTEST-CAMERA
  -ROADS.md): three of Zack's phone
  complaints. (a) ZOOM — FIXED AT THE
  DIAL: no zoom mechanism existed; the
  camera was a fixed literal 960×540
  world-px view and no player zoom
  control exists anywhere in the
  client. MAP_RENDER_DIALS (the
  existing sheeted/doored registry — a
  new registry would have failed
  dial-sheet closure) gained
  viewWidthPx: 1200 / viewHeightPx: 675
  = 37.5 × 21.1 m (was 30 × 16.9 m);
  the camera reads the dials, main.js
  draw() applies one scale (0.8) at the
  world-pass seam with screen-space
  passes unscaled, and UI.drawLighting
  now takes the camera dims so the
  night overlay fills the wider view.
  DIAL-SHEET snapshot re-captured in
  place (the DIALS8 precedent). (b1)
  ROADS — HONEST AT DATA WIDTH; NO
  GEOMETRY TOUCHED: dealt 8 m
  avenues/cross streets, 10 m
  arterials; drawRoad renders the full
  dealt width + 1.5 m sidewalks each
  side (352/416 px) — render == data.
  "Tiny" was the phone squeeze: 960
  world px onto 390 CSS px = 0.406
  scale (arterial ≈130 CSS px, player
  ≈26 CSS px). Stated honestly on the
  receipt: the zoom-out trades raw
  on-screen road width (~104 CSS px)
  for context — the fix Zack ordered;
  no road was widened to fake it. (b2)
  SIDEWAYS — NO AXIS DEFECT EXISTS; NO
  MAPPING CHANGE MADE: identity
  verified at every seam (joystick→
  touchMove, moveX→vx / moveY→vy,
  centred camera with no rotation or
  offset, no CSS transform on #game,
  front-facing sprite, anchor
  arithmetic exact) and PROBE-PROVEN
  on scratch builds at phone viewport,
  both builds, two spots — every
  cardinal push produced pure-axis
  displacement (dx=0 on every vertical
  push, dy=0 on every horizontal). The
  feel's contributors are named: the
  analog stick's 0.15 deadzone with no
  axis snap (a "mostly up" thumb walks
  a diagonal) plus the old tight view
  streaming fast; the zoom-out
  addresses the second. The dealt
  geometry Zack praised ("shapes of
  everything down") was explicitly
  fenced off and DOES NOT MOVE. PROOF:
  Cambie×Hastings before/after pair
  renders clean and shows the widening
  plainly (3 → 5 lamp pools, the cross
  street enters frame); Main×Hastings
  anchor pair also captured. Suites:
  boot OK, dial 50/50, dial_sheet
  206/206, map_render 18/18, lighting
  22/22, live_defects 16/16, credits
  91/91, spawn_traffic 52/52,
  stale_traffic 10/10. Commit 45c2140.
  TEST-VERIFIED in-tree. NOT deployed.
- SOUNDTRACK REMOVAL DONE 2026-11-24
  (receipts/SOUNDTRACK-REMOVAL.md):
  Zack's order — the current soundtrack
  is rejected outright and OUT; a
  replacement is sourced separately
  through a music MCP (a different
  lane); nothing from the old track is
  kept as a fallback. WHAT IT WAS: four
  generated loops (title / explore /
  night / chase.wav) in the MUSIC table
  of client/js/audio.js, driven by
  playMusic(), a updateMusic() director
  in v1.js (suspicion→chase, clock→
  night/explore), a rival-interaction
  chase trigger, unlock auto-start,
  unmute resume, voice ducking, and a
  service-worker precache of all four
  files. REMOVED: the MUSIC table +
  playMusic + all music state/levels/
  status fields in audio.js; the v1.js
  director, its update() call, the
  rival playMusic('chase') line and the
  dead state.music field; the 4 music
  entries in client/sw.js's SHELL
  precache (leaving them would have
  404'd SW install); SW_CACHE.version
  3→4 in config.js, so returning
  browsers drop the v3 cache that would
  otherwise keep serving the removed
  music indefinitely. One expectation
  superseded in place: v1-test.js's
  deployability check dropped its
  explore.wav assertion (renamed to SFX
  + voice, reason written in the file).
  KEPT INTACT, DELIBERATELY: SFX
  (cash/success/warning/click — files,
  play(), ~30 call sites) and voice
  (playVoice, all files; only the
  music-duck went); the SOUND/VOLUME
  settings and M-mute govern SFX+voice
  too and remain working, pointing at
  no deleted asset. ASSETS ARCHIVED,
  NOT DELETED: the four wavs moved to
  ~/workspace/skidz-soundtrack-scratch/
  archive-2026-11-24/ with sha256
  recorded on the receipt (title
  a7b5dc0c…, explore a789234b…, night
  6b9729ef…, chase 29b33042…); the blobs
  also persist in git history. PROOF:
  BOOT OK; bundle 63/63;
  integration_closure 21/21;
  entities_update 12/12; dialogue_loop
  25/25; hud_layout 1269/1269;
  last_remainders 39/39; dial_sheet
  206/206; sw_cache OK; offline_chain
  20/20; full_life 46/46 + full_life
  _live 119/119. Headless proof
  (scratch dist from the modified
  client/, Chromium headless shell):
  PROOF PASS — zero requests for any
  music file across boot + player-style
  unlock; the only .wav traffic was SFX
  (click/cash) and one voice line;
  in-page, AudioSFX.playMusic no longer
  exists and status() has no music
  fields. ONE RED, PROVEN NOT THIS
  LANE: integration_acceptance crashed
  in start-screen.js onDismiss (its own
  DOM stub lacking setAttribute — the
  stub family below), failing
  IDENTICALLY on a pristine HEAD
  worktree. DISCLOSED: this commit also
  carries the parallel lanes'
  previously-uncommitted v1.js hunks
  (notice-queue + touch prompts) as a
  shared-tree sweep-in. NAMED
  REMAINDERS: the godot/ port tree
  holds its own copies of these wavs
  (separate unshipped tree, untouched);
  the F30-sound docs still describe the
  old design (docs follow the
  replacement-music lane). Commit
  96f1800. TEST-VERIFIED in-tree only —
  live v13.1 still plays the soundtrack
  until the next integration deploy.
- STUB-FAMILY CLOSURE DONE 2026-11-24
  (receipts/STUB-FAMILY-CLOSURE.md):
  the recurring stub-side false-red is
  closed for every copy this lane
  owned. AUDIT (deterministic, script
  in scratch): every elStub body in
  tools/*.mjs extracted by
  balanced-paren scan and diffed
  against the canonical member set in
  tools/boot_test.mjs — the classList
  object stripped before member checks
  so classList.remove could not mask a
  missing top-level remove() (that
  masking hid one real gap on the first
  pass). BASELINE: 210 files scanned,
  50 elStub defs, 43 DEFICIENT — 42
  missing exactly setAttribute/
  getAttribute, ride_parking missing 7
  members; repo-wide grep: no stub
  copies outside tools/. The baseline
  crash was reproduced first:
  integration_acceptance dies in
  start-screen.js onDismiss
  (root.setAttribute) inside its own
  stub, on pristine HEAD — the crash
  the soundtrack lane reported. FIXES —
  44 FILES, ADDITIONS ONLY, NO GAME
  CODE TOUCHED, CANONICAL CONTRACT
  UNCHANGED (no suite needed more than
  it carries): 39 copies got the
  item-120 insert (setAttribute() {},
  getAttribute: () => null, + the
  canonical comment) before
  setPointerCapture; ride_parking
  gained its 7 missing members; 4
  kin-shape files (dealing ×3,
  weed_supply) had their inline
  document.createElement factory
  expanded from 5 members to the full
  canonical set, keeping the family's
  own null-querySelector idiom. PROOF:
  baseline sweep 185 suites / 1 red
  (integration_acceptance) → post-fix
  sweep 186 suites / 1 red
  (transit_live — the known live-feed
  variance; green on immediate re-run,
  TRANSIT LIVE OK; its only change
  here is the additive insert);
  integration_acceptance red → GREEN;
  BOOT OK (180 frames); post-fix audit
  43 → 3 deficient. FENCED REMAINDER,
  named on the receipt and closed by
  the next entry: tools/dial_sheet
  _test.mjs, tools/hud_readability
  _test.mjs, tools/mobile_controls
  _test.mjs — live other-lane files at
  fix time, each needing the same
  2-line insert when those lanes land.
  Commit 624d41c. TEST-VERIFIED
  in-tree. NOT deployed.
- STUB-FAMILY FINAL THREE DONE
  2026-11-24 (receipts/STUB-FAMILY
  -FINAL.md): the fence is lifted and
  the family is at ZERO deficient. The
  three files fenced by the closure
  lane — tools/dial_sheet_test.mjs,
  tools/hud_readability_test.mjs,
  tools/mobile_controls_test.mjs —
  each received exactly the canonical
  item-120 insert before its
  setPointerCapture() {}, (the comment
  line + setAttribute() {},
  getAttribute: () => null,), identical
  in shape to the closure lane's 39
  copies (verified against the fixed
  sibling tools/integration_acceptance
  .mjs). ADDITIONS ONLY, NO GAME CODE.
  Per-file diff vs HEAD is exactly the
  two added lines and nothing else —
  for hud_readability proven by direct
  blob diff: the shared index carries
  a staged deletion of that path (the
  chronic index disease), so git diff
  HEAD misreports the file as deleted;
  byte comparison shows worktree = HEAD
  + insert. PROOF: the closure lane's
  audit re-run — baseline this pass 3
  deficient → post-fix 0 DEFICIENT
  (212 files scanned, 50 elStub defs);
  node --check clean on all three; the
  three suites all exit 0 (dial_sheet
  206/206, hud_readability 33 checks
  ALL PASS, mobile_controls 42/42);
  witnesses integration_acceptance exit
  0 and BOOT OK (180 frames). Commit
  b3d489c (+61/−0: the receipt + 2
  lines × 3 suites). TEST-VERIFIED
  in-tree. NOT deployed.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 8): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 9 SCOPE NOTE
  2026-11-24: this pass records the
  completions landed since closure pass 8 —
  ART-062 and ART-063 (the art slice
  continuing outward) and the DEPLOY-V14
  integration deploy that took the phone-
  playtest batch live. Every entry below was
  verified against its receipt on disk
  (wsign verify OK), the receipt's presence
  inside its named commit, and the committed
  receipt blob's sha256 matching the signed
  file, before writing — the pass 7 standard,
  held at pass 8. ART-062 and ART-063 both
  landed after the v14 bundle was assembled
  (from HEAD 95a4fc3) and are NOT in it; each
  rides the next bundle, stated on its entry.
  ART-064 (Framework, way 297295627) is IN
  FLIGHT at the time of this pass and is NOT
  booked. Boundaries stand as each receipt
  states them: the deploy entry is booked at
  OPERATIONALLY-VERIFIED for the bundle as
  served, and no entry below promotes a
  boundary its receipt did not.
- RFC-004 ART 062 — WALTON RESIDENCE DONE
  2026-11-24 (receipts/RFC004-ART-062.md):
  forty-second advance. Walton Residence,
  OSM way 297417374, 261 E Hastings — the
  Walton Hotel, an SRO the Province bought
  in 2007; Lookout assumed operation
  2007-12-01 (51 units), closed May 2008
  for extensive renovations, re-opened
  June 2009 with 48 tenant rooms. NO
  Canadian Register entry names the
  building and no published storey count
  exists — DISCLOSED: the four-storey
  massing (three upper floors over a
  ground-floor storefront) is the lane's
  judgement on the documented form (the
  operator's photograph of the Hastings
  elevation), recorded as a judgement in
  the registry comment itself, not a
  register fact. COMPLETION-LANE RECORD:
  the original ART-062 lane died mid-work
  (its background portrait build was
  killed; no commit, no receipt, no
  report); the completion lane audited
  the durable state item by item before
  trusting it (registry entry + identity
  comment in place, portrait asset
  installed, audit-count supersession
  45 → 46 in all 41 prior suites, WO34
  supersession 48 → 49) and finished what
  was missing — the null example in all
  41 prior suites still pointed at Walton
  Residence itself and would have failed
  every one of them (now Sun Ah Hotel),
  the ART-062 History blocks were absent
  from suites 021–030, and the suite and
  the receipt did not exist. BUILT:
  client/assets/buildings/walton
  -residence.png — 1059×2507, sha256
  29c096c6…, EXACTLY 2× its draw rect +
  registry entry [297417374, 'walton
  -residence']. THE BUILD DIFFERS FROM
  THE COMPOSITING SLICES, DISCLOSED NOT
  HIDDEN: the portrait is a deterministic
  programmatic drawing (build_portrait.py,
  in scratch) in accepted master 1's
  palette and design language — five bays
  fitted to the rect where master 1 drew
  three, every pixel placed at final size,
  shade from an arithmetic coordinate
  hash; master 2 NOT USED (two-bay read,
  crenellated parapet). The completion
  lane re-ran the builder to a scratch
  target and the rebuild is BYTE-IDENTICAL
  to the in-tree asset — the killed build
  was complete, not partial. SIGN AUDIT
  IS A NEGATIVE: no permanent name
  lettering documented on the facade in
  any source in hand, so none was
  portrayed; the teal storefront fascia
  is deliberately blank; no tenant
  signage transcribed. Proof:
  rfc004_art062_test 19/19 (dressed count
  46), ART-021..061 superseded in place,
  WO34 204/204, BOOT OK. Commit ee135c3.
  TEST-VERIFIED in-tree. NOT in the v14
  bundle (landed after its assembly) —
  rides the next bundle. NEXT IN SLICE
  ORDER: Sun Ah Hotel (way 298845666) —
  ART-063, booked below.
- RFC-004 ART 063 — SUN AH HOTEL DONE
  2026-11-24 (receipts/RFC004-ART-063.md):
  forty-third advance. Sun Ah Hotel, OSM
  way 298845666, 100 E Pender — Canadian
  Register id 7761: built 1911-12 for Loo
  Gee Wing, owned since 1926 by the Lung
  Kong Kung Shaw Association; the Ho Ho
  Restaurant (ground floor + mezzanine,
  from 1954) under the hotel's 48 rooms;
  architects R.T. Perry and R.A. Nicolais;
  also known as the Queen Anne Apartments.
  STOREY COUNT DISCLOSED, NOT SETTLED:
  the way + the Register's description say
  five storeys, the Register's own
  heritage-value text says four storeys
  and a mezzanine, Wikidata says four
  floors above ground; the 2012 photograph
  reconciles the counts (storefront +
  mezzanine ribbon + three brick
  residential floors) and the portrait
  carries exactly those five visible
  levels — no source silently preferred.
  BUILT: client/assets/buildings/sun-ah
  -hotel.png — 580×2514, sha256 36de5fa4…,
  EXACTLY 2× its draw rect + registry
  entry [298845666, 'sun-ah-hotel']. The
  corner blade sign — a Register
  character-defining element — is
  portrayed letter-exact: NEW / SUN / AH /
  HOTEL, four stacked horizontal words,
  gold on green, verified glyph by glyph
  (13 glyphs) on the photograph, the
  accepted master and the shipped
  composite; the sign's 84 letter columns
  and 208 letter rows protected at exactly
  1 copy, asserted by the build. NOT
  transcribed: the smaller lines beneath
  HOTEL (illegible in every source in
  hand — the board's lower section is
  portrayed blank rather than guessed),
  FOO'S HO HO RESTAURANT window lettering
  (tenant signage on glass), the removed
  Ho Ho neon (fastenings only), door
  numbers, the CBA's signs next door.
  THREE masters: master 1 REJECTED (the
  sign stacked single letters spelling
  NEW SUN HOTEL — the word AH missing
  entirely), master 2 REJECTED (sign
  letter-perfect, four brick floors
  against the documented three), master 3
  ACCEPTED with defects disclosed (a
  stepped-gable parapet centre + finial
  spike the building does not carry,
  narrower top-floor windows, arched
  middle-floor tops). Dress fixed by the
  Register's elements: soldier-course
  string courses, stone sills joining
  window pairs, sword-motif relief
  panels, curbed Pender parapet,
  variegated low-fired brick, chimney
  stacks. Proof: rfc004_art063_test 20/20
  (dressed count 47), ART-021..062
  superseded in place, WO34 208/208,
  BOOT OK. Commit c7d1874. TEST-VERIFIED
  in-tree. NOT in the v14 bundle (landed
  after its assembly) — rides the next
  bundle. NEXT IN SLICE ORDER: Framework
  (way 297295627) — ART-064, IN FLIGHT at
  this pass, not booked.
- DEPLOY V14 — PHONE PLAYTEST BATCH
  INTEGRATION BUNDLE LIVE 2026-11-24
  (receipts/DEPLOY-V14.md): the six phone-
  playtest lanes, the in-tree fixes and
  ART-027..061 shipped as one bundle.
  Build-Id skidz-bundle-v14-47d2eb7ac65d,
  Inventory-Sha256 47d2eb7ac65d359a…,
  assembled from HEAD 95a4fc3 (PLAYTEST
  -JOURNAL-FIX) in a clean git-archive
  tree so no working-tree dirt rode in;
  supersedes v13.1 (skidz-bundle-v13.1
  -bdc2e00476f9). Live at
  https://play.cutecity.cc/. GATE: 187/187
  suites green on HEAD, BOOT OK (180
  frames) — first pass 182 green + 5
  explained, every one re-run green:
  bundle_test 63/63 against the assembled
  dist; credits_test 91/91 (first-pass
  fail was the scratch tree's missing
  proof-ledger path); port_test 52/52
  (the sweep's 180 s timeout under
  contention); zone_derivation 42/42 (the
  scratch tree lacked the build-corners
  binary, present in the repo);
  transit_live OK on re-run after one red
  on its live-feed rider check ("rider
  ends at stop B") — live-feed variance,
  the transit owner's, exactly the
  tolerated class. ASSEMBLY: 486 content
  files, 182 MB, inventory hash recomputed
  at the installed dist: identical.
  Markers verified in-bundle: playMusic
  count 0 in js/audio.js (the bundle ships
  SILENT on the music channel per the
  soundtrack removal — SFX + voice
  untouched, SW_CACHE.version 4 drops the
  v3 cache for returning players);
  viewWidthPx: 1200 in js/map.js;
  STAT_CODING in js/ui.js; the f-morgan /
  wing-sang / chinese-benevolent
  -association / europe-hotel-annex /
  carrall-station portraits present.
  DEPLOY: deploy.py DEPLOY_DONE (custom
  domain play.cutecity.cc bound, HTTP
  200), verify.py VERIFY_OK (content
  byte-identical / beacon-stripped
  identical, .edge exclusion 404); the
  decider — a cache-busted live fetch of
  /BUNDLE-MANIFEST.txt — serves Build-Id
  skidz-bundle-v14-47d2eb7ac65d, live
  /js/audio.js carries 0 playMusic, the
  live CBA portrait answers HTTP 200.
  ITCH: skidz-current.zip refreshed from
  the new dist (487 files, 164,506,081
  bytes, v14 manifest inside; the v13.1
  zip preserved as skidz-v13.1.zip);
  upload NOT attempted — still Zack's
  Turnstile click. WATCH ITEM (NPC lane,
  recorded not blocking): perf_probe on
  this tree (headless, JS-side only) —
  whole frame 14.548 ms vs the 16.70 ms
  budget, v1.draw 0.960 ms vs 3.00 ms; no
  real-device raster timing taken. NOT IN
  THIS BUNDLE: ART-062 (landed while the
  deploy lane ran) and ART-063 (landed
  after) — both ride the next bundle.
  Commit 62cb432. OPERATIONALLY-VERIFIED
  for the bundle as served (deploy +
  verify.py + cache-busted live fetches);
  the in-tree fixes keep their own
  TEST-VERIFIED boundaries from their
  lanes, and embodied re-probes of F-02/
  F-13 and the phone fixes against the
  live build belong to the next playtest
  wave.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 9): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 10 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 9 —
  ART-064 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8 and 9.
  ART-064 landed after the v14 bundle was
  assembled (from HEAD 95a4fc3) and is NOT
  in it; it rides the next bundle, stated
  on its entry. ART-065 (Firehall Number
  1, way 297829050) is IN FLIGHT at the
  time of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC-004 ART 064 — FRAMEWORK DONE
  2026-11-24 (receipts/RFC004-ART-064.md):
  forty-fourth advance. Framework, OSM
  way 297295627, 231 E Pender — a freehold
  strata condominium (strata plan
  EPS3098), developed by Porte, built by
  Marcon, designed by Bingham & Hill,
  completed 2016; 61 homes over 8 storeys
  with 4,039 sf of retail at grade per
  the trade record. HERITAGE COLLISION
  DISCLOSED: the address's Vancouver
  Heritage Register listing (municipal
  id 7791) belongs to the site's
  predecessor — the Lion's Gate Super
  Service Station, opened by Shell in
  1931 as its 20th BC location, later
  Henry's Service Station, demolished
  for the condominium project that became
  Framework (Scout Magazine); Framework
  itself, built 2016, has NO heritage
  register entry of its own in any source
  found, and none is claimed. The 2012
  Commons photographs named for this
  address depict the STATION, identified
  from their metadata — NOT used as
  facade reference; facade ground truth
  is Marcon's own portfolio photograph.
  STOREY + UNIT COUNTS DISCLOSED, NOT
  SETTLED: the way tags 9 levels / 64
  flats; the strata/MLS record says 8
  storeys / 61 homes; the photograph
  shows 8 visible levels (ground floor,
  six balcony floors, set-back
  penthouse), and the portrait carries
  the photograph's eight — no source
  silently preferred. BUILT:
  client/assets/buildings/framework.png
  — 1337×2513, sha256 70d680b2…, EXACTLY
  2× its draw rect + registry entry
  [297295627, 'framework']. SIGN AUDIT
  IS A NEGATIVE: no permanent building
  -name lettering stands on the facade,
  so none was portrayed; NOT transcribed:
  the "umaluma" tenant sign, the FOR
  LEASE poster (temporary, changeable
  dressing), the "231" door number (the
  ART-063 door-number precedent). FIVE
  masters: four REJECTED on massing
  (eight balcony floors with the entrance
  misplaced; the middle slab at five
  floors against the west slab's six;
  seven floors with ochre bays; ten
  floors), master 5 ACCEPTED — the
  cleanest read, the only master with
  exactly two lit windows — but it drew
  ten balcony floors, and per the
  ART-051 BAND-DELETION precedent the
  build deleted four whole floor units
  (F2, F3, F5, F10) to restore the
  documented six, asserting the two lit
  windows survive only on the fifth
  remaining floor (F8: 8,945 lit px;
  every other floor ≤ 11) and red slot
  frames on every remaining floor.
  Accepted-master defects disclosed, not
  repainted: two grey roof boxes between
  the penthouse's salmon blocks, the
  ground band running continuously
  across all three storefronts, the
  plain storefront glass. Proof:
  rfc004_art064_test 21/21 (dressed count
  48), ART-021..063 superseded in place,
  WO34 212/212, BOOT OK. Commit 5b096b4.
  TEST-VERIFIED in-tree. NOT in the v14
  bundle (landed after its assembly) —
  rides the next bundle. NEXT IN SLICE
  ORDER: Firehall Number 1 (way
  297829050) — ART-065, IN FLIGHT at this
  pass, not booked.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 10): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 11 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 10 —
  ART-065 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9
  and 10. ART-065 landed after the v14
  bundle was assembled (from HEAD 95a4fc3)
  and is NOT in it; it rides the next
  bundle, stated on its entry. ART-066
  (Templeton Building, way 299584078) is
  IN FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC-004 ART 065 — FIREHALL NUMBER 1 DONE
  2026-11-24 (receipts/RFC004-ART-065.md):
  forty-fifth advance. Firehall Number 1,
  OSM way 297829050, 280 E Cordova
  (Cordova at Gore) — the original Fire
  Hall No. 1, headquarters of the
  Vancouver Fire Department, built
  1906–07 to the design of William Tuff
  Whiteway, municipally protected
  (Vancouver Heritage Register category
  M; Class B Significant per the City's
  April 2026 council memo), converted in
  1976 to a 175-seat studio theatre
  (Roger Hughes), the Firehall Arts
  Centre since 1982. THE NUMBER
  DISCLOSED, NOT SETTLED: the way, the
  Site Finder and the 1930, 1942, 1943
  and 1949 city directories name 280
  East Cordova Fire Hall No. 1; against
  that, the Wikipedia list of heritage
  buildings in Vancouver enters the same
  building as "Fire Hall No. 1 … Listed
  as 'Fire Hall No. 2'", and a City
  council report of June 29, 1995 calls
  it "the Old Firehall No. 2 at 280 East
  Cordova Street". The building's
  numbering is not consistent across the
  record; the portrait carries the name
  the shipped geometry and the way carry
  — Firehall Number 1 — and the conflict
  stands disclosed, not resolved.
  STOREYS DISCLOSED, NOT SETTLED: the
  way tags 3 levels; the City's 2014
  survey records two floors plus a
  basement; the portrait carries the
  photograph's two principal storeys
  (arch band over apparatus floor) — no
  source silently preferred. DATE ALSO
  DISCLOSED: built 1907 per the way and
  the Site Finder, constructed 1906 per
  the City's 2026 memo, 1906–1907 per
  the Wikipedia list; the portrait
  carries no date. TOWER DISCLOSED: the
  Site Finder names an Italianate tower
  among the building's character-defining
  elements, but it stands off the drawn
  Cordova elevation and the series draws
  one elevation per building — not
  portrayed, omission disclosed. BUILT:
  client/assets/buildings/
  firehall-number-1.png — 1473×1399,
  sha256 c1058356…, EXACTLY 2× its draw
  rect + registry entry [297829050,
  'firehall-number-1']. SIGN AUDIT: the
  parapet sign is portrayed letter-exact
  — FIREHALL ARTS CENTRE, red channel
  letters on the grey stucco band, 18
  glyphs verified glyph-by-glyph on the
  Commons photograph, the accepted
  master and the shipped composite; INK
  PROTECTED (the sign's 663 letter
  columns and 79 letter rows held at
  exactly one copy each, asserted by the
  build). Variance disclosed: one August
  2025 account reads the sign as
  FIREHALL only; the fuller reading is
  the one the photograph in hand and the
  majority of accounts carry. NOT
  transcribed: the LED marquee's
  changing show text, the red door
  banners, the entrance awning, the
  flags, poster and notice text at the
  doors (changeable dressing). THREE
  masters: master1 REJECTED on the
  parapet band (drawn as pale brick
  where the photograph shows plain grey
  stucco — the sign's field and the
  building's documented finish),
  master3 REJECTED on the windows
  (oversized panes against the
  photograph's fine multi-pane grid),
  master2 ACCEPTED — exactly two lit
  windows asserted by the build before
  compositing (bays 2 and 4: 14,206 /
  14,194 lit px; bays 1, 3 and 5: 1 / 0
  / 0). Accepted-master defects
  disclosed, not repainted: all five
  ground-floor bays drawn as apparatus
  doors where the photograph's east bay
  is the theatre entrance under its
  awning; the door hardware (hinges,
  handles) is the master's invention.
  Build: columns shed 133 by
  lowest-vertical-detail drop over
  eleven measured segments, rows grew
  441 by block-proportional repeat over
  four measured blocks, native pixels
  only, zero resampling. Proof:
  rfc004_art065_test 20/20 (dressed count
  49), ART-021..064 superseded in place,
  WO34 216/216, BOOT OK. Commit 3d23012.
  TEST-VERIFIED in-tree. NOT in the v14
  bundle (landed after its assembly) —
  rides the next bundle. NEXT IN SLICE
  ORDER: Templeton Building (way
  299584078) — ART-066, IN FLIGHT at this
  pass, not booked.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 11): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 12 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 11 —
  ART-066 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10 and 11. ART-066 landed after the v14
  bundle was assembled (from HEAD 95a4fc3)
  and is NOT in it; it rides the next
  bundle, stated on its entry. ART-067
  (The View, way 482919232) is IN FLIGHT
  at the time of this pass and is NOT
  booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC-004 ART 066 — TEMPLETON BUILDING DONE
  2026-11-24 (receipts/RFC004-ART-066.md):
  forty-sixth advance. Templeton
  Building, OSM way 299584078, 9 E
  Hastings (NE corner of E Hastings and
  Carrall, Gastown) — a two-storey
  masonry Edwardian commercial building
  built c. 1895 as a grocery store for
  William Templeton (later Vancouver's
  sixth mayor), enlarged early in the
  1900s by Mrs. Templeton; E.S.
  Knowlton's drug store from 1910, its
  1910 shelves and cases retained;
  renovated in 2001 by the Portland
  Hotel Society (The Interurban arts
  and crafts space); formally
  designated 2003 (Heritage
  Designation, Vancouver Charter
  s.593), Canadian Register id 8270,
  Fed/Prov/Terr identifier DhRs-127,
  Site Finder protection M. THE
  ADDRESS DISCLOSED, NOT SETTLED: the
  way and the Register give 9 East
  Hastings Street; the Site Finder
  gives the range 1-15 E Hastings St
  for the same building; the portrait
  carries no number and the registry
  comment records both. DATE ALSO
  DISCLOSED: the Register says built
  c. 1895 and the Site Finder says
  1895; the way carries no date; a web
  guide's "(1906)" was found in search
  and not relied on; the portrait
  carries no date. STOREYS AND
  MATERIAL AGREE across the way (2
  levels, brick), the Register
  ("two-storey masonry") and the Site
  Finder — no discrepancy to disclose
  there. ELEVATION DISCLOSED: the
  portrait draws the East Hastings
  (address) elevation — the elevation
  the Register's own photograph
  captions; the Carrall Street facade
  is the more ornate one (pilasters,
  the stepped brick detail the
  Register names — the Site Finder
  records pilasters on the Carrall
  side only) and is not the drawn
  elevation; the chamfered corner
  entry is flattened into the drawn
  elevation's west end per series
  convention. Two further photographs
  on the Register page depict other
  buildings (related places) and
  Commons holds no photograph of this
  building — neither used, both
  disclosed. BUILT:
  client/assets/buildings/
  templeton-building.png — 1628×1316,
  sha256 4f085da0…, EXACTLY 2× its draw
  rect + registry entry [299584078,
  'templeton-building']. SIGN AUDIT:
  NO permanent building-name lettering
  stands on the building and none was
  portrayed. The one lettered element
  legible in the ground-truth
  photograph is the corner
  storefront's transom panel, etched
  with a tenant name reading THE
  WIDOW — tenant signage on glass,
  changeable with the tenancy, NOT
  transcribed (the ART-063 precedent:
  tenant window lettering not
  transcribed). NOT transcribed:
  street-name and traffic signage in
  the photographs, storefront window
  posters and merchandise text, the
  hanging baskets and planters
  (changeable dressing). THREE
  masters: master2 REJECTED on
  fenestration and dress (arched
  window tops against the documented
  flat one-over-one double-hung sash
  form — a character-defining
  element — and brick pilaster strips
  drawn between the Hastings windows
  where the Site Finder records
  pilasters on the Carrall side only),
  master3 REJECTED on the ground floor
  and the light (four oversized
  four-pane storefront units without
  the documented transom division,
  flat salmon brick against the
  photograph's variegated red brick,
  and a lit ground-floor storefront),
  master1 ACCEPTED — seven tall
  flat-topped one-over-one sashes with
  dark green frames and pale stone
  sills in plain red brick (no
  pilasters, per the Site Finder's
  Hastings note), the dark grey
  sheet-metal cornice with its dentil
  row, the stepped red-brick corbel
  course, the full-width rusticated
  stone band, dark green storefronts
  with transom windows between brick
  piers, the corner door with the
  alternating quoin strip at the left
  edge at both levels. Accepted-master
  defects disclosed, not repainted:
  THREE windows are lit (windows 2, 3
  and 5 of seven — 16,504 / 16,674 /
  16,627 lit px asserted by the build
  before compositing; 0 lit px in the
  four dark windows and anywhere else)
  against the series' two-lit habit —
  the ART-059 precedent governs: the
  count is the master's and stands
  disclosed; the rusticated stone band
  is drawn as rounded, boulder-like
  blocks where the building's band is
  rough-faced rectangular stone (its
  position, continuity and pale tone
  are right, its block shape is the
  master's reading); a pale string
  course stands at the storefront head
  where the photograph shows the dark
  green storefront fascia band; the
  dentil row directly under the
  cornice is drawn in grey metal tones
  where the documented stepped detail
  is brick (the stepped brick corbel
  course below it carried in brick as
  documented). Build: columns shed
  198 by lowest-vertical-detail drop
  over eight measured segments, rows
  grew 222 by block-proportional
  repeat over six measured blocks,
  native pixels only, zero resampling.
  Proof: rfc004_art066_test 20/20
  (dressed count 50), ART-021..065
  superseded in place, WO34 220/220,
  BOOT OK. Commit de9e3fd.
  TEST-VERIFIED in-tree. NOT in the v14
  bundle (landed after its assembly) —
  rides the next bundle. NEXT IN SLICE
  ORDER: The View (way 482919232) —
  ART-067, IN FLIGHT at this pass, not
  booked.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 12): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 13 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 12 —
  ART-067 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10, 11 and 12. ART-067 landed after the
  v14 bundle was assembled (from HEAD
  95a4fc3) and is NOT in it; it rides the
  next bundle, stated on its entry.
  ART-068 (Town and Robinson Block, way
  136571585) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC-004 ART 067 — THE VIEW DONE
  2026-11-24 (receipts/RFC004-ART-067.md):
  forty-seventh advance. The View, OSM
  way 482919232, 250 Powell Street (the
  corner of Powell Street and Gore
  Avenue; also 211 Gore Avenue and 275
  Cordova Street per the City record) —
  the former Vancouver Remand Centre,
  built 1981 to the design of Richard
  Henriquez (founding partner, Henriquez
  Partners), closed 2002, renovated
  2014-15 by Henriquez Partners (Gregory
  Henriquez; contractor Mierau) into
  affordable housing on floors 2-7 over
  the Downtown Community Court (level 1
  and the lower level), operated by The
  Bloom Group in partnership with
  BladeRunners. HERITAGE STATUS — A
  DISCLOSED NEGATIVE: no Canadian
  Register entry names this building
  (the Register's Vancouver Powell
  Street listings are 34/52/58/100-102
  Powell, other buildings) and no
  Vancouver Heritage Site Finder entry
  was found — a 1981 institutional
  block, never listed. There is
  therefore no register statement of
  character-defining elements to ground
  the dress; the facade is grounded in
  the photographic evidence of the
  building itself (the Mierau contractor
  gallery). ELEVATION DISCLOSED: the
  portrait draws the Gore Avenue
  elevation — the principal, fully
  photographed facade (Mierau 2475,
  straight-on, is the ground truth: a
  glass curtain-wall block of five
  window rows bookended by red-brick end
  walls, over one tall blank red-brick
  podium band, a grey louver band
  interrupted at centre by the court
  entrance canopy, and a glazed ground
  floor); the Powell Street (address)
  elevation is the slab's brick north
  end, documented only obliquely, and
  is NOT the drawn elevation.
  DISCREPANCIES DISCLOSED, NOT SETTLED:
  the unit count — the way and the
  Province say 96 units, the City
  housing-covenant text in FOI release
  2020-321 says 95 (the portrait carries
  no number; the registry comment
  records the way's 96); the youth
  units — 37 in the Province's 2014
  release vs 38 in its 2015 factsheet;
  the build date — the Province says
  built 1981, a UCLA Luskin account
  calls it a "1973 former remand
  center" (the provincial record is
  followed; the portrait carries no
  date); the storey count — the way
  tags 7 levels and the sources put the
  housing on floors 2-7 over the court
  level, but the photographed Gore glass
  block shows five window rows over the
  podium band (the portrait carries the
  photograph's five rows); the way's
  website tag now returns 404 (the
  operator attribution is corroborated
  by the provincial record independently
  of the dead link). BUILT:
  client/assets/buildings/the-view.png —
  1839×4321, 1,637,086 bytes, sha256
  92a7739e…, EXACTLY 2× its draw rect +
  registry entry [482919232, 'the-view'].
  SIGN AUDIT: NO permanent building-name
  lettering stands on the building —
  "THE VIEW" appears in no photograph —
  and none was portrayed. The one
  lettered element fixed to the building
  is the court entrance canopy's
  DOWNTOWN COMMUNITY COURT lettering
  with the 211 number: fixed
  institutional signage for the
  ground-floor court tenancy, NOT
  transcribed (the masters were prompted
  with a blank canopy and the accepted
  master carries none). Tenant and
  dressing signage on the ground-floor
  glass was not transcribed either.
  SEVEN masters: master2 REJECTED on
  massing (the glass block steps in, the
  brick end walls detached red slabs
  floating at the top corners, the brick
  reading as horizontal siding, lit
  windows carrying sparkle highlights),
  master3 REJECTED on massing and
  fenestration (the block steps in at
  mid-height, end walls flanking only
  the top two rows, small-paned grid
  windows against the photographed wide
  windows, lit windows subdivided into
  panes), master4 REJECTED on
  fenestration (a dense small-pane plaid
  grid of some seven rows against the
  documented five rows of wide windows,
  its amber reading as two double-width
  units spanning two bays each),
  master5 REJECTED on dress and light
  (flat salmon brick with sparse glyph
  marks against the photograph's coursed
  brick, three lit windows), master6 and
  master7 REJECTED on geometry (content
  rows cannot reach the target under the
  two-copies cap; a landscape-format
  return), master1 ACCEPTED — the
  correct band sequence (brick end
  towers above the roofline, five rows
  of wide blue-grey windows in the pale
  spandrel checker, some with cream
  blinds, the blank coursed brick podium
  band, the grey louver band, the blank
  canopy, the glazed ground floor with
  centre doors) and EXACTLY TWO flat
  amber lit windows (12,722 and 9,387
  lit px asserted by the build before
  compositing; 0 lit px anywhere else).
  Accepted-master defects disclosed, not
  repainted: the brick end towers stand
  only above the roofline as two narrow
  shafts, detached from the glass block
  by black wedges, where the photographed
  brick ends flank the glass block at
  full height; each tower face carries
  two small windows where the
  photographed tower face is blank (the
  building's small tower windows stand
  in the cheek beside the glass and the
  master moved them onto the face); five
  window bays against the photographed
  frontage's roughly eleven — the
  standing rect-fiction compression.
  BUILD NOTE — THE FIRST IN THE SLICE:
  the target height (4321) exceeds twice
  the accepted master's content height
  (2091 → at most 4182 under the series'
  every-source-row-at-most-twice cap,
  short 139), because this building's
  plan depth (footprint 2102.40 px deep)
  forces it. The source frame is
  therefore the master's full height ×
  its content width, and the master's
  black head margin (74 rows) and foot
  margin (75 rows) are carried as
  surround blocks inside the asset; the
  cap itself is NOT broken — every
  source row and column is still used at
  most twice, asserted by the build.
  The painted share (67.5%) stands below
  the family norm for that reason, and
  the suite's palette floors are set to
  this portrait's measured reality.
  Build: columns grew 902 by
  block-proportional repeat over five
  measured segments, rows grew 2081 by
  block-proportional repeat over seven
  measured blocks, native pixels only,
  zero resampling. Proof:
  rfc004_art067_test 19/19 (dressed
  count 51), ART-021..066 superseded in
  place, WO34 224/224, BOOT OK; full
  sweep on the final tree 49/49 suites
  green. Commit 1036953. TEST-VERIFIED
  in-tree. NOT in the v14 bundle (landed
  after its assembly) — rides the next
  bundle. NEXT IN SLICE ORDER: Town and
  Robinson Block (way 136571585) —
  ART-068, IN FLIGHT at this pass, not
  booked.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 13): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 14 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 13 —
  ART-068 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10, 11, 12 and 13. ART-068 landed after
  the v14 bundle was assembled (from HEAD
  95a4fc3) and is NOT in it; it rides the
  next bundle, stated on its entry.
  ART-069 (Yue Shan Society Buildings, way
  1364855191) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC-004 ART 068 — TOWN AND ROBINSON
  BLOCK DONE 2026-11-24
  (receipts/RFC004-ART-068.md):
  forty-eighth advance. Town and Robinson
  Block, OSM way 136571585, 214 Carrall
  Street — the east side of Carrall Street
  at Maple Tree Square, Gastown. A
  two-storey Victorian Italianate masonry
  building built 1889 to the design of
  Charles Osborn Wickenden (1851–1934),
  one of Vancouver's earliest architects;
  contractor McGhie and McLuckie;
  formally recognized 2003/01/14
  (Vancouver Charter s.593, heritage
  designation) and listed on the Canadian
  Register 2005/03/07 (place id 2513;
  Fed/Prov/Terr identifier DhRs-107).
  Its other names are the Kings Hotel,
  the Klondike Hotel and the Greyhound
  Hotel; the building has housed The
  Blarney Stone pub since the 1970s —
  the pub is the tenancy, not the
  building's identity. The
  character-defining elements fix the
  dress: two-storey form and symmetrical
  massing, seven double-hung 1-over-1
  wood-sash windows with segmental
  arches on the front facade upper
  storey, a continuous rough-dressed
  sandstone sill course, corbelled brick
  detail, stepped parapets, and a sheet
  metal cornice between the ground and
  upper storeys. ELEVATION: the portrait
  draws the Carrall Street (address)
  elevation — the Register's front
  facade, documented by two Wikimedia
  Commons photographs and the Register's
  own front-elevation photograph: an
  upper storey of teal-painted brick
  under a shallow parapet with a
  corbelled brick course, seven tall
  segmental-arch sashes with cream
  frames, the pale continuous sill course
  with a row of small square plates in
  the brick band below it, a wide black
  sheet-metal cornice band between the
  storeys, and a black-painted ground
  floor with recessed doorways at both
  ends over pale stone footings. The
  rear one-storey extension and the
  common-red-brick side walls are NOT
  the drawn elevation. ADDRESS RANGE
  DISCLOSED, NOT SETTLED: the way and the
  Canadian Register say 214 Carrall
  Street; the City of Vancouver Heritage
  Register lists the block at 214-218
  Carrall Street (class M, HA). The
  portrait carries no number; the
  registry comment records the way's 214.
  Storeys (2), date (1889) and material
  (masonry/brick) agree across every
  source — no discrepancy there. SIGN
  AUDIT: NO permanent building-name
  lettering stands on the building — no
  photograph shows the words Town and
  Robinson, or any of the historic hotel
  names (Kings, Klondike, Greyhound),
  lettered on the fabric — and none was
  portrayed. The one projecting sign is
  The Blarney Stone's neon shamrock blade
  sign: tenant signage for the
  ground-floor pub, changeable with the
  tenancy, NOT transcribed (the masters
  were prompted with no projecting sign).
  The 214 door number on the left pier is
  likewise NOT transcribed (the ART-067
  number precedent); awnings, patio
  furniture and window decals are
  dressing and were not transcribed
  either. FOUR masters: master1 REJECTED
  on light (the correct dress in every
  other respect, but three lit windows —
  the second, fifth and sixth — against
  the series' two-lit habit), master2
  REJECTED on fenestration (seven tall
  lancets with pointed Gothic arch tops
  and heavy gold frames against the
  documented segmental-arch cream wood
  sashes, and a nearly flat brick field),
  master3 REJECTED on fenestration count
  (nine upper windows against the
  Register's documented seven), master4
  ACCEPTED — master1's image corrected by
  a targeted edit: one of its three lit
  windows turned to dark blue-grey glass,
  leaving EXACTLY TWO lit windows, the
  second and the sixth (asserted clusters
  of 21,507 and 19,383 lit px before
  compositing, 0 lit px anywhere else;
  33,820 and 30,545 after the build).
  Accepted-master defects disclosed, not
  repainted: the ground floor reads as
  closed panelled folding doors where the
  photographs show the pub frontage
  standing open to a dark interior (the
  closed dark reading is the series'
  ground-floor convention; no interior
  was invented); the two lit windows
  differ in amber tone (the second pale,
  the sixth saturated) — the master's
  variance, carried; the Register's
  stepped parapet reads as a shallow flat
  parapet over the corbel course, which
  is what the photographs themselves show
  standing today; the photographs'
  retractable black awning is dressing
  and is not drawn. BUILD: content
  1550×1227 → 2400×960 — columns grew 850
  by block-proportional repeat over seven
  measured window-centred segments (every
  column repeats at most twice,
  asserted), rows shed 267 by
  block-proportional lowest-detail drop
  over six measured blocks (no block
  sheds more than 45% of its rows);
  native pixels only, zero resampling.
  BUILT:
  client/assets/buildings/town-and-robinson-block.png
  — 2400×960, 854,938 bytes, sha256
  792f4b58…, EXACTLY 2× its draw rect +
  registry entry [136571585,
  'town-and-robinson-block']. Measured
  palette: 82.6% painted, 33.3% teal,
  17.6% glass, 38.5% dark, 5.8% pale,
  2.79% lit. Proof: rfc004_art068_test
  19/19 (dressed count 52), ART-021..067
  superseded in place, WO34 228/228,
  BOOT OK; full sweep on the final tree
  50/50 suites green. Commit 9b204fb.
  TEST-VERIFIED in-tree. NOT in the v14
  bundle (landed after its assembly) —
  rides the next bundle. NEXT IN SLICE
  ORDER: Yue Shan Society Buildings (way
  1364855191) — ART-069, IN FLIGHT at this
  pass, not booked. Then Shiloh Place
  (295880561). 312 Main (295876023)
  remains excluded — WO-9's cop shop.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 14): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 15 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 14 —
  ART-069 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10, 11, 12, 13 and 14. ART-069 landed
  after the v14 bundle was assembled
  (from HEAD 95a4fc3) and is NOT in it;
  it rides the next bundle, stated on
  its entry. ART-070 (Shiloh Place, way
  295880561) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC-004 ART 069 — YUE SHAN SOCIETY
  BUILDINGS DONE 2026-11-24
  (receipts/RFC004-ART-069.md):
  forty-ninth advance. Yue Shan Society
  Buildings, OSM way 1364855191, 33-47
  East Pender Street — the north side of
  East Pender in Chinatown, between Gore
  Avenue and Main Street. A complex of
  three buildings around a central
  courtyard, formally recognized
  2003/01/14 (Vancouver Charter s.593,
  heritage designation) and listed on
  the Canadian Register 2009/02/12
  (place id 11192; Fed/Prov/Terr
  identifier DhRs-13): (1) 33-39 East
  Pender — a three-storey brick building
  of Chinatown's early-1920s
  redevelopment, designed by W.H. Chow,
  the only identified Chinese-Canadian
  architect practising at the time,
  retail at grade and the Yue Shan
  Society on the third floor since 1943;
  (2) 41-47 East Pender — a two-storey,
  five-bay building the Register dates
  to 1889, ground-floor retail with
  residences above; and (3) 37 East
  Pender — a three-storey tenement of
  c. 1914 facing the back lane (Market
  Alley), NOT on the drawn elevation,
  disclosed. ELEVATION: the portrait
  draws the combined East Pender Street
  frontage — the way is one polygon for
  the whole complex: 33-39 on the west
  (red-painted brick, brick parapet over
  the wide green metal cornice, the
  recessed top-floor balcony in three
  bays with the Register's permanent
  globe luminaires, building-wide
  multi-pane windows over a plain
  spandrel band, ground-floor
  storefronts with the society's
  off-centre stair entry), the narrow
  alley, and 41-47 on the east (natural
  variegated red brick, green cornice on
  decorative brackets, five tall narrow
  second-floor windows, central entry).
  The courtyard arrangement — the
  complex's heritage heart — cannot be
  drawn as an elevation at all; both it
  and the lane tenement are disclosed
  on the receipt, not hidden. DATE
  DISCLOSED, NOT SETTLED: the Register
  gives the whole complex the headline
  construction date 1889/01/01, which
  its own text attaches to the 41-47
  building; the Site Finder dates the
  two-storey neighbour from 1898 and the
  Wikipedia Chinatown table likewise
  gives 1889, 1898, 1920; the Register's
  own text dates 33-39 to the early
  1920s and the Site Finder to 1920.
  The portrait carries no date and no
  source was silently preferred. SIGN
  AUDIT: BOTH of the society's own name
  boards stand in the 2012 and the 2024
  photographs alike and BOTH are
  portrayed letter-exact — the hall
  board on the back wall of the recessed
  balcony's centre bay, five large black
  calligraphy characters in the board's
  own traditional right-to-left
  arrangement, displayed left-to-right
  所 公 總 山 禺, reading 禺山總公所
  (Yue Shan General Association); and
  the entry board over the society's
  off-centre stair entry, two characters
  displayed 山 禺, reading 禺山. Both
  verified glyph-by-glyph on dedicated
  crops of the 2012 photograph, the
  accepted master and the shipped
  composite; every glyph-ink column
  (285) and glyph-ink row (163) is
  protected at EXACTLY ONE COPY through
  the build, asserted, so no letter is
  stretched or torn. NOT transcribed:
  the hall board's small vertical end
  inscriptions (partially legible at
  best in every source — the ART-060
  precedent); the ground floors' tenant
  signage (changeable with the
  tenancies); the green "37 E. PENDER"
  street sign (street furniture, not
  the building's lettering); door
  numbers; and the red paper lanterns
  in the balcony (changeable dressing —
  the Register's permanent globe
  luminaires are portrayed instead).
  FOUR masters: master1 REJECTED on the
  boards and the light (the hall board
  split across all three balcony bays,
  its glyphs cut by the piers and
  garbled, the final glyph drawn as a
  示-radical lookalike, the entry
  board's second glyph likewise wrong,
  and three of the 1889 building's
  windows lit against the two-lit
  habit), master2 the right composition
  (one centred hall board, exactly two
  lit windows, the alley gap, the
  bracketed cornice) but its calligraphy
  failed on one glyph in both boards —
  the hall board's fifth glyph and the
  entry board's second glyph both drawn
  as a 示-radical character, NOT 禺
  (verified on native-resolution crops)
  — master3 REJECTED (a model edit of
  master2 aimed at the same two glyphs;
  the edit re-rendered the board and
  still did not produce 禺 — three
  generations, three failures on the
  same glyph, recorded on the receipt
  as the model's failure), master4
  ACCEPTED — master2 corrected by a
  targeted glyph edit, per the ART-068
  master-correction precedent: the two
  wrong glyphs were replaced with the
  building's OWN 禺, taken as a stencil
  from the 2012 photograph of the entry
  board (the society's own calligraphy,
  segmented from the photograph at
  native resolution), scaled to the
  neighbouring glyphs' height and set
  in the master's sampled ink on the
  boards' own white; NOTHING outside
  the two glyph cells was changed (the
  correction's changed-pixel bounding
  boxes are the two cells only).
  Accepted-master defects disclosed, not
  repainted: the corrected 禺 sits
  slightly smaller and denser than its
  generated neighbours — the
  photograph's brush glyph at the
  board's scale, carried as-is; the
  balcony reads shallower than the
  photographed loggia; a plain white
  pillar stands at the left of the
  society's entry doorway where the
  photograph shows the dark open stair
  (no interior was invented); the 1889
  building's cornice brackets read
  small, closer to dentils; the two lit
  windows' amber is flat and even (the
  series' lit-window convention). BUILD:
  source frame = the master's content
  columns × its full height (the
  ART-067 precedent: target height 2506
  exceeds twice the master's content
  height 1182, so the black head and
  foot margins are carried as surround
  blocks inside the asset), content
  1682×1344 → 1970×2506 — columns grew
  288 by block-proportional repeat over
  nine measured segments, rows grew
  1162 by block-proportional repeat
  over ten measured blocks, every
  column and row used at most twice,
  asserted; the lit audit finds EXACTLY
  TWO lit windows (the second and
  fourth of the 1889 building's five
  upper windows; 9 stray amber-mask
  pixels elsewhere disclosed as globe
  and brick highlights, none of them a
  window); native pixels only, zero
  resampling. BUILT:
  client/assets/buildings/yue-shan-society-buildings.png
  — 1970×2506, 998,001 bytes, sha256
  0861646b…, EXACTLY 2× its draw rect +
  registry entry [1364855191,
  'yue-shan-society-buildings'].
  Measured palette: 63.9% painted
  (below the family norm — the carried
  black surround, disclosed), 23.1%
  red, 18.8% glass, 37.3% dark, 9.3%
  green, 1.94% lit. Proof:
  rfc004_art069_test 20/20 (dressed
  count 53), ART-021..068 superseded in
  place, WO34 232/232, BOOT OK; full
  sweep on the final tree 51/51 suites
  green. Commit 880a5e0. TEST-VERIFIED
  in-tree. NOT in the v14 bundle
  (landed after its assembly) — rides
  the next bundle. NEXT IN SLICE ORDER:
  Shiloh Place (way 295880561) —
  ART-070, IN FLIGHT at this pass, not
  booked. 312 Main (295876023) remains
  excluded — WO-9's cop shop.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 15): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 16 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 15 —
  ART-070 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10, 11, 12, 13, 14 and 15. ART-070 landed
  after the v14 bundle was assembled
  (from HEAD 95a4fc3) and is NOT in it;
  it rides the next bundle, stated on
  its entry. ART-071 (Abrams Block, way
  136571588) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC-004 ART 070 — SHILOH PLACE DONE
  2026-11-24 (receipts/RFC004-ART-070.md):
  fiftieth advance. Shiloh Place, OSM way
  295880561, 245 Powell Street — the south
  side of Powell Street just west of Gore
  Avenue in the Downtown Eastside. A
  four-storey building of one-bedroom
  apartments, rents geared to income (RGI)
  through a partnership with BC Housing,
  operated by The Broadway Group: its own
  page ("a four-storey building offering
  one-bedroom apartments located in
  Vancouver's Downtown Eastside, near
  Chinatown") and the Group's community
  copy ("54 low-income seniors living at
  Shiloh Place", with Whole Way House
  bringing community-building programs —
  Games & Afternoon Tea, Thanksgiving
  dinner, document help — to its tenants);
  BC Housing's Zone 6 housing listing
  carries "Shiloh Place, 245 Powell St"
  and City of Vancouver councillor
  calendars for March 2024 record a Whole
  Way House tour of DTES seniors housing
  "Starting the tour at Shiloh Place (245
  Powell St)". Identity verified four
  ways: the shipped geometry, the OSM way
  itself (245 Powell Street, building
  yes, 4 levels, website pointing at the
  operator's own page), the operator's
  record read in full, and the BC Housing
  listing + City calendars. HERITAGE
  STATUS IS A DISCLOSED NEGATIVE: the way
  carries no heritage tag and no Canadian
  Register or Vancouver Heritage Site
  Finder entry naming this building was
  found in any source in hand — this is
  not a register building (the ART-067
  disclosed-negative shape), so there is
  no register text to fix the dress; the
  facade is grounded in the operator's
  own street photograph. NO CONSTRUCTION
  DATE was found in any source in hand
  either; no date is claimed or portrayed.
  The site's longer history — 245 Powell
  was a Japanese Canadian residence
  address before the 1942 uprooting (the
  Landscapes of Injustice records) and
  stands on the 360 Riot Walk route —
  belongs to the site and its predecessor
  buildings, NOT to this building, and
  none of it is portrayed. ELEVATION: the
  portrait draws the Powell Street
  (address) elevation on the operator's
  own street photograph: a red-brick
  ground floor with large white-framed
  grid windows, a pale turquoise double
  door left of centre and a dark recessed
  doorway right of centre, under a wide
  sloped green patinated-metal cornice
  band; three grey stucco floors above,
  their large white-framed windows
  carrying red-brown lintel bands and
  sills, recessed centre balconies with
  pale glass railings, wrap-around corner
  bays at both ends, and a stepped
  parapet with red coping and grey
  louvered vent boxes along the roofline,
  the largest at the west end. The rear
  courtyard elevation is documented only
  by the operator's garden photograph
  (mostly trees) and is NOT drawn — the
  series draws one elevation per
  building. SIGN AUDIT — NEGATIVE: no
  legible permanent building-name
  lettering stands on the drawn Powell
  elevation and none was portrayed. The
  small arched plaque above the dark
  doorway (a pale plaque with green and
  red graphics, visible in the street
  photograph) is ILLEGIBLE in every source
  in hand — it was not transcribed and is
  not drawn lettered. One social-media
  photo description found in search
  speaks of large dark letters spelling
  SHILOH in a slight arc over the words
  "A Place Of Peace" on a BROWN BRICK
  upper facade; this building's Powell
  facade is grey stucco, the description
  could not be verified against any
  photograph of this building in hand,
  and per the discipline (portray only
  lettering verified legible in a
  photograph of the building) NOTHING was
  portrayed from it — disclosed on the
  receipt. NOT transcribed: the plaque,
  the street-name and traffic signs in
  the photograph, tenant postings, and
  the neighbouring buildings' signs.
  THREE masters: master1 REJECTED on
  massing (only TWO grey residential
  floors over the ground floor — three
  storeys against the documented four —
  and three lit windows; its vent boxes
  and corner bays were the best of the
  three, but the floor count is
  load-bearing and the build does not
  invent floors), master2 REJECTED on
  massing and light (three grey floors
  but its balcony bays stand on only two
  of them — the top floor carries plain
  windows at the centre bays where the
  photograph's balconies stack three
  high — FOUR windows lit, and its
  roofline vent boxes read as red railed
  cages rather than the photograph's grey
  louvered boxes), master3 ACCEPTED (the
  stepped parapet with red coping, grey
  louvered vent boxes with red trim,
  three grey floors of wide white-framed
  windows with red-brown lintel and sill
  bands, wrap-around corner bays, the
  green cornice band, the red-brick
  ground floor with grid windows,
  turquoise double door, dark doorway and
  turquoise west panel — and exactly two
  lit window units). Accepted-master
  defects disclosed, not repainted: the
  centre balcony bays stand on TWO of the
  three grey floors — the top floor
  carries plain wide windows at the
  centre where the photograph's balconies
  stack three high (the generator drew
  this in ALL THREE masters; master1 and
  master2 were rejected on the worse
  defects above and the build does not
  repaint); BOTH lit windows stand on the
  middle floor — the count is the series'
  two, the placement is the master's; the
  corner bays are drawn as glazed
  wrap-around windows on all three
  floors, where the photograph's west
  corner bays are open balconies behind
  glass railings; the parapet's stepping
  is drawn more regular and crenellated
  than the photograph's irregular steps,
  and the roofline vent boxes are drawn
  as flat louver panels where the
  photograph's stand proud as small
  dormers; the arched plaque over the
  dark doorway is omitted entirely
  (illegible in every source — see the
  sign audit); black surround wedges at
  the parapet steps (the series' standing
  artifact). BUILD: content 1846×1224 →
  2570×1494 — columns grew 724 by
  block-proportional repeat over seven
  measured segments, rows grew 270 by
  block-proportional repeat over six
  measured blocks (weights [0.6, 1.0,
  1.0, 1.0, 0.5, 1.0]); NO column or row
  was dropped; every source column and
  row used at most twice, asserted; the
  lit audit finds EXACTLY TWO lit window
  units (the middle floor's two wide
  windows; 13,536 and 13,542 lit px
  pre-build, 23,634 and 23,355 post-build
  inside the mapped boxes), apart from
  the disclosed strays — 522 px pre-build
  / 1,207 px post-build of amber-test
  sill and trim highlights along the
  cornice-top sill line (the ART-069
  stray class, counted, not hidden);
  native pixels only, zero resampling.
  BUILT: client/assets/buildings/shiloh-place.png
  — 2570×1494, 1,509,940 bytes, sha256
  e32687f3…, EXACTLY 2× its draw rect +
  registry entry [295880561,
  'shiloh-place']. Measured palette:
  77.8% painted, 28.1% grey, 12.9% red,
  18.6% glass, 6.3% green, 23.0% dark,
  1.26% lit. Proof: rfc004_art070_test
  20/20 (dressed count 54), ART-021..069
  superseded in place, WO34 236/236,
  BOOT OK; full sweep on the final tree
  52/52 suites green. Commit c669608.
  TEST-VERIFIED in-tree. NOT in the v14
  bundle (landed after its assembly) —
  rides the next bundle. NEXT IN SLICE
  ORDER: Abrams Block (way 136571588) —
  ART-071, IN FLIGHT at this pass, not
  booked; then Holden Building
  (299582433). 312 Main (295876023)
  remains excluded — WO-9's cop shop.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 16): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 17 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 16 —
  ART-071 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10, 11, 12, 13, 14, 15 and 16. ART-071
  landed after the v14 bundle was
  assembled (from HEAD 95a4fc3) and is NOT
  in it; it rides the next bundle, stated
  on its entry. ART-072 (Holden Building,
  way 299582433) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC-004 ART 071 — ABRAMS BLOCK DONE
  2026-11-24 (receipts/RFC004-ART-071.md):
  fifty-first advance. Abrams Block, OSM
  way 136571588, 212 Carrall Street — the
  east side of Carrall Street between
  Powell and Cordova in Gastown. A
  two-storey masonry commercial building
  of 1887, Victorian Italianate, formally
  recognized 2003/01/14 under Vancouver
  Charter s.593 (Canadian Register id
  2512, Fed/Prov/Terr identifier
  DhRs-106), one of the oldest buildings
  in Vancouver still standing at its
  original location; the Register's other
  names are the Tremont Hotel and the
  Kings Hotel, and it records that "the
  Abrams Block was advertised as
  Vancouver's first brick-clad hotel, the
  Tremont". The Register names no
  architect or builder and none is
  claimed. Identity verified four ways:
  the shipped geometry, the OSM way
  itself (212 Carrall Street, commercial,
  Victorian Italianate, 2 levels, masonry,
  start_date 1887, heritage link to
  Register id 2512, Wikidata Q102338458),
  the Canadian Register entry read in
  full, and the photographs + City record
  (two Wikimedia Commons photographs of
  the Carrall facade as facade ground
  truth, a third Commons photograph of
  the lane elevation corroborating the
  Register's side-and-rear description,
  the Register's own front-elevation
  photograph agreeing; the Vancouver
  Heritage Register line "210-212 CARRALL
  ST — Abrams Block — M, HRA, HA"; the
  City's 2006 council report on the
  rehabilitation recording the site as
  two structures, and Merrick
  Architecture's project record of the
  rehabilitation completed 2008). The
  Register's character-defining elements
  fix the dress: low scale and
  symmetrical two-storey massing,
  rectangular plan, flat roof, siting on
  the property lines; masonry
  construction — flush-struck painted
  brick on the front facade (see the
  disclosure below), common red brick
  side and rear walls; bracketed
  pediments over the front facade's
  second-floor window openings;
  double-hung 1-over-1 wood-sash windows
  on the front facade (2-over-2 on side
  and rear); a heavy bracketed wooden
  cornice with panel detail between the
  brackets; and a recessed horizontal
  sign band on the upper facade above the
  window pediments. The original wooden
  balcony projecting from the second
  floor is long gone; the portrait
  carries the photographed form — the
  small iron Juliet balconies at two
  windows — not the documented
  full-width balcony. THE ADDRESS IS
  DISCLOSED, NOT SETTLED: the way and the
  Canadian Register give 212 Carrall
  Street; the City register lists the
  range 210-212, and the Commons
  photograph's two storefront doors are
  numbered 210 and 212 — the building
  spans both numbers. The portrait
  carries no number; no source was
  silently preferred. Storeys, date,
  material and style agree across every
  source (2 levels, 1887, masonry,
  Victorian Italianate). ONE FURTHER
  DISCLOSURE — "PAINTED BRICK": the
  Register's character-defining text
  describes the front facade as
  flush-struck PAINTED brick; the
  photographs show variegated natural
  red-brown brick tones. The portrait
  follows the photographs (the building
  as it stands); the Register wording
  stands on the receipt, not hidden.
  ELEVATION: the portrait draws the
  Carrall Street (address) elevation —
  the Register's first-named elevation
  and the elevation both Commons front
  photographs document. The lane
  elevation and the rear three-storey
  structure across the courtyard (the
  second of the site's two structures in
  the 2006 council report) are NOT on the
  drawn elevation — the series draws one
  elevation per building. SIGN AUDIT: one
  permanent lettered element stands on
  the building and it is portrayed
  letter-exact: the recessed horizontal
  sign band's raised letters — large dark
  serif capitals set into the brick above
  the window pediments, reading ABRAMS
  BLOCK (11 glyphs, widely spaced). The
  Register names the band a
  character-defining element, and the
  lettering was verified glyph-by-glyph
  on dedicated crops of the photograph,
  the accepted master, and the shipped
  composite. NOT transcribed: the
  ground-floor café's window lettering
  (tenant signage on glass), the yellow
  FOR LEASE banner hung on the second
  floor in the photographs (changeable
  dressing), the door numbers 210 and
  212, and the neighbouring buildings'
  signs. TWO masters: master2 REJECTED on
  the documented details (its windows
  drawn four-paned with a vertical
  mullion against the Register's
  documented 1-over-1 sashes; its frieze
  flattened into a plain olive band, the
  panel-and-corbel detail — a
  character-defining element — lost; its
  storefront reduced to three bays with a
  single central double door against the
  photograph's full glazing run; invented
  octagon medallions on its storefront
  band; its variegated brick was the
  better of the two, but the load-bearing
  details were wrong), master1 ACCEPTED
  (the panelled frieze with olive-grey
  trim, recessed panels and fluted
  corbels; the sign ABRAMS BLOCK verified
  glyph-by-glyph; six pedimented 1-over-1
  windows; iron Juliet balconies at the
  second and fifth windows; the dark
  storefront band; the glazed storefront
  between brick piers; and exactly two
  lit windows — the second window's lower
  sash and the fourth window).
  Accepted-master defects disclosed, not
  repainted: the brick is drawn in a flat
  salmon-red where the photographs show
  variegated red-brown brick, each brick
  a slightly different shade; the
  recessed sign band is drawn with a hard
  rectangular outline where the
  photograph's band is a subtler recessed
  strip in the brick; the frieze panels
  are drawn brown-filled where the
  photograph's panels read as brick
  fields inside the painted trim
  outlines; the second window is lit in
  its lower sash only, where the fourth
  is lit in both — the count is the
  series' two, the placement and the
  degree are the master's; the storefront
  is drawn as two glazed units with a
  narrow centre door where the
  photograph's glazing runs more
  continuously across both street
  numbers. BUILD: content 1485×1200 →
  2410×903 — columns grew 925 by
  block-proportional repeat over six
  measured window-centred segments
  (quotas allocated over each segment's
  unprotected columns), rows shed 297 by
  block-proportional lowest-detail drop
  over five measured blocks (drop quotas
  [37, 19, 72, 12, 157]); every source
  column and row used at most twice,
  asserted; SIGN INK PROTECTION asserted:
  every column carrying letter ink in the
  sign band's row band — 494 columns — is
  used EXACTLY ONCE in the column map,
  and the letter rows are EXEMPT from the
  row shed, so no letter is stretched or
  torn — with the caveat disclosed on the
  receipt: the letters sit directly on
  brick with no board behind them, the
  ink test is calibrated to the letter
  cores, and columns whose dark count
  falls below the threshold are soft
  shadow edges which may take a second
  copy; the lit audit finds EXACTLY TWO
  lit windows (9,351 and 23,236 lit px
  pre-build; 9,900 and 26,146 post-build
  inside the two windows' mapped boxes),
  apart from 12 amber-test pixels outside
  the boxes (trim highlights — the
  ART-069/070 stray class, counted, not
  hidden); native pixels only, zero
  resampling. BUILT:
  client/assets/buildings/abrams-block.png
  — 2410×903, 992,361 bytes, sha256
  5ecd4513…, EXACTLY 2× its draw rect +
  registry entry [136571588,
  'abrams-block']. Measured palette:
  85.8% painted, 37.6% brick, 22.6%
  glass, 17.7% dark, 7.4% olive, 1.66%
  lit. Proof: rfc004_art071_test 19/19
  (dressed count 55), ART-021..070
  superseded in place, WO34 240/240,
  BOOT OK; full sweep on the final tree
  53/53 suites green. Commit e430d34.
  TEST-VERIFIED in-tree. NOT in the v14
  bundle (landed after its assembly) —
  rides the next bundle. NEXT IN SLICE
  ORDER: Holden Building (way 299582433)
  — ART-072, IN FLIGHT at this pass, not
  booked. 312 Main (295876023) remains
  excluded — WO-9's cop shop.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 17): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 18 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 17 —
  ART-072 (the art slice continuing
  outward). The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10, 11, 12, 13, 14, 15, 16 and 17.
  ART-072 landed after the v14 bundle was
  assembled (from HEAD 95a4fc3) and is NOT
  in it; it rides the next bundle, stated
  on its entry. ART-073 (Orange Hall, way
  297417375) is IN FLIGHT at the time of
  this pass and is NOT booked. An urgent
  black-screen fix lane is also IN FLIGHT
  at the time of this pass — no receipt or
  commit for it exists yet, so it is noted
  here in flight and NOT booked; it will
  be booked at its true state by a later
  pass when its deploy lands. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC-004 ART 072 — HOLDEN BUILDING DONE
  2026-11-24 (receipts/RFC004-ART-072.md):
  fifty-second advance. Holden Building,
  OSM way 299582433, 16 East Hastings
  Street — Gastown. A ten-storey masonry
  Chicago-style office building of
  1910–1911, designed by William Tuff
  Whiteway and built by John Coughlan and
  Sons for owner William Holden, formally
  recognized 2003/01/14 under Vancouver
  Charter s.593 (Canadian Register id
  7982, Fed/Prov/Terr identifier
  DhRs-128). The Register's other names
  are Century Tower and Tellier Tower; it
  served as Vancouver's City Hall
  1924–1936, and was refurbished in 1988
  as a DERA cooperative residence for
  seniors, renamed Tellier Tower.
  Identity verified four ways: the
  shipped geometry (573.31 × 1203.32 px,
  bounds-centre 235.8 m from the Main ×
  Hastings anchor, heightPx 58), the OSM
  way itself (16 East Hastings Street,
  commercial, Chicago style, 10 levels,
  architect William Tuff Whiteway,
  start_date 1911, heritage link to
  Register id 7982), the Canadian Register
  entry read in full, and the photographs
  + corroboration (the Wikimedia Commons
  2011 facade photograph as facade ground
  truth; a 1936 City Hall-era view, the
  Register's photograph and two Skyrise
  construction views corroborating;
  Heritage BC / BC Gov / PHS Community
  Services / a BC Housing tender all
  confirming Tellier Tower = Holden
  Building, 16 East Hastings, ten
  storeys, 1911, seniors non-market
  housing). The Register's
  character-defining elements fix the
  dress: siting on the property lines;
  I-shaped plan with light wells on the
  west and east facades; Chicago-style
  tripartite facade; rusticated stone
  pilasters; the decorated arch entry at
  the east end of the facade with HOLDEN
  BUILDING inscribed above the
  highly-decorated Romanesque arch;
  one-over-one double-hung sash on the
  upper storeys; richly-decorated spandrel
  panels. THE ADDRESS RANGE IS DISCLOSED,
  NOT SETTLED: the way and the Canadian
  Register give 16 East Hastings;
  Wikipedia's heritage list gives 10–16;
  Heritage Vancouver's watch list gives
  Nos. 12–16. The portrait carries no
  number; no source was silently
  preferred. ORIENTATION PROVEN FROM THE
  PHOTOGRAPH: the 2011 camera looks from
  the north-east — the blank side wall
  with light-well slits at the tower's
  right is the east wall, and the red
  building at frame-left is the Con Jones
  Building at 20 E Hastings — so the arch
  at the photograph's frame-left is the
  facade's east end, as the Register
  states; drawn elevations in this series
  carry map orientation (east at the
  portrait's right — ART-063/ART-069
  precedents), so the arch stands at the
  portrait's right end. The light wells
  are on the side facades and are NOT on
  the drawn elevation — the series draws
  one elevation per building. SIGN AUDIT:
  one permanent lettered element stands
  on the building and it is portrayed
  letter-exact: the inscribed panel above
  the arch, reading HOLDEN BUILDING (13
  glyphs), verified glyph-by-glyph on
  dedicated crops of the accepted master
  and of the shipped composite. The
  Register documents the inscription
  verbatim as a character-defining
  element and the inscribed panel with
  raised capitals is visible in the
  photographs. LEGIBILITY LIMIT
  DISCLOSED: the weathered glyphs are not
  individually crisp in any photograph in
  hand (Commons 2011, 1936, Register,
  Skyrise and web sources exhausted), so
  the portrayal rests on the Register's
  documented text, glyph-verified in the
  master — contrast ART-070, where the
  plaque's text was nowhere documented
  and was not portrayed. NOT transcribed:
  tenant and storefront signage, street
  signs and door numbers (changeable
  dressing).
  FIVE masters: master1 REJECTED
  (two-floor capital, ~13 windows per
  row, five shaft floors, five-plus lit
  windows), master2 REJECTED (nine bays
  against the documented seven, five
  shaft floors, rustication reading
  pink), master3 REJECTED (eight bays,
  two-row capital, three lit windows, the
  panel set on two lines against the
  documented single line), master5
  REJECTED (five shaft floors, three lit
  windows), master4 ACCEPTED (the
  documented seven bays on every floor,
  one capital floor with pilasters and
  cartouche spandrels, stone second
  floor, medallion frieze band, three
  storefront bays west of the arch, the
  panel in one line reading HOLDEN
  BUILDING letter-exact). TWO DEFECTS
  REMEDIED UNDER PRECEDENT, BOTH
  DISCLOSED: (1) master4 drew SIX shaft
  floors against the documented SEVEN —
  one whole shaft floor unit (frame rows
  446–573) is duplicated in the build's
  row map, the ART-064 floor-unit
  precedent in the growth direction; the
  duplicated unit's rows are used exactly
  twice and given no further repeats.
  (2) master4 lit FOUR windows (two
  strong amber on shaft floor 4, bays 3
  and 5; two dim warm on shaft floor 5,
  bays 4 and 5) — the dim pair's window
  cells were replaced with the same
  floor's own dark windows (bay 4 ← bay
  3, bay 5 ← bay 6, frame rows 850–947)
  before compositing, the ART-068
  targeted-correction precedent; 21,426
  px changed, inside the two window cells
  only. Further accepted-master defects
  disclosed, not repainted: five narrower
  storefront bays against the
  photograph's wider bays; the rusticated
  stone reading pink-brown against the
  photograph's light grey; cross-muntin
  divided lights against the documented
  1-over-1 sash; one faint warm-tinted
  pane among the strays below. BUILD:
  content frame 1075×1559 → 1147×2523 —
  columns grew 72 by block-proportional
  repeat over seven measured
  window-centred segments (quotas
  15/11/11/11/11/6/7), rows grew 964 (the
  duplicated floor unit contributes 128
  and the remaining 836 rides
  block-proportional repeat over ten
  measured blocks, quotas
  36/114/81/92/92/92/93/110/5/121); SIGN
  INK PROTECTION asserted: every column
  carrying letter ink in the inscription
  — 166 columns — and the letter rows are
  used EXACTLY ONCE in the maps, so no
  letter is stretched or torn; every
  source row and column used at most
  twice, asserted; the lit audit finds
  EXACTLY TWO lit windows — asserted
  before compositing by window-cell grid
  (exactly two cells over threshold, both
  on shaft floor 4) and after by mapped
  bounding boxes (1,701 and 1,738 amber
  px inside the two boxes) — apart from
  217 amber-test strays outside the boxes
  (scattered highlight flecks, no third
  window cell over threshold; counted,
  not hidden); native pixels only, zero
  resampling. BUILT:
  client/assets/buildings/holden-building.png
  — 1147×2523, 2,020,629 bytes, sha256
  08ad60ad…, installed by the
  chunked-append writer (64 KB appends)
  with readback hash verified
  byte-identical, EXACTLY 2× its draw
  rect + registry entry [299582433,
  'holden-building']. Measured palette:
  81.9% painted, 32.1% buff, 20.1% stone,
  9.1% glass, 20.2% dark, 0.35% green,
  0.13% lit. Proof: rfc004_art072_test
  20/20 (dressed count 56), ART-021..071
  superseded in place, WO34 244/244,
  BOOT OK; full sweep ART-021..072 +
  WO34 + boot on the final tree green.
  Commit 8e9f010. TEST-VERIFIED in-tree.
  NOT in the v14 bundle (landed after its
  assembly) — rides the next bundle.
  NEXT IN SLICE ORDER: Orange Hall (way
  297417375) — ART-073, IN FLIGHT at this
  pass, not booked. 312 Main (295876023)
  remains excluded — WO-9's cop shop.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 18): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 19 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 18 —
  DEPLOY-V15, the urgent black-screen fix
  noted in flight at pass 18 and now
  landed. The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file, before writing — the
  pass 7 standard, held at passes 8, 9,
  10, 11, 12, 13, 14, 15, 16, 17 and 18.
  ART-073 (Orange Hall, way 297417375) is
  IN FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did not.
- DEPLOY V15 — BLACK-SCREEN FIX LIVE
  2026-11-24 (receipts/DEPLOY-V15.md):
  the urgent fix for the black screen
  Zack hit on the live v14 bundle on his
  phone. ROOT CAUSE PROVEN END-TO-END: a
  returning client's still-active v3
  service worker served its precached
  v13.1 js/ui.js cache-first, while
  js/credits.js — not in the precache —
  arrived fresh as v14 bytes and imports
  DISPLAY_TEXT_DIALS from ./ui.js; the ES
  module link error killed the whole
  module graph before boot() ran, so the
  canvas never painted while the DOM
  touch controls drew over black — the
  pink rectangle in his screenshot is
  #game itself. It repeated on EVERY load
  because the v4 worker installed but
  WAITED FOREVER: install never called
  skipWaiting(), and the worker's
  SKIP_WAITING message handler had zero
  callers in the game. FIX (commit
  746085b): sw.js install now calls
  skipWaiting() after precache;
  SW_CACHE.version 4→5; and a boot
  watchdog in index.html — if
  body[data-game-ready] is unset 7 s
  after load on a service-worker-
  controlled page, it unregisters every
  worker, deletes every cache, and
  reloads once; a second failure shows an
  honest SKIDZ FAILED TO START note
  instead of black. THE GATE GAP, NAMED:
  v14 passed 187/187 because no surface
  exercised a returning client — the
  sweep's browserless stubs import one
  consistent tree (a cross-version link
  break is invisible to it by
  construction) and every embodied
  playtest session booted a FRESH profile
  (no save, no prior worker, no version
  transition). CLOSED with two permanent
  gates in the same commit:
  tools/playtest/transition.mjs — a
  persistent-profile previous-bundle →
  current-dist session; it FAILS on the
  v14 bundle with the production error
  and PASSES on v15 — and
  tools/sw_guard_test.mjs in the sweep
  (928 checks: skipWaiting/watchdog pins,
  precache existence, full in-tree module
  link check with a verified negative
  control). SWEEP on 746085b: 198 pass /
  1 fail — the one fail is transit_live's
  known live-feed variance, green on
  immediate re-run. DEPLOY: assembled
  from clean git-archive HEAD (497
  files), deploy.py DEPLOY_DONE,
  verify.py VERIFY_OK, and the
  cache-busted live manifest serves
  Build-Id skidz-bundle-v15-de6b534b1306;
  live config.js is version 5 and live
  sw.js carries skipWaiting. ART-072
  (Holden Building) rides this bundle.
  Itch zip refreshed to v15
  (skidz-v14.zip preserved); the upload
  still waits on Zack's Turnstile click.
  Receipt commit ac7628a. Boundary:
  OPERATIONALLY-VERIFIED for the bundle
  as served, with the final proof named
  as Zack's next open of play.cutecity.cc
  on his S23 — expected ~7 s black, one
  automatic reload, then the world.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 19): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 20 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 19 —
  ART-073 (Orange Hall), noted in flight
  at pass 19 and landed as d6973ec during
  that pass's own commit step, so it
  stood landed but unbooked. The entry
  below was verified against its receipt
  on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed file,
  before writing — the pass 7 standard,
  held at passes 8 through 19. ART-074
  (Vancouver Film School, way 298855107)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand as
  the receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC004 ART-073 — ORANGE HALL BESPOKE
  ART 2026-11-24 (receipts/RFC004-ART-073.md,
  commit d6973ec): the fifty-third
  advance of the RFC-004 art slice,
  dressed 57 of 353 named polygons.
  IDENTITY VERIFIED FOUR WAYS (shipped
  geometry; OSM way 297417375 fetched
  live; Canadian Register id 8554 read in
  full; the McGinn SRO conservation plan
  read in full, drawings and photographs
  included): Orange Hall, 341 Gore Ave —
  the address range 329–341 is disclosed
  and the portrait carries no number. The
  1904–07 Loyal Orange Lodge hall by
  William Tuff Whiteway (DhRs-482,
  formally recognized 1994); the 1944
  Gardiner conversion made it 27
  apartments; today S.U.C.C.E.S.S. SRO
  housing. GEOGRAPHY SETTLED BY THE PLAN:
  the building stands at the NW corner of
  Gore × Hastings; the Gore facade is its
  EAST facade and the west wall is a
  lane/party wall — the Register's
  "corner view from southeast" caption is
  correct. STOREYS RECONCILED: originally
  3 + basement; the 1944 insertion turned
  the top two floors into three, so 4
  above grade today (way levels=4); the
  portrait draws the current form — the
  lost Romanesque arched top floor is NOT
  drawn. SIGN AUDIT: the ORANGE HALL
  panel and the 1907 crown tablet are
  portrayed letter-exact — 14 glyphs,
  Register-documented as
  character-defining and legible in the
  plan's entrance photographs; 188
  letter-ink columns protected at exactly
  one copy. Tenant signage, Reed's
  Grocery and the modern 341 gate number
  were not transcribed. MASTERS: master2
  and master3 rejected (arch misplaced
  against the ground plan's measured
  position, an arcade ground floor and
  cobbled piers; 14–15 bays with a
  doubled pair and a cream palette);
  master1 accepted with disclosed defects
  and one precedent remedy — a surplus
  short floor unit deleted from the build
  frame (ART-064 precedent), 14 bays
  against 12–13 photographed, the 1907
  tablet stacked above the panel
  inverting the photographed arrangement,
  cross-muntin lights against documented
  sash, the O's small counter notch not
  repainted. BUILD: native pixels only,
  composite 1172×2563 (sha256
  d20e57ae…); columns shed by segment
  drop with the letter columns protected;
  rows grow by block repeat with letter
  rows protected, every painted source
  row/column at most twice; ART-067
  black-surround padding (320 + 390 rows,
  painted share 50.4%, disclosed);
  exactly two lit windows asserted by
  cell grid pre/post (cell-relative audit
  — the buff brick trips a global warm
  mask, disclosed). PROOF: suite 19/19;
  ART-021..072 + WO34 superseded in place
  and green (WO34 248/248, registry 60);
  the full sweep ART-021..073 + WO34 +
  boot test is green on the final tree.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Vancouver Film School (way
  298855107) — ART-074, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 20): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 21 SCOPE NOTE
  2026-11-24: this pass records the
  completion landed since closure pass 20 —
  ART-074 (Vancouver Film School), noted in
  flight at pass 20 and landed as a454115.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed file
  (81823ce6… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 20. ART-075 (Hotel
  Europe, way 363651940) is IN FLIGHT at
  the time of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC004 ART-074 — VANCOUVER FILM SCHOOL
  BESPOKE ART 2026-11-24
  (receipts/RFC004-ART-074.md, commit
  a454115): the fifty-fourth advance of
  the RFC-004 art slice, dressed 58 of
  353 named polygons. IDENTITY VERIFIED
  FOUR WAYS (shipped geometry; OSM way
  298855107 fetched live; the City of
  Vancouver CHAPC agenda and minutes for
  DP-2025-00950 read in full; the CRTC /
  broadcast record and the August 2010
  Commons photograph): 88 East Pender
  Street — a five-storey dark red-brown
  brick building, built 1984, operator
  Prospero (the way's operator tag).
  Built as a television centre: Multivan
  Broadcast's Channel M Centre (CHNM-TV,
  CRTC notices 2005–2010), then Rogers
  OMNI BC until Labour Day 2010, then the
  Vancouver Film School Game Design
  campus from 2011. The school has since
  vacated; a 57-suite hotel conversion
  was approved March 4, 2026, with
  minimal exterior changes. HERITAGE
  STATUS DISCLOSED AS A NEGATIVE: the
  site is designated in HA-1 but the
  building is NOT on the Vancouver
  Heritage Register, and no Canadian
  Register entry exists; no register
  description of the facade exists, so
  the portrait rests on the photograph.
  The Pender (north, address) facade is
  drawn; the footprint is a plain
  26.2 × 35.0 m rectangle and Pender is
  the short face. SIGN AUDIT: NO
  permanent facade lettering exists on
  this building and none is portrayed —
  the round OMNI disc, the cube signs
  and the awning text in the photograph
  are tenant signage, not transcribed;
  the portrait's only warm disc is the
  pediment's unlettered round medallion.
  MASTERS: master2 rejected (a wide
  symmetrical three-part eight-bay
  composition, projecting balconies, a
  stray column, three lit windows);
  master1 accepted with disclosed defects
  and two precedent remedies — the
  surplus fifth upper floor unit deleted
  from the build frame (ART-064
  precedent; the master drew six storeys
  against the documented five), and the
  lit ground-floor storefront replaced
  with the same floor's own dark
  storefront glass (ART-068 precedent;
  the paste expanded 7 px past the
  strict amber bbox to take the warm
  frame fringe, 15,207 px in the one
  cell). Further disclosed, not
  repainted: tall-rectangle windows
  against the photograph's near-square
  panes, the loggia stack at floors
  five, three and two, the brick a shade
  brighter, the pediment centred. BUILD:
  native pixels only, composite
  1674×2357 (sha256 47a1ddab…); columns
  grow by block-proportional repeat over
  twelve measured window-centred
  segments, rows over six floor blocks,
  every source row and column at most
  twice; the frame is tight edge to
  edge, no black surround padding;
  exactly two lit windows asserted by
  cell grid pre/post (amber shares 0.138
  and 0.132, every other cell 0.000; the
  medallion's warm stone trips 64 source
  px and is not a window). PROOF: suite
  18/18; ART-021..073 + WO34 superseded
  in place and green (WO34 252/252,
  registry 61); the full sweep
  ART-021..074 + WO34 + boot test is
  green on the final tree. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15 bundle
  (which carries through ART-072); it
  rides the next deploy. Next: Hotel
  Europe (way 363651940) — ART-075, in
  flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-24
  (closure pass 21): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 22 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 21 —
  ART-075 (Hotel Europe), noted in
  flight at pass 21 and landed as 1da446e.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed file
  (c70ee848… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 21. ART-076 (Filion
  Block, way 136571593) is IN FLIGHT at
  the time of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC004 ART-075 — HOTEL EUROPE BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-075.md, commit
  1da446e): the fifty-fifth advance of
  the RFC-004 art slice, dressed 59 of
  353 named polygons. IDENTITY VERIFIED
  FOUR WAYS (shipped geometry; OSM way
  363651940 fetched live; Canadian
  Register id 7960 read in full; the
  photographic record incl. the
  Register's three photographs): Hotel
  Europe, 43 Powell Street — the 1908–09
  six-storey flatiron by Parr and Fee
  for Angelo B. Calori; first
  reinforced-concrete building in Canada
  and earliest fireproof hotel in western
  Canada per the Register record;
  designed for seven storeys, six built;
  restored 1983 as affordable housing.
  Confirmed as the flatiron itself, NOT
  the 1886 annex (ART-061, way
  136251328) — the signs ART-061 set
  aside as this building's are taken up
  here. ELEVATION: the Alexander Street
  (south) elevation is drawn over the
  Powell (address) elevation because the
  building's only permanent lettering
  stands at the Alexander entrance and
  the Powell facade carries none
  (ART-067 precedent); map orientation
  per the series rule (apex/west end at
  the portrait's right, entrance ~40%
  from the left). SIGN AUDIT: ANGELO
  CALORI. 1908-9 carved in the stone
  lintel (one documented line, 19
  glyphs, Register photo 26839 + two
  eyewitness readings), HOTEL EUROPE in
  gold on the transom glass, and the
  building's own gold civic number 43 —
  all portrayed letter-exact. The
  Kimprints storefront, MORE STORES
  fascia, IMPRINTS poster and all tenant
  signage not transcribed. DISCLOSED
  DEVIATION: master1 set the stone
  lettering glyph-exact but on two lines
  against the documented single line —
  kept because master2, which held the
  line, broke worse facts (arched heads,
  a wrong-floor balcony, a stone-turret
  corner, a full-width frieze, the
  entrance at ~17%) and was rejected;
  master1 also carries invented Juliet
  balconies at the third/fourth floors'
  left bays and an apex terrace railing
  wider than the documented corner-only
  terrace, disclosed not repainted.
  BUILD CORRECTIONS: five lit windows
  corrected to exactly two under ART-068
  (centre pair kept; single replaced
  from donor 190, 28,012 px; right pair
  replaced from donor pair 1182/1255 as
  one combined paste, 44,238 px) plus
  ART-074 fringe expansion (three
  plain-brick strips, 15,960 px, from
  the clean 1072–1182 gap interior; a
  west-edge fringe donor rejected
  in-build after it printed a black bar
  on the pier; two faint donor
  frame-shadow seams stand on the pier,
  disclosed) — 88,210 px pasted in all.
  BUILD: native pixels only, composite
  2982×1291 (sha256 8cef7101…); content
  box edge to edge, columns by
  block-proportional repeat over fifteen
  window-centred segments, rows over
  seven floor blocks; 172 letter-ink
  columns protected at exactly one copy;
  106 repeats spilled to a global
  lowest-detail pool, disclosed; every
  source row/column at most twice.
  Exactly two lit cells asserted by grid
  pre/post (0.63/0.63 master, 0.56/0.55
  shipped). PROOF: suite 18/18;
  ART-021..074 + WO34 superseded in
  place and green (WO34 256/256,
  registry 62); the full sweep
  ART-021..075 + WO34 + boot test is
  green on the final tree. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15 bundle
  (which carries through ART-072); it
  rides the next deploy. Next: Filion
  Block (way 136571593) — ART-076, in
  flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 22): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 23 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 22 —
  ART-076 (Filion Block), noted in
  flight at pass 22 and landed as b2d56bf.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed file
  (8acb415d… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 22. ART-077 (Chinatown
  Manor III, way 295880559) is IN FLIGHT at
  the time of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC004 ART-076 — FILION BLOCK BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-076.md, commit
  b2d56bf): the fifty-sixth advance of
  the RFC-004 art slice, dressed 60 of
  353 named polygons. IDENTITY VERIFIED
  FOUR WAYS (shipped geometry; OSM way
  136571593 fetched live; Canadian
  Register id 2511 read in full; the
  photographic record incl. the
  Register's own front-elevation
  photograph, hpimages 5274): Filion
  Block, 204 Carrall Street — a
  three-storey masonry hotel, building
  levels 3, start date 1889, formally
  recognized 2003 (DhRs-105). Arthur G.
  Ferguson built the original one-storey
  retail structure in 1889; pioneer
  grocer Frank Filion bought it, and his
  two-storey addition of 1909 by Parr
  and Fee gave the building its existing
  form, re-opened as a hotel.
  Character-defining: the distinctive
  white glazed brick front facade,
  sandstone lintels, the articulated
  sheet-metal cornice, centre-pivot
  wood-sash windows with double transoms.
  ADDRESS RANGE DISCLOSED, NOT SETTLED:
  the way and the Canadian Register say
  204; the City of Vancouver Heritage
  Register lists 202–206 Carrall St; the
  portrait carries no number.
  MISIDENTIFICATION CAUGHT AND RESOLVED:
  the Wikimedia Commons file "Ferguson
  Block.jpg" — the obvious candidate
  under the building's other name —
  does NOT depict this building. Its own
  Commons coordinates stand across Maple
  Tree Square at the separate Canadian
  Register place "Ferguson Block", 6
  Powell Street (two-storey Victorian
  Italianate, 1886–87, Whiteway, later
  the Chamberlain Block), and it
  contradicts id 2511 in storeys (two
  against three), material (stucco
  against white glazed brick) and
  fenestration (hooded sash against
  centre-pivot windows with double
  transoms). Discarded as evidence; the
  Register's front-elevation photograph
  governs. ELEVATION: the Carrall Street
  (address) elevation is drawn; by the
  series' map-orientation rule the north
  end stands at the portrait's right,
  and the entrance pair photographed at
  some 40 percent from the left stands
  at some 60 percent from the portrait's
  left. SIGN AUDIT: NO permanent facade
  lettering exists — the Register names
  no inscription, sign band or date
  stone, and every text legible in the
  ground-truth photograph is tenant
  dressing (the Pepsi fascia and red
  awning, the "access" fascia, the BOOKS
  banners, the OPEN neon), none
  transcribed; the portrait carries no
  lettering, no awning and no civic
  number. MASTERS: master1 rejected
  (invented projecting string-course
  band between the upper floors),
  master2 rejected (dense modern 3×3
  storefront glazing grids, scattered
  raised header blocks), master3
  accepted with defects disclosed not
  repainted — one added narrow glazed
  door the photograph does not show, the
  entrance pair at some 51 percent
  against the photographed 60 percent
  (portrait orientation), small centred
  keystone tabs on the lintels where the
  photograph shows plain sandstone
  strips, the parapet thin after the
  build's row quotas. Master3 already
  carried exactly two lit windows, so no
  ART-068 lit correction was needed
  (cell grid 0.69/0.68 master, 0.63/0.66
  shipped). BUILD: native pixels only,
  composite 2416×1080 (PNG sha256
  317271fe…); the content box is the
  facade's wall face by the
  painted-fraction rule (the raw
  non-black bbox would carry ~30 px
  black surround slivers, disclosed);
  columns grow by block-proportional
  repeat over four measured
  window-centred segments, rows shed by
  block-proportional drop over six floor
  blocks; every source column used at
  most twice, every kept source row
  exactly once (asserted). PROOF: suite
  18/18; ART-021..075 + WO34 superseded
  in place and green (WO34 260/260,
  registry 63); the full sweep
  ART-021..076 + WO34 + boot test is
  green on the final tree. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15 bundle
  (which carries through ART-072); it
  rides the next deploy. Next: Chinatown
  Manor III (way 295880559) — ART-077, in
  flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 23): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 24 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 23 —
  ART-077 (Chinatown Manor III), noted in
  flight at pass 23 and landed as 03ecb55.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed file
  (dd724117… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 23. ART-078 (Desrosiers
  Block, way 299582432) is IN FLIGHT at
  the time of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC004 ART-077 — CHINATOWN MANOR III
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-077.md, commit
  03ecb55): the fifty-seventh advance of
  the RFC-004 art slice, dressed 61 of
  353 named polygons. IDENTITY VERIFIED
  FOUR WAYS (shipped geometry; OSM way
  295880559 fetched live; the City of
  Vancouver Non-Market Housing dataset,
  IndexNum 223; BC Housing Zone 6 listing,
  City business licence and reverse
  geocode concurring): Chinatown Manor
  III, 102 Main Street — a four-level
  residential building on the east side
  of Main in the 100 block, L-plan (a
  full-width northern bar with a western
  wing descending along Main; the
  south-east quadrant absent as a
  courtyard notch), occupied April 7,
  1989 by the Vancouver Chinatown Housing
  Society, 54 seniors' units (48
  one-bedroom + 6 studio). NAME
  DISCLOSED: OSM shortens the registered
  name, dropping "Lions" — the registered
  name is Chinatown Lions Manor III; the
  registry carries the registered identity
  and notes the shortening, and the
  geometry name stands as OSM gives it.
  NO HERITAGE REGISTER ENTRY FOUND: no
  entry for the address was found in the
  searches run (a 1989 non-market
  building; the negative is stated with
  its scope, the ART-074 pattern). An
  architect attribution circulating for
  the society's buildings was investigated
  and is NOT PROVEN for this building;
  none is claimed. MATERIALS ARE
  DOCUMENTARY: City of Vancouver FOI
  proactive release 2024-589 is graffiti
  compliance order CF-2024-005155 (July
  15, 2024), whose inspector records the
  substrates per elevation — west (front)
  metal door, wood panels and plastic
  covering; north brick; south concrete
  block; east (rear) concrete — and names
  the west elevation as the front,
  confirming Main Street as the address
  elevation. DISCLOSED NEGATIVE — NO
  PHOTOGRAPH EXISTS IN THE RECORD FOUND:
  the hunt was exhausted (Wikimedia
  Commons title searches and geosearch at
  250 m and 400 m; Panoramio, Panoramax
  and KartaView coverage; the 2023
  Vancouver Chinatown Affordable Seniors
  Housing Inventory read in full; Flickr,
  Bing Images, news and web search), and
  three photographs were downloaded,
  viewed and rejected with reasons and
  hashes (a Panoramio view toward Canada
  Place with the building out of frame;
  an alley view east toward Gore with the
  building behind the camera; a night
  skyline from Alexander/Main). The
  portrait is therefore grounded in the
  documented facts alone, under the
  ART-070/074 disclosed-negative pattern:
  four levels and the L-plan (OSM), the
  per-elevation materials (the inspector's
  order), 1989 occupation and 54 units
  (the City record). Its regular eight-bay
  fenestration rhythm, the front
  elevation's brick and the entrance's
  placement are DISCLOSED JUDGEMENT, never
  fact. ELEVATION: the Main Street
  (address, front) elevation is drawn; by
  the series' map-orientation rule the
  north end stands at the portrait's
  right. SIGN AUDIT: NO lettering is
  portrayed — no permanent facade
  lettering is documented in any source
  (no register entry exists, no photograph
  was found, and the society's name exists
  only in documents); under the
  never-invent rule the portrait carries
  no lettering, no sign and no civic
  number. MASTERS: generated from the
  documented facts (a disclosed deviation
  from the series' usual
  photograph-grounded generation, forced
  by the exhausted hunt — there is no
  photograph to generate from). Master1
  rejected (five upper window rows,
  twelve bays), master3 rejected (five
  upper rows, four lit windows, a slatted
  loading-door panel the record does not
  support), master2 accepted with two
  disclosed corrections — the ART-068 lit
  correction (second-floor bay-7 lit cell
  replaced by the dark bay-8 cell of the
  same floor and master, 118×220 px pasted
  once, three lit windows to two) and the
  three invented string-course bands
  flattened with plain brick rows sampled
  from the adjacent wall of the same
  master (each source row at most twice);
  the entrance carries a plain lintel bar
  where the brief asked a small canopy,
  accepted as the plainer reading,
  disclosed. BUILD: native pixels only,
  composite 2255×2202 (PNG sha256
  3e87e240…); the content box by the
  painted-fraction rule; columns grow by
  block-proportional repeat over eight
  measured bay segments, rows over five
  blocks; every source column and every
  source row used at most twice
  (asserted); exactly two lit cells
  asserted by the window-cell grid before
  and after compositing (top floor bay 2,
  middle floor bay 6). PROOF: suite
  19/19; ART-021..076 + WO34 superseded
  in place and green (WO34 264/264,
  registry 64); the full sweep
  ART-021..077 + WO34 + boot test is
  green on the final tree. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15 bundle
  (which carries through ART-072); it
  rides the next deploy. Next: Desrosiers
  Block (way 299582432) — ART-078, in
  flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 24): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 25 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 24 —
  ART-078 (Desrosiers Block), noted in
  flight at pass 24 and landed as 7d413df.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed file
  (c26eec15… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 24. ART-079 (Vancouver
  Gas Company Warehouse, way 136962416)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand as
  the receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC004 ART-078 — DESROSIERS BLOCK
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-078.md, commit
  7d413df): the fifty-eighth advance of
  the RFC-004 art slice, dressed 62 of
  353 named polygons. IDENTITY VERIFIED
  FOUR WAYS (shipped geometry; OSM way
  299582432 fetched live: addr 6-8 East
  Hastings, Edwardian, levels 2,
  start_date 1901; Canadian Register id
  8271 read in full, DhRs-126, designated
  2003; the photographic record incl. the
  Register's front-facade photograph
  hpimages 29531 and the 2011 Commons
  Holden photograph, whose frame catches
  this facade at the tower's base): the
  two-storey Edwardian commercial block
  built 1901 by contractor P.J. Donahue
  for Michael Desrosiers, plumber and
  stove retailer. (The Register's own
  information table spells the builder
  "Donohue" against its text's "Donahue"
  — the discrepancy is the Register's,
  noted on the receipt.)
  Character-defining elements: moulded
  sheet-metal parapet; projecting
  pediment inscribed "Desrosiers Block"
  supported by circular columns on each
  side; stone decorated brackets
  supporting a cornice with dentils;
  medallions at the top of three stone
  pilasters; four large double-hung
  one-over-one sash windows set in stone
  surrounds; rusticated stone string
  courses; a horizontal stepped string
  course above the windows. DATE
  DISCLOSED, NOT SETTLED: the Register
  and OSM give construction in 1901;
  Heritage Vancouver gives 1899 and
  records a further crowning section
  stating 1899 that stood until at least
  1936 — that section is lost, is NOT
  portrayed, and the portrait carries no
  date. ADDRESS DISCLOSED: 6 East
  Hastings (the Register), 6-8 (OSM),
  filed under 8 East Hastings (the
  Heritage Site Finder); the portrait
  carries no number. A MISREADING
  AVOIDED: the red-brick building with
  arched windows at the left edge of the
  2011 Holden photograph is the Con Jones
  Building (20 East Hastings, east of the
  Holden), not this building — the
  Desrosiers Block is the pale stone
  facade west of the Holden, proven by
  the Register photograph, by the OSM
  footprint's position between the
  Pennsylvania and Holden polygons in the
  shipped geometry, and by the pediment
  inscription visible in the 2011 frame.
  ELEVATION: the East Hastings (address)
  elevation is drawn — the building's
  only lettered elevation and its
  documented front; by the series'
  map-orientation rule the east end
  stands at the portrait's right. SIGN
  AUDIT: DESROSIERS BLOCK is portrayed
  letter-exact on the pediment panel, in
  capitals, on one line — 15 glyphs. The
  Register documents the inscription
  verbatim as a character-defining
  element; in the 2011 photograph the
  letterforms DESROSIERS BL read
  glyph-by-glyph clear of the trolley
  wires, the remainder wire-crossed, so
  the full text rests on the Register's
  documented wording — the ART-072
  legibility pattern, disclosed. The
  lettering was verified glyph-by-glyph
  on native crops of the accepted master
  and of the shipped composite. Not
  transcribed: the LIBERTY MARKET awning
  and the OPEN neon in the 2011
  photograph, the MARKET fascia in the
  Register photograph — tenant dressing,
  all of it. MASTERS: master1 rejected
  (eight-pane French windows against the
  documented one-over-one sash, a blank
  boarded storefront against the
  documented retail glass — despite
  letter-exact pediment text), master2
  rejected (the pediment lettering set on
  two lines, against the Register's
  documented single inscribed line),
  master3 accepted with disclosed defects
  (the medallions read as floral rosettes
  rather than plain discs; the parapet's
  end posts are ball-topped, where the
  record's circular columns flank the
  pediment itself; the rusticated band
  reads heavier than the record's string
  course; the window frames read dark
  where the photographs show them
  reddish-brown to beige) and exactly two
  lit windows as generated (upper bays 2
  and 4), so no lit correction. BUILD:
  native pixels only, composite 420×2484
  (PNG sha256 ad338bbe…; 450,524 bytes),
  installed to
  client/assets/buildings/desrosiers-block.png
  by the chunked-append writer, readback
  hash verified byte-identical; the
  content box by the painted-fraction
  rule; columns shed 915 → 420 in three
  zones — the pediment's sign span sheds
  by UNIFORM STRIDE at the global ratio
  (139 of 297 ink columns survive in
  stride order; the glyphs and the word
  gap keep their proportions), the two
  outer zones by window-centred segments
  dropping lowest-detail columns, plain
  wall first and window glass last. A
  FIRST BUILD WAS REJECTED AT VIEW AND
  REBUILT, DISCLOSED: protecting every
  letter-ink column at exactly one copy
  (the ART-072 rule) left the
  detail-sorted shed only the spacing
  columns to eat around the protected
  span, and the composite read
  DESROSIERSBLOCK as one merged string;
  the stride build replaced it. Rows grow
  1551 → 2484 by block-proportional
  repeat over five blocks; every source
  column is used at most once and every
  source row at most twice (asserted);
  exactly two lit cells asserted by the
  window-cell grid before and after
  compositing (upper bays 2 and 4).
  PROOF: suite 17/17; ART-021..077 + WO34
  superseded in place and green (WO34
  268/268, registry 65); the full sweep
  ART-021..078 + WO34 + boot test is
  green on the final tree. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15 bundle
  (which carries through ART-072); it
  rides the next deploy. Next: Vancouver
  Gas Company Warehouse (way 136962416)
  — ART-079, in flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 25): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 26 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 25 —
  ART-079 (Vancouver Gas Company
  Warehouse), noted in flight at pass 25
  and landed as 49bd106. The entry below
  was verified against its receipt on disk
  (wsign verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file (f9bcdb08… on both
  sides), before writing — the pass 7
  standard, held at passes 8 through 25.
  ART-080 (Keefer House, way 1364673705)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand as
  the receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC004 ART-079 — VANCOUVER GAS COMPANY
  WAREHOUSE BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-079.md, commit
  49bd106): the fifty-ninth advance of
  the RFC-004 art slice, dressed 63 of
  353 named polygons. IDENTITY VERIFIED
  FOUR WAYS (shipped geometry; OSM way
  136962416 fetched live: addr 135 Keefer
  Street, levels 4, start_date 1910,
  architect Sharp and Thompson; Canadian
  Register id 2049 read in full,
  DhRs-470, listed 2004; the photographic
  record incl. the Register's own
  photograph hpimages 25405 and the two
  2022 Commons photographs naming
  heritage site 2049): the narrow
  four-storey brick warehouse and meter
  repair shop built 1910 for the
  Vancouver Gas Company (by then part of
  the British Columbia Electric Company),
  occupying the entire lot at the
  southern edge of Chinatown near the
  former False Creek shoreline — the only
  extant building remaining from the
  first coal gas manufacturing complex of
  that utility (established 1886).
  Character-defining elements: coverage
  of the entire site (other than by the
  light well on the east elevation); the
  Keefer Street elevation's glazed brick,
  raised parapet, cornice, vertical
  window separations and spandrels;
  six-over-six double-hung wood sash on
  the two upper floors and one-over-one
  on the second floor; the brick lane
  elevation with large windows on the
  upper three floors; window openings in
  the light well; heavy timber beams on
  the upper floors. ADDRESS DISCLOSED,
  NOT SETTLED: the Register and OSM give
  135 Keefer Street; the Heritage Site
  Finder files the same building (its
  text is the Register's own) under 133
  Keefer Street; the portrait carries no
  number. THE 2009–10 REHABILITATION,
  DISCLOSED: the rehabilitation (Gair
  Williamson Architect for Cam Watt; the
  building reopened as The Keefer
  boutique hotel and bar) renewed the
  facade's spandrels, doors and mullions
  as contemporary dark insertions — the
  City insisted the new work read as new
  — and added a penthouse and roof
  terrace behind the parapet, visible
  from the street only as a glass railing
  above it, plus the ground-floor bar
  storefront. The portrait follows the
  2022 photographs for the facade's
  current form; the penthouse is NOT
  portrayed. SASH WORDING DISCLOSED: the
  Register specifies six-over-six sash on
  the two upper floors and one-over-one
  on the second floor; in both the
  Register's photograph and the 2022
  photographs all three window floors
  read as small-paned grids — the
  portrait follows the photographs.
  ELEVATION AND ORIENTATION: the Keefer
  Street (address) elevation is drawn —
  the building's only ornamental
  elevation and its documented front. The
  first Commons photograph's EXIF GPS
  (49.27944, −123.10194) places its
  camera southwest of the footprint,
  settling that the glazed facade is the
  building's north face and the long
  blank wall its west elevation; by the
  series' map-orientation rule the east
  end stands at the portrait's right, and
  the recessed storefront entrance with
  it. SIGN AUDIT: NO permanent facade
  lettering exists — the Register names
  no inscription among the
  character-defining elements and no
  lettering stands on the Keefer
  elevation in any photograph; the
  portrait carries no lettering and no
  number. Not transcribed: the current
  hotel's small wall plaque beside the
  door (its "K" mark and the number 135 —
  a screwed-on tenant plaque, not facade
  lettering), the EXIT sign over the
  door, the street parking signs, and, on
  the west lane wall — a different
  elevation the portrait does not draw —
  the painted sign "let's heal the
  divide" and the graffiti at the wall's
  base. MASTERS: master2 rejected (three
  wide bay groups against the documented
  four bays, the parapet squeezed to a
  sliver above the cornice, three lit
  windows), master3 rejected (glazed-
  brick piers between the windows — the
  pre-rehabilitation reading, against the
  current photographs' dark window wall —
  an invented brick pier dividing the
  storefront from the door, a dentilled
  cornice the record does not name),
  master1 accepted with the ART-068 lit
  correction (it lit three window bays —
  fourth floor bays 1 and 3, third floor
  bay 4 → the fourth floor's lit bay 3
  cell replaced by the same floor's dark
  bay 2 cell, frame, glass and piers,
  143×205 px, 29,315 px pasted once,
  leaving exactly two lit bays: fourth
  floor bay 1, third floor bay 4) and
  disclosed defects (the dark windows
  read as four large panes against the
  documented small-paned sash — the lit
  windows show the finer grid; a third
  panelled spandrel band above the
  storefront where the photographs show a
  plain dark band; the parapet band reads
  full-width above the cornice). BUILD:
  native pixels only, composite 524×2429
  (PNG sha256 86fec83e…; 375,988 bytes),
  installed to
  client/assets/buildings/vancouver-gas-company-warehouse.png
  by the chunked-append writer (64 KB
  appends), readback hash verified
  byte-identical; the content box by the
  painted-fraction rule; columns shed
  855 → 524 by UNIFORM STRIDE over four
  bay-centred segments (quotas
  154/109/109/152); rows grow 1616 → 2429
  by block-proportional repeat over nine
  measured blocks; every source column is
  used at most once and every source row
  at most twice (asserted); exactly two
  lit cells asserted by the window-cell
  grid before and after compositing. A
  FIRST BUILD WAS REJECTED AT VIEW AND
  REBUILT, DISCLOSED: shedding the
  columns by lowest detail ate the window
  wall's dark piers and mullions — they
  score as plain wall — and merged the
  four bays into one glass sheet; the
  stride build replaced it (the ART-078
  sign-span form). PROOF: suite 17/17;
  ART-021..078 + WO34 superseded in place
  and green (WO34 272/272, registry 66);
  the full sweep ART-021..079 + WO34 +
  boot test is green on the final tree.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Keefer House (way 1364673705) —
  ART-080, in flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 26): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 27 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 26 —
  ART-080 (Keefer House), noted in flight
  at pass 26 and landed as b6847d0. The
  entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file
  (1a7bfa06… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 26. ART-081
  (Pennsylvania Hotel, way 299582431) is
  IN FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC004 ART-080 — KEEFER HOUSE BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-080.md, commit
  b6847d0): the sixtieth advance of the
  RFC-004 art slice, dressed 64 of 353
  named polygons. IDENTITY VERIFIED FOUR
  WAYS (shipped geometry; OSM way
  1364673705 read live: addr 123 Keefer
  Street, building=construction,
  building:levels 10, construction=hotel,
  check_date 2026-09-29; City of Vancouver
  building permit BP-2021-00364 issued
  15 May 2025: a 10-storey (9 levels Z&D)
  hotel with offices, parking, a
  neighbourhood pub and shops,
  $14,710,421, strata plan EPS11665, 65
  strata lots; photographs and press:
  Kalido Hospitality Group opened the
  58-suite apart-hotel 22 October 2025,
  builder Togala Construction, owner
  Chris Evans (Kalido), the Hotel Scoop
  exterior photograph showing the
  matte-black tower immediately west of
  the Gas Warehouse with its pale glazed
  brick at the frame's right edge): a
  2025 new build inside the HA-1
  Chinatown Historic Area, on the lot
  immediately west of the Vancouver Gas
  Company Warehouse (ART-079). NAME TRAPS
  AVOIDED, DISCLOSED: the Keefer Rooms,
  218 Keefer Street (Canadian Register id
  2746, 1912, four-storey) is NOT this
  building; The Keefer, 133/135 Keefer
  Street (the 1910 Gas Warehouse of
  ART-079) is NOT this building. NO
  HERITAGE REGISTER ENTRY EXISTS for 123
  Keefer Street — a negative stated with
  its scope: the Canadian Register's
  Keefer Street entries are 218 Keefer
  (id 2746) and 135 Keefer (id 2049); the
  CHAPC reviewed the building's mural on
  11 September 2025. STOREY COUNT
  DISCLOSED, NOT SETTLED: the OSM way
  tags 10 levels and the permit describes
  a "10-storey (9 levels Z&D)" hotel; the
  portrait draws ten levels — ground
  floor plus nine upper floors. SUITE
  COUNT DISCLOSED: 58 suites (operator
  and press) against 65 strata lots
  (EPS11665) — different countings;
  neither is portrayed. ARCHITECT
  ATTRIBUTION: the attribution to Michael
  Ferber Architectural Services Ltd.
  rests on a single source (a UBC GEOG350
  course table) and is recorded as an
  attribution, NOT PROVEN; Eleman
  Engineering's "Keefer Street" LCA page
  was judged a different project (its
  2,874 m² GFA incompatible with this
  footprint) and excluded. ELEVATION AND
  ORIENTATION: the Keefer Street (north,
  address) elevation is drawn in map
  orientation — the east end at the
  portrait's right, the grey-brick
  northwest corner pier at the portrait's
  left. Facade, west to east: grey-brick
  corner pier, tall window bay, wide
  balcony bay, grey-brick pier, tall
  window bay, wide balcony bay, tall
  window bay; tall dark-framed windows,
  many with pale blue-grey sheer
  curtains; balconies with dark railings
  and pale slab edges; the ground floor
  of tall dark storefront glazing with
  dark louvre panels in the middle bays
  and the recessed entrance at the west
  (left) end — the ground floor is partly
  obscured by the street tree in the
  photograph, and the entrance placement
  is disclosed as read from that
  photograph; flat dark parapet with a
  thin pale cap and a low rooftop
  railing. SIGN AUDIT: NO permanent
  lettering stands on the drawn
  elevation; the portrait carries no
  lettering. The building's name
  lettering — KEEFER HOUSE in large white
  capitals painted VERTICALLY on the
  corner pier's WEST face — and the
  "Humanity Heals" mural (artist Rory
  Doyle with the Dr. Peter Centre) both
  stand on the WEST elevation — a
  different elevation, not portrayed (the
  ART-079 west-wall precedent). The
  hanging stylized-K sign is a projecting
  tenant sign, not facade lettering, and
  was not transcribed. MASTERS: master1
  rejected (seven upper floors against
  the documented nine, three lit windows,
  window bays reading as full-height
  glass strips), master3 rejected (eleven
  upper rows, three glass corner bays —
  a different building), master2 accepted
  with the ART-068 lit correction (it lit
  THREE window cells — floor rows (4,1),
  (5,2), (5,3) → floor row 5's lit
  window-bay-3 cell replaced by the same
  floor's dark window-bay-1 cell, 111×157
  px pasted once, leaving exactly two lit
  cells: (4,1), (5,2)) and disclosed
  defects (a raised rooftop block stands
  full-width behind the parapet — the
  mural photograph shows a set-back
  rooftop volume — balcony railings
  reading as balustrade pickets against
  the photograph's dark railings, the
  ground-floor panelling heavier than the
  photograph's glazing). BUILD: native
  pixels only, composite 1020×2432 (PNG
  sha256 0b3f0bcc…; 1,462,330 bytes),
  installed to
  client/assets/buildings/keefer-house.png
  by the chunked-append writer (64 KB
  appends), readback hash verified
  byte-identical; the content box by the
  painted-fraction rule (890×1929);
  columns grow 890 → 1020 by
  block-proportional repeat over seven
  measured segments; rows grow 1929 →
  2432 over eleven measured blocks; every
  source column and every source row is
  used at most twice (asserted); exactly
  two lit cells asserted before and after
  compositing. Measured palette: 74.4%
  painted, 17.8% grey brick, 37.1% glass,
  0.67% lit. PROOF: suite 17/17;
  ART-021..079 + WO34 superseded in place
  and green (WO34 276/276, registry 67);
  the family sweep ART-021..080 + WO34 +
  boot test is green on the final tree.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Pennsylvania Hotel (way
  299582431) — ART-081, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 27): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 28 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 27 —
  ART-081 (Pennsylvania Hotel), noted in
  flight at pass 27 and landed as 6ac341f.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file
  (e0b29a01… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 27. ART-082 (Ferguson
  Block, way 136571592) is IN FLIGHT at
  the time of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC004 ART-081 — PENNSYLVANIA HOTEL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-081.md, commit
  6ac341f): the sixty-first advance of the
  RFC-004 art slice, dressed 65 of 353
  named polygons. IDENTITY VERIFIED FOUR
  WAYS (shipped geometry; OSM way
  299582431 read live: addr 412 Carrall
  Street, building=hotel, building:levels
  5, building:flats 44,
  building:material masonry, start_date
  1906, architect William Tuff Whiteway,
  old_name Woods Hotel, heritage:website
  to Canadian Register id 5095; Canadian
  Register id 5095 read in full: DhRs-111,
  formally recognized 2003, built 1906 as
  the Woods Hotel for J.S. and Eliza
  Woods, a five-storey plus basement
  masonry commercial structure with a
  polygonal corner bay and tiers of
  metal-clad cantilevered bay windows, its
  character-defining elements including
  the tan high-fire iron-spot facing brick
  with narrow red mortar joints, sandstone
  window sills, the sheet-metal cornice
  and a sign-plate atop the principal
  Carrall Street bay; photographs and
  press: three Commons photographs — the
  2012 Carrall Street elevation (the
  facade ground truth), the 2010 corner
  view, a 2025 night view — the Vancouver
  Sun's 11 October 2008 restoration story,
  Merrick Architecture's record, and a
  2006 city council report): at West
  Hastings × Carrall in Gastown. NAME
  HISTORY DISCLOSED, NOT A TRAP: built as
  the Woods Hotel (1906); the later names
  Pennsylvania, Rainbow and Portland are
  recorded by the Sun and the 2010
  photograph's description; the shipped
  geometry and the OSM way both name the
  building Pennsylvania Hotel today — the
  name this order dresses. NAME TRAPS
  AVOIDED: the Keefer Rooms (218 Keefer,
  Register id 2746) and The Keefer
  (135 Keefer, ART-079) are different
  buildings with similar names in the same
  blocks; neither is this hotel. THE
  TURRET IS IN — DISCLOSED: the Register
  speaks of the facade as "originally
  capped by a prominent corner turret"
  (past tense), but the 2008 restoration
  REBUILT it — a 13-foot turret with a
  nine-foot finial, clad in steel
  shingles, per the Sun — and the 2010 and
  2025 photographs show the spire
  standing; the portrait includes it (the
  2012 ground-truth photograph does not
  show it only because it is out of frame
  at the corner top). NO CIVIC NUMBER
  PORTRAYED — DELIBERATELY: the small
  plaque above a ground-floor door in the
  photographs reads 408 (glyph-verified on
  a native crop) — a neighbouring
  commercial unit's number, not this
  building's 412; portraying 412 there
  would have been an error. STOREYS AND
  UNITS AGREE ACROSS SOURCES (five
  storeys plus basement: OSM levels 5 and
  the Register; 44 units: OSM flats 44,
  the Sun, Merrick and the council report —
  the 2008 restoration converted 70 SRO
  units to 44 studio apartments) — nothing
  to reconcile. ELEVATION AND ORIENTATION:
  the Carrall Street (east, address)
  elevation is drawn in map orientation —
  the south end at the portrait's right,
  the polygonal corner bay and its turret
  at the portrait's left (the north end).
  Facade, north to south: polygonal corner
  bay with the rebuilt turret, projecting
  bay, flat tan-brick section with a
  wrought-iron balcony, projecting bay,
  flat + balcony, projecting bay, flat +
  balcony — the principal bay, carrying
  the WOODS HOTEL sign plate in its frieze
  and the stepped 1906 parapet tablet
  above the cornice — and a projecting end
  bay; four tiers of dark plum-brown
  metal-clad bay windows (wide centre
  1-over-1 sash, narrow side lights, pale
  panels below each tier) above a dark
  storefront ground floor divided by
  cast-iron columns; continuous secondary
  cornice/sill bands stepping over the
  bays; sheet-metal main cornice; entrance
  at the corner (north) end of the ground
  floor. SIGN AUDIT: WOODS HOTEL portrayed
  letter-exact — painted slate-blue
  capitals on the recessed sign plate in
  the frieze band atop the principal bay
  of the Carrall facade, the Register's
  own character-defining sign-plate,
  glyph-verified W-O-O-D-S (space)
  H-O-T-E-L on a native crop of the 2012
  photograph, and again on the accepted
  master. 1906 portrayed letter-exact —
  the numerals on the stepped parapet
  tablet above the cornice at the same
  bay, glyph-verified 1-9-0-6 on the same
  crops. The HOTEL PENNSYLVANIA blade sign
  NOT transcribed: a projecting sign
  perpendicular to the drawn elevation
  (the ART-080 hanging-sign precedent),
  and a 2008 replica of the neon original
  besides (per the Sun); it reads HOTEL
  over PENNSYLVANIA in vertical letters,
  verified on the 2010 and 2025
  photographs — recorded here, not drawn.
  Tenant window lettering (the ground-floor
  shops) is changeable dressing — not
  transcribed. MASTERS: master1 rejected
  (its four floors are not identical — the
  second floor loses its projecting bays
  and reads as flat wall — and it lit
  three window cells), master3 rejected
  (three lit cells in a single column),
  master2 ACCEPTED AS GENERATED (five
  storeys, four identical bay tiers,
  turret with finial at the left, WOODS
  HOTEL plate and 1906 tablet
  letter-exact, entrance at the left, and
  exactly two lit cells — top floor's end
  bay and second floor's middle bay,
  cell-audited glass-relative: the lit
  pair's glass means (206,150,94) and
  (215,158,96) against neutral and
  blue-grey elsewhere; the tan brick trips
  a global warm mask, so the audit is
  cell-relative, the ART-073 pattern; NO
  lit correction) with disclosed defects
  (it draws six facade divisions against
  the photographed eight — corner bay,
  three projecting bays and two flat
  sections drawn, against a corner bay,
  four projecting bays and three flat
  sections photographed; its bays read as
  half-round stacks against the
  photographs' polygonal bays; its WOODS
  HOTEL plate spans the frieze centre
  rather than sitting above the one
  southern flat section, the 1906 tablet
  centred with it; and its ground-floor
  glazing is pale against the photographs'
  dark storefronts). BUILD: native pixels
  only, zero resampling, composite
  630×2457 (PNG sha256 4b237e47…;
  858,759 bytes), installed to
  client/assets/buildings/pennsylvania-hotel.png
  by the chunked-append writer (64 KB
  appends), readback hash verified
  byte-identical; the content box by the
  painted-fraction rule (master x
  82–1035), the top EXTENDED to y 30, the
  turret cone's first painted row — a
  disclosed exception, because the
  fraction rule alone gives y 420 and
  would crop the spire, whose rows are
  narrow by nature; content 954×2175;
  columns shed 954 → 630 by uniform stride
  within six measured division segments
  (quotas 106/108/114/90/110/102; every
  segment ratio 0.657–0.663, so the sign
  plate and date tablet, which span
  segments, keep their proportion — the
  ART-078 sign-span form; every source
  column used at most once); rows grown
  2175 → 2457 by block-proportional repeat
  over seven measured blocks (turret /
  letter block / four floors / ground
  floor) with the letter block (tablet +
  cornice + frieze + sign plate, master y
  250–559) protected at exactly its native
  height — every one of its rows used
  exactly once (the ART-072 letter-row
  rule); every other source row used at
  most twice (all asserted); exactly two
  lit cells asserted before and after
  compositing. Measured palette: 64.4%
  painted, 13.0% tan brick, 13.4% plum
  cladding, 22.8% glass, 5.4% cream, 0.73%
  lit (strict bright-amber test). PROOF:
  suite 19/19; ART-021..080 + WO34
  superseded in place and green (WO34
  280/280, registry 68); the family sweep
  ART-021..081 + WO34 + boot test is green
  on the final tree. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15 bundle
  (which carries through ART-072); it
  rides the next deploy. Next: Ferguson
  Block (way 136571592) — ART-082, in
  flight, not booked here; the receipt
  carries ART-076's warning forward: the
  Commons file "Ferguson Block.jpg"
  depicts a DIFFERENT building (6 Powell,
  proven by its own coordinates) — identity
  must be proven from coordinates/register
  facts before any photograph is trusted.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 28): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 29 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 28 —
  ART-082 (Ferguson Block), noted in
  flight at pass 28 and landed as 17a8b9b.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file
  (9d9677ee… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 28. ART-083 (The
  Captian French, way 313316057) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC004 ART-082 — FERGUSON BLOCK
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-082.md, commit
  17a8b9b): the sixty-second advance of
  the RFC-004 art slice, dressed 66 of 353
  named polygons. IDENTITY PROVEN FROM
  THE WAY FIRST, FOUR WAYS (shipped
  geometry: way 136571592, bounds
  768.13 × 470.20 px, bounds-centre
  252.4 m from the Main × Hastings anchor;
  OSM way read live: addr 6 Powell Street,
  architect William Tuff Whiteway,
  building:levels 2, building:material
  masonry, start_date 1887,
  heritage:website to Canadian Register
  id 2522; Canadian Register id 2522 read
  in full: Ferguson Block, 6 Powell
  Street, formally recognized 2003/01/14,
  other name Chamberlain Block,
  construction 1886–87, a two-storey
  masonry Victorian Italianate commercial
  structure on Maple Tree Square at the
  irregular intersection of Alexander,
  Powell, Water and Carrall Streets in
  Gastown, among the oldest buildings in
  Vancouver on its original site, built
  for Alfred Graham Ferguson and sold
  almost immediately to Hugh Whitmore
  Chamberlain, who added the side and
  rear additions by 1889; Whiteway's
  earliest Vancouver commission;
  character-defining elements including
  the segmental-arched second-floor
  windows with elaborate incised hoods,
  the projecting sheet-metal cornice with
  alternating large and small eave
  brackets, 1-over-1 double-hung sash,
  vermiculated parging over brickwork on
  the ground-floor quoins, and the
  cornerstone at the junction of Carrall
  and Powell Streets inscribed 'Whiteway
  Arct'; the photographs, judged against
  that proof — below). THE ART-076
  WARNING RESOLVED BY PROOF: the Commons
  file "Ferguson Block.jpg" depicts THIS
  building, id 2522 — its description and
  categories name the Ferguson Block at
  Maple Tree Square and Whiteway; its
  camera GPS (49.283328, −123.104328) is
  a standpoint across Maple Tree Square
  northwest of the footprint; the Carrall
  St street sign stands in frame; the
  building agrees with id 2522 in every
  testable particular and cross-agrees
  with the Register's own 2004 oblique
  photograph; and Wikipedia's list of
  historic places in Vancouver ties the
  same image to "Ferguson Block, 6 Powell
  Street, CRHP № 2522" — a fifth
  corroboration. ART-076's warning was
  CORRECT and is honoured: the photograph
  is not the Filion Block (id 2511); it
  is id 2522, this way. THE NAME TRAP IS
  DOCUMENTED IN THE REGISTER ITSELF:
  A.G. Ferguson built a series of
  buildings in the area and named each,
  in turn, the "Ferguson Block" — the
  Filion Block's 1889 predecessor at 204
  Carrall among them (id 2511's own entry
  lists "Ferguson Block" as its other
  name). No Ferguson name was trusted
  anywhere in the lane without
  coordinates behind it. DISCLOSED
  GEOMETRY NOTE: the shipped way is
  L-shaped, and the Powell-fronting
  frontage of the one-storey 1889
  addition — which the Register counts as
  part of the historic place — rides in
  the shipped geometry as a separate
  unnamed polygon, way 731216353;
  disclosed, not settled — the portrait
  draws the two-storey block the way
  itself carries. ELEVATION AND
  ORIENTATION: the Powell Street (north,
  address) elevation is drawn in map
  orientation — east at the portrait's
  right, the Carrall × Powell corner pier
  at the portrait's left; six tall
  segmental-arched second-floor windows
  counted from both photographs (the
  corner window plus five, the sixth
  partly tree-hidden at the east end of
  the 2019 photograph); the ground floor:
  the corner pier with vermiculated
  quoins in alternating rust-red and
  grey-brown blocks, large rectangular
  storefront windows divided by slender
  cast-iron columns, and a recessed
  entrance near the corner. SIGN AUDIT:
  WHITEWAY ARCT portrayed — the
  cornerstone inscription on the corner
  pier, documented verbatim by the
  Register ('Whiteway Arct') as a
  character-defining element, the
  architect's own name cut into his
  earliest Vancouver commission; the
  Register's detail photograph legibly
  shows "WHIT…", and the full text rests
  on the Register's documented wording
  with that photographic-legibility limit
  disclosed (the ART-072 pattern);
  master2's setting verified glyph by
  glyph on the master and again on the
  shipped composite (W-H-I-T-E-W-A-Y /
  A-R-C-T, correct letters, correct
  reading direction). DISCLOSED: the
  inscription is set on TWO lines
  (WHITEWAY / ARCT) against the
  documented single line — all three
  masters stacked it, and master2 was
  otherwise the only master carrying the
  documented 1-over-1 sash; kept under
  the ART-075 precedent (Hotel Europe's
  lintel, set on two lines against the
  documented one, kept because the
  alternative broke worse facts) and
  disclosed here the same way. NOT
  TRANSCRIBED: "The DIAMOND" hanging sign
  (a projecting tenant sign — the ART-080
  precedent), the Coca-Cola awning, all
  tenant and storefront text, and the
  street signs — changeable dressing is
  never transcribed. MASTERS: master1
  REJECTED (the inscription garbled
  "WHITEWAY / AR-CT", and single-pane
  windows against the documented 1-over-1
  sash), master3 REJECTED (cross-muntin
  four-pane windows against the
  documented sash, and a busy spiral
  cornice), master2 ACCEPTED (six
  second-floor windows with the correct
  1-over-1 meeting rails and elaborate
  hoods; a cornice with alternating large
  scroll brackets, small blocks and a
  panelled frieze, per the Register's
  bracket description; the break-formed
  mid band; the corner pier with
  vermiculated rust/grey blocks; the
  inscription tablet glyph-correct; four
  storefront bays between cast-iron
  columns; exactly two lit windows as
  generated, bays 3 and 4, cell-audited
  pre- and post-build) with disclosed
  defects (the two-line inscription
  setting; a door set into the pier's
  east face, where the photographs recess
  the entrance beside the pier — the
  corner placement reads as the corner
  entrance and was kept; the stucco reads
  smooth where the record describes
  parging texture). BUILD: native pixels
  only, zero resampling, composite
  1536×1040 (PNG sha256 a858764c…; draw
  rect 768.13 × 520.20 px, exactly 2×),
  installed to
  client/assets/buildings/ferguson-block.png
  by the chunked-append writer (64 KB
  appends), readback hash verified
  byte-identical; content box by the
  painted-fraction rule (x 229–1866,
  y 69–1116 → 1638 × 1048); columns shed
  1638 → 1536 by uniform stride within
  six measured window-centred segments
  (segment ratios 0.9363–0.9401, so the
  inscription tablet, which stands in
  segment 1, keeps its proportion; every
  source column used at most once; 118 of
  the tablet span's 126 letter-ink
  columns survive in stride order, the
  inscription verified letter-exact on
  the shipped composite); rows shed
  1048 → 1040 by block-proportional drop
  of each block's lowest-detail rows over
  four measured blocks (cornice / second
  floor / mid band / ground floor; drops
  2/3/1/2), the inscription's rows never
  candidates (the ART-072 letter-row
  rule, shed form); exactly two lit cells
  asserted on the master and on the
  composite. Measured palette: 81.6%
  painted, 21.5% tan stucco, 52.7% dark,
  6.2% glass, 3.3% rust, 0.87% lit
  (strict bright-amber test). PROOF:
  suite 19/19; ART-021..081 + WO34
  superseded in place and green (WO34
  284/284, registry 69 footprints); the
  family sweep ART-021..082 + WO34 + boot
  test is green on the final tree.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: The Captian French (way
  313316057) — ART-083, in flight, not
  booked here (the spelling is the
  shipped geometry's own).
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 29): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 30 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 29 —
  ART-083 (The Captian French), noted in
  flight at pass 29 and landed as b5d617f.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file
  (bd9b5cc8… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 29. ART-084 (West
  Hotel, way 299568574) is IN FLIGHT at
  the time of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a boundary
  its receipt did not.
- RFC004 ART-083 — THE CAPTIAN FRENCH
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-083.md, commit
  b5d617f): the sixty-third advance of
  the RFC-004 art slice, dressed 67 of 353
  named polygons. IDENTITY PROVEN FOUR
  WAYS BEFORE ANY MASTER (shipped
  geometry: way 313316057, "The Captian
  French" — the geometry's own name,
  OSM's spelling kept verbatim in the
  registry and everywhere the geometry's
  name is used; bounds 458.83 × 855.64 px,
  bounds-centre 257.0 m from the Main ×
  Hastings anchor; OSM way read live:
  addr 41 Alexander Street, V6A 1B2,
  building=residential, building:levels 8,
  its nodes on the block between Powell
  and the lane, west of Main, where the
  Register puts the building; Canadian
  Register id 2813 read in full: 41
  Alexander Street, other name Captain
  French Building, formally recognized
  2003/01/14, Borden DhRs-94, construction
  1909 — a six-storey wholesale warehouse
  in Gastown, backing onto the CPR yards,
  built for George H. French, the tugboat
  captain who ran the first log-towing
  business out of Vancouver, by architects
  Parr and Fee; adaptive re-use by Paul
  Merrick Architects (1990); occupants
  across the century included H.A.
  Borgeron, ship's chandlers
  (1950s–1970s), and Gainer's Meats;
  character-defining elements: the simple
  unadorned facade with regularly placed
  windows, the yellow brick, the stone
  sills, the cornice, the ground-floor
  entries including entries for vehicles,
  the clearly defined ground floor; the
  photographs — Commons "41 Alexander
  Street 01/02/03.JPG", found by geosearch
  at this building's coordinates, plus
  "Captain French Building 3.jpg" —
  judged against that proof and agreeing
  in every testable particular; no
  photograph was trusted before the
  Register proof stood, the ART-082
  discipline). STOREY COUNT DISCLOSED,
  NOT SETTLED: the Register says six
  storeys; the strata and realty records
  (strata VAS2797) say seven levels, 20–23
  units, converted 1990/1991; OSM tags
  eight. The photographs show six window
  rows above a clearly defined ground
  floor — seven fenestration levels — and
  the portrait draws the photographed
  form: six upper floors plus the ground
  floor. SPELLING SPLIT KEPT EXACTLY: the
  geometry and OSM name the building "The
  Captian French" (sic); the building's
  own fascia sign reads "THE CAPTAIN
  FRENCH". Both are kept exactly as their
  sources have them — the registry name
  and the receipt's title use the
  geometry's spelling; the portrait
  portrays the sign as it reads. ELEVATION
  AND ORIENTATION: the Alexander Street
  (north, address) elevation in map
  orientation (east at the portrait's
  right); the ground floor reads west→east
  as: vehicle gate (pale grille), central
  recessed entrance under a sloped glass
  canopy, wide vehicle gate (pale grille)
  — reconciled across the west-oblique,
  east-oblique and straight-on
  photographs. SIGN AUDIT: THE CAPTAIN
  FRENCH portrayed — gold serif capitals
  on the dark ground-floor fascia, flat in
  the drawn elevation's plane, legible in
  two photographs of this building,
  verified glyph by glyph on the accepted
  master and again on the shipped
  composite (T-H-E · C-A-P-T-A-I-N ·
  F-R-E-N-C-H, correct reading direction).
  JUDGEMENT, DISCLOSED: the lettering is
  the c.1990 conversion's fascia sign — it
  is NOT 1909 fabric and the Register does
  NOT document it; it is portrayed under
  the ART-075 transom-gold pattern because
  it is fixed, flat, permanent name
  lettering on the drawn elevation, and it
  is photograph-verified twice — the
  opposite of ART-070, where the claimed
  lettering could not be verified against
  any photograph of the building and was
  not portrayed. NOT TRANSCRIBED: the
  door-glass oval "41 ALEXANDER ST"
  (small, on glass, changeable); no civic
  number is portrayed.
  MASTERS: master1 REJECTED (the CAPTAIN's
  final N malformed — a Cyrillic-И/
  arrow-like glyph, verified on the native
  sign crop — and the brick reading as
  protruding blocks rather than coursing),
  master3 REJECTED (seven bays against the
  documented five, and invented string
  courses between every floor), master2
  ACCEPTED (sha256 1db5b5d8…; coursed
  yellow brick, five bays × six upper
  floors, exactly two lit cells, the sign
  glyph-correct on native crops) with
  disclosed defects (two-light sash with
  mid-rails, where the photographs show
  single tall sash; corbelled sills, where
  the photographs show plain stone sills;
  square-lattice gates, where the
  photographs show vertical-bar grilles; a
  plain dark entrance opening, where the
  photographs show glazed doors under the
  canopy; and brick a shade more saturated
  than the photographs'). BUILD: native
  pixels only, zero resampling, composite
  918×1811 (PNG sha256 90a12553…; draw
  rect 458.83 × 905.64 px, exactly 2×),
  installed to
  client/assets/buildings/the-captian-french.png
  by the chunked-append writer, readback
  verified byte-identical; content box by
  the painted-fraction rule ((225, 50)–
  (1035, 1876) = 811 × 1827); columns
  grown 811 → 918 by block-proportional
  repeat within five window-centred
  segments, the sign's 273 letter-ink
  columns each appearing exactly once (the
  ART-072 rule, growth form), every source
  column at most twice; rows shed
  1827 → 1811 by block-proportional
  lowest-detail drop over eight blocks,
  the sign's letter rows never candidates,
  every source row at most once; the two
  lit cells the generator dealt — fifth
  floor bay 2, fourth floor bay 4 —
  asserted identical before and after the
  mapping. Measured palette: 86.1%
  painted, 39.5% yellow brick, 25.5% dark,
  23.9% glass, 4.3% pale stone, 0.52% lit.
  PROOF: suite 19/19; ART-021..082 + WO34
  superseded in place and green (WO34
  288/288, registry 70 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT
  in the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: West Hotel (way 299568574)
  — ART-084, in flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 30): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 31 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 30 —
  ART-084 (West Hotel), noted in flight at
  pass 30 and landed as f6e9309. The entry
  below was verified against its receipt
  on disk (wsign verify OK), the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file (5644b540… on
  both sides), before writing — the pass 7
  standard, held at passes 8 through 30.
  ART-085 (Alexander-Alexis Building, way
  313315747) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC004 ART-084 — WEST HOTEL BESPOKE ART
  2026-11-25 (receipts/RFC004-ART-084.md,
  commit f6e9309): the sixty-fourth advance
  of the RFC-004 art slice, dressed 68 of
  353 named polygons. IDENTITY PROVEN FOUR
  WAYS BEFORE ANY MASTER (shipped
  geometry: way 299568574, bounds-centre
  261.1 m from the Main × Hastings anchor;
  OSM way read live: addr 488 Carrall
  Street, building:levels 8, height 29.8,
  start_date 1915; Canadian Register id
  2810 read in full: West Hotel,
  recognized 2003/01/14, Borden DhRs-112,
  an eight-storey plus penthouse brick
  hotel, 1910–1912, at Chinatown's
  northwestern edge, built for the
  resource-worker trade, original owner
  Yip Sang per the City's 2009
  façade-grant report (principal façade
  Carrall, granite and cast-iron
  storefronts); character-defining
  elements include the window assemblies,
  the external fire escapes, the internal
  light wells, windows in rows and columns
  with stone sills, and "large signs
  proclaiming the name of the business and
  the presence of a pub"; four photographs
  (Bryan Scott 2015 GPS-tagged, 2014,
  portalius, Yelp) judged against that
  proof and agreeing in every testable
  particular). DATE CONFLICT DISCLOSED:
  the Register dates construction
  1910–1912; OSM tags start_date 1915.
  Neither is settled here; the portrait
  draws the photographed form. TRAPS
  CAUGHT: the red Sam Kee Building in
  front is a DIFFERENT building; a Commons
  geosearch candidate depicted the
  Dominion Building; three of the
  Register's four photographs depict
  NEIGHBOURS; a 1951 "West Hotel"
  photograph captioned 444 Carrall was not
  relied on. ELEVATION AND ORIENTATION:
  the Pender (south) elevation drawn in
  map orientation; the Carrall (principal)
  façade is disclosed as NOT drawn. The
  drawn form: red-brown west wing, the
  light-well court in deep shade, the
  cream mass carrying WEST over HOTEL, the
  step down to the lower eastern wing with
  its penthouse; fire escapes stand on
  undrawn faces. SIGN AUDIT: four signs
  portrayed letter-exact — WEST over HOTEL
  channel letters on the cream mass; the
  vertical COLD BEER & WINE / SOLD HERE
  cabinet sign; PUB stacked on the
  south-east corner strip — all flat in
  the drawn elevation, Register-documented
  as character-defining, verified glyph by
  glyph on the photographs, the accepted
  master and the shipped composite.
  Carrall-face blades and tenant dressing
  not portrayed. JUDGEMENT, DISCLOSED: the
  wide light-well court's windows are
  documented-function judgement — no
  photograph shows the court's layout;
  the 1.95 m eastern well is drawn
  continuous (a shading pass was tried and
  rejected in-build: it fell on the two
  lit windows). MASTERS: master-a ACCEPTED
  (sha256 23b7188c…) with disclosed defects
  (three lit windows, the rooftop WEST
  row, six tall-wing columns, an
  ornamental red parapet); master-b
  REJECTED (sign garble "COLDB&B…", four
  lit cells); master-c REJECTED ("PUBB",
  detached wing). DISCLOSED BUILD
  CORRECTIONS: the master's third lit
  window darkened with its neighbour cell;
  the PUB strip's ground filled from the
  wing's own wall colour; the court
  painted from the master's slot pixels
  randomly resampled (tiling and mirroring
  invented pattern motifs — rejected
  in-build). BUILD: native pixels only,
  zero resampling, composite 1577×1190
  (PNG sha256 d8f86382…; content box at
  the disclosed 0.02 painted threshold),
  installed to
  client/assets/buildings/west-hotel.png
  by the chunked-append writer, readback
  verified byte-identical; the red wing
  shed by segment quotas, the cream mass
  and PUB strip shed by uniform stride
  (the ART-078 form), 860 letter rows
  never candidates; lit cells asserted
  identical before and after (lower wing
  middle row, eastern two bays). PROOF:
  suite 19/19; ART-021..083 + WO34
  superseded in place and green (WO34
  292/292, registry 71 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT
  in the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Alexander-Alexis Building
  (way 313315747) — ART-085, in flight,
  not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 31): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 32 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 31 —
  ART-085 (Alexander-Alexis Building),
  noted in flight at pass 31 and landed as
  3019c4c. The entry below was verified
  against its receipt on disk (wsign
  verify OK), the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file (0e8f123d… on both
  sides), before writing — the pass 7
  standard, held at passes 8 through 31.
  ART-086 (Keefer Block, way 136962410)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand as
  the receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-085 — ALEXANDER-ALEXIS
  BUILDING BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-085.md, commit
  3019c4c): the sixty-fifth advance of the
  RFC-004 art slice, dressed 69 of 353
  named polygons. IDENTITY PROVEN FOUR
  WAYS BEFORE ANY MASTER (shipped
  geometry: way 313315747, bounds-centre
  263.6 m from the Main × Hastings anchor;
  OSM way read live: addr 27 Alexander
  Street, building=residential,
  building:levels 8; Canadian Register id
  10744 read in full: 27 Alexander Street,
  other names Vancouver Supply Company
  Warehouse and The Alexander Building,
  formally recognized 1974/12/17, Borden
  DhRs-93, a five-storey masonry facade
  ca. 1907 retained as part of a
  residential development in Gastown,
  first used by Knowler and McCauley,
  candy distributors, later by the
  Vancouver Supply Company, grocery
  wholesalers, the 1996 conversion adding
  two storeys designed to be
  distinguishable from the original
  fabric, character-defining elements
  including the original surviving brick
  and sandstone elements, the heavy stone
  sills above and below the windows, and
  the plain metal cornice; the adjoining
  building's Register entry id 2507 read
  in full: B.C. Market Company Building,
  25 Alexander Street, DhRs-92; the
  realty and strata record: The Alexis /
  Alexander & Alexis, strata LMS1862 also
  written LMS2650, 8 levels, two
  interconnected buildings, one common
  lobby, two separate strata; Commons
  photographs "27 Alexander Street
  01/02/03" and "B.C. Market Company
  Building 01/02/03" judged against that
  proof and agreeing in every testable
  particular). THE TWO-NAMES TRAP
  RESOLVED: the geometry's
  "Alexander-Alexis" is the two
  interconnected buildings' names in one —
  the Alexander is this way (27 Alexander)
  and the Alexis is the adjoining 25
  Alexander. TRAPS AVOIDED: the Alexander
  Residence at 58 Alexander (Register id
  2811, ART-052) and the Alexander House
  at 176 Alexander (ART-056) are DIFFERENT
  buildings; the two-storey arched facade
  in the 25 Alexander photographs is the
  B.C. Market Company Building, the
  neighbour, not this way. STOREY COUNT
  NOT SETTLED, DISCLOSED: the Register
  says the original building is five
  storeys and the 1996 conversion added
  two; OSM tags eight levels; the realty
  record says eight levels. The portrait
  draws the photographed form: the ground
  floor, four upper floors under the
  cornice, and one added floor above the
  cornice with the rooftop pergola — the
  second added storey set back behind the
  first, reading from the street as the
  pergola level. UNITS AND STRATA,
  DISCLOSED: the realty sources disagree
  (26 homes under LMS2650, 34 units under
  LMS1862); no unit count is portrayed or
  claimed. ELEVATION: the Alexander Street
  (north, address) elevation, in map
  orientation. SIGN AUDIT: NO name
  lettering portrayed — no permanent
  facade name lettering stands on the
  building in the photographic record; the
  single sign that stretched across both
  facades during the Vancouver Supply
  tenure is gone, documented only as
  history. NOT TRANSCRIBED: the entrance
  transom's faint glass text (door glass,
  the ART-083 precedent), the small
  door-glass texts, and the "27" threshold
  numeral on the entrance step (a civic
  number on the pavement, not facade
  lettering). MASTERS: master-a ACCEPTED
  (sha256 609bfdbb…) with disclosed
  defects (the cornice carries a gold
  patterned frieze where the photographs
  show a plain black metal cornice; the
  added floor drawn at the main facade's
  width where the photographs set it
  slightly back); master-b REJECTED (flat
  uncoursed walls, invented stone quoin
  edges, a picture-frame ground floor);
  master-c REJECTED (three lit windows,
  three equal-width bays against the
  documented narrow/wide/narrow, invented
  square wall lights). DISCLOSED BUILD
  CORRECTION: the master's unreadable
  diagonal transom pseudo-glyph filled
  with the panel's own dominant dark-glass
  colour, so the pseudo-glyph does not
  ship (nothing outside the panel
  changes). BUILD: native pixels only,
  zero resampling, composite 1132×1804
  (PNG sha256 b2fef81c…; content box by
  the painted-fraction rule, 803×1631),
  installed to
  client/assets/buildings/alexander-alexis-building.png
  by the chunked-append writer, readback
  verified byte-identical; columns grown
  803 → 1132 and rows 1631 → 1804 by
  block-proportional repeat of the
  lowest-detail columns and rows within
  eight blocks (the ART-083 growth form),
  every source column and row at most
  twice; the one lit cell (third band,
  centre bay) asserted identical in
  position before and after by the cell
  audit on its measured colour
  (255, 213, 106), the ART-083 pattern.
  PROOF: suite 19/19; ART-021..084 + WO34
  superseded in place and green (WO34
  296/296, registry 72 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT
  in the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Keefer Block (way
  136962410) — ART-086, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 32): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 33 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 32 —
  ART-086 (Keefer Block), noted in flight at
  pass 32 and landed as 8d46fb5. The entry
  below was verified against its receipt on
  disk (wsign verify OK), the receipt's
  presence inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file (8b101f4b… on both
  sides), before writing — the pass 7
  standard, held at passes 8 through 32.
  ART-087 (Kwong Man Sang Co., way
  297618712) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC004 ART-086 — KEEFER BLOCK BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-086.md, commit
  8d46fb5): the sixty-sixth advance of the
  RFC-004 art slice, dressed 70 of 353
  named polygons. COMPLETION-LANE
  PROVENANCE, DISCLOSED ON THE RECEIPT:
  the original ART-086 lane died silently
  (platform failure, no report) after doing
  most of the work; an audit-first
  completion lane recovered its durable
  work — the identity research and its
  conclusions (recorded in the header of
  tools/rfc004_art086_test.mjs and the
  docstring of build.py in the lane's
  scratch), the three generated masters,
  master A's build, the built asset and
  its install into the worktree (bytes
  verified identical to the scratch build
  output), the registry entry in
  client/js/building-art.js, the ART-086
  suite itself, and the complete family
  supersession (verified complete and
  consistent individually by the
  completion lane: all 66 suites 021–086
  assert 70 dressed, null example way
  297618712, History blocks present in
  021–030, WO34 at 73 footprints — no
  half-superseded suite found) — and
  established itself: the OSM way tags
  re-read from the original lane's own
  extract, the geometry bounds and
  heightPx recomputed from the shipped
  geometry, an independent visual audit of
  all three masters (the B and C
  rejections are the completion lane's
  own, from the masters as preserved),
  the full verification run on the final
  tree, the receipt, the signatures, and
  the commit. The receipt itemizes
  recovered vs self-established facts.
  IDENTITY PROVEN FROM THE WAY'S OWN
  EVIDENCE BEFORE ANY PHOTOGRAPH WAS
  TRUSTED (shipped geometry: way
  136962410, "Keefer Block", bounds
  1208.37 × 810.08 px, bounds-centre
  264.1 m from the Main × Hastings anchor,
  heightPx 58, draw rect 1208 × 868, asset
  target 2417 × 1736; OSM way read from
  the lane's live extract: name Keefer
  Block, building:levels 9, start_date
  2015, website tag pointing at the Blu
  Realty building page, which names 189
  Keefer Street, nine storeys, 81
  condominiums, strata EPS2384, Solterra
  Group, Rafii Architects, completed 2014;
  the way's nodes span the northwest
  corner of Main and Keefer; City of
  Vancouver development permit staff
  report DE415496 (April 4, 2012) READ IN
  FULL: its zoning site plan puts the 189
  Keefer site at that same northwest
  corner, its text records the proposal
  (ten storeys: two commercial plus eight
  residential, 82 units, over three levels
  of underground parking), the December
  2011 Rafii Architects elevation set
  bound into the same report, and the
  Chinatown panel minutes (81 residential
  units on the 2nd to 9th floors), and it
  records that the site itself previously
  held only a two-storey commercial
  building; the structural contractor's
  as-built description (The Quorum Group):
  brick podium and precast concrete
  cornice at the street, a tower of
  vertical boxes in varying heights with
  board-formed concrete feature walls and
  red back-painted glazing panels on the
  lower portion along Keefer Street).
  NAME TRAPS AVOIDED, EACH PROVEN A
  DIFFERENT BUILDING FROM ITS OWN
  COORDINATES: the Vancouver Gas Company
  Warehouse at 135 Keefer (way 136962416,
  ART-079), the Keefer House apart-hotel
  at 123 Keefer (way 1364673705, ART-080),
  the Keefer Rooms east of Main (way
  297610727), and the 188 Keefer tower
  across the street (way 136962402).
  PHOTOGRAPH REJECTED: the Commons
  photograph titled 'Keefer & Main' was
  judged against this proof and REJECTED
  as a depiction of this building (red
  brick, a rounded glazed corner turret,
  Greek-key spandrel panels, five-to-six
  levels at the same intersection — a
  different building, failing Keefer
  Block's storey, massing and material
  record in every testable particular).
  FACADE GROUNDING: the facade is grounded
  in the developer's rendering (Solterra's
  presale image, preserved in the UBC blog
  record) judged against the permit
  elevations and the as-built description,
  agreeing in every testable particular:
  the corner bay and its stepped rooftop
  lantern, the brick podium, the vertical
  box modules, the red Keefer panels, the
  ground-floor retail. DISCLOSED, NOT
  SETTLED: nine levels (OSM, strata
  EPS2384 via the realty record, Blu
  Realty) against ten in the 2012 permit
  application and the presale marketing;
  completed 2014 (Blu Realty, the strata
  tables) against built 2015 in the MLS
  record and the way's start_date; 81
  homes (Blu Realty, the panel minutes)
  against 82 in the permit proposal — no
  unit count is portrayed. THE CLOCK
  TOWER: a clock tower drawn in the
  December 2011 permit set was questioned
  through the permit process (a detailed
  clock-tower elevation is a named
  submission item in the report's
  conditions; the Chinatown panel recorded
  reservations about a clock tower as an
  icon) and does not stand on the built
  building; none is portrayed — the
  stepped feature above the corner bay is
  the corner lantern of the rendering and
  the as-built record. HERITAGE STATUS —
  A DISCLOSED NEGATIVE: a 2014 building
  with no Canadian Register entry and no
  Vancouver Heritage Register listing; it
  stands in the Chinatown HA-1A historic
  area, a zoning district, which is not a
  listing of this building. ELEVATION: the
  Keefer Street (south, address) elevation
  in map orientation (the Main Street
  corner at the portrait's left). SIGN
  AUDIT: NO name lettering portrayed — no
  permanent facade name lettering stands
  on the building in the record (the name
  lives in the strata and marketing
  record), and the ground-floor signage is
  tenant dressing, not transcribed; the
  accepted master carries no lettering
  either, so no glyph question arises.
  MASTERS: master-a ACCEPTED (sha256
  eb6e60a2…: the full-height glazed corner
  bay under the stepped rooftop lantern,
  the entrance under its canopy at the
  left, the tall glazed ground floor
  between brick piers, nine residential
  bands of grey-blue panel slabs and dark
  windows with thin brick piers and inset
  balconies, the deep-red back-painted
  panels on the lowest three bands, and
  exactly one lit window; no master
  correction — the one lit window the
  generator dealt, fifth band down /
  fourth window cluster, ships as dealt);
  master-b REJECTED (sha256 d811fea4…; the
  completion lane's verdict: three lit
  windows, a narrow portrait-format
  composition against the building's wide
  Keefer elevation, heavy full-height
  brick piers dominating the facade where
  the record's piers are thin, the red
  panels spread across the bands rather
  than confined to the lowest three);
  master-c REJECTED (sha256 8db07b63…; the
  completion lane's verdict: pale cream
  slab boxes against the documented
  grey-blue panels, small punched square
  windows instead of the documented window
  bands, no lit window, the corner bay
  reading as a separate dark tower
  detached from the slab rhythm). BUILD:
  native pixels only, zero resampling,
  composite 2417×1736 (PNG sha256
  41fb0263…; content box by the
  painted-fraction rule, 1238 × 1228),
  installed to
  client/assets/buildings/keefer-block.png
  by the chunked-append writer, readback
  verified byte-identical; columns grown
  1238 → 2417 and rows 1228 → 1736 by
  block-proportional repeat of the
  lowest-detail columns and rows within
  eight blocks (the ART-083 growth form),
  every source column and row at most
  twice; the one lit window located by the
  measured window grid before mapping and
  asserted lit at its mapped cell after
  mapping — grid cell (4, 3), fifth band
  down, fourth window cluster — isolated
  on its measured warm colour family
  (189, 115, 64), the ART-083/085 pattern.
  PROOF: suite 20/20; ART-021..085 + WO34
  superseded in place and green (WO34
  300/300, registry 73 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT
  in the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Kwong Man Sang Co. (way
  297618712) — ART-087, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 33): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 34 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 33 —
  ART-087 (Kwong Man Sang Co.), noted in
  flight at pass 33 and landed as 33bbba7.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file
  (0289945d… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 33. ART-088 (One Ninety
  Five Alexander, way 136259210) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC004 ART-087 — KWONG MAN SANG CO.
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-087.md, commit
  33bbba7): the sixty-seventh advance of
  the RFC-004 art slice, dressed 71 of 353
  named polygons. IDENTITY PROVEN FROM THE
  WAY'S OWN EVIDENCE BEFORE ANY PHOTOGRAPH
  WAS TRUSTED: shipped geometry (way
  297618712, bounds, 266.3 m from the
  anchor); OSM way read live (236 East
  Pender Street, building:levels 2,
  start_date 1932, a heritage:website tag
  pointing at the Vancouver Heritage
  Foundation's Heritage Site Finder page
  for this address); the Site Finder page
  read in full (built 1932, commercial,
  protection "M: Municipal Protection";
  the main retail space used in the early
  years by Yuen Fat Wah Jung Ltd and Kwong
  Man Sing Co. Chinese grocery; 221A and
  UNIT/PITT Projects took operation in
  2013; Or Gallery is the current tenant
  of record); the company's own spelling
  from the Landscapes of Injustice record
  (Kwong Man Sang Company Limited). THE
  NAME: the geometry's name is the
  historic grocery company's — an early
  occupant of the 1932 building, not the
  building's registered name and not a
  current tenant; the Site Finder's "Sing"
  spelling is disclosed as a variant of
  the company's name, not corrected away.
  NAME TRAPS AVOIDED: 509 Carrall Street
  (Canadian Register id 7899, probably
  built for the same merchants in 1901 —
  the company's earlier Carrall premises,
  a different building); the Wing Sang
  Building at 51 E Pender (Yip Sang's, a
  different company); and the Chinatown
  Storytelling Centre's recreated "KWONG
  MAN SANG 236 PENDER ST EAST" shopfront
  (a museum fabrication, not this facade).
  HERITAGE STATUS STATED PRECISELY: the
  building stands on the Vancouver
  Heritage Register as a recognized part
  of the Chinatown Historic Area (HA-1,
  the historic-area O marker) with
  municipal protection; there is NO
  Canadian Register entry — a disclosed
  negative, the full Vancouver CRHP list
  checked. FACADE GROUNDING: the facade is
  grounded in the Site Finder's own
  photograph of this building (Christine
  Leviczky Riek), judged against the proof
  and agreeing in every testable
  particular, including the UNIT/PITT
  window vinyl naming this address: five
  fluted piers rising above the parapet
  into pointed stepped finials, four tall
  upper windows with transom bars, the
  wide blank sign band, the full-width
  dark-framed storefront between fluted
  edge pilasters. ELEVATION: the East
  Pender (south, address) elevation in map
  orientation. SIGN AUDIT: NO lettering
  portrayed — the sign band stands blank
  (painted over) in the photograph of the
  building itself; no historic photograph
  of this storefront with legible
  lettering exists in the hunt (the
  archival results returned neighbours
  only); the museum recreation's lettering
  is not the building and is not portrayed;
  no Chinese characters are portrayed for
  the same reason — no character is
  legible on the building itself in the
  record; the photographed civic number is
  not legible at the record's resolution
  and is not portrayed; tenant vinyl is
  dressing, not transcribed. MASTERS:
  master-a ACCEPTED (exactly one lit
  window, third bay, no ornament in the
  glass) with disclosed defects (the
  finials more tiered than the
  photograph's, the entry centred where
  the photograph's present-day boarded
  entry sits left of centre); master-b
  REJECTED (cartoon star-glints in the lit
  window, squatter windows, oversaturated
  palette); master-c REJECTED (short
  cross-mullioned windows contradicting
  the tall sashes, finials reduced to arch
  caps, invented shield ornament). BUILD:
  native pixels only, zero resampling,
  composite 545×2435 (PNG sha256
  c2e06afd…; content box 1054 × 1742 by
  the painted-fraction rule), installed by
  the chunked-append writer, readback
  verified; columns shed 1054 → 545 by
  uniform stride (the ART-078 form), every
  source column at most once; rows grown
  1742 → 2435 by block-proportional
  lowest-detail repeat, every source row
  at most twice; the one lit window,
  third bay, asserted lit before and after
  mapping on its measured warm colour
  family. PROOF: suite 18/18;
  ART-021..086 + WO34 superseded in place
  and green (WO34 304/304, registry 74
  footprints); boot test OK. Boundary:
  TEST-VERIFIED at the data level
  (headless import only, the family
  standard). The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: One Ninety Five Alexander (way
  136259210) — ART-088, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 34): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 35 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 34 —
  ART-088 (One Ninety Five Alexander),
  noted in flight at pass 34 and landed as
  2948ef6. The entry below was verified
  against its receipt on disk (wsign verify
  OK), the receipt's presence inside its
  named commit, and the committed receipt
  blob's sha256 matching the signed file
  (7aaf41ad… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 34. ART-089 (Burrard
  Iron Works, way 295880560) is IN FLIGHT
  at the time of this pass and is NOT
  booked. Boundaries stand as the receipt
  states them: no entry below promotes a
  boundary its receipt did not.
- RFC004 ART-088 — ONE NINETY FIVE
  ALEXANDER BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-088.md, commit
  2948ef6): the sixty-eighth advance of
  the RFC-004 art slice, dressed 72 of 353
  named polygons. IDENTITY PROVEN FROM THE
  WAY'S OWN EVIDENCE BEFORE ANY PHOTOGRAPH
  WAS TRUSTED: shipped geometry (way
  136259210, bounds, 266.6 m from the
  anchor); OSM way read live (195
  Alexander Street, building office,
  building:levels 5, building:material
  brick, height 19, flat roof); Canadian
  Register id 7863 read in full (the
  historic place at 191 Alexander Street —
  the same building under the range's
  first number, the Vancouver Heritage
  Register listing the range 191–195
  Alexander St, class HA; formally
  recognized 1986/09/23, listed on the
  Canadian Register 2007/08/01,
  construction 1910; five-storey plus
  basement brick and heavy timber frame
  warehouse built for the Grand Trunk
  Pacific Coast Steamship Company,
  designed by Samuel Maclure and Cecil
  Croker Fox (most likely Fox), built by
  Baynes and Horie, Edwardian Free
  Rationalism; converted mid-1970s to
  offices for law firms and the Toronto
  Dominion Bank, by 1980 the Legal
  Services Society of BC;
  character-defining: three-bay Alexander
  facade, flat brick transoms defined by
  projecting string courses, square-headed
  windows, larger openings at street
  level, stepped parapet with square
  pediment over the central bay, lack of
  any cornice); the operator's own record
  (ONE NINETY FIVE, 195 Alexander St V6A
  1B8; "a warehouse for decades, then a
  bank for decades"). THE NAME: the
  geometry's name is its own rendering of
  the civic address, proven from the way's
  addr tags. NAME TRAPS AVOIDED: the
  Alexander Residence at 58 Alexander
  (Canadian Register id 2811, ART-052);
  One Alexander at 1 Alexander (the first
  City Hall site); The Alexander Building
  (way 136251343, a different polygon);
  and "The Alexander" (only this
  building's ground-floor event space).
  FACADE GROUNDING: the facade is grounded
  in the Register's own photograph of this
  building (hpimages 26360), judged
  against two Commons photographs of the
  same building (WLM 2017 sha256
  e58983d0…, WLM 2018 sha256 d0bc0cc8…,
  both carrying Historic Places id 7863)
  and agreeing in every testable
  particular: three bays, four upper
  floors of wide square-headed windows
  with flat brick transoms and projecting
  string courses, stepped parapet with
  square pediment over the central bay, no
  cornice, taller ground floor with two
  larger dark openings. ELEVATION: the
  Alexander Street (north,
  address/principal) elevation in map
  orientation. SIGN AUDIT: NO lettering
  portrayed — the drawn elevation carries
  no lettering in the Register's
  photograph. RECORDED, NOT TRANSCRIBED:
  the painted vertical sign in stacked
  white capitals on the west face's corner
  pier (an undrawn elevation, ART-080
  precedent; also only partly legible at a
  raking angle — the ART-072 legibility
  limit); the THE ALEXANDER blade sign
  (projecting, for the ground-floor event
  space, ART-080/081 precedent); the glass
  script (tenant dressing). MASTERS:
  master-a ACCEPTED (exactly one lit sash
  — centre sash, second floor, centre bay,
  cell-audited before and after mapping on
  its measured warm colour family) with
  disclosed defects (oversized plain
  pediment block on a deep parapet band,
  heavy ledge string courses, full-height
  ground-floor openings); master-b
  REJECTED (star-glints in the lit glass,
  round-arched ground-floor openings);
  master-c REJECTED (asymmetric one-sided
  parapet step contradicting the centred
  pediment). BUILD: native pixels only,
  zero resampling, composite 1010×1585
  (PNG sha256 bc8ef878…), installed by the
  chunked-append writer, readback
  verified; columns shed by uniform stride
  (the ART-078 form), every source column
  at most once; rows grown by
  block-proportional lowest-detail repeat,
  every source row at most twice. PROOF:
  suite 18/18; ART-021..087 + WO34
  superseded in place and green (WO34
  308/308, registry 75 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT in
  the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Burrard Iron Works (way
  295880560) — ART-089, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 35): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 36 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 35 —
  ART-089 (Burrard Iron Works), noted in
  flight at pass 35 and landed as
  bcb6c5d. The entry below was verified
  against its receipt on disk (wsign verify
  OK), the receipt's presence inside its
  named commit, and the committed receipt
  blob's sha256 matching the signed file
  (275ecf89… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 35. ART-090 (Chinese
  Times Building, way 299568573) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-089 — BURRARD IRON WORKS
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-089.md, commit
  bcb6c5d): the sixty-ninth advance of
  the RFC-004 art slice, dressed 73 of 353
  named polygons. IDENTITY PROVEN FROM THE
  WAY'S OWN EVIDENCE BEFORE ANY PHOTOGRAPH
  WAS TRUSTED: shipped geometry (way
  295880560, bounds, 269.2 m from the
  anchor); OSM way read live (220
  Alexander Street, building industrial,
  building:levels 2, man_made works;
  nodes on the south side of Alexander
  mid-block west of Gore); the company's
  own catalogue and Maritime Reporter
  advertisements (Burrard Iron Works
  Limited, 220 Alexander Street — heavy
  marine deck machinery); City of
  Vancouver Archives captions (three 1972
  photographs captioned "[220 Alexander
  Street - Burrard Iron Works Ltd.]");
  the Commons facade photograph whose
  camera GPS stands on Alexander directly
  in front of the polygon, with the civic
  number 220 legible on this building's
  own door glass. THE 220/235 SPLIT
  DISCLOSED, NOT SETTLED: directories put
  the works at 235 Alexander for decades
  (Wrigley's 1930; BC & Yukon Directories
  1941-1949; StatCan shipbuilding census
  1963/1965), and the City's Railtown
  Historical Context Report (2015,
  priority place #3) dates the facility
  at 235 to 1923 and places the company
  "now across the street at 220
  Alexander" — the portrait keeps the
  way's 220 (the way tags this polygon
  220, its own door carries 220), and the
  1923 date is NOT claimed for this
  polygon. NAME TRAPS AVOIDED: The Iron
  Works (way 866403639) at 235 Alexander
  across the street (its BURRARD IRON
  WORKS LIMITED ghost sign and IRONWORKS
  STUDIO storefront are a different
  building's, NOT portrayed); the
  1912-13 Terminal City Iron Works facade
  at 144-146 Alexander (Canadian Register
  id 7950, the company's first home, a
  predecessor structure); Burrard Dry
  Dock and Burrard Shipyard (different
  companies). HERITAGE A DISCLOSED
  NEGATIVE: no Canadian Register entry
  for 220 or 235 Alexander (the full
  Vancouver CRHP list checked), no Site
  Finder page for either address, the
  Railtown priority-place entry carries
  no register grade. FACADE GROUNDING:
  the facade is grounded in the identity
  photograph: a plain grey concrete west
  section with one small barred window,
  the white parapet band carrying BURRARD
  IRON WORKS, white piers dividing bays
  of steel sash over rust-red panels, a
  wide vehicle doorway west-of-centre,
  a solid rust-red east section with
  small window and glazed door. ELEVATION:
  the Alexander Street (north) elevation
  in map orientation. SIGN AUDIT: BURRARD
  IRON WORKS PORTRAYED — the building's
  own permanent painted parapet lettering,
  flat in the drawn elevation, legible in
  its own photograph, glyph-verified
  letter by letter on the accepted master
  and again on the shipped composite (16
  letters + 2 spaces). NOT PORTRAYED: the
  235 building's ghost sign and studio
  glass script; tenant signs; all
  changeable dressing; the door's 220
  (this building's own number, but not
  dealt as numerals in the accepted
  master, so no numerals are portrayed).
  MASTERS: master-b ACCEPTED (sign
  glyph-correct; the truest grey section;
  the vehicle doorway in the second bay;
  exactly one lit window — the western
  bay, audited by exact mask equality
  through the build's index maps) with
  disclosed defects (four window bands
  dealt where the building has two window
  levels, a red panel strip above the
  upper windows the photograph does not
  show, small capital blocks on the
  piers, the grey section without its
  drive-through passage); masters a and c
  REJECTED (glyph-correct signs, but
  1018/1019 px content cannot lawfully
  map to the 2130 px asset width within
  the family's at-most-twice rule; c also
  an oversized doorway void, a truncated
  grey section and an invented X-brace
  door). BUILD: native pixels only, zero
  resampling, composite 2130×2481 (PNG
  sha256 7a464ee8…), installed by the
  chunked-append writer, readback
  verified; BOTH axes grown by
  block-proportional lowest-detail
  repeats, every source column and row at
  least once and at most twice. PROOF:
  suite 20/20; ART-021..088 + WO34
  superseded in place and green (WO34
  312/312, registry 76 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT in
  the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Chinese Times Building
  (way 299568573) — ART-090, in flight,
  not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 36): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 37 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 36 —
  ART-090 (Chinese Times Building), noted in
  flight at pass 36 and landed as
  38da672. The entry below was verified
  against its receipt on disk (wsign verify
  OK), the receipt's presence inside its
  named commit, and the committed receipt
  blob's sha256 matching the signed file
  (eb630654… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 36. ART-091 (Boulder
  Hotel, way 136251320) is IN FLIGHT at
  the time of this pass and is NOT
  booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-090 — CHINESE TIMES
  BUILDING BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-090.md, commit
  38da672): the seventieth advance of
  the RFC-004 art slice, dressed 74 of 353
  named polygons. IDENTITY PROVEN FROM THE
  WAY'S OWN EVIDENCE BEFORE ANY PHOTOGRAPH
  WAS TRUSTED: shipped geometry (way
  299568573, bounds, 271.4 m from the
  anchor); OSM way read live (name
  Chinese Times Building, addr 1 East
  Pender Street, building:levels 2.5,
  start_date 1902, historic building,
  note recording its cheater floor,
  website tag linking Canadian Register
  id 1187); that Register entry read in
  full (1 East Pender, formally
  recognized 2003/01/14, DhRs-129, VHR
  category B municipally designated;
  two-storey brick row of retail stores
  with accommodation above on the
  northeast corner of Pender and Carrall,
  the gateway to Chinatown; W.T. Whiteway
  for Yip Sang, alterations by W.H.
  Chow; character-defining elements
  include the deep dentilled metal
  cornice, metal-clad bay windows resting
  on the storefront string course, the
  slender cheater storey, the corner
  chamfer with shop doorway,
  building-wide glazed storefronts); the
  Site Finder page for the address
  agreeing. THE NAME: the geometry's name
  IS the registered name but names a
  tenant — the Chinese Times newspaper
  (offices here from the 1930s until
  c. 1990; the Chee Kung Tong, the
  Chinese Freemasons, the other
  significant tenant, owned the
  newspaper). NAME TRAPS AVOIDED: the
  Chinese Freemasons Building at 5 West
  Pender (shipped way 292483660 — the
  Freemasons were tenants here, not this
  building); the Wing Sang Building at
  51 East Pender (Yip Sang's own building
  — he built this one, but that one is
  not this one); the Sam Kee Building
  across Carrall. DISCLOSED, NOT SETTLED:
  the mezzanine's date (the Site Finder
  says it was added for the newspaper's
  typesetters; the Register lists the
  cheater storey as character-defining
  without a date) and the unbuilt 2013
  DE 415524 rehabilitation elements
  (absent from the 2020 photograph).
  FACADE GROUNDING: four Commons
  photographs whose camera GPS stands in
  front of the polygon (2010, 2010,
  2017, 2020) plus the Register's own
  two photographs: Pender (south,
  principal) elevation — red-painted
  brick, deep green dentilled cornice,
  one tall plain sash window, one tall
  window boarded with brown planks,
  three green metal-clad bay windows,
  the green string course, the
  cheater-storey band, glazed
  storefronts, the chamfered corner; the
  easternmost bay partly tree-occluded
  in every ground photograph, its count
  resting on the Register photograph and
  the 2020 photograph, disclosed.
  ELEVATION: the Pender Street (south,
  principal) elevation in map
  orientation. SIGN AUDIT: NO lettering
  portrayed — the drawn elevation
  carries no permanent facade lettering
  in any photograph. RECORDED, NOT
  TRANSCRIBED: the two projecting tenant
  box signs and the paper window banner
  (read 宇宙氣功學會) on the undrawn
  Carrall face; the Jack Chow neon blade
  sign; and all storefront fascia/awning
  text (Dragon Liquidation in 2010 vs
  Jack Chow Insurance in 2017-2020 —
  the change is itself the proof of
  dressing); no Chinese Times lettering
  survives on the building. MASTERS:
  master-b ACCEPTED (three bays, the
  boarded plain window, the corner
  return, exactly one lit window — a
  ground-floor storefront unit) with
  disclosed defects (the corner unit's
  pale paint extended as a base band
  along the whole ground floor, ornate
  bay aprons, the chamfer as a narrow
  flat return, the cheater band as eight
  even square windows, the first bay's
  iron balcony platform omitted);
  masters a (four bays, boards across a
  bay, a whole lit storefront) and c
  (oversaturated, stretched bays,
  truncated west window, continuous
  glazed cheater strip) REJECTED. BUILD:
  native pixels only, zero resampling,
  composite 1580×1453 (PNG sha256
  2b85283f…), installed by the
  chunked-append writer, readback
  verified; content 1032×1266 by the
  painted-fraction rule, BOTH axes grown
  by block-proportional lowest-detail
  repeats, every source column and row
  at most twice; the one lit window
  asserted pre/post by exact mask
  equality through the index maps.
  PROOF: suite 20/20; ART-021..089 +
  WO34 superseded in place and green
  (WO34 316/316, registry 77
  footprints); boot test OK. Boundary:
  TEST-VERIFIED at the data level
  (headless import only, the family
  standard). The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Boulder Hotel (way 136251320) —
  ART-091, in flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 37): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 38 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 37 —
  ART-091 (Boulder Hotel), noted in flight
  at pass 37 and landed as 81f2163. The
  entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file (4c343975…
  on both sides), before writing — the pass
  7 standard, held at passes 8 through 37.
  ART-092 (The Alexander Building, way
  136251343) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no entry
  below promotes a boundary its receipt did
  not.
- RFC004 ART-091 — BOULDER HOTEL BESPOKE ART
  2026-11-25 (receipts/RFC004-ART-091.md,
  commit 81f2163): the seventy-first advance
  of the RFC-004 art slice, dressed 75 of
  353 named polygons. IDENTITY PROVEN FROM
  THE WAY'S OWN EVIDENCE BEFORE ANY
  PHOTOGRAPH WAS TRUSTED: shipped geometry
  (way 136251320, bounds, 273.1 m from the
  anchor); OSM way read live (9 West Cordova
  Street, hotel, building:levels 3, stone,
  start_date 1890, architect Robert Mackay
  Fripp, heritage link to Canadian Register
  id 2530); that Register entry read in full
  (9 West Cordova, formally recognized
  2003/01/14, DhRs-192; three-storey
  stone-faced commercial building at the NW
  corner of West Cordova and Carrall, built
  1890 for Arthur G. Ferguson to Fripp's
  design, third storey added before 1910;
  character-defining: massive cubic form and
  flat roof, coursed ashlar rough-dressed
  sandstone with granite foundation blocks,
  single sandstone blocks spanning
  upper-floor openings, continuous sill
  band, smooth-dressed sandstone cornice
  over the main entry, 1-over-1 sash); City
  council reports 2007/2015/2023 agreeing
  (1-9 W Cordova, “B” listed, designated,
  SRA rooms closed since 1978, facades
  rehabilitated; Bauhaus 2015; Kozak at 1 W
  Cordova by 2025 at the polygon's own
  centre). THE NAME TRAP AT THE CENTRE OF
  IT: the Register's own other name for this
  building is “Ferguson Block” — one of A.G.
  Ferguson's successive buildings of that
  name, NOT the Ferguson Block at 6 Powell
  (Canadian Register id 2522, ART-082).
  PHOTOGRAPH TRAPS: three of the four
  photographs on this building's Register
  page depict OTHER buildings (hpimages
  25892 = the Chinese Times Building of
  ART-090; 25896 = a buff-brick arched
  corner block; 26947 = an ornate
  curved-corner stone block) and were
  rejected against the proof; only hpimages
  4998 depicts this building. FACADE
  GROUNDING: the Register's one photograph
  of this building plus five Commons
  photographs whose camera GPS stands in
  front of the polygon (2016 ×4, 2026 ×1),
  agreeing in every testable particular.
  ELEVATION: the West Cordova Street (south,
  address) elevation in map orientation, the
  Carrall corner at the right. CURRENT FORM
  DEALT: the portrait deals the building's
  current form per the 2026 photograph
  (cleaned pale sandstone, black frames —
  red in 2016, repainted in the
  DP-2022-00676 rehabilitation — profiled
  dark parapet cap, 7+7 sash, stone-surround
  entry right of centre, west-end door,
  exactly one lit ground-floor window). SIGN
  AUDIT: NO lettering portrayed — the entry
  transom's “1 / West Cordova Street” is
  modern door glass (ART-083 precedent,
  recorded not transcribed); the BAUHAUS
  blade sign is a projecting tenant sign on
  the undrawn Carrall face; Kozak window
  text is dressing; the rust traces on the
  2016 parapet cladding resemble letterforms
  but no word is legible and no source
  documents parapet lettering (the ART-072
  limit). MASTERS: master-a ACCEPTED
  (coursed stone, 7/7 sash, sill band, stone
  entry surround, exactly one lit window)
  with disclosed defects (the lit window
  dealt as a two-pane sash rather than a
  broad storefront pane, the entry an open
  black void, ground storefronts narrower
  than the photographs'); master-b REJECTED
  (four storeys dealt against the documented
  three, smooth walls); master-c REJECTED
  (invented patterned parapet frieze,
  dithered pale-yellow lit glass). BUILD:
  native pixels only, zero resampling,
  composite 1369×1447 (PNG sha256
  1a290be2…), installed by the
  chunked-append writer, readback verified;
  content 1137×1397 by the painted-fraction
  rule, BOTH axes grown by
  block-proportional lowest-detail repeats,
  every source column and row at most twice;
  the one lit window asserted pre/post by
  exact mask equality through the index
  maps. PROOF: suite 19/19; ART-021..090 +
  WO34 superseded in place and green (WO34
  320/320, registry 78 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT in
  the live v15 bundle (which carries through
  ART-072); it rides the next deploy. Next:
  The Alexander Building (way 136251343) —
  ART-092, in flight, not booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 38): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 39 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 38 —
  ART-092 (The Alexander Building), noted in
  flight at pass 38 and landed as bce6831.
  The entry below was verified against its
  receipt on disk (wsign verify OK), the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file (0a813fb4…
  on both sides), before writing — the pass
  7 standard, held at passes 8 through 38.
  ART-093 (Cooper Place, way 297829599) is
  IN FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did not.
- RFC004 ART-092 — THE ALEXANDER BUILDING
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-092.md, commit
  bce6831): the seventy-second advance of
  the RFC-004 art slice, dressed 76 of 353
  named polygons. IDENTITY PROVEN FROM THE
  WAY'S OWN EVIDENCE BEFORE ANY PHOTOGRAPH
  WAS TRUSTED: shipped geometry (way
  136251343, name 'The Alexander Building',
  alt_name B.C. Market Company Building,
  heritage link to Canadian Register id
  2507, 273.5 m from the anchor); Register
  id 2507 read in full (25 Alexander
  Street, formally recognized 2003/01/14,
  DhRs-92; Other Name(s) include 'The
  Alexander Building' — the geometry's name
  is the Register's own alternate name for
  THIS building; two-storey Romanesque
  Revival facade 1906-07, six articulated
  bays, four central segmental-arch windows
  with stone trim joining in a running
  band, flanking rectangular openings,
  ground floor one large central arch
  flanked by two smaller arched openings;
  Pegg family / Vancouver Supply Company
  purchase in the 1930s; retained in situ
  in the 1996 conversion of 25-29
  Alexander); companion Register id 10744
  read in full (27 Alexander, ART-085's
  facade — the Register lists 'The
  Alexander Building' among ITS other names
  too; the two facades front two
  interconnected buildings; the Vancouver
  Supply sign once stretched across BOTH
  facades and is gone). THE NAME SETTLES
  NOTHING: the identity is resolved by
  facade facts, not the name — the same
  name is an alternate name for both
  interconnected buildings. THE ADDRESS,
  DISCLOSED: the OSM address 27 is the
  pair's shared civic address (one lobby,
  two strata, converted 1996), not this
  facade's historic number; address order
  proven from the estate's own verified
  polygons (numbers increase eastward on
  Alexander: this way west of ART-085's way
  313315747) — this way is 25 Alexander;
  ART-088's flag on this way is confirmed
  and resolved. NAME TRAPS AVOIDED: the 27
  Alexander facade itself (id 10744,
  ART-085); One Ninety Five Alexander (way
  136259210, ART-088); Alexander Residence
  (id 2811, ART-052); 'The Alexander' event
  space. PHOTOGRAPH TRAP: Register id
  2507's thumbnail 26636 depicts a turreted
  corner building and was rejected against
  the proof (the ART-084/091 Register-page
  trap); its front-elevation photograph
  4952 IS this building. FACADE GROUNDING:
  photograph 4952, with three
  content-judged Commons photographs
  (storefront transom numbers 23 and 25).
  ELEVATION: the Alexander Street (south)
  elevation in map orientation. SIGN AUDIT:
  NO lettering portrayed — the Vancouver
  Supply cross-facade sign is gone
  (Register history only); the transom
  numbers '23'/'25' are door glass
  (ART-083 precedent, recorded not
  transcribed); the pier heritage plaque is
  legible in no photograph (the ART-072
  limit); the FINE ART hanging sign is a
  projecting tenant sign; the POST MODERN
  neon belongs to the western neighbour.
  MASTERS: master-a ACCEPTED (rusticated
  stone arcade of three arches, six-window
  buff-brick second floor, black bands,
  1996 tower of sage-green glass bays
  between buff piers, exactly one lit
  window — the centre ground-floor
  storefront pane) with disclosed defects
  (central arches dealt as two pairs under
  shared surrounds, invented white
  classical column frames on the flanking
  windows, tower dealt as one wide central
  green bay with its arched window centred
  in a pale parapet block at six floors,
  podium band of small punched windows
  dealt as the tower's lowest glass floor);
  master-b REJECTED (eight second-floor
  openings against the documented six,
  glass-wall tower); master-c REJECTED (all
  six second-floor windows arched,
  blank-slab side storefronts). SUPERSEDE
  INCIDENTS: two inside the lane, both
  repaired and disclosed on the receipt —
  ART-088's suite carries way 136251343
  twice (trap discussion + null check) and
  the blanket substitution moved both; the
  trap mention was restored by hand and the
  suite passes 18/18; a diagnostic re-run
  of the supersede script duplicated the
  new History block in suites 021-030, with
  the duplicate's way id rewritten by the
  second pass — corrupted duplicates
  removed, surviving blocks verified,
  counts confirmed by grep across all
  suites (136251343 now remains only in the
  021-030 History blocks and ART-088's
  restored trap mention). BUILD: native
  pixels only, zero resampling, composite
  1022×2116 (PNG sha256 38766ac4…),
  installed by the chunked-append writer,
  readback verified; content 897×2226 by
  the painted-fraction rule; columns grown
  897→1022 by block-proportional
  lowest-detail repeats, every source
  column at most twice; rows shed
  2226→2116 by uniform stride, every source
  row at most once; the one lit window
  isolated on its strict measured band
  (median (235,178,90), zero pixels outside
  the pane) and asserted pre/post by exact
  mask equality through the index maps.
  PROOF: suite 21/21; ART-021..091 + WO34
  superseded in place and green (WO34
  324/324, registry 79 footprints); boot
  test OK. Boundary: TEST-VERIFIED at the
  data level (headless import only, the
  family standard). The portrait is NOT in
  the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Cooper Place (way
  297829599) — ART-093, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 39): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 40 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 39 —
  ART-093 (Cooper Place), noted in flight at
  pass 39 and landed as cd8ec72. The entry
  below was verified against its receipt on
  disk (wsign verify OK), the receipt's
  presence inside its named commit, and the
  committed receipt blob's sha256 matching
  the signed file (540e9aa8… on both sides),
  before writing — the pass 7 standard,
  held at passes 8 through 39. ART-094
  (Chinese Cultural Centre - East Wing, way
  867181096) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.
- RFC004 ART-093 — COOPER PLACE BESPOKE ART
  2026-11-25 (receipts/RFC004-ART-093.md,
  commit cd8ec72): the seventy-third
  advance of the RFC-004 art slice, dressed
  77 of 353 named polygons. IDENTITY PROVEN
  FROM THE WAY'S OWN EVIDENCE BEFORE ANY
  PHOTOGRAPH WAS TRUSTED: shipped geometry
  (way 297829599, 273.8 m from the anchor);
  OSM way read live (306 East Cordova
  Street, building:levels 5, building:flats
  69, amenity social_facility / assisted
  living, operator Providence Living);
  geography settled by an OSM bounding-box
  fetch (Gore Avenue at the polygon's west
  edge — the southeast corner of East
  Cordova × Gore, exactly as the operator
  and Vancouver Coastal Health describe it;
  the lane's early avenue-order assumption
  was wrong and the fetch corrected it, not
  preference); Providence Living's own
  page, the BC Assisted Living registry and
  VCH all agree (five storeys, 69 units).
  HISTORY: operated by the Wilberforce
  Cooper Care Society, opened 1983 as an
  intermediate care facility; City Centre
  Care Society amalgamation 1997;
  Providence Living merger 2022-12-24; the
  c.2000 addition by Scott Gordon Architect
  under DE 404809 (City Public Hearing
  Minutes 2000-04-06); the City's CD-1 list
  gives By-law 8088 for the site and spells
  the name 'Cooper's Place' — an apostrophe
  variant in City records, disclosed, not
  adopted. HERITAGE — DISCLOSED NEGATIVE,
  WITH SCOPE: 'Cooper Place' occurs 0 times
  in the full Canadian Register list for
  Vancouver and no Vancouver Heritage
  Foundation Site Finder page exists for
  306 E Cordova — the building stands in no
  heritage register. THE NEIGHBOUR TRAP,
  NAMED: the heritage building on this
  corner is St. Luke's Home, 309 East
  Cordova Street — across the street on the
  north side, its facade and roof protected
  under the City's Heritage By-law Schedule
  B — named, not drawn; the addition's
  'complement St. Lukes Home' approval
  condition refers to it. PHOTOGRAPH: the
  Wikimedia Commons holds NO photograph of
  this building (a 350 m geosearch around
  the polygon and a title search both
  returned neighbours only — Tweedale
  Block, Afton Hotel, Rickshaw Theatre,
  Hotel Empress, others); the facade
  grounds in the operator's own exterior
  photograph (the operator page's only
  Cooper Place exterior image, content-proven
  against the documented facts — five
  storeys, the Cordova × Gore corner with
  its signal, the assisted-living
  courtyard): sage-green stucco, ground-floor
  podium carrying a sloped glass skylight
  band under a rust-red metal frieze with a
  circle motif, a rust-red circle-motif
  courtyard gate at the Gore (west) end,
  tall white-framed multi-pane grid
  windows, a dark red door, a louvred vent,
  four upper floors of paired white sashes;
  the photograph's east end is tree-occluded
  and frame-cut, so the full bay count of
  the north elevation is not legible from
  the single photograph and the portrait
  deals a regular rhythm, disclosed as
  judgement (the ART-072 pattern).
  ELEVATION: the East Cordova (north,
  address) elevation in map orientation.
  SIGN AUDIT: NO lettering portrayed — no
  facade lettering appears anywhere in the
  operator's photograph (no name sign, no
  address numerals, no plaque); the small
  paper notice inside one ground-floor
  window is changeable dressing, never
  transcribed (the ART-072/083 rule);
  street signs and the traffic signal in
  the photograph are street furniture, not
  the building, and none is drawn. MASTERS:
  master-a ACCEPTED (five storeys as
  documented — podium ground floor with the
  gate at the west end, red door, two grid
  windows, louvre; sloped skylight band;
  rust-red circle frieze; four upper floors
  of sage-green stucco with thin string
  lines and eight white-framed sash windows
  per floor under a plain parapet; exactly
  one lit window — the easternmost paired
  unit of the third upper floor, BOTH
  sashes lit, isolated on its strict
  measured band (median (233,151,86)) and
  asserted pre/post build by exact mask
  equality through the index maps) with
  four disclosed defects (the circle frieze
  dealt above the skylight slope where the
  photograph shows it at the slope's eave,
  below the glass; the louvred vent dealt
  at the east end where the photograph
  shows it between the gate and the door at
  the west end; a blank attic band above
  the top floor and the west notch's dormer
  cheeks not dealt; two grid windows east
  of the door where the photograph's tree
  cover leaves the full count judged, not
  counted); master-b REJECTED (six storeys
  against the documented five — OSM, the
  operator and VCH all agree on five);
  master-c REJECTED (four storeys, two lit
  windows, vertical panel divisions the
  photograph does not show). BUILD: native
  pixels only, zero resampling, composite
  2280×2468 (PNG sha256 0b56b199…),
  installed by the chunked-append writer,
  readback verified; content 1260×1566 by
  the painted-fraction rule; columns grown
  1260→2280 and rows grown 1566→2468, both
  by block-proportional lowest-detail
  repeats within eight blocks, every source
  column and row at most twice. PROOF:
  suite 21/21; ART-021..092 + WO34
  superseded in place and green (supersede
  run once with 300 counted
  substitutions/insertions, grep-verified;
  WO34 registry 80 footprints); boot test
  OK. Boundary: TEST-VERIFIED at the data
  level (headless import only, the family
  standard). The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy. Next:
  Chinese Cultural Centre - East Wing (way
  867181096) — ART-094, in flight, not
  booked here.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 40): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 41 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 40 —
  ART-094 (Chinese Cultural Centre - East
  Wing), noted in flight at pass 40 and
  landed as 5827e3c. The entry below was
  verified against its receipt on disk
  (wsign verify OK), the receipt's presence
  inside its named commit, and the committed
  receipt blob's sha256 matching the signed
  file (ef275267… on both sides), before
  writing — the pass 7 standard, held at
  passes 8 through 40. ALSO RECORDED IN THIS
  PASS: the ORDERING question ART-094's lane
  flagged on its receipt — Merchants Bank
  (way 299753768, 275.0 m) stands nearer than
  Bodega Studios (way 136251330, 276.3 m) and
  remains unbuilt, and no record in the repo
  states a reason for passing it over;
  ART-095 has been dispatched AS Merchants
  Bank with the duplicate/exclusion check
  built into its brief, and Bodega Studios
  follows it. ART-095 (Merchants Bank, way
  299753768) is IN FLIGHT at the time of
  this pass and is NOT booked. Boundaries
  stand as the receipt states them: no entry
  below promotes a boundary its receipt did
  not.
- RFC004 ART-094 — CHINESE CULTURAL CENTRE
  - EAST WING BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-094.md, commit
  5827e3c): the seventy-fourth advance of
  the RFC-004 art slice, dressed 78 of 353
  named polygons. IDENTITY PROVEN FROM THE
  WAY'S OWN EVIDENCE BEFORE ANY PHOTOGRAPH
  WAS TRUSTED: shipped geometry (way
  867181096, name 'Chinese Cultural Centre
  - East Wing', 274.6 m from the anchor);
  OSM way read live (555 Columbia Street,
  building:levels 3, start_date 1980,
  architect James K. M. Cheng, roof:colour
  #5f7b81, wikidata Q28224474). THE WING
  TRAP SETTLED BY GEOGRAPHY, NOT THE NAME:
  only two CCC polygons exist in the
  geometry and both share wikidata
  Q28224474, so name and wikidata settle
  nothing — this way is the easternmost
  building of the block, fronting Columbia
  Street; the main way 298855110 ('Chinese
  Cultural Centre', 50 East Pender Street)
  is the west/central block, a different
  building, and a Flickr photograph of its
  Pender facade (flat concrete parapet sign,
  red balcony railings, stone lions, no tile
  roof) was rejected as evidence for this
  way. IDENTITY SEALED BY THE BUILDING'S OWN
  SIGN PANEL, read glyph-by-glyph from a
  native-resolution crop of its photograph:
  中華文化中心 / CHINESE CULTURAL CENTRE /
  EAST WING / S. K. LEE ACADEMY 李樹培書院
  (the panel itself names this building the
  East Wing; the academy line corroborated
  by the CCC's own banner in a second
  photograph). FACADE GROUNDING: the Commons
  photograph of the building itself
  ('Chinese Cultural Centre - Chinese
  Canadian Military Museum.jpg', William
  Chen 2016, the image Wikipedia carries for
  555 Columbia), judged against the proof
  and agreeing in every testable particular:
  three storeys as tagged; double-eave
  green-glazed-tile hip roof with chiwen
  ridge ornaments; clerestory band of
  red-brown framed sashes alternating with
  dark lattice screens; lower tile eave over
  a colonnade band of blank grey brick
  panels with cream tile borders between
  massive round concrete columns; sign panel
  in the centre bay; ground floor of
  storefronts with circular-lattice
  transoms; the museum entrance in the
  centre bay under the panel. ELEVATION: the
  Columbia (east, address) elevation in
  portrait composition (the footprint is
  long north–south, so the draw rect is
  tall); as photographed from Columbia
  looking west, the Pender (north) end
  stands at the portrait's right.
  ATTRIBUTION CONFLICT DISCLOSED, NOT
  SETTLED: OSM tags Cheng 1980; the
  documentary record gives the complex built
  1981–86 to Cheng's competition-winning
  design AND a Museum and Archives building
  added in 1998 to Joe Wai's Ming-inspired
  design at this same address (1999 City of
  Vancouver Heritage Award of Recognition) —
  the portrait grounds in the photographed
  facade and its own EAST WING sign and does
  not settle which campaign built the
  photographed fabric. HERITAGE: no Canadian
  Register entry ('Chinese Cultural' occurs
  0 times in the full Canadian Register list
  for Vancouver); the building stands in the
  Chinatown Historic Area (HA-1), and
  Vancouver's Chinatown was designated a
  National Historic Site of Canada in 2011.
  SIGN AUDIT: the centre panel's raised
  black lettering IS portrayed — permanent
  facade lettering, legible in the
  building's own photograph and
  glyph-verified in the accepted master on
  every line, no character invented or
  approximated, no stencil needed; the
  ground-floor tenant signs (Quon On World
  Travel and neighbours) are changeable
  dressing, never transcribed; the
  door-glass numbers (555 on this building,
  559 on the neighbouring shop) are
  recorded, not transcribed (the ART-083
  rule). MASTERS: master-b ACCEPTED
  (1280×1920, sha256 05e936e9…) — the only
  master glyph-correct on every sign line
  (all six characters of 中華文化中心,
  CHINESE CULTURAL CENTRE, EAST WING,
  S. K. LEE ACADEMY and all five characters
  of 李樹培書院, verified character-by-
  character against the photograph's panel),
  the clerestory's alternation as
  photographed, the centre museum entrance
  the one lit unit — with disclosed defects
  (five bays dealt against the photograph's
  seven, the facade full-bleed with its end
  bays and roof hips cropped at the frame
  edges, clerestory sashes dealt frosted-
  pale, small wall lights dealt on the
  panel-band columns the photograph does not
  show, the panel band's flanking panels
  dealt wider than the photograph's);
  master-a REJECTED (its third character is
  大 in place of 文 — the building's own name
  misdrawn); master-c REJECTED (clerestory
  dealt as a near-uniform dark lattice band
  against the photograph's alternating pale
  sashes, flanking panels plain pale slabs
  without the photograph's grey brick,
  academy line not glyph-verified at audit
  resolution). BUILD: native pixels only,
  zero resampling, composite 1341×2396 (PNG
  sha256 41fa12a1…), installed by the
  chunked-append writer, readback verified;
  content 1280×1680 by the painted-fraction
  rule (the master's plum-dark sky counts as
  painted under the rule; the near-black
  forecourt band below the building does
  not — disclosed); columns grown 1280→1341
  and rows grown 1680→2396 by block-
  proportional lowest-detail repeats within
  eight blocks, every source column and row
  at most twice; exactly one lit window
  ships — the centre museum entrance, doors
  and circular transom lit — isolated on its
  strict measured band (1,986 master px, ALL
  inside the entrance glass) and asserted
  pre/post build by exact mask equality
  through the index maps (2,102 px as
  shipped). PROOF: suite 22/22; ART-021..093
  + WO34 superseded in place and green
  (supersede run once with 304 counted
  substitutions/insertions, grep-verified;
  WO34 332/332, registry 81 footprints);
  boot test OK. Boundary: TEST-VERIFIED at
  the data level (headless import only, the
  family standard). The portrait is NOT in
  the live v15 bundle (which carries through
  ART-072); it rides the next deploy.
  FLAGGED ON THE RECEIPT, NOT RESOLVED BY
  THAT LANE: Merchants Bank (way 299753768,
  275.0 m) stands nearer than Bodega Studios
  (276.3 m) and remains unbuilt, passed over
  by the chain without a recorded reason —
  see the pass 41 scope note above; ART-095
  has been dispatched as Merchants Bank.
  Next: Bodega Studios (way 136251330),
  after Merchants Bank.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 41): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 42 SCOPE NOTE
  2026-11-25: this pass records the
  completion landed since closure pass 41 —
  ART-095 (Merchants Bank), noted in flight
  at pass 41 and landed as 1bc0d15. The
  entry below was verified against its
  receipt on disk, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256 matching
  the file on disk (9d8ed48f… on both
  sides) — three of the four legs of the
  pass 7 standard, held at passes 8
  through 41. THE FOURTH LEG FAILED, AND
  THE ENTRY IS BOOKED AT ITS TRUE STATE,
  NOT AS A VERIFIED BOOKING: the receipt's
  detached signature
  (receipts/RFC004-ART-095.md.sig) is a
  0-byte file, wsign verify fails on it
  (bad format), no entry for the receipt
  exists in the wsign manifest, and no
  .sig for the receipt was committed in
  1bc0d15; the asset's and the suite's
  .sig files are likewise 0-byte and fail
  verify the same way — EPERM casualties
  of the episode the lane itself
  disclosed. Of the lane's four
  deliverables, only client/js/
  building-art.js carries a valid
  signature (manifest 2026-11-25T11:14:19Z,
  verify OK). REPAIR OWED, flagged here
  and NOT performed by this pass: re-sign
  receipts/RFC004-ART-095.md,
  client/assets/buildings/
  merchants-bank.png and
  tools/rfc004_art095_test.mjs, and commit
  the three .sig files; until then
  ART-095 stands in this queue as LANDED
  with its signature leg FAILED. ART-096
  (Bodega Studios, way 136251330) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-095 — MERCHANTS BANK BESPOKE
  ART 2026-11-25 (receipts/
  RFC004-ART-095.md, commit 1bc0d15): the
  seventy-fifth advance of the RFC-004 art
  slice, dressed 79 of 353 named polygons.
  BOOKING STATE (see the pass 42 scope
  note): LANDED, with the receipt's wsign
  leg FAILED — the receipt, asset and
  suite signatures are 0-byte EPERM
  casualties and do not verify; only the
  building-art.js registry signature
  verifies. This entry records the work at
  its true state and does not promote it
  to a verified booking. THE ORDERING FLAG
  FROM ART-094 IS RESOLVED FROM EVIDENCE:
  way 299753768 is a distinct named
  polygon in the shipped geometry (bounds
  759.97 × 657.60 px, centre (153826.06,
  137960.92), 275.0 m from the anchor),
  the only 'Merchants Bank' name in the
  geometry, absent from BUILDING_ART
  before this advance, overlapping no
  dressed way, its nearest named
  neighbours distinct buildings (North
  Star Hotel, way 299753771; Beacon Hotel,
  way 299753772) — not a duplicate, not a
  second polygon for a neighbour's
  structure: a genuine unbuilt building
  passed over without a recorded reason,
  now dressed. IDENTITY PROVEN BEFORE ANY
  MASTER WAS TRUSTED: live OSM way (1 West
  Hastings Street, building:levels 3,
  building:material stone, Beaux Arts,
  start_date 1913, heritage link) +
  Canadian Register id 1518 read in full:
  Somervell & Putnam's 1913 three-storey
  stone 'temple bank' for the Merchants
  Bank of Canada (other name Bank of
  Montreal — the Merchants Bank of Canada
  merged into BMO in 1922; both names true
  at different times), on the north side
  of West Hastings at Carrall, its facade
  angled for the CPR spur line;
  character-defining elements: five bays
  along the Carrall facade, one bay on
  Hastings, a curving corner entranceway
  bay, eight near-Corinthian pilasters, a
  festooned frieze and cornice, granite
  base, carved sandstone, ornamental cast
  iron lamp standards between the window
  recesses on the Carrall facade; the
  steel frame was built to carry 4–7 more
  floors, never added. The City register's
  369 Carrall Street listing is the same
  building by its Carrall address,
  disclosed, not a second bank. PHOTO
  TRAP: the Register page's own images
  depict other, taller buildings (the same
  other-places set ART-091 rejected) and
  were rejected, the ART-091/092 pattern;
  the facade grounds in the building's own
  photograph — Commons 'Merchants Bank of
  Canada, Vancouver.png' (April 1918, from
  Construction journal, sha256 b5ea505e…),
  agreeing in every testable particular
  (the Commons 'designed in 1915' caption
  discrepancy is noted on the receipt; the
  Register's 1913 governs). DRAWN: the
  angled Carrall Street (park-facing)
  five-bay elevation; in map orientation
  the NE end stands at the portrait's
  right. SIGN AUDIT: NO lettering
  portrayed — the carved frieze THE
  MERCHANTS BANK OF CANADA stands on the
  undrawn corner/Hastings face, recorded
  on the receipt, not transcribed.
  MASTERS: master C ACCEPTED (five bays,
  full-height pilasters, the most faithful
  ground floor, exactly one lit window —
  the fifth bay's lower pair, both sashes)
  WITH A DISCLOSED BAND DELETION (master
  rows 344–543, the extra short window row
  plus the spandrel band beneath it,
  removed to reach the documented two
  upper floors); master B REJECTED (seven
  bays against the documented five, two
  lit units); master A PASSED OVER (its
  doubled ornate bands read as four
  storeys). BUILD: native pixels only,
  zero resampling, asset 1520×1367 (PNG
  sha256 eecefb6b…), installed by the
  chunked-append writer, readback
  verified; content box 1188×1592 by the
  painted-fraction rule with the paint
  threshold disclosed (channel-sum > 110 —
  the near-black plum background sums
  61–64, so the family s>60 threshold
  would have swallowed it); band-deleted
  to 1392 rows, columns grown 1188→1520 by
  block-proportional lowest-detail repeat,
  rows shed 1392→1367 by lowest-detail
  drop; exactly one lit window ships,
  isolated on the family band (10,782 px)
  and asserted pre/post build by exact
  mask equality through both index maps.
  PROOF (as recorded on the receipt;
  the suite was also re-run by this pass
  at HEAD and is still green): suite
  20/20; supersede run once with counted
  assertions (74 suites 78→79, exactly 10
  ART-095 History blocks in 021–030, WO34
  81→82, registry 82 footprints) — THE
  CHAIN'S ONE COUNT-ONLY SUPERSEDE,
  disclosed: the null example did NOT move
  and stays Bodega Studios, because
  Merchants Bank was never the null
  example; full sweep ART-021..095 + WO34
  336/336 green; boot test OK. THE LANE'S
  TWO OPERATIONAL DISCLOSURES, carried
  from its handoff and spot-verified by
  this pass against the ledger: (1) the
  ART-095 ledger append landed twice
  during the EPERM episode (seqs 19526
  and 19527, identical content and the
  same entry id — the first append
  reached the file but its id-index step
  reported a disk I/O error, so it was
  retried); counted ONCE here, with the
  corrective note ledgered (id
  e9c2903a243c26e4, seq 19550); (2) a full
  EPERM episode mid-lane failed exec-level
  new-file writes estate-wide for ~30
  minutes (disk had 111G free throughout)
  and the commit landed via the sanctioned
  wait-loop — the same episode that left
  the three 0-byte .sig files named in
  the scope note. Boundary: TEST-VERIFIED
  at the data level (the receipt's own
  proof, headless suites — the family
  standard), subject to the failed
  signature leg above. The portrait is NOT
  in the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Bodega Studios (way
  136251330), ART-096, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 42): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 43 SCOPE NOTE
  2026-11-25: this pass records the two
  completions landed since closure pass
  42 — the ART-095 SIGNATURE REPAIR
  (0d49d2a), which discharges the repair
  owed flagged at pass 42, and ART-096
  (Bodega Studios), noted in flight at
  pass 42 and landed as a18868f. Both
  entries below were verified the
  established way: receipt on disk, wsign
  verify, the receipt's presence inside
  its named commit, and the committed
  receipt blob's sha256 matching the
  signed file. For the repair this pass
  additionally re-ran wsign verify
  independently on all three re-signed
  files and confirmed their manifest
  entries by filename and by artifact
  sha256; the one signature that does not
  verify against the CURRENT file — the
  art095 suite's — is disclosed in full
  in the repair entry below, not smoothed
  over: the repair signed the suite's
  1bc0d15 bytes, and ART-096's in-place
  supersede then rewrote the suite, as
  every advance rewrites every prior
  suite. ART-095's pass 42 entry is NOT
  rewritten; this pass amends its
  recorded state by reference in the
  repair entry. ART-097 (St. James', way
  297829054) is IN FLIGHT at the time of
  this pass and is NOT booked.
  Boundaries stand as the receipts state
  them: no entry below promotes a
  boundary its receipt did not.
- RFC004 ART-095 — SIGNATURE REPAIR
  2026-11-25 (receipts/
  RFC004-ART-095-SIG-REPAIR.md, commit
  0d49d2a): the repair owed flagged at
  closure pass 42 is PERFORMED AND
  VERIFIED, and ART-095's booking —
  recorded at pass 42 as LANDED with its
  signature leg FAILED — is amended by
  reference here: THE SIGNATURE LEG IS
  REPAIRED, and ART-095 now stands as a
  fully verified booking at its pass 42
  boundary (TEST-VERIFIED at the data
  level; the portrait rides the next
  deploy). The repair note itself passes
  all four legs: on disk, wsign verify
  OK, present inside 0d49d2a (committed
  there with its .sig and the three
  re-signed .sig files — 5 paths in the
  commit), and its committed blob sha256
  (8b7f959e…) matches the signed file.
  BYTE-IDENTITY, re-proven independently
  by this pass: the signed bytes of all
  three re-signed files equal their
  committed blobs at 1bc0d15 — the
  receipt sha256 9d8ed48f…, the asset
  (client/assets/buildings/
  merchants-bank.png) eecefb6b…, the
  suite (tools/rfc004_art095_test.mjs)
  9b47f139… — matching the repair note's
  table exactly; the repair modified no
  file's content. MANIFEST: entries
  present for all three files by
  filename AND by artifact sha256 (one
  each), each recording the repair and
  that the signed bytes are the committed
  bytes of 1bc0d15. WSIGN VERIFY, re-run
  independently by this pass: the receipt
  verifies OK against its current file;
  the asset verifies OK against its
  current file; the suite's signature
  verifies OK against the bytes it signed
  (proven on a scratch copy of the
  1bc0d15 blob) — and does NOT verify
  against the suite's current bytes
  (sha256 b9c2d609…), because ART-096's
  landing (a18868f) superseded the suite
  in place after the repair: the diff is
  exactly the family's standing supersede
  (the dressed-count check 79 → 80 and
  the null example moved from Bodega
  Studios to St. James', way 297829054),
  and the current bytes are
  byte-identical to the a18868f blob.
  That is the chain's normal mechanism —
  every advance rewrites every prior
  suite, so no prior suite's detached
  signature survives the next advance —
  disclosed here so the record is exact:
  the repair closed the pass 42 failure,
  and the suite signature's currency is
  bounded by the supersede, as it is for
  every dressed building's suite. With
  the registry signature from the
  original lane (verified at pass 42),
  all four ART-095 deliverables carry
  valid, manifest-backed signatures over
  the bytes the repair signed.
- RFC004 ART-096 — BODEGA STUDIOS BESPOKE
  ART 2026-11-25 (receipts/
  RFC004-ART-096.md, commit a18868f): the
  seventy-sixth advance of the RFC-004
  art slice, dressed 80 of 353 named
  polygons. BOOKING VERIFIED on all four
  legs by this pass: receipt on disk,
  wsign verify OK, present inside
  a18868f, committed blob sha256
  40adad4c… matching the signed file.
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED: way 136251330 is the Bodega
  Hotel, 229 Carrall Street (OSM alt_name
  'Bodega Hotel and Saloon', roof:colour
  #cfcdce), on the west side of Carrall
  with its north side on Trounce (Blood)
  Alley + Canadian Register id 2514 read
  in full: Bodega Hotel (other names
  Fraser Hotel, Bodega Hotel and Saloon),
  formally recognized 2003/01/14,
  construction 1900, architect John
  Wesley Mallory, owner John Badcock
  Lovell, DhRs-108; a three-storey
  Romanesque Revival masonry hotel
  replacing the wood-frame Bodega Hotel
  built on the site in 1886 after the
  Great Fire; character-defining: a
  four-bay front facade with central
  entry, fenestration in sets of three
  windows a bay (rectangular second
  floor, round-arched third floor with
  running dentil detailing, returning
  onto the alley facade), the brick front
  facade now parged, round cast-iron
  ground-floor columns. The Vancouver
  Heritage Register lists the same range,
  225-233 Carrall Street, class M, HA.
  TRAPS DISCLOSED: 'Bodega Studios' is
  the current strata name (LMS738,
  converted 1992 to 12 live-work units) —
  not a film studio; realty's 'built
  1889' contradicts the Register's 1900
  and is not carried; Register 225 and
  OSM 229 are the two ends of one listed
  range. PHOTOGRAPHS: Commons Bodega
  Hotel 02.JPG and 01.JPG — the
  building's own photographs, agreeing in
  every testable particular; the
  photographer's editorial caption on 01
  was noted and set aside — the Register
  itself records the parging. SIGN AUDIT:
  the fascia sign BODEGA STUDIOS 229 over
  the central entry IS portrayed —
  permanent fascia lettering of the
  building's current name, legible
  letter-by-letter in 02.JPG and
  glyph-verified in the master; disclosed
  as the strata-era (post-1992) sign, not
  1900 fabric, the ART-083 pattern.
  Door-glass numbers and tenant text
  recorded, not transcribed; the interior
  'Bodega Hotel' mosaic floor inset is
  interior fabric, not portrayed.
  MASTERS: master C ACCEPTED with a
  DISCLOSED BAND DELETION (its extra
  lower rectangular floor removed to
  reach the documented three storeys)
  and further disclosed defects; masters
  A and B REJECTED. THE DISCLOSED
  SUPERSEDE INCIDENT, carried from the
  receipt: the null-label move first
  inserted an unescaped apostrophe (St.
  James') into the single-quoted check
  strings of 74 suites, breaking their
  syntax; repaired by escaping it in
  exactly those 74 files with counted
  assertions, after which the full sweep
  re-ran green — ART-021..096 all green,
  WO34 340/340, boot OK. PROOF (as
  recorded on the receipt): suite 20/20;
  supersede run once with counted
  assertions (75 suites 79 → 80, null
  example moved to St. James', History
  blocks in 021-030, WO34 registry 82 →
  83 footprints); asset 1141×1771, PNG
  sha256 30b67461…, installed by the
  chunked-append writer, readback
  verified. Boundary: TEST-VERIFIED at
  the data level (the receipt's own
  proof, headless suites — the family
  standard). The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: St. James' (way 297829054),
  ART-097, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 43): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 44 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  43 — ART-097 (St. James'), noted in
  flight at pass 43 and landed as
  10feda9. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-098
  (Chinese Cultural Centre — the main
  block at 50 E Pender, way 298855110)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipts state them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-097 — ST. JAMES' BESPOKE
  ART 2026-11-25 (receipts/
  RFC004-ART-097.md, commit 10feda9): the
  seventy-seventh advance of the RFC-004
  art slice, dressed 81 of 353 named
  polygons. BOOKING VERIFIED on all four
  legs by this pass: receipt on disk,
  wsign verify OK, present inside
  10feda9 (with its 152-byte .sig), and
  the committed receipt blob sha256
  58964e86… matching the signed file.
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED: way 297829054 is St. James'
  Anglican Church, 303 East Cordova
  Street, at the NE corner of E Cordova
  × Gore — live OSM: building=church,
  amenity=place_of_worship,
  denomination=anglican, wikidata
  Q7588434, and the church's published
  coordinates fall inside the way.
  Wikipedia read in full: the parish's
  third and present building, designed
  by Adrian Gilbert Scott with Sharp
  and Thompson as associate architects,
  built 1935–1937, consecrated 1938; a
  Greek cross plan — Art Deco, Byzantine
  Revival, Gothic Revival, Romanesque
  Revival — with reinforced concrete
  walls and slate roofs. Municipally
  designated (Vancouver
  designated-buildings list, Heritage
  By-law 4837). HERITAGE NEGATIVE
  DISCLOSED: no Canadian Register entry
  — 'Anglican' occurs 0 times in the
  full CRHP Vancouver list and its only
  'James' hit is Fort St. James. TRAPS
  AVOIDED: Saint James Place (way
  1356080984) is a different, newer
  building; the parish hall (230 Gore)
  and the clergy house are separate
  structures not in this way; historic
  directories split 301 (church) / 303
  (clergy house) against the parish's
  current 303 for the church —
  disclosed; a masonry blog's 'brick +
  copper roof' claim contradicts the
  documented concrete and slate and the
  photograph — rejected. No storey
  count exists in OSM or any register —
  stated plainly on the receipt; the
  massing follows the photograph.
  PHOTOGRAPH: Commons 'St James Anglican
  Church.jpg' (Bobanny, April 2007,
  sha256 4826577c…) — the image Wikipedia
  carries, agreeing in every testable
  particular. Drawn: the Cordova
  (south, address) entrance front in
  the photograph's own corner
  composition (the ART-095 angled
  precedent), the Gore (west) arm at the
  portrait's left. SIGN AUDIT: the
  frieze lettering ST. JAMES' ANGLICAN
  CHURCH over the entrance IS portrayed
  — permanent facade lettering, legible
  letter-by-letter in the photograph
  and glyph-verified at
  native-resolution crops in the
  accepted master, the apostrophe after
  JAMES present and correct; no stencil
  needed. Parish notice boards recorded,
  not transcribed. MASTERS — FOUR
  generated, one over the family's
  usual three, because the first three
  all failed on measure, not taste:
  master A REJECTED (two neighbouring
  houses in frame; content height 1115
  → 2.35× growth, over the ≤2× bound;
  41 amber px), master B REJECTED (sign
  glyph-perfect, but two full
  neighbouring houses in frame and ZERO
  lit pixels on the church; content
  height 1263 → 2.07×), master C
  REJECTED (content 1368×1003 breaks
  the bound on both axes; no lit
  pixel), master D ACCEPTED (1600×1600,
  sha256 d7334776…: the church alone
  fills the frame, the sign
  glyph-correct, exactly one lit window
  in the strict measure — 5,440 band
  px, all inside the right wing's
  right-hand warm lancet, median
  (225,136,68)). DISCLOSED BOX
  EXTENSION (a new remedy, named on the
  receipt): master D's painted-rule
  content box measured 1498 columns —
  six short of the 1504 the ≤2× growth
  bound requires — and no threshold
  widens it (the outside columns are
  pure background, fraction 0.000); the
  box was extended by three columns of
  the master's own background on each
  side, so every shipped pixel remains
  a master pixel, zero resampling, and
  the growth bound holds. Further
  disclosed defects: the lancet beside
  the lit one is dealt warm but paler
  (0 band px, the ART-096 pattern); low
  fragments of the neighbouring houses
  stand at both bottom corners as dealt;
  the finial's cross stands above the
  content box's top edge and does not
  ship; the porch is dealt centred, as
  the corner photograph shows it.
  SIGNATURES VERIFIED FOR REAL (the
  ART-095 lesson applied): receipt,
  asset, suite and registry all
  wsign-signed (key d452a6b7bdefd1ac);
  op=verify OK on each, manifest
  entries confirmed by artifact sha256,
  the .sig files 152 bytes (not the
  0-byte EPERM casualties of ART-095),
  the four .sig files committed inside
  10feda9, and the committed blobs
  byte-identical to the signed worktree
  files. PROOF (as recorded on the
  receipt): suite 20/20; supersede run
  once with counted assertions (76
  suites 80 → 81, null example moved to
  Chinese Cultural Centre, way
  298855110, History blocks in 021-030,
  WO34 registry 83 → 84 footprints)
  with ONE DISCLOSED REPAIR — the WO34
  replacement dropped the closing
  apostrophe of 'St. James'' leaving
  the string unterminated (SyntaxError
  at load); repaired in exactly that
  one line with a counted assertion,
  WO34 re-ran green 344/344; full sweep
  ART-021..097 green, boot OK,
  re-confirmed at HEAD after the
  commit; native-pixel build, content
  1504×1405, columns grown 1504 →
  3007, rows grown 1405 → 2620, lit
  mask exact-equality through both
  index maps (5,440 pre → 19,844
  shipped); asset 3007×2620, PNG sha256
  d1fba8c8…, installed by the
  chunked-append writer, readback
  verified. Boundary: TEST-VERIFIED at
  the data level (the receipt's own
  proof, headless suites — the family
  standard). The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Chinese Cultural Centre (way
  298855110), ART-098, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 44): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 45 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  44 — ART-098 (Chinese Cultural Centre,
  main block), noted in flight at pass
  44 and landed as 211b528. The entry
  below was verified the established
  way: receipt on disk, wsign verify,
  the receipt's presence inside its
  named commit, and the committed
  receipt blob's sha256 matching the
  signed file. ART-099 (North Star
  Hotel, way 299753771) is IN FLIGHT at
  the time of this pass and is NOT
  booked. Boundaries stand as the
  receipts state them: no entry below
  promotes a boundary its receipt did
  not. SHARED-INDEX OBSERVATION
  (recorded here as a warning, NOT
  repaired by this pass): ART-098's
  lane flagged that the repo's shared
  real index holds staged deletions
  (`D `) on other lanes' paths, and this
  pass independently observed 17 staged
  deletions in the real index at pass
  time: client/assets/buildings/
  chinatown-manor-iii.png, client/
  assets/buildings/chinese-cultural-
  centre.png and its .sig, client/
  assets/buildings/cooper-place.png,
  client/assets/buildings/sun-ah-
  hotel.png, client/assets/buildings/
  the-view.png, client/assets/buildings/
  west-hotel.png, receipts/PLAYTEST-HUD-
  READABILITY.md, receipts/RFC004-ART-
  063.md, receipts/RFC004-ART-067.md,
  receipts/RFC004-ART-077.md, receipts/
  RFC004-ART-084.md, receipts/RFC004-
  ART-093.md, receipts/RFC004-ART-098.md
  and its .sig, and tools/
  rfc004_art098_test.mjs and its .sig.
  HEAD is untouched and every lane
  commits via temporary indexes, so
  nothing is lost; but any future lane
  committing FROM the real index would
  carry these deletions with it — the
  observation stands here so that lane
  is warned. This pass did NOT unstage
  or repair any of them: its repair
  scope is FACTORY-QUEUE.md and its
  .sig only, per fencing.
- RFC004 ART-098 — CHINESE CULTURAL
  CENTRE (MAIN BLOCK) BESPOKE ART
  2026-11-25 (receipts/RFC004-ART-098.md,
  commit 211b528): the seventy-eighth
  advance of the RFC-004 art slice,
  dressed 82 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (14,840
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 211b528, and the
  committed receipt blob sha256
  dba4ba5e… matching the signed file.
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED: way 298855110 is the MAIN
  Chinese Cultural Centre building, 50
  East Pender Street — live OSM:
  amenity=community_centre, wikidata
  Q28224474, its nodes spanning Carrall
  → Columbia on the Pender frontage, the
  west/central main block. It is NOT
  ART-094's East Wing (way 867181096,
  555 Columbia Street), which ART-094's
  receipt proved a distinct building
  sharing the same wikidata item; the
  two portraits ground in different
  evidence. This way carries NO
  architect, date or levels tags of its
  own. DOCUMENTARY RECORD: the
  organisation founded 1973; the 1978
  competition won by James K. M. Cheng;
  the complex opened September 14, 1980
  (the building's own plaque); the Lam
  Auditorium 1986; Joe Wai's 1998
  building is the East Wing only.
  ATTRIBUTION RE-EXAMINED FOR THIS WAY
  SPECIFICALLY (not inherited from
  ART-094): Cheng rests on the
  documents, not on OSM tags; the date
  tension is disclosed, not settled —
  the plaque's 1980 against Parks
  Canada's '1981-86' bracket. HERITAGE
  NEGATIVES DISCLOSED: no Canadian
  Register entry ('Chinese Cultural'
  occurs 0 times in the full CRHP
  Vancouver list, grep-verified); no
  Vancouver Heritage Register entry
  found; the building's standing is as
  a named newer cultural resource of
  the Chinatown National Historic Site
  (2011), HA-1. No source states a
  storey count — stated plainly on the
  receipt; the photographed Pender
  elevation is two storeys and the
  massing follows the photograph.
  PHOTOGRAPH: Wikimedia '41552-Vancouver
  (36799644524).jpg' (sha256 23a55078…)
  — the very file ART-094 rejected for
  the East Wing because it depicts THIS
  building. SIGN AUDIT: BOTH signs ARE
  portrayed, each glyph-verified
  character-by-character at native
  crops — the parapet sign (three-
  diamond logo + 中華文化中心 in brushed
  silver over CHINESE CULTURAL CENTRE)
  and the entrance band (red calligraphy
  中華文化中心 + black CHINESE CULTURAL
  CENTRE); no stencil needed. The
  railing banner and gift-shop lettering
  are changeable dressing, recorded not
  transcribed; the door-glass '50' is
  recorded, not transcribed (the
  ART-083 rule). DISCLOSED BUILD REMEDY
  — THREE-PANEL JOIN (this build's
  remedy, named on the receipt): the
  5829×3426 asset's ≤2× growth bound
  needs content ≥2915×1713, and three
  whole-facade masters (1920×1104,
  2192×1152, 2048×1216) all fell short
  on both axes; the facade was
  therefore generated as three
  1280×1920 panels (west 833e2ec3…,
  middle edb0fb6b…, east 7d690fab…) and
  joined by integer vertical translation
  only — railing centroids measured
  (1112 / 1055 / 973), dy 0 / −57 / −139,
  common window 3840×1781 — native
  pixels only, zero resampling. The
  content box is 3840×1719 after the
  ART-097 remedy in row form (+8 of the
  joined master's own plum rows on a
  3840×1711 rule box); growth 1.518× /
  1.993×, every source line at most
  twice (asserted); the lit mask is
  exact through both index maps (3,697
  pre → 11,156 shipped, exactly one lit
  window). Rejected takes disclosed:
  master-a (two lit windows, an invented
  logo pylon), panel-m (the sign block
  dealt as a stepped pyramid, the logo
  twice), panel-m2 (correct but a
  shorter facade span). Dealt defects
  disclosed: the parapet and base lines
  step at the two seams (the panels
  dealt at slightly different vertical
  scales); plum shades differ slightly
  at the seams; and THREE lions ship
  where the building has two — the west
  panel's entrance lion plus the central
  passage pair. SIGNATURES VERIFIED FOR
  REAL (the ART-095 lesson applied):
  receipt, asset, suite and registry all
  wsign-signed (key d452a6b7bdefd1ac);
  op=verify OK on each, manifest entries
  present, the .sig files 152 bytes.
  PROOF (as recorded on the receipt):
  suite 21/21; supersede run once with
  counted assertions (77 suites 81 → 82,
  null example moved to North Star Hotel,
  way 299753771, History blocks in
  021-030, WO34 registry 84 → 85
  footprints) and grep-verified on every
  pattern, with ONE DISCLOSED INCIDENT:
  the first WO34 anchor missed the
  St. James' entry's escaped-apostrophe
  closing bytes (\'], per od), the
  suites had already landed with exact
  counts, and WO34 was applied separately
  with its own counted assertions — no
  file double-superseded; full sweep
  ART-021..098 + WO34 = 79/79 green,
  boot OK, re-confirmed at HEAD (098
  21/21, WO34 348/348, 021 15/15);
  native-pixel build, asset 5829×3426,
  PNG sha256 69b44d73…, installed by the
  chunked-append writer, readback
  verified; ledger entry a810a0340110a75b,
  grep-verified. Boundary: TEST-VERIFIED
  at the data level (the receipt's own
  proof, headless suites — the family
  standard). The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: North Star Hotel (way 299753771),
  ART-099, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 45): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
- FACTORY-QUEUE CLOSURE PASS 46 SCOPE NOTE
  2026-11-25: this pass records the two
  completions landed since closure pass
  45 — GIT INDEX HYGIENE (39511fa), the
  repair of the 17 staged deletions
  pass 45's scope note recorded, and
  ART-099 (North Star Hotel), noted in
  flight at pass 45 and landed as
  a9b5be5 by an audit-first completion
  lane after the original lane died
  silently. Each entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-100
  (Byrnes Block addition, way 136251341)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipts state them: no entry
  below promotes a boundary its receipt
  did not. The hygiene booking below
  DISCHARGES pass 45's shared-index
  observation: the 17 staged deletions
  are repaired, and the mechanism is
  now confirmed on the record — a
  temporary-index commit advances HEAD
  past the real index, orphaning every
  path in that commit as a staged
  deletion in the real index until it
  is unstaged; lanes close the loop
  with git restore --staged on exactly
  their own committed paths after
  committing (ART-099's completion lane
  did; this pass does the same for its
  two paths).
- GIT INDEX HYGIENE 2026-11-25
  (receipts/INDEX-HYGIENE-2026-11-25.md,
  commit 39511fa): the repair of the 17
  staged deletions recorded in closure
  pass 45's scope note. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (3,865 bytes, .sig 152 bytes),
  wsign verify OK, present inside
  39511fa, and the committed receipt
  blob sha256 13bc45d3… matching the
  signed file. THE REPAIR: at repair
  start the shared real index held
  exactly the 17 staged deletions
  (`D `) pass 45 named — no more, no
  fewer. Each of the 17 paths was
  verified present in the worktree and
  byte-identical to its HEAD blob
  (sha256 compared per path) BEFORE
  anything was unstaged; exceptions:
  none — no path missing, no bytes
  differing. Each path was then
  unstaged individually by explicit
  pathspec (git restore --staged) — no
  blanket restore, no reset/stash/
  clean/force. The repair was
  index-only: no file content created,
  modified or deleted, and HEAD was
  unchanged by it (8a1e43e before and
  after). Post-repair verification:
  zero staged deletions anywhere in
  the index, and the 17 paths produce
  no status lines at all (index ==
  HEAD == worktree for each). THE
  MECHANISM, CONFIRMED LIVE: the
  hygiene lane's own temporary-index
  commit of its note immediately
  reproduced the disease — its two new
  paths appeared as fresh staged
  deletions in the real index, because
  a temporary-index commit advances
  HEAD past the real index, orphaning
  every path in that commit until
  someone unstages them; the lane
  repaired its own two paths the same
  way, so the index ended clean. This
  is the recurring pattern's origin:
  every lane's temporary-index commit
  leaves its own paths as staged
  deletions in the shared real index
  for the next lane to find. STANDING
  WARNING, carried forward: the real
  index still holds other lanes'
  staged supersede edits, so future
  commits must keep using temporary
  indexes built from current HEAD, and
  each lane unstages exactly its own
  committed paths after committing.
  Ledger entry 22fcdf1cd359c180. This
  booking discharges pass 45's
  shared-index observation.
- RFC004 ART-099 — NORTH STAR HOTEL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-099.md, commit
  a9b5be5): the seventy-ninth advance
  of the RFC-004 art slice, dressed 83
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (11,650 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside a9b5be5, and the
  committed receipt blob sha256
  d72767bc… matching the signed file.
  COMPLETION-LANE PROVENANCE, stated
  plainly: the original ART-099 lane
  died silently at ~12:44Z (04:44 PST)
  with no report, after the build, the
  supersede, the suite and three of
  the four signatures had landed
  durably, but before the receipt was
  signed, the ledger entry appended or
  the commit made — the ART-086
  pattern. An audit-first completion
  lane then verified each piece
  individually against primary evidence
  — identity re-checked against live
  OSM, the Register page and the facade
  photograph; asset byte-identity
  (worktree == scratch build); registry
  entry; suite run; supersede audited
  as run completely and exactly once;
  the full sweep re-run — and every
  claim held: the completion lane
  corrected NOTHING, and supplied only
  the receipt signature (signed as-is,
  byte-for-byte as the original lane
  wrote it), ledger entry
  0085c002382857b4, and the commit; it
  also closed the index loop on its
  own 87 paths after committing (git
  restore --staged on exactly those
  paths — the hygiene mechanism).
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED: way 299753771 is the North
  Star Hotel, 5 West Hastings Street —
  live OSM: building:levels 4, material
  brick, architecture Victorian
  Italianate, wikidata Q17017015,
  heritage link to Canadian Register
  id 8616, read in full (5 West
  Hastings Street, formally recognized
  2003/01/14, DhRs-505; construction
  date not stated). Wikipedia read in
  full: four-storey red brick Victorian
  Italianate, completed at an
  unidentified date between the 1890s
  and 1904, possibly designed by George
  William Grant (the article's own
  hedge, carried as attributed); called
  'Drexel Rooms' from 1913 to the
  1980s, then North Star Hotel/Rooms
  SRO; closed 1999; squatted 2006;
  Solterra renovation application 2014.
  City council report RTS 10722 ('the
  Canadian North Star', 31 SRA rooms).
  NAME TRAPS AVOIDED: 'North Star
  Hotel' is the building's LATEST name,
  not its original; the Alchetron
  mirror's '8 West Hastings' rejected
  against OSM/Register/Wikipedia/City
  (all say 5); neighbours proven
  distinct (Merchants Bank way
  299753768, ART-095; Beacon Hotel way
  299753772). PHOTOGRAPH: the facade
  grounds in the building's own
  Commons photograph '5 West Hastings
  .jpg' (sha256 a1438408…) — four-
  storey red brick, the round-arched
  row with notched brick arch rings and
  stone panels below, the dark
  storefront with the '5 W.' door mark
  and a Colliers For Lease sign, the
  pale Merchants Bank at one side and
  the green-storefront 7 W Hastings
  neighbour at the other — agreeing
  with the record in every testable
  particular. Commons '7 West Hastings
  Vancouver.jpg' REJECTED: it depicts
  the west neighbour, not this building.
  DISCLOSED CONFLICT, left unresolved
  on the record: the Register's
  character-defining text places the
  semi-circular arches over the
  FOURTH-storey windows; the building's
  own photographs (2006 and 2022) show
  the round-arched row on the THIRD
  storey with rectangular windows on
  the fourth — the portrait follows the
  photographs, and the tension stands.
  SIGN AUDIT: NO lettering portrayed —
  neither photograph shows permanent
  facade lettering; the '5 W.' door
  mark, the '101-5W' grille text, the
  Colliers 'For Lease' sign and the
  2006 protest banners are recorded,
  not transcribed. MASTERS: A accepted
  (four storeys, four bays, exactly one
  lit window — the strict band isolates
  10,050 px, ALL inside the second
  floor's second window); B rejected on
  measure (its content height breaks
  the ≤2× growth bound); C rejected
  (over-tall triple-division arches,
  corbel-table dentil). Disclosed
  master-A defects: a full-width string
  band, pale lintel caps, uniform
  red-orange brick, a plain ground
  floor. BUILD: content 800×1509 grown
  to the asset 878×1677 (2× the draw
  rect) by block-proportional
  lowest-detail repeat — native pixels
  only, zero resampling; the lit mask
  is exact-equality pre/post (10,050
  px). Asset sha256 0c3bff72…,
  installed by the chunked-append
  writer with readback verify.
  SIGNATURES: the asset, suite and
  registry were signed by the original
  lane at 12:44Z and verified real by
  the completion lane (op=verify OK +
  manifest entries + 152-byte .sig
  files); the receipt was signed by
  the completion lane as-is. PROOF:
  suite 20/20; supersede run once with
  counted assertions (324 substitutions:
  78 suites 82 → 83, null example moved
  to Byrnes Block addition, way
  136251341, History blocks ×10 in
  021–030, WO34 registry 85 → 86) and
  grep-verified; full sweep
  ART-021..099 + WO34 green (80/80),
  boot OK, re-run by the completion
  lane. Boundary: TEST-VERIFIED at the
  data level. The portrait is NOT in
  the live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Byrnes Block addition
  (way 136251341), ART-100, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 46): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 47 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  46 — ART-100 (Byrnes Block addition),
  noted in flight at pass 46 and landed
  as 54ae844. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-101
  (Dunn Block, way 136251329) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-100 — BYRNES BLOCK ADDITION
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-100.md, commit
  54ae844): the eightieth advance of
  the RFC-004 art slice, dressed 84 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (14,294 bytes, .sig 152
  bytes), wsign verify OK, present
  inside 54ae844, and the committed
  receipt blob sha256 514a87da…
  matching the signed file. IDENTITY
  PROVEN BEFORE ANY MASTER WAS TRUSTED:
  way 136251341 is the 'Byrnes Block
  addition' — live OSM: building:
  levels 2, material brick, architecture
  Victorian Italianate, heritage link
  to Canadian Register id 2529; nodes
  lat 49.28303–49.28326. THE ADDITION/
  PARENT TRAP, resolved from the
  record: the live OSM parent way
  136251327 ('Byrnes Block'; alt_name
  Alhambra Hotel; architect Elmer H.
  Fisher; start_date 1887; 209 Carrall
  Street; wikidata Q102363511; the same
  heritage link to id 2529) spans lat
  49.28326–49.28349 — the two ways
  share the boundary at lat ≈ 49.28326,
  the addition directly SOUTH of the
  parent. Canadian Register id 2529
  read in full is ONE listing for block
  + addition ('Byrnes Block', 2 Water
  Street; other names Herman Block,
  Alhambra, Alhambra Hotel; formally
  recognized 2003/01/14, Heritage
  Designation, Vancouver Charter s.593;
  Fed/Prov/Terr identifier DhRs-220;
  architect Elmer Fisher): its
  Description reads 'a two storey,
  Victorian Italianate commercial brick
  building, with a later addition to
  the south located across a narrow
  passageway', and the grouping itself
  is character-defining. The listing's
  construction dates (1886/01/01 to
  1887/01/01) are the ORIGINAL block's,
  disclosed as such. THE ADDITION'S OWN
  DATE: the Register gives no separate
  date for the addition; the Heritage
  BC / Vancouver Heritage Foundation
  Gastown guide states the addition to
  the south was built in 1888, when the
  entire complex was renamed Byrnes
  Block after George Byrnes — the 1888
  date is carried as guide-sourced,
  NOT Register-stated. PCAD (id 12620)
  corroborates the complex (Alhambra
  Hotel / Herman Block, 2 Water
  Street, 1886–1887, 2 stories, Elmer
  H. Fisher, DhRs-220). FABRIC PROVEN
  FOR THIS WAY: the Carrall Street
  (east) elevation — two storeys of
  painted brick, SIX second-floor
  windows with pedimented hoods by the
  photograph, the bracketed projecting
  cornice, THREE chimneys over this
  segment, ground-floor storefronts —
  running from the narrow passageway
  at its north end (the Gaoler's Mews
  entrance, 209 Carrall, at the
  parent's south end) to Trounce Alley
  at its south end, where its plain
  common-brick south wall stands. The
  parent's chamfered corner, corner
  entry, arched corner pediment and
  Water Street frontage belong to way
  136251327 and were kept OUT of the
  portrait; nothing was borrowed
  across the boundary in either
  direction. NAME TRAPS AVOIDED: most
  photographs of 'the Byrnes Block'
  (the corner views, the pediment
  close-ups, the Maple Tree Square
  frontage) depict the PARENT; Commons
  'Byrnes.JPG' ('209 Carrall St')
  depicts the Gaoler's Mews entrance
  passageway at the parent's south
  end — used only as evidence for the
  passageway's position, never as
  facade evidence for this way.
  PHOTOGRAPH: the facade grounds in
  Commons 'Byrnes Block 3.jpg' (600×
  485, sha256 80bae6e1…, Xiaohai,
  2012-09-26, captioned 'S. E.
  corner') — the only photograph
  isolating this segment, taken from
  Carrall Street at Trounce Alley
  looking north-west; it agrees in
  every testable particular (two
  storeys; painted red brick; six
  second-floor windows with pedimented
  hoods and pale surrounds; bracketed
  projecting cornice with three red
  brick chimneys over this segment;
  plain south end wall of common red
  brick on Trounce Alley; ground floor
  of broad dark storefront glazing).
  Corroborated by the same
  photographer's 01–06 set and
  'Byrnes Block.jpg' (the parent from
  Maple Tree Square), photos 4/5 (the
  addition's plain Trounce Alley south
  wall, its 2-over-2 segmental-arch
  windows matching the Register's
  rear-facade text), and the Register's
  own 'East elevation' photograph.
  SIGN AUDIT: NO lettering portrayed —
  the addition's Carrall facade carries
  no permanent facade lettering in any
  photograph. The complex's one piece
  of permanent lettering, the raised
  '1887 BYRNES BLOCK' of the arched
  corner pediment, stands on the
  PARENT's chamfered corner (way
  136251327); it is recorded, NOT
  transcribed — not this way's fabric,
  and its 1887 date is the parent's,
  not the addition's. Tenant signage
  and the '209' numeral over the mews
  passageway beam recorded, not
  transcribed (the ART-083 rule).
  MASTERS — five generated: E ACCEPTED
  (1120×2240, sha256 30f612f6…): two
  storeys, six RECTANGULAR double-hung
  1-over-1 second-floor windows with
  pedimented hoods, bracketed
  projecting cornice, three chimneys,
  ground floor of three broad dark
  storefront panes, exactly one lit
  window (the fourth from the left —
  the strict band isolates 14,455 px,
  ALL inside that window). A REJECTED
  ON MEASURE (facade facts correct,
  but its content box 1677×1257 is
  wider than the 1485 px asset, and
  the build only grows by repeating
  lines — shrinking would be
  resampling). B REJECTED on facts
  (EIGHT second-floor windows and SIX
  chimneys against the photographed
  six and three). C REJECTED on facts
  (six windows dealt as over-tall
  arched-top openings with four-pane
  sashes against the documented
  rectangular 1-over-1 form). D
  REJECTED ON MEASURE plus band leak
  (content height 1801 exceeds the
  1778 px asset height; and its warm
  taupe trim itself passes the strict
  lit band, scattering 6,092 band
  pixels across the hoods and trim
  outside the one lit window, so the
  one-lit-window mask cannot be
  isolated on it). Disclosed master-E
  defects (no correction applied): the
  brick is dealt a brighter crimson
  than the complex's overcast 2012
  photographs; the three chimneys are
  dealt as plain uncapped stacks where
  the photographs show capped brick
  chimneys; the storefront bulkhead is
  dealt red where the photographed
  fit-out's base is dark; the six
  windows are dealt in a tight regular
  rhythm across a compressed frontage.
  BUILD: content box 1038×1325 by the
  painted-fraction rule, grown to the
  asset 1485×1778 (2× the draw rect) —
  columns 1.431×, rows 1.342×, by
  block-proportional repeat of the
  lowest-detail lines, every source
  line at most twice, native pixels
  only, zero resampling; the lit mask
  is exact-equality through the index
  maps (17,475 px as shipped). Asset
  sha256 06f22957…, installed by the
  chunked-append writer with readback
  verify. SIGNATURES VERIFIED FOR REAL
  by the lane: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), every .sig 152
  bytes, all four manifest entries
  confirmed by artifact sha256, and
  the committed blobs byte-identical
  to the signed files; the lane's 88
  committed paths were status-clean
  after its post-commit git restore
  --staged. PROOF: suite 20/20
  (audit recomputed: 353 named,
  exactly 84 dressed; null example
  superseded to Dunn Block, way
  136251329); supersede run ONCE with
  counted assertions (328 substitutions:
  suites 021–099 counts 83 → 84, null
  id 136251341 → 136251329 in all 79,
  null label → 'Dunn Block' in 78 —
  art021's label is the family's
  standing 'an unregistered building'
  exception and stayed, only its id
  moved; ART-100 History blocks in
  021–030 only; WO34 EXPECTED_NAMES
  gains the addition and its registry
  count moves 86 → 87) and
  grep-verified; full sweep
  ART-021..100 all green, WO34
  356/356, boot test OK, re-run green
  at HEAD post-commit. Ledger id
  1f986540c6c7b1d7. Boundary:
  TEST-VERIFIED at the data level.
  The portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Dunn Block (way 136251329),
  ART-101, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 47): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 48 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  47 — ART-101 (Dunn Block), noted in
  flight at pass 47 and landed as
  f67b6c1. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-102
  (May Wah Hotel, way 297618716) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-101 — DUNN BLOCK
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-101.md, commit
  f67b6c1): the eighty-first advance of
  the RFC-004 art slice, dressed 85 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (13,636 bytes, .sig 152
  bytes), wsign verify OK, present
  inside f67b6c1, and the committed
  receipt blob sha256 8420484f…
  matching the signed file. IDENTITY
  PROVEN BEFORE ANY MASTER WAS TRUSTED:
  way 136251329 is the Dunn Block MAIN
  block, 1 Alexander Street / 110
  Carrall Street — live OSM: building=
  office, building:levels 3, start_date
  1899, heritage link to Canadian
  Register id 2506. Register id 2506
  read in full (110 Carrall Street;
  other names Thomas Dunn Building /
  Thomas Dunn Warehouse / Boyd Burns &
  Co. Building; formally recognized
  2003/01/14; Fed/Prov/Terr identifier
  DhRs-90; construction 1899–1900,
  significant dates 1907–1908;
  architect Noble Stonestreet Hoffar;
  three storeys plus lower level and
  attic, masonry, NE corner of Maple
  Tree Square; built for Thomas Dunn
  as a hardware and ship chandlery
  warehouse, Union Steamship Company
  offices for decades; character-
  defining: patterned red brickwork,
  corbelled cornice, continuous granite
  sill and lintel courses, massive
  sandstone ground-floor columns,
  double-assembly 1-over-1 windows
  with transoms, semi-circular attic
  windows). THE SHARED-LISTING TRAP,
  disclosed (the ART-100 case):
  Register id 2506 treats main block +
  subsidiary block + the 1907-08 Parr
  & Fee ADDITION to the east as ONE
  listing; this way is the MAIN BLOCK
  only — proven by OSM (3 levels /
  1899 against the addition's four
  storeys), the address, and geography:
  the addition (four storeys,
  continuous ribbon windows, quintuple
  banks) stands east under the separate
  unnamed way 136251318; the Vancouver
  Heritage Register likewise carries
  'Dunn Block (1900), 1 Alexander' and
  'Dunn Block (1908), 7 Alexander' as
  two entries. PHOTOGRAPHS: the facade
  grounds in the building's own Commons
  photographs (Xiao23 2012: 'Dunn Block
  5.jpg' the Carrall ornate section,
  '6.jpg' the plain northern section
  with the ornate behind, '3.jpg' the
  corner; Ymblanter 2019 Alexander
  elevation corroborating). 'Dunn
  Block 4.jpg' REJECTED — it depicts
  the ADDITION's ribbon-window
  frontage; 7/8 are rear faces; the
  photographer's '#1 Alexander vs #110
  Carrall' captions set aside as
  editorial (one building, two
  addresses). ELEVATION DRAWN: Carrall
  Street (west, Register-address),
  ornate south end at the portrait's
  LEFT, plain north end at the RIGHT.
  SIGN AUDIT: NO lettering portrayed —
  no photograph shows permanent facade
  lettering on the main block; tenant
  signage (the LOCAL fascia; the
  Portside neon, which stands on the
  ADDITION's fabric) recorded, not
  transcribed (the ART-083 rule).
  MASTERS — five generated: E ACCEPTED
  (three window rows, granite courses,
  fanlights over the top row only, ONE
  slate spandrel band in the documented
  position between top and middle rows,
  plain section exactly three single
  windows, exactly one lit unit — the
  first floor's left pair's left sash;
  the strict band isolates 5,205 px,
  ALL inside that sash, exact mask
  equality pre/post build). A REJECTED
  on measure (content 1120 wide > 1068
  asset; arches on all rows). B/C/D
  REJECTED (four window rows; D's lit
  sprawl 30,293 px). Disclosed
  master-E defects (no correction
  applied): the middle row is dealt
  arched heads; the top row deals four
  pairs against three below; the lit
  unit is one sash; the plain ground
  floor is dealt rusticated; the brick
  is dealt bright. BUILD: content
  1047×1998 grown to the asset
  1068×2359 (2× the draw rect) by
  block-proportional repeat of the
  lowest-detail lines, native pixels
  only, zero resampling; the lit mask
  is exact-equality through the index
  maps (5,205 px as shipped). Asset
  sha256 28fd0d8b…, installed by the
  chunked-append writer with readback
  verify. SIGNATURES VERIFIED FOR REAL
  by the lane: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), every .sig 152
  bytes, all four manifest entries
  confirmed by artifact sha256, and
  the committed blobs byte-identical
  to the signed files; the lane's 89
  committed paths were status-clean
  after its post-commit git restore
  --staged. PROOF: suite 21/21 (audit
  recomputed: 353 named, exactly 85
  dressed; null example superseded to
  May Wah Hotel, way 297618716);
  supersede run ONCE with counted
  assertions (332 substitutions: 80
  suites counts 84 → 85, null id
  136251329 → 297618716, ART-101
  History blocks in 021–030 only, WO34
  registry count 87 → 88) and
  grep-verified; full sweep
  ART-021..101 all green, WO34
  360/360, boot test OK, re-confirmed
  at HEAD post-commit. Ledger entry
  286e5d6781f7b1a0. Boundary:
  TEST-VERIFIED at the data level.
  The portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: May Wah Hotel (way 297618716),
  ART-102, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 48): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 49 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  48 — ART-102 (May Wah Hotel), noted in
  flight at pass 48 and landed as
  8657b69. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-103
  (Beacon Hotel, way 299753772) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-102 — MAY WAH HOTEL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-102.md, commit
  8657b69): the eighty-second advance of
  the RFC-004 art slice, dressed 86 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (13,939 bytes, .sig 152
  bytes), wsign verify OK, present
  inside 8657b69, and the committed
  receipt blob sha256 2f6bfe9e…
  matching the signed file. IDENTITY
  PROVEN BEFORE ANY MASTER WAS TRUSTED:
  way 297618716 is the May Wah Hotel,
  258 East Pender Street — live OSM:
  building=hotel, building:levels 4,
  brick, architect William Frederick
  Gardiner, start_date 1913, heritage
  link to Canadian Register id 7861,
  nodes lat 49.27993–49.28027 / lon
  −123.09842..−123.09809, the
  lightwell-notched three-lot parcel.
  Register id 7861 read in full (other
  name Loyal Hotel; Fed/Prov/Terr
  identifier DhRs-152; formally
  recognized 2003/01/14). City 2012
  façade-grant report DB 437489: VHR
  class B, designated, five bays, six
  Ionic pilasters. NAME TRAPS LIVE AND
  DISCLOSED, never normalized: opened
  1915 as the Loyal Hotel, renamed May
  Wah in 1980 (VHF Map Guide); the 2005
  society-buildings study calls it
  five-storey counting the basement and
  writes the Chinese name with the
  modern hotel word, while the façade
  panel uses the older word — the panel
  governed; a BC guide's '1914' carried
  against Register/OSM 1913; Site
  Finder's 254–262 range = the three
  lots; the Register's own caveat —
  original fenestration replaced with
  modern units — carried into the
  portrait. SIGN AUDIT: both red
  centre-bay panels ARE portrayed —
  MAY WAH HOTEL and the four Chinese
  characters 美華旅店 — each verified
  glyph-by-glyph from the building's
  own 2024 Commons photograph at native
  crop, and again on the accepted
  master (correct shape and order; no
  stencil needed). Tenant awnings, the
  Wankow blade sign, entrance-pier
  panels, and the 'MAY WAH HOTEL 258'
  door glass recorded, not transcribed
  (the ART-083 rule). MASTERS — five
  generated: C ACCEPTED (the only one
  with six pilasters / five bays / four
  storeys and exactly one lit window —
  third floor, second-bay pair's right
  pane; the strict band isolates 5,139
  px, ALL inside the pane). A REJECTED
  (3 bays, three lit windows). B
  REJECTED (stacked two-block
  composition). D REJECTED (3 bays,
  continuous bands). E REJECTED (3 bays,
  four window rows). Five master-C
  defects disclosed on the receipt.
  BUILD: content 1322×1445 grown to the
  asset 1528×2481 (2× the draw rect) by
  block-proportional repeat of the
  lowest-detail lines, native pixels
  only, zero resampling; the lit mask
  is exact-equality pre/post (8,262 px
  as shipped). Asset sha256 7f377221…,
  installed by the chunked-append
  writer with readback verify.
  SIGNATURES VERIFIED FOR REAL by the
  lane: op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries present,
  every .sig 152 bytes, and the
  committed blobs byte-identical to the
  signed files; the lane's 90 committed
  paths were status-clean after its
  post-commit git restore --staged.
  PROOF: suite 21/21 (audit recomputed:
  353 named, exactly 86 dressed; null
  example superseded to Beacon Hotel,
  way 299753772); supersede run ONCE
  with counted assertions (336
  substitutions) and grep-verified;
  full sweep ART-021..102 = 82/82
  green, WO34 364/364 (registry 89),
  boot test OK. Ledger entry
  8ebaddc4adb4a558. Boundary:
  TEST-VERIFIED at the data level.
  The portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Beacon Hotel (way 299753772),
  ART-103, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 49): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 50 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  49 — ART-103 (Beacon Hotel), noted in
  flight at pass 49 and landed as
  388a25d. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-104
  (British Columbia Electric Railway
  Company Terminal, way 224056914) is
  IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-103 — BEACON HOTEL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-103.md, commit
  388a25d): the eighty-third advance of
  the RFC-004 art slice, dressed 87 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (11,179 bytes, .sig 152
  bytes), wsign verify OK, present
  inside 388a25d, and the committed
  receipt blob sha256 fef23163…
  matching the signed file. IDENTITY
  PROVEN BEFORE ANY MASTER WAS TRUSTED:
  way 299753772 is the Beacon Hotel,
  7 West Hastings Street — live OSM:
  building:levels 4, brick, Victorian
  Italianate, start_date 1900, operator
  Portland Hotel Society, heritage link
  to Canadian Register id 8617. Register
  id 8617 read in full (Fed/Prov/Terr
  identifier DhRs-212; formally
  recognized 2003/01/14);
  character-defining: six-bay
  fenestration, arched openings on the
  second storey, three large squared
  bays on the fourth, ornate sheet-metal
  cornice with finialed brick pilasters,
  ornamental brickwork above
  third-storey windows. EARLIER NAMES
  DISCLOSED as this building's own name
  history, never normalized: Pacific
  Rooms, Shasta Hotel, Grand Central
  Rooms. NEIGHBOURS KEPT OUT AND PROVEN
  DISTINCT: North Star Hotel (5 West
  Hastings, ART-099) stands east and
  appears at the facade photograph's
  east edge, contributing no fabric;
  Merchants Bank (1 West Hastings,
  ART-095) is further east at Carrall
  and not in frame. PHOTOGRAPH TRAP
  CAUGHT: Commons '7 West Hastings
  Vancouver.jpg' (Mpeel 2022, GPS on
  this frontage) — the same file
  ART-099's lane set aside as 'the
  neighbour' — depicts THIS building
  and grounds the facade; a first
  EXIF-rotated presentation briefly
  suggested a vertical blade sign that
  does not exist, and all facts were
  taken from the transposed image
  (recorded on the receipt). SIGN
  AUDIT: the fascia BEACON HOTEL IS
  portrayed — glyph-verified in the
  photograph, on the accepted master,
  and on the shipped asset at native
  crop (B-E-A-C-O-N H-O-T-E-L; no
  stencil needed). The three '7 WEST
  HASTINGS ST' plaques recorded, not
  transcribed (the ART-083 rule).
  MASTERS — five generated: E ACCEPTED
  (exactly four floors in the
  Register's order; six master-E
  defects disclosed on the receipt).
  A, B, C and D REJECTED (storey count,
  swapped arch/rectangular floors, and
  slab defects). Exactly one lit window
  ships: the second storey's fifth
  arched window (strict band isolates
  11,928 px on the master, 18,326 px
  as shipped, exact mask equality
  pre/post). BUILD: content 964×2077
  grown to the asset 1448×2809 (2× the
  draw rect) by block-proportional
  repeat of the lowest-detail lines,
  native pixels only, zero resampling;
  the lit mask is exact-equality
  pre/post (18,326 px as shipped).
  Asset sha256 c97ae407…, installed by
  the chunked-append writer with
  readback verify. SIGNATURES VERIFIED
  FOR REAL by the lane: op=verify OK
  on all four deliverables (receipt,
  asset, suite, registry), manifest
  entries present by artifact sha256
  (exactly one each), every .sig 152
  bytes, all committed inside 388a25d,
  the committed asset blob
  byte-identical to the signed asset;
  the lane's 91 committed paths were
  status-clean after its post-commit
  git restore --staged, and the suite
  re-ran 21/21 post-commit. PROOF:
  suite 21/21 (audit recomputed: 353
  named, exactly 87 dressed; null
  example superseded to British
  Columbia Electric Railway Company
  Terminal, way 224056914); supersede
  run ONCE with counted assertions
  (340 substitutions) and grep-verified;
  full sweep ART-021..103 = 83/83
  green, WO34 368/368 (registry 90),
  boot test OK. Ledger entry
  8f07e2e02eb75689. Boundary:
  TEST-VERIFIED at the data level.
  The portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: British Columbia Electric
  Railway Company Terminal (way
  224056914), ART-104, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 50): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 51 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  50 — ART-104 (British Columbia
  Electric Railway Company Terminal),
  noted in flight at pass 50 and landed
  as be40804, finished by an audit-first
  COMPLETION LANE after the original
  lane died silently (the provenance is
  carried plainly in the entry below).
  The entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-105
  (The Iron Works, way 866403639) is
  IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-104 — BRITISH COLUMBIA
  ELECTRIC RAILWAY COMPANY TERMINAL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-104.md, commit
  be40804): the eighty-fourth advance of
  the RFC-004 art slice, dressed 88 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (14,333 bytes, .sig 152
  bytes), wsign verify OK, present
  inside be40804, and the committed
  receipt blob sha256 ac166957…
  matching the signed file.
  PROVENANCE, carried plainly: the
  original ART-104 lane died silently
  after research, generation, and build
  in ~/workspace/skidz-art104-scratch/.
  The completion lane audited and held
  its work byte-for-byte — identity
  re-verified independently against the
  live OSM way XML and the Register
  page saved in scratch; panels n2
  (sha256 3b978eb3…) and n4 (sha256
  8ff5cd9c…) match build.py's recorded
  hashes; build.py re-run reproduced
  the asset exactly (sha256 de212955…,
  4,082,087 bytes), proving the build
  deterministic. The completion lane
  supplied only the missing legs:
  install, registry entry, suite,
  supersede, receipt, signatures,
  ledger, commit. One paperwork gap
  closed, not a correction: the
  rejected masters' hashes, unrecorded
  by the original lane, were measured
  and put on the receipt. IDENTITY
  PROVEN BEFORE ANY MASTER WAS TRUSTED:
  way 224056914 is 425 Carrall Street —
  live OSM: commercial, brick, Second
  Empire Renaissance, start_date 1911,
  architects Somervell & Putnam,
  heritage link to Canadian Register
  id 2609. Register id 2609 read in
  full (Fed/Prov/Terr identifier
  DhRs-211; formally recognized
  2003/01/14); BCER interurban terminal
  and head office; the 1945 Sharp &
  Thompson remodel added a final storey
  mirroring the fifth;
  character-defining: heavy cornice,
  rounded archways at the lower level,
  granite foundation, wire-cut grey
  pressed brick, terra-cotta
  decoration, decorative spandrels,
  lobby behind three iron gates.
  STOREY CONFLICT DISCLOSED, NOT
  SETTLED: the Register and VHF say six
  and the photographed current form
  counts six; OSM's levels 7 is the
  outlier — the portrait follows six.
  NAME TRAPS KEPT OUT: the Electra
  Building (a different building); the
  Archives '435 Carrall' caption
  variant disclosed; the Register's
  Merchants Bank 'Abbott' slip; the
  c.1920s photograph depicts the
  pre-1945 form, and two of the
  Register page's four images depict
  DIFFERENT buildings and were rejected
  (the ART-091/092 Register-photograph
  trap). ELEVATION DRAWN: the Carrall
  Street (east, address) elevation in
  portrait composition (the ART-094
  precedent); the south (Hastings) end
  stands at the portrait's LEFT and
  the north (Pender) end at the RIGHT.
  SIGN AUDIT: NO lettering is portrayed
  — no legible permanent lettering on
  the Carrall elevation in current-form
  photographs; the historic Hastings-
  face fascia lettering and the script
  trainshed sign are recorded, not
  transcribed; the film-set crest and
  letters are dressing. MASTERS — six
  whole-facade masters generated and
  ALL REJECTED (seven levels each
  against the documented six; the
  single master also fails the ≤2×
  growth bound), so the ART-098 panel
  join: panel-n2 (south, five rows,
  0 lit) + panel-n4 (north, six rows
  dealt, ONE DISCLOSED BAND DELETION
  → five rows reading as the documented
  two-short-over-three-tall split,
  exactly one lit window). JOIN:
  integer translation only, no
  resampling; granite bases aligned
  (dy=+171); panel-n4 extended upward
  by repetitions of its own top row
  (the ART-097 remedy at the join).
  Join defects disclosed on the
  receipt: the cornice steps ~217 rows
  at the seam; panel-n2's string band
  ends at the seam; the gate colour
  differs across the seam; bay counts
  compressed 5 + 3. BUILD: content
  2109×2153 grown to the asset
  2876×4273 (2× the draw rect), growth
  1.364× / 1.985×, native pixels only,
  zero resampling; the lit mask is
  exact-equality pre/post (10,169
  content px → 25,088 px as shipped,
  one window only). Asset sha256
  de212955…, installed by the
  chunked-append writer with readback
  verify. SIGNATURES VERIFIED FOR REAL
  by the completion lane: op=verify OK
  on all four deliverables (receipt,
  asset, suite, registry), manifest
  entries present by artifact sha256
  (exactly one each), every .sig 152
  bytes, all committed inside be40804,
  the committed asset and receipt blobs
  byte-identical to the signed files;
  the lane's 92 committed paths were
  status-clean after its post-commit
  git restore --staged, and the ART-104
  suite re-ran 21/21 with WO34 372/372
  at HEAD. PROOF: suite 21/21 (audit
  recomputed: 353 named, exactly 88
  dressed; null example superseded to
  The Iron Works, way 866403639);
  supersede run ONCE with counted
  assertions (343 substitutions + the
  WO34 EXPECTED_NAMES gain) and
  grep-verified; full sweep
  ART-021..104 = 84/84 green, WO34
  372/372 (registry 91), boot test OK.
  Ledger entry 10770fc79f91d570.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: The Iron Works (way
  866403639), ART-105, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 51): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 52 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  51 — ART-105 (The Iron Works), noted
  in flight at pass 51 and landed as
  581f281. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-106
  (Lion Hotel, way 297829602) is
  IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-105 — THE IRON WORKS
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-105.md, commit
  581f281): the eighty-fifth advance of
  the RFC-004 art slice, dressed 89 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (11,522 bytes, .sig 152
  bytes), wsign verify OK, present
  inside 581f281, and the committed
  receipt blob sha256 e4adf153…
  matching the signed file. IDENTITY
  PROVEN BEFORE ANY MASTER WAS TRUSTED:
  way 866403639 is 235 Alexander
  Street — live OSM: building=
  industrial, levels 2, amenity=studio,
  website theironworks.ca; the City of
  Vancouver Railtown Historical Context
  Report (2015), Priority Places entry
  3: the 1923 plant of Burrard Iron
  Works Limited (engine-room and deck
  machinery for the shipping industry;
  the company on Alexander since 1912,
  its later plant across the street at
  220 Alexander); city directories
  1930-1949 carry Burrard Iron Works
  Ltd at 235 Alexander continuously.
  REGISTER NEGATIVE DISCLOSED: NO
  Canadian Register entry for 235
  Alexander — the Register's Alexander
  Street iron works is 144-146
  Alexander (CRHP id 7950, the Terminal
  City Iron Works facade wall), a
  DIFFERENT building; no architect for
  235 Alexander is named in any source
  found, stated plainly. NAME TRAPS
  KEPT OUT: 220 Alexander across the
  street (its own way 295880560) — the
  Commons photograph 'Burrard Ironworks
  (32978502654).jpg' depicts IT, not
  this way; Victoria's Ironworks; three
  other Alexander Street iron firms in
  the same directories. ELEVATION
  DRAWN: the WEST elevation from Wendy
  Poole Park (the building's own
  Commons photographs, by arbron,
  geotagged at the building), north end
  at the portrait's LEFT. SIGN AUDIT:
  the painted wall sign IS portrayed —
  BURRARD IRON WORKS / LIMITED in
  weathered white capitals —
  glyph-verified letter-by-letter on
  the accepted master at native crop;
  master A was the only one-line sign
  of the four masters and needed NO
  stencil correction; masters B/C/D
  rejected (two-line signs; C also a
  stray lit speck dealt in the base
  skirt, D an invented '1923'
  inscription). The south face's '235'
  door numerals and 'IRONWORKS STUDIO'
  window painting recorded, not
  transcribed (the ART-083 rule's
  class). Five master-A defects
  disclosed on the receipt. LIT BAND
  RECALIBRATED for this portrait
  (disclosed, the ART-034+ precedent):
  the family band (r>=200) catches
  1,033 px scattered down master A's
  dealt rust streaks; the red floor
  raised to r>=210 isolates exactly
  709 px, ALL inside the one lit
  window. BUILD: content 883×2007
  grown to the asset 1069×2051 (2× the
  draw rect), growth 1.211× / 1.022×,
  native pixels only, zero resampling;
  the build is deterministic — a re-run
  reproduced the asset byte-for-byte.
  Asset sha256 4a716151…, installed by
  the chunked-append writer with
  readback verify. PROCESS HAZARD
  DISCLOSED: parallel image reads in
  this environment cross images between
  calls — every photographic judgement
  was re-made on sequential single
  reads and PIL crops from named files,
  and the crossed reads discarded.
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four deliverables
  (receipt, asset, suite, registry),
  manifest entries present, every .sig
  152 bytes, all committed inside
  581f281, the committed asset and
  receipt blobs byte-identical to the
  signed files; the lane's 93 committed
  paths were status-clean after its
  post-commit git restore --staged.
  PROOF: suite 21/21 (audit recomputed:
  353 named, exactly 89 dressed; null
  example superseded to Lion Hotel,
  way 297829602); supersede run ONCE
  with counted assertions (348
  substitutions + the WO34
  EXPECTED_NAMES gain) and
  grep-verified; full sweep
  ART-021..105 = 85/85 green, WO34
  376/376 (registry 92), boot test OK.
  Ledger entry f06d8418b396ead2.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Lion Hotel (way
  297829602), ART-106, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 52): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 53 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  52 — ART-106 (Lion Hotel), noted in
  flight at pass 52 and landed as
  776432d. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-107
  (Byrnes Block, way 136251327) is
  IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-106 — LION HOTEL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-106.md, commit
  776432d): the eighty-sixth advance of
  the RFC-004 art slice, dressed 90 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (13,737 bytes, .sig 152
  bytes), wsign verify OK, present
  inside 776432d, and the committed
  receipt blob sha256 810892c7…
  matching the signed file. IDENTITY
  PROVEN BEFORE ANY MASTER WAS TRUSTED:
  way 297829602 is the Lion Hotel, 324
  Powell Street — live OSM: hotel, 4
  levels, operator Lookout Housing and
  Health Society, nodes lat
  49.28273..49.28307, lon
  −123.09724..−123.09701; the City of
  Vancouver Powell Street (Japantown)
  Historical and Cultural Review, entry
  48: '316 Powell Street - Lion Hotel,
  1912' — Chinese owners/builders, a
  rooming house continuously since
  1912, Japanese ownership to 1942.
  REGISTER NEGATIVE DISCLOSED: NO
  Canadian Register entry for 316/324
  Powell — the full CRHP Vancouver list
  was checked and carries no 300-block
  Powell entry; no architect is named
  in any source found, stated plainly.
  ADDRESS DUALITY DISCLOSED: the
  directories give 316 (1930 'Lion
  Rooms', the 1941 Japanese directory's
  Raion Ryokan, 'Lion Hotel' 1942/43/
  49); the operator and OSM use 324;
  City FOI 2024-589 addresses it as
  '316 POWELL STREET (316 – 324 POWELL
  STREET)'. NAME TRAPS KEPT OUT:
  Burrard Rooms at 324½ Powell (Review
  entry 49 — a separate rooming house
  inside the same OSM polygon's span,
  disclosed); King Rooms, 326 Powell
  (the next way, 297829603); 314
  Powell's restaurant building — an
  Instagram post's AI summary
  misattributes it to the Lion, caught:
  the Lion appears only at that post's
  frame edges, read directly. All
  photographic judgements were made on
  sequential reads and PIL crops (the
  ART-105 hazard rule). ELEVATION
  DRAWN: the Powell Street (south)
  elevation — the documented west
  elevation is a blank party wall with
  NO windows, so the one-lit-window
  device cannot honestly apply to it,
  disclosed; five windows per floor is
  disclosed dealt judgement from
  partial frame-edge photographs — no
  straight-on full elevation photograph
  exists, stated plainly. SIGN AUDIT:
  two signs ARE portrayed — the SW
  pier's panel 瑞獅旅館 via the
  disclosed ART-069 stencil correction
  (master A dealt the wrong characters;
  the building's own glyphs were
  segmented from its 2025 photograph,
  masks kept in scratch, 館's mask from
  the glyph as it survives under its
  blue overpaint; verified
  glyph-by-glyph on the corrected
  master and again on the shipped
  asset; changes confined to the four
  glyph cells, asserted) — and the east
  pier's 'Lion' script + HOTEL
  capitals, dealt glyph-correct.
  Recorded, not transcribed: the
  west-wall LION HOTEL band + MONET
  mural, the King ROOMS panel, the '324
  POWELL ST.' band, and the 1974 blade
  sign. Masters B/C/D rejected (C dealt
  five storeys); five master defects
  disclosed on the receipt. BUILD:
  asset lion-hotel.png 1090×2514,
  sha256 7631fa22…; the build is
  deterministic — a re-run reproduced
  it byte-for-byte; the family lit band
  isolates exactly one window (21,395
  content px, no recalibration);
  installed by the chunked-append
  writer with readback verify.
  SUPERSEDE SLIP DISCLOSED, not hidden:
  the lane's script closing-total
  assert copied 348 from ART-105 —
  every per-file substitution was
  individually asserted and the
  post-state grep-verified: 352 counted
  substitutions, 0 stale strings, WO34
  at 93, History ×10 in 021–030,
  disclosed on the receipt. RESTORE
  HICCUP DISCLOSED: an initial
  post-commit git restore --staged
  attempt silently failed on a pathspec
  typo and was re-run correctly — the
  real index verified clean for the
  lane's 94 paths. SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  present, every .sig 152 bytes,
  committed blobs byte-identical to the
  signed files; the HEAD blob for
  building-art.js equals the signed
  file hash exactly. PROOF: suite
  20/20 (audit recomputed: 353 named,
  exactly 90 dressed; null example
  superseded to Byrnes Block, way
  136251327); full sweep ART-021..106 =
  86/86 green, WO34 380/380 (registry
  93), boot test OK. Ledger entry
  810b243c99a7a85a. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Byrnes Block (way 136251327),
  ART-107, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 53): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 54 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  53 — ART-107 (Byrnes Block), noted in
  flight at pass 53 and landed as
  295d953. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-108
  (Chinese Freemasons Building, way
  292483660) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.
- RFC004 ART-107 — BYRNES BLOCK
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-107.md, commit
  295d953): the eighty-seventh advance
  of the RFC-004 art slice, dressed 91
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (14,049 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 295d953, and the
  committed receipt blob sha256
  bb949544… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  136251327 is the ORIGINAL 1886–87
  corner block of the Byrnes Block
  complex, 2 Water Street / 209 Carrall
  Street — live OSM: 209 Carrall,
  alt_name Alhambra Hotel, architect
  Elmer H. Fisher, levels 2, brick,
  Victorian Italianate, start_date
  1887, heritage link to Canadian
  Register id 2529, read in full:
  DhRs-220, formally recognized
  2003/01/14, Elmer Fisher for George
  Byrnes, the Alhambra Hotel on the
  upper floor. SHARED-LISTING TRAP
  DISCLOSED (the ART-100 case, live
  here): Register id 2529 is ONE
  listing for the original block + the
  1888 addition (way 136251341,
  ART-100) + a rear ancillary
  structure — this portrait covers the
  parent's fabric only; the addition
  is kept out. PHOTOGRAPHS: the
  building's own Commons photographs,
  judged SEQUENTIALLY with PIL crops
  (the ART-105 hazard rule) — the Xiao
  2012 set: 01.JPG (six Water windows
  counted on a native crop), 04.JPG
  (the definitive corner view), 05.JPG
  (the pediment close-up, the glyph
  authority), 06.JPG (the corner
  pier). ELEVATION DRAWN: the Water
  Street (north, Register-address)
  elevation flat, west end at the
  portrait's LEFT, terminated at the
  RIGHT by the chamfered corner bay
  dealt face-on (corner window, corner
  entry, pediment above) — the
  composition the building presents to
  Maple Tree Square, flattened to the
  family's form. SIGN AUDIT: the
  pediment's raised lettering IS
  portrayed — '1887' / 'BYRNES' /
  'BLOCK' — permanent raised facade
  lettering on THIS way's own fabric
  (the lettering ART-100 recorded but
  did not transcribe, standing on the
  parent's corner); glyph-verified in
  04/05.JPG and again on the accepted
  master at native crop; NO stencil
  needed. Recorded, not transcribed:
  tenant signage (OK BOOT CORRAL, SIX
  ACRES, PECKINPAH), door numerals,
  and the municipal WATER ST. 100 /
  CARRALL ST pier signs. Master A
  ACCEPTED (six hooded windows +
  corner window, glyph-correct
  pediment, exactly one lit window —
  the main face's fifth; strict band
  11,156 px, ALL inside it); masters
  B/C/D rejected (B: seven windows
  plus a sliver of an eighth, facade
  off the frame's bottom, content too
  wide; C: nine windows, clipped; D:
  seven windows, TWO lit windows,
  clipped). Five master-A defects
  disclosed on the receipt — chiefly
  five chimneys dealt vs four
  photographed on the Water roofline
  (the Register counts none; the
  full-roof count is unprovable from
  the photographs). BUILD: content
  1585×1137 grown to asset 1711×1695
  (growth 1.079×/1.491×), native pixels
  only, zero resampling; installed by
  the chunked-append writer with
  readback verify; lit mask
  exact-equality pre/post (14,488 px
  as shipped); asset sha256
  a69dcb1e…. SUPERSEDE SLIP DISCLOSED:
  the lane's script closing-total
  assert expected 353 against the true
  356 (86 suites, not 85) — every
  per-file substitution was
  individually asserted and the
  post-state grep-verified clean,
  disclosed on the receipt.
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries by
  artifact sha256 exactly 1 each,
  every .sig 152 bytes, all committed
  inside 295d953, committed blobs
  byte-identical to the signed files;
  the lane's 95 paths status-clean
  after its post-commit restore.
  PROOF: suite 20/20 (audit
  recomputed: 353 named, exactly 91
  dressed; null example superseded to
  Chinese Freemasons Building, way
  292483660); full sweep ART-021..107 =
  87/87 green, WO34 384/384 (registry
  94), boot test OK, re-confirmed at
  HEAD post-commit. Ledger entry
  dd67520a2f93beb5. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Chinese Freemasons Building
  (way 292483660), ART-108, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 54): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 55 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  54 — ART-108 (Chinese Freemasons
  Building), noted in flight at pass 54
  and landed as 6e48437. The entry below
  was verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed
  file. ART-109 (Rice World, way
  297830098) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.
- RFC004 ART-108 — CHINESE FREEMASONS
  BUILDING BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-108.md, commit
  6e48437): the eighty-eighth advance
  of the RFC-004 art slice, dressed 92
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (17,517 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 6e48437, and the
  committed receipt blob sha256
  1efbb0c1… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  292483660 is 5 West Pender Street —
  live OSM: building=commercial,
  levels 3, brick, start_date 1906,
  heritage link to Canadian Register
  id 1511, read in full: DhRs-217;
  built 1906–07 "probably for the Chee
  Kung Tong"; Samuel Buttrey Birds is
  credited with the 1913 ALTERATIONS
  only — the original architect is
  unnamed; facades retained 1975
  around a modern glass and concrete
  core. CORNER PROVEN from the shipped
  OSM area centrelines: the NORTHWEST
  corner of Carrall × Pender (Sam Kee
  Building across Pender south,
  Chinese Times Building across
  Carrall east, both kept out; the
  society-hall cluster fenced off by
  coordinates, not names; the Wing
  Sang Register text naming the
  Freemasons as a TENANT there is
  tenancy, not identity). CONFLICTS
  DISCLOSED, NOT SETTLED: the
  Register's "four-storey" vs OSM
  levels=3 vs the photographed Pender
  composition (tall ground floor + TWO
  balcony floors — the portrait
  follows the photographs); built
  1906–07 (Register/OSM/Wikipedia) vs
  "built 1901, purchased 1907" (VHF
  Site Finder + the City's own gate
  plaque). ELEVATION DRAWN: the Pender
  Street (south, Register-address)
  elevation flat, west end at the
  portrait's LEFT, chamfered corner
  bay dealt face-on at the RIGHT:
  buff brick, dark dentilled
  sheet-metal cornice, two recessed
  balcony floors with X-lattice
  balustrades and sage columns over
  the modern core's dark divided-light
  glazing (west section 4 bays top /
  2 wide below, centre brick pier one
  tall arched sash per floor, east
  section 2 bays per floor), tall dark
  shopfronts, the black barred LANE
  GATE in the centre pier, chamfer one
  sash per balcony floor + corner
  entry. SIGN AUDIT: NO lettering
  portrayed (no permanent facade
  lettering exists on the Pender
  elevation in any photograph).
  Recorded, not transcribed: the
  PEKIN CHOP SUEY HOUSE ghost sign
  (Carrall face — same building,
  undrawn elevation), the historic
  Pekin fascia + chamfer Chinese panel
  + round blade sign, the gate's
  painted '5 WEST PENDER' + red seal
  and '5 West Pender Street' pier text
  (ART-083 class), the interpretive
  plaque, the 'CHINESE FREE MASONS'
  balcony arc sign, the '1 West Pender
  Street' chamfer-door address, tenant
  glass lettering. MASTERS: nine
  generated, audited SEQUENTIALLY with
  PIL crops (the ART-105 hazard rule);
  A ACCEPTED after the two disclosed
  remedies (the only master with the
  documented composition; exactly one
  lit window, strict band 4,805 px,
  ALL inside the east section's
  top-floor narrower bay); B rejected
  (oriel bays for recessed balconies,
  purple gate, lit window on the
  chamfer, content 2259 wide), C
  rejected (THREE balcony floors), D
  rejected (5/4 + 3 bays, two-tone pink
  brick, purple gate, content 2316
  wide), E/F rejected (FOUR balcony
  floors), G rejected (content 2409
  wide), H rejected (content 2085
  wide, no lit window in band), I
  rejected (edit of C, still three
  balcony floors), J rejected
  (recomposition of A, three balcony
  floors + two lit windows). BUILD
  REMEDIES, both disclosed family
  precedents, every shipped pixel a
  native master-A pixel, zero
  resampling: (1) TWO VERTICAL BAND
  DELETIONS (the column-axis analogue
  of the ART-095/096/104 band
  deletion) — master columns
  [1695,2066) (the east section's dealt
  bays 2+3, cuts at measured
  sage-column boundaries) and
  [2367,2437) (the chamfer's second
  dealt window) bring the dealt counts
  to the documented 2 bays / 1 chamfer
  window; seams disclosed
  (cornice/brick step; grade seam 1
  dark-on-dark, seam 2 on plain wall
  right of the untouched corner door).
  (2) BACKGROUND EXTENSION (the
  ART-097 remedy) — content rows
  extended into master A's own plum
  rows [16,882) so the content
  (1807×866) meets the ≤2× bound;
  growth 1.004× / 1.990×. Remaining
  master-A defects disclosed on the
  receipt (stray slit-window pier in
  the lower west section; paler cream
  brick; regular-grid balcony backs;
  east bays at unequal widths). BUILD:
  asset 1815×1723, sha256 00a17c16…,
  installed by the chunked-append
  writer with readback verify; lit
  mask exact-equality pre/post (9,473
  px as shipped). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  by artifact sha256 exactly 1 each,
  every .sig 152 bytes, all committed
  inside 6e48437, committed blobs
  byte-identical to the signed files;
  the lane's 96 paths status-clean
  after its post-commit restore.
  PROOF: suite 20/20 (audit
  recomputed: 353 named, exactly 92
  dressed; null example superseded to
  Rice World, way 297830098); full
  sweep ART-021..108 = 88/88 green,
  WO34 388/388 (registry 95), boot
  test OK. Ledger entry
  2c46a6040189c526. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Rice World (way 297830098),
  ART-109, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 55): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 56 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  55 — ART-109 (Rice World), noted in
  flight at pass 55 and landed as
  ce56a9b. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-110
  (The McIntosh Block, way 299755488)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipt states them: no entry
  below promotes a boundary its
  receipt did not.
- RFC004 ART-109 — RICE WORLD BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-109.md, commit
  ce56a9b): the eighty-ninth advance
  of the RFC-004 art slice, dressed 93
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (12,572 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside ce56a9b, and the
  committed receipt blob sha256
  f5ce9d47… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  297830098 is 126 Gore Avenue — live
  OSM: building=retail, NO levels,
  material, start_date or heritage
  tags on the way; nodes lat
  49.28347..49.28358, lon
  −123.09764..−123.09732. 'Rice World'
  is a BUSINESS name, not a building
  name — the tenant is Rice World
  Supermarket, China Cereals & Oils
  Co.'s Chinatown store (the company's
  own About Us: founded 1974;
  relocated 1985 to 'a storefront
  twice the size of the original and a
  warehouse in the back'); the
  Richmond store at 8777 Odlin Rd is a
  DIFFERENT building, kept out.
  GEOGRAPHY settled from the live OSM
  bbox: east side of Gore mid-block
  Powell→Alexander; the way is the
  NORTHERN of two flush 126 Gore
  buildings — its south edge at lat
  49.28347 is shared EXACTLY with way
  297830099, so the south face is a
  party face; the elevation drawn is
  the WEST (Gore Avenue, address) face
  of THIS way's segment only.
  HERITAGE NEGATIVES STATED PLAINLY:
  NO Canadian Register entry for 126
  Gore (the Gore listings are
  341/445/525/609); NO Japantown
  Review entry (full-text searched);
  no architect named anywhere; no
  storey count in any source — the
  portrait follows ONE storey from
  the 2026 'low' descriptions,
  disclosed. PHOTOGRAPHIC CONSTRAINT
  DISCLOSED IN FULL: City Archives
  CVA 1095-09908 (the 1972–73 City
  survey photo of 126 Gore) EXISTS but
  is Cloudflare-gated (curl/urllib/
  proxy all 403, no Wayback snapshot)
  — browser-viewed only, no PIL crops,
  NOTHING grounded in its pixels;
  Commons geosearch within 500 m
  returns ZERO files. The portrait is
  grounded in the DOCUMENTED facts
  (one storey, brown corrugated
  metal, warehouse form) with every
  dealt feature labelled judgement —
  the ART-077 pattern. SIGN AUDIT: NO
  lettering portrayed. Recorded, not
  transcribed: the RICE WORLD metallic
  letters + CHINA CEREALS & OILS
  CORPORATION LTD. lettering
  (documented on the complex's corner
  storefront structure, NOT proven on
  THIS way's fabric — the ART-100/101
  rule) and the 'For Sale' signs
  (dressing). MASTERS: four generated,
  audited SEQUENTIALLY (the ART-105
  hazard rule); A ACCEPTED after the
  one disclosed remedy (one storey of
  vertical brown corrugated metal,
  flat parapet, recessed
  roller-shutter loading bay,
  personnel door with a small lit
  pane, dark louvered vent, rust
  streaks, NO text); B/C/D rejected
  (gradient defeats the corner-median
  rule and walls 1525–1575 px
  exceeding the asset; C dealt a round
  glowing porthole for the door
  window; D a checkerboard door pane).
  BUILD REMEDY, disclosed, the ART-108
  precedent, every shipped pixel a
  native master-A pixel, zero
  resampling: ONE VERTICAL BAND
  DELETION — master columns
  [1300,1438) (138 px = six corrugation
  periods of plain wall right of the
  personnel door; the band carries no
  lit pixel, asserted; seam defect
  disclosed — panel shading steps).
  LIT BAND RECALIBRATED to r≥210 (the
  ART-105 precedent: at r≥200 it leaks
  3,734 px into the rust streaks; at
  r≥210 it isolates exactly 2,951 px,
  ALL inside the personnel door's lit
  pane). Remaining master-A defects
  disclosed on the receipt (parapet
  railing-like line; rust streaking
  heavier than documented; tall
  shutter lintel band; paler greyer
  brown). BUILD: content 1462×574
  grown to asset 1474×897 (2× the draw
  rect) by block-proportional
  lowest-detail repeat, growth
  1.008× / 1.563×, native pixels only;
  lit mask exact-equality pre/post
  (3,564 px as shipped). Asset sha256
  f72e4cab…, installed by the
  chunked-append writer with readback
  verify. SIGNATURES VERIFIED FOR REAL
  by the lane and re-verified by this
  pass: op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries by
  artifact sha256 exactly 1 each,
  every .sig 152 bytes, all committed
  inside ce56a9b, the committed asset
  blob re-verified from HEAD at
  f72e4cab…; the lane's 97 paths
  status-clean after its post-commit
  restore. PROOF: suite 18/18 (audit
  recomputed: 353 named, exactly 93
  dressed; null example superseded to
  The McIntosh Block, way 299755488);
  supersede run ONCE with counted
  assertions (364 substitutions: 88
  suites 92→93, null id 297830098 →
  299755488, null label → 'The
  McIntosh Block' in 87 with art021's
  standing generic-label exception,
  History ×10 in 021–030, WO34 registry
  count 95→96 + EXPECTED_NAMES gain of
  [297830098, 'Rice World']) and
  grep-verified (89 files carry the
  new count and null check, 0 stale,
  exactly 10 ART-109 History blocks);
  full sweep ART-021..109 = 89/89
  green, WO34 392/392 (registry 96),
  boot test OK. Ledger entry
  a0c8386549a686a1. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: The McIntosh Block (way
  299755488), ART-110, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 56): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 57 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  56 — ART-110 (The McIntosh Block),
  noted in flight at pass 56 and landed
  as d323f1a. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-111
  (First United, way 297426484) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-110 — THE McINTOSH BLOCK
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-110.md, commit
  d323f1a): the ninetieth advance of
  the RFC-004 art slice, dressed 94 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (11,448 bytes, .sig 152
  bytes), wsign verify OK, present
  inside d323f1a, and the committed
  receipt blob sha256 83216d84…
  matching the signed file (manifest
  entry for that sha256: exactly 1).
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED — THE CENTRAL FINDING: way
  299755488 is the AMALGAMATED Army &
  Navy Cordova parcel — ONE OSM polygon
  covering THREE separately listed
  buildings, named for the westernmost:
  McIntosh Block, 36 W Cordova (CRHP
  8560, built 1890 for Hayes &
  McIntosh, Mainland Meat Market; three
  cast iron pillars, rusticated stone
  pilasters with decorated consoles,
  semi-circular-arched third-floor
  windows with architraves + string
  course); Callister Block, 30 W
  Cordova (CRHP 8559, built 1891, Sehl
  Furniture; heavy cornice with central
  entablature; four bays, west bay
  doubled; segmented stone lintels,
  rusticated sills; cast iron columns);
  Dunn-Miller Block, 8 W Cordova (CRHP
  8557, built 1888, architect Noble S.
  Hoffar, other name Lonsdale Block;
  five bays, twin rooftop pediments,
  alternating segmental/triangular
  window pediments, bracketed stone
  cornices, rusticated stone piers).
  All three Register listings read in
  full; corroborated by Heritage
  Vancouver and the 2025–26 City
  rezoning file RZ-2025-00014
  (facade-only retention; the file also
  calls 36 W Cordova the 'Hayes &
  McIntosh Block'). NO SEPARATE
  POLYGONS EXIST for Dunn-Miller or
  Callister — this portrait dresses all
  three, and NO FUTURE ADVANCE SHOULD
  DRESS THEM AGAIN. Fenced off: the
  A&N Hastings building (different
  parcel); Sam Kee (ART-097) + Chinese
  Times (ART-098) across Carrall; the
  Dunn Block (ART-101) — a DIFFERENT
  building from Dunn-Miller despite the
  near-identical names. DISCLOSED
  CONFLICT, NOT SETTLED: the Register's
  Dunn-Miller '180 foot (55 metre)'
  facade cannot fit the measured 64.75
  m frontage beside the photographed
  bay counts (it would leave <10 m for
  McIntosh + Callister against five
  photographed windows/floor each) —
  the portrait follows the photographs
  + measured frontage; dealt shares
  McIntosh 27.0% / Callister 19.3% /
  Dunn-Miller 53.6% labelled judgement
  from the Register bay divisions.
  PHOTOGRAPHS judged SEQUENTIALLY (the
  ART-105 hazard rule): Commons
  X-Files set + the three CRHP
  thumbnails + a travel-blog
  Dunn-Miller close-up. vancouver.ca
  PDFs Cloudflare-gated for curl — the
  Luxton conservation plans NOT
  obtained, disclosed. ELEVATION DRAWN:
  the CORDOVA (north, Register-address)
  elevation of the whole parcel, west
  end at the portrait's LEFT: McIntosh,
  Callister, Dunn-Miller. SIGN AUDIT:
  NO lettering portrayed — no permanent
  facade lettering legible on this
  elevation in any photograph judged.
  Recorded, not transcribed: A&N SALE
  posters, hanging banners, storefront
  sign bands (changeable dressing); no
  permanent lettering recorded for the
  undrawn lane elevation. PANELS (five
  generations, sequential audit; build
  = the ART-098 panel join, integer
  translation only, bases aligned on
  the storefront grade): panel-1b
  McIntosh ACCEPTED (exactly three
  levels, arched top floor + string
  course, five rectangular second-floor
  windows, rusticated pilasters with
  consoles, storefront four dark bays
  on the documented THREE cast-iron
  pillars, warm red-brown brick,
  exactly ONE lit window — 34,680
  strict-band px, second floor);
  panel-1 REJECTED (four dealt levels
  for a three-storey building);
  panel-2 Callister ACCEPTED (heavy
  cornice + central entablature, two
  upper floors, cream segmented
  lintels, cast-iron storefronts, lit
  0; the dealt left cluster carries two
  narrow slits flanking the documented
  double west bay — the join window
  keeps pair + ONE dealt slit + three
  singles, the other slit and dealt
  fourth single fall outside,
  disclosed); panel-3 Dunn-Miller W
  ACCEPTED (one rooftop pediment, six
  windows/floor, alternating caps dealt
  imperfectly 5 triangular/1 segmental
  top floor, bracketed band, rusticated
  pier, lit 0); panel-4b Dunn-Miller E
  ACCEPTED (second pediment top-right,
  six windows/floor alternating caps
  both floors, rusticated end pier,
  dark storefronts, lit 0; trim dealt
  brighter than panel-3, disclosed);
  panel-4 REJECTED (113 strict-band
  noise px in rusty pediment trim,
  un-isolable at r≥210 (94) and r≥230
  (30), blue-grey storefront glass).
  JOIN DEFECTS DISCLOSED: cornice steps
  at the seams (dealt facade heights
  1909..2165 px); the family
  painted-content rule trims the east
  pediment needle tip 31 content rows —
  narrow flat top ships, rule
  unchanged; McIntosh cornice
  greenish-rust tint; McIntosh
  second-floor windows slightly rounded
  tops; Callister strip vertically
  cropped to its content rows (its dark
  plum classifies painted against the
  joined corner median; the crop
  removes NO facade pixel; its join sky
  is the canvas fill). BUILD: content
  3924×2134 grown to asset 4664×3619
  (2× the draw rect) by
  block-proportional lowest-detail
  repeat, growth 1.189× / 1.696×, every
  source line at most twice, native
  pixels only; lit mask exact-equality
  pre/post (34,680 → 69,965 px as
  shipped). Asset sha256 9c5c183f…,
  installed by the chunked-append
  writer with readback verify.
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four deliverables
  (receipt, asset, suite, registry),
  manifest entries by artifact sha256
  exactly 1 each, every .sig 152 bytes,
  all committed inside d323f1a,
  committed blobs byte-identical to the
  signed files (the committed asset
  blob re-verified from HEAD at
  9c5c183f…); the lane's 98 paths
  status-clean after its post-commit
  restore. PROOF: suite 18/18 (audit
  recomputed: 353 named, exactly 94
  dressed; null example superseded to
  First United, way 297426484);
  supersede run ONCE with counted
  assertions (368 substitutions: 89
  suites 93→94, null id 299755488 →
  297426484, null label → 'First
  United' in 88 with art021's standing
  generic-label exception, History ×10
  in 021–030, WO34 registry count
  96→97 + EXPECTED_NAMES gain of
  [299755488, 'The McIntosh Block']) and
  grep-verified (90 files carry the new
  count and null check, 0 stale,
  exactly 10 ART-110 History blocks);
  full sweep ART-021..110 = 90/90
  green, WO34 396/396 (registry 97),
  boot test OK. Ledger entry
  ee5a292257820d62. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: First United (way 297426484),
  ART-111, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 57): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 58 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  57 — ART-111 (First United), noted in
  flight at pass 57 and landed as
  ecea31b. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-112
  (Cecilia House, way 297830100) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-111 — FIRST UNITED
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-111.md, commit
  ecea31b): the ninety-first advance of
  the RFC-004 art slice, dressed 95 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (11,247 bytes, .sig 152
  bytes), wsign verify OK, present
  inside ecea31b, and the committed
  receipt blob sha256 d755e796…
  matching the signed file (manifest
  entry for that sha256: exactly 1).
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED: way 297426484 is ONE building
  — the NEW First United tower, 320 E
  Hastings Street, at the SE corner of
  E Hastings × Gore (live OSM: building=
  residential, building:levels 11,
  entrance=main; nodes lat
  49.2808187..49.2811688, lon
  -123.097322..-123.096781; ~40×39 m).
  Eleven storeys, concrete frame,
  completed June 2026, opened July 2026
  (first meal served from the new
  building June 30, 2026); floors 1–4
  the First United community facility,
  floors 5–11 the 103–105 social housing
  units operated by Lu'ma Native Housing
  Society (residential entrance 438 Gore
  Ave); NSDA Architects with Arcadis,
  Indigenous design consultation Dr.
  Patrick Stewart (Nisga'a) + Chief Ian
  Campbell (Squamish), DP-2020-00721.
  Documented exterior art: Debra Sparrow
  (Musqueam) woven brickwork pattern,
  Mack Paul (Musqueam) art panels on the
  Hastings facade, Ocean Hyland
  (Tsleil-Waututh) sunscreens on the
  west elevation, carved house posts at
  the entrance. HERITAGE NEGATIVES
  DISCLOSED: the 1965 church (James Earl
  Dudley) demolished from 2022 was NOT
  on the Vancouver Heritage Register
  (Heritage Commission minutes Jan 11
  2021 state it) and NO CRHP entry
  exists for this address — the Canada's
  Historic Places listing at 301 E
  Hastings is the Salvation Army temple,
  a DIFFERENT building, fenced off, as
  was every steep-gabled church
  photograph of the demolished building
  (they grounded nothing). PHOTOGRAPHS
  judged SEQUENTIALLY (the ART-105
  hazard rule): June 2026 completion
  photo from the NW corner (Hastings
  face cream with rust-red spandrel
  bands + regular dark window grid, tall
  glass base, woven lattice screen,
  orange house posts — the primary
  facade evidence), First United's own
  July 2026 Gore entrance photo, Oct
  2025 construction photo, 2025 + 2020
  renderings as design intent only
  (as-built differs; the photograph
  governs). ELEVATION DRAWN: the
  HASTINGS (north, address) elevation,
  west end at the portrait's LEFT. SIGN
  AUDIT: NO lettering portrayed — no
  permanent tower lettering exists.
  Recorded, not transcribed: the
  entrance-glass '320 / FIRST UNITED'
  (door-glass text, the ART-083 rule)
  and the demolished church's carved
  name stone + mural gable. PANELS (five
  generations, sequential audit; build =
  the ART-098 panel join with disclosed
  remedies): panel-w2 ACCEPTED (cream
  tower, full-width rust-red spandrel
  bands, glass art base, two carved
  house posts, sloping woven lattice
  screen, exactly ONE lit window — pale
  amber, third row, 2,928 tight-box px;
  dealt ELEVEN window rows); panel-e2
  ACCEPTED (segmented rust-red
  spandrels, full-height rust-red accent
  column at the east edge, glass art
  base, tower lit 0; dealt THIRTEEN rows
  at 128 px pitch vs w2's 135);
  panel-w1 REJECTED (two lit windows,
  spandrel tabs); panel-e1 REJECTED
  (stepped parapet, mismatched system);
  master-full1 REJECTED (coherent single
  facade but seven dealt rows on a
  1115-row content — row growth 2.30×
  over the family 2× bound). REMEDIES
  DISCLOSED IN FULL (native pixels only,
  integer translation + monotonic
  line-repeat maps, zero resampling):
  (1) ROW-BAND DELETIONS (the
  ART-104/108/109 precedent) — w2 loses
  dealt rows 6+9, e2 loses rows
  3+6+9+12, each one window row + the
  spandrel below, both panels to the
  documented NINE tower rows over the
  two-storey glass base; (2) ZONE
  ALIGNMENT GROWTH — e2 tower 1249→1308
  rows (1.047×), base 331→441 (1.332×),
  shared grade/base-top/parapet lines;
  (3) STRIP WINDOWS cut at the towers'
  measured wall lines (w2 x[45,951], e2
  x[196,983]) so the towers ABUT as one
  slab — a first full-content join left
  a plum slot splitting one building
  into two and was rebuilt; base
  overhangs (w2 east 86 px, e2 west 64
  px) fall outside. Dealt join defects
  disclosed (two spandrel dialects
  across the seam; e2's red parapet cap
  slightly proud; base frame step at the
  seam). LIT SCOPING DISCLOSED: the base
  is colourful ART GLAZING whose
  pale-amber panes share the lit
  window's exact colour family (1,486
  tight-box content px, measured and
  suite-checked as disclosed art glass,
  not hidden), so the lit invariant is
  scoped to the WINDOW FIELD (tower zone
  above asset row 1917), where the tight
  box (r 232–250, g 190–210, b 98–122)
  isolates exactly one cluster, asserted
  by exact mask equality pre/post build
  (asset x 805..859, y 532..650). BUILD:
  joined content 1695×1749 grown to
  asset 2512×2562 (2× the draw rect:
  bounds 1256.17 × 1247.16 px plus
  heightPx 34) by block-proportional
  lowest-detail repeat, growth 1.482× /
  1.465×, every source line at most
  twice, native pixels only. Asset
  sha256 0e819c45…, installed by the
  chunked-append writer with readback
  verify. SIGNATURES VERIFIED FOR REAL
  by the lane and re-verified by this
  pass: op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries by
  artifact sha256 exactly 1 each, every
  .sig 152 bytes, all committed inside
  ecea31b, committed blobs byte-identical
  to the signed files (the other three
  deliverables re-verified by this pass
  against their ecea31b blobs: asset
  0e819c45…, suite a560b7d7…, registry
  82e74270…); the lane's 99 paths
  status-clean after its post-commit
  restore. PROOF: suite 21/21 (audit
  recomputed: 353 named, exactly 95
  dressed; null example superseded to
  Cecilia House, way 297830100);
  supersede run ONCE with counted
  assertions (372 substitutions: 90
  suites 94→95, null id 297426484 →
  297830100, null label → 'Cecilia
  House' in 89 with art021's standing
  generic-label exception, History ×10
  in 021–030, WO34 registry count 97→98
  + EXPECTED_NAMES gain of [297426484,
  'First United']) and grep-verified
  (91 files carry the new count and null
  check, 0 stale, exactly 10 ART-111
  History blocks); full sweep
  ART-021..111 = 91/91 green, WO34
  400/400 (registry 98), boot test OK.
  Ledger entry 404a147b3c6d4811.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Cecilia House (way 297830100),
  ART-112, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 58): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 59 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  58 — ART-112 (Cecilia House), noted in
  flight at pass 58 and landed as
  d915dd7. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-113
  (Burns Block, way 264402765) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-112 — CECILIA HOUSE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-112.md, commit
  d915dd7): the ninety-second advance of
  the RFC-004 art slice, dressed 96 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (9,241 bytes, .sig 152
  bytes), wsign verify OK, present
  inside d915dd7, and the committed
  receipt blob sha256 bc3e6a6e…
  matching the signed file (manifest
  entry for that sha256: exactly 1).
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED: way 297830100 is ONE building
  — The Bloom Group's Cecelia House, 315
  Powell Street (live OSM: building=
  apartments, building:levels 3,
  amenity=social_facility assisted_living
  for mental_health, operator The Bloom
  Group; nodes lat 49.28323..49.28350,
  lon -123.09733..-123.09721; ~8.75×30 m
  on the north side of Powell, first
  building east of Gore). Three storeys
  (OSM building:levels 3 is the ONLY
  storey count anywhere); 8 units of
  semi-independent mental-health housing
  with an on-site LPN, paired with
  Santiago Lodge (333 Powell, way
  297830102) — 8 units of 33 across both
  sites (Bloom Group 2019-20 annual
  report; BC 211 agrees). SPELLING
  VARIANT DISCLOSED, NEVER NORMALIZED:
  operator 'Cecelia House' (its site, BC
  211, annual report, and the building's
  own entrance sign) vs geometry/OSM
  'Cecilia House' (the registry/suite
  name; the portrait's sign carries the
  operator's spelling). HERITAGE
  NEGATIVES STATED PLAINLY: NO CRHP
  entry for 315 Powell; NO entry in the
  Powell Street (Japantown) Historical
  and Cultural Review (entries read
  around the address: 47 = 314 Powell,
  48 = 316 Powell Lion Hotel, 49 = 324
  Powell, 50 = 326 Powell; '315 Powell'
  does not occur); no architect named
  anywhere. SITE HISTORY RECORDED: 1930
  Shikishima Fish & Meat Market;
  1942/43/49 'Vacant'; the Omoto family
  home (Chiyo 7258, Kiyoshi 7442, exiled
  to Japan 17 June 1946). PHOTOGRAPHS:
  NO full-elevation photograph exists
  after an exhausted hunt (Commons
  geosearch within 300 m: zero files;
  CVA Cloudflare-gated, the ART-109
  pattern, nothing grounded in it; two
  image searches returned only other
  Powell buildings) — the ONE photograph
  is the operator's own entrance
  photograph (1440×784, sha256
  22073aad…), judged on a single
  SEQUENTIAL read (the ART-105 hazard
  rule): peach salmon-pink stucco, wall
  sign (turquoise band 'Cecelia House'
  white bold; white band, orange ring +
  'THE BLOOM GROUP'), vertical '3 1 5'
  numerals LEFT of a brown mesh-pane
  door, black branch-pattern gates,
  white soffit band, white-framed
  multi-pane ground-floor window band,
  one teal window frame glimpsed.
  ELEVATION DRAWN: the POWELL (south,
  address) elevation, west end at the
  portrait's LEFT — the ART-077/109
  pattern: ground floor + sign grounded
  in the photograph, upper floors dealt
  from documented facts (three storeys,
  teal frames; two windows per floor
  LABELLED JUDGEMENT). SIGN AUDIT: the
  sign IS portrayed, glyph-verified on
  native crops of the master AND the
  finished asset: 'Cecelia House' +
  orange ring + 'THE BLOOM GROUP'. The
  '315' numerals are portrayed with a
  DISCLOSED DEALT DEFECT — dealt on the
  pier RIGHT of the door, the photograph
  places them LEFT (the move-edit
  master-a2 was REJECTED: numerals over
  gate and door). MASTERS (three
  generations, sequential audit):
  master-a ACCEPTED (aef580d7…: three
  storeys, glyph-perfect sign, exactly
  ONE lit window third floor right, pale
  amber core (253,184,105), pale ground
  band as photographed; dealt defects:
  numeral side + ground floor dealt
  slightly wider than the upper floors);
  master-a2 REJECTED (numeral edit
  overlap); master-b REJECTED
  (bdb2cf8b…: malformed sign initial
  'C', dark dealt ground band against
  the photograph's pale panes, heavy
  dither). BUILD (native pixels only,
  zero resampling): content 803×1831
  grown to asset 560×2009 (2× the draw
  rect: bounds 280.24 × 962.52 px plus
  heightPx 42) by (1) a COLUMN DROP PLAN
  (the ART-046 precedent): 243 dropped —
  188 lowest-detail free + 55 sign-ink
  EDGE columns (≤20 ink px, edge curves
  only; glyph stroke cores >20 ink px,
  numeral and lit columns protected at
  exactly once), dropping 613 of 27,902
  sign-ink px (2.2%), shipped sign
  glyph-audited complete; (2) a ROW
  REPEAT PLAN: +178 lowest-detail
  unprotected rows repeated once (each
  source row at most twice), sign/
  numeral/lit rows protected at repeat
  exactly 1. Lit mask asserted EXACTLY
  through both plans: tight box (r≥228,
  g 180–225, b 90–150, g−b≥75) isolates
  6,356 px, zero strays (asset x
  335..391, y 356..468) — one lit
  window. Asset sha256 93c85659…,
  installed by the chunked-append writer
  with readback verify. SIGNATURES
  VERIFIED FOR REAL by the lane and
  re-verified by this pass: op=verify OK
  on all four deliverables (receipt,
  asset, suite, registry), manifest
  entries by artifact sha256 exactly 1
  each, every .sig 152 bytes, all
  committed inside d915dd7, committed
  blobs byte-identical to the signed
  files (asset blob re-verified by this
  pass from HEAD at 93c85659…); the
  lane's 100 paths status-clean after
  its post-commit restore. PROOF: suite
  20/20 (audit recomputed: 353 named,
  exactly 96 dressed; null example
  superseded to Burns Block, way
  264402765); supersede run ONCE with
  counted assertions (376 substitutions:
  91 suites 95→96, null id 297830100 →
  264402765, null label → 'Burns Block'
  in 90 with art021's standing
  generic-label exception, History ×10
  in 021–030, WO34 registry count 98→99
  + EXPECTED_NAMES gain of [297830100,
  'Cecilia House']) and grep-verified
  (92 files carry the new count and null
  check, 0 stale, exactly 10 ART-112
  History blocks); full sweep
  ART-021..112 = 92/92 green, WO34
  404/404 (registry 99), boot test OK.
  Ledger entry 250b739d985cc0f1.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Burns Block (way 264402765),
  ART-113, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 59): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 60 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  59 — ART-113 (Burns Block), noted in
  flight at pass 59 and landed as
  9b302c0. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-114
  (188 Keefer, way 136962402) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-113 — BURNS BLOCK
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-113.md, commit
  9b302c0): the ninety-third advance
  of the RFC-004 art slice, dressed 97
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (9,040 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 9b302c0, and the
  committed receipt blob sha256
  bdaf7120… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  264402765 is 18 West Hastings Street
  — live OSM: building=residential,
  levels 6, start_date 1910,
  name:etymology Patrick Burns,
  heritage link to Canadian Register
  id 8618, read in full: the
  six-storey white glazed-brick
  Edwardian commercial block built
  1909–10 for Patrick Burns of
  P. Burns & Company (head office +
  retail moved from 37 W Cordova;
  symmetrical design, glazed brick,
  massive classically-inspired
  sheet-metal cornice, stone trim,
  main-floor storefront with brick
  pilasters; VHF Site Finder 16–18 W
  Hastings agrees). THE NAME TRAP
  settled from the registers (the
  ART-092 case): the way's wikidata
  tag Q107125481 is a DIFFERENT Burns
  Block — 342 Water Street, DhRs-252,
  built 1899 — fenced off entirely, as
  are the Dominion Building and the
  modern slab immediately east in the
  photograph. DATES DISCLOSED, not
  settled: Register/Site Finder/OSM
  1909–10 vs the 2021 BC Housing
  release's '1908-09' — the portrait
  follows the Register. NO original
  architect named anywhere (the 2011
  rehabilitation was Bruce Carscadden
  Architect for Reliance — renovation
  only). LIFE RECORDED: SRO closed
  March 2006 on Fire By-law
  violations; HRA rehabilitation
  reopened 2011 as 30 micro-loft
  units; purchased by the Province in
  2021, operated by Atira Women's
  Resource Society as supportive
  housing for women. ELEVATION DRAWN:
  the HASTINGS (south, address)
  elevation, west end at the
  portrait's LEFT, from the building's
  own Commons photograph (Mpeel 2022,
  judged SEQUENTIALLY per the ART-105
  hazard rule): five upper floors of
  FOUR wide dark-framed windows each
  (three-pane transom over one large
  pane), white glazed brick, massive
  dentilled dark cornice, dark
  storefront band, barred glazed
  storefront between white brick
  pilasters. SIGN AUDIT: the '18'
  numerals ARE portrayed — permanent
  fabric, photograph-legible, large
  white serif numerals on the dark
  transom panel over the EAST-end
  entrance, placement following the
  photograph, glyph-verified on native
  crops of the master AND the finished
  asset (the '8' waist dealt chunky,
  disclosed); the flanking notice
  boards are changeable dressing,
  recorded not transcribed; no other
  lettering exists on this elevation.
  MASTERS (two generations, sequential
  audit): master-a ACCEPTED (exactly
  ONE lit window, third upper row
  third bay, pale amber core; dealt
  defects disclosed: warm halo on the
  brick around the lit window + warm
  gradient in the window above — the
  tight box isolates the pane's 2,292
  px bright core with zero strays —
  faint vertical seams between bays,
  entrance dealt as a plain dark
  door); master-b REJECTED (storefront
  dealt as gridded glass blocks
  against the photograph's barred
  storefront, facade over-tall, '18'
  panel undersized). BUILD (native
  pixels only, zero resampling):
  content 1170×1568 grown to asset
  1302×1522 (exactly 2× the draw rect)
  by (1) a COLUMN REPEAT PLAN: +132
  lowest-detail unprotected columns
  repeated once, numeral-ink and lit
  columns protected at exactly once
  (the ART-046 rule); (2) a ROW DROP
  PLAN: −46 lowest-detail unprotected
  rows dropped, numeral-ink and lit
  rows protected, never dropped. Lit
  mask asserted EXACTLY through both
  plans (asset x 737..818, y
  654..723). Asset sha256 5fde821a…,
  installed by the chunked-append
  writer with readback verify; build
  DETERMINISTIC (a re-run reproduced
  the asset byte-for-byte).
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries by
  artifact sha256 exactly 1 each,
  every .sig 152 bytes, all committed
  inside 9b302c0, committed blobs
  byte-identical to the signed files
  (asset blob re-verified by this pass
  from HEAD at 5fde821a…); the lane's
  101 paths status-clean after its
  post-commit restore. PROOF: suite
  19/19 (palette floors recalibrated
  to this portrait and floored below
  measured: 81.1% painted, 25.4% white
  glazed brick, 48.6% dark glass,
  27.7% dark trim; audit recomputed:
  353 named, exactly 97 dressed; null
  example superseded to 188 Keefer,
  way 136962402); supersede run ONCE
  with counted assertions (380
  substitutions: 92 suites 96→97, null
  id 264402765 → 136962402, null label
  → '188 Keefer' in 91 with art021's
  standing generic-label exception,
  History ×10 in 021–030, WO34
  registry count 99→100 +
  EXPECTED_NAMES gain of [264402765,
  'Burns Block']) and grep-verified
  (93 files carry the new count and
  null check, 0 stale, exactly 10
  ART-113 History blocks); full sweep
  ART-021..113 = 93/93 green, WO34
  408/408 (registry 100), boot test
  OK. Ledger entry 1c47e7c335fc66f8.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: 188 Keefer (way
  136962402), ART-114, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 60): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 61 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  60 — ART-114 (188 Keefer), noted in
  flight at pass 60 and landed as
  c88a035. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-115
  (Saint James Place, way 1356080984) is
  IN FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-114 — 188 KEEFER
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-114.md, commit
  c88a035): the ninety-fourth advance
  of the RFC-004 art slice, dressed 98
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (10,681 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside c88a035, and the
  committed receipt blob sha256
  ac731be8… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  136962402 is ONE development — 188
  Keefer Street (formerly 611 Main
  Street), Westbank, W.T. Leung
  Architects Inc., completed 2016
  (rezoning approved 2013, first
  application under the Rezoning Policy
  for Chinatown South; CHAPC 2013:
  'a 17 storey mix-use commercial and
  residential building'; UDP 2013:
  'a 17-storey tower, visually preceded
  by a streetwall of 6-storeys along
  Main Street'); 134 market condos +
  22 seniors rental units; strata
  EPS3444. STOREY COUNTS DISCLOSED, not
  settled: design record 17 vs council
  memo 16 vs rental listing 14 vs
  strata marketing 21 — the portrait
  follows 17 (6-storey streetwall + 11
  tower rows); OSM levels=6 is the
  streetwall count only. HERITAGE
  NEGATIVE stated plainly: NO CRHP
  entry for 188 Keefer (CRHP 2746 is
  218 Keefer / Keefer Rooms — fenced
  off, as are the Keefer Block at 189
  Keefer, BLUESKY Chinatown, Chinatown
  Plaza and Keefer Rooms).
  PHOTOGRAPHS judged SEQUENTIALLY (the
  ART-105 hazard rule): the Commons
  'Keefer & Main' photograph (Xiquinho
  Silva 2017) depicts a brick TURRET
  building at the same intersection
  that is NOT 188 Keefer — proven
  against the building's own listing
  photographs, fenced off, grounds
  nothing; the facade evidence is the
  building's own MLS listing
  photographs (R3174611): podium view
  (dark charcoal-brick streetwall, red
  panel section stepping down east
  along Keefer, white tower behind
  with red strip, podium trees),
  entrance view (red back-painted-glass
  section, bronze lattice screen,
  carved stone guardians, gold '188'
  numerals on the transom bar,
  native-crop verified), aerial (white
  tower, glass-railed balconies, red
  accent strip, terraced gardens).
  ELEVATION DRAWN: the KEEFER (north,
  address) elevation, west end at the
  portrait's LEFT. SIGN AUDIT: the
  '188' numerals ARE portrayed —
  permanent fabric, photograph-legible,
  plain-stroke '1' and two two-loop
  '8's, gold serif on the dark transom
  over the double doors, placement per
  the photograph, glyph-verified on
  native crops of the master AND the
  shipped asset; tenant signage (BMO
  fascia, JUKE blade sign + awning) is
  changeable dressing, recorded not
  transcribed; no other permanent
  lettering on this elevation. MASTERS
  (four generations, sequential audit):
  master-a ACCEPTED for the tower (17
  dealt rows, red strip, tree terrace,
  exactly ONE lit window, warm amber
  core); master-b ACCEPTED for the
  streetwall (brick parapet + precast
  cornice, red step-down with terrace
  planters, lattice entrance, '188'
  glyph-verified; brick dealt 4 upper
  rows and split dealt ~43/57 vs
  photograph ~55/45, both disclosed);
  master-c REJECTED (TWO lit windows);
  master-d REJECTED (weakest rows in
  both zones). BUILD (native pixels
  only, zero resampling): the lane's
  first build FAILED its seam in two
  iterations — a row-640 crop
  decapitated the brick cornice and
  differential zone stretching tore the
  seam — and was REBUILT as an
  ART-111-family PANEL JOIN WITH A
  200-ROW MASKED OVERLAP: panel-T from
  master-a (six tower floor units
  deleted 17 → the documented 11 rows
  with the lit unit protected and its
  mask asserted unchanged, columns
  zone-grown; lit + strip columns at
  exactly once); panel-S from master-b
  (crop from master row 440 keeping the
  parapet + precast cornice the first
  build's 640 crop decapitated; brick
  floor-unit duplication over the brick
  segment only → ground + 5 upper = the
  documented 6 storeys, red keeps 4 and
  steps lower; column drop with
  per-segment quotas 62 brick / 82 red
  after an unquota'd drop ate the brick
  segment in the rejected build); joined
  through the masked overlap (panel-T
  pixel wins where non-plum; cornice +
  seam planters show through its
  margins; the plum-tone distance
  between the panels disclosed); final
  plans = a global column plan + PER-ZONE
  row plans (tower, streetwall) after a
  single global plan tore the seam in
  the rejected build; every source line
  ≤ 2 total, lit/strip/numeral/duplicated
  lines exactly once in the final plan
  (usage ledger asserted). Dealt
  defects disclosed: master-a's tower
  wide in frame (~79% of streetwall
  width joined vs ~60% real); the
  two-generation seam (master-b's tower
  base + podium trees beneath
  master-a's terrace, its red strip
  continuing master-a's). LIT WINDOW:
  exactly one ships (tower, warm
  amber); the tight box isolates 941 px
  asserted EXACTLY pre/post plan: 938
  in the window + exactly 3 px of '188'
  numeral ink at (1723, 2584..2586) —
  the ART-111 honest scoping, measured
  not hidden. Asset 2402×2861 (exactly
  2× the draw rect), sha256 37dd40c6…,
  installed by the chunked-append
  writer with readback verify; build
  DETERMINISTIC (a re-run reproduced
  the asset byte-for-byte).
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries by
  artifact sha256 exactly 1 each,
  every .sig 152 bytes, all committed
  inside c88a035, committed blobs
  byte-identical to the signed files
  (asset blob re-verified by this pass
  from HEAD at 37dd40c6…); the lane's
  102 paths status-clean after its
  post-commit restore. PROOF: suite
  19/19 (palette floors recalibrated
  and floored below measured: 75.4%
  painted, 11.0% white concrete, 10.2%
  red glass, 62.2% dark; audit
  recomputed: 353 named, exactly 98
  dressed; null example superseded to
  Saint James Place, way 1356080984);
  supersede run ONCE with counted
  assertions (371 substitutions +
  History ×10 in 021–030 + WO34
  registry count 100→101 and
  EXPECTED_NAMES gain) and
  grep-verified (94 files carry the new
  count + null check, 0 stale, exactly
  10 ART-114 History blocks); full
  sweep ART-021..114 = 94/94 green,
  WO34 412/412 (registry 101), boot
  test OK. Ledger entry
  bfc0aae5c0efb5f9. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Saint James Place (way
  1356080984), ART-115, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 61): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 62 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  61 — ART-115 (Saint James Place), noted
  in flight at pass 61 and landed as
  21b08b8. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-116
  (Chinese Nationalist League Building,
  way 297618721) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as the receipt states
  them: no entry below promotes a
  boundary its receipt did not.
- RFC004 ART-115 — SAINT JAMES PLACE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-115.md, commit
  21b08b8): the ninety-fifth advance
  of the RFC-004 art slice, dressed 99
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (9,570 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 21b08b8, and the
  committed receipt blob sha256
  069cec99… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  1356080984 is ONE building — Saint
  James Place, 340 East Cordova Street,
  a non-profit seniors' apartment
  building, occupancy year 1999,
  operated by St. Luke's Home Society
  (City of Vancouver Non-Market Housing
  inventory index 368: 27 seniors'
  units = 17 one-bedroom + 10
  two-bedroom; the City sponsor search
  agrees); live OSM: apartments, flats
  27, operator BC Housing,
  wheelchair=yes, NO building:levels
  tag; BC Housing's Zone 6 listing
  classes it NP with codes D,M,R,W.
  CONFLICTS DISCLOSED, never harmonized:
  the way's 'operator BC Housing' vs
  the City's sponsor of record; and the
  name variant — City 'St. James Place'
  vs geometry/OSM 'Saint James Place'
  (the registry keeps the geometry's
  spelling). FOOTPRINT: 22.9 m Cordova
  frontage, main block ~19 m deep + a
  rear wing reaching 35.5 m under the
  eastern two-thirds. HERITAGE
  NEGATIVES stated plainly: NO CRHP
  entry for 340 East Cordova, NO VHF
  Site Finder entry (the location
  pattern that resolves for 309 returns
  404 for 340), NOT in the Heritage
  By-law Schedule B. FENCED OFF:
  St. Luke's Home, 309 East Cordova
  (Schedule B-listed 1923 Sharp &
  Thompson, now St Luke's Court — a
  different building across the street
  sharing the operator's name);
  St. James' Anglican Church, 303 East
  Cordova (its Commons photograph is
  the image attached to this way's
  Mapcarta page and the top image-search
  hit for the way — the ART-113/114
  trap in image-attachment form);
  Cordova House, 368 East Cordova;
  340 Cambie Street; St. James House
  (UBC); the Tweedale Block; the James
  McCready Residence, 129 East Cordova.
  PHOTOGRAPHS — the disclosed negative
  (the ART-077/112 pattern): NO
  photograph of this building could be
  inspected after an exhausted hunt —
  Commons geosearch within 300 m
  returned 50 files, none depicting it;
  the two nearest candidates judged
  SEQUENTIALLY (the ART-105 hazard rule)
  depict the church's CHAPEL (incised
  'CHAPEL' lettering, sha256 2170f24c…)
  and the Tweedale Block on East
  Hastings (0a78a8f1…); the BC Housing
  details page (building 865, the way's
  own website tag) could not be fetched
  and has no Wayback snapshot; the City
  Archives and the vancouver.ca project
  page are Cloudflare-gated (403,
  confirmed live); OpenStreetCam
  returned no coverage. The portrait is
  therefore dealt from DOCUMENTED FACTS
  (1999 build, 22.9 m Cordova frontage,
  27 seniors' units over the documented
  footprint, wheelchair access) with
  every dealt feature labelled
  JUDGEMENT: FOUR storeys (no source
  states a count), red-brown brick, a
  six-across punched-window grid, a
  central entrance. Site history
  recorded: Japanese-Canadian residents
  1930, 'Vacant' 1942 (the uprooting),
  'Occupied' 1943, W.L. Brewer 1949.
  ELEVATION DRAWN: the CORDOVA (north,
  address) elevation, west end at the
  portrait's LEFT. SIGN AUDIT: NO
  lettering is portrayed — none is
  proven, so none is invented. MASTERS
  (two generations, sequential audit):
  master-a ACCEPTED (1120×2240, sha256
  ddbc564f…: four brick storeys, string
  courses, exactly ONE lit window, no
  lettering); master-b REJECTED
  (1280×1920, d73a6950…: FIVE dealt
  storeys, stucco finish, storefront
  ground floor). BUILD (native pixels
  only, zero resampling): content
  984×1522 → asset 1468×2338 (exactly
  2× the draw rect) by a COLUMN REPEAT
  PLAN (+416 lowest-detail unprotected
  columns) and a ROW REPEAT PLAN (+748
  lowest-detail unprotected rows), lit
  lines protected at exactly once in
  both plans (the ART-046 rule), every
  source line used at most twice (usage
  ledger asserted), pasted centred on
  the master's plum (72,22,64). LIT
  WINDOW: exactly one ships; the tight
  box isolates exactly 8,162 px
  asserted EXACTLY pre/post plans (asset
  x 1218..1288, y 875..1032), zero
  strays — no amber-family fabric
  competes (no lettering portrayed), so
  no ART-111 scoping is needed. Asset
  sha256 cb18774e…, installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (a re-run
  reproduced the asset byte-for-byte).
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four deliverables
  (receipt, asset, suite, registry),
  manifest entries by artifact sha256
  exactly 1 each, every .sig 152 bytes,
  all committed inside 21b08b8,
  committed blobs byte-identical to the
  signed files (asset blob re-verified
  by this pass from HEAD at cb18774e…);
  the lane's 103 paths status-clean
  after its post-commit restore. PROOF:
  suite 18/18; supersede run ONCE with
  counted assertions (375 substitutions
  + History ×10 in 021–030 + WO34
  registry count 101→102 and
  EXPECTED_NAMES gain) and grep-verified
  (95 files carry the new count + null
  check, null example superseded to
  Chinese Nationalist League Building,
  way 297618721; 0 stale, exactly 10
  ART-115 History blocks); full sweep
  ART-021..115 = 95/95 green, WO34
  416/416 (registry 102), boot test OK.
  Ledger entry 23549bed8be01d51.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Chinese Nationalist League
  Building (way 297618721), ART-116, in
  flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 62): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 63 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  62 — ART-116 (Chinese Nationalist
  League Building), noted in flight at
  pass 62 and landed as 5a5a2cf. The
  entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-117
  (Sparrow Chinatown, way 297614066) is
  IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-116 — CHINESE NATIONALIST
  LEAGUE BUILDING BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-116.md, commit
  5a5a2cf): the ninety-sixth advance
  of the RFC-004 art slice, dressed 100
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (11,406 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 5a5a2cf, and the
  committed receipt blob sha256
  7dbfb616… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  297618721 is ONE building — the
  Chinese Nationalist League Building,
  525 Gore Avenue (SE corner of Gore
  Ave × E Pender St); CRHP id 2744 read
  in full ('Nationalist League
  Building', other names Kuomintang
  Building / Chinese Nationalist League
  Building, DhRs-153, recognized
  2003/01/14): built 1920 as the
  Kuomintang's western Canadian
  headquarters, architect W. E.
  Sproat, FOUR storeys, the eastern
  gateway to Chinatown; character-
  defining elements incl. pressed-metal
  cornice, arcading, Diocletian
  windows, pilasters emphasised by
  polychromy, stores with awnings, the
  entry to the main store through the
  door on the corner chamfer, and
  large-scale signage; CSHBA
  corroborates (Heritage Category A).
  WIKIDATA VERIFIED as this building
  before trust (the ART-113
  discipline): the way's tag
  Q130362887 carries CRHP 2744,
  DhRs-153, 525 Gore Avenue, with
  coordinates inside the way's bbox —
  the trap does not fire. NO
  amalgamation, NO predecessor, NO
  name trap, NO spelling variant, NO
  storey conflict (Register/OSM/
  photographs all agree: four
  storeys). PHOTOGRAPHS judged
  SEQUENTIALLY (the ART-105 hazard
  rule): Commons 'KMT Blg.jpg' and
  'Kuomintang Building, 1 June
  2025.jpg'; geosearch neighbours
  fenced; a ground-floor crop confirms
  the chamfer door. ELEVATION DRAWN:
  the GORE (east, address) elevation,
  south at the portrait's LEFT,
  chamfered corner bay face-on at the
  RIGHT: pale yellow painted brick,
  white pilasters + pressed-metal
  cornice, two round-arched Diocletian
  windows + narrow window + chamfer
  window on floor 4, two wide + one
  narrow windows on floors 3–2, barred
  storefronts + chamfer door + yellow
  awning at grade. SIGN AUDIT: the
  gold frieze band reads
  中國國民黨駐加拿大總支部 RIGHT-TO-LEFT,
  glyph-verified character-by-character
  from the building's own 2025
  photograph. DISCLOSED CORRECTION
  (the ART-069/106 class): master-b
  dealt the band in modern LEFT-TO-
  RIGHT order, so master-b's own
  twelve glyph cells were permuted
  into the photograph's right-to-left
  order — a pure column permutation
  inside the strip, multiset-identical
  asserted, the diff confined to the
  strip; two failed attempts disclosed
  (cluster segmentation merged 總 with
  大 and swapped them; peak-picking
  failed its pitch assertion); the
  working method = grid fit from
  measured end-glyph centres; the
  corrected master-b2 was re-read in
  three sequential chunks reading
  部支總大拿加駐黨民國國中 — all twelve
  glyphs complete — and the shipped
  asset's band re-cropped and
  re-verified glyph by glyph; the
  correction is DETERMINISTIC (a
  re-run reproduced it byte-for-byte).
  Recorded, not transcribed: the
  Pender-face band (undrawn elevation,
  its continuation tree-obscured); the
  small blue plaque (NOT
  glyph-verifiable from either
  photograph — dealt as a plain blue
  panel); the awning tenant lettering
  (中華公司 / JONG WAH COMPANY); the
  roof flags are Register
  identification, not facade fabric.
  MASTERS (sequential audit): master-a
  REJECTED (ribbon windows on floors
  2–3 with the whole 3rd-floor ribbon
  lit, content wider than the canvas);
  master-b ACCEPTED as base (correct
  composition, exactly one lit window,
  plaque as plain panel, chamfer door)
  but for the band order corrected
  above. BUILD (native pixels only,
  zero resampling): content 1072×1621
  → 960×1387 by a COLUMN DROP PLAN
  (−112 lowest-detail unprotected
  columns) and a ROW DROP PLAN (−234
  lowest-detail unprotected rows),
  lit/band-glyph/plaque lines
  protected (never dropped), pasted
  centred on a plum canvas. LIT
  WINDOW, honestly scoped (the
  ART-111 precedent): exactly one
  ships (3rd-floor centre); the
  facade's gold glyphs and yellow
  palette share the amber family, so
  the family tight box leaks (7,833
  px) — the invariant is asserted on
  the WINDOW FIELD with a flat-core
  box: exactly 6,722 px in the field
  (asset x 421..582, y 588..767), zero
  in every other window, asserted
  EXACTLY pre/post plans; outside the
  field the box's pixels are the
  disclosed amber-family fabric —
  1,060 px of band-glyph shading
  (asset y 430..524) + 100 px of
  awning highlights (y 1167..1201) —
  zero anywhere else. Asset 992×1419
  = exactly 2× the draw rect, sha256
  acc5d351…, installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (a
  re-run reproduced the asset
  byte-for-byte). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  by artifact sha256 exactly 1 each,
  every .sig 152 bytes, all committed
  inside 5a5a2cf, committed blobs
  byte-identical to the signed files
  (asset blob re-verified by this pass
  from HEAD at acc5d351…); the lane's
  104 paths status-clean after its
  post-commit restore. PROOF: suite
  19/19 (palette floors floored below
  measured: 90.6% painted, 22.7%
  yellow brick, 33.0% dark; lit field
  6,722 exact, zones 1,060 + 100
  exact, 0 stray); supersede run ONCE
  with counted assertions (379
  substitutions + History ×10 in
  021–030 + WO34 registry count
  102→103 and EXPECTED_NAMES gain)
  and grep-verified (96 files carry
  the new count + null check, null
  example superseded to Sparrow
  Chinatown, way 297614066; 0 stale,
  exactly 10 ART-116 History blocks);
  full sweep ART-021..116 = 96/96
  green, WO34 420/420 (registry 103),
  boot test OK. Ledger entry
  95da2282a187e3cb. Boundary:
  TEST-VERIFIED at the data level.
  The portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Sparrow Chinatown (way
  297614066), ART-117, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 63): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 64 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  63 — ART-117 (Sparrow Chinatown),
  noted in flight at pass 63 and landed
  as 973d027. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-118
  (Brixton Flats, way 963624584) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-117 — SPARROW CHINATOWN
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-117.md, commit
  973d027): the ninety-seventh advance
  of the RFC-004 art slice, dressed 101
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (11,167 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 973d027, and the
  committed receipt blob sha256
  16b66e9f… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  297614066 is ONE building — Sparrow
  Chinatown, 239 Keefer Street (live
  OSM: building=apartments, flats 25,
  levels 8, website
  sparrowchinatown.com; nodes lat
  49.27954..49.27986, lon
  −123.09841..−123.09819; a ~16.2 ×
  36.3 m mid-block lot on the south
  side of Keefer between Columbia and
  Gore). The City permit record (UDP
  minutes 2017-09-06 RZ-2017-00703;
  CHAPC DP-2017-00703): 8 storeys —
  retail + mezzanine, office 2–3, 25
  market dwelling units 4–8, two
  levels of underground parking via a
  lane car elevator; developer
  Rendition Developments, architect
  Mallen Gowing Berzins Architecture
  (MGBA); completed 2024, strata
  EPS10783. STOREY CONFLICT DISCLOSED,
  not settled: resale marketing says 9
  storeys and a strata unit numbered
  903 exists; the portrait follows the
  permit record's EIGHT. Earlier
  project name 'Keefer Gardens'
  disclosed. HERITAGE NEGATIVE: NO
  CRHP entry for 239 Keefer (the Keefer
  entries are other addresses: 135,
  218 (CRHP 2746, fenced in ART-114),
  658, 828, 1024); the predecessor was
  the single-storey Chinatown
  Supermarket, demolished; NO
  amalgamation, NO name trap.
  PHOTOGRAPHS judged SEQUENTIALLY (the
  ART-105 hazard rule): NO Commons
  photograph of the building exists
  (300 m geosearch = neighbours only);
  the facade is grounded in the
  building's own MLS R3170614 gallery,
  judged one photograph at a time —
  aerials mls-14 (3072×1728,
  dacd9749…) and mls-26 (b2a079f6…,
  the listing's own location pin on
  this building) + native PIL crops of
  the face and the ground floor; the
  Livabl presale RENDERING grounds
  nothing. DISCLOSED INCIDENT: gallery
  files 21–30 were lost to a
  write-layer flake mid-hunt and
  re-downloaded with sha256 identical
  to the first download. ELEVATION
  DRAWN: the KEEFER (north, address)
  elevation, west at LEFT: light
  board-formed concrete frame, three
  bays of full-height dark glass with
  balconies and dark slat screens,
  pale mint blinds, dark retail
  storefronts under flat black
  canopies, thick black parapet band,
  rooftop terrace with planters and
  small trees, set-back penthouse.
  SIGN AUDIT: NO lettering portrayed —
  no permanent facade lettering is
  legible on the built building in
  either photograph (native crops
  inspected); the 2017 PROPOSAL
  rendering's Chinese-character band
  was NEVER BUILT and is not portrayed;
  the ground-floor 'For Sale' leasing
  posters are changeable dressing,
  recorded not transcribed; the
  neighbours' awning signs stand on
  their own fabric (the ART-100/101
  rule). MASTERS (sequential audit):
  master-a ACCEPTED as base (1120×2240,
  7d69b41e…: correct composition,
  balconies dealt, exactly one lit
  window, no lettering) BUT deals TEN
  glazed shaft rows against the
  documented seven; master-b REJECTED
  (1120×2240, beef392c…: eight rows,
  NO balconies dealt, flatter frame).
  BUILD (native pixels only, zero
  resampling): content = the largest
  connected component at dist>45 from
  the corner-median plum (57,30,51) —
  768×2019, the background inside the
  bbox flattened to the plum
  (disclosed; the lit count asserted
  unchanged by the flattening) — then
  (1) FLOOR-UNIT DELETION (the ART-114
  precedent): three complete shaft
  units (U2, U6, U9, segmented on the
  measured concrete band centres)
  deleted, 10 dealt rows → the
  documented 7, the lit unit U4
  protected; (2) COLUMN REPEAT PLAN
  (+234) and (3) ROW REPEAT PLAN
  (+768), lowest-detail unprotected
  lines, every source line used at
  most twice, lit lines at exactly
  once; built content 1002×2348 pasted
  centred (16 px margins) on a plum
  canvas. LIT WINDOW: exactly one
  ships (centre bay); the tight box
  (r>=200, g 120..195, b 55..135,
  r-b>=85) isolates exactly 5,580 px,
  all inside the window (asset x
  466..591, y 1126..1192), ZERO strays
  asset-wide — no amber-family fabric
  competes, so no ART-111 scoping is
  needed; asserted exactly pre/post
  every plan. Asset 1034×2380 =
  exactly 2× the draw rect (bounds
  516.86 × 1164.16 px plus heightPx
  26), sha256 a294e3c8…, installed by
  the chunked-append writer with
  readback verify; build DETERMINISTIC
  (a re-run reproduced the asset
  byte-for-byte). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  by artifact sha256 exactly 1 each,
  every .sig 152 bytes, all committed
  inside 973d027, committed blobs
  byte-identical to the signed files
  (asset blob re-verified by this pass
  from HEAD at a294e3c8…); the lane's
  105 paths status-clean after its
  post-commit restore. PROOF: suite
  18/18 (palette floors floored below
  measured: 73.7% painted, 29.1%
  concrete, 67.1% dark; lit 5,580
  exact asset-wide, 0 strays);
  supersede run ONCE with counted
  assertions (383 substitutions +
  History ×10 in 021–030 + WO34
  registry count 103→104 and
  EXPECTED_NAMES gain) and
  grep-verified (97 files carry the
  new count + null check, null example
  superseded to Brixton Flats, way
  963624584; 0 stale, exactly 10
  ART-117 History blocks); full sweep
  ART-021..117 = 97/97 green, WO34
  424/424 (registry 104), boot test
  OK. Ledger entry 0ec4489c88a51566.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Brixton Flats (way
  963624584), ART-118, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 64): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 65 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  64 — ART-118 (Brixton Flats), noted in
  flight at pass 64 and landed as
  5a4cca0. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-119
  (Moon Gate, way 1369715858) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-118 — BRIXTON FLATS
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-118.md, commit
  5a4cca0): the ninety-eighth advance
  of the RFC-004 art slice, dressed 102
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (12,707 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 5a4cca0, and the
  committed receipt blob sha256
  3d971a2c… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  963624584 is ONE building — Brixton
  Flats, 303 East Pender Street (live
  OSM: building=apartments,
  roof:shape=flat, website
  brixtonflats.com; NO building:levels
  tag and NO wikidata tag — the
  ART-113 external-identifier check ran
  and there is no tag to distrust;
  nodes lat 49.28043..49.28076, lon
  −123.09725..−123.09692; north side of
  E Pender at the NE corner of Gore,
  proven from the same bbox fetch: the
  Gore road way, the Pender band, and
  the Lee Benevolent building at 313 E
  Pender sharing the way's east edge).
  A six-storey woodframe Passive House
  rental building with retail at
  grade, completed 2018, developer GMC
  Projects (Jordan Milne), architect
  Gair Williamson (City CHAPC agenda
  2015-10-13, DE 418996, the site
  formerly 450 Gore Street); City
  Council supported the rezoning (RT-3
  to CD-1) 2015-03-03. JLL offering
  brochure: 56 suites, site 9,526 sq
  ft, Passive House certified; ground
  retail: Kevin & Kevin Juice Bar &
  Coffee, GlosSalon, Barbara Restaurant
  (its own address 305 E Pender).
  CONFLICTS DISCLOSED, not settled:
  suites 56 (JLL) vs 59 (Changing
  Vancouver); completion 2018 (JLL and
  most listings) vs 'built in 2017'
  (apartments.com); storeys SIX (JLL,
  the City rezoning, Changing
  Vancouver) vs a Zillow listing field
  'Stories: 5' — the portrait follows
  SIX. HERITAGE NEGATIVE: NO CRHP entry
  for 303 E Pender; a 2018 new-build,
  no register listing for it or any
  predecessor. The rezoning's Council
  condition for a new mural on the EAST
  wall (above the Lee Benevolent
  Association building, 313 E Pender)
  is recorded, not portrayed — the east
  elevation is not drawn. FENCED OFF:
  the Chinese Nationalist League
  Building (ART-116) across Pender,
  First United (ART-111) a block north.
  PHOTOGRAPHS judged SEQUENTIALLY (the
  ART-105 hazard rule): NO Commons
  photograph exists (300 m geosearch =
  zero files); the facade is grounded
  in the JLL brochure cover photograph
  (2839×3672, bf9f9a9c…: SW corner view)
  + native PIL crops of the face and
  ground floor, the brochure aerial
  (1893×1501, 24193b6e…), and the
  Changing Vancouver 2025 photograph
  (59819cf2…); brixtonflats.com is
  Cloudflare-gated and grounded
  nothing. ELEVATION DRAWN: the PENDER
  (south, address) elevation, west at
  LEFT: ground floor (mustard fascia
  band, frosted teal storefronts,
  recessed east entrance, plain purple
  blade panel) + five residential rows
  of six paired windows in deep
  mustard-yellow recessed frames, the
  third column wider with frosted white
  spandrel panels, light warm-grey
  brick, thin pale parapet coping.
  SIGN AUDIT: NO lettering portrayed —
  no permanent facade lettering or
  address numerals are legible on this
  elevation in any photograph inspected
  (native crops checked); the '305'
  marking described in a GMC Projects
  social post could not be
  glyph-verified on the Pender
  elevation — recorded, not transcribed;
  the purple Barbara blade sign is
  dealt as a PLAIN purple panel (the
  ART-116 precedent), its tenant
  lettering recorded not transcribed;
  tenants' fascia signage and the 'For
  Lease' poster are changeable
  dressing, recorded not transcribed.
  MASTERS (sequential audit): master-a
  ACCEPTED as base (1120×2240,
  5f28bd5b…: correct window treatment,
  spandrel column, fascia band, teal
  storefronts, east entrance, blade
  panel, exactly one lit window, no
  lettering) BUT deals SIX residential
  rows against the documented FIVE and
  FIVE window columns against the
  documented SIX; master-b REJECTED
  (1920×1280, 393a9eae…: counts right
  but a full-height white panel stripe
  over the middle columns that does not
  exist on the built building, small
  square windows, no spandrel column).
  BUILD (native pixels only, zero
  resampling): content = master-a's
  bbox at dist>45 from the
  corner-median plum (89,25,91),
  1063×1892 — then (1) ROW-UNIT
  DELETION (the ART-114/117 precedent):
  the bottom residential unit deleted,
  6 dealt rows → the documented 5, the
  lit unit protected; (2) BAY-UNIT
  DUPLICATION (the horizontal analogue
  of ART-114's floor-unit duplication):
  the plain fourth column unit
  duplicated once, 5 dealt columns →
  the documented 6, the spandrel
  column stays third from the left,
  the lit column untouched; (3) COLUMN
  REPEAT PLAN (+262) and (4) ROW REPEAT
  PLAN (+778), lowest-detail
  unprotected lines, every source line
  at most twice, lit lines at exactly
  once; built content 1513×2409 pasted
  centred (16 px margins) on a plum
  canvas. LIT WINDOW: exactly one ships
  (third residential row, first
  column); the mustard frames share the
  amber family (the ART-111/116
  situation), so the invariant uses the
  flat-core box (r>=238, g<=165, b<=80,
  r-g>=75) isolating exactly 754 px,
  all inside the lit panes (asset x
  206..274, y 984..1054), ZERO strays
  asset-wide, asserted exactly after
  every build step. Asset 1545×2441 =
  exactly 2× the draw rect (bounds
  772.29 × 1162.72 px plus heightPx
  58), sha256 9f009406… (1,417,294
  bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (a re-run
  reproduced the asset byte-for-byte).
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four deliverables
  (receipt, asset, suite, registry),
  manifest entries by artifact sha256
  exactly 1 each, every .sig 152 bytes,
  all committed inside 5a4cca0,
  committed blobs byte-identical to the
  signed files (asset blob re-verified
  by this pass from HEAD at
  9f009406…); the lane's 106 paths
  status-clean after its post-commit
  restore. PROOF: suite 20/20 (palette
  floors floored below measured: 88.5%
  painted, 16.3% brick, 8.5% gold,
  35.2% dark, 6.2% teal; lit 754 exact
  asset-wide, 0 strays); supersede run
  ONCE with counted assertions (387
  substitutions + History ×10 in
  021–030 + WO34 registry count
  104→105 and EXPECTED_NAMES gain) and
  grep-verified (98 files carry the new
  count + null check, null example
  superseded to Moon Gate, way
  1369715858; 0 stale, exactly 10
  ART-118 History blocks); full sweep
  ART-021..118 = 98/98 green, WO34
  428/428 (registry 105), boot test
  OK. Ledger entry 1a55aa8ea53b0c3c.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Moon Gate (way
  1369715858), ART-119, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 65): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 66 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  65 — ART-119 (Moon Gate), noted in
  flight at pass 65 and landed as
  e0a313b. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-120
  (Water Street Garage, way 136571589)
  is IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-119 — MOON GATE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-119.md, commit
  e0a313b): the ninety-ninth advance
  of the RFC-004 art slice, dressed 103
  of 353 named polygons. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (13,515 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside e0a313b, and the
  committed receipt blob sha256
  fb7254b9… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  1369715858 is a STRUCTURE, not a
  building — live OSM: building=roof,
  layer=2, roof:colour #716c72, the
  ~5.0 × 4.9 m roof polygon over the
  Moon Gate inside the Dr. Sun Yat-Sen
  Classical Chinese Garden, 578 Carrall
  Street (garden way 456158488; CRHP id
  20664 read in full: completed 1986,
  the first authentic Ming
  Dynasty-style scholar's garden built
  outside China; the Moon Gate is NOT
  individually named in the register's
  character-defining elements,
  disclosed); NO levels/address/
  wikidata tags — the ART-113 check
  ran, nothing to distrust and nothing
  to lean on; the gate touches the Main
  Courtyard (way 1369715857) west and
  the Double Corridor (way 1369715859)
  south; the Jade Water Pavilion (way
  1369715860) is a different structure,
  fenced off. PHOTOGRAPHS judged
  SEQUENTIALLY (the ART-105 hazard
  rule): DISCLOSED NEGATIVE — NO
  verified face-on photograph of this
  exact gate after an exhausted hunt
  (Commons category ~110 files + 300 m
  geosearch reviewed; the official
  Visitor Guide PDF truncated on every
  download and grounded nothing); the
  portrait rests on the OSM record, the
  register entry and the complex's
  documented moon-gate type (a Commons
  through-the-gate photograph — its
  Flickr GPS falls outside both garden
  polygons, disclosed: it proves the
  TYPE, not this gate); two grisel.net
  circular-opening photographs fenced
  off as pavilion-screen fabric.
  ELEVATION DRAWN: the WEST elevation
  facing the Main Courtyard — white
  plastered wall, centred circular
  opening with grey stone ring
  surround, dark grey tile roof band
  with upturned eave ends, dark
  red-brown lattice doors opened flat
  against the wall, grey stone
  threshold step, ONE amber lantern
  glowing in the dark passage inside
  the circle; dealt specifics beyond
  the documented type labelled
  JUDGEMENT. SIGN AUDIT: NO lettering
  portrayed — the one photographed wall
  plaque is illegible AND that
  photograph's gate identity is
  unproven, so the plaque is OMITTED
  entirely, recorded, not transcribed.
  MASTERS (sequential audit): master-a
  ACCEPTED (1280×1920, 9c9c7c92…:
  square wall, single roof, ring,
  doors, step, exactly one lantern, no
  lettering); master-b REJECTED
  (1920×1280, 55118488…: a triple-roof
  gatehouse range for a square 5×5 m
  gate block). BUILD (native pixels
  only, zero resampling): content =
  master-a's bbox at dist>45 from its
  corner-median plum (68,29,72),
  1244×1451 — then TWO DISCLOSED
  EVENTS: (1) a first build on the
  ART-116 detail-ranked drop plan was
  REJECTED ON VISUAL AUDIT
  (deterministic and lit-exact, but at
  ~4× reduction the drop acted as a
  detail-maximizing crop — wall shed
  entire, ring vanished, doors
  survived, composition collapsed;
  discarded); (2) the shipped build =
  measured BACKGROUND FLATTENING (the
  ART-117 precedent, threshold dist
  ≤30: 352,465 px to the family plum
  (89,25,91), zero of them inside the
  circular opening) + UNIFORM-STRIDE
  SHED (the ART-078 precedent): evenly
  spaced lines to 287×368, composition
  preserved; built content pasted
  centred (16 px margins) on a plum
  canvas. LIT ELEMENT: exactly one
  ships — the amber lantern in the
  passage (the gate has no windows);
  the tight box (r>=200, g 120..195, b
  55..135, r-b>=85) isolates exactly
  2,857 px on the master, all inside
  the lantern, zero strays; the shed
  sheds lit lines at the uniform rate —
  protection DECLINED because the
  lantern's 88 source columns would
  consume 28% of the width budget (the
  ART-078 starvation lesson) — so the
  shipped count is the measured shed
  subset: exactly 161 px (field x
  168..187, y 210..241), zero strays,
  asserted in build and suite. Asset
  319×400 = exactly 2× the draw rect
  (bounds 159.53 × 158.16 px plus
  heightPx 42), sha256 4c9df8c5…
  (134,379 bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (a re-run
  reproduced the asset byte-for-byte).
  ONE IN-FLIGHT CORRECTION recorded:
  the suite's first heightPx
  replication was a wrong name-based
  variant (39 vs the family's id-based
  42) — caught by the suite's own
  height check, fixed to the
  WO34/ART-suite formula, asset
  unchanged. SIGNATURES VERIFIED FOR
  REAL by the lane and re-verified by
  this pass: op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries by
  artifact sha256 exactly 1 each, every
  .sig 152 bytes, all committed inside
  e0a313b, committed blobs
  byte-identical to the signed files
  (asset blob re-verified by this pass
  from HEAD at 4c9df8c5…); the lane's
  107 paths status-clean after its
  post-commit restore. PROOF: suite
  27/27 (palette floors floored below
  measured: 66.5% painted, 11.2% white
  plaster, 11.7% roof grey, 4.0% door
  red-brown, 71.8% dark; lit ≥120 of
  the measured 161, all inside the
  lantern field); supersede run ONCE
  with counted assertions (391
  substitutions + History ×10 in
  021–030 + WO34 registry count 105→106
  and EXPECTED_NAMES gain) and
  grep-verified (99 files carry the new
  count + null check, null example
  superseded to Water Street Garage,
  way 136571589; 0 stale, exactly 10
  ART-119 History blocks); full sweep
  ART-021..119 = 99/99 green, WO34
  432/432 (registry 106), boot test
  OK. Ledger entry 8511ab1235c7111a.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Water Street Garage
  (way 136571589), ART-120, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 66): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 67 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  66 — ART-120 (Water Street Garage),
  noted in flight at pass 66 and landed
  as eef7078. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-121
  (China Maple Hall, way 298855113) is
  IN FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-120 — WATER STREET GARAGE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-120.md, commit
  eef7078): the hundredth advance of
  the RFC-004 art slice, dressed 104 of
  353 named polygons. BOOKING VERIFIED
  on all four legs by this pass: receipt
  on disk (13,571 bytes, .sig 152
  bytes), wsign verify OK, present
  inside eef7078, and the committed
  receipt blob sha256 f9a99230…
  matching the signed file (manifest
  entry for that sha256: exactly 1).
  IDENTITY PROVEN BEFORE ANY MASTER WAS
  TRUSTED — the ART-110 pattern again:
  way 136571589 (12 Water Street, OSM
  levels 5) is ONE 2009 development
  amalgamating TWO separately listed
  buildings, proven from the two
  building:part ways inside it, each
  verified against its own register:
  building:part way 1381037747, Nagle
  Brothers Garage (1930, McCarter and
  Nairne, CRHP 2524, wikidata
  Q102362130 verified as THIS building
  — EAST portion), and building:part
  way 1381037748, Roberts Building,
  alt_name Cordage Building (1911,
  Hugh Braunton, CRHP 2344, wikidata
  Q102361884 verified — WEST portion),
  joined under Acton Ostry/Salient's
  six-storey "Garage" (City HBRP
  DE408878, 34 live/work units,
  Gaoler's Mews courtyard). CONFLICTS
  DISCLOSED, not settled: storeys 5
  (OSM levels; a booking page "Levels
  5") vs 6 (Council HRA, developer,
  strata "34 homes over 6 storeys",
  penthouse PH 602) — the portrait
  follows SIX; suites 34 vs 35 (booking
  page); the Cordage date 1911
  (register + part way) vs the
  developer's own page saying both
  "1889" and "1890"; addresses 12 Water
  (development/outline) vs 10-12 Water
  (garage, VHF) vs 18-20 Water (Roberts
  register). PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule), downloads
  SHA-1-verified against the Commons
  API: "Nagle Brothers Garage 01" (the
  building's own photo: pale blue-grey
  concrete facade, painted sign, one
  row of tall sashes, addition behind
  trees) grounds the Garage facade;
  "18 Water Street yvr" (EXIF-rotated,
  read upright: the Roberts Building's
  white glazed brick facade + set-back
  penthouse) grounds the Roberts
  facade, its 28 Water red-brick
  neighbour and far-edge grey building
  fenced off; "Nagle Brothers Garage
  02" is the Gaoler's Mews courtyard
  INTERIOR (its rooftop GARAGE letters
  recorded, not transcribed); "Nagle
  Brothers Garage R", the register's
  own front-elevation image, shows a
  wide-squat sash rhythm irreconcilable
  with the building's own photograph —
  grounded NOTHING. ELEVATION DRAWN:
  the WATER STREET (north, address)
  elevation, natural street view,
  Garage (east) at LEFT, Roberts (west)
  at RIGHT, bases aligned on the
  storefront grade, the 2009 addition
  above both. SIGN AUDIT: the painted
  WATER STREET GARAGE band with 12
  centred beneath IS portrayed —
  permanent painted facade lettering,
  glyph-verified on native crops of
  the photograph, the accepted master
  and the shipped asset; DISCLOSED: the
  only sign photograph's tree occludes
  GARAGE's first G and clips its final
  E — WATER STREET and the 12 fully
  legible, the word completed from the
  DOCUMENTED NAME (VHF: "it became the
  Water Street Garage"), never a
  guessed letterform; tenant lettering
  is changeable dressing, recorded not
  transcribed; the Roberts door numeral
  18 is door glass, recorded not
  transcribed (ART-083 rule). MASTERS
  (sequential audit): panel-g REJECTED
  (two lit windows, the sash row split
  into two stacked rows, narrow arched
  ground openings); panel-g2 ACCEPTED
  (1344×1792, d84cac25…: one sash row,
  exactly one lit, wide openings,
  glyph-perfect sign, four addition
  floors); panel-r ACCEPTED (1120×2240,
  c84ad8f5…: white brick, pilasters,
  cornice, black storefront with
  projecting centre bay, set-back
  penthouse, no lit windows). BUILD
  (native pixels only, zero
  resampling): ART-110 panel join by
  integer translation only — contents
  1153×1574 + 969×1785 at dist>45 from
  each panel's plum, background
  flattening dist<=30 (231,304 +
  234,762 px), INTERIOR-SLOT CORRECTION
  (the ART-116 class: the first build's
  visual audit caught the masters'
  background leaking through the
  addition's band courses as plum
  slots; 10,282 + 3 interior px filled
  from each column's nearest facade
  pixel; the first build b7636cf4… was
  lit-exact and deterministic and was
  discarded for this defect alone, the
  ART-119 rule), join bases-aligned to
  2122×1785, column-repeat +277 and
  row-repeat +1348 plans (every source
  line at most twice, usage ledger
  asserted; lit lines and the measured
  sign-band rows protected at exactly
  once) to 2399×3133 = exactly 2× the
  draw rect (1199.54 × 1566.64).
  DISCLOSED JOIN DEFECTS: panels dealt
  at different scales (Roberts ~13%
  taller against the real near-equal
  rooflines), a plum party slot at the
  seam, roofline steps at the join. LIT
  INVARIANT EXACT: the tight box
  isolates exactly 8,094 px on the
  shipped asset (one Garage sash
  window, field x 494..586, y
  2073..2303), zero strays, no
  amber-family fabric competing. Asset
  2399×3133, sha256 282b5bd1… (2,107,072
  bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (re-runs
  byte-identical). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  exactly 1 each, every .sig 152 bytes,
  all committed inside eef7078,
  committed blobs byte-identical to the
  signed files (asset blob re-verified
  by this pass from eef7078 at
  282b5bd1…); the lane's 108 paths
  status-clean after its post-commit
  restore, a concurrent lane's staged
  credits/ui work untouched. PROOF:
  suite 26/26 (measured palette: 76.4%
  painted, 9.2% white brick, 9.1%
  blue-grey concrete, 64.5% dark; lit
  exactly 8094); supersede run ONCE
  with counted assertions (395
  substitutions + History ×10 in
  021–030 + WO34 registry 106→107 and
  EXPECTED_NAMES gain) and grep-verified
  (100 suites carry "exactly 104" and
  the China Maple Hall null id
  298855113, 0 stale, "id: 136571589"
  remaining only in suite 120's subject
  checks); full sweep ART-021..120 =
  100/100 green, WO34 436/436 (registry
  107), boot test OK. Ledger entry
  03bd3a13d774746c. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: China Maple Hall (way
  298855113), ART-121, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 67): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 68 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  67 — ART-121 (China Maple Hall),
  noted in flight at pass 67 and landed
  as 6a26af5. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-122
  (Sam Kee Building, way 147226229) is
  IN FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-121 — CHINA MAPLE HALL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-121.md, commit
  6a26af5): the hundred-and-first
  advance of the RFC-004 art slice,
  dressed 105 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (12,304
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 6a26af5, and the
  committed receipt blob sha256
  585be779… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way 298855113
  is ONE building — the main hall of
  the Dr. Sun Yat-Sen Classical Chinese
  Garden, 578 Carrall St. Live OSM:
  building=yes, layer=2, roof:colour
  #898384, name:zh 華楓堂, alt_name
  "Hua Feng Tang"; NO levels, street
  address or wikidata tags — the
  ART-113 check ran, nothing to distrust
  or lean on; ~11.1 × 11.6 m at the
  garden's north end. It shares its
  west edge with the Garden Gift Shop
  (way 298855112, a different building,
  fenced off); the Hall of One Hundred
  Rivers (298855114, the 2004 addition),
  Jade Water Pavilion, Ting and Double
  Corridor are all different structures,
  fenced off. CRHP id 20664 read in
  full — UNLIKE the Moon Gate
  (ART-119), this hall IS individually
  named in the register's
  character-defining elements, with the
  courtyard Taihu rock recorded as
  positioned to direct qi into it.
  Documented (Fête Chinoise 2024,
  Ornamentum 2023, the Garden's own
  site): the hall stands at the
  garden's north end facing SOUTH onto
  the pebble-patterned China Maple
  Courtyard; a formal reception hall
  with an ancestral space (altar table,
  elders' seats), four nan-wood main
  pillars, three interior sections,
  mortise-and-tenon with no nails (52
  Suzhou artisans, opened April 1986);
  a ginkgo (China) and a maple (Canada)
  planted outside its door. NAME
  VARIANT DISCLOSED: grisel.net alone
  calls it the "China-Maple Friendship
  Hall" — every other source and the
  building's own plaque say China Maple
  Hall. STOREYS: no source states a
  count — the portrait follows the
  photographs: ONE, stated plainly.
  PHOTOGRAPHS judged SEQUENTIALLY
  (ART-105 rule), downloads
  SHA-1-verified against the Commons
  API (category 99 files + 300 m
  geosearch 205 files hunted; 75
  thumbnails triaged; six finalists
  judged full-size one at a time):
  "Dr. Sun Yat-Sen Classical Chinese
  Garden 17" (the building's own
  photograph: face-on south front, the
  documented ginkgo and maple flanking
  the door, the ancestral altar visible
  through the open central bay) GROUNDS
  the south elevation; "…05" is the
  view FROM the hall's eave across its
  courtyard (grounds the courtyard, not
  the facade); DSC09829 corroborates
  materials only (its subject front
  unproven); three pond photographs
  depict the JADE WATER PAVILION,
  fenced off. ELEVATION DRAWN: the
  SOUTH (courtyard) elevation — one
  storey, three bays of deep red-brown
  lattice with tan lower panels and
  lattice railings, round pillars,
  broad grey-brown curved tile roof
  with ridge-end ornaments and
  bat-motif drip tiles (register
  character-defining), white plaster
  wall stubs, stone steps and terrace.
  SIGN AUDIT: NO lettering portrayed —
  the 華楓堂 plaque hangs on the
  INTERIOR face above the central
  doorway (native crops: 堂 and 楓
  legible glyph-by-glyph, 華 cut by the
  door frame and fixed by the
  DOCUMENTED NAME, disclosed — the
  ART-120 completion situation);
  interior lettering recorded, not
  transcribed. MASTERS (sequential
  audit): master-a ACCEPTED (1920×1280,
  c1876555…: gentle roof as
  photographed, drip tiles + rafter
  tails, exactly one lit pane in the
  central doors, no lettering);
  master-b REJECTED (eave ends swept
  into horns beyond the photographed
  roofline; white stubs dealt as
  full-height columns). BUILD (native
  pixels only, zero resampling):
  content 1751×971 at dist>45 from the
  corner-median plum; background
  flattening dist<=30 to the family
  plum (1,014,093 px, lit asserted
  unchanged); INTERIOR-SLOT CORRECTION
  (the ART-116/120 class) filled 150 px
  (background showing between the eave
  drip tiles); UNIFORM-STRIDE column
  shed (the ART-078/119 precedent — at
  2.46× one-axis reduction a
  detail-ranked drop would act as a
  crop) 1751→713, and a row shed
  971→844 (stray-bearing rows dropped
  first — a disclosed plan rule — then
  lowest-detail; the lit pane's rows
  protected; pure shed, every source
  line at most once, asserted) to
  exactly 2× the draw rect
  (356.42 × 421.92). The built asset
  passed visual audit (the ART-119
  rule); the horizontal squeeze is the
  draw rect's own, disclosed. LIT
  INVARIANT EXACT: the tight box
  isolates exactly 1,552 px on the
  shipped asset (one lattice pane of
  the central doors, field x 267..305,
  y 343..443), zero strays. Asset
  713×844, sha256 2e921bc0… (595,388
  bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (re-runs
  byte-identical). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  exactly 1 each, every .sig 152 bytes,
  all committed inside 6a26af5,
  committed blobs byte-identical to the
  signed files (asset blob re-verified
  by this pass from 6a26af5 at
  2e921bc0…); the lane's 109 paths
  status-clean after its post-commit
  restore, sibling lanes' credits/ui/
  rust dirt untouched. PROOF: suite
  27/27 (measured palette: 87.5%
  painted, 2.8% white plaster, 23.6%
  roof tile, 23.2% red-brown timber,
  43.6% dark; lit exactly 1552);
  supersede run ONCE with counted
  assertions (399 substitutions +
  History ×10 in 021–030 + WO34
  registry 107→108 and EXPECTED_NAMES
  gain) and grep-verified (101 suites
  carry "exactly 105" and the Sam Kee
  null id 147226229; residual "exactly
  104" only in suite 120's own header
  comments, the family convention);
  full sweep ART-021..121 = 101/101
  green, WO34 440/440 (registry 108),
  boot test OK. Ledger entry
  9cae25f9a628f182. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Sam Kee Building (way
  147226229), ART-122, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 68): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 69 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  68 — ART-122 (Sam Kee Building),
  noted in flight at pass 68 and landed
  as 5763401. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file. ART-123
  (Swift Canadian Packing House
  Extension, way 136251324) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-122 — SAM KEE BUILDING
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-122.md, commit
  5763401): the hundred-and-second
  advance of the RFC-004 art slice,
  dressed 106 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (14,054
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 5763401, and the
  committed receipt blob sha256
  c202db0d… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way 147226229
  is ONE building — the Sam Kee
  Building, 8 West Pender Street. Live
  OSM: building=commercial, levels=2,
  start_date=1913, width=1.5m; live
  edges 1.68/28.47/1.90/29.01 m. CRHP
  id 2814 read in full (1913, Bryan and
  Gillam for Chang Toy's Sam Kee
  Company, after the City expropriated
  most of the lot for the Pender
  widening; Guinness "shallowest
  commercial building in the world";
  character-defining elements incl.
  the shallow envelope, projecting
  second-floor bays, the sloping roof
  over the bays with central pediment,
  the central curved parapet with the
  date 1913, the wood dado, blank side
  walls with single arched ground
  windows and corner quoins).
  WIKIDATA VERIFIED: the way's tag
  Q4263314 is THIS building (label +
  coords inside the bbox + P477 =
  2814 — the ART-116 outcome, not the
  ART-113 trap). CONFLICTS DISCLOSED,
  not settled: depths 1.50 m (ground;
  = the way's width tag) vs 1.8 m
  (upper, through the bays) vs the
  way's own 1.68/1.90 m short edges;
  the owner's renaming "World's Famous
  Building" and the trading name Jack
  Chow Insurance Building stand beside
  the register's name; NO storey
  conflict (register/Wikipedia/OSM
  all say 2 + basement).
  PHOTOGRAPHS judged SEQUENTIALLY
  (ART-105 rule), downloads
  SHA-1-verified against the Commons
  API (category = 19 files): the two
  2024 near-face-on Pender elevations
  GROUND the facade; the Carrall side
  view grounds the end wall (blank,
  blue-grey quoins, one arched ground
  window) and the blade sign's
  placement; the older oblique
  corroborates; the teal mass behind
  the parapet is a taller NEIGHBOUR,
  fenced off; the 1937 photograph
  documents the since-altered
  storefront and grounded nothing.
  ELEVATION DRAWN: the PENDER STREET
  (north, address) elevation, west
  (Carrall) at LEFT. SIGN AUDIT: the
  gold serif 1913 on the central
  curved parapet IS portrayed —
  permanent facade lettering, register
  character-defining, glyph-verified
  on native crops of the photograph,
  the accepted master and the shipped
  asset; the white 8 on the transom
  GLASS is recorded, not transcribed
  (the ART-083/120 rule); the
  projecting Jack Chow Insurance neon
  blade sign and all window neon are
  tenant dressing, recorded not
  transcribed. MASTERS (sequential
  audit): master-b ACCEPTED
  (glyph-perfect 1913, wicket booths,
  dado grilles, exactly one lit pane);
  master-a REJECTED (its third date
  glyph malformed beyond reading —
  "19?3" — and no wicket booths; no
  permutation can repair a glyph never
  dealt).
  BUILD (native pixels only, zero
  resampling): content 2154×713 (bbox
  measured on the ORIGINAL master —
  the flattened background sits at
  dist 50 from the master's own plum,
  disclosed); background flattening
  738,322 px; INTERIOR-SLOT CORRECTION
  measured at ZERO px (this master
  dealt no interior slots); protected
  shed on both axes (sign + lit lines
  at exactly once, 176 columns + 215
  rows protected, every source line at
  most once) to 1795×658 = exactly 2×
  the draw rect; the built asset
  passed visual audit (the ART-119
  rule). LIT INVARIANT HONESTLY SCOPED
  (the ART-111/116/118 precedent): the
  building's gold trim shares the
  amber family — the family tight box
  counts 17,285 px on the asset, of
  which the lit pane's own component
  is exactly 5,510 px (unchanged from
  the master) and 11,775 px are the
  building's own gold trim, disclosed;
  the calibrated flat-core box
  isolates exactly 4,937 px, one
  component (field x 856..903,
  y 208..311), zero strays. Asset
  1795×658, sha256 ff742f3e… (796,202
  bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (re-runs
  byte-identical). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  exactly 1 each, every .sig 152 bytes,
  all committed inside 5763401,
  committed blobs byte-identical to
  the signed files (asset blob
  re-verified by this pass from
  5763401 at ff742f3e…); the lane's
  110 paths status-clean after its
  post-commit restore, sibling lanes'
  credits/ui/rust dirt untouched;
  closure pass 68 landed mid-lane
  touching only FACTORY-QUEUE.md — no
  path overlap. PROOF: suite 27/27
  (measured palette: 92.4% painted,
  13.8% red-brown bay timber, 2.5%
  gold trim, 6.6% canopy glass, 72.9%
  dark; flat-core lit exactly 4937);
  supersede run ONCE with counted
  assertions (403 substitutions +
  History ×10 in 021–030 + WO34
  registry 108→109 and EXPECTED_NAMES
  gain) and grep-verified (102 suites
  carry "exactly 106" and the Swift
  Canadian Packing House Extension
  null id 136251324, 0 stale); full
  sweep ART-021..122 = 102/102 green,
  WO34 444/444 (registry 109), boot
  test OK. Ledger entry
  8f5974e4f2a7e5b7. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Swift Canadian Packing House
  Extension (way 136251324), ART-123,
  in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 69): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 70 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  69 — ART-123 (Swift Canadian Packing
  House Extension), noted in flight at
  pass 69 and landed in TWO commits:
  the lane's first commit 30dcd8b is
  EMPTY (a seq -w double-zero-padding
  bug in its pathspec made the
  temp-index git add fail atomically,
  write-tree fell back to the parent
  tree, and the commit landed with the
  full ART-123 message but no files);
  the REPAIR commit 5de8a63, parented
  on 30dcd8b, carries all 111 paths and
  its message discloses the incident in
  full. ART-123 is booked at 5de8a63 —
  that is where the receipt lives — and
  the incident is carried in the entry
  below exactly as the lane disclosed
  it (repaired forward, no history
  rewritten; the work itself was
  complete and verified before either
  commit — only the first commit's tree
  was wrong). This pass independently
  confirmed the shape: 30dcd8b's
  diff-tree lists 0 files, 5de8a63's
  lists exactly 111. The entry below
  was verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed
  file. ART-124 (Tweedale Block, way
  297424755) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.
- RFC004 ART-123 — SWIFT CANADIAN
  PACKING HOUSE EXTENSION BESPOKE ART
  2026-11-25
  (receipts/RFC004-ART-123.md, commit
  5de8a63): the hundred-and-third
  advance of the RFC-004 art slice,
  dressed 107 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (16,967
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 5de8a63, and the
  committed receipt blob sha256
  0655ed9b… matching the signed file
  (manifest entry for that sha256:
  exactly 1). COMMIT INCIDENT, carried
  exactly as the lane disclosed it:
  the lane's first commit 30dcd8b is
  EMPTY — a seq -w double-zero-padding
  bug in its pathspec made the
  temp-index git add fail atomically,
  write-tree fell back to the parent
  tree, and the commit landed with the
  full ART-123 message but no files.
  The repair commit 5de8a63, parented
  on 30dcd8b, carries all 111 paths
  (staged set counted and inspected
  before write-tree) and its message
  discloses the incident in full.
  Repaired forward, no history
  rewritten; the work itself was
  complete and verified before either
  commit — only the first commit's
  tree was wrong. IDENTITY PROVEN
  BEFORE ANY MASTER WAS TRUSTED: way
  136251324 is the 1918 two-storey EAST
  ADDITION of the Swift Canadian
  Packing House and Office Building —
  the way is the extension, not the
  parent. CRHP id 2523 read in full
  (whole complex, 21 Water Street,
  DhRs-219; the 1912 four-storey plant,
  two storeys added 1925, and the 1918
  east addition with loading bays).
  The addition IS individually named
  in the register's character-defining
  elements (the ART-121 pattern):
  two-storey flat-roofed east block,
  stepped parapets, precast concrete
  sills, brick and concrete raised
  cross patterns on the addition, tan
  brick on the addition's two main
  facades, triple-assembly double-hung
  3-over-1 sash windows, ghosting of
  'Swift Canadian Co.' signs,
  shipping/receiving bays at the rear
  and east side. The PARENT six-storey
  main block is the neighbouring way
  136251338 ("The Packing House", 21
  Water Street, levels 6), sharing the
  party edge (four shared nodes) —
  fenced off. The parent's wikidata
  Q102361160 was CHECKED, not
  inherited: it denotes the whole
  complex (P477 = 2523, coordinates
  inside the main block); this way
  carries NO wikidata or heritage tags
  of its own (the ART-113 check ran —
  nothing to distrust or lean on).
  ADDRESSES DISCLOSED, not settled: 1
  Water Street (OSM this way;
  gastown.org) vs 21 Water Street
  (register; parent way; operator's
  gallery). STOREYS: no conflict for
  this fabric (two everywhere); the
  register's "six storey plus basement"
  headline describes the complex, not
  this two-storey way, disclosed.
  PHOTOGRAPHS judged SEQUENTIALLY
  (ART-105 rule): DISCLOSED HUNT LIMIT
  — the Commons API returned HTTP 429
  after the search/geosearch calls and
  stayed stopped under the rate-limit
  rule, so NO Commons photograph was
  inspected; the GHAPC mural-package
  PDF was Cloudflare-gated. The facade
  is grounded in the operator's own
  gallery photograph of this elevation
  (Low Tide Properties "21-Water-1",
  1800×1200, sha256 a2843421…: face-on
  east elevation from Maple Tree
  Square — tan-brown brick, stepped
  parapet, cross frieze with tie
  plates, three triple 3-over-1
  windows, pale piers, black tenant
  awnings) with native PIL crops
  (frieze: crosses + tie plates
  legible, NO lettering; window: the
  3-over-1 triple assembly),
  corroborated by the register's own
  oblique and the 1944 VPL photograph
  (the sign then live paint — a
  historic state, grounding massing
  only); the operator's second gallery
  photograph depicts the PARENT's
  Water Street facade (the "21"
  canopy, the SWIFT CANADIAN LIMITED
  ghost sign) and was fenced to
  corroboration. ELEVATION DRAWN: the
  EAST (Maple Tree Square) elevation,
  south (Water Street) at LEFT —
  stepped parapet with concrete coping
  and three recessed panels,
  cross-and-tie-plate frieze, ONE row
  of three triple 3-over-1 sash windows
  with soldier-course lintels, corner
  blocks and concrete sills, tall plain
  tan-brick field, ground-floor
  storefront with plain black awnings.
  SIGN AUDIT: NO lettering portrayed —
  the documented 'Swift Canadian Co.'
  ghost signs are not glyph-legible on
  this elevation in any inspectable
  photograph (the native frieze crop
  reads clean brick), recorded not
  transcribed; the parent's ghost sign
  stands on the parent's fabric
  (ART-100/101 rule); "MONARCA" awning
  lettering is tenant dressing,
  recorded not transcribed; the
  proposed 2026 "Seesaw Unicorn" mural
  is a temporary-installation proposal,
  not built fabric (ART-117 rule).
  MASTERS (sequential audit): master-a
  ACCEPTED with one disclosed defect
  (1120×2240, f28c45bb…: stepped
  parapet, panels, cross frieze,
  triple-width windows, exactly one lit
  window, no lettering — but TWO dealt
  window rows for the documented ONE
  upper floor); master-b REJECTED
  (three single windows for the
  documented triple assemblies, a
  siding-textured brick field, no
  parapet step). BUILD (native pixels
  only, zero resampling): content
  846×2127 at dist>45 from the master's
  corner plum (bbox measured on the
  ORIGINAL master, the ART-122 order);
  background flattening dist<=30
  (950,918 px, tight + flat-core
  asserted unchanged); WINDOW-ROW
  DELETION (the ART-114/117 floor-unit
  class): master rows 760..1140 (381
  rows, the upper window row) deleted
  through the plain flat-tan field,
  boundary rows asserted at the field's
  constant 55 px/row baseline with
  zero pale and zero lit pixels, the
  band asserted free of lit pixels —
  the documented ONE upper floor;
  INTERIOR-SLOT CORRECTION 103 px;
  GROWTH plans on both axes (columns
  846 → 1114, rows 1746 → 2870;
  lowest-detail lines repeated, every
  source line at most twice, usage
  ledger asserted; the lit window's
  137 columns + 218 rows at exactly
  once) to exactly 2× the draw rect
  (556.79 × 1435.16). The built asset
  passed visual audit (the ART-119
  rule), the deletion seam invisible
  in the flat field. LIT INVARIANT
  HONESTLY SCOPED (the
  ART-111/116/118/122 precedent): the
  tan brick is amber-family — the
  family tight box counts 31,207 px on
  the asset (brick, panels and the lit
  window, disclosed); the calibrated
  flat-core box isolates exactly 15,798
  px in the lit window's seven sash
  components (six upper-sash panes +
  the lower pane, field x 478..614, y
  1551..1768), zero strays proven by
  exact mask mapping. Asset 1114×2870,
  sha256 debf86cc… (749,230 bytes),
  installed by the chunked-append
  writer with readback verify; build
  DETERMINISTIC (re-runs
  byte-identical). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  exactly 1 each, every .sig 152 bytes,
  all committed inside 5de8a63,
  committed blobs byte-identical to
  the signed files (asset blob
  re-verified by this pass from
  5de8a63 at debf86cc…); the lane's
  111 paths status-clean after its
  post-commit restore, sibling lanes'
  credits/ui/rust dirt untouched.
  PROOF: suite 26/26 (measured palette:
  82.7% painted, 19.2% tan brick, 35.9%
  dark, 13.0% pale concrete; flat-core
  lit exactly 15798); supersede run
  ONCE with counted assertions (407
  substitutions + History ×10 in
  021–030 + WO34 registry 109→110 and
  EXPECTED_NAMES gain) and grep-verified
  (103 suites carry "exactly 107" and
  the Tweedale Block null id 297424755,
  0 stale, exactly 10 ART-123 History
  blocks, "id: 136251324" only in suite
  123's subject checks); full sweep
  ART-021..123 = 103/103 green, WO34
  448/448 (registry 110), boot test
  OK. Ledger entry 58ff068398629f12.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Tweedale Block (way
  297424755), ART-124, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 70): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 71 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  70 — ART-124 (Tweedale Block), noted
  in flight at pass 70 and landed in a
  single commit ab04ae8 (112 paths).
  The entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-125
  (Chinatown Plaza, way 136962423) is
  IN FLIGHT at the time of this pass
  and is NOT booked. Boundaries stand
  as the receipt states them: no entry
  below promotes a boundary its
  receipt did not.
- RFC004 ART-124 — TWEEDALE BLOCK
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-124.md, commit
  ab04ae8): the hundred-and-fourth
  advance of the RFC-004 art slice,
  dressed 108 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (10,490
  bytes, .sig 152 bytes), wsign verify
  OK, present inside ab04ae8, and the
  committed receipt blob sha256
  af316aa2… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  297424755 is ONE building — the
  Tweedale Block, 341 East Hastings
  Street (live OSM: building=
  apartments, levels=4, start_date=
  1915, architects Thornton; Jones,
  heritage:website = CRHP 8510). CRHP
  id 8510 read in full (four-storey
  Edwardian rooming house, built c.
  1915 by Baynes and Horie to a design
  by Thornton and Jones for Cyril
  Tweedale; Olympia Rooms → Olympia
  Hotel → Sunlight Hotel 1987;
  character-defining elements incl.
  glazed brick front facade, sheet-
  metal spandrels with central
  cartouche with initials, keystone at
  centre of each pair of upper storey
  windows, bracketed cornice, and the
  building name in sheet metal between
  keystones, set in an ovoid block
  just under the cornice). The way's
  wikidata tag Q130384449 was VERIFIED
  as this building (label + P477 =
  8510 + coordinates inside the bbox +
  address + DhRs-501 — the ART-116/122
  outcome, not the ART-113 trap). DATE
  CONFLICT DISCLOSED, not settled: c.
  1915 (register; OSM; wikidata) vs
  1910 (a December 2025 Vancouver Sun
  article) — the portrait follows the
  register. No storey conflict. The
  red-brick PERCH neighbour at the
  west fenced off. PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule),
  downloads SHA-1-verified against the
  Commons API: "Tweedale Block 02.JPG"
  (near-face-on) GROUNDS the south
  elevation; "Tweedale Block 01.JPG"
  (southwest oblique) corroborates;
  native PIL crops glyph-verified the
  name panel and one spandrel
  monogram. ELEVATION DRAWN: the SOUTH
  (East Hastings, address) elevation,
  west at LEFT — bracketed cornice,
  name panel between the cartouche
  keystones, three upper floors of
  paired windows in dark brown frames
  with scrolled pediments, two
  scrollwork spandrel rows, orange-
  ochre ground band over a grey
  frieze, dark storefront with red
  brick piers, recessed west entry
  with a small window above the door.
  SIGN AUDIT: the name panel TWEEDALE
  / BLOCK IS portrayed — permanent
  facade lettering, register
  character-defining, glyph-verified
  on native crops of the photograph,
  the accepted master and the shipped
  asset; the red interlaced CT
  monogram in the spandrel cartouches
  (Tweedale's initials, register
  character-defining) likewise
  portrayed and glyph-verified all
  three ways; the SUNLIGHT HOTEL entry
  sign, the vertical ROOMS sign and
  all storefront signage are tenant/
  hotel dressing, recorded not
  transcribed. MASTERS (sequential
  audit): master-a ACCEPTED
  (glyph-perfect name panel and
  monograms, the documented three
  upper floors, exactly one lit pane,
  no other lettering; two dealt
  elaborations disclosed — pediments
  over every pair and monograms in
  both spandrel rows, both register-
  supported); master-b REJECTED (FOUR
  dealt residential floors for the
  documented three, single wide
  windows for the documented pairs, a
  whole window lit). BUILD (native
  pixels only, zero resampling):
  content 728×2062 at dist>45 from the
  master's corner plum (bbox measured
  on the ORIGINAL master, the ART-122
  order); background flattening
  dist<=30 (88,507 px, tight + flat-
  core asserted unchanged); INTERIOR-
  SLOT CORRECTION measured at ZERO px;
  PROTECTED COLUMN SHED 728 → 598 and
  ROW GROWTH 2062 → 2480 (lines
  carrying lit-core or red sign/
  monogram ink — the measured ink
  (120,41,37) counted only inside the
  three sign zones — are protected at
  exactly once; every source line at
  most twice, usage ledger asserted)
  to exactly 2× the draw rect (298.86
  × 1240.20). The built asset passed
  visual audit (the ART-119 rule). LIT
  INVARIANT HONESTLY SCOPED (the
  ART-111/116/118/122/123 precedent):
  the orange-ochre ground band is
  amber-family — the family tight box
  counts 31,947 px on the asset (the
  band and the lit pane, disclosed);
  the calibrated flat-core box isolates
  exactly 4,680 px, one component,
  field x 64..112, y 494..590, zero
  strays proven by exact mask mapping.
  Asset 598×2480, sha256 11739c37…
  (1,053,450 bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (re-runs
  byte-identical). COMMIT HYGIENE:
  the staged set was counted and
  inspected BEFORE write-tree —
  exactly the lane's 112 paths, the
  tree asserted different from the
  parent (the ART-123 hygiene rule);
  one retry disclosed: the first git
  add refused the gitignored .sig
  files, force-added per family
  practice. SIGNATURES VERIFIED FOR
  REAL by the lane and re-verified by
  this pass: op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries exactly
  1 each, every .sig 152 bytes, all
  committed inside ab04ae8, committed
  blobs byte-identical to the signed
  files (asset blob re-verified by
  this pass from ab04ae8 at
  11739c37…); the lane's 112 paths
  status-clean after its post-commit
  restore, sibling lanes' credits/ui/
  style/credits_test/rust dirt
  untouched; closure pass 70 landed
  mid-lane touching only FACTORY-
  QUEUE.md — no path overlap. PROOF:
  suite 26/26 (measured palette:
  100.0% painted, 21.1% cream glazed
  brick, 52.7% dark, 21.6% pale;
  flat-core lit exactly 4680);
  supersede run ONCE with counted
  assertions (411 substitutions +
  History ×10 in 021–030 + WO34
  registry 110→111 and EXPECTED_NAMES
  gain) and grep-verified (104 suites
  carry "exactly 108" and the
  Chinatown Plaza null id 136962423,
  residual "exactly 107" only in suite
  123's own header comments, exactly
  10 ART-124 History blocks); full
  sweep ART-021..124 = 104/104 green,
  WO34 452/452 (registry 111), boot
  test OK. Ledger entry
  edd2f1af89e02404. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Chinatown Plaza (way
  136962423), ART-125, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 71): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 72 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  71 — ART-125 (Chinatown Plaza), noted
  in flight at pass 71 and landed in a
  single commit a7a609f (113 paths).
  The entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-126
  (The Edge, way 255837632) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its
  receipt did not.
- RFC004 ART-125 — CHINATOWN PLAZA
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-125.md, commit
  a7a609f): the hundred-and-fifth
  advance of the RFC-004 art slice,
  dressed 109 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (12,165
  bytes, .sig 152 bytes), wsign verify
  OK, present inside a7a609f, and the
  committed receipt blob sha256
  d6b7c895… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  136962423 is ONE COMPLEX at 180
  Keefer Street (live OSM: building=
  retail, levels=4, material=brick,
  shop=mall, NO wikidata or heritage
  tags — nothing to distrust and
  nothing to lean on). Two
  building:part ways inside it:
  parkade 1364594931 (levels=4, west)
  and retail 1364594933 (levels=3,
  east); 188 Keefer (ART-114) and
  BLUESKY Chinatown fenced off.
  HERITAGE NEGATIVE stated plainly:
  NO CRHP entry exists for this
  building (the search hit is 218
  Keefer, CRHP 2746 — a DIFFERENT
  building), and it is not on the
  Vancouver Heritage Register; it
  stands inside the Chinatown Historic
  District. City-owned, opened fall
  1995, architect Joe Y. Wai.
  CONFLICTS DISCLOSED, never settled
  silently: the DATE — AIBC's 2002
  parkade credit vs 1995 everywhere
  else (SFU; Global News; City hazmat
  survey) — the portrait follows 1995;
  the STOREYS — Global News' text
  "seven-storey parkade" vs OSM
  levels=4 and Global's OWN aerial
  photograph — the portrait follows
  OSM and the photographs. PHOTOGRAPHS
  judged SEQUENTIALLY (ART-105 rule),
  downloads hash-verified: Commons
  "Vancouver Chinatown 21.JPG" GROUNDS
  the Keefer facade (native PIL crops:
  street sign, sign header
  glyph-verified, medallion, awning);
  the Global News aerial still (south
  elevation + roof) corroborates the
  levels; the "Chinatown Night Market"
  photograph grounds the retail face
  and the brick clock tower; the
  Commons interior grounds nothing on
  the facade; the ART-114 trap photo
  and two International Village photos
  fenced off. ELEVATION DRAWN: the
  NORTH (Keefer, address) elevation,
  west at LEFT — brick clock tower,
  plain blade-sign panel, three open
  parkade deck levels over blue-framed
  ground storefronts, retail tan
  stucco window bands, diamond
  medallion bay, Chinese tile roof
  trim, plain red entrance awning.
  SIGN AUDIT: NO lettering portrayed —
  the vertical blade sign is
  projecting dressing (the ART-122
  rule) dealt as a PLAIN PANEL of
  stacked yellow discs + burgundy
  bands (the ART-118 precedent); its
  glyph-verified header, the entrance
  awning's lettering, the PARKADE
  ENTRANCE sign and all tenant signage
  are dressing, recorded not
  transcribed; the diamond medallion
  carries no glyphs and is dealt as
  the plain decorative panel it is;
  the clock face dealt plain. MASTERS
  (sequential audit): six generated
  panels (1920×1280) ALL ACCEPTED —
  wt clock tower + sign + two decks,
  wm one deck level, wb ground floor,
  et tile roof + retail band +
  medallion + exactly ONE lit pane,
  em junction, eb retail ground floor;
  dealt variations disclosed on the
  receipt (wm's taller deck reading;
  eb's larger pier lanterns, measured
  zero flat-core). BUILD (native
  pixels only, zero resampling):
  integer-translation join into a
  3380×2699 master (wb's crop drops
  its lower sign discs so the facade
  carries ONE sign; the east column's
  51-row shortfall is background rows
  at its base, both disclosed);
  background flattening 724,354 px
  (tight + flat-core asserted
  unchanged); INTERIOR PLUM POCKETS
  measured 282,308 px in 5,703
  components, classified as dealt
  silhouette/background + see-through
  texture — the ART-120 leak class
  measured ZERO, correction 0 px; one
  DISCLOSED targeted correction: 6
  medallion-frame gold pixels that
  fell inside the lit pane's flat-core
  box recoloured to (234,192,74), a
  gold sampled from the frame itself;
  uniform-stride growth to exactly 2×
  the draw rect (6759×5391), every
  source line at most twice. The built
  asset passed visual audit (the
  ART-119 rule). LIT INVARIANT
  HONESTLY SCOPED (the
  ART-111/114/116/118/122/123/124
  precedent): the tan stucco and
  yellow tiles are amber-family — the
  family tight box counts 1,564,262 px
  on the asset (disclosed); the
  calibrated flat-core box isolates
  the one lit pane exactly: 44,056 px,
  one component, field x 5381..5622,
  y 745..983, zero strays. Asset
  6759×5391, sha256 84aceb47…
  (8,185,301 bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (two
  runs byte-identical); the committed
  asset blob re-verified by this pass
  from a7a609f at 84aceb47…, matching
  the signed file. SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  exactly 1 each, every .sig 152
  bytes, all committed inside a7a609f
  (sigs force-added per family
  practice); the lane's 113 paths
  status-clean after its post-commit
  restore, the pre-existing sibling
  dirt (credits.js / ui.js / style.css
  / credits_test.mjs, rust tools,
  operator-kit/__pycache__) untouched
  exactly as found. PROOF: suite
  27/27 (measured palette: 92.1%
  painted, 8.0% cream slab, 51.8%
  dark, 16.2% brick, 9.1% stucco;
  flat-core lit exactly 44056);
  supersede run ONCE with counted
  assertions (415 substitutions +
  History ×10 in 021–030 + WO34
  registry 111→112 and EXPECTED_NAMES
  gain) and grep-verified (105 suites
  carry "exactly 109" and The Edge
  null id 255837632, residual "exactly
  108" only in suite 124's own header
  comments, exactly 10 ART-125 History
  blocks); full sweep ART-021..125 =
  105/105 green, WO34 456/456
  (registry 112), boot test OK.
  Ledger entry 4c1e8fdf682b1f93.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: The Edge (way
  255837632), ART-126, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 72): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 73 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  72 — ART-126 (The Edge), noted in
  flight at pass 72 and landed in a
  single commit 9b1af00 (114 paths).
  The entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. This pass
  also cleared the index residue pass
  72's temporary-index commit left on
  the two queue paths: the worktree
  already matched HEAD, so a
  git restore --staged on exactly
  FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig removed the
  orphaned staged deletion and nothing
  else. ART-127 (Double Corridor, way
  1369715859) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.
- RFC004 ART-126 — THE EDGE BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-126.md, commit
  9b1af00): the hundred-and-sixth
  advance of the RFC-004 art slice,
  dressed 110 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (6,412
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 9b1af00, and the
  committed receipt blob sha256
  9fbf97c8… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  255837632 v5 is The Edge, 289
  Alexander Street, Vancouver V6A 4H6
  — live/work strata LMS3818, built
  1999, concrete, 165 homes. ONE
  building, no building:part ways;
  The Iron Works (41 m), Burrard Iron
  Works, Chinatown Manor III and One
  Ninety Five Alexander fenced off as
  separate neighbouring ways. NO
  wikidata or heritage tags on the
  way — nothing to distrust and
  nothing to lean on. HERITAGE
  NEGATIVE stated plainly: NO CRHP
  entry for 289 Alexander (the
  register hits are 25 Alexander and
  475 Alexander — DIFFERENT
  buildings), not on the Vancouver
  Heritage Register; architect not
  found in any inspected source
  (stated negative). CONFLICTS
  DISCLOSED, not settled: storeys 12
  (OSM) vs 11 (MLS) vs 10 (rental
  listing) — the portrait follows the
  photographs; units 165 vs 120.
  PHOTOGRAPHS judged SEQUENTIALLY
  (ART-105 rule), downloads
  hash-verified: the MLS R3165969
  gallery (36 photos) street elevation
  GROUNDS the SOUTH (Alexander,
  address) elevation, with native PIL
  entrance/ground crops; the same
  gallery's St. Lawrence restaurant
  photograph is a NEIGHBOUR, fenced
  off; its rooftop parking-court photo
  grounds roof character only; Commons
  geosearch 300 m returned 50 files,
  NONE depicting The Edge. DISCLOSED:
  Overpass failed (406/timeout), so
  the one-building finding rests on
  the live way fetch + shipped
  geometry. ELEVATION DRAWN: the SOUTH
  (Alexander Street, address)
  elevation, west at LEFT — brick west
  wing with recessed balcony loggias +
  narrow window strip, central pale
  glazed bay with ribbed spandrel
  bands, brick east wing of punched
  white-framed windows, set-back
  penthouse, entrance recessed under
  the glazed bay between concrete
  planters, ground-floor louvre panel
  in the east wing. SIGN AUDIT: NO
  lettering portrayed — no permanent
  facade lettering glyph-verifiable in
  any inspectable photograph; entrance
  transom numerals recorded not
  transcribed (the ART-118 rule);
  storefront posters are dressing.
  MASTERS (sequential audit): six
  generated panels (1920×1280) ALL
  ACCEPTED — lt penthouse + loggias,
  ct penthouse + curtain bands, rt
  punched windows + penthouse fragment
  dealt as a louvred block (disclosed),
  lb loggias + ground storefronts, cb
  curtain bands + exactly ONE lit pane
  + entrance, rb punched windows +
  louvre ground floor; dealt variation
  disclosed: lt's two wide loggia
  columns vs lb's three narrower ones
  across the west seam. BUILD (native
  pixels only, zero resampling):
  integer-translation join into a
  4398×2444 master (3 cols × 2 rows,
  per-column stacking; disclosed base
  shortfalls of 132 background rows
  under the west column and 33 under
  the centre, the ART-125 remedy;
  disclosed roofline step); background
  flattening 1,161,864 px (flat-core
  asserted unchanged); INTERIOR PLUM
  POCKETS measured 52,282 px in 3,220
  components, classified dealt window
  glass + loggia depth + see-through
  texture — the ART-120 leak class
  measured ZERO, correction 0 px, no
  targeted correction needed;
  uniform-stride line plans to exactly
  2× the draw rect (3868×4519), columns
  shed 0/1, rows grown 1/2, every
  source line at most twice. The built
  asset passed visual audit (the
  ART-119 rule). LIT INVARIANT
  FIELD-SCOPED (the ART-111/116
  precedent): the pane is a gradient
  amber fill (median (219,144,77)) with
  bright speckles; the calibrated
  flat-core box (r 200..240, g 125..170,
  b 55..100, r-b>=115, r-g>=55; brick at
  g<=110 excluded) counts exactly
  23,101 px on the asset, ALL inside
  the pane field x 1853..2064,
  y 2702..2917, zero outside; on the
  master every flat-core component sits
  inside the field and none exists in
  any other panel. Asset 3868×4519,
  sha256 ec35f94c… (6,251,448 bytes),
  installed by the chunked-append
  writer with readback verify; build
  DETERMINISTIC (two runs
  byte-identical); the committed asset
  blob re-verified by this pass from
  9b1af00 at ec35f94c…, matching the
  signed file. SIGNATURES VERIFIED FOR
  REAL by the lane and re-verified by
  this pass: op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries exactly
  1 each, every .sig 152 bytes, all
  committed inside 9b1af00; the lane's
  114 paths status-clean after its
  post-commit restore, sibling dirt
  untouched. PROOF: suite 26/26
  (measured palette: 89.2% painted,
  10.2% curtain grey, 61.9% dark, 13.4%
  brick; flat-core lit exactly 23101,
  zero outside the field); supersede
  run ONCE with counted assertions (105
  dressed-check + 105 label + 105
  null-id + 104 null-name substitutions
  + History ×10 in 021–030 + WO34
  registry 112→113) and grep-verified
  (0 suites still assert 109 or the old
  null id, 106 files assert 110,
  exactly 10 ART-126 History blocks);
  full sweep ART-021..126 = 106/106
  green, WO34 459/459 (registry 113),
  boot test OK. Ledger entry
  312086d13703425e. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Double Corridor (way
  1369715859), ART-127, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 73): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 74 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  73 — ART-127 (Double Corridor), noted
  in flight at pass 73 and landed in a
  single commit 558d775 (115 paths).
  The entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-128
  (Portland Hotel, way 224056913) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipt states them: no entry
  below promotes a boundary its
  receipt did not.
- RFC004 ART-127 — DOUBLE CORRIDOR
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-127.md, commit
  558d775): the hundred-and-seventh
  advance of the RFC-004 art slice,
  dressed 111 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (10,736
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 558d775, and the
  committed receipt blob sha256
  be0e9468… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  1369715859 is a STRUCTURE, not a
  building — live OSM building=roof,
  layer=2, roof:colour #716c72, NO
  levels/address/wikidata tags —
  nothing to distrust and nothing to
  lean on; a bent band ~10.3 × 15.0 m
  over the Dr. Sun Yat-Sen Classical
  Chinese Garden's double corridor,
  from the Moon Gate (north) to the
  Jade Water Pavilion across the pond,
  578 Carrall Street. CRHP id 20664
  (the Garden + Park complex) names
  'the double corridor' INDIVIDUALLY
  in its character-defining elements
  (the ART-121 pattern, not the Moon
  Gate's omission): 'A double corridor
  separates the Scholar's Garden from
  the strolling landscape of the Park,
  crossing a pond that links the two
  spaces'; leak windows, bat drip
  tiles and nail-less timber joinery
  likewise character-defining. NO
  source states a storey count — the
  photographs show one storey, stated
  plainly (ART-121 precedent). No
  conflicts of address/date/units/name
  in any inspected source. FENCED OFF:
  Moon Gate, China Maple Hall, Jade
  Water Pavilion, Ting, Hall of One
  Hundred Rivers, Scholar's Study,
  Garden Gift Shop. PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule),
  downloads hash-verified. DISCLOSED
  HUNT LIMIT (ART-123 precedent): the
  Commons API returned HTTP 429
  mid-hunt and stayed stopped; the
  facade rests on the SHA-1-verified
  on-disk Commons 'Garden 05' (the
  corridor's west face + pond
  crossing, native PIL crops) and a
  visitor blog's six photographs
  judged sequentially — IMG_3433's
  face-on elevation GROUNDS the full
  run, IMG_3432 grounds the quatrefoil
  leak-window pattern; pavilion/Ting
  frames fenced. ELEVATION DRAWN: the
  WEST (garden/pond-facing) elevation,
  north at LEFT — dark grey tile roof
  with upturned ends stepping up at
  the south end, the far run's white
  parapet band with tile coping behind
  the roof (the 'double' reading),
  red-brown meander fret frieze, open
  colonnade of red-brown pillars, the
  white dividing wall carrying leak
  windows of DIFFERENT patterns
  (square interlaced lattice,
  quatrefoil, octagonal), one railed
  bay (the pond crossing), low white
  plinth on a grey stone base. SIGN
  AUDIT: NO lettering portrayed —
  none exists on the corridor; the
  pavilion's interior plaques are
  fenced interior fabric, recorded not
  transcribed. MASTERS (sequential
  audit): master-a ACCEPTED (stepped
  roof, parapet band, three window
  forms, exactly one lit quatrefoil,
  no lettering); master-b REJECTED
  (plum see-through bay, no double-run
  reading, no roof step). BUILD
  (native pixels only, zero
  resampling): content 2684×768;
  background flattening 327,914 px
  (lit asserted unchanged); INTERIOR
  PLUM POCKETS measured ZERO; one
  disclosed targeted correction —
  1,985 px of lavender gable cheek at
  the roof step recoloured to the
  parapet band's own sampled tone
  (ART-125 precedent, lit asserted
  unchanged); disclosed dealt
  variation: the railed bay's lattice
  dealt as diamond lattice where
  photographs show meander lattice;
  uniform-stride column shed + uniform
  row growth to exactly 2× the draw
  rect (659×1035), every source line
  at most twice. The built asset
  passed visual audit (the ART-119
  rule). LIT INVARIANT: the structure
  has no conventional windows — its
  documented light path is its leak
  windows; exactly ONE lit element
  ships (the ART-119 lantern rule),
  the quatrefoil leak window glowing
  amber; tight box 6,628 px on the
  master, the shed's stride subset
  exactly 2,180 px on the asset, ALL
  inside field x 312..343, y 575..791,
  zero strays. Asset 659×1035, sha256
  d2fc351b… (338,693 bytes), installed
  by the chunked-append writer with
  readback verify; build DETERMINISTIC
  (two runs byte-identical); the
  committed asset blob re-verified by
  this pass from 558d775 at
  d2fc351b…, matching the signed file.
  WO34 NOTE: the lane added its WO34
  entry (registry 113→114); WO34's
  missing 'The Edge' entry is
  ART-126's omission, left as found
  and noted on the ART-127 receipt —
  recorded here as a KNOWN REGISTRY
  GAP owned by a future repair, NOT an
  ART-127 defect. SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  four deliverables (receipt, asset,
  suite, registry), manifest entries
  exactly 1 each, every .sig 152
  bytes, all committed inside 558d775;
  the lane's 115 paths status-clean
  after its post-commit restore,
  sibling dirt untouched; closure pass
  73 landed mid-lane touching only
  FACTORY-QUEUE.md — no path overlap.
  PROOF: suite 27/27 (measured
  palette: 84.0% painted, 30.1% white
  plaster, 55.8% dark, 23.2% timber,
  11.1% grey roof; tight lit exactly
  2180, zero outside the field);
  supersede run ONCE behind a
  two-phase count-guard (it caught one
  wrong expectation of the lane's —
  art126's header legitimately carries
  the count phrase twice — before any
  write): 106+106+106+105 substitutions
  + art126 header + History ×10 in
  021–030 with all older History
  blocks byte-untouched and ART-119's
  fencing prose naming this way left
  intact (the ART-092 trap, avoided by
  design); full sweep ART-021..127 =
  107/107 green, WO34 463/463
  (registry 114), boot test OK.
  Ledger entry 2a216481994ba755,
  grep-verified. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: Portland Hotel (way 224056913),
  ART-128, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 74): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 75 SCOPE NOTE
  2026-11-25: this pass records the one
  completion landed since closure pass
  74 — ART-128 (Portland Hotel), noted
  in flight at pass 74 and landed in a
  single commit c621c5a (116 paths).
  The entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file. ART-129
  (Dr. Sun Yat Sen Classical Chinese
  Garden Gift Shop, way 298855112) is
  IN FLIGHT at the time of this pass
  and is NOT booked. STILL OPEN, noted
  without booking: WO34's EXPECTED_NAMES
  still lacks its 'The Edge' entry —
  re-checked at this pass's HEAD and
  carried in the entry below.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.
- RFC004 ART-128 — PORTLAND HOTEL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-128.md, commit
  c621c5a): the hundred-and-eighth
  advance of the RFC-004 art slice,
  dressed 112 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (10,266
  bytes, .sig 152 bytes), wsign verify
  OK, present inside c621c5a, and the
  committed receipt blob sha256
  602b6554… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  224056913 = ONE building, the NEW
  Portland Hotel, 20 West Hastings
  Street — live OSM building=hotel,
  levels=10, flats=88, operator
  Portland Hotel Society Community
  Services Society; the
  operator:wikidata tag Q17092512
  denotes the OPERATOR SOCIETY, not
  the building (checked, not
  inherited — the ART-123 rule); the
  building carries NO wikidata or
  heritage tag of its own. Ten storeys
  of supportive housing by Nick
  Milkovich Architects Inc. with
  Arthur Erickson, landscape Cornelia
  Hahn Oberlander, structure C.Y. Loh
  & Associates. HERITAGE NEGATIVE
  stated plainly: NO CRHP entry for
  this building, not on the Vancouver
  Heritage Register. NAME TRAP (the
  ART-092 pattern in new form): CRHP
  id 5095, the Pennsylvania Hotel, 412
  Carrall Street, lists 'Portland
  Hotel' among its OTHER NAMES — PHS
  bought THAT building in 2001; a
  DIFFERENT building, fenced off
  entirely with its photographs. The
  society's name descends from the
  ORIGINAL Portland Hotel; City
  records call this building the NEW
  Portland Hotel. CONFLICTS DISCLOSED,
  not settled: completion 1999
  (Guidebook; Canadian Architect;
  TCLF) vs 2000 (City inventory/
  strategy; Erickson obituary);
  storeys 10 (OSM; City strategy;
  TCLF; 2023 DP report) vs 9 (one
  press account) — portrait follows
  10; units 86 (City inventory/
  strategy) vs 87 (1998 City doc; one
  press account) vs 88 (OSM flats;
  2023 DP report); the 1997 council
  lease report's 72 units are
  planning-stage. PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule),
  downloads hash-verified: the
  OPERATOR'S OWN photograph (PHS
  listing, sha256 8f28ab44…) GROUNDS
  the north elevation; FENCED: the
  Commons '18 West Hastings' photo
  depicts the Burns Block (ART-113's
  building); both panoramio 'Skid Row'
  frames are East Hastings scenes with
  junk GPS; Commons geosearch 300 m /
  50 files found NO photograph of this
  building — the portrait rests on the
  operator's photograph + the
  Guidebook description (ART-123
  precedent). ELEVATION DRAWN: the
  NORTH (West Hastings, address)
  elevation, west at LEFT — pale
  silvery-grey vertically ribbed metal
  panel cladding, four projecting
  glazed bay stacks with warm
  bronze-brown spandrel panels, narrow
  vertical slit windows in the flat
  fields, the top two floors stepped
  back under a sloped metal mansard
  cap with dormer windows, the tall
  glazed cafeteria ground floor with a
  recessed central entrance, exactly
  ONE lit window. SIGN AUDIT: NO
  lettering portrayed — none
  documented or glyph-legible (the
  bunting across the bays is
  dressing). MASTERS (sequential
  audit): master-a ACCEPTED
  (17f44f6a… — on-brief in every
  particular); master-b REJECTED
  (06b86cfe… — square punched windows
  dealt across the flat fields where
  the photograph carries only slit
  windows, three bay stacks for the
  photographed four-plus, entrance
  dealt at the far left). BUILD
  (native pixels only, zero
  resampling): content 1331×1425;
  background flattening 144,131 px
  (tight + flat-core masks asserted
  unchanged); INTERIOR PLUM POCKETS
  1,749 px in 334 components (largest
  53) classified anti-alias speckle in
  the glass/mullion texture — the
  ART-120 leak class measured ZERO,
  correction 0 px; uniform growth
  plans on both axes (the lit pane's
  lines at exactly once, every other
  line at most twice) to exactly 2×
  the draw rect (2479×2458). The built
  asset passed visual audit (the
  ART-119 rule). LIT INVARIANT
  HONESTLY SCOPED (ART-122/125
  precedent): the bronze spandrels are
  amber-family — the family tight box
  counts 94,192 px on the asset,
  disclosed; the calibrated flat-core
  box (pane fill median (253,190,114)
  vs spandrels' (235,158,121)) isolates
  exactly 1,157 px in the one lit
  pane's 8 mullion components, ALL
  inside field x 857..985, y 771..823,
  zero strays. Asset 2479×2458, sha256
  f32ed6ec… (1,774,653 bytes),
  installed by the chunked-append
  writer with readback verify; build
  DETERMINISTIC (two runs
  byte-identical); the committed asset
  blob re-verified by this pass from
  c621c5a at f32ed6ec…, matching the
  signed file. WO34 NOTE (re-checked
  by this pass at HEAD c621c5a): the
  known registry gap is STILL OPEN —
  tools/wo34_art_test.mjs
  EXPECTED_NAMES carries NO
  [255837632, 'The Edge'] pair (the
  list runs Tweedale Block, Chinatown
  Plaza, Double Corridor, Portland
  Hotel with no Edge entry), while
  BUILDING_ART in client/js/
  building-art.js has carried
  [255837632, 'the-edge'] since
  9b1af00 — the gap is WO34's name
  expectation only, remains a KNOWN
  REGISTRY GAP owned by a future
  repair, NOT an ART-128 defect.
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries exactly
  1 each, every .sig 152 bytes, all
  committed inside c621c5a; the lane's
  116 paths status-clean after its
  post-commit restore, sibling dirt
  untouched. PROOF: suite 26/26
  (measured palette: 92.2% painted,
  30.5% pale metal, 40.3% dark, 4.0%
  bronze spandrel; flat-core lit
  exactly 1157, zero outside the
  field); supersede run ONCE behind a
  two-phase count-guard (phase-1
  totals 107/107/107/106 asserted
  pre-write; one abort-and-fix cycle
  on a wrapped header phrase,
  disclosed in scratch); full sweep
  ART-021..128 = 108/108 green, WO34
  467/467 (registry 115), boot test
  OK. Ledger entry 164af277632f187a.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy. Next: Dr. Sun Yat Sen
  Classical Chinese Garden Gift Shop
  (way 298855112), ART-129, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 75): this pass signs the
  updated file and commits BOTH
  FACTORY-QUEUE.md and FACTORY-QUEUE.md.sig.
  After committing, this pass also runs
  git restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 76 SCOPE
  NOTE 2026-11-25: this pass records
  the two completions landed since
  closure pass 75 — the WO34 registry
  repair (4fab953, 4 paths), which
  closes the known 'The Edge'
  EXPECTED_NAMES gap first recorded at
  pass 74 and confirmed still open at
  pass 75, and ART-129 (Dr. Sun Yat
  Sen Classical Chinese Garden Gift
  Shop), noted in flight at pass 75
  and landed in a single commit
  f7dba93 (117 paths). Each entry
  below was verified the established
  way: receipt on disk, wsign verify,
  the receipt's presence inside its
  named commit, and the committed
  receipt blob's sha256 matching the
  signed file. ART-130 (UBC Learning
  Exchange, way 295869694) is IN
  FLIGHT at the time of this pass and
  is NOT booked. NOTED WITHOUT
  BOOKING, carried in the ART-129
  entry: commit f7dba93 modified
  tools/wo34_art_test.mjs (the lane's
  own WO34 registry entry) without re-
  signing it — the suite runs green
  (472/472, re-run by this pass) but
  its committed content at HEAD fails
  wsign verify; a known signature gap
  owned by a future repair, NOT an
  ART-129 receipt defect. Boundaries
  stand as the receipts state them: no
  entry below promotes a boundary its
  receipt did not.
- WO34 REGISTRY REPAIR — THE EDGE NAME
  EXPECTATION RESTORED 2026-11-25
  (receipts/WO34-EDGE-REPAIR.md,
  commit 4fab953): the dedicated
  repair lane closes the known
  registry gap first recorded by
  closure pass 74 and confirmed still
  open by closure pass 75. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (3,679 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 4fab953, and the
  committed receipt blob sha256
  1ed0a7bb… matching the signed file
  (manifest entry for that sha256:
  exactly 1). THE GAP AS FOUND:
  tools/wo34_art_test.mjs
  EXPECTED_NAMES carried NO
  [255837632, 'The Edge'] pair — grep-
  confirmed at HEAD 4707732 (zero hits
  for 255837632 / 'The Edge' in the
  suite; the list ran Tweedale Block,
  Chinatown Plaza, Double Corridor,
  Portland Hotel) — while
  client/js/building-art.js had
  carried [255837632, 'the-edge']
  since 9b1af00 (ART-126). Since
  WO34's name check is gated on
  EXPECTED_NAMES, a future rename or
  id collision on The Edge would have
  passed silently. THE REPAIR
  (smallest possible, one line):
  [255837632, 'The Edge'] inserted
  into EXPECTED_NAMES between
  Chinatown Plaza (ART-125) and Double
  Corridor (ART-127) — ART-126's
  chronological position. The name
  string is the geometry's own name
  (ART-126's suite asserts te.name ===
  'The Edge'; EXPECTED_NAMES is
  checked against src.name); building-
  art.js carries the asset key 'the-
  edge', a different field — no
  discrepancy, and building-art.js was
  NOT touched. COUNTS: WO34 467/467
  before the edit → 468/468 after, the
  +1 exactly the restored check 'id
  255837632 is The Edge — got The
  Edge'. NO assertions superseded:
  BUILDING_ART untouched (its size
  assertion stands), and no other
  suite asserts WO34's check total
  (grep: '467' hits in tools/*.mjs are
  way 1364673705 fragments and
  coordinates). SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on the
  receipt and on the edited suite AS
  COMMITTED IN 4fab953 (committed
  suite blob sha256 c7fe2cca…),
  manifest entries exactly 1 per
  sha256, every .sig 152 bytes,
  committed blobs matching the signed
  files; exactly 4 paths in the commit
  (receipt + .sig, suite + .sig — the
  .sigs force-added per family
  practice); the lane's paths status-
  clean after its post-commit restore,
  sibling dirt untouched. PROOF: full
  sweep at HEAD 4707732 — ART-021..128
  sibling suites 108/108, WO34
  468/468, boot test OK. Ledger entry
  a5fd8e62344527af. Boundary: TEST-
  VERIFIED. The gap this repair closed
  remains closed at this pass's HEAD:
  the entry is present in the
  committed suite and WO34 runs
  472/472 (see the ART-129 entry's
  WO34 signature note for the suite
  file's current signature state).
- RFC004 ART-129 — DR. SUN YAT SEN
  CLASSICAL CHINESE GARDEN GIFT SHOP
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-129.md, commit
  f7dba93): the hundred-and-ninth
  advance of the RFC-004 art slice,
  dressed 113 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (14,189
  bytes, .sig 152 bytes), wsign verify
  OK, present inside f7dba93, and the
  committed receipt blob sha256
  17cc55a8… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: way
  298855112 v6 = ONE building
  (building=yes — not a roof fragment,
  not an amalgamation, no
  building:part ways), ~22.7 × 11.6 m
  along the garden's north edge, its
  east edge shared with China Maple
  Hall (298855113, ART-121); tags
  shop=gift, roof:colour #8a8889,
  toilets=yes; NO levels, street
  address or wikidata tags — nothing
  to distrust and nothing to lean on.
  CRHP id 20664 read in full by the
  lane: the Gift Shop is NOT
  individually named in its character-
  defining elements (the ART-119
  pattern, not ART-121/127) — the
  named built elements are China Maple
  Hall, the double corridor, the Jade
  Water Pavilion, the Scholar's Study
  and the Ting; the register does name
  the enclosure by high white walls
  with leak windows and bat designs on
  the drip tiles. TRADING NAME
  DISCLOSED, not adopted: the shop
  trades as the Eight Treasures Gift
  Shop (the operator's own name); the
  registry keeps the geometry name
  (the ART-121 variant rule). STOREYS:
  no source states a count — the
  portrait follows the photographs:
  ONE storey, stated plainly. FENCED
  OFF: China Maple Hall, Hall of One
  Hundred Rivers & Courtyard, Ting,
  Moon Gate, Double Corridor, Jade
  Water Pavilion, Scholar's Study &
  Courtyard — all seven garden
  neighbours. PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule),
  downloads verified by SHA-1 against
  the Commons API record held from
  ART-121's hunt before grounding (no
  new API call, so no 429 arose):
  series photograph 01 (6000×4000,
  sha1 84700027…) GROUNDS the north
  elevation end to end; the Entrance
  photograph (5848×3824, sha1
  e2a4545b…) grounds the west end (the
  plaque and wall letters glyph-
  legible in native crops, the roof
  stepping up in receding tile tiers,
  the west face's shop window); series
  14 grounds the SOUTH face from the
  entrance court (a coin-roundel leak-
  window row — a different face, not
  drawn); series 19 is the garden's
  entrance door on the Carrall lane
  wall (not this building's fabric);
  js03 depicts a pond-side garden
  structure, fenced. ELEVATION DRAWN:
  the NORTH (lane) elevation, west at
  LEFT — white plaster wall, grey
  stone base plinth, moulded cornice +
  dark grey barrel-tile coping, three
  large pierced ribbon-lattice leak
  windows, four smaller triangular-
  lattice leak windows, one small dark
  red-brown door under a tiny tiled
  hood near the east end, exactly ONE
  lit window. SIGN AUDIT: the bronze
  plaque (a pavilion motif over four
  glyphs reading Zhongshan Gongyuan
  left-to-right, AS INSTALLED) and the
  wall letters DR. SUN YAT-SEN /
  CLASSICAL / CHINESE / GARDEN below
  it ARE portrayed — permanent
  lettering on the drawn elevation,
  verified glyph-by-glyph from the
  Entrance photograph's native crops;
  the G of GARDEN is worn to a ghost
  in the photograph and the word is
  completed from the documented name,
  disclosed (the ART-120 rule). The
  west face's 578 / CARRALL STREET
  letters stand on an undrawn
  elevation: recorded, not
  transcribed. The entrance door's
  wall letters and stone tablet stand
  on the Carrall lane wall, not on
  this building: recorded, not
  transcribed. MASTERS (sequential
  audit): master-c ACCEPTED (7965f294…
  — plaque glyphs verified correct at
  native resolution, English letter-
  perfect, windows in the upper wall,
  exactly one lit); master-a REJECTED
  (4590a505… — its plaque glyphs deal
  Zhongshan Yuan Ji, a different text:
  Gong was never dealt and no
  permutation of the dealt cells
  repairs it, the ART-116/122
  situation; its windows also run
  full-height); master-b REJECTED
  (913aeb5c… — both window groups
  dealt in wrong shapes, roof tiers
  swept into horns). BUILD (native
  pixels only, zero resampling):
  content 2479×667; one disclosed
  targeted correction returned the
  generator's base stoop and plinth
  extension west of the documented
  west face to plum (lit asserted
  unchanged); background flattening
  351,209 px (tight asserted
  unchanged); INTERIOR PLUM POCKETS
  measured ZERO; a uniform-stride
  column shed 2479 → 1451 (the lit
  pane's columns shed at the same
  rate, 67 of 116 kept) and a row
  growth plan (lit rows exactly once)
  667 → 859 to exactly 2× the draw
  rect (1451×859); DEALT VARIATION
  DISCLOSED: the windows are dealt
  longer and lower than the
  photographs' upper-band placement
  (counts, patterns, grouping and lit
  choice are the photographs'); the
  built asset passed visual audit (the
  ART-119 rule). LIT INVARIANT: the
  middle of the three large leak
  windows glows amber behind its white
  lattice (the ART-127 leak-window
  device); the tight box isolates
  exactly 3,742 px on the asset, ALL
  inside field x 500..568, y 420..713,
  zero strays. Asset 1451×859, sha256
  de79beeb… (461,852 bytes), installed
  by the chunked-append writer with
  readback verify; build DETERMINISTIC
  (two runs byte-identical); the
  committed asset blob re-verified by
  this pass from f7dba93 at de79beeb…,
  matching the signed file. WO34
  SIGNATURE NOTE (found by this pass,
  recorded plainly): f7dba93 also
  modified tools/wo34_art_test.mjs —
  the lane's own WO34 registry entry,
  added on the union state left by the
  WO34-EDGE-REPAIR lane (registry
  115→116) and re-verified green
  before committing — but the file was
  NOT re-signed: its committed .sig at
  HEAD remains the repair lane's
  signature over the pre-ART-129
  content (c7fe2cca…), so the
  committed suite content at HEAD
  (sha256 17619d65…) FAILS wsign
  verify and has NO manifest entry.
  The suite itself is functionally
  green (WO34 472/472, re-run by this
  pass). This is a KNOWN SIGNATURE GAP
  owned by a future repair, NOT an
  ART-129 receipt defect — all four of
  ART-129's own deliverables verify
  (below). SIGNATURES VERIFIED FOR
  REAL by the lane and re-verified by
  this pass: op=verify OK on all four
  deliverables (receipt, asset, suite,
  registry), manifest entries exactly
  1 each, every .sig 152 bytes, all
  committed inside f7dba93; the lane's
  117 paths status-clean after its
  post-commit restore, sibling dirt
  untouched; concurrency handled — the
  WO34-EDGE-REPAIR lane landed mid-
  lane (4fab953) and the worktree WO34
  was confirmed as the union state
  (Edge entry + this entry, size 116)
  and re-verified green before
  committing. PROOF: suite 26/26
  (measured palette: 76.1% painted,
  42.4% white plaster, 41.9% dark,
  16.1% tile-stone grey; lit exactly
  3742); supersede run ONCE behind a
  two-phase count-guard (phase-1
  totals 108+108+108+107 asserted pre-
  write; + art128 header + History ×10
  in 021–030 with all older History
  blocks byte-untouched; phase-3 grep-
  verified); full sweep ART-021..129 =
  109/109 green, WO34 472/472
  (registry 116), boot test OK. Ledger
  entry fbfd2dc0f0891d39. Boundary:
  TEST-VERIFIED at the data level. The
  portrait is NOT in the live v15
  bundle (which carries through
  ART-072); it rides the next deploy.
  Next: UBC Learning Exchange (way
  295869694), ART-130, in flight.
- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 76): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those
  two paths, so the real index ends
  clean for them (the hygiene lane's
  mechanism finding).
- FACTORY-QUEUE CLOSURE PASS 77 SCOPE NOTE
  2026-11-25: this pass records the two
  completions landed since closure pass 76
  — the WO34 re-sign repair (4949aa5, 3
  paths), which closes the WO34 suite
  signature gap found at pass 76 in
  ART-129's commit f7dba93, and ART-130
  (UBC Learning Exchange), noted in flight
  at pass 76 and landed in a single commit
  263e670 (119 paths). Each entry below
  was verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file. ART-131
  (Santiago Lodge, way 297830102) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipts state them: no entry below
  promotes a boundary its receipt did not.
- WO34 RE-SIGN REPAIR — WO34 SUITE
  SIGNATURE GAP CLOSED 2026-11-25
  (receipts/WO34-RESIGN-REPAIR.md, commit
  4949aa5): the dedicated repair lane
  closes the signature gap closure pass 76
  found in ART-129's commit f7dba93, which
  had modified tools/wo34_art_test.mjs
  (its own WO34 registry entry, registry
  115→116) without re-signing it. BOOKING
  VERIFIED on all four legs by this pass:
  receipt on disk (3,244 bytes, .sig 152
  bytes), wsign verify OK, present inside
  4949aa5, and the committed receipt blob
  sha256 137d0374… matching the signed
  file (manifest entry for that sha256:
  exactly 1). THE GAP AS FOUND (pass 76;
  re-confirmed first-hand by the repair
  lane at HEAD 7333007): the suite's
  committed content (sha256 17619d65…)
  FAILED wsign verify — its committed .sig
  was still the WO34-EDGE-REPAIR lane's
  signature over the pre-ART-129 content
  (c7fe2cca…) — and the manifest held NO
  entry for 17619d65… (count 0). THE
  REPAIR (signature only, NO content
  edit): the file re-signed at its current
  content; its sha256 is identical before
  and after (17619d65…, byte-identical to
  the f7dba93 blob), and the only bytes
  that changed anywhere are
  tools/wo34_art_test.mjs.sig.
  VERIFICATION by the lane: op=verify OK
  on the re-signed suite, manifest entry
  for 17619d65… exactly 1, .sig 152 bytes;
  WO34 re-run 472/472 OK, boot test OK.
  END-TO-END PROOF re-run by this pass
  from the commit itself: the suite
  content extracted from 4949aa5 hashes to
  17619d65… and the .sig extracted from
  4949aa5 verifies OK against it. Exactly
  3 paths in the commit (the suite .sig
  force-added per family practice, the
  receipt and its .sig — the suite file
  itself correctly absent, no content
  diff); the lane's paths status-clean
  after its post-commit restore, sibling
  dirt untouched. Ledger entry
  d86dee97e5b07468. Boundary: TEST-
  VERIFIED. The suite has since been
  extended and re-signed again by ART-130
  (registry 116→117) — the signature state
  at current HEAD is verified in the
  ART-130 entry below, not here.
- RFC004 ART-130 — UBC LEARNING EXCHANGE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-130.md, commit
  263e670): the hundred-and-tenth advance
  of the RFC-004 art slice, dressed 114 of
  353 named polygons. BOOKING VERIFIED on
  all four legs by this pass: receipt on
  disk (14,760 bytes, .sig 152 bytes),
  wsign verify OK, present inside 263e670,
  and the committed receipt blob sha256
  31795050… matching the signed file
  (manifest entry for that sha256: exactly
  1). IDENTITY PROVEN BEFORE ANY MASTER
  WAS TRUSTED: way 295869694 v4, 612 Main
  Street, Vancouver V6A 2V3 = ONE
  building, a ~35.9 × 8.4 m closed
  rectangle, Main Street frontage west,
  rear lane east — but the geometry's name
  is the TENANT, not the building (the
  ART-109 pattern): the UBC Learning
  Exchange program (est. 1999; first
  storefront 121 Main in 2000 — a
  different building, fenced; moved here
  ~2008 per the UBC Archives fonds
  history). The building itself is an
  early-1900s red-brick block: T. Edwards
  & Co., undertakers, at 612 Main by 1919;
  the Heritage Vancouver permits
  database's only permit for the address
  is A-139 (1921-01-28, $200 repairs) —
  the building already stood; no original
  construction permit in the database;
  architect not found (negative stated
  plainly). HERITAGE NEGATIVE proven two
  ways: the City heritage-sites dataset
  distance query (300 m) returned 83
  register sites, none at 612 Main; the
  full CRHP Vancouver list has no 612 Main
  and no Learning Exchange — not on the
  Vancouver Heritage Register, no CRHP
  entry. NAME TRAPS FENCED: the 'UBC
  Learning Centre' variant disclosed not
  adopted; the Exchange's future home at
  315 Main (opening 2029) is a different
  building, its renderings fenced (the
  ART-117 rule). Neighbours fenced:
  295869693 north, 295869695 south,
  1190898452, the Chinatown Plaza mass
  behind the lane. STOREYS: THREE — UBC's
  own Oct 2020 description ('the three-
  story, red brick building near Main and
  Keefer'), corroborated by both
  photographs. PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule), downloads
  hash-verified: the operator's own front
  photograph (learningexchange.ubc.ca,
  photos by Paul Joseph) GROUNDS the
  ground floor (three round arches —
  recessed plain light-grey door, black
  glass entrance doors, arched display
  window — under the UBC-blue awning); the
  Commons Keefer & Main photograph
  (6016×4016, sha1 b1ac81e7… verified
  against the Commons API record) grounds
  the upper west elevation in native crops
  (three tall round-arched second-floor
  windows, centre widest; the set-back
  third level's terrace railing, white
  penthouse, sloped dark tile roof, taller
  brick pier at the south end). Carport
  interior photographs, the park-outing
  Flickr set, the unproven Instagram 612
  frame and the unproven back-lane wall
  all fenced. ELEVATION DRAWN: the WEST
  (Main Street) elevation, north at LEFT —
  the building's only public elevation
  (both long faces are party walls; no
  photographs of them exist); composed
  across the draw rect per family
  convention (rect follows the footprint's
  long axis, ART-122 precedent), disclosed
  on the receipt. SIGN AUDIT: NO lettering
  portrayed — the awning's crest and 'UBC
  Learning Exchange' lettering are tenant
  applied signage (dressing), the awning
  dealt as a plain blue band (ART-118/125
  precedent); the entrance transom's 612
  numerals are entrance-glass text,
  recorded not transcribed (ART-083 rule);
  posters, display contents and newspaper
  boxes are dressing. MASTERS (sequential
  audit): master-a ACCEPTED (49474df6… —
  the full photographed deal, no text
  anywhere); master-b REJECTED (penthouse
  dealt as a white slope with a tile
  fringe, windows half-hidden); master-c
  REJECTED (penthouse dealt as a gable-
  front house, content clipped at the
  frame's top edge); master-d REJECTED
  (penthouse wall dealt as the roof slope
  itself, windows clustered at the south
  end against the photograph; floor-2
  verified complete at native crop before
  rejection). BUILD (native pixels only,
  zero resampling): content 1232×1224;
  background flattening 212,355 px (lit
  asserted unchanged); interior plum
  pockets measured and classified (ART-120
  rule): 8,394 px in 6 components on the
  asset, ALL in the terrace-railing band
  at the north end — dealt see-through
  where the railing stands in front of
  open sky (the penthouse is narrower than
  the terrace), leak class ZERO; a column
  growth plan (lit columns exactly once,
  every other column ≤2× — the ART-128
  plan) 1232 → 2300 and a uniform-stride
  row shed 1224 → 655 to exactly 2× the
  draw rect (2300×655); DEALT VARIATION
  DISCLOSED: the grey door is dealt with a
  shallow arched top, the photograph's
  door leaf is flat-topped; the built
  asset passed visual audit (the ART-119
  rule). LIT INVARIANT: the centre second-
  floor arched window glows amber (one lit
  window); the tight box isolates exactly
  12,174 px on the asset, ALL inside field
  x 1065..1234, y 229..361, zero strays.
  Asset 2300×655, sha256 74bbd9a2…
  (607,564 bytes), installed by the
  chunked-append writer with readback
  verify; build DETERMINISTIC (two runs
  byte-identical); the committed asset
  blob re-verified by this pass from
  263e670 at 74bbd9a2…, matching the
  signed file (manifest entry exactly 1).
  WO34 SIGNATURE LEG — the leg ART-129
  failed, checked by this pass from the
  commit itself per the coordinator's
  fencing correction: the re-sign repair
  landed first (4949aa5); this lane then
  edited tools/wo34_art_test.mjs for
  exactly its own registry entry
  ([295869694, 'UBC Learning Exchange'],
  registry 116→117) and RE-SIGNED the
  suite at final content — the suite
  content extracted from 263e670 (sha256
  89b7d755…) verifies OK against the .sig
  extracted from 263e670, manifest entry
  for 89b7d755… exactly 1, .sig 152 bytes.
  SIGNATURES VERIFIED FOR REAL by the lane
  and re-verified by this pass: op=verify
  OK on all five deliverables (receipt,
  asset, suite, registry, WO34), manifest
  entries exactly 1 each, every .sig 152
  bytes, all committed inside 263e670; the
  lane's 119 paths status-clean after its
  post-commit restore, sibling dirt
  untouched. PROOF: suite 28/28 (measured
  palette: 85.5% painted, 28.3% brick,
  5.7% awning blue, 5.7% white, 47.4%
  dark, 7.0% stone/pale; lit exactly
  12174); supersede run ONCE behind a two-
  phase count-guard (109 dressed-count +
  109 check-name + 109 null-id + 108 null-
  label substitutions + art129 header +
  History ×10 in 021–030 with all older
  History blocks byte-untouched + WO34
  entry added, registry 116→117) and grep-
  verified in phase 3; full sweep
  ART-021..130 = 110/110 green, WO34
  476/476 (registry 117), boot test OK,
  re-run green after the commit. Ledger
  entry df7266ff29768c52. Boundary: TEST-
  VERIFIED at the data level. The portrait
  is NOT in the live v15 bundle (which
  carries through ART-072); it rides the
  next deploy. Next: Santiago Lodge (way
  297830102), ART-131, in flight.
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 77): this pass signs the
  updated file and commits BOTH FACTORY-
  QUEUE.md and FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean for
  them (the hygiene lane's mechanism
  finding).
- FACTORY-QUEUE CLOSURE PASS 78 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 77 — ART-131 (Santiago Lodge),
  landed in a single commit fe35cc4 (120
  paths). The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file; the WO34
  signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ART-132 (Lotus Light
  Temple （華光雷藏寺）, way 297424756) is IN
  FLIGHT at the time of this pass and is
  NOT booked. Boundaries stand as the
  receipts state them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-131 — SANTIAGO LODGE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-131.md, commit
  fe35cc4): the hundred-and-eleventh
  advance of the RFC-004 art slice,
  dressed 115 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (11,065
  bytes, .sig 152 bytes), wsign verify
  OK, present inside fe35cc4, and the
  committed receipt blob sha256
  c5638222… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE ANY
  MASTER WAS TRUSTED: way 297830102 v4,
  333 Powell Street, Vancouver V6A 1G5 =
  ONE building (building=apartments,
  building:levels=3, operator The Bloom
  Group), a complex notched footprint
  ≈23.0 × 37.2 m around a courtyard
  shared with Powell Place (329 Powell —
  the west neighbour, fenced, not this
  building), housing TWO programs at the
  one address: Santiago Lodge (The Bloom
  Group — 25 studio units, long-term
  semi-independent supportive housing)
  and May's Place Hospice (Providence
  Health Care — six beds). The
  geometry's name is the building's
  primary program name, not a stranger-
  tenant's (contrast ART-130). NO
  wikidata and NO heritage tags on the
  way — the ART-113 check ran: nothing
  to distrust, nothing to lean on.
  HISTORY: the ORIGINAL Santiago Lodge
  opened 1971 as the first supported
  housing facility of the St. James
  Community Service Society (now The
  Bloom Group); May's Place opened 1990
  as Western Canada's first free-
  standing hospice; a City of Vancouver
  council staff answer (June 2019)
  states the hospice purpose-built the
  facility in 2011 as a Community Care
  Facility — the purpose-built-2011
  reading is SINGLE-SOURCED to that
  staff answer and disclosed as such;
  architect NOT FOUND after repeated
  searches (negative stated plainly).
  The pre-1942 Japanese Canadian home
  address at the site is site history,
  not building fabric. STOREY CONFLICT
  DISCLOSED: the same staff answer's
  text says 'four-storey building' and
  its own staff correction amends it to
  'three storey building'; live OSM
  building:levels=3 — the portrait
  follows THREE. No unit conflict: 25
  Lodge units + 6 hospice beds across
  all sources. HERITAGE NEGATIVE proven
  two ways (the ART-130 best practice):
  the City heritage-sites dataset
  distance query (300 m) returned 32
  sites, none at 333 Powell (nearest
  Powell entries: 390-396 New World
  Hotel, 401 Imperial Hotel); the full
  CRHP Vancouver list carries 0 hits for
  'Santiago' and 0 for '333 Powell' —
  not on the Vancouver Heritage
  Register, no CRHP entry. Neighbours
  fenced: Powell Place (329 Powell), the
  dark vertical-board-clad building
  abutting the facade's east end, Rice
  World, Cecilia House (ART-112), the
  Lion Hotel and Somerville Place.
  PHOTOGRAPHS judged SEQUENTIALLY
  (ART-105 rule): the operator's own
  four photographs ground the portrait —
  the header (1640×664, sha256
  f7a8a861…) grounds the SOUTH
  elevation's ground floor and a sliver
  of the floor above (red-brick ground
  floor, three white-framed windows, red
  siamese connection, recessed gated
  recess at the west edge, flat trellis
  canopy on diagonal cable stays, the
  beige steel entrance door at the EAST
  end with its numerals and plaque
  group, red fire-alarm bell; above the
  canopy, red brick at the west and buff
  brick at centre-east with the east-end
  balcony); the three site tiles
  (453×340) corroborate the east end.
  The operator's WordPress media library
  was enumerated in full: exactly these
  four items, no taller original exists.
  The Bloom Group newsletter's
  photographs are Powell Place INTERIORS
  — fenced, grounding nothing. HUNT
  NEGATIVE DISCLOSED: no photograph of
  the third floor's south face and no
  full-elevation photograph could be
  inspected (Commons geosearch 200 m: 50
  results, no photograph of this address
  — the nearest Powell frames are the
  SOUTH side's 342/346 Powell, fenced;
  Commons title search: no relevant
  file; Flickr JS-gated; a Google Street
  View fetch attempted once, failed, not
  retried) — the THIRD FLOOR and the
  PARAPET are therefore dealt following
  the second floor's documented pattern
  and labelled JUDGEMENT; the storey
  count itself is documented, not
  judgement. ELEVATION DRAWN: the SOUTH
  (Powell Street, address) elevation,
  west at LEFT — the building's public
  face; the entrance door stands at the
  EAST end, per the photographs. SIGN
  AUDIT: the '333' numerals ARE
  portrayed — address numerals
  photograph-legible on the drawn
  elevation (glyph-verified in a native
  crop of the operator's header: three
  clean 3s mounted on the brick beside
  the door head), placed following the
  photograph (the ART-112/113/114/120
  rule); DEALT VARIATION DISCLOSED: the
  dealt digits are pale pink-white, the
  photograph's are silver metal. The
  'Santiago Lodge' plaque is RECORDED,
  NOT TRANSCRIBED — a small applied
  operator sign board screwed to the
  brick (dressing class, contrast
  ART-129's bronze garden plaque), dealt
  as the plain white panel it is (the
  ART-118/125 plain-panel precedent).
  The intercom panel, door
  notices/posters, the red fire bell and
  the siamese connection are
  fittings/dressing, not lettering.
  MASTERS (sequential audit): master-d
  ACCEPTED; master-a REJECTED (lit fill
  dealt pale peach, outside the lit
  colour family; the 333 dealt as grey
  blobs, not glyph-legible); master-b
  REJECTED (only two ground-floor
  windows dealt against the photographed
  three; the door dealt panelled,
  without its documented slit); master-c
  REJECTED (a fourth window row dealt on
  the buff half, against the documented
  three storeys). BUILD (native pixels
  only, zero resampling): content bbox
  1247×1597; background flattening
  275,781 px (lit asserted unchanged at
  23,806 px before/after); interior plum
  measured and classified (ART-120
  rule): 9,613 px in 7 components on the
  asset — five balcony-railing slits at
  the east end and the two canopy-
  overhang notches at the sides, ALL
  dealt see-through where background
  shows around the projecting balcony
  and canopy, leak class ZERO; growth
  plans on BOTH axes (lit lines exactly
  once, every other line ≤2× — the
  ART-128 plan): columns 1247 → 1469,
  rows 1597 → 2431, to exactly 2× the
  draw rect (1469×2431); the built asset
  passed visual audit (the ART-119
  rule). LIT INVARIANT: the wide second-
  floor window in the buff half glows
  amber (one lit window); the suite
  predicate isolates exactly 23,806 px
  on the asset, ALL inside field x
  1109..1217, y 1166..1424, zero strays
  — the buff brick sits outside the
  predicate, no scoping needed. Asset
  1469×2431, sha256 d63d3612… (1,197,993
  bytes), installed by the chunked-
  append writer with readback-hash
  verify; the committed asset blob re-
  verified by this pass from fe35cc4 at
  d63d3612…, matching the signed file
  (manifest entry exactly 1). WO34
  SIGNATURE LEG — verified by this pass
  from the commit itself (pass 77's
  method): the lane added its entry
  ([297830102, 'Santiago Lodge'],
  registry 117→118) and RE-SIGNED
  tools/wo34_art_test.mjs at final
  content per the standing WO34 entry
  rule — the suite content extracted
  from fe35cc4 (sha256 c1e0c6a3…)
  verifies OK against the .sig extracted
  from fe35cc4, manifest entry for
  c1e0c6a3… exactly 1, .sig 152 bytes.
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all five deliverables
  (receipt, asset, suite, registry,
  WO34), manifest entries exactly 1
  each, every .sig 152 bytes, all
  committed inside fe35cc4; the lane's
  120 paths status-clean after its post-
  commit restore (closure pass 77 landed
  mid-lane touching only FACTORY-
  QUEUE.md — no path overlap), sibling
  dirt untouched. PROOF: suite 30/30;
  supersede run ONCE behind a two-phase
  count-guard with History blocks
  appended in 021–030 and all older
  History blocks and fencing prose byte-
  untouched; full sweep ART-021..131 =
  111/111 green, WO34 480/480 (registry
  118), boot test OK (the ART-131 suite
  and WO34 re-run green by this pass).
  Ledger entry 097862cc0526335a.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy
  (v16, with ART-073..131). Next: Lotus
  Light Temple （華光雷藏寺）, way 297424756,
  ART-132, in flight — flag for that
  lane: the shipped geometry carries the
  temple's name double-encoded; read it
  from the geometry, don't type it.
- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 78): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).
- FACTORY-QUEUE CLOSURE PASS 79 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 78 — ART-132 (Lotus Light
  Temple), landed in a single commit
  98f77c8 (121 paths). The entry below
  was verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed
  file; the WO34 signature leg was
  additionally verified from the commit
  itself, per pass 77's method. ART-133
  (Victory House, way 297829057) is IN
  FLIGHT at the time of this pass and
  is NOT booked. Boundaries stand as
  the receipts state them: no entry
  below promotes a boundary its receipt
  did not.
- RFC004 ART-132 — LOTUS LIGHT TEMPLE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-132.md, commit
  98f77c8): the hundred-and-twelfth
  advance of the RFC-004 art slice,
  dressed 116 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (12,835
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 98f77c8, and the
  committed receipt blob sha256
  3c030c5d… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE
  ANY MASTER WAS TRUSTED: live OSM way
  297424756 v3 = the Lotus Light Temple
  （華光雷藏寺）, a temple
  (building:levels=2, start_date=1996,
  name 華光雷藏寺 / Lotus Light Temple);
  NO addr, wikidata or heritage tags on
  the way — the ART-113 check ran:
  nothing to distrust, nothing to lean
  on. Address 347 E Hastings Street,
  V6A 1P3, from the operator's own site
  and the temple's Facebook; the temple
  est. 1996 is corroborated by its own
  30th-anniversary (1996–2026) posts.
  The society's #200-357 E Hastings
  office address is the EAST
  neighbour's building — disclosed,
  fenced. The Facebook rebuild/relocate
  appeal is a PROPOSAL, fenced (the
  ART-117 rule). STOREYS: TWO, no
  conflict across sources. Architect
  NOT FOUND (negative stated plainly).
  BOTH ART-131 FLAGS CONFIRMED AND
  HANDLED: the shipped geometry carries
  the temple's name DOUBLE-ENCODED via
  a windows-1252 lens (0x85→U+2026
  etc.) — the suite pins the byte-
  decode to 華光雷藏寺 and the WO34 entry
  was inserted programmatically from
  the geometry's own string, never
  typed; the Tweedale Block (way
  297424755, ART-124) is the physical
  WEST neighbour, fenced (the suite
  asserts its registry key stays
  'tweedale-block'). HERITAGE NEGATIVE
  proven two ways (the ART-130 best
  practice): the City heritage-sites
  dataset distance query (300 m)
  returned 65 hits including the
  Tweedale Block (341) and the
  Salvation Army Temple (301), NONE at
  347; the full CRHP list carries 0
  hits for the temple — the single
  '347' hit is Hartney Chambers, 347
  WEST PENDER, a different building,
  fenced — not on the Vancouver
  Heritage Register, no CRHP entry.
  PHOTOGRAPHS judged SEQUENTIALLY
  (ART-105 rule): a face-on Instagram
  photograph of the built front grounds
  the portrait, judged with native
  crops and proven UNMIRRORED glyph-by-
  glyph. ELEVATION DRAWN: the NORTH
  (E Hastings, address) elevation, west
  at LEFT — the family convention
  (ART-124/128). SIGN AUDIT: the band
  reads 華光雷藏寺 LEFT-TO-RIGHT as
  installed, glyph-verified character
  by character → PORTRAYED. The
  medallions are DEVICES: their micro-
  character interiors are not glyph-
  legible, so they are dealt as plain
  gold discs and their interiors
  RECORDED, NOT TRANSCRIBED. The deer–
  wheel–deer device is shape-verified
  and portrayed as dealt. Event banners
  are DRESSING, dealt as plain red
  panels. The '347' numerals are not
  photograph-visible → RECORDED, NOT
  TRANSCRIBED. MASTERS (sequential
  audit): master-a ACCEPTED (glyphs
  correct at native crops); masters
  b/d REJECTED (the stack inverted —
  windows dealt above the band);
  master-c REJECTED (a two-tier pagoda
  dealt for the pavilion, the porch a
  third of its photographed width).
  BUILD (native pixels only, zero
  resampling): two-step background
  flattening, measured — the master's
  plum gradient spans dist 0..20 from
  its modal while the building's plum-
  brown shadows sit at dist ≥27, so a
  single ≤30 rule (which ate 17,384
  shadow px) was REJECTED in favour of
  the two-step rule; interior plum
  measured and classified (ART-120
  rule): 35 px of anti-alias speckle on
  the asset, leak class ZERO; a
  uniform-stride column shed 1798 → 857
  and the ART-128 row growth plan
  (lit-field rows exactly once)
  1233 → 2047, to exactly 2× the draw
  rect (857×2047); the built asset
  passed visual audit (the ART-119
  rule) — glyphs still legible at asset
  scale. LIT INVARIANT HONESTLY SCOPED
  (the ART-116/122 precedent): the
  facade's gold fabric shares the lit
  window's amber family (the naive
  predicate counts 40,793 px in the
  master), so the suite's calibrated
  flat-fill predicate pins exactly
  3,642 lit px on the asset, ALL inside
  field x 390..495, y 1102..1261, zero
  strays, with the facade-wide
  calibrated count of 16,500 px
  disclosed beside it. Asset 857×2047,
  sha256 f7c0bc98… (1,046,546 bytes),
  installed by the chunked-append
  writer with readback-hash verify; the
  committed asset blob re-verified by
  this pass from 98f77c8 at f7c0bc98…,
  matching the signed file (manifest
  entry exactly 1). WO34 SIGNATURE LEG
  — verified by this pass from the
  commit itself (pass 77's method):
  the lane added its entry (registry
  118→119, the name inserted
  programmatically from the geometry's
  own double-encoded string) and RE-
  SIGNED tools/wo34_art_test.mjs at
  final content per the standing WO34
  entry rule — the suite content
  extracted from 98f77c8 (sha256
  3ad809cb…) verifies OK against the
  .sig extracted from 98f77c8, manifest
  entry for 3ad809cb… exactly 1, .sig
  152 bytes. The ART-129 failure mode
  did not recur. SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  five deliverables (receipt, asset,
  suite, registry, WO34), manifest
  entries exactly 1 each, every .sig
  152 bytes, all committed inside
  98f77c8; the lane's 121 paths status-
  clean after its post-commit restore
  (closure pass 78 landed mid-lane
  touching only FACTORY-QUEUE.md — no
  path overlap), sibling dirt
  untouched. PROOF: suite 28/28;
  supersede run ONCE behind a two-phase
  count-guard (all phase-1 counts
  asserted) and grep-verified in phase
  3 ('=== 115' / '115 dressed' zero
  remaining; the temple's way id
  survives only in 021–030 history
  lines and ART-130's historical
  header); full sweep ART-021..132 all
  green, WO34 484/484 (registry 119),
  boot test OK (the ART-132 suite and
  WO34 re-run green by this pass).
  Ledger entry 16317e553915a667.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy (v16, with ART-073..132).
  Next: Victory House (way 297829057),
  ART-133, in flight.
- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 79): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).
- FACTORY-QUEUE CLOSURE PASS 80 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 79 — ART-133 (Victory House),
  landed in a single commit 2eb8121 (122
  paths). The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file; the WO34
  signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ART-134 (The Packing
  House, way 136251338) is IN FLIGHT at
  the time of this pass and is NOT
  booked. Boundaries stand as the
  receipts state them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-133 — VICTORY HOUSE BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-133.md, commit
  2eb8121): the hundred-and-thirteenth
  advance of the RFC-004 art slice,
  dressed 117 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (13,285
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 2eb8121, and the
  committed receipt blob sha256
  368c3289… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY PROVEN BEFORE ANY
  MASTER WAS TRUSTED: live OSM way
  297829057 v4 and the shipped geometry
  (element 460) agree exactly — Victory
  House, 353 East Cordova Street,
  amenity=social_facility,
  building:flats=47, operator The Bloom
  Group; ONE building (a notched L, 23.5
  m E-W × 34.8 m N-S, the north edge at
  maxlat spanning the full width — the
  East Cordova frontage), no
  building:part ways; NO levels,
  wikidata or heritage tags on the way —
  the ART-113 check ran: nothing to
  distrust, nothing to lean on. WHAT THE
  BUILDING IS: the purpose-built Special
  Needs Residential Facility of the City
  Council Administrative Report of June
  27, 1995 (the Heritage Revitalisation
  Agreement for 347 East Cordova Street
  and Victory House Replacement, read in
  full): Victory House had operated
  since 1977 at 391 Powell Street as a
  community residence for 47 individuals
  with psychiatric illness under the St.
  James Social Service Society (now The
  Bloom Group, formerly St. James
  Community Service Society), in a City-
  owned building leased for $1/year, and
  was relocated to the NEW purpose-built
  SNRF at 353 East Cordova, surrendering
  the Powell lease coincident with the
  new facility's occupancy permit; the
  project resulted in the loss of two
  'C'-listed buildings formerly on the
  site — predecessor fabric, fenced (the
  ART-111 pattern). The adjacent
  heritage house at 347 East Cordova
  (Lambert House) was restored under an
  HRA (Development Application No.
  217470) as the other half of the same
  deal. The geometry's name IS the
  building's program name (the ART-131
  pattern; the ART-109/130 tenant cases
  checked and excluded). STOREYS: NO
  source states a count — not the way
  (no levels tag), not the 1995 report,
  not the operator, not 211 BC — stated
  plainly; the portrait follows the
  photograph: THREE window levels under
  a steep shingled pitched roof with
  gabled dormers (the ART-121/127/129
  precedent). UNITS CONFLICT, disclosed,
  never settled silently: 47 (the way's
  building:flats, the operator, 211 BC,
  and the 1995 report's count at the old
  site) vs 48 (a 2013 BC Healthcare
  Awards text describing Victory House
  as caring for '48 residents') vs 33 (a
  1998 City report's grant list,
  'Victory House Site (33)' among SRO-
  replacement projects — a different
  measure). Also stated plainly: the
  building is ABSENT from the City non-
  market housing dataset (8 projects
  within 120 m, none of them this one),
  so that dataset supplies no occupancy
  year; no source states an exact
  completion year — occupancy followed
  the 1995 approval. Architect NOT FOUND
  (negative stated plainly, the
  ART-126/130/131/132 precedents). The
  Heritage Vancouver permits DB returned
  406/empty responses — no inspectable
  permit data (a hunt limit, disclosed).
  HERITAGE NEGATIVE proven two ways (the
  ART-130/131/132 practice): the City
  heritage-sites dataset distance query
  (300 m around the building) returned
  58 hits, NONE at 353 E Cordova (the
  nearest are NEIGHBOURS, all fenced:
  347 E Cordova 'Lambert House' at 13.9
  m, 309 E Cordova St. Luke's Home, 303
  E Cordova St. James' Rectory and St.
  James' Anglican Church); the full CRHP
  list carries no Victory House and no
  353 E Cordova (the 'Victory' hits are
  Victory Square Park only; the '353'
  hits are 3532 West 5th Ave and 353
  Water St — different addresses,
  fenced, the ART-132 pattern) — not on
  the Vancouver Heritage Register, no
  CRHP entry. PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule): exactly
  ONE inspectable photograph of the
  built building was found after an
  exhausted hunt — JSD Engineering's own
  project photograph (640×320, sha256
  3938410a…), from its Remediation
  Projects gallery; the firm's
  president's project list independently
  names 'Victory House Care Facility
  Center (Vancouver)'. An oblique view
  from the street of the NORTH (East
  Cordova) frontage, west at LEFT: cream
  stucco; a steep dark shingled pitched
  roof with gabled dormers; a projecting
  west bay; a tall glazed centre bay
  with tall multi-pane windows; the
  entrance bay east of centre carrying
  gold serif letters on a stucco band
  over glass entrance doors; large
  multi-pane ground-floor windows behind
  a low fence; a plainer stucco wing at
  the east end. Hunt limits disclosed:
  Wikimedia Commons geosearch (300 m)
  returned 0 files; the Bloom Group's
  own page is JS-rendered and carries no
  usable image URL; a second web-article
  image named for this Victory House is
  the operator's LOGO CARD, not the
  building — fenced; Flickr search is
  JS-walled (no inspectable data); the
  KartaView/OpenStreetCam API was
  unreachable from this egress
  (connection closed). Other 'Victory
  House' photographs surfaced by search
  are OTHER buildings, fenced: a
  classical stone building dealing
  VICTORY HOUSE in red capitals over a
  '54' door (identity unproven/not
  this), a Shamokin, Pennsylvania
  veterans' Victory House, a London
  hotel, a Leicester Square hotel.
  ELEVATION DRAWN: the NORTH (East
  Cordova, address) elevation, west at
  LEFT — as presented in the grounding
  photograph (its sign reads correctly,
  glyph by glyph; the photograph is NOT
  mirrored). The footprint's long axis
  runs N-S (34.8 m) while the address
  frontage is the 23.5 m north edge; the
  portrait is composed across the long-
  axis draw rect per the ART-130
  precedent, disclosed. Dealt from the
  photograph: cream stucco in bays, the
  steep shingled roof with gabled
  dormers, the attic window row, the
  tall glazed centre bay, big curtained
  windows, large ground-floor grid
  windows, the glass entrance doors
  under the sign band. DEALT VARIATIONS
  disclosed: the entrance sits at the
  portrait's RIGHT END, where the
  photograph shows it right of centre
  with the plainer wing beyond it; the
  master's three dormers stand for the
  photograph's two clearly visible (a
  third may sit behind the street trees
  — not asserted). The low fence and
  street trees are dressing — not dealt.
  SIGN AUDIT: the band reads VICTORY
  HOUSE left-to-right as installed, gold
  serif capitals, every letter legible
  in native crops and matching the
  documented name → PORTRAYED. The
  smaller second line under the name
  exists in the photograph but is NOT
  legible at its resolution → RECORDED,
  NOT TRANSCRIBED; no sub-line dealt. No
  address numerals are visible anywhere
  in the photograph → RECORDED, NOT
  TRANSCRIBED (the ART-118/126/132
  rule). The no-parking street sign in
  the photograph is street furniture,
  not facade fabric — not dealt. MASTERS
  (sequential audit): master-d ACCEPTED
  (1280×1920, sha256 3d0375bd…; its sign
  deals VICTORY HOUSE correctly, glyph-
  verified at a native crop, gold serif
  on a plain stucco band; its
  composition carries the photograph's
  elements); master-a REJECTED as second
  choice only on composition (its sign
  sits on a bordered pale plaque rather
  than the photograph's stucco band; its
  glyphs were themselves correct);
  master-b REJECTED (a turret and an
  over-tall glazed tower the photograph
  does not show; the entrance dealt as
  residential French doors); master-c
  REJECTED (a generic townhouse
  composition — no glazed centre bay, no
  bays or wing). BUILD (native pixels
  only, zero resampling): two-step
  background flattening, measured
  against the master's own plum (the
  ART-132 practice): background modal
  (148,48,118), sampled border distances
  concentrated at 0..5 with a sparse
  anti-alias tail to ~26; the building
  carries no magenta-family fabric;
  content bbox (33,179)..(1247,1782) =
  1215×1604, every pixel outside the
  bbox → family plum (89,25,91), inside
  the bbox only dist ≤20 pixels → plum;
  the calibrated lit count is asserted
  unchanged by the flattening (14,712
  before and after); interior plum
  pockets measured and classified
  (ART-120 rule): 0 px — leak class
  ZERO; GROWTH plans on both axes (the
  ART-128/131 plan): columns 1215 → 1505
  and rows 1604 → 2324, lines
  intersecting the lit-window field
  emitted exactly once, every other line
  at most twice, to exactly 2× the draw
  rect (1505×2324); the asset was
  installed via the chunked-append
  writer (64 KB appends) with readback
  sha256 verified; the built asset
  passed visual audit (the ART-119 rule)
  — the full facade present, nothing
  clipped, no detail-crop distortion,
  the sign's glyphs still legible at
  asset scale. LIT INVARIANT EXACT:
  exactly ONE lit window (the second-
  floor window in the east half, above
  the sign band, flat fill
  (254,174,94)-family); the calibrated
  predicate (r≥235, g≥150, b≤130,
  r−b≥120) isolates exactly 14,712 px on
  the asset, ALL inside field x
  1163..1350, y 1726..1889, zero strays,
  the facade-wide count identical; the
  sign's darker gold letters
  ((156,115,20)-family, 6,600 px) fall
  outside the predicate by both the r
  and g thresholds — disclosed (the
  ART-132 amber-family scope practice;
  here the separation is clean, so no
  field-only scoping was needed). Asset
  1505×2324, sha256 d57991a5… (898,948
  bytes); the committed asset blob re-
  verified by this pass from 2eb8121 at
  d57991a5…, matching the signed file
  (manifest entry exactly 1). WO34
  SIGNATURE LEG — verified by this pass
  from the commit itself (pass 77's
  method): the lane added its entry
  ([297829057, 'Victory House'] at the
  end of EXPECTED_NAMES, the registry-
  size assertion moved 119→120) and RE-
  SIGNED tools/wo34_art_test.mjs at
  final content per the standing WO34
  entry rule — the suite content
  extracted from 2eb8121 (sha256
  fd781ffb…) verifies OK against the
  .sig extracted from 2eb8121, manifest
  entry for fd781ffb… exactly 1, .sig
  152 bytes. The ART-129 failure mode
  did not recur. SIGNATURES VERIFIED FOR
  REAL by the lane and re-verified by
  this pass: op=verify OK on all five
  deliverables (receipt, asset, suite,
  registry, WO34), manifest entries
  exactly 1 each, every .sig 152 bytes,
  all committed inside 2eb8121; the
  lane's 122 paths status-clean after
  its post-commit restore (closure pass
  79 landed mid-lane touching only
  FACTORY-QUEUE.md — no path overlap),
  sibling dirt untouched. PROOF: suite
  31/31 (palette on the asset: painted
  85.48%, cream stucco 32.90%, dark
  shingled roof 37.53%, sign gold
  0.19%); supersede run ONCE behind a
  two-phase count-guard (phase 1
  asserted: executable count form ×112,
  two-line null form ×109, old-style
  null ×1 in ART-021, the three-line nx
  null form ×1 in EACH of ART-131 and
  ART-132 — the guard caught the lane's
  own first expectation of ×110 two-line
  forms before any write, and the
  corrected counts were re-asserted) and
  grep-verified in phase 3 ('exactly
  116' zero remaining in ART-021..132;
  'dressedNamed.length === 117' in 113
  files; every suite's null check now
  names way 136251338); full sweep
  ART-021..133 all green (113/113), WO34
  488/488 (registry 120), boot test OK
  (the ART-133 suite and WO34 re-run
  green by this pass). Ledger entry
  6036c37db4fced78. Boundary: TEST-
  VERIFIED at the data level. The
  portrait is NOT in the live v15 bundle
  (which carries through ART-072); it
  rides the next deploy (v16, with
  ART-073..133). Next: The Packing House
  (way 136251338), ART-134, in flight.
- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 80): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).
- FACTORY-QUEUE CLOSURE PASS 81 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 80 — ART-134 (The Packing House),
  landed in a single commit f4894f1 (123
  paths). The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file; the WO34
  signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ART-135 (Stanley
  Hotel, way 136251337) is IN FLIGHT at
  the time of this pass and is NOT
  booked. Boundaries stand as the
  receipts state them: no entry below
  promotes a boundary its receipt did
  not.
- RFC004 ART-134 — THE PACKING HOUSE
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-134.md, commit
  f4894f1): the hundred-and-fourteenth
  advance of the RFC-004 art slice,
  dressed 118 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (11,691
  bytes, .sig 152 bytes), wsign verify
  OK, present inside f4894f1, and the
  committed receipt blob sha256
  b3999516… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY RE-VERIFIED
  AGAINST THIS WAY, NOT INHERITED FROM
  ART-123: live OSM way 136251338
  (re-fetched this lane; scratch
  way-full.xml sha256 c000de39…): name
  "The Packing House", addr 21 Water
  Street, Vancouver BC V6B 1A1,
  building=yes, building:levels=6,
  height=21, operator Low Tide
  Properties, website
  lowtideproperties.com/property/929/,
  wikidata Q102361160. The way is the
  six-storey MAIN BLOCK of the Swift
  Canadian Packing House and Office
  Building (Canadian Register of
  Historic Places 2523, the WHOLE
  COMPLEX, 21 Water St, DhRs-219,
  recognized 2003/01/14). The fencing
  from ART-123 INVERTS: the 1918
  two-storey EAST ADDITION (way
  136251324, ART-123's subject) is this
  lane's fenced neighbour sharing the
  party edge; nothing of the addition's
  fabric is dealt here. The way's
  wikidata Q102361160 denotes the WHOLE
  COMPLEX (ART-123's check; re-verified
  this lane — its coordinates fall
  inside this way's polygon, and the
  register entry it matches covers both
  blocks). Checked, not inherited as
  this block alone. HISTORY (the
  register's statement of significance,
  read in full): the original 1912
  building was designed by Swift and
  Company's own Construction Department
  as a four-storey meat warehouse and
  packing plant; two storeys were added
  in 1925; the two-storey east addition
  was built in 1918. No external
  architect is named in any inspected
  source — stated plainly: the designer
  on record is the company's in-house
  Construction Department. The main
  block's own character-defining
  elements (the register's list,
  separated from the addition's): "six
  storey plus basement flat-roofed block
  to the west"; "stepped parapets,
  decorative precast concrete sills …
  window corner block detailing";
  "high-fire pressed brick with narrow
  mortar joints on the front facade of
  the original building; … common red
  brick on the rear and west side
  facades"; "regular grid of window
  openings on the front facade of the
  original building"; "ghosting of
  'Swift Canadian Co.' signs on front
  and side facades"; octagonal columns
  with flared caps (interior — not
  dealt). NAME VARIANTS, disclosed and
  never normalized: Swift Canadian
  Packing House (and Office Building) /
  The Packing House / 21 Water. The
  register's other names "Swift Canada
  Building No. 1" / "No. 2" do not say,
  in any inspected source, which number
  denotes which block — unresolved.
  ADDRESS CONFLICT, disclosed and never
  settled: 21 Water (the register; this
  way; the operator) vs 1 Water (the
  addition way's tag; gastown.org's
  address for the whole complex; the
  former Secret Location tenancy). The
  portrait carries no address numerals
  (none are permanent facade lettering
  on the drawn elevation — the "21" on
  the entrance canopy and banner is
  operator dressing). PHOTOGRAPHS judged
  SEQUENTIALLY (ART-105 rule): the
  operator's (Low Tide Properties) own
  gallery frame "21-Water-2" (1800×1350,
  sha256 32b2c9cd…, taken from ART-123's
  hash-verified scratch; the gallery
  holds exactly two frames — "21-Water-1"
  is the ADDITION, fenced): the main
  block's Water Street elevation at
  dusk, ground floor through the fourth
  floor — pressed red-brown brick, the
  regular grid of large industrial sash
  windows, the ghost-sign band, the
  entrance canopy and Aesop storefront
  (dressing). Wikimedia Commons, three
  frames by Joe Mabel, fetched this lane
  (ART-123's Commons 429 did NOT recur;
  the API answered — no hunt limit this
  lane): 01 (1770×2991 original, sha1
  d20742e51bbbab9b9ec54f03bae5863c7979acfc
  VERIFIED against the Commons record;
  sha256 e532e14e…) — the whole complex
  from Maple Tree Square, the main block
  at full six-storey height beside the
  fenced addition; 02 (1920px thumb,
  sha256 6556a0d7…) — the Water Street
  elevation from the west, the raised
  "CANA…" letters visible between the
  window rows; 03 (1920px thumb, sha256
  ae4deae8…) — a close-up of the raised
  sign itself (see the sign audit). The
  register's own "oblique view" (216×176,
  sha256 cf114375…): massing
  corroboration only. A 1944 Vancouver
  Public Library frame (no. 26331, via
  gastown.org; 500×433, sha256
  fc2ff8d0…): HISTORIC STATE — massing
  only (the ART-122/123 rule). A proposed
  "Seesaw Unicorn" mural for the
  complex's east elevation
  (DP-2026-00279; Gastown Historic Area
  Planning Committee minutes/agenda,
  2026-05-20) is a TEMPORARY-installation
  PROPOSAL — not fabric, not portrayed
  (the ART-117 rule). The operator's
  2021 historical-marker text (marker
  listed at 45 Water St — a
  marker-placement address, not the
  building's) corroborates the east
  façade's painted signage historically;
  it grounds no pixels. ELEVATION DRAWN:
  the SOUTH (Water Street) elevation —
  the register's "front facade of the
  original building" and the address
  frontage — west at LEFT: pale
  ground-floor storefront band with
  large dark shop windows; five rows of
  triple industrial windows with precast
  concrete sills; small square precast
  panels on the brick piers; a plain
  dark barrel entrance canopy at the
  west (left) end; a stepped parapet.
  SIGN AUDIT: PORTRAYED — the raised
  brass serif letters CANADIAN with
  LIMITED centred beneath, mounted on
  the bare brick between the floor-3 and
  floor-4 window rows. In Commons 03
  every letter of both words is
  glyph-legible (C-A-N-A-D-I-A-N;
  L-I-M-I-T-E-D), verified letter-by-
  letter on the native frame and on PIL
  crops, and re-verified in the built
  asset. RECORDED, NOT TRANSCRIBED:
  "SWIFT" — the first word of the
  register's documented 'Swift Canadian
  Co.' ghosting. In the operator's
  photograph only a faint painted patch
  survives on the west bay, and in
  Commons 02 the band's west end is
  tree-occluded; the word is not
  glyph-legible letter-by-letter in any
  inspectable photograph of this
  elevation. The ART-123 rule decides
  it: documented but not legible ⇒
  recorded, not transcribed. (The
  legible raised remnant — CANADIAN /
  LIMITED — is what the wall actually
  shows, and it is what the portrait
  deals.) RECORDED, NOT TRANSCRIBED: the
  1944 east elevation's "SILVERLEAF
  LARD" painted sign and "Swift's
  Premium BACON" billboard (historic
  state, undrawn elevation); the
  addition's fabric and signage wherever
  it appears in the frames (ART-123's
  subject, fenced); the entrance
  canopy's "21 / THE PACKING HOUSE", the
  Aesop storefront, and the pink "21"
  banner (tenant/operator dressing — the
  canopy is dealt plain); the proposed
  mural (above). MASTERS (sequential
  audit): master-a REJECTED (five
  correct rows and a correct sign text,
  but the sign was dealt as a gold
  PLAQUE PANEL spanning the facade — the
  photographs show individual raised
  letters on bare brick; no panel
  exists); master-c REJECTED (five rows
  and letters on brick, but TWO lit
  windows and the sign band one floor
  too high); master-b ACCEPTED
  (1280×1920, sha256 e20bf3fa…): letters
  on bare brick, glyph-verified
  C-A-N-A-D-I-A-N / L-I-M-I-T-E-D,
  exactly one lit window, the closest
  brick tone of the three. DISCLOSED
  REMEDY (the ART-117/118 floor-unit
  precedent): master-b dealt FOUR upper
  window rows against the documented six
  storeys (ground + five). A copy of the
  top floor unit (source rows 331..635)
  was inserted above the second row,
  giving the five rows and landing the
  sign band between the floor-3 and
  floor-4 window rows exactly as
  photographed (Commons 02/03 + the
  operator frame). DEALT VARIATION
  disclosed: the master's stepped
  parapet is more pronounced than the
  shallow step the photographs show
  (Commons 01); it follows the
  register's "stepped parapets" element
  in kind, not in degree. BUILD (native
  pixels only, zero resampling):
  flattening, measured (the ART-132/133
  rule): the master's background is flat
  (90,36,86) (corner and grid samples
  identical); content bbox at Chebyshev
  dist > 30 from family plum (89,25,91) =
  x 160..1121, y 89..2152 of the edited
  master; outside → plum; inside the
  bbox only dist ≤ 20 → plum; the
  calibrated lit count is asserted
  unchanged by the flattening (24,261 px
  master-wide under the suite predicate;
  12,905 px inside the lit field);
  interior plum pockets measured and
  classified (ART-120 rule): 1,752 px,
  diffuse anti-alias and shadow speckle
  spread across every floor band
  (largest 100-row bin 528 px at the
  ground floor) — no coherent
  see-through region; leak class ZERO;
  GROWTH on both axes: columns 1280 →
  1901 and rows 2225 → 2934 by the
  uniform plan — lines intersecting the
  lit-window field emitted exactly once,
  every other line at most twice, to
  exactly 2× the draw rect (1901×2934);
  the asset was written via the
  chunked-append writer (64 KB appends)
  and verified by readback hash; the
  built asset passed visual audit (the
  ART-119 rule): five rows present,
  nothing clipped, no detail-crop
  distortion, the sign glyph-correct in
  the asset itself, exactly one lit
  window, the duplicated floor unit
  indistinguishable. LIT INVARIANT
  (FIELD-scoped, the ART-123/128
  practice): one window in the third row
  from the top, second bay from the
  left, glows amber — exactly 12,905 px
  inside field x 718..846, y 1302..1441
  under the calibrated predicate (R≥235,
  G≥150, 80≤B≤130, R−B≥120). Facade-wide
  the same predicate counts 34,546 px;
  the difference is the sign's own
  brass, whose highlight colour
  (255,206,90)-family shares the lit
  fill's (255,206,105) amber family —
  the sign is documented permanent
  fabric, not a stray light, and the
  split is disclosed rather than hidden.
  Palette on the asset: painted 64.7%,
  pressed brick 23.7%, sign brass 0.6%.
  Asset 1901×2934, sha256 9dfe7086…
  (1,408,261 bytes); the committed asset
  blob re-verified by this pass from
  f4894f1 at 9dfe7086…, matching the
  signed file (manifest entry exactly
  1). WO34 SIGNATURE LEG — verified by
  this pass from the commit itself (pass
  77's method): the lane added its entry
  ([136251338, 'The Packing House'] at
  the end of EXPECTED_NAMES, the
  registry-size assertion moved 120→121)
  and RE-SIGNED tools/wo34_art_test.mjs
  at final content per the standing WO34
  entry rule — the suite content
  extracted from f4894f1 (sha256
  874c37c2…) verifies OK against the
  .sig extracted from f4894f1, manifest
  entry for 874c37c2… exactly 1, .sig
  152 bytes. The ART-129 failure mode
  did not recur. SIGNATURES VERIFIED FOR
  REAL by the lane and re-verified by
  this pass: op=verify OK on all five
  deliverables (receipt, asset, suite,
  registry, WO34), manifest entries
  exactly 1 each, every .sig 152 bytes,
  all committed inside f4894f1; the
  lane's 123 paths status-clean after
  its post-commit restore (closure pass
  80 landed mid-lane touching only
  FACTORY-QUEUE.md — no path overlap),
  sibling dirt untouched. PROOF: suite
  27/27 (the ART-134 suite and WO34
  re-run green by this pass: 27 passed,
  0 failed; WO34 492/492); supersede run
  ONCE behind a two-phase count-guard
  (expected occurrence counts asserted
  for all 113 older suites BEFORE any
  write; the guard passed): audit
  117 → 118 and the null example
  136251338 → 136251337 across
  ART-021..133, History blocks appended
  in ART-021..030, ART-123's fencing
  prose about this way left
  byte-untouched, and the maintained
  header sentences of ART-131/132/133
  moved to the Stanley Hotel;
  post-supersede grep classified every
  remaining 136251338 mention in the
  older suites: History tails (021–030),
  ART-123's fencing prose, and this
  lane's own new History lines — nothing
  else; full sweep ART-021..134 all
  green (114/114), WO34 492/492
  (registry 121), boot test OK. Ledger
  entry 1329b711bc3fdfed, verified
  present by grep in the ledger by this
  pass. Boundary: TEST-VERIFIED at the
  data level. The portrait is NOT in the
  live v15 bundle (which carries through
  ART-072); it rides the next deploy
  (v16, with ART-073..134). Next: The
  Stanley Hotel (way 136251337),
  ART-135, in flight.
- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 81): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 82 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 81 — ART-135 (Stanley Hotel),
  landed in a single commit b52c16a
  (124 paths). The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file; the WO34
  signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ART-136 (the Ting,
  way 298855116) is IN FLIGHT at the
  time of this pass and is NOT booked.
  Boundaries stand as the receipts
  state them: no entry below promotes
  a boundary its receipt did not.
- RFC004 ART-135 — STANLEY HOTEL
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-135.md, commit
  b52c16a): the hundred-and-fifteenth
  advance of the RFC-004 art slice,
  dressed 119 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (13,996
  bytes, .sig 152 bytes), wsign verify
  OK, present inside b52c16a, and the
  committed receipt blob sha256
  21fa21ed… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY (the lane's
  central finding): live OSM way
  136251337 carries only building=yes
  + name=Stanley Hotel (v3, 2026,
  survey-redrawn) — nothing to
  distrust, nothing to lean on (the
  ART-113 check ran on an empty tag
  set). The building is The Stanley,
  53 W Cordova: five-storey, 80-unit
  BC Housing/PHS supportive housing
  (Henriquez Partners, DE419722,
  opened 2023-10-19) behind the
  retained 1899 facade of the New
  Fountain Hotel (CRHP 2532, two-storey
  form — ground + one arched floor,
  15 bays). The historic Hotel
  Stanley's own 1906 three-storey
  facade (CRHP 2531, Grant and
  Henderson) stands retained on the
  EASTERN segment, fronting the
  fenced Blood Alley tower (way
  136251339) — the name moved west
  with the redevelopment; the portrait
  deals this building exactly as
  photographed, with the segmentation
  disclosed, not settled silently. The
  brief's adjacency expectation does
  NOT hold: the Packing House way
  (136251338) is the numeric neighbour
  but NOT physically adjacent in the
  world frame. ADDRESS CONFLICTS,
  disclosed and never settled: 36
  Blood Alley Sq / 21 / 27 / 33 / 35
  W Cordova / 23–51 / 53 W Cordova;
  UNIT COUNT conflict disclosed:
  ministry 77+1 vs BC Gov 80. HUNT
  LIMIT disclosed: the DE419722
  staff-report PDF is Cloudflare-gated
  and grounds nothing. SIGN AUDIT: NO
  permanent facade lettering exists on
  this elevation — nothing
  transcribed. Door numerals 45/49 =
  entrance dressing (recorded);
  "CLUB 23 WEST" neon = historic
  tenant dressing; the Coupland
  "Blood Alley" mural is the neighbour
  tower's fabric (recorded). BUILD
  (native pixels only, zero
  resampling): master-b accepted
  (master-a rejected: 14 bays;
  master-c rejected: four dark floors
  + two lit windows); flood-fill
  flattening from the master's own
  background (147,49,120) → family
  plum (the dark brick measures CLOSER
  to family plum than the master's
  background, so plum-distance
  thresholding cannot isolate this
  content — disclosed on the receipt);
  ONE disclosed BAY-UNIT DELETION
  (bay 8, strip x 963..1045,
  pier-centre to pier-centre,
  ground-floor segment 100% inside
  one storefront's glass) taking 16
  dealt bays to the photographed 15;
  uniform native growth (≤1
  duplication per line) to exactly
  2301×2085 = 2× the draw rect;
  interior plum pockets measured:
  ZERO. LIT INVARIANT (exact,
  facade-wide): exactly 7,834 px, all
  inside the one lit window's field
  (third row from top, fifth bay from
  left); the tan brick (R−B = 84)
  measures outside the calibrated
  predicate, so no field scoping was
  needed — the facade-wide count is
  the field count. Palette on the
  asset: painted 65.0%, dark brick
  24.0%, tan brick 7.8%, near-black
  29.1%, sandstone 0.7% (cross-checked
  by two independent implementations).
  Asset 2301×2085, sha256 aea95560…
  (1,169,138 bytes); the committed
  asset blob re-verified by this pass
  from b52c16a at aea95560…, matching
  the signed file (manifest entry
  exactly 1). WO34 SIGNATURE LEG —
  verified by this pass from the
  commit itself (pass 77's method):
  the lane added its entry
  ([136251337, 'Stanley Hotel'] at the
  end of EXPECTED_NAMES, the
  registry-size assertion moved
  121→122) and RE-SIGNED
  tools/wo34_art_test.mjs at final
  content per the standing WO34 entry
  rule — the suite content extracted
  from b52c16a (sha256 73cf5a77…)
  verifies OK against the .sig
  extracted from b52c16a, manifest
  entry for 73cf5a77… exactly 1, .sig
  152 bytes. The ART-129 failure mode
  did not recur. SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  five deliverables (receipt, asset,
  suite, registry, WO34), manifest
  entries exactly 1 each, every .sig
  152 bytes, all committed inside
  b52c16a; the lane's 124 paths
  status-clean after its post-commit
  restore (closure pass 81 landed
  mid-lane touching only
  FACTORY-QUEUE.md — no path overlap;
  the tools/rust modifications in the
  tree are another lane's and were not
  touched), sibling dirt untouched.
  PROOF: suite 30/30 (the ART-135
  suite and WO34 re-run green by this
  pass: 30 passed, 0 failed; WO34
  496/496); supersede run ONCE behind
  a two-phase count-guard (passed for
  all 114 older suites pre-write):
  audit 118 → 119 and the null example
  136251337 → 298855116 in all 115
  suites, History blocks appended in
  ART-021..030; every remaining
  136251337 mention classified
  (History tails 021–030 ×2,
  maintained headers 131–134 ×1 —
  history, byte-untouched); full
  sweep ART-021..135 all green
  (115/115), WO34 496/496 (registry
  122), boot test OK. Ledger entry
  432c428aa1b85150, verified present
  by grep in the ledger by this pass.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy (v16, with ART-073..135).
  Next: the Ting (way 298855116),
  ART-136, in flight.
- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 82): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 83 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 82 — ART-136 (the Ting), landed
  in a single commit 1bde8d3 (125
  paths). The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file; the WO34
  signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ART-137 (Lim Sai
  Hor Association Building, way
  147226228) is IN FLIGHT at the time
  of this pass and is NOT booked.
  Boundaries stand as the receipts
  state them: no entry below promotes
  a boundary its receipt did not.
- RFC004 ART-136 — THE TING BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-136.md, commit
  1bde8d3): the hundred-and-sixteenth
  advance of the RFC-004 art slice,
  dressed 120 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (13,936
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 1bde8d3, and the
  committed receipt blob sha256
  731a634c… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY: live OSM way
  298855116 v3 is a STRUCTURE:
  building=roof, layer=1, name "Ting" —
  NO roof:colour (unlike the Moon Gate
  / Double Corridor), NO
  levels/address/wikidata (nothing to
  distrust, nothing to lean on — the
  ART-113 check ran on an empty tag
  set). Six nodes, hexagonal footprint
  ~6.0 × 5.5 m — the roof over the open
  hexagonal pavilion of the Dr. Sun
  Yat-Sen Classical Chinese Garden
  (578 Carrall), perched on a Taihu
  rock mound at the pond's edge. CRHP
  20664 read in full by the lane: the
  Ting IS individually named in the
  character-defining elements ("…the
  Scholar's Study, the Ting (garden
  structure)") — the ART-121/127
  pattern. Register designer for the
  place: Suzhou Garden Administration
  (found, garden-level). NAME VARIANTS
  disclosed, never normalized: "Ting
  Pavilion" (the Garden's own copy);
  Ornamentum's "Cloudy and Colourful
  Pavilion" (caption: "Cloud and
  Colourful Pavilion"). NO
  Chinese-character name for the Ting
  exists in any inspected source — none
  portrayed, none invented. STOREYS: no
  source states a count — one open
  pavilion level per the photographs,
  stated plainly. IDENTITY TRAP, caught
  and fenced: the pond pavilion of
  Commons DSC09808 and blog IMG_3437
  (moderate hip roof, full lattice
  screens, white terrace over water) is
  NOT the Ting — the register's own
  captioned "View of Ting from within
  gardens, 2013" and the Ornamentum
  aerial (Jeremy Lee) both show the
  steep swept roof on the rock mound;
  ART-119's passing caption naming
  DSC09808 as the Ting is corrected on
  ART-136's receipt. The portrait
  grounds in SHA-1-verified Commons
  DSC09784 (face-on) + DSC09796 +
  DSC09800 + DSC09884, judged
  sequentially, plus the register's
  captioned view and the aerial. SIGN
  AUDIT: NO lettering documented or
  photographed on the Ting in any of
  six judged photographs — nothing
  portrayed, nothing invented. BUILD
  (native pixels only, zero
  resampling): master-b accepted
  (master-a rejected: roof flares to
  ~2× body width, gate-style; railings
  as slatted benches); flattening
  1,029,547 px (measured vs the
  master's own plum (148,57,113));
  interior plum pockets measured:
  62,466 px in 35 components,
  classified dealt see-through (the
  open pavilion's bays/railing gaps —
  the ART-130/131 class; leak class
  ZERO); uniform-stride shed on both
  axes (1425×1451 → 386×393, the
  ART-119 remedy at ~3.7× reduction)
  pasted centred on the 386×405 canvas
  = exactly 2× the draw rect; visual
  audit passed; deterministic (two runs
  byte-identical). LIT INVARIANT
  (exact): exactly 108 px (the shed's
  stride subset of the master's 1,582),
  all inside the lantern field
  x 182..202, y 202..217, zero strays —
  one amber lantern inside the
  pavilion, documented by DSC09800 (the
  ART-119 lantern rule). Asset 386×405,
  sha256 f739d2c5… (127,564 bytes),
  installed via the chunked-append
  writer with readback verify; the
  committed asset blob re-verified by
  this pass from 1bde8d3 at f739d2c5…,
  matching the signed file (manifest
  entry exactly 1). WO34 SIGNATURE LEG
  — verified by this pass from the
  commit itself (pass 77's method): the
  lane added its entry ([298855116,
  'Ting'] at the end of EXPECTED_NAMES,
  the registry-size assertion moved
  122→123) and RE-SIGNED
  tools/wo34_art_test.mjs at final
  content per the standing WO34 entry
  rule — the suite content extracted
  from 1bde8d3 (sha256 d4900902…)
  verifies OK against the .sig
  extracted from 1bde8d3, manifest
  entry for d4900902… exactly 1, .sig
  152 bytes. The ART-129 failure mode
  did not recur. SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all
  five deliverables (receipt, asset,
  suite, registry, WO34), manifest
  entries exactly 1 each, every .sig
  152 bytes, all committed inside
  1bde8d3; the lane's 125 paths
  status-clean after its post-commit
  restore (closure pass 82 landed
  mid-lane touching only
  FACTORY-QUEUE.md — no path overlap),
  sibling dirt untouched. PROOF: suite
  28/28 and WO34 500/500 (both re-run
  green by this pass: 28 passed, 0
  failed; WO34 500/500 checks pass);
  supersede run ONCE behind a two-phase
  count-guard (guard passed all 115
  older suites pre-write), grep-verified
  after (zero stale count forms; the
  way id survives only in 021–030
  History blocks, ART-129's fencing
  prose, this suite, WO34); full sweep
  ART-021..136 all green (116/116),
  boot test OK. Ledger entry
  cd65e11c89e2534f, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the
  live v15 bundle (which carries
  through ART-072); it rides the next
  deploy (v16, with ART-073..136).
  Next: Lim Sai Hor Association
  Building (way 147226228), ART-137,
  in flight.
- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 83): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 84 SCOPE
  NOTE 2026-11-25: this pass records the
  two completions landed since closure
  pass 83 — JOURNAL-PANEL-FIT, landed in
  a single commit f905fb8 (6 paths), and
  ART-137 (Lim Sai Hor Association
  Building), landed in a single commit
  c48c7c6 (126 paths). Each entry below
  was verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed
  file; the ART-137 WO34 signature leg
  was additionally verified from the
  commit itself, per pass 77's method. A
  frame-hardening lane
  (client/js/main.js,
  tools/frame_hardening_test.mjs) and
  ART-138 (Jade Water Pavilion, way
  1369715860) are IN FLIGHT at the time
  of this pass and are NOT booked.
  Boundaries stand as the receipts state
  them: no entry below promotes a
  boundary its receipt did not.

- JOURNAL-PANEL-FIT — PAUSE/JOURNAL
  PANEL TITLES FIT THE 390PX PHONE
  VIEWPORT 2026-11-25 (receipts/JOURNAL-
  PANEL-FIT.md, commit f905fb8): the
  phone-fit fix from Zack's playtest
  remainders. BOOKING VERIFIED on all
  four legs by this pass: receipt on
  disk (4,871 bytes, .sig 152 bytes),
  wsign verify OK, present inside
  f905fb8, and the committed receipt
  blob sha256 a59a0539… matching the
  signed file (manifest entry for that
  sha256: exactly 1). REPRODUCTION
  (measured at HEAD before fixing): the
  pause/journal panels are canvas-drawn
  by drawPanel in client/js/ui.js on the
  fixed 960×540 backing store; at a 390
  CSS px phone viewport the display-fit
  boost is 2, doubling every scaled
  font; the panel rect itself already
  fit (capped at 928 canvas px → 377.0
  CSS px displayed, 6.5 CSS px
  margins/side); the defect was the
  TITLE: drawn at the full scaled size
  regardless of the capped panel — the
  pause title 'PAUSED — EVEN THE PIGEONS
  ARE WAITING' measures 1101.1 canvas
  px, its recorded box spans [−70.6,
  1030.6] and its honest glyph extent
  [−74.1, 1034.1], i.e. 30.1 CSS px past
  each canvas edge; displayed title
  width 447.3 CSS px vs the 390 px
  viewport — exactly the clip the
  PLAYTEST-JOURNAL-FIX embodied
  screenshots showed; the journal
  surface at HEAD fit (panel 570 → 231.6
  CSS px) but rides the same drawPanel,
  so the shared fix covers it and the
  gate now pins it. THE FIX (smallest
  targeted, geometry only, in drawPanel
  only): when the scaled title's measure
  outruns the capped panel (titleW >
  panelW − 64), the title draws at the
  largest size whose measure fits the
  panel's own title allowance — the same
  64 px the widen rule grants — and the
  recorded panel-title box uses the
  fitted size; panel geometry untouched
  (panelH still reflows off the unfitted
  size, so no row moves); content,
  order, colours, face and weight
  unchanged; when the title fits — every
  desktop case — the fit factor is
  exactly 1 and the dealt font string is
  byte-identical to before; after the
  fix at phone shape: title box [55.6,
  904.4], inside the panel [16, 944];
  displayed 344.8 CSS px ≤ 390; no drawn
  text crosses the canvas edge.
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all three deliverables
  (client/js/ui.js,
  tools/panel_phone_fit_test.mjs,
  receipt), manifest entries exactly 1
  each, every .sig 152 bytes, all
  committed inside f905fb8 (exactly the
  6 paths: ui.js + .sig, the gate +
  .sig, the receipt + .sig). PROOF: new
  gate tools/panel_phone_fit_test.mjs
  20/20 PASS (re-run green by this pass:
  20/20 checks pass) — phone: panel +
  title resolve ≤ 390 CSS px displayed,
  title inside panel, no layout box
  leaves the canvas, no text clips, for
  both pause and journal; desktop: boost
  exactly 1, pre-fix panel widths
  preserved (pause 614.6, journal 570),
  title still 'bold 24px monospace'; the
  gate verified in BOTH directions by
  the lane: against the pre-fix ui.js it
  exits 1 with exactly the four pause-
  title checks red. Boot test OK (re-run
  by this pass). Adjacent suites all
  green per the lane: wo_x04_a11y OK ·
  hud_readability 33/33 · hud_layout
  1269/1269 · journal_open 14/14 ·
  dialogue_ui OK · credits 91/91 ·
  mobile_controls 42/42. OUT OF SCOPE,
  untouched as briefed: the ui.js
  journal dead toggle branch, J-while-
  paused, main.js, building-art.js /
  wo34 / FACTORY-QUEUE.md / dist /
  sw.js. Boundary: TEST-VERIFIED
  (honest-ctx node proof; an embodied
  phone check is Zack's next play report
  — not claimed). Not deployed; rides
  the next bundle.

- RFC004 ART-137 — LIM SAI HOR
  ASSOCIATION BUILDING BESPOKE ART
  2026-11-25
  (receipts/RFC004-ART-137.md, commit
  c48c7c6): the hundred-and-seventeenth
  advance of the RFC-004 art slice,
  dressed 121 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (16,140
  bytes, .sig 152 bytes), wsign verify
  OK, present inside c48c7c6, and the
  committed receipt blob sha256
  d3f886c6… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY: ONE whole
  building spanning the block depth, 525
  Carrall St. Live OSM v7: levels=3.5,
  start_date=1903, note "This building
  contains a 'cheater' floor",
  heritage:website = CRHP 2809, name:zh
  林西河總堂九牧公所大樓. Node geometry proves the
  Carrall frontage is the EAST short
  edge (9.19 m), Shanghai Alley the WEST
  (8.45 m). Wikidata Q136377531 VERIFIED
  as this building (address +
  coordinates inside the way's bbox —
  the ART-113 check passed). CRHP 2809
  read in full: built 1903 (Chinese
  Empire Reform Association), Lim Sai
  Hor Kow Mock Benevolent Association in
  from 1923; Carrall frontage altered
  1914 to designs of W. H. Chow (the
  register's Architect/Designer — found
  attribution); 1903–1914 alterations
  "perhaps by Samuel Buttrey Birds"
  (tentative, disclosed); no architect
  named for the 1903 original. STOREY
  CONFLICT disclosed: the register's
  "four-storey incl. cheater" vs its own
  "original three-storey" vs OSM 3.5 vs
  the photographs' three Carrall levels
  — the portrait follows the
  photographs. NO competing romanization
  found in any source — the expected
  trap was checked and did not
  materialize. Sam Kee (147226229)
  fenced: the unnamed way 147226230
  stands between the polygons. PORTRAIT:
  Carrall (address) elevation, grounded
  in the only two Commons photographs of
  the building (May + Sep 2024,
  SHA-1-verified against the API, judged
  sequentially + native PIL crops); the
  register's own photos show a since-
  repainted teal scheme — massing only.
  The band portrayed glyph-verified in
  the installed arrangement (dealt LTR
  堂總河西林 = reads RTL 林西河總堂); pediment
  1903 portrayed glyph-verified; the
  signature column dealt as marks (only
  its top glyph 林 legible; the rest
  recorded, not transcribed); gold discs
  dealt plain; window/door texts are
  dressing, recorded. The Shanghai Alley
  elevation (cheater storey + three
  double-height bays + fire escape)
  recorded, not drawn. BUILD (native
  pixels only, zero resampling):
  master-c accepted; a/b rejected (both
  dealt the pediment "1" as a diagonal
  slash — the ART-122 malformed-glyph
  rule; b also a radial ground-floor lit
  glow). ONE disclosed targeted
  correction: pediment arch trim grey →
  the master's own cornice green
  (0,114,44), 53,718 px, pediment region
  only, lit asserted unchanged; trim
  width + grey feet disclosed as
  remnants. Flattening 383,249 px
  (threshold measured vs the master's
  own plum); interior plum 0 (leak class
  ZERO); uniform-stride shed to 470×1176
  centred on the 2236×1208 canvas =
  exactly 2× the draw rect;
  deterministic (two runs byte-
  identical); visual audit passed. Asset
  2236×1208, sha256 fa334277…, installed
  via the chunked-append writer with
  readback verify; the committed asset
  blob re-verified by this pass from
  c48c7c6 at fa334277…, matching the
  signed file (manifest entry exactly
  1). LIT INVARIANT (honestly scoped):
  one lit window, tight amber 7,832
  facade-wide / 7,827 in field / exactly
  5 gold-fabric strays (flagpole tip +
  disc edges) disclosed. WO34 SIGNATURE
  LEG — verified by this pass from the
  commit itself (pass 77's method): the
  lane added its entry ([147226228, 'Lim
  Sai Hor Association Building'] at the
  end of EXPECTED_NAMES, the registry-
  size assertion moved 123→124) and RE-
  SIGNED tools/wo34_art_test.mjs at
  final content per the standing WO34
  entry rule — the suite content
  extracted from c48c7c6 (sha256
  378eca8c…) verifies OK against the
  .sig extracted from c48c7c6, manifest
  entry for 378eca8c… exactly 1, .sig
  152 bytes. The ART-129 failure mode
  did not recur. SIGNATURES VERIFIED FOR
  REAL by the lane and re-verified by
  this pass: op=verify OK on all five
  deliverables (receipt, asset, suite,
  registry, WO34), manifest entries
  exactly 1 each, every .sig 152 bytes,
  all committed inside c48c7c6; the
  lane's 126 paths status-clean after
  its post-commit restore (closure pass
  83 and a journal-panel lane landed
  mid-lane and were fenced out, along
  with foreign worktree edits to
  main.js/rust tools), sibling dirt
  untouched. PROOF: suite 27/27 and WO34
  504/504 (both re-run green by this
  pass: 27 passed, 0 failed; WO34
  504/504 checks pass), boot test OK
  (re-run by this pass); full sweep
  ART-021..137 all green (117/117) per
  the lane; supersede run ONCE behind a
  two-phase count-guard: 376 counted
  substitutions (audit 120→121, null →
  Jade Water Pavilion 1369715860, nx
  forms in 131–136, History ×10 in
  021–030); the "(The Packing House)"
  fossil check-name in suites 021–130
  disclosed on the receipt (operative id
  moved, label left). Ledger entry
  9d33839db54355b3, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED at the data
  level. The portrait is NOT in the live
  v15 bundle (which carries through
  ART-072); it rides the next deploy
  (v16, with ART-073..137). Next: Jade
  Water Pavilion (way 1369715860),
  ART-138, in flight.

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 84): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 85 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 84 — FRAME-HARDENING, landed in a
  single commit ca8910a (5 paths),
  closing the DEPLOY-V15 named
  remainder. The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file; the
  committed test and receipt signature
  legs were additionally verified from
  the commit itself. ART-138 (Jade Water
  Pavilion, way 1369715860) is IN FLIGHT
  at the time of this pass and is NOT
  booked. The gamedev-skills adoption is
  BLOCKED on Zack's explicit go-ahead
  (runtime execution-risk gate on the
  two third-party repos) and is NOT
  booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.

- FRAME-HARDENING — frame() SCHEDULES
  FIRST + GUARDED BODY: A MID-PLAY THROW
  CAN NO LONGER FREEZE THE LOOP
  2026-11-25
  (receipts/FRAME-HARDENING.md, commit
  ca8910a): the DEPLOY-V15 named
  remainder, now closed. BOOKING
  VERIFIED on all four legs by this
  pass: receipt on disk (5,657 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside ca8910a, and the
  committed receipt blob sha256
  2b3b02d2… matching the signed file
  (manifest entry for that sha256:
  exactly 1). THE DEFECT (reproduced
  from the code): frame() in
  client/js/main.js ran the day-cycle
  update, every fixed-step update() and
  draw() — and only then called
  requestAnimationFrame(frame) (ex-line
  2066); any mid-play throw skipped the
  scheduling call and the loop froze
  silently on a painted frame; the v15
  boot watchdog keys on boot only and
  cannot see it. THE FIX (one function,
  smallest change): frame() now
  schedules the next frame FIRST, then
  runs its previous body byte-for-byte
  (same order, same rAF timestamp) under
  a catch that logs each distinct error
  message exactly once (a Set of seen
  messages) and lets the next scheduled
  frame proceed; the happy path is
  provably unchanged — a callback
  registered inside a running rAF
  callback fires on the next frame
  either way, so cadence is identical;
  boot()'s initial kick untouched.
  PROOF: new gate
  tools/frame_hardening_test.mjs, 14
  checks, driving the real loop through
  the boot_test harness with two
  injected fault levers (Juice.timeScale
  pre-update, and the canvas ctx inside
  draw()): 30 clean frames → 5
  pre-update faults → 3 in-draw faults →
  30 recovery frames, plus a static
  schedule-before-draw pin; post-fix
  14/14 ALL PASS (loop survives both
  fault classes, nothing escapes, each
  message logged exactly once, exact
  frame count 68); pre-fix (HEAD's
  main.js swapped in from git, fix held
  in scratch — no git stash) FAILS for
  the right reasons: the loop dies on
  the first faulted frame (31 frames
  pumped, then the rAF queue runs dry),
  errors escape, nothing logged; fix
  restored and re-run green before the
  receipt was written. Gate re-run green
  by this pass (14/14 ALL PASS) and boot
  test OK re-run by this pass (180
  frames). GATES per the lane: boot_test
  BOOT OK (180 frames); full sweep (all
  265 tools/*_test.mjs, parallel ×3):
  262 pass / 3 fail —
  entities_update_test,
  spawn_traffic_test, transit_live_test
  — and all three PASS on solo re-run on
  the fixed tree (12/12, 52/52, TRANSIT
  LIVE OK): the first two are
  parallel-load timing flake on the
  1.5-CPU box, the third is the transit
  lane's known live-feed variance (the
  same fail-then-pass pattern the v15
  gate recorded); no regression
  attributed to this change. SIGNATURES
  VERIFIED FOR REAL by the lane and
  re-verified by this pass, including
  from the commit itself:
  client/js/main.js sha256 171060bf…,
  tools/frame_hardening_test.mjs
  a66e8259…, receipt 2b3b02d2… — each
  op=verify OK, manifest entries exactly
  1 each, every .sig 152 bytes; the
  committed test and receipt blobs
  verify OK against their committed
  .sigs (extracted from ca8910a and
  verified by this pass), and the
  committed main.js blob == the signed
  file. COMMIT HYGIENE per the lane:
  temporary index built from HEAD read
  immediately before committing, staged
  set counted/inspected pre-write-tree
  (exactly its 5 paths: main.js, the
  test + .sig, the receipt + .sig), tree
  ≠ parent asserted, git restore
  --staged run on exactly those paths
  afterward — all five status-clean,
  sibling lanes' dirt untouched. FENCING
  HELD: no building-art.js / wo34 /
  FACTORY-QUEUE.md / dist / sw.js
  touched. Ledger entry
  30babf45e2451eb3, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED. Not in the
  live v15 bundle; rides the next
  deploy.

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 85): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 86 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 85 — ART-138 (Jade Water
  Pavilion), landed in a single commit
  4935e19 (127 paths). The entry below
  was verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed
  file; the ART-138 WO34 signature leg
  was additionally verified from the
  commit itself, per pass 77's method.
  ART-139 (Keefer Rooms, way 297610727)
  is IN FLIGHT at the time of this pass
  and is NOT booked. The gamedev-skills
  adoption remains BLOCKED on Zack's
  explicit go-ahead (runtime
  execution-risk gate on the two
  third-party repos), as noted in pass
  85, and is NOT booked. Boundaries
  stand as the receipt states them: no
  entry below promotes a boundary its
  receipt did not.

- RFC004 ART-138 — JADE WATER PAVILION
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-138.md, commit
  4935e19): the hundred-and-eighteenth
  advance of the RFC-004 art slice,
  dressed 122 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (8,207
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 4935e19, and the
  committed receipt blob sha256
  382668bd… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY: live OSM way
  1369715860 v1 — building=roof,
  layer=2, roof:colour #716c72, NO
  building:levels, NO address, NO
  wikidata (nothing to distrust, nothing
  to lean on). The way is a STRUCTURE,
  not a conventional building: the roof
  polygon over the Jade Water Pavilion
  of the Dr. Sun Yat-Sen Classical
  Chinese Garden, 578 Carrall Street,
  ~9.3 × 9.6 m. CRHP 20664 names the
  Jade Water Pavilion INDIVIDUALLY among
  the place's character-defining
  elements, and the register's own
  captioned photograph ("View of Jade
  Water Pavilion from within gardens,
  2013", crhp-80523.jpg) proves the pond
  pavilion ART-119/121/127/136 fenced as
  "not the Ting / a different structure"
  IS this pavilion — ART-136's central
  warning resolved by register caption +
  coordinates, never captions alone.
  Register designer for the place:
  Suzhou Garden Administration (found,
  garden-level). STOREYS: no source
  states a count — stated plainly; the
  portrait follows the photographs (one
  open pavilion level, the garden
  structures' standing pattern). FENCED
  neighbours: Moon Gate (1369715858),
  China Maple Hall (298855113), Double
  Corridor (1369715859 — the corridor
  runs Moon Gate to THIS pavilion),
  Garden Gift Shop (298855112), Hall of
  One Hundred Rivers (298855114), the
  Ting (298855116), Scholar's Study
  (298855118), the garden wall, and two
  unnamed garden roof polygons
  (1369715861, 1369715856). SIGN AUDIT:
  NO exterior lettering portrayed — no
  lettering stands on the exterior in
  any judged photograph. The INTERIOR
  name plaque above the screen reads
  涵碧亭 right-to-left as installed
  (glyph-verified on native crops) and
  the INTERIOR couplet panel reads
  天光萬古涵 top-to-bottom,
  glyph-legible — interior fabric,
  recorded, not transcribed (the
  ART-121/127 rule). BUILD: master-a
  ACCEPTED; master-b REJECTED (it dealt
  a blue WATER band at the base — not
  fabric — and its circular opening is
  small/high against the photographs'
  large centred circle). Background
  flattening 419,010 px (threshold
  measured vs the master's own plum).
  Interior plum pockets 15,322 px in 29
  components = the master's background
  seen through the OPEN side bays, dealt
  see-through (the ART-136 class); leak
  class ZERO. Dealt variation disclosed:
  the side bays are dealt as closed
  lattice panels where one face-on
  photograph shows them more open.
  Uniform-stride shed on both axes (the
  ART-119 remedy at this reduction).
  Asset jade-water-pavilion.png 593×733
  (exactly 2× the draw rect), 352,946
  bytes, sha256 ade231f0…, deterministic
  across three build runs, visual audit
  passed; the committed asset blob
  re-verified from 4935e19 at ade231f0…
  by this pass, matching the signed
  asset. LIT, honestly scoped: the
  structure has no conventional windows,
  so the family's one-lit-element device
  applies to its documented light
  source — exactly ONE amber lantern;
  on the asset exactly 815 tight-amber
  px, ALL inside the lantern field
  x 268..319 / y 361..447, 0 strays; the
  master's only other tight pixel (one
  gold glint on the left ridge ornament)
  was shed in the build and is disclosed
  on the receipt. SIGNATURES VERIFIED
  FOR REAL by the lane and re-verified
  by this pass: op=verify OK on all five
  deliverables (receipt, asset, suite
  tools/rfc004_art138_test.mjs, registry
  client/js/building-art.js, WO34),
  manifest entries exactly 1 each at
  current hash, every .sig 152 bytes,
  all committed inside 4935e19 (127
  paths, status-clean after the lane's
  post-commit restore — verified by this
  pass: none of the 127 paths appears in
  git status). WO34 SIGNATURE LEG
  verified by this pass FROM THE COMMIT
  ITSELF (pass 77's method): the suite
  content extracted from 4935e19 hashes
  to 386ba960… and verifies OK against
  the .sig extracted from 4935e19
  (152 bytes, byte-identical to the disk
  .sig); manifest entry for 386ba960…:
  exactly 1. The lane added its entry
  ([1369715860, 'Jade Water Pavilion'] in
  EXPECTED_NAMES — confirmed verbatim in
  the committed content) and the
  registry-size assertion 124→125, and
  re-signed at final content per the
  standing entry rule — the ART-129
  failure mode did not recur. Known
  fossil disclosed on the receipt, not
  cleaned: WO34's registry-size check
  still carries its historical label
  'registry dresses exactly 100
  footprints' (operative value now 125)
  — the ART-137 fossil class. PROOF:
  suite tools/rfc004_art138_test.mjs
  28/28 (re-run green by this pass);
  supersede run ONCE behind the
  two-phase count-guard (384
  substitutions; grep-verified — the way
  id survives only in historical blocks,
  the ART-121/129 fencing prose,
  ART-137's own header, and WO34's new
  entry); full sweep ART-021..138 =
  118/118 suites green per the lane,
  WO34 508/508 (re-run green by this
  pass) and boot test OK (re-run by this
  pass, 180 frames). Ledger entry
  14cfc80012762af1, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED. Not in the
  live v15 bundle; rides the next deploy
  (v16, with ART-073..138). Next in
  chain per the receipt: Keefer Rooms
  (way 297610727, 345.4 m), then Veterans
  Memorial Manor (way 297830903,
  346.2 m); 312 Main excluded (WO-9).

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 86): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 87 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 86 — ART-139 (Keefer Rooms),
  landed in a single commit 8da49e7
  (128 paths). The entry below was
  verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed
  file; the ART-139 WO34 signature leg
  was additionally verified from the
  commit itself, per pass 77's method.
  ART-140 (Veterans Memorial Manor,
  way 297830903) is IN FLIGHT at the
  time of this pass and is NOT booked.
  The gamedev-skills adoption remains
  BLOCKED on Zack's explicit go-ahead
  (runtime execution-risk gate on the
  two third-party repos), as noted in
  passes 85/86, and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.

- RFC004 ART-139 — KEEFER ROOMS
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-139.md, commit
  8da49e7): the hundred-and-nineteenth
  advance of the RFC-004 art slice,
  dressed 123 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (13,514
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 8da49e7, and the
  committed receipt blob sha256
  8802315f… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY: live OSM way
  297610727 v5 — a WHOLE BUILDING (not
  a structure, not an amalgamation):
  building=apartments, building:flats
  =48, building:levels=4, start_date
  =1912, addr 222 Keefer Street,
  heritage:website = CRHP 2746,
  verified as this building's own
  entry; NO wikidata tag (nothing to
  distrust, nothing to lean on). CRHP
  2746 read in full: a tall narrow
  four-storey SRO, rooms over
  ground-floor retail; its
  character-defining elements include
  the cornice and the brick detailing
  below it, the one-over-one sash bay
  windows on the upper three floors,
  and the side entrance and large sign
  advertising 'Rooms'. CONFLICTS
  disclosed, never settled: ADDRESS —
  register 218 Keefer vs OSM 222 vs
  the building's own entrance sign
  "222 / KEEFER ST." (the portrait
  follows OSM + the sign); ROOMS — 74
  (until 1974) → 45 (1975) per the
  register vs 48 flats (OSM). Storeys
  agree everywhere (4). ARCHITECT: the
  register's Architect/Designer field
  is n/a, but its text attributes the
  building to Rogers and McKay as
  owners/designers/contractors
  ("perhaps speculatively") — recorded
  as a found attribution with the
  hedge. FENCED neighbours: the lower
  restaurant building to the west and
  the wider white-panel-bay brick
  building to the east (ART-114/125
  had both fenced CRHP 2746 in their
  own hunts; those mentions stand
  byte-untouched). SIGN AUDIT: the
  entrance sign IS portrayed,
  glyph-verified letter-by-letter on a
  native crop of the SHA-1-verified
  2022 Commons photograph: white
  panel, black KEEFER header, red
  R-O-O-M-S stacked, black
  222 / KEEFER ST. footer (the
  ART-124 rule — register-listed +
  glyph-legible). Recorded, not
  transcribed: the large painted
  east-wall sign (KEEFER / ROOMS /
  奇化旅館, glyph-verified from the
  2006 photograph — an undrawn
  elevation, the ART-129/137 rule);
  the faded west-wall painted sign
  (documented, NOT glyph-legible —
  the ART-134 SWIFT shape); the
  restaurant's blade sign + awning
  lettering (dressing); door-glass
  characters (the ART-083 rule).
  BUILD: master-b ACCEPTED; master-a
  REJECTED (its sign header dealt
  ROOMS for KEEFER and its footer 1912
  for 222 — wrong texts, unrepairable
  by permutation — plus invented
  centre-pier windows against all
  three photographs). ONE disclosed
  targeted correction (letter-cell
  deletion, the ART-117/123 class):
  master-b dealt the stack R-E-O-O-M-S;
  the spurious E cell + trailing gap
  (46 rows) was deleted inside the
  sign strip only, O,O,M,S shifted up,
  vacated rows filled with the panel's
  own white — no glyph redrawn; the
  built sign re-verified glyph-by-glyph
  on a native crop of the asset
  (KEEFER / R O O M S / 222 exactly).
  Background flattening 142,177 px.
  Interior plum pockets 0 (leak class
  ZERO). Uniform-stride shed to
  574×2509 (exactly 2× the draw rect);
  deterministic (two runs
  byte-identical); visual audit
  passed. Asset keefer-rooms.png
  sha256 7f0151c6…, installed via the
  chunked-append writer with readback
  verify; the committed asset blob
  re-verified from 8da49e7 at
  7f0151c6… by this pass, matching the
  signed asset. LIT, honestly scoped:
  exactly ONE lit window (left bay,
  middle floor); master tight-amber
  22,991 = window cluster 22,989
  (x 286..484, y 923..1142) + 2 single
  anti-alias pixels inside the sign's
  R glyph, disclosed and shed; on the
  asset exactly 10,854 tight-amber px,
  ALL inside the lit window field
  x 98..234 / y 1121..1271, 0 strays
  (16 components, split only by the
  window's own sash bars). SIGNATURES
  VERIFIED FOR REAL by the lane and
  re-verified by this pass: op=verify
  OK on all five deliverables (receipt,
  asset, suite
  tools/rfc004_art139_test.mjs, registry
  client/js/building-art.js, WO34),
  manifest entries exactly 1 each at
  current hash, every .sig 152 bytes,
  all committed inside 8da49e7 (128
  paths, status-clean after the lane's
  post-commit restore — verified by
  this pass: none of the 128 paths
  appears in git status). WO34
  SIGNATURE LEG verified by this pass
  FROM THE COMMIT ITSELF (pass 77's
  method): the suite content extracted
  from 8da49e7 hashes to 3a4bc80a… and
  verifies OK against the .sig
  extracted from 8da49e7 (152 bytes,
  byte-identical to the disk .sig);
  manifest entry for 3a4bc80a…:
  exactly 1. The lane added its entry
  ([297610727, 'Keefer Rooms'] in
  EXPECTED_NAMES — confirmed verbatim
  in the committed content) and the
  registry-size assertion 125→126, and
  re-signed at final content per the
  standing entry rule — the ART-129
  failure mode did not recur. Known
  fossil disclosed on the receipt, not
  cleaned: WO34's registry-size check
  still carries its historical label
  'registry dresses exactly 100
  footprints' (operative value now
  126) — the ART-137/138 fossil class.
  PROOF: suite
  tools/rfc004_art139_test.mjs 28/28
  (re-run green by this pass);
  supersede run ONCE behind the
  two-phase count-guard (390
  substitutions; grep-verified —
  operative '=== 122' zero remaining;
  the way id survives only in History
  blocks, ART-086's fencing prose,
  ART-138's own header, and WO34's new
  entry); full sweep ART-021..139 =
  119/119 suites green per the lane,
  WO34 512/512 (re-run green by this
  pass) and boot test OK (re-run by
  this pass, 180 frames). Ledger entry
  a880dae8ba1d5a25, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED. Not in the
  live v15 bundle; rides the next
  deploy (v16, with ART-073..139).
  Next in chain per the receipt:
  Veterans Memorial Manor (way
  297830903, 346.2 m); 312 Main
  excluded (WO-9).

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 87): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 88 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 87 — ART-140 (Veterans Memorial
  Manor), landed in a single commit
  10ab4ec (129 paths). The entry below
  was verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt
  blob's sha256 matching the signed
  file; the ART-140 WO34 signature leg
  was additionally verified from the
  commit itself, per pass 77's method.
  ART-141 (Terminus Lofts, way
  136571587) is IN FLIGHT at the time
  of this pass and is NOT booked. The
  gamedev-skills adoption remains
  BLOCKED on Zack's explicit go-ahead
  (runtime execution-risk gate on the
  two third-party repos), as noted in
  passes 85–87, and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.

- RFC004 ART-140 — VETERANS MEMORIAL
  MANOR BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-140.md, commit
  10ab4ec): the hundred-and-twentieth
  advance of the RFC-004 art slice,
  dressed 124 of 353 named polygons.
  BOOKING VERIFIED on all four legs by
  this pass: receipt on disk (12,002
  bytes, .sig 152 bytes), wsign verify
  OK, present inside 10ab4ec, and the
  committed receipt blob sha256
  7833cb7f… matching the signed file
  (manifest entry for that sha256:
  exactly 1). IDENTITY: live OSM way
  297830903 v2 — a WHOLE BUILDING (one
  polygon, ~47.0 × 35.3 m, south edge
  notched at the courtyard), 310
  Alexander Street, building
  =apartments, building:flats=133,
  building:levels=5, start_date=1986,
  operator Veterans Memorial Housing
  Society; NO wikidata tag, NO heritage
  tag (nothing to distrust, nothing to
  lean on). The geometry's name IS the
  building's own name (the ART-131/133
  counterpoint): its facade sign reads
  VETERANS MEMORIAL MANOR, and the
  building is itself the memorial (VAC
  National Inventory of Canadian
  Military Memorials, Memorial
  59030-005, Type: Building). Opened
  Aug 27, 1986. ARCHITECTS FOUND: Joe
  Wai and John Currie, named on the
  building's own bronze dedication
  plaque (with contractor Gauvin
  Construction), corroborated by the
  1987 Veterans' Advocate. HERITAGE
  NEGATIVE proven two ways: City
  heritage-sites dataset 300 m query —
  28 hits, NONE at 310 Alexander
  (heritage300.json sha256 45478723…);
  full CRHP list (340 rows, sha256
  d9f06814…, re-verified) — zero
  'Veteran' hits. The VAC memorial
  listing is stated plainly as a
  memorial record, NOT a heritage
  designation. CONFLICTS disclosed,
  never settled: UNITS — 133 (OSM +
  operator + City) vs the 1987
  Advocate's "134 veterans" (a resident
  count, not a unit count); NAME
  STYLING — VAC's "Veteran's Memorial
  Manor" possessive vs the sign's
  "Veterans" (the sign governs).
  Storeys (5) and address agree
  everywhere. DISCLOSED HUNT LIMIT: the
  Overpass building:part check failed
  mid-hunt (empty responses, the
  ART-126 pattern); the one-building
  finding rests on the OSM record +
  operator/City/VAC sources. SIGN
  AUDIT: the red facade plaque IS
  portrayed — '310' on the arched tab /
  'VETERANS MEMORIAL' / 'MANOR', silver
  serif on deep red — glyph-verified
  letter-by-letter on the operator/VAC
  close-up of the sign itself
  (byte-identical to VAC image
  59030-005f) and re-verified
  glyph-by-glyph on a native crop of
  the built asset. Recorded, not
  transcribed: the bronze dedication
  plaque, read in full from VAC photo
  005e — it hangs in the LOBBY (the
  ART-121/127 interior rule).
  PHOTOGRAPHS: VAC gallery 005a–f +
  operator images, judged sequentially.
  FENCED: the operator history page's
  vets_manor_front.png depicts a narrow
  3-storey rooming house with a 'Room
  for Rent' sign — one of the old
  wooden rooming houses the 1987
  article contrasts with the Manor, NOT
  this building. The 1986 newspaper
  photograph shows the pre-reclad brick
  face (a 2016 BC Housing project
  reclad the north elevation in
  rainscreen stucco + new windows) —
  historic state, massing only. The
  portrait is the current NORTH
  (Alexander) elevation. BUILD:
  master-a ACCEPTED (its sign
  glyph-verified pre-acceptance);
  master-b REJECTED (radial amber glow
  splatter around its lit window — the
  ART-137 pattern — over an over-orange
  brick field). ONE dealt variation
  disclosed: master-a hangs the brick
  bay's red-railed balcony one floor
  above the photographed position
  (photographs: 2nd floor; master: 3rd).
  Background flattening 47,207 px
  (threshold measured vs the master's
  own plum). Interior plum 1 px
  anti-alias speckle (leak class ZERO).
  Uniform-stride shed at growth scale
  1.5383 (max duplication 2×) to
  3008×2329 (exactly 2× the draw rect);
  deterministic across two runs; visual
  audit passed. Asset
  veterans-memorial-manor.png sha256
  78470c0e…; the committed asset blob
  re-verified from 10ab4ec at 78470c0e…
  by this pass, matching the signed
  asset. LIT, honestly scoped: exactly
  ONE lit window; on the asset 2,654
  tight-amber px total, 2,646 inside
  the lit window field x 610..720 /
  y 1110..1250, exactly 8 strays — the
  master's two single sunlit-brick
  glints grown by the shed, disclosed.
  SIGNATURES VERIFIED FOR REAL by the
  lane and re-verified by this pass:
  op=verify OK on all five deliverables
  (receipt, asset, suite
  tools/rfc004_art140_test.mjs, registry
  client/js/building-art.js, WO34),
  manifest entries exactly 1 each at
  current hash, every .sig 152 bytes,
  all committed inside 10ab4ec (129
  paths, status-clean after the lane's
  post-commit restore — verified by
  this pass: none of the 129 paths
  appears in git status; the lane's
  temp-index build caught closure pass
  87 landing mid-lane and fenced it
  out). WO34 SIGNATURE LEG verified by
  this pass FROM THE COMMIT ITSELF
  (pass 77's method): the suite content
  extracted from 10ab4ec hashes to
  bae1c35c… and verifies OK against the
  .sig extracted from 10ab4ec (152
  bytes, byte-identical to the disk
  .sig); manifest entry for bae1c35c…:
  exactly 1. The lane added its entry
  ([297830903, 'Veterans Memorial
  Manor'] in EXPECTED_NAMES — confirmed
  verbatim at line 194 of the committed
  content) and the registry-size
  assertion 126→127, and re-signed at
  final content per the standing entry
  rule — the ART-129 failure mode did
  not recur. Known fossil disclosed on
  the receipt, not cleaned: WO34's
  registry-size check still carries its
  historical label 'registry dresses
  exactly 100 footprints' (operative
  value now 127, line 214 of the
  committed content) — the ART-137/138
  fossil class. PROOF: suite
  tools/rfc004_art140_test.mjs 28/28
  (re-run green by this pass);
  supersede run ONCE behind the
  two-phase count-guard (396
  substitutions; grep-verified —
  operative '=== 123' zero remaining);
  full sweep ART-021..140 = 120/120
  suites green per the lane, WO34
  516/516 (re-run green by this pass)
  and boot test OK (re-run by this
  pass, 180 frames). Ledger entry
  ae8b635b3d335248, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED. Not in the
  live v15 bundle; rides the next
  deploy (v16, with ART-073..140).
  Next in chain per the receipt:
  Terminus Lofts (way 136571587,
  348.1 m), then The Cordova (way
  297829598, 349.5 m); 312 Main
  excluded (WO-9).

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 88): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 89 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 88 — ART-141 (Terminus Lofts),
  landed in a single commit 3caf61b
  (130 paths) by an audit-first
  COMPLETION lane after the original
  ART-141 lane died silently (see the
  entry). This is the pass's SECOND
  dispatch: the first pass-89 lane also
  died silently, before touching
  anything — HEAD still 3caf61b and
  this file byte-untouched since pass
  88, both verified at this pass's
  start. The entry below was verified
  the established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file; the ART-141
  WO34 signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ART-142 (The
  Cordova, way 297829598) is IN FLIGHT
  at the time of this pass and is NOT
  booked. The gamedev-skills adoption
  remains BLOCKED on Zack's explicit
  go-ahead (runtime execution-risk gate
  on the two third-party repos), as
  noted in passes 85–88, and is NOT
  booked. Boundaries stand as the
  receipt states them: no entry below
  promotes a boundary its receipt did
  not.

- RFC004 ART-141 — TERMINUS LOFTS
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-141.md, commit
  3caf61b): the hundred-and-twenty-
  first advance of the RFC-004 art
  slice, dressed 125 of 353 named
  polygons. BOOKING VERIFIED on all
  four legs by this pass: receipt on
  disk (10,408 bytes, .sig 152 bytes),
  wsign verify OK, present inside
  3caf61b, and the committed receipt
  blob sha256 981c3d68… matching the
  signed file (manifest entry for that
  sha256: exactly 1). INCIDENT +
  RECOVERY: the original ART-141 lane
  died silently (platform completion
  with no report — the
  ART-062/086/099/104 incident pattern)
  after building the asset, running the
  supersede and adding the WO34 entry,
  but before signing, ledgering or
  committing; the work was durable but
  unsigned and uncommitted in the tree.
  The completion lane audited every leg
  independently — identity re-verified
  against the live OSM record and both
  register entries fetched in full, the
  asset re-run through its suite and
  visually audited against the
  architects' elevation photograph, the
  supersede end-state grep-verified,
  the WO34 state checked, the full
  sweep re-run green — found NO claim
  needing correction, then wrote the
  real receipt, signed all five
  deliverables, ledgered, and
  committed. The completion lane also
  caught its own pathspec padding bug
  ('art0021') via the pre-commit
  staged-set assertion and fixed it
  pre-commit, disclosed per the ART-123
  rule. IDENTITY: way 136571587 is ONE
  2008 building behind TWO retained
  heritage facades — the amalgamation
  case (the ART-110/120 pattern). Live
  OSM way v9 (changeset 178214460):
  building=apartments,
  building:levels=4, addr 36 Water
  Street, name 'Terminus Lofts'; NO
  wikidata tag, NO heritage tag
  (nothing to distrust, nothing to lean
  on). The geometry's name IS the whole
  amalgamated building's own current
  name (strata BCS3229 'Terminus'; 50
  homes) — the ART-131/133/140
  counterpoint, not a tenant or
  program. EAST — Grand Hotel: built
  1889-90 as the Granville Hotel,
  renamed Grand Hotel at its 1903-04
  expansion. ARCHITECT FOUND: Noble
  Stonestreet Hoffar, named on the
  building's own plaque and its
  register entry. CRHP 1521 (fetched in
  full), filed under 'Granville Hotel'
  with 'Grand Hotel' as its Other Name
  — the name variant disclosed, never
  normalized; the entry is THIS
  building, proven by the other-name
  field, the architect, the dates and
  the plaque (the ART-128 check run in
  the direction that confirms).
  DhRs-225; formally recognized
  2003/01/14. City heritage-sites
  dataset (300 m query): 'Grand Hotel
  (28-32 Water)' at 36 WATER ST,
  evaluation B, designated Yes, HRA
  Yes. Character-defining elements are
  the photographed fabric:
  segmental-arch second floor,
  round-arch third floor, running
  corbels, pilasters, sheet-metal
  cornice, storefront cornice, two
  types of cast-iron columns. The
  Grand's building structure was
  demolished (VHC supported the loss;
  facade retained); a one-storey
  street-wall addition above the facade
  was part of the 2005 HRA scheme.
  WEST — Terminus Hotel: built 1901.
  ARCHITECT FOUND: Emil Guenther (CRHP
  1525 + the plaque). CRHP 1525
  (fetched in full): 28-38 Water
  Street, DhRs-392, recognized
  2003/01/14; the current structure is
  the THIRD of the name at the site;
  character-defining: three
  double-height projecting bay windows
  with flared roofs, the name 'Terminus
  Hotel' in the pediment, sheet-metal
  cornice, 1-over-1 windows, cast-iron
  columns. City dataset: 'Terminus
  Hotel' at 36 WATER ST, evaluation A,
  designated Yes, HRA Yes. Much of the
  hotel was destroyed by fire in 2000
  (the plaque's date); the facade stood
  braced by steel and its key elements
  were reconstructed (2005 HRA record).
  THE 2008 BUILDING: Acton Ostry
  Architects' 'Terminus + Grand' for
  The Salient Group, completed 2008,
  5,250 sqm (architects' own project
  page); the building's own City of
  Vancouver heritage plaque states the
  two hotels were 'rehabilitated with
  the Grand Hotel as a single project
  in 2008'. CONFLICTS disclosed, never
  settled: STOREYS — OSM levels=4
  (matches neither the 3-storey facades
  nor the new building) · 2005 HRA
  massing 6 behind the Grand / 5 behind
  the Terminus, both stepped back ·
  current realty '7 storeys' — the
  portrait follows the photographs.
  ADDRESSES — civic 36 Water (OSM) ·
  CRHP 28-38 (Terminus) and 24-26
  (Granville/Grand) · City dataset
  28-32 (Grand) · 2005 hearing 24-36 —
  the ranges overlap because the site
  amalgamates both hotels. FENCED: the
  white stone building at the east edge
  of the elevation photograph (~18-20
  Water, Cordage Building) and the
  orange-red building and grey Kane
  Block west (44-50 Water) are NOT this
  way. The Commons photograph 'The
  Terminus Hotel 2' depicts the SOUTH
  (Blood Alley) elevation — recorded,
  not drawn. The 1929 sepia photograph
  is a HISTORIC STATE — massing and
  identity only; its 'GRAND HOTEL'
  window glass and projecting sign are
  historic dressing. SIGN AUDIT:
  PORTRAYED — the pediment band
  'TERMINUS HOTEL', white serif
  capitals on the dark frieze band,
  glyph-verified letter-by-letter
  across TWO photographs (2014 native
  crop: TERMINU- fully legible, H and E
  fragments through branches;
  architects' elevation crop: the full
  string with S and HOTEL legible; CRHP
  1525 lists the pediment name as
  character-defining; tree-occluded
  letters completed only from the
  documented name, the ART-120/129
  rule), re-verified glyph-by-glyph on
  a native crop of the accepted master,
  and spot-checked again by the
  completion lane on the 2014 crop
  itself (TERMINU- legible, S/H/E
  fragments through branches, exactly
  as recorded). Recorded, not
  transcribed: the City heritage
  plaque's full text (dealt as a plain
  panel on the Grand pier at portrait
  scale — the plaque is itself a
  source: it names both architects,
  both build dates, the 2000 fire and
  the 2008 single-project
  rehabilitation); tenant storefront
  signage ('ishara', 'obakki',
  'WAFFLELAND', the gold transom
  arches, door-glass 'terminus') —
  DRESSING. The south elevation is
  recorded, not drawn. BUILD: master-a
  ACCEPTED (sha256 3effe007…);
  master-b REJECTED (sha256 85cb3d37…):
  it dealt the double-height bays as
  single-height under an invented flat
  window row — contradicting the
  photographed fabric and CRHP 1525 —
  and dealt sparkle glyphs inside its
  lit window. Dealt variations in
  master-a, disclosed: the Grand
  addition floor dealt with 8 windows
  against 6 photographed; the Grand's
  segmental and round arch rows both
  dealt round-arched; the Terminus
  dentil cornice dealt above the sign
  band (photographs: band above
  cornice); the Terminus bays dealt
  with three glass levels against two
  window levels + panel photographed;
  the sign dealt in block pixel
  capitals against the installed serif
  face (text exact, glyph-verified);
  the set-back glass addition sliver
  above the Terminus parapet in the
  architects' photographs is not dealt.
  Background flattening 153,319 px
  (threshold measured against the
  master's own modal plum (83,38,76)).
  Interior plum pockets 40 px in 37
  components (anti-alias speckle, the
  ART-128/132 class — leak class ZERO).
  Uniform-stride placement on both axes
  (growth scale 1.2218, max source-line
  duplication 2) to exactly 2192×3254 =
  2× the draw rect. Asset
  terminus-lofts.png sha256 a295f073…,
  1,104,893 bytes, installed via the
  chunked-append writer with readback
  hash verified; the committed asset
  blob re-verified from 3caf61b at
  a295f073… by this pass, matching the
  signed asset. The built asset passed
  visual audit by the completion lane
  (segmentation, both arch rows,
  pediment, sign legibility, single lit
  window all read correctly at asset
  scale, checked against the architects'
  water-street elevation photograph,
  sha256 5d591cab…). LIT, honestly
  scoped (FIELD-SCOPED, the ART-132
  shape): exactly ONE lit window (Grand
  facade, lower arch floor); the
  Terminus cream fabric is amber-family
  — tight-amber totals 40,769 px on the
  asset: 11,459 inside the lit window
  field x 231..429 / y 1700..2023 (the
  window's two sash components 6,638 +
  4,806 px + 15 fringe px) and 29,310
  outside, every one measured cream
  fabric (pediment gable, facade field,
  bay spandrel panels, storefront
  band). SIGNATURES VERIFIED FOR REAL
  by the completion lane and re-verified
  by this pass: op=verify OK on all
  five deliverables (receipt, asset,
  suite tools/rfc004_art141_test.mjs,
  registry client/js/building-art.js,
  WO34), manifest entries exactly 1
  each at current hash, every .sig 152
  bytes, all committed inside 3caf61b
  (130 paths, status-clean after the
  completion lane's post-commit restore
  — verified by this pass: none of the
  130 paths appears in git status).
  WO34 SIGNATURE LEG verified by this
  pass FROM THE COMMIT ITSELF (pass
  77's method): the suite content
  extracted from 3caf61b hashes to
  191d2148… and verifies OK against the
  .sig extracted from 3caf61b (152
  bytes, byte-identical to the disk
  .sig); manifest entry for 191d2148…:
  exactly 1. The WO34 entry
  ([136571587, 'Terminus Lofts'] in
  EXPECTED_NAMES — confirmed verbatim
  at line 195 of the committed content)
  and the registry-size assertion
  127→128 were already present from the
  dead lane; the completion lane
  re-signed at final content per the
  standing entry rule and verified from
  the commit itself — the ART-129
  failure mode did not recur. Known
  fossil disclosed on the receipt, not
  cleaned: WO34's registry-size check
  still carries its historical label
  'registry dresses exactly 100
  footprints' (operative value now 128,
  line 215 of the committed content) —
  the ART-137/138 fossil class. PROOF:
  suite tools/rfc004_art141_test.mjs
  28/28 (re-run green by this pass);
  supersede end-state grep-verified by
  the completion lane: 121 suite files
  at the operative dressed count 125, 0
  at stale 124; the null example moved
  to The Cordova (way 297829598) in 121
  files; exactly one ART-141 History
  block in each of suites 021–030 (no
  ART-092 duplication); full sweep
  ART-021..141 = 121/121 suites green
  per the completion lane, WO34 520/520
  (re-run green by this pass) and boot
  test OK (re-run by this pass, 180
  frames). Ledger entry
  007f3ab20e7f9329, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED. Not in the
  live v15 bundle; rides the next
  deploy (v16, with ART-073..141).
  Next in chain per the receipt: The
  Cordova (way 297829598, 349.5 m);
  312 Main excluded (WO-9).

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 89): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).

- FACTORY-QUEUE CLOSURE PASS 90 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 89 — ART-142 (The Cordova),
  landed in a single commit 3fd3a1a
  (131 paths). The entry below was
  verified the established way: receipt
  on disk, wsign verify, the receipt's
  presence inside its named commit, and
  the committed receipt blob's sha256
  matching the signed file; the ART-142
  WO34 signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ART-143 (Hall of
  One Hundred Rivers & Courtyard, way
  298855114) is IN FLIGHT at the time
  of this pass and is NOT booked. The
  gamedev-skills adoption remains
  BLOCKED on Zack's explicit go-ahead
  (runtime execution-risk gate on the
  two third-party repos), as noted in
  passes 85–89, and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.

- RFC004 ART-142 — THE CORDOVA
  BESPOKE ART 2026-11-25
  (receipts/RFC004-ART-142.md, commit
  3fd3a1a): the hundred-and-twenty-
  second advance of the RFC-004 art
  slice, dressed 126 of 353 named
  polygons. BOOKING VERIFIED on all
  four legs by this pass: receipt on
  disk (13,319 bytes, .sig 152 bytes),
  wsign verify OK, present inside
  3fd3a1a, and the committed receipt
  blob sha256 111cead5… matching the
  signed file (manifest entry for that
  sha256: exactly 1). IDENTITY: way
  297829598 is ONE whole Bloom Group
  supportive-housing building, 368 E
  Cordova St. Name variant disclosed,
  never normalized: the geometry's
  "The Cordova" vs the operator/sign
  "Cordova House". Units agree
  everywhere: 66 (OSM flats, the
  operator page, 211 BC). The way
  carries NO levels, NO start_date, NO
  wikidata and NO heritage tags
  (nothing to distrust, nothing to lean
  on). HERITAGE NEGATIVE proven two
  ways: City heritage-sites dataset
  300 m query (62 records, none at
  368) + the full CRHP list (340 rows,
  zero 368 Cordova hits — every Cordova
  entry in the list is another
  address). Architect NOT FOUND;
  construction date NOT FOUND (1997 is
  a program date, not promoted to a
  build date). NO source states a
  storey count — the portrait follows
  the photograph. FENCED, disclosed on
  the receipt: the 2020 $22,500
  redevelopment feasibility study (a
  study, not a build); the 1942
  directory's "Cordova House rooms" at
  512 E Cordova (a different address);
  the unresolved 1979–96 City-operated
  Cordova House association (disclosed,
  not settled); the operator's office
  address elsewhere; the neighbour's
  shingled roof visible in the photo.
  PHOTOGRAPHS: exactly ONE inspectable
  photograph after an exhausted hunt —
  the operator's own 453×340 exterior
  (sha256 b9097d6c…) — the ART-133
  precedent applied, hunt limits
  disclosed on the receipt. SIGN AUDIT:
  the lime-green panel + white strip is
  dealt PLAIN; "Cordova House", its
  illegible second line, and the "368"
  numerals are word/digit-shape
  consistent with the documented facts
  but NOT glyph-legible at native
  resolution → recorded, not
  transcribed, and the numerals are not
  dealt. BUILD: master-b accepted;
  master-a rejected (its sign rode too
  low and the facade ran off both frame
  edges). ART-133 two-step flattening
  (1,165,049 px); interior plum 450 px
  in 3 components, all inside the right
  tree's foliage — facade leak class
  ZERO; uniform 2× growth both axes;
  asset the-cordova.png 2743×2275 =
  exactly 2× the draw rect, sha256
  ef8d6202…. LIT honestly scoped
  (field-scoped): 513,812 tight-amber
  px total = 68,144 inside the one lit
  window's field (x 473..828, y
  489..892) + 445,668 disclosed
  buff-brick fabric px outside it.
  SIGNATURES verified for real by the
  lane and re-verified by this pass:
  all five deliverables (receipt, asset,
  building-art.js registry, suite 142,
  WO34) op=verify OK, manifest entries
  exactly 1 each at current hash
  (111cead5… / ef8d6202… / fa5d481c… /
  1574f57a… / ef666d5a…), .sig files
  152 bytes each, all inside 3fd3a1a;
  the lane's 131 paths status-clean
  after its post-commit restore —
  re-verified by this pass (none of the
  131 paths appears in git status).
  WO34 SIGNATURE LEG verified by this
  pass FROM THE COMMIT ITSELF (pass
  77's method): the suite content
  extracted from 3fd3a1a hashes to
  ef666d5a… and verifies OK against the
  .sig extracted from 3fd3a1a (152
  bytes, byte-identical to the disk
  .sig); manifest entry for ef666d5a…:
  exactly 1. The WO34 entry
  ([297829598, 'The Cordova'] in
  EXPECTED_NAMES — confirmed verbatim
  at line 196 of the committed content)
  and the registry-size assertion
  128→129 were added by the lane, which
  re-signed at final content per the
  standing entry rule and verified from
  the commit itself — the ART-129
  failure mode did not recur. Known
  fossils disclosed on the receipt, not
  cleaned: the "(The Packing House)"
  null-check label in 109 suites now
  fronts way 298855114; WO34's
  registry-size check still carries its
  historical label 'registry dresses
  exactly 100 footprints' (operative
  value now 129, line 216 of the
  committed content); History blocks in
  suites 021–030 end at ART-091 (the
  convention lapsed; current practice
  followed). PROOF: suite
  tools/rfc004_art142_test.mjs 28/28
  (re-run green by this pass); WO34
  524/524 (re-run green by this pass);
  boot test OK (re-run by this pass,
  180 frames); full sweep
  ART-021..142 = 122/122 suites green
  per the lane; supersede run ONCE by
  the lane behind the two-phase
  count-guard (all 121 files asserted
  pre-write). Ledger entry
  5b70fa5b7783096e, verified present by
  grep in the ledger by this pass.
  Boundary: TEST-VERIFIED. Not in the
  live v15 bundle; rides the next
  deploy (v16, with ART-073..142).
  Next in chain per the receipt: Hall
  of One Hundred Rivers & Courtyard
  (way 298855114, 350.0 m); 312 Main
  excluded (WO-9).

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 90): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).
- FACTORY-QUEUE CLOSURE PASS 91 SCOPE
  NOTE 2026-11-25: this pass records the
  one completion landed since closure
  pass 90 — ART-143 (Hall of One Hundred
  Rivers & Courtyard), landed in a
  single commit 7e96363 (129 paths).
  The entry below was verified the
  established way: receipt on disk,
  wsign verify, the receipt's presence
  inside its named commit, and the
  committed receipt blob's sha256
  matching the signed file; the ART-143
  WO34 signature leg was additionally
  verified from the commit itself, per
  pass 77's method. ONE LEG FAILED and
  the entry is booked at its true state:
  three of the lane's five deliverables
  are NOT signed at their committed
  content (detailed in the entry) — the
  lane's claim that all five were signed
  and verified does not hold, and this
  pass does not book them as signed.
  ART-144 (Hazelwood Hotel, way
  297426488) is IN FLIGHT at the time of
  this pass and is NOT booked. The
  gamedev-skills adoption remains
  BLOCKED on Zack's explicit go-ahead
  (runtime execution-risk gate on the
  two third-party repos), as noted in
  passes 85–90, and is NOT booked.
  Boundaries stand as the receipt
  states them: no entry below promotes
  a boundary its receipt did not.

- RFC004 ART-143 — HALL OF ONE HUNDRED
  RIVERS & COURTYARD BESPOKE ART
  2026-11-25 (receipts/RFC004-ART-143.md,
  commit 7e96363): the hundred-and-
  twenty-third advance of the RFC-004
  art slice, dressed 127 of 353 named
  polygons. BOOKING: the receipt leg
  verified on all four legs by this
  pass — receipt on disk (10,914 bytes,
  .sig 152 bytes), wsign verify OK,
  present inside 7e96363, and the
  committed receipt blob sha256
  55798001… matching the signed file
  (manifest entry for that sha256:
  exactly 1). The WO34 signature leg
  and the proof legs verified (below).
  The remaining signature legs FAILED
  verification by this pass and are
  booked as failed, not repaired here
  (this pass's fencing is the queue
  file alone): the asset
  hall-of-one-hundred-rivers.png
  (sha256 f1612985…) has NO .sig on
  disk, NO .sig inside 7e96363, and NO
  manifest entry; suite
  tools/rfc004_art143_test.mjs (sha256
  72cd6198…) likewise has NO .sig on
  disk, NO .sig inside 7e96363, and NO
  manifest entry; client/js/building-
  art.js at its committed ART-143
  content (sha256 36e2cec7…) carries
  ART-142's STALE signature — the .sig
  committed in 7e96363 is the ART-142
  sig (9c0b7ce6…, over content
  fa5d481c…) — wsign verify at the
  current content returns SIGNATURE
  INVALID, and the manifest holds NO
  entry at 36e2cec7…. This is the
  ART-095 incident class (signatures
  claimed that do not exist at the
  committed content). A RE-SIGN REPAIR
  IS OWED: sign the asset, suite 143
  and building-art.js at their committed
  content, force-add the three .sig
  files, and commit; until that repair
  lands, ART-143's signature leg stands
  PARTIAL — 2 of 5 deliverables signed
  (receipt, WO34). IDENTITY: way
  298855114 is a whole building=yes
  polygon (~10.9 × 12.3 m, roof:colour
  #9b9798, no levels/address/wikidata) —
  the Dr. Sun Yat-Sen Garden's
  banquet/exhibition hall south of the
  Gift Shop across the entrance court,
  350.0 m from the anchor. CRHP 20664
  does NOT individually name this hall
  (0 "Hundred" mentions — the
  ART-119/129 pattern), stated plainly
  on the receipt. Architect FOUND: Joe
  Wai Architects (the 2004 wing
  featuring the hall). DATE CONFLICT
  disclosed, never settled: the Garden's
  own quoted history + the register say
  the wing opened June 2004; the
  Garden's current hall page says
  "built as an extension… in 2010".
  Chinese name Bai Chuan Tang documented
  in romanization only by two secondary
  sources (with the Waymarking
  reliability caveat vs ART-138's
  glyph-verified 涵碧亭) — recorded,
  not transcribed. NO storey count
  exists in any source — stated plainly.
  PHOTO HUNT exhausted: the full
  Commons garden category judged file
  by file (numbered series 01–19, both
  Courtyard DSCs, Entrance, Park,
  Through the gate, (js) pair, more) —
  every frame a fenced neighbour, an
  interior, or pond scenery; the
  Garden's own site 403-blocks image
  downloads (grounds nothing, the
  ART-109 rule); one crossed image read
  occurred and was discarded, the file
  re-proven from its full frame (the
  ART-105 discipline). The portrait
  grounds in Commons Garden 14 — shot
  from UNDER the hall's own colonnade —
  proving the courtyard front's fabric
  (red-brown pillars on stone drum
  bases, meander fretwork beam,
  rectangular lantern, coin-lattice
  leak window in the white end wall);
  Garden 13's interior matches the
  documented description point-for-point
  and is recorded, not used. The roof
  profile above the colonnade is
  labelled JUDGEMENT on the receipt —
  the one dealt feature no photograph
  covers. NO sign portrayed, none
  invented (the ART-136 rule). BUILD:
  master-a accepted; master-b rejected
  (flanking walls protrude past the
  roof silhouette; doubled end pillars).
  Content 1816×993, flattened to family
  plum from the master's own
  (116,46,100); interior plum 0;
  uniform-stride shed on both axes to
  exactly 760×877; asset sha256
  f1612985… (chunked-append install,
  readback-verified). LIT invariant
  FLAT: exactly 596 tight-amber px, ALL
  inside the lantern field, strays
  ZERO. WO34 SIGNATURE LEG verified by
  this pass FROM THE COMMIT ITSELF
  (pass 77's method): the suite content
  extracted from 7e96363 hashes to
  2883231a… (byte-identical to the
  worktree file) and verifies OK
  against the .sig extracted from
  7e96363 (152 bytes); manifest entry
  for 2883231a…: exactly 1. The WO34
  entry ([298855114, 'Hall of One
  Hundred Rivers & Courtyard'] in
  EXPECTED_NAMES — confirmed verbatim
  at line 197 of the committed content)
  and the registry-size assertion
  129→130 were added by the lane, which
  re-signed WO34 at final content per
  the standing entry rule — the ART-129
  failure mode did not recur for WO34.
  Known fossils disclosed on the
  receipt, not cleaned: the "(The
  Packing House)" null-check label in
  the suites; WO34's registry-size
  check still carries its historical
  label 'registry dresses exactly 100
  footprints' (operative value now
  130); History blocks in suites
  021–030 end at ART-091. PROOF: suite
  tools/rfc004_art143_test.mjs 28/28
  (re-run green by this pass); WO34
  528/528 (re-run green by this pass);
  boot test OK (re-run by this pass,
  180 frames); full sweep
  ART-021..143 = 123/123 suites green
  per the lane; supersede run ONCE by
  the lane behind the two-phase
  count-guard (122 files, 12 nx-shape,
  verify bad 0). Ledger entry
  988588d715b6393f, verified present by
  grep in the ledger by this pass. The
  lane's 129 paths are status-clean
  after its post-commit restore —
  re-verified by this pass (none of the
  129 paths appears in git status; the
  pre-existing tools/rust dirt and
  operator-kit/__pycache__ are foreign
  and untouched). Boundary:
  TEST-VERIFIED as the receipt states
  for the content, build and proof
  legs, with the signature leg PARTIAL
  as detailed above — this booking does
  not promote ART-143 past that state,
  and the re-sign repair remains owed.
  Not in the live v15 bundle; rides the
  next deploy (v16, with ART-073..143).
  Next in chain per the receipt:
  Hazelwood Hotel (way 297426488,
  354.8 m); 312 Main excluded (WO-9).

- FACTORY-QUEUE SIGNATURE NOTE
  2026-11-25 (closure pass 91): this
  pass signs the updated file and
  commits BOTH FACTORY-QUEUE.md and
  FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean
  for them (the hygiene lane's mechanism
  finding).
- FACTORY-QUEUE CLOSURE PASS 92 SCOPE NOTE
  2026-11-25: this pass records the two
  completions landed since closure pass 91
  — the ART-143 SIGNATURE REPAIR (commit
  1ed31bf, exactly 3 .sig paths), which
  closes the repair pass 91 named as owed
  and updates ART-143's booked state, and
  ART-144 (Hazelwood Hotel), landed in a
  single commit 320e05b (133 paths). Both
  were verified the established way:
  receipt on disk, wsign verify, the
  receipt's presence inside its named
  commit, and the committed receipt blob's
  sha256 matching the signed file; the
  ART-144 WO34 signature leg was
  additionally verified from the commit
  itself, per pass 77's method, as were
  ART-144's remaining signature legs and
  the repair's three legs. ART-145
  (BLUESKY Chinatown, way 295869691) is IN
  FLIGHT at the time of this pass and is
  NOT booked. The gamedev-skills adoption
  remains BLOCKED on Zack's explicit go-
  ahead (runtime execution-risk gate on
  the two third-party repos), as noted in
  passes 85–91, and is NOT booked.
  Boundaries stand as the receipts state
  them: no entry below promotes a boundary
  its receipt did not.
- RFC004 ART-143 — SIGNATURE REPAIR BOOKED
  2026-11-25 (commit 1ed31bf): the re-sign
  repair named as owed in closure pass 91
  has LANDED, and ART-143's booked state
  is UPDATED by this pass: the signature
  leg is now WHOLE — 5 of 5 deliverables
  signed at their committed content — and
  ART-143 stands TEST-VERIFIED on all
  legs. VERIFIED by this pass FROM THE
  COMMIT ITSELF: the diff 24d5174..1ed31bf
  is exactly 3 paths, all .sig — the asset
  hall-of-one-hundred-rivers.png.sig
  (new), suite 143's
  rfc004_art143_test.mjs.sig (new), and
  building-art.js.sig (updated — ART-142's
  stale signature replaced); no content
  file changed. Each .sig extracted from
  1ed31bf is 152 bytes and verifies OK
  against the file content extracted from
  1ed31bf: the asset at sha256 f1612985…,
  suite 143 at sha256 72cd6198…, building-
  art.js at its ART-143 content sha256
  36e2cec7…; manifest entries at those
  three hashes: exactly 1 each. Together
  with the two legs verified in pass 91
  from 7e96363 (receipt 55798001…,
  manifest exactly 1; WO34 2883231a…,
  manifest exactly 1), all five
  deliverables — receipt, asset, building-
  art.js, suite 143, WO34 — are now signed
  at committed content with verifying
  signatures. The ART-095 incident-class
  failure recorded in pass 91 is closed by
  this repair; ART-143's content, build
  and proof legs stand as booked in pass
  91 (suite 143 28/28, WO34 528/528, boot
  OK, ledger 988588d715b6393f). Boundary:
  TEST-VERIFIED on all legs. Not in the
  live v15 bundle; rides the next deploy
  (v16, with ART-073..143).
- RFC004 ART-144 — HAZELWOOD HOTEL BESPOKE
  ART 2026-11-25
  (receipts/RFC004-ART-144.md, commit
  320e05b): the hundred-and-twenty-fourth
  advance of the RFC-004 art slice,
  dressed 128 of 353 named polygons.
  BOOKING: verified on all four legs by
  this pass — receipt on disk (15,595
  bytes, .sig 152 bytes), wsign verify OK,
  present inside 320e05b, and the
  committed receipt blob sha256 18112c66…
  matching the signed file (manifest entry
  for that sha256: exactly 1). SIGNATURES
  verified by this pass FROM THE COMMIT
  ITSELF for all five deliverables: each
  committed blob hashes to its signed
  hash, each .sig extracted from 320e05b
  is 152 bytes and verifies OK against the
  extracted committed content, and
  manifest entries are exactly 1 each —
  receipt 18112c66…, asset hazelwood-
  hotel.png 07c6b9e6…, building-art.js,
  suite tools/rfc004_art144_test.mjs,
  WO34. (The lane, warned by pass 91's
  finding, had re-verified all five at
  final content before committing and
  again from the commit itself; this pass
  verified independently anyway.)
  IDENTITY: ONE whole building=hotel
  polygon (~16.3 × 37.5 m), five storeys +
  basement, south side of E Hastings
  between Gore and Dunlevy. Live OSM v5:
  levels=5, start_date=1911,
  heritage:website → the site-finder page
  for 342 E Hastings — CHECKED and
  verified as this building (its City of
  Vancouver photograph is this facade).
  ADDRESS CONFLICT disclosed, never
  settled: SoS / Heritage Conservation
  Plan / site finder / City dataset say
  342; operator (PHS), BC Housing lists
  and a City FOI list say 344; the
  building's own storefront transoms carry
  342 (east) and 346 (west) — the frontage
  spans 342–346. DATE SPLIT disclosed:
  1911 (OSM, PHS, site finder) vs 1912
  (SoS construction dates, CAEE seismic
  paper); the plan itself says both
  ('Built in 1911-1912' / 'dating from
  1912'). ARCHITECT FOUND: Thomas Hooper
  (SoS register field + conservation
  plan). Builder: SoS says unknown; site
  finder names contractor J.J. Frantz
  ($75,000, 120 rooms) — both carried.
  Units: 120 rooms as built vs 107 today
  (PHS; operator was MPA Society in the
  2023 FOI list, PHS since June 2024).
  Storeys agree everywhere: 5 — no
  conflict. HERITAGE STATUS stated
  plainly: Vancouver Heritage Register
  C-listing (added May 2013; City dataset
  queried this lane within 300 m: eval C,
  designation No, HRA No); SoS records
  Recognition: Not Recognized, and name +
  both addresses return 0 hits in the full
  CRHP-derived list — a register listing,
  not a designation. Heritage Award of
  Recognition 2017 for the exterior
  restoration. Fenced: the 2015 survey's
  garbled 'Hazelwood / 7 W Hastings' row
  (a column-misalignment artifact — that's
  the Beacon; no name move), the eastern
  neighbour (356 E Hastings / thrift
  store), the western neighbour, and all
  tenant signage. Character-defining
  elements followed: painted buff brick,
  four levels of twinned windows flanking
  a centre column of singles in original
  wood frames, sheet-metal cornice +
  articulated parapet, and the
  storefront's free-standing Doric columns
  + Doric end piers carrying the facade on
  steel I-beams. SIGN AUDIT: the T-form
  blade sign IS portrayed — HAZELWOOD
  across the arm, HOTEL down the drop,
  silver block letters on dark panels,
  maple-leaf device at the foot — glyph-
  verified letter by letter on a native
  crop of the operator's photograph; it is
  the building's own permanent name sign
  and a heritage conservation item (plan
  §3.2.17: the 1940s-era neon,
  reconstructed under the SRO renewal from
  the 1947 photograph — the ART-140/141
  rule). Transom numerals 346 and 342
  portrayed, glyph-verified on native
  crops (346 corroborated by the c.1920s
  photograph's twin 346 numerals; 342's
  '3' partly behind a mullion, completed
  only from the documented address — the
  ART-141 fragments rule, disclosed).
  Recorded, not transcribed: the painted
  HOTEL HAZELWOOD ghost sign on the east
  side wall (historic photo, undrawn
  elevation); the Pigeon Park Savings
  tenant blade sign; the covered hexagonal
  tile. BUILD: master-b accepted; master-a
  REJECTED (its sign drop dealt H-O-T-E
  plus the leaf — the L missing, a wrong
  text no permutation can repair, the
  ART-139 rule). Dealt variations
  disclosed: panelled frieze band under
  the cornice (the cornice's own
  articulation, in cornice grey, not
  glazing); two faint vertical brick seams
  flanking the centre column; the sign
  drop pointed at its foot where the
  photograph shows a flat foot; the lit
  window's patterned curtain texture.
  Content 1081×1720, flattened to family
  plum from the master's own (73,23,66) —
  191,578 px, tight-amber unchanged 9,444
  → 9,444; interior plum 0, leak ZERO;
  uniform-stride shed preserving aspect to
  1045×1663 pasted centred on the
  1045×2452 canvas (the ART-137/139
  shape); deterministic across two runs;
  visual audit passed; asset sha256
  07c6b9e6…. LIT invariant FIELD-SCOPED:
  8,783 total = 8,781 inside the one lit
  window's field (x 488..557, y 951..1122)
  + exactly 2 strays (one 2 px buff-brick
  glint at (710..711, 1129), disclosed).
  WO34 SIGNATURE LEG verified by this pass
  FROM THE COMMIT ITSELF (pass 77's
  method): the suite content extracted
  from 320e05b hashes to 2b3764f4… (byte-
  identical to the worktree file) and
  verifies OK against the .sig extracted
  from 320e05b (152 bytes); manifest entry
  for 2b3764f4…: exactly 1. The WO34 entry
  ([297426488, 'Hazelwood Hotel'] in
  EXPECTED_NAMES — confirmed verbatim at
  line 198 of the committed content) and
  the registry-size assertion 130→131 were
  added by the lane, which re-signed WO34
  at final content per the standing entry
  rule — the ART-129 failure mode did not
  recur. Known fossils disclosed on the
  receipt, not cleaned: the '(The Packing
  House)' null-check label in the suites;
  WO34's registry-size check still carries
  its historical label 'registry dresses
  exactly 100 footprints' (operative value
  now 131, at line 218 of the committed
  content); History blocks in suites
  021–030 end at ART-091. PROOF: suite
  tools/rfc004_art144_test.mjs 28/28 (re-
  run green by this pass); WO34 532/532
  (re-run green by this pass); boot test
  OK (re-run by this pass, 180 frames);
  full sweep ART-021..144 = 124/124 suites
  green per the lane; supersede run ONCE
  by the lane behind the two-phase count-
  guard (123 files, 13 nx-shape, verify
  bad 0). Ledger entry af908b273193f805,
  verified present by grep in the ledger
  by this pass. The lane's 133 paths are
  status-clean after its post-commit
  restore — re-verified by this pass (none
  of the 133 paths appears in git status;
  the pre-existing tools/rust dirt and
  operator-kit/__pycache__ are foreign and
  untouched). Boundary: TEST-VERIFIED. Not
  in the live v15 bundle; rides the next
  deploy (v16, with ART-073..144). Next in
  chain per the receipt: BLUESKY Chinatown
  (way 295869691, 355.6 m); 312 Main
  excluded (WO-9).
- FACTORY-QUEUE SIGNATURE NOTE 2026-11-25
  (closure pass 92): this pass signs the
  updated file and commits BOTH FACTORY-
  QUEUE.md and FACTORY-QUEUE.md.sig. After
  committing, this pass also runs git
  restore --staged on exactly those two
  paths, so the real index ends clean for
  them (the hygiene lane's mechanism
  finding).
