# S6A — INTEGRATION STREAM RECEIPT

The closure wave-1 systems, wired into the shipped loop of
`~/workspace/skidzontheblock`. Owned seams only:
`client/js/main.js`, `client/js/v1.js`,
`client/js/v1-entities.js`, `client/js/ui.js`, plus the new
suite `tools/integration_closure_test.mjs`. Wired exactly
what the lane receipts spec'd (Lane B Unit 5, Lane G
hookups, Lane C host specs, Lane A Unit 4, Lane F labels) —
no redesigns.

Verification boundary: **TEST-VERIFIED** (headless shipped
loop, all suites below). No human playtest.

## Proof

- `tools/integration_closure_test.mjs` — **21/21**, run
  green three times across different real hours (the cast
  is hour-dealt; the suite is written cast-robust:
  inspect-first dealer search, live-census witness
  staging). The scripted life: earn T2 by Lane A's propose
  path → buy from a dealer, bag checked first (inspect
  before commit, purse exact to the ask) → serve a buyer
  at the stall (governor fold +4000¢ against the ledgered
  $40 sale, purse exact) → pool bridge crosses jam product
  into the book, receipted → a dealer commit's dealing act
  is observed by bystanders → a civilian's report travels
  and lands as a LAW −10 governor receipt sourced
  `witness-report` → fairy phone starts/advances from its
  data, battery −4 per call → eat a meal, fullness rises →
  die by bus, `game.lastStain.cause === 'bus'`.
- Acceptance pack `tools/integration_acceptance.mjs`:
  **10/10, 0 FAIL** (run twice at stream end).
- Boot OK after every unit (`tools/boot_test.mjs`).
- Touched-lane suites, all green at stream end:
  dealing 47/47 · dealing_crime 31/31 · dealing_supply
  54/54 · witness OK · quests 35/35 · jobs 46/46 · jobs2
  26/26 · food_effects OK · survival OK · respawn_body
  32/32 · entities_update 12/12 · population 34/34 ·
  zone_encounters 27/27 · merch_zones 48/48 · secret_loop
  21/21 · dialogue_loop 25/25 · dialogue_box_loop 24/24 ·
  dialogue_ui OK · economy_core 67/67 · manuals 508/508.

## What was wired, per unit

1. **Dealing in the loop** (Lane B Unit 5): dealing boot
   beside jobs in main.js behind a governor-door facade
   (`totals()` + `propose()` riding sync + persistence, so
   dealing/witness proposals never bypass the wire);
   `dealing.tick` per step; serve prompt under the one
   prompt discipline (stepIntegration shows it after
   V1.update, so it wins the frame only while its
   condition holds); dealer two-step in v1-entities
   (dialogue buy → inspect + show the check → next E on
   the body commits trust; walking >140px away walks);
   Eli/Tina vendor buys on interact via
   `Entities.vendorStateFor` + `dealing.buyFromVendor`;
   the dig verb (Space plans at a night sleeper with the
   dealt night's own math, Space again resolves; heat and
   a digging act either way); painting heat (finished
   spray strokes → Trust exposure → suspicion + a painting
   act); arrest confiscation through the dealing ledger's
   `loseBag`/`loseGoods` (cause `arrest-confiscation`).
2. **Death cause line**: `handleDeath` passes
   `game.lastDeathCause || survival.lastHarmCause ||
   'dead'` (Lane C's formula); `game.loopDamage(amount,
   cause)` is the funnel v1.js's `damage()` now routes
   through; call sites name their causes (traffic, rival,
   puddle).
3. **Witnesses in the loop** (Lane G): population bodies
   carry `facing`; the witness system boots beside the
   governor; per step, live acts (dealing serve, dealing
   commit, digging, painting, violence via the bus) are
   observed against the census with
   `Stealth.visibilityOfBody`-fed exposure;
   `witnesses.update(dt)` per step; `interrupt()` on the
   interact path (`loopWitnessReach`).
4. **Quest log surface** (Lane A Unit 4): the pause
   journal renders `game.quests` offers/active/records and
   `game.missions` active/current/completions. J stays
   jobs (Lane F's label); no double-binding.
5. **Fairy Phone + delegation swap**: the phone stands at
   spawn + (−70, +55), is a nearest-target, starts and
   advances `fairy_phone` from its data with events
   rendered through the dialogue surface; battery drains
   4 per call on USE (Lane C's writer; `phone-dead`
   refusal at 0; +25/$1 charging at pharmacy/convenience
   tills). Mira's and Eileen's soup lines now read from
   `v1-missions.json` via `game.missionData` — the data is
   the text.
6. **Waves live**: `encounters-waves.json` consumers in
   main.js, dealt at settlement from the day seed —
   grandmother summons (first burn; dawn after a
   death-night) + the standing (witnessed ground at the
   bench anchor / lit frontage) + `loopCourt` starting the
   `grandmother-court` tree through
   `Entities.startDialogue`; treaty / court-closed /
   closure-outreach reopening per the data; CPS
   searchlight (1:3 dealt, route-walking beam, contact
   fills unless on witnessed ground); the grey car (1:5
   dealt, never two nights running; breaks on witnessed
   ground within 220px); takings strip bags/goods/book
   product receipted, ≥3 takings protects the block.
7. **HUD body bars** (Lane C, verbatim semantics):
   HUNGER as a fullness bar, WET/COLD as load bars with
   the inverted colour ramp, drawn from `game.survival`
   only when finite.
8. **Pool bridge** (Lane B follow-up (b)): BUILT, one
   conversion at the dealing boundary — jam-inventory
   product crosses into the v1-economy book via
   `addItem(..., 'pool-bridge', 'jam-inventory')` when a
   serve is staged, receipted in the book's hash-sealed
   history (asserted in the proof suite). See gap 5 for
   the stall-stock finding.

Also: WO-F2 — the character facade's `name` now reads the
current appearance instead of the hardcoded 'green'; the
spray can is stepped in v1.js (it was init-only, so no
piece could ever be painted); Merch stalls joined the
target/prompt/interact/action/draw space (they were
likewise never driven).

## Defects found by integration and fixed in-stream

- **loopServe claimed E on refused serves** (empty hands
  at the stall ate presses meant for the ball/dog) —
  caught by `secret_loop_test` dropping to 11/21. The
  seam now claims the press only with a bag in hand.
- **Dealer commits walked by default**:
  `commitDealerBuy`'s default is the walk; the seam now
  defaults trust on (the step-2 press IS the trust
  decision; walking away is the walk).
- **Witness perception could never accumulate**: the
  spawner re-deals the whole cast into new objects
  whenever a dealt position changes (identity routines
  move every game minute; the sync signature covers
  positions), while the witness system keys perception by
  body object — attention wiped every re-deal. The census
  now hands out wrappers keyed by body **id** (stable
  while the body stands, reading through to its current
  dealt object), in `v1-entities.js`.

## Left unwired — NAMED, not implied done

1. **A witnessed SERVE.** The serve's dealing act
   registers at the stall (Pigeon Park), which is open
   street: the census is zone-scoped, no population body
   can stand within witness range of the stall, and the
   data's only bar crowd stands 2448px away on Friday
   nights. Dealing acts ARE observed where bodies stand
   (dealer commits — proven in the suite). A witnessed
   serve needs a census that deals bodies at the park or
   a witness body at the stall: a content/geometry
   decision for a later lane, not a wiring gap.
2. **Summons trigger: the spoken goof.** No spoken-goof
   surface exists in the loop; the summons fires on first
   burn and on the dawn after a death-night only.
3. **Summons trigger: bench-sight rookie sale.** No
   grandmother bodies exist in the population cast (four
   routine identities only), so there is no bench-sight
   witness to deal from. The court itself is wired.
4. **Bus death cause is a proxy.** `map.js` (not an owned
   seam) discards its transit 'hit' event inside
   `Map.update`; main.js infers 'bus' from health falling
   during that call, no named cause, and a bus within
   40px — commented as a proxy at the site.
5. **No stall sells product.** Shipped
   `merch-block.json` stalls stock blankets, bags, phones,
   soup — no `green_label`/`black_market`. Lane B
   follow-up (b)'s premise ("product bought at stalls")
   does not match the shipped stock data. The bridge
   carries the product the loop actually holds in the jam
   inventory (encounter-bought); stall-bought product
   would cross the same bridge unchanged if the stock
   data ever lists it.
6. **Host rules where the specs suggested dials**: phone
   charging is +25 battery / $1 at pharmacy and
   convenience tills, and the press means the charge
   while battery ≤ 75 (Lane C suggested the values; the
   threshold is the host's). The fairy phone's position
   (spawn + (−70, +55)) is the host's — the mission data
   carries no coordinates. The serve prompt's two
   standings (buyer approaches / at the blanket) are one
   place in shipped geometry: the queue lives at the
   stall. A "sleeper" for the dig verb is a population
   body within 60px at night (the cast carries no sleep
   flag).

## Commits (this stream)

- `463a1fc` — S6b's U2 commit swept in the bulk of S6a's
  main.js wiring mid-work (content preserved, attribution
  merged; concurrent-lane note).
- `c4fe38b` — S6a main.js (rest): per-step
  witness/dealing/wave wiring.
- `39a89a1` — S6a v1-entities: dealer two-step, vendor
  buys, food lines, confiscation, traffic causes, faced
  bodies.
- `9d9c6c1` — S6a v1.js: Fairy Phone + delegation + merch
  targets + damage door + swing act; loopServe claim fix.
- `4a63f66` — S6a ui.js: HUD body bars + quest log
  surface.
- `4175af3` — S6a proof + witness-identity fix +
  `tools/integration_closure_test.mjs`.
- This receipt's commit.
