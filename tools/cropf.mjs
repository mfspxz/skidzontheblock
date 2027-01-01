import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
const OUT = 'D:\\skidz-verify-20261231\\out\\zoom';
mkdirSync(OUT, { recursive: true });
const file = process.argv[2], cols = Number(process.argv[3]), rows = Number(process.argv[4]);
const img = await loadImage(file);
const tw = Math.ceil(img.width / cols), th = Math.ceil(img.height / rows);
for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) {
  const w = Math.min(tw, img.width - c * tw), h = Math.min(th, img.height - r * th);
  const cv = createCanvas(w, h); const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, c * tw, r * th, w, h, 0, 0, w, h);
  const f = `${OUT}\\${(process.argv[5]||'crop')}-${r}${c}.png`;
  writeFileSync(f, cv.toBuffer('image/png')); console.log(f, `${w}x${h}`);
}
