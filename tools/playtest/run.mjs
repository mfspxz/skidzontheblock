// WO-P runner — executes the embodied run-set against dist/ and
// writes: recordings -> ~/workspace/skidz-playtest-scratch/runs/
// (session.jsonl, screenshots, summary.json per run); scorecards +
// run index -> tools/playtest/runs/<build>/ (committed data).
// Usage: node run.mjs [--sessions S1-first-fifteen,S6-death-and-after]
//                     [--seeds 1] [--soak-minutes 15] [--explore-minutes 12]
//                     [--only-scorecards]  (rebuild scorecards from scratch summaries)
import { mkdir, writeFile, readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { startServer, Session, buildId, TARGETS, SCRATCH, REPO } from './harness.mjs';
import { SESSIONS } from './sessions.mjs';
import { buildScorecards, scorecardsMarkdown } from './scorecards.mjs';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const build = buildId();
const outDir = join(REPO, 'tools', 'playtest', 'runs', build);
await mkdir(outDir, { recursive: true });

async function collectSummaries() {
  const base = join(SCRATCH, 'runs', build);
  const out = [];
  if (!existsSync(base)) return out;
  for (const sess of await readdir(base)) {
    for (const persona of await readdir(join(base, sess)).catch(() => [])) {
      for (const seedDir of await readdir(join(base, sess, persona)).catch(() => [])) {
        const f = join(base, sess, persona, seedDir, 'summary.json');
        if (existsSync(f)) out.push(JSON.parse(await readFile(f, 'utf8')));
      }
    }
  }
  return out;
}

if (!args['only-scorecards']) {
  const wanted = args.sessions ? String(args.sessions).split(',') : SESSIONS.map(s => s.id);
  const { server, url } = await startServer();
  const serverObj = { url };
  for (const def of SESSIONS) {
    if (!wanted.includes(def.id)) continue;
    const seeds = Number(args.seeds || def.seeds || 1);
    for (let seed = 1; seed <= seeds; seed++) {
      console.log(`[playtest] ${def.id} persona=${def.persona} clock=${def.clock} seed=${seed} build=${build}`);
      const session = await Session.start({ server: serverObj, build, sessionId: def.id, persona: def.persona, seed, clock: def.clock, offline: !!def.offline, blockExternal: def.blockExternal });
      let result;
      try {
        result = await def.run(session, { soakMinutes: Number(args['soak-minutes'] || 15), exploreMinutes: Number(args['explore-minutes'] || 12) });
      } catch (e) {
        result = { verdict: 'FAIL', steps: [{ name: 'session-body', ok: false, detail: 'threw: ' + e.message }], metrics: {} };
      }
      const summary = await session.finish(result.verdict, result.steps);
      summary.metrics = result.metrics || {};
      // finish() already wrote summary.json without metrics; rewrite with them.
      await writeFile(join(summary.dir, 'summary.json'), JSON.stringify(summary, null, 1));
      console.log(`[playtest]   -> ${result.verdict} (${(result.steps || []).filter(s => s.ok).length}/${(result.steps || []).length} steps ok) dir=${summary.dir}`);
    }
  }
  server.close();
}

const summaries = await collectSummaries();
const sc = await buildScorecards({ build, summaries, targets: TARGETS });
await writeFile(join(outDir, 'scorecards.json'), JSON.stringify(sc, null, 1));
await writeFile(join(outDir, 'scorecards.md'), scorecardsMarkdown(sc));
await writeFile(join(outDir, 'runs-index.json'), JSON.stringify({ build, generatedAt: new Date().toISOString(), summaries: summaries.map(s => ({ session: s.session, persona: s.persona, seed: s.seed, clock: s.clock, verdict: s.verdict, stepsOk: (s.steps || []).filter(x => x.ok).length, stepsTotal: (s.steps || []).length, oracleHits: s.oracleHits, deaths: s.deaths, dir: s.dir })) }, null, 1));
console.log(`[playtest] scorecards -> ${outDir}/scorecards.md (${sc.unplayed.length} UNPLAYED: ${sc.unplayed.join(', ')})`);
