# Receipt — WO-104 NOTES (Lane B, Wave 6, Unit 1)

Status: DONE — built, tested (43/43 harness). Deploy +
live smoke ride the Wave 6 backend deploy with WO-105
(one Worker, one bundle — the WO-102/103 pattern).
The soapstone layer: notes composed from template
phrases, rated by readers, the ratings trickling rep to
their authors.

## The plan's rule, stated

Dev plan WO-104: "template-phrase note system + rating
trickle to rep. Acceptance: the template grammar cannot
encode a string outside its phrase parts (property test);
ratings move rep by dial amounts only." Spec 4.3: notes
are Souls-grammar compositions — "templates cannot carry
what the format doesn't contain (moderation by
construction)" — and rating "feeds the author's rep (a
trickle, dial-capped)". So there is NO free-text note
anywhere in this unit: a note is an ordered list of
phrase-part ids. Freeform text lives in papers (WO-105)
and paint, which are signed. No moderation logic exists
beyond the grammar itself, because none is needed: the
format is the boundary.

## What shipped

- client/js/systems/notes-grammar.js — the ONE grammar,
  imported by the client AND the backend (the WO-101
  pattern): fixed part sets (opener / subject / joiner /
  closer, tokens unique across categories), the pattern
  [opener] subject (joiner subject)* [closer] with
  single-part notes allowed, validateParts / renderParts
  / parseRendered, and NOTE_DIALS { maxParts 5,
  ratingRep 1, maxRepPerNote 10 }.
- Backend (backend/src/notes.js, routes in worker.js):
  POST /v1/notes (kind 'note-submit'), POST /v1/notes/rate
  (kind 'note-rate'), POST /v1/notes/grants/claim (kind
  'note-grant-claim') — all Noter envelopes on the
  author's '<accountId>:notes' stream, through the WO-102
  identity + version-vector pipeline; GET /v1/notes?zone=
  and GET /v1/notes/grants?account= as plain reads on
  player events (G2). GET /v1/identity?account= serves the
  pinned public key (readers verify signed publications
  with it — WO-105 uses it). GET /v1/totals now also
  returns noteCount + paperCount (stream positions, the
  WO-102 extension pattern).
- Ratings: one per (note, rater) — the note_ratings
  primary key is the rule; a duplicate returns
  already:true and mints nothing; an author rating their
  own note is 403 note-rate-own. A fresh rating under the
  per-note cap mints exactly one rep_grants row of
  exactly NOTE_DIALS.ratingRep (server dials from env
  NOTE_RATING_REP / NOTE_MAX_REP_PER_NOTE, defaults ==
  the client dials, asserted by the suite).
- Client (client/js/systems/notes.js): composeNote
  (grammar-validated before anything is stored or
  signed), leaveNote (local at once, queued offline,
  labelled), fetchZone (merged pool, origins flagged
  'local' / 'server', local-only degradation LABELLED),
  rate(), and collectRep(propose) — the author's settle:
  fetch unclaimed grants, claim them server-side
  (exactly once), then propose one rep-grant per grant
  through the caller's propose() (the WO-102 sync
  client's, in the real game) with source
  'note-rating:<noteId>', so the rep lands on the
  author's own sealed governor chain.
- Claim precedes proposal, deliberately: a crash between
  claim and propose loses a trickle point (the accepted
  loss window); the reverse order could double-pay the
  same rating across two devices, and rep integrity
  outranks a trickle.

## Acceptance — node harness, 43 checks, ALL PASS

tools/wo104_notes_test.mjs (real Worker + FakeD1, real
grammar/notes/sync/governor clients):

- Grammar property test: all 780 category sequences of
  length 1–4 (incl. an invalid-token symbol) agree
  between validateParts and an independent regex
  statement of the pattern (0 mismatches after one real
  find — see below); render/parse round-trips hold for
  every valid composition in the sampled pool; a
  7-string natural-language corpus (pitches, meet-ups,
  instructions) never parses and is rejected as parts.
- Service: A's note appears in B's world flagged
  'server' with its rendered text; B's own note flagged
  'local'; an untouched zone answers empty honestly.
- Tamper battery: post-signing parts edit ->
  content-hash-mismatch; B signing as A -> identity
  rejection; a properly-signed grammar-invalid note ->
  422 note-grammar-invalid; nothing forged reached the
  registry.
- Ratings: B rates -> 1 rating, 1 grant; B again ->
  already, no grant; A self-rates -> 403 note-rate-own;
  C rates -> second grant. A collects both: local
  governor rep == 2 x dial exactly; second collect pays
  nothing; after sync the SERVER fold agrees rep == 2.
- Cap (env dials 2/3): first rating mints 2, later
  ratings mint nothing (2 + 2 > cap 3); exactly one
  grant of exactly the env amount exists.
- Offline: note queues labelled unpublished; pool goes
  local-only and says so; reconnect drains the queue
  and a witness client sees the note flagged 'server'.

One real find during the property test: the grammar's
state machine accepted opener+closer with no subject
("beware ahead"), which the documented pattern does not
allow. The module was fixed to its own documentation
(opened -> subject only); the test's hardcoded "0
mismatches" label and an over-estimated round-trip
threshold were also corrected in the test.

## Bookkeeping note

backend/src/core.js, backend/schema.sql and
backend/test/fake-d1.mjs in this commit also carry the
WO-105 press-registry statements/tables (papers,
identity paper_count) — inert groundwork until the
press routes land in the WO-105 commit of this wave.

## G4 manual section (draft, for the SupDox fold-in)

§NOTES. You can leave a note anywhere on the block, but
only in the block's own phrases: pick from the word
racks — beware, seek, listen — a subject, a joiner, an
ending. The racks are the whole language; a note cannot
say anything the racks don't hold, so a note can warn,
point, joke, and grieve, and it cannot pitch you
anything. Other players rate the notes that helped
them, and every rating is worth a little rep to the
note's author — one point, no more, and a note can only
earn so much before the well runs dry. The rep doesn't
arrive by magic: it waits as a grant until your
notebook settles its books, and then it lands on your
own sealed chain like everything else you earn. Why
phrase racks and not free text: free text on a wall
nobody moderates becomes a billboard inside a week;
a rack of phrases stays a neighbourhood. ELI25: it's
the fridge-magnet poetry of the apocalypse — the words
are fixed, the meaning is yours, and nobody can spell
an advertisement with them.

## Files

- client/js/systems/notes-grammar.js (new: the grammar
  + NOTE_DIALS)
- client/js/systems/notes.js (new: the notes client)
- backend/src/notes.js (new: registry, ratings, grants)
- backend/src/core.js (note/paper SQL, identity stream
  counters, getIdentityKey)
- backend/src/worker.js (/v1/notes routes, /v1/identity,
  totals extended)
- backend/schema.sql (notes, note_ratings, rep_grants,
  papers tables; identity stream columns)
- backend/test/fake-d1.mjs (note/paper statements)
- tools/wo104_notes_test.mjs (new)

## Addendum — deployed (Wave 6, with WO-105)

Status updated: DEPLOYED + LIVE-SMOKED. The Wave 6 backend
deploy (schema + Worker, shared with WO-105) is live at
https://skidz-governor.cutecity.workers.dev. Live smoke
(tools/wo104_wo105_live_smoke.mjs, 14/14 incl. the WO-105
half): A leaves 'Beware digger at-night' in smoke-test-zone
(note n_2a47043d, account acct-395766ddc1137e01), B reads
it flagged server, rates it (grant minted), A collects
exactly +1 rep and syncs; the server fold agrees (rep 1,
noteCount 2). One deploy incident, recorded in the WO-105
receipt: the live notes/rep_grants tables were first
created with a stale column list and recreated verbatim
from backend/schema.sql before the smoke passed — the
tables were empty, no data existed to lose.
