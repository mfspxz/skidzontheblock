// WO-8 follow-up frames: Thornton Park (the first pass framed a
// Bridge Keeper dialogue over the park) and Sun Yat-Sen Garden at
// its Abbott placement (the first pass's placement landed inside
// a built block and did not take). Same method as wo8_shots.mjs:
// real-input entry into play, then position framing for the photo
// only — no gameplay state touched.
import { join } from 'node:path';
import { mkdir, copyFile } from 'node:fs/promises';
import { startServer, Session, REPO } from './playtest/harness.mjs';
import { makePilot } from './playtest/personas.mjs';

const OUT = join(process.env.HOME, 'workspace', 'skidz-wo8-scratch', 'shots');
await mkdir(OUT, { recursive: true });

// Thornton from the park's south half (clear of the Bridge
// Keeper's trigger); Sun Yat-Sen from Abbott St at its east
// edge, the garden in the left of frame.
const STOPS = [
  ['thornton', 7232, 10300],
  ['sun-yat-sen', 2450, 454],
];

const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'WO8', sessionId: 'WO8-PARKS-2', persona: 'stranger', seed: 1, clock: 'SIM' });
const p = makePilot(s, 'stranger');
await s.page.waitForTimeout(2500);
let snap = await p.snap();
console.log('boot state:', snap && snap.state);
if (snap && snap.state !== 'play') { await p.action('menu-to-select'); await s.page.waitForTimeout(900); snap = await p.snap(); }
if (snap && snap.state !== 'play') { await p.action('select-to-play'); await s.page.waitForTimeout(900); snap = await p.snap(); }
console.log('play state:', snap && snap.state, 'at', snap && Math.round(snap.x), snap && Math.round(snap.y));

for (const [id, x, y] of STOPS) {
  await s.page.evaluate(([px, py]) => {
    const g = window.__eastVanGame;
    if (g && g.player) { g.player.x = px; g.player.y = py; g.player.vx = 0; g.player.vy = 0; }
  }, [x, y]);
  await s.page.waitForTimeout(700);
  // Dismiss any dialogue the spot triggered (the Bridge Keeper
  // guards the gate by Thornton) by picking its first option
  // until it closes — Escape would pause the game instead.
  for (let i = 0; i < 3; i += 1) { await p.choose(1, 'dialogue-choice'); await s.page.waitForTimeout(500); }
  await s.page.waitForTimeout(800);
  const shotPath = await s.shot('wo8-' + id);
  const cur = await p.snap();
  if (shotPath) await copyFile(shotPath, join(OUT, id + '.png'));
  console.log(id, 'player:', cur ? `${Math.round(cur.x)},${Math.round(cur.y)}` : '?', 'shot:', shotPath ? 'ok' : 'FAILED');
}
await s.finish('DONE', []);
server.close();
process.exit(0);
