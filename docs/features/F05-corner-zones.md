# F05 — Corner Zones

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via ai-router; **answered by `poolside/laguna-xs-2.1`** (router
failover substitution — recorded, not hidden). Dossier text is the
owner-side synthesis: model draft + spec grounding.
Package: WO-06 (U-026..U-030). Status: data DONE
(`data/corners.json`, U-004), runtime QUEUED.

## What it is

Six hand-authored zones at Main & Hastings, defined as polygons in
`data/corners.json` (authored at 8 px/m; the record in this tree
carries `meta.scale_px_per_m = 32`, probed 2026-12-06 — see
`docs/WORLD-SCALE.md`) over the compiled OSM world, each
carrying behavioural rules — not skins:

- `merch_block_south` — blanket/cardboard merch setups, purchasable,
  dense hangout population at all hours.
- `merch_block_main_east` — merch continues down Main to Pender.
- `native_block` — Indigenous smoke vendors; explicitly NO generic
  hangout crowd.
- `benches_south` — benches, very busy always, dealer concentration.
- `carnegie_sw` — Carnegie Community Centre quadrant, steady
  community population.
- `nw_corner` — NO hanging-out crowd; smoke vendors + Owl Drugs,
  the big pharmacy, 26 m from the corner.

The zone is the unit everything else keys off: NPC spawning (F06),
merch logic (F09), dialogue context (F07), and in the spec's fuller
form (§2.4) realtime sharding, haunting storage, and graffiti
persistence. Cute: the merch block is blankets and cardboard, the
cutest retail on earth. Shitty: the rules encode the real corner —
who actually stands where, and who gets moved along. Working: the
polygons are real coordinates from the real intersection
(7180, 2811 px), verified against OSM, not vibes.

## Done right

- **GTA (Vice City / San Andreas)** — districts read instantly
  because population, vehicles, audio, and police behaviour all
  change together. The lesson the Nemotron draft got right: zone
  identity is systemic layering, never a palette swap.
- **GTA 2** (the spec's own pillar) — faction geography: whose
  turf you're on changes prices, jobs, and danger. Our four
  factions (DEALERS / OUTREACH / SECURITY / LAW) inherit this.
- **Escape Velocity Nova** — every system is a data record with
  its own government, economy, and mission availability; the
  galaxy feels authored because the DATA is authored, per place.
  Zones as records, not code branches.

## Done wrong

- **Watch Dogs** — "theme park syndrome": districts that look
  different and play identical. Same pedestrian AI, same
  interactions, cosmetic segregation. This is the failure mode
  our zone rules exist to refuse: if `nw_corner` and
  `benches_south` spawn the same crowd, the feature has failed
  even if the art differs.
- **SimCity (2013)** — zones as independent boxes; systems break
  at the borders. Our zones overlap a continuous world (the
  merch block runs around the corner into Main East) — borders
  must be population gradients, not walls.
- **Jam-build failure (ours)** — the V1 baseline scattered
  vendors procedurally with no zone contract; Kimi's corner
  descriptions lived in prose, not data. U-004 fixed the data;
  the runtime must not regress to prose.

## The golden standard

- **EV Nova** — mission bits + per-system data records: a zone's
  state (who controls it, what's available) is persistent data
  that other systems read. Our zones ship as data
  (`corners.json`) with rules as fields; the factory adds zones
  by adding records, and federation operators (RFC-002) author
  their own corners the same way — the plug-in lesson.
- **Hotline Miami** — ruthless density: every room earns its
  place; no filler corners. Six zones, each with a rule you can
  state in one sentence and FEEL in ten seconds. If a zone's
  rule can't be felt, cut or sharpen it — HM's editing standard
  applied to geography.

## Suite it proves (or breaks)

**The world pipeline + ref-geo-point.** Zones are compiled data
(`tools/build_corners.py` → `data/corners.json`) consumed by
point-in-polygon zone math — the same ref-geo-point organelle
the spec assigns to all spatial queries (§6.2). If zone lookup
is wrong at the corner, every downstream system (spawning,
merch, dialogue, haunting-by-zone) is wrong with it. F05 is the
geo organelle's public exam. Secondarily the **governor**: zone
rules that touch value (merch legality, confiscation risk) are
operator dials verified server-side, never client claims.

## Implementation plan

1. Zone runtime (U-026): load `data/corners.json` in
   `client/js/map.js` (or a thin `client/js/zones.js` imported
   by it); point-in-polygon lookup at 8 px/m; expose
   `zoneAt(x, y)` to v1 systems. No per-frame full scan — zones
   are 6 polygons; cache per position-change.
2. Zone status tracking (U-027): per-zone live state (crowd
   density, LAW attention) in `client/js/v1.js`, updated on
   player events only — never polled (invariant).
3. Zone-specific spawning (U-028): `client/js/npc.js` +
   `client/js/v1-entities.js` read zone rules as spawn tables;
   `nw_corner` hangout weight = 0, `benches_south` dealer
   weight highest, `native_block` smoke vendors only.
   Content tables already exist: `client/data/merch-block.json`,
   `client/data/native-block.json`.
4. Zone merch logic (U-029): blanket setups spawn only inside
   the two merch zones; hook to `client/js/systems/economy.js`.
5. Zone transition events (U-030): crossing a zone edge emits
   an event-bus event (prompt text, dialogue context switch,
   music sting) — felt borders, HM density.
6. Acceptance test: headless — query the intersection point
   (7180, 2811) and one point inside each polygon; assert the
   six expected zone ids; run a 10-minute simulated spawn pass
   and assert zero hangout-crowd spawns in `nw_corner` and
   `native_block`, and merch spawns only in merch zones.
   Boot test (`tools/boot_test.mjs`) stays green.
