# U-043 FACTION REPUTATION DIALOGUE TAGS + U-044 ZONE-BASED DIALOGUE CONTEXT — Lane C, Wave 18

Status: DONE — built, tested, signed, committed.
tools/dialogue_test.mjs: **73 checks, ALL PASS**
(46 at Wave 17 end; +27 across the two units, two
U-041/U-042 assertions superseded in place, below).
Regressions at wave end: boot OK; bus 40/40;
npc_spawn ALL PASS; zone_encounters 27/27;
credits 63/63 (no new dial registry — the credits
door's missing list stays EMPTY).

## 1. The S3 condition (U-043's file split)

The brief's condition was checked at wave start:
receipts/INTEGRATION-S3.md is NOT committed (HEAD
b3ed863 records S3 as dispatched; client/js/v1.js
stands modified in the working tree by in-flight
work). So per the brief: U-043's dialogue.js half is
built WHOLE here, client/js/v1-entities.js is NOT
touched, and the entities hookup is spec'd exactly
in §3. U-044 names only dialogue.js + corners.json
data — built whole, no condition applied.
corners.json itself is NOT edited (it is the corner
compiler's file); U-044's contexts live in the
dialogue bank and key off the compiled record.

## 2. What shipped

Both units extend client/js/systems/dialogue.js +
client/data/dialogue-street.json, composing with
U-042's register chain into ONE resolution chain
(style.resolve), in this named order:

  faction (who you are to them)
  → zone (where you are standing)
  → register (your tier — U-042's exact→floor→base)
  → base (the line as authored)

Each layer fires only when it carries an authored
variant for the player's actual state; the winner
is named in the result's `via`, so every spoken
line's cause is traceable (CHANCE DOCTRINE rule 5).
Nothing anywhere rolls: faction is a meter read,
zone is where the body stands, register is the tier
fold. The suite's source-discipline greps (no
Math.random, no fetch, no timers) still pass.

**U-043 — faction tags.** The bank gains a
`factionBands` table (data, G3): standing bands
over the faction meter (−100..+100), warmest first
in the priceBands idiom — solid ≥ +50 (the
dealers' own audience gate in dials.js), known ≥
+10 (the squat gate), neutral ≥ −25, rookie below.
A bank without the table gets DEFAULT_FACTION_BANDS
in code, same values. Lines may carry `factions:
{ FACTION: { band: text } }` variants;
factionStyled() walks from the player's band TOWARD
NEUTRAL and takes the first authored variant — a
'solid' line is spoken only at solid standing, a
'rookie' warning only at rookie standing, neither
crosses the pivot; no variant on the way to neutral
→ base. An absent/non-numeric meter reads as 0
(neutral): warmth is never granted by omission, the
T0 rule one system over. New authored line dlg-043
carries the package's own test lines as its DEALERS
variants. The dialogue engine's sessions accept
`factionMeters` (a plain object — the host folds it
via Factions.meters(governor); the engine reads
numbers, never the governor), and a tree node may
declare `faction: 'DEALERS'`, colouring that node's
line by the session's meter for the faction. Node
views gain `via` (the winning layer) and
`factionBand` alongside the existing `registerVia`
(same value, kept for U-041's consumers).
factionAudit() mechanizes acceptance: every tagged
line resolves non-empty at every band, and every
meter in −100..+100 lands in exactly one band.

Package acceptance, proven verbatim in the suite:
at DEALERS +80 a dealer renders **"Boss says you
been solid lately"** (via faction:solid); at −60,
**"Watch yourself, rookie"** (via faction:rookie);
at 0, dlg-043's base text. Proven at style level
and in conversation (a test-bank tree whose node
declares the faction, walked at both meters plus
no-meters → neutral base).

**U-044 — zone contexts.** Lines may carry `zones:
{ key: text }` variants keyed by zone id (exact) or
zone kind. dialogue.js builds a zone→kind map from
BOTH compiled layers of corners.json (6 set pieces
+ 74 derived zones) and exports zoneKindFor();
zoned() resolves exact id → kind → fall-through.
Authored: dlg-039 gains a `native_block` variant
("This ain't the blanket. On the Native Block you
ask plain, and you listen first.") and a
`merch-blanket` kind variant ("Blanket rules on the
merch ground: money talks first, names come
later."); dlg-041 (the brush-off) gains a
`native_block` variant. Sessions already carry
zoneId (U-041); the view now also names zoneKind.

Package acceptance, proven in the suite: the SAME
dealer line (dlg-039) resolves to the blanket
variant standing on merch_block_south (and on
merch_block_main_east — kind, not just id) and to
the Native Block variant standing on native_block;
on benches_south (no authored variant) the chain
falls through to the register layer. At engine
level the shipped dealer-approach tree opens with
different lines on the two grounds, and even its
brush-off differs. zoneAudit() proves every
zone-tagged variant resolves under its own key.

**Supersessions (named, in place in the suite):**
(1) the bank line-count assertion 42 → 43 (dlg-043
joined the bank). (2) The U-041 root-node assertion:
the session it starts stands on merch_block_south,
so the root now renders dlg-039's merch-blanket
zone variant instead of the base package line —
U-044's behaviour, asserted as such; the package
line itself still renders where no zone variant
applies (proven in the U-044 section: benches fall-
through at T0 renders "Hey, you need a fix?").

## 3. The v1-entities hookup (spec'd, NOT built — S3's file)

Exact site, from the file as it stands (814 lines):
the U-029 spawner-body interact path at the top of
client/js/v1-entities.js (the block commenting
"The interact path for spawner bodies (U-029)",
~lines 126–147), where encounter results are quoted
through `context.showDialogue(body.name, line.text,
null, 1)`; `interact(target)` at line 566 routes
persons to `interactPerson` at line 571;
`encounterInteract` is exported on Entities (line
814). When S3's receipt lands and the file is free,
the wiring is:

1. Construct ONE dialogue engine beside the
   encounter runner's construction in that path:
   `createDialogueEngine({ bus: gameBus })` (gameBus
   from systems/bus.js — main.js owns the instance;
   v1-entities receives it through the same context
   object that carries showDialogue).
2. In the spawner-body interact path, when the body
   is a dealer (the cast row that today routes to
   the encounter runner's dealer kinds), start the
   conversation INSTEAD of a bare quote:
   `dialogue.start('dealer-approach', { npcId:
   body.id || body.name, zoneId: <the zone the body
   stands in — zoneAtAll(body.x, body.y) from
   v1-corners.js>, tier: governor.totals().tier,
   factionMeters: Factions.meters(governor) })`
   — the governor handle is the one this file's
   zone-status-feed wiring already receives;
   Factions imports from systems/factions.js.
3. Render each node view through the existing call
   shape: `context.showDialogue(body.name,
   view.text, null, 1)`; option input calls
   `dialogue.choose(optionId)`; chose/ended effects
   route into encounterRunner.interact exactly as
   U-041 §4 spec'd (effects are data; the runner
   executes the buy).
No other v1-entities change is needed: the tag and
zone colouring are entirely inside the engine's
render, driven by the start() context above.

## 4. G4 manual sections (drafts)

§THE WORD ON YOU (U-043). How: what the block says
about you is a read of your standing, not a roll.
Your faction meters — the governor's fold of
everything you've done — band into solid, known,
neutral, rookie, and a dealer whose line carries
faction variants speaks the one authored for your
band, or the nearest one on the road to neutral,
or the plain line. Why bands and a pivot: because
reputation on this block is directional — praise
from the dealers is earned upward and warnings are
earned downward, and a system that let a burned
player hear the boss's greeting (or a solid player
hear the rookie warning) would be lying about the
only currency that matters here. The pivot rule is
the honesty: nobody speaks above your standing,
and nobody warns you like a stranger once you're
known. ELI25: the block keeps a word on you, and
the word has four temperatures; what a dealer says
when you walk up is the temperature read out loud,
and you can check the thermometer — it's your own
receipt chain, folded.

§WHERE YOU'RE STANDING (U-044). How: the same NPC
says different lines on different ground because
lines carry zone variants — an exact text for a
named zone, or one for the kind of ground (the
merch blanket, the Native Block) — and resolution
takes the exact zone first, then the kind, then
falls through to register and base. Why: because
the corner's rules are not Vancouver's rules; the
Native Block is not the blanket with different
paint, and a dialogue system that can't hear the
difference teaches the player the map is wallpaper.
Ground is a fact the body already knows — where it
is standing — so the context costs nothing and
rolls nothing; it is read, like the meter, like
the tier. ELI25: talk is local. Stand on the
blanket, hear blanket rules; stand on the Block,
hear how the Block expects to be spoken to — the
sentence changes because the soil does, and the
game never has to roll a die to know which soil
you're on.

## 5. Boundaries

- v1-entities.js untouched (S3 in flight); main.js,
  input.js, ui.js untouched (U-045's box is a later
  unit); corners.json untouched (compiler's file).
- The engine reads faction meters as plain numbers
  from session context — it does not import the
  governor or factions.js, so the door gains no
  registry and no import cycle appears.
- dialogue_test.mjs remains unlisted in the
  regression manifest (Lane D's refresh names it,
  the designed posture — it entered the manifest
  queue with U-041/U-042 and this wave adds no new
  suite file).
