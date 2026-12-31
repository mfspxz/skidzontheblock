// WO-START acceptance: the Machine 001 start screen.
// Run: node tools/start_screen_test.mjs
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  START_SCREEN_DIALS, MACHINE_SPRITE, containRect, createStartScreen, loadArt,
} from '../client/js/start-screen.js';

const here = dirname(fileURLToPath(import.meta.url));
const client = join(here, '..', 'client');
let pass = 0; let fail = 0;
function check(name, ok) {
  if (ok) { pass += 1; } else { fail += 1; console.log(`FAIL: ${name}`); }
}

// Minimal JPEG dimension read (SOF0/SOF2) — pins the dials
// against the actual bytes of the art on disk.
function jpegSize(path) {
  const b = readFileSync(path);
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i < b.length - 9) {
    if (b[i] !== 0xff) { i += 1; continue; }
    const marker = b[i + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

// --- the art is in the tree, as itself ---
const closeupPath = join(client, START_SCREEN_DIALS.closeupUrl);
const spritePath = join(client, START_SCREEN_DIALS.spriteUrl);
check('closeup file present', statSync(closeupPath).size > 100000);
check('sprite file present', statSync(spritePath).size > 100000);
const cs = jpegSize(closeupPath);
check('closeup dims == dials (945x1659)', cs && cs.width === START_SCREEN_DIALS.closeupWidth && cs.height === START_SCREEN_DIALS.closeupHeight);
const ss = jpegSize(spritePath);
check('sprite dims == dials (1024x1536)', ss && ss.width === START_SCREEN_DIALS.spriteWidth && ss.height === START_SCREEN_DIALS.spriteHeight);
check('MACHINE_SPRITE rides the sprite file', MACHINE_SPRITE.url === START_SCREEN_DIALS.spriteUrl);

// --- contain-fit: the whole picture, never cropped ---
const r = containRect(945, 1659, 960, 540);
check('portrait art in landscape shell: height binds', r.h === 540 && r.w < 960);
check('portrait art fully visible', r.w / r.h === 945 / 1659 || Math.abs(r.w / r.h - 945 / 1659) < 0.01);
check('portrait art centred', r.x === Math.floor((960 - r.w) / 2) && r.y === 0);
const r2 = containRect(1659, 945, 400, 800);
check('landscape art in portrait box: width binds', r2.w === 400 && r2.h < 800);
const r3 = containRect(945, 1659, 945, 1659);
check('exact fit is identity', r3.w === 945 && r3.h === 1659 && r3.x === 0 && r3.y === 0);

// --- the state machine: shows once, dismisses exactly once ---
let dismissals = 0; let lastCause = null;
const screen = createStartScreen({ onDismiss: (c) => { dismissals += 1; lastCause = c; } });
check('starts showing', screen.state === 'showing');
check('non-action key does not dismiss', screen.dismissKey('x') === false && screen.state === 'showing');
check('Enter dismisses', screen.dismissKey('Enter') === true && screen.state === 'dismissed');
check('onDismiss fired once with the cause', dismissals === 1 && lastCause === 'key:Enter');
check('second dismissal is a no-op', screen.dismiss('pointer') === false && dismissals === 1);
const s2 = createStartScreen({});
check('Space dismisses', s2.dismissKey(' ') === true);
const s3 = createStartScreen({});
check('E dismisses', s3.dismissKey('e') === true);
const s4 = createStartScreen({});
s4.artFailed();
check('art failure is labelled state, screen still showing', s4.artOk === false && s4.state === 'showing');
check('art failure never locks the door', s4.dismiss('pointer') === true);

// --- headless art load resolves null, never throws ---
check('loadArt headless -> null', (await loadArt('assets/machine-001/closeup-play-screen.jpg', 50)) === null);

// --- the shell carries the screen ---
const html = readFileSync(join(client, 'index.html'), 'utf8');
check('index.html has the start-screen section', html.includes('id="start-screen"'));
check('cabinet sprite fills the start frame', html.includes('src="' + MACHINE_SPRITE.url + '"'));
check('archived screenshot is never displayed', !html.includes(START_SCREEN_DIALS.closeupUrl));
check('real cabinet button', html.includes('<button class="cabinet-play"'));
check('landscape sprite fit', containRect(ss.width, ss.height, 960, 540).w === 360);
check('index.html loads the start-screen module', html.includes('src="js/start-screen.js"'));
check('start screen stands in front (z-index above shell)', /#start-screen\s*\{[^}]*z-index:\s*50/.test(html));

console.log(`start_screen: ${pass}/${pass + fail} checks pass`);
if (fail > 0) process.exit(1);
console.log('START SCREEN OK');
