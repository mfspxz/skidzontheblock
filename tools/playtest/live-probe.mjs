// F-14 LIVE probe: fresh load of https://play.cutecity.cc, dismiss
// the start screen by each path, capture frames at 0/10/60s of
// play + console errors + failed requests + state tap reads.
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.env.HOME, 'workspace', 'skidz-playtest-scratch', 'v13', 'live');
await mkdir(OUT, { recursive: true });
const CHROME = [
  join(process.env.HOME, '.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),
  join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'),
].find(p => existsSync(p));

const browser = await chromium.launch({ executablePath: CHROME, args: ['--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const errors = [], failed = [], responses = [];
page.on('pageerror', e => errors.push('pageerror: ' + String(e.message).slice(0, 240)));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 240)); });
page.on('requestfailed', r => failed.push(r.url().slice(0, 120) + ' :: ' + (r.failure() || {}).errorText));
page.on('response', r => { if (r.status() >= 400) responses.push(r.status() + ' ' + r.url().slice(0, 120)); });

const shot = async (name) => { await page.screenshot({ path: join(OUT, name + '.png') }); };
const tap = () => page.evaluate(() => {
  const g = window.__eastVanGame;
  if (!g) return null;
  const el = document.getElementById('start-screen');
  return {
    state: g.state, day: g.day, hour: g.hour,
    x: Math.round(g.player?.x || 0), y: Math.round(g.player?.y || 0),
    startScreen: el ? { hidden: el.hidden } : null,
    canvas: (() => { const c = document.getElementById('game'); return c ? { w: c.width, h: c.height, cw: c.clientWidth, ch: c.clientHeight } : null; })(),
  };
}).catch(e => ({ tapError: e.message }));

const t0 = Date.now();
await page.goto('https://play.cutecity.cc/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__eastVanGame, null, { timeout: 60000 }).catch(() => {});
console.log('boot ms', Date.now() - t0, 'tap', JSON.stringify(await tap()));
await shot('live-00-start-screen');
await page.waitForTimeout(1500);

// Path 1: CLICK on the start screen (the cabinet art itself).
await page.mouse.click(640, 400);
await page.waitForTimeout(1200);
console.log('after click', JSON.stringify(await tap()));
await shot('live-01-after-click');
// Path 2: E key.
await page.keyboard.press('KeyE');
await page.waitForTimeout(1200);
console.log('after E', JSON.stringify(await tap()));
await shot('live-02-after-e');
// Path 3: tap (touchscreen tap at centre).
await page.touchscreen.tap(640, 400).catch(e => console.log('tap failed', e.message));
await page.waitForTimeout(1200);
console.log('after tap', JSON.stringify(await tap()));

await shot('live-03-play-0s');
await page.waitForTimeout(10000);
await shot('live-04-play-10s');
console.log('tap@10s', JSON.stringify(await tap()));
// Move a little (a player's first input) and wait to 60s.
await page.keyboard.down('KeyD'); await page.waitForTimeout(2000); await page.keyboard.up('KeyD');
await page.waitForTimeout(48000);
await shot('live-05-play-60s');
console.log('tap@60s', JSON.stringify(await tap()));
console.log('errors:', JSON.stringify(errors.slice(0, 12), null, 1));
console.log('failed requests:', JSON.stringify(failed.slice(0, 12), null, 1));
console.log('http>=400:', JSON.stringify(responses.slice(0, 12), null, 1));
await writeFile(join(OUT, 'probe.json'), JSON.stringify({ errors, failed, responses }, null, 1));
await browser.close();
process.exit(0);
