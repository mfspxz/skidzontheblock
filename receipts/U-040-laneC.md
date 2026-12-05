# U-040 — Lane C receipt (Wave 16, Unit 3)

Package line (docs/production-package/PRODUCTION-PACKAGE.md):
"Log off after carrying $50 in cash; return to find 70% ($35)
lost (randomized via `player.js` `sleepAndDug()`). Verify
locker (if unlocked) contains only 30% ($15) as 'safe cash'
(stored in `player.js` `locker` object), and bloodstains
(if applicable) log the event in `v1-economy.js`
`transactions` array (hash-sealed)." Files: client/js/player.js,
client/js/v1-economy.js. Deps: U-036, U-039 (both landed).

## 1. THE AUDIT — TWO PACKAGE CLAUSES SUPERSEDED BEFORE BUILD

(a) **"randomized 70%"** — pre-doctrine flat-chance language,
flagged when the CHANCE DOCTRINE landed. A percentage roll
deciding what the street took while you were gone is
doctrine rule 1/2's banned output roll. SUPERSEDED: the
loss is whatever the dealt night's simulation takes.

(b) **"stored in `player.js` `locker` object"** — conflicts
with the standing GAP-1 coordinator ruling (queue,
2026-11-23): the locker lives on the ACCOUNT (stain.js's
model, spec §3.7), not on the character/player. The
vault follows the ruling: `safeCash` is a field on the
account record. player.js hosts the FUNCTION (the package's
named home for `sleepAndDug()`); the account is data it
operates on, the same posture dawn.js takes toward the
governor. stain.js is not edited by this unit.

## 2. WHAT WAS BUILT

**player.js `sleepAndDug({ account, character, placement,
night, seed, at, replayRefFor, dials, economy })`** — the
logoff/return resolution:

1. The away night resolves through **sleep.js
   `simulateNight`** — the same dealt-night simulation
   that resolves any sleeper (CHANCE FIX wave): diggers
   dealt onto their routes search the placement the
   character was left in; detection accumulates as
   exposure × time × perception past the spot's barrier
   time-cost; a dig fires only on a threshold crossing.
   The dig's haul is stain.js `digSleeper` unchanged —
   the doctrine's named remainder ("what a dig DOES":
   10–90% of cash ON HAND, from the night-seeded stream,
   so the whole partition replays from the deal).
2. **The sweep**: cash surviving on hand moves to
   `account.safeCash` and the character's purse zeroes.
   The partition CONSERVES by construction:
   `cashBefore = stolen + swept`, asserted in the suite.
   The character returns with empty pockets; what they
   kept is in the vault; what they lost has names.
3. **The vault is structurally dig-proof and death-proof**:
   digs (digSleeper) and death (applyDeath) only ever
   receive the CHARACTER; the account's fields are never
   in their reach. Proven in-suite: a second Shovel night
   against an emptied character takes 0 and the vault is
   byte-unchanged; later nights sweep into the same vault.
4. The night report rides the partition (`report`, `digs`,
   `movedOn`) — a dealt sweep moving the sleeper on cuts
   the night short exactly as it does for an in-game
   sleeper, cash untouched by the sweep itself.

**v1-economy.js `recordDugEvent({ dug, source, at })`** —
the package's bloodstain log, in the U-039 tax-notice
shape: a sealed history entry that moves nothing in the
pool (cashDelta 0; the purse figures ride the sealed
record, exactly as the confiscation split rides the tax
record). `entryCore` gains `dug` ONLY when present — the
U-039 conditional-join pattern — so every pre-U-040 seal
computes identically (economy_core 67/67 unedited proves
it). When sleepAndDug is handed an economy, it logs one
'dug' entry per dig (digger, route, hour, exposure,
stolen, fraction, purse before/after, cause) and one
'safe-cash' entry for the sweep (swept, vault after,
spot, tier). A dug event without a dug record is refused
(`invalid-dug-event`).

## 3. DOCTRINE COMPLIANCE, CLAUSE BY CLAUSE

- The loss is DEALT + SIMULATED, never rolled: roster,
  routes, weather and sweep come from the night's finite
  bags (dealNight) or a hand-dealt night object; detection
  is composed state (exposure accumulation vs the spot's
  physical barrier/visibility). Rule 1, rule 2.
- No percentage anywhere in the decision path. The only
  fraction is digSleeper's haul INSIDE a dig that the
  simulation already caused — the doctrine doc names
  digSleeper unchanged as what a dig does; its stream is
  seeded from the night's seed, so it is dealt state,
  not a live roll. Rule 3's remainder, as documented.
- Shown numbers are true numbers: the partition reports
  the simulation's actual totals; the pinned suite vector
  (below) is the dealt outcome, reproducible byte-for-byte.
  Rule 4.
- Every loss is traceable: each dig carries diggerId,
  routeId, hour, exposure and the cause string, in the
  partition AND in the sealed economy entry. Rule 5.
- **The package's 70/30, re-read**: one outcome its
  banned roll could produce. The suite's dealt night
  (Shovel, clear, street collapse spot, $50) partitions
  $20 lost / $30 kept — different numbers, honestly
  arrived at, and a quiet dealt night partitions $0/$50.
  The rate is the night, not a constant.

## 4. ACCEPTANCE — tools/locker_dug_test.mjs, 24/24

Fixtures are sleep_test's proven ones (the spot registry;
the hand-dealt Shovel night that digs a street sleeper at
(33, 44)). Scenarios: the package scenario (dug; partition
conserves; pinned dealt outcome stolen $20 / swept $30,
fraction 0.4172, hour 0; pockets empty; vault holds the
$30; locker items byte-identical; rep untouched; the dig's
dreamStain landed on the account); the quiet night ($0 /
$50); determinism (byte-identical digs across runs); the
vault (second night takes nothing; accumulation); the
economy log (one sealed entry per dig + the sweep; pool
unmoved; verifyHistory ok; a tampered dug figure fails as
seal-mismatch naming the entry; a stripped sweep seal
fails as unsealed-entry; record-less events refused);
input discipline (missing account/character/placement
throws — no silent partition).

Family after the build, ALL GREEN: locker_dug 24,
economy_core 67, street_tax 35, blanket_pricing 37,
sleep 53, stain 38, save_schema 27, full_life 46,
dawn 15, boot OK.

## 5. CALLER WIRING (integration pass, the U-035/U-039 posture)

sleepAndDug is a pure resolution over handed-in state —
nothing calls it from the loop yet. The integration pass
wires it at session return: the save envelope's savedAt
(U-023's resumeFromMs world) deals the away night(s), the
placement is where the character was left (placementFor
over the spot registry — a log-off in the open IS the
street-tier in-place placement, sleep.js's own rule), and
the partition report is what the return screen reads.
Passing the live Economy logs the event; omitting it
leaves the bloodstain in the account's dreamStains alone.

## 6. G4 MANUAL DRAFT — §DUG WHILE YOU WERE GONE

**How.** Log off and the block keeps your body where you
left it. On return, the game deals the nights you missed
and simulates them exactly as if you had slept through
them at the keyboard: the diggers dealt onto their routes
search your spot, and whether they find you is exposure,
time, weather and the spot's barrier — never a dice roll
against your wallet. Each dig that lands takes what a dig
takes (a dealt fraction of the cash ON HAND) and writes
its name, route and hour into the night report and into
the economy book as a sealed entry. Whatever cash
survives on your body is swept into your account's
safe-cash vault before you take control again: you come
back with empty pockets, a vault balance, and a named
accounting of the difference.

**Why.** The old text rolled 70% because a flat number is
easy to write and impossible to argue with — which is
precisely the dishonesty the chance doctrine exists to
kill. A loss you cannot trace teaches nothing and trusts
no one. Dealing the away night through the same
simulation as every other night means logging off is a
DECISION with knowable shape: leave your body in a
lockup-tier spot with a real barrier and the dealt
diggers mostly cannot reach you in time; collapse in the
open on Hastings and Shovel's route is a fact about the
world you chose to sleep in. The vault exists so the
lesson is not total: the locker principle — the account
endures, the character is mortal — applied to cash.
What the street cannot reach, it cannot take; what it
takes, it signs for.

**ELI25.** You left your guy sleeping on the block with
$50 in his pocket and went to bed in real life. The game
does not roll dice to rob you. It deals the night like a
hand of cards — who is out prowling, which routes they
walk, what the weather is — and plays it through. If
Shovel's route passes your spot and he searches long
enough to beat the spot's barrier, he digs you, and the
report says "Shovel, Hastings route, hour 0" — a loss
with a return address. Whatever he did not take is not
left in the pocket for tomorrow's digger: it goes into
your safe-cash vault, which lives on your account, where
no digger and not even your own death can reach it. Log
off somewhere with a door that locks and the same night
usually takes nothing. The danger was never a
percentage. It was an address.
