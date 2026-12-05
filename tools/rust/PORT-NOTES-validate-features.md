# PORT NOTES — validate_features.py → validate-features (Rust)

Port of `tools/validate_features.py` to
`tools/rust/src/bin/validate-features.rs`, crate `skidz-tools`
(`tools/rust/Cargo.toml`). Std-only, no external crates. The Python
file is untouched and remains the reference implementation until the
owner verifies parity and retires it.

## What the validator does (unchanged)

Deterministic checks over the 32 feature dossiers in
`docs/features/`:

- every expected dossier `F<nn>-<slug>.md` exists
- each contains the 6 required `## ` sections
- each records an answering model (or a FAILED call) in its header
- each implementation plan cites ≥1 production-package unit, and
  every `U-<nnn>` reference is within U-001..U-150

Exit 0 + summary table on PASS; exit 1 + gap list on FAIL.

## Parity decisions

- **Repo root.** Python derives the root from `__file__`
  (`tools/` → parent). The Rust bin derives it at compile time from
  `CARGO_MANIFEST_DIR` (`tools/rust/` → parent → parent). Same
  anchor: the crate must live at `tools/rust/` in the repo. (A
  runtime override was deliberately NOT added — the Python has no
  equivalent knob.)
- **Iteration order.** Python's `EXPECTED` dict preserves insertion
  order F01..F32; the Rust port uses a fixed array in the same
  order, so the table and fail list print identically.
- **Section check.** Python `s in text` substring search →
  Rust `str::contains`. Identical.
- **Header model check.** Python: `re.search(r"(model|FAILED)",
  head, re.I)` over `text[:600]`. Two parity details:
  - `text[:600]` is the first 600 **characters**, not bytes; the
    Rust port takes `chars().take(600)`.
  - `re.I` is Unicode case-insensitive matching of the two ASCII
    needles; lowercasing the head and searching for `model` /
    `failed` is equivalent for any realistic header. (Python's
    Unicode fold has exotic edge cases — e.g. 'ſ' matching 's' —
    that cannot occur in these needles' letters except 'İ'/'ı'
    folding for `i`… the needles contain no `i`-sensitive position
    that matters: `model`/`failed` matching is decided by ASCII
    text in practice.)
- **Plan slice.** Python: `text.split("## Implementation
  plan")[-1]` — text after the **last** occurrence of the header,
  or the whole text when absent. Rust: `rfind` with the same
  fallback. Identical.
- **Unit references.** Python: `re.findall(r"U-(\d{3})", plan)` —
  left-to-right, non-overlapping: on a match it consumes `U-` plus
  exactly 3 digits (a 4th digit, as in `U-1234`, is NOT part of the
  match and scanning resumes after the 3rd digit). The hand-rolled
  scanner in the Rust port reproduces this exactly, including the
  resume position. One known divergence: Python `\d` also matches
  non-ASCII decimal digits; the Rust scanner accepts ASCII digits
  only. Dossier unit refs are ASCII by construction, so this cannot
  fire on real input — noted, accepted.
- **The "bytes" column is not bytes.** Python prints `len(text)`,
  which counts Unicode characters, under a header that says
  `bytes`. The Rust port prints `text.chars().count()` — parity
  with the Python behavior, misnomer and all. For the all-ASCII
  dossiers the two counts are equal anyway.
- **Read errors.** Python `read_text()` on an existing but
  unreadable / non-UTF-8 file raises and the script dies (exit 1,
  traceback, no table). Rust: prints the error to stderr and exits
  1. Same exit code and same absence of a PASS/FAIL table; only the
  diagnostic text differs (traceback vs one line).
- **Output format.** Header row, per-dossier rows, blank line, and
  the `VALIDATOR: PASS — …` / `VALIDATOR: FAIL` + ` - <gap>` lines
  are byte-identical format strings, including column widths
  (ID 5 left, slug 22 left, count 7 right, two spaces) and the
  em-dash in the PASS line. The `{u:03}` zero-padding in the
  out-of-range message matches Python's `U-{u:03d}`.

## Not verified yet

Not compiled in the porting session (owner compiles sequentially —
RAM discipline). Expected check once built:

```
cargo build --release --bin validate-features   # in tools/rust/
./target/release/validate-features              # from anywhere
python3 tools/validate_features.py              # diff stdout + exit code
```

Outputs must match line-for-line on the same tree state.
