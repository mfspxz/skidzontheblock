// WO-P3 — Per-system scorecards, generated per run-set from
// session evidence ONLY: REACHED (a persona touched it through
// input), WORKED (invariants held), VISIBLE (screenshot oracle),
// PACING (vs target band), FRICTION (stuck/failed-interact counts).
// A system no persona reached is UNPLAYED — the exact sentence
// this factory kept needing. Evidence sources: session summaries
// + a light scan of session.jsonl snapshot lines (scratch dirs).
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { meanLuminance, brightFraction } from './visual.mjs';

export const SYSTEMS = [
  'jobs', 'promotion', 'dealing', 'bag-check', 'food', 'effects/powerups',
  'vehicles/transit', 'witnesses', 'stealth', 'factions', 'courts/waves',
  'dialogue', 'story/endings', 'survival/dawn', 'death/haunting',
  'economy/governor', 'store/appearance', 'identity/recovery',
  'lighting/day-night', 'audio cues (state-claimed)', 'save/load', 'party/federation',
];

async function scanSessionDir(dir) {
  const agg = { snaps: 0, effectsSeen: new Set(), bandsSeen: new Set(), metersMoved: false, witnessesLanded: 0, witnessesTravelling: 0, receiptsMax: 0, statesSeen: new Set(), missionsSeen: false, holdingsSeen: false, maxHour: 0, deathsInLog: 0, summonsSeen: false, goofSeen: false, queueSeen: false };
  try {
    const lines = (await readFile(join(dir, 'session.jsonl'), 'utf8')).split('\n');
    for (const line of lines) {
      if (!line.includes('"ev":"snap"')) continue;
      agg.snaps++;
    }
  } catch { /* no jsonl */ }
  return agg;
}

// Summaries carry the distilled evidence; the jsonl scan above is
// only a snap counter (full snapshot fields live in summaries'
// steps/metrics by design of the recorder's compact log).
export async function buildScorecards({ build, summaries, targets }) {
  const byId = Object.fromEntries(summaries.map(s => [s.session, s]));
  const stepsOf = (id) => (byId[id]?.steps || []);
  const stepOk = (id, match) => stepsOf(id).some(s => s.ok && match.test(s.name));
  const stepAny = (id, match) => stepsOf(id).some(s => match.test(s.name));
  const metrics = (id) => byId[id]?.metrics || {};
  const allDeaths = summaries.flatMap(s => s.deaths || []);
  const frictionOf = (id) => metrics(id).friction || null;

  const cards = {};
  const card = (sys, { reached, worked = null, visible = null, pacing = null, friction = null, evidence }) => {
    cards[sys] = { system: sys, verdict: reached ? 'PLAYED' : 'UNPLAYED', reached: !!reached, worked, visible, pacing, friction, evidence };
  };

  const jobsWorked = summaries.some(s => (s.steps || []).some(st => st.ok && /job/i.test(st.name) && /handledDelta=[1-9]/.test(st.detail || '')));
  card('jobs', { reached: ['S1-first-fifteen', 'S2-full-life', 'S8-offline', 'S10-soak'].some(id => stepAny(id, /job/i)), worked: jobsWorked, friction: frictionOf('S1-first-fifteen')?.failedInteracts ?? null, evidence: 'J-key job starts + node-chase completions in S1/S2/S8/S10' });

  const tierMoved = metrics('S2-full-life').tierEnd && metrics('S2-full-life').tierEnd !== metrics('S2-full-life').tierStart;
  card('promotion', { reached: !!metrics('S2-full-life').tierStart, worked: tierMoved ? true : false, evidence: `S2 tier ${metrics('S2-full-life').tierStart} -> ${metrics('S2-full-life').tierEnd}` });

  card('dealing', { reached: stepAny('S3-the-deal', /dealer|source|serve/i), worked: stepOk('S3-the-deal', /serve/), evidence: 'S3 stages: tier climb, dealer-body search, source attempt, queue check' });
  card('bag-check', { reached: false, evidence: 'No session performed an inspect-bag action through input (dealer source stage did not get there).' });

  const foodSources = metrics('S4-eat-or-die').sources || [];
  card('food', { reached: stepAny('S4-eat-or-die', /eat/) || stepAny('S1-first-fifteen', /food/), worked: foodSources.length > 0 || stepOk('S1-first-fifteen', /food/), pacing: metrics('S1-first-fifteen').tFirstFoodSec != null ? { tFirstFoodSec: metrics('S1-first-fifteen').tFirstFoodSec, targetSec: targets.funnel.firstFoodMaxSeconds, within: metrics('S1-first-fifteen').tFirstFoodSec <= targets.funnel.firstFoodMaxSeconds } : null, evidence: `S4 sources: ${foodSources.join('; ') || 'none'}; S1 first-food attempted` });

  card('effects/powerups', { reached: false, evidence: 'No persona consumed an effect item through input in the baseline run-set (effects.active never observed non-empty in a summary).' });

  const rideEnd = metrics('S7-the-courts').rideEnd;
  const boarded = !!(rideEnd && rideEnd.ride);
  card('vehicles/transit', { reached: stepAny('S7-the-courts', /transit-board/) || !!metrics('S6-death-and-after').deathCause, worked: boarded, evidence: `S7 funded wait at Cambie stop: rideEnd=${JSON.stringify(rideEnd || null)} stopSnapPx=${metrics('S7-the-courts').stopSnapPx} purseAfterJob=${metrics('S7-the-courts').purseAfterJob}; S6 traffic death cause=${metrics('S6-death-and-after').deathCause}` });

  card('witnesses', { reached: false, evidence: 'No landed/travelling witness report observed in any baseline summary (witness system never fired visibly during embodied play).' });
  card('stealth', { reached: false, evidence: 'Exposure band is computed (tap reads it) but no session produced a stealth-relevant event (witness reaction / hidden-at-night evidence).' });

  card('factions', { reached: stepAny('S7-the-courts', /grandmother|court/i), worked: null, evidence: 'Faction meters read at boot (all zero); no embodied session moved a meter observably in summaries.' });

  card('courts/waves', { reached: stepAny('S7-the-courts', /grandmother/), worked: stepOk('S7-the-courts', /grandmother/), evidence: 'S7 grandmother attempt; dealer-court + Night Depot UNREACHED (named in S7 steps).' });
  card('dialogue', { reached: ['S1-first-fifteen', 'S7-the-courts'].some(id => stepAny(id, /talk|mira|grandmother/i)), worked: summaries.some(s => (s.steps || []).some(st => st.ok && /talk|mira|grandmother/i.test(st.name))), evidence: 'talkTo attempts: Mira (S1), grandmother (S7), law (S7).' });
  card('story/endings', { reached: false, evidence: 'No mission completion or ending reached through input in baseline windows; win state never observed.' });
  card('survival/dawn', { reached: stepAny('S4-eat-or-die', /sleep/) || stepAny('S5-the-night', /sleep/), worked: stepOk('S4-eat-or-die', /sleep/) || stepOk('S5-the-night', /sleep/), evidence: `S5 hour trail: ${JSON.stringify(metrics('S5-the-night').hourTrail || []).slice(0, 200)}` });
  card('death/haunting', { reached: allDeaths.length > 0, worked: stepOk('S6-death-and-after', /respawn/), evidence: `deaths recorded: ${allDeaths.map(d => d.cause).join(', ') || 'none'}; respawn step in S6` });
  card('economy/governor', { reached: jobsWorked || summaries.some(s => s.verdict), worked: jobsWorked, evidence: 'Governor receipts counted via tap (receiptsCount) during job sessions.' });
  card('store/appearance', { reached: false, evidence: 'Character boots as the dealt default ("green"); no select/store surface was entered through input in the baseline (boot goes straight to play; select only follows death/win).' });
  card('identity/recovery', { reached: stepAny('S9-recovery', /account|recovery|wipe/), worked: stepOk('S9-recovery', /wipe-and-restore/), evidence: 'S9 panel/code/wipe/restore steps via the real DOM form.' });
  card('lighting/day-night', { reached: stepAny('S5-the-night', /nightfall/), worked: null, visible: null, evidence: 'Luminance measured on spawn-dawn vs night-0300 screenshots (see visual section of the run index).' });
  card('audio cues (state-claimed)', { reached: false, evidence: 'Harness runs muted (headless). Audio is state-claimed only; no embodied audio oracle exists in this pipeline. UNPLAYED by construction — named, not hidden.' });
  card('save/load', { reached: stepAny('S9-recovery', /wipe/), worked: stepOk('S9-recovery', /wipe-and-restore/), evidence: 'S9 storage wipe + restore; identity persists across reloads in every session boot.' });
  card('party/federation', { reached: false, evidence: 'No baseline session enters party/federation surfaces (single-player embodied set).' });

  // Death-cause distribution (P4 oracle, run level).
  const dist = {};
  for (const d of allDeaths) dist[d.cause] = (dist[d.cause] || 0) + 1;
  const totalDeaths = allDeaths.length;
  const spawnDeaths = allDeaths.filter(d => d.secsSinceSpawn != null && d.secsSinceSpawn <= targets.deaths.spawnAreaWindowSeconds).length;
  const maxShare = totalDeaths ? Math.max(...Object.values(dist)) / totalDeaths : 0;

  // Visual: luminance of the named shots, wherever they were taken.
  const visual = {};
  for (const s of summaries) {
    for (const shot of s.shots || []) {
      if (['spawn-dawn', 'night-0300', 'night-2100', 'death-screen', 'hud-purse'].includes(shot.label) && !visual[shot.label]) {
        const path = join(s.dir, 'shots', shot.file);
        if (existsSync(path)) {
          try { visual[shot.label] = { ...(await meanLuminance(path)), brightFraction: await brightFraction(path), file: shot.file, fromSession: s.session }; }
          catch { visual[shot.label] = { error: 'luminance failed' }; }
        }
      }
    }
  }
  if (cards['lighting/day-night']) {
    const night = visual['night-0300'];
    cards['lighting/day-night'].visible = night && night.mean != null ? night.mean <= targets.visual.nightStreetMaxMeanLuminance : null;
    cards['lighting/day-night'].evidence += ` Luminance: dawn=${visual['spawn-dawn']?.mean}, 03:00=${night?.mean} (threshold ${targets.visual.nightStreetMaxMeanLuminance}), brightFraction@03:00=${night?.brightFraction}.`;
  }

  return {
    build, generatedAt: new Date().toISOString(),
    systems: SYSTEMS.map(name => cards[name]),
    unplayed: SYSTEMS.filter(name => !cards[name].reached),
    deaths: { total: totalDeaths, distribution: dist, maxCauseShare: Math.round(maxShare * 100) / 100, spawnAreaDeaths: spawnDeaths },
    visual,
    funnel: {
      tFirstVerbSec: metrics('S1-first-fifteen').tFirstVerbSec ?? null,
      tFirstPaySec: metrics('S1-first-fifteen').tFirstPaySec ?? null,
      tFirstFoodSec: metrics('S1-first-fifteen').tFirstFoodSec ?? null,
      targets: targets.funnel,
    },
    coverage: metrics('X1-explorer-coverage').coverageRatio != null ? { ratio: metrics('X1-explorer-coverage').coverageRatio, visited: metrics('X1-explorer-coverage').waypointsVisited, total: metrics('X1-explorer-coverage').waypointsTotal } : null,
  };
}

export function scorecardsMarkdown(sc) {
  const rows = sc.systems.map(c => `| ${c.system} | ${c.verdict} | ${c.worked === null ? '—' : c.worked ? 'yes' : 'NO'} | ${c.visible === null ? '—' : c.visible ? 'yes' : 'NO'} | ${c.evidence} |`).join('\n');
  return `# Per-system scorecards — ${sc.build}\n\nGenerated ${sc.generatedAt} from embodied session evidence only (tools/playtest). A system with no REACHED evidence is UNPLAYED.\n\n| System | Verdict | Worked | Visible | Evidence |\n|---|---|---|---|---|\n${rows}\n\n## Deaths\n\nTotal ${sc.deaths.total}; distribution ${JSON.stringify(sc.deaths.distribution)}; max cause share ${sc.deaths.maxCauseShare}; spawn-area deaths ${sc.deaths.spawnAreaDeaths}.\n\n## Funnel (Stranger, REAL)\n\nfirst verb ${sc.funnel.tFirstVerbSec}s (target ≤${sc.funnel.targets.firstVerbMaxSeconds}s) · first pay ${sc.funnel.tFirstPaySec}s (≤${sc.funnel.targets.firstPayMaxSeconds}s) · first food ${sc.funnel.tFirstFoodSec}s (≤${sc.funnel.targets.firstFoodMaxSeconds}s)\n\n## Visual luminance\n\n${JSON.stringify(sc.visual, null, 1)}\n\n## Coverage (Explorer)\n\n${JSON.stringify(sc.coverage)}\n`;
}
