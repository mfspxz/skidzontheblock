import { join } from 'node:path';
import { startServer, Session, REPO } from './playtest/harness.mjs';
import { makePilot } from './playtest/personas.mjs';
const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'DIAG', sessionId: 'DIAG', persona: 'stranger', seed: 1, clock: 'SIM' });
const p = makePilot(s, 'stranger');
await s.page.waitForTimeout(3000);
for (let i=0;i<3;i++){ await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(300);}
await s.page.waitForTimeout(1500);
const d = await s.page.evaluate(() => {
  const g = window.__eastVanGame;
  const out = { keys: Object.keys(g||{}).slice(0,40) };
  try {
    const A = g.assets || g.Sprites || null;
    out.status = A && A.status ? A.status() : 'no-status';
  } catch(e){ out.statusErr = String(e); }
  // probe the tile via the module cache is private; instead check image elements in DOM
  out.imgs = [...document.images].map(i=>({src:i.src.split('/').pop(), ok:i.complete&&i.naturalWidth>0})).filter(i=>/gta_|skidz_|glitch_/.test(i.src)).slice(0,10);
  out.imgTotal = document.images.length;
  out.imgOk = [...document.images].filter(i=>i.complete&&i.naturalWidth>0).length;
  if (g && g.player) out.player = {x:Math.round(g.player.x),y:Math.round(g.player.y)};
  if (g && g.camera) out.cam = {x:Math.round(g.camera.x),y:Math.round(g.camera.y),w:g.camera.width,h:g.camera.height};
  return out;
});
console.log(JSON.stringify(d,null,1));
await s.finish('DONE', []);
server.close(); process.exit(0);
