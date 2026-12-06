// Chromium 83 boot regression gate: boots the game with Chromium-83-era
// globals (no replaceAll / Object.hasOwn). Fails if any boot-path code
// depends on a newer API. Guards the A52 black-screen class
// (incoming/a52-fix-2026-12-04/RECEIPT.md).
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
let out = '';
try {
  // --import takes a module SPECIFIER. An absolute Windows path is not
  // one (Node reads the drive letter as a URL scheme and the preload
  // never loads, so the gate reports FAIL for the wrong reason on this
  // platform); hand it a file:// URL.
  out = execFileSync(process.execPath, ['--import', pathToFileURL(join(here, 'chromium83_preload.mjs')).href, join(here, 'boot_test.mjs')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
} catch (e) { out = (e.stdout || '') + (e.stderr || ''); }
if (out.includes('BOOT OK')) { console.log('CHROMIUM83 BOOT OK'); }
else {
  console.log('CHROMIUM83 BOOT FAIL');
  const noisy = out.split('\n').filter((l) => l && !/^(PASS|FAIL|ok) /.test(l));
  console.log(noisy.slice(0, 12).join('\n'));
  process.exit(1);
}
