# RETIRED — Python tooling (Zack's order, 2026-11-22)

All dev tooling is Rust. Three more joined them the same night after the surfaces audit caught them still live (fetch_osm, fetch_sro, nim_package_request — fetch smokes PASS against live Overpass: 6,055 elements / 2,157 buildings and all 10 SRO targets matching the U-005 review; nim-request byte-identical at 59,971 bytes). These Python originals were ported to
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
