# SKIDZ ON THE BLOCK — DEFINITIVE ART SPEC

One document. Every art asset the game has, needs, or could plausibly ever
need, classified and counted, so assets can be generated against it without
coming back for a missing category.

Grounded in the shipped game and its docs (2026-12-05): `client/style.css`,
`client/js/juice.js` (PALETTE), `docs/WORLD-SCALE.md`, `docs/RENDERER-SPEC.md`
§4.2, `docs/ENEMY-ROSTER.md`, `docs/CRIME-SIM-SYSTEMS.md`,
`docs/DEV-PLAN-WORK-ORDERS-2026-11-22.md`,
`docs/WORK-ORDER-WORLD-EXPANSION.md`, the gap audits,
`release/DEFECT-FIX-MINIMAP-SCALE.md` (v19), `release/epic2/FIGMA-PASS.md`,
and the entity/NPC/vehicle types actually dealt in `client/js/`
(`v1-entities.js`, `npc.js`, `v1-rides.js`, `v1-spray.js`, `weather.js`).

Priorities: **P0 ships-now** (the game references it or the v20 loop needs
it) · **P1 backlog** (designed, in a work order, not yet wired) ·
**P2 future-proof** (plausible, cheap to generate now, expensive to retrofit).

— Muse, 2026-12-05

---

## 1. SPRITE STYLE CARD

### 1.1 Palette (exact tokens — no other colours without a token)

From `client/style.css` `:root`, mirrored in `juice.js` PALETTE:

| Token | Hex | Role |
| --- | --- | --- |
| ink | `#07060b` | Near-black ground, outlines' home |
| background | `#0b0a10` | Page/world background |
| panel | `#12101c` | Panels, UI surfaces |
| paper | `#f3ecd9` | Newsprint cream — text, highlights, skin-light |
| paper-dim | `#cfc5a5` | Muted newsprint — secondary detail |
| pink | `#ff2e9a` | Cute City pink — primary brand, player-adjacent accents |
| pink-hot | `#ff5fb4` | Hot pink — headings, primary buttons, glow cores |
| green | `#46ff7d` | Phosphor green — secondary brand, success, tags |
| green-dim | `#1fae52` | Dim green — shaded green masses |
| danger | `#ef1e50` | Hurt, alarm, pig lights red |
| neon | `#28d6dc` | Chinatown neon cyan — spray palette, neon signage |
| orange | `#ff941f` | Spray orange, lamps, warnings |
| yellow | `#f5e84a` | Spray yellow, gold caps, lit windows |

Secondary/derived in shipped art: magenta `#e927a9`, tan `#d9a066`,
grey `#77717b`, amber `#ffd23f`, window blue `#9fdcff` (Figma pass).
The full spray palette (v1-spray.js PALETTE cycle) is: pink, green, neon,
orange, yellow — five spray colours, in that order.

### 1.2 The look (as evidenced by the shipped art)

- **Medium:** chunky pixel art. Figma masters are built from rectangle
  "pixels" on a coarse grid — jank is a feature (operator: "Keep the jank").
  No anti-aliasing, no gradients inside sprites (the game's only gradients
  are CSS shell effects: halftone dots, scanlines, vignette).
- **Rendering:** `image-rendering: pixelated` everywhere. Sprites are drawn
  at exact integer display sizes (§2); author at the authored canvas, the
  game displays characters at exactly 0.5×.
- **Outline/shading:** dark masses sit on ink/background tones; reads come
  from one bright accent per figure (the pig-cop's gold cap + pink trousers,
  the player's pink). Flat colour blocks, one shade step per material
  (base + paper highlight or green-dim/panel shade). Newsprint cream is the
  universal highlight; never pure white except sparkle/flash effects.
- **Perspective:** top-down world. People are top-down-ish figures read by
  silhouette + cap/hat + torso colour, feet-anchored. Vehicles display in
  the 150×56 px footprint class (long axis = direction of travel) with
  windshield/roof detail — a top-down read, not a side profile. (The Figma
  vehicle masters are side-view: they are the style reference and the
  menu/marketing art; in-game vehicle sprites are the top-down read of the
  same designs.)
- **Identity marks:** the player figure carries a cap whose front panel
  bears the 'EV' mark in 3×5 pixel letters and a chest emblem — the
  protagonist is one-third taller than the crowd (64 px vs 48 px) and that
  proportion is canon, not an accident.

### 1.3 Animation conventions

- **People:** 4 directions (down/left/right/up), 2-frame walk cycle
  (shipped sets are literally `name_dir_0.png` / `name_dir_1.png`; several
  shipped sets have only frame 0 — frame 1 is P0 wherever missing).
  Idle = frame 0. Seated variant where the role sits (vendors, neighbours).
- **Vehicles:** 4 directions minimum (N/E/S/W as rotations of the long
  axis); wheels are part of the body read at this scale — a 2-frame wheel/
  bob variant is P1. Damage states are separate sprites, not overlays.
- **Critters:** 2-frame bob + horizontal flip (the pigeon's shipped
  convention).
- **Effects:** single-frame sprites + code-side juice (shake, burst,
  splatter, hitstop) — effects art is a sprite the code animates, not a
  frame strip, unless a section says otherwise.

### 1.4 Export specs

- **Format:** PNG, transparent background, no padding trim (anchor math
  assumes the full canvas). SVG only for UI/logo work that ships as DOM.
- **People:** authored 64×96 (standard body) / 96×128 (player, named
  heroes); displayed 32×48 / 48×64. Named NPC PNGs ship at display size
  32×48 as today.
- **Vehicles:** in-game footprint 150×56 px at display (cars); bus 96 px
  across the road (3.0 m) per BUS_TUNING; Figma-master exports: cars
  256×128 @1x, bus 512×256 @1x, items 64×64 @1x.
- **Items/pickups:** 64×64 canvas, subject centred, pickup-glow drawn
  under by the game (never bake the glow into the item).
- **Tiles/props:** multiples of the 32 px (1 m) cell; doors 32×67.2 px.
- **Naming:** `lower_snake`, people = `name_dir_frame.png`
  (e.g. `cop_left_0.png`), vehicles = `vehicle_state_dir.png`,
  items = `item_name.png`. Match the shipped names where a set exists.

### 1.5 FALLBACK IS LAW

**The game must look right with zero generated files present.** Every
sprite in this spec is additive over the code-drawn fallback (canvas-drawn
people, vehicles, buildings ship today and stay). Generated art replaces a
fallback only when it passes the palette check (histogram contains only
§1.1 colours ± edge pixels) and the scale check (§2). No asset is
load-bearing: a missing file degrades to the drawn fallback, never to a
hole.

---

## 2. SCALE CANON (binding — from WORLD-SCALE.md + the v19 fix; do not improvise)

World scale: **32 px per metre** (`PIXELS_PER_METER = 32`). World frame
220,589 × 181,675 px. Collision cell = 1 m (32 px). Figures grow upward
from the feet line; a body's (x, y) is its collision-box centre; feet line
= centre + 11 (player) / + 10 (population).

| Thing | Display size | Metres | Notes |
| --- | --- | --- | --- |
| Player figure | 48 × 64 px (authored 96×128) | 2.00 m tall | Canon body; +3 px shadow span = 67 px total |
| Standard body (population, NPCs, rival) | 32 × 48 px (authored 64×96) | 1.50 m | +shadow = 50 px span |
| Legacy street people / pig-cop people (v19) | 50 px span | 1.56 m | Restated in v19 from 24/26 px |
| Seated figure | ~35 px | — | Proportional to standard body |
| Sleeper | ~56 px long | — | Standard body lying down, centre-anchored |
| Ghost (dead player) | player silhouette × 0.97 | — | Translucent |
| Door (dealt buildings) | 32 × 67.2 px | 2.1 m | The façade standard |
| Car (traffic, patrol, service) | 150 × 56 px | 4.7 × 1.75 m | v19 canon for service/patrol; traffic cars still ship 30×18 (collision-coupled — rescale is its own work order, art at 150×56 is P0-ready for it) |
| Bus | 96 px across | 3.0 m | BUS_TUNING.busHeight; length per route art 512×256 master |
| Streetlight prop | 96 × 224 master | — | Figma master size |
| Pickup / item | 64 × 64 px canvas | — | Subject ~32–48 px inside |
| Minimap window (reference) | 18,200 × 9,200 world px | 569 × 288 m | v19 player-following window |
| Foot speed (animation timing ref) | 180 px/s | 2.8 bodies/s | Walk-cycle timing reads against this |

---

## 3. EXHAUSTIVE ASSET TAXONOMY + GENERATION CHECKLIST

Every line is one generation task. Tick them off. Forms/directions/frames
listed per line are part of that line's task.

### 3.1 PEOPLE — the player and the crowd

All people: 4-dir + 2-frame walk unless noted. Outfits are §3.2 — a body
below is generated in its listed default outfit; §3.2 sets are separate
tasks layered on the same bodies.

- [ ] **The Player (Skid)** — detailed figure, EV-mark cap, chest emblem, pink accent. Authored 96×128. Forms: standing/walk (4-dir × 2f), riding pose (for §3.5 rides), seated, sleeping, ghost handled below. **P0**
- [ ] **Ghost** — player's silhouette ×0.97, translucent paper. 4-dir, no walk cycle. **P1**
- [ ] **Neighbour / resident** — generic DTES resident, the standard crowd body. Colour variants ×4 (same sprite, palette swaps count as this task). **P0**
- [ ] **SRO resident** — robe/slippers read, older crowd body. **P1**
- [ ] **Elder / Grandma** — `grandma_*` set ships frame-0 only: complete 2-frame walk + seated. **P0**
- [ ] **Kid** — 0.7× body. 4-dir × 2f. **P2**
- [ ] **Street vendor (stall)** — apron read; standing + seated-at-stall forms. **P0**
- [ ] **Bicycle vendor** — vendor on/ Beside the vendor bike (`vendor-bike` in code). **P1**
- [ ] **Dealer (corner)** — hoodie read, `dealer` archetype in npc.js. **P0**
- [ ] **Dealer (court)** — the `dealer-court` encounter body, dressier. **P1**
- [ ] **Outreach worker** — hi-vis vest read, clipboard. **P0**
- [ ] **Peer / harm-reduction worker** — outreach variant, backpack + supplies read. **P1**
- [ ] **Security guard (private)** — `security` archetype; distinct from pigs (no snout). **P0**
- [ ] **Courier** — big backpack box read; standing + riding forms. **P0**
- [ ] **Punk** — `punk` in v1-entities; mohawk read. **P0**
- [ ] **Musician / busker** — instrument case read; standing + playing (seated) forms. **P1**
- [ ] **Rocker** — completes the shipped `rock_*` frame-0 set with walk frame 1. **P1**
- [ ] **Pedestrian A** — completes shipped `down_*` set (frame 1 + rename-clean set). **P0**
- [ ] **Pedestrian B** — completes shipped `side_*` set. **P0**
- [ ] **Paramedic / medical** — `medical` encounters; scrubs + kit bag read. **P1**
- [ ] **Construction worker (civil)** — hi-vis + hard hat; the neutral worker body (chauvinist variant is §3.3). **P1**
- [ ] **Chef / food vendor** — whites + apron, for food stalls. **P2**
- [ ] **Janitor / cleaner** — cart-adjacent body. **P2**
- [ ] **Bus driver** — uniform body, seated-driving form (seen through bus windows/on foot at depot). **P1**
- [ ] **Tourist** — camera + map read, brighter palette. **P2**
- [ ] **Shopper** — bags in both hands read. **P2**
- [ ] **The Rival** — the jam rival; player-class detailed figure, distinct silhouette. Authored 96×128. **P1**
- [ ] **Eileen** — named NPC, findability-test figure; one unmistakable outfit (she is the "can you find her" test). **P0**
- [ ] **Mission Fairy** — portrait only (phone/mission giver): head-and-shoulders, paper-toned, for dialogue/phone UI. **P1**
- [ ] **Named-NPC portrait set** — head-and-shoulders dialogue portraits for every named NPC above + §3.3 named pigs (one task, ~20 portraits, consistent 96×96). **P1**

### 3.2 PEOPLE — OUTFITS (classification layered on §3.1 bodies)

Outfits are the disguise mechanic (CRIME-SIM-SYSTEMS: wearing a
faction-coded outfit shifts that faction's perception). Each set = the
standard body + player body in the outfit, 4-dir × 2f, unless noted.

- [ ] **Street default set** — hoodie + jeans, 4 colourways. **P0**
- [ ] **Pig uniform set** — the LAW read for disguise play (cap, navy, badge dot). **P1**
- [ ] **Dealer colours set** — faction-coded colourway set ×3 factions. **P1**
- [ ] **Vendor apron set** — apron over street clothes, stall-ready. **P0**
- [ ] **Outreach hi-vis set** — vest + lanyard read. **P0**
- [ ] **Security uniform set** — black uniform, earpiece dot. **P1**
- [ ] **Medical scrubs set** — scrubs + mask variant. **P1**
- [ ] **Construction hi-vis set** — vest + hard hat + boots read. **P1**
- [ ] **Suit set** — polished professional (also Suit Guy's body, §3.3). **P1**
- [ ] **Fan jersey set** — Canucks-colours jersey (also §3.3). **P2**
- [ ] **Rain gear set** — poncho + hood up; Vancouver default weather state. **P0**
- [ ] **Wet set** — rain-soaked darkened variants of the street default set (state, not new bodies). **P1**
- [ ] **Winter set** — coat + toque, for snow weather. **P1**
- [ ] **Night / sleep set** — pyjama/blanket read for sleepers and SRO interiors. **P2**
- [ ] **Injured set** — bandage + limp-frame variant of street default (state variant). **P1**
- [ ] **Fleeing set** — arms-up panic run frames for any crowd body (one generic set, palette-swappable). **P1**
- [ ] **Animal mask set** — run-modifying loadout masks (CRIME-SIM-SYSTEMS): pig, pigeon, rat, skull, devil, cat — 6 head overlays fitting both body sizes. **P2**

### 3.3 PEOPLE — ENEMIES

#### The Pig Powers (authority — docs/ENEMY-ROSTER.md; concept boards ship in `client/assets/enemies/official/`)

Pig bodies are people at person scale with the pig read: snout, ears,
uniform per branch. The street pig-cop keeps the v19 read: **gold cap,
pink trousers**.

- [ ] **Street Cop (rank-and-file)** — completes shipped `cop_*` set: frame-1 walk ×4-dir. Gold cap + pink trousers canon. **P0**
- [ ] **Pig-cop (legacy entities layer)** — the `role: 'pig-cop'` body at 50 px, same read as above, for the dealt PIGGY PATROL people. **P0**
- [ ] **Train Pig** — transit rank-and-file for the yards (WO-6). **P1**
- [ ] **Pig Skypig** — SkyTrain transit overlord; distinct cap + transit sash. **P1**
- [ ] **Greenpig** — gang-squad commander, the escalation; green-squad read. **P1**
- [ ] **Mallpig** — private-security mall guard pig. **P1**
- [ ] **Biipig** — bylaw officer, "City Compliance" clipboard read. **P1**
- [ ] **RCMPig** — port enforcer, coastal ops (pairs with WO-5 port). **P1**
- [ ] **SWATPig** — heavy-response unit; armour mass, biggest pig body (1.1× standard). **P1**
- [ ] **Undercoverpig** — plainclothes pig; the snout gives him away. **P1**
- [ ] **Inbro Society Pig** — daywalker suit pig. **P2**
- [ ] **Pig Pen set** — the cop shop as a giant muddy pig pen: pen fencing, mud ground tile, trough, pig-pen sign (set-piece sprites for WO-9). **P1**

#### The Chauvinist Pigs (harassment — WO-12; human bodies, behaviour by role)

- [ ] **Chauvinist "Skid"** — streetwise slob body. **P1**
- [ ] **Construction Worker (creep)** — the §3.2 construction body, leer variant expression/stance. **P1**
- [ ] **Suit Guy** — suit body (§3.2), polished. **P1**
- [ ] **Canucks Fan** — jersey body (§3.2). **P1**
- [ ] **Lounge Lizard** — open-shirt read. **P1**
- [ ] **Old Man** — cranky traditionalist, cane. **P1**

#### Parked / future

- [ ] **Hobo Warmage** — concept board ships (`hobo-warmage-concept.png`); PARKED by operator order — generate only as a future-proof concept sprite set (patchwork warmage + dream-cart), NOT an enemy order. **P2**

### 3.4 WEAPONS

Pitch rule (CRIME-SIM-SYSTEMS): weapons are a trap, not a power fantasy —
found, dropped, finite. Every weapon = 3 forms in one task: **held**
(in-hand overlay for both body sizes), **ground** (in-world sprite),
**pickup** (64×64 item canvas; the game draws `fx/pickup_glow` under it —
never bake the glow in). Pig-issue weapons are marked.

- [ ] **Fists** — no sprite; a 2-frame swing-arm overlay for both body sizes so the one attack verb reads. **P0**
- [ ] **Crowbar** — Figma master exists (node 1:174 family: `weapon/crowbar` 1:131). **P0**
- [ ] **Lead pipe** — Figma master `weapon/lead_pipe` 1:174. **P0**
- [ ] **Bottle** — Figma master `weapon/bottle` 1:215; + broken-bottle variant in the same task. **P0**
- [ ] **Brick** — improvised, everywhere. **P0**
- [ ] **2×4 / stick** — construction-site improvised. **P1**
- [ ] **Knife** — kitchen/utility read. **P1**
- [ ] **Shiv** — smallest read, easy to miss (that's the point). **P2**
- [ ] **Hammer** — tool-weapon. **P1**
- [ ] **Wrench** — tool-weapon. **P2**
- [ ] **U-lock (bike lock)** — the cyclist's classic. **P1**
- [ ] **Chain** — swung length, 2-frame held variant. **P2**
- [ ] **Umbrella** — rain-city improvised. **P1**
- [ ] **Skateboard (as weapon)** — same board as §3.5, swung read. **P1**
- [ ] **Crutch / cane** — improvised, pairs with Old Man. **P2**
- [ ] **Traffic cone** — comic improvised. **P2**
- [ ] **Spray can (as weapon)** — the spray tool (§3.7) with a spray-to-face read; one task, both uses. **P1**
- [ ] **Molotov** — bottle + flame state; fire is a system, sprite set = bottle/thrown/flame patch. **P2**
- [ ] **Baton** — pig-issue. **P1**
- [ ] **Taser** — pig-issue; + 2-frame zap effect sprite. **P1**
- [ ] **Pepper spray** — pig-issue; + spray-cone effect sprite. **P1**
- [ ] **Handgun** — rare, heavy, a trap item per the pitch; one sprite set, deliberately unglamorous. **P2**
- [ ] **Fire extinguisher** — improvised + spray-cloud effect. **P2**

### 3.5 ITEMS & PICKUPS (non-weapon)

64×64 item canvas convention (§1.4). Shipped today: `spray_paint.png`,
`weed.png`, `acid.png`, `bag.png`, `phone.png` — regeneration targets are
marked (exists).

- [ ] **Spray can set** — one can per spray colour (pink/green/neon/orange/yellow), 5 cans, matches v1-spray PALETTE. (exists as single `spray_paint.png`) **P0**
- [ ] **Bag** — the carry bag. (exists) **P0**
- [ ] **Phone** — mission phone / payphone handset read. (exists) **P0**
- [ ] **Weed** — product sprite. (exists) **P1**
- [ ] **Acid** — product sprite. (exists) **P1**
- [ ] **Cash stack** — bills read at 64×64. **P0**
- [ ] **Food — noodle cup** — eat verb target. **P0**
- [ ] **Food — sandwich / wrapped** — eat verb target. **P1**
- [ ] **Drink can / coffee cup** — two variants, one task. **P1**
- [ ] **Keys** — single key + ring variant. **P1**
- [ ] **Bus pass / Compass card** — transit item. **P1**
- [ ] **Merch bundle** — stall goods read (v1-merch). **P1**
- [ ] **Cigarette pack / smokes** — `smokes` dealing kind in code. **P1**
- [ ] **Lighter** — pairs with smokes/molotov. **P2**
- [ ] **First-aid kit** — heal item. **P1**
- [ ] **Backpack** — carry-capacity item, on-body + ground forms. **P1**
- [ ] **Toolbox** — engineering/service interaction item. **P2**
- [ ] **Mystery box (CPS)** — the `cps_van` storyline item read as a pickup. **P2**

### 3.6 VEHICLES & RIDES

Vehicles: top-down read, long axis = travel direction, 4-dir (N/E/S/W).
Damage states per vehicle = **clean / dented / smashed** in the same task
unless noted. Figma side-view masters are the style reference (§1.2).

- [ ] **Rustbucket hatchback** — Figma master `vehicle/car_rustbucket` 1:45. Traffic variant #1. **P0**
- [ ] **Sedan** — completes/regenerates shipped `car_sedan.png` at 150×56 canon, 4-dir. **P0**
- [ ] **Taxi** — shipped `car_taxi.png`, same treatment. **P0**
- [ ] **VPD cop car** — Figma master `vehicle/cop_car_vpd` 1:79; light-bar state on/off variants. **P0**
- [ ] **PIGGY patrol car** — the `drawService` police car (gold snout block, pink ears, pale eyes) at 150×56; name-label variants 6UP / 7UP / SASHAY are code text, one body. **P0**
- [ ] **CPS van** — shipped `cps_van.png` at canon scale, 4-dir. **P1**
- [ ] **Ambulance** — service vehicle, 150×56 class (longer variant 170×56 allowed). **P0**
- [ ] **Fire truck** — service vehicle with rail detail (v19 draw parity). **P0**
- [ ] **Garbage truck** — `CITY GARBAGE`. **P0**
- [ ] **City engineering truck** — `WHITE CITY ENGINEERING` pickup-with-gear read. **P0**
- [ ] **Street sweeper** — `STREET SWEEPER`, brush detail. **P0**
- [ ] **TransLink bus (day)** — shipped route variants `bus_16` / `bus_20` / `bus_R5` regenerated at canon; route blob recolours per route. **P0**
- [ ] **TransLink bus (night)** — Figma master `vehicle/bus_translink_night` 1:112: lit windows, front bike rack. **P0**
- [ ] **SkyTrain** — train car side/top read for stations + elevated guideway pass-bys; 2-car set. **P1**
- [ ] **Delivery van** — blank-side van (poster/sticker canvas in-world). **P1**
- [ ] **Pickup truck** — civilian. **P1**
- [ ] **Tow truck** — pairs with smashed-car states. **P2**
- [ ] **Moving truck** — box truck. **P2**
- [ ] **Food truck** — stall-vehicle hybrid for events. **P2**

Rides (player/NPC-mountable; rider pose comes from §3.1):

- [ ] **BMX** — v1-rides; the named scale-collision ride (RENDERER-SPEC §4.4). 4-dir + rider-mounted form. **P0**
- [ ] **Bicycle (city bike)** — shipped `bike.png` regenerated; 4-dir + mounted. **P0**
- [ ] **Vendor bicycle** — bike + cargo box (the `Vendor bicycle` entity). **P1**
- [ ] **Tricycle (depot trike)** — the J-rotation's third leg; cargo trike. **P1**
- [ ] **Wheelchair** — v1-rides; mounted form is the sprite. **P0**
- [ ] **Mobility scooter** — v1-rides `scooter`. **P1**
- [ ] **Skateboard** — v1-rides; carried + ridden forms. **P0**
- [ ] **Shopping cart** — street cart; + the Warmage dream-cart variant hooks here. **P1**
- [ ] **Stroller** — crowd dressing ride-class prop. **P2**
- [ ] **Hand truck / dolly** — courier/depot prop-ride. **P2**

### 3.7 FEATURES & SET PIECES

Buildings are dealt from real footprints and drawn by code
(`building-art.js`); the art need is texture/façade/roof sets the code
paints with, plus unique art for every named place (WORK-ORDER-WORLD-
EXPANSION: "Unique art for every special place — no generic clones").

#### Buildings & façades

- [ ] **SRO hotel façade set** — brick SRO: windows lit/unlit grid, fire escape, hotel sign slot. The DTES default building. **P0**
- [ ] **Storefront set ×6** — generic retail fronts (awning variants) the code composes: corner store, café, pawn, pharmacy, bar, vacant/boarded. **P0**
- [ ] **Office tower base set** — glass/panel read at street level. **P1**
- [ ] **Residential house set** — east-side houses, porch variants. **P1**
- [ ] **Industrial / warehouse set** — port-side sheds, roller doors. **P1**
- [ ] **Roof set** — roof-fade tiles (Figma not-covered list): roof surface, AC units, vents, water tower, roof-access hut. **P1**
- [ ] **Door set** — the 32×67.2 px door in 6 reads: SRO, retail, residential, steel service, gate, boarded. **P0**
- [ ] **Window light set** — lit-window overlays for night (warm/cool/neon tints) as separate sprites the code scatters. **P1**
- [ ] **Signage set** — neon sign blanks + lettered signs: HOTEL, BAR, OPEN, pawn star, pharmacy cross, café cup (neon palette §1.1). **P1**
- [ ] **Millennium Gate** — landmark; ships as `assets/landmarks/millennium-gate.png`; regenerate at canon + its depth-cap overhead part (RENDERER-SPEC §5). **P1**
- [ ] **Port cranes** — WO-5 port set: crane ground part + overhead depth-cap part. **P1**
- [ ] **SkyTrain station set** — entrance, platform edge, guideway pillar. **P1**
- [ ] **Cop-shop pig pen exterior** — pairs with §3.3 Pig Pen set: station front + pen yard. **P1**

#### Street furniture & props (32 px cell multiples; ground-anchored)

- [ ] **Streetlight (neon)** — Figma master `prop/streetlight_neon` 1:472, 96×224: warm lamp + glow disc. **P0**
- [ ] **Streetlight (city sodium)** — the plain city variant. **P1**
- [ ] **Traffic light** — pole + 3-state head (states are code-tinted; one sprite + state dots). **P1**
- [ ] **Bus stop set** — sign pole, shelter, bench (TransLink read). **P0**
- [ ] **Phone booth / payphone** — mission phones live here (CRIME-SIM-SYSTEMS: missions offered at dealt phone points). **P0**
- [ ] **Mailbox** — Canada Post red box. **P1**
- [ ] **Fire hydrant** — red, one cell. **P1**
- [ ] **Dumpster** — alley king; open/closed lids. **P0**
- [ ] **Trash can + recycling bin** — pair. **P1**
- [ ] **Bench** — park + street variants, one task. **P1**
- [ ] **Bike rack** — with lockable-bike read. **P1**
- [ ] **Newspaper box row** — 3 colours. **P2**
- [ ] **Construction set** — barriers, cones ×3, scaffolding section, detour sign. **P1**
- [ ] **Tent (encampment)** — dome tent, 3 colourways. **P0**
- [ ] **Tarp shelter** — lean-to read. **P1**
- [ ] **Mattress / bedding pile** — sleeper dressing. **P1**
- [ ] **Planter + bollards set** — sidewalk furniture pair. **P2**
- [ ] **Manhole + drain grate set** — ground decals with steam hook (§3.8 effects). **P2**
- [ ] **Puddle set** — rain ground decals ×3 shapes (weather system paints them). **P1**
- [ ] **Merch stall** — the v1-merch stall: canopy, table, goods piles. **P0**
- [ ] **Park set** — Stanley Park + pocket parks: big tree ×3 species, bush, grass tufts, path stones, picnic table. **P1**
- [ ] **Tree (street)** — street tree in planter, 2 seasonal states (leaf/bare). **P1**
- [ ] **Ashtray alley / piss alley art** — shipped official boards exist (`assets/parks/official/`); in-game tile/prop versions. **P2**

#### Walls, graffiti, decals

- [ ] **Sprayable-wall marker** — Figma master `wall/sprayable_marker` 1:459, 160×160: the sprayable-surface language. **P0**
- [ ] **Brick wall tile set** — the wall the marker overlays: brick runs, corner, cap. **P0**
- [ ] **SKIDZ block tag** — Figma master `graffiti/tag_skidz` 1:317. **P0**
- [ ] **Pigeon-eye piece** — Figma master `graffiti/piece_pigeon_eye` 1:380, hero wall piece. **P0**
- [ ] **Tag set ×8** — throwie/tag stamps in the 5 spray colours (code tints; 8 shapes). **P1**
- [ ] **Mural piece set ×4** — large wall pieces for named walls. **P2**
- [ ] **Poster set ×6** — wheatpaste posters (gig, missing, protest, ad parody, wanted-pig, blank). **P1**
- [ ] **Sticker set ×10** — small decals for poles/boxes (incl. the estate's product tie-ins as in-world stickers). **P2**
- [ ] **Ground decals set** — chalk marks, arrows, stains (the `stain.js` system), worn crosswalk paint. **P1**

#### Critters

- [ ] **Pigeon** — Figma master `critter/pigeon` 1:510, 64×48: 2-frame bob + flip. **P0**
- [ ] **Seagull** — harbour gull, standing + wings-up frames. **P1**
- [ ] **Crow** — black bird, hop frames. **P1**
- [ ] **Rat** — alley runner, 2-frame scurry. **P1**
- [ ] **Cat (alley)** — sitting + walking. **P2**
- [ ] **Dog (off-leash)** — park dog, 2-frame trot. **P2**

#### Weather & atmosphere (weather.js kinds: clear/cloudy/drizzle/rain/fog/snow/storm)

- [ ] **Rain streak set** — drizzle / rain / storm densities (3 overlays, code-animated). **P0**
- [ ] **Fog overlay** — soft panel-tone sheet, code-scrolled. **P1**
- [ ] **Snow set** — falling snow overlay + ground dusting decal. **P1**
- [ ] **Splash set** — puddle splash 2-frame for feet + wheels in rain. **P1**
- [ ] **Storm debris set** — wind-blown paper/leaves sprites. **P2**
- [ ] **Dawn/dusk sky tints** — palette-ramp cards for the dawn.js cycle (art = the ramp spec card, code applies). **P1**
- [ ] **Steam / smoke set** — manhole steam, exhaust puff, dumpster smoke (code-animated single sprites). **P1**

#### Effects (single sprites the code animates — juice.js conventions)

- [ ] **Pickup glow** — Figma master `fx/pickup_glow` 1:227, 64×64. **P0**
- [ ] **Sparkle** — Figma master `flair/sparkle` 1:546, 32×32. **P0**
- [ ] **Neon arrow** — Figma master `flair/neon_arrow` 1:535: doorway/objective pointer. **P0**
- [ ] **Hit sparks** — impact burst sprite. **P0**
- [ ] **Spray particles** — spray-cone dots in the 5 spray colours (one sprite, code tints). **P0**
- [ ] **Splatter set** — paint/liquid splatter decals ×4 shapes (code tints). **P1**
- [ ] **Sleep Zzz** — floating Z sprite pair. **P1**
- [ ] **Witness eye icon** — the "seen" indicator (pigeon-eye mini). **P0**
- [ ] **Panic / alert icons** — ! and ? floaters, sweat drops. **P1**
- [ ] **Heart / aura icons** — rizz/aura UI-world icons (designed in CRIME-SIM-SYSTEMS, unbuilt — art first). **P2**

### 3.8 UI / HUD ART

Canvas HUD (ui.js) is the one HUD; DOM is CSS (style.css). Art tasks are
the sprite/icon layer under both.

- [ ] **Title logo** — SKIDZ block-letter logo at menu scale (grows out of the tag, §3.7). **P0**
- [ ] **HUD icon set** — cash, food, health, clock, wanted-pigs, rep: 6 icons, 32×32, palette-only. **P0**
- [ ] **Minimap frame art** — panel frame + zone-label plate in style.css language. **P1**
- [ ] **Map marker set** — stall, mission, phone, home, danger markers (minimap + world). **P0**
- [ ] **Dialogue frame art** — newsprint text-box frame + portrait plate (the "newsprint clipping" read). **P1**
- [ ] **Touch-button icon set** — USE / RUN / ACT / spray set glyphs for the labelled touch buttons. **P1**
- [ ] **Spray-can UI set** — colour selector cans ×5 matching §3.5. **P1**
- [ ] **Menu flair set** — halftone corners, tape strips, sticker stars for the front-page menu. **P2**
- [ ] **Save / dawn indicator** — the dawn-settlement save icon. **P1**
- [ ] **Cursor / target reticle** — spray + interact reticles. **P2**

---

## 4. GENERATION CHECKLIST — THE COUNT

The checklist **is** §3: every `- [ ]` line in §3.1–§3.8 is one
generation task (multi-form tasks say so in their line). Counted from
this file, not estimated:

- §3.1 People — bodies & portraits: **30**
- §3.2 Outfits: **17**
- §3.3 Enemies: **19**
- §3.4 Weapons: **23**
- §3.5 Items & pickups: **18**
- §3.6 Vehicles & rides: **29**
- §3.7 Features & set pieces: **68**
- §3.8 UI/HUD: **10**

**TOTAL: 214 generation tasks.**

Generation order that unblocks the game fastest: all **P0** first
(§3.1 crowd completion + player, §3.4 Figma weapons, §3.6 canon vehicles,
§3.7 sprayable language + pickup glow), then P1, then P2. Every generated
asset gets the §1.5 palette + scale check before it touches the bundle;
the code-drawn fallback stays forever.

## 5. WHAT ALREADY EXISTS (so nothing is generated twice)

- **Loose sprites** (`client/assets/sprites/`, both trees): player
  (4-dir × 2f complete), cop / grandma / rock / down / side people
  (4-dir, frame 0 only), sedan, taxi, CPS van, 3 TransLink buses,
  bike, spray_paint, weed, acid, bag, phone, machine-001 sprite.
- **Concept boards** (`client/assets/enemies/official/`):
  chauvinist-pigs, pig-powers, hobo-warmage-concept.
  (`client/assets/parks/official/`: ashtray-alley, piss-alley.)
- **Buildings**: 293 files under `client/assets/buildings/` (dealt
  building art), plus layers/tiles/parks/furniture sets — all inventoried
  in the companion zip's MANIFEST.txt.
- **Figma masters** (Figma-only, no local exports): the 14 components
  listed in the companion zip's MANIFEST.txt (file `oUZd1MNLTLItD4JmBys3lO`).
- **Code-drawn art** (no files, by design): procedural buildings
  (building-art.js), Percyphon people (systems/spritegen.js), canvas-drawn
  legacy people/vehicles (v1-entities.js), juice effects (juice.js).

— Muse
