# Receipt — REGRESSION MANIFEST REFRESH 3 (Lane D, Wave 17, Unit 1)

Status: DONE — manifest brought to the committed tree
(71 suites), full gate run, standing result reported
honestly below: 69/71 suites green; the two red suites
are red by design, and the manifest guard names one
uncommitted in-flight file — named here, not papered
over. Nothing was delisted or weakened.

## The refresh

The manifest in tools/replay_regression.mjs listed 69
suites; the tree carries 72 *_test.mjs files on disk,
of which 71 are committed. The sweep (on-disk set vs
manifest, both directions):

- **street_tax_test.mjs** (Lane C, Wave 15, Unit 2 —
  U-039 street tax; committed e067ce2). Listed.
- **vendor_train_test.mjs** (Lane C, Wave 16, Unit 2 —
  the U-037 remainder, the train-fed bench vendor
  eli_2018; committed 1cc76b1). Listed.
- **wo302_party_test.mjs** (Lane B, WO-302 in flight) —
  present on disk but UNCOMMITTED (untracked, with
  backend/src/party.js and client/js/systems/party.js).
  Deliberately NOT listed: the manifest tracks
  committed suites (a committed manifest entry pointing
  at a file absent from HEAD would fail the guard on
  every clean tree, in the other direction). Lane B
  lists it when WO-302 commits, per its own established
  pattern. The header comment in replay_regression.mjs
  now states this rule in place.
- Lane A's Wave 18 poller (translink-poller, 3885d51)
  carries NO .mjs suite — it is a Rust tool; its tests
  are cargo-side and outside the manifest's *_test.mjs
  rule. Stated so the sweep's silence on it is a
  finding, not an oversight.
- No manifest entry was missing on disk.

Diff: the two list lines + the header refresh note.
No test logic anywhere was touched.

## The full gate — standing result

Run: `node tools/replay_regression.mjs`, against the
working tree at HEAD 5f7f07f plus this refresh, with
Lane B's WO-302 work uncommitted in the tree (its
files untouched by this unit).

- Suites: **69/71 green, 3,666/3,671 suite checks.**
- Replay scenarios: 24/24 checks pass (scripted life
  frame-identical, tamper refusal, dug night with its
  named cause). The harness summary line reads 24/26
  scenario-side checks: the two non-green are the
  manifest-guard verdict and the suite-manifest
  verdict themselves. Exit code 1.
- The two newly listed suites are green in the gate:
  street_tax 35/35, vendor_train 47/47.
- **dial_sheet PASS 122/122 in the gate** — Lane A's
  DIALS4 final flip (5f7f07f) reconciled the sheet
  against the closed door (37 static, zoneNet wired);
  the dial_sheet red carried since REGRESSION-REFRESH2
  is CLOSED. (DIALS4 sheets PARTY_DIALS, Lane B's
  in-flight WO-302 registry, as the one named gap in
  the sheet's own accounting — inside a green suite.)
- The known transit_live load flake did NOT fire
  (28/28; the run's load was low, ~4).

## The reds, named

1. **entities_update_test.mjs — 10/12, RED BY DESIGN.**
   Its two failing checks label themselves EXPECTED
   RED: the shipped loop's entities clock frozen at
   init (08:56 vs vancouverNow 08:57) and its weather
   view frozen (OFFLINE MODEL). They flip only when
   the coordinator's integration pass wires
   Entities.update into V1.update.
2. **stale_traffic_test.mjs — 7/10, RED BY DESIGN.**
   Its three failing checks label themselves EXPECTED
   RED: STALE rain still scales traffic by the offline
   prior (factor 0.35 vs LIVE's 0.5) until the
   weatherView predicate in v1-entities.js widens to
   LIVE || STALE.
3. **Manifest guard — names wo302_party_test.mjs.**
   Not a suite failure: the guard diffs against the
   on-disk set, and this working tree carries Lane B's
   uncommitted WO-302 suite. The refresh's rule
   (committed suites only) and this naming are both
   stated in the manifest header. On a clean checkout
   of HEAD + this refresh, the guard passes.

## Verification boundary

The gate was run once, in full, against a tree with
another lane's uncommitted work in it — the standing
result above is that run's, stated with its weather.
The two designed reds flip green only when the
integration pass lands its wiring; the guard naming
clears when WO-302 commits and Lane B lists its suite.

## Files

- tools/replay_regression.mjs (manifest list + header
  comment only)
- receipts/REGRESSION-REFRESH3-laneD.md (this file)
