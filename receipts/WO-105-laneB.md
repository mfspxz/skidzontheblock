# WO-105 — PAPERS + NEWSPAPER BOXES (Lane B, Wave 6, Unit 2)

Status: DONE — built, tested (36/36 harness), DEPLOYED,
live smoke 14/14 shared with WO-104
(tools/wo104_wo105_live_smoke.mjs).
Service: https://skidz-governor.cutecity.workers.dev
(same Worker/D1 as WO-101/102/103/104).

## What was built

The press registry (spec 5.1/5.3, dev plan WO-105,
RFC-001): papers as signed publications on the same
backend, newspaper boxes as the read view, and the
client surface that files papers from the local desks.

- backend/src/press.js — the registry rules.
  checkPaperManifest validates the spec 5.1 manifest
  field by field: { masthead, publisher_key, issue_no,
  published_at, pages: [{ heading, body }],
  zone_distribution }. Page cap is a dial (launch 8);
  masthead/heading/body caps likewise. publishPaper:
  publisher_key must equal the author's pinned identity
  key (401 paper-publisher-mismatch otherwise); the
  paper id is p_ + seal of (account, masthead, issue);
  an identical re-publish is idempotent, a different
  issue under a taken (publisher, masthead, issue_no)
  is 409 paper-issue-conflict — issues are appended,
  never rewritten. The full signed Noter envelope is
  stored on the row so any reader can re-verify before
  display (5.1). boxFor: latest issue per paper stocked
  in the zone; flagship boxes stock all zones; the row
  orders the flagship masthead first among equals.
- Distribution (5.3): effective zones are computed at
  publish from the SERVER's fold of the publisher's
  governor chain. Below T3 a paper stocks only its
  home zone whatever the manifest requests; at T3+ the
  declared zone_distribution is honoured. The client
  never claims reach; the server's fold is the tier
  other players' worlds agree on.
- Print cost (5.1): an economy sink, computed server-
  side from dials (base 5 + 2/page at launch), identical
  for every publisher, recorded on the ledger row.
  TRUST POSTURE, stated plainly: the registry's figure
  is authoritative, but the DEBIT is the client's
  economy act — the governor has no spend transition
  (cash on hand lives on the character), so papers.js
  hands the charged cost to the caller's pay() hook
  exactly once per fresh publish. A client that never
  pays is not stopped by the registry; the sink is
  enforced by the game economy, not by this service.
  Closing that gap needs a governor spend transition —
  integration-layer work, named here, not hidden.
- backend/src/worker.js — POST /v1/papers (Noter
  envelope, kind 'paper-publish', on the author's
  '<accountId>:papers' stream, version-vector gated
  like every stream); GET /v1/boxes?zone= (the box
  row); GET /v1/papers?paper=<id> (the notebook take)
  and ?zone= (a zone's distributed issues). Every paper
  record served carries publisherKey — the publisher's
  pinned public key — so readers verify against the
  pin, not against anything the paper itself claims.
  Totals carry paperCount. Reads happen only while
  answering a request (G2).
- client/js/systems/papers.js — the local half.
  buildManifest files under the publisher's own key;
  fromRagIssue converts the RAG desk's issue data
  (rag.js's load shape) into a manifest and
  fromBooksFold converts THE BOOKS (foldBooks output)
  into a one-page paper of sealed receipt lines — both
  file through the identical publish flow; nothing
  about the RAG is special-cased in code, and no RAG
  issue was filed by this lane (the masthead's issues
  are the principal's to file, RFC-001). publish()
  validates the manifest at the desk with the server's
  own codes (mirrored dials, suite-asserted equal),
  queues offline, and fires the pay hook once per fresh
  publish. openBox verifies EVERY paper before
  returning the row: content hash, Ed25519 signature
  against the pinned key, publisher_key match, and —
  added after a failing test caught it — record↔manifest
  consistency, so a server that swaps the displayed
  body while serving a valid envelope gets the paper
  withheld, counted, never shown. Offline, boxes
  degrade to the notebook's taken papers, labelled
  local-only (RFC-001 C3); taken papers read offline
  forever.
- Queue semantics (also caught by a failing test): a
  server verdict on identical signed content is final,
  so terminal content rejections (conflict, cap,
  invalid, publisher mismatch) leave the queue REPORTED
  in the flush result — never silently dropped, never
  head-blocking later issues. Transient failures
  (offline, rate limit, version gaps after resync)
  hold the queue in order, as in WO-102/103/104.

## Acceptance (tools/wo105_papers_test.mjs — 36/36)

- A test publisher (not the estate) publishes BLOCK
  GAZETTE #1 at T0: home zone only despite requesting
  two more zones; a second account reads it from the
  home box, verified, and takes it into the notebook;
  a non-flagship non-home zone does not stock it; the
  flagship box does (it stocks all zones).
- The sink: quote == charge == dial math; pay hook
  fires exactly once; identical re-publish is
  idempotent and never charges twice; the issue
  rewrite attempt is 409 and its queue entry leaves
  reported.
- Forgery: manifest naming another key → 401;
  post-signing edit → content-hash-mismatch; 9 pages
  → paper-too-many-pages at the desk; a retouched
  served body is withheld from the box row.
- Reach earned: the publisher promotes to T3 through
  the real governor + WO-102 sync (rep-grant 200,
  cash-handled 3000, dealing x5 for meter 50, tier
  steps in order); issue 2's declared distribution is
  honoured, and boxes stock the LATEST issue (issue 1
  leaves the row).
- The desk files: the REAL client/data/rag/issue-001
  .json (6 articles, all bodies under the caps) filed
  by a test identity through fromRagIssue + publish —
  stocks in its home box, RAG first among equals,
  verifies, reads as itself. THE BOOKS from a real
  governor fold file the same way, seals in the body.
- Offline: publish queues labelled; the box degrades
  to the notebook labelled local-only; taken papers
  read offline; reconnect drains the queue.

## Deploy + live smoke

Live D1 (skidz-governor-db): identities gained
note_count/paper_count (ALTER); notes, note_ratings,
rep_grants, papers created. INCIDENT, owned: the first
live CREATEs for notes/rep_grants used a stale column
list from planning notes instead of backend/schema.sql
(rendered/envelope/rating_count on notes; author_id/
claimed on rep_grants). The first live note submit
500'd on it (D1_ERROR: no such column: x — the real
notes carry x/y/at like stains). Both tables were
empty (no write had ever succeeded), were dropped and
recreated VERBATIM from backend/schema.sql, and the
smoke then passed end to end. Lesson recorded: live
DDL comes from schema.sql, never from notes. The
FakeD1 harness cannot catch this class — it pattern-
matches SQL text and validates no columns; the live
smoke is the only gate that does, and it did.

Worker redeployed via backend/build.sh +
cf-worker-deploy.py (script + D1 binding DB).
Live smoke 14/14 (shared WO-104/105 script): health;
two accounts registered; A's note read/rated/collected
live (server fold rep 1, noteCount 2); A publishes
SMOKE TEST PRESS #1 (paper p_c5b60b6c81f088f8, print
cost 7) into smoke-test-zone — a dedicated non-game
zone, so no smoke paper stocks a real box; B's box
read verifies it, B takes it into the notebook, a
real zone's box (gastown) does not stock it; server
totals carry paperCount 1. Smoke accounts:
acct-395766ddc1137e01 (publisher),
acct-74d92b2a7edad950 (reader). Smoke artifacts stay
live per the WO-102/103 pattern.

## G4 — §PAPERS manual draft (for Lane D consolidation)

§PAPERS — Law of Root: a paper is a signed manifest
(masthead, publisher key, issue number, pages) appended
to the press ledger; an issue number, once published,
can never be rewritten. Boxes are a view, not a store:
the latest issue of every paper stocked in the zone,
flagship boxes stocking all zones, the RAG first among
equals by presentation rule only — it publishes through
the same flow as everyone. Reach is earned: below T3 a
paper lives in its home zone; T3+ unlocks declared
distribution, decided by the server's fold of your
chain, not by anything the paper claims. Printing
costs (base + per page, dials); the registry records
the charge, your economy pays it. Readers verify every
issue against the publisher's pinned key before a box
shows it; anything that fails verification is withheld,
not displayed. Offline, your notebook is your box.

## Files

- backend/src/press.js (new)
- client/js/systems/papers.js (new)
- backend/src/worker.js (press routes, totals paperCount)
- backend/src/core.js (press SQL — landed with WO-104)
- backend/schema.sql (papers table — landed with WO-104)
- backend/test/fake-d1.mjs (press statements — WO-104)
- tools/wo105_papers_test.mjs (new, 36/36)
- tools/wo104_wo105_live_smoke.mjs (new, live 14/14)
- receipts/WO-105-laneB.md (this file)
- receipts/WO-104-laneB.md (deploy addendum appended)
