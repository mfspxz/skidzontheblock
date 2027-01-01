import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const ROOT = 'D:\\skidz-verify-20261231\\qoder-tide\\client';
const OUT = 'D:\\skidz-verify-20261231\\out\\zoom';
mkdirSync(OUT, { recursive: true });
const m = JSON.parse(await (await import('node:fs')).promises.readFile(path.join(ROOT, 'assets/drive/generated-art.json'), 'utf-8'));
for (const name of process.argv.slice(2)) {
  const e = m.entries.find((i) => i.name === name);
  if (!e) { console.log('NO ENTRY', name); continue; }
  const img = await loadImage(path.join(ROOT, e.src));
  const z = Number(process.env.ZOOM || 2);
  const w = img.width * z, h = img.height * z;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, w, h);
  const file = path.join(OUT, `${name}.png`);
  writeFileSync(file, c.toBuffer('image/png'));
  console.log(file, `${w}x${h}`);
}
