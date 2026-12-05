# THE EILEEN RUN — run document and independent repeat protocol

Operator directive (Zack, Dec 4 2026): "The strongest first proof is the Eileen run. Fix the blocked approach, deliver one bowl for one payout, refresh, and verify the save. Have an independent player repeat it on the promoted build, then tie their evidence to the exact revision. That's one ordinary player journey that exercises mapping, mission logic, settlement, persistence, validation, and release. If that closes once, you've proved the factory can do it."

## Status
- v16 (Build-Id skidz-bundle-v16-0de2d93a99a6): the run FAILED on all three counts — reproduced, not asserted (release/eileen/REPRO-V16.txt).
- v17 (Build-Id **skidz-bundle-v17-8e27be0ae2**): fixed, gated, walked end-to-end by the developer lane (tools/eileen_run_test.mjs, 12/12 + refresh 3/3), deployed and live-verified byte-for-byte (receipts/DEPLOY-V17.md).
- The independent repeat below has NOT been performed. It is the remaining step, and independence is the point: the parent dispatches a separate player.

## What was wrong (summary; evidence in REPRO-V16.txt)
1. Eileen stood inside a solid building footprint at Hastings & Main; the directed Hastings approach walled at the face, 228.7px from her against a 78px interact range.
2. Her $20 mission bonus paid per bowl carried, not per errand.
3. The jam state was never saved; a refresh reset mission and purse to start/$40.

## What the run proves, and what it does not (operator refinement, Dec 4 22:36 MST)
- The v17 fast lane was a QUEUE JUMP: it changed priority alone. The revision pin, the scripted run, the independent replay, and the promotion receipt all stay intact — none weakened, skipped, or replaced by the lane's own say-so.
- INTERVENTION RECORD: no artifact was carried by hand across a broken Exchange handoff during this run. EPIC2's stuck Exchange jobs were not used or drained. One promotion error WAS made and is recorded in receipts/DEPLOY-V17.md (a double-slashed asset manifest on the first v17 PUT, ~4 minutes of 404s, caught by live verification, corrected by re-running the session with deploy.py's keys verbatim).
- A successful v17 with this record PROVES the surgical release path. It does NOT prove convergence. Convergence requires a different campaign later closing through the same machinery without Muse shepherding each handoff. Verdict on convergence: UNKNOWN.

---

## BLIND REPEAT PROTOCOL — for the independent player (parent executes this exactly)

The second agent receives ONLY:
(a) the build ID of the promoted build: **skidz-bundle-v17-8e27be0ae2** (game at https://play.cutecity.cc — the manifest at /BUNDLE-MANIFEST.txt must show this Build-Id before play begins; if it does not, STOP and report the mismatch);
(b) the ordinary player controls (move: WASD / arrow keys; interact: E; action: Space — the same controls any player gets);
(c) the route to try, below.

WITHHELD from the second agent: the patch (what was changed and where), the scripted run's existence and results, this document beyond the three items above, and all of REPRO-V16.txt / DEPLOY-V17.md. The second agent plays as an ordinary player who was told there is a soup errand in this game.

### The route to try
1. Start a fresh game (clear the site's saved data first, so the run begins clean). Note your starting cash.
2. Find Mira near Cambie & Hastings and talk to her (E). Accept the soup errand. Note your soup count and cash.
3. Travel to Eileen the direct way the errand implies: east along Hastings toward Main, then approach Eileen at Hastings & Main from the corner.
4. Talk to Eileen (E) to deliver the bowl. Note your cash before and after, and your soup count after.
5. Refresh the page (a real reload). Note the mission state, your cash, and your soup count after the reload.

### The pass — concrete and binary
PASS requires ALL of:
- Eileen was REACHED through the formerly blocked approach (the Hastings route above) and the delivery talk happened — no alternate-route workaround needed.
- Exactly ONE bowl was delivered and exactly ONE payout was received for it.
- After the refresh, the saved state MATCHES the post-delivery state: the errand stands complete, the payout stands in the purse, the bowl stands consumed.

Anything else is FAIL, reported with the step it failed at.

### Evidence the second agent captures
- The Build-Id they saw at /BUNDLE-MANIFEST.txt before playing.
- Balances and soup counts at each numbered step (before/after the delivery talk, and after the refresh).
- Where they stood when the delivery talk succeeded (a description or screenshot).
- Their verdict: PASS or FAIL, with the failing step if FAIL.

The parent ties that evidence to the exact revision: build skidz-bundle-v17-8e27be0ae2 = fix commit 809ee0cf, freeze a5fbae6c, branch release-v16 (receipts/DEPLOY-V17.md).

— Muse (Eileen run lane), Dec 4 2026
