# SESSION ONE — findings

*The kit author's second dry run of the playtest kit
(docs/playtest-kit/, v2), run 2026-11-23 by Lane D,
Wave 22, against the shipped bundle in dist/ — Build-Id
**skidz-bundle-v6-9c44c8ab9246**. Labelled SESSION ONE
in every artifact, per the kit's own naming rule (the
shakedown was Session Zero). The kit's Session Zero
procedure, run against the INTEGRATED loop this time:
night falls, the governor's HUD line exists, the earn
loops are in, death carries the pointer.*

*Build note, stated plainly: the wave brief named
bundle v5 (skidz-bundle-v5-0ef791dc614e). Before this
session ran, Lane A's Wave 25 refresh superseded it —
dist/ and the upload zip are both v6, assembled from
HEAD b0b1594 (receipts/BUNDLE-REFRESH6-laneA.md). The
session ran against v6, the bundle that now ships. Its
js/ is byte-identical to the tree's client/js at
session time (git diff b0b1594..HEAD -- client/js/ is
empty; the only client/ delta is the manual snapshot).
Nothing in these findings depends on the v5/v6 delta —
the loop code the session exercises is the same — and
the substitution is recorded here rather than silently
absorbed.*

*This is a DRY RUN: facilitator-driven, headless, no
stranger. Under the kit's rules a dry run issues NO
gate verdict, and element 4 of the Phase 0 exit sheet
(the stranger playtest) stands OPEN after this session
exactly as before it. What this session does issue, on
the wave brief's instruction, is machine verdicts on
the two ◆ gates' checkable halves — T2's numbers and
T4's account/cause — read off the run's own records.
The halves that need a stranger's own words still need
the stranger.*

*Deviations, the kit's two, named the same as Session
Zero's: **D1** — the session ran in a headless harness
(the integration acceptance pack's F-probe surface,
retargeted at dist/), not on a clean machine; nothing
here evidences install, first paint, or real input
feel. **D2** — the network condition was a fetch gate
in the harness, not an OS-level networking disable:
every external fetch was counted and refused before
any real network saw it; the bundle's own files were
served from dist/ on disk (the loopback condition).*

*Method: six runs. Runs 1–3 found the session's shape
(the seed search that could not find a dug night; two
stands beaten to death). Runs 4–5 ran the full arc;
run 6 is the session of record — runs 4–6 agree on
every deterministic value (the errand's 508¢, the
night's roster and exposures, the dawn settlement's
seal, the trail's end, the stain's coordinates). Two
errors in runs 4–5 were the driver's, not the game's,
and are corrected in run 6 and named in §6. The
driver, the night probe and the run outputs are kept
at ~/workspace/skidz-session-one-scratch/
(session_one_driver.mjs, night_probe.mjs,
session-one-output.txt for run 5,
session-one-output-run6.txt for run 6).*

## 1. The session record

| Task | Record |
|---|---|
| T1 EARN | One job taken with the J key through the loop's own input handlers: the errand. It paid after 1,250 pumped frames — governor totals: HANDLED 508¢, 1 job receipt, purse 508¢. Session Zero's T1 was the jam loop's dig-and-sell; this purse is Phase 0 money, receipted by the governor. |
| T2 ◆ THE STANDING | The drawn status line, read off the glass after the earn: **"T0 · REP 0 · HANDLED 508¢ · PURSE 508¢"**. The governor's fold at the same step: rep 0, handled 508¢, purse 508¢. **Equal, field for field.** §2 gives the verdict. |
| T3 SLEEP | Spot chosen and marked first: the Pigeon Park squat (spot-squat-pigeon, tier squat, (4650, 2748)). The stand there did not hold — in runs 2–3 and the micro-probe the block dealt fatal damage to a stationary player on that spot within ~200 frames. The stand that held was the Carnegie shelter bed at the spawn ((1255, 2663); sleepSpotId spot-shelter-carnegie). Exhaustion collapse at 4,000 frames, no interruptions; the night was dealt by the loop (game.lastNight); sleep ran 1,500 frames to recovery; purse 508¢ before and after. |
| T4 ◆ THE NIGHT | The dealt night: tier shelter, weather rain, roster of two — Shovel (route-alleys, window hours 0–7) and Kid Gloves (route-pender, window 0–1). **dug: false, digs: none, totalStolen 0¢, cash 508 → 508, both diggers' exposure 0, barrier paid 0, neither gave up.** No morning prompt was drawn (the loop draws one only on a dig or a move-on — its own rule). Dawn settlement, under the night's own day key (2026-11-22): digs {count 0, totalStolen 0, **cashBankedTowardStatus 508, sleepers 1**} — the account agrees with the report to the cent. §2 gives the verdict, and §3 finding F1 gives the reason the dig half can never fire. |
| T5 DIE AND RETURN | Two deaths in the window, both recorded. The walk from the spawn toward the squat killed the walker (the trail death — stain and pointer at (2303, 2689), runs 4–5); the replacement life reached (2550, 2695) and was killed there on purpose (health set to 0 through the pack's method): **stain written within 10 pumped frames** (this build's calibration for a set-health kill — ≈0.5 s at the harness's 50 ms/frame; Session Zero's ~2 s was a puddle kill on v3, a different death). The accounting, over both deaths: character purse 508¢ → 0, explained in full by applyDeath's purse-zeroing; the governor's cash record across all chains moved 0¢; **unexplained: 0¢**. Rep 0 → 0 (no tithe is taken at rep 0). The stain stands in game.stainList. |
| T6 THE HAUNT | Respawned at (1255, 2663), travelled to the stain at (2550, 2695). **On arrival the stain's stored views went 0 → 1** — stainStore.touch, fired by the loop's own update at the stain's coordinates. The ghost playback constructs over the loop's own replay store (run 6, with the store's adapter used correctly — §6: loadDirect true; the store held 20 replay refs by session's end, one per death). The pointer sampling after arrival is confounded by finding F2 (four further deaths at the spawn inside the 600-frame sampling window, each re-arming its own pointer); the arrival window itself drew no pointer text. What a stranger would make of the ghost — whether they can say what their past life did — is not a dry-run question. |
| T7 FREE PLAY | The facilitator's retelling is §5, labelled as the facilitator's. No stranger has played. |

## 2. The two ◆ gates — machine verdicts

**T2 ◆ (the player names their standing from the
screen; shown numbers == governor receipts).** The
numbers half: **HELD.** The status line the loop draws
— "T0 · REP 0 · HANDLED 508¢ · PURSE 508¢" — equals
the governor's fold field for field at the same step,
compared by the driver, not eyeballed. Session Zero's
T2 was UNTESTABLE (no governor in the loop, no receipts
to compare). The reading half — a stranger finding and
reading the line unaided — is the stranger session's.

**T4 ◆ (the player names the cause of their night).**
Split, and the split is the session's headline:

- The **account half: HELD.** The night report and the
  dawn settlement agree exactly — no dig, nothing
  stolen, 508¢ banked toward status, one sleeper
  counted. A player asking "what happened to my money
  in the night" gets one answer from every surface.
- The **cause half: BROKEN in the shipped loop.** The
  only account this loop can ever give is "nobody
  found me" — not because this night's deal was kind,
  but because no dealt night in this loop can produce
  a dig at all (finding F1, §3). The dig-cause the
  card asks the player to name — digger, route, hour,
  exposure — is unreachable content in the shipped
  game, though the machinery that names it is proven
  at module level (the full-life harness's nights dig,
  and every dig's cause prints verbatim there).

## 3. Findings

**F1 — The diggers can never reach a sleeper
(coordinate spaces).** sleep.js's digger ROUTES live
in a 1000×920 design space (route-hastings
[0,40]→[1000,40]; the alley loop inside 80..920), and
the archetypes' search radii are 80–95 px. The loop's
placements live in world pixels: the shelter at
(1255, 2663), the squat at (4650, 2748) — every placed
spot sits more than 1,000 px from the nearest route
point, against a ≤95 px engagement radius. Exposure
can therefore never accumulate in the shipped loop,
for any sleeper, any spot, any seed. Evidence, three
ways: (1) this session's dealt night — both rostered
diggers at exposure 0, barrier paid 0, across a full
night at a chosen spot; (2) the diagnostic probe
(night_probe.mjs, kept with the driver): 400 dealt
nights at each of six placements (the four spots,
street at the spawn, street at the squat) — **0 digs
and 0 moved-ons in 2,400 nights**; (3) the code
geometry above, read directly. The sweep reads the
same route geometry, so move-ons are unreachable the
same way. The night system's other half works in the
loop — collapse, the dealt night, the sleeper, the
dawn fold (§1, T3/T4) — and the dig machinery works
at module level; the two were never in the same
coordinate world. This is the integration pass's one
unclosed seam, and it is exactly the seam the gate's
T4 card tests. Fix direction, for the queue, not this
lane: bring the routes into the world's coordinates
(or the placements into the routes') — product code,
a named unit.

**F2 — A starved character death-loops at respawn
(survival is never reset).** The loop creates its
survival state once, at boot (main.js: a single
createSurvival()), and nothing re-creates or resets
it when a character dies — hunger and exhaustion carry
into the next life (the module harness composes
survival per character; the loop's is a singleton).
Observed consequence, late in this session, after long
awake spans had run the shared survival state deep
into debt: the respawned character died four more
times inside T6's 600-frame sampling window (stain ids
s_708f0b32, s_beca2be2, s_243f1025, s_f7ce9032, all at
the spawn), health sawtoothing 25 → 99 → 33 as
spawn-side recovery fought the inherited starvation.
A fresh character idles at the same spawn unharmed
(the micro-probe: 2,000 frames, hunger 96 → 60, no
death) — the loop closes only once survival is deep
in debt, and from inside it a player has ~100–200
frames per life to find food. Whether death should
reset survival is a design call (the survival module's
own comment rules the DAY resets nothing; it says
nothing about death); that the loop currently inherits
it silently is the finding. Named for the
coordinator's queue; not fixed here (docs lane).

**F3 — The block's ambient lethality, measured
(observation, not a defect claim).** A stationary
player took fatal damage within ~200 frames standing
on the Pigeon Park squat (runs 2–3, micro-probe);
the walk from the spawn toward the squat killed the
walker outright in runs 4–6; idle health at the spawn
oscillates (40 ↔ 70 across the micro-probe's 2,000
frames). The block is supposed to be dangerous. These
rates — a chosen sleep spot that cannot be stood on,
a cross-map walk that is a death sentence at full
health — are the numbers the stranger session and the
design review should see; whether they are the
intended numbers is not this session's call.

## 4. Session Zero's findings, re-read after integration

Session Zero's five loop findings, against this
session's evidence:

1. *The night does not exist* → **closed.** Collapse
   deals the night in the loop; dawn settles it; the
   settlement folds the sleeper and banks the cash
   (§1, T3/T4). What remains of the night is F1: its
   dig half is unreachable.
2. *Standing displayed but unverifiable* → **closed.**
   The governor is booted in the loop and the status
   line is its fold, verified equal (§2, T2).
3. *Earning teaches the wrong game* → **closed.** The
   J-key errand pays through the governor with
   receipts (§1, T1). The jam dig-and-sell still
   exists in the same world; it is no longer the only
   economy.
4. *Death's cost untraceable* → **closed.** Two deaths
   accounted to 0¢ unexplained (§1, T5) — the
   integration pack's F-SKIM arithmetic, re-run here
   on the session's own deaths.
5. *The haunt is filed, not pointed at* → **closed.**
   The pointer is drawn (the pack's F-HAUNT evidence,
   and this session's post-death texts), arrival
   touches the stain (views 0 → 1), and the playback
   constructs from the loop's own store (§1, T6).

## 5. T7 — the facilitator's retelling

*Labelled, per the card: this is the facilitator's
record of the run, not a player's words.*

The game booted offline and said so (sync local,
haunting local-only, every fallback labelled). I took
the errand with J and was paid 508¢ by the governor;
the standing line on the HUD matched the governor's
books to the cent. I chose the Pigeon Park squat to
sleep in and the block beat me off it (in the earlier
runs it killed me there); I slept at the Carnegie
shelter instead. The night came as rain with two
diggers on the roster, and neither of them ever found
me — the game's own report says their exposure never
rose above zero, and dawn banked my 508¢ toward status
with one sleeper counted: me. I walked toward Pigeon
Park to see the place in daylight and died on the
way; I died again where I fell the second time, at
(2550, 2695), and the game pointed me back to my
stain by name and coordinates. I went, and the stain
recorded my visit. Then my new lives began starving
to death at the spawn, one after another, because the
hunger that killed the first of them was still on the
books for the rest.

## 6. The driver's own errors (corrected in run 6)

Two, both mine, both named so the runs can be read
straight. (1) Runs 4–5 filtered the dawn ledger to the
boot day's key and reported the night unsettled; the
harness's own clock jump (afternoon → evening) had
crossed a day boundary and settled that key — empty,
correctly — before the collapse, and the dealt night
settled under its own key at dawn with the sleeper
counted (§1, T4). The game was right; the filter was
wrong. (2) Runs 1–5 built their playback check over
raw localStorage where the store takes the
{get,set,remove} adapter (defaultStorage()); the check
read an empty store and reported no playback. Run 6
uses the adapter: the store holds the session's
replay refs and the playback constructs. Nothing in
§1–§5 rests on either error's first reading.

## 7. Network attempts (run 6, counted by the gate)

| Target | Attempts | Gate |
|---|---|---|
| api.open-meteo.com/v1/forecast | 2 | BLOCKED |
| localhost/data/rag/issue-001.json | 1 | served from dist/ |
| skidz-governor.cutecity.workers.dev/v1/register | 1 | BLOCKED |
| skidz-governor.cutecity.workers.dev/v1/stains | 23 | BLOCKED |
| translink-repeater.cutecity.workers.dev/v1/vehicles | 1 | BLOCKED |

One row per dependency, attempts counted (kit K9).
The stains count is the session's death count showing
through the sync client — every death submits, the
gate refuses, the client queues and labels it; the
loop's own labels read "local (offline-first)" and
"local-only (fetch-failed)" throughout. No attempt
reached a real network; no frame threw across the
run's ~30,000 pumped frames.

## 8. What the stranger session still owes

Everything Session Zero's §6 owed, minus what
integration closed: a person who did not build this,
on a clean machine, with networking off at the OS
level — first paint, real input, the menu's
discoverability, the errand explained by the game
rather than the facilitator, a spot chosen without
knowing the map, the cause of a dug night named in
the player's own words (which, until F1 is fixed,
the game cannot deal them), the standing read off
the screen unaided, the haunt understood without a
facilitator saying "that stain is you". The dry run
says the loop is whole except where §3 names it. It
does not say the game is understood. That is still
the stranger's evidence to give, and the gate's.
