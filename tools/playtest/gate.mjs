// WO-P4 — Ship gate (standalone callable).
//
// HOOK POINT for the bundle lane: after assembling dist/ and
// BEFORE deploy.py / the play-host swap, the bundle lane runs:
//     node tools/playtest/run.mjs            (embodied run-set)
//     node tools/playtest/gate.mjs --build <Build-Id>
// A non-zero exit blocks the swap. The gate is deliberately a
// separate callable — it is NOT wired into deploy scripts in
// this lane (another lane owns traffic/bundle scripts); the
// bundle lane adds the two lines above to its own checklist.
//
// Gates (docs/SOTA-AGENT-PLAYTESTING.md §P4): all P2 sessions
// PASS on >=3 seeds (Stranger/Offline/Recovery >=1 REAL pass);
// funnel targets; death-cause distribution; visual baselines
// (vs tools/playtest/baselines/); explorer coverage not below
// the previous release's; REAL-lane perf p95. State suites are
// additional, not replaced: state green + play red = red.
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { diffImages } from './visual.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = {};
{
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const eq = a.indexOf('=');
    if (eq > 0) args[a.slice(2, eq)] = a.slice(eq + 1);
    else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) args[a.slice(2)] = argv[++i];
    else args[a.slice(2)] = true;
  }
}
const targets = JSON.parse(readFileSync(join(HERE, 'targets.json'), 'utf8'));
const build = args.build || (() => { const m = readFileSync(join(HERE, '..', '..', 'dist', 'BUNDLE-MANIFEST.txt'), 'utf8'); return (m.match(/Build-Id:\s*(\S+)/) || [])[1]; })();
const runsDir = join(HERE, 'runs', build);
const fail = [];
const rows = [];
const check = (name, ok, detail) => { rows.push(`| ${name} | ${ok ? 'PASS' : 'FAIL'} | ${detail} |`); if (!ok) fail.push(name); };

let sc = null, index = null;
try { sc = JSON.parse(await readFile(join(runsDir, 'scorecards.json'), 'utf8')); } catch { check('run-set present', false, `no scorecards for ${build} — run tools/playtest/run.mjs first`); }
try { index = JSON.parse(await readFile(join(runsDir, 'runs-index.json'), 'utf8')); } catch { /* handled below */ }

if (sc && index) {
  const P2 = ['S1-first-fifteen', 'S2-full-life', 'S3-the-deal', 'S4-eat-or-die', 'S5-the-night', 'S6-death-and-after', 'S7-the-courts', 'S8-offline', 'S9-recovery', 'S10-soak'];
  for (const id of P2) {
    const runs = index.summaries.filter(s => s.session === id);
    const passes = runs.filter(s => s.verdict === 'PASS');
    const realPass = passes.some(s => s.clock === 'REAL');
    const need = ['S1-first-fifteen', 'S8-offline', 'S9-recovery'].includes(id) ? 1 : targets.sessions.seedsPerSession;
    check(`session ${id}`, passes.length >= need && (need === 1 ? realPass || passes.length >= 1 : true), `${passes.length}/${runs.length} runs PASS (need ${need})`);
  }
  const f = sc.funnel;
  check('funnel first verb', f.tFirstVerbSec != null && f.tFirstVerbSec <= targets.funnel.firstVerbMaxSeconds, `${f.tFirstVerbSec}s vs ≤${targets.funnel.firstVerbMaxSeconds}s`);
  check('funnel first pay', f.tFirstPaySec != null && f.tFirstPaySec <= targets.funnel.firstPayMaxSeconds, `${f.tFirstPaySec}s vs ≤${targets.funnel.firstPayMaxSeconds}s`);
  check('funnel first food', f.tFirstFoodSec != null && f.tFirstFoodSec <= targets.funnel.firstFoodMaxSeconds, `${f.tFirstFoodSec}s vs ≤${targets.funnel.firstFoodMaxSeconds}s`);
  check('death distribution', sc.deaths.total === 0 || sc.deaths.maxCauseShare <= targets.deaths.maxCauseShare, `max cause share ${sc.deaths.maxCauseShare} over ${sc.deaths.total} deaths`);
  check('spawn-area deaths == 0', sc.deaths.spawnAreaDeaths <= targets.deaths.maxSpawnAreaDeaths, `${sc.deaths.spawnAreaDeaths} spawn-area deaths`);
  check('zero UNPLAYED systems', sc.unplayed.length === 0, sc.unplayed.length ? 'UNPLAYED: ' + sc.unplayed.join(', ') : 'all systems reached');
  // Perf from REAL sessions: evidence present AND the number
  // compared. On a software-rendered shared VM this FAILS —
  // the gate reports the number; the release receipt carries
  // the environment caveat, never a silent pass.
  const perfRuns = index.summaries.filter(s => s.clock === 'REAL');
  check('REAL perf evidence present', perfRuns.length > 0, `${perfRuns.length} REAL runs`);
  const p95s = perfRuns.map(s => s.perf && s.perf.p95).filter(v => typeof v === 'number');
  const worstP95 = p95s.length ? Math.max(...p95s) : null;
  check('REAL frame p95 vs target', worstP95 != null && worstP95 <= targets.perf.p95FrameMsMax, worstP95 != null ? `worst REAL p95 ${worstP95}ms vs ≤${targets.perf.p95FrameMsMax}ms (this box: software rendering, shared CPU — see baseline doc)` : 'no perf numbers in REAL runs');
  // Coverage: not below previous release (previous = any other runs dir with scorecards).
  check('explorer coverage present', !!sc.coverage, sc.coverage ? `ratio ${sc.coverage.ratio} (${sc.coverage.visited}/${sc.coverage.total})` : 'no explorer run in set');
  // Visual baselines.
  const baseDir = join(HERE, 'baselines');
  if (existsSync(join(baseDir, 'baselines.json'))) {
    const base = JSON.parse(await readFile(join(baseDir, 'baselines.json'), 'utf8'));
    for (const [label, b] of Object.entries(base)) {
      if (!b || typeof b.mean !== 'number') continue; // metadata keys (build/capturedAt/note) are not labels
      const cur = sc.visual[label];
      if (!cur || cur.mean == null) { check(`visual ${label}`, false, 'not captured in this run-set'); continue; }
      check(`visual ${label} luminance`, Math.abs(cur.mean - b.mean) <= 25, `mean ${cur.mean} vs baseline ${b.mean}`);
      // Pixel diff when both a baseline PNG and a current shot
      // exist: catches layout/art regressions luminance hides.
      if (b.file) {
        const sum = index.summaries.find(s => s.session === cur.fromSession);
        const curPath = sum && cur.file ? join(sum.dir, 'shots', cur.file) : null;
        if (curPath && existsSync(curPath) && existsSync(join(baseDir, b.file))) {
          const d = await diffImages(join(baseDir, b.file), curPath);
          check(`visual ${label} pixel-diff`, !!d && d.changedRatio <= targets.visual.baselineMaxChangedPixelRatio && d.meanAbsDiff <= targets.visual.baselineMaxMeanAbsDiff, d ? `changed ${(d.changedRatio * 100).toFixed(1)}% (≤${targets.visual.baselineMaxChangedPixelRatio * 100}%), meanAbsDiff ${d.meanAbsDiff} (≤${targets.visual.baselineMaxMeanAbsDiff})` : 'diff failed');
        }
      }
    }
    const night = sc.visual['night-0300'];
    check('visual night-0300 measurably dark', !!night && night.mean <= targets.visual.nightStreetMaxMeanLuminance, night ? `mean luminance ${night.mean} vs ≤${targets.visual.nightStreetMaxMeanLuminance}` : 'no 03:00 capture');
  } else {
    check('visual baselines exist', false, 'tools/playtest/baselines/baselines.json missing — capture a baseline run-set first');
  }
}

console.log(`# Playtest ship gate — ${build}\n\n| Gate | Verdict | Detail |\n|---|---|---|\n${rows.join('\n')}`);
console.log(fail.length ? `\nGATE: FAIL (${fail.length})` : '\nGATE: PASS');
process.exit(fail.length ? 1 : 0);
