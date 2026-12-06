// Headless acceptance test — TIP FIX (CHANCE-DOCTRINE compliance).
// The trike tip is not rolled: it emerges from the ride's measured
// metrics via computeTipCents. Identical ride in → identical tip
// out; a clean fast ride tips strictly more than a sloppy one; no
// rng anywhere in the fare path.
// Run: node tools/tip_test.mjs
import { readFileSync } from 'node:fs';
import {
  createStreetGraph, createJobSystem, computeTipCents, JOBS_DIALS,
} from '../client/js/jobs.js';

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

// ---------- the doctrine, in the source ----------
console.log('doctrine compliance (source)');
ok(JOBS_DIALS.fareTipChance === undefined && JOBS_DIALS.fareTipFrac === undefined,
  'the flat tip roll dials are deleted');
{
  // LF, as the index stores it: the slice below is found by '\n}\n', which a
  // CRLF checkout hides, and the assertion would then read the whole file.
  const src = readFileSync(new URL('../client/js/jobs.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const code = src.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  ok(!code.includes('fareTipChance') && !code.includes('fareTipFrac'),
    'no fareTipChance/fareTipFrac anywhere in code (comments may cite history)');
  const start = code.indexOf('export function computeTipCents');
  const slice = code.slice(start, code.indexOf('\n}\n', start));
  ok(start >= 0 && !slice.includes('rng') && !slice.includes('Math.random'),
    'computeTipCents contains no rng / Math.random');
  const rideStart = code.indexOf('ride: true, fareRef: f');
  const rideSlice = code.slice(rideStart, code.indexOf('});', rideStart));
  ok(rideStart >= 0 && !rideSlice.includes('rng'), 'the fare completion path contains no rng');
}

// ---------- computeTipCents: pure + deterministic ----------
console.log('computeTipCents');
const FARE = 900; // cents
const perfect = { expectedSec: 20, elapsedSec: 20, collisions: 0, hits: 0, routedPx: 4000, travelledPx: 4000 };
const sloppy = { expectedSec: 20, elapsedSec: 41, collisions: 2, hits: 1, routedPx: 4000, travelledPx: 6100 };
{
  const a = computeTipCents(perfect, FARE);
  const b = computeTipCents(perfect, FARE);
  ok(JSON.stringify(a) === JSON.stringify(b), 'identical ride inputs → identical tip');
  ok(a.total === Math.round(FARE * JOBS_DIALS.tipMaxFrac), `a perfect ride tips the full dial pool (${a.total}¢)`);
  ok(a.quality === 1 && a.scores.fast === 1 && a.scores.clean === 1 && a.scores.direct === 1,
    'a perfect ride scores 1 across fast/clean/direct');
  ok(a.components.fast + a.components.clean + a.components.direct === a.total,
    'itemized components sum to the tip paid');
  const s = computeTipCents(sloppy, FARE);
  ok(s.total < a.total, `a sloppy ride tips strictly less (${s.total}¢ < ${a.total}¢)`);
  ok(s.components.fast + s.components.clean + s.components.direct === s.total,
    'sloppy components still sum to the tip paid');
  ok(s.scores.clean < a.scores.clean && s.scores.fast < a.scores.fast && s.scores.direct < a.scores.direct,
    'every sloppy score is worse than the clean one');
  const worse = computeTipCents({ ...sloppy, collisions: 5 }, FARE);
  ok(worse.total <= s.total, 'more collisions never tip more');
  const floor = computeTipCents({ expectedSec: 20, elapsedSec: 400, collisions: 9, hits: 9, routedPx: 4000, travelledPx: 90000 }, FARE);
  ok(floor.scores.clean === 0, 'the clean score floors at exactly zero under penalty pile-up');
  ok(floor.total < a.total * 0.03, `a catastrophic ride tips almost nothing (${floor.total}¢ vs ${a.total}¢ perfect)`);
  // component-sum invariant across a sweep
  const r = lcg(99);
  let sums = true;
  for (let i = 0; i < 300; i += 1) {
    const m = {
      expectedSec: 5 + r() * 40, elapsedSec: 5 + r() * 80,
      collisions: Math.floor(r() * 4), hits: Math.floor(r() * 2),
      routedPx: 1000 + r() * 6000, travelledPx: 1000 + r() * 9000,
    };
    const t = computeTipCents(m, 100 + Math.floor(r() * 2000));
    if (t.components.fast + t.components.clean + t.components.direct !== t.total) sums = false;
    if (t.total < 0 || t.total > Math.round(2000 * JOBS_DIALS.tipMaxFrac) + 1) sums = false;
  }
  ok(sums, 'components sum to the total across 300 swept rides; tip stays inside the dial pool');
}

// ---------- end-to-end: the wired shift ----------
console.log('trike shift (wired)');
const nodes = [];
for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
  nodes.push({ id: `n${r}${c}`, x: c * 800, y: r * 600 });
}
const edges = [];
for (let r = 0; r < 3; r += 1) for (let c = 0; c < 3; c += 1) {
  if (c < 2) edges.push([`n${r}${c}`, `n${r}${c + 1}`]);
  if (r < 2) edges.push([`n${r}${c}`, `n${r + 1}${c}`]);
}
const graph = createStreetGraph(nodes, edges);
const places = [
  { node: 'n00', name: 'Main & Hastings' }, { node: 'n02', name: 'Gore & Hastings' },
  { node: 'n11', name: 'Carnegie corner' }, { node: 'n20', name: 'Pender & Carrall' },
  { node: 'n22', name: 'the depot corner' },
];
const mkChar = () => ({ name: 'tip-char', cash: 0, tier: 'T1', respect: {} });

function runShift(sabotage) {
  const sys = createJobSystem({ graph, places, rng: lcg(23) });
  const char = mkChar();
  const res = sys.startTrikeShift(char, 'n00');
  if (!res.ok) return null;
  let steps = 0; let sabotaged = false;
  while (res.job.state !== 'done' && steps < 400000) {
    sys.update(0.25); steps += 1;
    if (sabotage && !sabotaged) {
      const t = sys.reportRideMetrics(res.job.id, { collisions: 2, hits: 1, extraSec: 20, extraPx: 4000 });
      if (t) sabotaged = true;
    }
  }
  return { sys, char, job: res.job, sabotaged };
}
{
  const clean1 = runShift(false);
  const clean2 = runShift(false);
  const fares1 = clean1.sys.receipts.filter((x) => x.kind === 'trike');
  const fares2 = clean2.sys.receipts.filter((x) => x.kind === 'trike');
  ok(fares1.length === JOBS_DIALS.faresPerShift, 'shift runs its fares');
  ok(fares1.every((f) => f.tipBreakdown
    && f.tipBreakdown.fast + f.tipBreakdown.clean + f.tipBreakdown.direct === f.tipCents),
  'every fare receipt itemizes a tip that sums to the tip paid');
  ok(fares1.every((f) => f.rideMetrics && f.rideMetrics.routedM > 0 && f.rideMetrics.elapsedSec > 0),
    'every fare receipt carries the ride metrics behind the tip');
  ok(fares1.every((f) => f.tipCents > 0 && f.tipQuality > 0.9),
    'the on-rails ride is clean and fast, and the tip says so');
  ok(JSON.stringify(fares1.map((f) => f.tipCents)) === JSON.stringify(fares2.map((f) => f.tipCents)),
    'two identical shifts tip identically, fare for fare');
  const sloppyRun = runShift(true);
  ok(sloppyRun.sabotaged, 'the sabotage report landed on a live ride');
  const sf = sloppyRun.sys.receipts.filter((x) => x.kind === 'trike')[0];
  ok(sf.tipCents < fares1[0].tipCents,
    `the sabotaged first fare tips strictly less than the clean one (${sf.tipCents}¢ < ${fares1[0].tipCents}¢)`);
  ok(sf.rideMetrics.collisions === 2 && sf.rideMetrics.hits === 1,
    'the receipt names the collisions and hits that cost the tip');
  ok(sloppyRun.sys.reportRideMetrics('nope', { collisions: 1 }) === null,
    'reporting against an unknown job is a null, not a throw');
}

console.log(`\ntip_test: ${checks} checks, ${process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
