# FRAME-HARDENING — the frame loop survives a mid-play throw

Closes the named remainder of receipts/DEPLOY-V15.md: *"frame()
schedules the next rAF AFTER update/draw (client/js/main.js):
any future runtime throw mid-frame kills the loop permanently
and silently… a mid-play throw after gameReady is set would
still freeze on a painted frame. Worth its own lane: schedule
first / guard the frame body."* This is that lane.

## The defect, reproduced

Pre-fix `frame()` (client/js/main.js, ex-line 2045):

```js
function frame(time) {
  ...
  for (const ev of dayCycle.update(Date.now())) consumeRollover(ev);
  ...
  while (accumulator >= FIXED_DT) { update(FIXED_DT); ... }
  draw();
  requestAnimationFrame(frame);   // ← scheduled LAST
}
```

The next frame was requested only after the day-cycle update,
every fixed-step `update()`, and `draw()` had all returned.
Any throw in any of them — one bad entity update, one draw
fault on one odd state — skipped the scheduling call, and no
frame ever ran again: a frozen painted frame, no error
surface, nothing in the console beyond the single uncaught
exception. The v15 boot watchdog cannot see it: it keys on
`gameReady` never being set at boot, and this freeze happens
after boot, mid-play.

## The fix (smallest change, one function)

`frame()` now schedules FIRST and runs its body under a catch:

```js
const frameErrorMessages = new Set();

function frame(time) {
  requestAnimationFrame(frame);
  try {
    ... the previous body, byte-for-byte, minus the
    trailing schedule call ...
  } catch (err) {
    const message = err && err.message ? err.message : String(err);
    if (!frameErrorMessages.has(message)) {
      frameErrorMessages.add(message);
      console.error('frame(): a frame fault was caught; the loop continues:', err);
    }
  }
}
```

Why the happy path is unchanged: a callback registered from
inside a running rAF callback fires on the NEXT frame either
way, so scheduling at the top of `frame()` yields the same
one-frame-per-tick cadence; the per-frame work still runs in
the same order (day cycle → fixed-step updates → draw) off
the same rAF timestamp argument; `boot()`'s initial
`requestAnimationFrame(frame)` kick is untouched. A throw now
costs at most the remainder of one frame's work; the loop is
already scheduled and proceeds. The catch logs each DISTINCT
error message exactly once (a Set of seen messages), so a
fault recurring every frame cannot spam the console at 60/s,
while a new fault still surfaces.

## Proof — the gate test fails pre-fix, passes post-fix

New suite: **tools/frame_hardening_test.mjs** (14 checks). It
drives the REAL loop through the boot_test harness (DOM/canvas
stubs, import main.js, pump the rAF queue by hand) with two
fault levers the test controls: `Juice.timeScale` (called by
frame() every frame before update — the exported Juice object
is mutable) and the canvas 2d context (a Proxy whose methods
throw while armed — draw() calls them every frame). Phases:
30 clean frames → 5 frames with the pre-update fault → 3
frames with the in-draw fault → 30 clean recovery frames;
plus a static pin that `requestAnimationFrame(frame)` stands
before `draw();` inside `frame()`.

- **Post-fix: 14/14 ALL PASS.** Both fault classes survived
  (loop alive after 5 + 3 consecutive faulted frames), no
  error escaped frame(), each distinct message logged exactly
  once, exact frame count 68 (30+5+3+30).
- **Pre-fix (HEAD's main.js swapped in from git, fix held
  aside in scratch — no git stash): FAILURES, for the right
  reasons.** The static pin fails; the loop dies on the first
  faulted frame (31 frames pumped total, then the rAF queue
  runs dry); errors escape frame(); nothing is logged;
  recovery never happens. The fix was then restored and the
  suite re-run green before this receipt was written.

## Gate results

- `node tools/boot_test.mjs` — **BOOT OK**, 180 frames.
- Full sweep (every `tools/*_test.mjs`, 265 suites, parallel
  ×3): **262 pass / 3 fail**. The three, re-run solo on the
  same fixed tree, ALL PASS:
  - `entities_update_test` — solo: 12/12 pass. (Parallel-run
    failure under a 1.5-CPU box shared ×3; timing-sensitive
    cadence assertions.)
  - `spawn_traffic_test` — solo: 52 checks, 0 failures.
    (Same parallel-load class.)
  - `transit_live_test` — solo: TRANSIT LIVE OK. The known
    live-feed variance class owned by the transit lane (the
    v15 gate recorded the same fail-then-pass pattern).
  None of the three touches the frame loop's happy path, and
  all three pass with the fix in place; no regression is
  attributed to this change.

## Files

- `client/js/main.js` — sha256
  171060bf882674526e4a6ccf928a05d479e059a2fd7d998fad56eb43fb1b4531
  (only `frame()` and its comment/Set changed; `git diff`
  confirms no other hunk).
- `tools/frame_hardening_test.mjs` — sha256
  a66e82592f46e6a430db2477aaf54284402b0744736388ca0e2e2dee77578755
- This receipt.

All three signed with wsign (key d452a6b7bdefd1ac) and
verified for real: op=verify OK, manifest entry present,
.sig 152 bytes each.

## Boundary

**TEST-VERIFIED.** The proof is the headless harness driving
the real module graph — the same surface the family's sweep
gates on — not an embodied live-profile browser session, and
not a live deploy: this rides the next bundle with everything
else in tree, and no dist/ or service-worker file was touched.
A mid-play throw is now survivable and visible (once per
distinct message); the underlying faults, when they occur,
remain their own lanes' to fix — this lane only guarantees
they can no longer freeze the game silently.
