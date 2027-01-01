import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const ROOT = 'D:\\skidz-verify-20261231\\qoder-tide\\client';
const OUT = 'D:\\skidz-verify-20261231\\out\\sheets';
mkdirSync(OUT, { recursive: true });
const m = JSON.parse(await (await import('node:fs')).promises.readFile(path.join(ROOT, 'assets/drive/generated-art.json'), 'utf-8'));
const filter = process.argv[2] || '';
const entries = m.entries.filter((e) => !filter || new RegExp(filter, 'i').test(e.name));
// one frame per base so a sheet shows distinct designs, not 4 facings of one
const byBase = new Map();
for (const e of entries) {
  const base = e.name.replace(/_(down|up|left|right)_\d$/, '');
  if (!byBase.has(base)) byBase.set(base, e);
}
const list = [...byBase.values()];
console.log(`entries ${entries.length} distinct bases ${list.length}`);
const CELL = 150, COLS = 8, ROWS = 8, PER = COLS * ROWS;
for (let s = 0; s * PER < list.length; s += 1) {
  const slice = list.slice(s * PER, (s + 1) * PER);
  const c = createCanvas(COLS * CELL, Math.ceil(slice.length / COLS) * CELL);
  const ctx = c.getContext('2d');
  for (let i = 0; i < slice.length; i += 1) {
    const e = slice[i];
    const x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL;
    for (let yy = 0; yy < CELL; yy += 16) for (let xx = 0; xx < CELL; xx += 16) {
      ctx.fillStyle = ((xx + yy) / 16) % 2 ? '#2a2a33' : '#3a3a45';
      ctx.fillRect(x + xx, y + yy, 16, 16);
    }
    ctx.strokeStyle = '#555'; ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
    try {
      const img = await loadImage(path.join(ROOT, e.src));
      const scale = Math.min((CELL - 34) / img.width, (CELL - 46) / img.height, 1.6);
      const w = img.width * scale, h = img.height * scale;
      ctx.drawImage(img, x + (CELL - w) / 2, y + (CELL - 40 - h) / 2 + 6, w, h);
    } catch (err) { ctx.fillStyle = '#f55'; ctx.fillText('MISS', x + 8, y + 20); }
    ctx.fillStyle = '#9ff'; ctx.font = '11px monospace';
    ctx.fillText(e.name.slice(0, 22), x + 4, y + CELL - 26);
    ctx.fillStyle = '#fda'; ctx.fillText(`${e.w}x${e.h} ${e.kind}`, x + 4, y + CELL - 12);
  }
  const file = path.join(OUT, `sheet-${String(s).padStart(2, '0')}.png`);
  writeFileSync(file, c.toBuffer('image/png'));
  console.log(file, slice.length);
}
