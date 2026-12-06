# DIAL-SHEET ADDENDUM v18 — PERCY_WIRE_DIALS sheeted + doored

Date: 2026-12-06 · Lane: architect-of-record (suite-integrity close-out) ·
Status: DONE — the dial bell is green, `DIAL SHEET OK: 209/209 checks pass`.

## Why this existed as a gap

The percy-wire block landed in `b584c72` ("hackathon final: unified playable
host, Percyphon world, generated art, Salmo re-anchor, MagicOS redesign,
CUTECITY.CC title") carrying a frozen registry — `PERCY_WIRE_DIALS` at
`client/js/systems/percyphon-wire.js:35` — that was
never put on `docs/DIAL-SHEET.md` and never given a key in
`credits.js:DIAL_REGISTRIES`. The bell in `tools/dial_sheet_test.mjs` exists
to catch exactly that: three lists must reconcile — TREE (registries exported
from `client/js/**`), SHEET (named in the doc, plus a machine-readable
canonical-JSON snapshot equal to the live values), DOOR (the keys in
`DIAL_REGISTRIES`, checked by object identity). Two of the three were missing
this one, so the gap list was non-empty.

Measured, not asserted — the recorded failures at HEAD:

```
FAIL  tree enumeration finds the 66 named registries — 67 found
FAIL  sheet names PERCY_WIRE_DIALS
FAIL  sheet carries the machine-readable snapshot block
FAIL  snapshot covers exactly the tree registries + Dials — snapshot=0 tree=68
FAIL  door gap is empty — FULL CLOSURE: …
DIAL SHEET FAILED: 136/141 checks pass
```

## What changed

1. `docs/DIAL-SHEET.md` — a `PERCY_WIRE_DIALS` snapshot line added to the
   canonical-JSON block, and a new `## Addendum v18 — the percy-wire block:
   PERCY_WIRE_DIALS sheeted + doored (2026-12-06)` section: the seven dials,
   what each tunes, who reads it, and the canonical line.
2. `client/js/credits.js` — `PERCY_WIRE_DIALS` imported and given the door key
   `percyWire` (module key, the U-045 precedent), with the provenance comment.
3. `tools/dial_sheet_test.mjs` — the two count expectations moved 66 → 67
   (tree enumeration, door static entries) with the dated v18 note.
4. `tools/credits_test.mjs` — `percyWire` added to the sorted door key list,
   and a new identity check: *"door key 'percyWire' is the registry itself"*.
5. `tools/tooling_status.mjs` — a `proof-ledger-sibling` row (see the
   verification section; the ledger contract says a new dependency means a new
   row, and `credits_test` reads a corpus outside this repo).

## Method — live capture, not transcription

The snapshot line was produced by importing the module and serialising the
frozen object with sorted keys, on this host:

```
$ node --input-type=module -e "const { PERCY_WIRE_DIALS } =
    await import('./client/js/systems/percyphon-wire.js');
  console.log(JSON.stringify(PERCY_WIRE_DIALS, Object.keys(PERCY_WIRE_DIALS).sort()));"
{"env":"dtes","layerBasePath":"assets/layers/","linesMax":3,"linesMin":1,"seedPhrase":"skidz","voicePitchMax":1.35,"voicePitchMin":0.7}
```

That module imports clean with no DOM stubs, so the capture needed no harness.
Consumption sites read from the same file, in-tree:
`linesMin`/`linesMax` at `percyphon-wire.js:134` (how many lines a slot deals),
`seedPhrase`+`env` at `:283`–`:286` (resident and citizen derivation),
`voicePitchMin`/`voicePitchMax` at `:305`–`:307` (the pitch clamp),
`layerBasePath` at `:399` (the outfit atlas base). The sheet table restates
these, it does not invent them.

## The CRLF class, since it changed the shape of the numbers

The first two sweeps could not have gone green from sheeting alone. On this
host (`core.autocrlf=true`) `docs/DIAL-SHEET.md` arrives CRLF in the worktree
while the index blob is LF, and the snapshot parser matches
``` ```json\n ``` — so under CRLF the block read as absent (`snapshot=0`), the
per-registry leg never ran, and the total sat at 141 checks. Normalising the
read to LF (`readFileSync(...).replace(/\r\n/g, '\n')`) exposed the real
state: `204/208`, `snapshot=67 tree=68`. Then Addendum v18 closed the last
four. Each step is a recorded log, not a reconstruction:

| stage | recorded output |
|---|---|
| HEAD, before this pass | `suite-logs/dial_sheet_test.log` → `DIAL SHEET FAILED: 136/141 checks pass` |
| LF-normalised read only | `eol-dial_sheet.log` → `DIAL SHEET FAILED: 204/208 checks pass` (4 FAIL, all PERCY_WIRE_DIALS) |
| Addendum v18 applied | `dial-now.log` → `DIAL SHEET OK: 209/209 checks pass`, exit 0 |

The systematic fix (a `.gitattributes` + `git add --renormalize .`) was
deliberately NOT taken in this pass: it would rewrite every CRLF text file in
the worktree while other lanes hold uncommitted edits in this tree. That is an
operator decision, recorded in `receipts/SUITE-INTEGRITY-2026-12-06.md`.

## Verification

- `node tools/dial_sheet_test.mjs` → exit 0, `DIAL SHEET OK: 209/209 checks pass`.
- `node tools/credits_test.mjs` → exit **2**, `credits_test: 74 checks, ALL RUN
  CHECKS PASS (proof-ledger absent — wall-vs-manifest leg skipped)`; 74 `ok`
  lines, zero `FAIL` lines. The door-key check and the `percyWire` identity
  check both pass. Exit 2 is the honest verdict here, not a failure: the wall
  hashes could not be reconciled against the sealed manifest because
  `C:\Users\user\northstar\data\estate-repos\proof-ledger\` does not exist on
  this host. Previously the same suite CRASHED on that path (ENOENT thrown at
  import), which the sweep harness would have logged as proof of nothing.
  The summary line is worded to match the ledger contract now, so a reader
  cannot mistake the skip for a broken wall.
- `node tools/tooling_status.mjs` → exit 0, `tooling_status: 8 probed,
  0 required gap(s), 0 probe error(s)`; the new `proof-ledger-sibling` row
  prints `opt` with the probed path, the consequence, and the repair. Its
  probe reads the literal `manifestUrl` out of `credits_test.mjs` instead of
  hardcoding the path, so the row goes red if the test starts looking
  elsewhere — the same anti-drift shape as `organelles-sibling`.
- `node tools/boot_test.mjs` → exit 0, `BOOT OK: main.js imported, game loop
  pumped 180 frames without throwing` (the `credits.js` import is on the boot
  path, so this is the regression gate for touching it).

## What this does NOT claim

No behaviour changed: the registry was already frozen and already read by the
wire block. This pass only made it visible to the sheet and reachable through
the door, so a dial change can no longer be made invisible. Nothing here
verifies that the percy-wire dialogue block is fun, balanced, or correctly
dealt beyond what `charactergen_test.mjs` and the fixture
`tools/fixtures-percyphon-golden.jsonl` already cover. And the credits wall
leg is still **GAP on this host** until the proof-ledger corpus is present —
no receipt written on a machine without it may call the wall ledger-verified.
