# Receipt — WO-011 FULL-LIFE ACCEPTANCE HARNESS (Lane B, Wave 3)

Status: DONE. tools/full_life_test.mjs — 46 checks, ALL PASS,
exit 0. Regression sweep after the change, all exit 0:
boot_test BOOT OK, telemetry_test 29, stain_test 38,
sleep_test 53, survival_test OK, jobs_test 46,
wo005_status_test PASS, wo006_factions_test PASS.

## What the harness proves (the Phase 0 exit gate, in code)

One scripted life composed from the REAL modules — no module
was edited; composition happens in the harness:

  birth → earn → climb → eat → the dealt night → collapse →
  death → the haunt → closure.

- EARN: 2 errands on the fixture twin pay 238c + 250c; every
  job receipt's governor transition is proposed to the governor
  and accepted; facade cash == governor cashHandled, cent for
  cent (488).
- CLIMB: statusOf() shows T1 with every need met (rep 30 ≥ 25,
  cashHandled 488 ≥ 250); requestPromotion verifies and commits;
  the promotion appears in the telemetry log, derived from its
  receipt.
- THE BODY: survivalEffects() from a LIVE storm reading
  (weatherCode 95, −12 °C) returns wetRate 1 / coldRate 1.5 and
  drives survival.js; a sheltered day still drains hunger and
  rest; applyEat restores hunger as a named event.
- THE NIGHT (CHANCE-DOCTRINE): seed scan deals nights until one
  digs a street sleeper — seed 1, rain, roster Kid Gloves +
  Marla; Kid Gloves digs on route-alleys at hour 0. The SAME
  dealt night re-run on the real character reproduces the dig
  exactly (digger, route, hour, fraction). Every dig's cause
  string names digger + route + hour + exposure; the dream
  stain lands on the owner per dig. Control: same night, lockup
  physics, same coordinates — 0 stolen vs 203.
- COLLAPSE: awake, unsheltered, in the storm at the 3 AM hazard
  peak — collapse at tick 40 with damageByCause exposure 41.6 /
  exhaustion 1.6. Death cause: 'collapse'.
- DEATH: applyDeath writes the stain (character, place, named
  cause) before clearing the character; locker byte-identical
  across death; sealed replay loads back. governor.startLife()
  archives the life whole — the archived chain audits clean and
  contains the promotion receipt; the new life opens at T0/0
  with rep 30 persisting.
- THE HAUNT: a new character walks the 113 px to the stain;
  touch marks it viewed; stainPlayback replays a valid sealed
  log that ends on the death frame at the exact fall position.
- CLOSURE: telemetry — derived from receipts alone — accounts
  for every governor receipt issued across both lives (5/5 in
  this run), seal for seal. The harness prints a closure ledger:
  every step of the life carries a receipt or a named cause.

## Composition gaps — EXACT, for the coordinator's integration pass

GAP-1 (character shape): there is no single character object.
systems/character.js createCharacter(account) returns
{accountId, alive, locker}; stain.js createCharacter(name)
returns {name, alive, cash, inventory, respect, tier}; jobs.js
requires {name, tier, cash} and mutates .cash. The harness
builds a facade merging all three. Related: the LOCKER lives
on the character in the systems model and on the account in
stain.js — spec §3.7 says account property; stain.js follows
the spec. Fix: one canonical character factory; locker on the
account everywhere.

GAP-2 (governorTransition shape): jobs.js emits the transition
nested — {type, data:{amount, source, jobId}} — while
governor.propose reads FLAT whitelisted fields {type, amount,
source}. depot.js already emits the flat shape
(receipt.data.governorTransition.amount, per depot_test). Two
shapes exist; only the flat one composes with the governor
without an adapter. The harness adapts jobs' shape explicitly
and asserts the governor's verdict per receipt. Fix: jobs.js
emits flat (or a shared adapter lands in systems/).

GAP-3 (tier truth is split): the governor folds tier from
receipts; jobs.js gates on character.tier as a plain field;
stain.js stamps the stain with character.tier. Nothing syncs
them — after a promotion the caller must mirror
governor.totals().tier onto the facade or jobs keep gating on
the stale tier. The harness mirrors by hand and asserts it.
Fix: facade tier becomes a getter over governor totals at
integration.

GAP-4 (two rep ledgers): stain.js account.rep is a bare number
that applyDeath tithes; the governor's account chain is the
receipted rep and persists UNTITHEED across startLife(). The
harness keeps stainAccount.rep at 0 and reads only the
governor's. If main.js ever reads both, they diverge at the
first death. Fix: governor is the rep truth; retire or sync
stain account.rep at integration.

GAP-5 (minor): the governor exposes archivedLife(index) but no
archived-count accessor; callers must keep the count from
startLife()'s return value. Workable; noted.

SEAM (not a gap): survival.js returns damage for the caller to
apply and never touches another system's state — there is no
health pool anywhere in the composed set. Death in the harness
comes from the collapse event with damageByCause as the named
evidence. Integration needs to decide who owns health.

## Note on the WO-X02 commit

Unit 1's files (docs/PLAYTEST-PROTOCOL.md,
client/js/systems/telemetry.js, tools/telemetry_test.mjs,
receipts/WO-X02-laneB.md) were staged by me and swept into the
coordinator's queue commit 57741e6 when our git operations
crossed (index lock). Content intact, all four files, 617
insertions; signatures were taken before the commit. Same
factory phenomenon as Lane B Wave 1; no history rewritten.

## Files

- tools/full_life_test.mjs (new)
- Composed read-only: systems/governor.js, systems/character.js,
  systems/telemetry.js, jobs.js, sleep.js, stain.js, survival.js,
  weather.js, replay.js — none edited.
