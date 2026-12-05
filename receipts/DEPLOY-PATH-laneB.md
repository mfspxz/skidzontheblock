# Receipt — DEPLOY PATH FIRST-CLASS (Lane B, Wave 13)

Status: DONE — helper extended, flagship migrated onto
it, proof by redeploy green. The debt named in the
WO-301 receipt ("the estate deploy path carries KV and
D1 bindings ONLY") is closed: Durable Object bindings
and migrations now ride the same helper and the same
deploy run as KV/D1.

## Unit 1 — the helper learns the whole surface

`~/workspace/skills/cloudflare/bin/cf-worker-deploy.py`
gains four flag families, all in the same settings
surface as the existing --kv/--d1:

- `--do BINDING:ClassName[:script_name]` —
  durable_object_namespace bindings.
- `--migration TAG:Class[,Class...]` — a migration
  step (new_sqlite_classes), DECLARED PERMANENTLY in
  the deploy command and APPLIED EXACTLY ONCE: before
  uploading, the helper lists the account's DO
  namespaces and drops any class already namespaced
  under this script (stderr note names the namespace
  id). If every step empties, no migrations key is
  sent. Proven against the live namespace list before
  any deploy: flagship v1-zones → skipped; gastown
  v1-zones → skipped; a fresh class → a real step; a
  mixed list → only the fresh step survives.
  Class names are per-script — an early draft of the
  guard hard-failed on a same-named class under a
  DIFFERENT script; the live estate refuted it (the
  flagship and gastown both own a ZoneRoom namespace,
  ab40dfc3… being gastown's), the guard was corrected
  before it ever carried a deploy.
- `--var NAME=VALUE` — plain_text bindings.
- `--secret NAME` — secrets by preservation (below).
- All list flags now flatten repeated occurrences
  (plain argparse nargs="*" silently kept only the
  last repetition — a deploy script that repeats
  --var per line would have shipped one var).

Secrets: the first flagship attempt through the new
flags was refused by the API, error 10021 — "invalid
or missing text property for binding
OPERATOR_PRIVATE_KEY_JWK". A secret_text entry on the
script-upload path REQUIRES a value, and the value
must never pass through a deploy (secret freeze). So
--secret is a preservation declaration: the helper
(a) verifies BEFORE upload that each declared secret
exists in the live settings as secret_text, failing
closed with the set-secret.py instruction if one is
missing, and (b) omits secrets from the upload
metadata, which the API preserves — estate-proven
before this wave: the WO-402 redeploy (operator-kit
one-off, no secret entry) left the flagship's
operator key live and signing. The failed 400 was
atomic; settings and health were re-read unchanged
before the corrected run.

The flagship's deploy is now `backend/deploy.sh`:
build.sh, then ONE helper run declaring the whole
live surface — account, compat date 2024-11-01 (the
LIVE value; wrangler.toml's 2026-10-01 is stale and
was NOT followed), D1 39e813dd…, ZONE→ZoneRoom,
migration v1-zones:ZoneRoom, the eight plain_text
vars (rate limits, store provider, block identity,
operator key id + public key, the federation peer
list), and --secret OPERATOR_PRIVATE_KEY_JWK.

## Unit 2 — proof by redeploy

BEFORE (captured first): settings (compat
2024-11-01; D1 39e813dd…; DO namespace
70b85d58646143bc895518beecd63672; the operator
secret present as secret_text; eight vars), /health
on both blocks, /v1/block on both, flagship totals
for the WO-402 account (rep 30, cashHandled 488,
envelopeHead d4f1e904526320f3, travelCount 1),
gastown standing for its WO-402 account (weightedRep
15, the night-runner outfit carried), the smoke-zone
state read (tick 43), wo301_live_smoke 6/6,
wo302_live_smoke 9/9.

REDEPLOY: `sh backend/deploy.sh` — build 308,981 B;
the helper's own output records the surface:
bindings [d1:DB, plain_text ×8,
durable_object_namespace:ZONE],
secrets_preserved [OPERATOR_PRIVATE_KEY_JWK],
migrations null (v1-zones correctly skipped, its
namespace named in the note).

AFTER: settings re-read — compat unchanged, D1 id
unchanged, DO namespace_id UNCHANGED
(70b85d58646143bc895518beecd63672), the secret still
present as secret_text, all eight vars present.
/v1/block byte-identical on the flagship. Totals
byte-identical (same envelopeHead). Gastown standing
identical (same arrivalId arr_468bfadd96a093be,
weightedRep 15, carried outfit). Gastown totals for
the travel account still 404 unknown-account — same
as before: an arrival is a federation standing, not
a governor account. Zone state: the smoke-zone
counters CONTINUED across the redeploy (tick
43 → 109, joins 4 → 8, resumes 2 → 4 through the two
smoke pairs) — DO storage continuity in fact, not
just a settings line. wo301_live_smoke 6/6 and
wo302_live_smoke 9/9 against production after the
redeploy. No binding identity moved; the STOP
condition never triggered.

Boundary, stated: the battery proves the secret
binding's PRESENCE in settings and every behaviour
the brief named; it does not mint a fresh attestation
(the WO-402 smoke's act), so the signing path itself
was not re-exercised this wave — it was proven at
WO-402 and its key material was never in this
deploy's transit.

## Unit 3 — runbook (the one-surface story)

For the next operator:

1. Bindings are declared in ONE place per Worker.
   For the flagship that is `backend/deploy.sh` —
   every binding, var, the migration, and the secret
   by name, as cf-worker-deploy.py flags. A block
   spun from the operator kit declares the same
   surface in its own deploy script the same way.
2. Deploy is ONE command: `sh backend/deploy.sh`
   (build + upload + the helper's surface summary on
   stdout; skip/preservation notes on stderr).
3. Migrations are forever in the command: declare
   `--migration TAG:Classes` once; the helper applies
   it on the first deploy and skips it, by namespace
   id, on every later one. A NEW class gets a NEW tag
   in the same place.
4. Secrets never ride a deploy: declare `--secret
   NAME`; the helper refuses if it is not live, and
   the upload omits it. Set or rotate values only via
   set-secret.py (value on stdin).
5. The verification battery after any deploy:
   settings re-read (compat, database_id,
   namespace_id, secret presence), /health,
   /v1/block, a totals read, a federation standing
   read, a zone state read, and the wo301 + wo302
   live smokes. Identity numbers must match the
   pre-deploy capture exactly.

Versioning boundary: the skills tree is not a git
repository, so the helper change itself is
unversioned estate tooling; it is Ed25519-signed
into the proof-ledger manifest, and this receipt +
backend/deploy.sh (committed in this repo) record
its interface in full. operator-kit/deploy-oneoff.py
remains for kit-shaped JSON configs; new work uses
the helper.

## G4 manual draft — §THE DEPLOY PATH (for Lane D)

> ## THE DEPLOY PATH
>
> **How.** A block's server is one Worker, and its
> deploy is one command: `sh backend/deploy.sh`. The
> script builds the bundle, then runs the estate
> deploy helper once, declaring the Worker's whole
> settings surface in that single run — the D1
> binding, the zone Durable Object binding, the
> object migration, every configuration var, and the
> operator secret by name. The helper prints the
> surface it sent; notes about anything it skipped
> or preserved go to stderr, where a human reads
> them.
>
> **Why.** The first zone deploy taught the estate
> what a partial surface costs: the old helper
> carried only KV and D1, so the Durable Object
> binding rode a one-off upload — and any later
> deploy through the standard path would have
> silently stripped it, because an upload replaces
> the binding set with exactly what it declares.
> Declaring everything in one place, in one run,
> makes the deploy reproducible by whoever holds
> the repo, and makes "what is this Worker bound
> to" a question with a file for an answer.
> Migrations follow the same rule: the command
> declares the migration forever, and the helper
> applies it exactly once — it checks the live
> namespaces, and a class that already has one
> under this script is skipped by name and id.
> Secrets never travel at all: the deploy names
> the secret, verifies it is live, and omits it
> from the upload, which the platform preserves —
> the value is set once, through the secret tool,
> and no deploy can leak what it never holds.
>
> **ELI25.** Deploying used to be two trips: the
> normal one, plus a hand-carried suitcase for the
> piece the normal trip couldn't hold — and
> forgetting the suitcase meant the piece vanished.
> Now the packing list is written on the suitcase
> itself, the truck checks the list before it
> leaves, and the one thing that must never be
> packed — the key — is verified to already be in
> the house before the truck rolls.
