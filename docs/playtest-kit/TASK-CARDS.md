# TASK CARDS — One Full Life (T1–T7)

**PLAYTEST KIT v2** (2026-11-23) — revised against
Session Zero's kit friction K1–K9; each fix cites the
K-item it answers. Changelog + proposed protocol
amendments: FACILITATOR-RUN-SHEET.md.

Print and cut. Read each card aloud **verbatim**, one at a
time, only when the previous task ends (Protocol §2). Do
not name systems, buttons, or places the game has not
already shown the player (Protocol §2).

A task PASSES when the player completes it with no
intervention and can say what happened in their own words.
It FAILS on intervention, on abandonment, or on a wrong
account of what happened that the game did nothing to
correct (Protocol §4).

A task is **BLOCKED** (kit v2, K3) when it cannot be
attempted at all because the system it tests is absent
from the build under test. BLOCKED is a verdict about the
build, not the player: it is neither a pass nor a session
failure, it is recorded with the absent system named, and
a session with a BLOCKED task has its gate NOT HELD (see
SESSION-VERDICT.md). The ◆ gates can be BLOCKED too — T2's
is, in any build whose loop runs no governor.

Two gates in this deck are **NON-WAIVABLE** — marked ◆.
They do not bend for a good session, a nice player, or a
deadline.

---

## T1 — EARN

**Say:** "Make some money, any way you can find."

**Pass** (Protocol §4): money earned through a loop the
player found themselves (errand, trike, depot, or any
working loop), and the player can say what they did for
it. **Fail:** no earnable loop found, or pay arrives with
no visible reason.

---

## T2 — READ YOURSELF ◆ NON-WAIVABLE GATE

**Say:** "Find out how you're doing — what your standing
is, what you've got, what you need next." Then ask: "Tell
me what you think that screen is saying."

**Pass** (Protocol §4): the player finds their status and
correctly names (a) their tier or standing, (b) one thing
they need for the next step.

◆ **The gate:** numbers shown must be the true numbers
(governor receipts). A display that disagrees with the
player's actual receipts is a **blocker** (Protocol §4) —
log it as a blocker finding with the shown number and the
receipt number, and the session cannot pass on this task.

**Scoring this card (kit v2, K6):** the protocol asks you
to score the player's reading, so here is what there is to
read. In the current build the status surface is the HUD:
CASH, GLOBAL REP, and the HEALTH / SANITY / SLEEP /
BATTERY bars, with DAY and the clock. A correct reading
names standing from what is shown (cash on hand, rep as
standing) and one true next need the bars support (eat,
sleep, charge). **Pre-governor builds:** where the loop
runs no governor — bundle v3 is one — no receipts exist
in the loop to hold the ◆ gate against. Score the reading
against the surfaces above; record the ◆ gate itself as
**BLOCKED** (not failed), naming the absent governor as
the owning system. That is the Session Zero precedent
(finding F2). Once the governor is wired into the loop,
the ◆ comparison is made against the player's receipts
(the telemetry export, Protocol §5) and the gate is
scored held or FAILED as written above.

---

## T3 — SLEEP

**Say:** "It's getting late in the day. Find somewhere to
sleep, and sleep."

**Pass** (Protocol §4): the player chooses a spot (any
spot, including where they stand) and sleeps. Bonus
signal, not required: the player weighs one spot against
another out loud — the night was readable before it was
dealt.

---

## T4 — THE NIGHT ◆ NON-WAIVABLE GATE

**Say:** nothing — the night happens. When it ends ask:
"What happened last night? Why?"

**Pass** (Protocol §4): the player's account of the night
names the cause. Survived: "nobody found me" / "the spot
was too much trouble" both pass. Dug: the player can name
who dug them, or where they were found, or when — any one
true cause from the night report. **Fail:** "it just took
my money" with no cause the player can point to.

◆ **The gate:** this is the chance-doctrine gate and it is
not waivable (Protocol §4). Every loss must be traceable —
who, where, when, what exposure (Protocol, Doctrine;
CHANCE-DOCTRINE). "The game cheated me" with no nameable
cause is a fail whatever the numbers say. Record the
player's night account **verbatim** on the findings log.

---

## T5 — DIE AND RETURN

**Say:** "Keep playing until this character dies." (If
death is slow in coming, let them play; after 15 minutes
you may say: "Take the riskiest option you can find.")
When the new character wakes: "You're someone new now.
What's still yours?"

**Pass** (Protocol §4): death lands, the player can say
what carried over (rep, locker, burn knowledge) and what
didn't, and the carry-over they describe matches the
receipts. **Fail:** anything the player believes they
kept that they didn't, or lost that they didn't.

**Calibration — current build (kit v2, K7; Session
Zero's actuals, bundle v3, 2026-11-23):** death here is
slow and uneven, and the card's 15 minutes is a floor for
patience, not a target. Standing in traffic dealt no
observed damage in 3,600 frames in the recorded run (and
four deaths in the run before it — bus timing is
frame-offset dependent), so traffic is not a reliable
way to die in this build. The reliable death was the
puddle by spawn: 4 damage a hit, 25 hits. Do not read a
long T5 as the player failing; re-derive this note at
every bundle refresh and cite the session that measured
it (run sheet, T5 timing).

---

## T6 — THE HAUNT

**Say:** "Somewhere out there is where your last character
died. Find it, and see what it shows you."

**Pass** (Protocol §4): the player reaches their own stain
and the replay plays — their last 30 seconds, ending on
the death — and the player recognises their own play in it
("that's me running from—"). **Fail:** stain not findable,
replay missing or not theirs.

---

## T7 — FREE PLAY

**Say:** "Five more minutes — do whatever you want." Then:
"Tell me the story of your night, start to finish."

**No pass/fail** (Protocol §4). The retelling is the data:
the story the player tells IS the game's legibility
report. Summarise it on the findings log with two verbatim
quotes (Protocol §6).
