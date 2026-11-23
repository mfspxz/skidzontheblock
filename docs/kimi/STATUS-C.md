# Lane C — Buses + Expo Line Fast Travel

## Decisions

- Preserved every foundation `map.js` line and appended imports, state, and update/draw wrappers only.
- Used the real 13-route TransLink roster with simulated schedules and positions; no API key or network dependency was added.
- Skipped optional route 4 on Powell to keep the revision within the requested map and scope.
- Used weighted shuffled decks instead of independent rolls so every eligible route appears before reshuffling while common routes still appear twice as often.
- Alternated direction after each successful spawn per street to guarantee both directions.
- Set bus damage to 24 with a 1.25-second per-target hit cooldown; no earlier bus damage value existed in the retained code.
- Used two separated lanes per road and a two-pixel spawn clearance check.
- Kept buses code-drawn with readable route labels; sprites remain optional skins.

## Routes and tuning

All bus code and tuning are in `js/minigames-extra.js`; map wiring is appended to `js/map.js`.

| Street | Route | Deck weight | Speed px/s | Length px | Rule |
|---|---|---:|---:|---:|---|
| Hastings | R5 | 2 | 280 | 156 | Fastest, articulated |
| Hastings | 14 | 2 | 198 | 104 | Trolley poles |
| Hastings | 16 | 2 | 204 | 104 | Common |
| Hastings | 20 | 2 | 210 | 108 | Common |
| Hastings | 7 | 1 | 184 | 96 | Uncommon |
| Hastings | 160 | 1 | 190 | 104 | Uncommon |
| Hastings | N20 | 1 | 148 | 104 | Night only |
| Hastings | N35 | 1 | 144 | 104 | Night only |
| Pender | 19 | 2 | 182 | 96 | Regular |
| Pender | 22 | 2 | 176 | 96 | Regular |
| Pender | N19 | 1 | 142 | 96 | Night only |
| Main | 3 | 2 | 172 | 96 | Regular |
| Main | 8 | 2 | 168 | 96 | Regular |

- Spawn intervals: Hastings 6–10 seconds, Pender 12–18 seconds, Main 15–20 seconds; initial spawn is immediate and blocked spawns retry after 1 second.
- Night is game hour 1:00 inclusive through 4:59 (`1 <= hour < 5`). Default hour is 12 until Lane E passes the real clock.
- Bus height 24px, lane inset 4px, offscreen margin 160px, spawn clearance 2px (`CONFIG.TILE / 16`).
- Target collision bounds are 12x16px. Hit damage is 24 and cooldown is 1.25 seconds.
- Route labels are bold monospace, 13px horizontal and 12px vertical. Other drawing constants: wheel 5px; windows 12x6px with 5px gaps and 9px inset.

## Main-loop hooks for Lane E

```js
Map.update(dt, Player, Day.hour); // Camera plus buses; pass the real hour for NightBus spawns.
Map.draw(ctx, camera);            // Existing call now includes buses automatically.
Map.resetBuses();                 // Call on retry/new run.
```

Optional manual hook when not using the wrapped `Map.update`:

```js
const events = Map.updateBuses(dt, Day.hour, Player, (event, target) => {});
```

Do not call both update hooks in one frame. `events` contains `spawn` and `hit` records. Direct target damage is applied to `Player.stats.health`; the optional hit callback is for audio, particles, or death messaging.

Public collections: `Map.busRoutes`, `Map.buses`, and `Map.busState`.

## Dialogue markers

Route labels `R5`, `14`, `16`, `20`, `7`, `160`, `N20`, `N35`, `19`, `22`, `N19`, `3`, and `8` are marked `// DIALOGUE:` beside `BUS_ROUTES` in `js/minigames-extra.js`. No additional player-facing strings were added.

## Verification

- `node --check js/map.js` — passed.
- `node --check js/minigames-extra.js` — passed.
- Forced-night 180-second real-module simulation — all 13 routes spawned; 46 spawn events checked; both directions observed on Hastings, Pender, and Main.
- Spawn clearance — none of the 46 spawns overlapped another bus in the same street/direction lane.
- Daytime 60-second simulation — no N20, N35, or N19 spawned.
- Collision — a hit dealt exactly 24 damage and the cooldown prevented immediate repeated damage.
- Dodge simulation — a gap-checking player crossed Hastings five times in 3.00 simulated seconds with 100/100 health remaining.
- Rendering — all 13 route labels reached the canvas `fillText` path; wrapped `Map.update` and `Map.draw` completed with a mock canvas context.

## Blockers / outside this revision

- `main.js` currently calls `Map.update(dt, Player)` without an hour, so NightBuses remain off until Lane E adds `Day.hour` as the third argument.
- Verification used the real simulation modules and a mock canvas, not a visual browser playtest.
- Shops, QTE, rhythm, delivery, debuffs, special items, and the `Arcade` export are separate Lane C work and were not added in this bus-only revision.

## Expo Line fast travel

### Decisions

- Added only the requested fast-travel alternative; no live train positions, moving trains, additional routes, API key, or network dependency.
- Placed Stadium–Chinatown beside Cambie/Cordova at the west edge and Main Street–Science World beside Main at the south edge; both interaction points are on walkable tiles.
- Made travel free and immediate after an interact request, with a 0.75-second cooldown to prevent accidental return trips.
- Accepted this as a small additive feature despite the behind-schedule status; all code remains in the two existing Lane C modules.

### Tuning and dialogue

- Interaction radius 56px; cooldown 0.75 seconds; platform 58x18px; station label 10px; interaction prompt 11px.
- Station names and `E: EXPO TO ` prompts carry `// DIALOGUE:` markers in `js/map.js` and `js/minigames-extra.js`.
- Public state: `Map.skyTrainStations` and `Map.skyTrainState`.

### Lane E hooks

```js
Map.update(dt, Player, Day.hour); // Existing wrapped update now also advances SkyTrain cooldown/target.
if (Input.isPressed('interact')) {
  const event = Map.trySkyTrain(Player);
  // event = {type: 'fast-travel', mode: 'expo-line', from, to}; optional audio/juice hook.
}
Map.resetSkyTrain(); // Retry/new run.
Map.draw(ctx, camera); // Existing call includes station platforms and nearby prompt.
```

When using `Map.updateBuses` instead of the wrapped update, also call `Map.updateSkyTrain(dt, Player)` once per frame. Do not combine either manual update with its wrapped equivalent.

### Verification

- `node --check js/map.js` and `node --check js/minigames-extra.js` — passed after the addition.
- Both station tiles are walkable; west-to-south and south-to-west travel passed.
- Cooldown rejected an immediate second trip; interaction outside the radius returned null.
- Station name and nearby `E: EXPO TO` prompt reached the mock canvas draw path.
- Integration blocker: current `main.js` does not call `Map.trySkyTrain` on interact; Lane E must add the hook above before players can use fast travel.
