// quests.js — the quest log data layer + the data-driven
// mission engine (Closure Lane A, Units 2+3).
//
// The gap audit's findings this closes:
//   * "Quest log ABSENT (only the jam's one-line HUD mission
//     text)" — the log below is the real data layer: offers,
//     active entries with progress, and completion records.
//     The HUD surface that renders it is ui.js (another
//     lane's file); the exact calls it should make are
//     spec'd in receipts/CLOSURE-JOBS-laneA.md.
//   * "The soup courier is WIRED but hardcoded in the jam
//     layer while its data file (v1-missions.json, incl. the
//     FAIRY PHONE 3-call chain) is never loaded" — the data
//     file is imported HERE, at module load, and the mission
//     engine runs missions FROM it: objectives in authored
//     order, dialogue / grants / consumes / rewards all read
//     from the data, never from literals in this file.
//
// Two factories:
//   createQuestLog()    — offers / active / records for the
//                         job system (jobs.js) and any other
//                         offer source.
//   createMissionBook() — authored missions from the data
//                         file, advanced by named context
//                         events the host supplies.
//
// No randomness anywhere: offers are dealt by their sources,
// mission flow is the authored order. Rewards authored in
// the data file are dollars (the jam's unit); the conversion
// to the governor's cents is a dial, applied by the host's
// onReward — the engine passes the authored reward through
// untouched so the data stays the data.

// Faction ids are the governor's closed set: a reward that
// moves a meter the ledger does not know about is a data
// bug, and it is caught at load, not in a playthrough.
import { FACTION_IDS } from './governor.js';
import MISSION_DATA from '../../data/missions/v1-missions.json' with { type: 'json' };

export const QUEST_DIALS = {
  // The mission data authors rewards in dollars ("She pays
  // twenty"); the governor's purse is cents. The host's
  // onReward converts at this dial — retune here, never in
  // a call site (G3).
  rewardCentsPerDollar: 100,
};

export const MISSION_BOOK = MISSION_DATA;
export const MISSION_DEFS = MISSION_DATA.missions;

// ------------------------------------------------------------ the log

export function createQuestLog() {
  const offersById = new Map();
  const activeById = new Map();
  const records = [];
  let seq = 0;

  // Register an offer. Idempotent by id: re-registering the
  // same offer (a board refresh) updates its face, never
  // duplicates it, and never disturbs an accepted entry.
  function offer(offerDef) {
    if (!offerDef || typeof offerDef.id !== 'string' || !offerDef.id) {
      return { ok: false, code: 'invalid-offer' };
    }
    const existing = offersById.get(offerDef.id);
    if (existing) { Object.assign(existing, offerDef); return { ok: true, offer: existing, updated: true }; }
    const record = { ...offerDef };
    offersById.set(record.id, record);
    return { ok: true, offer: record };
  }

  function offers() {
    return [...offersById.values()].filter((o) => !activeById.has(o.id));
  }

  function accept(id, ref = null) {
    const offerDef = offersById.get(id);
    if (!offerDef) return { ok: false, code: 'no-such-offer' };
    if (activeById.has(id)) return { ok: false, code: 'already-active' };
    seq += 1;
    const entry = { id, ref, offer: offerDef, progress: {}, acceptedSeq: seq };
    activeById.set(id, entry);
    return { ok: true, entry };
  }

  function progress(id, patch = {}) {
    const entry = activeById.get(id);
    if (!entry) return { ok: false, code: 'not-active' };
    Object.assign(entry.progress, patch);
    return { ok: true, entry };
  }

  function complete(id, record = {}) {
    const entry = activeById.get(id);
    if (!entry) return { ok: false, code: 'not-active' };
    activeById.delete(id);
    offersById.delete(id);
    seq += 1;
    const done = { id, kind: entry.offer.kind || 'job', title: entry.offer.title || id, ...record, seq };
    records.push(done);
    return { ok: true, record: done };
  }

  function drop(id) {
    if (!activeById.has(id)) return { ok: false, code: 'not-active' };
    activeById.delete(id);
    return { ok: true };
  }

  return {
    offer, offers, accept, progress, complete, drop,
    active: () => [...activeById.values()],
    activeById: (id) => activeById.get(id) || null,
    records: () => [...records],
  };
}

// ------------------------------------------------- the mission book

// Shape-check the authored data before it drives anything:
// unique mission ids, at least one objective each, objective
// ids unique per mission, reward cash numeric when present.
export function validateMissionData(data) {
  const errors = [];
  if (!data || !Array.isArray(data.missions)) return { ok: false, errors: ['missions must be an array'] };
  const seen = new Set();
  for (const mission of data.missions) {
    if (!mission.id || seen.has(mission.id)) errors.push(`mission id missing or duplicated: ${mission.id}`);
    seen.add(mission.id);
    if (!Array.isArray(mission.objectives) || !mission.objectives.length) {
      errors.push(`${mission.id}: objectives must be a non-empty array`);
      continue;
    }
    const objSeen = new Set();
    for (const objective of mission.objectives) {
      if (!objective.id || objSeen.has(objective.id)) errors.push(`${mission.id}: objective id missing or duplicated: ${objective.id}`);
      objSeen.add(objective.id);
      if (objective.outcomes) {
        const keys = Object.keys(objective.outcomes);
        if (!keys.length) errors.push(`${mission.id}:${objective.id}: outcomes must name at least one branch`);
        for (const key of keys) {
          if (!Array.isArray(objective.outcomes[key]?.dialogue)) {
            errors.push(`${mission.id}:${objective.id}: outcome ${key} must carry its own dialogue`);
          }
        }
        if (mission.reward_by_choice) {
          for (const key of keys) {
            if (!mission.reward_by_choice[key]) {
              errors.push(`${mission.id}:${objective.id}: outcome ${key} has no entry in reward_by_choice`);
            }
          }
        }
      }
    }
    if (mission.reward && mission.reward.cash !== undefined && !Number.isFinite(mission.reward.cash)) {
      errors.push(`${mission.id}: reward.cash must be numeric`);
    }
    for (const [key, reward] of Object.entries(mission.reward_by_choice || {})) {
      if (!Number.isFinite(reward.cash)) errors.push(`${mission.id}: reward_by_choice.${key}.cash must be numeric`);
      const adjust = reward.factionAdjust;
      if (adjust) {
        if (!FACTION_IDS.includes(adjust.faction)) errors.push(`${mission.id}: reward_by_choice.${key}.factionAdjust.faction unknown: ${adjust.faction}`);
        if (!Number.isInteger(adjust.delta) || adjust.delta === 0) errors.push(`${mission.id}: reward_by_choice.${key}.factionAdjust.delta must be a non-zero integer`);
      }
      if (reward.rep !== undefined && !Number.isInteger(reward.rep)) errors.push(`${mission.id}: reward_by_choice.${key}.rep must be an integer`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function createMissionBook(options = {}) {
  const data = options.data || MISSION_DATA;
  const check = validateMissionData(data);
  if (!check.ok) throw new Error(`mission data invalid: ${check.errors.join('; ')}`);
  const onReward = options.onReward || (() => {});
  const defsById = new Map(data.missions.map((m) => [m.id, m]));
  const instances = new Map();
  const completions = [];

  function defs() { return [...defsById.values()]; }
  function def(id) { return defsById.get(id) || null; }

  function start(id) {
    const mission = defsById.get(id);
    if (!mission) return { ok: false, code: 'unknown-mission' };
    if (instances.has(id)) return { ok: false, code: 'already-active' };
    if (completions.some((c) => c.id === id)) return { ok: false, code: 'already-completed' };
    const instance = { id, title: mission.title, objectiveIdx: 0, state: 'active' };
    instances.set(id, instance);
    return {
      ok: true, instance,
      events: [{ type: 'briefing', missionId: id, speaker: mission.speaker || null, text: mission.briefing || '' }],
    };
  }

  function current(id) {
    const instance = instances.get(id);
    if (!instance) return null;
    const mission = defsById.get(id);
    return { instance, mission, objective: mission.objectives[instance.objectiveIdx] || null };
  }

  // Advance the current objective. ctx carries the world's
  // facts for this beat: named context (ctx.recipient, …)
  // matched against the objective's requires_context, and
  // ctx.inventory — a plain item→count object the host owns
  // — which grants add to and consumes draw from.
  // opts.observed: the beat happened in another layer that
  // already paid (the jam soup run); the book records the
  // completion from the data but does NOT fire onReward.
  function advance(id, objectiveId, ctx = {}, opts = {}) {
    const instance = instances.get(id);
    if (!instance) return { ok: false, code: 'not-active' };
    const mission = defsById.get(id);
    const objective = mission.objectives[instance.objectiveIdx];
    if (!objective) return { ok: false, code: 'no-objective' };
    if (objectiveId !== objective.id) {
      return { ok: false, code: 'wrong-objective', expected: objective.id };
    }
    if (objective.requires_context) {
      for (const [key, want] of Object.entries(objective.requires_context)) {
        if (ctx[key] !== want) return { ok: false, code: 'context-mismatch', key, want, got: ctx[key] ?? null };
      }
    }
    // A branching objective is the authored choice point: the
    // world says which way it went (ctx.outcome) and the data
    // owns what each way says, records, and pays. A missing
    // or unknown outcome returns instead of quietly taking the
    // first branch — a choice that defaults is a choice the
    // player never got.
    const outcomes = objective.outcomes || null;
    let outcome = null;
    if (outcomes) {
      const allowed = Object.keys(outcomes);
      if (!ctx.outcome) return { ok: false, code: 'outcome-required', objectiveId, allowed };
      if (!Object.prototype.hasOwnProperty.call(outcomes, ctx.outcome)) {
        return { ok: false, code: 'unknown-outcome', objectiveId, got: ctx.outcome, allowed };
      }
      outcome = ctx.outcome;
    }
    const beat = outcome ? { ...objective, ...outcomes[outcome] } : objective;
    const inventory = ctx.inventory || null;
    if (objective.consume) {
      if (!inventory) return { ok: false, code: 'no-inventory' };
      for (const [item, count] of Object.entries(objective.consume.items || {})) {
        if ((inventory[item] || 0) < count) return { ok: false, code: 'missing-item', item, need: count, have: inventory[item] || 0 };
      }
    }
    if (objective.consume && inventory) {
      for (const [item, count] of Object.entries(objective.consume.items || {})) inventory[item] -= count;
    }
    if (objective.grant && inventory) {
      for (const [item, count] of Object.entries(objective.grant.items || {})) {
        inventory[item] = (inventory[item] || 0) + count;
      }
    }
    const events = [];
    for (const line of beat.dialogue || []) events.push({ type: 'dialogue', missionId: id, text: line });
    events.push({ type: 'objective-complete', missionId: id, objectiveId, outcome, text: beat.complete_text || '' });
    instance.objectiveIdx += 1;
    if (instance.objectiveIdx < mission.objectives.length) {
      return { ok: true, events, next: mission.objectives[instance.objectiveIdx] };
    }
    // The mission completes: the reward is the data's, the
    // completion record is the book's. A branch pays what
    // that branch was worth, not what the mission defaults to.
    instances.delete(id);
    const reward = (outcome && mission.reward_by_choice?.[outcome]) || mission.reward || {};
    const record = {
      id, title: mission.title, outcome,
      text: beat.completion_text || mission.completion_text || '',
      afterText: beat.after_text || mission.after_text || '',
      reward,
      paidBy: opts.observed ? 'observed-layer' : 'quest-engine',
    };
    completions.push(record);
    events.push({ type: 'quest-complete', missionId: id, ...record });
    if (!opts.observed) onReward({ missionId: id, reward, record });
    return { ok: true, events, completed: record };
  }

  return {
    defs, def, start, current, advance,
    active: () => [...instances.values()],
    completions: () => [...completions],
  };
}
