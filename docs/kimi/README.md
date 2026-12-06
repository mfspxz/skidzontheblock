# EAST VAN: CASH MONEY & CHAOS

**The Dirty Side of the SkyTrain** — a strictly top-down, offline-first Godot 4 East Vancouver urban comedy.

## Current status

A recoverable, playable migration scaffold exists in `godot/`. It includes an orthogonal camera, pixel viewport, movement/run/sprint, collision, camera bounds, Y sorting, NPC dialogue, cash/inventory transactions, health/death/respawn, pause/resume, and a quit binding. It is not yet the complete 150-deliverable game.

Verified with Godot `4.7.2.stable.official.ed1daf0bf`:
- Headless editor import succeeds.
- 34/34 real-scene scaffold checks and 37/37 voice-data checks pass (71/71 combined).
  That run is historical: no Godot binary is on PATH in the environment this
doc was last touched in (2026-12-06), so the number has not been re-earned
here. Re-run it with `godot --headless -s godot/tests/run_all.gd` before
citing it as current.
- The non-headless game launches and completes a scripted interaction playthrough.
- Three rendered screenshots were captured and inspected in `artifacts/screenshots/`.

The 15-character Winnebago voice ensemble now has custom performance directions, 15 showcase monologues, a shared radio scene, and a full finale in `godot/data/dialogue/`. These are validated scripts, not generated ElevenLabs audio or completed gameplay voice integration.

See `docs/SPRINT_BOARD.md` for truthful package status and `docs/KNOWN_ISSUES.md` for remaining work. The original browser game is preserved at repository root; its JavaScript has not been represented as already ported.

## Launch on Windows

From this directory in PowerShell:

```powershell
.\.tools\godot\Godot_v4.7.2-stable_win64.exe --path .\godot
```

The engine binaries are local, gitignored, and were recovered from the supplied Godot ZIP. No system-wide installation is required. A standalone Windows export is not currently available because matching export templates were not found.

## Controls

| Input | Action |
|---|---|
| WASD / arrow keys | Move in eight directions |
| Shift | Run |
| Ctrl | Sprint |
| E | Talk, interact, advance dialogue |
| Space | Context action |
| J | Journal placeholder |
| M | Mute/unmute |
| Escape | Pause/resume |
| F10 | Quit |

## Validate and test

```powershell
.\.tools\godot\Godot_v4.7.2-stable_win64_console.exe --headless --path .\godot --editor --import --quit
.\.tools\godot\Godot_v4.7.2-stable_win64_console.exe --headless --path .\godot -- --run-tests
.\.tools\godot\Godot_v4.7.2-stable_win64_console.exe --path .\godot -- --smoke-test
```

Tests run inside the normal main scene and autoload lifecycle. The smoke playthrough uses non-headless Godot and writes actual viewport captures to `artifacts/screenshots/`.

## Project map

- `godot/`: new Godot project and primary deliverable.
- `docs/ARCHITECTURE.md`: runtime and ownership boundaries.
- `docs/VOICE_CAST.md`: 15-character performance ensemble and audio acceptance rules.
- `docs/INTEGRATION_CONTRACTS.md`: shared APIs, inputs, signals, and data contracts.
- `docs/AGENT_OWNERSHIP.md`: exclusive worker file scopes.
- `docs/SPRINT_BOARD.md`: all 150 deliverables and evidence.
- `docs/CONFIGURATION.md`: local engine, swarm, and future transit configuration.
- `docs/KNOWN_ISSUES.md`: unfinished and blocked work.
- `js/`, `index.html`, `style.css`: preserved legacy browser source.
- `assets/`: preserved legacy benchmark/reference art, not Godot production gameplay art.

The recovered browser README instructed running `python3 -m http.server 8000` and opening `http://localhost:8000`. That source remains available for reference; browser behavior was not revalidated during the Godot migration.

All new gameplay art and audio must be original. Legacy reference JPEGs must never ship as gameplay assets. Crime, violence, animal encounters, contraband, digging, and disease content remains fictional, non-instructional, and consequence-driven.
