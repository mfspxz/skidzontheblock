#!/usr/bin/env python3
"""Per-work-order regeneration of the production package.

Wave 4 (WO-16..20) came back format-perfect from the first run and
is kept. Every other WO gets its own small call demanding exactly 5
deliverables in the exact format, grounded on DIGEST.md + the real
repo layout. Each WO lands as its own file; reruns skip finished
WOs. The model proposes; the owner assembles + verifies.
"""
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PKG = ROOT / "docs/production-package"
WO_DIR = PKG / "wo"
WO_DIR.mkdir(exist_ok=True)
ROUTER = pathlib.Path.home() / "workspace/custom-skills/local-ai-router/bin/router-call.py"
DIGEST = (PKG / "DIGEST.md").read_text()

LAYOUT = """
REAL REPO LAYOUT (use only these paths, or new files inside these dirs):
client/js/: main.js map.js player.js ui.js input.js config.js assets.js
audio.js juice.js npc.js select.js minigames.js minigames-extra.js
v1.js v1-entities.js v1-spray.js v1-economy.js v1-merch.js v1-sros.js
v1-native-block.js v1-secret.js v1-data-registry.js v1-test.js
dtes-geometry.js dtes-places.js systems/day.js systems/dialogue.js
systems/economy.js systems/stealth.js systems/trust.js
client/: index.html style.css sw.js data/ (rag/, dialogue-street.json,
merch-block.json, native-block.json, sros.json) dtes-buildings.json
dtes-pois.json dtes-landmarks.json dtes-alleys.json
data/: world.json collision.bin corners.json osm-dtes-core-raw.json
tools/: compile_world.py build_corners.py build_dtes_places.py
boot_test.mjs estate-demo/ ; godot/ (desktop foundation)
"""

WOS = {
    1: "world data pipeline + spatial chunking", 2: "rendering + camera on the compiled map",
    3: "player movement + 1m collision", 4: "persistent clock + live weather",
    5: "event bus + save contracts", 6: "corner zones runtime",
    7: "NPC identities + routines", 8: "economy, merch + vendors",
    9: "dialogue system + street writing", 10: "rides roster",
    11: "traffic fleet", 12: "service vehicles (cop pigs, ambulance, fire, city)",
    13: "transit (GTFS static + repeater live layer)", 14: "spray system on registered surfaces",
    15: "SRO interiors + nightlife", 21: "papers, newspaper boxes + the RAG",
    22: "organelle tie-ins (Noter notebook, VanCan depot)", 23: "shop: cosmetics + locker slots",
    24: "secret ending (Fairy Phone chain)", 25: "haunting + async traces",
    26: "mobile, touch + performance", 27: "itch package + attribution + provenance",
    28: "test harness + QA gates", 29: "federation envelopes + offline sync",
    30: "final QA, SupDox manual + release",
}

INSTR = """
Write WO-{wo:02d} ({title}) ONLY. Output exactly 5 lines, one per
deliverable, numbered U-{lo:03d}..U-{hi:03d}, in this exact format:
U-<nnn> [SYSTEM] <title> - files: <real repo paths> - deps: <unit numbers or none> - test: <one runnable gameplay acceptance test>
SYSTEM is one of: WORLD SIMULATION, GEOGRAPHY, ECONOMY, POPULATION,
TRANSPORT, INTERACTION, PRESENTATION, WORLD STATE, RUNTIME.
No preamble, no code fences, no extra lines. Specific, buildable,
grounded in the digest's ground truth.
"""


def done(wo):
    p = WO_DIR / f"WO-{wo:02d}.md"
    if not p.exists():
        return False
    return len(re.findall(r"^U-\d{3} ", p.read_text(), re.M)) >= 5


for wo, title in WOS.items():
    if done(wo):
        print(f"WO-{wo:02d}: on disk, skip", flush=True)
        continue
    lo, hi = 5 * wo - 4, 5 * wo
    req = {
        "model": "nim/google/gemma-4-31b-it",
        "messages": [{"role": "user", "content": DIGEST + LAYOUT + INSTR.format(wo=wo, title=title, lo=lo, hi=hi)}],
        "max_tokens": 2200,
        "temperature": 0.3,
    }
    req_path = WO_DIR / f"WO-{wo:02d}-request.json"
    req_path.write_text(json.dumps(req))
    try:
        out = subprocess.run(
            [sys.executable, str(ROUTER), "POST", "/v1/chat/completions",
             "--data", f"@{req_path}", "--full"],
            capture_output=True, text=True, timeout=200,
        )
        body = out.stdout
        payload = json.loads(body[body.find("\n") + 1:])
        content = payload["choices"][0]["message"]["content"].strip().strip("`")
        (WO_DIR / f"WO-{wo:02d}.md").write_text(content + "\n")
        n = len(re.findall(r"^U-\d{3} ", content, re.M))
        print(f"WO-{wo:02d}: OK model={payload.get('model','?')} units={n}", flush=True)
    except Exception as e:
        print(f"WO-{wo:02d}: FAIL {type(e).__name__} {e}", flush=True)

print("wo runner done", flush=True)
