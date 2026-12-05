# U-030 ZONE UI — Lane C, Wave 8, Unit 1

Status: DONE — built, tested, signed, committed.

## Scope note (numbering, flagged per factory pattern)

The production package's U-030 line reads "Zone Transition
Events — files: client/js/input.js, client/js/v1-corners.js".
This unit built the WAVE 8 BRIEF's U-030: the zone UI —
nameplate + U-027 presence readout in client/js/ui.js +
client/js/v1-native-block.js. The package's transition-event
line is not lost: the corner tracker (U-026) and the status
feed (U-027) already fire zone-enter / zone-exit /
presence-change events; what remains of that line is the
audio/visual feedback hookup when a crossing fires, which is
integration-pass wiring (input.js was not in this wave's
ownership). Both scopes are on record here; neither silently
replaced the other.

## Built

client/js/ui.js — the zone plate, drawn directly under the
HUD in UI.draw():

- Resolution precedence (zoneStatusFrom): a status record
  the host put on the draw state wins; then the wired feed's
  current() (UI.init({ zoneFeed }) or UI.setZoneFeed(feed) —
  the plate only READS the feed's exported state, it derives
  nothing); then the standing derivation for the ground
  under the player (v1-corners deriveStandingStatus, flagged
  `standing: true` on the record). Null on open street: the
  crossing belongs to no corner and gets no plate.
- The plate: zone label verbatim from corners.json
  presentation data ("Merch Blanket — Hastings, south
  side"), then all four faction presence tags as
  glyph + label + level word in the WO-X04 FACTION_CODING
  colours — never colour-only, absent factions reported,
  not hidden.
- Layout is the HUD's flow discipline (flow items, wrap at
  the right edge, estTextWidth), fonts through the scaled
  font() surface, every placed box recorded ('zone-plate',
  'zone-name', 'zone-presence-<FACTION>'). The minimap now
  stacks below HUD + plate, never over the plate. All sizes
  in the new ZONE_UI_DIALS (namePx 12, tagPx 10, padPx 10,
  rowGapPx 4), registered at the credits dials door as
  `zoneUi` per the door's own rule (credits_test key list
  updated to match).

client/js/v1-corners.js — the presence composition was
extracted verbatim into composePresence (the feed's sources
strings are byte-identical; corners 43/43 and zone-status
suites unchanged), and deriveStandingStatus(zone) exported:
the standing record (base affinity only, no governor, no
census) in the feed record's exact shape, flagged standing.
One derivation home — feed, UI fallback, Native Block, and
U-029b merch all read it, so they cannot drift.

client/js/v1-native-block.js — the block reads the same
feed: init accepts options.zoneFeed (or the game context's
zoneFeed); NativeBlock.zoneStatus() returns the feed's live
record for native_block or the flagged standing record;
zonePips() derives one WO-X04 faction marker per non-absent
faction and draw() renders them in a centred row under the
zone centroid label; getDebug() exposes zoneStatus +
zonePips.

## Acceptance — tools/zone_ui_test.mjs, 27 checks, ALL PASS

- Real feed + real UI draw, player in merch_block_south:
  plate laid out with name + all four presence boxes; label
  verbatim; baseline reads DEALERS present / LAW light /
  OUTREACH absent / SECURITY absent; the plate's record is
  the feed's live record (not standing).
- 3× Factions.perform(governor, 'dealing') + feed update →
  the same plate reads DEALERS heavy. The UI moved only
  because the feed did.
- Open street (the crossing): no plate, no readout, feed
  current() null.
- Host-supplied state.zoneStatus (benches) drawn verbatim
  wherever the player stands.
- No feed wired: plate names the Native Block with standing
  presence (OUTREACH present / DEALERS absent), record
  flagged standing.
- setTextScale(1.6) with the plate up (benches): every
  recorded box inside the 960×540 canvas; minimap below the
  plate.
- NativeBlock: feed-wired zoneStatus matches the compiled
  rule (OUTREACH present / DEALERS absent); zonePips is
  exactly [OUTREACH]; draw runs clean; feed cleared →
  standing fallback, flagged.

Regressions at unit end: boot OK, WO-X04 a11y ALL PASS,
corners 43/43, zone status ALL PASS, credits 41/41.

## Wiring notes (for the coordinator)

In main.js, beside the U-027 feed hookup:

    UI.init({ zoneFeed: game.zoneFeed });   // or UI.setZoneFeed(game.zoneFeed)
    NativeBlock.init(ctx, { zoneFeed: game.zoneFeed });

No main.js edits made, per lane rules. Hosts that prefer to
pass state can set state.zoneStatus per frame instead —
it takes precedence over the wired feed.

## G4 manual section (draft)

§ZONE UI — Stand somewhere that matters and the block tells
you where you are. The corner's name goes up under your
gauges with who's holding it: dealers heavy on the benches,
outreach present on the Native Block, the law's presence
climbing with the heat — every faction shown as a symbol, a
name, and a plain word for how strong they are, never just
a colour. The readout is the status feed's own record; the
screen invents nothing. On open street there is no plate —
the crossing belongs to nobody, and the game says so by
silence.
