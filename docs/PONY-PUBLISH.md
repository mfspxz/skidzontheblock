# SkidZ NYE ride — Muse release note

This candidate adds an opt-in location publisher to the existing skidz-play Worker. Its base is mfspxz/lucidota-skidz-epic4-fix at topic/skidz-v202-tested-20261231, worker/skidz-play-worker.js. It has only been tested offline.

## Release

1. Compare the base Worker with the current deployment. Preserve any changes made since the base. Include worker/skidz-play-worker.js as the entry module, plus client/pony.html and client/pony-share.js as /pony.html and /pony-share.js at the root of the same full game bundle. Include the matching player-side trike code separately. Keep these files and /api/pony outside the service worker precache.
2. Keep play.cutecity.cc on skidz-play. Keep ASSETS with run_worker_first enabled, SPARKLE_KV, COMPLAINTS_KV and the existing SPARKLE_PUBLISH_TOKEN secret binding. Preserve secrets during upload. No new token or namespace is needed. The phone operator must already have access to the publisher credential. Never include it in source, URLs, logs, screenshots or chat.
3. After deployment, GET https://play.cutecity.cc/api/pony/clock should return JSON with startsAt 1798785000000 and expires 1798797600000. GET /api/pony should return 204 before the ride and whenever sharing is off. GET /pony.html may redirect to /pony and should show Ride beacon. Verify that /pony-share.js serves JavaScript and /api/health still returns skidz-play. These checks require no credentials or location access.
4. Retain the previous Worker version and asset bundle as rollback. If the new route is withdrawn during the ride, stop publishing on the phone first and restore the prior Worker and assets together.

## Phone

Open https://play.cutecity.cc/pony.html over HTTPS on the publishing phone. Enter the existing Sparkle publisher token locally. Leave the 250 m grid selected or explicitly check precise GPS. Tapping Share is public consent for this ride. The page can be armed early. It checks the server clock before asking for a fix. Leave the screen awake and visible and allow browser location when prompted. Only one publishing tab should be active.

The window opens on Dec 31, 2026 at 10:30 pm Pacific (Jan 1, 2027 at 06:30 UTC) and closes at 2 am Pacific (10:00 UTC). No automatic rearm. Stop ends local updates and requests server revocation. Leaving the page does the same. To stop after a reload, enter the token again and tap Stop. If the phone loses connectivity, updates cease and markers expire by fix age. Workers KV is eventually consistent. A remote viewer can temporarily see an old fix or no marker at all. A server acknowledgment confirms the write, not visibility at every edge.

The new channel uses a live grid with no two-minute delay. In coarse mode the phone snaps before upload and the Worker snaps again. Precise mode requires a separate checkbox. Both are public. No fixes are read from, or copied to, the legacy /api/sparkle-location feed.

## Contract

- GET /api/pony returns 204 or JSON with lat, lon, ts (epoch milliseconds), coarse, and gridM 250 when coarse. Never render a future fix, one from outside the event, or one at least 60 seconds old. Erase markers on 204 and at local expiry.
- Same-origin POST /api/pony/on, /api/pony and /api/pony/off require the existing publisher bearer and JSON. A new session supersedes the prior one. A revoked session cannot restart by sending another fix. Only the latest fix is retained under pony:latest with a 60-second TTL.
- The publisher requests one fresh fix at a time, with a 12-second gap after each response. The Worker requires accuracy within 100 m and age under 30 seconds. The session, consent mode and stop marker are separate from the fix. Reads check event time and maximum fix age even on a delayed KV read.

## Local tests

Run these from the repository root with Node 24 and playwright-core installed. The browser harness intercepts all requests and uses an artificial clock, GPS and in-memory KV. No phone, real location, external requests or deployment credentials are used.

```sh
node --test tools/pony_worker_test.mjs
CHROMIUM_PATH=/path/to/chromium node tools/pony_browser_test.mjs
```
