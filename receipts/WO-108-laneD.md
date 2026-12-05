# Receipt — WO-108 MANUALS IN-WORLD (Lane D, Wave 8, Unit 1)

Status: DONE — built, tested, committed, signed.

## What was built

The game's own manual now has an in-world data surface.
docs/manual/SKIDZ-MANUAL.md (v1.7, incl. Part V) remains
the single source; a deterministic generator projects it
into a snapshot the client ships, and a small reader
module serves lookups over it.

- **tools/manual_snapshot.mjs** — the generator. Parses
  the manual into parts (front matter + Parts I–V) and
  sections (## / ### headings, plus Part I's inner H1),
  extracting each section's Law of Root layers. Two layer
  forms exist in the source and both are carried: the
  bold-marker form (`**How.**` / `**Why.**` / `**ELI25.**`,
  35 sections, shape 'root') and the inline prose form of
  the v1 draft + v1.7 verbatim transcriptions (§OFFLINE
  WEATHER, §SYNC, §HAUNTING SERVICE, §PRESS KIT — an
  `ELI25:` token with no bold markers selects the inline
  rule, shape 'inline'). Output is byte-deterministic:
  fixed key order, fixed indent, no timestamps; the
  snapshot names the source's sha256.
- **client/data/manual-index.json** — the snapshot:
  57 sections across 6 parts (13 / 2 / 0 / 0 / 42 — Parts
  III and IV are registers with no ## sections; their
  full text rides as part intro, verbatim).
- **client/js/systems/manuals.js** — the reader surface:
  parts(), partIntro(id), sections(partId?) (light
  summaries, no bodies), section(id) (full record or
  null), search(query) over titles. Returned records are
  clones. Zero network surface — the snapshot rides the
  offline bundle like every other data file.

## Honesty rules kept

- **§DIALS is a pointer, recorded as one.** The snapshot
  carries pointer: true, pointerTo: docs/DIAL-SHEET.md,
  and null layers — the dial sheet is not duplicated, so
  it stays the single source (WO-X01's design).
- **§ZONE UI stands in draft shape.** Its v1.7 draft
  carries no Root markers; the snapshot records shape
  'draft' with null layers rather than inventing a
  summary. This is the same remainder GAPS names for
  the next Law of Root re-cut pass.
- **Nothing summarised anywhere.** Every layer text in
  the snapshot is a verbatim span of the source block;
  the test checks eli25/why text against the source with
  an independent parse.

## Acceptance — tools/manuals_test.mjs, 186 checks, ALL PASS

- Regeneration is byte-identical: two CLI runs and one
  in-process render all equal the committed snapshot.
- Every entry in the manual's own Contents of Part V
  (36 entries) resolves to a snapshot section; the v1.7
  anchors (§SYNC, §HAUNTING SERVICE, §ZONE UI,
  §PRESS KIT) are present.
- Layer census by independent source scan: 35 root-form
  + 4 inline-form sections carry all three layers;
  sections with no layers in source read as nulls.
- Reader surface: parts I–V present, unknown id → null,
  search('transit') → the 4 §TRANSIT-family records,
  summaries carry no bodies, records are clones.
- Boot: BOOT OK after the unit (manuals.js is not yet
  imported by the loop — see the wiring note).

## Wiring note for the coordinator's integration pass

manuals.js is deliberately not wired into main.js by
this unit. To surface the manual in-world: import
{ sections, section, search } from
'./systems/manuals.js' at the reader's home (§5.6 —
the RAG/books surface is the natural shelf: rag.js
already renders THE BOOKS from the governor chains; a
MANUAL section beside it can list sections('part-v')
summaries and open section(id) bodies). The snapshot
regenerates with `node tools/manual_snapshot.mjs`
whenever the manual changes; manuals_test fails if the
committed snapshot drifts from the source, so a manual
fold-in wave must re-run the generator and re-commit
client/data/manual-index.json in the same commit.

## G4 manual section (draft, for the SupDox fold-in)

§MANUALS IN-WORLD. The manual you are reading exists
inside the game. A generator reads this book — the one
source — and cuts a snapshot of its structure: every
part, every section, and each section's how, why and
ELI25, verbatim. The snapshot ships in the offline
bundle, and a reader module in the client serves it:
list the sections, open one by name, search the titles.
Where the book carries no layers, the snapshot carries
nulls and says the section stands in draft shape; where
the book points elsewhere — the dial chapter — the
snapshot points too and duplicates nothing. Why: a
manual that lives only outside the game drifts from the
build it describes; a snapshot that is regenerated, not
retyped, cannot drift without the test turning red.
ELI25: the game carries its own instruction book on a
shelf by the door — same book as this one, copied by a
machine that copies exactly, and the copy is checked
against the original every time the factory runs its
tests.
