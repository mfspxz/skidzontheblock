# THE GOLDEN STANDARD — Escape Velocity Nova × Hotline Miami

A sourced dev-pattern brief. These are the two games SkidZ is
judged against: one programmer + a fan team with a data file
(EV Nova), and two people in an apartment with GameMaker
(Hotline Miami). Both out-shipped studios a hundred times
their size. This brief records how, what they got right that
bigger studios got wrong, what they got wrong that we refuse
to repeat, and the ten patterns SkidZ steals outright.

Sourcing discipline: every load-bearing claim carries an
inline source. Anything I could not source is marked
**UNVERIFIED** and is design opinion, not fact.

---

## PART I — ESCAPE VELOCITY NOVA (Ambrosia Software / ATMOS, 2002)

### How it was built

- *Escape Velocity Nova* was released March 19, 2002 for Mac
  OS 9 / OS X, and ported to Windows on July 11, 2003.
  (https://en.wikipedia.org/wiki/Ev_nova)
- The split of labour is the whole lesson: **Matt Burch
  programmed the engine** — he had programmed all three EV
  games "in their entirety except for the registration system
  and various libraries" — while **ATMOS, a group of Tasmanian
  students** (Dafydd Williams, Jason Cook, Scott Vardy),
  built the scenario and graphics. Andrew Welch directed /
  managed the project. Burch programmed Nova "while also
  working a second job as an engineer."
  (https://en.wikipedia.org/wiki/Ev_nova ;
  https://en.wikipedia.org/wiki/Escape_Velocity_(video_game))
- Nova *began as a fan plug-in* for EV Override in July 1998,
  called *Override Nova*. Ambrosia saw the forum posts,
  contracted ATMOS in July 2000, and turned the plug-in into
  the sequel's scenario. Development from Override took
  ~12 months plus ~8 months of beta testing. Both EV sequels
  originated this way — as fan plug-in projects recruited
  wholesale. (https://en.wikipedia.org/wiki/Ev_nova)
- It was **shareware**: a 30-day trial, enforced in-fiction by
  Cap'n Hector, a character who reminds you to pay and, in
  unregistered copies past the trial, attacks you; storylines
  stop about two-thirds through and plug-ins are disabled
  until you register. (https://en.wikipedia.org/wiki/Ev_nova ;
  https://en.wikipedia.org/wiki/Escape_Velocity_(video_game))

### Data architecture — the actual golden standard

EVN is not a game with data files. It is a data file with an
engine attached. The primary source is Matt Burch's own
*EV Nova Resource Bible* (last revision 2006), published
freely by Ambrosia so anyone could build content:

- **Everything is a typed resource with a numeric ID.**
  Ships (shïp), outfits (oütf), missions (mïsn), systems
  (sÿst), persons (përs), governments (gövt), descriptions
  (dësc), string lists (STR#) — all live in Macintosh
  **resource forks**, IDs starting at 128. Hard engine caps
  are documented like physics: max 1,000 missions, max 768
  ship classes, max 1,024 person types, **10,000 mission
  bits**. (https://andrews05.github.io/evstuff/guides/evnbible.html ;
  https://andrews05.github.io/evstuff/guides/resourceidguide.html)
- **Plug-ins override by ID.** "Any resources in a Nova
  plugin file automatically replace same-numbered resources
  in Nova's main files. Resources are loaded from the 'Nova
  Files' folder first and then resources from the 'Nova
  Plug-Ins' folder are loaded." That one rule — same ID wins,
  later layer wins — is the entire modding architecture, and
  it produced total conversions for two decades.
  (https://andrews05.github.io/evstuff/guides/evnbible.html)
- **Nova control bits (ncb's) are the scripting language.**
  10,000 boolean flags, manipulated through *test
  expressions* (boolean logic: `b13 & (b15 | !b72)`,
  counted sets `[b1 b2 b3] = 2`, plus lookups for outfits
  owned, systems explored, registration state) and *set
  expressions*. Every mission offer, ship availability,
  storyline branch and map change is gated by an ncb
  expression stored **in the data**, not in code. Six
  mutually exclusive storylines are just bit choreography.
  (https://andrews05.github.io/evstuff/guides/evnbible.html)
- **përs resources are people, not spawn tables.** A përs is
  a named ship with its own ship class, weapons, hail
  quotes, grudge flag and escape pod: kill one who holds a
  grudge and survives in a pod, and they attack you next
  time you meet. Persons appear at a base 5% spawn chance,
  or pinned to systems at authored rates (one bounty hunter
  appears 50% of the time in his home system). Developers
  themselves are përs with absurd ships.
  (https://evn.fandom.com/wiki/Persons_(EVN) ;
  https://andrews05.github.io/evstuff/guides/resourceidguide.html)
- **Text is data with an address plan.** dësc ID bands are
  allocated by purpose: 4000–4999 mission offer texts,
  5000–5999 briefings, 10000–12047 bar descriptions,
  20000+ character intros. Content authors never guess
  where a string goes. (https://andrews05.github.io/evstuff/guides/resourceidguide.html)
- The resource fork was Mac-only technology; the Windows
  port needed "an alternate format and a conversion system"
  (.rez). The architecture was portable; the container
  wasn't. (https://en.wikipedia.org/wiki/Escape_Velocity_(video_game))

### Core loop and feedback design

The loop is a free-roam economy with a story you can ignore:
trade goods, run missions, steal from ships, buy and outfit
better hulls, and — once strong enough — demand tribute from
a system, defeat its defence fleet, and be recognised as its
warlord. Player choices in the storylines can change "the
political alignment of the entire map." Missions change your
legal **record** with each government (the Bible's CompGovt /
CompReward fields), and governments react accordingly.
(https://en.wikipedia.org/wiki/Ev_nova ;
https://andrews05.github.io/evstuff/guides/evnbible.html)

Feedback is systemic rather than juicy: the galaxy itself is
the scoreboard. Your record, your fleet, dominated systems,
and which of the six storylines your bits say you're inside
— the world state *is* the progress bar.

### What it did right that bigger studios did wrong

1. **Data over code, published.** One programmer maintained
   the engine for three games across six years because the
   content surface was data. Ambrosia then published the
   Bible — the full format spec — free. AAA contemporaries
   shipped hardcoded content and mod tools as an afterthought
   or never; EVN's community was still shipping plug-ins
   (PlugPack, EVO total conversions) more than 20 years on.
   (https://andrews05.github.io/evstuff/guides/evnbible.html ;
   https://www.nexusmods.com/escapevelocitynova/mods/12/)
2. **The fans were the studio.** Both sequels began as fan
   plug-ins and were promoted to canon. The pipeline from
   player → author → developer was a load order rule and a
   contract, not a community-management programme.
   (https://en.wikipedia.org/wiki/Ev_nova)
3. **Branching by state, not by cutscene budget.** Six
   mutually exclusive storylines out of one bit-expression
   system. Studios with 200 staff shipped "choices" that
   funnelled to one ending; three students and a bitmask
   shipped six games in one.
   (https://en.wikipedia.org/wiki/Ev_nova)
4. **Trust as a business model.** Ambrosia's founding mantra
   was that shareware "should not be distributed as
   crippleware" — ship the whole program, remind politely.
   The nag was diegetic (a parrot in a warship), not a
   licence server. (https://en.wikipedia.org/wiki/Ambrosia_Software)

### What it did wrong / what dated

1. **No soundtrack, and the grind showed.** Contemporary
   reception praised the design but criticised "the lack of
   a soundtrack, repetitiveness, and pace and difficulty of
   the storylines"; PC Gamer faulted "lengthy repetition and
   time span between points in the story." A data-driven
   galaxy still needs authored rhythm.
   (https://en.wikipedia.org/wiki/Ev_nova)
2. **The bit evaluator was primitive — the Bible says so.**
   Burch's own warning: "since the Nova evaluator is fairly
   primitive, it may do unpredictable things if you give it
   an expression like b1 & b2 | b3" — no reliable operator
   precedence in the language the entire game's logic is
   written in. Power tool, sharp edges, no guard rails.
   (https://andrews05.github.io/evstuff/guides/evnbible.html)
3. **Platform lock-in at the container layer.** Resource
   forks died with classic Mac OS conventions; Windows
   needed a conversion pipeline, and every plug-in author
   since has fought cross-platform resource quirks.
   (https://en.wikipedia.org/wiki/Escape_Velocity_(video_game) ;
   https://www.nexusmods.com/escapevelocitynova/mods/2?tab=docs)
4. **The registration system outlived the company — and
   stranded the game.** Ambrosia laid off nearly all staff
   in 2013; customers reported being unable to buy or get
   responses from 2017; the company is listed as defunct
   July 19, 2019. EVN licence codes *expired* and needed
   fresh codes from a dead company — players resorted to
   setting their system clock back to the issue date to
   register legitimately bought copies, until founder Andrew
   Welch released "Decoder Ring," a tool letting anyone
   generate new licence codes. The game survived *despite*
   its ownership plumbing, because the data files were
   open. (https://en.wikipedia.org/wiki/Ambrosia_Software ;
   https://www.gog.com/forum/general/fixing_my_old_games_journal/page1)

---

## PART II — HOTLINE MIAMI (Dennaton Games, 2012)

### How it was built

- Dennaton Games is **two people**: Jonatan Söderström
  (programmer, narrative) and Dennis Wedin (graphics).
  Published by Devolver Digital. Developed in **nine
  months** as their first commercial release, released
  October 23, 2012 for Windows.
  (https://en.wikipedia.org/wiki/Dennaton_Games ;
  https://en.wikipedia.org/wiki/Hotline_Miami?oldid=801427494)
- The game grew out of *Super Carnage*, a top-down shooter
  Söderström started at 18 and abandoned over AI pathfinding
  problems; Wedin found the prototype among his unfinished
  works and pushed to commercialise it. Working title:
  *Cocaine Cowboy*, after the 2006 documentary; the 2011
  film *Drive* is the other named influence.
  (https://en.wikipedia.org/wiki/Hotline_Miami?oldid=801427494)
- **Engine: GameMaker** (Game Maker 7 for the original;
  console ports were rebuilt in PhyreEngine by Abstraction
  Games). Söderström: "GameMaker is fantastic. I honestly
  am not sure I would even be able to make games if it
  weren't for GameMaker." He also admits the trade: GameMaker
  was chosen because it let him build *fast*, it is "a lot
  slower than other engines, and is quite limited," and the
  old version had "some very weird bugs" around Steam
  integration. (https://gamemaker.io/en/blog/hotline-miami-developed-with-gamemaker ;
  https://gamemaker.io/en/blog/hotline-miami-interview ;
  https://simple.wikipedia.org/wiki/Hotline_Miami)
- **The soundtrack is licensed, not composed.** Dennaton
  trawled Bandcamp for tracks that didn't "sound like video
  game music," licensed them from multiple electronic
  artists, and made the music a headline feature — Wedin
  and Söderström cite the music as a development challenge
  that forced finding a publisher.
  (https://gamemaker.io/en/blog/hotline-miami-interview ;
  https://en.wikipedia.org/wiki/Dennaton_Games)
- Design compass, in Wedin's words from a 2022 Noclip
  interview: they designed Hotline Miami "as a game that
  they wanted to play, unconcerned with what an average
  consumer or a critic would think of it."
  (https://en.wikipedia.org/wiki/Dennaton_Games)

### Design architecture

GameMaker's model — discrete **rooms** populated with object
instances — maps directly onto the game's structure: chapters
broken into stages, each stage a floor of a building, each
floor a self-contained lethal puzzle you can reset as a unit.
(**UNVERIFIED** as a sourced claim about their internal
project layout; it is the standard GameMaker structure and
matches the shipped game's chapter/stage/floor shape
described at https://en.wikipedia.org/wiki/Hotline_Miami?oldid=801427494.)

The systems that matter are few and all player-facing:

- **Symmetric lethality.** "The player and enemies can both
  be felled by a single attack each." One bullet, one bat
  swing, either direction.
- **Masks as rule modifiers.** 26 unlockable masks (27 on
  console), each changing exactly one rule — lethal doors,
  faster movement, start with a knife, longer combo window,
  quieter gunshots — unlocked mostly by chapter high scores
  or found hidden in levels. No stats, no skill tree: a
  mask is a build. (https://hotlinemiami.fandom.com/wiki/Masks)
- **Score with visible arithmetic.** Points per kill, bonus
  points "based on the method of execution or the number of
  enemies killed in quick succession" (combos); chapters are
  graded, and grades unlock weapons and masks. The game
  tells you exactly what your violence was worth.
  (https://en.wikipedia.org/wiki/Dennaton_Games ;
  https://en.wikipedia.org/wiki/Hotline_Miami?oldid=801427494)

### Core loop and feedback design

The loop is: cryptic answering-machine message → pick a mask
→ clear the floor → die → **restart the stage the moment you
die** → adjust route, weapon, timing → clear → grade →
unlock. Wikipedia's summary of the design intent: instant
restart exists "allowing them to quickly fine-tune their
approach over several attempts." Death is not a punishment
state; it's the iteration mechanic. As one product case
study puts it, Dennaton made "restarting the main verb" —
"one-hit lethality, instant restarts, brutal room planning,
surreal framing, animal masks, and a defining soundtrack
turn failure into rhythm rather than interruption."
(https://en.wikipedia.org/wiki/Hotline_Miami?oldid=801427494 ;
https://blog.birdor.com/hotline-miami-instant-restart-product-case-study/)

Feedback density is the other half: every kill is loud,
visible and scored *now* — points pop, combo timers tick,
the grade lands at chapter end. The first minute teaches the
whole contract: "A door opens. A guard kills the player in
less than a second. Restart. A different angle works."
(https://blog.birdor.com/hotline-miami-instant-restart-product-case-study/)

### What it did right that bigger studios did wrong

1. **Failure cost ≈ 0, information gain > 0.** AAA action
   games of 2012 padded death with loading screens, checkpoint
   walks and cutscene replays. HM made death a one-key,
   sub-second reset, so difficulty could be *higher* while
   frustration stayed *lower*. The constraint (a tiny team's
   simple stage format) became the design.
2. **One rule per unlock.** Masks do what skill trees
   promise and rarely deliver: each one makes you replay the
   same content as a different game. 26 builds, zero spreadsheets.
   (https://hotlinemiami.fandom.com/wiki/Masks)
3. **Taste over tooling.** A "limited," "slow" engine in the
   hands of two people with a singular art/music vision beat
   studios shipping on flagship tech. They picked the tool
   that maximised *their* iteration speed, not the spec sheet.
   (https://gamemaker.io/en/blog/hotline-miami-interview)
4. **Music as identity, bought not built.** Licensing
   Bandcamp artists gave a two-person team a soundtrack
   bigger studios praised and players bought separately —
   and it cost a publisher deal, not a music department.
   (https://gamemaker.io/en/blog/hotline-miami-interview)

### What it did wrong / what dated

1. **The AI is inconsistent — by accident, not design.**
   Reviews and Wikipedia agree: "The enemy AI is
   inconsistent, with reactions to attacks ranging from
   responding immediately to doing nothing." Söderström
   "partially attributed the limitations of GameMaker to
   the varied behavior of enemies." In a game whose whole
   contract is *plan the room*, enemies who randomly don't
   play by the rules tax the player's trust. It survived
   because restart is free — the bug is load-bearing luck,
   not a pattern to copy. (https://en.wikipedia.org/wiki/Dennaton_Games)
2. **Controls were criticised at release** even as gameplay
   and atmosphere were praised — twin-stick-style aiming on
   mouse/keyboard never fully translated to gamepad.
   (https://en.wikipedia.org/wiki/Dennaton_Games)
3. **Shipped bugs in the modifier layer.** The Earl (walrus)
   mask — "survive two bullets" — "is currently glitched
   and will still let the player die should they take a
   bullet," per the community unlock guide. When your whole
   build system is one-rule items, one broken rule is a
   broken build. (https://steamcommunity.com/sharedfiles/filedetails/?id=337510355)
4. **Engine debt.** The original was built on an already-old
   GameMaker version; console versions had to be *remade*
   in a different engine (PhyreEngine) by another studio
   rather than ported. Fast tool, real ceiling.
   (https://en.wikipedia.org/wiki/Hotline_Miami?oldid=801427494 ;
   https://gamemaker.io/en/blog/hotline-miami-interview)
5. **UNVERIFIED:** the common design-community verdict that
   the 2015 sequel's larger, gun-heavier rooms dilute the
   first game's tight loop is widely repeated but is not
   sourced here; treat as folklore, not evidence.

---

## PART III — WHAT SKIDZ STEALS

Ten patterns, each mapped to the feature dossiers in
`docs/features/INDEX.md` (F01–F32). Steal the mechanism,
never the skin.

1. **Everything is data with a stable ID; the engine is
   thin.** EVN ran three games and two decades of mods on
   typed resources + ID bands. SkidZ's world, corners, NPCs
   and papers are JSON with stable IDs and allocated ranges,
   compiled by tools, never hardcoded. → **F01 real OSM
   world, F05 corner zones, F32 saves + event-bus contracts**
2. **One state language gates all content.** ncb test/set
   expressions decided every mission, branch and map change
   in EVN. SkidZ uses one flag/expression system (respect
   bits, story bits, dials) for quest gating, the Fairy
   Phone chain and publishing rights — authored in data,
   evaluated by one small, *well-tested* evaluator (we fix
   Burch's precedence bug by documenting ours). → **F10
   respect/status ladder, F19 Fairy Phone secret ending,
   F22 open publishing**
3. **Override-by-ID plug-in semantics.** Same ID, later
   layer wins: that is EVN modding, and it is exactly SkidZ
   federation — a sovereign block is a plug-in against the
   base city, and a player paper is a plug-in against the
   RAG. → **F26 federation (sovereign blocks), F22 open
   publishing, F27 offline-first + sync**
4. **përs: NPCs are named persons with grudges.** A përs has
   a name, a ship, hail lines and a memory of what you did.
   SkidZ's regulars and named cop pigs are person records:
   they remember being robbed, dug, or dissed, and they
   respawn with the grudge. → **F06 NPC population +
   routines, F13 cop pigs + cop radio, F18 haunting**
5. **Publish the Bible.** Ambrosia gave away the format spec
   and got 20 years of content. SkidZ ships its data formats
   and its manual in the open (SupDox), with the credits
   alley as the in-game index of who built what. → **F24
   credits alley, F28 signed ownership ledger**
6. **Death is cheap; information is the reward.** HM's
   instant restart lets lethality be total. SkidZ's death
   loop (tithe + locker) respawns you fast and close, and
   the bloodstain replay shows you exactly the run that
   killed you — your own ghost is the tutorial. → **F17
   death, tithe + locker, F18 haunting (bloodstain replays),
   F29 juice/feedback layer**
7. **One-rule modifiers, earned not bought.** Masks change
   one rule and are unlocked by performance. SkidZ's rides
   are its masks — each ride changes exactly one rule of
   movement or risk — and the shop sells cosmetics and
   slots only, never power (RFC-001 C2). → **F11 rides
   roster, F20 shop, F10 respect/status ladder**
8. **Score the run and print the grade.** HM shows the
   arithmetic of every kill and grades every chapter. SkidZ
   prints its receipts: governor-verified numbers in THE
   BOOKS, your night's take graded in the RAG. If a number
   exists, the player can read it. → **F23 THE BOOKS, F09
   merch economy, F21 the RAG + newspaper boxes**
9. **Found music is the identity.** Dennaton licensed a
   soundtrack bigger than their team. SkidZ's sound is the
   estate's own audio corpus and the city's nightlife —
   tracks carry across death (the corner doesn't stop
   because you did), and venues are content, not ambience.
   → **F30 sound, F08 SROs + nightlife, F03 live weather**
   (rain you can hear is a mix decision)
10. **Ship with the tool you can finish in.** Two people,
    GameMaker, nine months — versus Nova's one programmer
    plus fans. SkidZ stays on its boring, shippable stack
    (vanilla JS client, compiled data, estate organelles for
    brains) and treats every suite it touches as prove-or-
    break: if the game breaks an organelle, the organelle
    gets fixed, not worked around (RFC-002 D6). → **F31
    mobile/touch/performance, F25 exchange NPC brains,
    F27 offline-first + sync**

### The one-sentence version

EV Nova proves a tiny team wins by making **content data
and the state language public**; Hotline Miami proves a tiny
team wins by making **failure instant, legible and fun to
retry**. SkidZ is both: a real city's data, gated by bits,
where you die cute, die shitty, and get back up before the
song changes.
