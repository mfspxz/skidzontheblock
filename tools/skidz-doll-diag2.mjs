import { join } from 'node:path';
import { startServer, Session, REPO } from './playtest/harness.mjs';
const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'DIAG2', sessionId: 'DOLL-DIAG2', persona: 'stranger', seed: 1, clock: 'SIM' });
await s.page.waitForTimeout(3000);
const d = await s.page.evaluate(async () => {
  const out = {};
  // content-type of the PNG
  const r = await fetch(new URL('assets/layers/base_down.png', location.href).href);
  out.contentType = r.headers.get('content-type');
  // the game's own sprite registry
  const g = window.__eastVanGame || {};
  out.hasSprites = typeof g.Sprites?.get;
  try { const Sp = (await import('/js/assets.js')).Sprites; const im = Sp.get('layer:base_down'); out.gameSprite = im ? {complete:im.complete,nw:im.naturalWidth} : null; out.gameStatus = Sp.status(); } catch(e){ out.gameErr = String(e); }
  // fresh image, long wait, appended to DOM
  const img = new Image(); document.body.appendChild(img);
  out.fresh = await new Promise((res)=>{ img.onload=()=>res({ok:true,nw:img.naturalWidth}); img.onerror=()=>res({ok:false,err:'err'}); img.src=new URL('assets/layers/base_down.png',location.href).href; setTimeout(()=>res({ok:false,err:'timeout',complete:img.complete}),6000); });
  // canvas.drawImage of the game sprite path
  return out;
});
console.log(JSON.stringify(d,null,1));
await s.finish('DONE',[]); server.close(); process.exit(0);
