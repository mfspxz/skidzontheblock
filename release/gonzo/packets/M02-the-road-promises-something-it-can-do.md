# GONZO M02 — The road promises something it can do

Lane: M02
Points: 021-040
Primary boundary: World compiler, nav graph and frontage
Depends on: Pinned maps and shared Place interface
Pinned base: release-v16 @ 5ac0727b3ee553fc684ddca1abfe0c7e6c448cfd
Full packet: release/gonzo/GONZO-TWIN-PACKET.md sha256 f3096c318ecac06bdcba9f09443b4b0d411db59452289d1f05311ddf78e9076f
Status: PROVISIONAL — EPIC2 is not validated. This lane runs against the pinned base and labelled fixtures only; its output is a patch + lane manifest for later rebase onto the validated EPIC2 tree. It is NOT release integration.

## Collision register (parent staging note)
Overlaps earlier frozen epics: client/js/map.js (EPIC2/EPIC3). No live-tree edits are authorized from this lane's output until EPIC2 validates and the packet is rebuilt on that tree (packet §Release closure). EPIC3 remains DRAFT behind EPIC2.

## Hard constraints (estate)
Chromium 83 only (no String.prototype.replaceAll or other post-83 APIs in the boot path), vanilla JS, additive save schema only, service-worker version discipline, ORACLE-GATE criteria for any visual claim (movement = tracked NPC IDs in world coordinates). Output the applicable unified patch plus the machine-readable lane manifest the shared prompt requires. If you cannot produce a patch, return the typed blocker per point.

## Exact shared prompt (verbatim from packet)

You are a SkidZ on the Block implementation lane on the pinned base named in INPUTS. Your lane body defines the entire implementation scope. Read the actual code and audit evidence. Locate normal player entry points and callers. Find earlier estate implementations with specific relevant behavior before writing new code. Reuse canonical modules and verified predecessors, with source/hash/behavior citations. Verify the observed bug or explain what evidence is missing. Write a short plan, implement inside your owned boundary, build, run the native checks, dogfood with ordinary player inputs where available, audit the results, fix material failures and rerun. Deliver changes and executable evidence, not a proposal.

Use the shared contracts and local-first execution. All side effects must have a stable action ID and survive retries. Work with supported old saves, offline state and admitted input ranges. Use dated public sources, synthetic people and staged access for authority or payments. No unsupported live claims. Attach evidence to each point you claim. Keep untouched point IDs visible with blockers or deferred scope. A fixture can meet a fixture gate only. Do not use a teleport, inferred map coverage, generated screenshot or model assertion as gameplay proof.

Output the applicable patch or commit IDs, scope and changed paths, migrations, native commands with results, normal-control reproduction, point verdicts, assumptions and unknowns, and a rollback path. Include a machine-readable lane manifest with fields lane, base, commit_or_patch_sha256, paths, adds_contracts, consumes_contracts, points, commands, receipts, expected_captures, blockers, rollback. For each applicable capture state conditions, expected visible evidence and what would fail; name captures that are outside the lane. Completion requires independent acceptance with the exact artifact. If context is missing, make the smallest supported change and retain a typed blocker, source and next recoverable step for each point you cannot prove.

INPUTS follow. Check that their base and hashes match before making a claim.

## Lane body — Prompt 02 (verbatim from packet)

M02 owns points 021–040. Implement the geography proof corridor spanning Cambie, 37/43 West Hastings, Abbott, Keefer, Carrall’s protected segment and Main/Carnegie. Recover the pinned CoV inventory, corridor source extracts, OSM references and footprint/nav render paths. Establish one transform. Produce same-side frontage order, a walkable curb graph, an annotated grade profile and an actionable stop anchor for M04. Compare ordinary walks into the known Pender roof area and Keefer stall with telemetry of input, collision and entitlement. Separate imagery from collision. Verify counterexamples involving a near but disconnected entrance and a blocked boundary. Keep district expansion outside this edit. Give M03 pole/lane/roof fixtures, M05 entrance and path fixtures and M09 the compiled connector registry. Deliver before/after route readback, source-to-world coordinate table and named source/coverage gaps.

## The contract (verbatim from packet)

### The contract

SkidZ distributes the estate through play. The cabinet is the arcade, the street is the press, and the block is the directory. Keep RFC-001’s game-first, offline-print-run, signed-publication and local-first rules. No crypto on storefront surfaces. Zack owns THE CUTE CITY RAG. Everybody else can publish beside it through their own paper, newspaper box, wall, building or street. Product credits are earned by a player-verifiable effect backed by a capability and receipt. Preserve the original arcade appetite for readable dares, secrets and fast runs and develop an original Vancouver vocabulary of venues, housing, weather and grudges.

**Evidence labels.** LIVE means observed through shipped player controls on an identified run. ARCHIVE means present in a recovered source or authored record. FIELD means externally sourced, dated and scoped. PROPOSED means specified in this RFC. Use Proven, Unknown or Disproven for individual claims, with a source and reason. A capture proves its visible state. A paired capture plus matched entity trace can prove displacement. A code reference proves a dependency exists in that snapshot. A receipt proves the event it actually describes. An official listing proves an advertised event and says nothing about who attended. Crowd bodies, drug effects, clinical encounter schedules, rumours and fictional accusations are game simulation. Published facts and real persons retain their own provenance. Political targets are mechanical campaign dummies. Harm Production and all affected persons in its story are fictional.

**Player inputs to preserve.** Mira and Eileen already make a good opening route. Cordova east → Main south → the approach from below Eileen worked. Pender → Columbia/Hastings hit occlusion and a movement trap. A bought bowl plus the free bowl yielded two $20 payments in one run. A separate run showed $65, mission delivered, then refresh → spawn at $40 with the opening objective. Traffic hit the player during Dusty’s choices. There were useful miniatures already in Marty’s investment, the $8 one-shot dig, the $10 recovered phone, the tote spread and the orange-ball clue. The free-roam pass found the Bridge Keeper refusal, Marugame and Nuba map pins without shop interaction at tested points, regular-2 with a talk prompt but no authored encounter, the landscaped frontage, overlapping labels, and eastward stalling past Abbott on Keefer. The Field Manuals shelf worked via keyboard, a frozen pause toast covered it, and J did not open a visible Journal at two positions. R opened the same visible front page in two places. Cambie road-centred glows and the simulated-transit upstream error were visible. Cause of the blockers, live feature denominator, current matrix cells, full asset history, deployed feeds, paid entry and 100% completion are Unknown.

**Release closure.** Keep EPIC3 DRAFT until EPIC2 is validated and the packet is rebuilt on that exact tree. The supplied Muse handoff reports 496,883 characters and a rehashed draft. Regenerate and measure the packet after the rebase. Preserve objective 13 and the failing examples in the supplied release contract. EPIC2 has a frozen packet and uses the retroactive harness procedure below. This RFC extends release policy when adopted. It is an execution input with proposed gates, not evidence that any campaign shipped.

**Technical shape.** One graph identity across GIS, navigation, POIs and the journal. One simulation clock, named seeded random streams and separately versioned content. One mutation path per owned domain. Existing game-native client code and interfaces stay at the browser boundary. Existing Rust estate services own service contracts where recovered. Do not add a second mission engine, renderer, receipt chain, feed bus, rules engine or shadow authority. Local play works through stored or authored state when Lucidota is absent. Providers never own world transitions. Use deterministic logic for state, routing, settlement and evidence. Let inference and learned ranking supply bounded, optional presentation or suggestions.

**Order.** First secure the playable base, geometry and visual oracle. Then prove two vertical routes. Route A is Mira → Eileen → checkpoint → one RAG slip. Route B is 37/43 W Hastings → local show frontage → grounded tour stop → bounded transit or bike → one replayable local history. B can begin on recorded feeds. Keep both routes playable on the supported phone and offline. Expand districts and estate interactions on top of the same primitives. The number ranges below are work ownership boundaries and stable acceptance identifiers.

## Owned RFC points 021-040 (verbatim from packet)

## 21–40 · Vancouver geography and navigability

021. **Recover before importing.** Resolve the November 21 R2 acquisition receipt, hashes and coverage against the actual objects or mark missing. Inventory reported street, intersection, one-way, bikeway, rack and contour layers per revision.
022. **One transform.** Pin source CRS, axis order, world origin, bounds, scale and projection. Use surveyed controls or dated features with tolerances; report round-trip and control-point errors.
023. **Typed physical graph.** Give road, lane, curb, walk edge, crossing, parcel, entrance, pole, platform and artwork separate roles tied to stable source IDs. Every rendered interaction resolves to a reachable or explicitly inaccessible endpoint.
024. **Hastings frontage invariant.** The dated check places Save On Meats at 43 W Hastings and Funky Winker Beans at 37 W Hastings. Preserve frontage order, sidewalk continuity and practical adjacency. Verify both in one frame and by an ordinary walk.
025. **Ground truth triplets.** For each landmark comparison store source date, in-game coordinates and live camera receipt. Reconcile signage, curb and setbacks using Street View, OSM and city layers under their own reuse terms.
026. **POI semantics.** Marugame, Nuba, Print Print, Carnegie and the Abbott stop get explicit marker types and approach anchors. E says landmark, service closed, entrance, or enabled action as appropriate to the tested footprint and time.
027. **Walkable geometry.** Derive crossings, sidewalks, ramps, alleys and through paths as connected edges. Run a flood-fill per free district and verify suspicious boundaries by following the route in ordinary play.
028. **Keefer regression.** Recreate the stall past Abbott and record input, tile, candidate collision and entitlement verdict. If the road is meant to continue, walk through. Otherwise show a reason and local alternate.
029. **Ground vs caps.** Derive collision from ground footprints. Keep facade depth and roof overhang as visual masks. Back out of a partially occluded approach in all valid directions without teleporting.
030. **Grade chain.** Resolve CoV contours or classified ground LiDAR per tile and record uncertainty. Sample a grade profile along a signed test route; uphill and downhill responses are bounded and independently reversible.
031. **Level transitions.** Use typed stairs, ramps, bridges, underpasses, platforms and fictional underground entrances. Adjacent XY positions on different levels connect only through valid links.
032. **Carrall bike proof.** Reconcile segment direction and protection from Keefer to Expo with the published catalogue and corroborating source evidence. Show buffers, entries and exits and ride them end to end.
033. **Bike data fidelity.** Keep surveyed offsets separate from approximate centreline geometry. Depict protected, advisory/shared and two-way conditions distinctly. Test Hastings before painting a lane where evidence is absent.
034. **Routing costs.** Offer foot, bike and transit paths using topology, grade, access and travel time. Display why a physically close POI is a longer walk around a parcel or through a legal crossing.
035. **Curb jobs.** Run the thirty-minute loading-zone challenge using curb rules and the time in force. A bogus ticket can be challenged against the original rule and a timestamped stop receipt.
036. **Local navigation.** Offer near-scale minimap, facing, street names, actionable destinations and legend. Resolve label priority by target and distance; test the overlapping southeast Keefer labels.
037. **Boundaries with verbs.** At Cambie/Gastown show where the boundary lies, the keeper’s requirement and the accessible continuation. Keep the observer’s fare separate from the game-world fee or entitlement that actually applies.
038. **Known places, honest reach.** Record Waterfront, Lonsdale, rail yards, sewers, bathhouse and far east as reachable, gated, partial or unknown per build. Source inventory alone earns no exploration credit.
039. **Art and routes checksum.** Compile road masks, walk graph and landmark/render transforms from the same pinned geometry. Keep audit exports with world points, overlays and computed route time. In a City Crew box-select puzzle, use Park Send Wreck authority and quarantine rules for tents, services, barriers and cleanups. The replay fails if the historical unfiltered-selection defect floods the block.
040. **Whole-map walks.** Generate a manual route book from the deployed graph, with visit, exit and return paths, connector fallbacks and unreachable cases. Automated coverage can suggest a route. Player traversal supplies the proof.

## Pinned source inventory (sha256, base gonzo-twin @ release-v16)

- client/js/landmarks.js — 3163 bytes — sha256 573844c8b45cd781e3d288af44825291db49c3cd5bc64930135ae9ffeb93cc6c
- client/js/elevation.js — 4754 bytes — sha256 1f69dc1a4a1d83af8f0ee3afb7fe0e78baf5b2e5682b6c4f80db1f5bd313d3dd
- client/js/topo.js — 4169 bytes — sha256 11a807bcf8bdd14f43adc2e0548705fdc6a39724d2b0432e18a5afce49e9608f
- client/js/dtes-geometry.js — 751850 bytes — sha256 1c4c2662786b3df0e5f486af2afa2800b2b8a62b32727860ef0b530c94950220
- client/js/map.js — 70325 bytes — sha256 e8f141bdf8e311b2c53d5ab8e44737238211f930900a34120fb7a7a795f48c86 EPIC2 EPIC3
- client/js/dtes-places.js — 96729 bytes — sha256 ec2907bb96f53e691e7e178f71d9f6298fa2e094e478d0b26c1387f8491c379a

## Source excerpts (pinned base; files not excerpted are inventoried above — read them at the pinned base and verify hashes before claiming)

### client/js/landmarks.js — sha256 573844c8b45cd781e3d288af44825291db49c3cd5bc64930135ae9ffeb93cc6c

````
// WO-3 (World Expansion work order, docs/WORK-ORDER-WORLD-
// EXPANSION.md): the Chinatown Millennium Gate. A 2.5D paifang
// standing over Pender St at Taylor (real: 26 W Pender) — drawn
// in two passes around the bodies, the split the renderer's
// depth-cap registry (map.js, spec §5) names for exactly this
// structure:
//
//   base pass   — the pillar feet and the guardian lions, drawn
//                 in the ground pass (map.js draw), so bodies
//                 walk OVER the feet line.
//   canopy pass — the whole gate, registered as a 'full' depth
//                 cap, drawn after every body: a body north of
//                 the gate reads BEHIND it, a body under the beam
//                 reads UNDER it, a body south of the ground line
//                 is past the sprite entirely and reads IN FRONT.
//
// No collision: the player walks under and through it, as the
// work order demands. The gate's ground line sits on the south
// sidewalk edge of Pender; the road band (y 3263..3327 in the
// shipped geometry) passes through the sprite's open span.
import { Sprites } from './assets.js';

export const MILLENNIUM_GATE = {
  id: 'millennium-gate',
  // LIFE-SIZE (docs/WORLD-SCALE.md): the exact transform of the
  // shipped constants (tools/rescale_world.mjs) — the same real
  // gate (33 m wide, 37.5 m tall) at the 32 px/m frame.
  cx: 148653, // Pender at Taylor St, projected into the shipped grid
  groundY: 139820, // the south sidewalk edge of Pender
  width: 1056,
  height: 1200,
  basePx: 136, // the feet + lions strip, in drawn px
};

export function gateRect(gate = MILLENNIUM_GATE) {
  return {
    x: gate.cx - gate.width / 2,
    y: gate.groundY - gate.height,
    width: gate.width,
    height: gate.height,
  };
}

function gateVisible(rect, view) {
  if (!view) return true;
  return rect.x + rect.width >= view.x && rect.x <= view.x + view.width
    && rect.y + rect.height >= view.y && rect.y <= view.y + view.height;
}

// Ground pass: feet and lions only — the bottom strip of the
// sprite, at the ground line. ctx is in world coordinates.
export function drawGateBase(ctx, view) {
  const img = Sprites.get('landmark:millennium-gate');
  if (!img) return;
  const gate = MILLENNIUM_GATE;
  const rect = gateRect(gate);
  if (!gateVisible(rect, view)) return;
  const srcH = Math.round(img.height * (gate.basePx / gate.height));
  ctx.drawImage(
    img,
    0, img.height - srcH, img.width, srcH,
    rect.x, gate.groundY - gate.basePx, gate.width, gate.basePx,
  );
}

// Canopy pass: the whole gate over the bodies. ctx is in world
// coordinates (the depth-cap pass translates before calling).
export function drawGateCanopy(ctx, view) {
  const img = Sprites.get('landmark:millennium-gate');
  if (!img) return;
  const rect = gateRect();
  if (!gateVisible(rect, view)) return;
  ctx.drawImage(img, rect.x, rect.y, rect.width, rect.height);
}

// The registry entry (map.js addDepthCap): 'full' — unclipped,
// over bodies passing under the structure.
export const gateDepthCap = {
  id: MILLENNIUM_GATE.id,
  clip: 'full',
  draw(ctx, view) {
    drawGateCanopy(ctx, view);
  },
};

````

### client/js/elevation.js — sha256 1f69dc1a4a1d83af8f0ee3afb7fe0e78baf5b2e5682b6c4f80db1f5bd313d3dd

````
// TOPOGRAPHY (2026-11-23, Zack's order): real elevation for the
// world frame. The grid in client/data/elevation.json is baked
// by tools/build_elevation.py from the NRCan HRDEM Mosaic DTM
// (LiDAR-derived) with AWS Terrain Tiles filling nodata — see
// receipts/TOPOGRAPHY.md for sources and validation. Nothing in
// here invents a height: before the grid loads (and outside the
// frame) the ground reads as sea level, which the coast makes
// the honest default.
//
// Coordinates: world pixels, the frame of docs/WORLD-SCALE.md
// (origin lat 49.320 / lon -123.170 at px 0,0; 32 px/m). The
// grid's own meta is the authority for its alignment; this
// module never imports map.js, so anything may import it.

let heights = null; // Int16Array of decimetres, row-major N->S
let meta = null;

export const ELEVATION_WATER_M = 0.5; // at or below: the inlet reads as water

export function installElevationGrid(doc) {
  if (!doc || !doc.meta || typeof doc.data !== 'string') return false;
  const bin = atob(doc.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  heights = new Int16Array(bytes.buffer);
  meta = doc.meta;
  return heights.length === meta.cols * meta.rows;
}

export function elevationReady() {
  return heights !== null;
}

export function elevationMeta() {
  return meta;
}

// Fire-and-forget load in the browser. In node (tests) the fetch
// of a relative URL simply fails and the test installs the grid
// from disk instead — heightAt stays at the sea-level default
// until a grid exists, never an exception.
if (typeof fetch === 'function') {
  fetch('data/elevation.json')
    .then((res) => (res.ok ? res.json() : null))
    .then((doc) => { if (doc) installElevationGrid(doc); })
    .catch(() => {});
}

function cellFloat(x, y) {
  // World px -> fractional grid indices (cell centres sit at
  // (i + 0.5) * cellM metres from the frame's NW corner).
  const cellPx = meta.cellM * meta.pixelsPerMeter;
  return [x / cellPx - 0.5, y / cellPx - 0.5];
}

export function heightAt(x, y) {
  if (!heights) return 0;
  const [fx, fy] = cellFloat(x, y);
  const ix = Math.min(Math.max(Math.floor(fx), 0), meta.cols - 2);
  const iy = Math.min(Math.max(Math.floor(fy), 0), meta.rows - 2);
  const ax = Math.min(Math.max(fx - ix, 0), 1);
  const ay = Math.min(Math.max(fy - iy, 0), 1);
  const i00 = iy * meta.cols + ix;
  const h00 = heights[i00] / 10;
  const h10 = heights[i00 + 1] / 10;
  const h01 = heights[i00 + meta.cols] / 10;
  const h11 = heights[i00 + meta.cols + 1] / 10;
  return h00 * (1 - ax) * (1 - ay) + h10 * ax * (1 - ay)
    + h01 * (1 - ax) * ay + h11 * ax * ay;
}

export function heightAtLatLon(lat, lon) {
  if (!meta) return 0;
  const metersPerDegree = 111320;
  const lonScale = metersPerDegree * Math.cos((meta.originLat * Math.PI) / 180);
  const x = (lon - meta.originLon) * lonScale * meta.pixelsPerMeter;
  const y = (meta.originLat - lat) * metersPerDegree * meta.pixelsPerMeter;
  return heightAt(x, y);
}

// Gradient at a point, by central differences over one grid
// cell. gx: metres of rise per metre travelled EAST. gy: per
// metre travelled SOUTH (world +y). grade: the slope magnitude.
export function slopeAt(x, y) {
  if (!heights) return { gx: 0, gy: 0, grade: 0 };
  const d = meta.cellM * meta.pixelsPerMeter; // one cell, in px
  const gx = (heightAt(x + d, y) - heightAt(x - d, y)) / (2 * meta.cellM);
  const gy = (heightAt(x, y + d) - heightAt(x, y - d)) / (2 * meta.cellM);
  return { gx, gy, grade: Math.hypot(gx, gy) };
}

// Sight-line bonus, in metres of extra reveal distance: a
// viewer standing `viewerH - targetH` metres above the target
// sees it from further away. Downhill only — looking uphill
// earns nothing. Capped so the tuned label radii stay tuned.
export function sightBonusM(viewerH, targetH) {
  if (!heights) return 0;
  const advantage = viewerH - targetH;
  if (advantage <= 0) return 0;
  return Math.min(advantage * 1.2, 30);
}

// Slope physics (TOPOGRAPHY): the speed multiplier for a body
// at (x, y) moving along the unit-ish direction (dirX, dirY) in
// world px. Uphill costs, downhill gains, both bounded — the
// flat baseline is whatever speed the caller already had
// (CONFIG.PLAYER.speed, 180 px/s at the shipped frame).
export const SLOPE_PHYSICS = { gain: 2.2, min: 0.5, max: 1.35 };

export function slopeSpeedFactor(x, y, dirX, dirY) {
  if (!heights) return 1;
  const len = Math.hypot(dirX, dirY);
  if (len === 0) return 1;
  const { gx, gy } = slopeAt(x, y);
  const gradeAlong = (gx * dirX + gy * dirY) / len;
  const factor = 1 - SLOPE_PHYSICS.gain * gradeAlong;
  return Math.min(SLOPE_PHYSICS.max, Math.max(SLOPE_PHYSICS.min, factor));
}

````

### client/js/topo.js — sha256 11a807bcf8bdd14f43adc2e0548705fdc6a39724d2b0432e18a5afce49e9608f

````
// TOPOGRAPHY (2026-11-23): the pseudo-3D relief pass. Renders
// the real elevation grid (client/js/elevation.js) as ground
// relief: Burrard Inlet becomes water, slopes get a NW-lit
// hillshade, high ground takes a cool tint. One offscreen canvas
// at grid resolution, one drawImage per frame — the relief is
// data, not per-frame math.
//
// FIRST PASS, by Zack's word ("don't care too much if it looks
// lanky to begin with"): the relief is a shading overlay on the
// flat ground plane, not true offset planes. Buildings and park
// dioramas keep their own shading underneath a light relief
// tint; the inlet, the bench and the park bluff — the shapes
// that were simply absent before — now read on the ground.

import {
  ELEVATION_WATER_M,
  elevationMeta,
  elevationReady,
  heightAt,
  slopeAt,
} from './elevation.js';

const SHADE_EXAGGERATION = 3.0; // shade-only; physics uses the true grade

let reliefCanvas = null;

function buildRelief() {
  const meta = elevationMeta();
  const { cols, rows, cellM, pixelsPerMeter } = meta;
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d');
  // Harness guard (v13 integration): headless canvas stubs may
  // lack createImageData (or return undefined from it) — the
  // relief pass then stays unbuilt and drawRelief no-ops, the
  // same honest shape as the grid never loading. A real canvas
  // always provides it.
  if (!ctx || typeof ctx.createImageData !== 'function') return;
  const img = ctx.createImageData(cols, rows);
  if (!img || !img.data) return;
  const cellPx = cellM * pixelsPerMeter;
  // Sun from the north-west, up: shade 0.56 on flat ground.
  const L = [-0.55, -0.62, 0.56];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = (r * cols + c) * 4;
      const x = (c + 0.5) * cellPx;
      const y = (r + 0.5) * cellPx;
      const h = heightAt(x, y);
      if (h <= ELEVATION_WATER_M) {
        // The inlet (and the harbour shore): water, near-opaque
        // so the grey land fill underneath never shows through.
        img.data[i] = 14;
        img.data[i + 1] = 40;
        img.data[i + 2] = 68;
        img.data[i + 3] = 238;
        continue;
      }
      const { gx, gy } = slopeAt(x, y);
      const nx = -gx * SHADE_EXAGGERATION;
      const ny = -gy * SHADE_EXAGGERATION;
      const inv = 1 / Math.hypot(nx, ny, 1);
      const shade = Math.max(0, (nx * L[0] + ny * L[1] + L[2]) * inv);
      let red; let green; let blue; let alpha;
      if (shade >= 0.56) {
        red = 255; green = 246; blue = 224;
        alpha = (shade - 0.56) * 160;
      } else {
        red = 6; green = 8; blue = 20;
        alpha = (0.56 - shade) * 190;
      }
      if (h > 30) {
        // High ground (the park bluff, the north shoulder)
        // takes a cool tint even where its shade is neutral.
        const tint = Math.min((h - 30) / 60, 1) * 34;
        if (tint > alpha) {
          red = 190; green = 205; blue = 235;
          alpha = tint;
        }
      }
      img.data[i] = red;
      img.data[i + 1] = green;
      img.data[i + 2] = blue;
      img.data[i + 3] = Math.round(Math.min(alpha, 200));
    }
  }
  ctx.putImageData(img, 0, 0);
  reliefCanvas = canvas;
}

export function reliefReady() {
  return reliefCanvas !== null;
}

// Draw the relief for `view` (a world-px rect). Called by map.js
// inside its world transform, so destination coordinates are
// world coordinates. No-op until the grid has loaded.
export function drawRelief(ctx, view) {
  if (!elevationReady()) return;
  if (!reliefCanvas) {
    if (typeof document === 'undefined') return;
    buildRelief();
    if (!reliefCanvas) return; // the build declined (harness stub) — no-op
  }
  const meta = elevationMeta();
  const cellPx = meta.cellM * meta.pixelsPerMeter;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    reliefCanvas,
    view.x / cellPx, view.y / cellPx, view.width / cellPx, view.height / cellPx,
    view.x, view.y, view.width, view.height,
  );
  ctx.restore();
}

export const Topo = { drawRelief, reliefReady };

````
