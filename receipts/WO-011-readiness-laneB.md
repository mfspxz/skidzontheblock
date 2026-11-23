# RECEIPT — WO-011 READINESS: offline audit + save hygiene (Lane B, Wave 2, Unit 2)

Date: 2026-11-23 · Builder: Lane B subagent · Status: DONE.
WO-011 scope note: the bundle build + itch ship itself is the
Phase 0 exit gate (principal plays it first — not a lane task).
This unit is the readiness slice: prove the client has no
unlabelled network dependency, and give saves a version stamp
before the bundle freezes the format.

## (a) Network dependency audit — client/js, post-WO-004-wiring

Method: `grep -rn "https\?://" client/js` (every external URL),
`grep -rn "fetch(" client/js` (every fetch), plus sweeps for
WebSocket/EventSource/XMLHttpRequest/sendBeacon (none — grep
exit 1), dynamic `import(`, `new Audio`, and `image.src` loads.
Verdicts:

| # | Dependency | Kind | Labelled fallback — verdict |
|---|-----------|------|------------------------------|
| 1 | weather.js → api.open-meteo.com | external HTTPS fetch | **LABELLED.** Any failure → mode 'OFFLINE MODEL' verbatim + offline rain prior (0.35). Never silent. Offline-safe. |
| 2 | transit.js → translink-repeater.cutecity.workers.dev (/v1/vehicles, /v1/trips, /v1/alerts) | external HTTPS fetch | **LABELLED.** Bundled schedule simulation, every record `simulated: true`, statusLine() reads 'SIMULATED TRANSIT — repeater: …'. Flips live only on a parseable snapshot. Offline-safe. (Live flip still awaits the principal's TRANSLINK_API_KEY Worker secret — a config step, not a code gap.) |
| 3 | v1-merch.js → `../data/merch-block.json` (import.meta.url) | same-origin file fetch | **LABELLED degradation.** Catch → stalls emptied, loadError recorded, player notified ('Merch Block could not load its local inventory. Other play remains available.'), init resolves false. File ships inside the bundle. |
| 4 | v1-sros.js → `data/sros.json` | same-origin file fetch | **LABELLED degradation.** Catch → data emptied, status.error set, player notified ('SRO neighbor data unavailable; the rest of the block remains playable.'). File ships inside the bundle. |
| 5 | rag.js → `data/rag/issue-001.json` | same-origin file fetch | **LABELLED.** Catch (incl. file://) → bundled FALLBACK_ISSUE renders. |
| 6 | v1-test.js `fileOk()` → local paths | same-origin file fetch | **Dev harness only** (loaded via main.js dynamic import for the in-game test runner). Returns a boolean; not a gameplay dependency. |
| 7 | audio.js, v1-secret.js → `new Audio(relative path)`; assets.js, v1.js → `image.src = relative path` | same-origin media | **No external dependency.** All paths are bundle-relative; a missing file is a silent media no-op (no throw, no service). Stated plainly: absence is not surfaced to the player — acceptable for media, and it is not a data dependency. |
| 8 | replay.js `defaultStorage()` → localStorage | local only | Not network. Falls back to memory storage when unavailable. |

The WO-004 wiring (Unit 1 of this wave) REMOVED the one duplicate
external fetch the audit would otherwise have flagged:
v1-entities.js's private Open-Meteo call. Post-wiring grep
evidence: exactly two external URLs exist in all of client/js —
weather.js (Open-Meteo) and transit.js (the repeater) — both
labelled. **Audit verdict: no unlabelled network dependency in
client/js. With networking disabled, every dependency degrades to
a labelled in-bundle fallback.**

Remaining WO-011 work (not this unit): the bundle build itself,
the curated-hauntings slot, the itch page refresh — coordinator /
principal-gated at the Phase 0 exit.

## (b) Save hygiene — client/js/systems/save.js (new)

A version-stamping wrapper over the existing storage-adapter
interface ({ get, set, remove }, string values — replay.js's
`defaultStorage()` shape). stain.js NOT edited; its bare saves are
exactly the legacy shape this loader migrates.

- Envelope: `{ saveVersion: 1, savedAt, data }` (`stampSave` /
  `saveSlot`).
- `loadSlot()`: missing key, corrupt JSON, a save from a future
  version, or a missing migration step all return null — refused,
  never guessed.
- Migration: a bare payload is a legacy version-0 save. Step 0→1
  is the wrap itself — the payload becomes `data` UNCHANGED, and
  the migrated envelope is written back so the next load is clean.
  `MIGRATIONS` is keyed by from-version, so future steps slot in
  without touching the loader.

## Acceptance

- `node tools/wo011_save_test.mjs` — 9/9 PASS: a current
  unversioned save (stain.js's account shape under its real key
  'skidz.account.v1', locker populated) loads, migrates
  (migratedFrom 0), locker contents deep-equal after migration,
  whole payload deep-equal, envelope written forward, second load
  migration-free; fresh stamped saves round-trip; corrupt and
  future-version saves refused as null.
- `node tools/boot_test.mjs` — BOOT OK (180 frames, zero throws).
- Regressions: wo005_status_test PASS, wo006_factions_test PASS,
  wo004_wiring_test 8/8 PASS.

## Chance Doctrine note

No chance mechanics in scope: the audit touches no rolls, and
save migration is a deterministic wrap — same save in, same save
out, locker untouched by construction and by test.

## Blockers

None.
