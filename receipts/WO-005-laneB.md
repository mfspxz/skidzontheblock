# RECEIPT — WO-005 CHARACTER + STATUS (Lane B)

Date: 2026-11-23 · Builder: Lane B · Spec: DESIGN-SPEC §3.1–3.2,
§6.3 · Gates: G1–G4 checked (no D1 polling; all thresholds are
dials; manual section below).

## Audit findings (what existed)

- `client/js/systems/trust.js` — 1-line stub ("Owns reputation
  and persistent burn knowledge"), no exports, no importers.
- `client/js/systems/day.js`, `systems/stealth.js` — 1-line
  stubs, no importers (not WO-005/006 surface; left alone).
- `client/js/config.js` — jam-era CONFIG only (startCash,
  tribe TRUST burn/king values). No account/character model,
  no T0–T4 ladder, no governor anywhere in the repo.
- `client/js/v1-economy.js` — solid transactional cash ledger
  (validate → plan → commit → history entry). A receipts
  idiom worth mirroring, but cash-only: no rep, no tiers, no
  verification of status claims. NOT modified.
- `client/js/v1-entities.js` — ambient NPC/traffic/service
  sim; police driven by jam `state.suspicion`. No spec
  factions or meters. NOT modified (see WO-006 receipt).

Conclusion: WO-005 was greenfield inside `systems/`, built on
the v1-economy ledger idiom and the dialogue.js pure-module
idiom. Nothing existing passed the WO-005 acceptance, so
nothing passing was rewritten.

## What was finished

- `client/js/systems/dials.js` — the dial sheet (G3). Status
  thresholds per tier (rep + cashHandled + factionMin),
  tier unlock lists, faction action table, gates, price
  bands, LAW bands, locker slots. `Dials.get/set/reset`;
  systems read dials at call time, never cache them.
- `client/js/systems/governor.js` — the Phase 0 local
  governor (§6.3 interface, in-process). Two hash-chained
  receipt chains: account (rep-grants, burn-notes — persist
  across deaths) and life (cash-handled, faction actions,
  promotions — archived by `startLife()`). `propose()` reads
  only whitelisted fields; claimed totals in a payload are
  ignored. Totals are folded from receipts on every read.
  Promotion verifies chain integrity, ladder step, and all
  three §3.2 conditions against folded totals, and records
  the dials it checked against in the promotion receipt.
  Seals are cyrb53 chain hashes (tamper-evident in-process);
  the production seal swap is ref-hash-seal (§6.2), format
  unchanged.
- `client/js/systems/character.js` — account model (§3.1:
  cosmetics, papersPublished, paintHistory; rep lives on the
  governor's account chain) and character model (locker at
  dial slot count). `statusOf()` is a pure view over governor
  totals; `requestPromotion()` names the next step and lets
  the governor verify it. This module stores no value-bearing
  numbers.
- `client/js/systems/trust.js` — stub replaced with the real
  facade its header always claimed: rep reads/grants via the
  governor; burns commit through the governor and are
  remembered on the account chain across deaths.

## Acceptance evidence

`node tools/wo005_status_test.mjs` — 30/30 checks PASS:
- Scripted life (clean sales: cash-handled $20 + rep +2 +
  dealing action, all receipted) climbs T0→T1→T2; T1 unlocks
  trike-shifts, T2 unlocks dealing; T2 evidence meets all
  three shipped dial conditions; chain verifies end-to-end.
- Forgery: promotion payload stuffed with claimed rep/
  cashHandled/meters → rejected `threshold-not-met`; T0→T2
  skip → rejected `not-next-tier`; tampered receipt copy →
  `seal-mismatch` on audit; tampered live chain →
  `verifyChain()` fails and promotion rejects
  `chain-broken`.
- Dials: raising the T1 rep dial to 100000 makes the same
  receipts insufficient; `Dials.reset()` re-opens the step.
- Death: `startLife()` resets tier/meters/cash-handled, rep
  survives (minus burn rep hit), burn knowledge survives,
  archived life chain still audits clean.
`node tools/boot_test.mjs` — BOOT OK, 180 frames, zero throws.

## Wiring notes (for the main.js owner — NOT done here)

1. At boot: `const governor = createGovernor();` +
   `createAccount(id)` + `createCharacter(account)`; keep
   the governor as the single status authority.
2. Bridge `systems/economy.js` events: on `served` →
   `governor.propose({type:'cash-handled', amount: saleTotal,
   source:'sale'})`, `Trust.grant(governor, CONFIG.TRUST.
   cleanSale, 'clean-sale')`, and (WO-006) `Factions.perform(
   governor, 'dealing')`. On `wrong-bag` → `Trust.burn(
   governor, <spec faction>)` — note the jam stall's buyer
   tribes (down/rock/side) are NOT spec factions; the bridge
   owns that mapping decision.
3. HUD: render `Character.statusOf(governor)` (tier, rep,
   next-tier needs) instead of any local counters.
4. On character death (WO-010): call `governor.startLife()`
   after the tithe transition lands.

## SupDox manual section (G4 — fold into SKIDZ-MANUAL.md)

### Status: how a nobody becomes Block Royalty [PREVIEW —
in the systems build, lands in-game with the HUD wiring]

Your account is forever; your character is not. Rep lives on
the account and survives death. Tier, faction respect, and
cash-handled belong to the character and die with them.

The ladder: T0 Green, T1 Known, T2 Connected, T3 Respected,
T4 Block Royalty. Each step up needs three things at once —
enough rep, enough total cash handled, and (from T2) enough
respect with your best faction. All three are counted from
receipts by the governor, the game's referee. Your client
can claim anything it wants; the governor only believes the
receipt chain, and a forged or edited receipt breaks the
chain and freezes promotion until it is resolved. Thresholds
are dials the operator sets, not numbers welded into the
code — a tuned block can make royalty harder or cheaper
without a new build.

ELI25: imagine the block keeps a notebook of everything you
ever did, written in pen, pages glued together. Getting
promoted is showing the notebook, not telling a story.

## Files

client/js/systems/dials.js (shared with WO-006),
client/js/systems/governor.js, client/js/systems/character.js,
client/js/systems/trust.js, tools/wo005_status_test.mjs,
this receipt.

## Signing status

BLOCKED 2026-11-23: `pl wsign` could not run — the proof-ledger
CLI binary is not present on this VM (PATH, ~/workspace/bin,
~/.cargo/bin, and a full filesystem search all came up empty;
~/workspace/proof-ledger holds docs only, no built binary).
Sign this receipt and the unit files the moment the tool is
restored: `pl wsign op=sign file=receipts/WO-005-laneB.md`.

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
