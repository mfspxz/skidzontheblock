# PLAYTEST-JOURNAL-FIX — the STREET JOURNAL has never worked: diagnosed, door restored, chain pinned

Date: 2026-11-25 (UTC). Source: Zack's phone playtest, 2026-11-24 — "journal has never ever worked."
Boundary: TEST-VERIFIED in-tree (DOM-stub loop suite + full sweep) and embodied-verified on a
scratch dist in headless Chromium at a phone viewport. NOT deployed — the live bundle still
predates the whole phone-playtest batch.

## Before-evidence (reproduction, shipped loop booted headless, real key events)

Reproduction driver: `~/workspace/skidz-journal-scratch/repro.mjs` (integration_closure harness
shape; canvas context records drawn text). Against the unmodified tree:

- **A.** A real `KeyJ` press through the loop: `UI.getMenu()` stayed `null`; the journal title
  was never drawn. The journal does not open.
- **B.** The same press handed to `UI.update` before the loop's step: menu became `"journal"`,
  `STREET JOURNAL` and both seeded entries (legit + burn) were drawn, `KeyE` closed it.
  **The renderer and the toggle work — they are starved, not broken.**
- **C.** `Escape` → pause opened; 7× cursor-down + `E`: menu became `"journal"`, title and
  entries drawn. The pause-row path works — keyboard only.
- The store was never the problem: before any test seeding, the loop itself had already
  written a legit entry during entry/play (`legit=2` after one seed). Existing suites
  (promotion_loop, last_remainders, wave4_cast) have always verified the *data*; no suite
  exercised the *open path* through the real loop. That is how the break survived.

## Diagnosis — two breaks, one chain

1. **The 'journal' press is spent before the UI can read it.** `Input.isPressed` is a
   consuming read (client/js/input.js: it decrements the pending-press count). Main's step
   runs `if (Input.isPressed('journal')) cycleJob();` (client/js/main.js) *before*
   `UI.update(dt, game)`, so ui.js's journal toggle (`activeMenu` branch in `UI.update`)
   can never observe a press — on any platform, since the jobs binding landed
   (46761c7; Closure Lane F then settled the binding deliberately: "J is jobs; the journal
   lives in pause", 18e44f3). The toggle branch is dead code in the shipped loop.
2. **On touch, the journal's home had no door.** The journal lives in the pause menu, pause
   was Escape-only, and the touch controls carried buttons for journal/mute/interact/action
   — no `data-action="pause"`. Pause rows also register no canvas hit targets, so there was
   no tap path either. For a phone player both doors were shut: J cycled jobs, and pause
   (with the journal, account code, manuals and credits inside) could not be opened at all.

## The fix

The missing touch door was supplied by the sibling phone-playtest lane
(PLAYTEST-MOBILE-CONTROLS, commit bb87743): a labelled `PAUSE` button
(`data-action="pause"`) in `#touch-buttons`, wired by input.js's generic `[data-action]`
pipeline into the same `pressAction('pause')` the Escape key fires. It is committed at HEAD
(verified: `git show HEAD:client/index.html` carries the button; the file is status-clean).
This lane changed **no game code**: the break was a missing door plus an unpinned chain, and
the door's arrival is verified, not assumed — see Proof. This lane's deliverable is the
diagnosis, the end-to-end verification, and the regression pin
(`tools/journal_open_test.mjs`) that keeps the journal from silently dying again.

From the pause surface the rest of the chain is the game's own machinery, all exercised in
Proof: joystick/keyboard move-vector edges walk the pause cursor, `interact`/`action`
activates the STREET JOURNAL row, `E` returns to pause, a second pause press resumes.

## Persistence boundary

By design the journal is **session-scoped**: no save path carries it (no `journal` in
client/js/systems/save.js or client/js/stain.js; the save slot carries the governor chain).
Entries live for the session; nothing in the design promises save/reload persistence, so
none was added. The suite pins this boundary as a documented-design check.

## Proof

- **New suite `tools/journal_open_test.mjs`: 14/14 PASS** — loop reaches play; the loop
  itself records an entry unseeded; the touch pause button exists in index.html; input.js
  wires `[data-action]` generically and knows 'pause'; J does NOT open the journal (the
  settled binding, pinned); pause press pauses + opens pause; 7 downs + E opens the journal;
  title, the loop-recorded entry, a legit entry and a burn entry all render (drawn-text
  capture); E returns to pause; second pause press resumes; session-scoped persistence
  boundary holds.
- **Embodied (real Chromium, playtest harness, scratch dist of the current client tree,
  390×844 phone viewport):** tapped the real PAUSE button → pause surface opened
  (screenshot 000-pause-open.png: RESUME/SOUND/VOLUME/TEXT SIZE/ACCOUNT/FIELD MANUALS/
  STREET JOURNAL rows); cursor + E → STREET JOURNAL opened (screenshot
  001-journal-open.png: the burn and legit entries pushed into the live game render, the
  loop-written "CUTE CITY RAG #1 is in the boxes" entry renders, THE BOARD lists the active
  errand, "J or E to close."); E + PAUSE tap resumed. Session record:
  `~/workspace/skidz-journal-scratch/playtest/runs/journal-fix-scratch/journal-open/survivor/seed-1/`
  (session.jsonl ends `finish: journal-embodied`; summary.json verdict `journal-embodied`,
  zero oracle hits; the only console errors are resource 404s from the scratch copy).
  Note: the driver process was SIGTERM'd ~50 min after start by the environment — the
  session had already finished and written its record at 02:17:32Z; the hang was the
  harness's tap timer keeping the process alive after `finish`, not a game failure.
- **Adjacent suites:** boot OK; integration_closure 21/21; last_remainders 39/39;
  promotion_loop 8/8; wave4_cast 28/28; dialogue_ui OK; dialogue_box_loop 24/24;
  respawn_body 32/32; secret_loop 21/21; unwired_world_loop 8/8.
- **Full sweep:** 187 suites, 186 exit 0. The one red is `tools/transit_live_test.mjs` —
  the known live-feed variance (it reads the real TransLink feed), the transit owner's,
  red before this batch and unrelated to the journal chain.

## Named remainders

- **ui.js's journal toggle branch is unreachable dead code** (break 1 above). It misleads:
  it looks like J opens the journal. Repair is a design call above this lane — either
  re-bind J (overturning Lane F's settled "J is jobs") or delete the branch and let the
  pause row be the journal's only door. Recorded, not silently left and not unilaterally
  re-decided here.
- **Same consumption line, while paused:** main's step spends 'journal' presses on
  cycleJob() even while the game is paused (the step's journal read precedes the paused
  early-return), so pressing J at the pause surface starts/cycles a job behind the menu.
  Pre-existing wart on the same line; belongs with the remainder above.
- **Phone-width panel fit:** at 390 px the pause/journal panels render wider than the
  viewport (title and account line clip at the edges in the embodied screenshots). The
  surfaces open and operate; the fit is the HUD readability lane's territory, flagged here
  as observed, not fixed.

## Files

- `tools/journal_open_test.mjs` (new, this lane) — the regression pin.
- `receipts/PLAYTEST-JOURNAL-FIX.md` (this file).
- No game-code changes by this lane. The PAUSE touch button is bb87743
  (PLAYTEST-MOBILE-CONTROLS), verified at HEAD by this lane.
