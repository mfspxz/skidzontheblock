# F18 — Haunting (bloodstain replays, ghosts, dream stains)

> Comparative draft: ai-router, requested `nim/nvidia/nemotron-3-ultra-550b-a55b`,
> answered by **poolside/laguna-xs-2.1** (router failover substitution). Draft
> claims fact-checked and corrected against the design spec before inclusion.

## What it is

The asynchronous multiplayer layer (design spec §4): the city is haunted
by every death ever died in it. Three artefacts:

- **Bloodstains** (§4.1): on death, a stain is written at the location —
  { zone, position, timestamp, replay_ref }. Touching it plays the dead
  character's last 30 seconds, stored as a compact input log + world seed
  (never video), sealed with ref-hash-seal; blobs in R2, index in D1 by
  zone. Per-zone storage cap is a dial; oldest *unviewed* stains fade
  first — viewed stains persist. The block remembers what the block watches.
- **Ghosts** (§4.2): translucent replays of other players' recent minutes,
  sampled per zone, looping on offsets. Nobody's ghost can touch you.
- **Dream stains** (§3.6/§4.2): when a sleeper is dug, the robbery leaves
  a dream stain the owner can touch to watch who did it. The invasion
  mechanic and the haunting mechanic are the same mechanic.

Outfits render on ghosts and stains — the haunting layer is also the
shop window (§7.3, F20). Reads happen on player events only, never
polled (RFC-001 §4.5: the exchange's D1 polling death is the standing
counterexample). Package units: U-083, U-084, U-119, U-121..U-125 (WO-25).

## Done right

- **Dark Souls** remains the reference implementation: bloodstains that
  teach (watch *how* someone died before you round the corner), ghosts
  that make a single-player game feel inhabited, and messages constrained
  by template grammar. The genius is that every element is *useful* —
  haunting as shared intelligence, not decoration.
- **Death Stranding** proved async traces scale emotionally: other
  players' structures and signs land as gratitude, not content. The like
  economy is a rep trickle with no words — our note-rating rep trickle
  (§4.3, dial-capped) is the same shape.
- **Our own spec's twist worth keeping**: dream stains turn a *crime
  against you* into evidence you can watch. Souls never gave the victim
  the replay; SkidZ does, because on this block getting dug is social,
  and the social loop needs the receipt.

## Done wrong

- **Haunting as wallpaper**: ghost systems that render random players
  doing nothing, everywhere, teach players to ignore the layer within an
  hour. If a stain doesn't warn, teach, or accuse, it's noise with a
  render cost. Per-zone caps and view-based persistence exist to keep
  signal density high.
- **Griefing by replay**: unsealed or client-authored replays can be
  forged — a fake stain showing a fake death to bait or defame. This is
  why replays are hash-sealed input logs verified before display (U-119),
  not uploaded video and not trusted client claims.
- **Always-on polling implementations**: a haunting layer that polls for
  new stains burns the backend to death (the estate has the D1 scar
  tissue to prove it) and still feels emptier than an event-driven one.

## The golden standard

**EV Nova:** the përs resource — persistent named AI ships, many modelled
on real people, wandering the galaxy on their own business, hail-able,
memorable. Nova's universe felt haunted *by personalities* decades before
"async multiplayer" was a pitch. The lesson for SkidZ: a ghost with an
identity (an outfit, a name, a known death spot) is worth fifty anonymous
translucent runners. Stains carry who died and how the block rated them;
T4 ghosts are golden (§3.2) because the block *knew* them.

**Hotline Miami:** the only ghost that matters is your own last run.
HM's restart loop makes your previous attempt the benchmark you chase —
haunting as self-competition, zero infrastructure. SkidZ steals this for
the offline print run (C3): offline, the haunting layer degrades to a
bundled curated edition *plus your own characters' stains* — your dead
judging your living, no server required.

## Suite it proves (or breaks)

**proof-ledger (ref-hash-seal) + the event-driven haunting store
(D1 index / R2 blobs).** Every replay a player watches is a sealed input
log whose hash must verify before the client plays it; a seal failure
must be a visible refusal, not a silent skip. This is proof-ledger's
exact promise — provenance verifiable by anyone — running at game scale,
on adversarial input, in public. It also stress-tests the estate's
hardest-won doctrine: reads on player events only, never polling, the
rule written after the exchange burned 5.3M D1 rows/day learning it.
If the haunting layer ships inside its read budget with seals verifying,
both suites are proven in the wild. U-125 (async trace privacy controls)
additionally proves the minimal-data doctrine (C6): traces carry inputs
and outfits, never identity beyond the author's key.

## Implementation plan

1. **Stain write path** — death handler (F17) emits stain record
   { zone, position, timestamp, replay_ref }; input-log recorder lives
   in `client/js/v1.js` (rolling 30 s input buffer + world seed), sealed
   via the ref-hash-seal call before upload (U-084, U-119).
2. **Zone index + caps** — stains indexed by zone via
   `client/js/dtes-geometry.js` zone lookup; fade policy (oldest unviewed
   first) applied at write time, cap from `client/js/config.js` dials
   (U-121, U-123 offline sync cache).
3. **Playback** — stain/ghost rendering in `client/js/map.js` (world
   layer) with translucency and outfit rendering via
   `client/js/juice.js` helpers; touching a stain replays the input log
   through the normal simulation, never a video player (U-083).
4. **Dream stains** — the dig event (§3.6) writes a stain owned by the
   victim, flagged `dream`, replaying the digger's approach and the dig
   (U-121); privacy controls gate whose traces render (U-125).

Units: U-083 (bloodstain render + hash), U-084 (persistence + hash
verification), U-119 (hash sealing for secret replay), U-121 (async
trace system), U-122 (tithe hash log, shared with F17), U-123 (offline
sync cache), U-125 (privacy controls).

**Acceptance test:** kill a scripted character at a known corner;
relaunch the client fresh; verify the stain is present at the position,
its seal verifies, touching it replays the recorded final 30 seconds
deterministically (same inputs → same outcome), and a hand-corrupted
replay blob is refused with a visible "seal broken" state instead of
playing.
