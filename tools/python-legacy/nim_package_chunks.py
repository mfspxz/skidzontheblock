#!/usr/bin/env python3
"""Chunked production-package generation via the ai-router.

One call per wave (5 work orders). Each chunk lands as its own file
the moment it returns, so a killed run resumes where it stopped:
chunks already on disk are skipped. The model proposes; the
integration owner verifies before the package is canon.
"""
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PKG = ROOT / "docs/production-package"
ROUTER = pathlib.Path.home() / "workspace/custom-skills/local-ai-router/bin/router-call.py"
DIGEST = (PKG / "DIGEST.md").read_text()

WAVES = [
    (1, "Playable real map", "01", "05"),
    (2, "The corner", "06", "10"),
    (3, "Street life", "11", "15"),
    (4, "Game loop", "16", "20"),
    (5, "The press", "21", "25"),
    (6, "Ship", "26", "30"),
]

INSTR = """
Write the deliverables for WO-{lo}..WO-{hi} ONLY (Wave {wave}: {name}).
For each work order: a one-line objective, then exactly 5 deliverables,
one per line, in this exact format:
U-<nnn> [SYSTEM] <title> - files: <repo paths> - deps: <unit numbers or none> - test: <one runnable gameplay acceptance test>
Unit numbering: WO-01 = U-001..U-005, WO-02 = U-006..U-010, and so on
(WO-n owns U-(5n-4)..U-(5n)). SYSTEM is one of: WORLD SIMULATION,
GEOGRAPHY, ECONOMY, POPULATION, TRANSPORT, INTERACTION, PRESENTATION,
WORLD STATE, RUNTIME. Terse and specific. No preamble, no closing essay.
"""


def chunk_done(n):
    p = PKG / f"chunk-{n}.md"
    return p.exists() and p.stat().st_size > 500


for wave, name, lo, hi in WAVES:
    if chunk_done(wave):
        print(f"wave {wave}: already on disk, skip", flush=True)
        continue
    req = {
        "model": "nim/google/gemma-4-31b-it",
        "messages": [
            {"role": "user", "content": DIGEST + INSTR.format(wave=wave, name=name, lo=lo, hi=hi)}
        ],
        "max_tokens": 4500,
        "temperature": 0.3,
    }
    req_path = PKG / f"chunk-{wave}-request.json"
    req_path.write_text(json.dumps(req))
    try:
        out = subprocess.run(
            [sys.executable, str(ROUTER), "POST", "/v1/chat/completions",
             "--data", f"@{req_path}", "--full"],
            capture_output=True, text=True, timeout=280,
        )
    except subprocess.TimeoutExpired:
        print(f"wave {wave}: TIMEOUT", flush=True)
        continue
    body = out.stdout
    nl = body.find("\n")
    try:
        payload = json.loads(body[nl + 1:])
        content = payload["choices"][0]["message"]["content"]
        model = payload.get("model", "?")
    except Exception as e:
        print(f"wave {wave}: PARSE FAIL {e} :: {body[:200]!r}", flush=True)
        continue
    (PKG / f"chunk-{wave}.md").write_text(content)
    print(f"wave {wave}: OK model={model} chars={len(content)}", flush=True)

print("runner done", flush=True)
