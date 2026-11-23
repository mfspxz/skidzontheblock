# PORT NOTES — estate_demo.py → estate-demo (Rust)

Port of `tools/estate-demo/estate_demo.py` to
`tools/rust/src/bin/estate-demo.rs`, crate `skidz-tools`
(`tools/rust/Cargo.toml`, `[[bin]] name = "estate-demo"` added
following the existing layout). The Python file and its existing
outputs (`RESULTS.md`, `sample-issue-envelope.json`,
`router-request.json`, `router-response-raw.txt` + `.sig`s) are
untouched and remain the reference until the owner verifies parity
and retires them.

## What the demo does (unchanged)

Three estate proofs against the real repo, each recorded as it
actually happened into `tools/estate-demo/RESULTS.md`:

1. `pl wsign op=sign` + `op=verify` on
   `docs/production-package/chunk-1.md` (subprocess to
   `~/workspace/proof-ledger/pl`); the `key_id=…` is scraped from
   the sign output and fed into step 2.
2. A `noter-federation/1` envelope for the sample RAG issue:
   sha256 over the canonical JSON of the content, author key id,
   version vector, UTC timestamp; written pretty, re-read from
   disk, hash / version-vector / timestamp re-validated, then the
   envelope file itself is wsign-signed and verified.
3. One ai-router chat completion (NPC barker line); raw response
   saved verbatim to `router-response-raw.txt`.

Exit 0 only if all three steps pass.

## sha256: the `sha2` crate, NOT hand-rolled

The crate uses `sha2 = "0.10"` (already a workspace dependency,
declared for compile-world). Its full dependency closure —
sha2 0.10.9, digest 0.10.7, block-buffer 0.10.4, crypto-common
0.1.x, generic-array 0.14.9, typenum, cfg-if 1.0, cpufeatures
0.2.17, libc, subtle 2.6.1 — is present in the local cargo
registry cache (`~/.cargo/registry/`), so it resolves with
`cargo build --offline`. A hand-rolled SHA-256 was the fallback
option and was not needed; using the audited crate removes a
whole class of porting bugs from the one value the whole demo
hangs on (the content hash).

## Canonical JSON: byte-verified against the Python

The content hash is `sha256(json.dumps(content, sort_keys=True))`
in Python. Python's default separators are `", "` and `": "`
(with spaces — NOT the compact form), keys sort by code point,
and `ensure_ascii=True` escapes every char outside 0x20..=0x7E.
The Rust port reproduces those semantics exactly in its
`dump_spaced(..., sort_keys=true)`:

- sorted keys (Rust `str` Ord is byte order; UTF-8 byte order is
  code-point order, so this matches Python's sort)
- `", "` / `": "` separators
- ensure_ascii escaping: `\"`, `\\`, named `\n \r \t \b \f`,
  other control chars as `\u00xx`, everything above 0x7E as
  `\uXXXX` with surrogate pairs above U+FFFF, lowercase hex

Verification (done at port time, with `sha256sum`, not by running
the port): the canonical byte string for the sample issue,

```
{"headline": "OWL DRUGS STILL 26 METRES FROM THE CORNER, STILL JUDGING YOU", "issue": 1, "paper": "THE CUTE CITY RAG", "publisher": "skidZontheblock", "stories": ["Merch block blankets restocked; alley east of Main reports record foot traffic.", "Cop pigs seen patrolling in full glam. Nobody is fooled. Everybody is impressed.", "Local man trades three bikes for one bike. Economists baffled, block approves."]}
```

hashes to `1ac4b1ac5b6a8fe8eeffed00466b790234a6f6d35c9a41004276e0c2cfe31869`
— identical to the `content_hash` in the Python demo's own
`sample-issue-envelope.json` and RESULTS.md. So a Rust run must
produce that same hash; if it doesn't, the port is wrong, not the
data.

The envelope FILE is a different serialization: Python
`json.dumps(envelope, indent=2) + "\n"` — insertion order
preserved (envelope, kind, content_hash_alg, …, content; content
itself in SAMPLE_ISSUE insertion order), 2-space indent, `": "`
after keys, empty containers as `{}` / `[]`. `dump_pretty`
reproduces it. The request file in step 3 is the same pretty form
and comes out byte-identical to the Python's `router-request.json`
(same key order, `0.9` temperature emitted from a fixed lexeme).

## Why a hand-rolled JSON module instead of serde_json

serde_json is a workspace dependency (other bins use it), but it
cannot reproduce Python's byte format: its default `Map` is a
BTreeMap (keys come back sorted, insertion order lost — the
envelope file and the version-vector RESULTS line both depend on
insertion order), and its writer emits compact separators with no
ensure_ascii mode. The port therefore carries a small ordered-JSON
module (parser + the two writers above). Numbers keep their raw
lexeme, which is all this demo needs (every number in play is a
small integer, plus the fixed `0.9`).

Known edge divergence: if parsed content ever contained a float,
Python would re-render it via `repr` (e.g. `1e2` → `100.0`) when
recomputing the hash, while the port re-emits the original lexeme.
The envelope content is strings + one integer by construction, so
this cannot fire on real input — noted, accepted.

## Parity decisions

- **Repo root.** Python derives it from `__file__`
  (`tools/estate-demo/` → parent → parent). The Rust bin derives
  it at compile time from `CARGO_MANIFEST_DIR` (`tools/rust/` →
  parent → parent). Same anchor, same house pattern as
  validate-features. The estate-demo output dir is then
  `<repo>/tools/estate-demo`, so the Rust bin writes the same
  artifact paths the Python does.
- **RESULTS.md format.** Identical layout (title, Run line,
  Overall line, per-step `## … — PASS/FAIL` sections with `- `
  bullets, artifacts footer, single trailing newline), including
  Python-style `True`/`False` in the step-2 lines (f-string bool
  rendering) — see `py_bool`. ONE intentional text difference:
  the Run line's script tag reads `` `estate-demo`, Rust port of
  `tools/estate-demo/estate_demo.py` `` instead of
  `` `tools/estate-demo/estate_demo.py` ``, because the line
  should name the program that actually ran.
- **`len(out)` in step 3 is a character count** in Python
  (`len` of a str). The port uses `chars().count()`. The router
  response contains multibyte characters ( ‘’ — ), so a byte
  count would differ.
- **Last line of command output.** Python:
  `out.strip().splitlines()[-1]`, or `(no output)`. Port:
  trim + `lines().last()`. `str::lines` splits on \n / \r\n only,
  Python's splitlines on more boundaries (\v, \f, \x85, …); the
  `pl` outputs involved are plain \n text — noted, accepted.
- **key_id scrape.** Python: `re.search(r"key_id=([0-9a-f]+)")`.
  Port: find `key_id=`, take the `[0-9a-f]` run. Identical.
- **Timestamps.** `now_iso()` is UTC `%Y-%m-%dT%H:%M:%SZ` built
  from `SystemTime` + a civil-from-days conversion (std has no
  calendar). Validation mirrors `datetime.strptime` + the
  datetime constructor: fixed layout, month 1–12, day within the
  actual month (leap years handled), hour ≤ 23, min/sec ≤ 59.
- **Subprocess timeouts.** Python `subprocess.run(timeout=120)`
  (240 for step 3). Std has no timeout: the port polls `try_wait`
  every 25 ms and kills on expiry; reader threads drain both
  pipes concurrently so a child cannot deadlock on a full pipe.
  Output is captured as bytes and decoded lossy (Python decodes
  the router body with `errors="replace"` but subprocess text in
  the strict locale sense; all real outputs here are UTF-8 —
  noted).
- **Exception lines.** Python records `EXCEPTION: <Type>: <msg>`.
  The port reproduces the shape with the type names it can know
  (`FileNotFoundError` for the missing-target case,
  `TimeoutExpired`, `JSONDecodeError`, `KeyError`); OS errors are
  reported as `OSError` where Python would name the subclass
  (e.g. `PermissionError`), and the TimeoutExpired message is
  shorter than Python's. Diagnostic text only; pass/fail and the
  RESULTS structure are unaffected.

## Step 3 transport: curl instead of router-call.py

The Python shells out to `router-call.py` (urllib). The port POSTs
to the same endpoint (`https://ai-router.cutecity.workers.dev/v1/chat/completions`)
with a `curl` subprocess, as specified for the port:

- **Auth.** Same key lookup order as router-call.py's
  `local_bearer()`: `~/workspace/keys/ROUTER_KEY`, then
  `~/workspace/custom-skills/local-ai-router/bin/.router_key`,
  sent as `Authorization: Bearer …`. The key is read at runtime
  and never written anywhere. The third fallback — the Secure
  Vault surrogate — is NOT replicated (it needs the vault
  credential machinery); if neither key file exists, step 3
  records that plainly as a failure instead of pretending.
- **Request.** Same User-Agent and Content-Type as
  router-call.py; body is the same `router-request.json` file,
  byte-identical (see above).
- **Raw record.** router-call.py prints `HTTP <code>` then the
  body (two `print()`s, so a trailing newline follows the body),
  and the Python demo saves stdout+stderr. The port reconstructs
  exactly that byte shape from curl's body + `-w "\n%{http_code}"`
  status suffix, with curl's stderr appended — so
  `router-response-raw.txt` has the same format as the Python's.
- **Exit code.** router-call.py exits 1 on an HTTP error status;
  curl exits 0 for any completed HTTP exchange. The recorded
  `router rc=` therefore differs on HTTP-error runs. The step's
  pass/fail is unaffected: it is gated on the body parsing to a
  non-empty `choices[0].message.content`, which an error body
  never satisfies — the same end state the Python reaches.

## Not verified yet

Not compiled in the porting session (owner compiles sequentially —
RAM discipline). Expected checks once built:

```
cargo build --release --offline --bin estate-demo   # in tools/rust/
./target/release/estate-demo                        # from anywhere
python3 tools/estate-demo/estate_demo.py            # reference run
```

Parity expectations on the same tree state:

- step 2's `content_hash` in the regenerated
  `sample-issue-envelope.json` is
  `1ac4b1ac5b6a8fe8eeffed00466b790234a6f6d35c9a41004276e0c2cfe31869`
  (byte-verified above — this is the hard check)
- the regenerated envelope + `router-request.json` diff clean
  against the Python-written ones except the envelope's
  `timestamp` (and `author_key_id` only if the estate key changed)
- RESULTS.md matches the Python's format line-for-line except the
  Run timestamp, the script tag (see above), the sign/verify
  output lines (they embed paths + manifest state), and step 3's
  model/line (live call)
- exit code 0 when all three estate integrations are healthy
