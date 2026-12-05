# Receipt — PLAYTEST KIT v2 (Lane D, Wave 14, Unit 2)

Status: DONE — the four kit templates revised against
Session Zero's K1–K9, one fix per item, each fix citing
the K-item it answers; kit versioned (v2 headers +
changelog); protocol NOT edited — what it lacks is
proposed to it in an appendix. Committed, signed.

Source of every fix: docs/playtest-kit/
SESSION-ZERO-FINDINGS.md (kit friction K1–K9) and
receipts/SESSION-ZERO-laneD.md. The filled Session Zero
findings file is a session record and is NOT revised;
only the templates are.

## The fixes, one per K-item

- **K1 — no launch path.** Run sheet, setup: the launch
  path is specified — serve the bundle folder over
  local HTTP on the session machine (e.g.
  `python3 -m http.server` inside dist/) and open the
  served page; file:// is named as NOT the path (the
  bundle's own data fetches, data/rag/issue-001.json,
  need an HTTP origin). The loopback server is stated
  to be no network connection and no lift of the
  OS-level rule.
- **K2 — no "it plays" criterion.** Run sheet, setup:
  the criterion is stated — the controls prompt is
  drawn and the character moves under WASD; the current
  build's tell is named ("WASD move · E interact ·
  Space action · Shift sprint · M sound"), with the
  instruction to record the observed tell on the
  findings log and re-derive it per build.
- **K3 — no BLOCKED verdict state.** First-class in
  three files: TASK-CARDS intro (definition: the task
  cannot be attempted because the system it tests is
  absent from the build; a verdict about the build, not
  the player); FINDINGS-LOG task table (column renamed
  Verdict; the Pass / Fail / BLOCKED definition block,
  ◆ gates included); SESSION-VERDICT (the pass rule
  gains NOT HELD; the two ◆ gate lines gain a BLOCKED
  option; a Blocked table records task/gate, absent
  system, evidence; the verdict gains ☐ NOT HELD —
  BLOCKED and a Tasks BLOCKED row; an "If NOT HELD —
  BLOCKED" section routes the work order against the
  absent system and the re-run to when it is wired,
  new stranger per Protocol §4).
- **K4 — build-id location unstated.** Stated in both
  places a facilitator looks: run sheet setup and the
  findings log's session table — dist/BUNDLE-MANIFEST.txt,
  the "Build-Id:" line, read off the manifest. The run
  sheet's stale dependency note is corrected in the
  same pass (refresh v3 has landed; the id at that
  refresh is named, with the standing rule that the id
  actually used is the one recorded).
- **K5 — no sanctioned dry-run networking equivalent.**
  Run sheet gains a "Dry runs" section: the fetch gate
  (the bundle_test harness gate — every external fetch
  rejected before any real network, attempts logged)
  is sanctioned for facilitator dry runs only, recorded
  as a named deviation (Session Zero's D2 is the
  precedent), and expressly subordinate — for any
  session with a player, Protocol §1's OS-level rule
  stands unsubstituted.
- **K6 — T2 unscorable from the kit.** TASK-CARDS T2
  gains a scoring block: the current build's status
  surface is named (the HUD: CASH, GLOBAL REP,
  HEALTH/SANITY/SLEEP/BATTERY, DAY + clock) and what a
  correct reading names from it; the pre-governor rule
  is stated plainly — where the loop runs no governor
  (bundle v3 is one), the reading is scored against the
  shown surfaces and the ◆ gate itself is BLOCKED, not
  failed, with the absent governor as owning system
  (Session Zero precedent, finding F2). Post-integration,
  the ◆ comparison runs against the player's receipts
  (the Protocol §5 telemetry export).
- **K7 — T5 timing uncalibrated.** Calibration blocks
  in TASK-CARDS T5 and the run sheet's T5 timing, from
  Session Zero's actuals and marked per-build: traffic
  dealt no observed damage in 3,600 frames in the
  recorded run (four deaths in the run before it —
  frame-offset dependent; traffic is not a reliable
  death in bundle v3); the reliable death was the
  puddle by spawn, 4 damage a hit, 25 hits; the
  15-minute line is a floor for patience, not a target;
  re-derive at every bundle refresh, citing the
  measuring session.
- **K8 — no dry-run fill conventions.** FINDINGS-LOG
  gains a "Filling this log in a dry run" section:
  session id carries the dry-run label; player code is
  "— (dry run: no player; no P<n> is assigned)";
  recording is "n/a — dry run"; every verbatim-quote
  slot stands as "n/a — dry run" and quotes are never
  invented (the game's own drawn text may be quoted,
  labelled as the game's); attributions are none, with
  would-read-unfair outcomes logged as findings
  (Session Zero's F4 precedent); the T7 retelling is
  the facilitator's, labelled; the telemetry table is
  "n/a — dry run" in all three columns; deviations are
  named at the top of the log. A log filled this way is
  complete as a dry-run log. Pointer lines at the quote
  and telemetry sections repeat the convention at the
  slot.
- **K9 — retry counting unstated.** FINDINGS-LOG
  network table: the counting rule is stated (one row
  per dependency, attempts counted in the row; retries
  of one known labelled dependency are one finding,
  counted — Session Zero's transit row at 4 attempts;
  a new dependency or an unlabelled reach is always
  its own row and finding) and the table gains an
  Attempts column.

## Versioning

All four templates carry a PLAYTEST KIT v2 header
(2026-11-23, naming Session Zero as the source). The
run sheet carries the kit changelog (v2's nine fixes,
item by item; v1's origin) and the appendix below.

## Appendix — PROPOSED PROTOCOL AMENDMENTS

Where a fix needs something docs/PLAYTEST-PROTOCOL.md
itself lacks, the protocol is NOT edited (it is Lane
B's file). The run sheet's appendix proposes seven
amendments for the principal, each traced to its
K-item: A1 BLOCKED as a §4/§6 verdict state (K3); A2
the dry-run fetch-gate equivalent in §1 (K5); A3 the
dry-run fill conventions in §5/§6 (K8); A4 the
retry-counting rule in §6 (K9); A5 launch path, "it
plays" criterion, and build-id location in §1 (K1, K2,
K4); A6 the pre-governor T2 scoring rule in §4 (K6);
A7 per-build T5 calibration notes carried with the §2
paperwork (K7). Until adopted, the kit text is the
operative form and is labelled kit v2 wherever it goes
beyond the protocol — the run sheet's derivation note
now says exactly that, in the open.

## Verification

- K-citation sweep (grep): every K-item K1–K9 is cited
  at its fix location in the kit files (K1 run sheet;
  K2 run sheet; K3 task cards + findings log + verdict
  sheet; K4 run sheet + findings log; K5 run sheet; K6
  task cards; K7 task cards + run sheet; K8 findings
  log; K9 findings log), and all nine are listed in the
  run sheet changelog.
- docs/PLAYTEST-PROTOCOL.md untouched (git status
  clean for the path); docs/playtest-kit/
  SESSION-ZERO-FINDINGS.md untouched — the session
  record stands as filed.
- Wave-end: `node tools/manuals_test.mjs` — 330
  checks, ALL PASS; `node tools/boot_test.mjs` — BOOT
  OK (180 frames, zero throws).

## Files

- docs/playtest-kit/FACILITATOR-RUN-SHEET.md (v2
  header, artifact note corrected, K1/K2/K4 setup
  fixes, K5 dry-run section, K7 calibration, changelog,
  amendments appendix)
- docs/playtest-kit/TASK-CARDS.md (v2 header, K3
  BLOCKED definition, K6 T2 scoring block, K7 T5
  calibration)
- docs/playtest-kit/FINDINGS-LOG.md (v2 header, K4
  build-id line, K8 fill conventions + slot pointers,
  K3 verdict column + definitions, K9 counting rule +
  Attempts column)
- docs/playtest-kit/SESSION-VERDICT.md (v2 header, K3:
  NOT HELD in the pass rule, BLOCKED options on the ◆
  lines, Blocked table, verdict row, NOT HELD section)
- receipts/PLAYTEST-KIT2-laneD.md (this file)
