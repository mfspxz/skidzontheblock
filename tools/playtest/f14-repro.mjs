// F-14 repro: a returning player's v12-era saved state booted
// on the v13 build. Seeds localStorage with a player-state
// envelope in the exact shape save.js/player.js write (schema
// 'skidz.player-state', schemaVersion 1 — unchanged across the
// 4x world rescale), position in OLD-FRAME px (mid-Hastings,
// v12 frame: x 5000, y 2662). Control: a fresh boot, no seed.
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './harness.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.OUT_DIR || join(process.env.HOME, 'workspace', 'skidz-playtest-scratch', 'v13', 'f14');
await mkdir(OUT, { recursive: true });
const CHROME = [
  join(process.env.HOME, '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),
  join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'),
].find(p => existsSync(p));

const { server, url } = await startServer(process.env.SERVE_DIR || undefined);
const SAVE_VERSION = 1; // systems/save.js SAVE_VERSION (checked in source)
const envelope = {
  saveVersion: SAVE_VERSION,
  savedAt: Date.now(),
  data: {
    schema: 'skidz.player-state', schemaVersion: 1,
    state: {
      position: { x: 5000, y: 2662 }, facing: 'down',
      status: { health: 100, sanity: 100, sleep: 100, battery: 100 },
      inventory: { cash: 4000, items: [] },
    },
  },
};

async function boot(label, seed) {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  if (seed) await page.addInitScript((env) => { try { localStorage.setItem('skidz.player-state.v1', JSON.stringify(env)); } catch {} }, envelope);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForFunction(() => !!window.__eastVanGame, null, { timeout: 45000 });
  await page.waitForTimeout(800);
  await page.keyboard.press('Enter'); // dismiss start screen
  await page.waitForTimeout(600);
  const tap = () => page.evaluate(() => { const g = window.__eastVanGame; const el = document.getElementById('start-screen'); return g ? { state: g.state, x: Math.round(g.player.x), y: Math.round(g.player.y), hour: g.hour, startHidden: el?.hidden } : null; });
  console.log(label, 'tap@0s', JSON.stringify(await tap()));
  await page.screenshot({ path: join(OUT, label + '-0s.png') });
  await page.waitForTimeout(10000);
  await page.screenshot({ path: join(OUT, label + '-10s.png') });
  console.log(label, 'tap@10s', JSON.stringify(await tap()));
  await page.waitForTimeout(50000);
  await page.screenshot({ path: join(OUT, label + '-60s.png') });
  console.log(label, 'tap@60s', JSON.stringify(await tap()));
  await browser.close();
}

await boot('fresh-control', false);
await boot('v12-save-returning', true);
server.close();
process.exit(0);
