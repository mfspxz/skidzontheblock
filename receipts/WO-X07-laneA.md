# WO-X07 PRESS KIT — MATERIALS ONLY (Lane A, Wave 7, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The press kit renumbered WO-X07 (dev plan's press-kit
slot; rulings in docs/DIAL-SHEET.md header). MATERIALS
ONLY: three drafts in docs/press-kit/. Nothing was
published, posted, uploaded, or sent anywhere — the ship
is the principal's gate.

## Built — docs/press-kit/

- ITCH-PAGE-DRAFT.md — title, tagline ("Broke on the
  block. Haunted by everyone who ever died on it."),
  description in the design spec's own register, the
  honest-labels and offline sections, the real controls
  (taken from client/js/input.js: WASD/arrows, E, Space,
  Shift, G/C, J, M, Esc, Enter, touch), how-to-play for
  the shipped loop, content notes, status.
- SHOT-LIST.md — 10 capturable scenes (scene / zone /
  capture notes / what it proves), plus an explicit
  NOT-list of scenes that belong to unwired modules.
- FACT-SHEET.md — one page: the game, the pillars, the
  build in measured numbers (19,128 lines of client JS
  by wc; bundle 1,515 files / 112,964,240 bytes from the
  Wave 7 manifest; 2,157 buildings / 895 places / 6
  corner zones from the world pipeline records), the
  offline guarantee, the chance doctrine in one
  paragraph, the estate with status, state of the build.

## Claims checked against the build — and softened

Every factual claim was verified against the live loop
(main.js imports and call sites), not the design spec.
The spec describes the finished game; the kit describes
the current build. Softened or cut, named per brief:

1. FOUR-METER RESPECT (cut from how-to-play). The
   governor/factions systems (WO-005/006) are built and
   tested but NOT wired into the live loop; the shipped
   dialogue does not run on respect meters. Replaced
   with what the shipped dialogue does: no safe answer,
   wrong words end more than conversations.
2. CREDITS WALL (softened). credits.js ships in the
   bundle but is not imported by the live loop — not
   reachable in play today. The itch copy claims only
   that modules are signed and the build carries the
   wall; it does not claim players can walk it yet.
3. AMBIENT HAUNTS (scoped). The live loop renders the
   player's own stain playback (applyDeath →
   stainPlayback → drawGhost, wired). The curated layer
   ships in the bundle and the sampler draws it in
   tests, but ambient ghost sampling is not yet called
   by the loop. The kit claims "your death stays in the
   world" (true) and the shot-list captures the own-
   stain ghost; ambient curated ghosts are on the
   shot-list's NOT-list until integration wires them.
4. LIVE TRANSIT (scoped). The kit claims the mechanism
   and the label, not live data: SIMULATED today, flips
   to LIVE on its own when the principal sets the key —
   proven against the repeater's real contract (Wave 6),
   the network hop itself still gated.
5. ESTATE TIE-INS (scoped). Claimed in-game today only
   where wired: the Cute City RAG (Rag.init in main.js)
   and the repeater. VanCan depot economics and Noter
   envelopes are named in the fact sheet as built,
   tested modules awaiting integration — not as in-game.
   ADHkey / Flail My Phone / Fourthwheel tie-ins are
   RFC-002 intent and are not claimed at all.
6. THE FULL SPEC LOOP (not claimed). Status ladder,
   errands/trike/depot work, the dealt-night sleep
   system, dawn settlement, zone encounters, THE BOOKS:
   built and tested, in the integration pass. The itch
   copy describes only the loop that plays today; the
   fact sheet carries them under "state of the build".
7. LICENCE LINE (removed). A draft line carried another
   project's licence (MIT/CC0 — that is SupDox's). The
   SkidZ repo has no LICENSE file and no licence
   statement; the line was cut rather than guessed.

## Verification

- Claims pass: main.js import list + call sites grepped
  for every system named in the kit (stain, rag, spray,
  transit, weather); input.js read for the controls;
  numbers measured (wc, bundle manifest), not recalled.
- `node tools/boot_test.mjs` → BOOT OK after the unit
  (docs only; run per lane rules).

## G4 manual section (draft)

§PRESS KIT. The game has a press kit and it is not
published. It says only what the build can prove today:
the block, the hustle, the buses, the haunting, the
offline guarantee — and it names, in its own receipt,
every claim that was cut or softened because the module
exists but the wiring doesn't yet. Why: a kit that
claims the spec instead of the build is a lie with good
graphic design. ELI25: we advertise the game we have,
and we keep a list of what we refused to advertise.
