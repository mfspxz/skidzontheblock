# CREDITS WEATHER PANEL RE-CUT — Lane C, Wave 9, Unit 3

Status: DONE — re-cut, tested, signed, committed.

Lane A's U-020 (Wave 8) changed client/js/weather.js
(stale-weather consumption + modeText) after the credits
wall was last cut, so the wall's weather panel carried
the WO-X01-era hash and credits_test was red on exactly
that panel — the wall working as designed (a stale panel
is a lying panel, so the test refuses it).

Re-cut, per the Wave 5 method: the weather panel in
client/js/credits.js now carries weather.js's latest
proof-ledger manifest sha256,
7da87729e48543b4f2c885b4f727dab11dbcbb5d5e18e323d312d9cf90ea4fbb
(the U-020 signing, manifest ts 2026-11-23T14:06:12Z),
verified equal to the file on disk (sha256sum matches)
before the edit. No other panel touched — the
coordinator's verification and my own pre-edit run
agree the weather panel was the only red.

Acceptance: tools/credits_test.mjs 41 checks, ALL PASS;
boot OK after the edit.
