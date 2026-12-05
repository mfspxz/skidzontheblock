RFC-001 — SKIDZ AS VANITY PRESS
A game as the publishing house for the Lucidota estate

Author:    Zachary Cameron (principal), Lucidota (editor)
Status:    DRAFT — proposed 2026-11-22
Obsoletes: nothing. Supersedes: nothing.
Companion: RFC-001-DIOGENES (exocortex architecture); Wreck positioning
           canon 2026-11-20; Cloudflare monetization email draft 2026-11-22.

======================================================================
0. ABSTRACT
======================================================================

The estate's problem is not production. It produces organelles,
journalism, advocacy, manuals, papers, and businesses continuously.
The estate's problem is distribution: every artefact begs for
attention separately, and attention is the resource in shortest
supply (principal's own account, 2026-11-22: months of losing
people's attention — until the game).

SkidZ on the Block acquired attention in one weekend that the rest
of the estate has not acquired in months. This RFC specifies the
inversion: stop marketing the catalogue at audiences. Publish the
catalogue INTO the world the audience already inhabits.

SkidZ is the press. The organelles are its machinery, the journalism
is its pages, the advocacy is its argument, and everything else the
estate makes is its backlist. A vanity press is the correct term and
it is adopted deliberately: the author owns the press, pays its
(near-zero) costs, keeps the whole margin, and answers to no editor.

======================================================================
1. DEFINITIONS
======================================================================

PRESS      SkidZ itself: the game, its world (the DTES twin), its
           haunting layer, its storefront surfaces, its update
           cadence.
CATALOGUE  Everything the estate publishes through the press:
           organelles, journalism, advocacy, manuals, papers, and
           the estate's businesses as playable content.
ISSUE      A release of the world. The press is a periodical: the
           nightly edition is the live twin; an issue is a content
           drop (new block, new story, new artefact in-world).
DIEGETIC   Published inside the fiction: readable, visitable,
           usable in-world. The opposite of a billboard.
SHELL      The game client. Dumb, beautiful, disposable.
ORGANELLE  A bounded, typed, ledgered unit of function with a
           manifest and capability grants. The estate's unit of
           software — and, per this RFC, its unit of publication.

======================================================================
2. THE CONTRACT (invariants — these bind every issue)
======================================================================

C1. THE GAME IS A GAME FIRST. Any content that reads as an
    advertisement in-world is cut. Publication is diegetic or it
    does not ship. (Failure mode F2 exists because this is the
    invariant most likely to be violated under revenue pressure.)

C2. NEVER SELL POWER. The shop sells cosmetics and convenience
    (outfits, phantom skins, locker/inventory/character slots,
    titles, episodes). It never sells survival, stats, or cash.
    In a game about being broke, purchasable survival is a lie,
    and this audience detects lies at range. PROVEN as doctrine
    by the principal, 2026-11-22.

C3. OFFLINE IS THE PRINT RUN. The single-player game is complete
    offline. The haunting layer degrades to a bundled, curated
    edition. Nothing essential requires a server. Federation and
    live services are enhancements, never prerequisites.

C4. EVERY PUBLISHED THING IS SIGNED. Artefacts, items, stories,
    and issues enter the world as Ed25519-signed, hash-chained
    ledger entries (proof-ledger). Provenance is verifiable by
    anyone; scarcity claims are arithmetic, not marketing.

C5. NO CRYPTO ON STOREFRONT SURFACES. Ownership is recorded in
    the estate's own signed ledger (the CS2 pattern: the largest
    cosmetic economy in gaming, ~$6B, runs on a plain ledger —
    verified brief, 2026-11-22). An export-to-wallet bridge MAY
    be offered later, off-surface, only if players demand it.
    Rationale: Steam bans crypto builds outright (still in force,
    verified 2026-11-22); itch's public stance is hostile;
    portal builds cannot carry an external store at all.

C6. PLAYER DATA IS MINIMAL AND LOCAL-FIRST. The press does not
    surveil its readers. Accounts exist to carry entitlements
    and hauntings, nothing more.

======================================================================
3. THE CATALOGUE — WHAT THE PRESS PUBLISHES
======================================================================

3.1 ORGANELLES (the machinery is the message)

The game does not merely run on the estate's organelles; it
exhibits them, live, under load, in public:

  - organelle-host + wasm organelles execute game logic.
    (16 of 32 audited crates compile clean for wasm32-unknown-
    unknown TODAY; 5 need minor changes; audit signed 2026-11-22.)
  - Wreck's governor verifies every economic state transition.
    The positioning thesis — "don't merge agents, merge proven
    state transitions" — is, in game terms, the anti-cheat
    architecture. The game is the thesis's public proof.
  - The exchange routes NPC cognition via ref-model-call,
    exact-model bound, receipted.
  - proof-ledger signs items, issues, and results.
  - Noter's signed envelopes + version vectors are the
    federation protocol (Section 5).

Publication mechanism: the in-world manual. Every organelle that
powers a system is documented in a SupDox manual readable
in-world (the shopkeeper's ledger, the mechanic's handbook).
A developer who wants the machinery licenses the organelle
per-call through the exchange — the "organelles for shells"
offer made to Cloudflare 2026-11-22. The game is simultaneously
the product, the reference implementation, and the showroom.

3.2 JOURNALISM (the pages)

Journalism fails as files. It succeeds as places.

  - THE PAPER: an in-world newspaper — masthead: THE CUTE CITY
    RAG (decided 2026-11-22) — published on the issue cadence,
    readable at in-world locations. Real reporting
    from the principal's investigative work (the Lucidota /
    Krampus Express casework), rendered as the block's own news.
  - THE ZINE: the principal's first-person writing as collectible
    in-world artefacts — found, not fed. A zine in a sleeping
    spot is worth a thousand PDFs in a Drive folder.
  - THE LETTERS PAGE: the soapstone layer IS an letters page —
    player notes in constrained template form, moderated by
    design (templates cannot carry slurs the format doesn't
    contain), archived per issue.
  - THE NOTICEBOARD: casework and public-interest material as
    in-world mysteries and postings. Players stand in front of
    the evidence. That is the distribution print never had.
  - THE BOXES (decided 2026-11-22): newspaper boxes stand in
    the world, and ANYONE can publish an entire paper of their
    own — their masthead, their pages, their line — and stock
    it in the boxes. The RAG sits in the same row, first among
    equals, not behind a gate. The box row on the corner is
    the block's newsstand and app store in one: no permission,
    no editor, no prior review. Publishing is infrastructure.
  - THE WALLS (decided 2026-11-22): spray paint. Players paint
    the alleys, the entire buildings, the street itself —
    freeform, instant, zero-permission publishing on the city.
    A piece persists until it is buffed or painted over;
    longevity is reputation. The walls are the fastest press
    in the world and the oldest one there is.

  Publication doctrine for the open layers (boxes + walls):
  publish first, sign everything. Every paper and every piece
  carries its author's signature (C4) — anonymous by default,
  attributable on verified malice (federated mesh thesis).
  There is no central censor and no prior restraint; each
  block operator sets their own dials (buff rate, box policy)
  for their own block. The flagship's dials are the
  principal's. The RAG itself remains the principal's paper:
  others publish beside it, never inside it.

3.3 ADVOCACY (the argument)

The advocacy is not content placed in the game. The game is the
advocacy: a player who has waited for the real N19 at 3am,
exposed, in the rain the real sky sent, has learned something no
pamphlet teaches. Embodiment is the editorial line.

Concrete hooks, all diegetic:
  - Real harm-reduction and service information at its real
    locations in the twin, current because the twin is current.
  - Transit advocacy by affection: the game makes people love
    the NightBus by making it their lifeline.
  - The principal's street-level reporting (Section 3.2) carries
    the explicit argument; the world carries the implicit one.

Boundary: the game never lectures. It shows the block at 1:1 and
lets the block argue. (Principal's ethics and voice govern all
published text; voice pass precedes any issue, per standing
orders.)

3.4 THE REST OF THE BACKLIST ("da da da ta da", specified)

  - CUTE CITY TRICYCLES: pedicabs are playable work in-world;
    the real business is the fiction's economy made flesh, and
    the fiction is the business's best advertisement — diegetic
    both ways.
  - NOTER: the in-game notebook is Noter. Players dogfood the
    product as a game object; the manual ships in-world.
  - VANCAN: depot work as an in-world job loop (simulation only,
    per locked programme rules — no live payout semantics).
  - MANUALS (SupDox / Manual Forge): every system in the game
    has its manual in the world. The Manual Forge goal —
    no organelle ships without a world-class manual — is
    satisfied by the press as a side effect of publishing.
  - THE WEEKLY ECOSYSTEM PACKAGE becomes the Sunday edition:
    the estate's week, published to the world and to its
    existing recipients from the same source.

======================================================================
4. MECHANISM — HOW PUBLISHING INTO A WORLD WORKS
======================================================================

4.1 CONTENT AS GRAPH. All publishable content is data in the
    typed-traits graph (GeoJSON [lon, lat], ternary epistemic
    state, validity intervals). A story has a place, a time, and
    a provenance chain, or it is not published. Journalism with
    coordinates; advocacy with receipts.

4.2 ISSUES AS SIGNED RELEASES. An issue is a manifest of content
    entries, signed (pl wsign), appended to the press ledger.
    Clients verify before display. Federation nodes (Section 5)
    choose which issues to carry — carrying is endorsement,
    and endorsement is attributable.

4.3 THE WORLD AS PERIODICAL. Cadence: nightly edition (the live
    twin: real transit via GTFS-RT, real weather, real time),
    weekly issue (editorial content), seasonal arc (new blocks —
    Gastown, Commercial Drive — as paid episode expansions;
    the base block is free forever).

4.4 THE STORE. Itch is the storefront (donations + paid
    downloadable + priced files; browser builds cannot be sold
    on itch — verified 2026-11-22). In-game entitlements are
    our backend's, verified against itch purchase records via
    its server API; itch-sold entitlements redeem through the
    sub-products JWT flow where available (availability
    UNVERIFIED — confirm in dashboard before relying on it).
    The item store proper runs on our own rails; ownership is
    ledgered per C4/C5.

4.5 BACKEND SHAPE (from the verified briefs, 2026-11-22).
    Zone-sharded Durable Objects (one per block, 50–100
    concurrent players each, Hibernation API mandatory),
    WebSocket netcode at 10 Hz with client interpolation (no
    UDP exists on this platform — acceptable for the genre),
    haunting layer in D1 indexed by block + replay blobs in R2,
    reads on player events only — NEVER polled (the exchange's
    D1 death is the standing counterexample: ~5.3M rows/day of
    polling burn; the identical pattern is 0.6% of the Paid
    pool when event-driven). Estimated cost, ESTIMATED not
    measured: ~$210/mo at 1,000 sustained concurrent, ~$325/mo
    at realistic 10,000-peak patterns, on top of the $5 base.

======================================================================
5. FEDERATION — THE PRESS IS A NETWORK
======================================================================

A vanity press that only publishes its owner is a diary. The
mesh is what makes this a press:

  - Anyone may run a BLOCK: their own zone server, their own
    neighbourhood twin, their own rules — knobs and dials set
    by the operator, no presets imposed by the centre
    (standing doctrine).
  - Blocks interoperate through Noter's protocol: signed
    envelopes, version vectors, Merkle-resolved state. A
    player's identity, reputation, and items are signed
    receipts any block can verify and none can forge.
  - A human stands behind every operator (federated mesh
    thesis, 2026-11-18). Anonymous by default; accountability
    on verified malice.
  - Other operators publish their own catalogues into their
    blocks. The DTES block is the flagship imprint, not the
    only one. The press's long-term product is not the game;
    it is the network of worlds running the organelles.

======================================================================
6. ECONOMICS
======================================================================

Costs (measured/verified 2026-11-22): itch $0 (revenue share
set by us, default 10%, floor 0%); Cloudflare $5.38/mo at
current estate scale; backend growth costs track player-hours
at ~$0.00027 each (ESTIMATED from published rates).

Revenue, in order of expected arrival:
  1. itch donations / PWYW on the free browser edition.
  2. Paid downloadable + supporter pack (art, soundtrack,
     dev notes) as priced files.
  3. Cosmetics + convenience slots (Section 2, C2).
  4. Episode blocks (paid expansions).
  5. Organelle licensing per-call — the catalogue's B2B tail,
     and plausibly the largest line: the game is the demo
     that never closes.

The vanity-press arithmetic: the press's revenue funds the
catalogue's production; the catalogue is the game's content;
the game's attention is the press's distribution. Each side
pays the other. No advertiser, no editor, and no platform
takes a position in the editorial line, because none is
offered one.

Honest expectation (UNKNOWN, stated as such): year-one game
revenue in the hundreds-to-low-thousands is the realistic band
absent a press/portal breakout. The strategic return — a
permanent distribution channel for everything else the estate
makes — does not depend on the game being a hit. It depends
on the game being finished. See F1.

======================================================================
7. FAILURE MODES
======================================================================

F1. THE PRESS PRINTS NOTHING (highest probability, highest
    impact). The game is, in the principal's words, "so far
    off being done." Every section of this RFC is worthless
    until a finished single-player core ships. Mitigation:
    sequencing (Section 8) puts the SP core before every
    press feature; the press features are ordered so each
    is independently shippable and none blocks the core.

F2. BILLBOARD DRIFT. Revenue pressure erodes C1; the world
    fills with funnels and logins; itch quality guidelines
    (obtrusive third-party logins, store-funnel pages) risk
    de-indexing, and the audience — whose love is the entire
    asset — leaves. Mitigation: C1 is an invariant, reviewed
    per issue; login stays optional; the game is genuinely
    complete on itch with no account.

F3. PLATFORM CONCENTRATION. Itch is a storefront, not a home:
    the downloadable build + our own site are the durable
    copies; the backend is portable (the organelles are the
    backend; the shell is replaceable). Federation (Section 5)
    is the long-term exit from any single platform, including
    ours.

F4. CRYPTO SMELL. One headline — "DTES game is an NFT thing" —
    costs more than the entire web3 gaming audience contains.
    Mitigation: C5, enforced at the surface; the ledger is
    described as what it is (signed receipts), never marketed
    as a token.

F5. OPERATOR BURNOUT / SINGLE POINT OF FAILURE. The press is
    one person. Mitigation: the machinery is the estate's
    existing autonomous stack (eventd, exchange, factory);
    the issue cadence is weekly, not daily; federation lets
    other operators carry the network if the flagship rests.

F6. REAL-WORLD BLOWBACK. A 1:1 twin of a real, contested
    neighbourhood invites scrutiny the fiction can't absorb:
    residents' dignity, enforcement attention, org politics.
    Mitigation: the twin models streets and systems, not
    identifiable real people; NPCs are generated; editorial
    review per issue against the principal's ethics, which
    are short and load-bearing.

======================================================================
8. SEQUENCING
======================================================================

Phase 0 — THE BOOK EXISTS. Finished SP core, offline-complete,
  on itch as free browser + downloadable. No press features.
Phase 1 — FIRST ISSUE. Haunting layer live (bloodstains,
  template notes, ghosts); the Paper's first edition in-world;
  one zine artefact; organelle manuals in-world via SupDox;
  supporter pack on sale.
Phase 2 — THE STORE. Cosmetics + slots on our rails, ledgered;
  itch entitlement verification wired.
Phase 3 — SECOND BLOCK. First episode expansion; realtime
  zone play (Block Party events) if the audience demands it.
Phase 4 — THE NETWORK. Federation kit: another operator runs
  a block on the protocol. The press becomes a network.

Each phase ships or the next does not start. (Standing rule:
a phase boundary is not a stopping point while momentum
exists — but a phase is never reported done on a slice.)

======================================================================
9. DECISIONS AND OPEN QUESTIONS
======================================================================

DECIDED 2026-11-22 (principal):
  D1. THE IMPRINT is "skidZontheblock" — the name on the spine
      is the game's own name and storefront identity.
  D2. TIME IS PERSISTENT. The world runs at real Vancouver time;
      night hours are the dangerous shift. No compressed-night
      session mode in the flagship design.
  D3. THE NEWSPAPER'S MASTHEAD is THE CUTE CITY RAG.
  D4. PUBLISHING IS OPEN (Q3, decided 2026-11-22). Anyone may
      publish a full paper of their own into the newspaper
      boxes, and anyone may spray-paint the walls, buildings,
      and streets. Publish first, sign everything; no prior
      review, no central censor; block operators set their
      own dials. The RAG remains the principal's paper —
      others publish beside it, never inside it. (Full text:
      Section 3.2, THE BOXES / THE WALLS.)

No open questions remain in this RFC.

======================================================================
10. WHERE THE TRUTH LIVES
======================================================================

  - Wasm audit (signed): ~/workspace/wasm-audit/
    WASM32-AUDIT-2026-11-22.md — 16 clean / 5 minor / 11 blocked.
  - Platform briefs (itch, Cloudflare scale, web3): delivered
    in main chat 2026-11-22, sourced from official docs.
  - Cloudflare pricing: ~$5.38/mo estate total, verified
    against official pricing pages 2026-11-22.
  - The game: skidzontheblock.itch.io/skidz-on-the-block.
  - This RFC's signature: manifest at ~/workspace/proof-ledger/
    signatures/manifest.jsonl (pl wsign).

END OF RFC-001
