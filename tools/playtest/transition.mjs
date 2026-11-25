// WO-P — RETURNING-CLIENT TRANSITION SESSION (DEPLOY-V15).
//
// The session the pipeline was missing when v14 shipped Zack a
// black screen (receipts/DEPLOY-V15.md): every other session
// boots a FRESH profile — no save, no prior service worker, no
// version change — so the state a real returning player meets
// after a deploy was never exercised. This session builds it:
//
//   Phase 1: a persistent profile plays the PREVIOUS bundle
//            (v13.1, from the preserved itch zip) — its service
//            worker installs, activates, controls the page, and
//            a save lands in localStorage.
//   Phase 2: the SAME profile, the SAME origin, the server now
//            serving the CURRENT dist/. Whatever the old worker
//            does with the new bundle is what a player's phone
//            does. The current bundle must end up RENDERING —
//            on the pre-fix v14 bundle this phase is a black
//            canvas forever (module-link death by cache skew);
//            the fixed bundle self-heals via the index.html
//            boot watchdog and renders.
//
// Verdict: exit 0 only if phase 2 reaches gameReady with a
// painted canvas. Run before every deploy:
//   node tools/playtest/transition.mjs
import { chromium } from 'playwright-core';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHROME_EXE, SCRATCH } from './harness.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..');
const TARGET = process.env.TRANSITION_TARGET || join(REPO, 'dist');
const OLD_ZIP = join(process.env.HOME, 'workspace', 'skidz-upload', 'skidz-v13.1.zip');
const OLD_DIR = process.env.TRANSITION_OLD_DIR || join(SCRATCH, 'v13.1-bundle');
const PROFILE = join(SCRATCH, 'transition-profile');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.txt': 'text/plain' };

if (!existsSync(join(OLD_DIR, 'index.html'))) {
  await mkdir(OLD_DIR, { recursive: true });
  execFileSync('unzip', ['-o', '-q', OLD_ZIP, '-d', OLD_DIR]);
}

let root = OLD_DIR;
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/index.html';
    const file = join(root, normalize(p).replace(/^(\.\.[/\\])+/, ''));
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('nf'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
await rm(PROFILE, { recursive: true, force: true });

const opts = {
  executablePath: CHROME_EXE,
  args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'],
  viewport: { width: 390, height: 844 },
  hasTouch: true, isMobile: true, deviceScaleFactor: 2.75,
  userAgent: 'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
};

async function sample(page) {
  return page.evaluate(() => {
    const c = document.getElementById('game');
    if (!c) return { nocanvas: true };
    const x = c.getContext('2d');
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let nonBlack = 0, total = 0;
    for (let i = 0; i < d.length; i += 4 * 37) { total++; if (d[i] + d[i + 1] + d[i + 2] > 24) nonBlack++; }
    return { nonBlackPct: Math.round(1000 * nonBlack / total) / 10,
      ready: document.body.dataset.gameReady || null,
      state: window.__eastVanGame ? window.__eastVanGame.state : null };
  }).catch(e => ({ evalerr: String(e).slice(0, 160) }));
}

// Phase 1 — the previous bundle on a fresh persistent profile.
const errors1 = [];
let context = await chromium.launchPersistentContext(PROFILE, opts);
let page = context.pages()[0] || await context.newPage();
page.on('pageerror', e => errors1.push(String(e.message).slice(0, 300)));
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForFunction(() => document.body.dataset.gameReady === 'true', null, { timeout: 45000 }).catch(() => {});
await page.waitForTimeout(2500);
const p1 = await sample(page);
await page.screenshot({ path: join(SCRATCH, 'transition-phase1.png') }).catch(() => {});
await context.close();

// Phase 2 — same profile, server swaps to the current bundle.
root = TARGET;
const errors2 = [];
context = await chromium.launchPersistentContext(PROFILE, opts);
page = context.pages()[0] || await context.newPage();
page.on('pageerror', e => errors2.push(String(e.message).slice(0, 300)));
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
// The fixed bundle may need its watchdog cycle (watchdog fires
// ~7s after load, unregisters, reloads, boots clean): poll.
let p2 = null;
for (let i = 0; i < 10; i++) {
  await page.waitForTimeout(5000);
  p2 = await sample(page);
  if (p2.ready === 'true' && p2.nonBlackPct > 20) break;
}
await page.screenshot({ path: join(SCRATCH, 'transition-phase2.png') }).catch(() => {});
await context.close();
server.close();

const verdict = {
  phase1: { ...p1, pageerrors: errors1 },
  phase2: { ...p2, pageerrors: errors2 },
  pass: p1.ready === 'true' && p1.nonBlackPct > 20 && p2.ready === 'true' && p2.nonBlackPct > 20,
};
await writeFile(join(SCRATCH, 'transition-verdict.json'), JSON.stringify(verdict, null, 1)).catch(() => {});
console.log(JSON.stringify(verdict, null, 1));
console.log(verdict.pass
  ? 'transition: PASS — the returning client renders the current bundle'
  : 'transition: FAIL — the returning client does NOT render the current bundle (the DEPLOY-V15 black screen)');
process.exitCode = verdict.pass ? 0 : 1;
