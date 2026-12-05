# Receipt — CLOSURE LANE C: FOOD, POWERUPS, DEATH

The gap register's indictment for this cluster
(docs/GAP-AUDIT-BODY.md §1/§2/§3/§6.1): you cannot eat; food
has no effects; death has no causes; state.downed is never
set; sanity is wallpaper; the Night Presses In is read by
nothing. All four units landed. Files owned and touched:
client/js/survival.js, client/js/v1-economy.js,
client/js/systems/effects.js (NEW), client/js/stain.js
(cause plumbing only). No other lane's file was edited.

## Unit 1 — FOOD GOING

- **The EAT/USE verb exists**: `useItem(fx, survival, vitals,
  itemId)` in systems/effects.js folds one held item into the
  body through survival.applyEat() (its first real caller) and
  returns a receipt naming every clamped delta. It is
  purse-blind: an itemId held from a vendor encounter
  (economy pool), a convenience till, or Mira (jam pool) eats
  identically — proven for all three paths in
  tools/food_effects_test.mjs.
- **Food is real in the catalog** (v1-economy.js): soup's
  description no longer says "do not eat the merchandise"
  (category handoff → consumable); NEW meal ($8), snack ($2),
  energy_drink ($5). Effects are DATA in effects.js
  ITEM_EFFECTS: soup hunger +35 / cold −20 / wet −10 /
  health +2; meal +70/+6; snack +15; coffee and the rest in
  Unit 2.
- **Food places have mechanics**: `createFoodLine(places,
  dayKey)` (effects.js) — every food/services/pub/convenience
  place deals a finite number of meals per day, dealt
  deterministically from (dayKey, place) by FNV-1a — same day,
  same place, same line; serving is without replacement;
  services + named food banks serve FREE, zone id carried on
  every menu/serve record (zone-flavoured). Pharmacy runs no
  line. Proven in the suite incl. line exhaustion.
- **HOST HOOKUP SPEC (v1-entities.js, its owner's lane)**:
  in interactPlace, for kinds food/services/pub/civic with a
  line from createFoodLine(DTES places with zoneId, dayKey):
  free lines grant Economy.addItem('meal', 1, 'food-line',
  place.id); kitchens sell at the catalog price via
  Economy.buy. Pharmacy keeps its heal and ADDS: free
  naloxone (Economy.addItem('naloxone', 1, 'pharmacy')) and
  the OPS place likewise ('ops'). Convenience already sells
  soup — its stock list gains snack + energy_drink at
  catalog prices.
- **HOST HOOKUP SPEC (main.js, its owner's lane)**: bind the
  use verb — on the interact key with a held consumable
  targeted (or a dedicated U key): const inv = Economy (or
  the jam inventory for jam-pool goods — consume from
  whichever pool holds it); Economy.removeItem(id,1,'eat')
  then useItem(game.effects, game.survival, Player.stats,
  id); print the receipt deltas via UI.showPrompt.
  game.effects = createEffectState() at boot beside
  game.survival; tickEffects(game.effects, dt) per step.
- **HUD SPEC (ui.js, Lane F)**: survival now exposes
  hunger/wet/cold/sanity on the state main.js already holds
  (game.survival). In drawHUD's stat flow add three items
  beside the existing bars, values read verbatim:
  `hunger: finite(game.survival.hunger)`,
  `wet: finite(game.survival.wet)`,
  `cold: finite(game.survival.cold)` — bar semantics:
  hunger is a FULLNESS bar (100 = fed, like sleep =
  restedness); wet/cold are LOAD bars (0 = dry/warm). Sanity
  already draws from stats.sanity — it has real writers now
  (Unit 4), no ui change needed for it.

## Unit 2 — POWERUPS / ITEM EFFECTS

systems/effects.js ITEM_EFFECTS covers every consumable in
the design, as data, all receipted through useItem():
- coffee: exhaustion −25 + `wired` buff 120 s.
- energy drink: exhaustion −40, sanity −2, wired 180 s.
- soup: warmth — wet −10 / cold −20 loads (Unit 1).
- weed (luxury): sanity +12, calm buff 300 s —
  priceCalmFactor() = 0.95 for NPC prices while calm, and
  exposure shaved ×0.9.
- acid (the design's rare invincibility): buff 240 s —
  hazard immunity in exposureFactor. Rarity is dealt by
  STOCK (catalog price $15, maxStack by the pool), never a
  roll at use.
- cigarettes: sanity +4, hunger −3.
- **The Night Presses In is consumed**: exposureFactor(
  survival, fx) = 1 + hazard × 1.5 (peak night 2.5×), acid
  zeroes the hazard contribution, calm shaves it; every
  factor returns its named sources. This is the exposure
  input sleep.js's dealt diggers and any detection system
  multiply by — exposure, never rolls (chance doctrine).

## Unit 3 — DEATH WITH CAUSES

- **stain.js plumbing**: DEATH_CAUSES closed vocabulary
  (bus, cold, starved, exhaustion, collapse, dug, rival, od,
  traffic, puddle, dead) + normalizeCause() with aliases
  (rain/wet/exposure → cold, starvation → starved,
  unknown → dead). stainStore.write normalizes on the way
  in; applyDeath's existing cause parameter now lands a
  real cause. ghostSkin gains 'od' → ashen and
  'starved'/'exhaustion' → thin; tools/death_causes_test
  proves bus/cold/od/starved through the real applyDeath
  path render flat/drip/ashen/thin — ≥3 distinct skins,
  reachable for player deaths at last.
- **survival names its harm**: updateSurvival tracks
  lastHarmCause (dominant cause of the latest damage tick:
  starved/cold/exhaustion/od) and damageByCause.od.
- **HOST HOOKUP SPEC (main.js — THE one line)**: in
  handleDeath, the applyDeath call's `cause: 'dead'` becomes
  `cause: game.lastDeathCause || survival.lastHarmCause || 'dead'`
  — where damage appliers set game.lastDeathCause from the
  killing system's name (map.js transit: 'bus'; v1-entities
  traffic: 'traffic', puddle: 'puddle', rival: 'rival').
  One line changed, one assignment per damage source.
- **state.downed is REAL**: effects.receiveDamage() is the
  lethal-damage door — a survivable lethal hit (cold,
  starved, rival, dug, od, traffic, puddle, exhaustion)
  leaves the body DOWNED at 1 HP with survival.downed set —
  the exact flag v1-entities updateMedical dispatches on —
  and a lethal hit while downed kills, naming the cause.
  A bus hit is NOT survivable (flat skin, not a treatment).
  HOST SPEC: v1.js/map.js damage appliers route lethal-band
  damage through receiveDamage(game.effects, game.survival,
  Player.stats, amount, cause) and call handleDeath only on
  its {dead:true} return.
- **OD exists**: takeCutProduct() (the dealing system's
  dealt cut contents — never a roll at use) starts
  survival's OD state: downed + a burn of 30/game-hour under
  cause 'od' for a 2-game-hour window; surviving the window
  clears it. **Naloxone** is a catalog item ($0 — free, as
  it is) and useItem('naloxone') reverses the OD and stands
  the body up; refused honestly when no OD stands. NPC
  administration is proximity + the dealt roster by
  construction of the host: HOST SPEC (v1-entities): an
  outreach body within interact range of a downed-OD player
  with the dawn roster's medic dealt in administers it —
  same useItem call, source named 'npc:<id>'.

## Unit 4 — METERS FINISHED

- **Sanity has writers** (survival.js SANITY_DELTAS +
  applySanity/witness): witnessing a dig −4, a death −10,
  an OD −6; being dug −8; using −2 (item deltas add their
  own); sleep drift by placement tier in updateSurvival
  (env.sleepTier: rough street/doorway/squat −2/game-hour,
  housed shelter/couch/lockup +3/game-hour). Every change
  is an event with its cause named. HOST SPEC (main.js):
  call witness(game.survival, 'witnessDig'|'witnessDeath')
  where the loop already observes digs and deaths at
  proximity, and pass sleepTier: placement.tier into the
  updateSurvival env in stepIntegration.
- Hunger/wet/cold exposed for the HUD (Unit 1 spec).
- **Phone battery writer — SPEC ONLY (the phone system's
  lane)**: battery drains on phone USE, not on time: each
  Fairy Phone call / phone-menu open costs a dealt amount
  from the phone dial (suggested: 4 per call, 1 per menu
  open, charge restores 25 at any pharmacy/convenience for
  $1); at 0 the phone verbs refuse with 'phone-dead'. The
  writer belongs with v1-secret.js's wiring, not here.

## Gates

- survival_test: OK (26/26 class — full suite pass).
- economy_core_test: 67/67. stain_test: 38/38.
- NEW tools/food_effects_test.mjs: all pass.
- NEW tools/death_causes_test.mjs: all pass.
- boot_test: BOOT OK. integration_acceptance: **10/10**
  (one mid-wave red was this lane's: full_life's 'collapse'
  cause folded by the new vocabulary — 'collapse' added to
  DEATH_CAUSES, full_life 46/46 again; two later reds were a
  concurrent lane's in-flight main.js edit, green on re-run).
- Note for Lane A: SURVIVAL_DIALS gained od/sanity keys and
  the tree gained no new *_DIALS registry (effects tables are
  EFFECT_TABLE/FOOD_TABLE by design) — the dial sheet wants
  its snapshot re-capture for survival's new keys.

## G4 drafts

### §FOOD
**How.** Eating is a verb now: hold food — from a vendor, a
till, Mira, or the line — and use it, and the item's effect,
written as data in the effects table, folds into the body:
hunger up, loads down, health by the amount on the receipt.
The block also feeds people itself: every food place and
food bank deals a finite number of meals a day, dealt from
the day itself, free at the services and the missions.
**Why.** Hunger was a clock with no hands: it drained,
starved, and killed, and the one function that could feed
it had never been called by the game. A pressure with no
remedy is not a system, it is a timer on dying.
**ELI25.** Soup works now. So does the food bank — go early,
the line is dealt and it runs out.

### §POWERUPS
**How.** Every consumable carries its effect as data:
coffee's restedness and wired window, weed's calm (faces
and prices soften, measurably), acid's window where the
night's hazard cannot raise your exposure at all. The
hazard curve — the Night Presses In — is finally read: it
multiplies exposure, the thing diggers and detection run
on, and the buffs bend that number, never a dice roll.
**Why.** Powerups that are numbers in a table anyone can
audit cannot quietly become slot machines; and a hazard
nobody consumes is decoration. Exposure is the honest
currency: shown, derived, traceable.
**ELI25.** Coffee wakes you, weed calms the block, acid
makes the night blind — for exactly as long as the tin
says, and the tin is data.

### §HOW YOU DIE
**How.** Deaths carry their causes now: the killing system
names it — bus, cold, starved, dug, rival, od — the stain
stores it, and the ghost wears it (flat for the bus, drip
for the cold, ashen for the overdose, thin for the
starved). Lethal damage that an ambulance can still answer
leaves the body downed instead of dead; cut product
overdoses, and naloxone — free at the pharmacy and the
OPS, as it should be — stands the body back up.
**Why.** A haunting system whose every ghost is identical
teaches the player nothing about the block that killed
them. The cause is the lesson, and the downed window is
the difference between a death and a story about almost.
**ELI25.** Die by the bus, haunt flat. Die cold, haunt
dripping. Get cut product, go down — and hope somebody
nearby is carrying the kit.
