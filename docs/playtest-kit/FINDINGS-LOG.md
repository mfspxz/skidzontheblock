# FINDINGS LOG — Session Sheet (template)

**PLAYTEST KIT v2** (2026-11-23) — revised against
Session Zero's kit friction K1–K9; each fix cites the
K-item it answers. Changelog + proposed protocol
amendments: FACILITATOR-RUN-SHEET.md.

One per session. Print one; fill it in by hand or in the
file. Fields are Protocol §5 (what gets collected) and §6
(the receipt this log feeds). **No real names — players
are P1, P2, …** (Protocol §5).

## Session

| Field | Value |
|---|---|
| Session id | |
| Date | |
| Player code | P___ |
| Bundle build id | (kit v2, K4: read it off dist/BUNDLE-MANIFEST.txt, the "Build-Id:" line) |
| Machine / OS | |
| Networking | DISABLED at OS level before the player sat down — verified ☐ |
| Recording | consented ☐ / declined ☐ (notes either way) |
| Facilitator | |
| Observer (silent, optional) | |

## Filling this log in a dry run (kit v2, K8)

A facilitator dry run (a kit shakedown — Session Zero is
the type example) has no player, so whole fields have no
truthful fill. Fill them by this convention and the log
is **complete as a dry-run log**, not an unfinished
stranger log:

- **Session id** carries the dry-run label (e.g.
  SESSION ZERO).
- **Player code:** "— (dry run: no player; no P<n> is
  assigned — assigning one would mislabel this as a
  stranger session)."
- **Recording:** "n/a — dry run" (no player to consent;
  the run's machine record is the evidence).
- **Verbatim quotes:** every slot stands as "n/a — dry
  run." **Never invent a quote to fill a slot.** The
  game's own drawn text may be quoted, labelled as the
  game's words, as Session Zero did.
- **Luck / unfairness attributions:** none — but an
  outcome that *would* read as unfair to a player is
  logged as a finding instead (Session Zero's F4 is the
  precedent).
- **T7 retelling:** the facilitator's, labelled as a
  facilitator's, worth only what a facilitator's is
  worth.
- **Telemetry export table:** "n/a — dry run" in all
  three columns.
- **Deviations** from the kit (a headless harness, the
  fetch gate in place of the OS toggle — kit v2, K5)
  are named at the top of the log, before any results.

## Task table (Protocol §6)

| Task | Started | Ended | Verdict | Interventions (time + nudge given) | Player's account, in their words (short) |
|---|---|---|---|---|---|
| T1 EARN | | | | | |
| T2 READ YOURSELF ◆ | | | | | |
| T3 SLEEP | | | | | |
| T4 THE NIGHT ◆ | | | | | |
| T5 DIE AND RETURN | | | | | |
| T6 THE HAUNT | | | | | |
| T7 FREE PLAY (no pass/fail) | | | | | |

◆ = non-waivable gate (see TASK-CARDS.md; Protocol §4).

**Verdicts (kit v2, K3): Pass / Fail / BLOCKED.**
BLOCKED = the task cannot be attempted because the
system it tests is absent from the build under test.
BLOCKED is a finding against the build — name the absent
system as the owning system in the Findings table — not
a session failure and never a pass. A ◆ gate can be
BLOCKED (T2's is, in any build whose loop runs no
governor; T4's is, in any build where no night can
occur). A session with any BLOCKED task or gate has its
gate NOT HELD (SESSION-VERDICT.md) — the gate was never
administered, which is a different fact from the gate
being failed. Session Zero had to invent this state to
stay truthful; kit v2 makes it part of the form.

## Verbatim quotes (Protocol §3)

Log these word for word. (Dry run: every slot stands as
"n/a — dry run" — the fill conventions above, kit v2,
K8.)

- **First confusion:** (time ___)
  > 
- **First delight:** (time ___)
  > 
- **The night explanation (T4):** (time ___)
  > 
- **The death reaction (T5):** (time ___)
  > 
- **The haunt reaction (T6):** (time ___)
  > 

## Luck / unfairness attributions (Protocol §3)

Every moment the player attributes an outcome to luck or
to the game being unfair. Under the chance doctrine these
are defects until proven otherwise: an outcome the player
cannot cause-name is a legibility bug even when the
simulation was honest underneath.

| Time | Task | What happened | Player's words |
|---|---|---|---|
| | | | |
| | | | |

## Network reaches (Protocol §1; RFC-001 C3)

Any spinner, error, or degraded-but-silent feature that
turned out to need a network. Each one is a blocker
finding, not a setup error.

**Counting rule (kit v2, K9):** one row per dependency,
with the attempt count in the row. Retries of one known,
labelled dependency are one finding, counted — not a row
each (Session Zero logged the transit repeater once, at
4 attempts). A *new* dependency, or any unlabelled reach,
is always its own row and its own finding.

| Time | What reached / what broke | Attempts | Evidence |
|---|---|---|---|
| | | | |

## Crashes / soft-locks (Protocol §3)

A crash is a blocker finding regardless of the rest of the
session.

| Time | What the player was doing | Restarted from last save? |
|---|---|---|
| | | |

## Findings (Protocol §6)

Each finding: severity (**blocker / friction / polish**),
the owning system, the evidence (timestamp + quote).

| # | Severity | Owning system | Finding | Evidence (time + quote) |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

## T7 retelling (Protocol §4, §6)

The story the player tells IS the game's legibility
report. Summarise it here, with two verbatim quotes:

Summary:

> 
> 

## Telemetry export (Protocol §5)

Collected **only** if the player agrees, and only as a
file the player exports from inside the game and hands
over themselves. It contains their own governor receipts —
the same numbers the game showed them. Nothing else is
collected, ever: no network analytics, no session beacons,
no device fingerprint, no play-pattern upload. (Dry run:
"n/a — dry run" in all three columns — the fill
conventions above, kit v2, K8.)

| Offered? | Player agreed? | File handed over by the player? |
|---|---|---|
| | | |
