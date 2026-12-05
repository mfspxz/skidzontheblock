// Smoke: boot a SIM session, verify tap fields, walk, start a job, read its target.
import { startServer, Session, buildId } from './harness.mjs';
import { makePilot, runJob } from './personas.mjs';

const { server, url } = await startServer();
const s = await Session.start({ server: { url }, build: buildId(), sessionId: 'SMOKE', persona: 'hustler', seed: 1, clock: 'SIM' });
const p = makePilot(s, 'hustler');
await s.page.waitForTimeout(1500);
const snap = await p.snap();
console.log('TAP missing:', snap.missing);
console.log('TAP state/hour/pos:', snap.state, snap.hour, Math.round(snap.x), Math.round(snap.y), 'bodies:', snap.bodies.length, 'spots:', snap.spots?.length, 'board:', snap.jobsBoard.length);
const go = await p.goto(snap.x + 400, snap.y, { arriveRadius: 24, sprint: true, label: 'smoke-walk' });
console.log('goto:', JSON.stringify(go));
// 240 s is smoke's own bounded-attempt cap: runJob honours a
// passed timeoutMs as a hard cap; sessions use derived budgets.
const jr = await runJob(p, { timeoutMs: 240000, sprint: true });
console.log('runJob:', JSON.stringify(jr));
const end = await p.snap();
console.log('END tier/cash/handled/receipts:', end.tier, end.cash, end.cashHandled, end.receiptsCount, 'jobsReceipts:', end.jobsReceipts);
const sum = await s.finish(jr.ok ? 'PASS' : 'FAIL', []);
console.log('perf:', JSON.stringify(sum.perf));
server.close();
