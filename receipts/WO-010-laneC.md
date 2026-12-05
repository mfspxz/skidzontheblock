# RECEIPT — WO-010 DEATH + LOCKER + FIRST HAUNTINGS (Lane C, local/offline half)

Date: 2026-11-23 · Builder: Lane C subagent · Status: DONE (local half)

## Built

- `client/js/replay.js` (new) — hash-sealed input logs per spec §4.1:
  - `createRecorder` — per-tick input samples {mx, my, act, x, y, facing,
    ev} at 60 Hz into a ring (dial `maxStoreSec`); `log()` seals the full
    life, `lastSeconds()` seals a window.
  - Seal = FNV-1a 32-bit hash-chained frame by frame (ledger pattern),
    behind `sealLog`/`verifyLog`. Tampering any frame breaks verification;
    the replay store refuses unsealed logs. PRODUCTION SWAP POINT: the
    ref-hash-seal organelle (WO-002 WASM) replaces the FNV body of
    `sealLog` — interface unchanged.
  - `createPlayer` — deterministic playback (`stateAt`/`step`), no sim.
  - `createReplayStore` — ref → sealed log, persisted via a storage
    adapter (localStorage in browser, memory fallback/headless).
  - `trimLog` — last-N-seconds window, re-sealed, `trimmedFrom` keeps
    provenance to the source seal.
- `client/js/stain.js` (new) — spec §3.1/§3.6/§3.7/§4.1/§4.2:
  - Account (persistent): rep, cosmetics, locker (4 slots, dial),
    papers, paint history, dream stains, death count. Load/save via
    the same storage adapter; locker grows with the dial, never shrinks.
  - Character (mortal): cash, inventory, faction respect, tier.
  - `applyDeath` — permadeath: stain written first (with replay_ref),
    rep reduced by the death-tithe dial (0.10), character/cash/
    inventory/respect cleared. Cosmetics + locker untouched.
  - `createStainStore` — stains {id, zone, x, y, at, cause, tier,
    charName, replayRef, views}; `touch` counts views; `prune` fades
    oldest UNVIEWED first past the zone cap — viewed stains persist
    ("the block remembers what the block watches").
  - `stainPlayback` — the dead character's last 30 s (dial window).
  - `sampleGhosts` — per-zone ghost sampler over the local stain
    store: {replayRef, skin, loop offset}, Fisher–Yates with injected
    rng (deterministic in tests).
  - `drawGhost` — unlit full-bright ghost rendering helper with skin
    modifiers (brainstorm #40), plain canvas calls only.
  - ALL dials in exported `STAIN_DIALS` / `REPLAY_DIALS` (G3).

## WO-009 slice built here (only what WO-010 needed)

- `digSleeper` — diggers take digMin–digMax (0.10–0.90 dials) of cash
  on hand; a DREAM STAIN is recorded on the owner {diggerId, stolen,
  at, replayRef}. The locker is structurally unreachable: it lives on
  the account, digging/death only ever receive the character.
- NOT built (remains WO-009 proper): sleep spots + quality ladder,
  collapse/log-off sleep placement, scripted digger NPCs/hazard
  events, the 100-night sleep-quality simulation acceptance.

## Acceptance — proven headless

`node tools/stain_test.mjs` → 38 checks, ALL PASS (exit 0). The
WO-010 loop verbatim: account with stocked locker → sleeper dug
(301¢ of 1000¢, locker deep-equal before/after — ASSERTED) → 40 s
life recorded + sealed → death (rep 200 → 180 tithe, locker
deep-equal — ASSERTED, stain written) → persistence round-trip via
fresh store instances → new character walks to the stain → touch
(views=1) → playback is exactly the last 30.00 s, ends on the death
frame at the death position. Tampered log fails verification and
the store refuses it. Prune keeps the viewed stain, fades unviewed.

`node tools/boot_test.mjs` → BOOT OK: 180 frames, zero throws
(modules are not yet imported by main.js — see wiring).

## Wiring notes (for the main.js owner — NOT done here by design)

1. `import { createRecorder } from './replay.js'` — one recorder per
   life; call `recorder.record({mx, my, act, x: Player.x, y: Player.y,
   f: Player.facing, ev})` once per fixed update in `update()`; set
   `ev:'death'` on the killing frame.
2. Replace `if (Player.stats.health <= 0) setState('dead')` with a
   call into `applyDeath({account, character, stainStore, replayStore,
   replayLog: recorder.lastSeconds(600), zone: currentZone, x, y,
   cause})`, then `saveAccount(...)`, then the existing dead state.
3. Account/character bridge: main.js `game` needs an `account` (from
   `loadAccount() || createAccount()`) and a `character` facade over
   the live V1 economy state (cash/inventory/respect live in v1*.js
   today — the facade maps them at death/dig time only).
4. On zone enter: `sampleGhosts({stainStore, zone})` → for each ghost,
   `createPlayer(replayStore.load(ref))`, advance by `offsetSec`,
   render with `drawGhost(ctx, state, skin, camera)` in the draw loop
   between `Map.draw` and `Player.draw`. On stain proximity + action:
   `stainStore.touch(id)` + `stainPlayback(stain, replayStore)`.
5. Sleep/dug hookup lands with WO-009 proper; `digSleeper` is ready.

## G4 manual section (draft — for the docs/manual owner to place)

SKIDZ MANUAL §HAUNTING (local): Your account outlives you. Rep,
cosmetics and the 4-slot locker persist; cash, gear and respect die
with the character, and death takes a 10% rep tithe. Every death
leaves a bloodstain holding your last 30 seconds as a sealed input
log — anyone who touches it watches the real inputs, and a tampered
log will not play. Sleepers can be dug for 10–90% of cash on hand;
the locker cannot be dug, ever. Dream stains let the dug watch the
digger's whole lap. ELI25: dying costs you a tenth of your name and
everything in your pockets, but the box by your bed is forever.

## Gates

G1 RFC-001 invariants: no press/network scope touched; offline-first
(C3) — the whole loop runs with networking disabled. G2: zero polling
— all reads are event-driven (death, touch, zone enter). G3: every
number is a dial. G4: code + tests here; manual section drafted above.
