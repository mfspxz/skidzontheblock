# CREDITS-WALL-REPAIR — stain + sleep wall entries (credits_test reds)

Lane: SkidZ credits wall repair, routed by receipts/JOBS-DIALS-FRAME.md
("credits_test pre-existing reds: stain (wall vs manifest + vs disk) and
sleep (wall vs disk) — their lanes' signing debt").

Verification boundary: TEST-VERIFIED in-tree. Not deployed; dist/ untouched.

## 1. Reds reproduced (before any change)

`node tools/credits_test.mjs` — 91 checks, FAILURES, exactly three reds:

- FAIL: stain: wall hash == latest manifest hash for client/js/stain.js
- FAIL: stain: wall hash == the file on disk
- FAIL: sleep: wall hash == the file on disk

(sleep: wall == latest manifest was ok.)

## 2. Diagnosis — three hashes per file, and why each disagreed

### stain.js — the wall went stale; the file and manifest agree

| source | sha256 |
|---|---|
| wall (credits.js) | `9ebcf33c627fad8d…` |
| disk (== HEAD, commit 43ce4e4) | `f99418b969ffe8f0…` |
| latest manifest entry | `f99418b969ffe8f0…` (2026-11-24T17:46:01Z, "INTEGRATION death-cause wiring") |

The wall hash `9ebcf33c…` is stain.js as of the v13 integration tree
(2f5f5cf), signed 2026-11-24T01:37:55Z ("WO-5: DEATH_CAUSES gains
shipped + crushed"). Commit 43ce4e4 (INTEGRATION death-cause wiring)
then changed stain.js and that lane DID re-sign it — manifest latest ==
disk. Nobody re-captured the wall afterward. Cause: **wall captured
from an older version; no file or manifest fault.**

### sleep.js — the file changed after its last signing; never re-signed

| source | sha256 |
|---|---|
| wall (credits.js) | `f715e1209e77ba2d…` |
| latest manifest entry | `f715e1209e77ba2d…` (2026-11-24T01:59:54Z, "WO-10 manifest refresh") |
| disk (== HEAD, commit 13794d9) | `854286ad6620a8e8…` |

The wall/manifest hash `f715e120…` is sleep.js as of 2f5f5cf. Commit
13794d9 ("Sleep projection: project over the DTES slice extents, not
the full world", 2026-11-24 09:27:23Z) then changed sleep.js. That
lane signed its receipt (receipts/SLEEP-PROJECTION-FIX.md, wsign
verify OK) but never re-signed sleep.js itself and never re-captured
the wall. Cause: **file changed after signing — signing debt.**

The change itself is legitimate landed work, not a regression: a
receipted fix for the night_loop_space defect named in
receipts/SMALL-REMAINDERS-V13.md §3 (full-world projection dropped
sleep spots 184–249 px from the nearest route against a 95 px search
radius — 0 digs in 3,600 dealt nights); dig math untouched; its own
suite (night_loop_space_test) passes 12/12 on the current file
(re-run in §4). The STOP-and-report condition (source regressed vs
its last green state) does not trigger. Neither source file was
edited by this lane — the wall follows the work.

## 3. Repair (the jobs-dials lane's shape)

1. Re-signed the true current sleep.js:
   `pl wsign op=sign file=client/js/sleep.js` → manifest entry
   2026-11-24T22:19:15Z, sha256 `854286ad6620a8e83ed7e9e2b467cea3d7056c4f5baf0a3e992b0a0951ab54fa`,
   key d452a6b7bdefd1ac — `wsign verify OK`. Manifest latest now == disk.
   (stain.js needed no re-sign: its latest manifest entry already
   matched disk.)
2. Re-captured the two wall hashes in client/js/credits.js from the
   signed files on disk:
   - stain: `9ebcf33c…` → `f99418b969ffe8f0a7f8df50da3545a79522ae71fcd4b35cca39a1e29d4cd0a0`
   - sleep: `f715e120…` → `854286ad6620a8e83ed7e9e2b467cea3d7056c4f5baf0a3e992b0a0951ab54fa`
   No other wall entry touched.
3. Re-signed credits.js after the edit (the established convention):
   sha256 `afe068a8495bf082599ee2680d519cf3cbf4fa7af9739bf6529c05f8a5a8e849` —
   `wsign verify OK`.

## 4. Proof (after the repair)

- `tools/credits_test.mjs` — **91 checks, ALL PASS.** The wall section
  is 7/7 organelles verified: every entry's wall hash == latest
  manifest hash == file on disk (stain ✓✓, sleep ✓✓, replay/buff/
  transit/weather/jobs ✓✓).
- `tools/boot_test.mjs` — BOOT OK (exit 0).
- `tools/stain_test.mjs` — 38 checks, ALL PASS (exit 0).
- `tools/death_causes_test.mjs` — exit 0, all PASS.
- `tools/night_loop_space_test.mjs` — 12 checks, ALL PASS (exit 0) —
  the sleep projection fix's own suite, green on the re-signed file.

## 5. Named remainder (pre-existing, NOT this lane's defect, not touched)

credits_test's process exit code is 1 despite ALL PASS: after the
summary line, an async straggler crashes at client/js/start-screen.js:124
(`root.classList.add('art-missing')` — TypeError: Cannot read properties
of undefined (reading 'add')). start-screen.js's boot entry fires under
the test's DOM stub; its loadArt failure callback dereferences
`root.classList`, which the stub elements do not carry. Reproduced
identically BEFORE this lane's changes (same trace in the pre-repair
run) and unrelated to the wall: it belongs with the known start-screen
baseline reds the jobs-dials lane already routed to that lane's owner.
The suite's own verdict — 91 checks, ALL PASS — is the green claimed
here; the exit-code straggler is named so nobody has to rediscover it.
