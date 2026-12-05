// F-02 diagnostic (v13.1 wave): is the S6 no-contact result a dead
// tile or a world truth? One boot; the pilot stands at a series of
// Hastings roadway positions (band centre + lane offsets, Cambie ->
// Main) for a fixed dwell each and records health movement. A spot
// with zero damage in its dwell is a spot no vehicle body crossed.
//
// REPAIRED 2026-11-24 (PLAYTEST-TOOLING-REPAIR): as originally
// committed this probe could not run — it called session.ctx() and
// session.close(), neither of which exists on the harness Session.
// The harness API is: session.page, session.tap(), makePilot from
// personas.mjs, and Session.finish(verdict, steps) to close. This
// file now follows the faithful port the wave-2 lane ran from
// scratch (skidz-playtest-scratch/wave2/traffic-driver.mjs): same
// spots, same DWELL_MS (default 90000), same goto call and measures.
import { startServer, Session, buildId } from './harness.mjs';
import { makePilot } from './personas.mjs';

const build = buildId();
const { server, url } = await startServer();
const session = await Session.start({ server: { url }, build, sessionId: 'traffic-probe', persona: 'survivor', seed: 1, clock: 'SIM' });
const page = session.page;
const tap = () => session.tap();
const pilot = makePilot(session, 'survivor');
await session.dismissStartScreen();

const SPOTS = [
  { id: 's6-spot-cambie-centre', x: 139706, y: 137115 },
  { id: 'main-centre', x: 154672, y: 137108 },
  { id: 'main-north-lane', x: 154672, y: 137060 },
  { id: 'main-south-lane', x: 154672, y: 137160 },
  { id: 'carter-cotton-x', x: 142500, y: 137110 },
];
const DWELL_MS = Number(process.env.DWELL_MS || 90000);
const results = [];
for (const spot of SPOTS) {
  await pilot.goto(spot.x, spot.y, { tol: 24 }).catch(() => {});
  const start = await tap();
  const t0 = Date.now();
  let minHealth = start.health;
  while (Date.now() - t0 < DWELL_MS) {
    await page.waitForTimeout(5000);
    const t = await tap();
    if (t && typeof t.health === 'number' && t.health < minHealth) minHealth = t.health;
  }
  const end = await tap();
  const rec = { spot: spot.id, at: [end.x, end.y], hour: end.hour, healthStart: start.health, minHealth, healthEnd: end.health, state: end.state };
  results.push(rec);
  console.log(JSON.stringify(rec));
  await session.log({ ev: 'traffic-spot', ...rec });
  if (end.state !== 'play') break; // died at this spot — that is the evidence
}
await session.finish('traffic-probe', []);
server.close();
console.log('TRAFFIC-PROBE DONE ' + JSON.stringify(results.map(r => [r.spot, r.healthStart, r.minHealth, r.healthEnd, r.state])));
