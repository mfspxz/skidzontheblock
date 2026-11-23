#!/usr/bin/env python3
"""Estate dogfood demo for SkidZ on the Block.

Proves three Lucidota estate integrations against the real game repo:

  1. proof-ledger wsign  - sign a game content file (production-package
     chunk-1) with `pl wsign` and verify the signature.
  2. Noter-style signed federation envelope - build a JSON envelope
     (content hash, author key id, version vector, timestamp) for a
     sample newspaper issue, sign the envelope with wsign, and validate
     hash / version vector / timestamp / signature inside this script.
  3. ai-router - one POST /v1/chat/completions call via router-call.py
     for a one-line NPC barker line; raw response saved verbatim.

Every step records what ACTUALLY happened (real command output, real
model name returned, failures stated plainly) into RESULTS.md next to
this script. Re-runnable: `python3 tools/estate-demo/estate_demo.py`.
Exit code 0 only if all three steps pass.
"""

import hashlib
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
PL = Path.home() / "workspace/proof-ledger/pl"
ROUTER = Path.home() / "workspace/custom-skills/local-ai-router/bin/router-call.py"
TARGET = REPO / "docs/production-package/chunk-1.md"
RESULTS = HERE / "RESULTS.md"

SAMPLE_ISSUE = {
    "paper": "THE CUTE CITY RAG",
    "issue": 1,
    "headline": "OWL DRUGS STILL 26 METRES FROM THE CORNER, STILL JUDGING YOU",
    "stories": [
        "Merch block blankets restocked; alley east of Main reports record foot traffic.",
        "Cop pigs seen patrolling in full glam. Nobody is fooled. Everybody is impressed.",
        "Local man trades three bikes for one bike. Economists baffled, block approves.",
    ],
    "publisher": "skidZontheblock",
}


def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def run(cmd, timeout=120):
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def sha256_file(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


results = []
overall_ok = True


def record(step, ok, lines):
    global overall_ok
    overall_ok = overall_ok and ok
    results.append((step, ok, lines))
    print(f"[{'PASS' if ok else 'FAIL'}] {step}")
    for ln in lines:
        print(f"       {ln}")


# ---------------------------------------------------------------- step 1
step = "1. proof-ledger wsign sign + verify (game content file)"
key_id = None
try:
    if not TARGET.exists():
        raise FileNotFoundError(f"target missing: {TARGET}")
    digest = sha256_file(TARGET)
    rc, out = run([str(PL), "wsign", "op=sign", f"file={TARGET}",
                   "desc=estate-demo: sign production-package chunk-1"])
    sign_line = out.strip().splitlines()[-1] if out.strip() else "(no output)"
    m = re.search(r"key_id=([0-9a-f]+)", out)
    if m:
        key_id = m.group(1)
    if rc != 0 or "sign OK" not in out:
        record(step, False, [f"sign rc={rc}", sign_line])
    else:
        rc2, out2 = run([str(PL), "wsign", "op=verify", f"file={TARGET}"])
        verify_line = out2.strip().splitlines()[-1] if out2.strip() else "(no output)"
        ok = rc2 == 0 and "verify OK" in out2
        record(step, ok, [
            f"file: docs/production-package/chunk-1.md ({TARGET.stat().st_size} bytes)",
            f"sha256: {digest}",
            f"sign: {sign_line}",
            f"verify rc={rc2}: {verify_line}",
            f"author key id captured for step 2: {key_id}",
        ])
except Exception as e:  # noqa: BLE001 - demo records failures, never hides them
    record(step, False, [f"EXCEPTION: {type(e).__name__}: {e}"])

# ---------------------------------------------------------------- step 2
step = "2. Noter-style signed federation envelope (sample newspaper issue)"
envelope_path = HERE / "sample-issue-envelope.json"
try:
    content_bytes = json.dumps(SAMPLE_ISSUE, sort_keys=True).encode()
    content_hash = hashlib.sha256(content_bytes).hexdigest()
    envelope = {
        "envelope": "noter-federation/1",
        "kind": "newspaper-issue",
        "content_hash_alg": "sha256",
        "content_hash": content_hash,
        "author_key_id": key_id or "unknown (step 1 did not yield a key id)",
        "author": "lucidota/skidzontheblock",
        "version_vector": {"lucidota": 1, "skidzontheblock-press": 1},
        "timestamp": now_iso(),
        "content": SAMPLE_ISSUE,
    }
    envelope_path.write_text(json.dumps(envelope, indent=2) + "\n")

    # validate: re-read from disk, recompute hash, check vv + timestamp
    loaded = json.loads(envelope_path.read_text())
    recomputed = hashlib.sha256(
        json.dumps(loaded["content"], sort_keys=True).encode()).hexdigest()
    hash_ok = recomputed == loaded["content_hash"]
    vv = loaded["version_vector"]
    vv_ok = isinstance(vv, dict) and all(
        isinstance(k, str) and isinstance(v, int) and v >= 0 for k, v in vv.items())
    try:
        datetime.strptime(loaded["timestamp"], "%Y-%m-%dT%H:%M:%SZ")
        ts_ok = True
    except ValueError:
        ts_ok = False

    # sign the envelope itself with the estate key, then verify
    rc, out = run([str(PL), "wsign", "op=sign", f"file={envelope_path}",
                   "desc=estate-demo: federation envelope for sample RAG issue 1"])
    sig_ok = rc == 0 and "sign OK" in out
    rc2, out2 = run([str(PL), "wsign", "op=verify", f"file={envelope_path}"])
    sig_ok = sig_ok and rc2 == 0 and "verify OK" in out2

    ok = hash_ok and vv_ok and ts_ok and sig_ok
    record(step, ok, [
        f"envelope file: tools/estate-demo/sample-issue-envelope.json",
        f"content: {SAMPLE_ISSUE['paper']} issue #{SAMPLE_ISSUE['issue']} - \"{SAMPLE_ISSUE['headline']}\"",
        f"content_hash (sha256, canonical JSON): {content_hash}",
        f"hash re-validated from disk: {hash_ok}",
        f"author_key_id: {loaded['author_key_id']}",
        f"version_vector: {json.dumps(vv)} (well-formed: {vv_ok})",
        f"timestamp: {loaded['timestamp']} (parses: {ts_ok})",
        f"wsign over envelope: sign rc={rc}, verify rc={rc2} -> {sig_ok}",
    ])
except Exception as e:  # noqa: BLE001
    record(step, False, [f"EXCEPTION: {type(e).__name__}: {e}"])

# ---------------------------------------------------------------- step 3
step = "3. ai-router chat completion (one-line NPC barker line)"
raw_path = HERE / "router-response-raw.txt"
req_path = HERE / "router-request.json"
try:
    request = {
        "model": "nim/google/gemma-4-31b-it",
        "messages": [{
            "role": "user",
            "content": ("Write ONE line of dialogue (max 15 words) for a street-market "
                        "barker NPC in a pixel-art game set at Main & Hastings, Vancouver: "
                        "loud, funny, rude-but-charming, trying to sell a questionable "
                        "bike. Reply with only the line."),
        }],
        "max_tokens": 120,
        "temperature": 0.9,
    }
    req_path.write_text(json.dumps(request, indent=2) + "\n")
    rc, out = run([sys.executable, str(ROUTER), "POST", "/v1/chat/completions",
                   "--data", f"@{req_path}", "--full"], timeout=240)
    raw_path.write_text(out)
    # router-call.py prints "HTTP <code>" then the body
    nl = out.find("\n")
    status_line = out[:nl].strip() if nl > 0 else "(no status line)"
    body = out[nl + 1:] if nl > 0 else out
    model_returned, line = "?", None
    try:
        payload = json.loads(body)
        model_returned = payload.get("model", "?")
        line = payload["choices"][0]["message"]["content"].strip()
    except Exception as e:  # noqa: BLE001
        record(step, False, [
            f"router rc={rc}, {status_line}",
            f"response saved raw to tools/estate-demo/router-response-raw.txt ({len(out)} chars)",
            f"JSON parse failed: {e}",
        ])
    else:
        record(step, rc == 0 and bool(line), [
            f"requested model: {request['model']}",
            f"model actually returned: {model_returned}",
            f"router rc={rc}, {status_line}",
            f"barker line: \"{line}\"",
            f"raw response: tools/estate-demo/router-response-raw.txt ({len(out)} chars)",
        ])
except Exception as e:  # noqa: BLE001
    record(step, False, [f"EXCEPTION: {type(e).__name__}: {e}"])

# ---------------------------------------------------------------- report
stamp = now_iso()
md = [
    "# Estate Demo — RESULTS",
    "",
    f"Run: {stamp} (script: `tools/estate-demo/estate_demo.py`)",
    f"Overall: **{'ALL 3 STEPS PASSED' if overall_ok else 'FAILURES PRESENT — see steps below'}**",
    "",
]
for name, ok, lines in results:
    md.append(f"## {name} — {'PASS' if ok else 'FAIL'}")
    md.append("")
    for ln in lines:
        md.append(f"- {ln}")
    md.append("")
md.append("Artifacts: `sample-issue-envelope.json` (+ `.sig`), "
          "`router-request.json`, `router-response-raw.txt`, this file. "
          "The chunk-1.md signature from step 1 lives in the proof-ledger "
          "manifest with its `.sig` sidecar beside the file.")
md.append("")
RESULTS.write_text("\n".join(md))
print(f"\nRESULTS.md written. Overall: {'PASS' if overall_ok else 'FAIL'}")
sys.exit(0 if overall_ok else 1)
