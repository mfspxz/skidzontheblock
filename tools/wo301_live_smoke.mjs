// Live smoke — WO-301 ZONE DO NETCODE against production
// (Lane B, Wave 10, Unit 2). Real WebSockets to the
// deployed skidz-governor Worker: two clients join the
// dedicated smoke zone, one moves, the 10 Hz state
// carries the move to the other; the first disconnects
// and resumes over a fresh socket with its token.
// Run: node tools/wo301_live_smoke.mjs
import { createMemoryStorage } from '../client/js/replay.js';
import { createZoneNetClient, ZONE_DIALS } from '../client/js/systems/zone-net.js';

const BASE = 'https://skidz-governor.cutecity.workers.dev';
const ZONE = 'smoke-zone';
let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 5000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (fn()) return true;
    await sleep(50);
  }
  return fn();
}

const factory = (url) => new WebSocket(url);
const url = `wss://skidz-governor.cutecity.workers.dev/v1/zones/${ZONE}/connect`;

const storageA = createMemoryStorage();
const a = createZoneNetClient({ identity: { accountId: 'smoke-a' }, socketFactory: factory, storage: storageA });
const b = createZoneNetClient({ identity: { accountId: 'smoke-b' }, socketFactory: factory, storage: createMemoryStorage() });

a.connect(ZONE, url);
b.connect(ZONE, url);
ok(await until(() => a.status().connected && b.status().connected), 'both smoke clients welcomed live');
a.sendMove({ x: 777, y: 555, vx: 0, vy: 0 }, { force: true });
ok(await until(() => {
  const s = b.sampleRemote('smoke-a', Date.now());
  return s && s.x === 777 && s.y === 555;
}), "B receives A's position from the live 10 Hz state");

const stateRes = await fetch(`${BASE}/v1/zones/${ZONE}/state`);
const stateBody = await stateRes.json();
ok(stateRes.status === 200 && stateBody.ok && stateBody.players.length === 2,
  'the live snapshot read shows both smoke players present');

a.disconnect();
await sleep(300);
const a2 = createZoneNetClient({ identity: { accountId: 'smoke-a' }, socketFactory: factory, storage: storageA });
a2.connect(ZONE, url);
ok(await until(() => a2.status().connected), 'the reconnected client is welcomed');
ok(a2.status().resumed === true, 'the reconnect RESUMED over the live token (not a fresh join)');
const anchor = a2.sampleRemote('smoke-a', Date.now());
void anchor;
const state2 = await (await fetch(`${BASE}/v1/zones/${ZONE}/state`)).json();
const me = state2.players.find(p => p.id === 'smoke-a');
ok(me && me.x === 777 && me.y === 555, 'the resumed player stands at the anchor position live');

a2.disconnect();
b.disconnect();
await sleep(200);
console.log(`WO-301 LIVE SMOKE DONE: ${checks} checks`);
if (process.exitCode) console.error('WO-301 LIVE SMOKE: FAILURES PRESENT');
process.exit(process.exitCode || 0);
