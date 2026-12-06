// SHIP VERIFICATION — runs every tools/*_test.mjs in this repo sequentially and
// journals the program-recorded outcome of each. No test is skipped for being
// inconvenient; the *_live_* suites are tagged separately because they touch
// network endpoints and can only prove what the network allowed on that host.
//
// Contract (same as the repo's tooling ledger):
//   exit 0 = PASS, exit 1 = FAIL, exit 2 = DEPENDENCY ABSENT, other = CRASH.
// A crash is never folded into FAIL — a suite that dies on import proves
// nothing about the code it claims to test.
//
// Usage (from anywhere): node tools/run_all_tests.mjs [--only pattern] [--fresh]
// Output: .suite-verify/suite-logs/<test>.log plus .suite-verify/suite-journal.jsonl
// (both gitignored — the journal is host evidence, not a shipped artifact).
import { readdirSync, mkdirSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('..', import.meta.url)); // repo root, wherever it is
const arg = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : dflt;
};
const OUT = path.resolve(arg('--out', path.join(REPO, '.suite-verify')));
const LOGDIR = path.join(OUT, 'suite-logs');
const JOURNAL = path.join(OUT, 'suite-journal.jsonl');
const ONLY = arg('--only', null);

mkdirSync(LOGDIR, { recursive: true });
if (process.argv.includes('--fresh') || !existsSync(JOURNAL)) writeFileSync(JOURNAL, '');

const files = readdirSync(path.join(REPO, 'tools'))
  .filter((f) => f.endsWith('_test.mjs'))
  .filter((f) => (ONLY ? f.includes(ONLY) : true))
  .sort();

const cls = (code) => (code === 0 ? 'PASS' : code === 1 ? 'FAIL' : code === 2 ? 'DEP-ABSENT' : 'CRASH');
const started = new Date().toISOString();
console.log(`suite start ${started} — ${files.length} tests, sequential, repo ${REPO}`);

let i = 0;
const tally = { PASS: 0, FAIL: 0, 'DEP-ABSENT': 0, CRASH: 0 };
const runOne = (file) => new Promise((resolve) => {
  const t0 = Date.now();
  const p = spawn(process.execPath, [path.join('tools', file)], { cwd: REPO, shell: false });
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('exit', (code, sig) => {
    const ec = code === null ? -1 : code;
    const verdict = sig ? 'CRASH' : cls(ec);
    tally[verdict] += 1;
    writeFileSync(path.join(LOGDIR, file.replace(/\.mjs$/, '.log')), out);
    const tailLines = out.trimEnd().split(/\r?\n/).filter(Boolean).slice(-3).join(' | ');
    appendFileSync(JOURNAL, JSON.stringify({
      ts: new Date().toISOString(), test: file, exit: ec, signal: sig || null,
      verdict, ms: Date.now() - t0, bytes: out.length, live: /_live_/.test(file),
      tail: tailLines.slice(0, 400),
    }) + '\n');
    resolve(`${String(++i).padStart(3)}/${files.length} ${verdict.padEnd(10)} ec=${String(ec).padStart(3)} ${(Date.now() - t0 + 'ms').padStart(8)} ${file}`);
  });
});

for (const file of files) {
  console.log(await runOne(file));
}
const summary = { started, finished: new Date().toISOString(), total: files.length, ...tally };
appendFileSync(JOURNAL, JSON.stringify({ summary: true, ...summary }) + '\n');
console.log('\nSUMMARY ' + JSON.stringify(summary));
process.exit(tally.FAIL + tally.CRASH > 0 ? 1 : 0);
