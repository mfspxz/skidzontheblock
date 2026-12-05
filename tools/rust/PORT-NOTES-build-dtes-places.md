# PORT NOTES — build_dtes_places.py → build-dtes-places (Rust)

Port of `tools/build_dtes_places.py` to
`tools/rust/src/bin/build-dtes-places.rs`, crate `skidz-tools`
(`tools/rust/Cargo.toml`; the `[[bin]]` entry was added alongside the
existing validate-features / nim-package / compile-world entries,
following the layout the earlier port wave established). The Python
file is untouched and remains the reference implementation until the
owner verifies parity and retires it. The generated
`client/js/dtes-places.js` was NOT touched.

## What the tool does (unchanged)

Regenerates `client/js/dtes-places.js` (factory unit U-007) from the
three OSM extracts in the repo — `client/dtes-pois.json`, then
`client/dtes-landmarks.json` (curated sources first; their kinds
win), then `data/osm-dtes-core-raw.json`. Elements are filtered to
named entries inside lat 49.269..=49.2845, lon -123.112..=-123.075,
coordinates rounded to 7 places, kinds classified from
amenity/shop/tourism tags, deduped on
`(name.lower(), round(lat,4), round(lon,4))` with first source
winning, and sorted by `(kind, name.lower())`. Output is the fixed
header comment plus `export const DTES_DATA = <json>;` with meta
`{pixelsPerMeter: 8, originLat: 49.2845, originLon: -123.112}`.
Golden output: **895 places, 95,454 bytes**.

## Dependencies

- `serde_json = "1.0"` (already declared in the shared manifest for
  nim-package / compile-world) — used for PARSING the three input
  extracts only. Resolves offline from the local cargo cache
  (serde_json 1.0.154 + serde_core 1.0.229 + itoa 1.0.19 + ryu
  1.0.23 .crate files are all present under
  `~/.cargo/registry/cache/`). No new dependencies were added.
- Everything else is std.

## Byte-identity decisions

- **Output serialization is hand-rolled, NOT serde_json.** Python's
  `json.dumps` defaults to `ensure_ascii=True`, and the golden file
  proves it: non-ASCII names are `\uXXXX`-escaped (`\u00e9`,
  `\u00fc`, `\u014d`, `\u0259`, …). serde_json's writer emits raw
  UTF-8, so its output could never be byte-identical. The bin
  therefore models the output as a tiny `Json` enum and dumps it
  with a Python-compatible writer: `indent=1` layout (one space per
  depth, `": "` after keys, `,\n` joins, `[]`/`{}` for empties),
  CPython's escape table (`\"`, `\\`, `\b`, `\f`, `\n`, `\r`, `\t`,
  `\uXXXX` lowercase hex for everything else outside 0x20..=0x7E,
  surrogate pairs above the BMP).
- **Header verbatim.** The generated header still says "GENERATED
  by tools/build_dtes_places.py" and keeps the raw `—` and `©`
  characters — the committed JS is the golden output and may not
  change by one byte. (Renaming the credit line is a product
  decision for the owner, deliberately not smuggled into the port.)
- **Floats.** Python prints floats with `repr` (shortest
  round-trip). Rust's `Display` for f64 is also shortest round-trip
  and exponent-free, matching `repr` throughout
  1e-4 <= |x| < 1e16; integral floats are special-cased to Python's
  trailing `.0` form. `pixelsPerMeter` is emitted as the integer
  `8`, as in Python's META dict.
- **Rounding.** CPython `round(x, n)` is round-half-even on the
  exact binary value. The port formats with `{:.n}` (Rust's
  fixed-precision formatting is likewise exactly rounded) and
  parses back, landing on the same nearest double. The round-7
  happens in `elements()`, the round-4 only inside the dedup key —
  same order as Python.
- **Repo root.** Python derives it from `__file__`
  (`tools/` → parent). The Rust bin derives it at compile time from
  `CARGO_MANIFEST_DIR` (`tools/rust/` → parent → parent), then
  canonicalizes so the printed `wrote …` path matches Python's
  resolved path. Same anchor: the crate must live at `tools/rust/`.
- **Dedup/sort semantics.** First-source-wins via a seen-set +
  insertion-ordered Vec (Python dict + `setdefault`). `-0.0` bits
  are normalized to `0.0` in the key because Python dicts treat
  `-0.0 == 0.0` as one key. `sort_by` is stable like Python's
  `sorted()`; UTF-8 byte order equals code-point order for the
  `(kind, name.lower())` keys. Bounds are checked against the RAW
  (unrounded) coordinates, as in Python; a present-but-null
  `lat`/`lon` does not fall back to `center` — only an absent key
  does — matching `e.get("lat", c.get("lat"))`.

## Gaps / known divergences (all unreachable on the current inputs)

- **Unicode lowercase, final sigma.** Rust's `to_lowercase()`
  applies Unicode's conditional Final_Sigma mapping
  ("ΟΣ" → "ος"); Python's `str.lower()` does not ("οσ"). A place
  name ending in a capital sigma after a cased letter could dedup
  or sort differently. No such name exists in the extracts.
- **Rounding ties.** If a coordinate's exact binary value sat
  precisely on a 7th/4th-decimal tie, Rust and CPython tie-breaking
  could in principle differ by 1 ulp of the rounded decimal. The
  verification `cmp` below would catch it; none is expected.
- **Malformed inputs.** Python crashes (traceback) on non-dict
  elements/tags, non-string names, or string-valued coordinates
  (the last it would actually parse via `float()`); the Rust port
  skips those elements instead. Python accepts `NaN`/`Infinity`
  JSON literals; serde_json rejects them and the bin fails loudly.
  The three extracts are machine-generated OSM: all elements are
  objects, all names strings, all coordinates numbers, so none of
  this fires in practice.
- **Exponent-range floats.** Coordinates/meta are bounded
  (|x| < 200), so Python's exponent-notation band
  (|x| < 1e-4 non-integral) is unreachable; `fmt_f64` does not
  emulate it.

## Verification (owner — NOT run by the porting agent)

Per the wave's rules the agent did not run cargo (RAM tight; the
owner compiles sequentially). To verify parity:

```sh
export PATH="$HOME/.cargo/bin:$PATH"
cargo build --release --offline --manifest-path tools/rust/Cargo.toml --bin build-dtes-places
cp client/js/dtes-places.js /tmp/golden.js
tools/rust/target/release/build-dtes-places   # expect: places=895 bytes=95454
cmp /tmp/golden.js client/js/dtes-places.js  # expect: no output (byte-identical)
```
