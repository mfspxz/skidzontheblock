# ZONE DERIVATION — Lane C, Wave 13, Unit 1 (population pass)

The principal's order (2026-11-23): the six corners are set
pieces he filled out from memory — "that's ONE corner of many;
figure out how to populate the REST of the fucking DTES
appropriately." This unit generalizes his rule book over the
real data: the corner compiler now derives a zone for every
qualifying block face on the map. No hand-authored corners, no
new architecture — the compiler, the zone record, and (Unit 2)
the spawner he already owns, extended.

## Method (measure, never assume — the ZONE-FRAME discipline)

- `tools/measure-derived-frame.mjs` measures the playable
  frame from the shipped modules: it imports map.js's own
  projection and place snap (Map.places ARE the snapped
  ground truth), replicates `snapToStreet` line-for-line for
  the seven SRO sites in client/data/sros.json (they carry
  lat/lon, not px), and writes `data/derived-anchors.json`:
  895 snapped places, 7 SRO positions, the avenue/cross-street
  grid, and every derivation threshold as a dial (G3).
- `build-corners.rs` builds FACES: every block face of the
  grid — avenue faces (segments between consecutive cross
  streets, north and south) and cross faces (segments between
  consecutive avenues, west and east). A face runs from its
  street edge to the block's midline; across an open-lands
  gap (dial `blockGapMaxPx` 1600: the Georgia–Prior Expo
  lands, east of Clark) faces cap at `maxFaceDepthPx` 512 and
  the interior stays honestly open; on the fringe (street
  edge to world edge) the single face extends to
  `fringeDepthPx` 1024 (Powell's north side reaches the
  waterfront at 1010; Prior's south fringe caps and stays
  open).
- Corner squares: avenue faces span the cross streets'
  roadway strips at their segment ends, cross faces span the
  avenues' roadway strips at theirs — a place snapped to a
  street's sidewalk over the crossing street's span stands
  on zoned ground (Owl Drugs at Main × Hastings is the named
  case). The crossing centre itself (avenue roadway × cross
  roadway) belongs to no face and stays unclaimed. Where two
  segments reach into a shared strip, the earlier piece owns
  it (avenues west→east, cross segments north→south).
- Membership: every place (and SRO) is dealt to its NEAREST
  face within the dial band (384 px), exactly the dealt-not-
  rolled discipline of the cast system. Beyond the band: open
  street, reason `isolated`.
- Supremacy (the implemented rule): set pieces win. Derived
  pieces are clipped against the six set-piece rects first,
  cross pieces against avenue pieces next, then against
  earlier cross pieces. The compiler asserts zero overlap
  (derived × set piece, derived × derived) and exact
  accounting (covered + open == 895) on every run. A piece
  holding no member place and no SRO is not emitted — a zone
  exists to hold its population; an SRO alone keeps its
  piece (the Astoria: an SRO with no POIs on its face is
  still a doorway).

## Classification — the set pieces' vocabulary, generalized

Priority order, thresholds from the anchors' dials. Every
derived zone's `rules` text is the compiler's one sentence
for the rule that fired, starting `derived:` — compiler
sentences never masquerade as the principal's words.

| Rule | Condition | Kind |
|---|---|---|
| R1 | pharmacy ≥ 1 on the face | anchored-retail (the NW corner's rule) |
| R2 | pubs ≥ 2, or pub ≥ 1 and pubs ≥ food | bar-frontage (the Lamplighter pattern) |
| R3 | an SRO fronts the face | doorway-ground |
| R4 | services+civic ≥ 2 and ≥ food+convenience | service-ground (Carnegie generalized) |
| R5 | food+convenience ≥ 3 | retail-frontage (the blanket generalized) |
| R5b | food+convenience ≥ 2 among ≥ 5 members | retail-frontage (mixed strip) |
| R6 | a park/square-flagged member, or ≥ 4 generic places | bench-ground (the benches generalized) |

Faces under 2 members with no anchor (pharmacy/SRO) never
classify. Parks note: DTES_DATA carries no park POIs (no
Oppenheimer, no Pigeon Park among the 895) — whole-word
name matching over place/civic kinds flags exactly one
(Maple Tree Square); bench ground otherwise derives from
generic-place clusters, which is what the data supports.

## Result

- 324 faces built, 74 classified, **74 derived zones**:
  bar-frontage 20 zones / 180 members, retail-frontage
  17 / 258, anchored-retail 15 / 159, bench-ground 9 / 58,
  service-ground 8 / 34, doorway-ground 5 / 9.
- **Coverage: 711 of 895 places (79.4%) stand in a zone.**
  The other 184 are listed in the record's `openStreets`,
  each with its reason: isolated 48 (beyond the membership
  band — Olympic Village, the far east, west of the grid),
  below-minimum 40 (a lone place, no anchor), no-cluster 60
  (a face whose mix fires no rule), dealt-but-outside 36
  (roadway spans and clipped ground). Open street is data,
  not a gap in the spreadsheet.
- SROs: 7 of 7 stand in zones — Regent in carnegie_sw,
  Maple in nw_corner (set pieces), Portland, Afton,
  Hazelwood, Orwell, Astoria in derived zones; the record
  carries the disposition ledger and the test matches the
  runtime against it.
- Set pieces: the six zones in the regenerated record are
  deep-equal to the pre-change record value for value;
  data/corners.json is byte-identical; every Wave 10 frame
  assertion still enforced at compile time and re-checked
  at runtime by the test.

## Runtime (client/js/v1-corners.js)

`DERIVED_ZONES`, `ALL_ZONES`, `OPEN_STREETS` load from the
same record; `normalizeZone` passes the provenance through
(`derived`, hoisted `memberCount`/`members` for Unit 2's
density dials); `zoneById` resolves both layers (set pieces
first); `zoneAtAll`/`zonesAtAll` resolve across both layers
with the same smallest-wins rule. `zoneAt`/`zonesAt`/
`zonesByKind`/`drawCorners` keep their set-piece meaning
exactly — the corner tracker, the zone UI, and every pinned
suite are untouched in behaviour. The U-027 status feed's
census now resolves through `zoneAtAll`, so bodies on
derived ground count toward their zone's status (set-piece
attribution is provably unchanged: derived ground never
overlaps a set piece). `ZONE_STATUS_DIALS.basePresence`
gains the six derived kinds, each row read off its set-piece
analogue (anchored-retail takes the NW corner's own row);
the DIAL-SHEET snapshot was re-captured from the live value
and its prose table extended.

## Tuning history (evidence-led, all in this unit)

Three geometry fixes and two threshold calls, each forced
by a measured miss: (1) first compile capped faces at a
flat 128 px band → 241/895; faces became midline-deep.
(2) Fringe faces halved toward a nonexistent opposing face
→ the full-gap fringe rule (Poke N Chat, Belgard Kitchen).
(3) Corner squares belonged to no face on either axis →
the roadway-span extensions (Owl Drugs, Carrall
Supermarket). (4) SRO-only faces emitted nothing → an SRO
keeps its piece (the Astoria). (5) serviceMin 3 starved
service ground (services are sparse: 33 city-wide; a clinic
pair IS a service presence) → 2, and R5b added for mixed
strips (a real strip is shops among other ground).

## Verification

- tools/zone_derivation_test.mjs — **42/42**: coverage exact
  both ways against the runtime, zero overlaps (exact rect
  arithmetic), provenance on every derived zone, all six
  kinds named with counts, SRO disposition matched,
  set-piece frame assertions, and determinism (the test
  re-runs the compiler: the shipped record reproduces byte
  for byte; client record sha256 d5996938827e13d3…).
- Unedited and green after the change: corners 45/45,
  zone_status 61/61, dial_sheet 110/110, npc_spawn,
  npc_routines 212/212, weather_overrides 61/61,
  bar_crowds 55/55, zone_ui 27/27, merch_zones 48/48,
  boot OK (180 frames, zero throws).

## Verification boundary

TEST-VERIFIED: compiler asserts + headless suites against
the shipped record and runtime. The derived layer is not
yet drawn by the game loop (drawCorners stays set-piece by
design; map-wide boundary rendering is integration-pass
work) and derived zones deal no casts yet — that is Unit 2.

## Flag for the coordinator

tools/replay_regression.mjs's manifest guard will name
tools/zone_derivation_test.mjs (and Unit 2's
tools/population_test.mjs) as unlisted until the manifest's
owner adds them — the guard working as designed, not a
failure of this unit.
