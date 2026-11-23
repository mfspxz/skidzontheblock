# Receipt — CLOSURE LANE G: WITNESSES & THE REACTION TABLE

Status: DONE. Crimes are no longer private events. Commits:
deec8c6 (stealth), ce38aa3 (witness), fdcf055 (door + sheet),
92cea64 (suite). Boundary: TEST-VERIFIED headless against a
real governor; the loop hookup is spec'd below for the
coordinator stream (main.js / v1-entities.js are not this
lane's files).

## What was built

**client/js/systems/stealth.js** — replaces the one-line
stub (checked first: the stub had NO exports and NO
importers anywhere in client/ or tools/, so there was no
export shape to preserve). The player's exposure profile
as a derived value: `visibilityOf({light, speedPxS,
carryingOpenly})` → { visibility, band
(hidden/dim/exposed), factors } — a pure function of
dealt inputs (Lane F's night light, motion, open carry),
factors named on the record so any consequence cites its
cause. STEALTH_DIALS registered.

**client/js/systems/witness.js** — the witness
organelle (CRIME-SIM-SYSTEMS §A/§F/§G):

- PERCEPTION. `createWitnessSystem({governor, bus,
  dials}).observe(act, bodies, {dtS})`. Act = { kind,
  x, y, id?, noise?, visibility? | actor+light } with
  kind ∈ digging/painting/dealing/burn/violence (noise
  class + severity are dial data per kind). Per body:
  hearing is geometry (act inside the noise class's
  dealt radius → heard, attention bump, body turns);
  vision is the doctrine algebra — the act inside the
  body's cone (WITNESS_DIALS.visionRangePx scaled by
  the actor's stealth visibility, ±55° on the body's
  facing) accumulates attention at perceptionPerS ×
  proximity × visibility; crossing noticeThreshold =
  saw. Records name bodyId/name/faction/type, verdict
  (saw/heard/missed), via, exposureS, attention,
  distancePx, awareness (unaware/suspicious/alerted —
  canon §F states), and a cause string ("Marla saw
  dealing: 2.0s in cone at 60px"). Deterministic:
  identical scene → byte-identical records (suite-pinned).
- THE REACTION TABLE. `reactionFor(witness, act)` —
  pure lookup over WITNESS_DIALS.reactions: role rows
  first (grandmother → confront; law → report; security
  violence/burn → confront), then faction rows (LAW
  reports; SECURITY reports dealing, watches the rest;
  DEALERS confront a burn, watch violence/digging,
  ignore dealing; OUTREACH flees violence, watches;
  CIVILIAN reports violence/burn, watches), default
  ignore. Heard-only witnesses cap at watch. Lane E's
  wave casts plug in as role rows in the dial data —
  no lines, no names hardcoded here.
- REPORTS TRAVEL. A 'report' reaction starts a
  travelling report: eta = reportToLawS (4s) when a LAW
  body stands among the bodies, else reportToPhoneS
  (12s). `update(dtS)` lands them; `interrupt(witnessId)`
  stops one (the counterplay). A landed report composes
  with Lane B's path, never forks it:
  `Factions.adjust(governor, 'LAW', -reportLawDelta,
  'witness-report:<kind>')` — the governor folds it and
  factions.patrolPressure reads the same meter (suite
  proves the suspicionFloor band rises after two landed
  reports). Bus events: witness-report-started /
  witness-report-interrupted / witness-reported.

**Dials door + sheet.** WITNESS_DIALS / STEALTH_DIALS
wired into credits.js DIAL_REGISTRIES as `witness` /
`stealth` by the creating unit (U-045 precedent;
identity assertions added to tools/credits_test.mjs,
whose door key-list assertion was superseded in place
with the supersession commented). Sheeted as
docs/DIAL-SHEET.md Addendum v9 with live-captured
canonical values. NOT done, named: the sheet's
machine-readable snapshot re-capture + dial_sheet_test
count flip — the tree is mid-flight across the closure
lanes (45 registries at this receipt: DEALING_DIALS /
HEAT_DIALS / QUEST_DIALS landed undoored-to-sheet by
their lanes; JOBS/SURVIVAL values moved), so per the
DIALS5 precedent the full-closure flip is the
coordinator's pass once the lanes settle. My two
registries are doored and sheeted; they are not the gap.

## Proof

- tools/witness_test.mjs — **50/50**: stealth factor
  composition + bands + purity; a crowd deal (Marla sees
  + watches, Doyle/SECURITY sees + reports, Ana watches,
  Dusty back-turned misses, Pru hears); the report lands
  only after its delay and folds LAW −10 through a real
  governor; a second report raises patrolPressure's
  suspicionFloor; the empty-alley deal → all missed,
  LAW unmoved after 120s; grandmother confronts via the
  role row; interrupt stops a report cold; darkness
  (stealth visibility 0.1375) leaves 2s of exposure at
  heard/suspicious, not saw; a LAW witness routes both
  reports to 'law' at the 4s delay; determinism +
  no-Math.random/no-network greps.
- Gates: bus 40/40, wo006 factions PASS, boot OK.
- credits_test: 69 checks; my door assertions PASS.
  The 4 failures are wall-hash checks on stain.js /
  transit.js — both files carry OTHER lanes'
  uncommitted working-tree edits (present in git status
  before this lane started); the wall re-cut is those
  lanes' maintenance rule, not this lane's files.

## HOOKUP SPECS for the coordinator stream (exact shapes)

1. **v1-entities population bodies carry facing.**
   Bodies from populationBodies() / the spawner active
   list ({x, y, faction, type, name, npcId}) need one
   added field: `facing` — radians (0 = +x/east,
   positive toward +y/south), a cardinal string
   ('left'/'right'/'up'/'down'), or vx/vy — witness.js's
   facingOf() normalises all three. Suggested source:
   the body's current movement heading, else its
   routine's dealt heading. witness.js adopts the SAME
   body objects per tick (state is a WeakMap on the
   body); do not copy bodies per tick or perception
   state resets.
2. **main.js emits crime events.** One shared system:
   `const witnesses = createWitnessSystem({ governor,
   bus: gameBus })` beside the S1 governor boot. Where a
   flagged act resolves (dealing completion in the
   encounter runner, digSleeper firing, a wall piece
   filed, a burn verdict, the swing verb), call per
   tick while the act is live:
   `witnesses.observe({ id: actId, kind, x, y,
   visibility: Stealth.visibilityOfBody(playerBody,
   lightAt(player)) }, populationBodies(), { dtS })`
   — actId stable across the act's ticks so exposure
   accumulates. Then `witnesses.update(dtS)` per frame
   beside the other stepIntegration ticks. Reactions
   are the records' `reaction` field: the loop renders
   confront/flee/watch from them (Lane E's content
   reads the same field); reports need no loop code —
   they land on the governor by themselves.
   `witnesses.interrupt(bodyId)` is the counterplay
   hook for the interact path (reach the witness first).
3. **Awareness rendering (optional, same stream):**
   `witnesses.awarenessOf(body)` per population body →
   draw the existing faction glyph + state shape
   (never colour-only, WO-X04).

## G4 draft — §WITNESSES (for the manual fold-in)

**How.** Every body on the block has eyes and a facing.
When a flagged act happens — a sale, a dig, a piece
going up, a burn, a swing — the witness system asks, for
every body present: was it inside your noise radius
(heard), and was it inside your vision cone long enough
(exposure × time × their perception, scaled by how
visible you were standing there). Whoever saw decides
what to do from a printed table — by who they are and
what you did: grandmothers confront, security reports a
sale, dealers mind their business until you burn
someone. A report is not instant: the witness walks it
to a phone, or radios it if the law is standing there,
and it only counts when it arrives — unless you reach
them first. When it lands, the law's meter moves, and
the patrols lean harder, through the same books as
everything else.

**Why.** A crime nobody sees is a menu choice; a crime
somebody sees is a story. The genre learned this from
Party Hard's phone run and Monaco's warning civilians:
the witness is what turns stealth from a stat into a
social game — who is standing where, facing which way,
in what light, becomes the player's real opponent. And
because perception is geometry, never dice, a report
against you always has a name, a route, and a number of
seconds attached. You were not unlucky. Marla was
standing right there.

**ELI25.** Stealth game perception, minus the casino:
cones and noise radii are dealt numbers you can read
before you commit (the noise radius is a dial the act
itself carries), visibility is arithmetic on light,
speed, and what's in your hand — stand still in the
dark and the math says exactly how much harder you are
to see. The reaction table is data, so new casts (Lane
E's waves) change who reacts without touching the
machine. Reports ride the governor's existing LAW path
— one suspicion economy, two feeders (dealing heat,
witnesses), no forked pools to reconcile later.
