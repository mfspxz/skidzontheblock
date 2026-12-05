# SOTA AGENT PLAYTESTING — What the Field Actually Does, and the Pipeline This Factory Is Adopting

*Research report, 2026-11-23. Commissioned after Zack withdrew trust
in suite-only verification: "test, dogfood, run this app, play the
game for realzies… Give it back to me when you'd be proud to charge
me 20 bucks for it."*

*Method: arXiv/IEEE papers, studio engineering write-ups (EA SEED,
King AI Labs, Ubisoft La Forge), GDC coverage, commercial tool
documentation and pricing pages, Hacker News and practitioner blogs,
and the existing SkidZ playtest protocol in this repo. Every load-
bearing claim is cited inline. Where the only source is the vendor's
own marketing, it is labelled MARKETING and treated as unproven.*

---

## 0. The brutal verdict, first

1. **Most "AI playtesting" sold in 2026 is marketing wrapped around
   three real, narrower things:** (a) scripted/behaviour-tree bots
   doing regression and soak, (b) RL/imitation agents doing
   *exploration coverage* inside AAA studios that can afford ML
   teams and days of training, and (c) vision models flagging
   graphical glitches in recorded footage. EA's own researchers say
   plainly that scripted bots "still carry most of AAA testing" and
   RL requires deep expertise and training runs that can take days
   (https://indiebug.dev/articles/ai-playtesting-bug-detection-tools).
2. **No tool on earth verifies "fun."** Every credible source —
   academic, studio, and the games-user-research (GUR) canon — draws
   the same line: automation measures *coverage, friction,
   completion, difficulty and stability*; humans measure whether
   anyone cares. King's celebrated Candy Crush bot does not judge
   fun; it imitates human move choices learned from millions of real
   player states and reports estimated difficulty, and King publishes
   no retention or revenue effect for it
   (https://www.gamesindustry.biz/how-king-is-using-ai-to-speed-up-development-of-new-candy-crush-levels ;
   critical read: http://blog.rottenwifi.com/what-kings-candy-crush-ai-work-actually-showed-at-gdc-2024/).
3. **The approaches that actually ship and survive contact with
   production are boring:** deterministic replay, bots that play
   through the real UI overnight, monkey/chaos input, screenshot
   diffing at known states, telemetry funnels on the first session,
   and structured human think-aloud sessions for everything
   qualitative (https://andrewaltimit.github.io/Documentation/docs/gamedev/testing-qa.html).
4. **LLM/VLM agents that "play the game by looking at the screen"**
   are real research (Voyager, Cradle) and real startups (nunu.ai,
   modl.ai's current black-box product, Razer's GDC 2026 preview) —
   and are, today, slow, expensive per minute, non-deterministic,
   and weakest exactly where SkidZ lives: real-time 2D action with
   timing. modl.ai's own positioning concedes it works best on
   structured UI games (match, narrative, card, turn-based) and that
   fast/timing-critical play "isn't fully supported yet"
   (https://www.vibestackweekly.com/ai-tools-for-game-playtesting-and-qa/).
   Treat any vendor who claims otherwise as selling.
5. **Therefore the pipeline designed in §4 is:** deterministic
   persona bots driving the *real shipped bundle* through *real
   inputs* in a *real browser* (the layer with all the evidence),
   plus screenshot/telemetry oracles (the layer that catches what
   state assertions cannot see), plus a *sampled, non-gating* VLM
   critic for glitch triage, plus the human stranger protocol this
   repo already has — which remains the only E4-grade evidence.
   The agent layer raises the floor. It does not replace the
   stranger. Anyone who says it does is lying to sell something.

---

## 1. What the SoTA actually is, per approach

### 1.1 Scripted / behaviour-tree bots playing the real build — PROVEN, the industry default

- **What:** hand-authored or nav-driven bots execute flows through
  the game's real input path: complete the tutorial, run the level,
  idle at menus, loop a match. Run nightly, in CI, and as soak
  drivers. This is what "automated playtesting" meant for a decade
  before the AI label, and per EA SEED it still carries most AAA
  testing volume (https://indiebug.dev/articles/ai-playtesting-bug-detection-tools).
- **Exemplars:** GameDriver (engine-level input simulation + object
  identification; an official Nintendo Switch middleware provider —
  certification-grade credibility, https://digitalproducer.com/gamedriver-announces-nintendo-middleware-partnership-to-enhance-game-development-on-nintendo-switch/);
  every major studio's internal bot farms; the Witness's "Walk
  Monster" reachability walker, cited inside EA's own papers.
- **Indie-scale proof:** a solo dev's LÖVE game whose `--autotest`
  bot "founds a studio, makes games and ships them, moving the
  cursor and clicking the same buttons you would," runs overnight
  in soak (8×), balance (64×), perf (1×, real time — "only real time
  is honest about frame times") and footage modes, and files a
  morning report of crashes, stuck places and per-screen frame
  times. Two design rules worth stealing verbatim: the bot *reads
  state to decide, but every action goes through the same input a
  player uses*; and the harness *owns the clock* (fixed-step dt)
  (https://www.seraphinesoftware.com/made/how-to-get-a-game-to-play-itself/).
- **Maturity:** production, everywhere. **Cost:** the scripts rot
  when UI/flows change; that maintenance is the real price.
- **Finds:** regressions, softlocks, stuck navigation, crashes,
  perf regressions. **Cannot find:** confusion, boredom, unfairness
  as felt.

### 1.2 RL exploration agents (curiosity / coverage) — PROVEN IN AAA, EXPENSIVE

- **EA SEED, curiosity-driven RL (IEEE CoG 2021):** agents rewarded
  for *novelty of visited state*, not score, learn complex 3D
  navigation and produce coverage data + visualisations designers
  use to spot issues humans missed
  (https://ar5iv.labs.arxiv.org/html/2103.13798?_immersive_translate_auto_translate=1).
- **EA SEED, DRL augmenting scripted testing:** RL complements —
  explicitly does not replace — scripted frameworks; used for
  coverage, exploit-finding, map-difficulty probing in FPS work
  (https://ar5iv.labs.arxiv.org/html/2103.15819).
- **EA SEED, CCPT:** curiosity + imitation learning; agents explore
  *near demonstrated human trajectories*, which is what makes their
  wanderings relevant instead of random, and an exploration-
  conditioned reward filters trajectories containing bugs/design
  oversights (missing collision, glitches) for designers
  (https://ar5iv.labs.arxiv.org/html/2202.10057).
- **The scale argument is real:** EA cites ~500,000 human hours
  (~300 work-years) to hand-test every map/mode combination in
  Battlefield V — coverage is a math problem humans cannot staff
  (https://indiebug.dev/articles/ai-playtesting-bug-detection-tools).
  SEED also reports imitation agents matching RL success after
  20 minutes of training vs 5 hours for RL — demonstrations are the
  cheap on-ramp.
- **Maturity:** production inside EA (Battlefield, Dead Space
  remake per SEED's public record); research elsewhere.
  **Cost:** ML team, GPU training (hours–days), per-game reward
  engineering, and the agent must be re-trained as the game moves.
  **Not transferable to a solo factory** except in its *idea* form:
  novelty/coverage as an explicit objective for a much dumber bot
  (§4, the Explorer persona).

### 1.3 Evolutionary + RL hybrids — PROVEN IN RESEARCH, ONE PRODUCTION ADJACENT CASE

- **Wuji (NetEase Fuxi + Tianjin/NTU, ASE 2019):** evolutionary
  multi-objective optimisation over DRL policies — population
  scored on *both* game score and visited states; four test oracles
  derived from an empirical study of 1,349 real bugs in four
  commercial games (crash, stuck, logic, balance/UX classes).
  Found 3 previously unknown, developer-confirmed bugs in
  commercial online combat games
  (https://nos.netease.com/mg-file/mg/neteasegamecampus/art_works/20200812/202008122020238586.pdf).
  The oracle taxonomy is the stealable part: **is it running? did
  state change? did an invariant break? did a distribution drift?**
- **Maturity:** peer-reviewed, evaluated on real commercial games;
  no public product. Practitioner survey ("Towards Automated Video
  Game Testing: Still a Long Way to Go") found respondents divided
  on feasibility of exactly this class — the title is the field's
  honest self-assessment (https://www.ptidej.net/publications/documents/GAS22c.doc.pdf).

### 1.4 Human-like imitation bots for balance/difficulty — PROVEN AT KING, DATA-GATED

- **King's playtesting bot:** trained on millions of (state, human
  action) pairs to pick the move a human *most probably* picks —
  the anti-AlphaGo: emulate, don't optimise. Outputs per-level
  estimated difficulty/challenge that correlates linearly with
  human difficulty; designers iterate before release; a "tweaking"
  layer proposes level parameter refinements for designer approval.
  King claims 95% reduction in manual level adjustment and 50%
  faster tweaking — vendor-reported, unaudited
  (https://www.gamesindustry.biz/how-king-is-using-ai-to-speed-up-development-of-new-candy-crush-levels ;
  https://gamesbeat.com/king-researchers-talk-about-the-results-of-using-ai-at-gdc-2024/).
- **The gate:** this requires a corpus of real human play. A pre-
  release indie has none. What transfers: (a) the *target* —
  difficulty estimated from agent outcomes, compared against design
  intent per segment; (b) academic versions needing no corpus:
  autonomous agents assessing balance via difficulty spikes and
  skill-vs-chance decomposition on platformers
  (https://arxiv.org/pdf/2304.08699), and procedural *personas*
  (killer/explorer/… utility-defined players) whose developing-goal
  variants give better design insight than fixed-goal agents
  (https://arxiv.org/pdf/2107.11965).
- **Maturity:** production at King; the persona pattern is cheap
  and proven enough to steal today (§4 personas are utility
  personas with names from this game's actual player fantasies).

### 1.5 LLM agents as testers — RESEARCH-GRADE, ONE SERIOUS MMORPG RESULT

- **TITAN (Zhejiang Univ. + NetEase Fuxi, 2025):** LLM agent for
  MMORPG testing with state abstraction, action prioritisation,
  long-horizon action-trace memory with reflective self-correction,
  and *LLM-based oracles* emitting diagnostic bug reports.
  Evaluated on two large commercial MMORPGs (PC + mobile) against
  Wuji and a vanilla ReAct agent on task completion and bug
  detection (https://arxiv.org/pdf/2509.22170v1.pdf). This is the
  strongest published evidence that LLM testers can do useful work
  in slow, menu/quest-heavy games — note: MMORPGs are the *easy*
  case for LLMs (discrete actions, text-rich state, forgiving
  timing).
- **Voyager (NVIDIA/ASU et al., 2023):** GPT-4 agent in Minecraft —
  automatic curriculum, executable-code skill library, iterative
  prompting with environment feedback + execution errors +
  self-verification. 3.3× more unique items, tech-tree milestones
  up to 15.3× faster than ReAct/Reflexion/AutoGPT baselines
  (https://arxiv.org/abs/2305.16291?context=cs). Voyager is a
  *player*, not a tester — but its architecture is the template
  for an LLM *director* that proposes new goals and banks verified
  skills; §4 adopts exactly that shape, with the crucial inversion
  that a proposed session only becomes a gate after a deterministic
  checker verifies it (Voyager's own self-verification step,
  hardened).
- **Indie reality check (HN, 2026):** a solo dev's agentic harness
  for a turn-based browser game — LLM plays, validates features
  against spec, finds unexpected bugs (entering a locked room
  through the back wall). The HN discussion's counterpoint is the
  important part: commenters with deterministic games report
  headless Monte-Carlo simulation (thousands of parallel games,
  parameter sweeps) beating LLM play on cost, speed and balance
  signal — use the LLM where judgement/spec-reading is the point,
  use simulation where volume is the point
  (https://news.ycombinator.com/item?id=47947525).
- **Maturity:** promising, narrow, slow (one LLM decision per
  seconds-scale step), non-deterministic, per-run API cost.
  **Never a build gate.** A discovery tool whose findings must be
  re-proven deterministically before they count.

### 1.6 VLM / general-computer-control agents — DEMO-STRONG, PRODUCTION-WEAK for real-time play

- **Cradle (BAAI et al., NeurIPS 2024 / ICML 2025):** screenshots
  in, keyboard/mouse code out, no game APIs. Completed 40-minute
  RDR2 story missions, built a 1,000-person Cities: Skylines city,
  farmed Stardew Valley, traded in Dealer's Life 2
  (https://arxiv.org/abs/2403.03186?context=cs ;
  code: https://github.com/BAAI-Agents/Cradle). Genuinely
  impressive — and a research framework requiring per-game skill
  curation, grounding models and constant supervision, operating
  far below human speed/reliability in action segments.
- **nunu.ai ("Unembodied Minds"):** multimodal agents that see and
  act in 3D games from natural-language tasks; public demo of an
  agent completing Hogwarts Legacy's tutorial; $6M seed (TIRTA +
  a16z speedrun, YC; $8M total) and claims of hundreds of automated
  tests/month in production at customers — customer names and
  defect data not public, so the production claim is MARKETING-
  adjacent until independently reported
  (https://www.tirta.io/post/nunu-ai-raises-6m-for-ai-agents-dubbed-unembodied-minds-for-game-testing).
- **modl.ai, current product:** pivoted from its original in-engine
  RL bots (the GDC 2023 Unity plug-in era, real customers incl.
  King/N3twork/Nitro, https://www.pcgamesinsider.biz/interviews-and-opinion/73764/meet-the-virtual-gamers-who-test-while-you-sleep-modlai-unveils-ai-testing-bots/)
  to black-box: upload a build, plain-language tasks, vision agents
  play externally, "AI analysts" file severity-scored bug reports
  with video. No public pricing (demo-gated). Best on structured-UI
  games by its own ecosystem's account
  (https://www.switchtools.io/tool/modl ; https://www.vibestackweekly.com/ai-tools-for-game-playtesting-and-qa/).
- **Razer QA Companion-AI (GDC 2026):** zero-integration vision bug
  detection on footage + AI-generated test plans + *previewed* AI
  gameplay agents that select a test, play it, compare expected vs
  actual, return pass/fail (https://www.razer.com/blog/ai-that-plays-to-test-razer-qa-companion-ai-at-gdc-2026).
  "Previewed" is doing heavy lifting: the shipped product is the
  *observer* (watch footage, flag glitches, draft reports); the
  *player* is the roadmap.
- **Maturity verdict for this class:** the observer half (watch and
  flag) is shippable today and §4 uses it, sampled and non-gating.
  The player half is where demos live. For a 2D canvas game whose
  state is fully inspectable, paying a VLM to squint at pixels
  instead of reading state is theatre — *except* as an independent
  check that what the state claims is what a human would see.
  That one job — state-vs-screen disagreement — is worth the money.

### 1.7 Visual regression / screenshot oracles — PROVEN, UNDERUSED IN GAMES

- Capture at *known states*, diff against baselines (pixelmatch-
  family; Playwright's comparator is pixelmatch with YIQ threshold
  + AA filtering + count/ratio tolerances — know which knob does
  what before trusting it: https://argos-ci.com/blog/playwright-screenshot-threshold).
- For canvas/WebGL: `page.screenshot()` captures canvas + DOM
  overlays; determinism is the whole game — fixed seed, fixed
  timestep, frozen animation frame, software rendering
  (`--disable-gpu`, standardised container) for bit-stable frames
  (https://abratabia.com/game-testing/visual-testing.php ;
  https://bramsley.studio/articles/playwright-e2e-testing/).
- EA SEED's CNN glitch-detection on rendered frames is the ML
  version of the same instinct: the screen is evidence the state
  tree cannot forge.
- **Finds:** the exact class that has repeatedly burned this
  factory — system "wired" in state, invisible/wrong on screen
  (owned-but-invisible cosmetics, noon-bright 3 AM, missing
  sprites). Screenshot oracles are how a machine catches a lie
  between systems and pixels.

### 1.8 Monkey / chaos / soak — PROVEN, CHEAP, EMBARRASSINGLY EFFECTIVE

- Random/seeded input streams find an oft-quoted 15–20% more
  defects than regular playtests in practitioner reports, and
  surface the rare-sequence crashes structured tests never reach
  (https://expertbeacon.com/monkeying-around-a-game-testers-guide-to-automated-randomized-testing/).
- Chaos injection (Netflix Chaos Monkey lineage, applied to games
  via MCP/agent harnesses): disconnect network mid-save, force GC,
  simulate low memory/latency, kill subsystems — then verify
  graceful handling (https://www.strayspark.studio/blog/ai-game-qa-playtesting-agents-mcp).
  For SkidZ the load-bearing chaos cases are local: storage wiped/
  corrupted mid-life, tab hidden/throttled, clock jumps, offline
  (the game's own doctrine says offline is the print run).
- Soak: idle soak (title screen 24–72h), gameplay soak (bots
  looping), suspend/resume soak — catches leaks, fragmentation,
  float-clock precision loss and counter wraps that five-minute
  tests structurally cannot (https://andrewaltimit.github.io/Documentation/docs/gamedev/testing-qa.html).

### 1.9 Human playtest science — THE GOLD STANDARD, AND IT HAS A PROTOCOL

- **Think-aloud + silent observation** (GUR canon, UCSC):
  representative *naïve* players, goals not instructions, no help
  (the stuck moment is the data), record screen+face+audio, run
  until saturation; ~5 users surface ~85% of usability issues
  (Nielsen) (https://gur.ucsc.edu/testing-methods ;
  https://code-note-vr.vercel.app/game-testing--and--qa-playtesting).
- **Tissue testers:** first-impression is single-use; a tester who
  has seen the game can never again test onboarding, surprise, or
  first-encounter difficulty (https://gdad.wiki/wiki/game-design/systems-design/playtesting).
  This is why E4 cannot be automated away: the agent has always
  "seen" the game.
- **First-session funnel + time-to-fun:** instrument launch →
  first input → first objective → first meaningful choice → first
  core-loop completion → first reward → return to loop; Roblox's
  published guidance targets reaching the fun within ~5 minutes
  and D1 retention as the FTUE verdict; every event carries build
  ID + channel, funnels compare against the previous build, not
  lifetime averages (https://github.com/tabooharmony/roblox-brain/blob/HEAD/skills/design/roblox-growth-design/references/full.md ;
  https://www.g-less.com/resources/steam-demo-analytics).
- **PlaytestCloud et al.:** remote human panels with AI-analysed
  video/transcripts in ~48h — the commercial form of the above;
  the human is still the instrument, AI only does the paperwork.
- **This repo already has this layer:** docs/PLAYTEST-PROTOCOL.md
  (stranger, offline, think-aloud, governor-receipt export). It is
  correct and it stays. What it lacked is everything *below* it in
  the pyramid running often enough that the stranger's hour isn't
  wasted discovering machine-findable defects.

### 1.10 Adjacent, often confused with playtesting

- **Ubisoft Clever-Commit / Commit Assistant:** ML risk-scoring of
  code changes from a decade of bug history (Mozilla adopted it
  for Firefox). Not playtesting — but proof that *predicting where
  bugs live* from history beats testing uniformly; §4's friction
  log is the runtime analogue.
- **Telemetry-driven live balance:** post-launch funnels, death
  heatmaps, economy source/sink ledgers. SkidZ's governor receipts
  are already this shape locally; the pipeline reuses them as the
  agent sessions' oracle format instead of inventing a second one.

---

## 2. The hype audit (what to disbelieve)

| Claim you will hear | Evidence status |
|---|---|
| "AI agents playtest your game like humans" | Humans: no. Coverage/friction proxies: yes, in narrow genres. Real-time action: weakest case, by vendors' own scoping. |
| "Zero-integration, works on any build" | True for *input + screenshots*. The cost moves to task authoring, grounding failures, and flaky non-deterministic runs that can't gate CI. |
| "Finds fun / measures engagement" | No published method measures fun. Difficulty, completion, drop-off proxies — yes. King publishes no retention effect. |
| "Replaces QA teams" | Every credible studio source (EA, King, modl.ai's own founder) says additive: agents take coverage, humans take judgement. |
| "LLM testers found bugs in commercial MMOs" | True (TITAN, peer-style evaluation, two commercial MMORPGs) — in the genre most favourable to LLMs. Extrapolation to a real-time crime sim is unproven. |
| "RL bots test AAA games in production" | True at EA — with an ML research division, imitation demos, and days of training. Not a product you can buy off the shelf for a canvas game. |
| Tool round-ups listing 10+ "AI QA platforms" | Mostly SEO listicles recycling vendor copy (several 2026 round-ups are themselves AI-generated; one flags exactly that about its sources). Pricing is demo-gated almost everywhere — a tell that per-seat value is unproven. |

---

## 3. What applies to SkidZ (solo factory, HTML5/canvas, headless loop + real browser)

**Structural advantages SkidZ has that AAA doesn't:**

1. The whole game is inspectable JavaScript state *and* a real
   canvas in a real browser — both oracle channels (state and
   screen) are cheap, unlike a compiled 3D title.
2. The loop is already deterministic-dealt (seeded bags, dials,
   dealt nights): personas can be given fixed seeds and their
   outcomes diffed build-over-build — replay determinism most
   studios have to fight for.
3. The governor/receipt system is already a telemetry ledger in
   exactly the shape playtest analytics wants (build-id-stamped,
   player-exportable, local-first per RFC-001 C6).
4. Existing headless suites (107/107 at v11) prove *state*; the
   missing layer was never more state tests — it is *embodied*
   sessions: real inputs, real timing, real screen.

**Structural traps to design around:**

1. **The harness must not become a second, fake game.** If the
   agent drives internal functions, it re-creates the exact failure
   mode that caused this commission (suites green, game broken).
   Rule, stolen from the LÖVE autotest: *read state to decide;
   act only through real input events* (keyboard/pointer via
   Playwright against the served `dist/` bundle — the same bytes
   players get).
2. **Accelerated time lies about feel and about perf.** Run three
   clocks, labelled: SIM (fixed-step fast — balance/soak volume),
   REAL (1× — frame-time and input-latency truth), WALL (real
   browser, real schedule — transit/live-feed checks). Never let a
   SIM result testify about REAL properties.
3. **A VLM critic is a witness, not a judge.** Sampled screenshots
   + "describe anything broken/invisible/confusing" → filed as
   *candidate findings*; a finding only counts when reproduced by
   a deterministic session or a human. No gate ever depends on a
   model's mood.
4. **Fun gets proxies, named as proxies:** time-to-first-verb,
   time-to-first-pay, friction events (idle>20s in first session,
   repeated failed interacts, backtracking loops), death-cause
   distribution vs design intent, voluntary-loop-return rate
   (agent starts a second life unscripted), session completion of
   the full life arc. These are *friction and pacing* metrics.
   The report must never call them "fun scores" without the word
   "proxy" attached.

---

## 4. THE PIPELINE — implementable units

Naming: **WO-P** series. Location: `tools/playtest/` in-repo.
Runner: Node + Playwright (Chromium, software rendering for
visual determinism; one hardware-GPU REAL lane weekly).
Server: the built `dist/` bundle served statically — never the
dev tree. Every run stamps Build-Id from `BUNDLE-MANIFEST.txt`.

### P0 — Harness core (`tools/playtest/harness.mjs`)
- Boots the bundle in Chromium at fixed viewport (1280×800 +
  one mobile 390×844 lane), fixed seed via the game's dealt-seed
  entry, `page.keyboard`/`page.mouse` as the ONLY action channel.
- Read-only state tap: `page.evaluate` snapshots of the public
  game state at 4 Hz + on every governor receipt; the tap never
  writes game state. (If a snapshot field doesn't exist, the
  harness reports it missing — it does not get a cheat API.
  Exception, test-build-only and stripped from release: a clock
  control for SIM mode, following the LÖVE pattern of owning dt.)
- Recorder: input log (timestamped), state snapshots, receipt
  stream, console errors, screenshots (every 5 s SIM / 2 s REAL,
  plus on every receipt, death, dialogue open, menu open), final
  `session.jsonl` per run under `tools/playtest/runs/<build>/<persona>/<seed>/`.
- Oracle engine (Wuji's four, translated): **crash** (page error /
  loop halt), **stuck** (no state-change + no receipt for N s
  while inputs continue), **invariant** (per-system assertions,
  §P3), **distribution** (run-set statistics vs dial expectations,
  §P4). Any oracle hit = session FAIL with the full recording
  attached. No silent retries; flaky = failed, then investigated.

### P1 — Personas (utility players, not scripts with legs)
Each persona = goal stack + utility weights + input skill
profile (reaction delay, misclick rate, reading pause). Scripts
below are *goal pursuits*; the persona re-plans from state each
step, so a build change that breaks a path fails loudly instead
of being walked around by a brittle key macro.
- **P1a STRANGER** — knows nothing: no map knowledge, follows
  on-screen prompts only, reads every dialogue box (dwell =
  text length), misclicks. *The E4 rehearsal.* Gates the funnel.
- **P1b HUSTLER** — pursues money: jobs → promotion → dealing arc.
- **P1c SURVIVOR** — pursues staying alive: food, shelter, sleep
  discipline; avoids traffic/roads at night.
- **P1d DEALER** — full dealing loop: source, bag-check every buy,
  serve, manage heat/witnesses.
- **P1e COMPLETIONIST** — story arc: courts, goof, Night Depot,
  both endings across seeds.
- **P1f CHAOS MONKEY** — seeded random input + random menu
  thrash + tab hide/show + storage corruption at random points
  (chaos cases from §1.8); oracles only, no goals.
- **P1g EXPLORER** — novelty-coverage bot (the poor-man's SEED):
  reward = unvisited (zone × hour × system-touch) cells; produces
  the coverage map diff per build — new unreachable content shows
  up as coverage that never fills.

### P2 — Session scripts (the "for realzies" set; each is a gate)
Written as goal sequences with per-step timeout + success oracle:
1. **FIRST FIFTEEN (Stranger, REAL clock):** boot → create
   character → spawn → first verb → first pay → first food.
   Records the funnel with timestamps (targets in §P4).
2. **A FULL LIFE (Hustler, SIM):** T0→T2 promotion, ≥1 job of
   each kind available at tier, dawn settlement == report.
3. **THE DEAL (Dealer, SIM):** source all four products (incl.
   weed), bag-check, serve each, one burn, one witnessed serve
   with LAW receipt.
4. **EAT OR DIE (Survivor, SIM):** three days, food from ≥3
   sources incl. food bank; hunger never silently capped.
5. **THE NIGHT (Survivor, REAL segments):** sleep at each spot
   tier across seeds; dig/move-on distributions recorded.
6. **DEATH AND AFTER (any, SIM):** die by bus, car, OD, exposure,
   rival — cause on stain == cause on death screen == epitaph;
   haunt; respawn on a sidewalk.
7. **THE COURTS (Completionist, SIM):** grandmother, dealer-court
   (Connection, midnight), goof spoken to law/tribe/dealer with
   each dealt consequence; treaty verdict lands.
8. **OFFLINE IS THE PRINT RUN (Stranger, REAL, network killed at
   the OS/browser level):** full session, zero network requests
   attempted-failed visibly — RFC-001 C3 as a machine check.
9. **RECOVERY (Stranger):** earn, export recovery code, wipe
   storage, restore, totals identical — in the browser UI, not
   the test seam.
10. **SOAK (Monkey + Hustler rotation, SIM 8h + REAL 1h):**
    memory/frame-time slope, no leak trend, no counter wraps.

### P3 — Per-system scorecards (generated per run-set, committed as data)
One row per system — jobs, promotion, dealing, bag-check, food,
effects/powerups, vehicles/transit, witnesses, stealth, factions,
courts/waves, dialogue, story/endings, survival/dawn, death/
haunting, economy/governor, store/appearance, identity/recovery,
lighting/day-night, audio cues (state-claimed), save/load, party/
federation — each scored from session evidence only:
`REACHED` (a persona touched it through input), `WORKED`
(invariants held), `VISIBLE` (screenshot oracle: the screen
changed as the state claimed — the cosmetics/lighting lie
detector), `PACING` (time-to-complete vs target band),
`FRICTION` (stuck/failed-interact count). A system with no
REACHED row in a release run-set is listed as **UNPLAYED** in the
report — the exact sentence this factory kept needing.

### P4 — Gates (fail the build; wired into the bundle lane)
A bundle may not ship (no play-host swap) unless, on that
Build-Id:
- All P2 sessions PASS on ≥3 seeds each (Stranger/Offline/
  Recovery: ≥1 REAL-clock pass).
- Funnel targets (Stranger): first verb ≤ 60 s, first pay
  ≤ 5 min, first food ≤ 8 min, zero unexplained idle > 20 s
  (Roblox's ~5-min-to-fun guidance, tightened to this game's
  first loop; bands are dials in `tools/playtest/targets.json`,
  changed only by a committed, signed edit — never mid-run).
- Death-cause distribution over the run-set: no cause > 60%
  of deaths unless the dial sheet says it should be; spawn-area
  deaths (within 10 s of spawn) == 0. (This gate would have
  caught F3 in Session One automatically.)
- Visual baselines: title, spawn (dawn), street (03:00, must be
  *measurably dark* — mean luminance under threshold, lamp pools
  present), HUD with purse, death screen, win screen — pixelmatch
  within tolerance, dynamic regions masked, software rendering.
- Coverage: Explorer's (zone × system) map ≥ previous release's;
  any regression is a named finding, not a silent shrink.
- Perf (REAL lane): p95 frame ≤ 16.7 ms budget on the reference
  profile (Session One measured 2.897 ms dry vs 16.70 budget —
  keep the margin, report the number), no frame > 100 ms in the
  first fifteen.
- The existing 107-suite state gate still runs; P-gates are
  *additional*. State green + play red = red.

### P5 — VLM critic (sampled, weekly + on any P2 failure)
- Inputs: the failure session's screenshots + a fixed sample
  (spawn, first dialogue, night street, death screen).
- Prompt is a checklist, not a vibe: invisible/missing sprites,
  text overflow, noon-bright night, UI elements overlapping,
  anything the state log claims that the pixels deny.
- Output files *candidate findings* to the queue; each must be
  reproduced by a P-session or confirmed by Zack before it
  becomes work. Budget-capped; never in the ship path.

### P6 — LLM director (monthly, Voyager-shaped, leashed)
- Proposes new persona goals/session scripts from the design
  docs + last month's friction logs; drafts them as P2-format
  scripts. A draft becomes a gate only after it passes on the
  current build *and* a deterministic checker (not the proposing
  model) verifies its oracles are state/screen claims, not
  model judgements. This is how the harness grows without
  growing gullible.

### P7 — Human layer (unchanged, now fed properly)
- docs/PLAYTEST-PROTOCOL.md runs per release candidate, with the
  P-run report attached to the session sheet so the stranger's
  hour is spent on what machines cannot see. Tissue testers are
  never spent on a build that hasn't passed P-gates.
- Dogfood rotation: Zack plays the current live bundle 15 min
  per release on the *live URL* (not localhost) — the pipeline
  records nothing; he files what annoyed him. The $20 question
  ("would you charge for this?") is asked, in writing, on the
  release receipt, and a "no" blocks the version bump, not the
  fixes.

### Sequencing (each unit independently shippable)
P0 → P2.1+P2.8 (funnel + offline first — highest information per
hour) → P3/P4 wiring into the bundle lane → P1 personas in order
a,b,f,d,c,e,g → P2 remainder → visual baselines → soak → P5 → P6.

---

## 5. Costs, honestly

- **Build cost:** P0+P2 core ≈ 2–3 factory lanes; personas ≈ 1
  lane each incremental; scorecard/gate wiring ≈ 1 lane. This is
  real work — roughly the size of one closure wave — not a
  weekend script.
- **Run cost:** SIM run-set (10 sessions × 3 seeds) ≈ tens of
  minutes of local Chromium on this VM (RAM-gated, sequential —
  the box's ≥800 MB rule applies); REAL lanes ≈ 1.5 h wall per
  release; soak is overnight by design. VLM critic: a handful of
  image calls per week — dollars, not tens of dollars, at current
  API prices; the LLM director is one bounded monthly call set.
- **Commercial alternative:** modl.ai/nunu.ai — demo-gated
  pricing (no public list), per-build cloud agents weakest in
  exactly this genre, and your build leaves the building. For a
  canvas game with inspectable state, buying them buys less than
  P0–P4 and rents it forever.
- **Maintenance cost (the one everyone hides):** personas and
  baselines rot when the game changes on purpose. Budget: every
  intentional flow/UI change carries a harness-update line in its
  own work order, or the gate will (correctly) go red and get
  disabled in frustration — at which point the pipeline is dead
  and worse than useless, because it still *looks* alive.

## 6. What this cannot prove (read before believing any green board)

1. **Fun.** Proxies measure friction, pacing, completion and
   return — correlates of fun, not fun. A game can pass every
   gate and be boring. Only strangers settle it (E4).
2. **Comprehension the way a naïve human fails at it.** The
   Stranger persona follows prompts literally; humans misread,
   assume genre conventions SkidZ may violate, and bring
   expectations no bot has. Think-aloud exists because confusion
   has a phenomenology, not just a timestamp.
3. **Taste, tone, and whether the twisted story lands or
   offends.** No oracle for that. Zack + strangers.
4. **Hardware/browser diversity beyond the lanes configured**,
   real-network behaviour beyond the offline/live checks, and
   accessibility (input remapping, colour vision, text scaling)
   — each needs its own explicit lane or human pass; absence from
   this pipeline is not evidence of absence of problems.
5. **Long-tail chaos**: soak + monkey shrink the tail; they do
   not close it. Wuji's oracle framing is the honest ceiling:
   running, unstuck, invariants held, distributions sane — for
   the states actually visited.
6. **The agent's blind spot is the harness author's blind spot.**
   Personas pursue goals their author imagined. The Explorer and
   the LLM director exist to widen that; the stranger exists
   because it can never be widened enough.

**The $20 bar, operationalised:** a build is chargeable when
(a) P-gates green on the shipped Build-Id, (b) the scorecard has
zero UNPLAYED systems, (c) the funnel targets hold for the
Stranger persona, (d) one tissue stranger has completed a full
life offline under the existing protocol without a blocker, and
(e) Zack's dogfood note on the release receipt says "proud:
yes." Anything less is a promising demo with good paperwork —
which is, not coincidentally, exactly what suite-only
verification kept certifying.

---

## Sources (primary first)

- EA SEED curiosity RL — https://ar5iv.labs.arxiv.org/html/2103.13798?_immersive_translate_auto_translate=1
- EA SEED DRL-augmented testing — https://ar5iv.labs.arxiv.org/html/2103.15819
- EA SEED CCPT — https://ar5iv.labs.arxiv.org/html/2202.10057
- Wuji (ASE 2019) — https://nos.netease.com/mg-file/mg/neteasegamecampus/art_works/20200812/202008122020238586.pdf
- TITAN LLM MMORPG testing (2025) — https://arxiv.org/pdf/2509.22170v1.pdf
- Voyager — https://arxiv.org/abs/2305.16291?context=cs
- Cradle — https://arxiv.org/abs/2403.03186?context=cs
- Balance via autonomous agents — https://arxiv.org/pdf/2304.08699
- Playtesting beyond personas — https://arxiv.org/pdf/2107.11965
- Survey: still a long way to go — https://www.ptidej.net/publications/documents/GAS22c.doc.pdf
- King playtesting bot — https://www.gamesindustry.biz/how-king-is-using-ai-to-speed-up-development-of-new-candy-crush-levels ; https://gamesbeat.com/king-researchers-talk-about-the-results-of-using-ai-at-gdc-2024/
- modl.ai GDC 2023 — https://www.pcgamesinsider.biz/interviews-and-opinion/73764/meet-the-virtual-gamers-who-test-while-you-sleep-modlai-unveils-ai-testing-bots/
- modl.ai current product — https://www.switchtools.io/tool/modl ; https://www.vibestackweekly.com/ai-tools-for-game-playtesting-and-qa/
- nunu.ai — https://www.tirta.io/post/nunu-ai-raises-6m-for-ai-agents-dubbed-unembodied-minds-for-game-testing
- Razer QA Companion-AI, GDC 2026 — https://www.razer.com/blog/ai-that-plays-to-test-razer-qa-companion-ai-at-gdc-2026
- Indie critique of the field — https://indiebug.dev/articles/ai-playtesting-bug-detection-tools
- Solo-dev autotest (LÖVE) — https://www.seraphinesoftware.com/made/how-to-get-a-game-to-play-itself/
- HN: agentic harness discussion — https://news.ycombinator.com/item?id=47947525
- QA layers / soak canon — https://andrewaltimit.github.io/Documentation/docs/gamedev/testing-qa.html
- GUR methods (think-aloud) — https://gur.ucsc.edu/testing-methods
- Playtesting circles / tissue testers — https://gdad.wiki/wiki/game-design/systems-design/playtesting
- FTUE funnel / time-to-fun — https://github.com/tabooharmony/roblox-brain/blob/HEAD/skills/design/roblox-growth-design/references/full.md
- Demo telemetry practice — https://www.g-less.com/resources/steam-demo-analytics
- Visual regression for canvas — https://abratabia.com/game-testing/visual-testing.php ; https://bramsley.studio/articles/playwright-e2e-testing/ ; https://argos-ci.com/blog/playwright-screenshot-threshold
- Monkey testing practitioner data — https://expertbeacon.com/monkeying-around-a-game-testers-guide-to-automated-randomized-testing/
- Chaos patterns for game QA — https://www.strayspark.studio/blog/ai-game-qa-playtesting-agents-mcp
- GameDriver / Nintendo middleware — https://digitalproducer.com/gamedriver-announces-nintendo-middleware-partnership-to-enhance-game-development-on-nintendo-switch/
