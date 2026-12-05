// WO-P4 visual oracles — pixel evidence the state tree cannot
// forge. PNGs are decoded to 8-bit gray with ffmpeg; luminance
// and diffs are plain math. NOTE: the Playwright-bundled ffmpeg
// cannot decode PNG ("Invalid data found when processing
// input" — proven on this box), so the system ffmpeg is
// preferred and the bundled one is only a fallback.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const FFMPEG = ['/usr/bin/ffmpeg', join(process.env.HOME, '.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux')].find(p => existsSync(p)) || 'ffmpeg';

function decodeGray(pngPath, width = 480) {
  return new Promise((resolve, reject) => {
    if (!existsSync(FFMPEG)) return reject(new Error('ffmpeg not found at ' + FFMPEG));
    execFile(FFMPEG, ['-v', 'error', '-i', pngPath, '-vf', `scale=${width}:-1,format=gray`, '-f', 'rawvideo', '-'],
      { maxBuffer: 64 * 1024 * 1024, encoding: 'buffer' },
      (err, stdout) => err ? reject(err) : resolve(stdout));
  });
}

export async function meanLuminance(pngPath) {
  const buf = await decodeGray(pngPath);
  if (!buf.length) return null;
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i];
  return { mean: Math.round((sum / buf.length) * 10) / 10, pixels: buf.length };
}

// Lamp-pool / lit-region presence: fraction of pixels in the
// bright band — a dark street with NO bright pixels at all is a
// different failure from a dark street with lamp pools.
export async function brightFraction(pngPath, threshold = 170) {
  const buf = await decodeGray(pngPath);
  if (!buf.length) return null;
  let n = 0;
  for (let i = 0; i < buf.length; i++) if (buf[i] >= threshold) n++;
  return Math.round((n / buf.length) * 1000) / 1000;
}

export async function diffImages(pngA, pngB) {
  const [a, b] = await Promise.all([decodeGray(pngA), decodeGray(pngB)]);
  const n = Math.min(a.length, b.length);
  if (!n) return null;
  let absSum = 0, changed = 0;
  for (let i = 0; i < n; i++) {
    const d = Math.abs(a[i] - b[i]);
    absSum += d;
    if (d > 16) changed++;
  }
  return { meanAbsDiff: Math.round((absSum / n) * 10) / 10, changedRatio: Math.round((changed / n) * 1000) / 1000, pixels: n };
}
