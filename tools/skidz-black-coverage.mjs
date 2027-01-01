// Where is the black? Boots the unified main build in a real browser, pumps
// frames, then reads the canvas back: overall non-black coverage, a 16x9 grid so
// the voids are locatable, plus every console error and failed request.
//   node tools/skidz-black-coverage.mjs
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { startServer, Session, REPO } from './playtest/harness.mjs';
import { makePilot } from './playtest/personas.mjs';

const OUT = process.env.BLACK_COVERAGE_OUT || 'black-coverage.json';
const SHOT = process.env.BLACK_COVERAGE_SHOT || 'black-coverage.png';
const GX = 16, GY = 9;

const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'BLACK', sessionId: 'BLACK-PROOF', persona: 'stranger', seed: 1, clock: 'SIM' });
const p = makePilot(s, 'stranger');

const errors = [], failed = [];
s.page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 220)); });
s.page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e).slice(0, 220)));
s.page.on('requestfailed', (r) => failed.push(r.url() + ' :: ' + (r.failure()?.errorText || '?')));
s.page.on('response', (r) => { if (r.status() >= 400) failed.push(r.url() + ' :: HTTP ' + r.status()); });

await s.page.waitForTimeout(3000);
for (let i = 0; i < 3; i += 1) { await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(350); }
await s.page.keyboard.press('Space');
await s.page.waitForTimeout(2500);

const probe = async () => s.page.evaluate(([gx, gy]) => {
  const cv = document.querySelector('canvas');
  if (!cv) return { fatal: 'no canvas element' };
  const g = cv.getContext('2d', { willReadFrequently: true });
  if (!g) return { fatal: 'canvas is not 2d' };
  const W = cv.width, H = cv.height;
  const d = g.getImageData(0, 0, W, H).data;
  let black = 0, nonblack = 0;
  const grid = new Array(gx * gy).fill(0).map(() => ({ black: 0, total: 0 }));
  const cw = Math.ceil(W / gx), ch = Math.ceil(H / gy);
  const hist = {};
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const i = (y * W + x) * 4;
      const r = d[i], gg = d[i + 1], b = d[i + 2], a = d[i + 3];
      const isBlack = a < 8 || (r + gg + b) < 30;
      if (isBlack) black += 1; else nonblack += 1;
      const cell = grid[Math.min(gy - 1, (y / ch) | 0) * gx + Math.min(gx - 1, (x / cw) | 0)];
      cell.total += 1; if (isBlack) cell.black += 1;
      if (isBlack) {
        const k = `${r >> 5},${gg >> 5},${b >> 5},${a >> 5}`;
        hist[k] = (hist[k] || 0) + 1;
      }
    }
  }
  const top = Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return {
    size: [W, H], total: W * H, black, nonblack,
    nonblackPct: +(100 * nonblack / (W * H)).toFixed(2),
    grid: grid.map((c) => +(100 * (c.total - c.black) / c.total).toFixed(1)),
    topBlackColors: top,
    art: (() => {
      const el = document.querySelector('[data-art-ready]');
      return el ? el.getAttribute('data-art-ready') : 'no-marker';
    })(),
  };
}, [GX, GY]);

let first = null;
for (let round = 0; round < 10; round += 1) {
  await s.page.evaluate(([mx, my]) => {
    const g = window.__eastVanGame;
    if (g && g.player) { g.player.x += mx; g.player.y += my; g.player.vx = 0; g.player.vy = 0; }
  }, [round % 2 ? 140 : -140, round % 3 ? 90 : -90]);
  await s.page.waitForTimeout(1200);
  const r = await probe();
  if (!first) first = r;
  if (r.nonblackPct > 55) { first = r; break; }
  first = r.nonblackPct > (first?.nonblackPct || 0) ? r : first;
}

const state = await s.page.evaluate(() => {
  const g = window.__eastVanGame;
  return {
    hasGame: !!g,
    sprites: g && g.assets ? Object.keys(g.assets).length : 'no-assets-handle',
    population: (() => { try { return g.population.bodies.length; } catch { return 'unreachable'; } })(),
    player: g && g.player ? [Math.round(g.player.x), Math.round(g.player.y)] : null,
  };
});

await s.page.screenshot({ path: SHOT }).catch((e) => console.log('screenshot failed', e.message));
console.log('COVERAGE', JSON.stringify({ ...first, state, errors: errors.slice(0, 12), failedRequests: failed.slice(0, 25) }, null, 1));
writeFileSync(OUT, JSON.stringify({ first, state, errors, failed }, null, 1));
await s.close();
server.close();
