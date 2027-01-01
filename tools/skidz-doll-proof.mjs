// Browser proof: does the paper-doll render swap actually composite at
// runtime (not just fall back)? Boots the live client/ through the playtest
// harness, dismisses the start screen, pumps frames so the street's
// population bodies draw, then reads residentStats() from inside the page.
// Asserts bakes>0 (dolls composited from the loaded layer art). Run:
//   node tools/skidz-doll-proof.mjs
import { join } from 'node:path';
import { startServer, Session, REPO } from './playtest/harness.mjs';
import { makePilot } from './playtest/personas.mjs';

const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'DOLL', sessionId: 'DOLL-PROOF', persona: 'stranger', seed: 1, clock: 'SIM' });
const p = makePilot(s, 'stranger');
await s.page.waitForTimeout(2500);
for (let i = 0; i < 3; i += 1) { await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(350); }
await s.page.keyboard.press('Space');
await s.page.waitForTimeout(1500);

// Walk the player around the block so many ambient bodies enter view + frames,
// and give the slow art pipeline time to finish decoding the layer files.
let stats = { bakes: 0, cached: 0, fallbacks: 0, enabled: true };
for (let round = 0; round < 16; round += 1) {
  await s.page.evaluate(([mx, my]) => {
    const g = window.__eastVanGame;
    if (g && g.player) { g.player.x += mx; g.player.y += my; g.player.vx = 0; g.player.vy = 0; }
  }, [round % 2 ? 120 : -120, round % 3 ? 80 : -80]);
  await s.page.waitForTimeout(1500);
  stats = await s.page.evaluate(async () => {
    const m = await import('/js/systems/resident-render.js');
    return m.residentStats();
  });
  if (stats.bakes > 0) break;
}

const overlay = await s.page.evaluate(() => {
  const el = document.querySelector('[data-start-screen],#start-screen,.start-screen');
  return el ? getComputedStyle(el).display : 'no-overlay';
});
console.log('start-screen overlay display:', overlay);
console.log('residentStats:', JSON.stringify(stats));

const shotPath = await s.shot('doll-proof');
console.log('shot:', shotPath || 'FAILED');

// Pull one composited doll cell straight off the canvas as a PNG artifact.
const png = await s.page.evaluate(async () => {
  const m = await import('/js/systems/resident-render.js');
  const rec = m.residentCell({ id: 'doll-proof-body', type: 'ped' });
  return rec ? rec.canvas.toDataURL('image/png') : null;
});
if (png) {
  const { writeFileSync } = await import('node:fs');
  const cellOut = process.env.DOLL_CELL_OUT || 'doll-proof-cell.png';
  writeFileSync(cellOut, Buffer.from(png.split(',')[1], 'base64'));
  console.log('doll cell PNG:', cellOut);
}

await s.finish('DONE', []);
server.close();
if (stats && stats.bakes > 0 && stats.cached > 0) {
  console.log(`\nDOLL PROOF PASS: ${stats.bakes} residents composited (${stats.cached} cached, ${stats.fallbacks} pre-load fallbacks)`);
  process.exit(0);
} else {
  console.log('\nDOLL PROOF FAIL: no residents composited — art not loaded or swap not firing');
  process.exit(1);
}
