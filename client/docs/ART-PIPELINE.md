---
product: skidzontheblock
node: art
status: +1
ninety_five: The pipeline is a deterministic classifier and a verified slicer. The only authored input is the art itself; the registry is written only when every file it names exists on disk.
receipts: counted:entries in client/assets/drive/generated-art.json
owner: Cute City
updated: 2026-12-05
---

# The generated art pipeline

From a Drive art package to wired sprites, with a registry that refuses to
name a file that is not there.

## WHAT IT IS

A stdlib-only Python tool that inventories a directory of generated PNGs,
classifies them by filename prefix, copies the standalone sprites into the
game's asset tree, attempts a verified slice of the sprite sheets, and emits a
JSON registry. No PIL, no pip. file:client/tools/slice_generated_art.py

The registry is written last and only after every URL it names has been
confirmed on disk; the tool exits non-zero on a registry/disk mismatch.
file:client/tools/slice_generated_art.py

## HOW TO RUN

```
python client/tools/slice_generated_art.py
```

It reads from the extracted art directory and writes into the sprite tree and
the registry. file:client/tools/slice_generated_art.py

## PROOF

### The catalog — 1,459 entries

The scanned catalog covers both generated passes and is the number the estate
directory publishes. counted:entries in file:client/assets/drive/generated-art.json

| Kind | Entries | Receipt |
|---|---|---|
| misc | 492 | counted:file:client/assets/drive/generated-art.json |
| outfit | 341 | counted:file:client/assets/drive/generated-art.json |
| person | 300 | counted:file:client/assets/drive/generated-art.json |
| pig | 136 | counted:file:client/assets/drive/generated-art.json |
| vehicle | 125 | counted:file:client/assets/drive/generated-art.json |
| ride | 47 | counted:file:client/assets/drive/generated-art.json |
| sheet | 10 | counted:file:client/assets/drive/generated-art.json |
| outfit-front | 8 | counted:file:client/assets/drive/generated-art.json |

counted:kind property across file:client/assets/drive/generated-art.json

By pass: 349 entries in the first pass and 1,110 in the second.
counted:part property across file:client/assets/drive/generated-art.json

### The wired registry — 349 entries

Only the first pass is wired into the runtime registry today.
counted:entries in file:client/data/generated-art-registry.json

| Kind | Entries | Receipt |
|---|---|---|
| other | 250 | counted:file:client/data/generated-art-registry.json |
| people | 48 | counted:file:client/data/generated-art-registry.json |
| vehicles | 30 | counted:file:client/data/generated-art-registry.json |
| pigs | 11 | counted:file:client/data/generated-art-registry.json |
| sheets | 10 | counted:file:client/data/generated-art-registry.json |

counted:counts block in file:client/data/generated-art-registry.json

Every one of those entries has a file on disk: the sprite tree holds exactly
349 PNGs. counted:recursive file count under
file:client/assets/sprites/generated

### Slicing is verified, never assumed

A sheet is sliced only when the connected-component count and the bounding-box
size multiset exactly match the expectations recorded for that sheet. Frames
are named by pixel-hash match against the standalone sprites where possible.
Anything that does not verify is registered whole, not guessed at.
file:client/tools/slice_generated_art.py

The registry records that no sheet was sliced in this run and that 10 sheets
were registered whole. counted:sheets_sliced and sheets_whole in
file:client/data/generated-art-registry.json

### Provenance

- The art package arrived from Drive as a split archive, reassembled and
  checksum-verified before extraction. file:client/assets/drive/manifest.json
- The original art archive extracted to 1,655 files.
  counted:extracted entry in file:client/assets/drive/manifest.json
- The generated passes extracted to 349 and 1,110 PNGs respectively.
  counted:recursive file counts under file:client/assets/drive/extracted
- Every catalog entry records its source path, so any sprite can be traced
  back to the file it came from. file:client/assets/drive/generated-art.json

### Consumers

The catalog is read by the asset loader, the sheet composer, the street
wiring and the NPC draw hooks. counted:consumers list in
file:client/assets/drive/manifest.json

## GAPS

- **Only 349 of the 1,459 catalogued entries are wired.** The second pass is
  catalogued and consumed by the street wiring as outfit alternatives, but it
  is not in the runtime sprite registry.
  counted:file:client/data/generated-art-registry.json
- **No sheet was successfully sliced.** All 10 sheets are registered whole.
  counted:sheets_sliced in file:client/data/generated-art-registry.json
- **The registry generator reads only the first pass.** Its source path points
  at the first extracted directory, so re-running it will not pick up the
  second pass. file:client/tools/slice_generated_art.py
- **The archives themselves are not in the repo.** The extracted trees and the
  manifest ship; the zips are excluded to keep the checkout lean.
  file:client/assets/drive/manifest.json
- **No perceptual or visual review is recorded here.** The verification is
  structural: sizes, hashes and file existence.

## RECEIPTS

- counted:file:client/assets/drive/generated-art.json — 1,459 entries, broken
  down by kind and by pass.
- counted:file:client/data/generated-art-registry.json — 349 wired entries,
  10 whole sheets, 0 sliced sheets.
- counted:recursive count under file:client/assets/sprites/generated — 349
  PNGs on disk, matching the registry exactly.
- counted:recursive counts under file:client/assets/drive/extracted — 349 and
  1,110 PNGs for the two generated passes, 1,655 files for the original art.
- file:client/tools/slice_generated_art.py — the classifier, the verified
  slicer and the registry/disk mismatch exit.
- file:client/assets/drive/manifest.json — download provenance, checksums and
  the consumer list.
