# RFC-004 ART-095 — Signature Repair Note

**Subject:** ART-095 Merchants Bank (commit `1bc0d15`, dressed 79 of 353, TEST-VERIFIED)
**Repair date:** 2026-11-25

## What closure pass 42 found

FACTORY-QUEUE closure pass 42 (commit `133d3e0`) verified ART-095's booking on all four legs and found the **wsign leg FAILED**, contradicting the original lane's completion claim that all four deliverables were signed before commit:

- `receipts/RFC004-ART-095.md.sig` — **0-byte file**, no manifest entry.
- `client/assets/buildings/merchants-bank.png.sig` — **0-byte file**, no manifest entry.
- `tools/rfc004_art095_test.mjs.sig` — **0-byte file**, no manifest entry.
- Only `client/js/building-art.js` carried a valid signature (manifest 2026-11-25T11:14:19Z, verify OK).

Cause, as disclosed by the original lane: the sign operations ran during its EPERM write-layer episode (the 0-byte .sig files are timestamped 11:13, inside that episode) and died there; the lane's completion report did not catch it. ART-095 was therefore booked at its true state — LANDED, TEST-VERIFIED at the data level, signature leg FAILED, repair owed.

## Repair performed

The three files were re-signed **as they stand** — no file content was modified. Before signing, each worktree file was compared byte-for-byte against its committed blob at `1bc0d15` (`git show 1bc0d15:<path>` vs worktree, sha256):

| File | Committed blob sha256 (1bc0d15) | Worktree sha256 | Comparison |
|---|---|---|---|
| `receipts/RFC004-ART-095.md` | `9d8ed48f5ab759448860377c0ef851a4621541728a39b2642f9a23039f81b0ac` | `9d8ed48f5ab759448860377c0ef851a4621541728a39b2642f9a23039f81b0ac` | **MATCH** |
| `client/assets/buildings/merchants-bank.png` | `eecefb6b5b0e79812197435cc5498e6336c6efc48eff2b41426c6ad583f8d66a` | `eecefb6b5b0e79812197435cc5498e6336c6efc48eff2b41426c6ad583f8d66a` | **MATCH** |
| `tools/rfc004_art095_test.mjs` | `9b47f139af0e44eed524dd523f028dd10669311726e6315be383273921c9cf29` | `9b47f139af0e44eed524dd523f028dd10669311726e6315be383273921c9cf29` | **MATCH** |

The signed bytes are therefore exactly the committed bytes of `1bc0d15` for all three files.

Re-sign results (key `d452a6b7bdefd1ac`, manifest `~/workspace/proof-ledger/signatures/manifest.jsonl`, all at 2026-11-25T11:38:10Z):

| File | Artifact sha256 | `pl wsign op=verify` | Manifest entry |
|---|---|---|---|
| `receipts/RFC004-ART-095.md` | `9d8ed48f5ab759448860377c0ef851a4621541728a39b2642f9a23039f81b0ac` | **OK** | present (by filename and by sha256) |
| `client/assets/buildings/merchants-bank.png` | `eecefb6b5b0e79812197435cc5498e6336c6efc48eff2b41426c6ad583f8d66a` | **OK** | present (by filename and by sha256) |
| `tools/rfc004_art095_test.mjs` | `9b47f139af0e44eed524dd523f028dd10669311726e6315be383273921c9cf29` | **OK** | present (by filename and by sha256) |

The three .sig files are now 152 bytes each (were 0). With the registry signature from the original lane, **all four ART-095 deliverables now carry valid, manifest-backed signatures**. ART-095's verification boundary is unchanged: TEST-VERIFIED at the data level; the signature leg is now repaired.
