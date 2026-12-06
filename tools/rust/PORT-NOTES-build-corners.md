# PORT NOTES — build_corners.py → build-corners (Rust)

Port of `tools/build_corners.py` to
`tools/rust/src/bin/build-corners.rs`, crate `skidz-tools`
(`tools/rust/Cargo.toml`, following the layout the validate-features
port established: one `[[bin]]` per tool under `src/bin/`). The
Python file is untouched and remains the reference implementation
until the owner verifies parity and retires it. Neither the Python
input nor the golden output was modified by this port.

## Golden file (SUPERSEDED — this section is port-era, 2026-11-23)

- Input then: `data/world.json` (read relative to CWD, same as
  Python). Output then: `data/corners.json` (written relative to
  CWD). Golden then: 1844 bytes, sha256
  `3c192fd00b60563be7e3d3ef0ba8e1976f447eefd60348ee78eb33bf233c0dd8`.
- **The binary no longer reads `data/world.json`.** Today it reads
  `data/playable-anchors.json` and `data/derived-anchors.json` and
  writes `data/corners.json` plus `client/data/corners.json`. The
  1844-byte/`3c192fd0` pair describes the port-era shape only; do
  not use it as a parity target for the current tool.
- Current reproduction, measured 2026-12-06 (scratch build of
  `tools/rust`, run from a copy of the tracked tree, nothing in
  [PUBLIC] modified): stdout
  `derived layer: 324 faces built, 74 classified, 73 zones emitted,
  711/895 places covered` and
  `client/data/corners.json: 6 set pieces + 73 derived zones + 184
  open-street places`, EXIT=0. Both outputs compare **byte-identical
  to the committed blobs** after normalizing line endings:
  `git show HEAD:client/data/corners.json | tr -d '\r' | cmp - <rebuilt>`
  passes (index blob 163,163 B, worktree 169,306 B), and the same
  holds for `data/corners.json` (blob 2,008 B, worktree 2,170 B).
  The size gap is `core.autocrlf=true` (index LF → worktree CRLF),
  6,143 and 162 `\r` bytes respectively — not content drift. So the
  shipped record is compiler-current and reproducible; no
  hand-maintained pin is needed.
- Owner verification of the port itself stays recorded in
  `tools/python-legacy/RETIRED.md` (2026-11-23); parity was against
  the port-era outputs, not these.

## Dependencies

- `serde = "1.0"` and `serde_json = "1.0"`, declared in the
  shared `[dependencies]` table in `tools/rust/Cargo.toml`
  (alongside `sha2`, which another lane's port uses). Used in
  `Value` mode only — no derive macros, so `serde_derive` is
  not pulled in. (Two lanes initially added separate
  `[dependencies]` tables concurrently; they were merged into
  one, since duplicate tables are a TOML error.)
- Both crates are present in the local cargo cache
  (`~/.cargo/registry`: serde 1.0.229, serde_json 1.0.151/1.0.152,
  plus serde_json's deps itoa/ryu/serde_core), so an offline
  resolve (`cargo build --offline`) should succeed. Nothing was
  hand-rolled; JSON parsing/serialization is serde_json.

## Byte-identity decisions

- **Indent/format.** Python `json.dump(out, f, sort_keys=True,
  indent=1)`: one-space indent per level, `": "` after keys,
  items separated by `,\n`, no trailing newline. Rust:
  `serde_json::PrettyFormatter::with_indent(b" ")` over a
  `Serializer`, written as raw bytes — same shape, no trailing
  newline added.
- **Key order.** `sort_keys=True` → serde_json's default `Map`
  is a `BTreeMap`, so object keys serialize sorted. Caveat: this
  holds only while the `preserve_order` feature of serde_json
  stays OFF (it is not a default feature and nothing here enables
  it). If a future dependency enables `preserve_order`
  crate-wide, key order becomes insertion order and the output
  would still be byte-identical for this file only because the
  port inserts keys in sorted order anyway (meta/zones objects
  are built defensively in near-sorted order — verify on build).
- **`scale_px_per_m` passthrough.** Python loads world.json and
  dumps the value back: the integer `8` stays `8`. The port
  clones the raw `serde_json::Number` from the input into the
  output instead of round-tripping through `f64`, so the output
  is `8`, never `8.0`. The `f64` copy is used only for math.
- **`round()`.** Python's `round()` is round-half-to-even on the
  exact double; Rust's `f64::round` is half-away-from-zero
  (differs: Python round(2.5) == 2). The port implements
  `py_round()` (floor + exact-tie-to-even), equivalent to
  `f64::round_ties_even`. All rounded values land in the output
  file, so this one matters.
- **Float math.** Segment-intersection formulas, min/max folds,
  the alley mean (`sum / len`, summed left-to-right from 0.0),
  and the ray-cast `inside()` replicate the Python expressions
  in the same operation order over `f64` (IEEE 754 double in
  both languages), so results are bit-identical. Intersection
  iteration order (roads in file order, segments in order,
  first hit wins) is preserved.
- **Strings.** Zone names and rule strings are copied verbatim
  from the Python source (Zack's corner descriptions — not
  paraphrased). All are plain ASCII, so Python's
  `ensure_ascii=True` escaping and serde_json's UTF-8 passthrough
  produce identical bytes for this data.

## Not replicated exactly

- **`math.dist`.** Python's `math.dist` uses a scaled,
  overflow-safe algorithm and can differ from naive
  `sqrt(dx² + dy²)` by 1 ulp. The port uses the naive form.
  Impact: only the pharmacy sort order (stable in both) and the
  rounded-metres stdout print — never the output file.
- **Missing `kind` key on a POI.** Python's pharmacy filter does
  `p["kind"]` and would crash with `KeyError` if any POI lacked
  `kind`. The port treats a missing/non-string `kind` as
  not-a-pharmacy. Diverges only on malformed input where the
  Python crashes; on the real world.json every POI has `kind`.
- **Missing Main×Pender intersection.** Python would crash with
  `TypeError` subscripting `None`; the port panics via `expect`
  with the message "Main x Pender intersection not found".
  Crash either way; message differs.
- **Assert failures.** Python `assert` messages ("named streets
  missing", "Main x Hastings intersection not found",
  "no alley found between Main and Gore", "Carnegie POI not in
  SW zone") are carried as Rust panic messages via
  `assert!`/`expect`. stderr framing differs (AssertionError vs
  Rust panic header); the message text and non-zero exit match.
- **Stdout pharmacy list formatting.** Python prints a list of
  `(name, metres)` tuples using `repr()` on the name. The port
  formats the same shape with a small `py_repr()` approximation
  (quote choice + backslash/quote/control escapes). Identical
  for plain names like the ones in the data; exotic names with
  other control characters could format differently. Stdout
  only — the file is unaffected.
- **`{:.0f}` float formatting.** Python and Rust both format
  floats at 0 decimals with round-half-to-even on the exact
  value; no divergence expected, and it affects stdout only.
- **Empty alley `line`.** Python `min()` on an empty line would
  raise `ValueError`; the port's folds yield ±∞ and the alley
  candidate is skipped. Malformed-input-only divergence.

## Build note

Per the lane rules, `cargo build`/`cargo check` were NOT run.
First build will generate `tools/rust/Cargo.lock`; build offline
against the local registry cache.
