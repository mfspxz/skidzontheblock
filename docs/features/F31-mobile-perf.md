# F31 — Mobile / Touch / Performance

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via the ai-router; the router failed over and the draft was actually
answered by **poolside/laguna-xs-2.1** (substitution recorded, not
hidden). Dossier text is owner-synthesized from that draft plus the
spec.

## What it is

The ship contract's hard edge (KIMI-V1-SCOPE): the browser build
must be playable on desktop AND mobile, on hardware people actually
have — including a cracked-screen Android on SRO wifi. Concretely:
touch input (virtual joystick with pointer capture, tap targets,
gestures) in `client/js/input.js`; chunked rendering of a
21,537×7,563 px world so the 960×540 viewport only ever draws its
120×67.5 m slice (`client/js/map.js` + spatial chunks from WO-01);
and an enforced performance budget — stable 30 fps, <200 MB memory
on a low-end device over a 10-minute session (U-129). Cute and
shitty is the aesthetic; janky is not. A game about the DTES that
only runs on a flagship phone has failed its subject.

## Done right

- **Crossy Road** — sprite batching, object pooling, tiny memory
  footprint, one-thumb controls designed for touch first. It runs
  on everything because nothing about it is accidental: the render
  list is the budget.
- **Geometry Dash** — touch input treated as a precision instrument:
  the entire game is one input with zero-latency response, and it
  proves a touch screen can carry a twitch game when the control
  scheme is designed for the finger instead of emulating a mouse.
- **EV Nova (2002 hardware)** — a huge-feeling universe on modest
  machines because everything was data: sprites and resource files,
  loaded by need, nothing simulated that wasn't on screen. Our
  chunk pipeline is the same bet (see the golden standard).
- **Mini Metro** — touch gestures (drag to draw lines) that are the
  game's native language, not a port's compromise.

## Done wrong

- **The one-giant-canvas port** — HTML5 ports that draw the whole
  world to one canvas and let the browser sort it out: fine on a
  desktop, a slideshow on mobile. Our world at full size is
  21,537×7,563 px; any code path that rasterizes it whole is a bug,
  full stop. This is why WO-01 chunking gates everything in Wave 6.
- **Console-first touch ports** — virtual buttons mimicking a
  gamepad, tiny tap targets, and added input latency. Hotline
  Miami's own console/mobile afterlife is the cautionary tale:
  a game built on frame-perfect mouse aim loses its soul when the
  input layer adds slop (see the golden standard).
- **GC-hitch death spirals** — per-frame allocations (fresh arrays
  for particles, paths, strings) that stutter exactly when the
  action peaks. Juice (F29) pools everything for this reason;
  traffic (F12) and service vehicles (F14) must do the same.
- **Battery murder** — uncapped rAF, polling loops, and wake-lock
  abuse. The estate invariant already forbids polling for external
  reads; the frame loop gets the same discipline: render what's
  visible, sleep what's not.

## The golden standard

**Escape Velocity Nova:** data-driven minimalism as a performance
strategy. Nova's universe felt enormous because the *data* was
enormous and the *runtime* was tiny — sprites, text resources, and
a simulation that only ticked where the player was. Lesson for
F31: the world compiler (WO-01) is our performance feature, not a
build detail. Chunks, the 1 m collision grid, and POI culling are
what let a 2.7 km neighborhood live in a phone browser; if a system
can't express itself as chunk-local data, it doesn't ship in V1.

**Hotline Miami:** input fidelity is the game. Dennaton's loop only
works because mouse input is instantaneous and restart is free —
the "performance" that matters is the latency between intention
and result. Lesson: our touch joystick (already pointer-capture
based in `client/js/input.js`) is measured on response, not on
resemblance to an analog stick; and instant restart after a dig or
a death (F16/F17) is a performance feature of the UX, budgeted
like one — no loading screens between the player and their next
mistake.

## Suite it proves (or breaks)

**The world-data pipeline (compile_world → chunks → collision grid),
the same GIS discipline as the Tricycle GIS stack.** F31 is where
that pipeline meets a hostile runtime: a low-end phone browser. If
the chunk contract (fixed chunk size, 1 m grid, POI density per
chunk) is sound, the game holds 30 fps anywhere; if the compiler's
output forces whole-world work anywhere in the client, F31 breaks
first and loudest — and it indicts every other consumer of the same
compiled-world format. Secondarily it stresses the **factory**: the
U-129 budget only means something if it's a gate in the build, not
a hope in a doc.

## Implementation plan

Package WO-26 (real paths under `client/js/`):

1. **U-127** — viewport chunked rendering in `client/js/map.js` +
   `client/js/main.js`: draw only chunks intersecting the viewport
   plus a one-chunk margin; no whole-world rasterization anywhere.
2. **U-128** — touch input & gestures in `client/js/input.js` +
   `client/js/ui.js`: keep the pointer-capture joystick, add tap /
   drag / pinch-zoom, minimum 44 px targets, joystick latency
   measured in the test harness.
3. **U-129** — performance budget in `client/js/main.js` +
   `client/js/config.js`: frame-time watchdog, allocation-free hot
   loops (pooled particles per F29, pooled vehicle updates),
   devicePixelRatio cap on low-end devices, quality dial that sheds
   particles before it sheds frame rate.
4. **U-130** — stress case: 50+ service vehicles (F14) during a
   chase with no frame drops — the budget's proof, not its hope.
5. Boot/test gates stay green throughout: `tools/boot_test.mjs`
   after every change to `main.js` / `map.js` / `input.js`.

Acceptance test (from U-129): on a low-end Android device (or
throttled emulation profile), play 10 minutes across all six corner
zones including one chase and one night segment: frame rate holds
≥30 fps (1% lows ≥24), memory stays <200 MB, no chunk seam or
pop-in is visible at walking speed, and a full death→restart cycle
completes in under 1 second.
