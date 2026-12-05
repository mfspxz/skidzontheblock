# EPIC3 — RECOVERED CANON

What already existed before the Dec 4, 2026 living-world order, where it
lives, and what is genuinely new. Ternary discipline: FOUND = read with my
own eyes this session; CITED = attested in memory/ledger records I read;
NOT FOUND = searched and absent in the coverage stated at the bottom —
absence is not proven, only unlocated.

## (a) PIG CANON — FOUND, extensive

The pigs were designed, art-boarded, rostered, coded, and test-proven in
Nov 2026. The operator's Dec 4 proportions/mix are NEW law layered on top.

- **Order + roster (2026-11-23, Zack):** "The pigs are mandatory they are
  the whole enemy's list." Roster: `~/workspace/skidzontheblock/docs/ENEMY-ROSTER.md`
  (wsign-signed .sig alongside). Memory record: `memory/2026-11-23.md#L2275`.
- **Official art boards (operator-supplied concept art):**
  `client/assets/enemies/official/chauvinist-pigs.png`,
  `pig-powers.png`, `hobo-warmage-concept.png` (warmage PARKED by Zack —
  concept only, do not build).
- **The roster (ENEMY-ROSTER.md):**
  - Pig Powers: Skypig (SkyTrain overlord), Greenpig (gang-squad
    commander — the "green men" escalation), Mallpig, Biipig (bylaw,
    "City Compliance" — the operator's Dec 4 "bipigs (bylaw) green pigs"
    maps here + Greenpig), RCMPig (port enforcer), SWATPig,
    Undercoverpig, Inbro Society Pig.
  - Base ranks (WO-9): street cop, train pig. Cop shop = "a giant muddy
    pig pen" (WO-9, WORK-ORDER-WORLD-EXPANSION.md).
  - Chauvinist Pigs (WO-12 harasser roster): Skid, Construction Worker,
    Suit Guy, Canucks Fan, Lounge Lizard, Old Man — behaviour dealt by
    role and place per RFC-004 satire rules.
- **Code (Wave B, commit d808c0d2, 2026-11-24):**
  `client/js/systems/pigs.js` — 16 pigs as data + two behaviour machines
  (authority, harasser) driven by behaviour + event history only;
  jurisdiction/powers enforced by `canAct`; the RFC-004 invariant (no
  identity-keyed hostility) is test-proven (`tools/pigs_test.mjs`, 28/28
  at landing). Memory: `memory/2026-11-24.md#L579`. Status at landing:
  module complete, NOT wired into the live tree — wiring is EPIC3 work.
- **Design dossier:** `docs/features/F13-cop-pigs.md` — pigs are "literal
  big fat anthropomorphic pigs — glamorous, femme, drag, fishnets, queer,
  and competent" (KIMI-V1-SCOPE, binding); cop-radio vocab canon: Goop
  Badger, Breeki, 6up, "7 up yo check yo sprite", "SODA! SODA!"; LAW is a
  meter-driven patrol pressure, never spawn-in-view.
- **Registry/sheeting:** commits abe15cca, 2b19d650 (PIGS_DIALS registry
  consts; suite pigs 29/0), aec490ca (PLAYTEST-NPC-DENSITY: "PIGGY cars"
  in the entities world).
- **Stadium arcade concept (2026-11-23):** pig denizens throughout;
  "the arcade is the biggest pig pen, even bigger than the cop shop"
  (Zack) — `~/workspace/cutecity-rebuild/arcade-assets/stadium-arcade-downs-venue-concept-01.jpg`,
  memory `memory/2026-11-23.md#L2302`.
- **NEW in Dec 4 order (not prior canon):** the numeric proportions
  (1.5–1.8× height, 1.5–4× fat), the 50/30/20 spawn mix, the Super Pig
  (North Van dynastic, 2%, skinny-tall), and "pigpigs" as a named class
  (mapped to the base street-cop body in the asset DB).

## (b) PRIOR VEHICLE / WEAPON / NPC LISTS — FOUND in code and work orders

- **Vehicles already in game** (`client/js/v1-entities.js`, main repo):
  weighted traffic table — car 28, taxi 10, pedicab 8, ups/fedex/amazon/
  canada-post/transport 7 each, cybertruck 6, plus creepy-van and
  spray-box ("Spray-paint box truck", hot pink). Cybertruck has a full
  behaviour: reckless-swerve events with a warning-notice discipline
  (LIVE-DEFECT fix 2026-11-23). Vehicle names/colours canon in the same
  file. EPIC2's Figma pass added vehicle sprite masters (release/epic2/
  FIGMA-PASS.md).
- **Fleet dossiers:** `docs/features/F12-traffic-fleet.md`,
  `F14-service-vehicles.md`, `F11-rides-roster.md`, `F06-npc-population.md`
  (all 2026-11-22 comparative drafts, owner-synthesized).
- **Street population already dealt:** `client/data/street-life.json`
  (WO-10) — corners, roles, OD/fight/arrest ambient life, density dials;
  `client/data/npc-routines.json`; `client/js/systems/streetlife.js`,
  `npc.js`, `appearance.js`, `gender.js` (WO-12 gender system).
- **Weapons:** no prior dedicated weapons roster found in the searched
  docs/code — the Dec 4 list is the first full weapons canon (shop/stash
  item infrastructure exists: `client/js/systems/store-catalog.js`,
  economy.js). Marked accordingly in the asset DB (OPERATOR, new).

## (c) PERCYPHON — FOUND, three generations; RUNS (verified this session)

- **Gen-3 (consumable) — deterministic Rust persona engine:**
  `~/workspace/longtail/rust/percyphon/` (crate `percyphon` v1.0.0; bins
  `percyphon` CLI + `percyphon-mcp`), mined original at
  `~/workspace/longtail/mine/PALANTOUR/crates/pt-percyphon`, standalone
  copy `~/workspace/longtail/percyphonai/`, GitHub `mfspxz/lucidota-percyphonai`
  (private). 128-slot trait vector from (master seed, index, env) via
  sha256/xxh3; ternary valence; 18 roles; identity trunk slots 0–27;
  epigenome masks; Kronenberg copy-on-borrow (FACE/VOICE/WORDS/STYLE/
  HANDS/MIND); redb store; hash-chained receipts. Spec:
  `~/workspace/longtail/specs/percyphonai-spec.md`. Recovery doc:
  `docs/FIND-PERCYPHON-PARKSEND.md` (signed, commit 9512d1c).
  Memory: `memory/2026-11-23.md#L2315`, `#L839` (WO-07: byte-for-byte
  oracle match 5/5 persona hashes; determinism proven across processes).
- **VERIFIED RUNNING (this session, 2026-12-04):** `cargo build --release`
  exit 0 (log: `epic3/percyphonai/cargo-build.log`); the built CLI minted
  persona `0x4515ebcdb6dbb062` for seed "skidz-epic3" env "dtes" index 2
  with hash-chained receipt `45df04d1…` (demo store + receipts under
  `epic3/percyphonai/`). Source installed at `epic3/percyphonai/`
  (copy of the canonical crate's src + Cargo.toml).
- **In-game JS port (Wave B, commit d808c0d2):**
  `client/js/systems/charactergen.js` — byte-identical derivation to the
  Rust engine, proven against golden vectors generated from the engine's
  own Rust code (`tools/fixtures-percyphon-golden.jsonl`; 768/768 slot
  coords/valences/roles identical). **Re-run this session:
  `tools/charactergen_test.mjs` = 14 passed, 0 failed**; 200 residents =
  200 unique vuuids; all 2,654 layer files named by 200 residents exist
  on disk. Live invocation produced resident #1 for seed "skidz-epic3":
  anchor "miragelight", trunkRole anchor, temperament sunny, appearance
  hood_grey / slicker_yellow / shorts_khaki / runners_white / bag_shoulder.
- **Gen-1 (May 2026, Python) — the "older Diogenes" line:**
  Diogenes **RFC-090-PERCYPHONAI** is the design authority the spec cites.
  Python stack in `~/workspace/longtail/mine/scripts/`:
  `percyphon_engine.py` ("5000 Personas × 128 Slots. PROVEN Operator
  Ground Truth v1.0" — the 5,000 cap is the Python village line, not the
  Rust engine), `percyphon_village_seed.py` (**the population-generation
  algorithm**: deterministic village seeder — seed list → Percyphon
  scaffolds → `lucidota_go.percyphon_village` upserts, xxHash128-style
  coords from SHA-256[:16]), `percyphon_kernel_bridge.py`,
  `percyphon_vuuid_generator.py`, `absurd/percyphon_worker.py`. Gen-1
  also survives in two Drive PerCyphonAI folders + PROJ_percyphonai.md +
  HANDOFF_2026-05-05_PART4_PERCYPHON_LIVE.md (CITED from memory
  `memory/2026-11-23.md#L2388`; Drive folders not re-opened this session).
  `diogenes-kernel` Rust crate also present at
  `~/workspace/longtail/rust/diogenes-kernel/`.
- **WO-11 consumption path (canon):** Percyphon is the seed/trait layer,
  NOT a sprite maker — `percyphon_generate("skidz", world seed, resident #)`
  → stable trait vector + role mapped onto WO-11's appearance/personality
  tables; same resident every load, with receipts.

## (d) LEGEND ENEMIES — partially FOUND

- **MRSA:** FOUND as a street presence, not yet a boss. WO-10:
  "MRSA mutants" (`docs/WORK-ORDER-WORLD-EXPANSION.md:133`); dealt at
  Oppenheimer Park in `client/data/street-life.json` (role/type: mutant,
  all hours, thinning at midday, full cluster at night; voice line "MRSA
  took the arm's looks, not the arm."); receipt `receipts/WO10-STREET.md`.
  The **Literal Giant MRSA Man** as a singular boss is the Dec 4
  escalation — new.
- **Reptilians:** FOUND. `client/data/sewers.json` cryptids (WO-14):
  The Reptilian ("The tall one, standing in the trunk main, polite as a
  landlord"), The Grey, The Mole Elder — with a full evidence-chain spawn
  model (tracks → sounds → glimpse → body; 0.06 × 0.18 × 0.045 per type
  per night, storm ×1.8, max 1 body/night). Receipt
  `receipts/WO14-SEWERS.md`.
- **Illuminaughty:** FOUND in substance as **The Robed Ones**
  (`illuminati-cultist`, sewers.json): chalk eye sigils on the Cordova
  main, chanting in an unknown meter, "They were holding a meeting.
  Minutes were being taken." WO-14 order text: "spawning Illuminati
  cultists, mole people, reptilians, and aliens. This is also important."
  The name "Illuminaughty" is the Dec 4 (re)naming.
- **Sticky needle guy:** NOT FOUND in searched sources. No description
  exists in the repo docs/data, memory, or receipts searched. The asset
  DB entry is authored fresh from the operator's name (marked as such).

## (e) RADIO / MUSIC — prior work FOUND is SFX/voice only; stations are NEW

- `docs/features/F30-sound.md` + `client/js/audio.js`: four-track music
  set (title/explore/night/chase), 88 imported audio files incl. 79 SAPI
  voice clips from the jam build; WO-20 plan = spatial panner pool,
  dynamic music stems by zone and hour (4 layers × 3 zones × day/night).
  No GTA-style station system, no MIDI work, no Vancouver-music catalog
  existed. The six Dec 4 stations + catalog in the asset DB are new,
  designed to ride the WO-20 stem/panner runtime.

## Zone canon already in the work orders (WO-10, FOUND)

Pigeon Park NW corner + street north = smokes sellers; Hastings north
side east, Main north of Hastings, Gore north of Hastings = "the native
hustles"; VANDU, OPS, InSite placed and functioning; Piss Alley needs
piss; Ken Sim conga lines (13–25, "Ken Sim! Prz herp!", chanting
"bro bro bro bro"). Dec 4 extends this geography (Carrall gangs/pub,
shelter strolls, Dogs Heavens at OPS/Insite + Gore south, Chinatown
triad elders) — new rulings layered on WO-10's map, no contradiction.

## Coverage statement (what was actually searched)

Repo `~/workspace/skidzontheblock` (docs/, client/js, client/data,
receipts/, FACTORY-QUEUE.md, git log --all, worktrees: main,
skidz-bundle12-scratch, skidz-release-closure, skidz-release-v16,
skidz-wo1718-scratch, skidz-wt-corners; stash empty; branches main +
two release branches only), release worktree epic2 files, estate memory
(`muse.memory_search`, 3 queries + the Nov 23–24 daily logs it surfaced),
`~/workspace/longtail` (rust/percyphon, percyphonai, mine/scripts, specs),
workspace top-level listing, chat list (dev work consolidated in main
chat Nov 22–24; no separate SkidZ side-chat titles exist). NOT searched:
full chat transcripts beyond the main-chat record summarized above,
Gmail, Drive contents (Percyphon Gen-1 Drive folders are CITED from the
Nov 23 hunt, not re-opened), Hypertimeline. A "NOT FOUND" above means
absent from THIS coverage only.
