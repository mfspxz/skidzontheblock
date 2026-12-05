# WO34 RE-SIGN REPAIR — stale suite signature replaced, no content change

**Boundary: TEST-VERIFIED** (suite re-run green at the repaired HEAD; no deploy involved).

## The gap, as found (verified first-hand by this lane at HEAD 7333007)

FACTORY-QUEUE closure pass 76 found that ART-129's commit f7dba93 modified
`tools/wo34_art_test.mjs` (its WO34 registry entry, registry 115→116) without
re-signing it. This lane re-confirmed every leg at HEAD 7333007 (closure pass
76's own commit; ART-130 had NOT landed — no ART-130 commit in the log — so
the repair path applied):

- Current committed content of `tools/wo34_art_test.mjs`:
  sha256 `17619d650a38512a3ea2dcafce2fe3e2a56e4a2df8db5f945275bf69f5fe2171`
  (worktree file and HEAD blob byte-identical — both hashed, equal).
- Committed `tools/wo34_art_test.mjs.sig` (152 bytes) is still the
  WO34-EDGE-REPAIR lane's signature over the PRE-ART-129 content
  (sha256 `c7fe2cca…`, the content as signed in 4fab953).
- `pl wsign op=verify file=tools/wo34_art_test.mjs` → **SIGNATURE INVALID**
  (exit 1).
- Manifest (`~/workspace/proof-ledger/signatures/manifest.jsonl`): entries
  for sha256 `17619d65…` = **0**; entries for the stale `c7fe2cca…` = 1.
- The suite itself was functionally green throughout (closure pass 76 re-ran
  WO34: 472/472 OK) — this was a signature gap only, never a content defect.

## The fix (smallest repair — signature only, NO content edit)

Re-signed the file at its current, unchanged content:

```
pl wsign op=sign file=tools/wo34_art_test.mjs
  desc="WO34 suite re-signed at current content (ART-129 registry 115->116
        entry landed unsigned in f7dba93); signature-only repair, no content change"
→ wsign sign OK, key_id=d452a6b7bdefd1ac, sha256=17619d650a38512a…
```

The suite file's content is untouched by this repair: sha256 before and after
signing is `17619d650a38512a3ea2dcafce2fe3e2a56e4a2df8db5f945275bf69f5fe2171`,
byte-identical to the blob committed in f7dba93/7333007. The only file whose
bytes change in this repair is `tools/wo34_art_test.mjs.sig`.

## Verification evidence (all checked for real, not assumed)

- `pl wsign op=verify file=tools/wo34_art_test.mjs` → **verify OK** (exit 0).
- Manifest entries for sha256 `17619d65…`: exactly **1**.
- `tools/wo34_art_test.mjs.sig`: **152 bytes**.
- WO34 re-run after the repair: **472/472 checks pass** (`WO34 ART OK`).
- Boot test: **BOOT OK** (main.js imported, game loop pumped 180 frames
  without throwing; exit 0).
- This receipt is itself wsign-signed; its signature was verified the same
  way (op=verify OK + manifest entry present + 152-byte .sig) before commit.

## Commit shape

Temporary index built from HEAD (7333007) read immediately before
committing; staged set counted and inspected before write-tree — exactly
3 paths: `tools/wo34_art_test.mjs.sig` (force-added; .sig files are
gitignored in this repo), `receipts/WO34-RESIGN-REPAIR.md`, and its .sig.
The suite file itself shows no content diff (it is not in the commit).
HEAD verified directly after; `git restore --staged` run on exactly the
committed paths so the real index ends clean for them. No
reset/stash/clean/force used. A later FACTORY-QUEUE closure pass books
this repair.
