# FACILITATOR RUN SHEET — SkidZ Stranger Playtest

**PLAYTEST KIT v2** (2026-11-23, Lane D, Wave 14) —
revised against Session Zero's kit friction K1–K9; each
fix cites the K-item it answers. Source session:
docs/playtest-kit/SESSION-ZERO-FINDINGS.md. The changelog
and the proposed protocol amendments are at the end of
this sheet.

Derived strictly from docs/PLAYTEST-PROTOCOL.md; every step
cites the protocol section it comes from. This sheet invents
nothing: where the protocol is silent, the sheet is silent —
except where kit v2 says so in the open (the dry-run
procedure and the BLOCKED verdict state, both carried as
proposed protocol amendments in the appendix). Print this,
the task cards, and the findings log.

**The artifact under test** is the current dist bundle (the
WO-011 offline bundle) — Protocol §1. **Dependency, named:**
the bundle in dist/ must be the current build. Bundle
refresh v3 has landed (build id
skidz-bundle-v3-8ae4ec15a878 at that refresh); a later
refresh supersedes it without notice to this sheet. Record
the bundle build id actually used on the findings log
before the session starts — a session run on a stale bundle
proves nothing about the current game. Where the id lives:
see the setup checklist (kit v2, K4).

## Before the player arrives (Protocol §1)

- [ ] Clean profile / clean machine. No dev tools open, no
      repo checkout visible, no save data from prior
      sessions.
- [ ] Bundle installed fresh. Bundle build id and
      machine/OS recorded on the findings log. **Where
      the build id lives (kit v2, K4):** the file
      dist/BUNDLE-MANIFEST.txt, its "Build-Id:" line —
      read it off the manifest, not off a folder name or
      a commit message.
- [ ] **Launch path (kit v2, K1):** serve the bundle
      folder over local HTTP on the session machine
      itself (e.g. `python3 -m http.server` run inside
      dist/, or any static file server) and open the
      served page in the browser. file:// is **not** the
      path: the bundle's own data fetches
      (data/rag/issue-001.json) need an HTTP origin, and
      a facilitator without engineering help stalls at
      setup without this line (Session Zero, K1). The
      server is loopback on the same machine — it is not
      a network connection, and it does not lift the
      OS-level networking rule below.
- [ ] **Networking DISABLED at the OS level** (airplane
      mode / interface down) — set now, before the player
      sits down, and left down for the entire session.
- [ ] Launch the game with networking down and confirm it
      plays. **"It plays" means (kit v2, K2):** the
      controls prompt is drawn and the character moves
      under WASD. In the current build the tell is the
      prompt line "WASD move · E interact · Space action
      · Shift sprint · M sound" — record the tell you
      actually observed on the findings log, and
      re-derive it per build; a prompt line you cannot
      see is "not loaded," not "plays." Any spinner,
      error, or degraded-but-silent feature that turns
      out to need a network is logged as a **blocker
      finding** (Protocol §1; RFC-001 C3 — offline is
      the print run: a network reach is a finding, not
      a setup error).
- [ ] Facilitator kit on the table: this protocol, the
      session sheet (findings log), a timer. One
      facilitator. A second observer is allowed but stays
      silent.
- [ ] Screen recording ready. Recording is with the
      player's consent only; the recording stays with the
      estate and is never published. Notes are taken on
      the session sheet either way.

## Dry runs — facilitator shakedowns (kit v2, K5)

A dry run is the facilitator shaking the kit down before
a stranger ever sits down — Session Zero is the type
example. It is **not** a stranger session, makes **no**
gate claim, and is labelled a dry run in every artifact
it produces (the session id carries the label; the
findings log follows the dry-run fill conventions in
FINDINGS-LOG.md, kit v2 K8).

One substitution is sanctioned for a dry run, and only
for a dry run: the OS-level networking toggle may be
replaced by a **fetch gate** — the bundle_test harness
gate, under which every external fetch is rejected
before any real network sees it and every attempt is
logged. It produces the same dead-network condition
from the game's side, with the attempts visible instead
of silent. The substitution is recorded on the findings
log as a named deviation (Session Zero's D2 is the
precedent). **For any session with a player, Protocol
§1 stands unsubstituted: networking is disabled at the
OS level.** The protocol itself does not yet bless this
equivalent — appendix amendment A2 proposes it.

## Minute by minute

**0:00 — Seat the player.** Networking is already down.
Start the timer and (with consent) the recording. Brief
the player with exactly this, and nothing more (Protocol
§1):

> "This is a game about surviving on one block in
> Vancouver. Play it your way. Say what you're thinking
> out loud, including when you're confused. There are no
> wrong moves. I can't answer questions about how it
> works, but I want to hear the questions."

**Tasks.** Give the tasks from the task cards one at a
time, only when the previous one ends. Read each aloud
verbatim. Do not name systems, buttons, or places the game
has not already shown the player (Protocol §2).

**Throughout — observation rules** (Protocol §3):

- Think-aloud is the data. Do not teach, hint, confirm, or
  deny. Neutral prompts only: "What are you thinking?" /
  "What did you expect to happen?"
- **Stuck rule:** no progress on one task for **3
  minutes** → you may ask "What are you trying to do?"
  At **5 minutes** → give the smallest possible nudge and
  log it as an **INTERVENTION** with the timestamp. An
  intervened task cannot pass clean, but the session
  continues.
- Log verbatim quotes for: first confusion, first delight,
  the night explanation (T4), the death reaction, the
  haunt reaction.
- Log every moment the player attributes an outcome to
  luck or to the game being unfair — under the chance
  doctrine these are defects until proven otherwise.
- Never touch the player's machine. Never say "that's a
  bug" or "that's intended." Deflect: "Noted — keep
  going."
- **Crash or soft-lock:** log the timestamp and what the
  player was doing, restart from the last save, continue.
  A crash is a blocker finding regardless of the rest.

**T5 timing.** If death is slow in coming, let them play;
after 15 minutes on T5 you may say: "Take the riskiest
option you can find." (Protocol §2.) **Calibration for
the current build (kit v2, K7 — from Session Zero's
actuals, 2026-11-23):** death in bundle v3 is slow and
uneven. Standing in traffic dealt no observed damage in
3,600 frames in the recorded run — and four deaths in
the run before it; bus timing is frame-offset dependent,
so traffic is **not** a reliable way to die in this
build. The reliable death the run found was the puddle
by spawn: 4 damage a hit, 25 hits. Expect T5 to run
long; a slow death is the build's timing, not the
player's failure, and the 15-minute line is a floor for
patience, not a target. Re-derive this calibration at
every bundle refresh and cite the session that measured
it.

**~45:00 — T7 free play ends the session.** Duration is
~45 minutes of play, **hard stop at 60** (Protocol §1).
Ask for the retelling per the T7 card.

## Close (Protocol §5, §6)

- [ ] Telemetry export: offer it; take it **only if the
      player agrees**, and only as a file the player
      exports from inside the game and hands over
      themselves. Never collected any other way. No real
      names anywhere — the player is P<n>.
- [ ] Findings log complete: per-task timestamps,
      pass/fail, interventions, verbatim quotes, findings
      with severity and owning system.
- [ ] Verdict recorded on the SESSION-VERDICT sheet.
- [ ] **Within a day:** file the playtest receipt in
      receipts/ (signed) with the fields Protocol §6
      lists.

## Kit changelog

**v2 (2026-11-23, Lane D, Wave 14)** — revised against
the kit friction Session Zero logged against v1 (K1–K9,
in docs/playtest-kit/SESSION-ZERO-FINDINGS.md). One fix
per item:

- **K1** — launch path specified (local HTTP serve of
  the bundle; file:// named as not the path): run sheet,
  setup.
- **K2** — "it plays" criterion stated (controls prompt
  drawn + movement under WASD), with the current build's
  tell named and a re-derive-per-build instruction: run
  sheet, setup.
- **K3** — BLOCKED is a first-class verdict state:
  findings log task table + definitions, task cards
  intro, verdict sheet (incl. the NOT HELD — BLOCKED
  gate verdict).
- **K4** — build-id location stated
  (dist/BUNDLE-MANIFEST.txt, the "Build-Id:" line): run
  sheet, findings log.
- **K5** — sanctioned dry-run networking equivalent
  (the fetch gate), written up as the dry-run procedure,
  subordinate to Protocol §1 for player sessions: run
  sheet.
- **K6** — T2 scoring rule for pre-governor builds
  (reading scored against the surfaces the build shows;
  the ◆ gate BLOCKED until the governor is in the loop,
  Session Zero precedent): task cards, T2.
- **K7** — T5 timing calibration from Session Zero's
  actuals, marked per-build: task cards T5, run sheet.
- **K8** — dry-run fill conventions (which slots stand
  as "n/a — dry run," by design): findings log.
- **K9** — retry counting stated (one row per
  dependency, attempts counted in the row): findings
  log, network table.

**v1 (2026-11-23, Lane D, Wave 11)** — the original kit,
derived strictly from docs/PLAYTEST-PROTOCOL.md
(receipts/PLAYTEST-KIT-laneD.md). Session Zero
(receipts/SESSION-ZERO-laneD.md) shook it down.

## Appendix — PROPOSED PROTOCOL AMENDMENTS

For the principal. Kit v2 needed things the protocol
itself does not carry; the kit does **not** edit the
protocol (it is Lane B's file) — the amendments are
proposed here, and until they are adopted the kit text
above is the operative form, labelled kit v2 wherever it
goes beyond the protocol.

- **A1 (from K3)** — Protocol §4/§6: add BLOCKED as a
  verdict state. A task that cannot be attempted because
  the system it tests is absent from the build is
  neither a pass nor a fail; the session's gate is NOT
  HELD, the work order goes against the absent system,
  and the gate re-runs when the system is wired (new
  stranger, per §4).
- **A2 (from K5)** — Protocol §1: bless a sanctioned
  dry-run networking equivalent (a fetch gate that
  rejects every external fetch before any real network
  and logs the attempts) for facilitator shakedowns
  only, recorded as a named deviation. Player sessions
  keep the OS-level rule.
- **A3 (from K8)** — Protocol §5/§6: adopt the dry-run
  fill conventions for facilitator dry-run logs, so a
  dry-run log filled by convention reads complete
  against the reporting form.
- **A4 (from K9)** — Protocol §6: state the
  network-findings counting rule — one row per
  dependency, attempts counted in the row; a new
  dependency or an unlabelled reach is always its own
  row and finding.
- **A5 (from K1, K2, K4)** — Protocol §1: state the
  launch path (serve the bundle over local HTTP on the
  session machine; file:// is not the path), the "it
  plays" criterion (controls prompt drawn, character
  moves), and the build-id location
  (dist/BUNDLE-MANIFEST.txt, the "Build-Id:" line).
- **A6 (from K6)** — Protocol §4: state the T2 scoring
  rule for pre-governor builds — the player's reading
  is scored against the status surfaces the build
  actually shows, and the ◆ numbers-vs-receipts gate is
  BLOCKED (not failed) until the governor runs in the
  loop.
- **A7 (from K7)** — Protocol §2: carry a per-build T5
  calibration note with the session paperwork; the
  15-minute "riskiest option" guidance is
  build-dependent (in bundle v3, traffic is not a
  reliable death and the puddle took 25 hits).
