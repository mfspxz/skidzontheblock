# Receipt — PLAYTEST SESSION KIT (Lane D, Wave 11, Unit 2)

Status: DONE — four artifacts under docs/playtest-kit/,
derived strictly from docs/PLAYTEST-PROTOCOL.md (Lane B,
WO-X02), committed, signed.

## What was built

Every element cites the protocol section it derives from;
nothing was invented. Where the protocol is silent, the
kit is silent.

- **FACILITATOR-RUN-SHEET.md** — the session run:
  pre-session setup (§1: clean machine/profile, fresh
  bundle install, build id + machine/OS recorded,
  networking DISABLED at the OS level before the player
  sits down, launch verified with it down, network needs
  logged as blocker findings), the verbatim briefing
  (§1), task flow one at a time (§2), the observation
  rules in force throughout (§3: neutral prompts only;
  stuck rule — neutral prompt at 3 minutes, smallest
  nudge at 5 logged as an INTERVENTION with timestamp;
  verbatim-quote list; crash = blocker, restart from
  last save), the T5 slow-death line (§2), duration
  ~45 min / hard stop 60 (§1), and the close (§5
  telemetry by player-handed file only; §6 receipt
  within a day). **Named dependency:** the artifact
  under test is the current dist bundle; bundle refresh
  v3 for the post-Wave-10 tree is Lane A's dispatch, not
  this kit's — the run sheet requires recording the
  bundle build id actually used.
- **TASK-CARDS.md** — T1–T7 as printable cards: prompts
  verbatim (§2), pass/fail criteria per task (§4). The
  two non-waivable gates are marked ◆ on their cards:
  T4 (the player names their night's cause — "the
  chance-doctrine gate and it is not waivable", §4) and
  T2 (numbers shown must be the true numbers, governor
  receipts; a disagreeing display is a blocker, §4).
- **FINDINGS-LOG.md** — the session sheet template:
  session header (§5/§6 fields, player as P<n>, no real
  names), the task table (§6: task, time, pass/fail,
  interventions), verbatim-quote slots (§3: first
  confusion, first delight, night explanation, death
  reaction, haunt reaction), luck/unfairness attribution
  log (§3), network-reach log (§1 / RFC-001 C3), crash
  log (§3), findings with severity (blocker / friction /
  polish), owning system, and evidence (§6), the T7
  retelling with two verbatim quotes (§4/§6), and the
  telemetry-export record (§5: offered / agreed / handed
  over by the player, nothing else collected ever).
- **SESSION-VERDICT.md** — the verdict sheet: the pass
  rule (§4: T1–T6 all pass, on the offline bundle, with
  networking down, no crash; T7 no pass/fail), the two
  non-waivable gate failures named separately from the
  task tally, the FAIL path (§4: work order against the
  owning system, fix, re-run with a NEW stranger — the
  same stranger never re-runs the gate), the ship call
  (§6: the gate is the stranger's, the ship call is the
  principal's), and the §6 reporting checklist.

## Verification

- Derivation audit: each artifact's elements trace to a
  cited protocol section (§1–§6, the doctrine preamble);
  no rule, threshold, or wording appears in the kit that
  is not in the protocol. The two thresholds the brief
  named (3-minute neutral prompt, 5-minute INTERVENTION)
  are §3's stuck rule verbatim.
- `node tools/boot_test.mjs` — BOOT OK (docs-only unit;
  run per wave discipline).

## Files

- docs/playtest-kit/FACILITATOR-RUN-SHEET.md
- docs/playtest-kit/TASK-CARDS.md
- docs/playtest-kit/FINDINGS-LOG.md
- docs/playtest-kit/SESSION-VERDICT.md
- receipts/PLAYTEST-KIT-laneD.md (this file)
