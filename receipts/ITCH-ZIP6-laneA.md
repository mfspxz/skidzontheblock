# ITCH ZIP v6 (Lane A, Wave 25, Unit 3)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The v6 packaging of the principal's itch upload artifact,
replacing the v5 zip at the same path. The upload itself
remains the principal's browser step (Turnstile gate); this
unit packages, verifies, and stops.

## Built

- Path: ~/workspace/skidz-upload/skidz-current.zip
- **27,355,808 bytes · sha256
  78fcf1d816045e2f02fdc43943a45a78fb9c28e22ac2660d6255010578f830f4**
- 230 entries, 47,196,337 bytes uncompressed — the v6 dist
  tree as-is (229 content files + BUNDLE-MANIFEST.txt),
  index.html at the zip root.
- Source bundle: **Build-Id `skidz-bundle-v6-9c44c8ab9246`**
  (receipts/BUNDLE-REFRESH6-laneA.md) — the integrated game
  plus S5's host-driven dialogue box, assembled from HEAD
  b0b1594fe4683747e0c6b7d267bf402ee259329e.
- Replaced: the v5 zip (27,383,006 bytes, Build-Id
  skidz-bundle-v5-0ef791dc614e).

## Verification (against the written zip, not the staging)

- Root listing: index.html at the top level, alongside
  BUNDLE-MANIFEST.txt, the dtes-*.json data files,
  screenshots, js/, data/, assets/.
- Zero *.sig entries; zero `.edge-v1-*` entries — the
  exclusion rule (Bundle v5 receipt, carried into v6) holds
  inside the zip: no Edge browser profiles travel to itch.
  (The profiles are also gone from the source tree since
  commit d157d9c, so the exclusion holds by construction.)
- CRC: `testzip` over all 230 entries → no bad entry.
- The zipped BUNDLE-MANIFEST.txt reads Build-Id
  skidz-bundle-v6-9c44c8ab9246 — the zip carries the v6
  stamp inside itself.
- Bundle gates behind this zip (Unit 1, same wave):
  bundle_test BUNDLE OK 63/63; integration acceptance
  10/10 items PASS against this tree.

## Boundary

Packaged and verified on disk only. Nothing was uploaded,
published, or changed on itch.io; the upload fires when the
principal makes the login checkbox click and a fresh browser
task takes this zip up.
