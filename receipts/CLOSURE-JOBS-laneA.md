# Receipt — CLOSURE LANE A: FULL JOB SYSTEM + THE PROMOTION WIRE

Status: DONE. The gap register's keystone (STORY §1 / register
gap #2) and the mission findings (register: "Missions: PARTIAL",
"Quest log ABSENT", "v1-missions.json never loaded") are closed
in this lane's files. Commits: 21208e9 (tryPromote + promotion
suite), 0891a01 (quests.js + quests suite), 9b68c0e (jobs
expansion + jobs2 suite), 6bd69cf (loop glue + loop suite +
credits panel re-cut).

## Unit 1 — THE PROMOTION WIRE (the keystone)

`requestPromotion` had zero call sites; the ladder was frozen
at T0. Now:

- `client/js/systems/character.js` gains `tryPromote(governor)`:
  reads the fold through `statusOf`, proposes ONLY when every
  condition for the next tier is already met (rep + cashHandled
  + factionMin, from the dials), and returns what opened
  (unlocks diffed against the tier below). A declined attempt
  writes NO receipt — the governor's own re-check in
  `proposePromotion` remains the verdict.
- `client/js/main.js` (update-side): `checkPromotion()` runs in
  `stepIntegration` after the job receipts land, calling
  `tryPromote` with the sync facade `{ totals, propose:
  proposeViaSync }` — the same facade shape dawn settlement
  uses — so a promotion applies locally, queues for the wire,
  and persists with the chains. On promotion the player gets a
  prompt AND a journal line naming the unlocks.
- Proof: `tools/promotion_test.mjs` **19/19** — a scripted life
  earns through real job receipts (adapter → governor), refuses
  trike at T0, promotes T0→T1 the moment the dials are met,
  starts trike, reads T2's three conditions live, climbs to T2.
  `tools/promotion_loop_test.mjs` **8/8** — IN THE SHIPPED
  LOOP: earnings proposed through `game.propose` promote on
  their own across pumped frames; exactly one journal line;
  `game.status.next` reads T2 live.

## Unit 2 — THE FULL JOB SYSTEM

Every kind the spec's unlock lists name is now a real loop in
`client/js/jobs.js`, all following the shipped phase-machine
pattern (legs on the street graph + dwells; one receipt per
completion carrying its flat-ready governor transition):

- **paper-route (T1)** — stops dealt face-up at start
  (`paperStopsPerRoute` 4), per-stop pay at each box, route
  completion bonus; pay = stops × 60¢ + 100¢, derived, receipted.
- **commission (T2)** — a dealt board (`commissionBoardSize` 3)
  of named-giver faction work (Dusty/dealing, Ana/outreach-work,
  Doyle/security-shift); pay derived from the carry distance at
  deal time; the completion receipt carries `factionAction`,
  which main.js proposes flat through the sync door so the
  meters move by the dials' own effects.
- **crew-job (T3)** — tier gate PLUS the dials' faction gate:
  `Factions.checkGate(governor, 'job:crew-work')` (DEALERS ≥ 30)
  read against the host-supplied governor. No governor →
  refusal `gate-unverifiable` (a gate that cannot be checked
  does not stand open). Collect the crew, ride to the site,
  work the dwell, paid on the whole route.
- The J rotation in main.js now covers all six kinds; refusals
  surface code + needed tier + gate id in the prompt.
- Generation is dealt from the seeded rng, pay is always a
  pure function of the dealt route (CHANCE DOCTRINE); a
  same-seed twin-board determinism check pins it.
- Proof: `tools/jobs2_test.mjs` **26/26** (tier refusals for
  every kind, gate shut at DEALERS −20 → refusal, gate open at
  30 → completion at the derived wage, board refill, phantom
  refusals). Standing gates hold: jobs **46/46**, tip **24/24**.

## Unit 3 — MISSION DATA LOADED

- NEW `client/js/systems/quests.js` imports
  `client/data/missions/v1-missions.json` at module load
  (import assertion, the manuals.js pattern) and runs missions
  FROM it: `createMissionBook` — objectives in authored order,
  `requires_context` enforced, grants/consumes applied to the
  host's inventory object, dialogue + briefing + completion
  text surfaced from the data, rewards passed through authored
  (dollars) with the host converting at `QUEST_DIALS.
  rewardCentsPerDollar` (100). Data is shape-validated at
  construction (`validateMissionData`).
- The quest log (`createQuestLog`): offers / accept /
  progress / complete → completion records. In the loop:
  errand postings + commission offers register as browsable
  offers; started jobs accept; receipts close entries with
  their pay; active entries track phase + distance per step.
  Exposed as `game.quests`, `game.missions`, `game.missionData`.
- The soup courier: main.js observes the jam layer's
  `state.mission` transitions through `V1.getDebugState()` (the
  established observation seam) and the book records the same
  mission from the data with `observed: true` — the jam's pay
  is never doubled (engine completions pay via onReward →
  cash-handled + purse; observed completions record only).
- Proof: `tools/quests_test.mjs` **35/35** — both authored
  missions end-to-end from the real data file (soup: wrong
  order/wrong recipient refusals, grant/consume counts, $20 →
  2000¢ at the dial; FAIRY PHONE: three calls in order, skip
  refused, $25 + mira relationship from the data).

## Unit 4 — HOOKUP SPECS (what this lane cannot touch)

### For Lane F (ui.js) — the quest-log HUD surface
The data layer is live; render from these, all on `window.
__eastVanGame` (the `game` object):
- Offers: `game.quests.offers()` → `[{ id, kind, title,
  payCents, giver? }]` (errand postings + commission board;
  idempotent, refresh-safe to call per frame).
- Active: `game.quests.active()` → `[{ id, ref: { jobId },
  offer, progress: { phase, distancePx } }]`.
- Records: `game.quests.records()` → `[{ id, kind, title,
  paidCents, seq }]`.
- Missions: `game.missions.active()` → `[{ id, title,
  objectiveIdx, state }]`; `game.missions.current(id)` →
  `{ mission, objective: { id, prompt } }`;
  `game.missions.completions()` → completion records with
  the data's completion text.
- Suggested surface: the journal menu ui.js already draws
  (from `game.journal { legit, burns }`) gains a quests
  section fed from the lists above. NOTE the audit's J-key
  finding: ui.js's prompt text calls J "journal" while
  main.js binds the 'journal' input to the job rotation —
  the surface choice (and the prompt text) is Lane F's call;
  the data is ready either way.

### For v1.js's owner — delegation + the FAIRY PHONE
- Delegation: `talk()`'s Mira/Eileen literals are the data
  file's lines verbatim (soup_courier objectives
  `collect_soup`/`deliver_soup`, `dialogue` arrays, on
  `game.missionData`). Swap the literals for reads from the
  def; the loop already mirrors `state.mission` transitions
  into the book (`observeJamMissions` in main.js), so no
  other wiring changes.
- FAIRY PHONE interactable: a ringing-phone target whose
  interact calls `game.missions.start('fairy_phone')` once,
  then `game.missions.advance('fairy_phone', <current
  objective id from game.missions.current('fairy_phone')>,
  {})` per press, rendering returned `events` (dialogue /
  objective-complete / quest-complete) through
  `context.showDialogue`. The completion reward is already
  wired in main.js (onReward → cash-handled at the dial +
  purse credit). The data carries no coordinates — placing
  the phone is the world owner's choice.

## Gates + bells

- Acceptance pack at wave end: **10/10 items PASS** (run
  after all units landed).
- Boot OK after every unit. Neighbours: wo005 PASS,
  full_life pair inside the pack (46/46, 119/119).
- credits_test: the jobs wall panel went stale by my own
  jobs.js change + re-sign — re-cut drive-by in 6bd69cf per
  the designed maintenance rule (hash 580558b4…, role line
  updated). ONE credits failure remains and is NOT this
  lane's: `stain: wall hash == the file on disk` — stain.js
  is Closure Lane C's uncommitted in-flight edit (its
  manifest entry exists; the file is still moving). Their
  signing settles it.
- dial_sheet bell (designed): tree is now 44 registries —
  my QUEST_DIALS is new and JOBS_DIALS gained fields, so the
  snapshot wants a flip; DEALING/HEAT/STEALTH/SURVIVAL
  registries from the sibling closure lanes are in the same
  bell. Lane A's next DIAL-SHEET flip owns all of it; nothing
  here edits the sheet.
- QUEST_DIALS is a new `*_DIALS` registry (quests.js) —
  proposed door key for credits.js: `quests`.

## G4 draft — for the manual (Lane D's fold-in)

### §THE LADDER MOVES
**How:** Every step, after the job receipts land, the loop
asks one question: does the governor's fold already meet the
next tier's dials — rep, cash handled, best faction meter?
If yes, the promotion is proposed through the same sync door
as every other earning, and the player is told in the prompt
and the journal exactly what opened. If no, nothing is
proposed and nothing is written. **Why:** A ladder nobody can
climb is a poster, not a system. The check reads receipts,
not claims, so the climb is exactly as real as the work that
earned it — and because the proposal only fires on a met
fold, the governor's refusal path stays what it is: a proof
the numbers were never there. **ELI25:** The books decide
when you've earned the next rung; the game just notices
before you do and says so out loud.

### §THE FULL BOARD
**How:** Six kinds of work stand on the board now: errands
and depot runs from the first morning; trike shifts and the
paper route at T1; commissions at T2 — faction work dealt by
named givers, whose completion moves the giver's meters; and
crew jobs at T3, which additionally ask the dealers' respect
(≥ 30 on the meter) before the crew will ride with you.
Every offer is dealt face-up, every wage is the route's own
arithmetic, and every completion lands in the quest log with
its pay. **Why:** Work is how a new character touches every
other system — money, meters, tiers — so the board had to be
complete before any of those could be honest. A gate that
cannot be checked does not stand open: no governor, no crew
job. **ELI25:** The board is the block's want ads, except
every ad is real, the pay is printed on it, and the fancy
jobs check your reputation at the door.
