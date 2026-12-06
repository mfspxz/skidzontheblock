# GAP AUDIT — STORY, MISSIONS & WORLD

Cluster audit ordered by the principal 2026-11-23 ("ALL GAPS …
MISSIONS; STORYLINE; ETC ETC NON EXHAUSTIVE"). READ-ONLY audit:
no code was changed. Sources read in full: DESIGN-SPEC-2026-11-22,
RFC-001-VANITY-PRESS, PRODUCTION-PACKAGE (U-001..U-150),
DEV-PLAN-WORK-ORDERS-2026-11-22, features F07/F10/F19/F21/F25,
KIMI-V1-SCOPE; then the shipped code under client/js + client/data.

Classifications: **WIRED** (reachable in the shipped loop — call
path named) / **BUILT-UNWIRED** (code or data exists, the loop
never reaches it) / **PARTIAL** (the missing piece is named
exactly) / **DESIGN-ONLY** (in the docs, never built) /
**ABSENT** (searched, not there).

Headline findings, before the detail:

1. **The tier ladder can never be climbed in real play.** The
   governor verifies promotions; nothing in the shipped loop ever
   proposes one (§1.2). Tier is frozen at T0, so every tier-gated
   system downstream — trike shifts, the dealing unlock, faction
   audiences, T4 — is unreachable through play.
2. **The game's one authored ending is dead code.** The jam's
   secret ending (v1-secret.js) is complete — chain, reveal,
   credits, music cue — and has zero importers (§1.4).
3. **There is no story arc, by design and in fact.** The spec's
   "spine" is the status ladder, not a plot (§1.1). The pitch's
   win condition was superseded and exists nowhere (§1.3).
4. **The pitch's threat waves (grandmothers, CPS, diddlers) do
   not exist.** What survives is dead jam-era dialogue text and
   one unspawned sprite (§3).
5. **A whole shelf of finished systems has no door into the
   loop:** SRO interiors, the episode gate, the store client,
   notes/papers/walls clients, zone netcode + block party,
   federation travel, server NPC cognition (§2.5, §5).

================================================================
1. STORYLINE
================================================================

## 1.1 An authored story/arc (beats, acts, an ending)

**ABSENT — and absent by design, not just by omission.**
DESIGN-SPEC §3.2 calls the status ladder "the spine" — the
spec's progression structure is a ladder, not a plot. No beats,
acts, antagonist, or ending are authored anywhere in the spec,
RFC-001, the dev plan, or the production package (full reads;
grep 'story|arc|ending' across the dev plan returns only the
Block Party winner line and unrelated hits). RFC-001 §4.3's
"seasonal arc" means content drops (new blocks), not narrative.
The only narrative-shaped designs in the corpus are the Fairy
Phone secret chain (F19) and the RAG as journalism (§1.5) —
a hidden side-chain and a newspaper, neither an arc.

What a player actually meets as "story" is the jam layer's
sandbox vignette (§1.6).

## 1.2 The implemented ladder (T0–T4) — and its reachability

**PARTIAL — built, proven in composition, unreachable in play.**

Built: `client/js/systems/governor.js` (TIER_ORDER T0..T4,
promotion verification from receipts: ladder step + §3.2
conditions), `client/js/systems/dials.js` (thresholds — T1 rep
25 / $250 handled; T2 rep 75 / $1,000 / faction 25; T3 rep 200 /
$3,000 / faction 50; T4 rep 500 / $10,000 / faction 75 — plus the
per-tier unlock lists: trike+paper routes at T1, dealing at T2,
audiences+crew jobs at T3, golden-ghost at T4). Composition
proofs promote a scripted life T0→T1 (full_life harness).

The missing piece, exactly: **no call site.**
`client/js/systems/character.js:94` exports `requestPromotion(
governor)` — the only proposer of a promotion transition.
`grep -rn 'requestPromotion' client/js/` returns its definition
and its own export list, nothing else. `grep -rn 'promot'
client/js/main.js client/js/jobs.js client/js/v1.js` returns
nothing. main.js reads tier only through the character facade's
getter (main.js:146, `get tier() { return governor.totals()
.tier; }`), and the fold only moves on a promotion receipt
nobody issues.

Consequences in the shipped loop: tier stays T0 forever; the
trike branch of the J-key job rotation (main.js cycleJob, gate
comment at main.js:485) always refuses; jobs.js's `job:dealing`
tier gate (dials.js) never opens through the ladder; Sergeant
Park's T3 audience offer (npc-exchange.js) never unlocks.

What happens at the top, for the record: the governor refuses
beyond T4 ("none (top of ladder)", governor.js:186). T4's
unlocks are data (`golden-ghost`, `paper-leads-box`). The
golden ghost itself is real code — `client/js/stain.js:289`
renders a T4-tier stain golden, and stain tier is stamped from
the governor fold at death — but since tier never rises, the
only golden ghosts a player can ever see come through the
store's bought golden skin (systems/store.js:103), which is
itself unwired in the loop (§5.3 note).

## 1.3 The pitch's win condition (king dealer: rep 100 + $5,000 at 7AM)

**ABSENT.** The Nov 21 pitch's win state exists in no file:
grep for 'king dealer|you win|victory' across client/js finds
only a shop name ("Victory Smoke and Convenience",
dtes-places.js). The numbers match nothing shipped (the ladder
wants rep 500 / $10,000 handled for T4). There is no win screen,
no ending state, no "king of the block" recognition anywhere.
The spec superseded the pitch's win with the ladder on
2026-11-22; the ladder's own top (§1.2) is currently
unreachable, so the game as shipped has **no completable
progression goal of either design**.

## 1.4 The secret ending — the one ending that exists

**BUILT-UNWIRED (dead code).** `client/js/v1-secret.js` is a
complete authored ending from the jam build ("THE NIGHT
DEPOT"): 4 favors (Mira's stock, Devon's phone, Eileen's
basement, Rita's messages), 4 clues, relationship minimums
(RELATIONSHIP_MIN 2, CLUE_MIN 3, dog trust), a hidden office
placed at Clark & Georgia, arrival + host dialogue sequences,
a final choice, a credits roll (CREDIT_LINES), and a music cue
(`client/data/secret/secret_ending.wav`, with door-mark.svg and
a manifest in client/data/secret/). KIMI-V1-SCOPE.md:109-110
made it mandatory: "the secret ending is part of V1 (Fairy
Phone mission chain, hidden social-network reveal, final
choice)".

Evidence of death: `grep -rn 'v1-secret' client/js/
client/index.html` returns **no importers**; index.html loads
only js/main.js; `grep -rn 'Secret\.' client/js/*.js` outside
the module itself returns nothing. No test suite imports it
either. A player cannot trigger any part of it.

Note the fork: F19 / production units U-116..U-120 + U-124
re-spec this ending as a bit-gated Fairy Phone chain (data
table, event-bus triggers, governor-side final choice, signed
ending record). That redesign was **never built** — the module
that exists is the jam's favor/clue version, predating it.
Classification of the F19 design itself: DESIGN-ONLY.

## 1.5 The RAG as narrative

**WIRED as a newspaper; PARTIAL as a narrative programme.**
`client/js/rag.js` renders `client/data/rag/issue-001.json`
into the menu overlay (Rag.init at main.js:861; KeyR toggles,
rag.js:203-204). The issue is real authored content in the
principal's voice: 6 articles (the blanket-confiscation story
leads), 4 letters, 8 classifieds, full masthead. THE BOOKS —
the player's own governor receipts folded into the paper —
is wired (Rag.setBooks fed at dawn settlement, main.js:298).

The gaps: it is **one static issue**. The weekly cadence of
RFC-001 §4.3 / spec §5.2 has no second issue and no in-client
rotation. The press system's own filed issue #1 on the live
service was filed by a test identity; WO-109 (the principal's
first RAG issue, dev plan line 196) remains his unexecuted
act. The RAG's in-fiction editor persona is spec open
question O4 — undecided, unstaffed in code (no RAG desk NPC
exists; see §4.3).

## 1.6 The jam vignette (what actually plays as story)

**WIRED.** The shipped loop still runs the jam layer (v1.js
inside main.js's frame): 10 named NPCs standing at the spawn
corner (Mira, Marty, Roland, Eileen, Rita, Devon, Breeki,
PC Goofrat, Uncle Len, Jo — 2 authored lines each), the soup
mission (§2.3), a suspicion-driven rival who chases and hits
(updateRival), Brisket the dog with a fetch ball, and Marty's
ditch-share IPO — buy a share, wait, collect $12 (updateIpo,
v1.js:401-411). It is charming and it is a vignette: no
progression between its parts, no ending state (`ipoStatus:
'paid'` is the closest thing to a conclusion in the game).

## 1.7 Curated hauntings as story

**WIRED as ambience; PARTIAL as story.**
`client/data/hauntings-curated.json`: 6 curated stains, merged
into the ghost pool at boot (main.js imports curatedHauntings;
mergeStains). Their stories cannot play: the file's own meta
states each replayRef is a `curated:<slug>` provenance ref and
"playback of a curated stain resolves only if a matching
sealed log is ever published with that ref" — none has been.
The records are test-fixture ghosts (charName 'hero', cause
'bus'), not authored vignettes; they carry no text. Dream
stains (§6) are the same shape: written by stain.js on a dig,
never surfaced in main.js (grep 'dream' in main.js: nothing).

================================================================
2. MISSIONS & QUESTS
================================================================

## 2.1 Errands / depot / trike (jobs.js as mission structure)

**WIRED, with the trike leg cut off by §1.2.**
`client/js/jobs.js`: an errand board (procedural postings,
flavour items), depot runs (street-graph Dijkstra routes,
countHaul, review holds that settle exactly once), trike
shifts (whole shift pre-generated, tips as a pure function of
ride quality). Wiring: main.js:497 createJobSystem; the J key
rotates errand → depot → trike (cycleJob); completions are
normalized (adapter.js) and proposed to the governor through
the sync client; depot receipts are counted into the depot
ledger that dawn settles. Trike is gated T1 by the facade's
tier getter — unreachable until §1.2 is fixed. All postings
are procedural; the system holds **no authored one-off
missions**.

## 2.2 Quest log / tracking

**ABSENT for the systems game; one jam line WIRED.**
No quest log, journal, or objective tracker exists for
jobs.js work: an active job surfaces only as its start prompt
("It runs the route — watch your purse") and its receipts.
`jobs.activeJobs()` exists as data; nothing renders objectives
or progress. The only mission tracker in the game is the jam
layer's one-line HUD text (v1.js:651 missionText — "Deliver
soup to Eileen at Hastings/Main"). grep 'quest' across
client/js + client/data returns no system at all.

## 2.3 One-off authored missions

- **Soup courier** ("SOUP, NOT EXCUSES") — **WIRED**, but
  hardcoded inside the jam layer (v1.js state.mission:
  start → deliver_soup → soup_done, v1.js:291-304), not
  loaded from its data file.
- **FAIRY PHONE** (3-call chain, authored dialogue, $25 +
  relationship reward) — **BUILT-UNWIRED as data**:
  `client/data/missions/v1-missions.json` is never loaded by
  any code (grep for the filename / any missions fetch across
  client/js: nothing). Its sibling soup mission in the same
  file is the one the jam hardcoded instead.
- **VanCan delivery mission** (production package U-107:
  accept at depot, drive the marked truck, spray a
  confirmation tag for payout) — **DESIGN-ONLY**. The depot
  runs of §2.1 are its nearest relative and share none of
  its authored beats.
- **Paper routes** (spec §3.2 T1 unlock) — **ABSENT** as a
  job kind: jobs.js has exactly errand/trike/depot;
  'paper-routes' exists only in the dials unlock list.
- **Commissions (paint) / crew jobs** (T2/T3 unlocks) —
  **ABSENT** as structured missions; the names exist only in
  dials.js unlock lists and the factions gate table.

## 2.4 The daily structure (7AM settlement as the day loop)

**WIRED.** Real-Vancouver-clock day cycle (systems/day.js,
07:00→07:00), rollover events consumed by main.js frame() →
settleNight → dawn.js settleDawn folds the night's stains,
dig reports, depot runs and the dawn buff into one sealed
settlement receipt; the player gets the settlement headline;
THE BOOKS update; sleep/collapse deals the night through
sleep.js with every dig's cause named. This is the game's
real mission rhythm: hustle by day, be settled at dawn.

## 2.5 Block-party night as an event-mission

**BUILT-UNWIRED in the loop (LIVE as a service).**
systems/party.js + backend party endpoints are deployed and
smoke-proven: an operator-hosted night (21:00–07:00), entries
anchored to the governor chain, close-on-read standings, the
winner provable by any third party from the receipts. But the
shipped loop never connects: the only WebSocket client is
systems/zone-net.js, whose only importer in client/js is
credits.js (the dial door); party.js likewise. The party
mode's solid-body rendering was explicitly left as the
integration pass's consumption and was never consumed. A
player in the shipped build cannot enter, see, or win a
block party.

================================================================
3. THE PITCH'S WAVES (grandmothers, CPS, diddlers)
================================================================

The Nov 21 pitch: guaranteed deaths in waves, dodging
grandmothers, CPS, and diddlers. Searched across client/js,
client/data, and the design corpus:

## 3.1 Grandmothers — **ABSENT**
The word occurs exactly once in the entire client: a
soapstone vocabulary word in notes-grammar.js:38 ('dealer',
'cop', 'grandmother', 'kid', …). No grandmother NPC, cast row,
wave, or mechanic exists.

## 3.2 CPS — **ABSENT as a system; two pieces of residue**
(a) The jam-era LINES table preserved inside
systems/dialogue.js carries cps.warning ("CPS SEARCHLIGHT!
Stay out of the beam!") and cps.caught ("…The encounter costs
one day."). But the table's lookup (`Dialogue.get`,
dialogue.js:118) has **zero consumers** — grep 'Dialogue\.'
across client/js outside dialogue.js returns nothing — so
the lines are dead data inside a live file. (b) assets.js:7
lists a 'cps_van' sprite among STATIC_SPRITES; grep finds no
spawn or draw reference to it in v1-entities.js or anywhere
else. No searchlight, van, wave, or day-cost mechanic exists.

## 3.3 Diddlers — **ABSENT**
No occurrence of the term, and no corresponding threat: grep
'predator' across client/js + client/data returns nothing
(the production package's U-087 "predator spawns in alleys"
line was never built; npc.js cast tables contain no such
role).

## 3.4 What the waves became
The pitch's escalation survives transformed: spec §3.5's
hazard pressure curve (22:00 → 03:00–04:00 peak → 07:00
break) in survival.js, consumed by the loop — pressure, not
scripted waves of named threats. The scripted night threats
that DO exist are the sleep diggers (§4.2).

## 3.5 The street-cred confrontation (polite AND impolite both wrong; "goof")

**DESIGN-ONLY / dead data.** The jam LINES table holds the
whole scene in 8 lines (confrontation.prompt / .insult.choice
/ .goof.choice / .leave.choice / .insult / .stab / .goof /
.leave — "You insulted them. They pulled a knife!" /
"STABBED! Choose your words more carefully."). Same status
as §3.2: authored text, no consumer, no mechanic. In the
shipped dialogue engine the single tree (dealer-approach)
has no confrontation. In the jam layer 'goof' survives with
the opposite valence — comedy NPCs (BREEKI: "You see the
goof? The goof is the economy"; PC GOOFRAT, v1.js init).

================================================================
4. FACTIONS & NPC DEPTH
================================================================

## 4.1 The factions as story actors

**PARTIAL — a working respect machine with no story on it.**
First, a correction to the count: the systems game has
**four** factions (governor.js:26 FACTION_IDS = DEALERS,
OUTREACH, SECURITY, LAW — spec §3.3). The "7 factions" in
ui.js FACTION_CODING are those 4 plus the jam's three product
tribes (rock / down / side), which survive only as HUD label
constants (ui.js:46-47, 197-199) — the pitch's tribes have no
meters, no governor presence, no mechanics.

The machine itself is WIRED at systems level: opposed-pair
actions (dials.js — dealing moves DEALERS +10 / LAW −10,
etc.), gates (job/spot/audience thresholds), dealer price
bands, LAW patrol pressure consumed by v1-entities. As story
actors the factions are ABSENT: no faction arcs, no faction
quests, no faction endings, no audience scenes — an
"audience" is a gated dialogue offer in npc-exchange (Vic's
audience:dealers gate; Sergeant Park's T3 audience). Meters
move; nobody's story does.

## 4.2 Named NPCs with routines and identities

**WIRED (population layer).** npc-routines.json identities,
dealt by npc.js and consumed by the loop's population:
- **Dusty** (dealer, DEALERS) — 30-min circuit, selling on
  merch_block_south ↔ loitering on native_block.
- **June** (outreach, OUTREACH) — Native Block ↔ Carnegie.
- **Tina** (vendor) — 15-minute selling/restocking/idle cycle;
  her stock is a dealt ledger folded from the day's start.
- **Eli** (vendor) — the train-fed vendor: starts the day
  EMPTY ('hungry'), refilled to par by transit arrivals.
- **The Lamplighter uni kids** — Friday 23:00–01:00 bar crowd,
  2 students sharing the uni-group dialogue pool.
- **The dawn/buff crew** (buff.js): Doreen (foreman), Pete,
  Alba, Mik (the secret painter) — wired through the dawn
  settlement.
- **The diggers** (sleep.js): Shovel, Marla, Kid Gloves —
  dealt night threats with routes, perception, barrier
  budgets; every dig is cause-named in the night report.
- **The exchange cast** (npc-exchange.js): Vic (DEALERS),
  Ana (OUTREACH), Doyle (SECURITY), Sergeant Park (LAW) —
  one figure per faction with gated offers and barks,
  consumed by the encounter runner in the loop. PARTIAL
  note: the server cognition layer behind them
  (systems/cognition.js, WO-107, live) has no loop importer;
  the loop's exchange is the scripted client module at the
  documented swap point.

Plus the jam cast of §1.6 (10 static NPCs, 2 lines each).

## 4.3 Who the spec promised and isn't there

Spec §9.2's roster — faction figures ×4 **and their seconds**,
shopkeepers (trike shop, depot, food, paint, print), the RAG
desk, shelter staff, NightBus regulars — is **DESIGN-ONLY**
beyond §4.2's list: no seconds, no shopkeeper NPCs as people
(stalls are merch points, not characters), no RAG desk, no
shelter staff, no NightBus regulars. SRO rotating casts
(production U-032) were gated on the U-006 data merge, which
never happened — see §5.4.

## 4.4 Dialogue depth — authored text totals

The engine is deep; the content poured into it is thin.
- `client/data/dialogue-street.json`: **43 lines** (~1,230
  words in the lines table), **one** conversation tree
  (dealer-approach: approach / wares / brush-off / word),
  T0–T4 register variants, faction-band variants on 2 lines
  (dlg-039, dlg-043), zone variants on 2 lines (dlg-039,
  dlg-041). WIRED end-to-end (engine in v1-entities,
  U-045 box, S5 glue).
- The jam LINES table inside dialogue.js: 34 further keys
  (deal.*, confrontation.*, cps.*, attack barks) — dead
  (§3.2).
- npc-exchange: 4 NPCs × ~5 authored offers/barks each.
- Everything else is one-line barks and prompts.
Total authored branching conversation in the game: **one
tree, four nodes.** F07's design (every line as data with
zone + timing tags; the Fairy Phone as a bit-gated mission
string) is PARTIAL against this: the data discipline shipped,
the volume did not.

================================================================
5. WORLD CONTENT
================================================================

## 5.1 The 79 zones — what's doable in them

**WIRED as living geography; PARTIAL as content.**
corners.json, recounted 2026-12-06: 6 authored set pieces +
73 derived zones (bar-frontage 20, retail-frontage 17,
anchored-retail 14, bench-ground 9, service-ground 8,
doorway-ground 5), 711/895 places covered and 184 open streets
zoneless — both reproduced from the shipped geometry by
`tools/measure_zone_coverage.mjs` (exit 0), where the older line
read "80 zones". The 74th derived zone was absorbed in the
32 px/m frame conversion — one Pender-north face emitted two
pieces at 8 px/m and one at 32 px/m, 8 members = 3+5, same
classification (receipts/WORLD-SCALE.md); the dealing-band member
counts (698) are unchanged by it. In the loop (via v1-corners +
Stream 2 population): zone plate in the HUD, per-zone dealt
casts, zone-status feed (faction presence derived, never
rolled), encounters (buy/negotiate through the runner),
zone-priced merch, weather overrides that move bodies
between zones, 2 dialogue lines with zone variants. Beyond
that, a zone holds nothing authored: no zone quests, secrets,
unique interactions, or interiors; derived zones differ by
cast table and price rules only. The four sleep spots the
loop places sit at spawn points (main.js:373-376), not
distributed across the 79 zones.

## 5.2 Episodes (Gastown as content)

**BUILT-UNWIRED.** systems/episodes.js is complete: the
Gastown package (4 derived zones, 3 named landmarks, an
authored 4-line intro, and the Bridge Keeper's 4-line
bridge-fare refusal), hash-sealed manifest, a gate that reads
the store fold (closed → loads after grant → closed after
revoke, all harness-proven). But createEpisodeGate has no
importer in the loop (grep: credits.js dial door only), and
the store client it reads is itself unwired (§5.3 note). No
player can meet the Bridge Keeper or cross into the episode's
frame. As content, Gastown is 8 authored lines and a zone
list — an expansion's door, not yet a district.

## 5.3 Federation travel as content

**BUILT-UNWIRED in the client (LIVE as a service).**
systems/federation.js + systems/travel.js implement travel
and attestation client-side; the flagship↔Gastown federation
is deployed and smoke-proven server-side. In the shipped
client: travel.js has **no importers anywhere** in client/js;
federation.js is imported only by credits.js (dial door).
There is no travel UI, no departure point, no arrival. The
same pattern holds for the store client (systems/store.js:
no loop importer — cosmetics resolve in harness, never in
play) and the notes/papers/walls clients (systems/notes.js,
papers.js, walls.js: no loop importers; the press and the
walls are live services the shipped game never opens).

## 5.4 SROs and interiors

**BUILT-UNWIRED.** client/js/v1-sros.js (entrances, per-hour
resident rotations, interior interaction) + client/data/
sros.json (sites, schedules, fictional rotations) exist in
full — and v1-sros.js has **no importers** in client/js or
index.html. Buildings in the playable frame are collision
solids; no interior of any kind is enterable in the shipped
build. The U-005 SRO+nightlife data review was never merged
(U-006, still gated). Likewise v1-native-block.js (the
Native Block content module) has no importers — only a
comment referencing it in v1-corners.js:473; the zone lives
through corners data, the module is dead.

## 5.5 Secrets

The game's secret content is exactly §1.4's ending plus its
asset folder (client/data/secret/: door-mark.svg,
secret_ending.wav, manifest.json) — all BUILT-UNWIRED with
it. No other hidden content was found: grep 'secret' across
main.js / v1.js / index.html returns nothing; no hidden
rooms, items, or triggers exist in the loop files.

## 5.6 The phone — the design's "mission fairy"

**ABSENT as a system.** The pitch's cell phone ("mission
fairy" — the thing that brings you missions) exists nowhere
as a mechanic: no phone drives, rings with, or delivers a
mission in any wired code. What 'phone' means in the shipped
game: (a) a dig reward in the jam layer — dig one up, sell
it to Mira for $10 (v1.js:85, 244-247); (b) a resale item in
v1-entities and the economy catalog ("Phone With Twelve
Cousins", $6/$10); (c) dead shadows of the real design —
the FAIRY PHONE mission data (§2.3) and the F19 Fairy Phone
secret chain (§1.4). Missions in the shipped game arrive by
walking to a person or pressing J — never by phone.

================================================================
6. IN THIS CLUSTER BUT NOT ON THE PRINCIPAL'S LIST
================================================================

Systems the design docs specify that the principal's audit
list (vehicles, dealing, combat, food/healing, missions,
money/drugs, minigames, storyline, art, sound, customization,
account creation) did not name — audited here because they
are story/mission/world systems:

- **The Notebook (Noter in-world, spec §5.5)** — the
  player's papers/notes/manuals/letters in one object.
  BUILT-UNWIRED: no notebook UI or object exists in the
  loop; its would-be contents render piecemeal (RAG in the
  menu overlay) or not at all (notes, letters).
- **Manuals in-world (spec §5.6)** — PARTIAL: the reader
  (systems/manuals.js) and the 109-section index exist and
  main.js exposes game.manuals / game.manualShelf, but no
  manual exists as a placed object in the world (no manual
  at the trike shop, none at the depot); the spec's rule
  "no organelle ships in-game without its manual placed"
  is unmet as placement.
- **Zines and placed artefacts (spec §5.7)** — ABSENT:
  grep 'zine|artefact' across client/js + client/data finds
  nothing (the one 'artifact' hit is a bottle-cap item
  joke in v1-economy.js). No placed, findable writing
  exists in the world.
- **The noticeboard / casework mysteries (RFC-001 §3.2)**
  — ABSENT: grep 'noticeboard' = nothing; the principal's
  investigative casework has no in-world posting or mystery
  surface.
- **Harm-reduction / service info at real locations
  (spec §5.8)** — ABSENT as content: grep 'harm' finds only
  'pharmacy' false positives. No service information is
  posted anywhere in the twin.
- **Dream stains (spec §4.2)** — PARTIAL: stain.js writes
  them on a dig (digSleeper); main.js never surfaces them
  (grep 'dream' in main.js: nothing) — the owner can never
  touch one to watch who dug them.
- **Phantom glimpses and invasions (spec §4.4)** — the
  invasion half is the dig itself (WIRED through sleep);
  glimpses of live players are Phase 3 netcode —
  BUILT-UNWIRED with §2.5's zone client.
- **Issue cadence / seasonal arcs (RFC-001 §4.3)** —
  DESIGN-ONLY: one static RAG issue (§1.5); no cadence
  machinery, no second block as a shipped episode (§5.2).
- **Sleep-spot choice as a decision (spec §3.6)** — WIRED
  in reduced form: 4 placed spots + where-you-lie, dealt
  outcomes per spot; the spec's wider ladder (locker room /
  trike cab as best spots) is not placed.
- **Faction audiences as scenes (spec §3.2, T3)** — PARTIAL:
  they exist only as gated dialogue offers (§4.1), and
  their tier gates are unreachable while §1.2 stands.

================================================================
SUMMARY TABLE
================================================================

| System | Class |
|---|---|
| Authored story arc / acts / ending (design) | ABSENT (by design) |
| Tier ladder T0–T4 | PARTIAL — never proposed in the loop |
| Pitch win condition (rep 100 + $5,000) | ABSENT |
| Secret ending (v1-secret.js, Night Depot) | BUILT-UNWIRED |
| Fairy Phone chain as designed (F19/U-116+) | DESIGN-ONLY |
| RAG issue #1 + THE BOOKS | WIRED |
| RAG cadence / WO-109 first filed issue | ABSENT (one static issue) |
| Jam vignette (cast, rival, dog, IPO) | WIRED |
| Curated hauntings | WIRED ambience / PARTIAL story (replays unresolvable) |
| Jobs: errands + depot | WIRED |
| Jobs: trike shifts | PARTIAL — T1 gate unreachable (§1.2) |
| Quest log / objective tracking | ABSENT (jam one-liner only) |
| Soup courier mission | WIRED (jam layer, hardcoded) |
| FAIRY PHONE mission (data) | BUILT-UNWIRED (data never loaded) |
| VanCan delivery mission (U-107) | DESIGN-ONLY |
| Paper routes / commissions / crew jobs | ABSENT as job kinds |
| Day loop + 7AM dawn settlement | WIRED |
| Block-party night | BUILT-UNWIRED in loop (service LIVE) |
| Grandmothers | ABSENT (one soapstone word) |
| CPS | ABSENT (dead lines + unspawned sprite) |
| Diddlers / predators | ABSENT |
| Confrontation scene (insult/goof/stab) | DESIGN-ONLY (dead authored lines) |
| Factions ×4 respect machine | WIRED (systems) |
| Faction arcs / endings / audiences-as-scenes | ABSENT / PARTIAL |
| Pitch tribes rock/down/side | ABSENT (HUD labels only) |
| Named NPCs + routines (Dusty/June/Tina/Eli…) | WIRED |
| Exchange cast (Vic/Ana/Doyle/Park) | WIRED (scripted) / cognition client BUILT-UNWIRED |
| Spec §9.2 roster (seconds, shopkeepers, RAG desk…) | DESIGN-ONLY |
| Dialogue content volume | PARTIAL — 43 lines, 1 tree |
| 79 zones as living geography | WIRED |
| Zone-authored content | ABSENT (casts + prices only) |
| Episode: Gastown | BUILT-UNWIRED |
| Federation travel (client) | BUILT-UNWIRED (service LIVE) |
| Store / notes / papers / walls (clients) | BUILT-UNWIRED (services LIVE) |
| SRO interiors + rotations | BUILT-UNWIRED |
| Secrets beyond the ending | ABSENT (searched) |
| Phone / mission fairy | ABSENT as a system |
| Notebook (Noter) | BUILT-UNWIRED |
| Manuals in-world | PARTIAL (reader yes, placement no) |
| Zines / placed artefacts | ABSENT |
| Noticeboard / casework mysteries | ABSENT |
| Harm-reduction postings | ABSENT |
| Dream stains | PARTIAL (written, never surfaced) |

— End of cluster audit. Method note: every ABSENT above is a
grep over client/js + client/data (terms named in each
section), not an impression; every BUILT-UNWIRED is an
importer count of zero outside the module itself and
credits.js's dial door.
