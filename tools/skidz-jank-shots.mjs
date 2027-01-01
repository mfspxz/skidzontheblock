import { join } from 'node:path';
import { mkdir, copyFile } from 'node:fs/promises';
import { startServer, Session, REPO } from './playtest/harness.mjs';
import { makePilot } from './playtest/personas.mjs';
const OUT = 'D:/skidz-art/jank-shots';
await mkdir(OUT, { recursive: true });
const STOPS = [
  ['start', 139499, 137335],
  ['gate', 148653, 139820],
  ['plaza', 141000, 135000],
  ['east', 145000, 133000],
];
const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'JANK', sessionId: 'JANK-SHOTS', persona: 'stranger', seed: 1, clock: 'SIM' });
const p = makePilot(s, 'stranger');
await s.page.waitForTimeout(2500);
// Dismiss the Machine 001 start-screen DOM overlay (Enter/Space/E).
for (let i = 0; i < 3; i += 1) { await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(400); }
await s.page.keyboard.press('Space');
await s.page.waitForTimeout(1200);
const overlay = await s.page.evaluate(() => {
  const el = document.querySelector('[data-start-screen],#start-screen,.start-screen');
  return el ? (getComputedStyle(el).display + '/' + (el.dataset.dismissed||'')) : 'no-overlay-el';
});
console.log('overlay:', overlay);
for (const [id, x, y] of STOPS) {
  await s.page.evaluate(([px, py]) => { const g = window.__eastVanGame; if (g && g.player) { g.player.x = px; g.player.y = py; g.player.vx = 0; g.player.vy = 0; } }, [x, y]);
  await s.page.waitForTimeout(1800);
  const shotPath = await s.shot('jank-' + id);
  if (shotPath) await copyFile(shotPath, join(OUT, id + '.png'));
  console.log(id, 'shot:', shotPath ? 'ok' : 'FAILED');
}
await s.finish('DONE', []);
server.close();
process.exit(0);
