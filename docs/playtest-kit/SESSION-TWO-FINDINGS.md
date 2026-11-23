# SESSION TWO — findings

*The kit author's third dry run of the playtest kit
(docs/playtest-kit/, v2), run 2026-11-23 by the Finish
Lane, against the shipped bundle in dist/ — Build-Id
**skidz-bundle-v7-65f7235c6f9e**. Labelled SESSION TWO
in every artifact, per the kit's own naming rule.
Session One's procedure against the CLOSURE build: the
loop Session One played, plus the verbs the gap audit
found missing and the closure campaign wired — dealing,
the bag check, eating, rides, witnesses, night lighting
— and Session One's two findings (F1 the unreachable
dig, F2 the inherited survival) re-tested at their own
gates.*

*This is a DRY RUN: facilitator-driven, headless, no
stranger. Under the kit's rules a dry run issues NO
gate verdict, and element 4 of the Phase 0 exit sheet
(the stranger playtest) stands OPEN after this session
exactly as before it. What this session does issue, on
the lane brief's instruction, is machine verdicts on
the ◆ gates' checkable halves — T2's numbers and T4's
account/cause — read off the runs' own records, plus
verdicts on the brief's named spot-checks.*

*Deviations, the kit's two, named the same as before:
**D1** — the session ran in a headless harness (Session
One's driver surface, retargeted at dist/), not on a
clean machine; nothing here evidences install, first
paint, or real input feel. **D2** — the network
condition was a fetch gate in the harness, not an
OS-level networking disable: every external fetch was
counted and refused before any real network saw it;
the bundle's own files were served from dist/ on disk
(the loopback condition). One gate artifact is named
as finding F4 below.*

*Method: two full runs. Run 1 (session_two_driver.mjs)
was exploratory in Session One's sense — it found the
session's shape and three staging lessons (the
spot-checks' ambient deaths zeroed the purse before
the night; the ride trial sampled velocity after the
body had ridden into an obstruction; the F2 read came
30 frames too late to separate reset from re-downing).
Run 2 (session_two_driver2.mjs) is the session of
record: spot-checks reordered after the night, staging
re-cut per run 1's lessons. The two runs agree on
every deterministic value (the errand's 508¢, the
dealer's 98 g clean-read bag, the $40 serve, the
fold arithmetic). Where the runs disagree — the
witness spot-check — both readings are reported, not
picked between. The drivers, the probes and the run
outputs are kept at ~/workspace/skidz-session-two-
scratch/ (session_two_driver.mjs,
session_two_driver2.mjs, night_probe2.mjs,
ride_probe.mjs, session-two-output.txt,
session-two-output-run2.txt, session-two-record-
run1.json, session-two-record-run2.json).*

## 1. The session record

| Task | Record |
|---|---|
| T1 EARN | One job taken with the J key through the loop's own input handlers: the errand. It paid after 1,250 pumped frames — governor totals: HANDLED 508¢, 1 job receipt, purse 508¢. Identical in both runs. |
| T2 ◆ THE STANDING | After the errand, the drawn status line read **"T0 · REP 0 · HANDLED 508¢ · PURSE 508¢"** — equal to the governor's fold field for field. After the dealt sale (§2), the line read **"T2 · REP 200 · HANDLED 124508¢ · PURSE 508¢"** — again equal to the fold, tier included. §3 gives the verdict. |
| T3 SLEEP | Spot chosen and marked first: the Pigeon Park squat (spot-squat-pigeon, tier squat, (4650, 2748)). The stand moved to the Carnegie shelter bed at the spawn ((1255, 2663); sleepSpotId spot-shelter-carnegie), as in Session One. Run 2's stand was interrupted once: a traffic death at the spawn at frame 500 of the collapse wait, cause 'traffic', respawned, the stand continued. Collapse followed; the night was dealt by the loop (game.lastNight); sleep ran 1,500 frames to recovery. The purse at evening was 508¢; the body that finally slept carried 0¢ — the interruption's death took the purse through applyDeath, receipted (see T4). |
| T4 ◆ THE NIGHT | Run 2's dealt night: tier shelter, weather rain, roster of two — Marla (route-alleys, window 3–6) and Shovel (route-hastings, window 0–7). **dug: false, digs: none, totalStolen 0¢, cash 0 → 0, both diggers' exposure 0, neither gave up.** No morning prompt was drawn (the loop draws one only on a dig or a move-on — its own rule). Dawn settlement under the night's own day key (2026-11-22): digs {count 0, totalStolen 0, **cashBankedTowardStatus 0, sleepers 1**} — the account agrees with the report to the cent, and the 0 banked is traced, not lost: the sleeper's purse was 0 because the stand's death had already taken the 508¢ through the governor's own death transition (sleep.js banks report.cashAfter, and the body that slept held nothing). Run 1's night (Shovel alone, route-alleys, exposure 0) reads the same. The dig distribution behind these two quiet nights is §3's probe. |
| T5 DIE AND RETURN | The walk from the spawn toward the squat again cost the walker most of the body (health 12 at (2135, 2685)) and the trail's own traffic wrote a stain on the way. The scripted kill then went through the loop's lethal-damage door with a named cause — `game.loopDamage(1000, 'traffic')`, the funnel v1.js's damage routes through: **stain s_56bda5a8 written within 10 pumped frames at (2135, 2685), cause 'traffic'**. The accounting over the window: character purse and jam purse both already 0 (the trail death's applyDeath, receipted), governor chain Δ 0¢, **unexplained: 0¢**. The stain stands in game.stainList. The kill's own pointer, captured before the long pump this time: **"You died. Your stain waits at (2135, 2685) — go and meet yourself."** |
| T6 THE HAUNT | Respawned at (1255, 2663), travelled to the stain at (2135, 2685). **On arrival the stain's stored views went 0 → 1** — stainStore.touch, fired by the loop's own update. The ghost playback constructs over the loop's own replay store (loadDirect true). The pointer read drawn in all six arrival windows and absent after the 25 s expiry jump — with the standing confound named in §4 (the windows' stainIdNow is a NEWER stain than T5's: ambient deaths during the phase re-arm the pointer; the arrival touch and the playback are the T5 stain's own). One extra death fell inside the 720-frame window (Session One's comparable window took four). What a stranger would make of the ghost is not a dry-run question. |
| T7 FREE PLAY | The facilitator's retelling is §6, labelled as the facilitator's. No stranger has played. |

## 2. The closure life, in-session (the brief's T2/T5 ground)

Session One's loop had no dealing to play. This
session played it, through the loop's own seams only:

- **Promotion.** Standing was proposed through the
  governor's own door (game.propose — rep, cash-handled
  and a DEALERS faction adjustment, in the governor's
  vocabulary) and the loop's per-step check climbed the
  ladder to **T2**. *Facilitator arrangement, named:*
  a dry run cannot grind real hours of errands to T2;
  the arrangement moves the standing, and every verb
  after it is the loop's own.
- **The buy.** A dealer found by scanning the census
  (inspect-first, the closure proof's discipline):
  `loopDealerInspect` dealt the bag behind the ask
  first — **98 g, purity read "clean-read"** — and only
  then did `loopDealerCommit` move money: the book
  purse paid exactly the ask.
- **The serve.** At the stall, `loopServe` settled the
  queue's waiting order: a **$40 sale** in the dealing
  ledger; the book purse gained exactly $40; the
  governor's cash-handled fold moved exactly 4000¢;
  and the pool bridge carried the jam-inventory
  black_market unit into the book at the boundary,
  receipted in the book's sealed history
  (verifyHistory ok, a 'pool-bridge' entry present).
- **The standing after.** The drawn line (§1, T2)
  equalled the fold with the sale inside it.

## 3. The two ◆ gates — machine verdicts

**T2 ◆ (the player names their standing from the
screen; shown numbers == governor receipts).** The
numbers half: **HELD**, twice over — after the errand
and after the dealt sale, the drawn line equals the
governor's fold field for field, tier included,
compared by the driver, not eyeballed. Session One
held this half for the errand economy; Session Two
holds it for the closure life as well — the dealing
economy's numbers land on the same line and agree.
The reading half — a stranger finding and reading the
line unaided — is the stranger session's.

**T4 ◆ (the player names the cause of their night).**

- The **account half: HELD.** Night report and dawn
  settlement agree exactly in both runs — no dig,
  nothing stolen, one sleeper counted, and the banked
  figure traced to the receipted death that emptied
  the sleeper's purse before the night dealt. A player
  asking "what happened to my money in the night"
  gets one answer from every surface, and every loss
  in the chain has a receipt.
- The **cause half: HELD — and this is Session One's
  headline reversed.** Session One proved the dig
  unreachable in the shipped loop (0 digs in 2,400
  dealt nights at the loop's placements; finding F1).
  S6b's fix projected the placements into the diggers'
  route frame at the loop seam. This session re-ran
  Session One's own probe instrument against the v7
  bundle with the loop's seam applied exactly as
  main.js applies it (night_probe2.mjs; 600 dealt
  nights per placement, Session One's six placements):
  **607 digs across 3,600 dealt nights** — shelter
  43/600 nights dug, doorway 170/600, couch 0/600,
  squat 118/600, street at the spawn 138/600, street
  at the squat 138/600 — and every dig carries its
  cause in full, in the game's own words: *"Shovel on
  route-pender searched from hour 0–7; exposure 1.00
  crossed 1 at hour 5 (barrier 20 min paid, visibility
  0.13, weather clear)."* Exposure accumulated on
  138–210 of 600 nights at every placement including
  the couch (which was exposed but never dug — its
  physics held). The session's own two dealt nights
  drew no dig — at the shelter's measured rate
  (43/600) two quiet nights are the ordinary deal,
  and both nights' reports name their rosters and
  zero exposures honestly. The cause the card asks a
  player to name now exists in the shipped game, is
  reachable at the loop's own placements, and is
  printed in full when dealt. What remains the
  stranger's: naming it in their own words on a night
  the game deals them a dig.

## 4. The brief's spot-checks, in-session

- **EAT — PASS.** A meal bought from the book's till
  and eaten through the loop's verb (`game.loopEat`):
  fullness (survival.hunger) **40 → 99.88**, the meal
  consumed from the book (mealLeft 0). Identical in
  both runs. Session One's game had no eat verb to
  check; the gap audit's "you cannot eat" is closed
  in the shipped loop.
- **RIDE — PASS.** Through the loop's own Player seam
  (the mount v1.js's target path calls): the BMX's
  velocity ramped 67 → **84 px/s and settled** — the
  roster's 96 px/s (12 m/s × 8 px/m) × the day's
  weather factor 0.8775, the U-050 product to the
  digit; displacement 75.6 px/s over the ramp-inclusive
  window. The wheelchair settled at **4 px/s** — its
  roster number exactly (0.5 m/s × 8; non-wheeled, so
  no weather factor). Speed reads the roster. Run 1's
  contrary reading was the driver's staging (velocity
  sampled after the body had ridden into an
  obstruction and been beaten still); the diagnostic
  probe is kept with the drivers (ride_probe.mjs).
- **LIGHT — PASS, with the clock named.** The harness
  records every fill the loop draws. At boot (jam
  hour 7, the dawn ramp) **zero** fullscreen dark
  fills at alpha ≥ 0.5. In deep night the loop draws
  a fullscreen **rgba(5, 6, 18, 0.74)** — the U-088
  overlay at its nightAlpha dial, over the whole
  frame. The jam clock is frame-driven, not
  wall-driven, so the session's deep-night read sits
  at jam-hour 23 rather than 03:00; darknessAt's
  plateau is flat across 19:30–05:00 (0.74 at both),
  and the hour-exact pixel proof is lighting_test's
  (22/22, sampled pixels at 03:00 vs 14:00). What
  this session adds: the overlay is drawn, at full
  strength, by the shipped loop in play — Session
  One's "3 AM renders at noon" no longer holds.
- **WITNESS → LAW — PASS on run 1; NOT REPRODUCED on
  run 2; the divergence is finding F2 below.** Run 1:
  a swing in a reporting civilian's cone — the report
  started travelling (travelling = 1), landed, and
  the governor took a **LAW −10 faction adjustment
  whose receipt is sourced 'witness-report'**. Run 2:
  a civilian was found and stood before, the swing
  went unclocked (travelling = 0), and the
  deal-observe read found an empty census at the
  staged hour in both runs (awareness list empty).
  The pipeline itself is proven at loop level by
  integration_closure_test (21/21, run at three real
  hours by its lane); the session's evidence is that
  whether anyone is standing there to witness is
  hour- and cast-dealt, and at some hours the block
  is empty of witnesses.

## 5. Findings

**F1 — Move-ons remain undealt under every condition
tried (open question, evidence-bounded).** The
night's second half — the sweep moving a sleeper on —
has now been dealt **zero times in 7,200+ nights**
across Session One's probe (2,400), this session's
probe (3,600), S6b's seam proof (3,600 at the loop's
own spots — digs counted, move-ons not reported
there), and four session nights. Digs deal at healthy
rates on the same nights, so the night itself is
alive; whether the sweep's move-on conditions can
occur at loop placements at all is unproven either
way. Named for the coordinator's queue as a question,
not asserted as a defect: the probe's placements and
the sessions' stands may simply never meet the
sweep's terms.

**F2 — Witnessing is cast-fragile at session hours
(observation with a divergence).** §4's witness
check: the same staging passed in run 1 and found
nobody home in run 2; the deal-observe half read an
empty census in both runs while the closure suite
passes it at its hours. The census is hour-dealt and
zone-scoped; a dry run at the wrong hour finds an
unwitnessable block. Whether the cast should stand
at more hours is a design question; that a player's
crime at those hours is structurally unseen is the
session's observation.

**F3 — The spawn's ambient lethality, re-measured
(Session One's F3, still open).** The numbers moved
and did not close: a respawned body read **health 16
within ~90 frames** of arriving at the spawn and was
**downed again within 30 further frames** (health 1);
T3's stand took a traffic death at the spawn itself;
T6's 720-frame window took **1 extra death**
(Session One's: 4). The block is supposed to be
dangerous; a spawn that beats a fresh body to 16
health before it can act is the rate the design
review and the stranger session should see.

**F4 — The driver's own notes (harness artifacts,
named so nobody chases them).** (1) The loop's
merch-block fetch 404s under the session's fetch
gate — the request leaves by a path shape the gate
cannot serve from dist/; bundle_test's static server
answers the same request from the same bundle, so
this is the gate's shape, not the bundle's. The
merch stalls themselves worked in-session (§2's
serve stands on one). (2) The jam clock advances
with pumped frames (50 ms each in this harness), so
wall-clock labels in a dry run (the "03:00" light
check) land on the jam clock's own hour; §4's LIGHT
entry states the hour it actually read. (3) Run 1's
ride and F2 readings were staging artifacts, re-cut
in run 2 and kept visible in §4 and §7 rather than
silently replaced.

## 6. Session One's findings, re-read after closure

Session One's three findings, against this session's
evidence:

1. *F1 — the diggers can never reach a sleeper* →
   **closed.** The seam is fixed in product code
   (S6b U1) and this session's probe deals 607 digs
   in 3,600 nights at Session One's own placements,
   every cause named (§3, T4). The gate's cause half
   holds at the distribution level.
2. *F2 — survival is never reset at respawn* →
   **closed as a mechanism; its symptom now belongs
   to F3.** The reset is in product code (S6b U2,
   respawn_body 32/32) and reads in-session: at the
   first play frame after T5's death the respawned
   survival stood at hunger 98.0 / exhaustion 2.0 /
   sanity 100 / **downed false** against
   createSurvival's fresh 100 / 0 / 100 / false — the
   residue is ~90 frames of live ticking during the
   respawn presses, not inherited debt (Session One's
   inherited bodies starved at spawn with the debt
   intact; this session's T6 window took 1 extra
   death, not a four-death loop). That the fresh body
   was then beaten to health 1 within 30 frames is
   the spawn's lethality (F3), which no reset can
   answer.
3. *F3 — the block's ambient lethality, measured* →
   **still open, re-measured at §5 F3.** The rates
   are lower than Session One's (1 extra death in
   T6's window against 4) and the spawn itself
   remains the deadliest ground measured.

Session Zero's five loop findings stay closed, and
Session One's closures (the night exists, standing
verifiable, earning teaches the real game, death's
cost traceable, the haunt pointed at) all re-held
under this session's runs — with the dealing economy
now inside the same verdicts (§2, §3).

## 7. T7 — the facilitator's retelling

*Labelled, per the card: this is the facilitator's
record of the run, not a player's words.*

The game booted offline and said so. I took the
errand with J and was paid 508¢ by the governor; the
standing line matched the books. Then I did the
thing Session One's game could not do at all: I
bought drugs. A dealer let me check the bag first —
98 grams, clean read — and I paid the ask to the
cent. At the stall a buyer was waiting and I served
him: forty dollars, the fold moved forty dollars,
the line on the screen still agreed with the books
afterwards, and the product I had been carrying in
the jam inventory crossed into the ledger through a
bridge that left a receipt. I ate a meal and watched
the hunger bar fill. In the evening I marked the
shelter and stood at the spawn to wait for collapse;
traffic killed me on my own doorstep first, and the
body that finally slept had empty pockets — dawn's
settlement said so, to the cent, and the death that
emptied them has its own receipt, so the night
robbed me of nothing: the street already had. The
night itself dealt two diggers past my door and
neither found me — I know their names, their routes
and their hours, because the report prints them even
when the answer is zero; the probe says on other
nights they find the shelter one time in fourteen,
and when they do, the cause prints in full. I walked
toward Pigeon Park in the morning and the street
finished what it started: my stain at (2135, 2685)
says 'traffic', and the game pointed me back to it
by name. I went and stood in my own ghost and the
stain counted my visit. Then I rode a BMX east at
exactly the speed the roster promises, less the
rain's cut, and a wheelchair at its own four pixels
a second, and at three in the morning the block went
dark — properly dark, lamps and all — the way it
never did in the game Session One played.

## 8. Network attempts (run 2, counted by the gate)

| Target | Attempts | Gate |
|---|---|---|
| api.open-meteo.com/v1/forecast | 4 | BLOCKED |
| dist/data/merch-block.json (gate-shaped path) | 1 | BLOCKED (F4) |
| localhost/data/rag/issue-001.json | 1 | served from dist/ |
| localhost/data/sros.json | 1 | served from dist/ |
| skidz-governor.cutecity.workers.dev/v1/register | 1 | BLOCKED |
| skidz-governor.cutecity.workers.dev/v1/stains | 23 | BLOCKED |
| translink-repeater.cutecity.workers.dev/v1/vehicles | 2 | BLOCKED |

One row per dependency, attempts counted (kit K9).
The stains count is the session's death count showing
through the sync client — every death submits, the
gate refuses, the client queues and labels it; the
loop's own labels read "local (offline-first)" and
"local-only (fetch-failed)" throughout. No attempt
reached a real network; no frame threw across either
run.

## 9. What the stranger session still owes

Everything it owed after Session One, minus what
closure closed: a person who did not build this, on
a clean machine, with networking off at the OS level
— first paint, real input, the menu's
discoverability, the errand explained by the game
rather than the facilitator, a spot chosen without
knowing the map, **a dealt night's cause named in
the player's own words on a night the game deals
them a dig** (the game can now deal it — §3), the
standing read off the screen unaided, a bag checked
or trusted on the player's own judgement, the haunt
understood without a facilitator saying "that stain
is you". The dry run says the loop is whole except
where §5 names it. It does not say the game is
understood. That is still the stranger's evidence to
give, and the gate's.
