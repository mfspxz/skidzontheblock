// WO-X03 REPLAY + REGRESSION HARNESS — the factory's standing
// regression gate.
//
// Two halves, one command:
//
//   A. REPLAY SCENARIOS (seeded, deterministic — CHANCE
//      DOCTRINE: zero dice in settlement or replay paths).
//      Seeded scenario scripts are driven through
//      client/js/replay.js + client/js/stain.js (+ sleep.js
//      for the dug night): record a scripted life, seal the
//      log, store it, replay it, and assert the outcome is
//      frame-identical. Tampered logs refuse at every door.
//      A dug night replays through its dream stain and the
//      night report names the cause — digger, route, hour,
//      exposure — never an anonymous roll.
//
//   B. SUITE MANIFEST. Every unit suite runs as a
//      subprocess and the harness reports per-suite pass/fail
//      counts in one table. A red suite anywhere turns the
//      gate red. The manifest below enumerates every suite
//      under tools/ — a suite is any file matching
//      *_test.mjs — and a guard diffs the manifest against
//      the directory on every run: a test file present but
//      not listed (or listed but gone) FAILS THE GATE LOUDLY,
//      naming each file, so the manifest can never silently
//      lag the tree again. Non-suite .mjs files are not
//      suites and never enter the manifest: manual_snapshot
//      .mjs (the WO-108 generator), perf_probe.mjs (the
//      WO-X05 probe), measure-playable-frame.mjs (Lane C's
//      frame tool), surface_registry_gen.mjs (a generator),
//      wo104_wo105_live_smoke.mjs (a live-production smoke,
//      run deliberately, never in a gate), and this harness
//      itself.
//
// Run: node tools/replay_regression.mjs
// Exit code 0 = gate green. This file edits nothing.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  createRecorder, createReplayStore, createPlayer, verifyLog, createMemoryStorage, REPLAY_DIALS,
} from '../client/js/replay.js';
import {
  createAccount, createCharacter, createStainStore, applyDeath, stainPlayback, dreamStainPlayback,
} from '../client/js/stain.js';
import { simulateNight, NIGHT_WEATHER } from '../client/js/sleep.js';

let checks = 0;
let failures = 0;
function ok(cond, label) {
  checks += 1;
  if (!cond) { failures += 1; console.error('FAIL:', label); }
  else console.log('  ok', label);
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

// ============================================================
// A1. A scripted life: record → seal → store → replay, identical
// ============================================================
console.log('replay scenario: scripted life, frame-identical playback');
const LIFE_SEED = 4242;
function scriptLife() {
  const rec = createRecorder({ seed: LIFE_SEED, charId: 'reg-hero' });
  const rng = lcg(97);
  let x = 200; let y = 500;
  const total = 45 * REPLAY_DIALS.tickHz; // 45 s life
  for (let i = 0; i < total; i += 1) {
    // Deterministic script: east 15 s, north 15 s, jitter-walk 15 s, die.
    let mx = 0; let my = 0;
    if (i < 15 * 60) mx = 1;
    else if (i < 30 * 60) my = -1;
    else { mx = rng() > 0.5 ? 1 : -1; my = rng() > 0.5 ? 1 : -1; }
    x += mx * 2; y += my * 2;
    rec.record({
      mx, my, x, y,
      f: mx === 1 ? 'right' : mx === -1 ? 'left' : my === -1 ? 'up' : 'down',
      ev: i === total - 1 ? 'death' : '',
    });
  }
  return rec.log({ startedAt: 12000 });
}
const lifeLog = scriptLife();
ok(verifyLog(lifeLog), 'scripted life log seals and verifies');
ok(lifeLog.seed === LIFE_SEED && lifeLog.frames.length === 45 * 60, 'log carries its seed and full frame count');

const replayStore = createReplayStore(createMemoryStorage());
const lifeRef = replayStore.save(lifeLog);
const loaded = replayStore.load(lifeRef);
ok(!!loaded && JSON.stringify(loaded.frames) === JSON.stringify(lifeLog.frames),
  'store round-trip returns the identical frames');

const player = createPlayer(loaded);
ok(player.valid && player.frameCount === lifeLog.frames.length, 'player opens the sealed log');
{
  let identical = true;
  for (let i = 0; i < lifeLog.frames.length; i += 1) {
    const s = player.stateAt((i + 0.5) / REPLAY_DIALS.tickHz); // mid-frame: floor(t*Hz) is float-safe
    const f = lifeLog.frames[i];
    if (!s || s.x !== f.x || s.y !== f.y || s.facing !== f.f || s.mx !== f.mx || s.my !== f.my || s.ev !== f.ev) {
      identical = false; break;
    }
  }
  ok(identical, `playback is frame-identical across all ${lifeLog.frames.length} frames`);
  const end = player.stateAt(player.durationSec);
  const last = lifeLog.frames[lifeLog.frames.length - 1];
  ok(end.x === last.x && end.y === last.y && end.ev === 'death',
    'replay outcome is the recorded outcome: the death frame, at the death position');
  // Stepping (the live playback path) lands on the same end state.
  const stepper = createPlayer(loaded);
  let st = null;
  while (!stepper.ended) st = stepper.step(1 / REPLAY_DIALS.tickHz);
  ok(st && st.x === last.x && st.y === last.y, 'stepped playback ends on the same frame');
}

// Death through stain.js: the stain playback is the last-30 s window.
{
  const account = createAccount(0);
  account.rep = 200;
  const hero = createCharacter('reg-hero');
  hero.cash = 500; hero.tier = 'T2';
  const stainStore = createStainStore(createMemoryStorage());
  const deathFrame = lifeLog.frames[lifeLog.frames.length - 1];
  const stain = applyDeath({
    account, character: hero, stainStore, replayStore,
    replayLog: lifeLog, zone: 'core', x: deathFrame.x, y: deathFrame.y, at: 20000, cause: 'exhaustion',
  });
  ok(stain.replayRef === lifeRef, 'death writes its stain against the sealed life log');
  const pb = stainPlayback(stain, replayStore);
  ok(pb && pb.valid && pb.frameCount === REPLAY_DIALS.windowSec * REPLAY_DIALS.tickHz,
    'stain playback trims to the 30 s bloodstain window, still sealed');
  const tail = lifeLog.frames.slice(lifeLog.frames.length - pb.frameCount);
  let tailIdentical = true;
  for (let i = 0; i < tail.length; i += 1) {
    const s = pb.stateAt((i + 0.5) / REPLAY_DIALS.tickHz);
    if (!s || s.x !== tail[i].x || s.y !== tail[i].y || s.ev !== tail[i].ev) { tailIdentical = false; break; }
  }
  ok(tailIdentical, 'stain playback is frame-identical to the life\'s last 30 s');
}

// ============================================================
// A2. Tampered logs refuse — at the seal, the store, the player
// ============================================================
console.log('replay scenario: tamper refusal');
{
  const tampered = JSON.parse(JSON.stringify(lifeLog));
  tampered.frames[100].x += 1;
  ok(!verifyLog(tampered), 'a single moved frame breaks the seal');
  let refused = false;
  try { replayStore.save(tampered); } catch { refused = true; }
  ok(refused, 'replay store refuses the tampered log');
  const tp = createPlayer(tampered);
  ok(tp.valid === false && tp.frameCount === 0 && tp.stateAt(0) === null,
    'player refuses the tampered log: no frames, no playback');
  const resealed = JSON.parse(JSON.stringify(lifeLog));
  resealed.frames[5].ev = 'death';
  ok(!verifyLog(resealed), 'a forged event marker breaks the seal too');
}

// ============================================================
// A3. A dug night: replay shows the named cause (chance-fix)
// ============================================================
console.log('replay scenario: dug night — dream stain replay, named cause');
{
  // The digger's lap, recorded and sealed BEFORE the night: the
  // dream stain will replay exactly this log (§U-014/#15).
  const digRec = createRecorder({ seed: 99, charId: 'digger-shovel', kind: 'dream' });
  const lapFrames = 20 * REPLAY_DIALS.tickHz;
  for (let i = 0; i < lapFrames; i += 1) {
    const t = i / REPLAY_DIALS.tickHz;
    digRec.record({
      mx: 1, my: 0, x: Math.round(t * 50), y: 40, f: 'right',
      ev: i === 10 * REPLAY_DIALS.tickHz ? 'dig' : '',
    });
  }
  const digLog = digRec.log({ startedAt: 30000 });
  ok(verifyLog(digLog), 'digger lap log seals');
  const digRef = replayStore.save(digLog);

  // The hand-dealt night from the chance-fix: Shovel, Hastings
  // crawl, full window, clear weather — dealt input, no dice.
  const shovelNight = {
    seed: 1, weather: NIGHT_WEATHER.clear, sweep: null,
    roster: [{
      diggerId: 'digger-shovel', name: 'Shovel', routeId: 'route-hastings',
      windowStart: 0, windowEnd: 7, perception: 1.3, barrierBudgetMin: 120,
      searchRadiusPx: 95, speedPxPerHour: 230,
    }],
    bag: { rosterCards: 5, rosterDraws: 3, weatherCards: 7, sweepCards: 4 },
  };
  const placement = {
    kind: 'in-place', spotId: null, tier: 'street', zone: 'core', x: 33, y: 44, physics: null,
  };
  const runNight = () => {
    const account = createAccount(0);
    const character = createCharacter('reg-sleeper');
    character.cash = 1000; character.zone = 'core'; character.x = 33; character.y = 44;
    const report = simulateNight({
      account, character, placement, night: shovelNight,
      replayRefFor: () => digRef,
    });
    return { account, character, report };
  };
  const a = runNight();
  ok(a.report.dug && a.report.digs.length >= 1, 'the dealt night digs the street sleeper');
  const dig = a.report.digs[0];
  ok(dig.diggerId === 'digger-shovel' && dig.routeId === 'route-hastings'
    && typeof dig.hour === 'number' && dig.exposure >= 1.0,
    'the night report names the cause: digger, route, hour, exposure at threshold');
  ok(dig.cause.includes('Shovel') && dig.cause.includes('route-hastings') && dig.cause.includes('exposure'),
    'the cause string is the receipt for the loss (doctrine rule 5)');
  ok(dig.stolen >= 100 && dig.stolen <= 900 && a.character.cash === 1000 - dig.stolen,
    'what the dig took is the stain.js 10–90% of cash on hand — arithmetic, not a roll');

  // Replay the night: same dealt night + same spot = same report.
  const b = runNight();
  ok(JSON.stringify(a.report) === JSON.stringify(b.report),
    'replaying the dealt night reproduces the report byte-for-byte (zero dice in the replay path)');

  // The dream stain on the owner replays the digger's whole lap.
  ok(a.account.dreamStains.length === 1 && a.account.dreamStains[0].replayRef === digRef,
    'dream stain recorded on the owner against the digger\'s sealed log');
  const dream = dreamStainPlayback(a.account.dreamStains[0], replayStore);
  ok(!!dream && dream.fullLog === true && dream.player.valid,
    'dream stain playback opens the digger\'s full untrimmed log');
  let lapIdentical = true;
  for (let i = 0; i < digLog.frames.length; i += 1) {
    const s = dream.player.stateAt((i + 0.5) / REPLAY_DIALS.tickHz);
    const f = digLog.frames[i];
    if (!s || s.x !== f.x || s.y !== f.y || s.ev !== f.ev) { lapIdentical = false; break; }
  }
  ok(lapIdentical, 'dream stain replay is frame-identical to the digger\'s recorded lap');
  const digFrame = dream.player.stateAt(10);
  ok(digFrame && digFrame.ev === 'dig',
    'the replay shows the dig itself — the moment the named cause happened');
}

// ============================================================
// B. Suite manifest — every unit suite, one table
// ============================================================
console.log('\nsuite manifest');
// The manifest: every *_test.mjs under tools/, enumerated
// explicitly (boot first, the rest alphabetical). Refreshed
// in consolidation REGRESSION-REFRESH (Lane D, Wave 10) from
// the WO-X03 original's 21 suites to the full tree, and again
// in REGRESSION-REFRESH2 (Lane D, Wave 15): entities_update
// + stale_traffic (Lane A, Wave 14 — the integration pass's
// failing-first acceptances, red by design until the wiring
// lands) and zone_derivation + population (Lane C, Wave 13)
// listed, 68 suites; and in REGRESSION-REFRESH3 (Lane D,
// Wave 17): street_tax (Lane C, Wave 15) + vendor_train
// (Lane C, Wave 16) listed, 71 suites; and in
// REGRESSION-REFRESH4 (Lane D, Wave 18): locker_dug
// (Lane C, U-040), wo302_party (Lane B, WO-302) and
// wo303_gift (Lane B, WO-303) listed, 74 suites — the
// WO-302/303 suites listed now that their units have
// committed, per the Refresh 3 rule; and in
// REGRESSION-REFRESH5 (Lane D, Wave 22): the 21 committed
// suites the closure waves landed since Refresh 4 —
// dealing + dealing_supply + dealing_crime (Closure B),
// death_causes + food_effects (Closure C), dialogue
// (CLOSURE-STORY laneE), dialogue_box_loop (integration
// S5), dialogue_loop (Lane C, U-043), dialogue_ui
// (Lane C, U-045), identity_recovery (Closure F), jobs2
// + promotion + promotion_loop + quests (Closure A),
// rides (Lane C, U-046), rides_physics (U-047),
// transit_fare (U-065), witness (Closure G),
// wo401_operator_kit + wo402_federation +
// wo403_syndication (Lane B, Phase 4) — listed, 95
// suites. Three suites stand on disk UNcommitted at
// this refresh (appearance, lighting, sro_interior —
// another lane's in-flight work): not listed, per the
// same rule, and the guard naming them in this tree is
// the guard working as designed. The manifest tracks
// COMMITTED suites: a suite standing on disk
// uncommitted is deliberately NOT listed until it
// commits — the guard naming it in a working tree that
// carries it is the guard working as designed. The
// guard below derives the on-disk set and fails loudly on
// any drift, in either direction.
// REGRESSION-REFRESH6 (S6b, 2026-11-23): the three
// suites Refresh 5 named unlisted have since committed
// (appearance — Closure F; lighting — Closure F U-088;
// sro_interior — Closure D; sro_interior was in fact
// listed by Lane D's wave-end maintenance before this
// refresh) and S6b's two proof suites landed
// (night_loop_space — the F1 seam; respawn_body — the
// F2 reset): appearance + lighting + night_loop_space
// + respawn_body listed, 103 suites. Receipt:
// receipts/REGRESSION-REFRESH6.md.
// REGRESSION-REFRESH7 (Finish Lane, 2026-11-23):
// integration_closure_test (S6a's closure proof) has
// committed since Refresh 6 — the suite Refresh 6's
// guard named as it landed mid-run — and is listed
// now: 104 suites. Receipt:
// receipts/REGRESSION-REFRESH7.md.
// WAVE-3 (2026-11-23): wave3_cast_stock_test (the cast,
// stock & move-on remainders' proof) listed as it
// lands: 105 suites. Receipt:
// receipts/WAVE3-CAST-STOCK.md.
// REGRESSION-REFRESH8 (Finish-2 Lane, 2026-11-23):
// wave3_cast_stock_test confirmed in the committed set
// (the Wave-3 listing above stands — verified against
// the directory by the manifest guard below), and
// integration_closure_test's §4b re-staged against the
// dealt stall cast at a dealt hour (§4b hardening):
// still 105 suites. Receipt:
// receipts/BUNDLE-REFRESH8.md.
// WEED-SUPPLY (2026-11-23): weed_supply_test (the fourth
// product's supply path: Jo's stall stocks it, the bridge
// carries it, a weed head is servable, the 400-seed
// hot-shot sweep stays clean) listed as it lands: 106
// suites. Receipt: receipts/WEED-SUPPLY.md.
// LAST-REMAINDERS (2026-11-23): last_remainders_test (the
// spoken goof: the word as a dialogue choice, hearers in
// the data's order, the court adjudicates; the true bus
// cause: the hit event threaded, a real bus kill reads
// 'bus') listed as it lands: 107 suites. Receipt:
// receipts/LAST-REMAINDERS.md.
// WAVE-4 (2026-11-23): wave4_cast_test (the last two cast
// debts: the Connection dealt at the east blanket around
// the midnight sitting — dealer-court opens on INTERACT
// at his body, the goof through his mouth closes the
// blanket; the three tribes dealt — rock/down/side — and
// the goof's tribe rung fires, held only by a grandmother
// in earshot) listed as it lands: 108 suites. Receipt:
// receipts/WAVE4-CAST.md.
// SPAWN & TRAFFIC (2026-11-23): spawn_traffic_test (the
// sidewalk spawn geometry against the road network; R5
// arrivals at the published 9/12-minute headways, zero
// buses at 03:30, minutes-long empty road between buses;
// the loop proofs — 600 still frames at spawn with zero
// damage, a dealt car connecting at run-over weight, a
// car kill staining 'traffic') listed as it lands: 109
// suites. Receipt: receipts/SPAWN-TRAFFIC.md.
// WO-10 THE STREET, ALIVE (2026-11-23): wo10_street_test
// (density dials up + the multi-zone census; the real
// corners dealt by place and role under RFC-004 — smokes
// at Pigeon Park NW + Carrall north, hustles on Hastings
// north / Main north / Gore north; VANDU placed beside
// InSite + the OPS with staffed doors; Piss Alley and
// Ashtrey Alley named with the memorial mural; the idle
// watch at Main & Hastings logging ODs/fights/arrests/a
// conga line and never an empty street; ambient acts
// consumed by the witness system) listed as it lands:
// 110 suites. Receipt: receipts/WO10-STREET.md.
// WO-17 + WO-18 (2026-11-23): hud_layout_test (the measured
// HUD grid — bands pairwise non-overlapping at every text
// scale and state shape; the top-stack export the host
// lines and V1 panel stack against) and ride_parking_test
// (dealt ride parking: ones and twos on block frontages,
// no pose/colour runs by construction) listed as they
// land. Receipt: receipts/WO1718-HUD-ROWS.md.
// WO-5 THE PORT OF VANCOUVER (2026-11-23): port_test
// (the day-seeded pile field — two dates deal different
// fields, blocked slots never dealt; the crane cycle
// relocating piles with receipts; the port sleep hazard
// dealing at its bagged rate over 2,000 receipted nights;
// the shipped loop sleeping at the yard spot — a quiet
// card lives, a death card ships the body) listed as it
// lands. Receipt: receipts/WO5-PORT.md.
// RFC-004 PRIORITY LANE — RENDERER + CHARACTER SCALE
// (2026-11-23): renderer_depth_test (the façade far-cap
// geometry: the clip bound, south safety, north torso/head
// occlusion at estate scale; the 64px figure metrics; the
// cap registry) listed as it lands. Receipt:
// receipts/RFC4-RENDERER-SCALE.md.
// V13 INTEGRATION (2026-11-24): the six suites the v13
// lanes landed unlisted — world_scale_test (the life-size
// frame: affine round-trips, anchor preservation, spawn →
// Stanley Park reachability), topo_test (the elevation
// grid's ground truth + relief/slope wiring), live_defects
// _test (Zack's v12 defect list: banner discipline,
// placement pile-ups, merch settle, label gating),
// wo34_art_test (the gate + building registry at the
// life-size frame), start_screen_test (Machine 001's
// start screen, WO-START) and density_test (the sourced
// population model wired into the dealing: zone curves,
// cheque-day pulse, the spawner's dated/dateless surfaces)
// — listed as the integration commits them: 120 suites.
// Receipt: receipts/V13-INTEGRATION.md.
// F-16 (2026-11-24): f16_carter_cotton_test (streets win
// their own ground: the Hastings band walk Cambie -> Main,
// centre lines across the dealt core, Carter-Cotton solid
// off the streets, borders sealed, spawns off the roadway)
// listed as it lands. Receipt: receipts/F16-CARTER-COTTON.md.
const SUITES = [
  'boot_test.mjs',
  'appearance_test.mjs',
  'bar_crowds_test.mjs',
  'blanket_pricing_test.mjs',
  'books_test.mjs',
  'buff_test.mjs',
  'bundle_test.mjs',
  'bus_test.mjs',
  'clock_continuity_test.mjs',
  'corners_test.mjs',
  'credits_test.mjs',
  'dawn_live_test.mjs',
  'dawn_test.mjs',
  'day_cycle_test.mjs',
  'dealing_crime_test.mjs',
  'dealing_supply_test.mjs',
  'dealing_test.mjs',
  'death_causes_test.mjs',
  'depot_live_test.mjs',
  'depot_swap_test.mjs',
  'depot_test.mjs',
  'dial_sheet_test.mjs',
  'dialogue_box_loop_test.mjs',
  'dialogue_loop_test.mjs',
  'dialogue_test.mjs',
  'dialogue_ui_test.mjs',
  'divergence_test.mjs',
  'economy_core_test.mjs',
  'entities_update_test.mjs',
  'f16_carter_cotton_test.mjs',
  'food_effects_test.mjs',
  'full_life_live_test.mjs',
  'full_life_test.mjs',
  'gap_fixes_test.mjs',
  'hauntings_curated_test.mjs',
  'identity_recovery_test.mjs',
  'integration_closure_test.mjs',
  'jobs2_test.mjs',
  'jobs_test.mjs',
  'lighting_test.mjs',
  'locker_dug_test.mjs',
  'manuals_test.mjs',
  'map_render_test.mjs',
  'merch_zones_test.mjs',
  'night_loop_space_test.mjs',
  'npc_exchange_test.mjs',
  'npc_routines_test.mjs',
  'npc_spawn_test.mjs',
  'offline_chain_test.mjs',
  'population_test.mjs',
  'promotion_loop_test.mjs',
  'promotion_test.mjs',
  'quests_test.mjs',
  'renderer_depth_test.mjs',
  'respawn_body_test.mjs',
  'rides_physics_test.mjs',
  'rides_test.mjs',
  'save_schema_test.mjs',
  'secret_loop_test.mjs',
  'sleep_test.mjs',
  'spend_test.mjs',
  'sro_interior_test.mjs',
  'stain_test.mjs',
  'stale_traffic_test.mjs',
  'street_tax_test.mjs',
  'survival_test.mjs',
  'sw_cache_test.mjs',
  'telemetry_test.mjs',
  'tip_test.mjs',
  'transit_fare_test.mjs',
  'transit_integration_test.mjs',
  'transit_live_test.mjs',
  'transit_test.mjs',
  'u020_fallback_test.mjs',
  'unwired_world_loop_test.mjs',
  'vendor_cycles_test.mjs',
  'vendor_train_test.mjs',
  'weather_overrides_test.mjs',
  'weather_test.mjs',
  'witness_test.mjs',
  'wave3_cast_stock_test.mjs',
  'weed_supply_test.mjs',
  'last_remainders_test.mjs',
  'wave4_cast_test.mjs',
  'port_test.mjs',
  'spawn_traffic_test.mjs',
  'wo10_street_test.mjs',
  'hud_layout_test.mjs',
  'ride_parking_test.mjs',
  'wo004_wiring_test.mjs',
  'wo005_status_test.mjs',
  'wo006_factions_test.mjs',
  'wo011_save_test.mjs',
  'wo101_governor_test.mjs',
  'wo102_sync_test.mjs',
  'wo103_haunting_test.mjs',
  'wo104_notes_test.mjs',
  'wo105_papers_test.mjs',
  'wo106_walls_test.mjs',
  'wo107_cognition_test.mjs',
  'wo201_store_test.mjs',
  'wo202_cosmetics_test.mjs',
  'wo203_episodes_test.mjs',
  'wo301_zone_test.mjs',
  'wo302_party_test.mjs',
  'wo303_gift_test.mjs',
  'wo401_operator_kit_test.mjs',
  'wo402_federation_test.mjs',
  'wo403_syndication_test.mjs',
  'wo_x04_a11y_test.mjs',
  'zone_derivation_test.mjs',
  'zone_encounters_test.mjs',
  'zone_remotes_test.mjs',
  'zone_status_test.mjs',
  'zone_ui_test.mjs',
  'world_scale_test.mjs',
  'topo_test.mjs',
  'live_defects_test.mjs',
  'wo34_art_test.mjs',
  'start_screen_test.mjs',
  'density_test.mjs',
];
const toolsDir = path.dirname(fileURLToPath(import.meta.url));

// Manifest guard: the manifest must equal the directory's
// test set, exactly. Drift either way is a gate failure
// with every offending file named — never a silent skip.
{
  const onDisk = readdirSync(toolsDir).filter((f) => f.endsWith('_test.mjs')).sort();
  const unlisted = onDisk.filter((f) => !SUITES.includes(f));
  const missing = SUITES.filter((f) => !onDisk.includes(f));
  for (const f of unlisted) {
    console.error(`MANIFEST GUARD: test file present but NOT in the manifest: tools/${f}`);
  }
  for (const f of missing) {
    console.error(`MANIFEST GUARD: manifest entry missing on disk: tools/${f}`);
  }
  ok(unlisted.length === 0 && missing.length === 0,
    `manifest guard: manifest == the tools/ test set (${onDisk.length} suites on disk)`
    + (unlisted.length ? ` — UNLISTED: ${unlisted.join(', ')}` : '')
    + (missing.length ? ` — MISSING: ${missing.join(', ')}` : ''));
}

function parseCounts(out, exitOk) {
  let m = out.match(/(\d+)\s+checks,\s+ALL PASS/);
  if (m) return { passed: Number(m[1]), total: Number(m[1]) };
  m = out.match(/(\d+)\/(\d+)\s+checks pass/);
  if (m) return { passed: Number(m[1]), total: Number(m[2]) };
  m = out.match(/(\d+)\s+checks/);
  if (m && exitOk) return { passed: Number(m[1]), total: Number(m[1]) };
  const passLines = (out.match(/^PASS\b/gm) || []).length;
  const failLines = (out.match(/^FAIL\b/gm) || []).length;
  if (passLines + failLines > 0) return { passed: passLines, total: passLines + failLines };
  if (/BOOT OK/.test(out)) return { passed: 1, total: 1 };
  return { passed: exitOk ? 1 : 0, total: 1 };
}

const rows = [];
const failureOutput = [];
let suitesFailed = 0;
let manifestPassed = 0;
let manifestTotal = 0;
for (const suite of SUITES) {
  const res = spawnSync(process.execPath, [path.join(toolsDir, suite)], {
    cwd: path.join(toolsDir, '..'),
    encoding: 'utf8',
    timeout: 300000,
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = `${res.stdout || ''}\n${res.stderr || ''}`;
  const exitOk = res.status === 0 && !res.error;
  const counts = parseCounts(out, exitOk);
  const passed = exitOk && counts.passed === counts.total;
  if (!passed) {
    suitesFailed += 1;
    const tail = out.trim().split('\n').slice(-25).join('\n');
    failureOutput.push(`--- ${suite} (exit ${res.status === null ? 'timeout/signal' : res.status}) — output tail ---\n${tail}`);
  }
  manifestPassed += counts.passed;
  manifestTotal += counts.total;
  rows.push({ suite, result: passed ? 'PASS' : 'FAIL', counts: `${counts.passed}/${counts.total}` });
}
const nameWidth = Math.max(...rows.map((r) => r.suite.length));
console.log(`  ${'suite'.padEnd(nameWidth)}  result  checks`);
for (const r of rows) {
  console.log(`  ${r.suite.padEnd(nameWidth)}  ${r.result.padEnd(6)}  ${r.counts}`);
}
for (const block of failureOutput) console.error(`\n${block}`);
ok(suitesFailed === 0, `suite manifest: ${SUITES.length - suitesFailed}/${SUITES.length} suites green`);

console.log(`\nREPLAY REGRESSION DONE: ${checks - failures}/${checks} scenario checks, `
  + `${SUITES.length - suitesFailed}/${SUITES.length} suites (${manifestPassed}/${manifestTotal} checks), `
  + `${failures === 0 && suitesFailed === 0 ? 'ALL PASS' : 'FAILURES PRESENT'}`);
if (failures > 0 || suitesFailed > 0) process.exitCode = 1;
