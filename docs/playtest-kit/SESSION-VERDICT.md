# SESSION VERDICT — The Gate (template)

**PLAYTEST KIT v2** (2026-11-23) — revised against
Session Zero's kit friction K1–K9; each fix cites the
K-item it answers. Changelog + proposed protocol
amendments: FACILITATOR-RUN-SHEET.md.

Fill in at the end of the session, from the findings log.
The rule is Protocol §4, verbatim in substance; this sheet
adds nothing to it — except the BLOCKED verdict (kit v2,
K3), which the protocol does not carry and which is
proposed to it as amendment A1.

## The pass rule (Protocol §4)

**SESSION PASS (the exit gate): T1–T6 all pass, on the
offline bundle, with networking down, no crash.**

- T7 carries no pass/fail; its retelling is data.
- One failed task = the gate fails.
- An intervened task cannot pass clean (Protocol §3).
- **One BLOCKED task or gate = the gate is NOT HELD**
  (kit v2, K3): the task could not be attempted because
  the system it tests is absent from the build. That is
  neither PASS nor FAIL — the stranger was never given
  the gate to pass or fail. Record it below, apart from
  both tallies.

## Gate failures — named separately

The two non-waivable gates are recorded on their own
lines, apart from the task tally, because they fail the
session by kind, not by count:

| Gate | Held? | Evidence |
|---|---|---|
| **T4 — the player names their night's cause** (chance-doctrine gate, not waivable — Protocol §4) | ☐ held / ☐ FAILED / ☐ BLOCKED (no night can occur in this build) | player's night account, verbatim (findings log) |
| **T2 — shown numbers equal governor receipts** (a display that disagrees with the player's actual receipts is a blocker — Protocol §4) | ☐ held / ☐ FAILED / ☐ BLOCKED (no governor in this build's loop) | shown number vs receipt number, if they differed |

## Blocked — the gate was not administered (kit v2, K3)

A BLOCKED task is recorded here, apart from the pass and
fail tallies: the build, not the stranger, is what failed
to show up.

| Blocked task / gate | Absent system (owning system) | Evidence |
|---|---|---|
| | | |
| | | |

## Verdict

| | |
|---|---|
| Session id | |
| Player code | P___ |
| Bundle build id | |
| Tasks passed clean | ___ / 6 (T1–T6) |
| Tasks BLOCKED | ___ (named above) |
| Crash during session? | ☐ no / ☐ yes (blocker) |
| Networking down the whole session? | ☐ yes / ☐ no |
| **GATE VERDICT** | **☐ PASS / ☐ FAIL / ☐ NOT HELD — BLOCKED** |

## If FAIL (Protocol §4)

- The failure is written up as a **work order against the
  owning system**, fixed, and the gate is **re-run with a
  NEW stranger. The same stranger never re-runs the gate.**

| Failed task / gate | Owning system | Work order spawned |
|---|---|---|
| | | |
| | | |

## If NOT HELD — BLOCKED (kit v2, K3)

- The block is written up as a **work order against the
  absent system** (the integration that wires it into the
  loop), and the gate is **re-run when the system is
  wired**, with a NEW stranger, per Protocol §4. A
  blocked session is not a failed stranger and is never
  recorded as one; Session Zero is the standing example
  (T2/T3/T4 BLOCKED on the unwired loop, bundle v3).

## The ship call (Protocol §6)

The principal plays the build before it ships regardless
of the stranger result — **the gate is the stranger's, the
ship call is the principal's.**

## Reporting (Protocol §6)

Within a day of the session, file a playtest receipt in
receipts/ (signed, per factory discipline): session id,
date, build id, player code (P<n>); the task table; the T4
night account verbatim; the T7 retelling summarised with
two verbatim quotes; findings with severity, owning
system, and evidence; and this gate verdict — with the
work orders a FAIL spawns.
