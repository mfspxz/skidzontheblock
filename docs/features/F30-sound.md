# F30 — Sound

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via the ai-router; the router failed over and the draft was actually
answered by **poolside/laguna-xs-2.1** (substitution recorded, not
hidden). Dossier text is owner-synthesized from that draft plus the
spec; the draft's weakest claims (e.g. Shovel Knight "voice barks")
were dropped or reframed.

## What it is

Everything the block sounds like: a four-track music set (title /
explore / night / chase), SFX (cash, success, warning, click), and
the imported library of 88 audio files including 79 SAPI voice clips
from the jam build (KIMI-V1-SCOPE). Runtime lives in
`client/js/audio.js` — unlock-on-first-gesture, mute toggle (M key,
wired in `client/js/main.js`), per-source elements, fail-silent if a
file is missing. The package grows this into the real system
(WO-20): spatial panner pool, dynamic music stems by zone and hour,
respect-gated NPC voice barks, and persisted per-stem volumes. Sound
in SkidZ is information first and vibe second: a siren's pan tells
you which way to run before the pig is on screen; the cash register
sound is the sale confirming, not decorating.

## Done right

- **Hotline Miami** — the soundtrack is not accompaniment, it is the
  pacing engine: licensed synthwave loops drive the player's tempo,
  and the music *stops dead* on death and on floor clear. That hard
  cut is the most honest piece of feedback in the game — silence as
  a full stop. Our chase/night tracks borrow the rule: state changes
  cut music, they don't fade it politely.
- **Hollow Knight / Celeste (adaptive stems)** — layered stems that
  add and drop instruments with danger and place, so the mix is a
  continuous readout of where you are and how much trouble you're in.
  This is exactly the WO-20 stem design (4 layers × 3 zones ×
  day/night).
- **Dead Cells** — off-screen events have distinct, learnable audio
  signatures; sound extends the player's awareness beyond the
  viewport. On a 120 m-wide viewport in a 2.7 km world, SkidZ needs
  this more than most games: cop radios, ambulances, and the SkyTrain
  must be hearable before they're visible.
- **EV Nova** — every UI action and weapon class has a confirmation
  sound; in a dense, text-heavy game, audio carries system state so
  eyes don't have to. (See the golden standard below.)

## Done wrong

- **Bark fatigue** — NPC voice lines that repeat on a short loop
  become audio litter within an hour. The package's U-098 rule (8+
  variants per archetype, no repeat <5 s, respect-gated pools) exists
  because the failure mode is guaranteed otherwise.
- **Music that fights the action** — a busy melody over a timing-
  critical sequence splits attention. Night on the block is a
  stealth-and-danger system (WO-18); if the night stem is louder
  than the cop radio, the mix has failed at its job.
- **Decorative SFX** — sounds that play for events the player can't
  act on train the player to ignore all sounds. Every clip in the
  bundle must answer "what can I do with this information?"
- **Autoplay arrogance** — audio that starts before a user gesture
  gets blocked by every browser and teaches players the game is
  broken. `audio.js` unlocks on first gesture and stays silent
  until then; a jam build that forgets this ships mute and doesn't
  know why.

## The golden standard

**Escape Velocity Nova:** sound as system feedback in a data-driven
game. Nova's audio budget was tiny — a handful of weapon sounds, UI
confirmations, hail beeps — but every sound was bound to a resource
definition, so plug-ins could reskin the entire soundscape by
replacing data, not code. Lesson for F30: clips are data rows (id,
file, stem, gain, pan model, bark pool) in the audio manifest, never
hardcoded paths scattered through gameplay code. Our current
`audio.js` hardcodes the MUSIC/SFX tables — acceptable for four
tracks, and it must become a manifest before WO-20 lands or the
bark system will spaghetti.

**Hotline Miami:** music as a state machine with two brutal states —
playing and stopped. The lesson is restraint at the transitions:
SkidZ gets exactly four music states (title/explore/night/chase) and
hard cuts between them on verified state changes (chase start, death,
dawn). No crossfade soup, no "dynamic" mush. If the player can't
hear what state the game is in with their eyes closed, the mix is
wrong.

## Suite it proves (or breaks)

**The offline bundle discipline (the print run) + the ai-router.**
Audio is the fattest part of the offline bundle — 88 files before
WO-20 adds stems and barks — so sound is where the offline-first
invariant (U-099: everything plays with the network unplugged,
bundle <15 MB) breaks first if asset discipline slips. Second: the
bark roadmap ends at router-generated voice lines (F25's exchange
NPC brains with something to say); if the ai-router's failover
honesty doesn't hold — if we can't tell which model actually spoke —
the bark pipeline ships unverifiable content. F30 is the suite
that notices both failures first.

## Implementation plan

Package WO-20 (note: the package lists `client/audio.js`; the real
path is `client/js/audio.js` — plan against the real path):

1. **U-096** — Web Audio context + spatial panner pool in
   `client/js/audio.js`, wired from `client/js/main.js`: 32
   concurrent panners, distance/pan from world coordinates.
2. **U-097** — dynamic stems: 4 layers × 3 zones × day/night, using
   `client/js/systems/day.js` for the persistent-clock state;
   hard cuts on chase/death per the Hotline rule, 2 s crossfade only
   on zone boundaries.
3. **U-098** — VO bark system: 50+ lines per archetype, respect-gated
   via `client/js/systems/trust.js`, pools in `client/js/npc.js`;
   the 79 SAPI clips are the seed corpus, tagged by archetype.
4. **U-099** — offline bundle + lazy decode: service worker caches
   audio on install; first play decodes <200 ms; bundle <15 MB
   enforced as a build check in the itch package step (WO-27).
5. **U-100** — settings persist: master/per-stem volumes + mute in
   the save contract (F32 / U-022), restored on boot; mute stops all
   stems instantly.

Acceptance test (from U-096/U-100): player at (1000,1000), siren
source at (1050,1000) → analyser verifies left ear −3 dB / right ear
+3 dB; set music 0.3 / SFX 0.8 / VO 1.0, save, reload → values
restored exactly; press M mid-chase → all stems stop within one
frame; unplug network → every SFX, stem, and bark still plays.
