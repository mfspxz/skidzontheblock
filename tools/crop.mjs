import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
const ROOT = 'D:\\skidz-verify-20261231\\qoder-tide\\client';
const m = JSON.parse(await (await import('node:fs')).promises.readFile(path.join(ROOT, 'assets/drive/generated-art.json'), 'utf-8'));
const name = process.argv[2], parts = Number(process.argv[3]), z = Number(process.argv[4] || 2);
const e = m.entries.find((i) => i.name === name);
const img = await loadImage(path.join(ROOT, e.src));
const ch = Math.ceil(img.height / parts);
for (let i = 0; i < parts; i += 1) {
  const h = Math.min(ch, img.height - i * ch);
  const c = createCanvas(img.width * z, h * z);
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, i * ch, img.width, h, 0, 0, img.width * z, h * z);
  const f = `D:\\skidz-verify-20261231\\out\\zoom\\${name}-${i}.png`;
  writeFileSync(f, c.toBuffer('image/png')); console.log(f, `${img.width * z}x${h * z}`);
}
