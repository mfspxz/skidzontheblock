import { join } from 'node:path';
import { startServer, Session, REPO } from './playtest/harness.mjs';
const { server, url } = await startServer(join(REPO, 'client'));
const s = await Session.start({ server: { url }, build: 'DIAG', sessionId: 'DOLL-DIAG', persona: 'stranger', seed: 1, clock: 'SIM' });
await s.page.waitForTimeout(1500);
const d = await s.page.evaluate(async () => {
  const out = { href: location.href, base: document.baseURI };
  const files = ['base_down.png','head_hair_bun_grey_down.png','top_jacket_black_down.png'];
  out.fetch = {};
  for (const f of files) {
    const rel = new URL('assets/layers/'+f, location.href).href;
    try { const r = await fetch(rel); out.fetch[f] = { url: rel, status: r.status }; } catch(e){ out.fetch[f] = { url: rel, err: String(e) }; }
  }
  // does a fresh Image load?
  const img = new Image();
  const res = await new Promise((resolve) => {
    img.onload = () => resolve({ ok:true, w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = (e) => resolve({ ok:false, err: 'load error' });
    img.src = new URL('assets/layers/base_down.png', location.href).href;
    setTimeout(()=>resolve({ok:false,err:'timeout',complete:img.complete,nw:img.naturalWidth}),3000);
  });
  out.img = res;
  return out;
});
console.log(JSON.stringify(d,null,1));
await s.finish('DONE',[]); server.close(); process.exit(0);
