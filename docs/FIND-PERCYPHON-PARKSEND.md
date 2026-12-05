# FIND — PercyphonAI + Park Send Wreck

*Hunt run 2026-11-23 (CST) under Zack's rule: if he says it exists, it
does. Both targets FOUND. Verdicts use the estate's trinary labels:
PROVEN = artifact in hand / byte-inspected; RECONSTRUCTION = faithful
rebuild, original bytes lost; UNKNOWN = stated, not collapsed.*

---

## TARGET 1 — PercyphonAI · FOUND (PROVEN, three generations)

Zack was right on every surface he named. There are three distinct
Percyphons; the one SkidZ consumes is the Rust engine (generation 3).

### Gen 3 — the Rust deterministic persona engine (the consumable one)

- **What it is:** a deterministic persona/identity engine ("Ghost
  Swarm" core). A persona is a **128-slot vector** derived from
  (master seed, persona index, env) by pure sha256/xxh3 arithmetic —
  no randomness, no network, same inputs → same persona, always.
  Slot 0 is an anchor word; each slot carries a coord (xxh3-128), a
  **ternary valence**, and a **role** (18 PERSONA_ROLES). Plus:
  epigenome slot/lane masks, **Kronenberg copy-on-borrow** of persona
  components (FACE / VOICE / WORDS / STYLE / HANDS / MIND, sources
  never mutated), deterministic browser-fingerprint derivation, a
  redb-backed store (Active → Borrowed → Deprecated → Archived;
  hydration refuses archived), and hash-chained CAS receipts.
- **Interface (all three surfaces wired to the real engine):**
  - Rust library: `PersonaGenerator::generate(index)` (crate
    `percyphonai` 0.1.0; the longtail checkout is v1.0.0).
  - CLI `percy-cli`: `mint`, `mint-for-run`, `hydrate`,
    `fingerprint`, `wear`, `archive`, `verify-receipts`
    (e.g. `percy-cli --db p.redb --log r.jsonl mint <seed> <env> <index>`).
  - MCP server `percy-mcp` (stdio JSON-RPC 2.0), 5 tools:
    `percyphon_generate(seed_phrase, env, index)`,
    `percyphon_hydrate(vuuid)`, `percyphon_fingerprint(vuuid)`,
    `percyphon_wear(base_vuuid, source_vuuid, component)`,
    `percyphon_lane_mask(lane)`.
  - 39 tests green per its README (33 lib + 6 MCP).
- **Epistemic status:** RECONSTRUCTION — rebuilt 2026-10-08 from
  SPEC-PERCY (mined from Zack's `PALANTOUR/crates/pt-percyphon`), and
  **verified byte-identical to the mined original** for
  generate/fingerprint/kronenberg across 12 (seed, env, index)
  combos. Evidence: `~/workspace/full-send/waves/wave-27/percyphonai-rebuild.done.json`;
  ledger seq 638 ("long-001 spec + long-002 PercyphonAI rebuild DONE").
- **Where it lives:**
  - Estate: `~/workspace/longtail/rust/percyphon/` (the rebuild) and
    `~/workspace/longtail/percyphonai/`; spec at
    `~/workspace/longtail/specs/percyphonai-spec.md`; mined original
    at `~/workspace/longtail/mine/PALANTOUR/crates/pt-percyphon`
    (+ `pt-percyphon-mcp`).
  - GitHub: **mfspxz/lucidota-percyphonai** (private, Rust, created
    2026-10-09, updated 2026-10-11) —
    https://github.com/mfspxz/lucidota-percyphonai — plus
    mfspxz/lucidota-percyphon.
  - Drive backup (folder `source-code`): `added-longtail-percyphonai.tar.gz`
    (43,217 B, Drive id `1wg14-txdvnzUR4OWAInfHK0-4PmDoGRP`,
    2026-10-11) — contents listed and README/Cargo read from this
    exact tarball during this hunt — and the variant
    `added-longtail-rust-percyphon.tar.gz` (34,136 B, id
    `1iO9FFuJAwbR0MuZgwjZ4Y1YS4_zNS-p0`). Repomix exports
    `added-longtail-percyphonai.md` (158 KB) in Drive `repomix-packs`.

### Gen 2 — the mined original

`PALANTOUR/crates/pt-percyphon` (Rust, ~90% whiteboard state when
mined; 540 hits in the repomix pack). On disk in the estate (above).
This is the algorithm source the rebuild was verified against.

### Gen 1 — PerCyphonAI v1, the May 2026 Python persona stack

- **What it was:** a 5-gate persona-routing system with 4 permanence
  tiers, immutability triggers on claims/evidence, integrated with
  indy_wiki + evolution_mesh (psycopg3 + PG18 + pgvector). Personas
  live in DB (Northern.Strike T4, Indy_READs T2, Krampus, Mint Jelly,
  Burner Lamb); CLI `cli/perc.py` (identity, persona, handle, surface,
  route, generate, audit, village); HKDF handle derivation; local
  Ollama voice engine. v1 SHIPPED 2026-05-05/06.
- **Where it lives:** Drive folders **`PerCyphonAI`** ×2 (ids
  `12Jv9S9-T-w-1L_K2Rcd3bGN63_Lz--w4`, `1_Uz_JuRUFB8Q1MjetbY7dHYs29BDyqD-`,
  created 2026-05-08) — the inventory shows they hold the source
  tree: `core/`, `cli/`, `scripts/`, `tests/`, `assets/`. Project
  record `PROJ_percyphonai.md` (Drive id
  `1yx5bLA5Gmnkbml75rdaeovyDDbSGgvNA`) and the live-run handoff
  `HANDOFF_2026-05-05_PART4_PERCYPHON_LIVE.md` (id
  `1FsDb079Q-XSeq4HBNFIu-Hqni7ru6w4o`) — both downloaded and read
  during this hunt. Original home was
  `C:\NORTHERN_STRIKE\Indy_READs\projects\PerCyphonAI\` (lost
  Windows machine; Drive folders are the surviving copy).
- **Emails to Kai:** Gmail holds the ontology layer Percyphon runs
  on, sent to Kai Skae <kaiskae@gmail.com>: "Ontolog" (2026-07-14)
  with attachments `GLOBAL_ONTOLOGY_v1_LOCK.md` + `go_v1_board.html`,
  forwarded again 2026-07-21. Three messages match `percyphon`
  mailbox-wide. The "attached to the original Noter" copy was NOT
  isolated: the `noter has:attachment` result page was dominated by
  unrelated recent mail — coverage gap, stated, not smoothed over.

### The GitLab / doggystyle claim

The doggystyle backups ARE in Drive, same `source-code` folder:
`added-remote-repos-doggystyle.tar.gz` (74,454 B, id
`13pT5tYMGm-4cVXRr5m4MJZBloMPwCwas`) + `added-remote-migrations-doggystyle.tar.gz`.
Downloaded and listed: it is the **GitLab ontology-kernel project**
(`.gitlab-ci.yml`, Python `kernel/` — global_ontology, ontology_store,
merkle, policy…). No percyphon-named code sits inside that tarball;
Percyphon's own artifacts are the repos/tarballs above. GitLab itself
is not reachable from this VM (no connector), so the live GitLab
project could not be opened — the Drive backup of it could, and was.

### SkidZ consumption path (WO-11 / RFC-004 §4)

Percyphon generates **identities, not sprites** — it is the
seed/trait layer the character factory was always supposed to sit
on. Concretely: build the crate from `~/workspace/longtail/rust/percyphon/`,
then per resident call `percyphon_generate(seed_phrase="skidz",
env=<block or world seed>, index=<resident #>)` via `percy-mcp` (or
`percy-cli mint`). The returned 128-slot vector + role + anchor word
map deterministically onto WO-11's layered tables (appearance,
clothing, temperament): the same resident generates identically on
every machine and every load — persistent residents with provenance
receipts, which is exactly RFC-004 §4's "deterministic, individually
generated persistent residents." Kronenberg `wear` gives authored
variation (borrow a FACE/STYLE from another persona) without
mutating sources.

---

## TARGET 2 — Park Send Wreck · FOUND (RECONSTRUCTION; original Aug 2026 bytes lost, hashes proven)

- **What it is:** PARK.SEND.WRECK (ParkSendWreck / "parkwreck") — an
  **RTS/GIS ops environment**: entities on a 2D grid, RTS-style
  box selection, run as an organelle workbench — 8-stage pipeline
  (discover → inspect → compose → … → court verdict → archive),
  hash-chained receipts, trinary epistemics, authority tiers,
  quarantine. The named historical failure is **SEL-BOX-ADD**:
  box-select-add originally swept in quarantined/out-of-authority
  entities and duplicated entries; `pw-grid` preserves the buggy
  `add_unfiltered` as the reproduction and `add` as the fix.
  `psw-arts-crafts` is its **rendering organelle**: grid state +
  selections → deterministic SVG maps ("the visual layer of the
  RTS/GIS workbench"). The product line behind it: the **Shambhala
  parking/GIS system + parking APK** (recovery dossier, ledger
  seq 255); the Gemini review (below) describes 1,823 real ArcGIS
  features loaded into a SurrealDB relationship graph (Salmo estate
  boundary enforced).
- **Zack's framing, confirmed by the code:** the RTS parking
  algorithm is not a parking feature — `pw-grid`'s placement model
  (grid entities + authority-filtered box ops + quarantine) and
  arts-crafts' pure deterministic rendering generalize directly to
  **painting assets and populating NPCs**. Parking was the first
  surface, not the scope.
- **Where the backup lives (the zip-class artifact):**
  - Drive folder `source-code`: **`park-send-wreck.tar.gz`**
    (70,450 B, Drive id `1MP5_1lv0U_2AjDjWi-1XOLaU48V5bZ-a`,
    created 2026-10-11T22:15Z). Downloaded, listed, and read during
    this hunt: 19 crates (`psw-archive/arts-crafts/cockpit/court/
    forge/lab/observatory/parity/pipeline/quarantine/reconstruction/
    redteam/workbench` + `pw-domain/grid/host/manifest/organelles/
    plugin`), `docs/PSW-CANON.md`, manifests, receipts.
  - Same folder: `wreck.tar.gz` (142,133 B, id
    `1EflRCqOrwvU3D957YMuPvw3152Q-R3vS`), `shambhala.tar.gz`
    (86,525 B, id `14ntkhMEEjFK5bjhqwPIE3_6RXL5MPGud`); repomix
    exports `park-send-wreck.md` (346 KB) and `wreck.md` (475 KB)
    in `repomix-packs`; `VM_Backup_20261012_wreck.tar.gz.part-aa/ab`
    (~1.02 GB total) in Drive `VM-Offload`.
  - Estate: full checkout at **`~/workspace/park-send-wreck/`**
    (git HEAD `e2bc085`), git bundles at
    `~/workspace/backups/20261009T141146Z/git/park-send-wreck.bundle`
    and `20261011T033259Z`, plus the github-push bundle.
  - GitHub: **mfspxz/lucidota-park-send-wreck** (public, Rust,
    "PARK.SEND.WRECK ops environment", created 2026-10-09, updated
    2026-10-11) — https://github.com/mfspxz/lucidota-park-send-wreck —
    and the sibling **mfspxz/lucidota-wreck** ("Wreck: deterministic
    agent change-governance protocol"), which has live CI as of
    Nov 2026 per Gmail notifications.
- **Epistemic status (its own canon, PSW-CANON.md + PRESERVATION.md):**
  the Aug 2026 original is **NOT restored — hashes known, bytes
  missing**. Provenance: ChatGPT chat "Recreate Parks End Wreck"
  (2026-08-24) + Aug 22 research dossier record a source ZIP dated
  Aug 16 (SHA-256 recorded there), proven HEAD `4542dfd9`, branch
  `feat/workbench-ontological-execution`, proven APK + Linux binary
  hashes, and the SEL-BOX-ADD failure name (also ledger seq 265).
  The tree in the tarball/GitHub/estate is the 2026-10-07→09
  reconstruction: subsystem semantics (court thresholds, quarantine
  signals) are DESIGNED, grid/receipt/domain behavior is
  RECONSTRUCTION, byte-proof is explicitly NOT claimed.

### The Gemini trail (exact pointer for the main-chat excavation)

Local haul already on disk: `~/workspace/gemini-haul/corpus/`
(captured 2026-11-23). Four chats name it:

- **Corpus 004 — "ParkSendWreck Native App Rescue"** ← the one.
  Zack uploaded **`handoff.zip`** into this Gemini chat (the chat
  text shows its contents: SHA256SUMS, LOG, VERIFY_RECEIPT_FINAL,
  crates, handoff) and Gemini reviewed "the parkwreck GIS and
  plugin ecosystem" from it — ArcGIS→SurrealDB load, native
  TcpStream HTTP client, store_recovery/authority_commands tests,
  deferred Android NDK + atomic dataset swap. **Excavation
  instruction: pull this conversation verbatim, and hunt the
  original `handoff.zip` attachment in the Gemini account — the
  text haul does not carry attachments.**
- Corpus 001 — "Low-Spec AI UI Asset Generation": contains "The
  SD 1.5 Prompt Recipe for 'Park Send Wreck'" (the asset-painting
  thread).
- Corpus 026 — "Direct and Grounded Communication": park-send-wreck
  named in the repo census.
- Corpus 073 — "DevSecOps Project Triage and Commercialization
  Prompt": Park Send Wreck triaged repeatedly.

### SkidZ consumption path

WO-18's dealt parking is Park Send Wreck's first in-game surface
already (parking geometry, per RFC-004 §4). The full consumption:
port `pw-grid` semantics into the world compiler — grid entities
with authority/quarantine flags and the *fixed* box-add — as the
placement engine for street assets and NPC population (paint a
block, populate it, receipts per placement via `pw-domain`'s
hash-chained Receipt). Source of truth for the port:
`~/workspace/park-send-wreck/crates/pw-grid` +
`crates/psw-arts-crafts` (rendering) — local, buildable, no download
needed.

---

## Coverage statement

Searched, in Zack's order: (1) **ledger** — full grep of `~/ledger`
incl. backups (hits: seq 255 dossier, seq 265 PSW proven record,
seq 638 percyphon rebuild, Oct 9 repo census naming
lucidota-percyphonai + lucidota-park-send-wreck + lucidota-wreck);
(2) **Drive** — full inventory, 96,825 rows, name-field exact +
fuzzy + token search for percyphon / percephon / persephone /
park send / parksend / wreck / doggystyle / shambhala; six binaries
+ docs downloaded and inspected (4 tarballs listed file-by-file,
READMEs/canon/project records read); PerCyphonAI folder children
enumerated from the inventory; (3) **estate** — `~/workspace/longtail`
(mined original, rebuild, spec), `~/workspace/park-send-wreck`
checkout + bundles, `~/workspace/gemini-haul` corpus full-text;
(4) **Gmail** — queries percyphon (3 msgs), `noter has:attachment`
(first page only — gap stated above), park send wreck, shambhala,
doggystyle, wreck; (5) **web/GitHub** — GitHub MCP repo search
verified both repos live; public web search returned nothing on
either (private/unindexed — expected, not evidence of absence).

NOT covered: the live GitLab doggystyle project (no connector —
its Drive backup was inspected instead); Gemini account attachments
(handoff.zip itself — pointer left for the excavation above); the
recorded SHA-256 of the original Aug 16 PSW source ZIP (it lives in
the Aug 22/24 ChatGPT records, not in anything reachable here).

*Artifacts pulled during this hunt sit in
`~/workspace/find-percyphon-scratch/` (Drive downloads + extracted
trees) for the coordinator's reuse.*
