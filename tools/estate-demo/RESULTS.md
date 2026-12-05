# Estate Demo — RESULTS

Run: 2026-11-23T03:13:44Z (script: `estate-demo`, Rust port of `tools/estate-demo/estate_demo.py`)
Overall: **ALL 3 STEPS PASSED**

## 1. proof-ledger wsign sign + verify (game content file) — PASS

- file: docs/production-package/chunk-1.md (2393 bytes)
- sha256: 6cb3bb27e0b90fadbbe33dd20592b55f3260b97bf2c6c8fe8b9c50401fc285c1
- sign: wsign sign OK: /home/hatch/workspace/skidzontheblock/docs/production-package/chunk-1.md key_id=d452a6b7bdefd1ac sha256=6cb3bb27e0b90fad... manifest=/home/hatch/workspace/proof-ledger/signatures/manifest.jsonl
- verify rc=0: wsign verify OK: /home/hatch/workspace/skidzontheblock/docs/production-package/chunk-1.md
- author key id captured for step 2: d452a6b7bdefd1ac

## 2. Noter-style signed federation envelope (sample newspaper issue) — PASS

- envelope file: tools/estate-demo/sample-issue-envelope.json
- content: THE CUTE CITY RAG issue #1 - "OWL DRUGS STILL 26 METRES FROM THE CORNER, STILL JUDGING YOU"
- content_hash (sha256, canonical JSON): 1ac4b1ac5b6a8fe8eeffed00466b790234a6f6d35c9a41004276e0c2cfe31869
- hash re-validated from disk: True
- author_key_id: d452a6b7bdefd1ac
- version_vector: {"lucidota": 1, "skidzontheblock-press": 1} (well-formed: True)
- timestamp: 2026-11-23T03:13:43Z (parses: True)
- wsign over envelope: sign rc=0, verify rc=0 -> True

## 3. ai-router chat completion (one-line NPC barker line) — PASS

- requested model: nim/google/gemma-4-31b-it
- model actually returned: ministral-8b-2512
- router rc=0, HTTP 200
- barker line: "*"Yo, this ‘98 Schwinn’s got more character than my ex—but hey, it *does* still spin! Fifty bucks, or I’ll sell ya my *soul*!"*"
- raw response: tools/estate-demo/router-response-raw.txt (557 chars)

Artifacts: `sample-issue-envelope.json` (+ `.sig`), `router-request.json`, `router-response-raw.txt`, this file. The chunk-1.md signature from step 1 lives in the proof-ledger manifest with its `.sig` sidecar beside the file.
