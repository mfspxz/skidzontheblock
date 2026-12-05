# U-033 UNI KIDS + BAR CROWDS — Lane C, Wave 11, Unit 2

Status: DONE. The Lamplighter deals its Friday-night pair:
two uni kids (role student, routine bar-hop) at the bar's
entrance from 23:00, lingering together, gone by 01:00,
sharing one dialogue group so their lines overlap by
construction. Dealt from weekday + minute + the place
record — no rolls. tools/bar_crowds_test.mjs: 55 checks,
ALL PASS.

## What was built

- **client/data/npc-routines.json** gains the `barCrowds`
  table. The shipped record: The Lamplighter Public House,
  days [5] (Friday), window startMinute 1380 (23:00) →
  endMinute 1500 (01:00, past midnight — the tail belongs
  to the start day), count 2, role student, routine
  bar-hop, group uni-group, anchor dialogue-street.json.
- **Entrance, measured**: the Lamplighter's DTES_DATA
  record (lat 49.2837445, lon −123.1062465, kind pub)
  projected by map.js's own projectLon/projectLat into
  the playable frame → (3342, 673). snapToStreet never
  engages: the nearest avenue centreline (Powell) is
  369 px away and the nearest cross-street centreline
  (Abbott) 902 px, both outside its 180 px window — the
  place stands at its raw projection. The record carries
  this as `entranceSource`; the test recomputes the
  projection and the snap arithmetic independently.
  Gastown ground, outside the six corner zones — bar
  crowds are place-anchored population, not zone casts.
- **client/js/npc.js**: `weekdayOf(now)` (the weekday of
  a vancouverNow() reading from its own date fields — the
  day cycle's clock is the only calendar), `dealBarCrowds
  (input, dials, data)` accepting { weekday, minuteOfDay }
  or { now } (a clock reading; weekday and minute derive
  from it), and `dialogueGroupFor(tag)` resolving
  dialogue-street.json#uni-group against the sheet.
  Linger points are dealt by index either side of the
  door (BAR_CROWD_DIALS: spread 16 px, drop 14 px
  street-side); both bodies carry the SAME movement
  record { pattern: 'linger', anchor: 'entrance',
  leavesAtMinute: 60, sharedWith: 2 }.
- **client/data/dialogue-street.json** gains `groups`:
  `uni-group` = the two uni_kid lines already on the
  sheet (dlg-025, dlg-026, referenced by id) plus two
  shared lines the pair trades. One pool, both kids —
  overlapping dialogue is a property of the data, not a
  runtime trick. The resolver returns the group with all
  four lines resolved; unknown tags resolve to null.

## v1-entities.js — not edited, hookup spec'd

The package names v1-entities.js, but its crowd surface
is the jam entity system (addPerson for Map.places
convenience stores); the dealt-population machinery this
unit extends lives in npc.js since U-028. No spawn path
in v1-entities needed a change. Integration hookup for
the coordinator's pass: the loop deals
`dealBarCrowds({ now: dayCycle.snapshot().now })` (or the
{ weekday, minuteOfDay } form) alongside its zone sync
and merges the returned bodies into the world population;
the bodies carry the { x, y, role, name, dialogueTag }
shape, and if the host prefers the jam surface,
addPerson(role, x, y, seq) consumes the same fields. The
kids stand at (3326, 687) and (3358, 687) when dealt.

## Acceptance (55 checks)

Window proven at the edges: Friday 22:59 nobody, 23:00
the pair, 23:59 still there, Saturday 00:30 and 00:59
still there (Friday's tail), Saturday 01:00 gone;
Tuesday 23:00 nobody; Friday 00:30 nobody (no Thursday
crowd to tail from). Both kids student/bar-hop with the
shared tag; movement records deep-equal; both within
40 px of the entrance and of each other. The group
resolves with 4 lines including dlg-025/026, identical
for both kids. Through the real clock: a vancouverNow()
reading the platform calls Friday 23:15 deals the pair;
the Tuesday reading deals nobody.

One test-side correction during development: the first
clock-integration draft assumed Vancouver = UTC−8 in
November and built the instant arithmetically; this
sandbox's tz database reads America/Vancouver as UTC−7
on those dates (the recorded U-019 quirk), so the
reading landed on Saturday 00:15 and the module —
correctly — dealt nobody. The test now FINDS the instant
the platform clock calls Friday 23:15 by search, the
same treatment U-019's suite uses: it tests the
composition, not the tz database.

## Flags for the coordinator

- Dials door (carried from U-035): BAR_CROWD_DIALS is
  npc.js's fifth exported registry; none of npc.js's
  registries are at the credits door — Lane A's DIALS2
  audit owns the reconciliation.
- The uni kids are unnamed by design (`named: false`,
  student-1/student-2) — they are a crowd, not
  identities; if the principal wants them personified,
  they promote into the identities table like Dusty.

## G4 manual section (draft)

§FRIDAY NIGHT KIDS — Every Friday at eleven, two uni
kids appear at the Lamplighter's door, down from the
university to drink somewhere authentic. They stay
together, they finish each other's sentences — they
share one set of lines between them, the way a pair
that came together talks — and by one they're gone,
back up the hill before the night gets honest. They're
not rolled and they're not random: it's Friday, it's
eleven, they're at the door. Tuesday there is nobody,
and the door is just a door.
