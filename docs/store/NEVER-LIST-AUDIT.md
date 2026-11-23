# NEVER LIST AUDIT — Phase 2 store (spec 7.2)

Status: RELEASE-BLOCKING. A release that adds a SKU
outside spec 7.1 fails review automatically; a SKU that
touches the never list fails this audit and does not
ship, whatever else is green.

Reviewer (named, per dev plan WO-202 acceptance):
  Zachary Cameron — principal. The ship call is his.
Builder attestation: Lane B, Wave 9 (WO-201/WO-202).
Automated half: `node tools/wo201_store_test.mjs` (audit
section) + `node tools/wo202_cosmetics_test.mjs` —
auditCatalog() runs over the shipped catalog on every
suite run and inside the Worker at module scope; a
failing catalog is a 500 at the catalog route, never a
quiet serve.

## The never list (spec 7.2, verbatim)

cash, stats, food, safety, sleep quality, respect, rep,
paint, print costs — nothing that touches survival or
status may be sold, gifted as a promotion, or bundled.

## Checklist

- [x] Every catalog SKU's kind is in the spec 7.1 list
      (outfits, phantom skins, locker/inventory/character
      slots, titles, the pigeon, episode blocks,
      supporter pack) — enforced by auditCatalog().
- [x] No SKU grants a never-list field; only slot SKUs
      carry grants at all, and only slot fields —
      enforced by auditCatalog(); a poisoned test SKU
      granting `cash` fails the audit by name
      (wo201_store_test).
- [x] Prices are real money only (priceCents, USD).
      Nothing in the catalog is purchasable with in-game
      cash; the governor spend transition is never read
      by the store.
- [x] No SKU changes survival, stats, or status: outfits
      and skins carry render data only; slots carry
      capacities only; the pigeon carries an eye.
- [x] Refunds revoke the entitlement entry and nothing
      else: governor totals, envelope head, and receipt
      counts are byte-identical across a grant -> refund
      cycle (wo201_store_test).
- [x] Purchases cannot succeed without a wired payment
      provider: the swap point refuses
      'payment-not-configured'; no fake success exists
      in code or test.
- [ ] Principal review of this checklist and the launch
      catalog (15 SKUs) before the store is announced —
      the principal's signature is the release gate.

Reviewer signature: ______________________  Date: __________
