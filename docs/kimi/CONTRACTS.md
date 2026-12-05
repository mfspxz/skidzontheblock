# Legacy browser contracts

These contracts document the preserved HTML/JavaScript source only. Godot integration uses `docs/INTEGRATION_CONTRACTS.md`; do not apply the JavaScript globals or state shape to the new project.

- config.js exports CONFIG. Keys: TILE 32, WORLD {streets: 3, blocks: 14}, PLAYER {speed: 180, health: 100, sanity: 100, sleep: 100, battery: 100}, DAY {lengthSec: 300, startHour: 7}, ECONOMY {startCash: 40, startProduct: 10, productCap: 100, sidePrice: 20, downPrice: 30, rockPrice: 40, weedPrice: 100}, TRUST {burnFaction: -30, burnGlobal: -10, cleanSale: 2, kingRep: 100, kingCash: 5000}, AGGRO {moneyThreshold: 500}. Agents add their own keys under their own section name.
- input.js exports Input: getMoveVector() returns {x, y}, isPressed(name) for interact/action/journal/mute, getHoldTime() for the bag meter.
- map.js exports Map: isSolid(tx, ty), getZone(x, y), streets, blocks, landmarks, spawnPoints, draw(ctx, camera).
- player.js exports Player: x, y, vx, vy, facing, stats {}, update(dt), draw(ctx).
- npc.js exports NPCs: spawn(faction, x, y), update(dt), draw(ctx).
- ui.js exports UI: setHUD(state), showPrompt(text), showMenu(name).
- trust.js exports Trust: getRep(faction), addRep(faction, n), getGlobal(), recordBurn(faction).
- economy.js exports Economy: cash, product, buy(item), sell(product, amount).
- day.js exports Day: hour, day, update(dt), sleep().
- stealth.js exports Stealth: cones, eyeContact, update(dt).
- dialogue.js exports Dialogue: get(key).
- minigames.js exports Minigames: bagCheck(callback). minigames-extra.js exports Arcade: qte(callback), rhythm(callback), deliver(quest).
- audio.js exports AudioSFX: play(name), toggleMute().
- main.js owns the loop and the game state object. Modules get what they need via function args. No globals except CONFIG.
- State shape: game = {state: menu/select/play/dead/win, day, hour, player, journal: {legit: [], burns: []}}.
- Map layout: 3 streets north to south (Cordova, Hastings, Pender) x 14 blocks west to east (Cambie, Abbott, Carrall, Columbia, Main, Gore, Jackson, Heatley, Hawks, Campbell, Raymur, Glen, Clark). Pigeon Park triangle at Hastings and Carrall. Chinatown dips south to Keefer. Clark Street east edge is the boss wall. Alleys between blocks.
