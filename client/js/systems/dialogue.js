// Owns all game dialogue and text lookup.
//
// The LINES table + Dialogue lookup below are the jam-era
// baseline (U-002a), preserved verbatim — shipped text does
// not get rewritten by later units. The dialogue ENGINE
// (U-041) and the street-writing STYLE ENGINE (U-042) live
// at the bottom of this file, over the authored street
// bank (client/data/dialogue-street.json).

import STREET_DIALOGUE from '../../data/dialogue-street.json' with { type: 'json' };

const LINES = {
  // DIALOGUE: grandma.shout
  'grandma.shout': 'GRANDMA SEES YOU DEALING! Everybody, look!',
  // DIALOGUE: grandma.repeat
  'grandma.repeat': 'I still see you! Put that away!',
  // DIALOGUE: accuser.shout
  'accuser.shout': 'There! That is the one! Get them!',
  // DIALOGUE: police.bust
  'police.bust': 'BUSTED! Cash and street gear confiscated. Weapons stay with you.',
  // DIALOGUE: police.stop
  'police.stop': 'Stop right there!',
  // DIALOGUE: thief.steal
  'thief.steal': 'Got your cash! Catch me if you can!',
  // DIALOGUE: girlfriend.heal
  'girlfriend.heal': 'Stay close. You can breathe again.',
  // DIALOGUE: girlfriend.aggro
  'girlfriend.aggro': 'Hey! Leave them alone and deal with me!',
  // DIALOGUE: boyfriend.drain
  'boyfriend.drain': 'Babe, I need five dollars a second. Worth it, right?',
  // DIALOGUE: boyfriend.loot
  'boyfriend.loot': 'I found something for you. Pick it up!',
  // DIALOGUE: freefood.give
  'freefood.give': 'Hot food, no charge. Take care of yourself.',
  // DIALOGUE: hobo.attack
  'hobo.attack': 'Back off my corner!',
  // DIALOGUE: mrsa.attack
  'mrsa.attack': 'The infection is spreading! Get away!',
  // DIALOGUE: normie.attack
  'normie.attack': 'Not on this block!',
  // DIALOGUE: sevenUp.warning
  'sevenUp.warning': 'SEVEN-UP! THREE SECONDS! They are jumping you!',
  // DIALOGUE: sevenUp.attack
  'sevenUp.attack': 'HERE THEY COME!',
  // DIALOGUE: confrontation.prompt
  'confrontation.prompt': 'You held eye contact. What do you say?',
  // DIALOGUE: confrontation.insult.choice
  'confrontation.insult.choice': '1. Insult them (risk a stabbing)',
  // DIALOGUE: confrontation.goof.choice
  'confrontation.goof.choice': '2. Act like a goof (draw aggro)',
  // DIALOGUE: confrontation.leave.choice
  'confrontation.leave.choice': '3. Break eye contact and leave',
  // DIALOGUE: confrontation.insult
  'confrontation.insult': 'You insulted them. They pulled a knife!',
  // DIALOGUE: confrontation.stab
  'confrontation.stab': 'STABBED! Choose your words more carefully.',
  // DIALOGUE: confrontation.goof
  'confrontation.goof': 'You acted like a goof. The whole block is aggro!',
  // DIALOGUE: confrontation.leave
  'confrontation.leave': 'You looked away and let it go.',
  // DIALOGUE: cps.warning
  'cps.warning': 'CPS SEARCHLIGHT! Stay out of the beam!',
  // DIALOGUE: cps.caught
  'cps.caught': 'CPS caught you in the searchlight. The encounter costs one day.',
  // DIALOGUE: deal.wrongProduct
  'deal.wrongProduct': 'That is not what this buyer wants.',
  // DIALOGUE: deal.notBuyer
  'deal.notBuyer': 'This person is not looking to buy.',
  // DIALOGUE: deal.invalidAmount
  'deal.invalidAmount': 'Choose a positive amount to sell.',
  // DIALOGUE: deal.failed
  'deal.failed': 'The sale could not be completed.',
  // DIALOGUE: deal.clean
  'deal.clean': 'Clean sale. Your reputation with this tribe improved.',
  // DIALOGUE: deal.burn
  'deal.burn': 'You burned this buyer. Their tribe will remember.',
  // DIALOGUE: drop.cash
  'drop.cash': 'Picked up the dropped cash.',
  // DIALOGUE: drop.food
  'drop.food': 'Picked up the dropped food.',
};

function get(key, values = {}) {
  const template = Object.prototype.hasOwnProperty.call(LINES, key) ? LINES[key] : key;
  return template.replace(/\{(\w+)\}/g, (match, name) => (
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match
  ));
}

export const Dialogue = {
  get,
  has(key) {
    return Object.prototype.hasOwnProperty.call(LINES, key);
  },
  keys() {
    return Object.keys(LINES);
  },
};

// ===============================================================
// U-042 — STREET WRITING STYLE ENGINE
//
// Every line the block speaks resolves through here, so the
// register is a system, not a habit. A bank line may carry
// authored per-tier variants (`registers: { T0: ..., T3:
// ... }` in dialogue-street.json); styled() resolves the
// text for the PLAYER's governor tier by a named chain:
//
//   exact  — a variant authored for this tier;
//   floor  — the nearest LOWER authored variant (a T4 name
//            is never spoken down to a T1 stranger, and a
//            line written for regulars is the warmest a
//            stranger ever hears);
//   base   — the line as authored, register-neutral.
//
// The chain is the whole mechanism: no line is ever
// invented, interpolated from fragments, or picked by a
// roll. addressFor() deals a tier's form of address by a
// stable FNV-1a hash of the caller's seed key — the same
// NPC, at the same tier, uses the same form every time,
// on every machine (a dealt card, not a dice throw; the
// CHANCE DOCTRINE's distinction). audit() proves the
// package's acceptance mechanically: every bank line
// resolves non-empty text at every tier, T0–T4.
//
// Tier input is the governor's fold (governor.totals()
// .tier at the host). An unrecognized tier reads as T0 —
// a stranger until proven known; status is never granted
// by a typo.
// ===============================================================

export const DIALOGUE_TIERS = Object.freeze(['T0', 'T1', 'T2', 'T3', 'T4']);

export function tierIndex(tier) {
  const i = DIALOGUE_TIERS.indexOf(tier);
  return i === -1 ? 0 : i;
}

export function createStyleEngine(bank = STREET_DIALOGUE) {
  const lines = new Map((bank.lines || []).map((l) => [l.id, l]));
  const registers = bank.registers || {};

  function lineById(id) {
    return lines.get(id) || null;
  }

  // The register chain: exact → floor → base. Returns
  // { lineId, text, tier, via } or null for an unknown id.
  function styled(lineId, tier = 'T0') {
    const entry = lines.get(lineId);
    if (!entry) return null;
    const t = DIALOGUE_TIERS[tierIndex(tier)];
    const variants = entry.registers || {};
    if (variants[t]) return { lineId, text: variants[t], tier: t, via: 'exact' };
    for (let i = tierIndex(t) - 1; i >= 0; i -= 1) {
      if (variants[DIALOGUE_TIERS[i]]) {
        return { lineId, text: variants[DIALOGUE_TIERS[i]], tier: t, via: `floor:${DIALOGUE_TIERS[i]}` };
      }
    }
    return { lineId, text: entry.line, tier: t, via: 'base' };
  }

  // A form of address for the tier, dealt by stable hash
  // of the seed (an NPC id, a name — the caller's stable
  // key). Same seed + tier = same form, always.
  function addressFor(tier = 'T0', seedKey = '') {
    const t = DIALOGUE_TIERS[tierIndex(tier)];
    const forms = (registers[t] && registers[t].address)
      || (registers.T0 && registers.T0.address) || [];
    if (!forms.length) return null;
    let h = 0x811c9dc5; // FNV-1a, the estate seal idiom
    const s = String(seedKey);
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return forms[h % forms.length];
  }

  function patternFor(tier = 'T0') {
    const t = DIALOGUE_TIERS[tierIndex(tier)];
    return (registers[t] && registers[t].pattern) || null;
  }

  // Package acceptance, mechanized: every line resolves
  // at every tier. Rows carry the resolution path so a
  // failure names the line, the tier, and the chain.
  function audit() {
    const rows = [];
    for (const entry of lines.values()) {
      for (const tier of DIALOGUE_TIERS) {
        const r = styled(entry.id, tier);
        rows.push({
          lineId: entry.id, tier, via: r.via,
          ok: typeof r.text === 'string' && r.text.length > 0,
        });
      }
    }
    return { ok: rows.every((r) => r.ok), rows, lineCount: lines.size, tiers: [...DIALOGUE_TIERS] };
  }

  return { styled, addressFor, patternFor, audit, lineById, tiers: [...DIALOGUE_TIERS] };
}

// ===============================================================
// U-041 — DIALOGUE EVENT BUS
//
// Conversations are walks over AUTHORED TREES (data:
// dialogue-street.json `trees`). A tree is a graph of
// nodes; a node names a bank line and either offers
// options or ends the conversation. The engine owns the
// session and reports every step on the event bus
// (systems/bus.js) — the loop renders, the engine never
// touches the DOM, input, or the network:
//
//   dialogue-started  { sessionId, treeId, npcId, zoneId }
//   dialogue-node     the rendered node view (below)
//   dialogue-chose    { sessionId, treeId, nodeId,
//                       optionId, effect }
//   dialogue-ended    { sessionId, treeId, reason,
//                       effect, choices }
//
// The node view is what a renderer paints: speaker role,
// the line's text resolved through the style engine at
// the session's tier, and the options' ids + labels.
// Effects are DATA on options ({ kind, verb }) — the
// engine reports them in chose/ended payloads and never
// executes them; the encounter runner (minigames.js) is
// their consumer at integration. A choice that lands on
// a terminal node shows that node's line first (the NODE
// event), then ends the session (reason 'node-end') —
// the host renders from the events / return values, so
// nothing is lost by the close.
//
// No randomness anywhere: option order is authored
// order, register resolution is the style chain, and the
// same tree + tier + choices replay identically.
//
// Session discipline: one active session per engine. A
// second start while one is open is refused by name
// ('session-active') — the host ends or finishes the
// open conversation first; the engine never silently
// discards a conversation in progress.
//
// INTEGRATION HOOKUP (main.js / input.js are the loop's):
//   const dialogue = createDialogueEngine({ bus: gameBus });
//   on interact key within range of an NPC body:
//     dialogue.start(treeFor(npc), { npcId, zoneId,
//       tier: governor.totals().tier });
//   the UI renders dialogue-node payloads (U-045's box);
//   option keys call dialogue.choose(optionId); effects
//   route to the encounter runner. treeFor maps an NPC to
//   a tree id by role (dealer → 'dealer-approach').
// ===============================================================

export const DIALOGUE_EVENTS = Object.freeze({
  STARTED: 'dialogue-started',
  NODE: 'dialogue-node',
  CHOSE: 'dialogue-chose',
  ENDED: 'dialogue-ended',
});

// Structural proof for tree data: every start and every
// option's next resolves, every node's line exists in
// the bank, option ids are unique per node, and every
// node either offers options or declares its end.
export function validateTrees(bank = STREET_DIALOGUE) {
  const problems = [];
  const lineIds = new Set((bank.lines || []).map((l) => l.id));
  const trees = bank.trees || {};
  for (const [treeId, tree] of Object.entries(trees)) {
    const nodes = tree.nodes || {};
    if (!nodes[tree.start]) problems.push(`${treeId}: start '${tree.start}' is not a node`);
    for (const [nodeId, node] of Object.entries(nodes)) {
      if (!lineIds.has(node.line)) problems.push(`${treeId}/${nodeId}: line '${node.line}' not in bank`);
      const options = node.options || [];
      const seen = new Set();
      for (const option of options) {
        if (seen.has(option.id)) problems.push(`${treeId}/${nodeId}: duplicate option '${option.id}'`);
        seen.add(option.id);
        if (option.next && !nodes[option.next]) {
          problems.push(`${treeId}/${nodeId}: option '${option.id}' points at missing node '${option.next}'`);
        }
        if (!option.next && option.end !== true) {
          problems.push(`${treeId}/${nodeId}: option '${option.id}' neither continues nor ends`);
        }
      }
      if (!options.length && node.end !== true) {
        problems.push(`${treeId}/${nodeId}: no options and not an end node`);
      }
    }
  }
  return { ok: problems.length === 0, problems, treeCount: Object.keys(trees).length };
}

export function createDialogueEngine(options = {}) {
  const bus = options.bus || null;
  const bank = options.bank || STREET_DIALOGUE;
  const style = options.style || createStyleEngine(bank);
  const trees = bank.trees || {};
  let active = null;
  let sessionSeq = 0;

  function emit(type, payload) {
    if (bus) bus.emit(type, payload);
  }

  function renderNode(session) {
    const node = trees[session.treeId].nodes[session.nodeId];
    const resolved = style.styled(node.line, session.context.tier || 'T0');
    const entry = style.lineById(node.line);
    return {
      sessionId: session.id,
      treeId: session.treeId,
      nodeId: session.nodeId,
      lineId: node.line,
      speaker: entry ? entry.role : null,
      text: resolved ? resolved.text : null,
      registerVia: resolved ? resolved.via : null,
      options: (node.options || []).map((o) => ({ id: o.id, label: o.label })),
      end: node.end === true || !(node.options && node.options.length),
    };
  }

  function close(session, reason, effect) {
    const ended = {
      sessionId: session.id, treeId: session.treeId, reason,
      effect: effect || null, choices: [...session.choices],
    };
    if (active === session) active = null;
    emit(DIALOGUE_EVENTS.ENDED, ended);
    return ended;
  }

  function start(treeId, context = {}) {
    if (active) return { ok: false, reason: 'session-active', active: active.id };
    const tree = trees[treeId];
    if (!tree) return { ok: false, reason: 'unknown-tree', treeId };
    sessionSeq += 1;
    const session = {
      id: `dlg-session-${sessionSeq}`, treeId,
      nodeId: tree.start, context: { ...context }, choices: [],
    };
    active = session;
    emit(DIALOGUE_EVENTS.STARTED, {
      sessionId: session.id, treeId,
      npcId: context.npcId || null, zoneId: context.zoneId || null,
    });
    const view = renderNode(session);
    emit(DIALOGUE_EVENTS.NODE, view);
    if (view.end) {
      const ended = close(session, 'node-end', null);
      return { ok: true, session: view, ended };
    }
    return { ok: true, session: view };
  }

  function current() {
    return active ? renderNode(active) : null;
  }

  function choose(optionId) {
    if (!active) return { ok: false, reason: 'no-session' };
    const session = active;
    const node = trees[session.treeId].nodes[session.nodeId];
    const option = (node.options || []).find((o) => o.id === optionId);
    if (!option) {
      return { ok: false, reason: 'unknown-option', optionId, nodeId: session.nodeId };
    }
    session.choices.push({ nodeId: session.nodeId, optionId });
    emit(DIALOGUE_EVENTS.CHOSE, {
      sessionId: session.id, treeId: session.treeId,
      nodeId: session.nodeId, optionId, effect: option.effect || null,
    });
    if (option.end === true || !option.next) {
      const ended = close(session, 'option-end', option.effect || null);
      return { ok: true, ended };
    }
    session.nodeId = option.next;
    const view = renderNode(session);
    emit(DIALOGUE_EVENTS.NODE, view);
    if (view.end) {
      const ended = close(session, 'node-end', null);
      return { ok: true, session: view, ended };
    }
    return { ok: true, session: view };
  }

  function end(reason = 'host') {
    if (!active) return { ok: false, reason: 'no-session' };
    const ended = close(active, reason, null);
    return { ok: true, ended };
  }

  return {
    start, current, choose, end, style,
    treeIds: () => Object.keys(trees),
    get activeSession() {
      return active
        ? { id: active.id, treeId: active.treeId, nodeId: active.nodeId }
        : null;
    },
  };
}
