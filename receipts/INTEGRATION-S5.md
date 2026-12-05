# INTEGRATION S5 — THE DIALOGUE BOX GLUE — coordinator stream

Status: DONE — built, tested, signed, committed.
tools/dialogue_box_loop_test.mjs: **24 checks, ALL PASS**
(new suite — the box proven in the shipped loop).
Regressions at stream end, all green unedited:
dialogue_loop 25/25; dialogue 76/76; dialogue_ui
39/39 OK; boot OK (180 frames); integration
acceptance 10/10 (re-run whole, incl. F1–F4 + perf).

The remainder Lane C's W20 receipt named (§4 of
receipts/U-043-HOOKUP-laneC.md): conversations played
end to end through the jam prompt (context.showDialogue),
but the U-045 dialogue BOX (client/js/ui.js) was not
driven by the host. This stream is that host glue, and
it lives entirely in client/js/main.js. ui.js needed
NO edit — every setter already existed on the U-045
surface (setDialogueView / setDialogueOffline /
setDialogueChoiceHandler, exported on UI).

## 1. What shipped (client/js/main.js only)

Chunk 1 (in HEAD via a concurrent lane commit, the
documented git-crossing; content verified in HEAD
before chunk 2 was committed on top as 75cdf10):

- Imports: DIALOGUE_EVENTS (systems/dialogue.js) and
  Entities (v1-entities.js — the same singleton v1.js
  drives; no cycle, v1-entities never imports main).
- The subscription, beside the zone-feed wiring, on
  the zone-feed pattern (pure renderer, host sets):
  gameBus.on(DIALOGUE_EVENTS.NODE) ->
  UI.setDialogueView(record.payload) — the node view
  as emitted: speaker role, the line resolved through
  faction -> zone -> register, the authored options;
  the box supplies the bank's OSM attribution itself.
  gameBus.on(DIALOGUE_EVENTS.ENDED) ->
  UI.setDialogueView(null).
- The offline drive, inside stepIntegration where the
  day-cycle snapshot is already read for survival:
  UI.setDialogueOffline(!snap || snap.weatherMode
  !== 'LIVE') — the loop's actual connectivity truth,
  the weather client's mode, the same state family
  the weather/transit honesty labels are driven from.
  LIVE is the only online mode; STALE and OFFLINE
  MODEL set the flag and the box LABELS it while
  rendering the identical local words (RFC-001 C3).

Chunk 2 (75cdf10):

- UI.setDialogueChoiceHandler((optionId) =>
  Entities.dialogueChoose(optionId)) — verbatim the
  seam. ui.js's update already turns a number-key
  press or an option-row tap (one contract, two
  surfaces) into a handler call with the option id;
  the engine's answer returns on the bus as the next
  NODE (or ENDED) and chunk 1's subscriptions render
  it. The handler paints nothing itself.

One contract note, stated not papered: on a terminal
node the engine emits NODE then ENDED in the same
call, so the box clears on ENDED without painting
the terminal line — the line is NOT lost: v1-entities
renders every node view through the jam prompt
(context.showDialogue), terminal included, and the
proof suite pins the brush-off NODE on the bus
ahead of the ENDED. The box's contract is the live
conversation; a cleared box is how the loop says
it is over.

## 2. Proof (tools/dialogue_box_loop_test.mjs)

The shipped loop itself, headless (the integration_
acceptance surface: recording ctx, captured input
listeners, failing fetch), 24 checks:

- At rest the box holds no view; the offline flag is
  already true — fetch fails, the weather client sits
  in OFFLINE MODEL, and the flag rides that state.
- DEALERS +80 lands on the loop's REAL governor as a
  faction-adjust receipt (game.propose).
- Entities.encounterInteract(dealer body on the
  blanket) starts the conversation; the box holds
  the approach view — text "Boss says you been solid
  lately", via faction:solid, speaker 'dealer',
  options [holding, good, word] in authored order.
- Pumped frames draw it THROUGH the box in the
  shipped draw (main draw -> UI.setHUD -> draw ->
  drawDialogueBox): the line, the DEALER stencil,
  the OFFLINE — LOCAL WORDS label, the OSM
  attribution footer, a dialogue-box layout record.
- Digit1 through input.js's own listener -> UI.update
  -> the host handler -> Entities.dialogueChoose:
  the box advances to the wares node with dlg-040's
  line; dialogue-chose (holding) is on the bus.
- Digit2 on wares ('pass'): the brush-off NODE is
  emitted, exactly one dialogue-ended (node-end)
  follows it, the view is cleared, the box leaves
  the layout, no session leaks.

## 3. Named, not built

- The reputation/vouch effect ({ kind:'reputation',
  verb:'vouch' }, the approach tree's 'word' option)
  still has no consumer: it rides the chose/ended
  bus records as data (U-041's posture) and is never
  executed or marked done. Its consumer is a
  governor-transition unit — not invented here.
- tools/dialogue_box_loop_test.mjs is unlisted in
  the regression manifest — the guard will name it
  for Lane D, the designed posture.

## 4. G4 manual addendum draft — §THE BOX

§THE BOX — the host glue (Integration S5). How: the
conversation now has a face. When a dealer's talk
opens, the words land in the dialogue box at the
bottom of the screen — the speaker's name stencilled
over the line your standing earned, the choices
numbered under it, the map's OSM credit in the
footer — and they stay there, frame after frame,
until the talk moves or ends. The host wiring is
three lines of posture in main.js: the loop listens
to the conversation's own bus (a new node paints the
box, the end clears it), the box's choice keys and
tap rows call the same choice seam the tests drive,
and the box's offline flag is set every step from
the weather client's mode — the loop's real
connectivity, not a guess. Why a box in front of a
working prompt: the jam prompt is one line among
many, overwritten by the next step's news; a
conversation is a scene, and a scene needs a stage
that holds still — who is speaking, what your
reputation just bought you, and what you can say
back, all on the glass at once. Offline changes
nothing but the label: the words are local data, so
the box renders identically with the network gone
and says so — OFFLINE, LOCAL WORDS — because in
this game a fallback is named, never silent.
ELI25: talking to a dealer used to be a subtitle.
Now it's a panel that stays up while you decide,
shows the exact line your reputation unlocked, and
takes your answer from the number keys or a tap —
and if the internet is dead it tells you that on
the panel and keeps talking anyway, because the
block's words were never on a server.

## 5. Boundaries

- Files edited: client/js/main.js only (plus this
  receipt and the new suite). ui.js, v1-entities.js,
  dialogue.js, credits.js untouched — verified by
  the green unedited suites above.
- Boundary: TEST-VERIFIED (headless shipped-loop
  composition), not OPERATIONALLY VERIFIED — no
  human playtest yet; that gate stands where it
  stood (the principal's stranger playtest).
