# WO-12 — GENDER SYSTEMS + HARASSMENT

**Lane:** Wave C, WO-12 (gender is a system). **Result: TEST-VERIFIED
in-tree, NOT wired into main.js** (integration lane's job, per brief).
New files only: `client/js/systems/gender.js`,
`tools/gender_test.mjs`. Consumed, not rebuilt:
`client/js/systems/pigs.js` (the Chauvinist Pigs machine),
`client/js/systems/charactergen.js` (residents),
`client/js/systems/witness.js` (the receipt shape — read, not modified).

## What was built

**Presentation — player-chosen data.** `PRESENTATIONS`: woman /
man / nonbinary, each a frozen record of pronouns + dialogue
address (noun / call / honorific). `createPresentation` normalises
a choice (id string or `{id}`) and refuses bogus ones;
`withPresentation(resident, choice)` attaches the record to a
charactergen resident as a NEW object; `generatePresentedResident`
is the one-call flow character creation runs. `pronounsFor` /
`addressFor` are the only readers dialogue needs. Presentation is
picked, never derived: not from the Percyphon vector, not from
appearance layers. Unchosen → address defaults to they/them, never
a guess at a body.

**Harassment — dealt to a scene, not a person.** `dealHarassment(
context, dials)` where context is `{ domain, hour, densityFactor,
day, slot }`. There is no target parameter: nothing in the inputs
can carry identity. The harasser is drawn from `pigsInDomain(
domain)` filtered to the Chauvinist Pigs; the rate is
`GENDER_DIALS.baseRate[domain]` scaled by density
(`densityFloor + (1-floor) * densityFactor`) and an hour curve
(night 1.35×, evening 1.15×, early morning 0.70×), deterministic
via streetlife's FNV hash idiom — same context, same street.
`harassmentRate()` is exported so the manual reads the number the
dealer uses.

**The encounter loop — pigs.js's machine, wrapped.**
`createHarassmentSystem()` holds pair histories (opaque
`harasserId|targetId` keys; the id is recorded, never inspected)
and steps encounters through `harasserStep` with the pair's
history — so pigs.js's own gates do the work: authored behaviours
(Old Man has no approach/escalate), and the authority-consequence
restraint (a warned pair's ESCALATE collapses to BACK_OFF).
Steps receipt the catcall, the escalation, and the back-off, each
with a cause string in the witness.js idiom.

**Bystander intervention + LAW consequences.**
`interventionFor(witness)` is a data table (role rows, then
faction rows): grandmother confronts, LAW reports, SECURITY
confronts, OUTREACH steps in, CIVILIAN watches (receipted —
evidence, not rescue), default watch. confront/step-in step the
machine with 'witnessed' → BACK_OFF. report emits the witness.js
receipt shape — `{ kind: 'law-report', faction: 'LAW', delta: -10,
source: 'harassment-report:<pig>' }`, the same delta as
`WITNESS_DIALS.reportLawDelta`, ready for the loop to feed
`Factions.adjust(governor, 'LAW', delta, source)` exactly like a
witness report — and writes 'warned-by-authority' (or 'arrested',
when the encounter was at ESCALATE: state → BACK_OFF, outcome
'arrested') into the pair history.

**Pedicab attention (WO-12's hearts).** `dealPedicabAttention`
deals '<3 <3 <3' and driver catcalls by the same scene machinery
on the pedicab domains, density-scaled — dealt by the corner,
not the driver.

## The governing reconciliation (read before "fixing" this)

WO-12's text keys differential treatment to the character's sex;
the RFC-004 addendum (GOVERNING, "portray the block specifically")
rules that behaviour and event history drive mechanics and
identity never auto-determines hostility. This module implements
the addendum: WO-12's "harassed constantly" is carried as the
block's authored street weather — the rate is a property of the
corner, the hour, and the crowd, and lands on whoever walks it.
Proven, not asserted: the counterfactual cast in the suite runs
the full loop (catcall → approach → escalate → LAW arrest)
against three targets differing ONLY in presentation (woman /
man / none) and the transcripts, receipts, histories and outcomes
are byte-identical. WO-12's remaining authored asymmetries
(drug / weapon / money offer mixes) belong to the dealing and
economy systems; they are not in this module and were not
smuggled into it.

## Proof (this lane's own runs, HEAD as left)

- `node tools/gender_test.mjs` — **34 passed, 0 failed**:
  presentation round-trip through JSON with `residentKey`
  byte-identical underneath; dealing source scan (no `target` /
  `presentation` in `dealHarassment`); bar events name only
  bar-haunting pigs; port deals zero events in 500 slots; density
  and night move dealt counts (2,000-slot casts); the legal
  harasser walk; Old Man gating; grandmother / civilian / LAW
  intervention paths; history restraint end-to-end; mid-escalation
  arrest; the counterfactual cast; pedicab hearts + catcalls.
- `node tools/pigs_test.mjs` — 28/28 (consumed module, untouched).
- `node tools/charactergen_test.mjs` — 14/14 (consumed, untouched).
- `node tools/boot_test.mjs` — OK.

## Boundaries

TEST-VERIFIED only: nothing here is wired into main.js, no
dist/ rebuild, no deploy. The LAW receipt is an object for the
loop to feed the governor — this module executes no
`Factions.adjust` itself (no governor in a pure system module,
same as pigs.js). Encounter interruption by the player (the
witness.js counterplay) is the integration lane's to wire.
