# WO-10 — THE STREET, ALIVE (receipt)

Work order: docs/WORK-ORDER-WORLD-EXPANSION.md, WO-10.
Governing text: **RFC-004 as corrected by its GOVERNING
addendum "portray the block specifically"** (Zack, 2026-11-23,
docs/RFC-004.md — it supersedes the earlier satire correction
where they differ). The block is NOT flattened: Zack's firsthand
corner directions are authored design input and keep their
specificity — the communities, languages, hustles and vendors
actually on those corners. The people standing them are named,
varied individuals; identity informs self-presentation,
community ties, language and context, and does NOT mechanically
determine criminality, hostility, intelligence, equipment or
moral worth — behaviour and event history drive mechanics. The
same satirical latitude applies to every group, white
characters included. Discrimination-as-mechanic lives only in
the documented social-bias simulation (WO-19's dial), which is
a simulation of how institutions treat a character, not a
trait of the character. Provenance per detail is tabled in §7.

Verification boundary: **TEST-VERIFIED** at the dealt layers and
in the shipped loop's headless harness. Not OPERATIONALLY
VERIFIED — no live-bundle deploy in this unit (play host NOT
swapped, per the brief), no stranger has watched this street yet.

## 1. Density

- `NPC_SPAWN_DIALS` (client/js/npc.js): `maxPerZone` 12 → **30**;
  density-band multipliers 1 / 1.5 / 2 / 2.5 → **1.5 / 2.25 / 3 / 4**.
  Set-piece casts (the merch block's dealt six and every other
  named cast) are dealt outside the bands and are byte-identical:
  population_test still pins the set piece at exactly 6 at 14:00.
- The census in client/js/v1-entities.js used to sync ONLY the
  zone under the player's feet. It now also syncs every zone
  whose centroid stands within 1,500 px of the player, through
  cached per-zone spawners — the surrounding faces are populated,
  and the witness census sees them. The player's own zone keeps
  the primary spawner and its shipped behaviour.
- Measured at the crossing (suite §C): **≥20 bodies within 500 px
  of Main & Hastings at 14:00; ≥12 at 23:00**; the idle watch's
  minimum second-by-second census within 500 px was **37**.

## 2. The real corners (client/data/street-life.json + npc.js dealers)

Dealt by place and role, windows and counts in the data file,
every body carrying its `because` — and every body a NAMED
person from the record's `people` roster (44 corner/crew/door
persons + the conga roster + the streetlife name roster):
name, community, languages, look, voice, goal, attached AFTER
every mechanical field is settled. Auntie Rose (Musqueam) and
Derek (Cree) sell the smokes at Pigeon Park NW; Rae (Two-Spirit,
Cree), Bao (Cantonese-speaking, Chinatown families), Keegan and
Winona (Dakota) work the Hastings-north face; Elder Sam
(Squamish), Petit (Maillardville French) and June (Tagalog)
work Main north; Holly (Haida), Dmitri (old Strathcona
Ukrainian) and Fresh (Somali, by way of Surrey) work Gore
north; Sable carries Hogan's Alley stock onto Carrall. The
smokes interact speaks the seller's own line ("Tānsi. Packs or
singles — I got both."). The mutants are named residents —
Bandage Bill, Ruthie, Preacher, the Night Nurse — people with
a street condition, not a monster class. The conga's bros are
dealt first names (Chad, Brad, Tanner…) under the same
satirical latitude as everyone else.

- **Smokes sellers** — Pigeon Park NW corner (2 sellers,
  06:00–02:00) and Carrall north, the street going north (2).
  Cheap smokes are BUYABLE: the interact settles cash against
  the economy book at the corner price **$4** (STREET_LIFE_DIALS
  .smokesPrice; the catalog shelf price is $7) and books a pack
  of cigarettes (v1-economy `addItem('cigarettes', …,
  'smokes-corner')`). No-cash is refused in the corner's own words.
- **The hustles** — Hastings north side going east (Main → Gore
  along the north sidewalk), Main north of Hastings (west
  sidewalk, Hastings → Cordova), Gore north of Hastings (west
  sidewalk), plus Carrall north. Dealt counts peak at night,
  thin honestly toward dawn (suite asserts 05:00 < 21:00).
- **Crews and mutants** — a 5-body crew holds the Main Street
  benches at night; a 4-body crew works the Ashtrey Alley mouth
  by day; MRSA mutants stand as a dealt street presence at
  Oppenheimer Park (3 by day / 6 by night) and in Piss Alley
  at night (3).
- **Service doors** — staff and queues dealt at the doors:
  InSite (staff 1 + queue 2), the Overdose Prevention Society
  (staff 1 + queue 2), VANDU (2 members, no queue — it is a
  union hall, not a clinic line).

## 3. VANDU, OPS, InSite — placed, signed, functioning as themselves

- **VANDU is placed**: it existed nowhere in the tree. Its real
  corner (380 E Hastings, per the work order; lat 49.28162,
  lon −123.09435) is
  projected through the map's own projection and snapped like
  every other place into `Map.places` (kind 'services'), where
  `drawPlaces` signs it and `getPlaceAt` finds it — suite §B
  pins it on the Hastings north sidewalk between Jackson and
  Heatley. InSite and the OPS
  already stood in the generated places; the suite pins all
  three on the same face. (InSite and the OPS stand doors
  apart on that face in the real world too — the generated
  places carry their surveyed coordinates.)
- **They function**: interacting at InSite reverses the player's
  live overdose through survival.js's one door (`reverseOverdose`
  on `game.survival`) with staff dialogue, or hands a free
  naloxone kit; VANDU's door hands free naloxone with the union
  named as itself; the OPS keeps its shipped S6a naloxone
  behaviour. All kits land in the economy book, where the use
  verb reads them.

## 4. The alleys

- `Map.namedAlleys` names both lanes with their geometry:
  **Piss Alley** on the merch-block lane south of Hastings
  (x 6250–7600, y 2770) and **Ashtrey Alley** on the
  Cambie–Abbott lane between Hastings and Pender
  (x 1400–2350, y 2980). Alley LIFE stands on them (the
  Ashtrey-mouth crew, the Piss Alley night mutants).
- **Ground art is Zack's official art** (his order,
  2026-11-23): `client/assets/parks/official/piss-alley.png`,
  `ashtray-alley.png`, `blood-alley.png` are the literal
  textures for those spots, wired by the parks lane (WO-8).
  This unit's earlier procedural pixel-mural/puddle rendering
  was RETIRED so nothing competes with the official textures;
  the suite now asserts map.js builds no competing alley
  ground art and the official files are on disk.
- Ashtrey research (kept as provenance in map.js): the real
  lane is **Ashtrey Alley** (Zack said "Ashtray"), the laneway
  near 133 W Pender between Cambie and Abbott — Vancouver's
  first legal graffiti wall, renamed in honour of Trey Helten
  ("GROW UP"), the DTES community organizer and harm-reduction
  advocate (an OPS worker) who died in 2025. Documented real
  pieces: "GROW UP" tags throughout; the welcome sign
  "ASHTREY ALLEY / REST IN PAINT"; the purple PACE SOCIETY
  wall ("REST IN PEACE", "Trey", a painted ashtray with
  cigarettes); a dumpster portrait inside a red heart ("OPS
  TREY LUV FOREVER"); a sad clown with teal hair wearing a
  GROWUP necklace; a skull entwined with red roses and a lit
  candle ("Rest In Peace Ash Trey"); "Grow up weirdo."
  Sources: Instagram posts (gnf_mtl, East Van Paint, others)
  and a Skywriter / Sidequest Society article, via web search
  2026-11-23.

## 5. Ambient life (client/js/systems/streetlife.js)

A pure dealt schedule (FNV-hashed by day/slot/anchor — the
same function deals it in the engine and in the proof) over
five anchors (Main & Hastings, the benches, Pigeon Park dense;
Carrall north, Oppenheimer sparse), 3-minute slots, dealt bags
per anchor class. Event kinds: **od, fight, arrest, hustle**.
The participants are residents, not props: each event's
people are dealt names from the module's roster by the
event's own hash (the same event always happens to the same
person); the arresting body stays "the law" — the
institution's hand, not a resident.

- **OD**: the body falls over 1.2 s (falling → down → recovering,
  drawn lying flat — the GTA 2 fall-down), a bystander responder
  kneels with a kit after 45 s, the body recovers. Witness act:
  kind `overdose`, noise `crash` (the witness dials' own fall
  class).
- **Fight**: two bodies trade at a dealt separation swing.
  Act: `violence` / `loud`.
- **Arrest**: a LAW body confronts for 25 s, then leads the
  arrested body up to 90 px. Act: `violence` / `loud`.
- **Hustle**: a dealer and a buyer stand the transaction.
  Act: `dealing` / `street`.
- The loop consumes them: main.js `stepIntegration` feeds
  `Entities.ambientActs()` through `witnesses.observe` against
  the same census, in the same call shape as the player's own
  acts — the block reacts to itself (suite §F: records produced,
  ≥2 distinct non-ignore reactions).

## 6. Ken Sim conga lines

- Dealt daily count **13–25** (`congaCountFor(day)` = 13 +
  FNV-1a(`conga:day-N`) % 13), walking the Hastings south
  sidewalk (x 1400 → 10800, y 2735) at 1,200 px per game-minute,
  10:00–19:00, position a pure function of the clock.
- Every guy carries a cardboard sign on his back —
  **"Ken Sim! Prz herp!"** — drawn as a board with the words
  over the shoulder, and the chant **"bro bro bro bro"**:
  within 170 px the player hears it (notify, on a cooldown).
- Walk through the line and it **scatters**: bodies behind the
  break jitter for a few game-seconds, the combo counter
  climbs, a notify calls the scatter, and the journal notes
  the combo potential (`game.journal.legit`).

## 7. Provenance (per detail, per the addendum)

| Detail | Provenance |
|---|---|
| Corner geography: Pigeon Park NW + Carrall north smokes; hustles on Hastings north going east, Main north, Gore north | **user-directed** (Zack's firsthand directions, WO-10) |
| The north-side hustles are the Indigenous street economy ("the native hustles") | **user-directed** (Zack's words); the specific nations/languages dealt (Cree, Anishinaabe, Dakota, Haida, Squamish, Musqueam, Métis) are the block's real mix, **fictionalized** as individuals |
| Chinatown-edge vendors (Bao, Linh), Hogan's Alley stock (Sable, Nurse Dee, Old Spice), old Strathcona / Powell Street / Maillardville / Surrey presences | **verified** as the DTES's real communities (Hogan's Alley, Powell Street, Chinatown are documented Vancouver history); the individuals are **fictionalized** |
| Every individual name, look, voice line and goal (44 persons + conga roster + streetlife roster) | **fictionalized** — invented people; no real person is portrayed |
| VANDU at 380 E Hastings; InSite / OPS coordinates in the generated places | **verified** (real addresses/coordinates; VANDU's corner per the work order) |
| Ashtrey Alley name, Trey Helten memorial, the documented real pieces | **verified** (web research, §4); the lane's ground art is Zack's official art (**user-directed**) |
| Ken Sim conga line, sign text, chant, 13–25 count | **user-directed** (Zack's bit, verbatim in the work order) |
| MRSA mutants as a street presence; OD/fight/arrest ambient life; density dials | **user-directed** (WO-10 brief) |
| Windows, counts, prices, spacing, speeds | **fictionalized** design values (dials — STREET_LIFE_DIALS / STREETLIFE_DIALS) |

## Proof — tools/wo10_street_test.mjs (48 checks, 0 failures)

Registered in tools/replay_regression.mjs (110 suites).

- §A corners: sellers at both smokes corners with the $4 price
  and goods; hustlers inside the named faces' bounds on all
  three strips; honest thinning at 05:00; crews and mutants
  at their dealt counts. **Addendum assertions: every
  corner/door body is a named person carrying community,
  languages, look, voice and goal; the dealt people span ≥8
  communities and ≥6 languages; Indigenous people work the
  north-side faces as Zack directed; and MECHANICS NEVER READ
  IDENTITY — dealing six minutes against people-stripped data
  produces the identical mechanical street (ids, positions,
  roles, factions, goods, prices, signs).**
- §B services: VANDU/InSite/OPS placed and signed at their
  doors; staff dealt at all three doors at 14:00; InSite's
  queue dealt; doors closed at 05:00.
- §C density: dial values; the crossing censuses above.
- §D alleys: both lanes named in their real places; official
  textures on disk; no competing procedural alley art.
- §E the idle watch: a dealt 10-sim-minute window at Main &
  Hastings (found by reading the engine's own schedule),
  stepped second by second. **Watch log: 3 ODs, 4 fights,
  2 arrests, 7 hustles; an OD body reached `down`; conga peak
  13 sign guys; minimum census within 500 px = 37 — never an
  empty street.**
- §F witness consumption, as above.

## Regression standing (this lane's runs)

- wo10_street_test 48/48 · boot_test OK · population_test 34/34 ·
  npc_spawn_test ALL PASS · npc_routines_test 260/260 ·
  witness_test OK · wave4_cast_test 28/28 · dial_sheet_test
  158/158 · credits_test 76/76 · map_render_test 19/19 (golden
  re-captured via the test's own `--capture` after the alley
  art retirement; the park layer is stripped at capture by the
  fixture's own rule).
- **wave3_cast_stock_test C5 updated, 40/40**: its "empty hour"
  control premised a nobody-home stall at 12:30. WO-10 staffs
  the Pigeon Park corner at 12:30, so the serve IS seen — C5
  now asserts every perceiver is a dealt street body
  (street-corner/streetlife) and none is a phantom or a
  stall-crowd ghost. The unit-level nobody-home control (B2)
  is untouched.
- Dial door: STREET_LIFE_DIALS + STREETLIFE_DIALS doored in
  credits.js (`streetLife` / `streetlife`), sheeted in
  docs/DIAL-SHEET.md Addendum v13 with the NPC_SPAWN_DIALS
  retune; the snapshot was re-captured over all 50 tree
  registries (WO-5's PORT_DIALS landed in the same window).
  credits_test's door key list updated (+port, +streetLife,
  +streetlife, with identity assertions).
- Manifest refresh (this lane): client/js/sleep.js signed as
  landed and its credits-wall panel re-cut (sha f715e120…);
  the stain panel was re-cut by its own lane in the same
  window. credits_test verifies both against the manifest.
- Full replay_regression gate, final run with all of the
  above in: **113/114 suites green, 6,572/6,576 checks,
  24/26 scenario checks** — the only red suite is
  last_remainders_test (4 checks, named below). The suite
  count includes parallel lanes' same-window landings
  (110 → 114).

## Named remainders

- **last_remainders_test bus/car death-cause reds** (4 checks:
  a loop-landed bus hit produces no 'bus' stain; a car kill's
  cause reads undefined): present in the mid-work full-gate
  run, in code paths this unit does not touch (traffic hit →
  stain cause plumbing; stain.js/player.js/ui.js carry other
  lanes' in-flight world-expansion work). Owner: the
  spawn/traffic + playtest lanes. Named, not fixed here.
- The official alley textures' in-map wiring belongs to the
  parks lane (WO-8); this unit asserts the files and the
  geometry, not their draw.
- Bundle rebuild / play-host deploy: not this unit (brief:
  do NOT swap the play host). The street reaches players on
  the next bundle lane's Build-Id.
