// credits.js — U-017 CREDITS ALLEY + DIALS DOOR (brainstorm
// U-015, ideas #47 + #48; queue-renumbered U-017).
//
// #48 THE CREDITS ARE A WALKABLE HALLWAY: the credits render as a
// Gastown alley whose walls carry every contributor, every
// organelle with its proof-ledger manifest hash, and every data
// source with its licence — and at the end, a door back to Main &
// Hastings. The pigeon waits at the door. This module is the
// alley's data model: the wall, its verification against the
// proof-ledger manifest, and the walkable layout (panels down two
// walls, four minutes end to end at walking pace, §3.4).
//
// #47 BLOCK ZERO PRINTS ITS DIALS: the flagship's operator dials
// are posted, signed, on the RAG office door, re-signed on every
// change. The door here aggregates EVERY dial registry the client
// exports (docs/DIAL-SHEET.md is the index; the WO-X01/DIALS2
// audits' door gap — 11 registries in Addendum v2, plus
// MAP_RENDER_DIALS and STORE_DIALS in Addendum v3 — was closed
// in Wave 14, receipts/CREDITS-DOOR-laneC.md), snapshots them,
// seals the posting, and re-posts on the first tick after any
// dial changes (acceptance: a new signed posting within one
// in-game hour).
//
// The posting seal is the estate's FNV-1a chain (the replay.js
// pattern). PRODUCTION SWAP POINT: when the RAG office door is
// wired to the proof-ledger, the seal is replaced by a wsign
// Ed25519 signature over the same canonical snapshot — the posting
// shape does not change.
//
// Gates: G1 no invariant touched (offline data model). G2 zero
// polling — the door is tick-driven by the host clock. G3 every
// number below is a dial. G4 manual section drafted in
// receipts/U-017-laneC.md.

import { STAIN_DIALS } from './stain.js';
import { SLEEP_DIALS } from './sleep.js';
import { BUFF_DIALS } from './buff.js';
import { TRANSIT_CONFIG } from './transit.js';
import { WEATHER_CONFIG } from './weather.js';
import { SURVIVAL_DIALS } from './survival.js';
import { REPLAY_DIALS } from './replay.js';
import { JOBS_DIALS } from './jobs.js';
import { BOOKS_DIALS } from './rag.js';
import { DEPOT_DIALS } from './depot.js';
import { DAWN_DIALS } from './dawn.js';
import { NPC_EXCHANGE_DIALS } from './npc-exchange.js';
import { ENCOUNTER_DIALS } from './minigames.js';
import { CONFIG } from './config.js';
import { BUS_TUNING, SKYTRAIN_TUNING } from './minigames-extra.js';
import { A11Y_DIALS, ZONE_UI_DIALS, DIALOGUE_UI_DIALS, DISPLAY_TEXT_DIALS } from './ui.js';
import { MERCH_ZONE_DIALS, MERCH_DIALS } from './v1-merch.js';
import { CAR_TUNING } from './v1-entities.js';
import { INPUT_DIALS } from './input.js';
import { Dials } from './systems/dials.js';
import { DAY_DIALS } from './systems/day.js';
import { SYNC_DIALS } from './systems/sync.js';
import { NOTE_DIALS } from './systems/notes-grammar.js';
import { PRESS_DIALS } from './systems/papers.js';
import { WALL_DIALS } from './systems/walls.js';
import { COGNITION_DIALS } from './systems/cognition.js';
import { NPC_SPAWN_DIALS, NPC_ROUTINE_DIALS, NPC_WEATHER_DIALS, BAR_CROWD_DIALS, STREET_LIFE_DIALS } from './npc.js';
import { STREETLIFE_DIALS } from './systems/streetlife.js';
import { ZONE_STATUS_DIALS } from './v1-corners.js';
import { MAP_RENDER_DIALS, LABEL_DIALS } from './map.js';
import { START_SCREEN_DIALS } from './start-screen.js';
import { STORE_DIALS } from './systems/store-catalog.js';
import { EPISODE_DIALS } from './systems/episodes.js';
import { ZONE_DIALS } from './systems/zone-net.js';
import { PARTY_DIALS } from './systems/party.js';
import { FEDERATION_DIALS } from './systems/federation.js';
import { WITNESS_DIALS } from './systems/witness.js';
import { STEALTH_DIALS } from './systems/stealth.js';
import { DEALING_DIALS } from './systems/dealing.js';
import { HEAT_DIALS } from './systems/trust.js';
import { QUEST_DIALS } from './systems/quests.js';
import { LIGHTING_DIALS } from './ui.js';
import { PORT_DIALS } from './systems/port.js';
import { BATHHOUSE_DIALS } from './systems/bathhouse.js';
import { GENDER_DIALS } from './systems/gender.js';
import { LONSDALE_DIALS } from './systems/lonsdale.js';
import { SEWER_DIALS } from './systems/sewers.js';
import { TEAMJERKS_DIALS } from './systems/teamjerks.js';
import { TRAIN_DIALS } from './systems/trainyards.js';
import { WASHROOM_DIALS } from './systems/washrooms.js';
import { WATERFRONT_DIALS } from './systems/waterfront.js';
import { PIGS_DIALS } from './systems/pigs.js';
import { DIAL_DIALS } from './systems/dial.js';
import { FURNITURE_DIALS } from './systems/furniture.js';
import { SPRITEGEN_DIALS } from './systems/spritegen.js';
import { CITY_RECORD_DIALS } from './systems/cityrecords.js';
import { PERCY_WIRE_DIALS } from './systems/percyphon-wire.js';
import { CAST_DIALS } from './systems/night-bus-cast.js';
import { NIGHT_BUS_PEOPLE_DIALS } from './systems/night-bus-people.js';
import { NIGHT_BUS_DIALS } from './systems/night-bus-roster.js';
import { VISIT_CONFIG } from './systems/night-bus-visit.js';
import { NIGHT_BUS_WEATHER_DIALS } from './systems/night-bus-weather.js';

// ---------------------------------------------------------------- dials

export const CREDITS_DIALS = {
  walkMetersPerSec: 1.389,   // §3.4 walk, 5 km/h
  creditsWalkMinutes: 4,     // #48: walking the alley takes 4 minutes
  dialRepostWindowMin: 60,   // #47 acceptance: repost within 1 in-game hour
};

// ------------------------------------------------------------- the wall
// Organelle hashes are the proof-ledger manifest sha256 of each
// module as signed (verified against the manifest + the files on
// disk in tools/credits_test.mjs — if a module changes, its wall
// panel must be re-cut with the new manifest hash, and the test
// says so).

export const CREDITS_WALL = [
  // contributors
  { kind: 'contributor', name: 'Zack Cameron', role: 'principal — design, direction, and the block itself' },
  { kind: 'contributor', name: 'Luci (Muse)', role: 'technical direction, factory coordination, integration' },
  { kind: 'contributor', name: 'Kimi', role: 'the jam build and the east-van production baseline' },
  { kind: 'contributor', name: 'The factory lanes (A · B · C · D)', role: 'builders of record, one receipt per unit' },
  // organelles — the estate, running the game (RFC-002)
  { kind: 'organelle', artifact: 'client/js/stain.js', name: 'stain', role: 'death, the locker, first hauntings (WO-010, U-014)', sha256: 'f99418b969ffe8f0a7f8df50da3545a79522ae71fcd4b35cca39a1e29d4cd0a0' },
  { kind: 'organelle', artifact: 'client/js/replay.js', name: 'replay', role: 'hash-sealed input logs; your last 30 seconds (WO-010)', sha256: '1c35d06e6ddc9cc49aaa7cd63ddbb37c6a940e51c9c17c1ae02723d5a4a98ab7' },
  { kind: 'organelle', artifact: 'client/js/sleep.js', name: 'sleep', role: 'sleep spots, scripted diggers, the night sim (WO-009)', sha256: '854286ad6620a8e83ed7e9e2b467cea3d7056c4f5baf0a3e992b0a0951ab54fa' },
  { kind: 'organelle', artifact: 'client/js/buff.js', name: 'buff', role: 'the dawn buff crew and the life of pieces (U-013)', sha256: 'a840631951b4f2ba93116703b91a13d46b4031f6ccee777bbf0ad5d4eaa5be9e' },
  { kind: 'organelle', artifact: 'client/js/transit.js', name: 'transit', role: 'live TransLink GTFS-RT off the estate repeater (U-010); WO-1: deals the real GTFS timetable (bus-timetable.js)', sha256: 'c0a524e6be365bcda838648514f66457b2675ab056950fa4bf1c8d01b886bbb3' },
  { kind: 'organelle', artifact: 'client/js/weather.js', name: 'weather', role: 'real Vancouver weather and the world clock (WO-004)', sha256: '7da87729e48543b4f2c885b4f727dab11dbcbb5d5e18e323d312d9cf90ea4fbb' },
  { kind: 'organelle', artifact: 'client/js/jobs.js', name: 'jobs', role: 'the full job system: errands, depot, trike, paper routes, commissions, crew jobs (WO-007 + Closure A)', sha256: '0a12c560d5ef6907616ddd40995a88ae300c8da2b4a532132880ced461eb7581' },
  // data sources, with their licences
  { kind: 'data', name: 'OpenStreetMap — DTES core extract', role: 'the twin itself: 2,157 buildings, 2,490 roads (U-001)', licence: 'ODbL — © OpenStreetMap contributors; provenance in data/PROVENANCE.md' },
  { kind: 'data', name: 'TransLink GTFS-RT', role: 'the buses and trains, live (via the estate translink-repeater)', licence: 'Open data — served through the estate repeater' },
  { kind: 'data', name: 'Open-Meteo', role: 'the rain is real rain (WO-004)', licence: 'Open data — weather client in client/js/weather.js' },
  // the fixture
  { kind: 'fixture', name: 'The Pigeon', role: 'waits at the door' },
];

// Verify every organelle panel against the proof-ledger manifest
// (brainstorm acceptance: every hash on the wall verifies against
// the manifest). manifestEntries: parsed manifest.jsonl records,
// in file order. A panel verifies when its sha256 equals the
// LATEST manifest record for its artifact — an older signature
// over older code does not verify the wall.
export function verifyCreditsWall(wall = CREDITS_WALL, manifestEntries = []) {
  const latest = new Map();
  for (const entry of manifestEntries) {
    if (entry && entry.artifact && entry.sha256) latest.set(entry.artifact, entry.sha256);
  }
  const results = wall.map((entry) => {
    if (entry.kind !== 'organelle') return { name: entry.name, kind: entry.kind, verified: null };
    const manifestHash = latest.get(entry.artifact) || null;
    return {
      name: entry.name, kind: entry.kind, artifact: entry.artifact,
      wallHash: entry.sha256, manifestHash,
      verified: manifestHash !== null && manifestHash === entry.sha256,
    };
  });
  return { ok: results.every((r) => r.verified !== false), results };
}

// ------------------------------------------------------------ the alley

// The walkable layout: panels alternate down the two walls of a
// Gastown alley, spaced along its length; the door back to Main &
// Hastings is the last panel, and the pigeon is on it.
export function buildCreditsAlley(wall = CREDITS_WALL, dials = CREDITS_DIALS) {
  const lengthM = dials.creditsWalkMinutes * 60 * dials.walkMetersPerSec;
  const panels = wall.map((entry, i) => ({
    index: i,
    side: i % 2 === 0 ? 'left' : 'right',
    atM: Math.round(((i + 0.5) * (lengthM / (wall.length + 1))) * 10) / 10,
    entry,
  }));
  panels.push({
    index: wall.length, side: 'end', atM: Math.round(lengthM * 10) / 10,
    entry: { kind: 'door', name: 'Main & Hastings', role: 'the way back', fixture: 'the pigeon waits at the door' },
  });
  return { panels, lengthM: Math.round(lengthM * 10) / 10, walkMinutes: dials.creditsWalkMinutes };
}

// One panel's wall text, as lines a renderer can paint verbatim.
export function panelText(entry) {
  const lines = [entry.name, entry.role];
  if (entry.kind === 'organelle') lines.push(`sha256 ${entry.sha256.slice(0, 16)}…`);
  if (entry.licence) lines.push(entry.licence);
  return lines;
}

// ---------------------------------------------------------- dials door

// Every registry the client exports — the door aggregates, it
// does not originate (doctrine: no presets, the dials live with
// their systems). docs/DIAL-SHEET.md is the human index of the
// same set; if a module grows a registry, it joins the door.
export const DIAL_REGISTRIES = {
  stain: STAIN_DIALS,
  sleep: SLEEP_DIALS,
  buff: BUFF_DIALS,
  transit: TRANSIT_CONFIG,
  weather: WEATHER_CONFIG,
  survival: SURVIVAL_DIALS,
  replay: REPLAY_DIALS,
  jobs: JOBS_DIALS,
  credits: CREDITS_DIALS,
  books: BOOKS_DIALS,
  depot: DEPOT_DIALS,
  dawn: DAWN_DIALS,
  npcExchange: NPC_EXCHANGE_DIALS,
  encounters: ENCOUNTER_DIALS,
  zoneUi: ZONE_UI_DIALS,
  dialogueUi: DIALOGUE_UI_DIALS,
  displayText: DISPLAY_TEXT_DIALS,
  merchZones: MERCH_ZONE_DIALS,
  merch: MERCH_DIALS,
  // The Addendum v2 + v3 door gap, closed (Lane C, Wave 14):
  // every registry the WO-X01/DIALS2 audits found unreachable
  // through the door, wired under the keys the sheet proposed.
  day: DAY_DIALS,
  sync: SYNC_DIALS,
  notes: NOTE_DIALS,
  press: PRESS_DIALS,
  walls: WALL_DIALS,
  cognition: COGNITION_DIALS,
  npcSpawn: NPC_SPAWN_DIALS,
  npcRoutines: NPC_ROUTINE_DIALS,
  npcWeather: NPC_WEATHER_DIALS,
  barCrowd: BAR_CROWD_DIALS,
  zoneStatus: ZONE_STATUS_DIALS,
  mapRender: MAP_RENDER_DIALS,
  store: STORE_DIALS,
  // Wave 15 door follow-through: EPISODE_DIALS was named as
  // the door's last gap registry in Wave 14 (its module was
  // then Lane B's uncommitted WO-203 work); episodes.js has
  // since committed (cc2b1b1), so the door wires it under
  // the proposed key.
  episodes: EPISODE_DIALS,
  // Wave 16 door closure: ZONE_DIALS (systems/zone-net.js,
  // WO-301) was the door's last missing registry, named in
  // receipts/DOOR2-laneC.md while the module was uncommitted
  // Lane B work; zone-net.js has since committed (6d198a7),
  // so the door wires it under the proposed key and the
  // door's missing list is EMPTY.
  zoneNet: ZONE_DIALS,
  // Wave 17 door follow-through: PARTY_DIALS (systems/party.js,
  // WO-302) was named the door's one missing registry in Lane
  // A's DIALS4 receipt while the module was uncommitted Lane B
  // work; party.js has since committed (d4d6ab0), so the door
  // wires it under the proposed key and the missing list is
  // EMPTY again.
  party: PARTY_DIALS,
  // Wave 20 door follow-through: FEDERATION_DIALS
  // (systems/federation.js, WO-402) was named the
  // door's one missing registry in Lane A's DIALS5
  // receipt while the module was uncommitted Lane B
  // work; federation.js has since committed
  // (0d1daad), so the door wires it under the
  // proposed key and the missing list is EMPTY again.
  federation: FEDERATION_DIALS,
  // Closure Lane G door wiring: WITNESS_DIALS +
  // STEALTH_DIALS (systems/witness.js, systems/stealth.js)
  // arrive doored by their creating unit under the keys
  // witness / stealth, the U-045 precedent — the missing
  // list stays EMPTY.
  witness: WITNESS_DIALS,
  stealth: STEALTH_DIALS,
  // S6b DIALS8 door closure: the closure wave's four
  // undoored registries (named by MANIFEST REFRESH 5) —
  // DEALING_DIALS (Closure B), HEAT_DIALS (Closure G's
  // trust/heat), LIGHTING_DIALS (Closure F's U-088 night
  // lighting, WO-F1's sheeting item), QUEST_DIALS
  // (Closure A) — wired by identity under the keys
  // dealing / heat / lighting / quests. The missing
  // list is EMPTY again.
  dealing: DEALING_DIALS,
  heat: HEAT_DIALS,
  lighting: LIGHTING_DIALS,
  quests: QUEST_DIALS,
  // WO-5 door wiring: PORT_DIALS (systems/port.js — the
  // port set piece: shore bands, the pile field, the cranes,
  // the sleep hazard bag) arrives doored by its creating
  // unit under the key port, the U-045 precedent — the
  // missing list stays EMPTY.
  port: PORT_DIALS,
  // WO-10 door wiring: STREET_LIFE_DIALS (npc.js — the
  // corners'/conga's prices, counts, spacing) and
  // STREETLIFE_DIALS (systems/streetlife.js — the ambient
  // event bags, durations, fall/respond numbers) arrive
  // doored by their creating unit under the keys
  // streetLife / streetlife, the U-045 precedent — the
  // missing list stays EMPTY.
  streetLife: STREET_LIFE_DIALS,
  streetlife: STREETLIFE_DIALS,
  // v13 integration door wiring: LABEL_DIALS (map.js — the
  // floating-label distance dials, LIVE-DEFECTS 2026-11-23)
  // and START_SCREEN_DIALS (start-screen.js — Machine 001's
  // start screen, WO-START) landed in the tree undoored;
  // wired here under the keys label / startScreen, the
  // U-045 precedent — the missing list stays EMPTY.
  label: LABEL_DIALS,
  startScreen: START_SCREEN_DIALS,
  // Wave B/C door closure (receipts/DIAL-SHEET-BACKLOG.md):
  // the eight registries the Wave B/C systems landed in the
  // tree undoored — BATHHOUSE_DIALS (WO-13b), GENDER_DIALS
  // (WO-12), LONSDALE_DIALS (WO-7), SEWER_DIALS (WO-14),
  // TEAMJERKS_DIALS (WO-13), TRAIN_DIALS (WO-6),
  // WASHROOM_DIALS (WO-15), WATERFRONT_DIALS (WO-2) — wired
  // by identity under their module keys, the U-045
  // precedent — the missing list stays EMPTY.
  bathhouse: BATHHOUSE_DIALS,
  gender: GENDER_DIALS,
  lonsdale: LONSDALE_DIALS,
  sewers: SEWER_DIALS,
  teamjerks: TEAMJERKS_DIALS,
  trainyards: TRAIN_DIALS,
  washrooms: WASHROOM_DIALS,
  waterfront: WATERFRONT_DIALS,
  // Sheet-the-four door closure (receipts/SHEET-THE-FOUR.md):
  // the four systems Addendum v15 named as non-registries —
  // PIGS_DIALS (Wave B pigs), DIAL_DIALS (WO-19),
  // FURNITURE_DIALS (WO-16), SPRITEGEN_DIALS (WO-11) — grew
  // exported registry consts holding their existing values
  // by reference in the REGISTRY-EXPORTS pass
  // (receipts/REGISTRY-EXPORTS.md) and are wired here by
  // identity under their module keys, the U-045 precedent —
  // the missing list stays EMPTY.
  pigs: PIGS_DIALS,
  dial: DIAL_DIALS,
  furniture: FURNITURE_DIALS,
  spritegen: SPRITEGEN_DIALS,
  // Same pass, fifth name: CITY_RECORD_DIALS
  // (systems/cityrecords.js, RFC-004 001-020) landed
  // mid-pass (425d7d1) unsheeted and undoored; the bell
  // named it in this pass's own runs, so the pass closes
  // it too — wired by identity under its module key, the
  // U-045 precedent — the missing list stays EMPTY.
  cityRecords: CITY_RECORD_DIALS,
  // PERCY_WIRE_DIALS (systems/percyphon-wire.js) committed with the
  // percy-wire block and reached the tree unsheeted and undoored — the
  // bell named it on 2026-12-06. Sheeted + doored by this pass under its
  // module key, the U-045 precedent, so the gap list stays EMPTY
  // (receipts/DIAL-SHEET-PERCY-WIRE-2026-12-06.md, Addendum v18).
  percyWire: PERCY_WIRE_DIALS,
  nightBusCast: CAST_DIALS,
  nightBusPeople: NIGHT_BUS_PEOPLE_DIALS,
  nightBusRoster: NIGHT_BUS_DIALS,
  nightBusVisit: VISIT_CONFIG,
  nightBusWeather: NIGHT_BUS_WEATHER_DIALS,
  config: CONFIG,
  bus: BUS_TUNING,
  car: CAR_TUNING,
  skytrain: SKYTRAIN_TUNING,
  a11y: A11Y_DIALS,
  input: INPUT_DIALS,
  // systems/dials.js exports an accessor (get/set/reset over a
  // live sheet), not a plain object — the getter keeps the door
  // reading the live sheet at snapshot time, resets included.
  get systems() { return Dials.get(); },
};

// Canonical JSON: object keys sorted recursively, so two snapshots
// of the same dials seal identically regardless of key order.
export function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

// FNV-1a 32-bit chain — the estate seal pattern (replay.js). See
// the header for the production swap point.
export function sealText(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function snapshotDials(registries = DIAL_REGISTRIES) {
  const snap = {};
  for (const [name, registry] of Object.entries(registries)) {
    snap[name] = JSON.parse(canonical(registry));
  }
  return snap;
}

// The RAG office door. post() nails the current dials to the door,
// sealed. tick(gameMinutes) is called by the host clock: it posts
// the initial posting if the door is bare, and re-posts on the
// first tick after any dial in any registry changes — which, on
// any at-least-hourly tick, lands a new signed posting within one
// in-game hour of the change (CREDITS_DIALS.dialRepostWindowMin).
export function createDialsDoor(options = {}) {
  const registries = options.registries || DIAL_REGISTRIES;
  const postings = [];

  function post(atGameMin, reason) {
    const dials = snapshotDials(registries);
    const posting = {
      seq: postings.length + 1,
      atGameMin,
      reason,
      dials,
      seal: sealText(`${canonical(dials)}|${postings.length + 1}`),
    };
    postings.push(posting);
    return posting;
  }

  function tick(atGameMin) {
    if (!postings.length) return post(atGameMin, 'initial');
    const current = canonical(snapshotDials(registries));
    if (current !== canonical(postings[postings.length - 1].dials)) {
      return post(atGameMin, 'dial-change');
    }
    return null;
  }

  return {
    post, tick,
    current: () => postings[postings.length - 1] || null,
    history: () => [...postings],
  };
}

// Verify a posting's seal against its own snapshot (a re-cut or
// tampered posting fails).
export function verifyPosting(posting) {
  return !!posting && posting.seal === sealText(`${canonical(posting.dials)}|${posting.seq}`);
}
