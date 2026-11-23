# RECEIPT — WO-006 FACTIONS + RESPECT (Lane B)

Date: 2026-11-23 · Builder: Lane B · Spec: DESIGN-SPEC §3.3 ·
Deps: WO-005 (governor + dials, commit ffe72da) · Gates:
G1–G4 checked (all amounts/thresholds/bands are dials;
manual section below).

## Audit findings (what existed)

- `client/js/systems/economy.js` — the jam dealing stall.
  Its buyer "factions" are product tribes (down/rock/side),
  and jam trust is CONFIG.TRUST (burn −30 tribe / −10
  global). It emits served / wrong-bag / missed-bag events
  but keeps NO spec meters: no DEALERS / OUTREACH /
  SECURITY / LAW, no opposed pairs, no gates. It is a
  WO-007 surface (jobs); NOT modified.
- `client/js/v1-entities.js` — police behaviour runs on jam
  `state.suspicion` thresholds (>10 observe, >60 pack/jail)
  hard-coded in `updatePolice`. No faction meters feed it.
  NOT modified; the wiring note below is the integration
  path.
- Nothing else in the repo modelled spec factions. WO-006
  was greenfield inside `systems/`, on the WO-005 governor.

## What was finished

- `client/js/systems/factions.js` — the factions facade
  over the governor:
  - `perform(governor, actionId)` commits a dial-table
    opposed-pair action as a governor transition; the
    receipt stores the concrete resolved effects, so later
    dial changes never reinterpret history.
  - `adjust(governor, faction, delta, source)` for
    system-computed single-meter effects (still receipted).
  - `checkGate(governor, gateId)` — faction gates and tier
    gates from the dial sheet, returning current vs
    required so the UI can show why a door is shut.
  - `priceMultiplier(governor)` — dealer price bands on the
    DEALERS meter (0.9 / 1.0 / 1.1 / 1.25 at shipped dials).
  - `patrolPressure(governor)` — LAW attention as a band
    function of the LAW meter: level 0–3 with suspicion
    floor, patrol speed scale, and aggro radius per band.
  - Meters are read from `governor.totals()` — folded from
    receipts, clamped per-step at the dial bounds.
- Dial additions live in `systems/dials.js` (WO-005 file):
  the action table (spec pairs first), gates (crew-work,
  dealing-by-tier, couch, squat, dealer audience), price
  bands, LAW bands, burn effects.

## Acceptance evidence

`node tools/wo006_factions_test.mjs` — 31/31 checks PASS:
- Spec §3.3 examples exact: dealing → DEALERS +10 / LAW −10
  with OUTREACH and SECURITY untouched; outreach-work →
  OUTREACH +10 / DEALERS −10. The two shipped extension
  pairs (security-shift, inform) likewise move only their
  two meters. Unknown actions reject with meters unchanged.
- Clamping: 30 dealings pin DEALERS at +100, LAW at −100.
- Gates: crew-work closed at DEALERS 29, open at 30 (dial
  min 30); raising the gate dial to 31 closes it again;
  couch/squat/audience gates behave at their dials; the
  dealing job's tier gate is closed at T0 and T1 and opens
  at T2 (governor promoted on receipts in the same test).
- Prices: multiplier steps 1.1 → 1.0 → 0.9 → 1.25 exactly at
  the dial band boundaries (0 / 20 / 50 / −30 probed).
- LAW pressure: level boundaries probed at LAW 20/19,
  −19/−20, −49/−50; floors 0/10/35/60; monotone non-
  decreasing as LAW falls through [20, 0, −20, −50, −100].
`node tools/wo005_status_test.mjs` — still PASS (30/30).
`node tools/boot_test.mjs` — BOOT OK, 180 frames, zero throws.

## Wiring notes (for the main.js / v1-entities owners)

1. Police pressure: in the frame loop, compute
   `const p = Factions.patrolPressure(governor)` and feed
   v1-entities a state whose `suspicion` never drops below
   `p.suspicionFloor` while LAW pressure stands; scale
   police `speed` by `p.patrolSpeedScale` and the pack
   trigger radius by `p.aggroRadiusPx`. `updatePolice`'s
   hard-coded >10/>60 thresholds can then retire in favour
   of the band values.
2. Stall bridge (with WO-005 note 2): `served` at the
   systems/economy stall → `Factions.perform(governor,
   'dealing')`; outreach job completions (WO-007) →
   `'outreach-work'`; security shifts → `'security-shift'`.
3. Prices: multiply dealer-facing prices by
   `Factions.priceMultiplier(governor)` at quote time.
4. Jobs/spots UI: ask `Factions.checkGate()` before
   offering crew work, the couch, the squat, or faction
   audiences; render `current` vs `required` on refusal.

## SupDox manual section (G4 — fold into SKIDZ-MANUAL.md)

### Respect: four meters, every action costs somebody
[PREVIEW — in the systems build, lands in-game with the
jobs wiring]

The block keeps four opinions of you: DEALERS, OUTREACH,
SECURITY, LAW, each from −100 to +100. Almost everything
you do moves two of them in opposite directions. Dealing
makes the dealers warmer and the law colder. Outreach work
does the reverse trade with the dealers. There is no action
that pleases everyone; that is the game.

Respect is a key ring. Crew work opens at DEALERS 30. A
couch to sleep on — the good sleep, the safe sleep — is an
outreach favour at OUTREACH 30. Dealer prices literally get
better as their meter climbs and worse as it falls. And LAW
is not a wanted star: it is weather. The colder the law's
opinion, the harder patrols lean — faster cars, wider eyes,
a floor of suspicion you cannot wait out. Warm it back up
the slow way, or live like weather is coming.

ELI25: four thermometers, one pair of hands — every time
you warm one up, you cool another one down. Doors around
the block are locked to thermometer readings, not keys.

## Files

client/js/systems/factions.js (dials shared with WO-005),
tools/wo006_factions_test.mjs, this receipt.

## Signing status

BLOCKED 2026-11-23: `pl wsign` could not run — the proof-ledger
CLI binary is not present on this VM (PATH, ~/workspace/bin,
~/.cargo/bin, and a full filesystem search all came up empty;
~/workspace/proof-ledger holds docs only, no built binary).
Sign this receipt and the unit files the moment the tool is
restored: `pl wsign op=sign file=receipts/WO-006-laneB.md`.

## Signing status — CORRECTED 2026-11-23

The BLOCKED note above was wrong. The `pl` binary exists at
~/workspace/proof-ledger/pl (and rs/target/release/pl); it is
simply not on PATH, and the first filesystem search was still
running when the note was written. Signing is DONE: this
receipt, the WO-005 receipt, dials.js, governor.js,
character.js, trust.js, factions.js, and both acceptance
tests are signed (key_id d452a6b7bdefd1ac, manifest
~/workspace/proof-ledger/signatures/manifest.jsonl) and
verify OK with `pl wsign op=verify`.
