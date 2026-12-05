# F22 — Open publishing (boxes + walls)

> Comparative call: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; actually answered by `poolside/laguna-xs-2.1`
> (router failover substitution — recorded, not hidden). The draft
> invented systems wholesale (a "Streets of Rage 4 graffiti
> mechanic", a "Second Life notoriety system", GTA mod-signing);
> those are cut. This dossier is the owner's synthesis.

## What it is

Publishing on the block is infrastructure, not a feature gate
(RFC-001 §3.2 THE BOXES / THE WALLS, decision D4). Two surfaces:

- **The boxes**: anyone can publish an entire paper of their
  own — their masthead, their pages, their line — and stock it
  in the newspaper boxes beside the RAG. No permission, no
  editor, no prior review.
- **The walls**: anyone can spray-paint any registered surface
  — alleys, whole buildings, the street itself. Stroke data on
  the 4,647 registered surfaces, never image uploads (DIGEST
  invariants). A piece persists until it is buffed or painted
  over; longevity is reputation.

The doctrine is publish-first, sign everything (C4): every paper
and every piece carries its author's Ed25519 signature —
anonymous by default, attributable on verified malice. There is
no central censor; each block operator sets their own dials
(buff rate, box policy) for their own block. The RAG remains the
principal's paper: others publish beside it, never inside it.

## Done right

- **EV Nova plug-ins** — the canonical open-publishing ecosystem
  in games: total conversions and content packs shipped as data
  files that override and extend the base resources, distributed
  with no central review, and they kept the game alive and
  selling for a decade after release. Publishing as data format,
  not as a service.
- **Dark Souls' soapstone messages** — user content moderated by
  format: constrained templates literally cannot carry what the
  format doesn't contain (RFC-001 §3.2 cites this as the letters
  page model). Freedom inside a shape.
- **Minecraft's writable books** — a player writes a book, signs
  it (the game records the author in the item), and a signed book
  can no longer be edited — only copied. Attribution and
  immutability as mechanics, twenty years early.
- **Splatoon's plaza posts** — hand-drawn player art floating
  over the hub: joyful, zero-friction, and the proof that
  shitty-and-sincere beats polished-and-corporate with players.

## Done wrong

- **Spore's creature sharing** — frictionless UGC met a press
  cycle ("spornge" problem) and the response was moderation
  weight that chilled the whole ecosystem. Publish-first systems
  designed by people who secretly want prior review collapse
  into prior review.
- **Roblox-style asset queues** — every upload through automated
  scanning plus human review; hours of friction per decal.
  Velocity dies, and with it the culture that made the platform.
- **LittleBigPlanet's server shutdowns** — millions of player
  levels deleted when the central servers closed. Centrally
  hosted publishing is a loan, not a publication. (Our answer:
  signed data in the offline bundle + federation envelopes —
  the content outlives any server, including ours. RFC-001 F3.)
- **Miiverse's death taking Splatoon's posts with it** — same
  lesson from the platform side: if the press is a platform,
  the platform's death is the archive's death.

## The golden standard

**EV Nova**: the plug-in is the whole doctrine — a published
thing is a self-describing data file with an author, loadable,
overridable, removable, requiring no one's permission and no
server's blessing. Player papers and spray pieces are exactly
this: signed JSON/stroke data, verified locally, carried by
whoever chooses to carry them (carrying is endorsement, and
endorsement is attributable — RFC-001 §4.2). **Hotline Miami**:
velocity and feel. Publishing must be as fast as the game's
other verbs — spray is one hold of a button, a paper is one
drop into a box; if publishing takes longer than reading, the
system is broken. And HM's restraint: no likes, no trending,
no follower counts. The block's reputation economy runs on
longevity and word of mouth, in fiction and in fact.

## Suite it proves (or breaks)

- **Noter** — player papers travel between blocks as Noter
  signed envelopes with version vectors (the federation
  protocol, RFC-001 §5). If envelopes can't carry a hostile
  stranger's newspaper safely, the protocol is demo-ware.
- **proof-ledger** — sign-everything is the entire moderation
  architecture: no signature, no display; bad signature,
  attributable author. The ledger either makes publish-first
  safe or the doctrine dies here.
- **The federated mesh** — operator dials (buff rate, box
  policy) are the policy-doctrine test: knobs the operator
  supplies, no presets, no centre. A hardcoded default in
  this system breaks a standing order, not just a feature.

## Implementation plan

1. **U-066..U-070** — the walls: spray surface registry
   (`client/js/v1-spray.js`, `client/js/v1-data-registry.js`),
   stroke rendering pipeline (`client/js/map.js`), offline
   persistence contract (`client/sw.js`), wet-pavement juice
   (`client/js/juice.js`). Stroke data carries author key id +
   content hash at write time (C4).
2. **U-102** — the boxes: publish flow from Noter notebook to
   a signed paper object under the publisher's own masthead,
   stocked via the U-101 box system (F21).
3. **U-141 / U-142 / U-144** — federation carriage: envelope
   schema + Ed25519 verification in
   `client/js/v1-data-registry.js`, offline sync queue in
   `client/sw.js` / `client/js/v1.js`, player publish events
   queued offline and synced on reconnect with attribution
   intact (U-145).
4. **Operator dials** — buff rate and box policy as local
   config (`client/js/config.js`), operator-set, no defaults
   baked beyond the flagship's own published settings.

Acceptance test: offline, write a one-page paper in the
notebook and publish it to the Carnegie box; spray a signed
piece on a registered alley surface. Reconnect: both sync as
envelopes; a second client verifies both signatures before
display. Flip one byte in the paper's envelope in transit —
the second client refuses it and shows nothing, and the
refusal is logged with the envelope's hash (never the content).
