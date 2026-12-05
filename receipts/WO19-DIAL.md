# WO-19 — THE DIAL: a simulation of how institutions treat the character

**Lane:** Wave C, WO-19. **Result: TEST-VERIFIED, in-tree, NOT wired,
NOT deployed.** New files only; `main.js` untouched; `dist/` untouched.
Verification boundary: the module and its model are proven by
`tools/dial_test.mjs` (**47 checks, 0 failures**) and the boot test
stays green (`BOOT OK`, 180 frames). Nothing here claims the dial is
fun, balanced for shipped play, or connected to any living system —
wiring is a later integration lane's work order.

## The documented exception, in the addendum's own terms

RFC-004's satire addendum (2026-11-23, governing) states: *"The
WO-19 dial stands as the documented exception it always was: a
simulation of how institutions treat the character, documented as
such — not a trait of the character."* RFC-004's satire rules state
the same boundary from the other side: discrimination is represented
through an explicitly documented social-bias simulation rather than
treating ethnicity as an inherent behavioral trait.

This lane implements exactly that exception and nothing broader:

- The dial is a **named, documented simulation parameter**, set by
  the player or the world. The module defines the parameter and the
  response function; it never decides any character's setting.
- Every output is a **response OF an institution** — police
  attention, service access, bylaw enforcement, shop entry. The
  institutions act; the character is acted upon.
- The response function is computed from exactly three inputs: the
  **dial**, the character's observable **behaviour**, and the
  character's **event history** (prior stops, fines, warrants,
  service strikes, shop incidents — the record the institutions
  themselves have written). It reads **no identity field** — proven
  by source scan, below, not merely asserted.

Note on the source work order: WO-19 as dictated in
`docs/WORK-ORDER-WORLD-EXPANSION.md` describes a silent dial coupled
to the character generator. The RFC-004 addendum — adopted after,
and governing where the two differ — reframes the dial as this
documented simulation of institutional treatment. This lane built
the addendum's version: the dial is an explicit parameter in data,
the framing text ships in the data file, and no coupling to any
character characteristic exists in the code.

## What was built

- **`client/data/dial.json`** — the model as data: five levels
  (`baseline`, `noticed`, `flagged`, `targeted`, `hunted`), each a
  full set of institutional-response parameters (police attention,
  stop/ID/force terms; service denial + wait; bylaw enforcement;
  shop refusal + surveillance) plus a prose description of the
  *institutions'* behaviour at that level. The dial-neutral base
  rates are stated in the file as auditable formulas. The file also
  carries the **in-fiction framing text**, which names the thing
  plainly: *"This is not a stat of your character. It is a stat of
  the city's paperwork about your character… Nothing about you
  changes when the dial moves. Everything about them does."*
- **`client/js/systems/dial.js`** — the pure response function
  `institutionalResponse({ dial, behaviour, history, rolls })`.
  Deterministic; chances rounded to 4 dp and capped per channel;
  optional caller-supplied rolls resolve chances into outcomes
  (no rolls → outcomes null). Unknown dial settings and malformed
  behaviour/history inputs throw — an undefined dial fails loud
  rather than silently simulating something unnamed. The module
  header documents the exception in the addendum's terms.
- **`tools/dial_test.mjs`** — 47 checks:
  - **A. Data:** five levels, unique ids, monotonic institutional
    pressure on every channel; the neutral level is *exactly*
    neutral (every multiplier 1.0, every addition 0); the module's
    levels are the data file's levels verbatim.
  - **B. Neutral = baseline:** at `baseline`, all nine outputs
    equal the base-rate formulas restated independently in the
    test (stop 0.19, ID check 0.48, force 0.06, denial 0.05,
    wait 25 min, fine 0.15, move-along 0.11, refusal 0.01,
    surveillance 0.05, for the fixture resident); an omitted dial
    is byte-identical to the neutral dial.
  - **C. Counterfactual:** behaviour and history deep-frozen and
    held constant while only the dial moves — police stop chance
    rises at every step (0.19 → 0.305 → 0.4875 → 0.785 → 0.97),
    every channel leans harder at the top than at baseline, and a
    fixed roll of 0.30 walks past a baseline stop but is stopped
    at the top of the dial. Inputs proven unmutated.
  - **D. Discipline:** determinism (identical inputs → identical
    response), per-channel caps hold at maximum dial + maximum
    history, undefined dial / out-of-range behaviour throw.
  - **E. Source scan:** the module and data are scanned for
    identity-field names (skin, race, racial, ethnic, gender,
    ancestry, nationality, religion, appearance, disability,
    identity, lineage, bloodline, caste) — **zero hits in either
    file** — and the response signature is asserted to be exactly
    `{ dial, behaviour, history, rolls }`.

## Remainders (named, not hidden)

- **No wiring.** Nothing calls `institutionalResponse` yet: no
  police, service, bylaw, or shop system consumes it, and no UI
  surface presents the dial. That is the integration lane's work,
  and per the framing, how any character's dial setting is chosen
  is a design decision for that lane to document — this module
  deliberately contains no rule for it.
- **No playtest verdict.** Rates are model values from the stated
  formulas, not soak-tuned; a paired-soak acceptance run belongs
  to the playtest wave once wiring exists.
- **WO-20 manual entry** for the dial is owed by the manuals lane;
  the framing text in `dial.json` is written to be lifted into it
  verbatim.
