# PORT NOTES — nim_package_wo.py + nim_package_chunks.py → nim-package (Rust)

Port of `tools/nim_package_wo.py` and `tools/nim_package_chunks.py`
to a single bin, `tools/rust/src/bin/nim-package.rs`, crate
`skidz-tools` (`tools/rust/Cargo.toml`). The cargo workspace already
existed (created for validate-features); this port follows its
layout — root package at `tools/rust/`, one `[[bin]]` per tool —
and adds the crate's first dependency (see JSON below). Both Python
files are untouched and remain the reference implementations until
the owner verifies parity and retires them.

Usage:

- `nim-package wo` — per-WO regeneration (was nim_package_wo.py)
- `nim-package chunks` — 6-wave chunked generation (was
  nim_package_chunks.py)

## Behaviour replicated

- **Prompt assembly**: byte-identical. DIGEST.md is read from
  `docs/production-package/` at startup (fatal if unreadable, as
  in Python); the LAYOUT and INSTR constants are transcribed
  verbatim, including leading/trailing newlines and the Python
  `str.format` substitutions (`{wo:02d}`, `{lo:03d}`, `{name}`, …).
  `wo` sends DIGEST + LAYOUT + INSTR; `chunks` sends DIGEST +
  INSTR. Same model (`nim/google/gemma-4-31b-it`), same
  temperature (0.3), same max_tokens (2200 wo / 4500 chunks).
- **Skip rules**: `wo` skips a WO whose `WO-<nn>.md` exists with
  ≥ 5 lines matching `^U-\d{3} ` (hand-rolled line check, no regex
  crate); WO-16..20 are absent from the list, as in Python.
  `chunks` skips a wave whose `chunk-<n>.md` exists and is
  > 500 bytes.
- **Outputs**: same paths — `docs/production-package/wo/
  WO-<nn>-request.json` + `WO-<nn>.md`, and
  `docs/production-package/chunk-<n>-request.json` +
  `chunk-<n>.md`. `wo` writes the response content after
  `.strip().strip("`")` (whitespace, then backticks, no second
  whitespace pass — replicated exactly) plus one trailing
  newline. `chunks` writes the content **verbatim**, no strip,
  no added newline, and reports `chars=` as a Unicode char count
  (Python `len`), not bytes.
- **Status lines**: same wording (`WO-07: on disk, skip`,
  `WO-07: OK model=… units=…`, `wave 3: already on disk, skip`,
  `wave 3: OK model=… chars=…`, final `wo runner done` /
  `runner done`). Exit code 0 after a full run even when
  individual calls fail, as in Python.

## HTTP — curl, no Python at runtime

The Python pair shelled out to `router-call.py`, which POSTs to
`https://ai-router.cutecity.workers.dev/v1/chat/completions`.
The Rust bin shells out to `curl` (a binary) against the same
URL, sending the same headers (Content-Type, the same
User-Agent, Authorization) and `--data-binary @<request file>`.

Auth: the bearer key is read from the same first two sources
`router-call.py` prefers, in the same order —
`~/workspace/keys/ROUTER_KEY`, then
`~/workspace/custom-skills/local-ai-router/bin/.router_key`
(both exist and are non-empty on this box; the key value is
never printed). **Not replicated:** router-call's third source,
the Secure-Vault surrogate, which is implemented by a Python
authd bridge — depending on it would defeat the port. If both
key files were missing/empty, every call reports FAIL /
PARSE FAIL and the run still exits 0 — the same outward
behaviour the Python pair showed when router-call failed.

Timeout: `curl --max-time 120`, matching router-call's urllib
timeout. The scripts' outer subprocess timeouts (200s / 280s)
were unreachable in practice — the 120s inner timeout always
fired first — so 120s is the effective Python behaviour.

## JSON — serde_json (from the local cargo cache)

`serde_json = "1.0"` was added to `tools/rust/Cargo.toml`. It
is available offline: `serde_json-1.0.154` sources are extracted
under `~/.cargo/registry/src/` with the `.crate` in the registry
cache (plus its deps itoa/ryu), so resolution needs no network.
Only `serde_json` is used (`Value` + the `json!` macro for
request building; field indexing for `choices[0].message.content`
and `model`). `serde` itself is not needed and was not added.
validate-features remains std-only.

## Known divergences (cosmetic / failure-text only)

- **Request JSON bytes**: serde_json emits compact JSON;
  Python's `json.dumps` inserts spaces after `:` and `,`, and
  dict field order may differ. The API parses either; the
  `*-request.json` files are diagnostics, not contracts.
- **FAIL lines**: Python printed its exception class + message
  (`FAIL JSONDecodeError …`). Rust prints a plain reason
  (`FAIL router call or response parse failed`). Same trigger
  conditions, same continuation behaviour.
- **PARSE FAIL lines**: Python included the exception text and
  `repr(body[:200])` of router-call's stdout (which carried an
  `HTTP <status>` first line). Rust keeps the excerpt — the
  first 200 chars of the response body, debug-formatted — and
  drops the Python-specific exception text.
- **`wave <n>: TIMEOUT`**: not reproduced. In Python the branch
  was dead code in practice: router-call's 120s timeout always
  fired before the 280s subprocess timeout, collapsing the case
  to PARSE FAIL. The Rust port preserves that effective
  behaviour (a timed-out call is a PARSE FAIL with empty body).
- **Repo root**: derived at compile time from
  `CARGO_MANIFEST_DIR` (tools/rust → parent → parent), the same
  pattern validate-features uses, instead of the scripts'
  runtime `__file__` lookup. Same result when built in place.

## Build (owner compiles — not built during the port, per RAM)

```sh
export PATH="$HOME/.cargo/bin:$PATH"
cd ~/workspace/skidzontheblock/tools/rust
cargo build --release --offline --bin nim-package
```
