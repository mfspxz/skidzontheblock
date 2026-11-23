# F21 — The RAG + newspaper boxes

> Comparative call: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; actually answered by `poolside/laguna-xs-2.1`
> (router failover substitution — recorded, not hidden). The draft
> was usable on framing but invented specifics (a "Stanley Parable
> newspaper system", a "Robco Pip-Boy Magazine"); those are cut.
> This dossier is the owner's synthesis against real games.

## What it is

THE CUTE CITY RAG is the block's newspaper and Cute City's own
paper (RFC-001 §3.2, decision D3): masthead, front page, letters
page, classifieds, colophon — a real periodical object stocked in
physical newspaper boxes standing in the world, distributed across
all six corner zones. Issue #1 exists today as signed game data
(`client/data/rag/issue-001.json`: 6 articles, 4 letters, 8
classifieds) and is already readable in-game through
`client/js/rag.js` (R to read, labelled empty-box fallback when the
file can't load — RFC-002 D2). The RAG is journalism as a place:
the estate's reporting and advocacy printed on the corner it is
about, issued on a cadence (nightly edition / weekly issue,
RFC-001 §4.3), every issue an Ed25519-signed manifest entry that
clients verify before display (RFC-001 §4.2, C4). It is also the
press's storefront window: the trike-shifts article in issue #1 is
a diegetic ad that confesses itself in the text (C1 — diegetic or
cut).

## Done right

- **Deus Ex (2000)** — newspapers and public terminals carry news
  that reacts to what the player actually did. Reading the paper
  is reconnaissance, not homework: the world comments on you, in
  print, at a terminal you chose to stop at.
- **Disco Elysium** — the paper is a physical object in a physical
  world; it informs the investigation and the character at once.
  Media as evidence, handled with hands.
- **Hotline Miami** — story delivered through media objects, not
  exposition: answering-machine messages, and between chapters the
  mundane errand (rent a video, buy milk) while Jacket's apartment
  accumulates clippings and letters. The medium is the storytelling.
- **Papers, Please** — the daily bulletin is a newspaper that is
  also the rules engine: miss a line in print and you fail the
  day. Print with consequences is print that gets read.
- **GTA (IV/V)** — in-world media (Weazel News, in-game internet)
  reports the player's own mayhem back at them; the feedback loop
  makes the media worth opening.

## Done wrong

- **Codex-as-menu (Mass Effect, and a hundred imitators)** —
  excellent writing exiled to a pause menu. The moment the paper
  leaves the world it becomes homework; most players never open
  it, and the writers know it.
- **Skyrim's book flood** — hundreds of readable volumes, nearly
  all detached from every system: no reaction, no consequence,
  no reason. Volume as a substitute for function.
- **Collectible audio-log syndrome (Ubisoft-era)** — media as
  checklist confetti scattered to pad a map. The object exists
  to be counted, not read; players learn to grab and never open.
- **The jam-build failure we refuse**: a "newspaper" that is a
  static PNG or a lore dump in a modal. Issue #1 already avoids
  this — it is structured data (articles/letters/classifieds as
  fields), zoned to the corners it describes.

## The golden standard

**EV Nova**: content is data. Nova's missions, briefings, and
story branches live in resources (mission strings, dësc text,
state set by mission bits) — the narrative is a database the
engine consumes, and plug-ins can extend it without touching the
binary. The RAG follows exactly: an issue is a JSON resource with
a schema, a zone distribution list, and a signature; new issues
are data drops, never code changes. **Hotline Miami**: density
and zero fat. HM tells you who Jacket is in a 20-second answering
machine message. The RAG's discipline is the same — issue #1's
longest article is five short paragraphs, every line is a joke,
a fact about the block, or a system explained in fiction (the
survival column *is* the sleep-and-dug tutorial; the Pig Report
*is* the cop system brief). If a paragraph is none of those
three, it is cut.

## Suite it proves (or breaks)

- **proof-ledger** — every issue is signed and hash-chained
  (RFC-001 §4.2); clients verify before display. A tampered
  issue that still renders breaks the suite's core claim, in
  public, in the flagship product.
- **SupDox / Manual Forge** — the RAG is the corpus pattern the
  in-world manuals ride (RFC-001 §3.1): same publish pipeline,
  same signing, same in-world reading surface. If the paper
  pipeline is janky, the manuals will be too.
- **Noter** — the authoring end: U-102 has articles written via
  the Noter notebook and published to boxes; the notebook's
  signed-envelope format is what an issue is made of.

## Implementation plan

Already landed: `client/js/rag.js` reader + issue #1 data.
Remaining, in package order:

1. **U-101** — papers/boxes system: box entities in
   `client/js/v1-data-registry.js` + `client/js/v1-merch.js`,
   paper pickup into inventory.
2. **U-104** — box placement on registered surfaces only
   (`surf-b<building>` at verified locations,
   `client/dtes-geometry.js`), matching issue-001's
   `zone_distribution` (all 6 zones).
3. **U-102** — RAG publisher path: author in Noter notebook
   (see F22 / U-106), publish → signed issue JSON under
   `client/data/rag/`, distributed to boxes.
4. **U-105** — generation/distribution cycle: new issues spawn
   and stock boxes on the issue cadence; THE BOOKS column
   (F23) plugs into this cycle as a generated section.
5. **U-150** — itch package ships `client/data/rag/` in the
   offline bundle (C3: offline is the print run).

Acceptance test: spawn at Main & Hastings, take the paper from
the box, open it (R) and read issue #1; then corrupt one byte of
the issue file and reload — the box must serve the labelled
empty stub and log a verification failure, never the tampered
text (RFC-001 §4.2 + RFC-002 D2, proven end-to-end).
