# GONZO M09 — Where does this street actually go?

Lane: M09
Points: 161-180
Primary boundary: District content, exploration and coverage
Depends on: M01-M08 ports for districts chosen
Pinned base: release-v16 @ 5ac0727b3ee553fc684ddca1abfe0c7e6c448cfd
Full packet: release/gonzo/GONZO-TWIN-PACKET.md sha256 f3096c318ecac06bdcba9f09443b4b0d411db59452289d1f05311ddf78e9076f
Status: PROVISIONAL — EPIC2 is not validated. This lane runs against the pinned base and labelled fixtures only; its output is a patch + lane manifest for later rebase onto the validated EPIC2 tree. It is NOT release integration.

## Collision register (parent staging note)
Overlaps earlier frozen epics: client/js/map.js (EPIC2/EPIC3); client/js/npc.js (EPIC2/EPIC3); client/js/v1-entities.js (EPIC2/EPIC3); client/js/jobs.js (EPIC2/EPIC3). No live-tree edits are authorized from this lane's output until EPIC2 validates and the packet is rebuilt on that tree (packet §Release closure). EPIC3 remains DRAFT behind EPIC2.

## Hard constraints (estate)
Chromium 83 only (no String.prototype.replaceAll or other post-83 APIs in the boot path), vanilla JS, additive save schema only, service-worker version discipline, ORACLE-GATE criteria for any visual claim (movement = tracked NPC IDs in world coordinates). Output the applicable unified patch plus the machine-readable lane manifest the shared prompt requires. If you cannot produce a patch, return the typed blocker per point.

## Exact shared prompt (verbatim from packet)

You are a SkidZ on the Block implementation lane on the pinned base named in INPUTS. Your lane body defines the entire implementation scope. Read the actual code and audit evidence. Locate normal player entry points and callers. Find earlier estate implementations with specific relevant behavior before writing new code. Reuse canonical modules and verified predecessors, with source/hash/behavior citations. Verify the observed bug or explain what evidence is missing. Write a short plan, implement inside your owned boundary, build, run the native checks, dogfood with ordinary player inputs where available, audit the results, fix material failures and rerun. Deliver changes and executable evidence, not a proposal.

Use the shared contracts and local-first execution. All side effects must have a stable action ID and survive retries. Work with supported old saves, offline state and admitted input ranges. Use dated public sources, synthetic people and staged access for authority or payments. No unsupported live claims. Attach evidence to each point you claim. Keep untouched point IDs visible with blockers or deferred scope. A fixture can meet a fixture gate only. Do not use a teleport, inferred map coverage, generated screenshot or model assertion as gameplay proof.

Output the applicable patch or commit IDs, scope and changed paths, migrations, native commands with results, normal-control reproduction, point verdicts, assumptions and unknowns, and a rollback path. Include a machine-readable lane manifest with fields lane, base, commit_or_patch_sha256, paths, adds_contracts, consumes_contracts, points, commands, receipts, expected_captures, blockers, rollback. For each applicable capture state conditions, expected visible evidence and what would fail; name captures that are outside the lane. Completion requires independent acceptance with the exact artifact. If context is missing, make the smallest supported change and retain a typed blocker, source and next recoverable step for each point you cannot prove.

INPUTS follow. Check that their base and hashes match before making a claim.

## Lane body — Prompt 09 (verbatim from packet)

M09 owns points 161–180. Recover original development artifacts and build from the exact actor/scene/connector registries. Demonstrate at least two complete district excursions with normal player entry, one useful interaction, checkpoint and an ordinary return. Prioritize the core corridors, Gastown threshold and a structurally available off-main connector. Explore the Waterfront, Lonsdale, rail yards, underground, bathhouse, Chinatown, gardens and far east using documented gates and staged entitlements as appropriate. Report truly tried routes and unvisited leads separately. Never teleport to claim an entry. Exercise original phone, ball, church and Night Depot leads only to their confirmed boundaries. Maintain the coverage denominator and three style runs. Deliver route book, elapsed times, dead ends, the weakest blocks and reusable regression captures without fabricating 100%.

## The contract (verbatim from packet)

### The contract

SkidZ distributes the estate through play. The cabinet is the arcade, the street is the press, and the block is the directory. Keep RFC-001’s game-first, offline-print-run, signed-publication and local-first rules. No crypto on storefront surfaces. Zack owns THE CUTE CITY RAG. Everybody else can publish beside it through their own paper, newspaper box, wall, building or street. Product credits are earned by a player-verifiable effect backed by a capability and receipt. Preserve the original arcade appetite for readable dares, secrets and fast runs and develop an original Vancouver vocabulary of venues, housing, weather and grudges.

**Evidence labels.** LIVE means observed through shipped player controls on an identified run. ARCHIVE means present in a recovered source or authored record. FIELD means externally sourced, dated and scoped. PROPOSED means specified in this RFC. Use Proven, Unknown or Disproven for individual claims, with a source and reason. A capture proves its visible state. A paired capture plus matched entity trace can prove displacement. A code reference proves a dependency exists in that snapshot. A receipt proves the event it actually describes. An official listing proves an advertised event and says nothing about who attended. Crowd bodies, drug effects, clinical encounter schedules, rumours and fictional accusations are game simulation. Published facts and real persons retain their own provenance. Political targets are mechanical campaign dummies. Harm Production and all affected persons in its story are fictional.

**Player inputs to preserve.** Mira and Eileen already make a good opening route. Cordova east → Main south → the approach from below Eileen worked. Pender → Columbia/Hastings hit occlusion and a movement trap. A bought bowl plus the free bowl yielded two $20 payments in one run. A separate run showed $65, mission delivered, then refresh → spawn at $40 with the opening objective. Traffic hit the player during Dusty’s choices. There were useful miniatures already in Marty’s investment, the $8 one-shot dig, the $10 recovered phone, the tote spread and the orange-ball clue. The free-roam pass found the Bridge Keeper refusal, Marugame and Nuba map pins without shop interaction at tested points, regular-2 with a talk prompt but no authored encounter, the landscaped frontage, overlapping labels, and eastward stalling past Abbott on Keefer. The Field Manuals shelf worked via keyboard, a frozen pause toast covered it, and J did not open a visible Journal at two positions. R opened the same visible front page in two places. Cambie road-centred glows and the simulated-transit upstream error were visible. Cause of the blockers, live feature denominator, current matrix cells, full asset history, deployed feeds, paid entry and 100% completion are Unknown.

**Release closure.** Keep EPIC3 DRAFT until EPIC2 is validated and the packet is rebuilt on that exact tree. The supplied Muse handoff reports 496,883 characters and a rehashed draft. Regenerate and measure the packet after the rebase. Preserve objective 13 and the failing examples in the supplied release contract. EPIC2 has a frozen packet and uses the retroactive harness procedure below. This RFC extends release policy when adopted. It is an execution input with proposed gates, not evidence that any campaign shipped.

**Technical shape.** One graph identity across GIS, navigation, POIs and the journal. One simulation clock, named seeded random streams and separately versioned content. One mutation path per owned domain. Existing game-native client code and interfaces stay at the browser boundary. Existing Rust estate services own service contracts where recovered. Do not add a second mission engine, renderer, receipt chain, feed bus, rules engine or shadow authority. Local play works through stored or authored state when Lucidota is absent. Providers never own world transitions. Use deterministic logic for state, routing, settlement and evidence. Let inference and learned ranking supply bounded, optional presentation or suggestions.

**Order.** First secure the playable base, geometry and visual oracle. Then prove two vertical routes. Route A is Mira → Eileen → checkpoint → one RAG slip. Route B is 37/43 W Hastings → local show frontage → grounded tour stop → bounded transit or bike → one replayable local history. B can begin on recorded feeds. Keep both routes playable on the supported phone and offline. Expand districts and estate interactions on top of the same primitives. The number ranges below are work ownership boundaries and stable acceptance identifiers.

## Owned RFC points 161-180 (verbatim from packet)

## 161–180 · District depth, original development and open exploration

161. **Recover original SkidZ.** Trace Godot-era controls, eight-way combat, three-hit timing, church phones and waves to actual files/builds. Preserve original decisions with provenance and map recovered hooks to native browser equivalents.
162. **Optional arcade rooms.** Place short original 2.5D fights and skill dares with clear hazards, exit rules and a noncombat return to free roam. Verify enemy telegraphs on small screens.
163. **Waterfront.** Find rail-to-quay paths, a credible dock approach and timetable affordance. As a normal player, enter, board or receive a typed refusal, and find a return route.
164. **Lonsdale.** Treat the far bank as a real destination with landing, itinerary and off-ramps. Ship only with reciprocal bounds and a pinned arrival/return oracle.
165. **Rail yard.** Restore safe viewing edges, optional vendor encounter, schedule and normal re-entry; prove movement of a rail consist with stable IDs and an independent frame pair.
166. **Sewers.** Use fictionalised underground topology with distinct levels, grate affordances and exit reliability. Add an authored dweller, an acoustic cue and one secret connected to the surface.
167. **Bathhouse and shelter.** Build a readable entrance, consent-aware social interactions, opening hours and a recovery affordance. Preserve coherent state when the player returns to the street.
168. **Gastown and the bridge.** Recover both sides of the gate, the Travel Desk lead and the paper trail. A player can map the threshold, retry under a valid fixture and return from the destination.
169. **Chinatown near gates.** Make the Millennium Gate, print shop and restaurant pins visually and functionally distinct. Player can do one street errand, read one sourced local record and get past intentional barriers.
170. **Main and Carnegie as crossing.** Keep fragile ecosystem of benches, mall-like HUD risks, factions and merchants readable. Eileen, Eli and Dusty resolve as different targets at their measured approaches.
171. **Far-east district.** Grow toward verified anchors only after a walkable connection, source inventory and return test. Add one dynamic venue cue, one local routine and one recovery affordance to the new district.
172. **The gardens.** Use the observed landscaped frontage as a regression fixture while its exact identity is resolved. Walk paths, feel curbs, sit at a usable bench and find one history fragment without pretending the artwork’s identity is confirmed.
173. **Free-roam surprises.** Include clues across wall art, regulars, lockers, night hours and seasonal print. A player following one weird sound or cat route can find something without opening the quest log.
174. **Pin density budget.** Allocate landmarks, people, recovery and curiosity to each active block. Document intentionally quiet blocks and contrast with event egress; verify the route never turns into a contiguous stretch of lies about doors.
175. **Time variations.** Give each proven new district at least an off-hour, crowd surge and quiet-state traversal. Capture open/closed differences and verify presence follows simulation rules.
176. **Min-max brackets.** Run three ordinary circuit styles, fast cash, nightlife and stripped-down survival. Report time, cost, misses and the moves that dominate or break intended pacing.
177. **Glitches as cases.** Log repeat bonus, collision trap, false action, blocked branch, menu stack and sign overlap by build and reproduction. Preserve intentional sequence breaks as documented speedrun rules.
178. **Three-playstyle audit.** Walk as a visitor, a local with prior knowledge and a newcomer with no route hints. Compare who sees each entrance, which clue is missed and what restoration/save errors recur.
179. **Whole-cabinet table.** Catalogue queues, menus, jobs, economy, publishing, transit, exploration and named systems with Proven/Unknown/Disproven, test evidence and owner. Distinguish recovered design from current deployment.
180. **Return trip.** Every promoted new district must provide a normal way to get back, resupply, save and read what happened there. Start and close each route receipt from the supported player controls.

## Pinned source inventory (sha256, base gonzo-twin @ release-v16)

- client/js/systems/travel.js — 6584 bytes — sha256 31d4392e1c5163ef15d9f6459ac0638f81e76059a2e4ca5d93699c1b706a7004
- client/js/landmarks.js — 3163 bytes — sha256 573844c8b45cd781e3d288af44825291db49c3cd5bc64930135ae9ffeb93cc6c
- client/js/systems/waterfront.js — 13291 bytes — sha256 09b8fccf4e1adfbc12f942778d52c41e09b685881069f0fc4451f928237cd98c
- client/js/systems/lonsdale.js — 7345 bytes — sha256 5feb9cef896ca05b2d7ce385d96a8fc9bdb16e297f77960440b1fdb1bb1f9a20
- client/js/map.js — 70325 bytes — sha256 e8f141bdf8e311b2c53d5ab8e44737238211f930900a34120fb7a7a795f48c86 EPIC2 EPIC3

## Source excerpts (pinned base; files not excerpted are inventoried above — read them at the pinned base and verify hashes before claiming)

### client/js/systems/travel.js — sha256 31d4392e1c5163ef15d9f6459ac0638f81e76059a2e4ca5d93699c1b706a7004

````
// WO-402 — TRAVEL CLIENT (spec 8.2, dev plan WO-402).
// The player's side of federation: ask home for an
// attestation, carry it abroad, arrive. Store-shaped
// (the WO-202/302 pattern): signed Noter envelopes for
// the acts, plain reads for the views, NO queue — a
// travel document is a statement about a moment, and
// queueing one for later settlement would misdate the
// folds it carries. An act that cannot reach its block
// reports 'offline' and the player simply stays home.
//
// The client talks to two blocks (home for the
// attestation, the destination for the arrival), so
// transports are per-endpoint and the travel-stream
// counts are tracked per endpoint: each block keeps its
// own count of your travel acts with it.

import { saveSlot, loadSlot } from './save.js';
import { defaultStorage } from '../replay.js';
import { createNoterSigner, fetchTransport } from './sync.js';
import { FEDERATION_DIALS } from './federation.js';

const TRAVEL_STATE_KEY = 'skidz.travel-state.v1';

export function createTravelClient({
  identity,
  transportFor = (baseUrl) => fetchTransport(baseUrl),
  storage = defaultStorage(),
  now = Date.now,
}) {
  const signer = createNoterSigner(identity);
  const accountId = identity.accountId;
  const streamKey = `${accountId}:travel`;

  const freshState = () => ({ counts: {} });
  let state = (() => {
    const loaded = loadSlot(storage, TRAVEL_STATE_KEY);
    return loaded && loaded.data && typeof loaded.data === 'object'
      ? { ...freshState(), ...loaded.data }
      : freshState();
  })();
  if (!state.counts || typeof state.counts !== 'object') state.counts = {};
  function persist() { saveSlot(storage, TRAVEL_STATE_KEY, state); }
  const countFor = (baseUrl) => state.counts[baseUrl] || 0;

  async function resyncCount(baseUrl) {
    let res;
    try {
      res = await transportFor(baseUrl)(
        `/v1/federation/stream?account=${encodeURIComponent(accountId)}`, { method: 'GET' },
      );
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && Number.isSafeInteger(res.body.travelCount)) {
      state.counts[baseUrl] = res.body.travelCount;
      persist();
      return { ok: true, travelCount: state.counts[baseUrl] };
    }
    return { ok: false, code: (res.body && res.body.code) || 'resync-failed', status: res.status };
  }

  // Ask the home block to attest. The envelope rides the
  // travel stream on HOME (its count is home's to keep).
  async function attest(homeBaseUrl, destBlock = '*') {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const envelope = await signer.sign({
        kind: 'travel-attest', streamKey,
        position: countFor(homeBaseUrl) + 1,
        content: { destBlock }, now: now(),
      });
      let res;
      try {
        res = await transportFor(homeBaseUrl)('/v1/federation/attest', {
          method: 'POST', body: envelope,
        });
      } catch {
        return { ok: false, code: 'offline' };
      }
      if (res.body && Number.isSafeInteger(res.body.travelCount)) {
        state.counts[homeBaseUrl] = res.body.travelCount;
        persist();
      }
      if (res.status === 200 && res.body && res.body.ok) {
        return { ok: true, attestation: res.body.attestation };
      }
      if (res.status === 409 && res.body && res.body.code === 'version-vector-gap' && attempt === 0) {
        const resynced = await resyncCount(homeBaseUrl);
        if (resynced.ok) continue;
      }
      return {
        ok: false, code: (res.body && res.body.code) || 'request-failed',
        status: res.status, body: res.body,
      };
    }
    return { ok: false, code: 'version-vector-gap' };
  }

  // Carry the attestation to its destination and arrive.
  // The arrival envelope is signed by the player (proof
  // of the key the attestation names); the pair travel
  // together in one body.
  async function arrive(destBaseUrl, attestation) {
    const arrival = await signer.sign({
      kind: 'travel-arrive', streamKey,
      position: countFor(destBaseUrl) + 1,
      content: { attestationId: attestation.content.attestationId },
      now: now(),
    });
    let res;
    try {
      res = await transportFor(destBaseUrl)('/v1/federation/arrive', {
        method: 'POST', body: { attestation, arrival },
      });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status === 200 && res.body && res.body.ok) {
      state.counts[destBaseUrl] = countFor(destBaseUrl) + 1;
      persist();
      return {
        ok: true, already: !!res.body.already, arrival: res.body.arrival,
        standing: res.body.standing, carried: res.body.carried,
      };
    }
    return {
      ok: false, code: (res.body && res.body.code) || 'request-failed',
      status: res.status, body: res.body,
    };
  }

  async function standing(baseUrl, homeBlock) {
    const q = homeBlock ? `&home=${encodeURIComponent(homeBlock)}` : '';
    let res;
    try {
      res = await transportFor(baseUrl)(
        `/v1/federation/standing?account=${encodeURIComponent(accountId)}${q}`,
        { method: 'GET' },
      );
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, ...res.body };
  }

  async function peers(baseUrl) {
    let res;
    try {
      res = await transportFor(baseUrl)('/v1/federation/peers', { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, blockId: res.body.blockId, peers: res.body.peers };
  }

  async function block(baseUrl) {
    let res;
    try {
      res = await transportFor(baseUrl)('/v1/block', { method: 'GET' });
    } catch {
      return { ok: false, code: 'offline' };
    }
    if (res.status !== 200 || !res.body || !res.body.ok) {
      return { ok: false, code: (res.body && res.body.code) || 'fetch-failed', status: res.status };
    }
    return { ok: true, ...res.body };
  }

  function status() {
    return {
      accountId,
      counts: { ...state.counts },
      pending: 0, // by construction: this client queues nothing
      dials: { ...FEDERATION_DIALS },
    };
  }

  return { attest, arrive, standing, peers, block, resyncCount, status };
}

export default createTravelClient;

````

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

### client/js/systems/waterfront.js — sha256 09b8fccf4e1adfbc12f942778d52c41e09b685881069f0fc4451f928237cd98c

````
// The Waterfront + SeaBus (WO-2 extension; WO-7 owns the ride).
//
// The shore west of the port: Granville → Cambie along Burrard
// Inlet, Waterfront Station on its real GTFS coordinates, and
// the SeaBus crossing to Lonsdale Quay on the REAL published
// timetable — client/data/waterfront.json is extracted from the
// same TransLink static GTFS feed as WO-1's bus tables (feed
// 26SEP_20261120, cycle 2026-09-07..2027-01-03) by
// tools/build_waterfront.mjs. Nothing here is a hand list:
// departures, terminal coordinates, crossing time (12 minutes,
// every sailing in the feed) and both crossing shapes are the
// feed's own. Exception-service trips are counted in the data,
// never dealt (the WO-1 rule).
//
// PROVENANCE, per point: 'feed' = a GTFS stop/shape coordinate;
// 'estate' = already compiled in the twin (PORT_GEO / PORT_DIALS);
// 'derived' = computed from feed/estate anchors and labelled;
// UNKNOWN stays UNKNOWN — the Helijet base is in NO estate geo
// source and is therefore NOT placed (see the data's meta), and
// the true Coal Harbour shoreline curve west of the terminal is
// not in estate data either: the extension waterline runs
// through the feed-verified terminal points and joins the port
// band's waterline at Cambie, with the Granville foot held at
// the terminal's waterline latitude and marked 'derived'.
//
// Waterfront Station's Disney-castle dressing, the ride itself
// and the death at the end of it are WO-7's order — this module
// supplies the station, the track and the timetable it rides
// on, plus WO-7's message verbatim as data (WO7_DEATH_MESSAGE).
//
// NOT WIRED: map.js/main.js do not import this yet (WO-2 lane
// discipline — wiring is a later integration). Dials live in
// WATERFRONT_DIALS, stated in metres and resolved through M()
// so a rescale cannot shrink them silently (the port lesson).

import WF_DATA from '../../data/waterfront.json' with { type: 'json' };
import { DTES_DATA } from '../dtes-places.js';
import { createSeededRng } from '../sleep.js';

// --- projection (map.js's own math, from the same meta) -----------------
const PIXELS_PER_METER = DTES_DATA.meta.pixelsPerMeter;
const ORIGIN_LAT = DTES_DATA.meta.originLat;
const ORIGIN_LON = DTES_DATA.meta.originLon;
const METERS_PER_DEGREE = 111320;
const LON_SCALE = METERS_PER_DEGREE * Math.cos(ORIGIN_LAT * Math.PI / 180);

function projectLon(lon) { return (lon - ORIGIN_LON) * LON_SCALE * PIXELS_PER_METER; }
function projectLat(lat) { return (ORIGIN_LAT - lat) * METERS_PER_DEGREE * PIXELS_PER_METER; }
const M = (metres) => Math.round(metres * PIXELS_PER_METER);

export const WATERFRONT_DIALS = {
  promenadeDepthM: 25,      // walkable shore band south of the waterline
  stationApronWidthM: 110,  // the station/terminal apron, centred between the feed station point and the berths
  stationApronDepthM: 60,
  lonsdaleApronWidthM: 70,  // the far landing: a pier apron, not North Shore ground
  lonsdaleApronDepthM: 35,
  freighterLaneLat: 49.2920, // derived: the crossing shape's mid-inlet band
  tugLaneLat: 49.2905,       // derived: inside the shape's northern reach
  anchoredMin: 1, anchoredMax: 3, // dealt per date, like the port field
};

// --- the waterline ---------------------------------------------------------
// West → east, [lon, lat, provenance]. East of Cambie the port
// band (PORT_GEO, PORT_DIALS.shoreLat 49.28430) already owns the
// shore; this polyline is the extension that joins it.
export const WATERLINE = [
  [-123.12072, 49.28610, 'derived'], // Granville foot — held at the terminal waterline latitude; real curve UNKNOWN
  [-123.11421, 49.28614, 'feed'],    // between the two Waterfront SeaBus platform points
  [-123.11131, 49.28606, 'feed'],    // Waterfront SeaBus terminal (GTFS stop 8035)
  [-123.10984, 49.28430, 'estate'],  // Cambie — PORT_DIALS.shoreLat, where PORT_GEO takes over
];
const WATERLINE_PX = WATERLINE.map(([lon, lat, prov]) => ({ x: projectLon(lon), y: projectLat(lat), lon, lat, prov }));
const PORT_SHORE_Y = Math.round(projectLat(49.28430)); // PORT_DIALS.shoreLat, restated from the same meta
const EXT_WEST_X = WATERLINE_PX[0].x;
const CAMBIE_X = WATERLINE_PX[WATERLINE_PX.length - 1].x;

// The waterline's y at a world x: polyline interpolation across
// the extension; the port band's flat waterline east of Cambie;
// the extension's west end held west of Granville.
export function waterlineYAt(x) {
  if (x <= EXT_WEST_X) return WATERLINE_PX[0].y;
  for (let i = 1; i < WATERLINE_PX.length; i += 1) {
    const a = WATERLINE_PX[i - 1]; const b = WATERLINE_PX[i];
    if (x <= b.x) return a.y + (b.y - a.y) * ((x - a.x) / (b.x - a.x));
  }
  return PORT_SHORE_Y;
}

// Water is north of the waterline, from the extension's west
// edge to the world's east edge. (West of Granville and the
// North Shore mainland are outside the compiled shore — the
// Lonsdale apron below is a landing in that water, not ground.)
export function isWaterPoint(x, y) {
  return x >= EXT_WEST_X && y < waterlineYAt(x);
}

// The walkable shore: the promenade band directly south of the
// waterline, Granville → the port's own promenade (which begins
// at Cambie in PORT_GEO — same depth, continuous ground).
export function isPromenadePoint(x, y) {
  if (x < EXT_WEST_X) return false;
  const wl = waterlineYAt(x);
  return y >= wl && y <= wl + M(WATERFRONT_DIALS.promenadeDepthM);
}

// --- the terminals -----------------------------------------------------------
function terminalPx(stop) { return { ...stop, x: Math.round(projectLon(stop.lon)), y: Math.round(projectLat(stop.lat)) }; }

const WF = WF_DATA.terminals.waterfront;
const LQ = WF_DATA.terminals.lonsdale;
const wfTermMid = {
  lat: (WF.northboundDeparture.lat + WF.southboundArrival.lat) / 2,
  lon: (WF.northboundDeparture.lon + WF.southboundArrival.lon) / 2,
};
// The apron centres between the station point and the berth
// midpoint: the real building stands ~45 m south of its berths,
// and the apron has to hold both.
const wfApronMid = {
  lat: (WF.station.lat + wfTermMid.lat) / 2,
  lon: (WF.station.lon + wfTermMid.lon) / 2,
};
const lqTermMid = {
  lat: (LQ.northboundArrival.lat + LQ.southboundDeparture.lat) / 2,
  lon: (LQ.northboundArrival.lon + LQ.southboundDeparture.lon) / 2,
};

function apronAround(lat, lon, widthM, depthM) {
  const cx = projectLon(lon); const cy = projectLat(lat);
  return {
    x: Math.round(cx - M(widthM) / 2), y: Math.round(cy - M(depthM) / 2),
    width: M(widthM), height: M(depthM),
  };
}

export const WATERFRONT_STATION = {
  name: 'Waterfront Station',
  provenance: 'feed', // GTFS station stop 12034 + SeaBus platform stops 8035/8038
  station: terminalPx(WF.station),
  northboundDeparture: terminalPx(WF.northboundDeparture),
  southboundArrival: terminalPx(WF.southboundArrival),
  // The apron stands on the shore at the terminal: its north
  // half reaches over the waterline as the pier the SeaBus
  // berths at — which is why the station can stand where the
  // un-extended twin only had water.
  apron: apronAround(wfApronMid.lat, wfApronMid.lon, WATERFRONT_DIALS.stationApronWidthM, WATERFRONT_DIALS.stationApronDepthM),
  // WO-7 dresses this as the Disney castle. That is art, not
  // geography; the geography is the feed's.
  wo7Dressing: 'castle (WO-7 art order — not geography, not built here)',
};

export const LONSDALE_TERMINAL = {
  name: 'Lonsdale Quay',
  provenance: 'feed', // GTFS station stop 99958 + stops 8036/8037
  station: terminalPx(LQ.station),
  northboundArrival: terminalPx(LQ.northboundArrival),
  southboundDeparture: terminalPx(LQ.southboundDeparture),
  apron: apronAround(lqTermMid.lat, lqTermMid.lon, WATERFRONT_DIALS.lonsdaleApronWidthM, WATERFRONT_DIALS.lonsdaleApronDepthM),
  // The apron is a landing, not a neighbourhood: North Shore
  // ground is not compiled (off-map, WO-7). Everything around
  // it stays water in this module's answers.
};

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height; }

// Walkable waterfront ground this module vouches for: the
// promenade band, the station apron, the Lonsdale landing.
// A point can be walkable AND over the waterline (the pier
// aprons) — solidity for the wiring lane is: water UNLESS
// walkable here or in PORT_GEO.
export function isWalkableShore(x, y) {
  return isPromenadePoint(x, y)
    || inRect(x, y, WATERFRONT_STATION.apron)
    || inRect(x, y, LONSDALE_TERMINAL.apron);
}

// --- the SeaBus ---------------------------------------------------------------
export const SEABUS = {
  crossingMinutes: WF_DATA.crossing.minutes,
  shapeDistanceKm: WF_DATA.crossing.shapeDistanceKm,
  feedVersion: WF_DATA.meta.feedVersion,
  source: WF_DATA.meta.source,
};

// WO-7, Zack's words verbatim — the message riding the SeaBus
// off the map leaves. Data here; the killing is WO-7's wiring.
export const WO7_DEATH_MESSAGE = 'the people of north van paid them to feed you to the crabs.';

const toMin = (s) => { const [h, m, x] = s.split(':'); return (+h) * 60 + (+m) + (+x) / 60; };

// The day's departure series, minutes since midnight (feed
// times past 24:00 stay past 1440 — the feed's own convention).
export function seabusDepartures(dayType, dir) {
  const series = WF_DATA.schedule[dayType] && WF_DATA.schedule[dayType][dir];
  return series ? series.map(toMin) : [];
}

export function nextSeabus(dayType, dir, atMinutes) {
  for (const dep of seabusDepartures(dayType, dir)) {
    if (dep >= atMinutes) return { departsAt: dep, arrivesAt: dep + SEABUS.crossingMinutes };
  }
  return null;
}

// The crossing shapes as world-px polylines with arc lengths,
// for interpolation.
function shapePx(dir) {
  const pts = WF_DATA.crossing.shapes[dir].map(([lat, lon]) => ({ x: projectLon(lon), y: projectLat(lat) }));
  const cum = [0];
  for (let i = 1; i < pts.length; i += 1) {
    cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  return { pts, cum, total: cum[cum.length - 1] };
}
const SHAPES_PX = { northbound: shapePx('northbound'), southbound: shapePx('southbound') };
export function seabusShapePx(dir) { return SHAPES_PX[dir]; }

// Where a boat is: if a sailing in this direction is mid-
// crossing at atMinutes, its position interpolated along the
// feed's real shape by elapsed fraction; otherwise null (the
// boat is at a berth, which is the terminals' business).
export function seabusPosition(dayType, dir, atMinutes) {
  for (const dep of seabusDepartures(dayType, dir)) {
    const elapsed = atMinutes - dep;
    if (elapsed < 0) break;
    if (elapsed <= SEABUS.crossingMinutes) {
      const { pts, cum, total } = SHAPES_PX[dir];
      const target = (elapsed / SEABUS.crossingMinutes) * total;
      let i = 1; while (i < cum.length - 1 && cum[i] < target) i += 1;
      const seg = cum[i] - cum[i - 1] || 1;
      const f = (target - cum[i - 1]) / seg;
      return {
        x: Math.round(pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f),
        y: Math.round(pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f),
        progress: elapsed / SEABUS.crossingMinutes,
        departsAt: dep, arrivesAt: dep + SEABUS.crossingMinutes,
      };
    }
  }
  return null;
}

// --- harbour traffic ------------------------------------------------------------
// Dealt per date from a seeded bag, port doctrine: same date =
// same harbour, composition public. The SeaBus itself is NOT
// dealt here — it runs on the timetable above. What is dealt:
// anchored freighters on the mid-inlet lane and working tugs on
// theirs. Lane latitudes are DERIVED from the crossing shape's
// own northern reach (WATERFRONT_DIALS); the real anchorages'
// positions are UNKNOWN and no dealt position claims to be one.
export const HARBOUR_LANES = [
  { id: 'freighter-anchor', kind: 'anchored-freighter', lat: WATERFRONT_DIALS.freighterLaneLat, provenance: 'derived' },
  { id: 'tug-working', kind: 'tug', lat: WATERFRONT_DIALS.tugLaneLat, provenance: 'derived' },
];

export function dealHarbourTraffic(dateKey) {
  const rng = createSeededRng(`waterfront-traffic:${dateKey}`);
  const traffic = [];
  const nAnchored = WATERFRONT_DIALS.anchoredMin
    + Math.floor(rng() * (WATERFRONT_DIALS.anchoredMax - WATERFRONT_DIALS.anchoredMin + 1));
  for (let i = 0; i < nAnchored; i += 1) {
    // Along the inlet between the crossing and Clark-side water.
    const lon = -123.108 + rng() * (123.108 - 123.082);
    traffic.push({
      kind: 'anchored-freighter', lane: 'freighter-anchor',
      lat: WATERFRONT_DIALS.freighterLaneLat, lon,
      x: Math.round(projectLon(lon)), y: Math.round(projectLat(WATERFRONT_DIALS.freighterLaneLat)),
      headingDeg: Math.round(rng() * 40) - 20, // swung at anchor, roughly into the ebb
    });
  }
  const nTugs = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < nTugs; i += 1) {
    const lon = -123.115 + rng() * (123.115 - 123.080);
    traffic.push({
      kind: 'tug', lane: 'tug-working',
      lat: WATERFRONT_DIALS.tugLaneLat, lon,
      x: Math.round(projectLon(lon)), y: Math.round(projectLat(WATERFRONT_DIALS.tugLaneLat)),
      headingDeg: rng() < 0.5 ? 90 : 270, // working the lane east or west
    });
  }
  return traffic;
}

export const WATERFRONT_META = WF_DATA.meta;

````
