// Chromium 83 boot regression gate: boots the game with Chromium-83-era
// globals (no replaceAll / Object.hasOwn). Fails if any boot-path code
// depends on a newer API. Guards the A52 black-screen class
// (incoming/a52-fix-2026-12-04/RECEIPT.md).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
let out = '';
try {
  out = execFileSync(process.execPath, ['--import', join(here, 'chromium83_preload.mjs'), join(here, 'boot_test.mjs')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { out = (e.stdout || '') + (e.stderr || ''); }
if (out.includes('BOOT OK')) { console.log('CHROMIUM83 BOOT OK'); }
else { console.log('CHROMIUM83 BOOT FAIL'); console.log(out.split('\n').slice(-4).join('\n')); process.exit(1); }
