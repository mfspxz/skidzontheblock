# WO-START — Machine 001 Start Screen

Unit: FACTORY-QUEUE WO-START (Zack's order 2026-11-23, ledger
18003/18004/18006). Built by the never-done-skidz hook worker
2026-11-23 after a 600 s stall wake; HEAD at dispatch 492b496
(the commit that queued this unit).

## What landed

- The game now STARTS on the Machine 001 cabinet. The close-up
  play-screen art (green pixel PLAY screen, Vancouver skyline)
  stands in front of the shell at first boot as a DOM shell
  surface (#start-screen in client/index.html — the account
  panel precedent), shown AS ITSELF: the whole file,
  contain-fit, no crop, no filter, no restyle into the game's
  art. PRESS ACTION — PLAY dismisses it (tap/click, Enter,
  Space, E), exactly once per page load; death/win keep their
  own canvas screens.
- Assets in tree, byte-identical to Zack's signed originals in
  ~/workspace/cutecity-rebuild/arcade-assets/:
  client/assets/machine-001/closeup-play-screen.jpg
  (945x1659, sha256 deabede76378776ad… — matches the queue's
  recorded hash) and client/assets/machine-001/sprite.jpg
  (1024x1536, sha256 bb4f86830bbc31…).
- client/js/start-screen.js: START_SCREEN_DIALS (dims pinned
  against the files), containRect (whole-picture fit),
  createStartScreen (shows once, dismisses exactly once, art
  failure is labelled and never locks the door), loadArt (the
  tree's 5 s cap idiom), MACHINE_SPRITE export for the world
  draw.
- Why DOM, not canvas: a fresh boot goes straight to 'play'
  (the canvas title menu only follows death/win), and the
  canvas files (main.js / ui.js / map.js) all carry another
  lane's uncommitted in-flight work this unit does not touch
  or sweep into its commit.

## Acceptance

- tools/start_screen_test.mjs 24/24: art present with dial
  dims proven from the JPEG bytes; contain-fit cases (portrait
  art in the landscape shell binds on height, whole picture
  visible, centred); dismissal exactly-once per gesture class;
  headless load resolves null; index.html carries the section,
  the art, the module, and the front z-index.
- tools/boot_test.mjs: BOOT OK (180 frames, 0 throws) with the
  unit in tree.

## Named remainder (not hidden)

- The sprite's IN-WORLD placement (the cabinet standing in the
  world as the in-game machine) is NOT in this commit:
  MACHINE_SPRITE is exported and the asset is in tree, but the
  draw call belongs in map.js / v1.js, both mid-flight in
  another lane's uncommitted wave at build time. One draw call
  at the arcade's ground when those files are free — the
  integration pass owns it.
- Bundle/play-host refresh does NOT ride this unit; the next
  bundle wave carries the start screen to play.cutecity.cc.
  Boundary: TEST-VERIFIED at module + shell level.
