# Receipt — WO-X02 PLAYTEST PROTOCOL + TELEMETRY SHAPE (Lane B, Wave 3)

Status: DONE. Both halves landed, tested, signed, committed.

## Numbering note (for the coordinator)

The dev plan's cross-cutting list names WO-X02 as ART PASS
(districts beyond the Core). This wave's brief redefined WO-X02
as PLAYTEST PROTOCOL + TELEMETRY SHAPE. I built what the brief
ordered; the collision is in the source documents, not the code.
The board should renumber one of them — the art pass has no code
under this number from me.

## (a) docs/PLAYTEST-PROTOCOL.md

The stranger playtest for the Phase 0 exit gate (WO-011):

- Setup: clean machine/profile, the offline bundle installed
  fresh, networking DISABLED at the OS level for the whole
  session (RFC-001 C3 — any network reach is a finding).
- Briefing script verbatim; facilitator may not teach, hint, or
  confirm. Stuck rule: neutral prompt at 3 min, minimal nudge at
  5 min logged as an INTERVENTION (task cannot then pass clean).
- Task list T1–T7 = one full life: earn → read your status →
  sleep → the night (account taken afterwards) → die and return
  → find your stain and watch the haunt → free play + retelling.
- Pass/fail per task, tied to the exit gate. Two gates are not
  waivable: T4 (the player must be able to name the cause of
  their night — digger, place, or hour — per CHANCE-DOCTRINE
  rule 5) and T2 (status numbers shown must equal the governor's
  receipts). Session pass = T1–T6 all pass, offline, no crash;
  a failure spawns a work order and the gate re-runs with a NEW
  stranger.
- Data ethics (RFC-001 C6): session sheet + the player's own
  telemetry export, handed over by the player as a file, by
  choice. No analytics, no beacons, no names (players are P<n>).
- Reporting shape: signed playtest receipt in receipts/ within a
  day; principal plays the build before ship regardless.

## (b) client/js/systems/telemetry.js

A LOCAL-ONLY event log layered on the governor's receipts:

- `createTelemetryLog({ storage, key, now })` — storage is the
  estate adapter shape ({get,set,remove}); default is replay.js's
  defaultStorage(). Persistence goes through the versioned save
  wrapper (systems/save.js: saveSlot/loadSlot, stamped envelope,
  saveVersion 1).
- `ingest(governor)` derives one event per receipt from
  governor.receipts() (account chain, then life chain);
  `ingestArchived(governor, i)` folds in lives archived by
  startLife(). Events are keyed by receipt seal — ingest is
  idempotent, so the shell can top the log up after every phase.
- Event shape: { v, seq, at, scope, type, receiptSeq, seal, prev,
  summary }. The summary is a projection of fields the receipt
  itself carries (amount/source, action/effects, tier step +
  evidence). Claimed totals from a proposal never appear — the
  governor never wrote them to a receipt, so they cannot leak
  (asserted in the test).
- `exportText()` returns the player's file as a JSON string.
  Where the file goes is the player's business; the module only
  produces the string.
- ZERO network surface, by construction and by grep (below).

## Test evidence — tools/telemetry_test.mjs (29 checks, ALL PASS)

- Derivation: ingest adds exactly one event per receipt (incl.
  after a forged proposal is rejected — no receipt, no event);
  summaries project correctly for cash-handled, promotion,
  faction-action.
- Claimed-totals leak: a proposal carrying totals {rep: 9999,
  tier: 'T4'} produces an event whose summary has no totals and
  no tier.
- Idempotence: re-ingest adds 0. Persistence: raw storage value
  is a stamped envelope (saveVersion 1); a fresh log instance
  loads identical events and still dedupes by seal. Archived
  life: after startLife(), ingest + ingestArchived bring the log
  to the full receipt count (6/6 in the fixture).
- Export: exportText parses as { kind: 'skidz-telemetry', … }
  with every event.
- Zero network surface — grep of client/js/systems/telemetry.js
  source, all ABSENT: 'fetch', 'XMLHttpRequest', 'sendBeacon',
  'WebSocket', 'EventSource', 'http:', 'https:', 'navigator',
  'socket', 'request('. Every import in the module is a relative
  local path (save.js, ../replay.js). One self-inflicted hit
  during development: my own header comment used the word
  "sockets" — reworded; the grep is the gate, comments included.
- Regression: tools/boot_test.mjs BOOT OK (180 frames, zero
  throws) after the change.

## G4 manual section (draft, for the SupDox fold-in)

§TELEMETRY. The game keeps a log of your own receipts — every
rep grant, every cent handled, every promotion — on your own
machine, in your own save. It is the same numbers the game shows
you, kept in order. Nothing is sent anywhere; there is no code
in the game that could send it. If you want a copy, the game
exports it as a file, and the file is yours.

## Files

- docs/PLAYTEST-PROTOCOL.md (new)
- client/js/systems/telemetry.js (new)
- tools/telemetry_test.mjs (new)
- governor.js, save.js, replay.js: read-only dependencies,
  untouched.
