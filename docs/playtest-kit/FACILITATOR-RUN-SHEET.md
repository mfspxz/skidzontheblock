# FACILITATOR RUN SHEET — SkidZ Stranger Playtest

Derived strictly from docs/PLAYTEST-PROTOCOL.md; every step
cites the protocol section it comes from. This sheet invents
nothing: where the protocol is silent, the sheet is silent.
Print this, the task cards, and the findings log.

**The artifact under test** is the current dist bundle (the
WO-011 offline bundle) — Protocol §1. **Dependency, named:**
the bundle in dist/ must be the current build; bundle
refresh v3 for the post-Wave-10 tree is Lane A's dispatch,
not this kit's. Record the bundle build id actually used on
the findings log before the session starts — a session run
on a stale bundle proves nothing about the current game.

## Before the player arrives (Protocol §1)

- [ ] Clean profile / clean machine. No dev tools open, no
      repo checkout visible, no save data from prior
      sessions.
- [ ] Bundle installed fresh. Bundle build id and
      machine/OS recorded on the findings log.
- [ ] **Networking DISABLED at the OS level** (airplane
      mode / interface down) — set now, before the player
      sits down, and left down for the entire session.
- [ ] Launch the game with networking down and confirm it
      plays. Any spinner, error, or degraded-but-silent
      feature that turns out to need a network is logged
      as a **blocker finding** (Protocol §1; RFC-001 C3 —
      offline is the print run: a network reach is a
      finding, not a setup error).
- [ ] Facilitator kit on the table: this protocol, the
      session sheet (findings log), a timer. One
      facilitator. A second observer is allowed but stays
      silent.
- [ ] Screen recording ready. Recording is with the
      player's consent only; the recording stays with the
      estate and is never published. Notes are taken on
      the session sheet either way.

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
option you can find." (Protocol §2.)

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
