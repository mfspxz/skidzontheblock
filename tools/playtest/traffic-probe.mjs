// F-02 diagnostic (v13.1 wave): is the S6 no-contact result a dead
// tile or a world truth? One boot; the pilot stands at a series of
// Hastings roadway positions (band centre + lane offsets, Cambie ->
// Main) for a fixed dwell each and records health movement. A spot
// with zero damage in its dwell is a spot no vehicle body crossed.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { startServer, Session, SCRATCH, buildId } from './harness.mjs';

const build = buildId();
const OUT = join(SCRATCH, 'v13', 'traffic-probe');
await mkdir(OUT, { recursive: true });
const { server, url } = await startServer();
const session = await Session.start({ server: { url }, build, sessionId: 'traffic-probe', persona: 'survivor', seed: 1, clock: 'SIM' });
const { page, tap, pilot } = session.ctx();
await session.dismissStartScreen();

const SPOTS = [
  { id: 's6-spot-cambie-centre', x: 139706, y: 137115 },
  { id: 'main-centre', x: 154672, y: 137108 },
  { id: 'main-north-lane', x: 154672, y: 137060 },
  { id: 'main-south-lane', x: 154672, y: 137160 },
  { id: 'carter-cotton-x', x: 142500, y: 137110 },
];
const DWELL_MS = Number(process.env.DWELL_MS || 90000);
for (const spot of SPOTS) {
  const before = await tap();
  await pilot.goto(spot.x, spot.y, { tol: 24 }).catch(() => {});
  const start = await tap();
  const t0 = Date.now();
  let minHealth = start.health;
  while (Date.now() - t0 < DWELL_MS) {
    await page.waitForTimeout(5000);
    const t = await tap();
    if (t.health < minHealth) minHealth = t.health;
  }
  const end = await tap();
  console.log(JSON.stringify({ spot: spot.id, at: [end.x, end.y], hour: end.hour, healthStart: start.health, minHealth, healthEnd: end.health, state: end.state }));
  if (end.state !== 'play') break; // died at this spot — that is the evidence
}
await session.close();
server.close();
console.log('TRAFFIC-PROBE DONE');
