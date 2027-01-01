import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const ROOT = 'D:\\skidz-verify-20261231\\qoder-tide\\client';
const OUT = 'D:\\skidz-verify-20261231\\out\\zoom';
mkdirSync(OUT, { recursive: true });
const m = JSON.parse(await (await import('node:fs')).promises.readFile(path.join(ROOT, 'assets/drive/generated-art.json'), 'utf-8'));
const want = process.argv.slice(2);
const ZOOM = Number(process.env.ZOOM || 2);
let x = 0, y = 0, maxRow = 0;
const c = createCanvas(4096, 4096);
const ctx = c.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#1e1e26'; ctx.fillRect(0, 0, 4096, 4096);
for (const name of want) {
  const e = m.entries.find((i) => i.name === name);
  if (!e) { console.log('NO ENTRY', name); continue; }
  const img = await loadImage(path.join(ROOT, e.src));
  const w = img.width * ZOOM, h = img.height * ZOOM;
  if (x + w > 4000) { x = 0; y += maxRow + 30; maxRow = 0; }
  ctx.drawImage(img, x, y + 16, w, h);
  ctx.fillStyle = '#9ff'; ctx.font = '14px monospace';
  ctx.fillText(`${name} ${e.w}x${e.h}`, x, y + 12);
  x += w + 24; maxRow = Math.max(maxRow, h + 16);
}
writeFileSync(path.join(OUT, 'zoom.png'), c.toBuffer('image/png'));
console.log('wrote', path.join(OUT, 'zoom.png'), 'extent', x, y + maxRow);
