// ZONE REMOTES (Closure Lane D, Unit 3b) — the loop's
// draw list on the WO-301 client: remotePlayers() samples
// every remote player the newest frame holds, through the
// same interpolation sampleRemote uses, and never lists
// the local player (the DO echoes everyone; you are not
// your own ghost). The party/phantom mode the loop renders
// by rides status() exactly as before. Driven on a fake
// socket with crafted frames — the client's own contract.
// Run: node tools/zone_remotes_test.mjs
import { createZoneNetClient } from '../client/js/systems/zone-net.js';

let failures = 0;
let total = 0;
function check(name, cond, detail = '') {
  total += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${detail}`}`);
  if (!cond) failures += 1;
}

let nowMs = 1_700_000_000_000;
const storage = {
  store: new Map(),
  getItem(k) { return this.store.has(k) ? this.store.get(k) : null; },
  setItem(k, v) { this.store.set(k, String(v)); },
  removeItem(k) { this.store.delete(k); },
};
function fakeSocketEnd() {
  const listeners = { message: [], close: [], open: [] };
  return {
    readyState: 1,
    sent: [],
    addEventListener(type, fn) { listeners[type].push(fn); },
    send(data) { this.sent.push(data); },
    close() {},
    deliver(obj) { for (const fn of listeners.message) fn({ data: JSON.stringify(obj) }); },
  };
}
const sock = fakeSocketEnd();
const client = createZoneNetClient({
  identity: { accountId: 'acct-self' },
  socketFactory: () => sock,
  storage,
  now: () => nowMs,
});
client.connect('merch-block-south', 'wss://example.test/v1/zones/merch-block-south/connect');
check('the client joins with the account id', sock.sent.length === 1 && JSON.parse(sock.sent[0]).t === 'join');

const T = nowMs;
sock.deliver({
  t: 'welcome', playerId: 'p-self', at: T, tick: 1, mode: 'party',
  party: { active: true },
  players: [
    { id: 'p-self', x: 0, y: 0, vx: 0, vy: 0 },
    { id: 'p-neighbour', x: 100, y: 200, vx: 10, vy: 0 },
  ],
});
check('status reports party mode (the loop renders solid bodies + the badge)',
  client.status().mode === 'party' && client.status().connected === true);
let remotes = client.remotePlayers(T);
check('remotePlayers lists the neighbour and NOT the local player',
  remotes.length === 1 && remotes[0].id === 'p-neighbour', JSON.stringify(remotes));
check('the neighbour samples at the snapshot position',
  remotes[0].x === 100 && remotes[0].y === 200, JSON.stringify(remotes[0]));

// interpolation between two frames
sock.deliver({
  t: 'state', at: T + 100, tick: 2, mode: 'party', party: { active: true },
  players: [
    { id: 'p-self', x: 0, y: 0, vx: 0, vy: 0 },
    { id: 'p-neighbour', x: 200, y: 200, vx: 10, vy: 0 },
  ],
});
remotes = client.remotePlayers(T + 50);
check('between frames the neighbour interpolates (x=150 at the midpoint)',
  remotes.length === 1 && Math.abs(remotes[0].x - 150) < 0.001 && remotes[0].how === 'interp',
  JSON.stringify(remotes[0]));

// dead reckoning past the newest frame, capped by the dial
remotes = client.remotePlayers(T + 100 + 2000);
check('past the newest frame the neighbour dead-reckons, capped (vx 10 x 250ms cap = +2.5)',
  remotes.length === 1 && Math.abs(remotes[0].x - 202.5) < 0.001 && remotes[0].how === 'dead-reckon',
  JSON.stringify(remotes[0]));

// a player the newest frame drops is gone from the list
sock.deliver({
  t: 'state', at: T + 200, tick: 3, mode: 'phantom', party: null,
  players: [{ id: 'p-self', x: 0, y: 0, vx: 0, vy: 0 }],
});
remotes = client.remotePlayers(T + 200);
check('a departed neighbour leaves the draw list', remotes.length === 0, JSON.stringify(remotes));
check('mode falls back to phantom when the party ends', client.status().mode === 'phantom');

console.log(`\n${total - failures}/${total} zone remotes checks passed`);
process.exit(failures ? 1 : 0);
