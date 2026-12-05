# Receipt — WO-101 GOVERNOR ONLINE (Lane B, Wave 4, Unit 2)

Status: DONE — built, tested, DEPLOYED, smoke-tested live.
Phase 1 opener: the §6.3 governor interface over the wire.
The client is NOT touched this wave (WO-102 wires sync).

## Live endpoints

- Worker `skidz-governor` — https://skidz-governor.cutecity.workers.dev
- D1 `skidz-governor-db` — 39e813dd-93e4-4540-a382-3b8d959645cc
  (schema applied and verified: accounts, receipts,
  archived_lives, rate_counters)
- GET /health · POST /v1/propose · GET /v1/totals?account=<id>
- Deployed rate config: 120 submissions / 60 s window per
  account — carried by core.js defaults; the same values sit
  in backend/wrangler.toml [vars] for wrangler deploys (the
  estate's cf-worker-deploy.py path uploads script+bindings,
  not vars; values are identical either way).

## Design — one semantics, by construction

The server does NOT re-implement the governor.
backend/src/core.js hydrates the actual client module
(client/js/systems/governor.js) from the account's stored
D1 chains via its liveChain() surface, calls propose(), and
persists the new receipts. Same module, same dials, same
cyrb53 chain seals. The fold was ported zero times.

Signed envelopes: {accountId, transition, prevSeal, seal},
seal = sealFor(prevSeal | canonical({accountId, transition}))
— the governor's own seal primitives. prevSeal chains to the
account's last accepted envelope (GENESIS first), so edits
break the seal and replays break the head. The control
transition {type:'start-life'} rides the same endpoint: the
life chain moves whole into archived_lives at the next
0-based life_index (mirroring archivedLife(index)), the
account chain is untouched. Honest scope note: the envelope
seal is integrity + ordering, NOT identity authentication —
account-key auth is WO-102 sync territory.

Per-account rate limit: fixed window in D1 rate_counters,
bounds from env (RATE_LIMIT_MAX / RATE_LIMIT_WINDOW_S) —
config, never constants (G3). Reads happen only while
answering a request (G2): the Worker touches D1 on player
events only; nothing polls.

Scope vs the dev plan's full WO-101 line: this unit ships
the governor slice (account service + governor + D1 receipt
chains + rate limits). The haunting index / paper registry /
surface registry D1 surfaces belong to WO-103/WO-105; R2 and
KV-dials wiring land with their consumers.

## Acceptance — node harness, 43 checks, ALL PASS

Harness choice (stated per brief): node driving the Worker's
real fetch handler against FakeD1 (backend/test/fake-d1.mjs,
which implements exactly core.js's SQL surface and throws on
anything unknown). tools/wo101_governor_test.mjs:

- Lockstep equivalence: 6 transitions (rep-grant, cash-handled
  ×2, faction-action dealing, promotion T1, burn) run through
  the local governor AND the server; after every step the
  server's receipt seals and totals are identical to local;
  every seal stored in D1 matches a local seal.
- Tampered envelope (amount 100 → 999 after sealing): 401
  envelope-seal-mismatch, totals untouched. Correctly sealed
  envelope chained to an old head: 401 envelope-stale-head.
- Governor rejections travel the wire: unearned promotion →
  422 threshold-not-met; unknown type → 422
  unknown-transition; rejected envelopes create no account.
- start-life over the wire: totals identical to local after
  startLife(); rep persists at 20 (30 − 10 burn tithe);
  archived D1 rows equal local archivedLife(0) seal-for-seal.
- Rate limit at the configured bound: with MAX=5 exactly 5
  submissions pass, the 6th is 429 rate-limited, and a second
  account is unaffected.

Deployed smoke (separate script, live): /health 200; sealed
rep-grant + cash-handled accepted (rep 30, cashHandled 488);
tampered envelope 401 on production; /v1/totals folds both
receipts. 5/5.

Deploy notes: bundle via backend/build.sh (esbuild, 24,988 B)
→ cf-worker-deploy.py (script + D1 binding). The workers.dev
subdomain needed the documented explicit enable POST —
cf-lanectl.py's subdomain-enable is broken (str/bytes bug in
its HTTP layer), so the POST was made directly through the
connector credential helper; result enabled:true.

Regression: boot_test BOOT OK; wo005 PASS; wo006 PASS;
gap_fixes 27/27.

## Files

- backend/src/worker.js (routes) · backend/src/core.js
  (envelope seal, D1 storage, hydration, rate limit)
- backend/schema.sql · backend/wrangler.toml · backend/build.sh
- backend/dist/worker.js (the deployed bundle)
- backend/test/fake-d1.mjs · tools/wo101_governor_test.mjs
