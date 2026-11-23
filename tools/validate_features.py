#!/usr/bin/env python3
"""Validator for the SkidZ feature dossiers (Zack: receipts or it
didn't happen). Deterministic checks only:

- all 32 dossiers from docs/features/INDEX.md exist
- each has the 6 required sections
- each records an answering model (or a FAILED call) in its header
- each implementation plan references >=1 production-package unit
  and every U-<nnn> reference is within U-001..U-150
- each names the suite it proves (or breaks)

Exit 0 = PASS with a summary table; exit 1 = FAIL with the gaps.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FDIR = ROOT / "docs/features"

EXPECTED = {
    "F01": "real-osm-world", "F02": "persistent-clock", "F03": "live-weather",
    "F04": "live-transit", "F05": "corner-zones", "F06": "npc-population",
    "F07": "dialogue-writing", "F08": "sros-nightlife", "F09": "merch-economy",
    "F10": "respect-ladder", "F11": "rides-roster", "F12": "traffic-fleet",
    "F13": "cop-pigs", "F14": "service-vehicles", "F15": "spray-system",
    "F16": "sleep-and-dug", "F17": "death-tithe-locker", "F18": "haunting",
    "F19": "fairy-phone", "F20": "shop", "F21": "the-rag",
    "F22": "open-publishing", "F23": "the-books", "F24": "credits-alley",
    "F25": "exchange-brains", "F26": "federation", "F27": "offline-sync",
    "F28": "ownership-ledger", "F29": "juice", "F30": "sound",
    "F31": "mobile-perf", "F32": "saves-eventbus",
}
SECTIONS = ["## What it is", "## Done right", "## Done wrong",
            "## The golden standard", "## Suite it proves (or breaks)",
            "## Implementation plan"]

fails = []
rows = []
for fid, slug in EXPECTED.items():
    p = FDIR / f"{fid}-{slug}.md"
    if not p.exists():
        fails.append(f"{fid}-{slug}: MISSING")
        rows.append((fid, slug, 0, "MISSING"))
        continue
    text = p.read_text()
    for s in SECTIONS:
        if s not in text:
            fails.append(f"{fid}-{slug}: missing section '{s}'")
    head = text[:600]
    if not re.search(r"(550b|FAILED)", head, re.I):
        fails.append(f"{fid}-{slug}: no model/FAILED record in header")
    plan = text.split("## Implementation plan")[-1]
    units = [int(u) for u in re.findall(r"U-(\d{3})", plan)]
    if not units:
        fails.append(f"{fid}-{slug}: implementation plan cites no package units")
    for u in units:
        if not 1 <= u <= 150:
            fails.append(f"{fid}-{slug}: unit ref U-{u:03d} out of range")
    rows.append((fid, slug, len(text), f"{len(units)} units"))

print(f"{'ID':<5}{'slug':<22}{'bytes':>7}  plan refs")
for fid, slug, size, refs in rows:
    print(f"{fid:<5}{slug:<22}{size:>7}  {refs}")
print()
if fails:
    print("VALIDATOR: FAIL")
    for f in fails:
        print(" -", f)
    sys.exit(1)
print(f"VALIDATOR: PASS — 32/32 dossiers, all sections, all unit refs in range")
