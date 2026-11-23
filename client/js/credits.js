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
// change. The door here aggregates the dial registries the estate
// modules already export — STAIN_DIALS, SLEEP_DIALS, BUFF_DIALS,
// TRANSIT_CONFIG, WEATHER_CONFIG — snapshots them, seals the
// posting, and re-posts on the first tick after any dial changes
// (acceptance: a new signed posting within one in-game hour).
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
  { kind: 'organelle', artifact: 'client/js/stain.js', name: 'stain', role: 'death, the locker, first hauntings (WO-010, U-014)', sha256: '6ec1ff161c88eb33ff04cab33bba5ac9362639e5a5f1c516eff31444740d4cd7' },
  { kind: 'organelle', artifact: 'client/js/replay.js', name: 'replay', role: 'hash-sealed input logs; your last 30 seconds (WO-010)', sha256: '1c35d06e6ddc9cc49aaa7cd63ddbb37c6a940e51c9c17c1ae02723d5a4a98ab7' },
  { kind: 'organelle', artifact: 'client/js/sleep.js', name: 'sleep', role: 'sleep spots, scripted diggers, the night sim (WO-009)', sha256: '90e947a41fe1125acabd0957d4b24f3b4b6e4572fb4186902f6b45d116dfdeb4' },
  { kind: 'organelle', artifact: 'client/js/buff.js', name: 'buff', role: 'the dawn buff crew and the life of pieces (U-013)', sha256: 'aa20426491341ffece70b172559f8909994d830d1c2f2ecc2f72fd0d6a0e31fc' },
  { kind: 'organelle', artifact: 'client/js/transit.js', name: 'transit', role: 'live TransLink GTFS-RT off the estate repeater (U-010)', sha256: '35baf27b887b42a4e0a499b67d6c0ab48512bf5ecb8f6475454c5aa940998f5d' },
  { kind: 'organelle', artifact: 'client/js/weather.js', name: 'weather', role: 'real Vancouver weather and the world clock (WO-004)', sha256: 'ae384ae4bb91ab039f246c0ad42dc3419b048224588d99a4624c2a6f4ab15e57' },
  { kind: 'organelle', artifact: 'client/js/jobs.js', name: 'jobs', role: 'trike shifts, depot runs, the errand board (WO-007)', sha256: 'c6db5d8d2146027fd8fd30a097ae69822156087b0ec47e6fedfd989d5f430a11' },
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

// The registries the estate modules already export — the door
// aggregates, it does not originate (doctrine: no presets, the
// dials live with their systems).
export const DIAL_REGISTRIES = {
  stain: STAIN_DIALS,
  sleep: SLEEP_DIALS,
  buff: BUFF_DIALS,
  transit: TRANSIT_CONFIG,
  weather: WEATHER_CONFIG,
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
