# F27 — Offline-first + sync

> Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; ACTUAL answering model: **poolside/laguna-xs-2.1**
> (router failover substitution — recorded, not hidden).
> Draft quality note: the router draft FABRICATED its centrepieces —
> it claimed EV Nova "merges discoveries with the shared galactic
> timeline" when reconnected (Nova has no online component at all)
> and credited Hotline Miami with "hidden multiplayer aspects" and
> "shared weapon unlocks" (none exist). Both claims are false and
> were discarded; the real records of both games make the opposite
> and better point, developed in The golden standard below.

## What it is

The offline bundle IS the game. RFC-001's invariant: offline is
the print run — the itch download / cached bundle contains the
full single-player core (compiled OSM world, corners, systems),
playable forever with the network cable cut. Online is an
enhancement layer, never a licence check: live transit, live
weather, smart NPC brains, federation gossip. While offline,
everything the player does that the world should remember —
papers published, spray laid, deaths, hauntings — is written to
a local outbox as signed envelopes (F26 format) with version
vectors. On reconnect, the outbox drains to the player's block;
merges are idempotent by content hash, so a retried sync can
never double-print a paper or resurrect a dug sleeper twice.
Every live surface carries its feed timestamp and degrades to a
LABELLED snapshot (RFC-002 D2): the bus board says SIMULATED
when the repeater is dark; the weather box says the date of its
snapshot. Cute and shitty and working: the game runs on a
shelter laptop with no wifi and loses nothing that matters.

## Done right

- **Dark Souls (2011) asynchronous traces** — bloodstains and
  messages: the entire shared-world layer is store-and-forward.
  No sessions, no lobbies; other players haunt you as recorded
  data. This is the direct ancestor of our haunting system and
  proof that async traces produce MORE presence per dollar than
  synchronous multiplayer.
- **Death Stranding (2019)** — structures and likes delivered
  asynchronously into a single-player world; the sync layer is
  invisible, lossy-tolerant, and never blocks play. When the
  servers die, the game remains whole.
- **Spore's pollination (2008)** — creatures and buildings
  created offline by strangers arrived as plain content files
  folded into your local universe. Content sync as data, not as
  a service dependency.
- **Dwarf Fortress / classic roguelike save culture** — decades
  of proof that a complete local simulation with a portable
  save file outlives every server ever rented.

## Done wrong

- **SimCity (2013)** — always-online DRM dressed as simulation:
  launch-week server collapse, cities lost to sync failures, a
  game whose "cloud" features were later shown to be largely
  unnecessary. The canonical proof that mandatory sync is a
  choice made against the player.
- **Diablo III (2012, Error 37)** — a single-player-capable
  game unplayable on launch night because authentication was
  the real first boss; the real-money auction house then made
  server authority an economic attack surface (see F28).
- **Gran Turismo 7 (2022)** — a mostly solo game reduced to a
  demo during server maintenance because progression saves were
  server-gated. Offline play that can't save is a screensaver.
- **Sync-conflict progress wipes (server-authoritative mobile
  pattern)** — games that resolve divergence by discarding the
  offline side teach players that offline play is fake play.
  Our rule is the inverse: local state is real state; sync
  merges, it never overrules (idempotent envelopes, version
  vectors — conflicts surface as concurrent versions, both
  kept, the RAG prints the funnier one).

## The golden standard

**Escape Velocity Nova:** Nova is the golden standard BECAUSE
it has no sync. A complete universe on one disc: deterministic
data files, a pilot file that is yours, plug-ins as files you
copy by hand. Twenty-plus years later it still runs, still
mods, still sells — because nothing about it can be switched
off. The lesson F27 takes literally: the offline bundle must be
so complete that if every Cute City server vanished tonight,
SkidZ would lose features the way Nova would lose nothing —
live feeds go labelled-snapshot, federation outboxes pile up
undelivered, and the corner is still the corner. Design the
sync layer as Nova's plug-in folder: files that arrive when
they arrive, in any order, or never.
**Hotline Miami:** Miami's entire persistence model is a local
save and a score. Its lesson is about what sync must never do:
interrupt the loop. Restart is instant, death is local, the
next attempt is already loading. If our reconnect logic ever
shows a spinner between a player and the corner, we have
failed Miami's test regardless of how correct the merge is.

## Suite it proves (or breaks)

**eventd** — the estate's event bus and its doctrine (events
primary, reads on player events, NEVER polling; the D1 row-read
burn is the paid-for counterexample) is implemented inside the
game client as the outbox/sync discipline, and F27 is where
that doctrine meets hostile reality: flaky connections, retries,
duplicate deliveries. Secondarily the **proof-ledger release
discipline** — signed manifests + R2 cold storage — because the
offline bundle is a signed print run whose manifest must verify
on a stranger's machine (RFC-002 acceptance #1/#3). If the
estate's event doctrine can't survive being reimplemented in
200 lines of browser JS, it was never a doctrine, just a daemon.

## Implementation plan

1. `client/js/systems/day.js` (stub → real) — persistent real
   Vancouver clock (U-023) + snapshot timestamps on every live
   surface; the clock never depends on the network.
2. New `client/js/systems/outbox.js` — local envelope outbox
   (localStorage-backed, content-hash keyed): publish/spray/
   death/haunting events enqueue; drain on reconnect and on
   player events only; idempotent merge by hash + version
   vector (shared code path with F26's federation.js).
3. `client/sw.js` (exists in the V1 import) — service-worker
   cache contract for the offline bundle: world.json chunks,
   collision, data JSONs; cache version pinned to the signed
   build manifest.
4. `client/js/map.js` + transit/weather surfaces — labelled
   fallback chain (U-025): live → cached → simulated, with the
   active tier and feed timestamp rendered in-world.
5. Package units: U-021..U-025 (WO-05 event bus + save
   contracts: U-021 bus core, U-022 save schema, U-024 weather
   cache, U-025 offline fallback chain), U-142/U-143 (WO-29 sync
   protocol + envelope cache), U-114 (WO-23 offline shop path).

Acceptance test: load the game, disable networking entirely.
Play 20 minutes: publish a paper, lay spray, die once. The
outbox holds exactly 3 envelopes. Re-enable networking: the
outbox drains; run the drain twice more (simulated retries) —
the block still shows exactly one paper, one spray piece, one
haunting (idempotence). Boot test stays green throughout, and
every live surface inspected mid-outage shows its fallback
label + snapshot timestamp.
