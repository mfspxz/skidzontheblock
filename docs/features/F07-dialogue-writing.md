# F07 — Dialogue + Street Writing

Comparative draft: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
via ai-router; **answered by `poolside/laguna-xs-2.1`** (router
failover substitution — recorded, not hidden).
Package: WO-09 (U-041..U-045). Status: `systems/dialogue.js` is
real; `client/data/dialogue-street.json` ships 38 grounded lines
(writing wave, 2026-11-23). QUEUED for system wiring.

## What it is

Two layers. (1) The dialogue SYSTEM: an event-bus-driven engine
(`client/js/systems/dialogue.js`) that serves lines by speaker
role, zone (F05), real-clock timing, and faction-respect tags
(F10) — plus template-composed notes (Souls grammar, spec §4.3:
fixed phrase parts, moderation by construction) and freeform
text only where it's signed (papers, paint). (2) The WRITING:
maximum jank, belligerent, contradictory politics, per Kimi
scope — anti-cop until a goof shows up, then pro-cop for exactly
one line. Bigots exist on the street and stay in; bigoted
characters are the butt of the joke (every bigot line in
dialogue-street.json carries a `response` field where the corner
dunks on him); women and queer people are never the punchline —
the glamorous pig constables are the most competent people on
the block. Cute: the paper hawker, the blanket vendors, the
one-left-boot philosopher. Shitty: nobody talks like a brochure
down here. Working: every line is data with zone + timing tags,
validated, offline, zero runtime generation required.

## Done right

- **Disco Elysium** — voice as system: every observation can
  talk back. We steal the principle at street scale: the corner
  comments on itself constantly, and the player's status (F10)
  changes what it says to you.
- **Dark Souls** — template notes: a restricted grammar that
  produces infinite player text with zero moderation queue.
  Spec §4.3 adopts this verbatim; it's the only scalable way
  to let players write in a shared world.
- **RDR2** — reputation-reactive barks: the world talks about
  what you did. Our faction tags (U-043) do this with receipts:
  lines key off governor-verified respect, not client claims.
- **The RAG (ours)** — issue #1's letters page is the proof of
  voice: the Point Grey bigot writes in, the editor prints him
  and answers, and he is the joke. Print does what barks can't.

## Done wrong

- **Fallout 4** — the four-option wheel that says nothing four
  ways, and approval meters that flatten characters into
  vending machines ("Codsworth liked that"). Failure mode:
  dialogue as UI furniture. Our engine has no wheel; you talk
  to people, and what they say depends on who and where and
  when, not on a menu.
- **Mass Effect: Andromeda / Cyberpunk 2077 (launch)** —
  exposition lines delivered by statues; repeated barks on a
  short loop until the city sounds like a skipping record.
  Refused here by construction: line tables are per-zone,
  per-role, per-timing, and the validator counts them — a thin
  table fails the build, not the player's immersion.
- **Every LLM-barf NPC demo** — ungrounded generated chatter
  that contradicts the world by line three. Named NPCs may use
  the exchange (F06), but the street's voice is WRITTEN, by
  humans, in files, signed. Generation is garnish, never the
  meal.

## The golden standard

- **EV Nova** — dialogue lives in data resources (mïsn/dësc),
  keyed by bits: the same character says different things
  because the WORLD STATE differs, and plug-ins add whole
  conversations without touching code. Our line tables +
  faction/zone/timing tags are exactly this: content packs
  extend the street's voice by adding JSON, and the Fairy
  Phone chain (F19) is a Nova-style bit-gated mission string.
- **Hotline Miami** — one line, maximum impact, then violence
  or silence. The answering-machine messages are the whole
  plot, delivered in seconds. Street writing standard: every
  bark must land in one read at walking speed; if a line needs
  a second look, it's cut. Density of feedback applies to text
  too — a line that doesn't change the temperature gets edited
  out, HM-style.

## Suite it proves (or breaks)

**Noter + ref-text-transform.** The notebook IS Noter (§5.5):
papers taken, notes left, letters received all render through
the same text pipeline the estate's notebook uses, synced by
signed envelopes. If ref-text-transform mangles markdown-lite
or the envelope round-trip loses a letter, F07 shows it in the
most visible place possible — the game's own dialogue. The
SupDox manual corpus rides the same pipeline (one source, two
surfaces, §5.6): the writing system and the manual system are
one suite, and this feature is its exam.

## Implementation plan

1. Dialogue event bus (U-041): `client/js/systems/dialogue.js`
   subscribes to zone-enter, NPC-interact, and faction-change
   events; serves from `client/data/dialogue-street.json`.
2. Style engine (U-042): speaker-role voice tables (vendor,
   dealer, constable, outreach, resident, uni kid, hawker)
   with the cop-radio vocabulary wired for LAW speakers
   (Goop Badger, Breeki, 6up, "SODA! SODA!").
3. Faction tags (U-043): lines gated on respect bands via
   `client/js/systems/trust.js`; tags are data fields, so the
   validator can enumerate every gate.
4. Zone context (U-044): line selection reads F05's `zoneAt`;
   a line tagged `native_block` can never fire in
   `benches_south`.
5. UI + offline fallback (U-045): dialogue renders from local
   tables with zero network; exchange-backed named NPCs fall
   back to their scripted table when the exchange is down
   (labelled in code, per F06).
6. Acceptance test: schema-validate dialogue-street.json
   (every line: role, zone in corners.json, timing in
   day/night/any; every `suburban_bigot` line has a `response`);
   headless run fires 200 dialogue events across zones/hours
   and asserts zero cross-zone leaks and zero missing-line
   fallbacks; boot test stays green.
