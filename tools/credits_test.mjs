// Headless acceptance test — U-017 CREDITS ALLEY + DIALS DOOR
// (brainstorm U-015, ideas #47/#48). Every hash on the wall
// verifies against the REAL proof-ledger manifest and the files
// on disk; a dial change produces a new sealed posting within
// one in-game hour. Run: node tools/credits_test.mjs
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

// credits.js now aggregates EVERY client registry — including
// ui.js / input.js, which touch the DOM at import time. Install
// the same headless stubs tools/boot_test.mjs uses, then import
// dynamically (static imports would hoist above the stubs).
const elStub = () => ({
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  style: {}, dataset: {}, children: [], textContent: '', innerHTML: '',
  width: 0, height: 0,
  addEventListener() {}, removeEventListener() {},
  appendChild() {}, remove() {}, focus() {},
  querySelector: () => elStub(), querySelectorAll: () => [],
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  // every real Element carries these; start-screen's boot entry uses them
  setAttribute() {}, getAttribute: () => null,
  setPointerCapture() {},
  getContext: () => new Proxy({}, { get: (t, p) => (p === 'canvas' ? elStub() : () => {}), set: () => true }),
});
globalThis.document = {
  getElementById: () => elStub(),
  querySelector: () => elStub(),
  querySelectorAll: () => [],
  createElement: () => elStub(),
  addEventListener() {}, body: elStub(), documentElement: elStub(),
  hidden: false,
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'credits-test', maxTouchPoints: 0 }, configurable: true });

const {
  CREDITS_WALL, CREDITS_DIALS, DIAL_REGISTRIES,
  verifyCreditsWall, buildCreditsAlley, panelText,
  snapshotDials, createDialsDoor, verifyPosting, canonical,
} = await import('../client/js/credits.js');

// The Addendum v2 + v3 door-gap registries, imported from their
// own modules so the door entries can be checked by identity.
const { DAY_DIALS } = await import('../client/js/systems/day.js');
const { SYNC_DIALS } = await import('../client/js/systems/sync.js');
const { NOTE_DIALS } = await import('../client/js/systems/notes-grammar.js');
const { PRESS_DIALS } = await import('../client/js/systems/papers.js');
const { WALL_DIALS } = await import('../client/js/systems/walls.js');
const { COGNITION_DIALS } = await import('../client/js/systems/cognition.js');
const { NPC_SPAWN_DIALS, NPC_ROUTINE_DIALS, NPC_WEATHER_DIALS, BAR_CROWD_DIALS, STREET_LIFE_DIALS } = await import('../client/js/npc.js');
const { STREETLIFE_DIALS } = await import('../client/js/systems/streetlife.js');
const { ZONE_STATUS_DIALS } = await import('../client/js/v1-corners.js');
const { MAP_RENDER_DIALS } = await import('../client/js/map.js');
const { STORE_DIALS } = await import('../client/js/systems/store-catalog.js');
const { MERCH_DIALS } = await import('../client/js/v1-merch.js');
const { EPISODE_DIALS } = await import('../client/js/systems/episodes.js');
const { ZONE_DIALS } = await import('../client/js/systems/zone-net.js');
const { PARTY_DIALS } = await import('../client/js/systems/party.js');
const { FEDERATION_DIALS } = await import('../client/js/systems/federation.js');
const { WITNESS_DIALS } = await import('../client/js/systems/witness.js');
const { CAR_TUNING } = await import('../client/js/v1-entities.js');
const { LABEL_DIALS } = await import('../client/js/map.js');
const { START_SCREEN_DIALS } = await import('../client/js/start-screen.js');
const { DEALING_DIALS } = await import('../client/js/systems/dealing.js');
const { HEAT_DIALS } = await import('../client/js/systems/trust.js');
const { LIGHTING_DIALS } = await import('../client/js/ui.js');
const { QUEST_DIALS } = await import('../client/js/systems/quests.js');
const { STEALTH_DIALS } = await import('../client/js/systems/stealth.js');
const { DIALOGUE_UI_DIALS } = await import('../client/js/ui.js');
const { BATHHOUSE_DIALS } = await import('../client/js/systems/bathhouse.js');
const { GENDER_DIALS } = await import('../client/js/systems/gender.js');
const { LONSDALE_DIALS } = await import('../client/js/systems/lonsdale.js');
const { SEWER_DIALS } = await import('../client/js/systems/sewers.js');
const { TEAMJERKS_DIALS } = await import('../client/js/systems/teamjerks.js');
const { TRAIN_DIALS } = await import('../client/js/systems/trainyards.js');
const { WASHROOM_DIALS } = await import('../client/js/systems/washrooms.js');
const { WATERFRONT_DIALS } = await import('../client/js/systems/waterfront.js');
const { PIGS_DIALS } = await import('../client/js/systems/pigs.js');
const { DIAL_DIALS } = await import('../client/js/systems/dial.js');
const { FURNITURE_DIALS } = await import('../client/js/systems/furniture.js');
const { SPRITEGEN_DIALS } = await import('../client/js/systems/spritegen.js');
const { CITY_RECORD_DIALS } = await import('../client/js/systems/cityrecords.js');
const { PERCY_WIRE_DIALS } = await import('../client/js/systems/percyphon-wire.js');
const { CAST_DIALS } = await import('../client/js/systems/night-bus-cast.js');
const { NIGHT_BUS_PEOPLE_DIALS } = await import('../client/js/systems/night-bus-people.js');
const { NIGHT_BUS_DIALS } = await import('../client/js/systems/night-bus-roster.js');
const { VISIT_CONFIG } = await import('../client/js/systems/night-bus-visit.js');
const { NIGHT_BUS_WEATHER_DIALS } = await import('../client/js/systems/night-bus-weather.js');

let checks = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { console.error('FAIL:', label); process.exitCode = 1; }
  else console.log('  ok', label);
}

// ---------- the wall verifies against the proof-ledger ----------
console.log('credits wall vs proof-ledger manifest');
const manifestUrl = new URL('../../proof-ledger/signatures/manifest.jsonl', import.meta.url);
// The proof-ledger is a sibling corpus outside this repo, so on a checkout
// without it this section has no inputs. That is a missing dependency, not a
// failed claim: skip the section and exit 2 ("a dependency was absent" in the
// ledger contract) rather than crash or report a pass. A later ok() failure
// still overwrites the code with 1, which is the correct priority.
if (!existsSync(manifestUrl)) {
  console.log(`SKIP credits wall vs manifest: no proof-ledger at ${fileURLToPath(manifestUrl)}`);
  process.exitCode = 2;
} else {
const manifestEntries = readFileSync(manifestUrl, 'utf8')
  .split('\n').filter(Boolean).map((line) => JSON.parse(line));
const verification = verifyCreditsWall(CREDITS_WALL, manifestEntries);
ok(verification.ok, 'every organelle hash on the wall verifies against the manifest');
for (const r of verification.results.filter((x) => x.kind === 'organelle')) {
  ok(r.verified, `${r.name}: wall hash == latest manifest hash for ${r.artifact}`);
  const diskHash = createHash('sha256')
    .update(readFileSync(new URL(`../client/js/${r.artifact.split('/').at(-1)}`, import.meta.url)))
    .digest('hex');
  ok(diskHash === r.wallHash, `${r.name}: wall hash == the file on disk`);
}
ok(verification.results.some((r) => r.kind === 'data' ), 'the wall carries data sources');
const osm = CREDITS_WALL.find((e) => e.kind === 'data' && /OpenStreetMap/.test(e.name));
ok(osm && /ODbL/.test(osm.licence), 'the OSM panel carries the ODbL licence');
ok(CREDITS_WALL.some((e) => e.kind === 'contributor'), 'the wall carries contributors');
}

// ---------- the alley is walkable ----------
console.log('credits alley');
{
  const alley = buildCreditsAlley();
  ok(alley.walkMinutes === CREDITS_DIALS.creditsWalkMinutes, `the walk takes its dial of minutes (${alley.walkMinutes})`);
  ok(alley.panels.length === CREDITS_WALL.length + 1, 'one panel per wall entry, plus the door');
  const seen = new Set(alley.panels.slice(0, -1).map((p) => p.entry));
  ok(seen.size === CREDITS_WALL.length && CREDITS_WALL.every((e) => seen.has(e)), 'every wall entry appears exactly once');
  ok(alley.panels.slice(0, -1).every((p, i) => p.side === (i % 2 === 0 ? 'left' : 'right')), 'panels alternate down the two walls');
  ok(alley.panels.every((p, i, a) => i === 0 || p.atM > a[i - 1].atM), 'panels advance down the alley');
  const door = alley.panels.at(-1);
  ok(door.entry.kind === 'door' && door.entry.name === 'Main & Hastings', 'the last panel is the door back to Main & Hastings');
  ok(/pigeon/.test(door.entry.fixture), 'the pigeon waits at the door');
  const stainEntry = CREDITS_WALL.find((e) => e.name === 'stain');
  const stainPanel = panelText(stainEntry);
  ok(stainPanel.some((l) => l.startsWith(`sha256 ${stainEntry.sha256.slice(0, 8)}`)), 'an organelle panel shows its hash');
}

// ---------- the dials door ----------
console.log('dials door');
{
  // SUPERSEDED in place (Closure Lane G): the key list gains
  // stealth + witness — WITNESS_DIALS / STEALTH_DIALS arrive
  // doored by their creating unit (the U-045 precedent), so
  // the door's missing list stays empty.
  // SUPERSEDED in place (S6b DIALS8): the key list gains
  // dealing + heat + lighting + quests — the closure wave's
  // four undoored registries, doored in credits.js with
  // identity assertions below (docs/DIAL-SHEET.md
  // Addendum v10).
  // SUPERSEDED in place (Spawn & Traffic, 2026-11-23): the
  // key list gains car — CAR_TUNING arrived doored by its
  // creating unit (docs/DIAL-SHEET.md Addendum v11).
  // SUPERSEDED in place (WO-5 + WO-10, 2026-11-23): the key
  // list gains port (WO-5's PORT_DIALS, doored by its
  // creating unit) and streetLife + streetlife (WO-10's
  // STREET_LIFE_DIALS / STREETLIFE_DIALS, doored by their
  // creating unit, docs/DIAL-SHEET.md Addendum v13-WO10).
  // SUPERSEDED in place (v13 integration, 2026-11-24): the
  // key list gains label (LIVE-DEFECTS' LABEL_DIALS, map.js)
  // and startScreen (WO-START's START_SCREEN_DIALS,
  // start-screen.js), doored at integration — the door
  // missing list is empty (receipts/V13-INTEGRATION.md).
  // SUPERSEDED in place (DIAL-SHEET-BACKLOG, 2026-11-24):
  // the key list gains the eight Wave B/C registries —
  // bathhouse, gender, lonsdale, sewers, teamjerks,
  // trainyards, washrooms, waterfront — doored by the
  // backlog pass (receipts/DIAL-SHEET-BACKLOG.md,
  // docs/DIAL-SHEET.md Addendum v15).
  // SUPERSEDED in place (SHEET-THE-FOUR, 2026-11-24): the
  // key list gains pigs, dial, furniture, spritegen — the
  // four Addendum v15 non-registries, given exported
  // registry consts by the REGISTRY-EXPORTS pass and
  // doored by this pass — and cityRecords: CITY_RECORD_DIALS
  // landed mid-pass (425d7d1) unsheeted and undoored, and
  // the same pass closed it (receipts/SHEET-THE-FOUR.md,
  // docs/DIAL-SHEET.md Addendum v16).
  // SUPERSEDED in place (PHONE PLAYTEST, 2026-11-24): the
  // key list gains displayText — DISPLAY_TEXT_DIALS (ui.js,
  // the display-fit text boost), sheeted + doored by its
  // creating pass (receipts/PLAYTEST-HUD-READABILITY.md,
  // docs/DIAL-SHEET.md Addendum v17).
  // SUPERSEDED in place (Percy-wire, 2026-12-06): the key list
  // gains percyWire — PERCY_WIRE_DIALS (systems/percyphon-wire.js)
  // committed with the wire block unsheeted and undoored, and the
  // Addendum v18 pass sheeted + doored it (docs/DIAL-SHEET.md
  // Addendum v18, receipts/DIAL-SHEET-PERCY-WIRE-2026-12-06.md).
  ok(Object.keys(DIAL_REGISTRIES).sort().join(',')
    === 'a11y,barCrowd,bathhouse,books,buff,bus,car,cityRecords,cognition,config,credits,dawn,day,dealing,depot,dial,dialogueUi,displayText,encounters,episodes,federation,furniture,gender,heat,input,jobs,label,lighting,lonsdale,mapRender,merch,merchZones,nightBusCast,nightBusPeople,nightBusRoster,nightBusVisit,nightBusWeather,notes,npcExchange,npcRoutines,npcSpawn,npcWeather,party,percyWire,pigs,port,press,quests,replay,sewers,skytrain,sleep,spritegen,stain,startScreen,stealth,store,streetLife,streetlife,survival,sync,systems,teamjerks,trainyards,transit,walls,washrooms,waterfront,weather,witness,zoneNet,zoneStatus,zoneUi',
    'the door carries every expected registry key, including the five Night Bus entries');
  ok(DIAL_REGISTRIES.pigs === PIGS_DIALS, "door key 'pigs' is the registry itself (Wave B pigs)");
  ok(DIAL_REGISTRIES.dial === DIAL_DIALS, "door key 'dial' is the registry itself (WO-19)");
  ok(DIAL_REGISTRIES.furniture === FURNITURE_DIALS, "door key 'furniture' is the registry itself (WO-16)");
  ok(DIAL_REGISTRIES.spritegen === SPRITEGEN_DIALS, "door key 'spritegen' is the registry itself (WO-11)");
  ok(DIAL_REGISTRIES.cityRecords === CITY_RECORD_DIALS, "door key 'cityRecords' is the registry itself (RFC-004 001-020)");
  ok(DIAL_REGISTRIES.percyWire === PERCY_WIRE_DIALS, "door key 'percyWire' is the registry itself (Addendum v18, percy-wire block)");
  ok(DIAL_REGISTRIES.bathhouse === BATHHOUSE_DIALS, "door key 'bathhouse' is the registry itself (WO-13b)");
  ok(DIAL_REGISTRIES.gender === GENDER_DIALS, "door key 'gender' is the registry itself (WO-12)");
  ok(DIAL_REGISTRIES.lonsdale === LONSDALE_DIALS, "door key 'lonsdale' is the registry itself (WO-7)");
  ok(DIAL_REGISTRIES.sewers === SEWER_DIALS, "door key 'sewers' is the registry itself (WO-14)");
  ok(DIAL_REGISTRIES.teamjerks === TEAMJERKS_DIALS, "door key 'teamjerks' is the registry itself (WO-13)");
  ok(DIAL_REGISTRIES.trainyards === TRAIN_DIALS, "door key 'trainyards' is the registry itself (WO-6)");
  ok(DIAL_REGISTRIES.washrooms === WASHROOM_DIALS, "door key 'washrooms' is the registry itself (WO-15)");
  ok(DIAL_REGISTRIES.waterfront === WATERFRONT_DIALS, "door key 'waterfront' is the registry itself (WO-2)");
  ok(DIAL_REGISTRIES.car === CAR_TUNING, "door key 'car' is the registry itself (Spawn & Traffic)");
  ok(DIAL_REGISTRIES.label === LABEL_DIALS, "door key 'label' is the registry itself (v13 integration)");
  ok(DIAL_REGISTRIES.startScreen === START_SCREEN_DIALS, "door key 'startScreen' is the registry itself (v13 integration)");
  ok(DIAL_REGISTRIES.streetLife === STREET_LIFE_DIALS, "door key 'streetLife' is the registry itself (WO-10)");
  ok(DIAL_REGISTRIES.streetlife === STREETLIFE_DIALS, "door key 'streetlife' is the registry itself (WO-10)");
  ok(DIAL_REGISTRIES.witness === WITNESS_DIALS, "door key 'witness' is the registry itself (Closure Lane G)");
  ok(DIAL_REGISTRIES.stealth === STEALTH_DIALS, "door key 'stealth' is the registry itself (Closure Lane G)");
  ok(DIAL_REGISTRIES.dealing === DEALING_DIALS, "door key 'dealing' is the registry itself (S6b DIALS8)");
  ok(DIAL_REGISTRIES.heat === HEAT_DIALS, "door key 'heat' is the registry itself (S6b DIALS8)");
  ok(DIAL_REGISTRIES.lighting === LIGHTING_DIALS, "door key 'lighting' is the registry itself (S6b DIALS8)");
  ok(DIAL_REGISTRIES.quests === QUEST_DIALS, "door key 'quests' is the registry itself (S6b DIALS8)");
  // The door holds the registries themselves, not copies — the
  // Wave 14 closure, proven by object identity per registry.
  const gapClosure = {
    day: DAY_DIALS, sync: SYNC_DIALS, notes: NOTE_DIALS, press: PRESS_DIALS,
    walls: WALL_DIALS, cognition: COGNITION_DIALS, npcSpawn: NPC_SPAWN_DIALS,
    npcRoutines: NPC_ROUTINE_DIALS, npcWeather: NPC_WEATHER_DIALS,
    barCrowd: BAR_CROWD_DIALS, zoneStatus: ZONE_STATUS_DIALS,
    mapRender: MAP_RENDER_DIALS, store: STORE_DIALS,
  };
  for (const [key, registry] of Object.entries(gapClosure)) {
    ok(DIAL_REGISTRIES[key] === registry, `door key '${key}' is the registry itself`);
  }
  ok(DIAL_REGISTRIES.merch === MERCH_DIALS, "door key 'merch' is the registry itself (Wave 14 buried-constant relocation)");
  ok(DIAL_REGISTRIES.episodes === EPISODE_DIALS, "door key 'episodes' is the registry itself (Wave 15 follow-through)");
  ok(snapshotDials().episodes && typeof snapshotDials().episodes === 'object',
    'the snapshot seals the episodes registry alongside the rest');
  ok(DIAL_REGISTRIES.zoneNet === ZONE_DIALS, "door key 'zoneNet' is the registry itself (Wave 16 closure — the door's last missing registry)");
  ok(snapshotDials().zoneNet && snapshotDials().zoneNet.tickHz === 10
    && snapshotDials().zoneNet.eventBudgetPerS === 500,
    'the snapshot seals the zoneNet registry at its shipped values alongside the rest');
  ok(DIAL_REGISTRIES.party === PARTY_DIALS, "door key 'party' is the registry itself (Wave 17 follow-through — the door's missing list is empty again)");
  ok(DIAL_REGISTRIES.dialogueUi === DIALOGUE_UI_DIALS, "door key 'dialogueUi' is the registry itself (Wave 19, U-045 — created and doored in the same unit, the ZONE_UI_DIALS precedent)");
  ok(snapshotDials().dialogueUi && snapshotDials().dialogueUi.maxWidthPx === 640
    && snapshotDials().dialogueUi.dripMax === 7,
    'the snapshot seals the dialogueUi registry at its shipped values alongside the rest');
  ok(DIAL_REGISTRIES.federation === FEDERATION_DIALS, "door key 'federation' is the registry itself (Wave 20 follow-through — the door's missing list is empty again)");
  ok(snapshotDials().federation && snapshotDials().federation.attestationTtlS === 86400
    && snapshotDials().federation.carrySource === 'federation-carry'
    && snapshotDials().federation.defederatedSource === 'federation-defederated',
    'the snapshot seals the federation registry at its shipped values alongside the rest');
  ok(snapshotDials().party && snapshotDials().party.startHour === 21
    && snapshotDials().party.endHour === 7 && snapshotDials().party.maxEntrants === 100,
    'the snapshot seals the party registry at its shipped values alongside the rest');
  ok(snapshotDials().merch.interactRangePx === 72 && snapshotDials().merch.maxSalesRecords === 120,
    'the snapshot seals the merch core dials at their shipped values');
  const snap = snapshotDials();
  const nightBus = {
    nightBusCast: CAST_DIALS,
    nightBusPeople: NIGHT_BUS_PEOPLE_DIALS,
    nightBusRoster: NIGHT_BUS_DIALS,
    nightBusVisit: VISIT_CONFIG,
    nightBusWeather: NIGHT_BUS_WEATHER_DIALS,
  };
  for (const [key, registry] of Object.entries(nightBus)) {
    ok(DIAL_REGISTRIES[key] === registry, `door key '${key}' holds its module export`);
    ok(snap[key] !== registry && canonical(snap[key]) === canonical(registry),
      `snapshot copies all values for '${key}'`);
  }
  ok(Object.keys(gapClosure).every((key) => snap[key] && typeof snap[key] === 'object'),
    'the snapshot seals every Wave 14 registry alongside the rest');
  ok(snap.stain.deathTithe === 0.10 && snap.weather.timezone === 'America/Vancouver'
    && /translink-repeater/.test(snap.transit.baseUrl), 'the snapshot carries the real dials');
  ok(snap.systems.status.tiers.T2.rep === 75 && snap.survival
    && snap.a11y && snap.input && snap.depot.splitCustomerBp === 6900,
    'the snapshot reaches the systems sheet, survival, a11y/input, and the locked depot split');
  snap.buff.buffsPerDawn = 999;
  ok(DIAL_REGISTRIES.buff.buffsPerDawn !== 999, 'the snapshot is a copy, not a reference');

  // Clone registries so the test never mutates the imported dials.
  const clones = JSON.parse(canonical(DIAL_REGISTRIES));
  const door = createDialsDoor({ registries: clones });
  const first = door.tick(0);
  ok(first && first.seq === 1 && first.reason === 'initial', 'a bare door gets its initial posting');
  ok(verifyPosting(first), 'the initial posting seal verifies');
  ok(door.tick(30) === null, 'no change, no repost — the door does not spam');

  const changedAt = 100; // a dial turns at minute 100
  clones.buff.buffsPerDawn = 5;
  const second = door.tick(130);
  ok(second && second.seq === 2 && second.reason === 'dial-change', 'a dial change reposts');
  ok(second.atGameMin - changedAt <= CREDITS_DIALS.dialRepostWindowMin,
    `the new posting lands within one in-game hour (${second.atGameMin - changedAt} min)`);
  ok(second.seal !== first.seal, 'the repost carries a new seal');
  ok(second.dials.buff.buffsPerDawn === 5, 'the repost carries the new dial value');
  ok(verifyPosting(second), 'the repost seal verifies');

  clones.sleep.spotPhysics.street.concealment = 0.42; // a nested dial turns (spot physics, post-doctrine)
  const third = door.tick(200);
  ok(third && third.seq === 3 && third.dials.sleep.spotPhysics.street.concealment === 0.42,
    'a nested dial change is caught and reposted');
  ok(door.history().length === 3, 'the door keeps its posting history');

  // Exercise a nested Night Bus change without editing the frozen defaults.
  const oldFloor = clones.nightBusWeather.snowRosterFloor.vendor;
  clones.nightBusWeather.snowRosterFloor.vendor = oldFloor / 2;
  const fourth = door.tick(210);
  ok(fourth?.reason === 'dial-change' && fourth.seq === 4 && verifyPosting(fourth)
    && fourth.dials.nightBusWeather.snowRosterFloor.vendor === oldFloor / 2,
    'a Night Bus roster adjustment creates a valid new posting');
  ok(third.dials.nightBusWeather.snowRosterFloor.vendor === oldFloor && verifyPosting(third)
    && NIGHT_BUS_WEATHER_DIALS.snowRosterFloor.vendor === oldFloor && door.tick(220) === null,
    'the earlier posting and shipped weather remain intact and an unchanged tick stays quiet');

  const tampered = { ...third, dials: JSON.parse(canonical(third.dials)) };
  tampered.dials.buff.buffsPerDawn = 42;
  ok(!verifyPosting(tampered), 'a tampered posting fails seal verification');
}

// Exit codes follow the tooling-ledger contract: 0 all pass, 1 a check
// failed, 2 the sibling proof-ledger corpus was absent. Word the summary to
// match, or a reader mistakes the DEP-ABSENT skip for a broken wall.
console.log(`\ncredits_test: ${checks} checks, ${process.exitCode === 2 ? 'ALL RUN CHECKS PASS (proof-ledger absent — wall-vs-manifest leg skipped)' : process.exitCode ? 'FAILURES' : 'ALL PASS'}`);
