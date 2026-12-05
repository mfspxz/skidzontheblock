# F15 — Spray/paint system

> Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; **actual answering model: `poolside/laguna-xs-2.1`
> (router failover substitution — recorded, not hidden).** Draft
> folded in below; dossier text is the owner's synthesis against
> the spec. Date: 2026-11-22.

## What it is

Every building face, alley wall, and street segment in the twin
is a **registered surface** — 4,647 of them (`surf-b<building>`,
`surf-r<road>`) compiled from real OSM geometry. Painting writes
a **stroke set** — `{ surface_id, polylines, colours, width,
author_key, signed }` — never an image (DESIGN-SPEC §5.4). There
are no image uploads in this system; that *is* the moderation
boundary: the medium is strokes, not files. Painting consumes
paint (item) and time, and raises LAW attention while in progress
— witnessed painting is a faction event (F13 hears about it).
A piece lives until the **buff crew** erases it (city-crew event,
operator-dial rate) or someone **goes over it** — covering another
writer's piece is a social act the block notices; the covered
author hears about it in their paper's letters page. Longevity
accrues author rep. The jam build already proved the feel:
`v1-spray.js` — G near a wall locks a canvas section, paint over
anything, C cycles colour, it persists (KIMI-V1-SCOPE).

## Done right

- **Jet Set Radio** (router draft) — graffiti as the *core verb*,
  not a cosmetic: tagging is movement, territory, and escalation
  (the cops come *because* you paint). Style is the gameplay.
- **Splatoon** (router draft) — paint as world state: ink is
  territory, score, and movement all at once, and the map at
  match end is a visual history of the fight. Proof that "paint
  as data" can carry an entire game.
- **Escape Velocity Nova** — the plug-in lesson: content as
  data files interpreted by the engine built a decade of
  community creation without a single engine change. Stroke
  sets are our plug-ins — small, signed, portable data.

## Done wrong

- **Image-upload creativity systems** (router draft's Watch Dogs
  point, generalised) — the moment a game accepts image files it
  buys a permanent moderation war and a legal surface it cannot
  win. Every slur-as-a-jpeg is a headline. We refuse the file
  format, not the expression.
- **Decal-library "graffiti"** — preset stamps with no authorship,
  no rivalry, no going-over: painting with the social physics
  removed. It tests well in a demo and means nothing in a week.
- **Non-persistent paint** (router draft's Destroy All Humans
  point) — art that vanishes on reload teaches players their
  expression is disposable. On this block, disposability is the
  *city's* weapon (the buff), never a save bug.
- **Checklist graffiti** — "find all 50 tags" collectathons turn
  a living medium into a scavenger hunt with one author: the
  developer. Our walls have thousands of authors or they're
  wallpaper.

## The golden standard

**EV Nova:** data-driven content with an author field. Every
stroke set is a signed data record — portable between blocks
(F26 federation), verifiable against the author's key, and
interpretable by any client that speaks the format. Nova's
plug-ins proved small data + strict format = an ecosystem.

**Hotline Miami:** the act must feel violent-good *now* — shake,
splatter, sound, zero menus between intent and mark. Dennaton's
lesson is feedback density: our spray already rides juice.js
(U-070: drip, splatter, decay), and the first stroke must land
within a frame of the keypress or the verb is broken.

## Suite it proves (or breaks)

- **proof-ledger (pl wsign)** — every stroke set is Ed25519-
  signed with the author's key and verifiable against the
  published WSIG public key. F15 is wsign at *player* scale:
  thousands of signatures, casual authors, hostile verifiers.
  If signing is too slow or verification too fiddly for a kid
  with a spray can, the proof-ledger's UX breaks here first.
- **ref-file-cas / R2** — stroke blobs live in content-addressed
  storage behind a D1 index (spec §5.4/§6). Paint is the CAS's
  highest-churn tenant: small blobs, constant overwrites,
  forever retention questions.
- **Noter federation envelopes** — paint commits are federation
  traffic: a piece painted on a sovereign block must arrive
  signed, version-vectored, and Merkle-checkable, or federation
  is a press release.
- **The world compiler / graph** — surfaces are graph entities
  minted by compile_world. If the registry and the graph
  disagree about what a wall *is*, paint lands on nothing.

## Implementation plan

Files: `client/js/v1-spray.js` (exists — the jam verb, kept and
hardened), `client/js/v1-data-registry.js` (surface registry),
`client/js/map.js` (stroke rendering onto chunked surfaces),
`client/js/juice.js` (splatter/drip feedback), `client/sw.js`
(offline persistence), `client/js/systems/stealth.js` (witnessed
painting raises LAW attention, F13).

Units: **U-066** (spray surface registry + hash-sealed stroke
write), **U-067** (surface registration from world.json — all
4,647), **U-068** (stroke rendering pipeline, pixel-aligned to
footprints), **U-069** (persistence contract — offline strokes
survive reload), **U-070** (visual feedback: wet-pavement drip,
particle decay).

Steps:
1. Registry: load surfaces from world.json into v1-data-
   registry; resolve the surface under the player by proximity
   + facing (the jam G-lock, kept).
2. Stroke capture in v1-spray.js: polylines in surface-local
   coordinates, colour/width per stroke, paint item consumed
   per stroke-length dial.
3. Sign + persist: stroke set signed (author key), stored
   locally via the U-069 contract; sync as a federation
   envelope when online (F26). Going-over detection: new
   strokes overlapping an occupied surface mark it covered and
   queue the letters-page notification (F21).
4. Buff crew: dawn event (F14 fleet table gains a fifth row —
   data, not code) erases by dial rate, oldest/unwitnessed
   first; a buff is a RAG-printable event (F23).

**Acceptance test:** paint a piece on surf-b456 in the rain:
strokes render pixel-aligned to the footprint with drip
feedback, the set verifies against the author's key, the tab
closes mid-session and the piece is still there on reload; a
second writer goes over it and the first author finds the
notice in their letters page; at dawn the buff crew takes a
dial-set share of the zone's oldest pieces and the RAG prints
the count.
