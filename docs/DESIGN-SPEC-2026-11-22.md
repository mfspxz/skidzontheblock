SKIDZ ON THE BLOCK — DESIGN SPECIFICATION v1.0
Imprint: skidZontheblock · Companion: RFC-001 (Vanity Press)

Date:      2026-11-22
Status:    COMPLETE SPEC — development plan and work orders
           derive from this document (DEV-PLAN-WORK-ORDERS).
Authors:   Zachary Cameron (principal, all canon decisions),
           Lucidota (specification).
Rule:      where this spec and RFC-001 disagree, RFC-001's
           invariants (C1–C6) win. Where this spec is silent,
           the question is OPEN, not assumed.

======================================================================
1. THE GAME IN ONE PARAGRAPH
======================================================================

A 16-bit top-down survival game set in a 1:1 digital twin of
Vancouver's Downtown Eastside and downtown core, running at real
Vancouver time, forever. You are broke on the block. You hustle —
trike shifts, depot runs, errands, dealing, painting, papers —
you manage hunger, cold, exhaustion, and faction respect, you
climb the status ladder, and when you sleep, the world keeps
moving and other players can dig you. Death is permanent for the
character; reputation, outfits, and your locker survive on your
account. The city is haunted by every death ever died in it.
The city is also a press: newspapers in the boxes, paint on the
walls, manuals in the shops — anyone can publish.

Design pillars (the mashup, principal's frame 2026-11-22):
  DARK SOULS ........ multiplayer as haunting: bloodstains,
                      ghost replays, template notes, sleep
                      vulnerability.
  GTA 2 ............. top-down city, faction respect system.
  REALM OF THE MAD GOD  permadeath that still pays: persistent
                      rep/fame and a vault (locker) survive death.
  VAMPIRE SURVIVORS . nightly escalation: hazard pressure builds
                      to a 4am peak and breaks at dawn.

======================================================================
2. THE WORLD
======================================================================

2.1 BOUNDS (locked). West: Stanley Park edge. East: Commercial
    Drive at Hastings. South: 2nd Ave / Main St, including the
    new St. Paul's Hospital site on the False Creek Flats.
    North: the waterfront. Water crossings inside the box:
    Lions Gate, Burrard, Granville, Cambie bridges (the complete
    set; Second Narrows is east of the box and excluded).

2.2 SCALE (locked). 1:1. City block ≈ 100 m. Articulated bus
    18 m. Character 1.8 m. Speeds are real speeds scaled by the
    movement model (§3.4). Nothing is "game-sized"; the map's
    authority is the street itself.

2.3 DATA. Street/building geometry from OpenStreetMap vectors
    for the box (a few MB), compiled offline into tile data by
    the world pipeline (WO-001). Every publishable or playable
    location is an entity in the typed-traits graph: GeoJSON
    [lon, lat], height as a property, ternary epistemic state,
    validity intervals. No invented coordinates, ever.

2.4 ZONES. The box is divided into block-zones aligned to city
    blocks (~200). A zone is the unit of: realtime sharding
    (one Durable Object per zone, Phase 3), haunting storage,
    graffiti persistence, and operator control under federation.
    Named districts (flavour + faction geography, not mechanics
    boundaries): the Core (Main & Hastings / Pigeon Park),
    Chinatown, Gastown, the West End, False Creek Flats,
    Commercial Drive strip, the waterfront stations.

2.5 THE TWIN FEEDS (all real, all live):
    - TRANSIT: TransLink GTFS-RT via the estate's repeater
      Worker (translink-repeater.cutecity.workers.dev — BUILT
      2026-11-22; endpoints /v1/vehicles, /v1/trips, /v1/alerts;
      KV snapshots, 5 s refresh floor, feed timestamps on every
      response for client interpolation). Buses, SkyTrain
      (Expo/Millennium/Canada lines as their own routes), and
      SeaBus all arrive on the one vehicle-positions feed.
      Vehicles are RIDEABLE: wait at a real stop, board on the
      real departure, ride stop to stop. The N19 NightBus's real
      schedule defines the safe-movement windows at night.
      Blocker: TRANSLINK_API_KEY secret is the principal's
      dashboard step; until set, endpoints return 503 by design
      and the game runs on the bundled schedule simulation.
    - CLOCK: the world clock IS America/Vancouver time. No
      accelerated time in the flagship (RFC D2).
    - WEATHER: real Vancouver conditions (Open-Meteo, no key;
      Environment Canada as fallback). Rain is a survival
      mechanic (§3.5), not a visual.

======================================================================
3. THE CHARACTER AND THE NIGHT
======================================================================

3.1 THE RUN IS A LIFE. An account holds: reputation (persistent),
    outfits and cosmetics (persistent), locker contents
    (persistent, §3.7), papers published, paint history.
    A CHARACTER is mortal: cash on hand, inventory, faction
    respect, status tier, and life itself end at death.

3.2 STATUS LADDER (the spine — from the A Day At School RPG
    research: evolve into better status at explicit thresholds).
      T0 GREEN        — nobody. Starting jobs: errands, depot.
      T1 KNOWN        — faces recognise you. Unlocks: trike
                        shifts, paper routes.
      T2 CONNECTED    — unlocks: dealing, commissions (paint),
                        better sleep spots.
      T3 RESPECTED    — unlocks: faction audiences, crew jobs,
                        box distribution priority for your paper.
      T4 BLOCK ROYALTY — the block knows your name; your ghost
                        is golden; your paper leads the box row.
    Promotion is a governor-verified transition (§6.3): rep
    threshold + faction condition + cash-handled total, all
    three, checked from receipts — never from client claims.
    Threshold values are DIALS (operator-set), shipped values
    in the launch config, tunable without code.

3.3 FACTIONS AND RESPECT (GTA 2 model). Four factions:
    DEALERS, OUTREACH, SECURITY, LAW. Each character has a
    respect meter per faction (−100..+100). Actions move two
    meters in opposite directions (dealing: DEALERS +, LAW −;
    outreach work: OUTREACH +, DEALERS −; etc.). Respect gates
    jobs, prices, sleep spots, and danger: LAW attention is a
    meter-driven patrol pressure, not a wanted-star script.
    RESIDENTS are not a faction; they are the block's ambient
    population and the audience for everything.

3.4 MOVEMENT AND TIME. Walk 5 km/h, hustle 9 km/h (stamina),
    bike/trike per vehicle model. In a persistent 1:1 world,
    crossing the box on foot is ~25 real minutes — transit is
    therefore a core system, not a garnish (§2.5). Fast travel
    does not exist. The SkyTrain is the fast travel, and it
    runs on TransLink's clock, not yours.

3.5 SURVIVAL PRESSURES. Hunger (food costs money; the day
    resets nothing), Cold/Wet (real weather; dry sleep restores,
    wet sleep degrades), Exhaustion (§3.6), and the Night
    Presses In: hazard pressure (patrols, desperation events,
    weather fronts, hostile encounters) scales from 22:00,
    peaks 03:00–04:00, breaks at 07:00 (Vampire Survivors
    curve, mapped onto the real night). Daylight is the safe
    economy: services open, the RAG is delivered, trike shifts
    run, boxes are stocked.

3.6 SLEEP AND BEING DUG (the Souls mechanic, persistent form).
    A character must sleep. When the player logs off — or
    collapses from exhaustion — the character sleeps WHERE
    THEY LIE (or at their chosen sleep spot if set). The body
    remains in the world, visible, for the sleep duration.
    Sleepers can be DUG: robbed of 10–90% of cash on hand
    (jam-build range, retained), never of locker contents,
    never of rep. Sleep spot quality is the defence stat:
    open street (worst) < doorway < squat < shelter bed <
    couch (faction favour) < locker room / trike cab (best).
    A dug sleeper leaves a DREAM STAIN (§4.2) the owner can
    touch to watch who did it. Sleep is also the save: a
    character who sleeps safely banks the day's cash-handled
    toward status (§3.2).

3.7 DEATH AND THE LOCKER (RotMG model). Death is permanent:
    the character, their cash, carried inventory, and faction
    respect die. The account keeps: reputation (reduced by a
    death tithe, dial), all cosmetics, and the LOCKER — a
    small vault (base 4 slots; more are a shop convenience,
    §7) whose contents survive. The death writes a bloodstain
    (§4.1) and a ghost (§4.2) into the world permanently.
    New character, same block, same hauntings — including
    your own.

======================================================================
4. THE HAUNTING LAYER (Dark Souls systems, specified)
======================================================================

4.1 BLOODSTAINS. On death, a stain is written at the location:
    { zone, position, timestamp, replay_ref }. Touching a
    stain plays the dead character's last 30 seconds. Replays
    are stored as compact input logs + world seed (not video),
    sealed with ref-hash-seal; blobs in R2, index in D1 by
    zone. Storage is capped per zone by dial; oldest unviewed
    stains fade first — viewed stains persist (the block
    remembers what the block watches).

4.2 GHOSTS AND DREAM STAINS. Ghosts are translucent replays of
    other players' recent minutes, sampled per zone, playing
    on loop offsets — you are never alone on the block, and
    nobody's ghost can touch you. Dream stains (§3.6) replay
    a digging. Outfits render on ghosts and stains — the
    haunting layer is the shop window (§7.3).

4.3 NOTES. Template-phrase notes (Souls grammar: fixed phrase
    parts, composed) can be left anywhere; templates cannot
    carry what the format doesn't contain (moderation by
    construction). Freeform text lives in papers and paint,
    which are signed (§5). Notes are rated by readers; rating
    feeds the author's rep (a trickle, dial-capped).

4.4 PHANTOM GLIMPSES (Phase 3, realtime). In live zones, other
    players render as phantoms by default; full co-presence
    (collision, trade, digging a sleeper together) is the
    Block Party event mode. Invasions in the Souls sense are
    realised as: a waking player may dig a sleeper (§3.6) —
    that IS the invasion, and it needs no separate system.

======================================================================
5. THE PRESS SYSTEMS (RFC-001 §3.2, specified)
======================================================================

5.1 PAPERS. A paper is a signed content manifest:
    { masthead, publisher_key, issue_no, published_at,
      pages: [ { heading, body } ], zone_distribution }.
    Bodies are markdown-lite text; page count cap is a dial
    (launch: 8). Anyone may publish (RFC D4). Publishing costs
    in-world print costs (paper/ink items or cash equivalent —
    an economy sink, §3.8); reading is always free. Issues are
    appended to the press ledger and signed (pl wsign pattern)
    before any client displays them.

5.2 THE RAG. THE CUTE CITY RAG is paper #1: the principal's,
    published on the weekly issue cadence, carrying the
    estate's journalism — the investigative casework, the
    street reporting, the advocacy line. Editorial rule
    (RFC C1): the RAG is written like a newspaper, not a
    funnel; no in-world advertising exists in any paper the
    press itself publishes.

5.3 NEWSPAPER BOXES. Physical boxes at real corners (graph
    entities). A box stocks the latest issue of every paper
    distributed to its zone; flagship boxes stock all zones.
    Players open a box, see the row (RAG first among equals),
    take any paper, read it in the notebook (§5.5). Box
    stocking is automatic on publish; distribution reach is
    a status perk (T3+, §3.2) for player papers — a new
    paper starts in its home zone's boxes.

5.4 THE WALLS (spray paint). Every building face, alley wall,
    and street segment in the twin is a registered SURFACE
    (graph entity, surface_id). Painting writes a stroke set
    { surface_id, polylines, colours, width, author_key,
    signed } to the zone store (D1 index + R2 blob). Painting
    consumes paint (item) and time, and raises LAW attention
    while in progress (witnessed painting is a faction event).
    Persistence: a piece lives until BUFFED (city-crew event;
    base rate is an operator dial) or painted over (a new
    piece on an occupied surface requires covering strokes —
    going over someone is a social act the block notices;
    the covered piece's author is notified via their paper's
    letters). Piece longevity accrues author rep (dial-capped).
    Rendering: strokes are vector data, drawn by the client
    onto the surface — no image uploads exist in this system,
    which is the moderation boundary: the medium is strokes,
    not files.

5.5 THE NOTEBOOK (Noter). The in-game notebook IS Noter:
    papers you have taken, notes you have left, manuals you
    have picked up (§5.6), your letters. It syncs through
    Noter's signed-envelope protocol — the same code path
    federation uses (§8). Dogfooding is the design: the
    product is tested by being played.

5.6 MANUALS IN-WORLD (SupDox / Manual Forge). Every system
    has a physical manual somewhere in the world (the trike
    manual at the trike shop, the depot manual at the depot,
    the organelle manuals where the organelles "live"). The
    manual text is the SupDox manual — one source, two
    surfaces (web + in-world). No organelle ships in-game
    without its manual placed (Manual Forge goal, enforced
    as a work-order acceptance item).

5.7 ZINES AND ARTEFACTS. The principal's first-person writing
    and selected estate documents exist as unique placed
    artefacts (found, not fed). Artefacts are signed, scarce
    by placement (not by token), and readable in place or
    taken to the notebook.

5.8 REAL-WORLD HOOKS (diegetic only). Real harm-reduction and
    service information is posted at its real locations,
    maintained as content (validity intervals on the graph
    entities; stale info is a bug, severity high). This is
    the advocacy layer's concrete form (RFC §3.3).

======================================================================
6. ARCHITECTURE — THE ORGANELLES ARE THE BACKEND
======================================================================

6.1 SHELL. The client is a shell: Canvas 2D, vanilla JS modules
    (jam stack, modularised — no framework), tile renderer over
    the compiled world data, WASM organelle modules loaded for
    logic where the audit proved them clean. The shell holds
    no authority: it proposes, the backend disposes (§6.3).
    Performance budgets: 60 fps on a mid phone browser; world
    data for the box ≤ 8 MB initial, streamed by zone after.

6.2 ORGANELLE ASSIGNMENTS (from the wasm audit, 2026-11-22:
    16 clean / 5 minor / 11 blocked):
    - organelle-host ......... module runtime, client + server.
    - ref-geo-point .......... spatial queries, zone math.
    - ref-hash-seal .......... replay/issue/item sealing.
    - ref-json-validate ...... every payload, every boundary.
    - ref-text-transform ..... paper/note rendering pipeline.
    - ref-time-oracle ........ world clock discipline.
    - ref-ledger-append ...... press + ownership ledger writes
                               (storage trait → D1/KV per audit).
    - ref-file-cas ........... replay/paint blobs → R2.
    - ref-model-call ......... NPC cognition via the exchange.
    - ref-notify ............. letters, buff notices, dig alerts.
    - organelle-manifest ..... capability grants per module.
    Blocked-for-wasm pieces (tree-sitter family, surfaces) are
    NOT on the game path; surfaces are new thin Workers
    (fetch handlers / MCP-over-HTTP) per the audit's path.

6.3 THE GOVERNOR (Wreck). Every value-bearing change is a
    proposed state transition verified server-side by the
    governor pattern before commit: cash movements, item
    transfers, locker deposits, status promotions, rep grants,
    paper publication, paint commits, dig resolutions. Client
    claims are evidence, never truth. Every committed
    transition emits a receipt; the receipt chain is the
    game's memory and the ledger of §6.4.

6.4 OWNERSHIP LEDGER (proof-ledger). Items, outfits, slots,
    and issues are ledger entries: signed, hash-chained,
    publicly verifiable, exportable by the owner. No chain,
    no token (RFC C5). Player-to-player transfer is a ledger
    operation (gift now; trade when Phase 3 trade ships).

6.5 NPC COGNITION (the exchange). Named NPCs (faction figures,
    shopkeepers, the RAG editor's desk) think through
    ref-model-call → the exchange, exact-model bound, with a
    per-NPC token budget dial and scripted fallback behaviour
    when the exchange is unreachable (offline resilience —
    the exchange's D1 history is the lesson: cognition must
    degrade, never halt the world). Ambient residents are
    scripted; cognition is spent where it is visible.

6.6 DATA PLACEMENT (Cloudflare, per the verified briefs):
    - Zone state (Phase 3 realtime): one Durable Object per
      zone, Hibernation API mandatory, state in DO SQLite.
    - Haunting index, paper registry, surface registry: D1,
      indexed by zone. READS ON PLAYER EVENTS ONLY — polling
      D1 from any loop is a firing offence (the exchange's
      5.3M-rows/day death is the standing counterexample).
    - Blobs (replays, stroke sets, issue bodies): R2.
    - Config and dials: KV (read-mostly).
    - Feeds: the TransLink repeater (§2.5); weather poller
      writes KV on a 10-minute floor, one writer.
    Cost envelope (ESTIMATED from published rates, 2026-11-22):
    ~$0.00027 per player-hour; 1,000 sustained concurrent
    ≈ $210/mo; the $5 Workers Paid base is assumed (the
    estate's upgrade decision covers this game).

6.7 OFFLINE (C3, the print run). The downloadable build bundles:
    the world, a curated haunting edition (stains/ghosts as of
    bundling), launch papers, manuals, scripted NPCs. Offline
    play is the full SP game. Actions taken offline queue as
    signed envelopes and sync on reconnect (Noter protocol);
    value-bearing transitions resolve at sync under the
    governor (offline cash is provisional until verified —
    stated in-fiction as "the block settles its books").

======================================================================
7. THE SHOP (RFC C2 enforced)
======================================================================

7.1 CURRENCY OF SALE. Real money buys ONLY: cosmetics and
    convenience. The complete launch SKU list:
    - Outfits (per-character cosmetic sets, account-owned).
    - Phantom skins (how your ghost/stain renders; incl.
      the golden bloodstain).
    - Locker slots (+4 per purchase, cap by dial).
    - Inventory slots (+2 per purchase, cap by dial).
    - Character slots (extra concurrent characters).
    - Titles and flair (rendered by your name/paper masthead).
    - The pigeon (cosmetic companion; it judges you silently).
    - Episode blocks (new districts as expansions; the base
      box is free forever).
    - Supporter pack (soundtrack, art book, dev notes —
      priced file on itch).
7.2 NEVER LIST (acceptance-tested per release): cash, stats,
    food, safety, sleep quality, respect, rep, paint, print
    costs — nothing that touches survival or status may be
    sold, gifted as a promotion, or bundled. A release that
    adds a SKU outside §7.1 fails review automatically.
7.3 THE SHOP WINDOW IS THE HAUNTING. Outfits and skins are
    seen on ghosts, stains, and sleepers in other players'
    worlds. There is no in-game storefront screen in the
    flagship (C1); purchase happens on itch / the game's site,
    entitlement lands via §7.4, and the world does the showing.
7.4 ENTITLEMENTS. Itch sales verify server-side via itch's API;
    entitlements are ledger entries (§6.4) keyed to the
    account. Direct sales (own site) use the same ledger.
    Refunds revoke the ledger entry, never the earned world.

======================================================================
8. FEDERATION (RFC §5, specified)
======================================================================

8.1 A BLOCK OPERATOR runs: a zone server (the reference
    implementation is the estate's Worker stack; any host
    that speaks the protocol qualifies), their twin data for
    their neighbourhood, and their DIALS: buff rate, box
    policy, respect curves, hazard curve, SKU participation,
    paper distribution rules. Dials are supplied by the
    operator; the protocol ships NO presets (standing
    doctrine: general controls only).
8.2 PROTOCOL. Noter envelopes: signed, version-vectored,
    Merkle-resolved. Travelling state: identity, reputation
    (as signed attestations, weighted by the receiving
    block's trust dial), locker contents (ledger-verified),
    papers (carry = republication under the author's key).
8.3 ACCOUNTABILITY. A human stands behind every operator and
    every publisher key (mesh thesis). Anonymous by default;
    verified malice is attributable from the signature chain.
    Blocks may defederate unilaterally; defederation is a
    local act with no centre to appeal to, by design.
8.4 THE FLAGSHIP is block zero: skidZontheblock's DTES. Its
    dials are the principal's. Its paper is the RAG. Its
    federation door opens at Phase 4 — earlier phases must
    not build federation machinery beyond the envelope
    formats already fixed by Noter.

======================================================================
9. CONTENT — LAUNCH INVENTORY
======================================================================

9.1 DISTRICTS AT LAUNCH: the full box (§2.1), all zones
    walkable; named-NPC density highest in the Core,
    Chinatown, Gastown (content depth is phased by district,
    geography is not).
9.2 NPC ROSTER (archetypes; names are content, written at
    build): faction figures ×4 (one per faction + their
    seconds), shopkeepers (trike shop, depot, food, paint,
    print), the RAG desk, shelter staff, NightBus regulars,
    the buff crew (they paint over the city at dawn — the
    saddest job in the game, and they know it).
9.3 FIRST ISSUES: RAG Vol. 1 No. 1 (the principal's editorial;
    content is his, scheduled at Phase 1), the launch zine
    (placed artefact), system manuals ×5 placed (§5.6).
9.4 ART/AUDIO DIRECTION (from the jam build, retained):
    16-bit SNES pixel art; Chinatown neon against rain-dark
    streets; the twin's real night is the lighting model
    (it is dark when it is dark). Audio: ambient street,
    SeaBus horn, SkyTrain chime — the city's own sounds,
    sampled or synthesised, never stock-library cheerful.

======================================================================
10. OPERATIONS AND DISCIPLINE
======================================================================

10.1 RELEASES are issues (RFC §4.2): signed manifests,
     verified by clients before display.
10.2 BACKUPS: D1 + R2 state export on the estate's existing
     R2 cold-storage discipline; the ledger is append-only
     and replicated by federation attestations.
10.3 MONITORING: zone health, D1 row budget (alarm at 40% of
     the monthly pool — the exchange alarm that never
     existed), governor rejection rates (a spike is either
     an attack or a bug; both are pages).
10.4 THE PRINCIPAL'S VOICE PASS gates every RAG issue and
     every estate-published artefact (standing order). Player
     publishing has no gate (RFC D4) and no voice pass —
     it is signed instead.

======================================================================
11. WHAT THIS SPEC DOES NOT DECIDE (OPEN, recorded)
======================================================================

O1. Exact dial values at launch (thresholds, caps, curves) —
    set at Phase 0 balance pass, from playtest receipts.
O2. Whether Block Party realtime ships as event-only or
    always-on per zone (Phase 3 decision, from Phase 1
    haunting-layer engagement data).
O3. Trade between players (gift-only until Phase 3 review).
O4. The RAG's in-fiction editor persona (the desk is staffed;
    by whom is an editorial decision, the principal's).

END OF SPEC v1.0 — the development plan and work orders
derived from this document follow in DEV-PLAN-WORK-ORDERS.
