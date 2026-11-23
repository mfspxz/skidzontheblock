# Receipt — EXIT SHEET FULL RE-VERIFICATION (Lane D, Wave 16, Unit 2)

Status: DONE — all 11 elements re-checked against the
current tree with fresh evidence; the sheet's state
lines and citations rewritten to what was verified;
committed, signed.

## Method

Every element of docs/PHASE0-EXIT-STATUS.md was
re-verified from the factory floor on 2026-11-23:
cited suites re-run where an element's proof is a
suite result, wiring claims re-grepped, the bundle
manifest read off disk, the repeater checked live.
Elements whose state could not be re-proven keep
their original label and say so in place (element 7
is the only one). The tree moved during the work —
WO-301 (6d198a7), Lane A's checker flip (0b15749) and
Lane C's door closure (e1af06b) all landed between
the first evidence pass and the gate re-run — and the
sheet cites the settled state (HEAD e1af06b) where
the two differ.

## Element by element

1. **Full life at module level — PROVEN, refreshed.**
   full_life_test re-run: **46/46**. full_life_live
   re-run: **119/119**. The gate citation moves from
   REGRESSION-REFRESH (54 suites, 2,795/2,795 — the
   v2.0-era record) to REGRESSION-REFRESH2 (manifest
   68; gate 65/68, 3,445/3,456, reds named there),
   plus a full gate re-run at this update (HEAD
   e1af06b): **65/69 suites, 3,527/3,535 checks**.
   The re-run's reds, all named on the sheet:
   entities_update 10/12 and stale_traffic 7/10 (red
   by design — element 2's entry conditions);
   dial_sheet 117/119 (its two door assertions lag
   Lane C's door-closure commit e1af06b by one
   reconciliation — the door itself stands closed,
   credits_test 61/61, receipts/DOOR3-laneC.md);
   transit_live 27/28 (the known load flake; the same
   day's earlier run read 66/69 with it green). The
   manifest guard names Lane C's newly committed
   street_tax suite as unlisted — the guard working
   as designed; listing it is the next refresh's
   bookkeeping, not a defect.
2. **Full life in the shipped loop — BUILT-UNWIRED,
   re-verified.** The sheet's two spot greps re-run:
   `depotPayout(` in jobs.js = 0; `serviceWorker` in
   main.js + index.html = 0/0. The wired side holds:
   the death → stain call sits at client/js/v1.js:130
   (`game.onDeath?.()` before respawn). No integration
   receipt has landed. New context recorded on the
   sheet: the store (WO-201/WO-202), episodes
   (WO-203) and zone netcode (WO-301) are built,
   deployed and receipted as modules, and main.js's
   import list contains none of them and none of the
   Phase 1 service clients. What moves it: the
   coordinator's integration pass landing — its entry
   conditions stand measured in element 1's gate.
3. **Offline bundle — PROVEN (v4).** Element rewritten
   from the v3 record to bundle v4: build id
   `skidz-bundle-v4-1df41524bbdc` read off
   dist/BUNDLE-MANIFEST.txt at this update (derivation
   stated byte-exact there); 1,528 content files /
   113,673,749 bytes per receipts/
   BUNDLE-REFRESH4-laneA.md; bundle_test re-run at
   this update: **63/63**. Caveats carried forward
   and updated: snapshot provenance (HEAD 12dddc2 +
   in-flight pieces, named in the receipt) and the
   tree having moved since assembly (WO-301
   committed, door closed, U-039 landed); the element
   re-opens on the integrated tree, as before.
4. **Stranger playtest — OPEN, re-verified.** No
   session receipt exists: receipts/ holds the kit's
   two receipts (PLAYTEST-KIT, PLAYTEST-KIT2) and
   SESSION-ZERO — the author's shakedown, not a
   stranger session. Dependencies restated at v4/kit
   v2. What moves it: element 2, then a stranger.
5. **Playtest kit — PROVEN (ready, kit v2).** All
   four templates present on disk; the run sheet
   carries its v2 header. Citation gains
   PLAYTEST-KIT2: Session Zero's K1–K9 fixed one per
   item, BLOCKED a first-class verdict; the protocol
   unedited, seven proposed amendments in the run
   sheet's appendix for the principal.
6. **Press kit — BUILT (drafts; technical claims
   refreshed).** Files present. Citation gains
   PRESSKIT-TECH (Lane A, Wave 16): the fact sheet's
   technical claims refreshed against current
   receipts — with the staleness stated on the sheet:
   its bundle line cites v3, one refresh behind the
   tree, corrected in the post-integration re-audit.
   Nothing published; publishing remains the
   principal's.
7. **Itch publish — PRINCIPAL-GATE, NOT re-checked.**
   No factory-side evidence exists to re-prove; the
   sheet says so in place and the label stands on its
   original record.
8. **Repo LICENSE — PRINCIPAL-GATE, re-verified.**
   `ls LICENSE*` at the repo root at this update: no
   such file. The terms remain the principal's call.
9. **TRANSLINK_API_KEY — PRINCIPAL-GATE,
   non-blocking, re-verified live.** curl to the
   repeater's /health at this update:
   `key_configured: false`, feeds null — the same
   answer as the sheet's first writing. The flip proof
   (28/28 against the fixture contract) and WO-003's
   fallback acceptance are unchanged; the client still
   labels its simulated state honestly.
10. **WO-109 — PRINCIPAL-GATE, re-verified.** No
    WO-109 receipt and no estate-identity filing
    receipt has landed in receipts/ (the receipts
    added since the sheet's first writing are
    enumerable in git and contain none); WO-105's
    test-identity filing remains the only filing
    evidence on the book.
11. **Play-state performance run — OPEN, evidence
    refreshed.** The PERF3 citation is superseded:
    PERF4 closed the map.draw finding (whole frame
    best 0.739 ms; map.draw 0.109 ms best, 12–27%
    share) and PERF5 landed the composed play-state
    baseline (1.241 ms dry / 1.770 ms rain-pinned
    best, 7–11% of budget, exclusions named). The
    element stays OPEN on the distinction PERF5
    itself states: a composed floor is not the
    in-loop run. What moves it: the integration pass
    landing, after which the run is taken in the
    loop.

## Ship-call list

Step 1 gains its measured entry conditions (element
1's gate). Step 2 updated to v4 (build id, 63/63
re-run) — its remaining obligation is unchanged: the
refresh on the integrated tree. Step 3 records the
technical half done (PRESSKIT-TECH); the gameplay
re-audit remains. Step 4 unchanged (the principal's
calls; no factory evidence bears on it). Step 5 now
runs on the integrated-tree bundle under kit v2. The
five steps' order stands — it is the sheet's own
dependency order, untouched.

## Session Zero note

Untouched as a session record, plus one appended
dated rider: K1–K9 are fixed in kit v2
(PLAYTEST-KIT2), BLOCKED is first-class, element 5's
citation updated to match.

## Verification

- Suites re-run at this update: bundle_test 63/63,
  full_life 46/46, full_life_live 119/119,
  replay_regression in full (65/69, 3,527/3,535 at
  HEAD e1af06b; reds named above).
- Greps re-run: depotPayout (0), serviceWorker (0/0),
  LICENSE* (absent), main.js import list read.
- Live check: translink-repeater /health,
  `key_configured: false`.
- dist/BUNDLE-MANIFEST.txt read: Build-Id
  skidz-bundle-v4-1df41524bbdc, Inventory-Sha256
  1df41524bbdc937018ff….

## Files

- docs/PHASE0-EXIT-STATUS.md (header re-verification
  note; table rows 3/5/6/11; elements 1–11 state
  lines and citations as above; ship-call steps
  1/2/3/5; Session Zero kit-v2 rider)
- receipts/EXIT-SHEET-REVERIFY-laneD.md (this file)
