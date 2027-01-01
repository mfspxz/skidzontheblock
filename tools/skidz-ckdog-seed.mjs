// Live-entropy genesis seeder for the Percyphon / CKDOG1 resident gen.
//
// Folds LIVE world data into the kernel's GenesisRecord so the block's
// population is seeded by "bespoke true random chaos": the actual
// weather and air over East Van, plus (when a key is present) real
// SkyTrain arrivals, plus a local user-data stream. It writes
// client/data/genesis-live.json with FULL PROVENANCE — every source is
// recorded as live / gated / absent, never silently faked (an absent
// source contributes nothing to the seed).
//
// Run: node tools/skidz-ckdog-seed.mjs   (this laptop is online)
// Secrets: a TransLink key is read from env and NEVER printed/stored —
// only its presence and the hash of whatever it returns are recorded.

import { writeFileSync } from 'node:fs';
import { hostname, release } from 'node:os';
import { createGenesis, villageRootFor, domainHashHex } from '../client/js/systems/ckdog.js';

const LAT = 49.2827, LON = -123.1207; // Chinatown / East Van — the Block

async function grab(url, init) {
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(12000) });
    const text = await res.text();
    return { ok: res.ok && text.length > 0, status: res.status, text };
  } catch (e) { return { ok: false, status: 0, text: '', error: String(e.message || e) }; }
}

const sources = [];
const parts = [];

// 1) Open-Meteo forecast (proven live: 200 + real values).
{
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    `&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,pressure_msl&timezone=America%2FVancouver`;
  const r = await grab(u);
  let snap = null;
  if (r.ok) { try { snap = JSON.parse(r.text).current; } catch { snap = null; } }
  sources.push({ id: 'open-meteo-forecast', kind: 'weather', status: r.ok ? 'live' : 'unreachable', http: r.status, snapshot: snap });
  if (r.ok) parts.push(['weather', r.text]);
}

// 2) Open-Meteo air quality (proven live: 200 + real values).
{
  const u = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=us_aqi,pm2_5,ozone`;
  const r = await grab(u);
  let snap = null;
  if (r.ok) { try { snap = JSON.parse(r.text).current; } catch { snap = null; } }
  sources.push({ id: 'open-meteo-air', kind: 'air', status: r.ok ? 'live' : 'unreachable', http: r.status, snapshot: snap });
  if (r.ok) parts.push(['air', r.text]);
}

// 3) SkyTrain arrivals via TransLink RTTI — ONLY if a key exists in env.
//    Never fake it: no key => recorded 'gated', contributes nothing.
{
  const keyVar = ['TRANSLINK_API_KEY', 'TRANSLINK_API_KEY_B64', 'TLAPI_KEY'].find((v) => process.env[v]);
  if (!keyVar) {
    sources.push({ id: 'translink-skytrain', kind: 'transit', status: 'gated', detail: 'no API key in env (presence-only; value never read into output)' });
  } else {
    // key present — one route's predictions; we hash the body, keep none.
    const key = process.env[keyVar];
    const r = await grab(`https://api.translink.ca/rttiapi/v1/predictions?api_key=${encodeURIComponent(key)}&routeNo=901`, { headers: { 'Accept': 'application/json' } });
    sources.push({ id: 'translink-skytrain', kind: 'transit', status: r.ok ? 'live' : 'unreachable', http: r.status, keySource: keyVar });
    if (r.ok) parts.push(['skytrain', r.text]);
  }
}

// 4) "A user data thing" — a local entropy stream (host, OS release,
//    wall clock + hrtime, user). Raw values feed the hash only; the
//    file stores their digest + the timestamp, never the PII itself.
{
  const user = process.env.USER || process.env.USERNAME || 'unknown';
  const [s, ns] = process.hrtime.bigint().toString().split('');
  const stamp = Date.now();
  const raw = `${hostname()}|${release()}|${user}|${stamp}|${process.hrtime.bigint()}|${Math.random()}`;
  const digest = domainHashHex('user-data-entropy', Buffer.from(raw, 'utf8'));
  sources.push({ id: 'local-user-data', kind: 'entropy', status: 'live', detail: 'host+os+user+clock mixed; stored as digest only', digest });
  parts.push(['user', digest]);
}

// Deterministic byte stream from the live parts (sorted by id so the
// seed does not depend on fetch order), then 32-byte seed.
parts.sort((a, b) => a[0] < b[0] ? -1 : 1);
const stream = parts.map(([id, body]) => `${id}\u0000${body}`).join('\u0001');
const seed = new Uint8Array(Buffer.from(domainHashHex('seed-stream', Buffer.from(stream, 'utf8')), 'hex'));

const createdAtNs = BigInt(Date.now()) * 1000000n;
const genesis = createGenesis({ policyControlMode: 'SELF_REACTIVE', seedBytes: seed, createdAtNs });
const villageRoot = villageRootFor(genesis);

const doc = {
  _note: 'CKDOG1 live-entropy genesis. Regenerate with tools/skidz-ckdog-seed.mjs.',
  version: genesis.version,
  policyControlMode: genesis.policyControlMode,
  createdAtNs: genesis.createdAtNs.toString(),
  seedHash: genesis.seedHash,
  implementationId: genesis.implementationId,
  genesisHash: genesis.genesisHash,
  villageRoot,
  sources,
};
writeFileSync(new URL('../client/data/genesis-live.json', import.meta.url), JSON.stringify(doc, null, 2) + '\n');

const liveCount = sources.filter((s) => s.status === 'live').length;
console.log(`genesis seeded from ${liveCount}/${sources.length} live sources`);
console.log('  villageRoot ', villageRoot);
console.log('  genesisHash ', genesis.genesisHash);
for (const s of sources) console.log(`  - ${s.id.padEnd(20)} ${s.status}${s.snapshot ? ' ' + JSON.stringify(s.snapshot) : ''}`);
