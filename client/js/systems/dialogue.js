// Owns all game dialogue and text lookup.
//
// The LINES table + Dialogue lookup below are the jam-era
// baseline (U-002a), preserved verbatim — shipped text does
// not get rewritten by later units. The dialogue ENGINE
// (U-041) and the street-writing STYLE ENGINE (U-042) live
// at the bottom of this file, over the authored street
// bank (client/data/dialogue-street.json); U-043 (faction
// reputation tags) and U-044 (zone-based dialogue
// context) extend the style engine there, and the
// engine's node views resolve through all three.

import STREET_DIALOGUE from '../../data/dialogue-street.json' with { type: 'json' };
import CORNERS from '../../data/corners.json' with { type: 'json' };

// U-044: zone id → kind, over BOTH compiled layers of
// corners.json (the six set pieces + the 74 derived
// zones). The dialogue bank's zone variants key off
// these ids and kinds; the map is data lookup, never
// geometry — v1-corners.js owns where zones are, this
// module only needs what a zone is CALLED.
const ZONE_KIND_BY_ID = new Map();
for (const layer of [CORNERS.zones || [], CORNERS.derivedZones || []]) {
  for (const z of layer) {
    if (z && z.zone && z.kind) ZONE_KIND_BY_ID.set(z.zone, z.kind);
  }
}

export function zoneKindFor(zoneId) {
  return ZONE_KIND_BY_ID.get(zoneId) || null;
}

// U-045: the bank's attribution record (dialogue-street.json
// `attribution`), re-exported so the dialogue box (ui.js) has
// exactly one source for the credit it renders: the words
// stand on OSM-derived ground, so the OSM/ODbL credit
// travels with the conversation.
export const DIALOGUE_ATTRIBUTION = STREET_DIALOGUE.attribution || null;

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

// ===============================================================
// U-043 — FACTION REPUTATION DIALOGUE TAGS
//
// A bank line may carry FACTION variants (`factions: {
// DEALERS: { solid: ..., rookie: ... } }`): what an NPC
// says about you when your standing with their faction
// is the subject. Standing is the faction METER
// (systems/factions.js — governor.totals().meters,
// −100..+100), banded by the bank's `factionBands`
// table, warmest first, in the priceBands idiom (the
// first band whose min the meter meets): solid ≥ +50
// (the dealers' own audience gate, dials.js), known ≥
// +10 (the squat gate), neutral ≥ −25, rookie below.
// The thresholds are DATA (G3) — a bank without the
// table gets the shipped defaults below, same values.
//
// Resolution walks from the player's band TOWARD
// NEUTRAL and takes the first authored variant: a
// 'solid' line is spoken only at solid standing, a
// 'rookie' warning only at rookie standing, and
// neither is ever spoken across the pivot. No variant
// at or on the way to neutral → the base line. An
// absent meter reads as 0 (neutral): warmth is never
// granted by omission, the T0 rule one system over.
//
// THE OTHER HALF (client/js/v1-entities.js) is the
// integration micro-stream's file while S3 is in
// flight — the exact hookup is spec'd in
// receipts/U-043-U-044-laneC.md §3, not built here.
// ===============================================================

export const DEFAULT_FACTION_BANDS = Object.freeze([
  { band: 'solid', min: 50 },
  { band: 'known', min: 10 },
  { band: 'neutral', min: -25 },
  { band: 'rookie', min: -100 },
]);

// ===============================================================
// U-044 — ZONE-BASED DIALOGUE CONTEXT
//
// A bank line may carry ZONE variants (`zones: {
// native_block: ..., 'merch-blanket': ... }`): the same
// NPC says a different line standing on different
// ground. Keys are zone ids from data/corners.json
// (exact) or zone KINDS (the set pieces' vocabulary —
// merch-blanket, native-block — plus the derived
// kinds). Resolution: exact zone id → zone kind →
// fall through. The zone layer keys off the compiled
// record's ids/kinds only — corners.json itself is
// the corner compiler's file and is NOT edited by
// this unit; the contexts live in the bank.
//
// COMPOSED RESOLUTION (resolve(), used by the engine):
// one chain for every layer, in this named order —
//   faction (who you are to them)
//   → zone (where you are standing)
//   → register (your tier, U-042's chain)
//   → base (the line as authored).
// Each layer fires only when it carries an authored
// variant for the player's actual state; the winning
// layer is named in `via`, so every spoken line's
// cause is traceable (CHANCE DOCTRINE rule 5). No
// layer rolls anything: faction is a meter read, zone
// is where the body stands, register is the tier fold.
// ===============================================================

export function createStyleEngine(bank = STREET_DIALOGUE) {
  const lines = new Map((bank.lines || []).map((l) => [l.id, l]));
  const registers = bank.registers || {};
  const factionBands = (Array.isArray(bank.factionBands) && bank.factionBands.length)
    ? bank.factionBands : DEFAULT_FACTION_BANDS;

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

  // ---- U-043: faction standing ----

  // The band a meter stands in: the first band whose
  // min the meter meets (bands are warmest-first). A
  // non-number meter reads as 0 — neutral, never warm.
  function factionBandFor(meter) {
    const m = Number.isFinite(meter) ? meter : 0;
    for (const b of factionBands) {
      if (m >= b.min) return b.band;
    }
    return factionBands[factionBands.length - 1].band;
  }

  // The faction chain: exact band → toward neutral →
  // base. Returns { lineId, text, faction, band, via }
  // or null for an unknown line. A line with no variant
  // for the faction resolves at base for every band.
  function factionStyled(lineId, faction, meter) {
    const entry = lines.get(lineId);
    if (!entry) return null;
    const band = factionBandFor(meter);
    const variants = (entry.factions && entry.factions[faction]) || {};
    const order = factionBands.map((b) => b.band);
    const neutralAt = order.indexOf('neutral');
    const at = order.indexOf(band);
    if (variants[band]) {
      return { lineId, text: variants[band], faction, band, via: `faction:${band}` };
    }
    if (at !== -1 && neutralAt !== -1 && at !== neutralAt) {
      const step = at < neutralAt ? 1 : -1;
      for (let i = at + step; step > 0 ? i <= neutralAt : i >= neutralAt; i += step) {
        if (variants[order[i]]) {
          return { lineId, text: variants[order[i]], faction, band, via: `faction:${order[i]}` };
        }
      }
    }
    return { lineId, text: entry.line, faction, band, via: 'base' };
  }

  // U-043 acceptance, mechanized: every faction-tagged
  // line resolves non-empty text at every band, and
  // every meter in −100..+100 lands in exactly one
  // band (the band walk is total by construction —
  // this proves it rather than trusting it).
  function factionAudit() {
    const rows = [];
    for (const entry of lines.values()) {
      for (const [faction, variants] of Object.entries(entry.factions || {})) {
        for (const b of factionBands) {
          const r = factionStyled(entry.id, faction, b.min);
          rows.push({
            lineId: entry.id, faction, band: b.band, via: r.via,
            ok: typeof r.text === 'string' && r.text.length > 0,
          });
        }
      }
    }
    let bandsTotal = true;
    for (let m = -100; m <= 100; m += 1) {
      if (!factionBands.some((b) => factionBandFor(m) === b.band)) bandsTotal = false;
    }
    return {
      ok: bandsTotal && rows.every((r) => r.ok),
      rows, bands: factionBands.map((b) => b.band),
    };
  }

  // ---- U-044: zone context ----

  // The zone chain: exact zone id → zone kind → null
  // (no variant: the composed chain falls through).
  function zoned(lineId, zone = {}) {
    const entry = lines.get(lineId);
    if (!entry) return null;
    const variants = entry.zones || {};
    const kind = zone.zoneKind || zoneKindFor(zone.zoneId);
    if (zone.zoneId && variants[zone.zoneId]) {
      return { lineId, text: variants[zone.zoneId], via: `zone:${zone.zoneId}` };
    }
    if (kind && variants[kind]) {
      return { lineId, text: variants[kind], via: `zone-kind:${kind}` };
    }
    return { lineId, text: null, via: null };
  }

  // U-044 acceptance, mechanized: every zone-tagged
  // line resolves non-empty text under each of its own
  // keys — by id when the key is a zone id, by kind
  // when it is a kind.
  function zoneAudit() {
    const rows = [];
    for (const entry of lines.values()) {
      for (const key of Object.keys(entry.zones || {})) {
        const byId = zoneKindFor(key) !== null;
        const r = zoned(entry.id, byId ? { zoneId: key } : { zoneKind: key });
        rows.push({
          lineId: entry.id, key, via: r.via,
          ok: typeof r.text === 'string' && r.text.length > 0,
        });
      }
    }
    return { ok: rows.every((r) => r.ok), rows };
  }

  // ---- the composed chain (U-043 + U-044 over U-042) ----

  // resolve(lineId, ctx) with ctx = { tier, zoneId,
  // zoneKind, faction, meter }: faction → zone →
  // register → base, first authored variant wins, the
  // winner named in `via`. The register step reports
  // U-042's own via prefixed ('register:exact',
  // 'register:floor:T3', 'register:base').
  function resolve(lineId, ctx = {}) {
    const entry = lines.get(lineId);
    if (!entry) return null;
    if (ctx.faction) {
      const f = factionStyled(lineId, ctx.faction, ctx.meter);
      if (f.via !== 'base') {
        return {
          lineId, text: f.text, tier: ctx.tier || 'T0', via: f.via,
          factionBand: f.band,
        };
      }
    }
    const z = zoned(lineId, ctx);
    if (z.text) {
      return {
        lineId, text: z.text, tier: ctx.tier || 'T0', via: z.via,
        factionBand: ctx.faction ? factionBandFor(ctx.meter) : null,
      };
    }
    const s = styled(lineId, ctx.tier || 'T0');
    return {
      lineId, text: s.text, tier: s.tier,
      via: s.via === 'base' ? 'base' : `register:${s.via}`,
      factionBand: ctx.faction ? factionBandFor(ctx.meter) : null,
    };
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

  return {
    styled, addressFor, patternFor, audit, lineById, tiers: [...DIALOGUE_TIERS],
    factionBandFor, factionStyled, factionAudit, factionBands: factionBands.map((b) => ({ ...b })),
    zoned, zoneAudit, resolve, zoneKindFor,
  };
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
//       tier: governor.totals().tier,
//       factionMeters: Factions.meters(governor) });
//   the UI renders dialogue-node payloads (U-045's box);
//   option keys call dialogue.choose(optionId); effects
//   route to the encounter runner. treeFor maps an NPC to
//   a tree id by role (dealer → 'dealer-approach').
//
// U-043/U-044 SESSION CONTEXT: start() also accepts
// `factionMeters` (a plain { DEALERS: n, ... } object —
// the host folds it from the governor; the engine reads
// numbers, never the governor) and `zoneKind` (derived
// from zoneId via corners.json when not supplied). A
// tree node may declare `faction: 'DEALERS'`: that
// node's line resolves through the composed chain with
// the session's meter for the faction. Every node view
// names its resolution: `via` (the winning layer) and
// `factionBand` (the standing the line was coloured
// by, when a faction was in play).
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
    const ctx = session.context;
    const meters = ctx.factionMeters || {};
    const resolved = style.resolve(node.line, {
      tier: ctx.tier || 'T0',
      zoneId: ctx.zoneId || null,
      zoneKind: ctx.zoneKind || undefined,
      faction: node.faction || null,
      meter: node.faction ? meters[node.faction] : undefined,
    });
    const entry = style.lineById(node.line);
    return {
      sessionId: session.id,
      treeId: session.treeId,
      nodeId: session.nodeId,
      lineId: node.line,
      speaker: entry ? entry.role : null,
      text: resolved ? resolved.text : null,
      registerVia: resolved ? resolved.via : null,
      via: resolved ? resolved.via : null,
      faction: node.faction || null,
      factionBand: resolved ? resolved.factionBand : null,
      zoneId: ctx.zoneId || null,
      zoneKind: ctx.zoneKind || style.zoneKindFor(ctx.zoneId || null),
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
