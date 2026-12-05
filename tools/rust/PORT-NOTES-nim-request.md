# PORT NOTES — nim_package_request.py → nim-request (Rust)

Port of `tools/nim_package_request.py` to
`tools/rust/src/bin/nim-request.rs`, crate `skidz-tools`
(`tools/rust/Cargo.toml`, one new `[[bin]]` entry; the single
`[dependencies]` table is unchanged — this bin is std-only).
The Python file is untouched and remains the reference until
the owner verifies parity and retires it.

## First, a correction to the brief this port was assigned under

The brief described the Python as a "single-request helper"
that "reads request inputs and POSTs to the ai-router, writing
the raw response", with key handling to match nim-package.
**The Python does none of that.** Read in full, it:

1. reads the repo's five canon docs,
2. assembles one chat-completions request body (FRAME prompt +
   the docs behind `===== <path> =====` separators),
3. writes it to `docs/production-package/request.json`,
4. prints `request bytes: <size>`.

No network call, no key file, no response handling — the
POSTing of that request file belongs to the caller (the
router-call / nim-package machinery, already ported). So there
was no router-call contract to replicate and no key handling to
match; the port replicates the contract that actually exists.
`nim-package` does **not** cover this contract: it builds its
own per-WO / per-wave prompts from DIGEST.md and POSTs them
itself; it never assembles or writes the whole-package
`request.json`. A separate bin was therefore required.

Usage: `nim-request` (no arguments — see below).

## Behaviour replicated

- **Inputs**: the same five files, read in the same order —
  `docs/KIMI-V1-SCOPE.md`, `docs/DESIGN-SPEC-2026-11-22.md`,
  `docs/DEV-PLAN-WORK-ORDERS-2026-11-22.md`, `FACTORY-QUEUE.md`,
  `client/IMPORT.md`. A read failure aborts before anything is
  written, exit code 1 (Python raised a traceback; only the
  failure text differs).
- **Prompt assembly**: byte-identical. Content = FRAME, then
  per doc `"\n\n===== <rel> =====\n"` + the doc's text, joined
  with no separator. FRAME was transcribed as a raw string and
  verified mechanically against the Python source: identical,
  2,642 chars.
- **Request fields**: model `nim/google/gemma-4-31b-it`, one
  user message, `max_tokens` 16000, `temperature` 0.3 — the
  current Python literals. (The `request.json` on disk says
  12000: it was written by an earlier revision of the script
  and is **not** a golden for the current one.)
- **Output file**: `docs/production-package/request.json`,
  overwritten, no trailing newline, no parent directories
  created (Python `write_text` creates none; a missing
  `docs/production-package/` fails, exit 1, as in Python).
- **Stdout**: exactly `request bytes: <n>` where *n* is the
  byte size of the file written (Python printed
  `out.stat().st_size`). Against today's inputs the Python
  produces 59,971 bytes (computed from the reference
  implementation during this port), so a correct owner run of
  either version prints `request bytes: 59971` and writes a
  byte-identical file — until the next edit to FACTORY-QUEUE.md
  or the other inputs changes both, identically.
- **Arguments**: none. The Python never inspects `sys.argv`,
  so extra arguments are silently ignored; the bin likewise
  ignores argv (no usage error — that would be a divergence).
- **Repo root**: compile-time `CARGO_MANIFEST_DIR`
  (tools/rust → parent → parent), the nim-package pattern,
  replacing the Python's runtime `__file__` lookup. Same
  result when built in place.
- **Exit codes**: 0 on success; 1 on any read/write failure.

## JSON — hand-rolled, NOT serde_json

The output is a contract file (it is what gets POSTed, and it
is diffed against the Python's), so this port reproduces
`json.dumps` bytes exactly rather than accepting nim-package's
documented divergence:

- separators `", "` between items and `": "` after keys
  (serde_json's compact writer emits neither space);
- insertion order `model, messages, max_tokens, temperature`
  (serde_json's default `Map` sorts keys alphabetically);
- `ensure_ascii` escaping, copied from estate-demo's
  byte-verified writer: `"` and `\` backslash-escaped,
  `\n \r \t \b \f` named, other control chars `\u00xx`, and
  every char outside 0x20..=0x7E as `\uXXXX` with surrogate
  pairs above U+FFFF, lowercase hex. (The FRAME and canon docs
  contain em dashes: `\u2014` in the output, as in the
  Python's.)
- numbers written as the Python literals: `16000`, and `0.3`
  (Python reprs the float 0.3 as `"0.3"`).

No dependency was added: the single `[dependencies]` table
(serde / serde_json / sha2, used by sibling bins) is untouched
and nim-request uses none of it.

## Known divergences (failure-text / latent only)

- **Failure text**: Python dies with a traceback naming the
  exception (`FileNotFoundError: …`); the bin prints
  `nim-request: cannot read <path>: <os error>` to stderr.
  Same trigger, same exit code 1, same nothing-written.
- **Newline translation (latent)**: Python `read_text()` uses
  universal-newlines mode, which would translate CRLF/CR in an
  input doc to LF; `fs::read_to_string` does not. All five
  current inputs were checked during the port: 0 CR bytes
  each, so output is byte-identical today. If a future input
  gains CRLF line endings, the Python would normalize them
  away and the bin would carry them through (escaped as
  `\r\n` in the JSON) — the one known path to divergence.
- **Encoding errors**: Python `read_text()` decodes with the
  locale encoding (UTF-8 on this box) in strict mode;
  `read_to_string` is UTF-8 strict. Same behaviour here.

## Build (owner compiles — not built during the port, per RAM)

```sh
export PATH="$HOME/.cargo/bin:$PATH"
cd ~/workspace/skidzontheblock/tools/rust
cargo build --release --offline --bin nim-request
```

Verify: run it, expect `request bytes: 59971`, then re-run the
Python and `cmp docs/production-package/request.json` across
the two runs (saving a copy between runs) — byte-identical.
