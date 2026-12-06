# Ledger — money and reputation are receipts

Last verified: 2026-12-06 by reading `client/js/systems/governor.js`
and by `tools/rickshaw_robbery_test.mjs` asserting receipt counts on
a live chain.

## Shape

Two append-only chains, each sealed with a cyrb53 rolling hash, so a
rewritten middle is detectable:

- **account chain** — standing changes to who you are:
  `rep-grant`, `burn-note` (`governor.js:215` for rep-grant).
- **life chain** — this life's transactions: `cash-handled`,
  `spend`, `faction-action`, `faction-adjust`, `burn`, `promotion`
  (`governor.js:223` for cash-handled). A `burn` can push a
  `rep-grant` onto the account chain too (`governor.js:280`).

`FACTION_IDS = ['DEALERS', 'OUTREACH', 'SECURITY', 'LAW']`
(`governor.js:26`). Anything naming another faction is a data error.

## Rules that are not negotiable

1. **Totals are folded from receipts on read** (e.g.
   `governor.js:132,137`) — no cached cash, no cached rep. Writing
   the field instead of appending the receipt is how a save gets a
   number nothing can explain.
2. `restoreChains()` is the **only** wholesale write. It exists for
   loading a sealed history, not for editing one.
3. `auditChain` is exported and `verifyChain()` returns
   `{ ok, accountReceipts, lifeReceipts }`. A gate that claims a
   consequence happened must read the receipt, not the purse.
4. `data.source` is the identity of a payout. Missions pay as
   `mission:<id>:<outcome>` (e.g.
   `mission:rickshaw_robbery:kept`), so a double-pay is a count of
   receipts with one source, which is what "collect the consequence
   exactly once" is actually tested against.
5. Money moving in ordinary play must work **offline**: the chain is
   local and sealed; sync reports it, it does not authorise it.

## The known wart

`state.mission === 'soup_courier'`'s completion still pays through a
hand-written `changeCash(20)` rather than a `cash-handled` receipt.
The rickshaw gate asserts that the two money systems never both pay
for one beat, and its own payout is receipt-only. Migrating the soup
onto the chain is open work — see findings.

## What a reload must look like

A fresh boot on a captured save re-syncs: the completion is recorded
as **observed** (`observed-layer`), and a boot re-sync pays nothing
again. The gate asserts exactly one `cash-handled` receipt per
mission source across a reload, and that the boot's own accounting
after re-sync did not add a second.
