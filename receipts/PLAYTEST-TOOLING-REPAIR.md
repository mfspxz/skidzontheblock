# PLAYTEST-TOOLING-REPAIR — traffic-probe API repair + wave-2 runs landing

Date: 2026-11-24 · Repo HEAD at assembly: c4b7f30 · Closes the two tooling debts named in receipts/PLAYTEST-WAVE2.md (c4b7f30).

## 1. tools/playtest/traffic-probe.mjs repaired to the real harness Session API

The committed probe could not run as written: it called `session.ctx()` and
`session.close()`, neither of which exists on the harness Session
(tools/playtest/harness.mjs). The repair follows the faithful port the wave-2
lane ran from scratch (~/workspace/skidz-playtest-scratch/wave2/traffic-driver.mjs)
exactly — same spots, same DWELL_MS (default 90000), same goto call, same
measures:

- `const { page, tap, pilot } = session.ctx()` →
  `page = session.page`, `tap = () => session.tap()`,
  `pilot = makePilot(session, 'survivor')` (makePilot imported from
  ./personas.mjs).
- Dropped the dead `OUT`/`mkdir` block (Session.start owns the session dir
  under SCRATCH/runs/<build>/traffic-probe/survivor/seed-1/).
- Dwell-loop tap guarded (`t && typeof t.health === 'number'`), per the port.
- Each spot record is also written to the session log
  (`session.log({ ev: 'traffic-spot', ... })`), per the port.
- `await session.close()` → `await session.finish('traffic-probe', [])`,
  which writes summary.json and closes context + browser.

### Proof run (the committed file, executed end-to-end)

- Build under test: scratch assembly of HEAD c4b7f30 client/ by the standing
  copy method (cp -a client/. → dist, *.sig deleted, .edge-v1-* removed),
  Build-Id `skidz-bundle-tooling-repair-c4b7f30`, 477 files, inventory
  sha256 `ba78650e66efe6e363ebef1e1e6e76459d6a2a0988b2ff89afe07195e201c4e2`
  (inventory method: this lane's — sorted-path sha256 chain over all files;
  not comparable to the bundle-manifest derivation).
- Command: `DWELL_MS=10000 PLAYTEST_CHROME=<headless shell> node traffic-probe.mjs`
  (short dwell: this run proves the tool executes, it is not an F-02 re-test).
  Exit 0, no API errors, `TRAFFIC-PROBE DONE` printed. Session record written:
  ~/workspace/skidz-playtest-scratch/runs/skidz-bundle-tooling-repair-c4b7f30/traffic-probe/survivor/seed-1/{session.jsonl,summary.json,shots/}.
- Measured (game hours 7–10, 10 s dwell per spot): zero vehicle contact at
  all five spots — health 100 start/min/end, state `play` throughout:
  s6-spot-cambie-centre, main-centre, main-north-lane, main-south-lane,
  carter-cotton-x. Consistent with wave 2's F-02 STILL-PRESENT band-wide
  verdict (wave 2's 90 s dwell at carter-cotton showed 92.06, there proven
  starvation, not traffic); this short run adds no new F-02 evidence either
  way and claims none.
- dist/ restored from the pre-run backup immediately after: 404 files,
  inventory sha256 `9bb9b507927cb0f8c4db75c26d102ac2f7b3f842162e433b4cede09a80055e90`
  — identical to the pre-run inventory of the shipped v13.1 bundle
  (Build-Id skidz-bundle-v13.1-bdc2e00476f9). Live host untouched; no deploy.

## 2. Wave-2 runs set landed (v13.0 precedent, commit 722e009)

Landed under tools/playtest/runs/skidz-bundle-wave2-9bc0f1b59364/:

- `runs-index.json`, `scorecards.json`, `scorecards.md` — regenerated from
  ALL completed wave-2 scratch summaries via run.mjs's own scorecards code
  path (buildScorecards + scorecardsMarkdown + the runs-index writer shape),
  build pinned to skidz-bundle-wave2-9bc0f1b59364 because dist/ no longer
  carries that build for buildId(). Regeneration script kept at
  ~/workspace/skidz-playtest-scratch/tooling-repair/regen-wave2-index.mjs.
  The set the wave left in the tree covered only S9 + X1 (generated
  2026-11-24T22:10Z, before traffic and night finished); the landed set
  covers all four completed sessions: S9-recovery (PASS), X1-explorer-coverage
  (PASS), traffic-probe (verdict `traffic-probe`, as its summary records),
  night-0300-capture (CAPTURED-0300). The two aborted night runs
  (night-0300-capture-run1/run2) have no summary.json and are not indexed —
  same rule collectSummaries applies. Bonus from regeneration: the
  scorecards' visual section now carries the night luminance —
  night-0300 mean 41.4, brightFraction 0.035 (night-2100 mean 43.7).
- `night-0300-capture/survivor/seed-1/shots/001-night-0300.png` — copied at
  its scratch-mirrored path; sha256
  `9e49ea84e481abf7a4eb34354e2c9313f43bd88b81ca6b41877de4e0da0a23ca`,
  identical to the scratch original and to the hash published in
  receipts/PLAYTEST-WAVE2.md.

## Verification boundary

TEST-VERIFIED in-tree: repaired probe executed end-to-end against a HEAD
build (proof above); `node tools/boot_test.mjs` → BOOT OK after the changes.
No dist/ committed, no deploy. F-02 itself remains STILL-PRESENT per wave 2;
nothing in this lane re-opens or re-verdicts it.
