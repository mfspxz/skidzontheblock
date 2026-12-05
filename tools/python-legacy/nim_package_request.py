#!/usr/bin/env python3
"""Assemble the production-package generation request for the ai-router.

Grounding = the repo's own canon docs + the real imported baseline.
The model PROPOSES; the package is a draft until verified against the
spec by the integration owner (95/5 doctrine).
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

def read(rel):
    return (ROOT / rel).read_text()

FRAME = """You are the production planner for SKIDZ ON THE BLOCK, a browser game.
Produce the FULL production package described at the end. Hard rules:

- Architecture: the Living Neighborhood Architecture — 9 systems (WORLD
  SIMULATION, GEOGRAPHY, ECONOMY, POPULATION, TRANSPORT, INTERACTION,
  PRESENTATION, SHARED WORLD STATE + EVENT BUS, BROWSER RUNTIME/RELEASE)
  communicating through documented contracts. Geography drives movement
  and placement; time drives schedules; NPCs have identities and routines;
  missions emerge from systems.
- Structure: exactly 30 work orders x 5 deliverables = 150 numbered units
  (U-001..U-150 grouped under WO-01..WO-30). Every deliverable names: the
  owning system, exact repo file paths it creates or modifies, its
  dependencies (unit numbers), and ONE gameplay acceptance test a player
  or tester can actually run. No documentation-only stubs.
- Canon invariants (from the design spec, non-negotiable): persistent
  real Vancouver time (the jam build's 300-second days are SUPERSEDED);
  never sell power (cosmetics + convenience only); offline-first, the
  offline bundle is the print run; everything published is signed;
  no crypto on storefront surfaces; player data minimal and local-first;
  spray paint is stroke data on registered surfaces, never image uploads;
  reads on player events only, never polling.
- Ground truth you must build on (already done, do not re-plan as new):
  the world is compiled from real OpenStreetMap data at 8 px/metre
  (data/world.json: 2,157 buildings, 2,490 roads, 1,489 POIs, 4,647
  sprayable surfaces, 1 m collision grid); corner layouts exist as data
  (data/corners.json, 6 zones around Main & Hastings); the jam-era client
  baseline is imported under client/ (real: map/input/player/ui/economy/
  dialogue/minigames-extra; comment-only stubs: audio, npc, juice,
  minigames, select, systems/day, systems/stealth, systems/trust);
  OSM data carries ODbL attribution which ships with the game.
- The V1 scope (rides, traffic fleet, service vehicles, cop pigs, corner
  economy, mandatory secret ending) is defined in the KIMI-V1-SCOPE doc
  below and is part of V1. A reduced release is a PREVIEW, not V1.
- Waves: group the 30 work orders into execution waves by dependency.
  Main branch stays playable throughout. Wave 1 must end with the player
  walking the real compiled DTES map in the browser.

Output format: markdown. Start with the wave map (waves -> work orders),
then WO-01..WO-30, each with its 5 deliverables in the format:
U-<nnn> [SYSTEM] <title> — files: <paths> — deps: <units> — test: <test>.
Be specific and terse. No preamble, no essay."""

parts = [FRAME]
for rel in (
    "docs/KIMI-V1-SCOPE.md",
    "docs/DESIGN-SPEC-2026-11-22.md",
    "docs/DEV-PLAN-WORK-ORDERS-2026-11-22.md",
    "FACTORY-QUEUE.md",
    "client/IMPORT.md",
):
    parts.append(f"\n\n===== {rel} =====\n" + read(rel))

req = {
    "model": "nim/google/gemma-4-31b-it",
    "messages": [{"role": "user", "content": "".join(parts)}],
    "max_tokens": 16000,
    "temperature": 0.3,
}
out = ROOT / "docs/production-package/request.json"
out.write_text(json.dumps(req))
print("request bytes:", out.stat().st_size)
