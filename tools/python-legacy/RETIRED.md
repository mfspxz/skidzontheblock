# RETIRED — Python tooling (Zack's order, 2026-11-22)

All dev tooling is Rust. These Python originals were ported to
tools/rust/ (crate skidz-tools) and the ports were verified by
the owner on 2026-11-23:

- compile-world: world.json + collision.bin BYTE-IDENTICAL
- build-corners: corners.json BYTE-IDENTICAL (sha 3c192fd0...)
- build-dtes-places: dtes-places.js BYTE-IDENTICAL (895 places)
- validate-features: PASS in-tree (32/32 dossiers)
- nim-package (wo + chunks subcommands): all-skip smoke PASS
- estate-demo: 3/3 proofs live, Overall PASS (Rust RESULTS.md)

Kept here for provenance only — the golden outputs were made by
these files. Do not run them; do not extend them. The one
non-Rust tool that remains on the dev path is
tools/boot_test.mjs, the Node harness for the browser client
(platform language, same carve-out as the client itself).
