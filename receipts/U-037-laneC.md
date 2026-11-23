# U-037 VENDOR AI + ROUTINES — DISPOSITION + REMAINDER BUILD (Lane C, Wave 16, Unit 2)

Status: DONE — audited clause by clause; the proven
clauses are cited, the unproven remainder is built,
tested, signed, committed.
tools/vendor_train_test.mjs: **47 checks, ALL PASS**
(new suite — unlisted in the regression manifest; the
guard will name it for Lane D, the designed posture,
as with street_tax_test in Wave 15).
Regressions at unit end: vendor_cycles 48/48,
npc_routines 260/260, npc_spawn ALL PASS,
weather_overrides 61/61, population 34/34,
economy_core 67/67, merch_zones 48/48,
blanket_pricing 37/37, street_tax 35/35,
zone_derivation 42/42, bar_crowds 55/55,
zone_encounters 27/27, credits 61/61, boot OK.
Two census assertions in Lane C's own suites were
updated for the new cast member (see §4); one real
integration find is in §3.

## 1. The package line

U-037 [ECONOMY] Vendor AI + routines — files:
`client/js/npc.js`, `client/js/v1-merch.js` — test:
*"Wait 30 in-game minutes at a corner bench; a vendor
spawns with 30% 'hungry' (visible as blinking stomach
icon), then respawns with 80% 'supplied' after a
SkyTrain arrival (GTFS-RT trigger). Verify their
`merch-block.json` slot fills with 5x 'Black Market'
(fixed price: $12) and 3x 'Snacks' ($3)."*

## 2. Clause-by-clause audit

| Package clause | State | Evidence |
|---|---|---|
| A vendor spawns and works a routine | PROVEN (U-028/U-031/U-034) | dealCast + spawner deal vendors by zone; routineStateAt deals identity circuits; npc_spawn 674, npc_routines, vendor_cycles |
| Vendor stock tracked as a dealt ledger | PROVEN for the lane-circuit vendor (U-034) | vendorStockAt: crate/held/alley/soldTotal folded from the day's start, conservation asserted; vendor_cycles 47→48 |
| 'Black Market' at a fixed price of $12 | PROVEN as data (U-036) | v1-economy.js catalog `black_market` buyPrice 12 (its description names U-037); registry line calls it "the U-037 fixed price"; economy_core 65→67. Priced on blanket ground by U-038's one core (blanket_pricing 37/37) |
| A vendor whose slot is Black Market + Snacks | **NOT PROVEN — built here** | No vendor carried either good; 'snacks' existed nowhere in the tree (grep: one dialogue joke in sros.json) |
| Vendor need-states 'hungry' / 'supplied', hungry visibly iconned | **NOT PROVEN — built here** | No need-state existed on any vendor surface |
| Resupply triggered by a SkyTrain arrival (GTFS-RT) | **NOT PROVEN — built here** | transit.js classified skytrain routes and dealt vehicles, but exposed no arrival derivation and nothing coupled transit to a vendor |

## 3. What was built (the remainder)

**Data.** A bench vendor, `eli_2018` (Eli, vendor,
DEALERS), whose circuit stands at benches_south —
the package's corner bench. His vendorCycles record
is `feed: 'train'`, station "Main Street-Science
World", and carries the package's slot verbatim:
goods 5x black_market @ $12 + 3x snacks @ $3,
soldPerStop 1. 'snacks' gained a registry line,
registry-only under coordinator ruling (c) — proven:
`Economy.addItem('snacks')` still refuses
'unknown-item'; his stock lives in his own ledger,
like Tina's syringes. The record also names
`merch: 'black_market'` (his headline line) —
v1-merch's validateRegistry requires a registry line
for every vendorCycle's merch, and it threw on the
goods-only record at install; the validator was
right to demand the headline, the record now carries
it, and economy_core's traded-item sweep reads it.

**Code (client/js/npc.js, one new section).**
- `arrivalsFromVehicleFrames(frames, stopIndex,
  kind)` — the arrival derivation: a vehicle of the
  named kind newly dwelling at the stop index, over
  frames in the transit layer's own vehicle shape.
  One derivation for the bundled sim and the live
  feed, because the frames share the shape. Pinned
  on synthetic frames (dwell counts once, leaving
  and returning is a new arrival, a bus is not a
  train) and proven against the REAL sim stepped for
  an hour (deterministic across runs; a bus dwelling
  at the same stop changes nothing).
- `trainVendorStockAt(identity, record, minute,
  arrivals, ...)` — the fold: the day starts empty;
  an arrival while he is short fills every good to
  par ('train-refill', reason 'skytrain-arrival',
  source naming the station); at a selling stop's
  begin he sells soldPerStop off the top good
  ('sold', the U-034 idiom); at a shared minute the
  fill lands before the sale. Ledger in the U-034
  shape; per-good sales conserved against fills.
- The need state is READ OFF THE BOOKS
  (needForTrainVendor): held total 0 → 'hungry',
  icon 'stomach', blink true, because naming the
  cause (day-start emptiness / sold through after
  the minute-N fill / the next train's minute);
  held > 0 → 'supplied', icon 'crate', blink false,
  because naming the train that filled him.
- Threading: vendorStateAt / dealVendorStates gain
  a trailing `extras` ({ arrivals }); population-
  StatesAt passes `options.arrivals` through — the
  U-035/U-039 caller-wiring posture. Unsupplied
  arrivals → the dealt day-start state stands and
  the state says so. Weather still moves his body
  (vendor → Carnegie cover) and not his books.

**The doctrine call, on record.** The package's
30% 'hungry' / 80% 'supplied' are flat output rolls
of exactly the class the CHANCE DOCTRINE bans, and
the doctrine supersedes them (the Wave 13 flag named
U-037 among the pre-doctrine lines). As built: he
spawns hungry ALWAYS (the day starts unstocked — a
fact of the deal), an arrival is dealt INPUT derived
from the transit layer, and 'supplied' is derived
from the fold. No percentage survives anywhere in
the unit; same dealt day + same arrivals = same
vendor, every run.

## 4. Census updates in Lane C's own suites

Adding a cast member moves two assertions that
counted the old table; both updated in place, intent
preserved:
- vendor_cycles_test: dealVendorStates now deals 2
  vendors (Tina's dealt-selling assertion kept,
  Eli's presence added). 47 → 48 checks.
- npc_routines_test: "no identity's circuit touches
  the benches at minute 0" was true of the old table
  and cannot survive a bench vendor; it now asserts
  the benches at minute 0 hold exactly eli_2018.

## 5. Caller wiring posture (integration)

The loop derives the day's arrivals from the transit
state it already steps — arrivalsFromVehicleFrames
over sim or live frames at the vendor's station stop
index — and passes them as `arrivals` to
populationStatesAt / vendorStateAt, exactly as it
will pass weather (U-035) and the tax record
(U-039). The renderer's hungry tell reads
`vendor.need.icon` / `.blink` off the state; no
renderer change is owed by this unit.

## 6. Dial-sheet note (not this unit's surface)

dial_sheet_test stands at 116/121 after this unit:
one red is my zoneNet door wiring (door 37 static —
Lane A's named flip, receipts/DOOR3-laneC.md §3).
The other four name **PARTY_DIALS** in
client/js/systems/party.js — UNTRACKED in-flight
work from another lane that landed during this
unit. Named here for the coordinator, not wired:
the DOOR2 precedent is that the door does not point
at uncommitted files. When party.js commits, its
lane proposes the door key and Lane A's flip
absorbs both.

## 7. G4 manual section (draft)

§THE TRAIN VENDOR — Eli works the benches, and the
train keeps his books. How: he starts the day with
an empty slot; when a SkyTrain dwells at Main
Street-Science World and he is short, his slot
fills to par — five Black Market at the twelve-
dollar ask, three Snacks at three — and at each
selling stop one unit comes off the top. His state
is read off the ledger: empty is hungry, and the
state carries the blinking stomach to prove it;
stocked is supplied, and the state names the train
that filled him. Why no dice: the package once
rolled for his hunger — thirty percent hungry,
eighty percent supplied — and a vendor whose
stomach is decided by a number in a table is a slot
machine wearing a simulation's clothes. As built,
you can scout him: read his slot, read the
timetable the transit layer deals, and know before
he does when he eats. Every movement in his ledger
names its cause, and the same dealt day deals the
same Eli, every run. ELI25: Eli doesn't roll to be
hungry. He's hungry because his box is empty, and
he's supplied because the train came — and both
facts are written in his book for anyone to check.
