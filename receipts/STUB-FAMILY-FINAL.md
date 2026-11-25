# STUB-FAMILY-FINAL — the fenced three stub copies closed; family at zero deficient

Date: 2026-11-24. Lane: stub family, final three inserts.
Boundary: TEST-VERIFIED in-tree. No game code touched. No dist/, no deploy.

## Background

STUB-FAMILY-CLOSURE (commit 624d41c) brought 43 deficient per-suite DOM
stub copies in `tools/` to the canonical contract in
`tools/boot_test.mjs`, but fenced three files because they belonged to
lanes then in flight: `tools/dial_sheet_test.mjs`,
`tools/hud_readability_test.mjs`, `tools/mobile_controls_test.mjs`.
Those lanes have since landed and committed; this pass closes the
fence. Nothing else was touched.

## Fix (3 files, additions only)

Each file's `elStub` copy received exactly the standard item-120
insert before its `setPointerCapture() {},` — the same lines the
closure lane placed in the other 39 copies:

```
// every real Element carries these; start-screen's boot entry uses them
setAttribute() {}, getAttribute: () => null,
```

Per-file diff against HEAD is exactly these two added lines and
nothing else (dial_sheet and mobile_controls verified by
`git diff HEAD`; hud_readability verified by direct blob diff —
the shared index carries a staged deletion of that path, the chronic
index disease, so `git diff HEAD` misreports it as deleted; the
worktree file is HEAD + the insert, byte-compared).

## Proof

- Closure lane's audit (`~/workspace/skidz-stubfix-scratch/audit.mjs`,
  balanced-paren `elStub` extraction vs the canonical member set,
  classList stripped before top-level checks): baseline this pass
  **3 deficient** (the three files above, each missing exactly
  `setAttribute`/`getAttribute`) → post-fix **0 deficient**
  (212 files scanned, 50 `elStub` defs).
- `node --check` clean on all three edited files.
- The three suites, run on the edited tree, all green:
  - `tools/dial_sheet_test.mjs` — exit 0, DIAL SHEET OK 206/206.
  - `tools/hud_readability_test.mjs` — exit 0, 33 checks ALL PASS.
  - `tools/mobile_controls_test.mjs` — exit 0, MOBILE CONTROLS OK 42/42.
- Witnesses: `tools/integration_acceptance.mjs` exit 0 (the suite
  whose stub crash opened this family); `node tools/boot_test.mjs`
  BOOT OK (180 frames, no throw).

## Verification boundary

TEST-VERIFIED in-tree. The stub family is now fully closed: every
`elStub` copy in `tools/` carries the full canonical member set.
Nothing deployed, no dist assembled by this lane.
