// Owns witnesses and the reaction table: the organelle
// that makes crime SOCIAL (CRIME-SIM-SYSTEMS §A/§F/§G —
// Party Hard's run-to-the-phone, Monaco's warning
// civilians, Intravenous's investigating guards, folded
// into one perception surface).
//
// Before this module, crimes were private events: the
// only suspicion source in the game was a scripted rival
// argument. Now a flagged act (dealing, digging,
// painting, a burn, violence) is an EVENT with a position
// and a noise class, and every population body perceives
// it — or doesn't — by geometry:
//
//   PERCEPTION = exposure × time × perception, capped.
//   A body sees the act when the act stays inside its
//   vision cone (range × the actor's stealth visibility,
//   half-angle on its facing) long enough for its
//   attention to cross the notice threshold. It hears
//   the act when the act's noise radius reaches it.
//   Otherwise it misses. No dice anywhere: same dealt
//   scene + same act = same witnesses, and every record
//   names who, what, how long exposed, and by which
//   sense (CHANCE DOCTRINE rules 2 + 5).
//
//   REACTION is a table, not a script: rows keyed by
//   role, then faction, then the act's severity —
//   ignore / watch / confront / flee / report. Lane E's
//   wave content (grandmothers, CPS, diddlers) plugs in
//   as role rows in the dial data; nothing here knows
//   their lines.
//
//   A REPORT TRAVELS. The witness walks it to a phone
//   or a LAW body — pathing-lite: the report lands after
//   a dealt delay (shorter when a LAW body stands among
//   the witnesses) unless it is interrupted, which is
//   the counterplay. A landed report enters the EXISTING
//   law path exactly where Lane B's dealing feeds it:
//   Factions.adjust(governor, 'LAW', -delta, source) —
//   the governor folds it, patrolPressure reads it. No
//   forked suspicion pool.
//
// Bodies are ADOPTED, not forked: the population module
// (npc.js spawner / v1-entities populationBodies) hands
// its own body objects in per tick; this module tracks
// perception state against them in a WeakMap and never
// writes to them except stamping `facing` where a body
// arrives without one (the adoption contract, named in
// the receipt).

import { Factions } from './factions.js';
import { visibilityOfBody } from './stealth.js';
import { DTES_DATA } from '../dtes-places.js';

// DEAD-FRAME SWEEP (2026-11-24): the radii below were
// authored as px at the old 8 px/m frame (vision 260 px =
// 32.5 m; noise 40/90/180/320 px = 5/11.25/22.5/40 m). The
// life-size recompile (32 px/m) shrank every one of them
// 4× — a shout carried 5.6 m, a witness saw 8.1 m. They are
// restated here in metres × the world's one scale, the
// jobs.js way: read DTES_DATA.meta.pixelsPerMeter, never a
// second constant. Receipt: receipts/DEAD-FRAME-SWEEP.md.
const PPM = DTES_DATA.meta.pixelsPerMeter;

export const WITNESS_DIALS = Object.freeze({
  // --- vision -------------------------------------------------
  visionRangePx: 32.5 * PPM,   // cone reach at visibility 1 (32.5 m)
  visionMinRangeScale: 0.35,   // reach scale at visibility 0
  visionHalfAngleDeg: 55,      // cone half-angle on facing
  perceptionPerS: 1.6,         // attention/s at point blank, vis 1
  noticeThreshold: 1.0,        // attention that becomes 'saw'
  hearAttention: 0.5,          // attention a heard act grants
  // Awareness bands on accumulated attention (canon §F:
  // oblivious / suspicious / alerted, drawn by the loop
  // with faction glyphs, never colour-only).
  suspiciousAbove: 0.25,       // attention > this: 'suspicious'
  // --- noise --------------------------------------------------
  // Dealt radii per noise class (px). Shown true when an
  // act is chosen (doctrine rule 4); the loop reads these
  // to draw the radius before the player commits.
  noiseRadiusPx: Object.freeze({
    quiet: 5 * PPM,            // 5 m — a dug sleeper, a pocketed pass
    street: 11.25 * PPM,       // 11.25 m — a sale, a spray can
    loud: 22.5 * PPM,          // 22.5 m — a shout, a scuffle
    crash: 40 * PPM,           // 40 m — a fall, a bus, breaking glass
  }),
  // --- acts ---------------------------------------------------
  // Severity orders the reaction table; the noise class is
  // the act's default (an emitter may override per act).
  actSeverity: Object.freeze({
    digging: 1,
    painting: 1,
    dealing: 2,
    burn: 3,
    violence: 3,
  }),
  actNoise: Object.freeze({
    digging: 'quiet',
    painting: 'street',
    dealing: 'street',
    burn: 'loud',
    violence: 'loud',
  }),
  // --- reports --------------------------------------------------
  reportToPhoneS: 12,          // witness walks the report to a phone
  reportToLawS: 4,             // a LAW body is right there: radio-fast
  reportLawDelta: 10,          // LAW meter cost of one landed report
  // --- the reaction table (data) --------------------------------
  // Rows match in order: role rows first (Lane E's casts),
  // then faction rows, then the default. minSeverity gates
  // a row; reaction is one of ignore/watch/confront/flee/
  // report. 'band' is the witness's awareness after seeing
  // — only 'alerted' (saw) bodies react on sight; 'heard'
  // bodies cap at watch unless a row says otherwise
  // (heardCapsReaction, below).
  reactions: Object.freeze([
    // Role rows — generic mechanism, content-owned rows.
    Object.freeze({ role: 'grandmother', act: '*', minSeverity: 1, reaction: 'confront' }),
    Object.freeze({ role: 'law', act: '*', minSeverity: 1, reaction: 'report' }),
    Object.freeze({ role: 'security', act: 'violence', minSeverity: 1, reaction: 'confront' }),
    Object.freeze({ role: 'security', act: 'burn', minSeverity: 1, reaction: 'confront' }),
    // Faction rows.
    Object.freeze({ faction: 'LAW', act: '*', minSeverity: 1, reaction: 'report' }),
    Object.freeze({ faction: 'SECURITY', act: 'dealing', minSeverity: 1, reaction: 'report' }),
    Object.freeze({ faction: 'SECURITY', act: '*', minSeverity: 1, reaction: 'watch' }),
    Object.freeze({ faction: 'DEALERS', act: 'burn', minSeverity: 1, reaction: 'confront' }),
    Object.freeze({ faction: 'DEALERS', act: 'violence', minSeverity: 1, reaction: 'watch' }),
    Object.freeze({ faction: 'DEALERS', act: 'digging', minSeverity: 1, reaction: 'watch' }),
    Object.freeze({ faction: 'DEALERS', act: '*', minSeverity: 1, reaction: 'ignore' }),
    Object.freeze({ faction: 'OUTREACH', act: 'violence', minSeverity: 1, reaction: 'flee' }),
    Object.freeze({ faction: 'OUTREACH', act: '*', minSeverity: 1, reaction: 'watch' }),
    Object.freeze({ faction: 'CIVILIAN', act: 'violence', minSeverity: 1, reaction: 'report' }),
    Object.freeze({ faction: 'CIVILIAN', act: 'burn', minSeverity: 1, reaction: 'report' }),
    Object.freeze({ faction: 'CIVILIAN', act: '*', minSeverity: 1, reaction: 'watch' }),
  ]),
  defaultReaction: 'ignore',
  heardCapsReaction: 'watch',  // heard-only witnesses never confront/report
});

const TAU = Math.PI * 2;

function angleDiff(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return Math.abs(d);
}

const CARDINALS = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

// A body's facing, normalised to radians (canvas coords:
// 0 = +x/east, positive toward +y/south). Accepts a radian
// number, a cardinal string, a velocity, or nothing (the
// adoption default faces east, the block's reading dir).
export function facingOf(body = {}) {
  if (typeof body.facing === 'number' && Number.isFinite(body.facing)) return body.facing;
  if (typeof body.facing === 'string' && body.facing in CARDINALS) return CARDINALS[body.facing];
  if (Number.isFinite(body.vx) && Number.isFinite(body.vy) && (body.vx !== 0 || body.vy !== 0)) {
    return Math.atan2(body.vy, body.vx);
  }
  return 0;
}

// The reaction table as a pure lookup — exported so the
// loop, the manual, and Lane E's content all read the
// same rows the system enforces.
export function reactionFor(witness, act, dials = WITNESS_DIALS) {
  const severity = dials.actSeverity[act.kind] ?? 1;
  const role = witness.role ?? witness.type ?? null;
  const faction = witness.faction ?? 'CIVILIAN';
  for (const row of dials.reactions) {
    if (row.minSeverity != null && severity < row.minSeverity) continue;
    if (row.act != null && row.act !== '*' && row.act !== act.kind) continue;
    if (row.role != null) {
      if (row.role === role) return row.reaction;
      continue;
    }
    if (row.faction != null) {
      if (row.faction === faction) return row.reaction;
      continue;
    }
    return row.reaction;
  }
  return dials.defaultReaction;
}

let fallbackId = 0;

export function createWitnessSystem({
  governor = null,
  bus = null,
  dials = WITNESS_DIALS,
  stealthDials = undefined,
} = {}) {
  // Perception state per adopted body (WeakMap: the
  // population owns the bodies; when a body despawns its
  // state dies with it).
  const state = new WeakMap();
  const known = new Set(); // strong refs for iteration in records()
  let actSeq = 0;
  const landedReports = [];
  const travelling = []; // { witnessId, witnessName, actId, actKind, etaS, target, cause }

  function bodyId(body) {
    if (body.id != null) return String(body.id);
    if (body.npcId != null) return String(body.npcId);
    if (body.name != null) return String(body.name);
    if (body.__witnessId == null) {
      fallbackId += 1;
      body.__witnessId = `body-${fallbackId}`;
    }
    return body.__witnessId;
  }

  function bodyState(body) {
    let s = state.get(body);
    if (!s) {
      s = { attention: new Map(), exposure: new Map(), saw: new Map(), heard: new Map(), turnedTo: null };
      state.set(body, s);
      known.add(body);
    }
    return s;
  }

  // Awareness state for one body (canon §F): derived from
  // its highest live attention / any settled saw.
  function awarenessOf(body) {
    const s = state.get(body);
    if (!s) return 'unaware';
    for (const rec of s.saw.values()) if (rec) return 'alerted';
    let max = 0;
    for (const v of s.attention.values()) max = Math.max(max, v);
    return max > dials.suspiciousAbove ? 'suspicious' : 'unaware';
  }

  // Observe one tick of one act against the bodies
  // present. act: { kind, x, y, id?, noise?, visibility?
  // (0..1, the actor's stealth profile — computed by the
  // caller via stealth.js, or derived here from the
  // actor body when act.actor + act.light are given) }.
  // dtS: the tick length the exposure accumulates over.
  // Returns one record per body:
  //   { bodyId, name, faction, type, verdict, via,
  //     exposureS, attention, distancePx, reaction, cause }
  function observe(act, bodies = [], { dtS = 0 } = {}) {
    const actId = act.id ?? `act-${(actSeq += 1)}`;
    const noiseClass = act.noise ?? dials.actNoise[act.kind] ?? 'street';
    const noiseRadius = dials.noiseRadiusPx[noiseClass] ?? dials.noiseRadiusPx.street;
    const visibility = act.visibility
      ?? (act.actor ? visibilityOfBody(act.actor, act.light ?? 1, stealthDials).visibility : 1);
    const records = [];
    let lawPresent = false;
    for (const body of bodies) {
      if ((body.faction ?? null) === 'LAW' || (body.type ?? body.role) === 'law') lawPresent = true;
    }
    for (const body of bodies) {
      const s = bodyState(body);
      const dx = act.x - (body.x ?? 0);
      const dy = act.y - (body.y ?? 0);
      const distancePx = Math.hypot(dx, dy);
      const prevAttention = s.attention.get(actId) ?? 0;
      let attention = prevAttention;
      let exposureS = s.exposure.get(actId) ?? 0;

      // --- hearing: geometry only, instant ---------------
      const heardNow = distancePx <= noiseRadius;
      if (heardNow && !s.heard.has(actId)) {
        s.heard.set(actId, { distancePx, noiseClass });
        attention = Math.max(attention, dials.hearAttention);
        s.turnedTo = Math.atan2(dy, dx); // they turn toward it
      }

      // --- vision: cone × exposure × visibility ----------
      const range = dials.visionRangePx
        * (dials.visionMinRangeScale + (1 - dials.visionMinRangeScale) * visibility);
      let inCone = false;
      if (distancePx <= range) {
        const toAct = Math.atan2(dy, dx);
        const halfAngle = (dials.visionHalfAngleDeg * Math.PI) / 180;
        inCone = angleDiff(toAct, facingOf(body)) <= halfAngle;
      }
      if (inCone && dtS > 0) {
        exposureS += dtS;
        s.exposure.set(actId, exposureS);
        const proximity = 1 - 0.5 * (distancePx / Math.max(1, range));
        attention += dtS * dials.perceptionPerS * proximity * visibility;
      }
      s.attention.set(actId, attention);

      // --- verdict ---------------------------------------
      let verdict = 'missed';
      let via = null;
      if (attention >= dials.noticeThreshold) {
        verdict = 'saw';
        via = 'vision';
        if (!s.saw.has(actId)) {
          s.saw.set(actId, { exposureS, distancePx });
        }
      } else if (s.heard.has(actId)) {
        verdict = 'heard';
        via = 'noise';
      }

      // --- reaction --------------------------------------
      let reaction = null;
      let cause;
      if (verdict === 'saw') {
        reaction = reactionFor(body, act, dials);
        cause = `${body.name ?? bodyId(body)} saw ${act.kind}: ${exposureS.toFixed(1)}s in cone at ${Math.round(distancePx)}px`;
        if (reaction === 'report') startReport(body, act, actId, lawPresent, cause);
      } else if (verdict === 'heard') {
        const raw = reactionFor(body, act, dials);
        reaction = raw === 'confront' || raw === 'report' ? dials.heardCapsReaction : raw;
        cause = `${body.name ?? bodyId(body)} heard ${act.kind} (${noiseClass} noise) at ${Math.round(distancePx)}px`;
      } else {
        cause = distancePx > range && !heardNow
          ? `${body.name ?? bodyId(body)} missed ${act.kind}: out of range at ${Math.round(distancePx)}px`
          : `${body.name ?? bodyId(body)} missed ${act.kind}: outside cone, attention ${attention.toFixed(2)}`;
      }

      records.push({
        bodyId: bodyId(body),
        name: body.name ?? null,
        faction: body.faction ?? null,
        type: body.type ?? body.role ?? null,
        verdict,
        via,
        exposureS,
        attention,
        distancePx,
        reaction,
        awareness: awarenessOf(body),
        cause,
      });
    }
    return records;
  }

  function startReport(body, act, actId, lawPresent, cause) {
    const id = bodyId(body);
    if (travelling.some((r) => r.witnessId === id && r.actId === actId)) return;
    travelling.push({
      witnessId: id,
      witnessName: body.name ?? id,
      actId,
      actKind: act.kind,
      etaS: lawPresent ? dials.reportToLawS : dials.reportToPhoneS,
      target: lawPresent ? 'law' : 'phone',
      cause,
    });
    bus?.emit('witness-report-started', {
      witnessId: id, actId, actKind: act.kind, target: lawPresent ? 'law' : 'phone',
    });
  }

  // Interrupt a travelling report (the counterplay: the
  // player reaches the witness first). Returns true when
  // a report was actually stopped.
  function interrupt(witnessId) {
    const i = travelling.findIndex((r) => r.witnessId === String(witnessId));
    if (i < 0) return false;
    const [stopped] = travelling.splice(i, 1);
    bus?.emit('witness-report-interrupted', { witnessId: stopped.witnessId, actId: stopped.actId });
    return true;
  }

  // Tick the travelling reports. A landed report feeds
  // the existing law path: Factions.adjust on LAW with
  // the cause as its source, folded by the governor;
  // patrolPressure (factions.js) reads the same meter.
  function update(dtS) {
    const landed = [];
    for (let i = travelling.length - 1; i >= 0; i -= 1) {
      const r = travelling[i];
      r.etaS -= dtS;
      if (r.etaS > 0) continue;
      travelling.splice(i, 1);
      const cause = `${r.witnessName} saw the ${r.actKind}, reached the ${r.target === 'law' ? 'law' : 'phone'}`;
      let receipt = null;
      if (governor) {
        const res = Factions.adjust(governor, 'LAW', -dials.reportLawDelta, `witness-report:${r.actKind}`);
        receipt = res?.receipt ?? res ?? null;
      }
      const record = { ...r, etaS: 0, cause, receipt };
      landedReports.push(record);
      landed.push(record);
      bus?.emit('witness-reported', {
        witnessId: r.witnessId, actId: r.actId, actKind: r.actKind, cause,
      });
    }
    return landed;
  }

  return {
    observe,
    update,
    interrupt,
    awarenessOf,
    reactionFor: (witness, act) => reactionFor(witness, act, dials),
    travellingReports: () => travelling.map((r) => ({ ...r })),
    landedReports: () => [...landedReports],
    dials,
  };
}

export const Witness = { WITNESS_DIALS, createWitnessSystem, reactionFor, facingOf };
export default Witness;
