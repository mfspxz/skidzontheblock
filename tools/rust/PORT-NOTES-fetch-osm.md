# PORT NOTES — fetch_osm.py → fetch-osm (Rust)

Port of `tools/fetch_osm.py` to `tools/rust/src/bin/fetch-osm.rs`,
crate `skidz-tools` (`tools/rust/Cargo.toml`). Follows the crate
layout — root package at `tools/rust/`, one `[[bin]]` per tool.
Adds no dependency: `serde_json` (already declared for
nim-package / compile-world / build-dtes-places) is used for
parsing the response summary only. The Python file is untouched
and remains the reference implementation until the owner
verifies parity and retires it.

Usage:

- `fetch-osm` — fetch and write the frozen extract
  (was fetch_osm.py)
- `fetch-osm <output-path>` — fetch and write anywhere else
  (port addition, see below)

## Behaviour replicated

- **Query**: byte-identical. Same bbox
  (`49.276,-123.112,49.2845,-123.075`), same Overpass query
  text — `[out:json][timeout:60]`, highway + building ways,
  amenity + shop nodes and ways, `out body geom;` — with the
  bbox substituted at all six sites, as the Python f-string
  did.
- **Request body**: byte-identical. The Python sent
  `urllib.parse.urlencode({"data": Q})`; the port hand-rolls
  `quote_plus` (letters/digits/`_.-~` pass, space → `+`, all
  other bytes `%XX` uppercase) so the body is the same
  `data=<encoded>` bytes.
- **Mirrors**: same order — `overpass.kumi.systems` first,
  `overpass-api.de` second; first success wins and the winning
  URL is the one printed. Same User-Agent
  (`skidzontheblock-factory/1.0`), same 110s timeout.
- **Output**: the raw response bytes are written verbatim,
  before any parsing — same write-then-summarize order as the
  Python (a parse failure leaves the written file in place).
  Default path is the Python's,
  `data/osm-dtes-core-raw.json` (see Repo root below).
- **Stdout summary**: same lines. `OK <bytes> bytes,
  <n> elements, named=<n>` (byte count, element count,
  elements with a truthy `name` tag); then one line per
  (type, kind) counter entry in sorted order, rendered as
  Python's `print` of the tuple — `('way', 'building') 2157` —
  where kind is `building` if the tags carry a `building`
  key, else `highway` if they carry a `highway` key, else
  `poi`; then `fetched: <UTC ISO timestamp> from: <url>`.
  The timestamp reproduces
  `datetime.now(timezone.utc).isoformat()` format exactly
  (fraction only when microseconds are nonzero, `+00:00`
  offset) via a hand-rolled civil-date conversion — no chrono
  dependency.
- **Failure**: if both mirrors fail, `FETCH FAILED: <error>`
  on stdout and exit 1, as in Python.

## HTTP — curl subprocess (the Python used urllib)

The estate pattern (nim-package, estate-demo): shell out to
the `curl` binary, no HTTP client crate. Flags: `-sS --fail
--max-time 110 -X POST`, headers `User-Agent`,
`Content-Type: application/x-www-form-urlencoded` (the type
urllib sets for form data), and `Accept-Encoding: identity`
(urllib sent this, which is why the bytes the Python wrote
were uncompressed JSON), body via `--data-binary` with the
encoded string as the argument (it starts with `data=`, never
`@`, so curl takes it literally).

`--fail` is load-bearing: urllib raises `HTTPError` on
HTTP >= 400 and the Python moves on to the next mirror; curl
without `--fail` would exit 0 and hand back the error page as
if it were the extract. With `--fail`, transport errors and
HTTP errors both fail the attempt, matching the Python's
trigger conditions.

## Port addition — optional output-path argument

The Python hardcoded its output path, so any test run
overwrote the frozen extract. The bin takes an optional first
argument as the output path; with no argument it writes the
Python's path. This exists so the owner can smoke-test a live
fetch against a scratch path while the frozen extract stays
frozen (verify recipe below). Argument handling is the only
intentional behaviour change.

## Known divergences (cosmetic / failure-text only)

- **FETCH FAILED text**: Python printed its exception
  (`<urlopen error ...>`, `HTTP Error 503: ...`). The port
  prints curl's stderr line or exit status. Same trigger
  conditions (both mirrors failed), same exit code.
- **Repo root**: derived at compile time from
  `CARGO_MANIFEST_DIR` (tools/rust → parent → parent), the
  crate pattern, instead of the Python's hardcoded
  `/home/hatch/...` absolute path. Same result when built
  in place.
- **Bad-response handling**: if a mirror returns 200 with
  non-JSON bytes, the Python died with a traceback after
  writing the file; the port writes the file, prints the
  parse error to stderr, and exits 1. Same file state, same
  exit code, no traceback text.
- **Missing `tags`/`type` keys**: Overpass always emits
  them. Where the Python would raise (e.g. `"building" in
  None` for a null `tags`), the port treats the value as
  absent. Unreachable on real Overpass output.
- **Connection header**: urllib sent `Connection: close`;
  curl's HTTP/1.1 default sends no Connection header.
  Overpass does not care; response bytes are unaffected.

## Verify recipe (owner)

This is a live fetch, so byte-identity against the frozen
extract is NOT the acceptance test — OSM data drifts and the
Python's own reruns were never byte-identical either. The
frozen extract on disk (the Python's run, 2026-11-23) is
4,153,300 bytes, sha256
`69ffde2127ef1c625f94a3c7188d54cf18f6de9554130b5fbd4ed85573259c28`,
6,055 elements.

```sh
export PATH="$HOME/.cargo/bin:$PATH"
cd ~/workspace/skidzontheblock/tools/rust
cargo build --release --offline --bin fetch-osm

# 1. The frozen extract must survive the smoke test untouched:
sha256sum ../data/osm-dtes-core-raw.json   # expect 69ffde21...

# 2. Smoke-test to a scratch path (never the default):
./target/release/fetch-osm /tmp/fetch-osm-smoke.json
# expect stdout of the Python's shape:
#   OK <bytes> bytes, <n> elements, named=<n>
#   ('node', 'poi') <n>
#   ('way', 'building') <n>     <- ballpark of 2,157
#   ('way', 'highway') <n>      <- ballpark of 2,490
#   ('way', 'poi') <n>
#   fetched: <ISO timestamp> from: https://overpass.kumi.systems/api/interpreter
# (the .de mirror in the last line is also a pass — it means
# kumi failed and the fallback worked, as designed)

# 3. The scratch file parses and carries real elements:
python3 -c "import json; d=json.load(open('/tmp/fetch-osm-smoke.json')); print(len(d['elements']))"
# (python3 here is only a JSON sanity check on the output,
# not part of the tool)

# 4. Frozen extract still untouched:
sha256sum ../data/osm-dtes-core-raw.json   # expect 69ffde21...
```

Only after the smoke test passes should a real run (no
argument) refresh the extract — and that refresh is a data
change, not a port check: world.json / collision.bin must be
rebuilt with compile-world afterwards, and PROVENANCE.md
updated.
