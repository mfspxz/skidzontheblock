import { Player } from './player.js';
import { Map } from './map.js';
import { V1 } from './v1.js';

const results = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function check(name, test) {
  try {
    await test();
    results.push(`PASS ${name}`);
  } catch (error) {
    results.push(`FAIL ${name}: ${error.message}`);
    console.error(name, error);
  }
}

function teleport(point) {
  Player.x = point.x;
  Player.y = point.y;
  Player.vx = 0;
  Player.vy = 0;
}

function key(code, key, down) {
  window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key, bubbles: true }));
}

async function fileOk(path) {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) return false;
  const blob = await response.blob();
  return blob.size > 1000;
}


export async function runV1Tests(game) {
  const debug = V1.getDebugState();
  await new Promise(resolve => setTimeout(resolve, 250));

  await check('game boots into playable V1 with recurring cast', async () => {
    assert(game.state === 'play', 'game is not in play state');
    assert(debug.npcs.length >= 7, 'fewer than seven recurring NPCs');
    assert(debug.state.cash === 40, 'starting cash changed');
  });

  await check('keyboard movement updates the real player', async () => {
    const startX = Player.x;
    key('KeyD', 'd', true);
    for (let index = 0; index < 30; index += 1) {
      V1.beforeUpdate(1 / 60, game);
      Player.update(1 / 60);
    }
    key('KeyD', 'd', false);
    assert(Player.x > startX + 5, `player did not move: ${startX} -> ${Player.x}`);
  });

  await check('Mira soup mission and Eileen reward', async () => {
    teleport(debug.npcs.find(npc => npc.id === 'mira'));
    V1.interact(game);
    assert(debug.state.inventory.soup === 1, 'Mira did not provide soup');
    assert(debug.state.mission === 'deliver_soup', 'soup mission did not start');
    teleport(debug.npcs.find(npc => npc.id === 'eileen'));
    V1.interact(game);
    assert(debug.state.inventory.soup === 0, 'soup was not delivered');
    assert(debug.state.cash === 60, `unexpected reward balance ${debug.state.cash}`);
  });

  await check('Marty investment pays once', async () => {
    const before = debug.state.cash;
    teleport(debug.npcs.find(npc => npc.id === 'marty'));
    V1.interact(game);
    assert(debug.state.ipoStatus === 'pending', 'IPO did not start');
    assert(debug.state.cash === before - 5, 'IPO did not charge $5');
    debug.state.ipoPayout = debug.state.time;
    V1.update(1 / 60, game);
    assert(debug.state.cash === before + 7, `IPO did not pay $12: ${debug.state.cash}`);
    const paid = debug.state.cash;
    V1.update(1 / 60, game);
    assert(debug.state.cash === paid, 'IPO paid twice');
  });

  await check('bicycle mount, speed and safe dismount', async () => {
    teleport(debug.bike);
    V1.interact(game);
    assert(debug.state.mounted, 'bicycle did not mount');
    V1.beforeUpdate(1 / 60, game);
    assert(Player.x === debug.bike.x && Player.y === debug.bike.y, 'mount teleported unexpectedly');
    V1.interact(game);
    assert(!debug.state.mounted, 'bicycle did not dismount');
  });

  await check('Brisket ball pickup, chase and return', async () => {
    teleport(debug.ball);
    V1.interact(game);
    assert(debug.state.hasBall, 'ball was not collected');
    V1.action(game);
    for (let index = 0; index < 160; index += 1) V1.update(0.05, game);
    assert(debug.state.dogTrust > 0, 'Brisket did not return the ball');
  });

  await check('digging and phone resale form an economy loop', async () => {
    const dig = debug.digs[0];
    teleport(dig);
    V1.action(game);
    assert(debug.state.inventory.phone > 0, 'dig did not produce phone');
    const before = debug.state.cash;
    teleport(debug.npcs.find(npc => npc.id === 'mira'));
    V1.action(game);
    assert(debug.state.cash === before + 10, 'phone did not sell for $10');
  });

  await check('SkyTrain fast travel works', async () => {
    const station = Map.skyTrainStations[0];
    const destination = Map.skyTrainStations[1];
    Map.skyTrainState.cooldown = 0;
    teleport(station);
    V1.interact(game);
    assert(Player.x === destination.x && Player.y === destination.y, 'station did not move player');
  });

  await check('hazard damage and respawn consequences', async () => {
    Player.stats.health = 4;
    const before = debug.state.cash;
    debug.state.hazardCooldown = 0;
    teleport(debug.puddles[0]);
    V1.update(1 / 60, game);
    assert(Player.stats.health === 100, 'hazard did not trigger death and same-frame respawn');
    assert(debug.state.cash === before, 'respawn took cash outside applyDeath + governor transitions (the F4 skim is removed)');
  });

  await check('pause and resume preserve play state', async () => {
    V1.togglePause(game);
    assert(game.paused, 'pause did not engage');
    V1.togglePause(game);
    assert(!game.paused, 'resume did not engage');
  });

  await check('original SFX and voice files are deployable', async () => {
    // Superseded 2026-11-24 (SOUNDTRACK-REMOVAL): this check
    // also asserted the explore music loop was deployable.
    // The soundtrack was removed on Zack's order, so the
    // music assertion is gone with it; SFX and voice were
    // never the soundtrack and their assertions stand.
    assert(await fileOk('assets/audio/soundtrack/cash.wav'), 'cash SFX missing');
    assert(await fileOk('assets/audio/voice/the_twenty_dollar_emergency_011.wav'), 'Mira voice missing');
  });

  await check('paid PNG character art is deployable', async () => {
    assert(await fileOk('assets/sprites/npc_01.png'), 'paid NPC sprite missing');
    assert(await fileOk('assets/sprites/player_down_0.png'), 'paid player sprite missing');
  });

  const failures = results.filter(result => result.startsWith('FAIL'));
  document.body.dataset.v1Tests = failures.length ? 'fail' : 'pass';
  document.title = failures.length ? `V1 TESTS FAIL ${failures.length}` : `V1 TESTS PASS ${results.length}`;
  const output = document.createElement('pre');
  output.id = 'v1-test-results';
  output.textContent = results.join('\n');
  output.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#101018;color:#e0f780;padding:24px;font:16px monospace;white-space:pre-wrap;overflow:auto';
  document.body.appendChild(output);
  return failures.length === 0;
}
