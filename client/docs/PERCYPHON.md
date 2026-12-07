---
product: skidzontheblock
node: percyphon
status: +1
ninety_five: Every pick is a permutation of a finite bag keyed by the day seed. There is no per-event roll anywhere in the street wiring.
receipts: file:client/js/systems/percyphon-wire.js
owner: Cute City
updated: 2026-12-05
---

# Percyphon — the street cast

The persona engine that deals the block its people.

## WHAT IT IS

A resident generator plus the live wiring that deals each spawned body a
persona, a look, a voice and its lines. It is reused verbatim from the
character generator and wired into the zone spawner.
file:client/js/systems/percyphon-wire.js

The engine's one hard rule: identity informs presentation only. Nothing in the
wiring reads a persona into hostility, criminality, faction or worth.
Harassment is dealt to scenes, never to persons.
file:client/js/systems/percyphon-wire.js

## HOW TO RUN

Percyphon has no server of its own. It runs inside the game.

```
cd client
python serve_demo.py
```

The deal is fully headless-testable: in Node the atlas is a no-op and sheets
stay null, but the deal itself still resolves.
file:client/js/systems/percyphon-wire.js

## PROOF

### The deal

- The seed phrase is `skidz` and the environment is `dtes`.
  counted:PERCY_WIRE_DIALS in file:client/js/systems/percyphon-wire.js
- The day seed is an FNV-1a hash of a stable string, so the same day deals the
  same cast. file:client/js/systems/percyphon-wire.js
- Bags are deterministic Fisher-Yates permutations keyed by the day seed and
  the bag name. Same inputs, same order.
  file:client/js/systems/percyphon-wire.js
- Every dealt body carries a `because[]` naming the seed, the bag and the
  index that dealt it. file:client/js/systems/percyphon-wire.js

### The bags

- Voice bag: a permutation of the 79 shipped voice WAVs.
  counted:files under file:client/assets/audio/voice
- Line bag: a permutation of the filtered street dialogue pool.
  file:client/data/dialogue-street.json
- Scene bag: a permutation of the 5 authored encounter waves.
  counted:entries in file:client/data/encounters-waves.json
- Outfit bag: generated art sets, with the shipped layer PNGs as the fallback
  compose path. file:client/js/systems/percyphon-wire.js

### Presentation

- Voice pitch is clamped to the range 0.7 to 1.35, matching the audio
  module's own clamp. counted:PERCY_WIRE_DIALS in file:client/js/systems/percyphon-wire.js
- Lines per body are dealt between 1 and 3.
  counted:PERCY_WIRE_DIALS in file:client/js/systems/percyphon-wire.js
- Each unique look is composed once and cached by citizen key, so the live
  cast never recomposes per frame. file:client/js/systems/percyphon-wire.js
- Generated outfits are presentation alternatives only; they do not replace
  the shipped layer set. file:client/js/systems/percyphon-wire.js

### The chance doctrine

There is no `Math.random` anywhere in the street wiring. Chance is input,
never output: it selects from finite bags, and the selection is recorded.
file:client/js/systems/percyphon-wire.js

## GAPS

- **The live cast size is asserted in a source comment, not measured here.**
  The wiring states 144 live NPCs; this page did not count them at runtime.
  file:client/js/systems/percyphon-wire.js
- **The generated outfit sets are a partial replacement.** The estate
  directory states 21 complete sets from the second art pass; this page did
  not independently enumerate them.
  file:client/js/systems/percyphon-wire.js
- **Voice clips are shipped, not synthesised.** A body without a dealt clip
  is silent; there is no fallback voice.
- **The crowd multiplier is a dial, not a measurement.** The estate directory
  states a crowd factor of 1.6; it is a tuning value, not a recorded count.
  file:client/estate.html
- **No headless test of the deal is recorded in this repo.** The claim that
  the deal is headless-testable comes from the source comment.

## RECEIPTS

- file:client/js/systems/percyphon-wire.js — the dials, the FNV-1a day seed,
  the permutation bags, the because[] on every body, and the no-Math.random
  rule.
- counted:file:client/assets/audio/voice — 79 voice WAVs.
- counted:file:client/data/encounters-waves.json — 5 authored encounter waves.
- file:client/data/dialogue-street.json — the street line pool.
- file:client/js/systems/charactergen.js — the resident generator, reused
  verbatim.
- file:client/js/systems/spritegen.js — the sheet composer and the fallback
  layer table.
