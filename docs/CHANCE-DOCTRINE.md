# CHANCE DOCTRINE — no casino dice

*Zack's order, 2026-11-23. Binding on all SkidZ systems work.*

## The offence

Flat per-event probability rolls deciding outcomes the player has already
committed to — **output randomness**. Found in the shipped modules:

- `sleep.js` — `digChanceByTier` (0.80 street → 0.04 lockup, per prowl),
  `prowlChancePerHour` 0.55, `hazardChancePerHour` 0.10
- `buff.js` — `secretPaintChance` 0.25

A number in a table decides. Nothing in the world causes it. The player
can't see it coming, can't price it, can't play against it. That is a slot
machine wearing a simulation's clothes, and it is banned.

## The rules

1. **Chance is INPUT, never OUTPUT** (Burgun's distinction). Randomness
   deals the situation *before* the player commits: tonight's digger
   roster, their routes and active windows, the weather, the sweep. The
   player reads the night and chooses. Resolution is then earned, not
   rolled.
2. **Outcomes emerge from simulation.** A dig happens because a simulated
   digger, on a real route, inside a real active window, accumulated
   enough detection against the sleeper's physical exposure —
   concealment, light, noise, barrier time-costs — to cross threshold.
   Sleep tier changes the *physics* (what the spot is), never a
   percentage. Same dealt night + same spot = same outcome.
   Risk is the estate algebra: exposure × time × perception, accumulated
   with caps — never a guessed integer.
3. **What randomness remains gets DEALT, not diced.** Finite bags and
   decks (Tetris 7-bag): known composition, drawn without replacement,
   no infinite streaks in either direction. PRD (Dota 2, Warcraft III
   lineage) is the fallback for any repeated proc that survives: ramp
   after failures, reset on success, long-run average preserved, streaks
   compressed.
4. **Numbers shown are TRUE numbers.** Fire Emblem's true-hit (screen
   says 70, real chance 82) is banned in both directions — no lying to
   feel fair. If a risk is shown, it is the real composed risk, and the
   night report names the cause.
5. **Every loss is traceable.** No anonymous dice. The receipt for a bad
   night names the digger, the route, the hour, and the exposure that
   did it. (Sid Meier's finding is the warning: players read an
   unexplained loss at good odds as the game cheating. The fix is a
   cause they can see, not a fudged number.)

## Applications — fix wave, 2026-11-23

- **sleep.js**: `digChanceByTier` / `prowlChancePerHour` /
  `hazardChancePerHour` DELETED. Nights are dealt from a seeded bag
  (roster, routes, windows, weather, sweep), scoutable street knowledge
  before the player picks a spot; `simulateNight` resolves
  deterministically from digger movement + exposure accumulation.
  Acceptance reframed: across 100 dealt nights, rough sleeping still
  loses several times more than the best spot on average — and every
  dig in every night names its cause.
- **buff.js**: `secretPaintChance` DELETED. Mik the secret painter is on
  the night's crew roster or he isn't (dealt input); when he's on, he
  answers the best piece on his route. A rule, not a roll.
- **stain.js `digSleeper`**: unchanged — it is what a dig *does*
  (10–90% of cash on hand, dream stain), no longer how one is decided.
- **Already honest, untouched**: survival's `hazardPressure`
  (deterministic curve), governor/faction thresholds (deterministic
  gates), dealer price bands.

## Sources

Keith Burgun on input vs output randomness; Dota 2 PRD; Tetris 7-bag;
Sid Meier (GDC, psychology of game design) on 3-to-1 losses reading as
rigged; Fire Emblem true-hit as the anti-example.
