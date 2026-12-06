# LLM WIKI — read this, then the one page you need

Dense current truth for a fresh session (human or model) that has
to change this repo without re-deriving it from scratch. Rules,
Karpathy-style: **dense over complete, current over aspirational,
every claim carries its evidence, unknowns are written UNKNOWN**.
Where a page and the code disagree, the code wins and the page is
a defect — fix the page in the same commit as the code.

Maintenance rule: a page records **when it was last verified and
by which command**. If the stamp is older than the code you just
read, distrust it.

Last verified: 2026-12-06, HEAD `c1bb68d` + the dirty tree in
[wiki/provenance.md](wiki/provenance.md).

## Pages

| page | answers |
| --- | --- |
| [wiki/provenance.md](wiki/provenance.md) | which commit/build is what, rollback base, how to start the game, what blocks deploy |
| [wiki/geography.md](wiki/geography.md) | projection constants, street centerlines, NPC anchors, the reachability doctrine |
| [wiki/ledger.md](wiki/ledger.md) | the governor's receipt chains: types, sources, what may write money |
| [wiki/missions.md](wiki/missions.md) | the mission engine contract + the RICKSHAW ROBBERY scene design and its authorship decision |
| [wiki/rides.md](wiki/rides.md) | the ride roster's real numbers and what they cost a player (and a test walker) |
| [wiki/harness.md](wiki/harness.md) | how the headless gates are built, which ones exist, what each proves, last measured result |
| [wiki/findings.md](wiki/findings.md) | dated defect log: evidence, severity, status — including the ones still open |

## Five facts that cost the most to re-derive

1. **Two reproducible freezes, one rollback base.** `c1bb68d` =
   `skidz-bundle-v19-01fcb86907` (624 files) and it is what the live
   site serves; this RC = `skidz-bundle-v20-d54b7f42fd`, Inventory
   `d54b7f42fd05b8cd…`, 875 files, 63/63 on `bundle_test`. The freeze
   is a command now, not a recipe:
   `node tools/freeze.mjs --version N` — see provenance. v20 is built
   and gated, **not deployed**.
2. **Money is receipts, not fields.** `client/js/systems/governor.js`
   seals cyrb53 chains; totals are folded from receipts on every
   read, and `restoreChains()` is the only wholesale write. A
   feature that writes `state.cash` by hand (the soup's
   `changeCash(20)`) is a defect, not a shortcut — findings.
3. **An anchor the body fits on is not an anchor a walk can reach.**
   RUN-2026-002 proved it. Every mission marker here is validated by
   a planned, keyed walk, never by a distance number. geography.
4. **The MOTUS pedicab is slower than the pedestrian riding it**
   (4.6 m/s vs 180 px/s, accel 1.0 m/s² ⇒ 337 px to stop from full
   speed). That is the block's joke, and it is load-bearing: it is
   also why any automated walker needs a ride-aware step budget.
   rides.
5. **A cold body can reach the Rickshaw door in one day (734 m) and
   cannot finish the whole rickshaw journey in one day.** Both are
   measured, not assumed — so the refusal is proven in its own boot
   and the journey is allowed ≤ 2 nights. findings.

## What is NOT known here (do not guess)

- Percyphon / GraphApp wiring in this bundle: **UNKNOWN** — not
  located in `client/js/` this session; the brief requires them.
- Art sheets: 126 unique inventoried, **123 shipped and wired** into the
  in-game Art Desk (`client/js/art-boards.js` +
  `client/js/systems/art-desk.js`, gate `art_desk_test` 30/30), 3 held
  with reasons in the registry. Masters stay in the estate.
- Both Odin maps (City of Vancouver, Shambhala): **UNKNOWN** whether
  present; no evidence found in the tree this session.
- Deploy to play.cutecity.cc: the token blocker was **wrong** — the
  site is the `skidz-play` Worker with Static Assets and the account
  has zero Pages projects, so the path exists. What is outstanding is
  the operator's go-ahead plus a Build-Id read-back. See provenance.
- Rust corner compiler byte-identity: **proven on this host** —
  `zone_derivation_test` 42/42 with `build-corners.exe` built natively.
  The "needs Linux" reading was wrong; the crate lives in
  `mfspxz/lucidota-organelles`, and `mfspxz/organelles` is an empty
  placeholder (findings F-12).
- Oldest-supported browser replay (Chromium 83): **GAP** — no pinned
  build on this host; the modern-profile wrapper is what ran.
- Every other external dependency: listed, probed, and carried into the
  bundle manifest by `node tools/tooling_status.mjs` (findings F-14).
- `transit_live_test` and the rickshaw ride leg: **OPEN** defects
  (findings F-13, F-07).
- "Live" is only ever claimed after reading the deployed Build-Id
  back from the site. It has not been read for anything on this
  branch.

## Hard constraints from the operator (standing)

**These pages live in a public repo.** No private source material, no
contact details, no credentials, no case files — a page that needs to
point at private material names the *path or file id* and says it is
private, and nothing more.

- Never ask him to paste values into chat; never write a value into
  a repo or the map; never invent a value.
- Nothing pre-existing on the machine is copied in, linked in or
  substituted. **GAP means GAP.**
- No edits inside cloned trees that are not this lane's; patches
  live outside. Ask for ledger history instead of hunting backups.
- Private source material and contact details stay private unless
  already designated for publication. Privileged operations stay
  outside the client.
- Paid third-party generation (Figma Weave, Magic Patterns) needs
  the cost shown and explicit confirmation first.
- Animation is outside this assignment.
