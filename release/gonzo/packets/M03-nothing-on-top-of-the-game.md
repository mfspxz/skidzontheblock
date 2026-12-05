# GONZO M03 — Nothing on top of the game

Lane: M03
Points: 041-060
Primary boundary: Canvas, interface and visual gate
Depends on: M02 anchor fixture, M05 crowd shape
Pinned base: release-v16 @ 5ac0727b3ee553fc684ddca1abfe0c7e6c448cfd
Full packet: release/gonzo/GONZO-TWIN-PACKET.md sha256 f3096c318ecac06bdcba9f09443b4b0d411db59452289d1f05311ddf78e9076f
Status: PROVISIONAL — EPIC2 is not validated. This lane runs against the pinned base and labelled fixtures only; its output is a patch + lane manifest for later rebase onto the validated EPIC2 tree. It is NOT release integration.

## Collision register (parent staging note)
Overlaps earlier frozen epics: client/js/ui.js (EPIC2); client/js/main.js (EPIC2); client/js/npc.js (EPIC2/EPIC3); client/js/v1-entities.js (EPIC2/EPIC3); client/js/map.js (EPIC2/EPIC3); client/js/config.js (EPIC2). No live-tree edits are authorized from this lane's output until EPIC2 validates and the packet is rebuilt on that tree (packet §Release closure). EPIC3 remains DRAFT behind EPIC2.

## Hard constraints (estate)
Chromium 83 only (no String.prototype.replaceAll or other post-83 APIs in the boot path), vanilla JS, additive save schema only, service-worker version discipline, ORACLE-GATE criteria for any visual claim (movement = tracked NPC IDs in world coordinates). Output the applicable unified patch plus the machine-readable lane manifest the shared prompt requires. If you cannot produce a patch, return the typed blocker per point.

## Exact shared prompt (verbatim from packet)

You are a SkidZ on the Block implementation lane on the pinned base named in INPUTS. Your lane body defines the entire implementation scope. Read the actual code and audit evidence. Locate normal player entry points and callers. Find earlier estate implementations with specific relevant behavior before writing new code. Reuse canonical modules and verified predecessors, with source/hash/behavior citations. Verify the observed bug or explain what evidence is missing. Write a short plan, implement inside your owned boundary, build, run the native checks, dogfood with ordinary player inputs where available, audit the results, fix material failures and rerun. Deliver changes and executable evidence, not a proposal.

Use the shared contracts and local-first execution. All side effects must have a stable action ID and survive retries. Work with supported old saves, offline state and admitted input ranges. Use dated public sources, synthetic people and staged access for authority or payments. No unsupported live claims. Attach evidence to each point you claim. Keep untouched point IDs visible with blockers or deferred scope. A fixture can meet a fixture gate only. Do not use a teleport, inferred map coverage, generated screenshot or model assertion as gameplay proof.

Output the applicable patch or commit IDs, scope and changed paths, migrations, native commands with results, normal-control reproduction, point verdicts, assumptions and unknowns, and a rollback path. Include a machine-readable lane manifest with fields lane, base, commit_or_patch_sha256, paths, adds_contracts, consumes_contracts, points, commands, receipts, expected_captures, blockers, rollback. For each applicable capture state conditions, expected visible evidence and what would fail; name captures that are outside the lane. Completion requires independent acceptance with the exact artifact. If context is missing, make the smallest supported change and retain a typed blocker, source and next recoverable step for each point you cannot prove.

INPUTS follow. Check that their base and hashes match before making a claim.

## Lane body — Prompt 03 (verbatim from packet)

M03 owns points 041–060. Preserve the arcade look while fixing player silhouette occlusion, luminous lane-centre artifacts, paused HUD, dialogue and spray layering, and oversized portrait controls. Use the canonical map and actor adapters. Implement objective 13 hooks and a harness mode explicitly isolated from normal starts. Run all applicable EPIC3 capture types and a known-bad corpus control. Demonstrate t+2s/t+7s same-ID actor movement without camera movement evidence, in-lane traffic, pinned night fixtures, one pause surface, roof-fade and finished spray state. Verify Chromium 83 and portrait or report the exact untested device as a blocker. Record baseline pacing on the supported target and provide two worst-case frames, at tour crowd plus HUD and at spray entry. Leave transit and crowd simulation logic to their owners.

## The contract (verbatim from packet)

### The contract

SkidZ distributes the estate through play. The cabinet is the arcade, the street is the press, and the block is the directory. Keep RFC-001’s game-first, offline-print-run, signed-publication and local-first rules. No crypto on storefront surfaces. Zack owns THE CUTE CITY RAG. Everybody else can publish beside it through their own paper, newspaper box, wall, building or street. Product credits are earned by a player-verifiable effect backed by a capability and receipt. Preserve the original arcade appetite for readable dares, secrets and fast runs and develop an original Vancouver vocabulary of venues, housing, weather and grudges.

**Evidence labels.** LIVE means observed through shipped player controls on an identified run. ARCHIVE means present in a recovered source or authored record. FIELD means externally sourced, dated and scoped. PROPOSED means specified in this RFC. Use Proven, Unknown or Disproven for individual claims, with a source and reason. A capture proves its visible state. A paired capture plus matched entity trace can prove displacement. A code reference proves a dependency exists in that snapshot. A receipt proves the event it actually describes. An official listing proves an advertised event and says nothing about who attended. Crowd bodies, drug effects, clinical encounter schedules, rumours and fictional accusations are game simulation. Published facts and real persons retain their own provenance. Political targets are mechanical campaign dummies. Harm Production and all affected persons in its story are fictional.

**Player inputs to preserve.** Mira and Eileen already make a good opening route. Cordova east → Main south → the approach from below Eileen worked. Pender → Columbia/Hastings hit occlusion and a movement trap. A bought bowl plus the free bowl yielded two $20 payments in one run. A separate run showed $65, mission delivered, then refresh → spawn at $40 with the opening objective. Traffic hit the player during Dusty’s choices. There were useful miniatures already in Marty’s investment, the $8 one-shot dig, the $10 recovered phone, the tote spread and the orange-ball clue. The free-roam pass found the Bridge Keeper refusal, Marugame and Nuba map pins without shop interaction at tested points, regular-2 with a talk prompt but no authored encounter, the landscaped frontage, overlapping labels, and eastward stalling past Abbott on Keefer. The Field Manuals shelf worked via keyboard, a frozen pause toast covered it, and J did not open a visible Journal at two positions. R opened the same visible front page in two places. Cambie road-centred glows and the simulated-transit upstream error were visible. Cause of the blockers, live feature denominator, current matrix cells, full asset history, deployed feeds, paid entry and 100% completion are Unknown.

**Release closure.** Keep EPIC3 DRAFT until EPIC2 is validated and the packet is rebuilt on that exact tree. The supplied Muse handoff reports 496,883 characters and a rehashed draft. Regenerate and measure the packet after the rebase. Preserve objective 13 and the failing examples in the supplied release contract. EPIC2 has a frozen packet and uses the retroactive harness procedure below. This RFC extends release policy when adopted. It is an execution input with proposed gates, not evidence that any campaign shipped.

**Technical shape.** One graph identity across GIS, navigation, POIs and the journal. One simulation clock, named seeded random streams and separately versioned content. One mutation path per owned domain. Existing game-native client code and interfaces stay at the browser boundary. Existing Rust estate services own service contracts where recovered. Do not add a second mission engine, renderer, receipt chain, feed bus, rules engine or shadow authority. Local play works through stored or authored state when Lucidota is absent. Providers never own world transitions. Use deterministic logic for state, routing, settlement and evidence. Let inference and learned ranking supply bounded, optional presentation or suggestions.

**Order.** First secure the playable base, geometry and visual oracle. Then prove two vertical routes. Route A is Mira → Eileen → checkpoint → one RAG slip. Route B is 37/43 W Hastings → local show frontage → grounded tour stop → bounded transit or bike → one replayable local history. B can begin on recorded feeds. Keep both routes playable on the supported phone and offline. Expand districts and estate interactions on top of the same primitives. The number ranges below are work ownership boundaries and stable acceptance identifiers.

## Owned RFC points 041-060 (verbatim from packet)

## 41–60 · Canvas, crowds, sound and the visual oracle

041. **Art direction.** Preserve the arcade cabinet, screen print palette, chunky text and hand-built Chinatown gate, mural, hotels and parks. Review a style plate against busy street, sparse side street and night scene.
042. **Player readability.** Fade only roof pixels overlapping the player/focus cluster and keep silhouette, feet and direction readable. Verify matching collision and path when the effect is toggled.
043. **Lights with addresses.** Attach light pools to a pole, over-road arm or named authored emitter. Trace the Cambie centreline pattern to source and reject unexplained duplicate road-line glows.
044. **Traffic with lanes.** Follow typed lane edges, direction, stops and turn trajectories. Capture a car body within its lane, a legal turn, and no vehicle clipping through a crowd or shelter.
045. **Crowds with destinations.** Seed identity, origin, intent, scheduled route and destination. Avoid spawn clumps and prove a sample of the same people moving between paired frames.
046. **Traffic and pedestrians.** Make crossings, yielding and collision envelopes readable. Verify an unsafe crossing, an ordinary safe crossing and the interaction-clock policy at a roadside NPC.
047. **Portrait-first playable area.** Keep a useful canvas aspect, reserve HUD space and show context-sensitive touch controls. Verify diagonal movement, sprint, interact, cancel and camera visibility on the target handset.
048. **Dialogue hierarchy.** Fit speaker, subtitles and choices in one focused surface; route critical street feedback through a readable notification channel. Stress the longest lines and all options at large type.
049. **Pause and manual composition.** One pause layer, dim HUD, no obstruction by stale toast. D-pad/keyboard and click/touch each reach Manuals, Credits and Journal. Check J against the actual Controls page.
050. **Spray interface.** Paint, colour, confirm and cancel with wall geometry intact. Show newly painted art after closing, verify persistence and permission outcomes and measure mobile panel obstruction.
051. **Tours and conversations.** Use a small bubble budget, stable speaker anchors, age-out, captions and a source tap. At a three-way interruption, the player can identify speakers and restore the primary line.
052. **Soundscape on purpose.** Give intersections ambient loops, venues a threshold, cats a discreet cue and transit audible announcements. Mix crowd/voice priorities and test quiet and caption-only play.
053. **Normal build capture hooks.** Objective 13 exposes deterministic ?oracle=1&seed=&pos=&time=&open=pause in the test build together with a pinned state fixture. Default routes, timers, state and RNG are equivalent with hooks absent.
054. **Eight capture types.** Produce spawn at t+2s, spawn at t+7s, road, night, pause, roof-fade, each new zone and sprayable wall. Zone expansion adds frames within that type; keep one file per zone and include build, viewport and seed.
055. **Corpus dispositions.** In release/epic3/oracle/corpus/ retain the labelled five regressions for stacked pause, obtrusive controls, spray panel and two frozen/spawn-clustered frames. Match bug class and annotate evidence, including negative-control fixtures.
056. **Movement falsifier.** Track same NPC IDs from t+2 to t+7 and verify projected displacement above a configured noise floor, constrained by their routes. Camera panning and actor replacement give a failing control.
057. **Claim before capture.** The campaign summary states each frame’s expected visible property and exact failure predicate before execution. Independent validator captures actual output and returns verdicts plus artifact links.
058. **Retroactive EPIC2.** Run capture types 1–6 through the playtest harness against the validated EPIC2 build. Tag the nondeterministic baseline, repeat the paired view as required and hold integration for any observed seed bug.
059. **Release hardware matrix.** Test supported Chromium 83 boot path, current desktop and target Android portrait, plus offline warm start. Pin browser versions and record device observations separately from emulation.
060. **Visual failures block.** A corpus bug returns the artifact to the cascade with a repro and target owner. Track render pacing and max scene cost with handset budgets derived from a baseline and verify on the exact release artifact.

## Pinned source inventory (sha256, base gonzo-twin @ release-v16)

- client/js/config.js — 3505 bytes — sha256 61cb3dd06109c1809a5a160f1466b95499800c2d2fa3396762fe3479b92fe084 EPIC2
- client/js/v1-spray.js — 7508 bytes — sha256 881dc9b0e4e9b56373f0387555f7f03bd15d069be3615876402703ea4b5fd3d5
- client/js/systems/density.js — 8002 bytes — sha256 a6044dabcac9ded0e7a2986ba3c4bb80ea72c6dabab97a1426fe533ebfa21ac5
- client/js/ui.js — 88358 bytes — sha256 a939320e97bd89f80d07af7862ea5b6c40d8a17e44886de30297f425f387cfeb EPIC2
- client/js/main.js — 92298 bytes — sha256 2feefdbae162c9b9c9d3de9c3a38d3d274bf388e9041f59b0cbd02254e1f80df EPIC2

## Source excerpts (pinned base; files not excerpted are inventoried above — read them at the pinned base and verify hashes before claiming)

### client/js/config.js — sha256 61cb3dd06109c1809a5a160f1466b95499800c2d2fa3396762fe3479b92fe084

````
// Defines every shared game tuning contract and constant.

export const CONFIG = {
  TILE: 32,
  WORLD: {
    streets: 3,
    blocks: 14,
  },
  PLAYER: {
    speed: 180,
    health: 100,
    sanity: 100,
    sleep: 100,
    battery: 100,
  },
  DAY: {
    lengthSec: 300,
    startHour: 7,
  },
  ECONOMY: {
    startCash: 40,
    startProduct: 10,
    productCap: 100,
    sidePrice: 20,
    downPrice: 30,
    rockPrice: 40,
    weedPrice: 100,
  },
  TRUST: {
    burnFaction: -30,
    burnGlobal: -10,
    cleanSale: 2,
    kingRep: 100,
    kingCash: 5000,
  },
  AGGRO: {
    moneyThreshold: 500,
  },
};

// Service-worker cache contract (U-018). The service worker stamps
// every cache name from this version — bump it to invalidate all SW
// caches on the next activate. weatherKey is the fixed cache key the
// last-known weather envelope lives under; weatherHost is the only
// cross-origin host the SW intercepts (the Open-Meteo forecast API
// weather.js reads). No polling anywhere: caches update on fetch
// events and page-driven refresh only (G2).
export const SW_CACHE = {
  // Version 3 (v13.1, F-14): v13 shipped without bumping this,
  // so returning browsers kept cache-first v12 shell files
  // under the v2 cache name. Bump on every bundle that changes
  // the shell — that is what this knob is for.
  // Version 4 (2026-11-24, SOUNDTRACK-REMOVAL): the shell lost
  // the four music wavs from its precache; without this bump
  // returning browsers would keep serving the removed
  // soundtrack out of the v3 cache indefinitely.
  // Version 5 (2026-11-24, DEPLOY-V15 black-screen fix): the SW
  // gained install-time skipWaiting and the shell gained the
  // boot watchdog; the bump gives the fixed worker a clean cache
  // namespace and retires every v4 cache on activate.
  // Version 6 (2026-12-04, BUG-A52 low-end fix): the shell gained
  // js/compat.js (API shims + device tier, precached) and the
  // replaceAll/hasOwn call sites were rewritten ES2019-safe; the
  // bump retires every v5 cache on activate so returning players
  // on old phone browsers actually receive the fix.
  version: 6,
  weatherKey: 'last-known-weather',
  weatherHost: 'api.open-meteo.com',
  weatherPath: '/v1/forecast',
};

// Event-bus vocabulary (U-021, WO-05). The canonical names of
// the events the game loop emits through systems/bus.js. The
// bus is transport only; these strings are the contract
// subscribers register against, so they live here with the
// other shared contracts. Payload shapes are the emitting
// call site's business (wiring notes in
// receipts/U-021-laneA.md); the names are not.
export const BUS_EVENTS = {
  MOVEMENT: 'movement',
  COLLISION: 'collision',
  TIME_TICK: 'time-tick',
};

// Player-state save contract (U-022, WO-05). The schema name
// and version stamped inside every player-state save: the
// payload rides in systems/save.js's versioned envelope,
// versioned under this schema's own name. Bump the version
// when the state shape changes — player.js refuses newer
// versions rather than guessing at them, and migrates older
// ones step by step.
export const PLAYER_STATE_SCHEMA = {
  name: 'skidz.player-state',
  // Version 2 (v13.1, F-14): the world went life-size (8 -> 32
  // px/m) between v12 and v13 and version 1 positions are
  // old-frame pixels. player.js's migration 1 converts them;
  // without it a returning player resumed in the empty NW of
  // the new frame and saw no world at all.
  version: 2,
};

````

### client/js/v1-spray.js — sha256 881dc9b0e4e9b56373f0387555f7f03bd15d069be3615876402703ea4b5fd3d5

````
import { Input } from './input.js';
import { Map } from './map.js';
import { Player } from './player.js';

const PALETTE = ['#e927a9', '#28d6dc', '#ff941f', '#f5e84a', '#f1f0d8', '#171426'];
const PANEL = { x: 160, y: 88, width: 640, height: 360 };
const strokes = new globalThis.Map(); // built-in Map — the imported game Map shadows the global (U-007 repair)
let context = null;
let active = null;
let pointer = { x: 0, y: 0, down: false };

function init(entityContext) {
  context = entityContext;
  const canvas = document.getElementById('game');
  canvas.addEventListener('pointerdown', event => {
    pointer.down = true;
    updatePointer(event);
  });
  canvas.addEventListener('pointermove', updatePointer);
  window.addEventListener('pointerup', () => { pointer.down = false; });
}

function updatePointer(event) {
  const canvas = document.getElementById('game');
  const bounds = canvas.getBoundingClientRect();
  pointer.x = (event.clientX - bounds.left) * canvas.width / bounds.width;
  pointer.y = (event.clientY - bounds.top) * canvas.height / bounds.height;
  if (active && pointer.down) addPoint(pointer.x, pointer.y);
}

function pointSegmentDistance(point, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(point.x - a[0], point.y - a[1]);
  const t = Math.max(0, Math.min(1, ((point.x - a[0]) * dx + (point.y - a[1]) * dy) / lengthSquared));
  return Math.hypot(point.x - a[0] - t * dx, point.y - a[1] - t * dy);
}

function nearestWall() {
  let result = null;
  let nearest = 42;
  for (const building of Map.buildings) {
    const bounds = building.bounds;
    if (Player.x < bounds.x - 50 || Player.x > bounds.x + bounds.width + 50 || Player.y < bounds.y - 50 || Player.y > bounds.y + bounds.height + 50) continue;
    for (let index = 0; index < building.points.length; index += 1) {
      const a = building.points[index];
      const b = building.points[(index + 1) % building.points.length];
      const current = pointSegmentDistance(Player, a, b);
      if (current < nearest) {
        nearest = current;
        result = building;
      }
    }
  }
  return result;
}

function start() {
  if (active) return false;
  const wall = nearestWall();
  if (!wall) {
    context.notify('No wall close enough. Find a building, not the concept of paint.');
    return false;
  }
  active = {
    wall,
    colorIndex: 0,
    points: [],
    view: {
      x: wall.bounds.x - 30,
      y: wall.bounds.y - 30,
      width: wall.bounds.width + 60,
      height: wall.bounds.height + 60,
    },
  };
  context.notify('Spray canvas locked. C colour · drag to paint · G/Enter finish · Esc cancel.');
  return true;
}

function finish() {
  if (!active) return false;
  if (active.points.length > 0) {
    const wallStrokes = strokes.get(active.wall.id) || [];
    wallStrokes.push({ color: PALETTE[active.colorIndex], points: active.points.slice() });
    strokes.set(active.wall.id, wallStrokes);
  }
  active = null;
  context.notify('Fresh municipal art applied directly over the previous municipal art.');
  return true;
}

function cancel() {
  if (!active) return false;
  active = null;
  context.notify('Spray cancelled. The wall remains disappointingly legal-looking.');
  return true;
}

function cycleColor() {
  if (!active) return false;
  active.colorIndex = (active.colorIndex + 1) % PALETTE.length;
  return true;
}

function update() {
  if (Input.isPressed('spray')) {
    if (active) finish();
    else start();
  }
  if (!active) return false;
  if (Input.isPressed('color')) cycleColor();
  if (Input.isPressed('finish')) finish();
  if (pointer.down) addPoint(pointer.x, pointer.y);
  return true;
}

function handleEscape() {
  return cancel();
}

function transform(view = active.view) {
  const scale = Math.min(PANEL.width / view.width, PANEL.height / view.height);
  return {
    scale,
    x: PANEL.x + (PANEL.width - view.width * scale) / 2 - view.x * scale,
    y: PANEL.y + (PANEL.height - view.height * scale) / 2 - view.y * scale,
  };
}

function worldToPanel(point, matrix) {
  return [point[0] * matrix.scale + matrix.x, point[1] * matrix.scale + matrix.y];
}

function addPoint(panelX, panelY) {
  if (!active || panelX < PANEL.x || panelX > PANEL.x + PANEL.width || panelY < PANEL.y || panelY > PANEL.y + PANEL.height) return false;
  const matrix = transform();
  const point = [(panelX - matrix.x) / matrix.scale, (panelY - matrix.y) / matrix.scale];
  const previous = active.points[active.points.length - 1];
  if (previous && Math.hypot(previous[0] - point[0], previous[1] - point[1]) < 2) return false;
  active.points.push(point);
  return true;
}

function drawStroke(ctx, stroke, matrix = null) {
  if (!stroke || stroke.points.length === 0) return;
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = matrix ? 5 : 4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  const first = matrix ? worldToPanel(stroke.points[0], matrix) : stroke.points[0];
  ctx.moveTo(first[0], first[1]);
  for (let index = 1; index < stroke.points.length; index += 1) {
    const point = matrix ? worldToPanel(stroke.points[index], matrix) : stroke.points[index];
    ctx.lineTo(point[0], point[1]);
  }
  if (stroke.points.length === 1) ctx.lineTo(first[0] + 0.1, first[1] + 0.1);
  ctx.stroke();
}

function drawWorld(ctx) {
  for (const wallStrokes of strokes.values()) {
    for (const stroke of wallStrokes) drawStroke(ctx, stroke);
  }
}

function drawOverlay(ctx) {
  if (!active) return;
  ctx.save();
  ctx.fillStyle = 'rgba(5,4,10,0.95)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#171426';
  ctx.fillRect(PANEL.x - 8, PANEL.y - 8, PANEL.width + 16, PANEL.height + 16);
  ctx.strokeStyle = PALETTE[active.colorIndex];
  ctx.lineWidth = 3;
  ctx.strokeRect(PANEL.x - 8, PANEL.y - 8, PANEL.width + 16, PANEL.height + 16);
  ctx.beginPath();
  ctx.rect(PANEL.x, PANEL.y, PANEL.width, PANEL.height);
  ctx.clip();
  ctx.fillStyle = '#3b4243';
  ctx.fillRect(PANEL.x, PANEL.y, PANEL.width, PANEL.height);
  const matrix = transform();
  ctx.beginPath();
  const first = worldToPanel(active.wall.points[0], matrix);
  ctx.moveTo(first[0], first[1]);
  for (let index = 1; index < active.wall.points.length; index += 1) {
    const point = worldToPanel(active.wall.points[index], matrix);
    ctx.lineTo(point[0], point[1]);
  }
  ctx.closePath();
  ctx.fillStyle = active.wall.color;
  ctx.fill();
  ctx.strokeStyle = '#30383b';
  ctx.stroke();
  for (const stroke of strokes.get(active.wall.id) || []) drawStroke(ctx, stroke, matrix);
  drawStroke(ctx, { color: PALETTE[active.colorIndex], points: active.points }, matrix);
  ctx.strokeStyle = PALETTE[active.colorIndex];
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(pointer.x, pointer.y, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f1f0d8';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`SPRAY · C colour · drag to paint · G/Enter finish · Esc cancel`, ctx.canvas.width / 2, 36);
  ctx.fillStyle = PALETTE[active.colorIndex];
  ctx.fillRect(ctx.canvas.width / 2 - 50, 50, 100, 18);
  ctx.fillStyle = '#f1f0d8';
  ctx.fillText(active.wall.name.toUpperCase(), ctx.canvas.width / 2, 82);
}

function getDebug() {
  return { active, strokes, start, cycleColor, finish, addPoint };
}

export const Spray = { init, start, update, handleEscape, drawWorld, drawOverlay, getDebug };

````

### client/js/systems/density.js — sha256 a6044dabcac9ded0e7a2986ba3c4bb80ea72c6dabab97a1426fe533ebfa21ac5

````
// density.js — THE SOURCED POPULATION MODEL, WIRED (v13
// integration; the density lane's model, receipts/DENSITY.md).
//
// client/data/population-density.json carries people-present
// ranges per zone per hour (weekday/weekend), derived from 42
// cited sources (docs/DENSITY-SOURCES.md): StatsCan and City
// counts, Insite volumes, the one counted pedestrian street
// (Water St), station boardings, the cheque-day literature.
// No hourly count exists for any DTES zone — every curve is
// DERIVED from anchors + shape and says so in the data.
//
// This module is the consumer the density lane named: it
// places the model's six zones on the real geography (the
// same projection as map.js / port.js, from DTES_DATA.meta),
// reads the model's curve for an hour, applies the model's
// own modifiers (cheque day at full strength on the DTES
// zones; the Gastown summer recovery), and hands the
// population dealer (npc.js) an ebb/flow FACTOR: this hour's
// people-present midpoint over the zone's daily peak
// midpoint. At the peak hour the factor is 1; at the 03:00
// floor it is the model's floor/peak (the DTES zones keep
// 20–30% of peak on the street all night; Gastown and
// Chinatown fall to ~5% — as their counted days actually do).
//
// The events/festivals modifiers carry NO multiplier in the
// model ("flagged, not faked" — station boardings cannot size
// a street), so none is applied here either.

import DENSITY_DATA from '../../data/population-density.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';
import { vancouverNow } from '../weather.js';

// The weekday (0 = Sunday … 6 = Saturday) of a vancouverNow
// reading, over the reading's own date fields — npc.js's
// weekdayOf, the same computation.
function weekdayOf(reading) {
  return new Date(Date.UTC(reading.year, reading.month - 1, reading.day)).getUTCDay();
}

const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) { return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER; }
function projectLat(lat) { return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER; }
function unproject(x, y) {
  return {
    lon: ORIGIN_LON + x / (LON_SCALE * PIXELS_PER_METER),
    lat: ORIGIN_LAT - y / (METERS_PER_DEGREE * PIXELS_PER_METER),
  };
}

// The model's zones on the real geography. Anchors are the
// zone descriptions' own ground (the model's `geography`
// fields); radii are the stated extents in metres. Order is
// precedence: the crossroads (a congregation point inside
// the corridor) and the park (inside the core) claim their
// ground before the zones that contain them.
export const DENSITY_ZONES = Object.freeze([
  Object.freeze({ id: 'main-hastings-crossroads', lat: 49.28151, lon: -123.09998, radiusM: 110 }),
  Object.freeze({ id: 'oppenheimer', lat: 49.282765, lon: -123.09495, radiusM: 80 }),
  Object.freeze({ id: 'chinatown', lat: 49.28030, lon: -123.10050, radiusM: 280 }),
  Object.freeze({ id: 'gastown', lat: 49.28470, lon: -123.10600, radiusM: 300 }),
  Object.freeze({ id: 'dtes-core', lat: 49.28240, lon: -123.09680, radiusM: 330 }),
]);

// The Hastings corridor is a band, not a circle: E Hastings
// from Cambie to Clark, both sidewalks (the model's own
// geography). Half-width 0.0006° of latitude ≈ 67 m.
const CORRIDOR = Object.freeze({
  id: 'hastings-corridor', lat: 49.28151, lonW: -123.10984, lonE: -123.07850, halfLatDeg: 0.0006,
});

const MODEL_ZONES = new Map((DENSITY_DATA.zones || []).map((z) => [z.id, z]));

export function densityZoneAt(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  for (const z of DENSITY_ZONES) {
    const dx = x - projectLon(z.lon);
    const dy = y - projectLat(z.lat);
    if (Math.hypot(dx, dy) <= z.radiusM * PIXELS_PER_METER) return z.id;
  }
  const { lat, lon } = unproject(x, y);
  if (Math.abs(lat - CORRIDOR.lat) <= CORRIDOR.halfLatDeg && lon >= CORRIDOR.lonW && lon <= CORRIDOR.lonE) {
    return CORRIDOR.id;
  }
  return null;
}

// BC income assistance lands the last Wednesday of the
// month; the model's pulse covers payment day and the two
// following days (which may cross into the next month — the
// check walks back from the given date, so a following day
// in a new month still finds its payment day).
export function chequeDayKind(reading) {
  if (!reading) return null;
  const base = Date.UTC(reading.year, reading.month - 1, reading.day);
  for (let back = 0; back <= 2; back += 1) {
    const d = new Date(base - back * 86400000);
    if (d.getUTCDay() !== 3) continue; // Wednesday
    const month = d.getUTCMonth();
    const probe = new Date(d.getTime() + 7 * 86400000);
    if (probe.getUTCMonth() === month) continue; // a later Wednesday exists — not the last
    return back === 0 ? 'payment' : 'following';
  }
  return null;
}

const mid = ([lo, hi]) => (lo + hi) / 2;

// The model's reading for one zone at one hour, modifiers
// applied. `opts`: { hour, weekend, date (Date), nowMs }.
// Without a date, the reading is the plain curve (weekday
// unless weekend is passed) and no date-bound modifier can
// fire — named in the result, never silently assumed.
export function peoplePresent(zoneId, opts = {}) {
  const zone = MODEL_ZONES.get(zoneId);
  if (!zone) return null;
  const hour = Math.min(23, Math.max(0, Math.floor(opts.hour ?? 12)));
  let reading = null;
  if (opts.date || opts.nowMs !== undefined) {
    reading = vancouverNow(opts.nowMs !== undefined ? opts.nowMs : opts.date.getTime());
  }
  const weekend = opts.weekend !== undefined
    ? Boolean(opts.weekend)
    : (reading ? [0, 6].includes(weekdayOf(reading)) : false);
  const curve = zone.curves[weekend ? 'weekend' : 'weekday'];
  const entry = curve.hourly.find((h) => h.hour === hour) || curve.hourly[hour];
  if (!entry) return null;
  let low = entry.low;
  let high = entry.high;
  const applied = [];
  if (reading) {
    const cheque = chequeDayKind(reading);
    const chequeMod = DENSITY_DATA.modifiers?.chequeDay;
    if (cheque && chequeMod && chequeMod.appliesTo.includes(zoneId)) {
      const range = cheque === 'payment' ? chequeMod.paymentDayMultiplier : chequeMod.followingDaysMultiplier;
      low = Math.round(low * range[0]);
      high = Math.round(high * range[1]);
      applied.push(cheque === 'payment' ? 'cheque-day' : 'cheque-following');
    }
    const summerMod = DENSITY_DATA.modifiers?.summer;
    if (summerMod && summerMod.appliesTo.includes(zoneId) && (reading.month === 7 || reading.month === 8)) {
      low = Math.round(low * summerMod.multiplier[0]);
      high = Math.round(high * summerMod.multiplier[1]);
      applied.push('summer');
    }
  }
  return {
    zoneId, hour, weekend,
    present: [low, high],
    peak: curve.peakRange,
    floor: curve.floorRange,
    modifiers: applied,
    confidence: zone.confidence || null,
  };
}

// The ebb/flow factor the dealer consumes: this hour's
// people-present midpoint (modifiers applied) over the
// zone's daily peak midpoint for the same day type. Null
// off the model's ground — the deal there is unscaled, as
// it was before the model was wired.
export function densityFactorAt(x, y, opts = {}) {
  const zoneId = densityZoneAt(x, y);
  if (!zoneId) return null;
  const p = peoplePresent(zoneId, opts);
  if (!p) return null;
  const factor = Math.round((mid(p.present) / mid(p.peak)) * 1000) / 1000;
  return {
    ...p,
    factor,
    note: `${zoneId} ${String(p.hour).padStart(2, '0')}:00 — ${p.present[0]}–${p.present[1]} people present`
      + ` of a ${p.peak[0]}–${p.peak[1]} peak (sourced density model`
      + `${p.modifiers.length ? `; ${p.modifiers.join(', ')}` : ''})`,
  };
}

export const Density = { densityZoneAt, peoplePresent, densityFactorAt, chequeDayKind, DENSITY_ZONES };

````
