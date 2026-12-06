# CRIME-SIM SYSTEMS — the genre canon vs SkidZ

Date: 2026-11-23. Research deliverable (read-only; no code).

**Question:** what systems does an epic top-down crime sim have,
which of them does SkidZ have, and what is the smallest
SkidZ-shaped version of each one it lacks?

**Genre sources:** GTA 1 (DMA, 1997) and GTA 2 (1999) — payphone
dispatch, score-as-money, multiplier, wanted heads with SWAT /
special agents / military escalation, respray shops, bribes,
Kill Frenzies, and GTA 2's opposed gang-respect meters gating
green/yellow/red phone jobs. Hotline Miami (Dennaton, 2012) —
one-hit lethality both ways, improvised weapon pickups, door
knockdowns, executions, combo/style scoring with letter grades,
animal masks as run-modifying loadout, score-unlocked weapons.
Intravenous (Explosive Squat, 2021) — light-level visibility,
per-step noise, guards who investigate sounds, find bodies and
raise alarms, notice broken lights and open doors, take cover,
use flashlights, radio reports; body dragging; loadout weight
as a noise/speed tradeoff. Party Hard (Pinokl, 2015) — witness
reporting (see a kill or a body → run to a phone → cops),
suspect flag with a timer, body hiding in containers,
environmental traps (poisoned drinks, rigged speakers, fires),
escalating police response, bouncers as a non-panicking enemy
class. Serial Cleaner(s) (Draw Distance, 2017/2022) — the
inverse verb: evidence and body removal under patrol vision
cones, noise visualised as a radius, blood as a persistent
trace that must be cleaned. Monaco (Pocketwatch, 2013) — heist
classes as tool-keys (Locksmith, Hacker, Lookout, Cleaner,
Mole, Gentleman/disguise, Pickpocket), fog-of-war blueprints,
guard awareness states (oblivious / suspicious / aggressive),
civilians who run to warn guards, getaway as a scored phase,
dynamic layered score. The Escapists (Mouldy Toof, 2015) —
mandatory daily routines as schedule pressure, an "opinion"
meter per NPC (high opinion = they fight for you, low = they
snitch), contraband + desk searches, a heat meter, favours as
the quest unit, crafting from junk, stat growth through
routine activities. Streets of Rogue (Dabrowski, 2019) — NPC
factions, routines, loyalties and grudges in a living city;
missions with no prescribed method (steal / kill / rescue /
destroy, solved by combat, stealth, hacking, disguise, social
manipulation or recruited allies); traits/classes that rewrite
the rules per run; meta-unlocks across permadeath.

**SkidZ sources:** DESIGN-SPEC-2026-11-22 (the pitch as
specified: GTA 2 respect + Dark Souls haunting + RotMG
permadeath-that-pays + Vampire Survivors nightly escalation)
and the GAP AUDIT of 2026-11-23 (register +
docs/GAP-AUDIT-ECONOMY/BODY/STORY/SHELL.md), whose
classifications — WIRED / BUILT-UNWIRED / PARTIAL /
DESIGN-ONLY / ABSENT — are cited per row as [cluster §n].

**SkidZ shape, for every "smallest version" below:** one
organelle module with a dial registry (values are config,
never buried constants; the registry sheets through the
credits door); CHANCE DOCTRINE — chance is input dealt
face-up before the player commits, outcomes emerge from the
simulation, leftover randomness is dealt from finite bags
without replacement, shown numbers are true numbers, and
every loss is traceable to a named cause; money and status
move only as governor receipts; offline/local play is never
degraded (RFC-001 C3).

================================================================
A. CRIME, HEAT & THE LAW
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| Wanted / heat ladder with escalating response tiers | GTA 1/2 heads → squads, roadblocks, SWAT, agents, military | ESSENTIAL | PARTIAL — LAW-meter patrol pressure is wired (speed/suspicion/aggro dials), arrest is a flat $15 + teleport; no tiers, no escalation ladder [ECONOMY §5] | Heat as a dealt state, not a roll: suspicion points accrue from *witnessed* acts (see next row), decay on a dialled clock; 3 bands on the existing LAW dials — lean / hunt / sweep — each band only changes patrol speed, radius and the arrest price. No new numbers invented: reuse lawBands. |
| Witness & reporting (a crime counts when seen; a witness must reach a phone/person to report) | Party Hard (see kill/body → run to phone → suspect flag); Monaco civilians warn guards; GTA witnessed offences | ESSENTIAL — it is what makes crime *social* stealth | ABSENT — suspicion has exactly one source, the rival argument (+35); dealing, selling, painting raise nothing [ECONOMY §5] | A `witness` organelle: NPCs already dealt by the spawner gain a `saw` record when a flagged act happens inside their facing cone during its tick; a witness walks to the nearest dealt phone/booth or LAW body; if they arrive, suspicion lands as a governor-visible event with the cause named ("Marla saw the sale, reached the phone"). Interrupting the walk is the counterplay. All geometry, no dice. |
| Police pursuit AI (chase, intercept, roadblocks) | GTA 1/2 car chases; Party Hard officers who chase and arrest | ESSENTIAL for a driving crime game; garnish at SkidZ's walking scale | PARTIAL — patrols lean via patrolPressure; no pursuit state, no chase [ECONOMY §5] | Patrols gain two states on the existing blend (patrol → pursue while the player is inside the aggro radius and heat band ≥ hunt). No vehicles needed: foot pursuit at patrolSpeedScale. Roadblocks stay out — wrong scale for the DTES box. |
| Heat relief: evade, lay low, respray, bribe | GTA respray + bribes + get-out-of-jail cards; Party Hard outrun-the-cop timer | ESSENTIAL (a ladder with no way down is a timer, not a system) | ABSENT — nothing lowers suspicion except time via the rival's own decay path; no bribe, no disguise [ECONOMY §5] | Three dealt reliefs, all dialled: break line-of-sight for the dialled seconds → suspicion drains (emerges from the witness sim); pay a "processing fee" at arrest (already the jam price) that zeroes the *current* band; sleep the night → dawn settlement clears street heat but never faction memory. |
| Confiscation on arrest (the law takes specific things) | GTA jail strips weapons/armour/multiplier; Escapists contraband seizure | ESSENTIAL to the pitch (cops take cash/food/defense/rizz/aura, ignore weapons) | ABSENT as designed — arrest takes a flat fee only; the pitch's confiscation list is unbuilt and rizz/aura don't exist [ECONOMY §5, BODY §3] | On arrest, the governor folds a `confiscation` transition listing what was taken from the character's *carried* state (cash on hand, food, product) — locker and account untouched (§3.7 principle). The list is printed to the player verbatim. Weapons stay ignored, per the pitch: carrying one is its own trap, not the law's business. |
| Evidence & bodies (corpses and traces persist and incriminate) | Serial Cleaner (blood must be cleaned, bodies disposed); Intravenous (found bodies → alarm); Party Hard (bodies trigger calls) | ESSENTIAL for the haunting game — SkidZ already persists *deaths*; the missing half is the *living* scene | PARTIAL — stains/ghosts persist forever (WIRED, the game's signature), but a fresh body in the living world has no consequence; nobody finds anything [STORY §7, ECONOMY §5] | The witness organelle reads bodies too: a dealt NPC who crosses a fresh body reacts (flee / report / dig, by faction) — the same reaction table as witnessed acts. No cleanup verb needed at v1; the consequence *is* the system. (A Serial-Cleaner-style paid cleanup job is a Wave-3 garnish, see §H.) |

================================================================
B. FACTIONS, TERRITORY & REPUTATION
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| Opposed faction respect (work for one, anger its rival; respect gates jobs and turf safety) | GTA 2 (the genre's founding version: green/yellow/red phones by respect; rivals shoot on sight) | ESSENTIAL — it is literally SkidZ's spec pillar | WIRED as a machine (governor meters, opposed-pair transitions, price bands, audiences) — but almost nothing in the loop *moves* it: the dealing action and the burn have zero callers [ECONOMY §1, STORY §6] | No new system: callers. Dealing (Wave-2 #1) fires the existing 'dealing' action; painting fires a LAW-attention action per spec §5.4; the burn transition fires from the bag check. The machine is proven; it starves for verbs. |
| Reputation as persistent meta-currency (survives death, buys status) | RotMG fame; GTA 2 respect as career; Escapists opinion | ESSENTIAL | WIRED — rep folds from the account chain, persists across deaths, gates the ladder [STORY §1] | — |
| Status ladder / career tiers with unlocks | GTA score targets; Escapists job tiers; spec §3.2 | ESSENTIAL | BUILT-UNWIRED at the last inch — governor verifies promotion from receipts, but requestPromotion has zero call sites; tier frozen at T0 [STORY §1] | One call site: at dawn settlement, if the fold meets the next tier's three conditions, the settlement proposes the promotion (it already proposes everything else). Plus the HUD line already draws tier — a promotion gets a dawn headline. That is the whole unit. |
| Territory / turf (places belong to factions; presence changes prices, safety, casts) | GTA 2 gang districts; Streets of Rogue faction areas | ESSENTIAL at zone scale for SkidZ (79 zones already exist — 6 authored + 73 derived, re-measured 2026-12-06, `receipts/A3-ZONE-COVERAGE-2026-12-06.md`) | PARTIAL — zones are WIRED geography with per-zone faction presence derived (U-027) and merch pricing already composes from it; no authored content, no turf *change* [STORY §7, ECONOMY §3] | Turf drift: a zone's presence record gains one dealt input — the player's own settled acts there (deals, burns, walls, papers stocked) shift the standing derivation by dialled steps at dawn. Nothing rolls; the block remembers what the receipts say. |
| Per-NPC opinion / grudge (individuals remember you) | Escapists opinion (fight for you / snitch); Streets of Rogue grudges & loyalties | GARNISH-plus — cheap, high story yield | PARTIAL — trust.js remembers *burns* forever (account-level); named NPCs have routines but no per-person memory of the player [STORY §6] | Extend the burn-note pattern: an NPC-keyed note list on the account (dealt a fake → named grudge; fed/helped → named debt), read by dialogue's existing faction-band resolver as a person-band. Data, not AI. |

================================================================
C. MISSIONS & STRUCTURE
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| Mission dispatch (jobs find you: payphones, contacts, boards) | GTA 1/2 payphones + pagers; Serial Cleaner phone calls; Hotline Miami answering machine | ESSENTIAL | PARTIAL — the J-key rotation (errand → depot → trike) is WIRED; the pitch's phone/"mission fairy" is ABSENT as a system; v1-missions.json (incl. a 3-call Fairy Phone chain) is never loaded [STORY §5, BODY §5] | Load the data file that already exists: missions become records dealt from v1-missions.json by tier/zone, offered at dealt phone points (the twin has real phone booths in its place data) and tracked in the journal. The J rotation stays as the T0 board. |
| Mission grammar (varied verbs: deliver, escort, steal, kill, tail, race, frenzy) | GTA job variety + Kill Frenzies; Streets of Rogue objective types with no prescribed method | ESSENTIAL (variety), the *no-prescribed-method* part is garnish at v1 | PARTIAL — errands, depot runs, trike shifts, soup courier exist; paper routes / commissions / crew jobs are names in unlock lists only [STORY §5] | Promote the unlock names to records in the same mission data: paper route = a dealt sequence of boxes (the press system already knows boxes); commission = a wall + a patron (walls system exists); crew job = an errand with dealt NPC company. One grammar (go / carry / return), three skins, all from existing organelles. |
| Quest log / journal (objectives tracked and readable) | Escapists favour list; Monaco level objectives; every RPG | ESSENTIAL (a mission you can't re-read is a rumour) | ABSENT as a surface — one-line jam HUD text only; J is even double-bound (jobs in main.js, journal in ui.js) [STORY §5, SHELL §5] | The journal surface exists (ui.js binds it) — feed it the mission records from the dispatch unit above and un-double-bind the key. Text only; no new art. |
| Fail states & partial credit (a job can go wrong and still end) | GTA missions fail and the world continues; Monaco clean-out % | GARNISH | PARTIAL — depot review holds exist (a real fail-ish state); most jobs are binary [ECONOMY §2] | Per-mission `wentWrong` outcomes written into the existing receipt shape (delivered late / delivered light / burned the buyer) with dialled pay fractions — outcomes from the sim (time, weight, witness), never a fail roll. |
| Timed challenge / frenzy mode | GTA Kill Frenzy; Hotline letter-grade replay | GARNISH | ABSENT | Skip for Wave 2. The block party night (BUILT-UNWIRED, service live) is SkidZ's native frenzy — wire it before inventing another. |
| Authored story arc & ending | Hotline/Monaco campaigns; spec's own secret ending | ESSENTIAL for "epic"; the *arc* can be thin if the ending lands | ABSENT as arc; the one authored ending (v1-secret.js "The Night Depot") is complete and has zero importers; the pitch's win condition exists nowhere [STORY §2, §3] | Import v1-secret.js (a wire, not a write) behind its own gates, and let the ladder's T4 + the pitch's numbers (rep + cash at 7AM, as dials) propose the `win` the shell already has a state for. Story *volume* is a writing wave, not a systems wave. |
| Daily routine / schedule pressure (the world expects you somewhere) | The Escapists (roll calls, meals, jobs — absence is noticed) | GARNISH for SkidZ — its clock pressure is the night, not a timetable | PARTIAL — day cycle + dawn settlement WIRED; hazard curve (Night Presses In) built exactly per spec and nearly unconsumed [BODY §6] | Consume the hazard curve: one reader in the loop (spawner density + patrol blend already accept dials) so 3 AM *feels* different before any new content is written. |

================================================================
D. VEHICLES & MOVEMENT
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| Drivable/stealable vehicles with per-vehicle handling | GTA 1/2 (dozens of vehicles, bus ≠ sports car); the genre's namesake verb | ESSENTIAL to the genre; at SkidZ's scale the *ride* roster is its form | PARTIAL — U-046 roster (14 rides, wheelchair 0.5 → BMX 12 m/s) is data + a mount seam; U-047 physics ABSENT, no consumer of ride stats; the jam bicycle is WIRED at a flat speed unrelated to the roster [BODY §4] | U-047 as chartered: Player.update consumes the mounted ride's dealt stats (top speed, accel) through the existing seam; dismount anywhere; a ride left somewhere stays there (world record, like a stain). No theft system needed — rides are found, not owned. |
| Traffic & vehicle ecosystem (the city drives itself) | GTA traffic; SkidZ's own twin brief | ESSENTIAL for a living twin | WIRED — live/sim GTFS-RT vehicles move, collide, and can kill (bus hit 24) [BODY §2] | — |
| Public transit as a player system (wait, board, ride, alight) | GTA trains; SkidZ spec §2.5 (locked: rideable) | ESSENTIAL to the pitch (real schedules are the twin's promise) | WIRED end-to-end (boarding model, sim or live feed); fare ABSENT (U-065) [BODY §4] | The fare is a dial + one governor spend at boarding, refused honestly when broke — the spend transition already exists (WO-105's close). Half a unit. |
| Vehicle services (respray, repair, garages/storage) | GTA respray shops & garages | GARNISH at walking scale | ABSENT | Skip. If rides get heat later, a dealt "stash spot" per zone reuses the sleep-spot ladder's shape. Not Wave 2. |
| Getaway / escape phase as scored play | Monaco's van; GTA mission-end drives | GARNISH | ABSENT (arrest is a teleport) | The pursuit states in §A give escape a verb (break line-of-sight) without a phase. Skip as a separate system. |

================================================================
E. COMBAT & WEAPONS
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| A player attack verb (melee) | Every exemplar; Hotline's improvised arsenal; GTA fists | ESSENTIAL — a crime sim where you cannot hit anyone is a walking sim with debts | ABSENT — no attack verb exists ("You swing at the atmosphere. The atmosphere wins on points."); no weapons anywhere [ECONOMY §4] | One verb: swing. It reads the faced body, deals the jam rival's own numbers (10 dmg class) through the damage path that already exists, and — critically — it is a *flagged act* for the witness organelle, so violence has the genre's price. Weapons as pickups stay Wave 3; fists first, because the systems around the verb matter more than the verb. |
| Weapon pickups & ammo economy (weapons are found, dropped, finite) | Hotline (start unarmed, take theirs); GTA crates | GARNISH at v1 (the pitch makes weapons a trap, not a power fantasy) | ABSENT — the word survives in one unreferenced dialogue line [ECONOMY §4] | Later: dealt ground pickups from the finite-bag discipline (what's on the block tonight is dealt at dawn), carried weapon raises witness suspicion dial — the pitch's trap, mechanised. |
| Lethality model & executions (one-hit stakes, finishers) | Hotline one-hit both ways + ground executions | GARNISH — SkidZ's stakes come from permadeath, not twitch lethality | PARTIAL — damage numbers are small and survivable; deaths come from accumulation and the night [BODY §2] | Skip executions. Keep SkidZ's attrition lethality; it fits survival. |
| Enemy combat AI (cover, flanking, panic, backup) | Intravenous (cover, flashlights, radio, no infinite respawns) | GARNISH at SkidZ's scale; ONE aggressive NPC exists today | PARTIAL — the rival argues and damages; LAW blends patrol behaviour; nobody takes cover or calls anyone [ECONOMY §4, BODY §2] | The radio *is* the witness walk (§A): a LAW body that sees a flagged act walks the report in. Cover/flanking skip — wrong game feel for the block. |
| Non-lethal options (knockout, chloroform, talk-down) | Monaco Cleaner; Intravenous KO (louder than a kill, leaves a body that breathes) | GARNISH-plus — the pitch's social stealth wants a non-murder button | PARTIAL — dialogue trees exist (1 tree, 43 lines); no KO [STORY §6] | The insult/confrontation table already authored (8 lines, dead) becomes the talk path into the one tree's shape: pick the wrong line, get stabbed (the pitch's rule) — violence as a *dialogue outcome*, traceable to the line you chose. |

================================================================
F. STEALTH & PERCEPTION
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| Vision cones & awareness states (unaware → suspicious → alerted) | Monaco guard states; Serial Cleaner visible cones; Intravenous investigation | ESSENTIAL — stealth without readable perception is guessing | ABSENT as a player-facing system — stealth.js is a one-line stub; patrol pressure exists but no NPC *perceives* anything [ECONOMY §4, §5] | Perception = the witness organelle's cone test (§A) plus three named states on dealt NPCs, drawn with the existing faction glyphs (never colour-only, per WO-X04). The states are computed from dealt inputs (distance, facing, light band, act flags) — a pure function, testable headless like everything else here. |
| Light & shadow (visibility is a place, not a stat) | Intravenous (shoot out lights, own the dark); spec §9.4 ("it is dark when it is dark") | ESSENTIAL for a night game — and SkidZ's night currently doesn't exist visually | ABSENT — no darkness/tint anywhere in the draw path; 3 AM renders at noon brightness [SHELL §1] | U-088 as chartered: a darkness overlay from the day cycle's own clock (one draw pass, dialled depth), and the perception function's light band reads the same value the player sees. No placed lamps at v1 — the *hour* is the light. |
| Noise (actions have radii; the world investigates sound) | Intravenous per-step noise; Serial Cleaner noise radius visualised; Party Hard commotion | ESSENTIAL alongside vision | ABSENT — suspicion's only source is a scripted argument [ECONOMY §5] | Noise joins the witness record as a second sense: dealt radii per act class (dealt bag crinkle small, a fall large, a bus largest) as dials; an NPC inside the radius turns/investigates. Radii are shown true when the act is chosen (chance doctrine: input face-up). |
| Disguise & social stealth (belonging is a mechanic) | Monaco Gentleman; Escapists guard uniform; Hotline masks | ESSENTIAL to the *pitch* (social stealth, no correct answer) over the genre | PARTIAL — dialogue register/faction styling is WIRED and deep; no disguise item, no belonging check [STORY §6] | The outfit the store already renders becomes the disguise: wearing a faction-coded outfit shifts that faction's perception band by a dialled step. One read in the perception function; the cosmetics pipeline finally does mechanical work. |
| Body management (move, hide, clean) | Intravenous dragging; Party Hard dumpsters; Serial Cleaner the whole game | GARNISH for SkidZ (its bodies are *content* — stains — not chores) | PARTIAL — sleepers can be dug (against the player); the player has no body verb [BODY §5] | Skip the chore; the witness-reaction table (§A) is the system. A "move a sleeper" verb is Wave 3 flavour. |
| Breaching & alternate routes (locks, vents, shortcuts) | Intravenous lockpicks/breakers; Monaco Mole; Escapists tunnels | GARNISH | PARTIAL — SRO interiors exist BUILT-UNWIRED (v1-sros.js, zero importers); alleys/routes exist as geography [STORY §7] | Import the SRO module (a wire) when interiors get content; lockpicking (U-092) stays ABSENT until a door needs picking. Not Wave 2. |

================================================================
G. NPC ECOLOGY & EMERGENCE
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| NPC routines & schedules (the city does its day without you) | Streets of Rogue routines; Escapists timetable; GTA ambient crowds | ESSENTIAL | WIRED — dealt casts per zone/hour, named NPC routines (Dusty, June, Tina, Eli), weather overrides, census-proven (486 bodies at 21:00) [STORY §6] | — |
| Reactive bystanders (flee, watch, report, intervene) | Party Hard witnesses; Monaco civilians; Streets of Rogue grudges | ESSENTIAL — this is the witness system wearing its other hat | ABSENT beyond the rival and patrol blends [ECONOMY §5] | Same organelle as §A/F: one reaction table keyed by faction + state (flee / report / dig / watch), dealt per NPC. Build once, three sections of this table close. |
| Emergent events (the city generates incidents: fights, deals, accidents) | GTA gang-vs-police fights; Streets of Rogue chaos; Party Hard arriving services | ESSENTIAL for "the city runs without you" (GTA 2's praised trait) | PARTIAL — service vehicles respond to the player; block party is BUILT-UNWIRED; no NPC-vs-NPC incidents [STORY §5] | A dawn-dealt *incident bag* per zone (finite, no replacement): tonight's incidents (an argument at a dealt corner, a deal gone loud, a grandmother wave at a dealt hour) are placed face-up in the night report's terms — the player learns the block's weather by living it. The pitch's waves (grandmothers / CPS / diddlers) live here as dealt incident classes with casts, not scripts. |
| Ambient services (ambulance, fire, tow — the city responds to damage) | Party Hard paramedics/fire/FBI by cause; GTA ambulances | GARNISH | WIRED — ambulance/fire respond, treat, and bill honestly (post-S4, never across a death) [BODY §1] | — |
| Crowd & population simulation at scale | Streets of Rogue districts; GTA peds | ESSENTIAL | WIRED — 79 zones, derived casts, wrong-kind sweeps at zero violations [STORY §7] | — |

================================================================
H. ECONOMY, SURVIVAL & STUFF
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| The dealing verb (buy low, hold, sell to buyers; quality is information) | The pitch itself; GTA's drug-trade descendants; Escapists contraband trade | ESSENTIAL — the core verb of this game | ABSENT — the jam engine is orphaned and internally incomplete (bagChecker never implemented); no supply path (dealers' askItem unconsumed, stalls stock nothing); fentanyl has zero hits in the codebase [ECONOMY §1, §3] | Complete the engine that exists: wire systems/economy.js into the encounter runner, implement bagChecker under the chance doctrine (§I below), consume askItem as the supply side, stock two wares at dealt stalls. Side/down/rock as dealt inventory with *physical* tells. The burn transition and the 'dealing' faction action already wait for this caller. |
| The bag check (weigh/judge the product; the tell is physical) | The pitch's signature minigame; Serial Cleaner's inspection eye; every drug story ever told | ESSENTIAL — it is the pitch in one gesture | DESIGN-ONLY — never specified, never built; the code's "bag check" is a phone price quote [BODY §5, ECONOMY §1] | A dealt hand: the bag's true weight is a number, shown true; the tell is a *property* (parmesan cuts change texture/colour/readout shape — a dealt visual property, not a percentage). The player commits (take / refuse / call it) with the inputs face-up. A wrong take is traceable: the night report names the bag, the tell, the choice. Hot shot only on down and rock, never side — as a dealt composition rule in the supply bag, stated in the manual, not a roll. |
| Money sources & sinks (a loop, not a faucet) | GTA score=money spent on resprays; Escapists jobs + contraband prices | ESSENTIAL | WIRED but fragmented — three purses (governor / jam / encounter) never reconcile; HUD shows two, unexplained [ECONOMY §2, SHELL §5] | One purse: route the jam pool's earn/spend through governor transitions at the existing call sites (the DAWN-LIVE facade pattern proves the composition), then the HUD's two numbers become one number with a name. Sinks already exist (print costs, fares, fees) once they share the pool. |
| Shops & services (food, healing, gear from named places) | GTA Pay'n'Spray/Ammu-Nation; Escapists inmate sellers; 907 real DTES places in the twin | ESSENTIAL | PARTIAL — healing WIRED (pharmacy, ambulance); food places (201 of them) return their address as dialogue; only pharmacy + convenience have mechanics [BODY §1] | The place-interaction table gains the food row: dealt places of kind food sell the food items (next row) at dialled prices through the encounter runner's existing buy path. Geography is already loaded; this is a table row and a ware list. |
| Food & consumables with effects (eating is a verb) | Escapists meals in routine; Streets of Rogue food items; survival canon | ESSENTIAL (hunger exists and starves you) | ABSENT as a verb — applyEat() has zero callers; the whole inventory is soup + coffee, neither with an effect [BODY §1] | Callers: an eat verb on carried food items, effects as dialled hunger/health deltas in the item records (soup, coffee first — they exist), applied through survival.js's own applyEat. Hunger lands on the HUD in the same unit (it is currently invisible). |
| Survival meters (hunger, cold, fatigue as pressures with teeth) | Escapists stats decay; Vampire Survivors escalation (spec pillar) | ESSENTIAL | PARTIAL — health/exhaustion/hunger/wet/cold are real systems; hunger/wet/cold are not on the HUD; sanity and phone battery are wallpaper (zero writers); rizz/aura ABSENT [BODY §3] | HUD surfacing for the three real hidden meters (one row, existing dial-driven layout). Sanity/battery: give them writers from dealt inputs (battery drains per phone use — the phone arrives with dispatch, §C) or cut them from the HUD honestly. Rizz/aura stay out until a system needs them — no wallpaper. |
| Safehouses & rest (a place that is yours; sleep as the save/sortie beat) | GTA safehouses; RotMG vault; Escapists cell | ESSENTIAL | WIRED in SkidZ's inverted form — sleep spots are a quality ladder (street → shelter → couch → lockup), the locker is the vault, dawn is the settlement [BODY §6] | — (The inversion is the design: safety is rented nightly, never owned. Genre-correct for this game.) |
| Crafting / item combination | Escapists (junk → tools); Streets of Rogue item combos | GARNISH | ABSENT — no crafting anywhere | Skip. SkidZ's making-verbs are publishing and painting, which exist. Crafting would dilute, not deepen. |
| Player-authored content as economy (your work circulates) | No direct canon — SkidZ's own invention (RFC-001 vanity press) | ESSENTIAL to *this* game (its thesis) | WIRED at the service layer (papers, walls, notes all live; distribution folds from the governor) and BUILT-UNWIRED in the loop (clients unimported) [STORY §7] | Import the three clients into the loop the way haunting was (S1 pattern): boxes stock, walls render, notes appear — each already has its offline label discipline. This is the vanity press becoming visible, and it is mostly wires. |

================================================================
I. META, PRESENTATION & MULTIPLAYER
================================================================

| System | Canon | Essential? | SkidZ today | Smallest SkidZ version |
|---|---|---|---|---|
| Permadeath with persistent account (death costs the character, not the career) | RotMG; Streets of Rogue meta-unlocks; spec §3.1 | ESSENTIAL | WIRED — character dies, account (rep, locker, cosmetics, papers) persists; tithe + archive proven live [STORY §1] | — |
| Account identity & recovery (the player can keep their account across devices) | Every live game; RotMG accounts | ESSENTIAL — silent permanent loss is the audit's #7 | ABSENT as a player path — identity is real (Ed25519, pinned server-side) but invisible; export/import called only by a test; no name, no sign-up surface [SHELL §4] | Surface what exists: a settings row showing the account's fingerprint + export/import of the identity record (the functions exist), with the honest label that the key *is* the account. No servers, no passwords — the estate's own shape. |
| Scoring / style grading (the game judges how you played) | Hotline letter grades; GTA multiplier; Monaco clean-out % | GARNISH-plus — SkidZ's receipts are a native score | PARTIAL — the dawn settlement is a full accounting (deals, digs, buffs, depot) but renders as bookkeeping, not judgement [STORY §5] | The night report gains the doctrine's own summary: what you were dealt, what you chose, what it cost — one screen, all true numbers. A grade would be a lie about a life; a *reckoning* is this game's form. Skip letters. |
| Character creation & customization (a face, a name, a look you chose) | GTA 1's eight criminals; Monaco classes; Escapists naming | ESSENTIAL as a front door (first five minutes) | ABSENT as choice — select.js is a stub, the name is hardcoded 'green', one fixed look; cosmetics exist server-side but render only on ghosts [SHELL §3] | Creation = name + outfit pick from the account's owned cosmetics (the catalogue and renderer exist) at first boot, stored on the account. Classes/traits skip — SkidZ's build is the ladder, earned in play. |
| Cosmetics as visible identity (your ghost advertises you) | Hotline masks; RotMG skins | ESSENTIAL to the haunting pitch | BUILT-UNWIRED — resolveCosmetics/drawCosmeticGhost proven, never imported by the loop; ghosts render with cause/tier skins only [SHELL §3] | One import + one call at the ghost draw site (Stream-2 territory): the fold already resolves; the renderer already draws. The character-slot SKU gets its consumer when creation (above) reads the same fold. |
| Death screen & cause (death is narrated, not just processed) | Hotline instant-restart honesty; Souls "YOU DIED" | ESSENTIAL (the haunting loop's hinge) | PARTIAL — no death screen (drawMenu has no 'dead' branch); the stain pointer does the work; every stain's cause is written 'dead', so ghost skins for bus/rain/cold/wet/dug are unreachable [SHELL §5, BODY §2] | Plumb the cause: the damage source that crossed zero writes its name into applyDeath's record (the sources are already distinct call sites), and drawMenu gains the 'dead' branch that shows it. Two small units; the skins unlock themselves. |
| Dynamic music & audio states (the score knows what is happening) | Monaco's layered piano; Intravenous alert-state OST; Hotline's soundtrack as identity; GTA radio | ESSENTIAL (audio is half of Hotline) | PARTIAL — audio.js WIRED via the jam layer (4 loops, 4 SFX, 39 MB voice library, clock/suspicion track switching); title track uncalled, mute unpersisted, the integrated population mute, no ambience, spatial/stem design DESIGN-ONLY [SHELL §2] | Wire the population into the existing SFX set (footstep/voice classes already ship), persist the mute, and let the suspicion band (§A) pick the track the jam layer already switches by clock. Radio-in-rides is garnish: one loop on the trike, Wave 3. |
| Asynchronous multiplayer (other players haunt, not invade) | Dark Souls stains/messages/phantoms — spec pillar #1 | ESSENTIAL — it is the game's namesake idea | WIRED — stains publish/fetch, ghosts replay, notes are live, party mode is live at the service layer (loop import pending, §H) [STORY §5, §7] | — for haunting. Party/zone presence in the loop is the remaining wire (zone-net's only importer is credits.js). |
| Synchronous co-op (heist crews) | Monaco 1–4 players; Streets of Rogue 4-player | GARNISH for SkidZ — loneliness is the design ("single player fleshed out; multiplayer as haunting") | ABSENT by design | Skip, on the record: the pitch chose haunting over crews. Federation travel (WIRED at service layer) is the multiplayer growth path. |
| Settings, save UX & onboarding (the front door) | Escapists' F1 honesty problem is the cautionary tale | ESSENTIAL | PARTIAL — saving is total but silent and single-slot; onboarding is one prompt line; no settings surface (text-scale API has zero callers); the title screen doesn't carry the game's name [SHELL §5] | A front-door unit: title with the game's name, a save indicator on the dawn settlement (it already happens there), the text-scale + mute settings surfaced in the existing UI dial layout, and a first-night prompt chain that teaches eat/deal/sleep by dealing a gentle first night. |

================================================================
J. WAVE-2 CANDIDATES — ranked by (fun × closeness to the pitch)
================================================================

Scoring is judgement, stated so it can be argued with: fun =
how much play the unit creates per hour of building; pitch =
distance from the Nov 21 pitch's own words (side/down/rock,
trust the bag, the block at night, king dealer by dawn).

1. **The dealing verb + the bag check** (§H). The pitch itself.
   Completing an orphaned engine, not inventing one: wire
   systems/economy.js, implement bagChecker with physical
   tells and true weights, consume the dealers' askItem as
   supply, stock the wares. The burn, the 'dealing' faction
   action, the T2 unlock and half the dialogue bank are all
   already built *waiting for this caller*. Nothing else on
   this list is close.
2. **The promotion wire** (§B). One call site at dawn
   settlement. Near-zero build, and it unfreezes trike,
   dealing gates, audiences, sleep spots — the entire ladder
   the governor already verifies. Ranked #2 on fun only
   because #1 is the game; in dependency order it ships
   first, in the same wave.
3. **Witnesses & the reaction table** (§A/§F/§G — one
   organelle, three sections). Crimes become social: Marla
   sees the sale and walks to the phone. This is what turns
   dealing from a menu into the pitch's street-cred game
   (polite and impolite both wrong — now with consequences),
   feeds heat something real, and gives LAW a verb. Dealt
   geometry, no dice.
4. **Eat, and show the meters** (§H). applyEat gets callers,
   soup and coffee get effects, food places get their table
   row, hunger goes on the HUD. Survival pressure you can
   *answer* is the difference between a meter and a game.
5. **Night itself: darkness + the hazard curve consumed**
   (§F/§C). One draw pass from the existing clock; one reader
   for the curve that already exists. 3 AM becomes a place.
   Prerequisite-feeling for everything nocturnal the pitch
   promises (waves, digs, the 4 AM peak).
6. **Death causes + the death screen** (§I). Plumb the
   killing system's name into the stain; drawMenu learns
   'dead'. The haunting — the game's signature — starts
   telling the truth about how everyone died, and the ghost
   skins already painted for those causes finally appear.
7. **The pitch's waves as dealt incidents** (§G). Grandmothers,
   CPS, diddlers — as dawn-dealt incident classes in the
   zone bag, with casts from the existing spawner, not as
   scripts. The pitch's most quoted sentence becomes a
   system, and the night report names what was dealt.
8. **Rides physics (U-047)** (§D). The roster is data waiting
   for its consumer; the wheelchair-to-BMX spread is
   inherently funny and the trike job gains a vehicle.
   Ranked below the night work because the block is walkable
   by design — rides are joy, not spine.
9. **The front-door pack** (§I): identity export/import
   surfaced, creation (name + owned outfit), the game's name
   on its title screen, cosmetics on ghosts. Four small
   wires, one theme: the player exists. Ranked by fun it
   trails; ranked by *loss prevented* (audit #7) it is
   arguably #3 — flagged here so the principal can promote
   it knowingly.
10. **The press made visible** (§H): papers/walls/notes
    clients imported into the loop. The vanity-press thesis
    on screen at last. Deep, already built — and correctly
    last in this wave, because a press about a block where
    you cannot yet deal is a newspaper with no news.

**Deliberately not candidates:** crafting (dilutes), weapon
pickups & executions (the pitch makes weapons a trap;
Wave 3 at earliest), synchronous co-op (refused by the
design, on the record), vehicle services/garages (wrong
scale), a letter-grade score (a grade would be a lie about
a life; the reckoning is the form).

================================================================
Sources
================================================================

Genre: GTA 1/2 retrospectives and system summaries (PC Gamer
news archive; GTA wiki gameplay summaries; The Register's
1997 retrospective); Hotline Miami (Wikipedia gameplay;
GAMES.GG mechanics summary); Intravenous (MobyGames official
description; Explosive Squat Games; Steam community reviews
of Intravenous 2 on silencer volume, body noise, guard
memory); Party Hard (Wikipedia gameplay; MobyGames
description); Serial Cleaners (NME; GamingTrend review) and
Serial Cleaner (TapTap overview; Gamereactor review);
Monaco (Giant Bomb wiki class table; Shacknews dev
interview with Andy Schatz; Game Informer preview);
The Escapists (Wikipedia gameplay; GameSpot review;
LaunchBox database); Streets of Rogue (Steam store page;
TouchArcade dev writing by Matt Dabrowski; El Amigos
edition systems summary).
SkidZ: ~/workspace/skidz/DESIGN-SPEC-2026-11-22.md;
docs/GAP-AUDIT-2026-11-23.md and its four cluster reports
(docs/GAP-AUDIT-ECONOMY.md, docs/GAP-AUDIT-BODY.md,
docs/GAP-AUDIT-STORY.md, docs/GAP-AUDIT-SHELL.md);
docs/CHANCE-DOCTRINE.md for the dealt-not-rolled rules every
"smallest version" above obeys.
