# F32 — Saves + Event-Bus Contracts

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via the ai-router; the router failed over and the draft was actually
answered by **poolside/laguna-xs-2.1** (substitution recorded, not
hidden). Dossier text is owner-synthesized from that draft plus the
spec; the draft's engine claims about specific third-party titles
were trimmed to the well-documented cases.

## What it is

The load-bearing boring part, Wave 1 (WO-05): a central event bus
every system publishes to and subscribes from, and a save contract —
a versioned schema for everything that survives a session: player
position, cash carried vs. locker, status ladder, faction respect,
journal, papers published, haunting traces, audio settings (F30),
and the persistent-clock anchor (F02). The save payload is
Ed25519-signable JSON (U-022) stored locally, offline-first (U-025):
the game must run, save, and load with the network unplugged,
because the offline bundle is the print run. Today the codebase has
one ad-hoc `emit()` inside `client/js/systems/economy.js` and no
central bus or save schema — F32 is the unit that replaces folklore
with contracts before Waves 2–5 build thirty systems on top of it.

## Done right

- **EV Nova's pilot files + plug-ins** — the save stored only what
  was truly the player's (credits, reputation, legal status, mission
  bits); the world was re-derived from data every load. Plug-ins
  extended the game for a decade without touching the engine or
  bricking pilots, because the contract between data and code was
  the product. (See the golden standard.)
- **Dead Cells** — minimal persistent state (unlocks, cells, skins)
  and everything else re-rolled per run: a save system that almost
  cannot corrupt because there is almost nothing in it.
- **Dwarf Fortress** — game rules as editable raw data files, world
  state versioned and migrated across releases; the community can
  inspect and repair what the game saves because the format is not
  a secret.
- **Hotline Miami** — state so small it's nearly a non-system:
  level unlocks and mask unlocks as flags; per-level state is
  disposable by design.

## Done wrong

- **Save-import chains that break** — the Mass Effect trilogy's
  cross-game imports are the famous case: flags set in one schema
  version silently losing meaning in the next, so player history
  arrived corrupted in spirit even when the file loaded fine. Our
  version of this: a save schema change that quietly zeroes faction
  respect or locker contents. Every schema bump ships a migration
  and a test with a real old-version save, or it doesn't ship.
- **Save-scumming vs. permadeath** — if sleep-and-get-dug (F16) and
  the death tithe (F17) can be undone by reloading a manual save,
  the game's core tension is a lie. The contract answer: one
  autosave slot, written on verified state transitions, no manual
  slots — the Hotline answer (death is cheap because restart is
  instant) rather than the roguelike-cop-out answer.
- **Spaghetti direct calls** — systems reaching into each other's
  internals (the documented mod-era Fallout failure mode) make
  every change a regression lottery and make features untestable in
  isolation. The economy's private `emit()` is the seed of the good
  version; thirty more private emitters would be the bad version.
- **Saves that hoard** — persisting derived state (rendered chunks,
  NPC positions mid-frame, particle state) bloats files and couples
  the save to the renderer. If it can be recomputed from the world
  data and the clock, it does not go in the save.

## The golden standard

**Escape Velocity Nova:** the data/code contract is the game.
Missions triggered off bits in the pilot file; outfits, ships, and
storylines were resources; Strict Play made the save itself a
ruleset. Two lessons. (1) *Save the irreducible, derive the rest* —
our save holds identity, money split (carried/locker), status,
respect, journal, published papers, and timestamps; NPC positions,
traffic, and weather are re-derived from world data + clock on
load. (2) *A stable contract is a modding platform* — federation
(F26) and open publishing (F22) are plug-ins by another name: other
people's blocks and papers load into our game because the envelope
and save formats are contracts, not code paths.

**Hotline Miami:** minimal state, instant restart, zero save
anxiety. The lesson scales down our ambitions in the right places:
per-run state (this shift's cash, tonight's heat) is disposable and
never saved mid-flight; only the ladder, the locker, and the legend
persist. If a proposed save field doesn't change what the player
*is* on the block, it doesn't get a field.

## Suite it proves (or breaks)

**The proof-ledger (wsign) + Noter federation envelopes.** U-022
requires the save to be Ed25519-signable JSON — the same canonical-
JSON + detached-signature discipline the proof-ledger uses for
every estate work product, and the same envelope shape
(`noter-federation/1`: content hash, author key, version vector)
that F26 syncs between blocks. F32 is the proof: if a game save can
be signed, verified, version-migrated, and synced through those
envelopes without special cases, the estate's signing stack is a
general tool, not a one-off. If the save schema needs exceptions —
unsigned blobs, unversioned fields, hashes that don't survive a
round trip — F32 is where the ledger's claims break, in public,
in the game that was supposed to show them off. It also stress-
tests the **eventd doctrine** in miniature: the bus is eventd's
watch/emit model shrunk into a browser tab.

## Implementation plan

Package WO-05 (real paths under `client/js/`):

1. **U-021** — event bus core in `client/js/main.js` +
   `client/js/config.js`: named events, subscriber registration,
   payload contracts per event; migrate `systems/economy.js`'s
   private `emit()` onto the bus as the first consumer.
2. **U-022** — save contract schema in `client/js/player.js` +
   `client/js/config.js`: versioned JSON (schema id + version in
   the payload), canonical serialization so the Ed25519 signature
   verifies byte-for-byte after a load/save round trip; local
   persistence, autosave on verified transitions only.
3. **U-023 / U-024** — clock + weather ride the same contracts:
   persistent real Vancouver time across sessions (no compression),
   weather cache with offline fallback — both are bus events and
   save fields, not side channels (`client/js/systems/day.js`).
4. **U-025** — offline fallback chain: `client/sw.js` + config —
   full network loss mid-session: game continues, saves locally,
   syncs on reconnect via the F26 envelope path.
5. Migration discipline: every schema version bump adds a fixture
   save + migration test to the WO-28 harness; a save that fails
   verification loads as a fresh Green (T0) with the corrupt file
   preserved and flagged — never a silent wipe.

Acceptance test (from U-021/U-022/U-025): play a session — earn
cash, bank half in the locker, gain DEALERS respect, publish a
paper — then kill the tab mid-chase, unplug the network, and
relaunch: the bus replays zero stale events, the save verifies
(signature OK, schema version current), position/cash split/
respect/journal/papers restore exactly, the clock shows real
Vancouver time with no compression drift, and the game is fully
playable offline.
