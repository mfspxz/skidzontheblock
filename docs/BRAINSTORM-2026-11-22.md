# BRAINSTORM — SKIDZ ON THE BLOCK
## The rude, gorgeous, dogfood-everything edition

Date: 2026-11-22 (night session, principal out buying groceries,
factory under orders to MAXIMIZE DEV).

Grounding: DESIGN-SPEC v1.0, RFC-001 (Vanity Press), Kimi
CONTRACTS / DECISIONS / STATUS-C, and the live estate as it
actually stands tonight: the TransLink repeater answering at
translink-repeater.cutecity.workers.dev, the exchange holding
656 capabilities across 14 providers, SupDox live with 5 manuals
and 456 sections, the proof-ledger signing chain, Noter's
envelope protocol, eventd watching the estate's doors.

Rules of this document: every idea names the estate machinery it
abuses. No "add multiplayer." No "procedural quests." If an idea
could be pasted into any other game's brainstorm, it was cut.
Costs: S = a lane-day or less, M = a work order, L = a phase.

======================================================================
A. THE TWIN IS NOT A MAP. IT IS A LIVE FEED WITH A GAME ON IT.
======================================================================

1. RIDE THE ACTUAL BUS (cost: M)
   Pitch: The repeater's /v1/vehicles positions drive the in-game
   buses 1:1 — the R5 you see at Main & Hastings is the R5 that is
   at Main & Hastings, interpolated off feed_ts/fetched_at/age_s.
   Why it blows minds: No game has ever let you miss your real bus
   in a fake city. Players will open the game to check transit
   instead of the transit app, and the game becomes infrastructure.
   Kimi's simulated 13-route roster (STATUS-C) becomes the offline
   fallback deck, labelled simulated, exactly as spec §2.5 demands.

2. THE N19 IS A CHARACTER (cost: S)
   Pitch: The NightBus gets a name, a face, and a RAG advice
   column — "Ask the N19" — and its real departures are the only
   guaranteed-safe crossings of the box between 03:00 and 05:00.
   Why: Spec §3.5 makes the night lethal; §2.5 makes the N19 the
   lifeline. Personifying it turns a schedule into the game's
   most beloved NPC without inventing a single fictional fact —
   the bus really does come, and that reliability is the romance.

3. SERVICE ALERTS AS WEATHER (cost: S)
   Pitch: /v1/alerts renders as in-world events: a stalled
   SkyTrain floods its station zone with stranded, furious,
   cash-carrying NPC commuters; a detour reroutes bus traffic
   and the corner economy notices within minutes.
   Why: Real operational chaos becomes content nobody had to
   write. TransLink's worst day is our best content drop, and
   it arrives signed by reality, on event, never polled (§6.6).

4. THE FARE INSPECTOR IS A BOSS (cost: M)
   Pitch: Ride without a fare and LAW pressure accrues per zone;
   at threshold, a fare-inspector phantom spawns on your train
   car and walks the aisle. Pay, run, or get written up in the
   RAG's police blotter (see #21).
   Why: It makes the SkyTrain — the game's only fast travel —
   a risk/reward system instead of a teleport, using the one
   enforcement interaction every Vancouver rider actually fears.

5. RAIN CHECK, LITERALLY (cost: S)
   Pitch: Open-Meteo precipitation probability drives a visible
   sky; NPCs under awnings cluster exactly where the real rain
   is, and the merch block's tarp economy reprices in real time.
   Why: Spec §3.5 says rain is survival, not visual. When the
   real sky over Vancouver opens, every player in the world gets
   wet at once — a shared weather event no server had to invent.

6. THE SUN IS THE SAVE POINT (cost: S)
   Pitch: Dawn (real sunrise, America/Vancouver) triggers the
   block settling its books (§6.7): offline envelopes resolve,
   stains get indexed, the buff crew rolls out. A chime — the
   SeaBus horn — sounds in every client at the real moment.
   Why: It synchronises the whole player base to one real,
   daily, un-gameable heartbeat. Vampire Survivors curve (§3.5)
   breaks at a dawn that is astronomically true.

======================================================================
B. THE PRESS PRINTS. THE WALLS TALK BACK.
======================================================================

7. THE BUFF CREW HAS A UNION (cost: M)
   Pitch: The dawn buff crew (§9.2) are named NPCs with a grievance
   arc: buff enough pieces and their foreman starts leaving
   template notes rating what they destroyed — "SORRY / IT WAS /
   BEAUTIFUL" — and one of them secretly paints.
   Why: The spec calls them the saddest job in the game. Giving
   the erasers interiority makes every wall a story with two
   authors, and painting over becomes a dialogue, not a deletion.

8. GOING OVER SOMEONE IS A DECLARATION (cost: S)
   Pitch: Covering a piece (§5.4) auto-generates a letters-page
   entry in the covered author's notebook, and the block's
   template-note grammar gains a beef thread both authors'
   ghosts re-enact at the wall at night.
   Why: Graffiti beef is the oldest social network on earth.
   The spec already notifies the covered author — staging their
   ghosts arguing in pantomime at 3am turns a notification into
   theatre, and theatre into the haunting layer's best content.

9. THE RAG PRINTS THE GOVERNOR'S RECEIPTS (cost: M)
   Pitch: A weekly RAG column, "THE BOOKS," publishes real
   aggregate governor stats: total cash verified, digs resolved,
   promotions granted, rejections by reason — all from the
   receipt chain (§6.3), all true, none invented.
   Why: The anti-cheat system becomes journalism. Players audit
   the economy they live in; cheaters are refuted by arithmetic
   in a newspaper they can hold. No game publishes its own
   enforcement ledger as content. Ours is already written —
   it's the receipts.

10. OBITUARIES (cost: S)
    Pitch: Every permadeath (§3.7) earns two lines in the next
    RAG issue: name, tier, cause, corner. T4 deaths get a column.
    The dead can read their own obituary as a ghost.
    Why: RotMG pays death with persistent fame; we pay it with
    print. An obituary is the cheapest content in the game to
    produce and the only one players will screenshot and send
    to their friends with "that's me, I died stupid."

11. CLASSIFIEDS THAT WORK (cost: M)
    Pitch: The RAG classifieds are functional: players post
    locker-item gift offers, paper subscriptions, and paint
    commissions as signed classified entries; responding is a
    ledger operation (§6.4), not a chat message.
    Why: It's a player economy with a typeset face and zero
    storefront UI — C1-compliant commerce that reads as
    newspaper. The classifieds page becomes the real market,
    and markets are content that writes itself daily.

12. THE LETTERS PAGE ARGUES WITH THE SPEC (cost: S)
    Pitch: Template notes (§4.3) gain a letters desk at the RAG
    office: the week's highest-rated notes are typeset into the
    issue verbatim (templates only — moderation by construction
    holds), with the editor's one-line rebuttals.
    Why: It closes the loop between the soapstone layer and the
    paper, makes note-rating matter beyond a rep trickle, and
    gives the RAG an editor persona problem (spec O4) a
    hilarious pressure valve: the desk is staffed by whoever
    argues best in fragments.

13. STAIN CINEMA NIGHTS (cost: M)
    Pitch: One corner (Pigeon Park triangle, per Kimi's map
    contracts) runs a nightly projection: the day's most-viewed
    bloodstain replays (§4.1) play on a building face to whoever
    stands there. View counts decide; viewed stains persist.
    Why: The spec's rule "the block remembers what the block
    watches" becomes a literal public screening. Death replay
    as civic cinema is Dark Souls by way of community TV, and
    it manufactures a nightly gathering spot with zero scripting.

14. YOUR PAPER, YOUR FONT OF LIES (cost: S)
    Pitch: Player papers (§5.1) choose from masthead typefaces
    earned by tier; a T0 paper is set in the ugly default and
    everyone can tell. Typesetting is cosmetic — C2-clean.
    Why: It makes status visible in the press layer itself.
    A gorgeous masthead in the box row (§5.3) is a flex no
    stats screen can match, and it costs us a font atlas.

======================================================================
C. THE HAUNTING GETS RUDE
======================================================================

15. DREAM STAIN ROASTS (cost: S)
    Pitch: A dream stain (§4.2) replay of you getting dug ends
    with the digger's ghost doing their actual input-log victory
    lap — including if they walked into a bus afterwards.
    Why: The replay is already sealed input data; playing it
    whole, unedited, including the digger's immediate karmic
    death by R5 (24 damage, STATUS-C tuning), is comedy the
    simulation writes and no writer could top.

16. GOLDEN GHOST, FILTHY GHOST (cost: S)
    Pitch: Phantom skins (§7.1) include the golden bloodstain —
    and a free default tier of skins assigned by how you died:
    bus ghosts are flat, rain ghosts drip, dug ghosts clutch
    their pockets forever.
    Why: The shop window is the haunting (§7.3); making the
    free skins this funny sells the paid ones by contrast and
    turns every death into characterisation. Cause-of-death is
    already in the stain record — this is rendering, not systems.

17. THE PIGEON IS A SAVE FILE (cost: M)
    Pitch: The cosmetic pigeon (§7.1) "judges you silently" —
    upgrade: it also remembers. It follows your NEXT character
    too, and at your own bloodstain it stops, looks, and does
    one slow blink. It has seen you die before. It will again.
    Why: One animal carrying cross-life continuity is the
    cheapest gut-punch in the game and the mascot the press
    deserves. The pigeon is also, diegetically, the only
    entity on the block with a complete memory — like the ledger.

18. NOTES CAN LIE (cost: S)
    Pitch: Template grammar gains "CHEST / AHEAD" energy for
    the DTES: "SAFE / SLEEP / AHEAD" pointing at a doorway that
    is absolutely not safe. Ratings split: helpful vs funny,
    and funny pays the same rep trickle.
    Why: Souls notes are beloved because the format permits
    treachery inside politeness. Our templates constrain abuse
    (§4.3) but nothing in them requires honesty — and a lying
    note at a real corner of a real twin is funnier than any
    fictional dungeon because the player can go stand there.

19. SLEEPERS GET TUCKED IN (cost: S)
    Pitch: A waking player can leave a sleeping stranger a
    template note and one food item — or dig them (§3.6). Both
    acts are receipted; the ratio follows the SLEEPER's account
    as their "block karma" ghost aura colour.
    Why: It makes the invasion mechanic (§4.4) a moral instrument
    with a public readout. The block will sort itself into
    tuckers and diggers within a week, and the RAG will print
    the league table (see #9), and it will start fights.

20. YOUR OWN GHOST IS A STRANGER (cost: M)
    Pitch: After death, your previous character's ghost keeps
    its last routine for one real week — same corner, same
    hustle — as an ambient resident. New characters can take
    jobs from their own corpse's habits.
    Why: "New character, same block, same hauntings — including
    your own" (§3.7) made literal and economic. Grief as a
    quest-giver. Nothing in the genre does this; the replay
    infrastructure already exists.

======================================================================
D. THE ECONOMY RUNS ON REAL SOFTWARE (DOGFOOD OR DIE)
======================================================================

21. THE POLICE BLOTTER IS GENERATED FROM RECEIPTS (cost: M)
    Pitch: LAW faction events (digs, witnessed painting, fare
    busts) that produced governor receipts auto-draft blotter
    items; the RAG desk (one exchange call, exact-model bound)
    typesets them in deadpan cop-report register.
    Why: Every line is provably true and reads like parody —
    the receipts ARE the comedy. It's also a live demo of
    ref-model-call doing editorial work under a token budget
    (§6.5), with scripted fallback when the exchange is down.

22. NPCs WITH A TOKEN BUDGET AND A GRUDGE (cost: L)
    Pitch: The four faction figures (§9.2) think via the
    exchange's 656 capabilities with per-NPC budget dials;
    when a figure's budget runs dry mid-argument they visibly
    dumb down to scripted lines and complain about "the wires
    being down again."
    Why: It's the exchange's real D1-death lesson (§6.5) turned
    into character: cognition degrades, the world notices, the
    NPC resents it. No other game ships its infrastructure's
    failure modes as personality. Ours has receipts for them.

23. THE SHOPKEEPER'S LEDGER IS THE ACTUAL LEDGER (cost: M)
    Pitch: The trike-shop keeper's in-world ledger book (§5.6
    manual placement) opens the player's real ownership ledger
    (§6.4) — every entry verifiable, exportable, hash-chained.
    Ask the keeper "am I broke" and he reads your receipts.
    Why: Proof-ledger stops being backend trivia and becomes a
    physical object a beloved NPC judges you from. It's also
    the support tool: any dispute, the book settles it, in-fiction.

24. SUPDOX MANUALS AS DUNGEON LOOT (cost: S)
    Pitch: The five live SupDox manuals (456 sections) are
    placed per §5.6 — but the eventd manual is kept behind the
    boiler-room door of a building that only opens when eventd's
    real heartbeat stutters, and reading it in-world pings the
    real eventd to say so.
    Why: Manual Forge doctrine says no organelle ships without
    its manual in-world; making one manual a tiny ARG about the
    estate's actual uptime turns documentation into treasure.
    eventd is already watching; let it watch the game back.

25. THE DEPOT JOB IS VANCAN, THE SIM IS HONEST (cost: M)
    Pitch: The VanCan depot loop (RFC §3.4, simulation only,
    locked rules — 69/21/10 split, depot-count payout, review
    over 20% rejects) runs on the actual VanCan payout function,
    imported, not re-implemented. The in-game receipt shows the
    same math a real depot run would.
    Why: Dogfooding with the safety rules intact: the game
    becomes the training simulator for the real business, and
    any payout bug found by a player at 2am is a bug found in
    production code — caught in the sim, where it belongs.

26. TRIKE SHIFTS RUN THE REAL ROUTER (cost: L)
    Pitch: Cute City Tricycles shift routing in-game uses the
    estate's own pedicab router (Dijkstra, grade multipliers,
    battery model — the verified Tricycle GIS code) over the
    compiled world graph; shift pay scales with routed distance
    and elevation the real model computes.
    Why: A player who masters trike shifts has literally learned
    the real dispatch tool. The game is the business's onboarding,
    and the router gets thousands of hours of adversarial testing
    from people trying to break it for fake money.

27. THE GOVERNOR HAS A FACE (cost: M)
    Pitch: Status promotions (§3.2) are granted in a little
    ceremony at the Carnegie desk: the clerk stamps your paper,
    and the stamp animation is the actual receipt hash rendering
    character by character. Screenshot it; verify it anywhere.
    Why: "Governor-verified" is invisible plumbing until you
    give it a stamp, a sound, and a queue of hopefuls. Every
    promotion screenshot becomes an ad for the thesis: don't
    merge agents, merge proven state transitions.

28. CHEATERS GET A PARADE (cost: S)
    Pitch: A governor-rejected transition doesn't just fail —
    the claimant's ghost is publicly replayed attempting it,
    in a special stain colour, in the zone where it happened,
    for a day. The RAG prints the count, never the exploit.
    Why: §10.3 says a rejection spike is an attack or a bug;
    either way it's content. Public, signed, replayable shame
    is better anti-cheat theatre than a ban wave, and it costs
    one stain flag.

29. OFFLINE CASH IS A PROMISSORY NOTE WITH YOUR FACE ON IT (cost: S)
    Pitch: Provisional offline earnings (§6.7) render in the
    wallet as hand-written IOU chits; at dawn settlement they
    either stamp PAID or burn in the wallet animation if the
    governor rejects them.
    Why: "The block settles its books" is already the fiction;
    making provisional money visually distinct teaches the
    trust model without a tutorial, and watching a forged chit
    burn is the best five seconds in the economy.

30. THE EXCHANGE IS A PLACE (cost: M)
    Pitch: One unmarked door in the Core is the exchange made
    diegetic: inside, a switchboard of named operators (the 14
    providers, as clerks with house personalities) route the
    neighbourhood's thoughts. Players can watch live request
    traffic as ticker tape — model names, latencies, fallbacks.
    Why: The estate's strangest asset — 656 capabilities behind
    one door — becomes a location you can stand in. Developers
    who visit will understand the B2B pitch (RFC §3.1) in ninety
    seconds, standing in the rain, in a game. That's the showroom.

======================================================================
E. RUDE, FUNNY, AND TRUE (writing & events)
======================================================================

31. THE HASTINGS FROGGER IS CANON (cost: S)
    Pitch: STATUS-C tuned the buses to kill (24 damage, 1.25 s
    cooldown) and proved a dodge run is survivable. Name it:
    a RAG standing challenge — cross Hastings at rush hour
    untouched, receipted, leaderboard by tier.
    Why: Kimi's lane accidentally built the game's first sport.
    Formalising it costs a sign-up board and honours the jam
    build's meanest tuning decision instead of sanding it off.

32. CLARK STREET IS STILL THE BOSS WALL (cost: M)
    Pitch: Kimi's contracts name Clark the boss wall; make it
    true in the twin: the east edge is where the weather turns,
    the dealers thin out, and a single T4-gated encounter — the
    Clark Street Regular, who has never left and never will —
    offers the game's hardest honest job.
    Why: Legacy jam geography becomes twin mythology. The box's
    edge (§2.1 stops at Commercial) needs a folk reason, and
    "the wall" gives the map a legend players repeat to newbies.

33. EXPO LINE, TWO STATIONS, NO APOLOGIES (cost: S)
    Pitch: Keep Kimi's two-station Expo hop (Stadium–Chinatown
    ↔ Main Street–Science World) as the poor relation of the
    full GTFS-RT SkyTrain: the in-world signage calls it "the
    training SkyTrain," and the RAG runs letters about it forever.
    Why: The spec's SkyTrain is real-time and glorious; the jam
    build's two-stop toy is charming and already verified
    (STATUS-C). Shipping both — toy offline, real online — is
    the C3 print-run doctrine with a punchline built in.

34. SEABUS HORN AS A WEAPON OF MASS EMOTION (cost: S)
    Pitch: The SeaBus horn (§9.4) sounds at real departures,
    audible across the waterfront zones, and every NPC on the
    pier stops for exactly one second. Players will too.
    Why: One real sound on a real schedule synchronising every
    character's behaviour is the cheapest "this world is alive"
    trick in the document, and it teaches the twin's clock
    through the spine, not the HUD.

35. THE 4AM CHOIR (cost: M)
    Pitch: At the hazard peak (03:00–04:00, §3.5), the block's
    ambient audio layers every distant sound the estate has
    sampled — sirens, horns, gulls arriving early — into a
    rising dread mix that cuts to silence at the first N19.
    Why: Vampire Survivors escalation is usually numbers; ours
    is a soundscape keyed to the real clock. Players will
    describe 4am in this game the way they describe weather
    they survived.

36. RAIN ON A HOT TIN ROOF ECONOMY (cost: S)
    Pitch: When real rain is heavy, doorway sleep spots (§3.6)
    under metal awnings get a "tin roof" quality flag: worse
    rest, but the sound draws a small crowd of ghosts who just
    stand and listen.
    Why: It takes the survival system's driest stat and makes
    it the most atmospheric spot on the block. Ghosts attending
    a sound is the haunting layer doing poetry instead of horror.

37. THE NOTICEBOARD MYSTERIES ARE REAL CASES (cost: L)
    Pitch: RFC §3.2's noticeboard carries the estate's actual
    investigative casework as in-world postings — redacted to
    the principal's ethics, placed at the real locations, with
    evidence players can stand in front of and a RAG follow-up
    when a case moves in the real world.
    Why: This is the vanity press's whole thesis at maximum
    strength: journalism with coordinates (§4.1). A case update
    in reality is a content patch nobody else on earth can ship.

38. A ZINE IN A SLEEPING SPOT (cost: S)
    Pitch: Exactly one copy of the launch zine (§5.7) spawns
    per night in a random doorway sleep spot in the Core. Who
    sleeps there reads it in the dream (dream-stain channel,
    inverted: a gift instead of a robbery).
    Why: RFC §3.2: "a zine in a sleeping spot is worth a
    thousand PDFs." Scarcity by placement, not token (C4/C5
    clean), and it makes the worst sleep spots on the block
    worth gambling on.

======================================================================
F. GORGEOUS (art, light, motion)
======================================================================

39. THE TWIN'S NIGHT IS THE LIGHTING MODEL (cost: M)
    Pitch: §9.4 already locks it — now push: streetlight pools
    from real OSM lamp positions in the compiled world data,
    neon bleed in Chinatown keyed to which businesses the graph
    says are open at this real hour, SkyTrain viaduct shadows
    moving on the trains' real schedule.
    Why: Beauty that is also data. A screenshot of this game
    at 23:40 shows the city's actual lit shape that night;
    no art director can fake it and no two nights match.

40. GHOSTS GET THE GOOD LIGHT (cost: S)
    Pitch: Ghosts and stains render unlit — full-bright against
    the dark twin — so the haunting layer reads at a glance
    across a rainy street, and a crowded corner at 3am glows
    with the accumulated dead.
    Why: One rendering rule turns the scariest system into the
    prettiest screenshot in the game, and it sells phantom
    skins (§7.1) every time it rains.

41. PAINT DRIPS IN REAL WEATHER (cost: S)
    Pitch: Fresh pieces (§5.4) run: stroke rendering applies a
    drip pass scaled by live precipitation — paint laid in a
    storm streaks, and the streaked version is what's signed.
    Why: The medium is strokes, not files; letting real weather
    co-author the strokes makes every rainy-night piece
    unreproducible and the buff crew's job sadder (see #7).

42. THE BOX ROW AT DAWN (cost: S)
    Pitch: One scripted camera moment, once per real day: if
    you're standing at a flagship box row (§5.3) at delivery,
    the RAG lands with a thunk, the row re-sorts, and for one
    frame every masthead on the block is visible at once.
    Why: It's the press's money shot — the whole catalogue in
    one image — and it costs a trigger, a sort, and a sound.

======================================================================
G. FEDERATION, MESH, AND THE CRYPTO THAT ISN'T
======================================================================

43. VISITING A FEDERATED BLOCK CHANGES YOUR ACCENT (cost: M)
    Pitch: Travel to another operator's block (§8.2) and your
    template-note grammar gains that block's local phrase
    parts; your home block reads your notes as faintly foreign
    until you've been back a week.
    Why: Federation (§5 RFC) needs a felt difference, not just
    a protocol. Dialect as souvenir makes the mesh legible to
    players who will never read a spec, and gives operators a
    cultural export dial that isn't a preset.

44. YOUR LOCKER HAS A PASSPORT (cost: M)
    Pitch: Locker contents travelling under Noter envelopes
    (§8.2) render in the notebook as a passport page: every
    block the item has entered, stamped, signed, Merkle-verified.
    A well-travelled jacket is visibly well-travelled.
    Why: Provenance as visible wear. It's C4 you can show a
    friend, and it makes the ownership ledger's exportability
    (§6.4) a feature players fondle instead of a spec line.

45. DEFEFEDERATION IS A WEATHER EVENT (cost: S)
    Pitch: When a block defederates (§8.3), its travelling
    ghosts stop arriving over one real day — the wind drops,
    the corner feels emptier, the RAG prints a one-line notice
    with no editorialising.
    Why: A protocol act with an atmospheric consequence teaches
    the mesh's politics through absence. Also the saddest patch
    note we will ever ship, and players will feel it.

46. THE EXPORT BRIDGE IS A FERRY (cost: L)
    Pitch: If the wallet-export bridge (C5, off-surface, only
    if players demand it) ever ships, it ships as a literal
    ferry: an unmarked sailing from the waterfront that takes
    your signed item receipt out of the world and gives you a
    paper ticket stub in the notebook. One way. No return desk.
    Why: It keeps crypto physically and narratively OUTSIDE the
    storefront and the city — you have to leave the block to
    touch it — while honouring the receipt's portability.
    The stub stays in Noter forever, judging you like the pigeon.

47. BLOCK ZERO PRINTS ITS DIALS (cost: S)
    Pitch: The flagship's operator dials (§8.1) are posted,
    in-world, on the RAG office door — buff rate, hazard curve,
    box policy — updated whenever the principal changes them,
    signed each time.
    Why: "No presets, operator-set dials" is doctrine nobody
    can see. Nailing the actual configuration to a door is
    governance as set dressing, and it's the federation kit's
    best documentation: this is what running a block looks like.

======================================================================
H. ONE MORE THING (the tech-demo kill shot)
======================================================================

48. THE CREDITS ARE A WALKABLE HALLWAY (cost: M)
    Pitch: The credits render as a Gastown alley whose walls
    carry every contributor, every organelle with its manifest
    hash, every data source with its licence (ODbL included,
    §U-001 provenance), and at the end, a door back to Main &
    Hastings. Walking it takes four minutes. The pigeon waits
    at the door.
    Why: Every claim this game makes — signed, sourced,
    dogfooded, 1:1 — is checkable in one walk, inside the work
    itself. It's the tech demo's thesis carved into the world:
    we don't merge agents, we merge proven state transitions,
    and here are the receipts, on the walls, where the press
    has always printed them.

======================================================================
PROPOSED FACTORY UNITS (for FACTORY-QUEUE.md, U-008+)
======================================================================

- U-008 LIVE VEHICLE LAYER (brainstorm #1, spec §2.5)
  Client polls nothing: repeater KV snapshot fetched on zone
  enter + player-event refresh; vehicles interpolated from
  feed_ts/age_s; Kimi simulated roster (STATUS-C deck) as the
  labelled offline fallback when endpoints return 503.
  Acceptance: in-game bus positions match repeater JSON within
  one block on 10 sampled vehicles; offline mode shows the
  SIMULATED label. Deps: U-002b, U-003. Status: QUEUED.

- U-009 DAWN SETTLEMENT RITE (brainstorm #6, #29; spec §6.7)
  Sunrise trigger (America/Vancouver) resolves queued offline
  envelopes under the governor; wallet IOU chits stamp PAID or
  burn; SeaBus horn chime in all clients in waterfront zones.
  Acceptance: forged-chit fixture rejected + burned in a
  headless run; settlement receipt chain verifies.
  Deps: U-006+ shell work. Status: QUEUED.

- U-010 THE BOOKS — GOVERNOR STATS COLUMN (brainstorm #9, #21)
  Weekly job aggregates governor receipts (cash verified, digs,
  promotions, rejections by reason) into a RAG column draft +
  blotter items; exchange typesetting call with scripted
  fallback; principal voice pass before publish (standing order).
  Acceptance: every number in a sample column traces to receipt
  IDs; zero invented figures. Deps: governor receipts live.
  Status: QUEUED.

- U-011 BUFF CREW PASS (brainstorm #7, #41)
  Named buff-crew NPCs on the dawn route; buff events write
  template-note ratings on destroyed pieces; rain-drip stroke
  pass for pieces signed during precipitation.
  Acceptance: a buffed piece leaves the crew's note in the
  author's notebook; drip rendering differs rain vs dry on the
  same stroke fixture. Deps: U-006 (walls), weather feed.
  Status: QUEUED.

- U-012 STAIN CINEMA (brainstorm #13, #15, #16)
  Pigeon Park nightly projection of the day's most-viewed
  stains; cause-of-death ghost skinning (flat bus ghosts,
  dripping rain ghosts); dream-stain replays play the digger's
  full input log including their own subsequent death.
  Acceptance: view counts order the programme; a fixture stain
  with bus-death suffix replays end-to-end. Deps: haunting
  index (D1) + replay blobs (R2). Status: QUEUED.

- U-013 THE EXCHANGE, DIEGETIC (brainstorm #30, #22)
  Switchboard location in the Core: 14 provider clerks, live
  ticker of model names/latency/fallback from real exchange
  traffic; faction figures' cognition budgets wired to the
  same dials the clerks announce.
  Acceptance: ticker entries match exchange receipts for the
  same window; budget-exhausted NPC falls back + complains
  in-fiction. Deps: ref-model-call wasm path. Status: QUEUED.

- U-014 DEPOT SIM ON REAL VANCAN MATH (brainstorm #25)
  Import the verified VanCan payout function (69/21/10,
  depot-count, >20% reject review) into the depot job loop;
  in-game receipt renders the production math verbatim.
  Acceptance: the programme's locked test vectors
  (1000¢→690/210/100; 333¢→229/69/35; 600¢→414/126/60;
  10000¢→6900/2100/1000) pass against the imported function
  in the game build. Deps: U-002b. Status: QUEUED.

- U-015 CREDITS ALLEY + DIALS DOOR (brainstorm #47, #48)
  Walkable credits alley (contributors, organelle manifest
  hashes, data licences incl. ODbL) + flagship dials posted
  signed on the RAG office door, re-signed on every change.
  Acceptance: every hash on the wall verifies against the
  proof-ledger manifest; dial change produces a new signed
  posting within one in-game hour. Deps: U-003 surfaces.
  Status: QUEUED.

END OF BRAINSTORM — 48 ideas, 8 proposed units.
The press prints what the factory builds. Build the rude parts
first; gorgeous is a rendering rule away; funny is already in
the receipts.
