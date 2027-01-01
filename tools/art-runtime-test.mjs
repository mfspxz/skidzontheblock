// node tools/art-runtime-test.mjs [generated-art.json] [git-tree.json]
// This fixture tests the loader and verifies the source wiring against
// the real catalog. It is deliberately separate from the browser proof.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createArtRuntime, inView } from '../client/js/art-runtime.js';

const src = name => readFileSync(new URL('../client/js/' + name + '.js', import.meta.url), 'utf8');
const catalogBytes = readFileSync(process.argv[2] || new URL('../client/assets/drive/generated-art.json', import.meta.url));
const entries = JSON.parse(catalogBytes).entries;
const slices = entries.filter(e => e.kind !== 'sheet');
const catalog = new Map(slices.map(e => [e.name, e]));
const tree = process.argv[3] ? new Set(JSON.parse(readFileSync(process.argv[3])).map(f => f.path)) : null;
const checks = [];
async function check(description, run) { await run(); checks.push(description); }
const images = [];
const files = [
  { key: 'gen:person', url: 'assets/person.png', w: 64, h: 96 },
  { key: 'outfit:set:up:0', url: 'assets/person.png' },
  { key: 'actor_left_0', url: 'assets/left.png' },
  { key: 'gen:broken', url: 'assets/broken.png' },
  { key: 'gen:badsize', url: 'assets/badsize.png', w: 96, h: 128 },
  { key: 'gen:never', url: 'assets/never.png' },
];
function imageFactory() {
  const img = { naturalWidth: 64, naturalHeight: 96 };
  images.push(img);
  return img;
}
const art = createArtRuntime(files, { warm: ['gen:person'], imageFactory, timeoutMs: 1000 });
const matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const submissions = [];
const ctx = {
  canvas: { id: 'game', width: 960, height: 540 }, globalAlpha: 1,
  getTransform: () => matrix,
  drawImage: (...args) => submissions.push(args),
};
const firstRow = () => art.snapshot().assets[0];
await check('Lazy registry and a single request across warm/get/alias/atlas reads', async () => {
  assert.equal(art.snapshot().assets.length, 0);
  assert.equal(art.snapshot({ all: true }).assets.length, 5);
  const started = art.load();
  assert.equal(started, art.load());
  assert.equal(art.draw(ctx, 'outfit:set:up:0', 0, 0, 32, 48), false);
  const pending = art.acquire('assets/person.png');
  assert.equal(images.length, 1);
  assert.equal(art.status().loading, true);
  assert.equal(submissions.length, 0);
  images[0].onload();
  assert.equal(await pending, images[0]);
  assert.equal(await started, art);
  assert.equal(art.status().loading, false);
  assert.equal(art.get('gen:person'), art.get('outfit:set:up:0'));
  assert.equal(firstRow().draws, 0);
});
await check('Only successful draws intersecting #game count toward gameDrawn', () => {
  const paint = (context, x = 200) => art.draw(context, 'outfit:set:up:0', x, 80, 32, 48);
  assert.equal(paint({ ...ctx, globalAlpha: 0 }), false);
  assert.equal(paint({ ...ctx, isContextLost: () => true }), false);
  assert.equal(paint({ ...ctx, drawImage() { throw Error('fixture'); } }), false);
  assert.equal(firstRow().drawErrors, 1);
  assert.equal(firstRow().draws, 0);
  assert.equal(paint({ ...ctx, canvas: { ...ctx.canvas, id: 'preview' } }), true);
  assert.equal(paint(ctx, 965), true);
  assert.equal(firstRow().draws, 2);
  assert.equal(art.status().gameDrawn, 0);
  assert.equal(paint(ctx), true);
  assert.equal(firstRow().gameDraws, 1);
  assert.equal(art.status().gameDrawn, 1);
  assert.deepEqual(firstRow().lastGameDraw.box, [200, 80, 232, 128]);
  const snapshot = firstRow();
  snapshot.lastGameDraw.box[0] = -999;
  snapshot.keys.length = 0;
  assert.equal(firstRow().lastGameDraw.box[0], 200);
  assert.equal(firstRow().keys.length, 2);
});
await check('Crop, rotation, scale and translation checked in canvas coordinates', () => {
  Object.assign(matrix, { a: 0, b: 2, c: -2, d: 0, e: 300, f: 100 });
  assert.equal(art.drawImage(ctx, images[0], 0, 64, 64, 32, 10, 20, 32, 16), true);
  assert.deepEqual(firstRow().lastGameDraw.box, [228, 120, 260, 184]);
  assert.equal(art.drawImage(ctx, images[0], 0, 64, 64, 33, 10, 20, 32, 16), false);
  assert.equal(inView(ctx, 10, 20, 32, 16), true);
  assert.equal(inView(ctx, 10, 300, 32, 16), false);
  assert.equal(art.draw(ctx, 'gen:person', NaN, 10, 32, 16), false);
});
await check('Missing, invalid and throwing transforms allow draws without viewport credit', () => {
  const before = firstRow().gameDraws;
  for (const getTransform of [undefined, () => undefined, () => ({}), () => ({ ...matrix, e: NaN }), () => { throw Error('fixture'); }]) {
    const stub = { ...ctx, getTransform };
    assert.equal(inView(stub, 4, 8, 16, 24), true);
    assert.equal(art.draw(stub, 'gen:person', 4, 8, 16, 24), true);
  }
  assert.equal(firstRow().gameDraws, before);
});
await check('Directional lookup, error, invalid dimensions and unknown keys fail closed', async () => {
  assert.equal(art.get('actor', 'left'), null);
  images.at(-1).onload();
  assert.equal(art.get('actor', 'left', 0), images[1]);
  assert.equal(art.get('gen:broken'), null);
  images.at(-1).onerror();
  assert.equal(art.state('gen:broken'), 'error');
  assert.equal(art.draw(ctx, 'gen:broken', 0, 0, 32, 32), false);
  art.get('gen:badsize');
  images.at(-1).onload();
  assert.equal(art.state('gen:badsize'), 'bad-dimensions');
  assert.equal(art.status().failed, 2);
  assert.equal(art.get('unknown'), null);
  assert.equal(await art.acquire('https://example.invalid/file.png'), null);
  assert.equal(images.length, 4);
});
await check('Timeout ignores late events and does not retry every frame', async () => {
  const slow = createArtRuntime(files, { warm: ['gen:never'], imageFactory, timeoutMs: 5 });
  const waiting = slow.load(100);
  const late = images.at(-1).onload;
  await waiting;
  assert.equal(slow.state('gen:never'), 'timeout');
  late();
  assert.equal(slow.get('gen:never'), null);
  assert.equal(slow.status().loading, false);
  assert.equal(images.length, 5);
});
await check('Headless imports and inaccessible layers remain optional', async () => {
  const none = createArtRuntime([], { imageFactory: () => null });
  assert.equal(await none.acquire('assets/layers/skin_down.png'), null);
  assert.equal(none.snapshot().assets[0].state, 'unavailable');
  assert.equal(none.status().gameDrawn, 0);
});
await check('Real catalog identifies all player frames, vehicle names, outfits and matching sizes', () => {
  assert.equal(catalog.size, slices.length);
  assert.equal(new Set(slices.map(e => e.src)).size, slices.length);
  const requireSlice = (name, w, h) => {
    const row = catalog.get(name);
    assert.ok(row, 'missing ' + name);
    if (w) assert.deepEqual([row.w, row.h], [w, h]);
  };
  for (const dir of ['down','up','left','right']) {
    for (const frame of [0,1]) requireSlice('people_player_skid_' + dir + '_' + frame, 96, 128);
  }
  const sets = new Set(slices.filter(e => e.kind === 'outfit' && e.scale === 'std').map(e => e.set));
  assert.ok(sets.size > 0);
  for (const set of sets) {
    for (const dir of ['down','up','left','right']) requireSlice('outfit_' + set + '_std_' + dir + '_0', 64, 96);
  }
  const entities = src('v1-entities');
  for (const group of ['TRAFFIC_ART','SERVICE_ART','FIGURES']) {
    const body = entities.split('const ' + group + ' = Object.freeze({')[1].split('});')[0];
    const names = [...body.matchAll(/: '([^']+)'/g)].map(m => m[1]);
    assert.ok(names.length > 0);
    for (const name of names) requireSlice(group === 'FIGURES' ? name + '_down_0' : 'vehicle_' + name);
  }
  for (const name of ['vehicle_bus_day','vehicle_bus_night','critter_dog','people_eileen_down_0','ride_bicycle_city','ride_mobility_scooter','ride_vendor_bike']) requireSlice(name);
});
await check('Renderer source retains wardrobe, poses, labels and procedural fallback branches', () => {
  const p = src('player'), v = src('v1'), e = src('v1-entities');
  assert.match(p, /look.id === LOOKS\[0\].id && !outfit/);
  assert.match(p, /useArt && Sprites.get\('player', this.facing, frame\)/);
  assert.match(p, /!painted && \(!useArt \|\| !Sprites.draw\(ctx, sprite, -24, -53, 48, 64\)\)/);
  assert.ok(p.indexOf('const wornTitle') > p.indexOf('Sprites.draw'));
  assert.ok(p.indexOf('appearance.cosmetics.companion') > p.indexOf('Sprites.draw'));
  assert.ok(e.indexOf("body.state === 'kneeling'") < e.indexOf('if (!drawStreetFigure(ctx, body) && !Sprites.draw(ctx, npcSpriteKey(body)'));
  assert.match(e, /GeneratedArt.outfitKey\(set, dir\)/);
  assert.match(e, /getOutfitCanvas\(body\)/);
  assert.match(e, /if \(body.signBack\)/);
  assert.match(v, /GeneratedArt.rideKey\(id, facing\)/);
  assert.match(v, /Sprites.get\(STORY_NPC_SPRITE\[npc.image\]/);
  const map=src('map');
  const roof=map.slice(map.indexOf('function drawRoofArt('),map.indexOf('function buildingFacadeSprite('));
  assert.equal((map.replace(roof,'').match(/Sprites.drawImage\(/g) || []).length, 10);
  assert.equal((roof.match(/Sprites.drawImage\(/g) || []).length, 2);
  assert.match(roof,/Sprites.drawImage\(ctx, surface, x, y, pitch, pitch\)/);
  assert.match(roof,/Sprites.drawImage\(ctx, image, x, y, w, h\)/);
  assert.equal((src('landmarks').match(/Sprites.drawImage\(/g) || []).length, 7);
  assert.match(src('systems/percyphon-wire'), /await Sprites.acquire\(url\)/);
});
if (tree) await check('Every catalog entry and story PNG resolves to a path in the supplied repository tree', () => {
  for (const row of entries) assert.ok(tree.has('client/' + row.src), row.src);
  for (let i=0; i<14; ++i) {
    const path = 'client/assets/sprites/npc_' + String(i).padStart(2, '0') + '.png';
    assert.ok(tree.has(path), path);
  }
});
console.log(JSON.stringify({
  scope: 'Isolated image and canvas fixtures plus static catalog and renderer checks. No browser, network or real pixels tested here.',
  catalogSha256: createHash('sha256').update(catalogBytes).digest('hex'),
  entries: entries.length, slices: slices.length, treeChecked: Boolean(tree),
  checksPassed: checks.length, checks,
}, null, 2));
