# Receipt — WO-202 COSMETICS + SLOTS (Lane B, Wave 9, Unit 2)

Status: DONE — built, tested (27/27 harness). Spec
7.1–7.3 / dev plan WO-202.

## Scope note (plan vs brief)

The brief's expected shape for WO-202 was a client
store surface (browse, owned view, purchase attempt).
The PLAN's WO-202 text is: "§7.1 launch SKUs (outfits,
phantom skins incl. golden stain, locker/inventory/
character slots, titles, the pigeon); rendering on
ghosts/stains/sleepers", acceptance "§7.2 NEVER LIST
audit is a release-blocking checklist with a named
reviewer; a bought outfit renders on the buyer's ghost
in a second client's world." Per the brief's own rule,
the plan's scope was built; the brief's surface is the
vehicle (systems/store.js carries catalog browse, the
owned view, and the purchase attempt with the refusal
surfaced verbatim) — and spec 7.3's line stands: there
is NO in-game storefront screen in the flagship (C1);
purchase happens on itch / the game's site.

## What shipped

- client/js/systems/store.js — createStoreClient over
  the '<account>:store' stream:
  * catalog(): server copy online; offline, the last
    server copy (source:'cache') or the bundled catalog
    (source:'bundled') — always labelled (C3).
  * entitlements(accountId): any account's fold (the
    public read spec 7.3 runs on). Served entries are
    re-verified (chain seals) and re-folded client-side
    before display; a broken chain or a lying fold is
    withheld with its code, never shown.
  * purchase(): the swap-point refusal surfaces
    verbatim ('payment-not-configured', provider
    named); this client has NO purchase queue — an
    offline attempt returns 'offline', queued:false,
    and status().pending is 0 by construction.
  * grant()/revoke(): the operator grant path on the
    same client, so one code path exercises the
    mechanics.
  * Cosmetics: resolveCosmetics (deterministic: first
    owned per category, catalog order), skinForGhost
    (stain.js's base skin dressed by an owned phantom
    skin — the golden bloodstain overrides any cause),
    drawCosmeticGhost (base ghost + outfit trim band +
    title + the pigeon, canvas calls only, stub-safe).
  * Slots: slotBonuses / lockerCapacity /
    inventoryCapacity re-exported from the shared
    catalog; STORE_DIALS.lockerBaseSlots is asserted
    equal to STAIN_DIALS.lockerSlots in the suite, so
    the store's base can never drift from stain.js's.
- docs/store/NEVER-LIST-AUDIT.md — the 7.2 checklist,
  release-blocking, reviewer NAMED (Zachary Cameron,
  principal; his signature line is the release gate and
  is unsigned — his act). The automated half runs in
  both suites and at Worker module scope.

## Acceptance — tools/wo202_cosmetics_test.mjs, 27/27

- Dial agreement + capacities: locker 4+8=12 with two
  copies, inventory 8+2, character +1; empty fold keeps
  the base locker exactly.
- Resolution: first-owned-in-catalog-order dresses;
  unowned categories resolve null, never invented.
- Dressed skins: dug death (base 'clutch') wearing the
  golden skin renders golden at the golden alpha; no
  entitlements -> the base skin byte-identical; a T4
  death is golden by tier with no skin owned.
- THE ACCEPTANCE: A is granted outfit + golden skin +
  title + pigeon; A's stain is written in the haunting
  record shape; client B (a second identity) reads A's
  entitlements, resolves the skin, and the recorded
  canvas calls in B's render show the golden body
  (#ffd94a), the Night Runner trim band (#9fb6ff), the
  pigeon (#8d9299), and the 'Night Mayor' title text.
  An unentitled ghost draws none of it. After A refunds
  the outfit, B's next render shows the ghost without
  the band — the skin (not refunded) still golden: the
  fold is the single source of dress in every world.
- Offline labels: bundled -> server -> cache for the
  catalog; entitlements degrade to labelled local-only.

## Deferred / named

- The wardrobe picker (choosing WHICH owned outfit
  dresses you) is a UI concern for a later order;
  resolution here is the deterministic default.
- Episode entitlement EFFECT (the district gate) is
  WO-203's build; the SKU + entitlement kind exist.
- Live smoke: tools/wo201_wo202_live_smoke.mjs, 14/14
  against production — including B reading A's
  entitlements live and resolving A's ghost golden,
  and the refund undressing it on B's next read.

## G4 manual section (draft, for the SupDox fold-in)

§DRESSED FOR THE HAUNTING. The shop window is not a
screen; it is other people's worlds. What you buy is
worn by your ghost — the stain you leave, the sleeper
someone finds — and every client that renders you reads
your entitlement chain and folds it themselves before
dressing you, so a coat you refunded comes off in
strangers' games too, and a coat you never owned cannot
be drawn on you by a lying server. Slots work the same
way: your locker's size is arithmetic over receipts
(base four, plus four per copy, capped by dial), not a
number stored somewhere. Why render from the fold and
not a profile field: a profile field says what a server
claims; the fold is what the receipts prove — and in
this game the receipts are the only witnesses that
never blink. ELI25: you don't carry a photo of your
coat; you carry the receipt book, and every world you
haunt adds it up before it lets you wear anything.

## Files

- client/js/systems/store.js (new)
- docs/store/NEVER-LIST-AUDIT.md (new)
- tools/wo202_cosmetics_test.mjs (new, 27/27)
- tools/replay_regression.mjs (manifest: +2 suites)
