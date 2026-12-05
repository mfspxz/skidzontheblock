# ITCH ZIP v5 (Lane A, Wave 23, Unit 2)

Date: 2026-11-23 · Builder: Lane A subagent · Status: DONE.
The itch.io upload package for the integrated game, built
from the Bundle v5 dist tree (receipts/BUNDLE-REFRESH5-laneA.md,
Build-Id `skidz-bundle-v5-0ef791dc614e`). This REPLACES the
stale jam-era zip at the same path. The upload itself remains
the principal's browser step (the itch login sits behind a
Cloudflare Turnstile — the standing gate); this unit is the
package, verified and waiting.

## Packaged

- Path: ~/workspace/skidz-upload/skidz-current.zip
- **27,383,006 bytes · sha256
  090ca002519a0fa47c49b446a86d57bcf47f67fb96ce64d09f31a9970a803f1c**
- 230 entries, 47,194,077 bytes uncompressed — the v5 dist
  tree as-is (229 content files + BUNDLE-MANIFEST.txt),
  deflate level 6, paths relative to dist/ so the game sits
  at the zip root.
- Replaced: the stale zip (31,685,255 bytes, sha256
  163bf77a93387ce4951da217600a7182ecadaab365fc4445ec4d2fbbeb886c5a
  — the jam-era build packaged 2026-11-23 14:52, never
  uploaded).

## Verification (against the written zip, not the staging)

- Root listing shows **index.html at the top level** (root
  entries: index.html, sw.js, style.css, manifest.webmanifest,
  BUNDLE-MANIFEST.txt, the dtes-*.json data files, screenshots,
  IMPORT.md, serve.ps1, v1-test-dom.html).
- **Zero *.sig entries. Zero .edge-v1-* entries** — the v5
  exclusion rule (Bundle v5 receipt) holds inside the zip:
  no Edge browser profiles travel to itch.
- Zip integrity: CRC test passes on all 230 entries.
- The zipped BUNDLE-MANIFEST.txt reads Build-Id
  skidz-bundle-v5-0ef791dc614e — the zip provably carries
  bundle v5 and no other build.
- Packager asserted per-entry during the build: any *.sig
  path or .edge-v1-* path would have aborted the write (the
  first attempt did abort — on a BUNDLE-MANIFEST.txt.sig
  sidecar my own signing step had just created in dist/;
  the sidecar was removed, dist/ re-verified sig-free, and
  the build re-ran clean).

## Provenance

dist/ was assembled from HEAD
40a86e256816e67473edca913e00b2ce0265579b with client/ clean
(Bundle v5 receipt, Assembly hygiene), bundle_test 63/63 and
integration_acceptance 10/10 against that tree. The zip adds
nothing and removes nothing relative to dist/.

## Chance doctrine

No randomness touched; the zip is a deterministic walk of
the dist tree (sorted entries).
