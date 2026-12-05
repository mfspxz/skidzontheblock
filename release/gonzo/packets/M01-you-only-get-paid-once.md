# GONZO M01 — You only get paid once

Lane: M01
Points: 001-020
Primary boundary: Save/action/checkpoint, opening route
Depends on: Pinned base and agreed event/receipt schemas
Pinned base: release-v16 @ 5ac0727b3ee553fc684ddca1abfe0c7e6c448cfd
Full packet: release/gonzo/GONZO-TWIN-PACKET.md sha256 f3096c318ecac06bdcba9f09443b4b0d411db59452289d1f05311ddf78e9076f
Status: PROVISIONAL — EPIC2 is not validated. This lane runs against the pinned base and labelled fixtures only; its output is a patch + lane manifest for later rebase onto the validated EPIC2 tree. It is NOT release integration.

## Collision register (parent staging note)
Overlaps earlier frozen epics: client/js/main.js (EPIC2); client/js/jobs.js (EPIC2/EPIC3); client/js/player.js (EPIC2); client/js/v1.js (EPIC2). No live-tree edits are authorized from this lane's output until EPIC2 validates and the packet is rebuilt on that tree (packet §Release closure). EPIC3 remains DRAFT behind EPIC2.

## Hard constraints (estate)
Chromium 83 only (no String.prototype.replaceAll or other post-83 APIs in the boot path), vanilla JS, additive save schema only, service-worker version discipline, ORACLE-GATE criteria for any visual claim (movement = tracked NPC IDs in world coordinates). Output the applicable unified patch plus the machine-readable lane manifest the shared prompt requires. If you cannot produce a patch, return the typed blocker per point.

## Exact shared prompt (verbatim from packet)

You are a SkidZ on the Block implementation lane on the pinned base named in INPUTS. Your lane body defines the entire implementation scope. Read the actual code and audit evidence. Locate normal player entry points and callers. Find earlier estate implementations with specific relevant behavior before writing new code. Reuse canonical modules and verified predecessors, with source/hash/behavior citations. Verify the observed bug or explain what evidence is missing. Write a short plan, implement inside your owned boundary, build, run the native checks, dogfood with ordinary player inputs where available, audit the results, fix material failures and rerun. Deliver changes and executable evidence, not a proposal.

Use the shared contracts and local-first execution. All side effects must have a stable action ID and survive retries. Work with supported old saves, offline state and admitted input ranges. Use dated public sources, synthetic people and staged access for authority or payments. No unsupported live claims. Attach evidence to each point you claim. Keep untouched point IDs visible with blockers or deferred scope. A fixture can meet a fixture gate only. Do not use a teleport, inferred map coverage, generated screenshot or model assertion as gameplay proof.

Output the applicable patch or commit IDs, scope and changed paths, migrations, native commands with results, normal-control reproduction, point verdicts, assumptions and unknowns, and a rollback path. Include a machine-readable lane manifest with fields lane, base, commit_or_patch_sha256, paths, adds_contracts, consumes_contracts, points, commands, receipts, expected_captures, blockers, rollback. For each applicable capture state conditions, expected visible evidence and what would fail; name captures that are outside the lane. Completion requires independent acceptance with the exact artifact. If context is missing, make the smallest supported change and retain a typed blocker, source and next recoverable step for each point you cannot prove.

INPUTS follow. Check that their base and hashes match before making a claim.

## Lane body — Prompt 01 (verbatim from packet)

M01 owns points 001–020. Scope the implementation to the opening neighborhood and the supported checkpoint format. Recover the official soup objective, inventory, transactions, save service and context-action resolution. Reproduce the two-bowl $47 case and restart after the $65 mission/trade case. Carry one coherent checkpoint across refresh. Preserve consumption, Marty’s investment and one-shot digs, and give repeat trade a distinct disclosed price or omit it if no verified contract exists. Patch the existing mission engine. Reconcile current and migrated saves, crash during commit, duplicate input and browser reload. Make one clearly signposted Mira-to-Eileen walk using the current map adapter. Exercise Dusty’s choice under traffic and align actual J/Journal behavior with the manual where this lane owns input. Produce action/receipt fixtures for M04 and M08. Record which recovered secret hooks are reachable only by later lanes. Stop when the ordinary play path and idempotent save/reward tests pass or have a typed dependency blocker.

## The contract (verbatim from packet)

### The contract

SkidZ distributes the estate through play. The cabinet is the arcade, the street is the press, and the block is the directory. Keep RFC-001’s game-first, offline-print-run, signed-publication and local-first rules. No crypto on storefront surfaces. Zack owns THE CUTE CITY RAG. Everybody else can publish beside it through their own paper, newspaper box, wall, building or street. Product credits are earned by a player-verifiable effect backed by a capability and receipt. Preserve the original arcade appetite for readable dares, secrets and fast runs and develop an original Vancouver vocabulary of venues, housing, weather and grudges.

**Evidence labels.** LIVE means observed through shipped player controls on an identified run. ARCHIVE means present in a recovered source or authored record. FIELD means externally sourced, dated and scoped. PROPOSED means specified in this RFC. Use Proven, Unknown or Disproven for individual claims, with a source and reason. A capture proves its visible state. A paired capture plus matched entity trace can prove displacement. A code reference proves a dependency exists in that snapshot. A receipt proves the event it actually describes. An official listing proves an advertised event and says nothing about who attended. Crowd bodies, drug effects, clinical encounter schedules, rumours and fictional accusations are game simulation. Published facts and real persons retain their own provenance. Political targets are mechanical campaign dummies. Harm Production and all affected persons in its story are fictional.

**Player inputs to preserve.** Mira and Eileen already make a good opening route. Cordova east → Main south → the approach from below Eileen worked. Pender → Columbia/Hastings hit occlusion and a movement trap. A bought bowl plus the free bowl yielded two $20 payments in one run. A separate run showed $65, mission delivered, then refresh → spawn at $40 with the opening objective. Traffic hit the player during Dusty’s choices. There were useful miniatures already in Marty’s investment, the $8 one-shot dig, the $10 recovered phone, the tote spread and the orange-ball clue. The free-roam pass found the Bridge Keeper refusal, Marugame and Nuba map pins without shop interaction at tested points, regular-2 with a talk prompt but no authored encounter, the landscaped frontage, overlapping labels, and eastward stalling past Abbott on Keefer. The Field Manuals shelf worked via keyboard, a frozen pause toast covered it, and J did not open a visible Journal at two positions. R opened the same visible front page in two places. Cambie road-centred glows and the simulated-transit upstream error were visible. Cause of the blockers, live feature denominator, current matrix cells, full asset history, deployed feeds, paid entry and 100% completion are Unknown.

**Release closure.** Keep EPIC3 DRAFT until EPIC2 is validated and the packet is rebuilt on that exact tree. The supplied Muse handoff reports 496,883 characters and a rehashed draft. Regenerate and measure the packet after the rebase. Preserve objective 13 and the failing examples in the supplied release contract. EPIC2 has a frozen packet and uses the retroactive harness procedure below. This RFC extends release policy when adopted. It is an execution input with proposed gates, not evidence that any campaign shipped.

**Technical shape.** One graph identity across GIS, navigation, POIs and the journal. One simulation clock, named seeded random streams and separately versioned content. One mutation path per owned domain. Existing game-native client code and interfaces stay at the browser boundary. Existing Rust estate services own service contracts where recovered. Do not add a second mission engine, renderer, receipt chain, feed bus, rules engine or shadow authority. Local play works through stored or authored state when Lucidota is absent. Providers never own world transitions. Use deterministic logic for state, routing, settlement and evidence. Let inference and learned ranking supply bounded, optional presentation or suggestions.

**Order.** First secure the playable base, geometry and visual oracle. Then prove two vertical routes. Route A is Mira → Eileen → checkpoint → one RAG slip. Route B is 37/43 W Hastings → local show frontage → grounded tour stop → bounded transit or bike → one replayable local history. B can begin on recorded feeds. Keep both routes playable on the supported phone and offline. Expand districts and estate interactions on top of the same primitives. The number ranges below are work ownership boundaries and stable acceptance identifiers.

## Owned RFC points 001-020 (verbatim from packet)

## 01–20 · Player contract, saves and survival

001. **Continue and New Run.** The cabinet shows which checkpoint is resumable and names the slot/build. Refresh after the $65 delivery-and-trade sequence restores position, inventory, cash, rep, time and mission together.
002. **Save schema.** Version the minimum checkpoint and event watermark. Load the oldest supported fixture and current one, then cover torn writes and incompatible newer saves without wiping either slot.
003. **Atomic decisions.** Couple cash, purse, inventory, mission state and checkpoint delta in one durable action boundary. Force a crash at each write boundary and demonstrate coherent resumption.
004. **Soup, Not Excuses.** Give the opening job a stable quest ID, recipient and necessary route clue. Complete it under normal controls with one bowl consumed and one $20 completion.
005. **Repeated catering.** Distinguish a paid bowl, the one-time job award and repeat trade. In the two-bowl $47 fixture, the completion pays only once. Any repeat price appears before acceptance and has its own receipt.
006. **Eating your evidence.** Soup remains edible and provides the observed hunger payoff. A carried mission bowl shows an explicit Eat action and the objective immediately updates to explain how to replace it.
007. **Marty’s clock.** Preserve the $5 stake and $12 return where the verified game contract specifies it. Show risk/terms in-game, settle once after elapsed simulation time, and recover the pending timer after reload.
008. **Dirt economy.** Keep the Cambie phone and the Hastings $8 cache as one-shot discoveries with distinct IDs. Revisit across restart and ensure no duplicate drops or payments.
009. **Secondhand margin.** Keep the tote and phone buy/sell spread legible before committing. Display price, stock and ownership changes immediately and reconcile the transaction against the receipt.
010. **Context action resolver.** When Mira, soup and a sale overlap, resolve one default verb with target and price and allow cycling. After a second action, the current outcome displaces the stale toast.
011. **Duress rules.** Give each panel an explicit clock policy. Choice-reading grace protects the player or presents interruption and a clean return. Replay Dusty and LAW with a vehicle crossing mid-choice.
012. **Survival instrumentation.** Explain what hunger, sleep, wetness, cold, battery, sanity and health do in play. Independent fixture checks show depletion, onset and recovery once each, including zero-hunger health loss.
013. **Fair wandering.** Add bench rest, map pause and visible recovery options along exploration routes. A cold-start player can walk the core discovery circuit within a measured survival budget using normal affordances.
014. **Death and continuity.** Reconcile hospital, ambulance, locker, local memory and inherited state against the same save boundary. Verify ordinary death and a forced refresh during respawn.
015. **Early routes and hints.** Support both Cordova/Main and Pender/Columbia approaches to Eileen. Offer a street-sign clue and a map cue. The test includes an intentional wrong turn and a legal recovery.
016. **Encounter trail.** Recover Rita, Devon, Puddles, Brisket, Jo, church phones, fairy phone and Night Depot as identities with authored triggers. Record each proven normal entry separately from source-only dependencies.
017. **Playable secrets.** Give the ball clue, hidden cash, night doors and cross-district rumours discoverable chains. Document unlock, consequence and alternate endings in an operator-only manifest.
018. **Speedrun and challenge.** Expose opt-in pinned seed and timer splits for any% and completion. Benchmark phone dig → Marty → Eileen, validate legal shortcuts and record unintended skips separately.
019. **Difficulty audit.** Classify player attempts as readable challenge, expensive mistake, prerequisite refusal, input loss or defect. Prove recovery from at least one of each applicable observed class and report any genuine dead end.
020. **Coverage denominator.** Emit the shipped registry of regions, entries/exits, scenes, missions/endings and interaction types. Track Seen, Reached, Used, Completed, Blocked and Unknown. 100% requires the pinned denominator and play receipts.

## Pinned source inventory (sha256, base gonzo-twin @ release-v16)

- client/js/systems/save.js — 3099 bytes — sha256 f3a0e8c9a0e219c7a3490a0b0740d07f69c797748c17fbcbf999b37102f130e5
- client/js/systems/manuals.js — 3299 bytes — sha256 141128d1eac817306c3babd677c4f95ac72fc9de31183588d79a7104e71f5ceb
- client/js/jobs.js — 34391 bytes — sha256 0a12c560d5ef6907616ddd40995a88ae300c8da2b4a532132880ced461eb7581 EPIC2 EPIC3
- client/js/player.js — 28285 bytes — sha256 292ce2a0ebbdab50dfd4ef1eadb3ffcdf49c1aa1ec5f357337b0c80a27b573f9 EPIC2
- client/js/main.js — 92298 bytes — sha256 2feefdbae162c9b9c9d3de9c3a38d3d274bf388e9041f59b0cbd02254e1f80df EPIC2

## Source excerpts (pinned base; files not excerpted are inventoried above — read them at the pinned base and verify hashes before claiming)

### client/js/systems/save.js — sha256 f3a0e8c9a0e219c7a3490a0b0740d07f69c797748c17fbcbf999b37102f130e5

````
// Version-stamped saves over the estate storage adapter
// (WO-011 readiness: save hygiene for the offline bundle).
//
// The adapter is the shape replay.js's defaultStorage() returns —
// { get(k) -> string|null, set(k, v), remove(k) }, string values,
// JSON payloads. stain.js and replay.js write BARE payloads today
// (an account object straight under its key, no envelope). This
// module wraps saves in a stamped envelope from now on:
//
//   { saveVersion: 1, savedAt: <ms>, data: <payload> }
//
// loadSlot() migrates forward on read: a bare payload is a legacy
// version-0 save; migration 0 -> 1 is the wrap itself — the payload
// becomes `data` UNCHANGED (locker contents included, value-for-
// value), and the migrated envelope is written back so the next
// load is clean. A save from a NEWER version than this build, a
// corrupt payload, or a missing migration step all load as null —
// refused, never guessed at. (Honest failure over silent damage:
// the caller decides what a null load means.)
//
// stain.js is untouched: its bare saves are exactly the legacy
// shape this loader migrates.

export const SAVE_VERSION = 1;
const LEGACY_VERSION = 0;

// Migration steps, keyed by the version they migrate FROM:
// MIGRATIONS[n] takes a version-n payload to version n+1.
// 0 -> 1 changes no data; the envelope is the change.
const MIGRATIONS = {
  0: (data) => data,
};

export function stampSave(data, now = Date.now()) {
  return { saveVersion: SAVE_VERSION, savedAt: now, data };
}

export function isStampedSave(value) {
  return !!value
    && typeof value === 'object'
    && Number.isInteger(value.saveVersion)
    && 'data' in value;
}

// Pure migration: parsed JSON in, { data, version, migratedFrom }
// out (migratedFrom is null when no migration was needed), or null
// when the save cannot be brought to SAVE_VERSION.
export function migrateSave(parsed) {
  if (parsed === null || typeof parsed !== 'object') return null;
  let version = isStampedSave(parsed) ? parsed.saveVersion : LEGACY_VERSION;
  let data = isStampedSave(parsed) ? parsed.data : parsed;
  const from = version;
  while (version < SAVE_VERSION) {
    const step = MIGRATIONS[version];
    if (!step) return null;
    data = step(data);
    version += 1;
  }
  if (version !== SAVE_VERSION) return null; // from the future
  return { data, version, migratedFrom: from === SAVE_VERSION ? null : from };
}

export function saveSlot(storage, key, data, now = Date.now()) {
  const envelope = stampSave(data, now);
  storage.set(key, JSON.stringify(envelope));
  return envelope;
}

export function loadSlot(storage, key) {
  let raw;
  try {
    raw = storage.get(key);
  } catch {
    return null;
  }
  if (raw === null || raw === undefined) return null;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  const migrated = migrateSave(parsed);
  if (!migrated) return null;
  if (migrated.migratedFrom !== null) {
    // Write the migrated envelope forward so the next load is clean.
    saveSlot(storage, key, migrated.data);
  }
  return migrated;
}

````

### client/js/systems/manuals.js — sha256 141128d1eac817306c3babd677c4f95ac72fc9de31183588d79a7104e71f5ceb

````
// manuals.js — WO-108 MANUALS IN-WORLD: the reader surface.
//
// The game's manual (docs/manual/SKIDZ-MANUAL.md, the single
// source) reaches the client as a generated snapshot,
// client/data/manual-index.json, produced by
// tools/manual_snapshot.mjs. This module is the lookup
// surface over that snapshot: parts, sections, and each
// section's Law of Root layers (how / why / eli25) where
// the manual carries them.
//
// Honesty rules, inherited from the manual itself:
//   - A layer the source does not carry is null here —
//     §ZONE UI stands in draft shape in v1.7 and reads as
//     nulls, not as a summary invented at runtime.
//   - §DIALS is a pointer by design (WO-X01): the record
//     says pointer: true and names pointerTo
//     (docs/DIAL-SHEET.md); the dial sheet is not duplicated
//     into the snapshot, so it stays the single source.
//   - Records are returned as clones; callers cannot mutate
//     the index.
//
// This module is data + lookup only. Rendering the manual
// into the game loop (an in-world reader at the manuals'
// §5.6 homes) is the coordinator's integration pass — see
// receipts/WO-108-laneD.md for the wiring note. No network
// surface: the snapshot ships inside the offline bundle.

import INDEX from '../../data/manual-index.json' with { type: 'json' };

export const MANUAL_FORMAT = INDEX.format;
export const MANUAL_SOURCE = INDEX.source;
export const MANUAL_SOURCE_SHA256 = INDEX.sourceSha256;

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

const SECTIONS = INDEX.parts.flatMap(part => part.sections);
const BY_ID = new Map(SECTIONS.map(s => [s.id, s]));

// Part summaries: { id, title, sectionIds } in manual order.
export function parts() {
  return INDEX.parts.map(part => ({
    id: part.id,
    title: part.title,
    sectionIds: part.sections.map(s => s.id),
  }));
}

// One part's intro prose (front matter / part preamble), or
// null for an unknown part id.
export function partIntro(partId) {
  const part = INDEX.parts.find(p => p.id === partId);
  return part ? part.intro : null;
}

// Section summaries (no bodies) in manual order, optionally
// restricted to one part: { id, part, title, level, shape,
// pointer } — shape is 'root' | 'inline' | 'draft' as the
// snapshot recorded it.
export function sections(partId = null) {
  return SECTIONS
    .filter(s => partId === null || s.part === partId)
    .map(s => ({
      id: s.id,
      part: s.part,
      title: s.title,
      level: s.level,
      shape: s.shape,
      pointer: s.pointer,
    }));
}

// The full record for one section id — title, the three
// Root layers (null where the manual does not carry them),
// the pointer fields where the section is one, and the
// verbatim body — or null for an unknown id.
export function section(id) {
  const found = BY_ID.get(id);
  return found ? clone(found) : null;
}

// Title search: case-insensitive substring over section
// titles; returns summaries in manual order.
export function search(query) {
  const needle = String(query || '').trim().toLowerCase();
  if (!needle) return [];
  return sections().filter(s => s.title.toLowerCase().includes(needle));
}

export default { parts, partIntro, sections, section, search };

````
