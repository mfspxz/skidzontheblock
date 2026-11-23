# Client import — provenance and honest state

Imported 2026-11-23 (factory unit U-002a) from the upload
`east-van-itch-7b30d83b.zip` (523,168 B, sha256
7b30d83b5b3acaf91bd12ba8c1a721da33c47cab3145098c58e862f54cdca7ca,
36 entries, zip integrity test clean).

## What this is

The **jam-era East Van build** ("EAST VAN: CASH MONEY & CHAOS") — the
playable baseline Kimi's V1 work expanded from. It is NOT the V1 build:
no `v1.js`, `v1-entities.js`, `v1-spray.js`, and no voice/audio clips.
Config confirms the jam design: TILE 32, procedural world (3 streets ×
14 blocks), 300-second days, cash/product economy.

## Verification on import

- All 19 `.js` files pass `node --check`.
- `index.html` at zip root, loads `js/main.js` as a module; canvas
  960×540; touch controls present.

## Real code vs stubs (by bytes and content)

Real: `map.js` (19,955 B), `minigames-extra.js` (14,985 B), `ui.js`
(13,242 B), `systems/economy.js` (9,590 B), `input.js` (7,707 B),
`systems/dialogue.js` (3,628 B), `player.js` (3,540 B), `assets.js`
(2,917 B), `main.js` (1,976 B), `config.js` (613 B).

Comment-only stubs (ownership header, no code): `audio.js`, `npc.js`,
`juice.js`, `minigames.js`, `select.js`, `systems/day.js`,
`systems/stealth.js`, `systems/trust.js`.

Art: `assets/benchmark/` — 8 PNG/SVG benchmark pairs (bus, junkyard,
npc-grandma, player, street-corner, street-props, ui-screen, vfx-sheet).

## Still outstanding (U-002b)

The V1 folder state from the E14 (`C:\Users\user\east-van-web` after
the 17:37–17:46 PST work: `v1.js`, `v1-entities.js`, `v1-spray.js`,
SAPI voice clips, expanded map) has not arrived — the
`skidz-v1-itch.zip` uploaded earlier was an empty 22-byte archive.
When it lands, it merges over this baseline; this baseline stays in git
history either way.
