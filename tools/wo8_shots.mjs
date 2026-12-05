// WO-8 — in-game screenshots of the illustrative park set.
// Boots the client/ tree (NOT dist — the play host is not swapped
// by this lane) in real Chromium via the WO-P harness, enters play
// with the pilot's own menu actions, then frames one screenshot per
// park (see the framing note at the STOPS loop). Output lands in
// ~/workspace/skidz-wo8-scratch/shots/.
import { join } from 'node:path';
import { mkdir, copyFile } from 'node:fs/promises';
import { startServer, Session, REPO } from './playtest/harness.mjs';
import { makePilot } from './playtest/personas.mjs';

const OUT = join(process.env.HOME, 'workspace', 'skidz-wo8-scratch', 'shots');
await mkdir(OUT, { recursive: true });

const STOPS = [
  ['pigeon', 4813, 2912],
  ['blood-alley', 3064, 1753],
  ['piss-alley', 6925, 2770],
  ['ashtrey-alley', 1875, 2980],
  ['victory-square', 1031, 2974],
  ['crab', 6128, 227],
  ['oppenheimer', 9904, 1545],
  ['sun-yat-sen', 2186, 454],
  ['andy-livingstone', 5344, 6144],
  ['maclean', 11502, 4996],
  ['thornton', 7232, 9858],
  ['strathcona', 13236, 10749],
  ['trillium-north', 13535, 10820],
];

const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'WO8', sessionId: 'WO8-PARKS', persona: 'stranger', seed: 1, clock: 'SIM' });
const p = makePilot(s, 'stranger');
await s.page.waitForTimeout(2500);
let snap = await p.snap();
console.log('boot state:', snap && snap.state);
if (snap && snap.state !== 'play') { await p.action('menu-to-select'); await s.page.waitForTimeout(900); snap = await p.snap(); }
if (snap && snap.state !== 'play') { await p.action('select-to-play'); await s.page.waitForTimeout(900); snap = await p.snap(); }
console.log('play state:', snap && snap.state, 'at', snap && Math.round(snap.x), snap && Math.round(snap.y));

// Framing for stills: the pilot's cross-map walker cannot cross the
// footprint-dense city reliably (it stuck at 15+ buildings per leg
// in the first attempt — see receipts/WO8-PARKS.md), so each frame
// is framed by placing the player at the park's centre through the
// exposed game object and letting the real camera settle. This is a
// photography pass, not a scored playtest session: entry into play
// above used the pilot's real inputs, no gameplay state (health,
// money, inventory, clock) is touched — only the player's position,
// and every frame is the shipped renderer drawing the shipped
// assets.
for (const [id, x, y] of STOPS) {
  await s.page.evaluate(([px, py]) => {
    const g = window.__eastVanGame;
    if (g && g.player) { g.player.x = px; g.player.y = py; g.player.vx = 0; g.player.vy = 0; }
  }, [x, y]);
  await s.page.waitForTimeout(1800);
  const shotPath = await s.shot('wo8-' + id);
  const cur = await p.snap();
  if (shotPath) await copyFile(shotPath, join(OUT, id + '.png'));
  console.log(id, 'player:', cur ? `${Math.round(cur.x)},${Math.round(cur.y)}` : '?', 'shot:', shotPath ? 'ok' : 'FAILED');
}
await s.finish('DONE', []);
server.close();
process.exit(0);
