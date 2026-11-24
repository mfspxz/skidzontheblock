// WO-P1 — Personas: utility players, not scripts with legs.
// A persona = skill profile (reaction, misclicks, reading dwell,
// sprint habit) + goal routines that RE-PLAN from state each step.
// If a build change breaks a path, the routine fails loudly —
// it does not walk around the break with a brittle key macro.
import { Pilot, WORLD, nodePos } from './pilot.mjs';
import { jobLegBudgetMs, phaseBudgetMs } from './budget.mjs';

// A phase's route length from its node list (the tap carries
// route nodeIds; nodePos resolves them, the same assumption
// runJob already makes for targetNode).
const phaseRoutePx = (ph) => {
  const nodes = (ph && ph.nodes) || [];
  let px = 0;
  for (let i = 1; i < nodes.length; i++) {
    const a = nodePos(nodes[i - 1]), b = nodePos(nodes[i]);
    if (a && b) px += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return px;
};

export const PERSONAS = {
  stranger: { skill: { reactionMs: 600, misclickRate: 0.06, readPausePerCharMs: 45 }, sprint: false, fantasy: 'Knows nothing. Follows on-screen prompts only, reads every box, misclicks. The E4 rehearsal.' },
  hustler: { skill: { reactionMs: 200, misclickRate: 0.01, readPausePerCharMs: 4 }, sprint: true, fantasy: 'Pursues money: jobs -> promotion -> dealing arc.' },
  survivor: { skill: { reactionMs: 300, misclickRate: 0.02, readPausePerCharMs: 10 }, sprint: false, fantasy: 'Pursues staying alive: food, shelter, sleep discipline.' },
  dealer: { skill: { reactionMs: 200, misclickRate: 0.01, readPausePerCharMs: 6 }, sprint: true, fantasy: 'Full dealing loop: source, bag-check every buy, serve, manage heat.' },
  completionist: { skill: { reactionMs: 250, misclickRate: 0.01, readPausePerCharMs: 15 }, sprint: true, fantasy: 'Story arc: courts, goof, Night Depot, endings.' },
  monkey: { skill: { reactionMs: 60, misclickRate: 0, readPausePerCharMs: 0 }, sprint: false, fantasy: 'Seeded random input + menu thrash + chaos. Oracles only, no goals.' },
  explorer: { skill: { reactionMs: 150, misclickRate: 0, readPausePerCharMs: 0 }, sprint: true, fantasy: 'Novelty-coverage: reward = unvisited (place x hour-band) cells; produces the coverage map.' },
};

export function makePilot(session, personaName) {
  const p = PERSONAS[personaName];
  if (!p) throw new Error('unknown persona ' + personaName);
  return new Pilot(session, p.skill);
}

// --- shared goal routines (re-plan from state every step) --------

// Run whatever job the loop offers: J starts one; then chase the
// active job's current target node until it leaves activeJobs and
// a jobs receipt lands. Returns evidence, never assumes success.
// F-15: no flat budget (the old 420 s was tuned at 8 px/m). The
// deadline is derived per phase: each time the job's phase
// index changes, it extends by the remaining phases' derived
// budgets — their routes ridden at the job machine's own leg
// speed (budget.mjs: the job completes on the job's clock, not
// the pilot's feet). A caller-passed timeoutMs is a hard
// overall cap (smoke's bounded attempt), nothing else.
export async function runJob(pilot, { timeoutMs = null, sprint = true } = {}) {
  const s0 = await pilot.snap();
  const receipts0 = s0 ? s0.jobsReceipts : 0;
  const handled0 = s0 ? s0.cashHandled : 0;
  let job = s0 && s0.jobsActive && s0.jobsActive[0];
  if (!job) {
    await pilot.key('KeyJ', 'start-job');
    await pilot.page.waitForTimeout(900);
    const s1 = await pilot.snap();
    job = s1 && s1.jobsActive && s1.jobsActive[0];
    if (!job) return { ok: false, reason: 'no-job-started', receiptsDelta: 0, handledDelta: 0 };
  }
  const kind = job.kind;
  const t0 = Date.now();
  const hardCap = timeoutMs != null ? t0 + timeoutMs : Infinity;
  // Until the first phase is seen: one floored leg of grace.
  let deadline = t0 + jobLegBudgetMs(0);
  let budgetedPhase = -1;
  let lastTarget = null, atTargetSince = null;
  while (Date.now() < deadline && Date.now() < hardCap) {
    const s = await pilot.snap();
    if (!s) break;
    if (s.state === 'dead') return { ok: false, reason: 'died', kind, receiptsDelta: s.jobsReceipts - receipts0, handledDelta: s.cashHandled - handled0 };
    const active = s.jobsActive && s.jobsActive[0];
    if (!active) {
      // Completion evidence: a jobs receipt OR the governor's
      // cash-handled total moving (S8's errand paid +515 handled
      // while the jobs receipt array did not grow — both are the
      // game's own books; either one testifies).
      const done = s.jobsReceipts > receipts0 || s.cashHandled > handled0;
      return { ok: done, reason: done ? 'completed' : 'job-vanished', kind, receiptsDelta: s.jobsReceipts - receipts0, handledDelta: s.cashHandled - handled0 };
    }
    const targetNode = active.targetNode;
    const tp = targetNode ? nodePos(targetNode) : null;
    if (!tp) { await pilot.page.waitForTimeout(600); continue; }
    const dist = Math.hypot(tp.x - s.x, tp.y - s.y);
    const phaseIdx = active.phase || 0;
    if (phaseIdx !== budgetedPhase) {
      budgetedPhase = phaseIdx;
      let allowance = 0;
      const phases = active.phases || [];
      for (let i = phaseIdx; i < phases.length; i++) allowance += phaseBudgetMs(phaseRoutePx(phases[i]), phases[i].dwell || 0);
      // No phase data in the tap: fall back to the pilot-leg
      // derivation rather than guess a flat number.
      if (!allowance) allowance = jobLegBudgetMs(dist);
      deadline = Date.now() + Math.max(allowance, jobLegBudgetMs(dist));
    }
    if (dist > 30) {
      lastTarget = targetNode; atTargetSince = null;
      await pilot.goto(tp.x, tp.y, { arriveRadius: 22, sprint, label: 'job-' + kind });
    } else {
      if (lastTarget !== targetNode) { lastTarget = targetNode; atTargetSince = Date.now(); }
      // At the node: legs may need dwell or an interact. Wait,
      // then try E, then Space — state decides what worked.
      if (Date.now() - atTargetSince > 12000) { await pilot.interact('job-node'); atTargetSince = Date.now(); }
      if (Date.now() - atTargetSince > 24000) { await pilot.action('job-node-action'); atTargetSince = Date.now(); }
      await pilot.page.waitForTimeout(700);
    }
  }
  const sEnd = await pilot.snap();
  return { ok: false, reason: 'timeout', kind, receiptsDelta: (sEnd?.jobsReceipts || 0) - receipts0, handledDelta: (sEnd?.cashHandled || 0) - handled0 };
}

// Talk to the first body matching `match` (re-read every step —
// bodies move and the census re-deals). Then pick dialogue
// choices per policy ('first' = Digit1; 'read-first' dwells).
export async function talkTo(pilot, match, { timeoutMs = 180000, choicePolicy = 'first', maxChoices = 6, sprint = true } = {}) {
  const t0 = Date.now();
  let body = null;
  while (Date.now() - t0 < timeoutMs) {
    const s = await pilot.snap();
    if (!s) break;
    body = (s.bodies || []).find(match);
    if (body) break;
    await pilot.page.waitForTimeout(800);
  }
  if (!body) return { ok: false, reason: 'body-not-present' };
  const go = await pilot.goto(body.x, body.y, { arriveRadius: 60, sprint, label: 'talk:' + (body.name || body.role) });
  if (!go.arrived) return { ok: false, reason: 'unreachable:' + go.reason, body };
  const j0 = await pilot.snap();
  const legit0 = (j0?.journalLegit || []).length;
  const res = await pilot.interact('talk:' + (body.name || body.role));
  // Dialogue, if it opened, is canvas-drawn: choose options and
  // watch the journal/state for the conversation's footprint.
  let choices = 0;
  for (let i = 0; i < maxChoices; i++) {
    const s = await pilot.snap();
    const advanced = s && ((s.journalLegit || []).length > legit0 || s.cash !== j0.cash || s.questsActive !== j0.questsActive || s.missionsActive !== j0.missionsActive);
    if (advanced && i > 0) break;
    if (choicePolicy === 'read-first') await pilot.readPause(140);
    await pilot.choose(1, 'dialogue-choice');
    choices++;
    await pilot.page.waitForTimeout(600);
  }
  const end = await pilot.snap();
  return { ok: res.changed || choices > 0, body, interactChanged: res.changed, choices, journalDelta: ((end?.journalLegit || []).length - legit0) };
}

// Eat: the shipped game's real food loop (probe-proven on this
// build). Mira stands at spawn+(100,-28) and sells soup for $3 —
// Space at her buys; held food is eaten with Space away from a
// target. Food places serve a 'meal' on Space (the day's line,
// finite servings — some places deal zero), eaten with a second
// Space. Hunger is the oracle: success = hunger rose.
export async function eatSomewhere(pilot, { places = [], timeoutMs = 240000 } = {}) {
  const s0 = await pilot.snap();
  const hunger0 = s0?.hunger;
  const log0 = s0?.effectsLog ?? 0;
  // Success evidence: hunger rose, OR the effects log grew (a
  // useItem receipt) — at full hunger an eat cannot raise the
  // bar, but the log still testifies.
  const rose = async (from) => { const s = await pilot.snap(); return (s && ((from != null && s.hunger > from + 2) || (s.effectsLog ?? 0) > log0)) ? s : null; };
  if ((s0?.cash ?? 0) >= 3) {
    // Mira's dealt spot: v1.js places her at spawn + (100, -28)
    // raw px from spawnPoints[0] — derived from the live map,
    // not the retired 8 px/m frame constants.
    const base = WORLD.spawnPoints[0] || { x: 0, y: 0 };
    const sp = { x: base.x + 100, y: base.y - 28 };
    await pilot.goto(sp.x, sp.y, { arriveRadius: 22, sprint: true, label: 'eat:mira' });
    await pilot.action('buy-soup-at-mira');
    await pilot.goto(sp.x - 130, sp.y + 70, { arriveRadius: 24, sprint: true, label: 'eat:step-away' });
    await pilot.action('eat-held');
    await pilot.page.waitForTimeout(900);
    const s = await rose(hunger0);
    if (s) return { ok: true, via: 'Mira (soup, $3)', hungerDelta: Math.round((s.hunger - hunger0) * 10) / 10 };
  }
  for (const place of places) {
    const hB = (await pilot.snap())?.hunger ?? hunger0;
    const go = await pilot.goto(place.x, place.y, { arriveRadius: 30, sprint: true, label: 'eat:' + place.name });
    // Even when the centroid is unreachable (footprints), the
    // verbs get tried from the edge — the prompt radius may
    // still cover where the walker stopped.
    await pilot.interact('eat:' + place.name);
    await pilot.action('eat-serve:' + place.name);
    await pilot.page.waitForTimeout(700);
    await pilot.action('eat-served:' + place.name);
    await pilot.page.waitForTimeout(900);
    const s = await rose(hB);
    if (s) return { ok: true, via: place.name, hungerDelta: Math.round((s.hunger - hB) * 10) / 10 };
  }
  return { ok: false, reason: 'no-food-surface-worked', hunger0 };
}

// Sleep at a spot from the live registry. Space is the loop's
// own verb at a sleeper/spot (loopPrompt: "Space dig"); sleeping
// itself is entered via the spot — try E then Space, state rules.
export async function sleepAtSpot(pilot, { tier = null, timeoutMs = 300000 } = {}) {
  const s0 = await pilot.snap();
  const spots = (s0?.spots || []).filter(sp => !tier || sp.tier === tier);
  if (!spots.length) return { ok: false, reason: 'no-spots-in-tap' };
  const me = { x: s0.x, y: s0.y };
  spots.sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
  const spot = spots[0];
  const go = await pilot.goto(spot.x, spot.y, { arriveRadius: 40, sprint: true, label: 'sleep:' + spot.id });
  if (!go.arrived) {
    // The spot may sit inside a footprint the walker cannot
    // enter; try the verbs from wherever the walker stopped —
    // the prompt radius may still cover it — and say so.
    await pilot.interact('sleep-spot-edge');
    let wEdge = await pilot.waitFor(s => s.sleeping, { timeoutMs: 8000, label: 'sleep-edge' });
    if (!wEdge.ok) { await pilot.action('sleep-spot-edge-action'); wEdge = await pilot.waitFor(s => s.sleeping, { timeoutMs: 8000, label: 'sleep-edge-2' }); }
    if (!wEdge.ok) return { ok: false, reason: 'spot-unreachable:' + go.reason + ' (verbs dead at edge too)', spot, navDist: Math.round(go.dist || 0) };
  }
  const settlements0 = s0.settlements || 0;
  const day0 = s0.day, hour0 = s0.hour;
  await pilot.interact('sleep-spot');
  let w = await pilot.waitFor(s => s.sleeping || s.day !== day0 || (s.settlements || 0) > settlements0, { timeoutMs: 20000, label: 'sleep-start' });
  if (!w.ok) { await pilot.action('sleep-spot-action'); w = await pilot.waitFor(s => s.sleeping || s.day !== day0 || (s.settlements || 0) > settlements0, { timeoutMs: 20000, label: 'sleep-start-2' }); }
  if (!w.ok) return { ok: false, reason: 'sleep-never-started', spot, hour0 };
  // Wait out the night: sleeping ends, or dawn settlement lands.
  const w2 = await pilot.waitFor(s => (!s.sleeping && s.hour >= 6 && s.hour <= 10) || (s.settlements || 0) > settlements0, { timeoutMs, label: 'dawn' });
  const end = await pilot.snap();
  return { ok: w2.ok, spot, dayFrom: day0, dayTo: end?.day, hourTo: end?.hour, settlements: end?.settlements, journalTail: end?.journalLegit };
}

export { WORLD, nodePos };
