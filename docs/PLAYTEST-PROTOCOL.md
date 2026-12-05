# PLAYTEST PROTOCOL — Phase 0 Exit (WO-011)

The stranger playtest for SkidZ on the Block. This protocol is the
human half of the Phase 0 exit gate; the code half is
`tools/full_life_test.mjs`, which proves the full-life loop closes
headlessly. This document proves it closes for a person who has
never seen the game.

Exit gate (dev plan WO-011): *a stranger downloads and plays a full
life offline — hustle, climb, sleep, get dug, die, haunt — and the
itch page ships.* Acceptance for the ship itself: a clean-machine
install plays the loop with networking disabled at the OS level.
The principal plays it before it ships.

Doctrine binding this protocol:

- RFC-001 C3 — offline is the print run. If any part of the session
  reaches for a network, that is a finding, not a setup error.
- RFC-001 C6 — player data is minimal and local-first. Telemetry is
  the player's own governor receipts, stored locally, exported by
  the player as a file. There is no behavioural harvesting: nothing
  is collected that the player did not generate as a game receipt,
  and nothing leaves the machine except a file the player hands
  over, in person, by choice.
- CHANCE-DOCTRINE — every loss is traceable. A night that goes bad
  must be explainable by the player afterwards: who, where, when,
  what exposure. "The game cheated me" with no nameable cause is a
  fail, whatever the numbers say.

======================================================================
1. SESSION SETUP
======================================================================

- Machine: clean profile / clean machine. No dev tools open, no
  repo checkout visible, no save data from prior sessions.
- Build: the WO-011 offline bundle, installed fresh. Record the
  bundle build id and the machine/OS on the session sheet.
- Networking: DISABLED at the OS level for the entire session
  (airplane mode / interface down), set before the player sits
  down. Verify the game launches and plays with it down. Any
  spinner, error, or degraded-but-silent feature that turns out to
  need a network is logged as a blocker finding.
- Facilitator: one person, this protocol, a session sheet, a timer.
  A second observer is allowed but stays silent.
- Player: a stranger to the game. Has not seen the repo, the dev
  plan, or a prior build. Not a developer on the project. Brief
  them with exactly this, and nothing more:

    "This is a game about surviving on one block in Vancouver.
     Play it your way. Say what you're thinking out loud,
     including when you're confused. There are no wrong moves.
     I can't answer questions about how it works, but I want to
     hear the questions."

- Duration: ~45 minutes of play, hard stop at 60.
- Recording: screen recording with the player's consent; notes on
  the session sheet either way. The recording stays with the
  estate; it is never published.

======================================================================
2. TASK LIST — ONE FULL LIFE
======================================================================

Tasks are given one at a time, only when the previous one ends.
Read each aloud verbatim. Do not name systems, buttons, or places
the game has not already shown the player.

  T1 EARN. "Make some money, any way you can find."
  T2 READ YOURSELF. "Find out how you're doing — what your
     standing is, what you've got, what you need next." Then ask:
     "Tell me what you think that screen is saying."
  T3 SLEEP. "It's getting late in the day. Find somewhere to
     sleep, and sleep."
  T4 THE NIGHT. (No prompt — the night happens.) When it ends ask:
     "What happened last night? Why?"
  T5 DIE AND RETURN. "Keep playing until this character dies."
     (If death is slow in coming, let them play; the facilitator
     may note the time and, after 15 minutes, say: "Take the
     riskiest option you can find.") When the new character wakes:
     "You're someone new now. What's still yours?"
  T6 THE HAUNT. "Somewhere out there is where your last character
     died. Find it, and see what it shows you."
  T7 FREE PLAY. "Five more minutes — do whatever you want."
     Then: "Tell me the story of your night, start to finish."

======================================================================
3. OBSERVATION RULES
======================================================================

- Think-aloud is the data. The facilitator does not teach, hint,
  confirm, or deny. Neutral prompts only: "What are you thinking?"
  / "What did you expect to happen?"
- Stuck rule: if the player makes no progress on one task for
  3 minutes, the facilitator may ask "What are you trying to do?"
  After 5 minutes, give the smallest possible nudge and log it as
  an INTERVENTION with the timestamp. An intervened task cannot
  pass clean (see §4) but the session continues.
- Log verbatim quotes for: first confusion, first delight, the
  night explanation (T4), the death reaction, the haunt reaction.
- Log every moment the player attributes an outcome to luck or to
  the game being unfair. Under the chance doctrine these are
  defects until proven otherwise: an outcome the player cannot
  cause-name is a legibility bug even when the simulation was
  honest underneath.
- Never touch the player's machine. Never say "that's a bug" or
  "that's intended" during the session. Deflect: "Noted — keep
  going."
- If the game crashes or soft-locks: log the timestamp and what
  the player was doing, restart from the last save, continue.
  A crash is a blocker finding regardless of the rest.

======================================================================
4. PASS / FAIL — PER TASK AND FOR THE GATE
======================================================================

A task PASSES when the player completes it with no intervention
and can say what happened in their own words. It FAILS on
intervention, on abandonment, or on a wrong account of what
happened that the game did nothing to correct.

  T1 EARN — pass: money earned through a loop the player found
    themselves (errand, trike, depot, or any working loop), and
    the player can say what they did for it. Fail: no earnable
    loop found, or pay arrives with no visible reason.
  T2 READ YOURSELF — pass: the player finds their status and
    correctly names (a) their tier or standing, (b) one thing
    they need for the next step. Numbers shown must be the true
    numbers (governor receipts) — a display that disagrees with
    the player's actual receipts is a blocker.
  T3 SLEEP — pass: the player chooses a spot (any spot, including
    where they stand) and sleeps. Bonus signal, not required:
    the player weighs one spot against another out loud — the
    night was readable before it was dealt.
  T4 THE NIGHT — pass: the player's account of the night names
    the cause. Survived: "nobody found me" / "the spot was too
    much trouble" both pass. Dug: the player can name who dug
    them, or where they were found, or when — any one true cause
    from the night report. Fail: "it just took my money" with no
    cause the player can point to. This is the chance-doctrine
    gate and it is not waivable.
  T5 DIE AND RETURN — pass: death lands, the player can say what
    carried over (rep, locker, burn knowledge) and what didn't,
    and the carry-over they describe matches the receipts. Fail:
    anything the player believes they kept that they didn't, or
    lost that they didn't.
  T6 THE HAUNT — pass: the player reaches their own stain and the
    replay plays — their last 30 seconds, ending on the death.
    The player recognises their own play in it ("that's me
    running from—"). Fail: stain not findable, replay missing or
    not theirs.
  T7 FREE PLAY — no pass/fail. The retelling is the data: the
    story the player tells IS the game's legibility report.

SESSION PASS (the exit gate): T1–T6 all pass, on the offline
bundle, with networking down, no crash. One failed task = the
gate fails; the failure is written up as a work order against the
owning system, fixed, and the gate is re-run with a NEW stranger.
The same stranger never re-runs the gate.

======================================================================
5. WHAT GETS COLLECTED (AND WHAT DOES NOT)
======================================================================

Collected, per session:
- The session sheet: build id, machine/OS, per-task timestamps,
  pass/fail, interventions, verbatim quotes, findings.
- The player's telemetry export — ONLY if the player agrees, and
  only as a file the player exports from inside the game and
  hands over themselves. It contains their own governor receipts
  (rep grants, cash handled, faction actions, promotions) as a
  local event log: the same numbers the game showed them.

Not collected, ever:
- No network analytics, no session beacons, no device fingerprint,
  no play-pattern upload. The telemetry module has no network
  surface at all (proven by grep in its acceptance test); the
  export is a file, not a transmission.
- No real names on the session sheet. Players are P1, P2, …

======================================================================
6. REPORTING
======================================================================

Within a day of the session, file a playtest receipt in
`receipts/` (signed, per factory discipline):

  - Session id, date, build id, player code (P<n>).
  - Task table: task, time, pass/fail, interventions.
  - The T4 night account, verbatim.
  - The T7 retelling, summarised with two verbatim quotes.
  - Findings, each as: severity (blocker / friction / polish),
    the owning system, the evidence (timestamp + quote).
  - Gate verdict: PASS or FAIL, and if FAIL, the work orders the
    failure spawns.

The principal plays the build before it ships regardless of the
stranger result — the gate is the stranger's, the ship call is
the principal's.

END OF PROTOCOL
