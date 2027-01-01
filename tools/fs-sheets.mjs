import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync, readdirSync, statSync, readFileSync } from 'node:fs';
import path from 'node:path';
const ROOT = 'D:\\skidz-verify-20261231\\qoder-tide\\client';
const OUT = 'D:\\skidz-verify-20261231\\out\\sheets2';
mkdirSync(OUT, { recursive: true });
const m = JSON.parse(readFileSync(path.join(ROOT, 'assets/drive/generated-art.json'), 'utf-8'));
const refs = new Set(m.entries.map((e) => path.normalize(e.src).toLowerCase()));
const walk = (d, acc = []) => { for (const f of readdirSync(d)) { const p = path.join(d, f); const s = statSync(p); if (s.isDirectory()) walk(p, acc); else if (f.toLowerCase().endsWith('.png')) acc.push(p); } return acc; };
const dirs = process.argv.slice(2);
const files = [];
for (const d of dirs) { for (const p of walk(path.join(ROOT, d))) if (!refs.has(path.relative(ROOT, p).replace(/\\/g, '/').toLowerCase()) && !refs.has(path.relative(ROOT, p))) files.push(p); }
console.log('unreferenced pngs in', dirs.join(','), '=', files.length);
const CELL = 150, COLS = 8, ROWS = 8, PER = COLS * ROWS;
for (let s = 0; s * PER < files.length; s += 1) {
  const slice = files.slice(s * PER, (s + 1) * PER);
  const c = createCanvas(COLS * CELL, ROWS * CELL);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  slice.forEach(async (p, i) => {});
  for (let i = 0; i < slice.length; i += 1) {
    const p = slice[i];
    const x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL;
    for (let yy = 0; yy < CELL; yy += 16) for (let xx = 0; xx < CELL; xx += 16) { ctx.fillStyle = ((xx + yy) / 16) % 2 ? '#2a2a33' : '#3a3a45'; ctx.fillRect(x + xx, y + yy, 16, 16); }
    ctx.strokeStyle = '#555'; ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
    try {
      const img = await loadImage(p);
      const sc = Math.min((CELL - 34) / img.width, (CELL - 46) / img.height, 3);
      const w = img.width * sc, h = img.height * sc;
      ctx.drawImage(img, x + (CELL - w) / 2, y + (CELL - 40 - h) / 2 + 6, w, h);
      ctx.fillStyle = '#9ff'; ctx.font = '10px monospace';
      ctx.fillText(path.basename(p).slice(0, 24), x + 3, y + CELL - 26);
      ctx.fillStyle = '#fda'; ctx.fillText(`${img.width}x${img.height} ${path.basename(path.dirname(p))}`, x + 3, y + CELL - 12);
    } catch (e) { ctx.fillStyle = '#f55'; ctx.font = '10px monospace'; ctx.fillText('MISS ' + path.basename(p).slice(0, 18), x + 3, y + CELL - 26); }
  }
  const file = path.join(OUT, `fs-${String(s).padStart(2, '0')}.png`);
  writeFileSync(file, c.toBuffer('image/png'));
  console.log(file, slice.length);
}
