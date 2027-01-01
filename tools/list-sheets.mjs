import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
const ROOT = 'D:\\skidz-verify-20261231\\qoder-tide\\client';
const OUT = 'D:\\skidz-verify-20261231\\out\\sheets3';
mkdirSync(OUT, { recursive: true });
const filt = new RegExp(process.argv[2], 'i');
const files = readFileSync('D:\\skidz-verify-20261231\\out\\unreferenced.txt', 'utf-8').split('\n').map((s) => s.trim()).filter((s) => s && filt.test(s));
console.log('selected', files.length);
const CELL = 150, COLS = 8, ROWS = 8, PER = COLS * ROWS;
for (let s = 0; s * PER < files.length; s += 1) {
  const slice = files.slice(s * PER, (s + 1) * PER);
  const c = createCanvas(COLS * CELL, ROWS * CELL); const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < slice.length; i += 1) {
    const p = slice[i]; const x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL;
    for (let yy = 0; yy < CELL; yy += 16) for (let xx = 0; xx < CELL; xx += 16) { ctx.fillStyle = ((xx + yy) / 16) % 2 ? '#2a2a33' : '#3a3a45'; ctx.fillRect(x + xx, y + yy, 16, 16); }
    ctx.strokeStyle = '#555'; ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
    try {
      const img = await loadImage(path.join(ROOT, p));
      const sc = Math.min((CELL - 34) / img.width, (CELL - 46) / img.height, 3);
      const w = img.width * sc, h = img.height * sc;
      ctx.drawImage(img, x + (CELL - w) / 2, y + (CELL - 40 - h) / 2 + 6, w, h);
      ctx.fillStyle = '#9ff'; ctx.font = '10px monospace'; ctx.fillText(path.basename(p).slice(0, 24), x + 3, y + CELL - 26);
      ctx.fillStyle = '#fda'; ctx.fillText(`${img.width}x${img.height} ${path.basename(path.dirname(p))}`, x + 3, y + CELL - 12);
    } catch (e) { ctx.fillStyle = '#f55'; ctx.font = '10px monospace'; ctx.fillText('MISS ' + path.basename(p).slice(0, 18), x + 3, y + CELL - 26); }
  }
  const f = path.join(OUT, `u-${String(s).padStart(2, '0')}.png`);
  writeFileSync(f, c.toBuffer('image/png')); console.log(f, slice.length);
}
