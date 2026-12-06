# F08 — SROs + Nightlife

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via ai-router; **answered by `poolside/laguna-xs-2.1`** (router
failover substitution — recorded, not hidden).
Package: WO-15 (U-071..U-075) + U-032 (rotating casts).
Status: data PULLED + REVIEWED, NOT MERGED — `data/osm-sro-
nightlife-raw.json` (98 elements) and `data/SRO-NIGHTLIFE-
REVIEW.md` verified; merge is unit U-006, BLOCKED on owner
approval. `client/js/v1-sros.js` + `client/data/sros.json`
exist from the V1 import. This dossier plans the SYSTEM;
it does not perform the merge.

## What it is

Enterable single-room-occupancy hotels and the night economy,
built from verified public data: 30+ real SRO hotels (Patricia,
Columbia, Grand Union, Danny's Inn, Skwachàys Lodge, Victorian,
Portland, Beacon, May Wah, Orwell…) and the verified venues —
Funky Winker Beans, Metropole pub + Hotel Metropole,
Lamplighter, Greta YVR, The West Pub, Carnegie CC. Each SRO is
an interior with a rotating resident cast (F06), a social graph
(who knows whom, U-074), and a place in the sleep economy:
an SRO room is a mid-tier sleep spot (spec §3.6 — better than a
doorway, worse than a couch favour), so interiors are survival
infrastructure, not decoration. Nightlife is the day's second
shift: bars fill with uni kids and regulars, the pubs are where
faction business overhears itself. NOT in OSM and therefore
labelled fictional-legacy, never presented as real: The Local,
Brandiz Pub (only "New Brandiz Fast Food" exists).
**Corrected 2026-12-06 — two names came off that list.** *The
Dugout* is real: a drop-in centre run by the First United Church
on the ground floor of 328 East Hastings (way 297426484) since
about 1979-80 (`receipts/RFC004-ART-052.md:44`); it has no OSM way
of its own because it is a tenant, not a building. *The 44* is
real: the Evelyne Saller Centre, 404 Alexander Street (node
12532262697 is in this feature's own source extract; 49.2838452 /
−123.0948183), serving a $2 full-course meal daily 10:00–12:00.
"A name-keyed OSM miss" is not evidence of fiction — the rule that
came out of it is in `docs/LABELLING-STANDARD.md` §2.4.
Cute: Skwachàys Lodge is a real, beautiful building
and the game says so. Shitty: an SRO hallway at 3 a.m. is in
the game because it's in the world. Working: every venue in
the build traces to an OSM element or a fictional flag —
the review file is the receipt.

## Done right

- **GTA: Vice City's Ocean View Hotel / Malibu Club** — the
  draft's usable core: interiors that are save point, social
  hub, and arena in one, with day/night crowd shifts. Our SROs
  copy the multi-function rule: sleep spot + cast + gossip
  (dialogue context) + manual placement (§5.6) per interior.
- **Yakuza / Like a Dragon (Kamurocho)** — the modern master
  class the draft missed: a small district where every bar is
  enterable, distinct, and stocked with regulars whose stories
  advance. Density over acreage — exactly the DTES core's
  shape, and the standard our venue count is judged against.
- **Stardew Valley's saloon** — one room, a rotating cast on
  schedules, relationships visible in who sits with whom.
  U-074's social-network mapper is this, with worse lighting
  and better reasons.

## Done wrong

- **Watch Dogs** — "phantom interiors": enterable shells with
  nothing inside, a promise the game doesn't keep. Refused by
  the acceptance rule below: an interior that ships must have
  a cast, a function, and a sleep quality value, or it doesn't
  ship as enterable.
- **Hotline Miami 2** — interiors that play identically to
  exteriors: no change in rules, risk, or information. Our
  interiors change all three (sleep quality, cast gossip,
  LAW attention drops indoors — and so does your visibility
  when something goes wrong).
- **The generic open-world hotel** — identical rooms, cloned
  residents. Our casts rotate from named data (U-072); a room's
  resident is a person with a routine (F06), not a skin.

## The golden standard

- **EV Nova** — a station interior is a resource node: bar,
  mission computer, outfitter, shipyard — every screen a system.
  Nova's bars are literally where storylines start (mission
  bits set by walking in). Our pubs inherit this: faction
  audiences (T3 unlock, §3.2) happen in specific rooms at
  specific venues; the room is the quest hub because the data
  says so.
- **Hotline Miami** — interiors as density: a room is a
  composition you learn by dying in it. SRO hallways and bar
  floors are laid out to be READ at a glance — who's here,
  where the door is, what it costs to cross the room at 3 a.m.
  when the night curve (F18/WO-18) peaks. No interior is a
  corridor with furniture; each is one screen with a point.

## Suite it proves (or breaks)

**The governor (Wreck) + the world pipeline.** Sleep is a
value-bearing transition: where you sleep sets dig risk
(10–90% of carried cash) and banks cash-handled toward status
(§3.2/§3.6), and dig resolutions are governor-verified — if
the governor's verification is wrong, the SRO sleep economy
is an exploit with a door. U-075 (SRO permadeath integration)
makes it sharper: death, tithe, and locker behaviour all touch
interiors. Secondarily the **world pipeline**: interiors
generate from real building records (U-071) — a compiler that
invents a floor plan for the Patricia invents data, and our
graph doctrine (no invented coordinates, ternary state) breaks
in public. F08 is where both suites find out.

## Implementation plan

1. Gate first: U-006 merge of `data/osm-sro-nightlife-raw.json`
   into the world build happens only on owner approval of
   `data/SRO-NIGHTLIFE-REVIEW.md`. Until then, build against
   the already-imported `client/data/sros.json` +
   `client/js/v1-sros.js` baseline.
2. Interior generator (U-071): deterministic interiors from
   building records — lobby, hallway, rooms — seeded by
   building id (sha256, never Python hash()); no invented
   venues: generator consumes the verified list only.
3. Resident rotation (U-072): casts rotate by real clock via
   F06's routine engine; a resident's room is their homeZone.
4. Venue behaviour (U-073): bars/pubs get open hours, crowd
   curves (uni kids at night, U-033), and faction-audience
   flags for T3+ characters.
5. Social network mapper (U-074): resident/regular
   relationships as graph edges (typed traits, ternary state)
   feeding dialogue context (F07) — who greets you by name is
   data, not scripting.
6. Permadeath integration (U-075): SRO rooms as sleep spots
   with quality values on the §3.6 ladder; dig resolution and
   dream-stain writing (§4.2) wired through the governor.
7. Acceptance test: enter the Patricia (verified OSM) in a
   headless run — interior generates deterministically (two
   runs, identical layout hash), cast at 15:00 ≠ cast at
   03:00, sleep action returns a quality value on the spec
   ladder, and a content audit asserts every enterable venue
   in the build is either OSM-verified or flagged
   fictional-legacy. As of 2026-12-06 that flag covers **The
   Local** and **Brandiz Pub** only: The Dugout and The 44 came
   off it (see the correction above) and are verified-real, so a
   build that still flags them fails this audit, not the reverse.
   *The Local* stays flagged with its uncertainty written down:
   no way of that name in either extract, and the one near-name
   in the record — node 773916863, "Local Public Eatery",
   restaurant — is **not accepted** as the same venue (different
   name, different place). GAP, not fiction either way.
