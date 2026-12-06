// RC-1 — THE TOUCH CLUSTER IS A CAPABILITY, NOT A WIDTH.
//
// The shipped v19 CSS showed the joystick + button cluster under
// `@media (pointer: coarse), (max-width: 800px)`. The second half
// of that selector is a viewport test on a device that never asked
// for stick controls: measured on play.cutecity.cc in a 765px
// desktop window (pointer:fine, no ontouchstart), the cluster was
// visible, its joystick zone — left 50% x bottom 75% of the
// canvas, pointer-capturing — ate the mouse, and the dialogue box
// drawn bottom-centre sat behind the buttons. That is jank that
// steals input and hides the pavement, so it is a defect, and this
// is the gate that keeps it fixed.
//
// Two halves, because the bug had two halves: the CSS rule and the
// JS that decides whether this device is a touch surface.
//
// Run: node tools/touch_gating_test.mjs
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let passed = 0;
let failed = 0;
function check(name, cond, detail = '') {
  if (cond) { passed += 1; console.log(`  ok ${name}`); }
  else { failed += 1; console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`); }
}

// --- the stylesheet ------------------------------------------------
// A flat scan of the file's own structure: which media query (if
// any) is in force when a rule makes the cluster visible. The
// stylesheet here is single-level, so this reads the real gate
// instead of guessing at block boundaries with one regex.
const css = readFileSync(new URL('../client/style.css', import.meta.url), 'utf8');
const CLUSTER_VISIBLE = [/#touch-controls\s*\{[^}]*display:\s*block/, /^html\.touch-surface\s+#touch-controls/];
let media = null;
let depth = 0;
const visibleClusterRules = [];
for (const rawLine of css.split('\n')) {
  const line = rawLine.replace(/\/\*.*?\*\//g, '').trim();
  if (!line) continue;
  const mediaMatch = line.match(/^@media([^{}]*)\{/);
  if (mediaMatch) media = mediaMatch[1].trim();
  depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
  if (media && depth <= 0) media = null;
  if (CLUSTER_VISIBLE.some((re) => re.test(line))) visibleClusterRules.push({ media, line });
}

check('the cluster is shown by a pointer-capability gate every time',
  visibleClusterRules.length > 0
  && visibleClusterRules.every((r) => /pointer:\s*coarse/.test(r.media || '')
    || /^html\.touch-surface/.test(r.line)),
  JSON.stringify(visibleClusterRules));
check('no viewport-width condition gates the cluster',
  !visibleClusterRules.some((r) => /max-width|min-width/.test(r.media || '')),
  JSON.stringify(visibleClusterRules.map((r) => r.media)));
check('the base rule keeps the cluster hidden',
  /#touch-controls\s*\{[^}]*display:\s*none/.test(css));
check('the capability class is what a JS reader can set',
  /html\.touch-surface\s+#touch-controls\s*\{[^}]*display:\s*block/.test(css));
check('the prompt line moves for the cluster in both gates',
  (css.match(/#prompt\s*\{[^}]*bottom:\s*190px/g) || []).length === 2,
  String((css.match(/#prompt\s*\{[^}]*bottom:\s*190px/g) || []).length));

// --- the JS reading ------------------------------------------------
// input.js decides its own device class at import time, so each
// profile is a fresh process with its own matchMedia/ontouchstart.
const MODULE_BASE = new URL('../client/', import.meta.url).href;
function probe(profile) {
  const script = [
    'const added = [];',
    'const elStub = () => ({',
    '  classList: { add(c) { added.push(c); }, remove() {}, toggle() {}, contains: () => false },',
    '  style: {}, dataset: {}, children: [], textContent: "", innerHTML: "",',
    '  addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, focus() {},',
    '  querySelector: () => elStub(), querySelectorAll: () => [],',
    '  getBoundingClientRect: () => ({ left: 0, top: 0, width: 112, height: 112 }),',
    '  setAttribute() {}, getAttribute: () => null, setPointerCapture() {},',
    '  hasPointerCapture: () => false, releasePointerCapture() {},',
    '});',
    'const canvasStub = { ...elStub(), width: 960, height: 540, clientWidth: 112 };',
    'globalThis.document = {',
    '  getElementById: (id) => (id === "game" ? canvasStub : elStub()),',
    '  querySelector: () => elStub(), querySelectorAll: () => [],',
    '  createElement: () => elStub(), addEventListener() {}, body: elStub(),',
    '  documentElement: { classList: { add(c) { added.push(c); } } }, hidden: false,',
    '};',
    'globalThis.window = globalThis;',
    'globalThis.addEventListener = () => {};',
    'globalThis.removeEventListener = () => {};',
    'globalThis.matchMedia = () => ({ matches: ' + (profile === 'coarse') + ', addEventListener() {} });',
    profile === 'touchfine' ? 'globalThis.ontouchstart = () => {};' : '',
    'globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };',
    'globalThis.location = { href: "http://localhost/" };',
    'await import(' + JSON.stringify(new URL('js/input.js', MODULE_BASE).href) + ');',
    'console.log(JSON.stringify({ added }));',
  ].filter(Boolean).join('\n');
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' });
  const lines = (child.stdout || '').trim().split('\n').filter(Boolean);
  try {
    return JSON.parse(lines[lines.length - 1]);
  } catch {
    return { error: (child.stderr || child.stdout || '').split('\n')[0] };
  }
}

const fine = probe('fine');
check('a fine-pointer desktop window is NOT given the touch surface class',
  Array.isArray(fine.added) && !fine.added.includes('touch-surface'), JSON.stringify(fine));
const coarse = probe('coarse');
check('a coarse-pointer device IS given it',
  Array.isArray(coarse.added) && coarse.added.includes('touch-surface'), JSON.stringify(coarse));
const touchfine = probe('touchfine');
check('a touch device that reports a fine pointer still gets its controls',
  Array.isArray(touchfine.added) && touchfine.added.includes('touch-surface'), JSON.stringify(touchfine));

console.log(`\ntouch_gating_test: ${passed + failed} checks, ${failed ? `${failed} FAILURES` : 'ALL PASS'}`);
process.exit(failed ? 1 : 0);
