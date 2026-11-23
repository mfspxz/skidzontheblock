# PORT NOTES — fetch_sro.py → fetch-sro (Rust)

Port of `tools/fetch_sro.py` to `tools/rust/src/bin/fetch-sro.rs`,
crate `skidz-tools` (`tools/rust/Cargo.toml`). Follows the crate
layout the sibling ports set: root package at `tools/rust/`, one
`[[bin]]` per tool, `//!` doc header, curl subprocess for HTTP
(the nim-package pattern). The Python file is untouched and
remains the reference implementation until the owner verifies
parity and retires it.

Usage:

- `fetch-sro` — fetch + write `data/osm-sro-nightlife-raw.json`
  (the Python's hardcoded path), print the report
- `fetch-sro <OUTPUT_PATH>` — same, but write the raw response
  to `<OUTPUT_PATH>` instead (see "Deliberate addition")

## Behaviour replicated

- **Query**: byte-identical. The Overpass QL string is rebuilt
  with the same bbox `(49.276,-123.112,49.2845,-123.075)`
  interpolated at the same four sites, same clauses in the same
  order (tourism hotel|guest_house|hostel, amenity=
  social_facility, the named-venue regex with `,i`, way building
  + name~Hotel), same `out center tags;`, no trailing newline.
- **Mirrors + fallback**: POSTs to
  `https://overpass.kumi.systems/api/interpreter` first, then
  `https://overpass-api.de/api/interpreter`; any failure (spawn,
  transport, HTTP error status) falls through to the next
  mirror, as the Python's try/except did. If both fail:
  `FETCH FAILED: <last error>` on stdout and exit 1.
- **Write-then-parse order**: the raw response bytes are
  written to the output file BEFORE the JSON is parsed, exactly
  as in Python — a malformed response still lands on disk, then
  the tool fails.
- **Rows**: for each element — name = `tags.name` with
  `(unnamed)` only when the key is absent; kind = first truthy
  of tourism / amenity, else the building value (or `""`);
  lat/lon from `center` when center is present and truthy,
  else the element's own lat/lon when it has `lat`, else None;
  type/id are required (Python died with KeyError; the port
  prints a plain error to stderr and exits 1).
- **Sort**: by lowercased name, stable in both
  implementations.
- **Stdout**: same lines in the same order — `elements=<n>`;
  per target `TARGET <t>: FOUND <n>` or
  `TARGET <t>: NOT FOUND in OSM`, each hit printed indented;
  `--- all candidates ---`; then every row. Rows are formatted
  as Python tuple reprs: strings via a hand-rolled Python
  `repr()` (quote choice, backslash/quote/control escapes),
  floats via shortest-round-trip formatting that keeps the
  trailing `.0` on integral values (Rust `{:?}` on f64, which
  matches Python repr for every realistic lat/lon), missing
  lat/lon as `None`. The hit indent is four spaces (Python's
  `print("   ", r)` = three-space string + print's separator).
- **Targets**: the same ten — Funky, Metropole, Lamplighter,
  Greta, Dugout, Brandiz, West Pub, Carnegie, The Local,
  The 44 — matched as case-insensitive substrings of the name.

## Deliberate addition (owner-requested)

- **Optional output-path argument.** The Python hardcoded
  `/home/hatch/workspace/skidzontheblock/data/osm-sro-nightlife-raw.json`
  and took no arguments. The port defaults to the same file
  (derived from `CARGO_MANIFEST_DIR` like the sibling ports, so
  it resolves identically when built in place) but accepts
  `fetch-sro <OUTPUT_PATH>` so the owner can smoke-test to a
  scratch path WITHOUT overwriting the frozen extract. Extra
  arguments are ignored, as the Python ignored argv entirely.

## HTTP — curl, no Python at runtime

The Python POSTed `urllib.parse.urlencode({"data": Q})` with
urllib. The Rust bin shells out to `curl` (a binary) with
`--data-binary data=<encoded>`; the encoded body is built by a
hand-rolled `quote_plus` that replicates Python's exactly
(safe set `A-Za-z0-9_.-~`, space → `+`, everything else %XX
uppercase) — the body bytes on the wire are identical, not
just equivalent after decoding. Same User-Agent
(`skidzontheblock-factory/1.0`); Content-Type
`application/x-www-form-urlencoded` (curl's form default,
stated explicitly). `--fail` mirrors urllib raising on HTTP
error statuses; `-L` mirrors urllib's default redirect
following.

Timeout: `curl --max-time 110`, matching the number in
urllib's `urlopen(..., timeout=110)`. Semantics differ
slightly — Python's is per-socket-operation, curl's caps the
whole transfer. For a ~50 KB Overpass response the difference
is unreachable in practice.

## JSON — serde_json (already a crate dependency)

`serde_json` was already declared in `tools/rust/Cargo.toml`
for sibling ports; this port adds no dependency. It is used
for PARSING only (`Value` indexing over elements/tags/center).
Nothing is serialized — the output file is the raw response
bytes, verbatim, as in Python.

## Known divergences (failure-text / malformed-data only)

- **FETCH FAILED text**: Python printed its exception object
  (`FETCH FAILED: HTTP Error 500: ...`,
  `FETCH FAILED: <urlopen error ...>`). Rust prints curl's
  stderr line (e.g. `curl: (28) Operation timed out ...`) or a
  plain spawn/exit description. Same trigger conditions, same
  continuation behaviour, same exit code.
- **Parse/write failure text**: Python raised a traceback to
  stderr (exit 1). Rust prints a one-line plain error to
  stderr (exit 1). The file-write still happens before the
  parse failure, in both.
- **Malformed elements**: where Python would crash — a
  non-string name (its `.lower()` call), `lat` present with
  `lon` absent (`e["lon"]`), a truthy non-object `center` —
  the port degrades to an empty sort key / None instead of
  dying. Real Overpass output never hits these branches.
- **Float repr extremes**: Rust `{:?}` and Python `repr`
  agree on shortest-round-trip decimals for coordinate-range
  values; they can differ in exponent formatting at extreme
  magnitudes (never reached by lat/lon).
- **Unicode lowercase**: Rust `to_lowercase()` vs Python
  `lower()` agree on realistic OSM names; exotic codepoints
  may order/match differently in principle.

## Verify recipe (owner runs)

The frozen extract must NOT be overwritten during the smoke
test — the output-path argument exists for this. Overpass data
drifts over time, so a byte-compare of the JSON against the
frozen extract is NOT a valid check; the checks are the stdout
shape, the target lines, and the frozen file's hash surviving
untouched.

```sh
export PATH="$HOME/.cargo/bin:$PATH"
cd ~/workspace/skidzontheblock/tools/rust
cargo build --release --offline --bin fetch-sro

cd ~/workspace/skidzontheblock
sha256sum data/osm-sro-nightlife-raw.json
# expect: e8052ab9e04e2a525b8f4a329f4daf45b8d28904aea1322b4f97e6fd8ace55ae (48,767 B, the Python run's frozen extract)

./tools/rust/target/release/fetch-sro /tmp/osm-sro-smoke.json
# expect stdout shape: elements=<n> first, then 10 TARGET lines
# (Funky/Metropole/Lamplighter/Greta/Carnegie FOUND per the
# U-005 review; Dugout/Brandiz/The Local/The 44 NOT FOUND),
# then '--- all candidates ---' and one tuple line per element.
# n will differ from the Python run's 98 if OSM has drifted.

python3 -c "import json; d=json.load(open('/tmp/osm-sro-smoke.json')); print(len(d['elements']))"
# (scratch-file sanity check only) — must equal the elements=<n> printed above

sha256sum data/osm-sro-nightlife-raw.json
# must STILL be e8052ab9... — the frozen extract untouched.
```

## Build (owner compiles — not built during the port, per RAM)

```sh
export PATH="$HOME/.cargo/bin:$PATH"
cd ~/workspace/skidzontheblock/tools/rust
cargo build --release --offline --bin fetch-sro
```
