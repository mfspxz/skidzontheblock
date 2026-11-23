# Receipt — WO-201 ENTITLEMENT LEDGER (Lane B, Wave 9, Unit 1)

Status: DONE — built, tested (50/50 harness), DEPLOYED,
smoke-tested live (14/14, shared with WO-202). Spec 7.4
/ dev plan WO-201: ownership ledger (proof-ledger
pattern) for SKUs; purchase verification server-side;
refund revocation.

## Plan check (the plan rules)

WO-201's build text: "ownership ledger (proof-ledger
pattern) for SKUs; itch server-side purchase
verification; refund revocation." Acceptance: "purchase
-> entitlement verifies -> refund -> entitlement
revoked, earned world untouched (test)." Spec 7.1 fixes
the currency of sale: REAL MONEY only. The store
therefore never reads the governor spend transition —
in-game cash buys nothing here, by design (C2).

## What shipped

- client/js/systems/store-catalog.js — the SHARED
  catalog + fold (the WO-101 pattern: the backend
  imports this module, so catalog and fold are identical
  on both sides of the wire by construction). 15 launch
  SKUs covering every spec 7.1 category (4 outfits, 3
  phantom skins incl. the golden bloodstain, locker +4 /
  inventory +2 / character slots, 2 titles, the pigeon,
  episode-gastown, supporter pack), prices as real-money
  cents data. STORE_DIALS carries the slot caps (+12
  locker bonus, +10 inventory, +3 characters) and the
  payment provider name. NEVER_LIST + auditCatalog()
  are the spec 7.2 acceptance test as code.
- backend/src/store.js — the ledger service:
  hash-chained grant/revoke entries per account
  (entitlementSeal over prev | canonical body, the
  governor's seal family), folded on every read — no
  mutable owned-flag anywhere. Grants are idempotent
  per (sku, ref); a non-repeatable under a second ref
  is 409 'store-already-owned'; slot copies refuse at
  the dial cap with 422 'store-slot-cap-reached'.
  Revocation appends a revoke entry naming the grant's
  ref; the grant entry stays (append-only).
- THE PAYMENT SWAP POINT, named: paymentProvider(env)
  in backend/src/store.js, configured by
  STORE_PAYMENT_PROVIDER (wrangler.toml: "none"). The
  'none' provider's verifyPurchase refuses every attempt
  with 'payment-not-configured'; an unknown provider
  name refuses 'payment-provider-unavailable'. A refusal
  writes NO ledger entry, grants nothing, charges
  nothing, and moves no governor state — proven below.
  When the principal wires itch verification, the
  provider returns { ok, ref } and the worker grants
  through the same grant path with source = provider
  name; the ledger mechanics do not change.
- The GRANT PATH (how entitlements land today): signed
  Noter receipts (promo / grant refs) on the account's
  '<account>:store' stream — POST /v1/store/grant,
  /v1/store/revoke, /v1/store/purchase; reads GET
  /v1/store/catalog and GET /v1/store/entitlements
  (public read: other worlds render your ghost dressed,
  spec 7.3). identities gains store_count (schema.sql
  CREATE + ALTER comment; totals serves it).

## Live smoke (production) — 14/14, shared WO-202 script

tools/wo201_wo202_live_smoke.mjs against the deployed
Worker (bundle 238,882 B; DDL applied from schema.sql
and verified in sqlite_master): catalog serves live
(15 SKUs, provider 'none'); grants land; the purchase
attempt refuses live and writes nothing; a second
identity reads the first's fold and resolves its ghost
golden; the refund revokes live. Smoke accounts
acct-c10a4d73265b2bc7 (A) and acct-0078b17971ce2725 (B)
remain as smoke artifacts. The smoke's FIRST run caught
two real client bugs the harness had missed, both fixed
and regression-pinned in the harness (the store-only
section): (1) send() adopted the stream count only from
200 responses — the purchase refusal settles a position
too, and its body's count is now adopted before
branching; (2) resyncCount() read /v1/totals, which
404s for store-only accounts (no governor row) and
would have reset the count to 0 — the resync source is
now the entitlements read, which carries storeCount.

## Acceptance — tools/wo201_store_test.mjs, 50/50

- Audit: shipped catalog passes; a poisoned SKU
  granting `cash` fails by name; an off-7.1 kind fails;
  the server serves the audited catalog (the Worker
  also runs the audit at module scope — a failing
  catalog is a 500 at the route, never a quiet serve).
- Grant -> verify: entry lands; served chain recomputes
  seal-for-seal; client re-fold == server fold.
- Idempotence/conflict/cap: same-ref re-grant already;
  second-ref non-repeatable 409; 3 locker copies fold
  to +12, the 4th refuses at the cap and writes nothing.
- Purchase: 503 'payment-not-configured' (provider
  'none', queued:false); entries count, governor
  totals, envelope head, and life receipt count all
  byte-identical across the attempt; an offline attempt
  queues nothing (the client has no queue).
- Refund: revoke removes the outfit from the fold; the
  chain GREW by the revoke (nothing rewritten) and
  still verifies; the earned world (488 cash-handled,
  earned before the cycle) is byte-identical after;
  re-revoke idempotent; never-granted ref 404
  'unknown-grant'; a revoked ref may be re-granted.
- Forgery battery, fold unmoved throughout: wrong key
  -> 'identity-key-mismatch'; tampered content ->
  'content-hash-mismatch'; skipped position ->
  'version-vector-gap'; unregistered -> 403
  'identity-unregistered'.
- A stored chain with a corrupted seal reads as 500
  'stored-chain-broken' and the client displays nothing.

## G4 manual section (draft, for the SupDox fold-in)

§THE LEDGER OF THINGS YOU OWN. What you own in SkidZ is
not a flag on your account; it is a chain of receipts,
sealed one to the next, that anyone can add up. A grant
writes an entry; a refund writes another entry that
names the first — nothing is ever erased, so the book
always shows both the buying and the giving-back. The
governor's books (your rep, your cash-handled, your
deaths) are a different ledger entirely, and the store
cannot touch them: refunding a coat does not un-earn a
single night. Why a chain and not a database flag: a
flag can be flipped by anything that reaches it; a
chain has to be forged link by link, and the fold is
recomputed from the links on every read — here, on the
server, and in a stranger's client before your ghost is
allowed to wear the coat. ELI25: your stuff is a
receipt book, not a sticker — tear out a page and the
page numbers stop adding up, and everyone can see it.

## Files

- client/js/systems/store-catalog.js (new: catalog,
  dials, NEVER LIST audit, chain + fold — shared)
- backend/src/store.js (new: ledger service, swap point)
- backend/src/core.js (entitlement SQL, store_count)
- backend/src/worker.js (store routes, totals field)
- backend/schema.sql (entitlements table, store_count)
- backend/test/fake-d1.mjs (entitlement statements)
- backend/wrangler.toml (STORE_PAYMENT_PROVIDER="none")
- tools/wo201_store_test.mjs (new, 50/50)
- tools/wo201_wo202_live_smoke.mjs (new, live, 14/14)
