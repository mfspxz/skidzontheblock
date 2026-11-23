# U-035 WEATHER + ROUTINE OVERRIDES — Lane C, Wave 11, Unit 1

Status: DONE. Rain now moves the outdoor population by
rule. A weather layer in client/js/npc.js composes three
readable inputs — the day's weather state (systems/day.js's
snapshot / weather.js's survivalEffects surface, read-only),
the compiled zone record (client/data/corners.json,
read-only), and the dealt state (U-031/U-034 machinery) —
and rewrites where bodies stand. No rolls: same weather +
same minute in → same population out, and clearing the
weather restores the dealt routines exactly.
tools/weather_overrides_test.mjs: 61 checks, ALL PASS.
Folded into this unit per the coordinator's ruling: the
v1-corners.js header no longer cites the compiled frame's
px 7180,2811 — it names the playable anchor 6983,2663
(comment only).

## The law (NPC_WEATHER_DIALS, all values dials)

- dealer → **huddle**: destination benches_south, activity
  `huddling` ("dealers huddle near benches" — the package's
  own example of adjusting in place).
- vendor, crowd (cast type `regular`) → **cover**:
  destination carnegie_sw, activity `under-cover`
  (Carnegie CC, the package's seek-cover example).
- Alley stops vacated: a state on a `restocking` stop (the
  vendor's lane stop, U-034) never stands in the rain; the
  override records `alleyVacated: true` and the because
  names the lane.
- Open anchors stand: a stop in a zone whose compiled
  rules name an indoor anchor matching the dial pattern
  (`pharmacy`) is not moved — read from the zone record at
  decision time, not from a list in the module. In the
  playable frame nw_corner's rules ("smoke vendors + the
  big pharmacy") make its whole dealt population stand:
  the pharmacy remains open, per the package's example —
  applied by its RULE, not by the compiled frame's Owl
  Drugs geography (Wave 10 finding: Owl Drugs stands on
  Main's east sidewalk in the playable frame).
- A stop already at the cover zone stands
  (`stay-under-cover`). Outreach, security, and the law
  work in the rain — their states pass through unmoved.

Every decision is a record: { action, from, to,
destinationZoneId, alleyVacated, condition, because }.
Moved states keep every dealt field — the dialogue tag
stays the person's dealt stop tag (their lines do not
change because it rains) — while zoneId/activity move to
the destination and the decision rides on the state as
`weatherOverride`.

## Surfaces

- `weatherStateOf(weather)` — normalizes the three honest
  input shapes: a day.js snapshot ({ weatherPhase,
  effects }), a survivalEffects() surface, or a plain
  { raining, condition }. Null when no weather supplied.
- `weatherDecisionFor(state, weather, dials)` — the pure
  decision, for routine states and cast specs alike.
- `applyWeatherOverride(s)` — the layer on dealt states.
- `populationStatesAt(minute, { weather, ... })` — the
  whole named population: identities dealt, overridden,
  then vendor-enriched (spot computed from the OVERRIDDEN
  state, so Tina stands inside the Carnegie polygon; her
  stock fold is the dealt fold — the override moves
  bodies, not books). `populationInZone` filters it.
  Population is conserved: rain moves bodies between
  zones, it creates and destroys none (asserted across
  all six zones).
- `overrideCastSpecs(zone, specs, weather, dials)` — the
  cast form: every U-028 spec annotated with its decision
  plus `standsHere`. Scoping, stated plainly: the cast is
  zone-local colour by U-028's design (the roster name is
  claimed per zone deal), so the cast layer annotates and
  drops — a blanket vendor in the rain is not standing on
  the blanket — while the conserved, destination-exact
  record is the identity population above. The spawner
  consumes both: sync({ weather }) drops standsHere=false
  cast bodies, stands identity bodies at their overridden
  zones/activities, and keys its change signature on the
  weather state. No weather on the input → the spawner is
  byte-for-byte U-028/U-031 (asserted: a clear-weather
  spawner's active lists deep-equal a fresh dry spawner's).

## Acceptance (61 checks)

Rain at the package's 14:00, dealt baseline first (Dusty
selling on merch_block_south, Tina idle on benches_south,
June checking-in at carnegie_sw): Dusty huddles on the
benches with origin and destination named; Tina stands
under cover inside the Carnegie polygon, stock fold
byte-identical to the dry vendor fold; June untouched.
Rain at 13:50: Tina's dealt stop is the restocking lane —
vacated, `alleyVacated: true`, and no body in the
population holds a restocking stop. Synthetic identities
prove the two stays (pharmacy vendor at nw_corner →
stay-open-anchor with the pharmacy named in the because;
vendor already at carnegie_sw → stay-under-cover).
Cast: blanket vendors + crowd seek cover (standsHere
false), night dealers huddle off the blanket, bench
dealers huddle in place, NW corner stands whole.
Determinism asserted; npc.js contains no Math.random, no
timers, no fetch (grep-asserted in the suite).

Two test expectations were corrected during development —
both times the module's composed truth was right: (1) the
decision record initially carried the destination only as
`to.zoneId`; it now also names it flat as
`destinationZoneId` (the brief's "destination named" made
literal). (2) NW-corner security was first expected to be
a rain-worker ('none'); the open-anchor rule is zone-level
— the corner's whole dealt population stands with its
pharmacy — and the test now asserts stay-open-anchor.

## Flags for the coordinator

- Dials door: npc.js now exports five registries
  (NPC_SPAWN_DIALS, NPC_ROUTINE_DIALS, NPC_WEATHER_DIALS,
  plus U-033's BAR_CROWD_DIALS) — NONE of npc.js's
  registries are at the credits door (DIAL_REGISTRIES has
  no npc entry; the spawn/routine omission predates this
  wave). Not edited here: credits.js is outside this
  wave's ownership and Lane A's Wave 12 DIALS2 audit
  reconciles tree vs door — this is its cleanest finding.
- Integration hookup: the loop passes its day-cycle
  snapshot (or survivalEffects surface) as `weather` on
  spawner sync, and reads identity bodies from
  populationInZone when it wants the conserved population
  directly. Nothing in main.js was touched.

## G4 manual section (draft)

§RAIN ON THE BLOCK — When the sky opens, the block moves
indoors by rule, the way it does on the real corner. The
dealers don't vanish — they huddle on the benches, close
together, still working. The vendors and the crowd go
under Carnegie's roof. Nobody stands in the lane in the
rain. And the pharmacy corner stands exactly as it stood,
because the pharmacy remains open and its corner stands
with it. None of it is rolled: the weather is on the
board before anyone commits, the same rain at the same
minute moves the same people to the same doors, and every
person who moved can say where they went and why. When
the rain stops, everyone is back on their dealt corner —
the rain was a layer on the day, never a new deal.
