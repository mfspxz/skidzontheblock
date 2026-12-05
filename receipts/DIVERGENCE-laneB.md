# DIVERGENCE — Lane B, Wave 8, Unit 2

Diverged-chain resolution: the step WO-102's receipt named
as integration-layer work, implemented as a sync.js
surface. When two devices settle against one account,
one device's local chain WILL diverge (Wave 5 proved it:
the second promotion is refused 'not-next-tier'). WO-102
reported that divergence honestly and stopped there.
`resolveDivergence()` finishes the job: the local
governor becomes the server's canonical chain, nothing
local is silently dropped, and the whole event is on the
record.

## What shipped

**client/js/systems/governor.js** — `restoreChains({
account, life, archived })`: the governor's only
wholesale write. Every incoming chain is audited first
(sequence, scopes, prev-links, seals — including each
archived life); a broken chain refuses the restore whole
and the governor keeps its own chains. On success the
live arrays are splice-replaced in place and totals
re-fold from the restored receipts.

**backend** — `GET /v1/chains?account=<id>`
(src/worker.js) serves the full stored chains via
core.js `loadAccountChains()` (new `SQL.archivedAll`),
with totals folded by the same hydrated governor and a
500 'stored-chain-broken' if the stored chains ever fail
their own audit. One find from the build: the
archived_lives table carries no scope column — an
archived receipt is a life receipt by construction, so
`loadAccountChains` restores `scope: 'life'` rather than
storing it (the seals were computed over it; without the
restore, every archived chain fails its audit — caught
by this unit's own test before it shipped).

**client/js/systems/sync.js** — `resolveDivergence()`:
1. **Drain.** An internal sync() settles the outbox
   first. A pending start-life in the queue is exactly
   how a local archived life reaches the server (the
   start-life path), so archives are pushed before they
   are ever compared. If the drain fails (offline), the
   resolution refuses at stage 'sync' and touches
   nothing.
2. **Pull.** GET /v1/chains. A 404 for an account the
   server has never seen resolves as a no-op ONLY if the
   local side is equally empty; otherwise it refuses —
   matching a void is not a resolution.
3. **No-op check.** If the local chains already equal
   the served chains seal-for-seal (archives included),
   the head/count/serverTotals refresh and it returns
   { noop: true }. A second resolution is always this.
4. **Preserve.** Any local archived life the canonical
   set does not hold is copied verbatim into the
   persisted sync state (`preservedArchives`, exposed
   via status() and the preservedArchives() accessor)
   BEFORE anything is replaced. Receipt seals are
   chain-relative, so a solo archive that settled into a
   shared server archive matches nothing seal-for-seal
   even where its transitions landed; the preserved copy
   is the device's own record of that life.
5. **Rehydrate + record.** governor.restoreChains()
   adopts the canonical chains; head and envelope count
   re-chain from the server (the next proposal settles
   cleanly off the server head — proven in the test).
   `state.lastResolution` persists { at,
   localTotalsBefore, serverTotals, rejected (retained
   with codes), archivesLocal, archivesCanonical,
   preservedArchives, envelopes, head }.

## Verification

- tools/divergence_test.mjs — **35/35 ALL PASS**. The
  Wave 5 divergence manufactured exactly: A promotes on
  the server first; B earns the same promotion offline,
  dies (start-life queued), earns in life 2; B's sync
  settles 5, rejects the promotion 'not-next-tier',
  reports diverged (server rep 60 vs local rep 30).
  Resolution: folds equal, local chains equal the
  /v1/chains payload receipt-for-receipt, canonical
  archive holds the shared 5-receipt life, B's solo
  archive preserved verbatim, rejected named in the
  record, next proposal settles off the server head
  (rep 65 both sides). Second resolve: no-op, governor
  byte-identical. Solo device already canonical:
  no-op, nothing preserved. Offline resolve: refused
  at the sync stage, governor untouched.
  restoreChains: tampered chain refused whole
  ('seal-mismatch'), audited chain restores and folds.
- tools/wave8_live_smoke.mjs — **12/12 against
  production**: health, register, earn settles, spend
  settles with the debit on the server fold (479),
  /v1/chains live and identical to the local chains,
  resolveDivergence no-op on the clean client, papers
  publish via governor spend with the print debit on
  the server fold (470) and the issue stocked in the
  gastown box. Smoke account acct-46970d9883f0dd07
  remains in production as an artifact, per pattern.
- Deployed: Worker bundle **218,086 B** (grep-verified
  to contain /v1/chains before deploy), /health OK.
- Regressions: WO-101 43/43, WO-102 50/50, WO-105
  36/36, spend 65/65, full-life 46/46, dawn 15/15,
  gap-fixes 27/27, boot OK.
- Wave-end gate: tools/replay_regression.mjs —
  **26/26 scenario checks, 60/60 suites, 3,184/3,184
  checks, ALL PASS**. The manifest gained this wave's
  two suites (spend, divergence) plus four Lane C
  Wave 11 suites that landed in the shared tree during
  this wave (bar_crowds 55, blanket_pricing 37,
  economy_core 65, weather_overrides 61 — each verified
  green individually before listing; the guard had
  failed loudly naming them, as designed).

## G4 manual draft — §RESOLUTION (for the SupDox fold-in)

> **§RESOLUTION — When your two lives disagree.** Play
> on two devices against one name and the books WILL
> fork: whatever the second device earned alone, the
> street's ledger (the server) may have already spent
> differently. Sync tells you in the open — your fold,
> the street's fold, and the word `diverged`. Resolution
> is a deliberate act, never a silent one: the queue
> drains first (a death still in your outbox rides to
> the street before anything is compared), then your
> device takes the street's chains as canonical and
> re-reads its whole life from them. Nothing of yours
> vanishes: every refused transition stays on your
> rejected list with the governor's reason, and any
> life you lived that the street's books don't hold is
> kept verbatim on the device, named in the resolution
> record. What changes is only whose receipts your
> meters fold from. Run it twice and the second run
> does nothing — a resolved book stays resolved.
