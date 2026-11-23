# F29 — Juice / Feedback Layer

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via the ai-router; the router failed over and the draft was actually
answered by **ministral-8b-2512** (substitution recorded, not hidden).
Dossier text is owner-synthesized from that draft plus the spec;
the draft's factual errors (wrong studio attributions) were dropped.

## What it is

The feedback layer that makes a cute, shitty little street sim feel
like it has a body: trauma-based screen shake, hitstop, hit flashes,
hurt vignette, pooled particle bursts, spray splatter with drips,
floating text ("+$20", "DUG!"), and flash rects on world objects.
Implemented in `client/js/juice.js` (caps: 420 particles, 90 splats,
24 floaters, 32 flash rects, 14 px max shake; reduced-motion scales
effects to 0.25) and wired into `client/js/main.js` — shake wraps
the world draw, `hurt()` fires on health drop, hitstop scales the
frame accumulator. Juice never invents state: every effect is fired
by a real gameplay event (a sale, a dig, a spray stroke, a chase).
On the corner, feedback IS the UI — the block is too busy for menus.

## Done right

- **Hotline Miami** — every kill is a full-sensory period at the end
  of a sentence: directional shake, blood burst, a sound that lands
  like a drum hit. Feedback density is maximal but never ambiguous —
  you always know what you did and what it cost. Death clears all
  effects instantly, so the restart starts from a clean sensory slate.
- **Celeste** — the dash has exactly enough blur, freeze, and sound
  to feel weighty; hitstop is measured in frames, not vibes, and it
  reinforces momentum instead of interrupting it.
- **Nuclear Throne** — screen shake and shell casings scale with
  weapon power, so feedback is a comparative readout: bigger gun,
  bigger kick. Players learn the arsenal by feel.
- **Undertale** — hit flashes are color-coded information (damage
  type, enemy state), readable even mid-chaos.

## Done wrong

- **Over-juicing as noise** — particle storms that hide the playfield
  (the failure mode of a dozen jam builds): when everything explodes,
  nothing reads. Our caps exist because of this: 420 particles is a
  budget, not a target.
- **Shake that fights the player** — excessive or non-directional
  shake (the classic Battlefield complaint) induces nausea and makes
  movement feel unresponsive. Shake must decay fast and never move
  the player's own sprite relative to input.
- **Feedback that lies** — effects that play before the state change
  confirms (splatter before the hit registers, "+$20" before the
  governor accepts the sale) teach the player a false model of the
  game. In SkidZ this is a hard refusal: floaters fire on verified
  transitions only (see F23 / THE BOOKS).
- **Our own jam build** — the original `juice.js` was a comment-only
  stub: a game about getting dug and spray-painting walls shipped
  with zero feedback. A shitty-cute game with no juice is just shitty.

## The golden standard

**Escape Velocity Nova:** feedback is data. In a screen full of
ships, every flash, trail, and sound maps to a system fact — weapon
rate, shield state, a hail answered. Nova never decorates; it
*reports*. The lesson for F29: every effect in `juice.js` must be
traceable to a named game event with a payload (who, what, how
much), or it gets cut. If a burst can't say what it means, it's
litter.

**Hotline Miami:** feedback is rhythm and pressure. The kill-shake
doesn't just confirm — it pushes you toward the next target, and the
instant restart means feedback never accumulates into sludge. The
lesson: our night-danger curve (WO-18) borrows this directly — a dig
or a chase should *accelerate* the player's next decision, and death
must clear every particle, splat, and floater so the next life
starts clean. `Juice.clear()` on state change is a Hotline rule,
not housekeeping.

## Suite it proves (or breaks)

**The event doctrine (eventd pattern, in-client).** Juice is a pure
consumer of the event bus (F32 / U-021): it owns no state worth
saving and polls nothing. If the estate's event-driven discipline is
real, a whole feedback layer hangs off it without a single direct
call from gameplay code into rendering. If events arrive late,
duplicated, or out of order, juice is where it shows first — lying
floaters and phantom shake are the canary for the bus, for eventd's
watch model, and for every organelle that consumes receipts the
same way.

## Implementation plan

1. `client/js/juice.js` — DONE (implemented + wired, factory U-009):
   shake/hitstop/flash/hurt/burst/splatter/floater pools with caps
   and reduced-motion scaling. Keep the header wiring contract.
2. Fire effects from verified events only: subscribe in
   `client/js/main.js` to bus events (`sale-verified`, `player-dug`,
   `spray-stroke`, `chase-start`) instead of direct calls from
   `client/js/v1-economy.js` / `client/js/v1-spray.js`.
3. Spray feedback per package **U-070** (`client/js/juice.js` +
   `client/js/v1-spray.js`): wet-pavement drip decay in rain, splat
   colors from the registered surface palette.
4. Death/state-change hygiene: `Juice.clear()` on `setState('dead')`
   and on sleep (F16), so hauntings and new days start clean.
5. Budget guard: `Juice.status()` counters exposed to the boot/test
   harness; particle pool saturation logs a warning, never allocates.

Acceptance test: run `tools/boot_test.mjs` (180 frames, zero throws),
then in a headless session fire a verified sale event and a damage
event: exactly one `+$` floater and one hurt vignette + shake
(≤14 px, decaying) render, `Juice.status()` shows particles ≤420,
and toggling `prefers-reduced-motion` scales shake amplitude by 0.25.
