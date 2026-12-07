// TOOLING-STATUS — every dependency outside this repo, probed live, or GAP.
//
// WHY THIS EXISTS. On 2026-12-06 a clean build of `tools/rust` from a
// fresh clone failed with `error: no matching package named
// ref-https-transport` and no pointer to what was missing: Cargo.toml:94
// resolves a sibling workspace two directories above the repo root, and
// nothing in-tree said so. A gap that is not NAMED is indistinguishable
// from a defect — and a suite that crashes reads like a broken game.
//
// So this file declares each external dependency, probes it on every run
// (`existsSync` plus a real `--version`, or a live request to the address a
// server actually reads out of its own source — never a doc or a remembered
// install), and states which lane degrades without it and the repair.
// No secret value is ever printed: credential rows report presence and
// size only.
//
// Exit codes (the gate convention used across tools/*_test.mjs):
//   0  every required dependency is present (an optional corpus may still be
//      absent — the summary names how many, and the rows name the consequence)
//   2  a dependency is absent — the lanes named below are GAP, and no
//      receipt may quote them as green
//   1  a probe threw, i.e. a bug in this file
//
// Run: node tools/tooling_status.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const PARENT = resolve(ROOT, '..'); // estate-repos/ — where Cargo's sibling path lands
const win = process.platform === 'win32';

function sh(cmd, args) {
  try {
    return { ok: true, out: execFileSync(cmd, args, { encoding: 'utf8', stdio: 'pipe', timeout: 20000 }).trim() };
  } catch (e) {
    return { ok: false, out: (e.stderr || e.message || '').toString().split('\n')[0].slice(0, 160) };
  }
}
const onPath = (exe) => sh(win ? 'where.exe' : 'which', [exe]);
const sizeOf = (p) => { try { return `${statSync(p).size} bytes`; } catch { return '?'; } };

// Cargo.toml is the contract. Read the literal out of it rather than
// hardcoding it, so the row cannot stay green after the path moves.
function cargoSiblingPath() {
  const toml = readFileSync(join(ROOT, 'tools/rust/Cargo.toml'), 'utf8');
  const m = toml.match(/^ref-https-transport\s*=\s*\{\s*path\s*=\s*"([^"]+)"/m);
  return m ? m[1] : null;
}

const DEPS = [
  {
    id: 'node',
    needs: 'required',
    probe: () => {
      const n = sh(process.execPath, ['--version']);
      return { present: n.ok, where: process.execPath, detail: n.ok ? n.out : `node unreadable (${n.out})` };
    },
    lane: 'every tools/*_test.mjs gate, tools/boot_test.mjs, and this ledger',
    when: 'absent → nothing runs. Recorded rather than assumed: the suites are ESM and use top-level await.',
    repair: 'install Node 20+ (this lane ran on ' + process.version + ')',
  },
  {
    id: 'python3',
    needs: 'required',
    probe: () => {
      for (const exe of ['python', 'python3']) {
        const c = onPath(exe);
        if (!c.ok) continue;
        const v = sh(exe, ['--version']);
        if (v.ok) return { present: true, where: exe, detail: v.out };
      }
      return { present: false, where: 'PATH', detail: 'no python on PATH' };
    },
    lane: 'client/tools/supdox.py — it regenerates the brand card in client/docs/BRAND.md from the shipped surfaces',
    when: 'absent → the brand card goes stale silently; docs quote whatever the last run left there.',
    repair: 'install Python 3.12 (only the stdlib is used by supdox.py)',
  },
  {
    id: 'rust-toolchain',
    needs: 'required',
    probe: () => {
      const c = onPath('cargo');
      if (!c.ok) return { present: false, where: 'PATH', detail: `cargo missing (${c.out})` };
      const v = sh('cargo', ['--version']);
      return { present: v.ok, where: 'PATH', detail: v.out };
    },
    lane: 'tools/rust (crate skidz-tools): build-corners compiles client/data/corners.json from the committed anchors',
    when: 'absent → the corner compiler is GAP. The shipped corners.json still checks against its own content; only regeneration is lost.',
    repair: 'rustup default stable',
  },
  {
    id: 'organelles-sibling',
    needs: 'required',
    probe: () => {
      const declared = cargoSiblingPath();
      if (!declared) {
        return { present: false, where: 'tools/rust/Cargo.toml', detail: 'no ref-https-transport path declaration found — this row cannot verify anything' };
      }
      const dir = resolve(ROOT, 'tools/rust', declared);
      const clone = resolve(dir, '..', '..');
      let origin = 'unknown';
      try {
        origin = execFileSync('git', ['-C', clone, 'config', '--get', 'remote.origin.url'],
          { encoding: 'utf8', stdio: 'pipe', timeout: 10000 }).trim().replace(/^https:\/\/github\.com\//, '');
      } catch { /* not a git clone — reported below */ }
      return {
        present: existsSync(dir),
        where: dir,
        detail: existsSync(dir)
          ? `Cargo.toml:94 wants "${declared}" → satisfied${origin === 'unknown' ? ' by a local directory (not a git clone)' : ` by ${origin}`}`
          : `Cargo.toml:94 wants "${declared}" and ${dir} does not exist — a clone of this repo alone cannot build tools/rust`,
      };
    },
    lane: 'tools/rust — the whole skidz-tools crate, therefore build-corners and any "two compiles byte-identical" leg',
    when: 'absent → cargo fails with `no matching package named ref-https-transport`, which names neither the fix nor the lane. Treat the Rust legs as GAP, not FAIL.',
    repair: 'git clone --depth 1 https://github.com/mfspxz/lucidota-organelles.git "' + join(PARENT, 'organelles') + '"  (the repo must be named organelles; mfspxz/organelles is an empty placeholder)',
  },
  {
    id: 'build-corners-binary',
    needs: 'optional', // a build product, like dist/ — required rows are host tools
    probe: () => {
      const p = join(ROOT, 'tools/rust', 'target', 'release', `build-corners${win ? '.exe' : ''}`);
      return { present: existsSync(p), where: p, detail: existsSync(p) ? sizeOf(p) : 'not built' };
    },
    lane: 'regenerating client/data/corners.json and data/corners.json after any anchor change',
    when: 'absent → the record can be checked against its own stamp (tools/measure_zone_coverage.mjs) but not recompiled.',
    repair: 'cd tools/rust && cargo build --release --offline',
  },
  {
    id: 'bundle-dist',
    needs: 'optional',
    probe: () => {
      const p = join(ROOT, 'dist', 'js', 'main.js');
      return { present: existsSync(p), where: p, detail: existsSync(p) ? sizeOf(p) : 'no dist/ in this tree' };
    },
    lane: 'tools/bundle_test.mjs — the offline-bundle gate (49 checks, prints BUNDLE OK n/n)',
    when: 'absent → bundle_test crashes with ERR_MODULE_NOT_FOUND at its first dist import instead of reporting the bundle lane as untested. It is not evidence of a bundle defect.',
    repair: 'dist/ is frozen by the release lane (skidz-rc tools/freeze.mjs), not by this repo; fetch that artifact or skip the bundle gate and say so.',
  },
  {
    // The path is read out of credits_test.mjs, not written here, so the row
    // cannot stay green after the test starts looking somewhere else.
    id: 'proof-ledger-sibling',
    needs: 'optional', // a corpus outside the repo, like dist/
    probe: () => {
      const src = readFileSync(join(ROOT, 'tools', 'credits_test.mjs'), 'utf8').replace(/\r\n/g, '\n');
      const m = src.match(/const manifestUrl = new URL\('([^']+)', import\.meta\.url\)/);
      if (!m) {
        return { present: false, where: 'tools/credits_test.mjs', detail: 'no manifestUrl declaration found — this row cannot verify anything' };
      }
      const p = resolve(ROOT, 'tools', m[1]);
      if (!existsSync(p)) {
        return { present: false, where: p, detail: `credits_test.mjs wants "${m[1]}" (→ ${p}) and it does not exist — the wall is unverified against the real manifest on this host` };
      }
      const rows = readFileSync(p, 'utf8').split('\n').filter(Boolean).length;
      return { present: true, where: p, detail: `${rows} manifest rows, ${sizeOf(p)}` };
    },
    lane: 'tools/credits_test.mjs — the credits-wall-vs-proof-ledger leg (the hashes on the wall checked against the sealed manifest)',
    when: 'absent → credits_test exits 2 and its remaining legs still run; the wall hashes are self-consistent but NOT reconciled against the ledger. No receipt may claim the wall is ledger-verified on such a host.',
    repair: 'fetch the proof-ledger corpus to "' + join(PARENT, 'proof-ledger') + '" (it is a sibling corpus outside this repo, never a copy of it committed in-tree), or state the skip in the receipt.',
  },
  {
    // The path is read out of serve_c2.py rather than written here, so this row
    // cannot stay green after that literal moves (proof-ledger-sibling doctrine).
    id: 'shambhala-corpus',
    needs: 'optional', // a corpus outside the repo, like proof-ledger-sibling
    probe: () => {
      const src = readFileSync(join(ROOT, 'client', 'c2', 'serve_c2.py'), 'utf8').replace(/\r\n/g, '\n');
      const m = src.match(/^OPERATOR_ROOT = r"([^"]+)"/m);
      if (!m) {
        return { present: false, where: 'client/c2/serve_c2.py', detail: 'no OPERATOR_ROOT declaration found — this row cannot verify anything' };
      }
      const declared = process.env.SKIDZ_SHAMBHALA_ROOT;
      const tried = declared ? [declared] : [join(ROOT, 'client', 'c2', 'shambhala'), m[1]];
      for (const cand of tried) {
        const geo = join(cand, 'geojson_raw');
        if (!existsSync(geo)) continue;
        const files = readdirSync(geo).filter((f) => f.endsWith('.geojson'));
        let features = 0;
        for (const f of files) {
          try {
            features += (JSON.parse(readFileSync(join(geo, f), 'utf8')).features || []).length;
          } catch { /* an unreadable layer counts zero, never crashes the row */ }
        }
        return { present: true, where: geo, detail: `${files.length} layers, ${features} features` };
      }
      return { present: false, where: m[1], detail: `no geojson_raw under ${tried.join(' or ')}` };
    },
    lane: 'client/serve_demo.py — the C2 layer index (/api/layers, /geojson/*) and the ODIN survey tabs (/layers/*, /zones)',
    when: 'absent → the unified host still boots and the game, suite pages and the committed 18-node tour serve; /layers/* and /zones answer 503 survey-corpus-absent and /api/layers reports source "absent" with 0 features. No receipt may quote 13 layers / 1,411 features on such a host.',
    repair: 'fetch the restoration corpus to the OPERATOR_ROOT path declared in client/c2/serve_c2.py, or vendor geojson_raw as client/c2/shambhala/, or export SKIDZ_SHAMBHALA_ROOT.',
  },
  {
    // The upstream literal is read out of serve_demo.py rather than written here,
    // so this row cannot stay green after that proxy is re-pointed
    // (shambhala-corpus doctrine). A service, not a file: absence is normal on a
    // machine that never loaded the model, and the page says so itself.
    id: 'model-server',
    needs: 'optional',
    probe: async () => {
      const src = readFileSync(join(ROOT, 'client', 'serve_demo.py'), 'utf8').replace(/\r\n/g, '\n');
      const m = src.match(/^UPSTREAM = "([^"]+)"/m);
      if (!m) {
        return { present: false, where: 'client/serve_demo.py', detail: 'no UPSTREAM declaration found — this row cannot verify anything' };
      }
      const target = `${m[1].replace(/\/$/, '')}/v1/models`;
      const t0 = Date.now();
      try {
        const res = await fetch(target, { signal: AbortSignal.timeout(2500) });
        return res.ok
          ? { present: true, where: target, detail: `model server answering ${res.status} in ${Date.now() - t0} ms` }
          : { present: false, where: target, detail: `port answered ${res.status} — server up, model not served` };
      } catch (e) {
        return { present: false, where: target, detail: `not answering (${String((e && e.message) || e).split('\n')[0].slice(0, 80)})` };
      }
    },
    lane: 'client/mind.html — the ESTATEMIND chat, proxied same-origin through /llama/* (launched per client/docs/DEMO-RUNBOOK.md)',
    when: 'absent → /mind.html still renders and refuses loudly instead of inventing an answer, and /llama/* returns 502 with the reason. No receipt may quote tokens-per-second or a LoRA answer from such a host.',
    repair: 'start llama-server on the UPSTREAM address in client/serve_demo.py (the command and the model/LoRA sizes are in client/docs/DEMO-RUNBOOK.md), or state the skip in the receipt.',
  },
  {
    // Proves the ledger is a check and not a wish. organelles-sibling
    // reads its path out of Cargo.toml; if that declaration is renamed
    // or dropped, the row would otherwise report ok off a directory no
    // build consults. This row goes red first when that happens.
    id: 'tooling-status-selftest',
    needs: 'required',
    probe: () => {
      const declared = cargoSiblingPath();
      const toml = readFileSync(join(ROOT, 'tools/rust/Cargo.toml'), 'utf8');
      const anchored = !!declared && /\{\s*path\s*=\s*"\.\.\/\.\.\/\.\.\//.test(toml);
      const rowParsed = DEPS.some((d) => d.id === 'organelles-sibling');
      return {
        present: anchored && rowParsed,
        where: 'tools/rust/Cargo.toml',
        detail: anchored && rowParsed
          ? `organelles-sibling anchors on a real ../../../ path declaration (${declared})`
          : `anchor MISSING (declared=${declared || 'none'}, row parsed=${rowParsed}) — organelles-sibling would report ok off a path nothing reads`,
      };
    },
    lane: 'the credibility of every "ok" this file prints',
    when: 'absent → this suite exits 2. A ledger that cannot detect drift is worse than none, because receipts quote it as evidence.',
    repair: 're-point cargoSiblingPath() at the new dependency spelling in tools/rust/Cargo.toml',
  },
];

let bad = 0;
let gaps = 0;
let optGaps = 0;
console.log(`tooling_status — ${DEPS.length} dependencies probed on ${process.platform} (${win ? 'windows' : 'posix'}), repo ${ROOT}\n`);
for (const d of DEPS) {
  let r;
  try {
    r = await d.probe();
  } catch (e) {
    console.log(`  ERROR ${d.id}: ${e.message.split('\n')[0]}`);
    bad += 1;
    continue;
  }
  const tag = r.present ? 'ok  ' : (d.needs === 'required' ? 'GAP ' : 'opt ');
  if (!r.present && d.needs === 'required') gaps += 1;
  if (!r.present && d.needs !== 'required') optGaps += 1;
  console.log(`  ${tag}${d.id}: ${r.detail}`);
  console.log(`      lane: ${d.lane}`);
  if (!r.present) {
    console.log(`      consequence: ${d.when}`);
    console.log(`      repair: ${d.repair}`);
  }
  console.log(`      probed: ${r.where}`);
}
const verdict = bad ? 'BUG' : gaps ? 'GAPS NAMED (exit 2)'
  : optGaps ? `${optGaps} OPTIONAL DEPENDENCY ABSENT (named above, exits 0 — the lanes degrade honestly)`
  : 'ALL PRESENT';
console.log(`\ntooling_status: ${DEPS.length} probed, ${gaps} required gap(s), ${bad} probe error(s) — ${verdict}`);
if (bad) process.exit(1);
if (gaps) process.exit(2);
