// TOOLING-STATUS — every external dependency, probed live, or GAP.
//
// WHY THIS EXISTS. Three separate suites on this machine reported
// results that were really facts about the host, not about the game:
// nine gates read a baked `/home/hatch/workspace/…` root that only
// existed on the box that wrote them (findings F-10), the Rust corner
// compiler leg needed a sibling workspace that was never cloned
// (F-12), and the embodied/browser lanes point at caches that are not
// installed here at all. Each of those showed up as a FAIL or a
// missing line in a manifest. A gap that is not NAMED is
// indistinguishable from a defect, and that is how a green suite
// starts lying.
//
// So: one file declares every dependency outside this repo, probes it
// on every run, and states the repair. Nothing here trusts a doc or a
// remembered install — `existsSync` and a real `--version` call, the
// way the live APIs are probed. Nothing prints a secret value: the
// credential rows report presence and byte size only.
//
// Exit codes follow the gate convention (harness.md):
//   0  every required dependency is present
//   2  at least one dependency is absent — every lane that needs it
//      reports GAP, and no manifest may quote that lane as green
//   1  the probe itself broke (a bug in this file)
//
// Run: node tools/tooling_status.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const SCRATCH = resolve(ROOT, '..'); // skidz-rc-scratch/
const APPDATA = process.env.APPDATA || '';
const win = process.platform === 'win32';

function sh(cmd, args) {
  try {
    return { ok: true, out: execFileSync(cmd, args, { encoding: 'utf8', stdio: 'pipe', timeout: 20000 }).trim() };
  } catch (e) {
    return { ok: false, out: (e.stderr || e.message || '').toString().split('\n')[0].slice(0, 140) };
  }
}
const onPath = (exe) => sh(win ? 'where.exe' : 'which', [exe]);
const sizeOf = (p) => { try { return `${Math.round(statSync(p).size / 1024)} KiB`; } catch { return '?'; } };

// Where a repair step actually put a tool. Probing PATH alone reports a
// gap that this lane closed twenty minutes ago, and a ledger that lies
// about the machine is worse than no ledger.
function rcloneCandidates() {
  const dirs = (process.env.PATH || '').split(win ? ';' : ':').filter(Boolean);
  return [
    ...dirs.map((d) => join(d, win ? 'rclone.exe' : 'rclone')),
    join(SCRATCH, 'bin', win ? 'rclone.exe' : 'rclone'),
    join(APPDATA, 'rclone', win ? 'rclone.exe' : 'rclone'),
    'C:/Program Files/rclone/rclone.exe',
  ];
}
const GRAPHIFY_SCRIPTS = join(process.env.APPDATA || '', 'Python', 'Python312', 'Scripts');
// where.exe refuses an absolute path ("Invalid pattern"), so an absolute
// candidate is checked with existsSync and run directly; only a bare
// name goes through PATH.
function graphifyCli() {
  const cands = [
    join(GRAPHIFY_SCRIPTS, win ? 'graphify.exe' : 'graphify'),
    win ? 'graphify.exe' : 'graphify',
  ];
  for (const c of cands) {
    const absolute = /[\\/]/.test(c);
    if (absolute ? !existsSync(c) : !onPath(c).ok) continue;
    const v = sh(c, ['--version']);
    if (v.ok) return { cli: c, version: v.out.split('\n')[0] };
  }
  return null;
}

// The ledger. `lane` names what silently degrades without it; `when`
// records what the gates do instead of passing.
const DEPS = [
  {
    id: 'organelles-workspace',
    needs: 'required',
    probe: () => {
      const p = join(SCRATCH, 'organelles', 'crates', 'ref-https-transport');
      let origin = 'unknown';
      try {
        origin = execFileSync('git', ['-C', join(SCRATCH, 'organelles'), 'config', '--get', 'remote.origin.url'],
          { encoding: 'utf8', stdio: 'pipe', timeout: 10000 }).trim().replace(/^https:\/\/github\.com\//, '');
      } catch { /* absent — reported below */ }
      return {
        present: existsSync(p),
        where: p,
        detail: existsSync(p)
          ? `satisfied by ${origin || 'a local clone'} — Cargo.toml wants the directory name "organelles", and mfspxz/organelles itself is an empty placeholder`
          : 'sibling workspace not cloned',
      };
    },
    lane: 'tools/zone_derivation_test.mjs — the "two compiles byte-identical" determinism leg (Cargo.toml:94)',
    when: 'absent → zone_derivation_test exits 2 with this named (findings F-12). The other 40 zone checks still run.',
    repair: `git clone --depth 1 https://github.com/mfspxz/lucidota-organelles.git "${join(SCRATCH, 'organelles')}"`,
  },
  {
    id: 'build-corners-binary',
    needs: 'required',
    probe: () => {
      const p = join(ROOT, 'tools', 'rust', 'target', 'release', `build-corners${win ? '.exe' : ''}`);
      return { present: existsSync(p), where: p, detail: existsSync(p) ? sizeOf(p) : 'not built' };
    },
    lane: 'the corner compiler that derives client/data/corners.json from the committed anchors',
    when: 'absent → determinism leg is GAP (F-12); the shipped corners.json is then only checked against its own committed content hash.',
    repair: 'cd tools/rust && cargo build --release',
  },
  {
    id: 'rust-toolchain',
    needs: 'required',
    probe: () => {
      const c = onPath('cargo');
      return { present: c.ok, where: 'PATH', detail: c.ok ? c.out : `cargo missing (${c.out})` };
    },
    lane: 'build-corners, and any from-scratch Rust round after the Python round is verified',
    when: 'absent → every Rust leg is GAP; the Python/JS rounds are unaffected and still gate the bundle.',
    repair: 'rustup default stable (toolchain is host-native: MSVC on this box)',
  },
  {
    id: 'node',
    needs: 'required',
    probe: () => {
      const n = sh(process.execPath, ['--version']);
      return { present: n.ok, where: process.execPath, detail: n.out };
    },
    lane: 'every headless gate (335 suites) and the freeze tool',
    when: 'absent → nothing runs. Recorded rather than assumed because the gates are version-sensitive (ESM, top-level await).',
    repair: 'n/a — running under this node',
  },
  {
    id: 'tmp-dir',
    needs: 'required',
    probe: () => {
      const p = win ? 'C:\\tmp' : '/tmp';
      return { present: existsSync(p), where: p, detail: existsSync(p) ? 'writable storage stub target' : 'missing' };
    },
    lane: 'the storage stubs in tools/boot_test.mjs and friends (they write saves here)',
    when: 'absent → boot harnesses throw before the first assertion, which reads like a game defect.',
    repair: 'mkdir -p /c/tmp',
  },
  {
    id: 'rclone',
    needs: 'optional',
    probe: () => {
      const hits = [];
      for (const c of rcloneCandidates()) {
        if (existsSync(c)) hits.push(c);
      }
      const r = onPath('rclone');
      const bin = r.ok ? (r.out.split('\n')[0] || 'PATH') : hits[0];
      const conf = join(APPDATA, 'rclone', 'rclone.conf');
      const hasConf = existsSync(conf);
      let detail;
      if (bin) {
        const v = r.ok ? r.out.split('\n')[0] : sh(bin, ['version']).out.split('\n')[0];
        detail = `${v || 'rclone present'}, ${existsSync(bin) ? sizeOf(bin) : 'on PATH'}; remote config ${hasConf ? `present (${sizeOf(conf)})` : 'ABSENT — no remotes defined'}`;
      } else {
        detail = `binary missing (searched PATH, ${join(SCRATCH, 'bin')}, %APPDATA%\\rclone, Program Files); config ${hasConf ? `present (${sizeOf(conf)})` : 'absent'}`;
      }
      return {
        present: !!bin,
        where: bin || conf,
        detail,
      };
    },
    lane: 'the estate corpus on Google Drive (KE-003 / ATLAS file IDs, Shambhala map data) — several brief answers live there',
    when: 'absent → Drive-sourced facts stay GAP. Nothing is substituted from local files to fill them (standing constraint).',
    repair: 'installed by this lane at skidz-rc-scratch/bin/rclone.exe (v1.76.0, SHA-256 8b4fd273…a1dc, checked against downloads.rclone.org/MD5SUMS); put that dir on PATH or re-download from there',
  },
  {
    id: 'graphify',
    needs: 'optional',
    probe: () => {
      const hit = graphifyCli();
      const out = join(ROOT, 'graphify-out', 'graph.json');
      let age = 'absent';
      if (existsSync(out)) {
        const days = (Date.now() - statSync(out).mtimeMs) / 86400000;
        age = `present (${sizeOf(out)}, ${days.toFixed(1)} d since the last update)`;
      }
      return {
        present: !!hit,
        where: hit ? hit.cli : out,
        detail: `${hit ? hit.version || 'graphify CLI found' : `CLI not found (PATH + ${GRAPHIFY_SCRIPTS})`}; graph ${age}`,
      };
    },
    lane: 'the knowledge-graph memory layer agents.md mandates before reading files',
    when: 'absent → fall back to grep/read and say so; the wiki pages remain the source of record.',
    repair: 'export PATH="/c/Users/user/AppData/Roaming/Python/Python312/Scripts:$PATH" && graphify update .',
  },
  {
    id: 'playwright-chromium',
    needs: 'optional',
    probe: () => {
      const p = join(process.env.LOCALAPPDATA || '', 'ms-playwright');
      const hits = existsSync(p) ? (() => { try { return readdirSync(p); } catch { return ['unreadable']; } })() : [];
      return { present: hits.length > 0, where: p, detail: hits.length ? `browser cache: ${hits.join(', ')}` : 'no browser cache installed' };
    },
    lane: 'tools/playtest/ embodied sessions (real Chromium, real input, transition.mjs) — the lane that caught what headless could not',
    when: 'absent → the RC has headless proofs only. Browser verification (touch viewport, oldest profile, screenshots from actual play) stays an open brief item, never claimed.',
    repair: 'cd tools/playtest && npm install && npx playwright install chromium',
  },
  {
    // The Linux question, asked outright on 2026-12-06: "if the
    // Microsoft adapter isn't good enough, use h9 or LXCs." Probed, not
    // opined — because the F-12 "needs Linux" reading was wrong: the
    // gate needed a sibling clone that exists on GitHub, and cargo
    // 1.100.1 is native here. Kept as a row so the next genuinely
    // Linux-only lane is decided against measured hosts, not memory.
    id: 'linux-guest',
    needs: 'optional',
    probe: () => {
      const hosts = [];
      const wsl = existsSync('C:\\Windows\\System32\\wsl.exe') ? sh('wsl.exe', ['--list', '--quiet']) : null;
      const names = wsl && wsl.ok ? wsl.out.split('\n').map((s) => s.trim()).filter(Boolean) : [];
      if (names.length) hosts.push(`wsl2 distro(s): ${names.join(', ')}`);
      else if (wsl) hosts.push('wsl.exe present, no distro installed (Default Version 2; the adapter was cancelled mid-install 2026-12)');
      const docker = onPath('docker');
      if (docker.ok) hosts.push('docker CLI present');
      const podman = onPath('podman');
      if (podman.ok) hosts.push('podman CLI present');
      const h9 = onPath('h9');
      const zig = onPath('zig');
      if (h9.ok) hosts.push(`h9 present (${h9.out.split('\n')[0]})`);
      else if (zig.ok) hosts.push('zig present, h9 not built');
      return {
        present: hosts.length > 0 && names.length > 0,
        where: 'host probes',
        detail: hosts.length ? hosts.join(' | ') : 'no linux host at all',
      };
    },
    lane: 'anything that is genuinely Linux-only: a Linux-targeted build, the vendor box layout behind F-10, an LXC-shaped test bed',
    when: 'absent → run the lane natively where the toolchain exists (this box has MSVC cargo) or declare the leg GAP. h9 on Windows today means the hcpu emulator (WHP is draft) — right for sandboxing one static ELF tool, wrong for hosting a compiler; LXC needs a Linux kernel, so it is a VM decision, not a CLI install.',
    repair: 'cheapest real option on this machine: wsl --install -d Debian (platform already at Default Version 2). h9: clone progrium/hyper9, needs zig 0.17 + ./scripts/fetch.sh, and zig build mkroot (qemu) for anything but the ~44 builtin commands.',
  },
  {
    id: 'chromium-83',
    needs: 'optional',
    probe: () => {
      const env = process.env.SKIDZ_CHROMIUM_83 || '';
      const found = env && existsSync(env);
      return { present: !!found, where: env || 'SKIDZ_CHROMIUM_83 unset', detail: found ? 'oldest-supported profile available' : 'no pinned old Chromium on this host' };
    },
    lane: 'tools/chromium83_boot_test.mjs — "repeated on the oldest supported browser profile"',
    when: 'absent → the old-profile replay leg is GAP; the modern-profile wrapper is what actually ran.',
    repair: 'fetch the pinned 83 build, set SKIDZ_CHROMIUM_83 to its binary',
  },
  {
    id: 'shell-modules-fresh',
    needs: 'required',
    probe: () => {
      const r = sh(process.execPath, ['tools/shell_manifest.mjs', '--check']);
      return { present: r.ok, where: 'client/js/shell-modules.js', detail: r.ok ? r.out.split('\n')[0] : `drift: ${r.out}` };
    },
    lane: 'offline module linking for every client module (findings F-08)',
    when: 'drift → a returning player cannot link the graph offline. sw_guard fails the same way; fix with the generator, never by hand.',
    repair: 'node tools/shell_manifest.mjs',
  },
  {
    id: 'bundle-frozen',
    needs: 'required',
    probe: () => {
      const man = join(ROOT, 'dist', 'BUNDLE-MANIFEST.txt');
      if (!existsSync(man)) return { present: false, where: man, detail: 'no manifest — nothing is frozen' };
      const text = readFileSync(man, 'utf8');
      const buildId = (text.match(/Build-Id:\s*(\S+)/) || [, 'unreadable'])[1];
      // The freeze stamps only the SERVED copy: client/js/config.js
      // keeps the vN-0000000000 placeholder by design (that is the one
      // hashing normalization in the manifest). So "frozen and current"
      // means dist carries the real id AND source carries the matching
      // placeholder — comparing dist to source directly was my bug.
      const served = readFileSync(join(ROOT, 'dist', 'js', 'config.js'), 'utf8');
      const servedId = (served.match(/BUILD_ID = '([^']+)'/) || [, '?'])[1];
      const cfg = readFileSync(join(ROOT, 'client', 'js', 'config.js'), 'utf8');
      const cfgId = (cfg.match(/BUILD_ID = '([^']+)'/) || [, '?'])[1];
      const series = (buildId.match(/^skidz-bundle-v\d+/) || ['?'])[0];
      const current = servedId === buildId && cfgId === `${series}-0000000000`;
      return { present: current, where: 'dist/BUNDLE-MANIFEST.txt', detail: current
        ? `${buildId} served, source unstamped at ${cfgId}`
        : `manifest ${buildId} vs served ${servedId} vs source ${cfgId} — re-freeze, client changed after the stamp` };
    },
    lane: 'every "which build is this" claim in the receipts and the README',
    when: 'stale → the RC must be re-frozen before anything quotes a Build-Id (tools/freeze.mjs).',
    repair: 'node tools/freeze.mjs --version <N+1> --title "…" --gate "…" --provenance "…"',
  },
  {
    // Proves the ledger is a check and not a wish. bundle-frozen greps
    // config.js for a BUILD_ID declaration; if that line is renamed the
    // row's match falls back to a constant and it reports "ok" off
    // nothing it read. This row goes red first when that happens.
    id: 'tooling-status-selftest',
    needs: 'required',
    probe: () => {
      const cfg = readFileSync(join(ROOT, 'client', 'js', 'config.js'), 'utf8');
      const anchored = /BUILD_ID = '[^']*'/.test(cfg);
      const served = existsSync(join(ROOT, 'dist', 'js', 'config.js'))
        && /BUILD_ID = '[^']*'/.test(readFileSync(join(ROOT, 'dist', 'js', 'config.js'), 'utf8'));
      const rowParsed = DEPS.some((d) => d.id === 'bundle-frozen');
      return {
        present: anchored && served && rowParsed,
        where: 'tools/tooling_status.mjs',
        detail: anchored && served
          ? `bundle-frozen anchors on real BUILD_ID declarations in client and dist (${rowParsed ? 'row parsed' : 'ROW MISSING'})`
          : `anchor MISSING (client=${anchored}, dist=${served}) — bundle-frozen would report ok off a config it cannot read`,
      };
    },
    lane: 'the credibility of every "ok" this file prints, and every Gate line tools/freeze.mjs copies from it',
    when: 'absent → this suite exits 2. A ledger that cannot detect drift is worse than none, because a manifest quotes it as evidence.',
    repair: 're-point the bundle-frozen probe at the new BUILD_ID spelling in client/js/config.js and dist/js/config.js',
  },
];

let bad = 0;
let gaps = 0;
console.log(`tooling_status — ${DEPS.length} dependencies probed on ${process.platform} (${win ? 'windows' : 'posix'}), repo ${ROOT}\n`);
for (const d of DEPS) {
  let r;
  try {
    r = d.probe();
  } catch (e) {
    console.log(`  ERROR ${d.id}: ${e.message.split('\n')[0]}`);
    bad += 1;
    continue;
  }
  const tag = r.present ? 'ok  ' : (d.needs === 'required' ? 'GAP ' : 'opt ');
  if (!r.present) {
    if (d.needs === 'required') gaps += 1;
  }
  console.log(`  ${tag}${d.id}: ${r.detail}`);
  console.log(`      lane: ${d.lane}`);
  if (!r.present) {
    console.log(`      consequence: ${d.when}`);
    console.log(`      repair: ${d.repair}`);
  }
  console.log(`      probed: ${r.where}`);
}
console.log(`\ntooling_status: ${DEPS.length} probed, ${gaps} required gap(s), ${bad} probe error(s) — ${bad ? 'BUG' : gaps ? 'GAPS NAMED (exit 2)' : 'ALL PRESENT'}`);
if (bad) process.exit(1);
if (gaps) process.exit(2);
