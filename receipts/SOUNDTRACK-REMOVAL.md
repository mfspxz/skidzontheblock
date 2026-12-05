# SOUNDTRACK-REMOVAL — the SkidZ soundtrack is out (2026-11-24)

Zack's order (Nov 24, verbatim): "FUCK your soundtrack to
skidzontheblock get a better music mcp." The current soundtrack
is rejected outright and removed from the shipped game,
completely and cleanly. A replacement is sourced separately
through a music MCP (a different lane); nothing from the old
track is kept as a fallback. This lane is the removal only.

## What the soundtrack was

Four generated loops, wired as the MUSIC table in
`client/js/audio.js`, all living in
`client/assets/audio/soundtrack/`:

| track | sha256 (as archived) |
|---|---|
| title.wav | a7b5dc0c8b07feb99c6247fffabb2de10837b833a2f6f84d723600052e2c9a64 |
| explore.wav | a789234b7f281446aef39a77ffdbbce367a168e054484de1a45f0ab7a4868daf |
| night.wav | 6b9729effc90e524ea4446631d03e25d360f541ac89acb383163d40d90134249 |
| chase.wav | 29b33042d00378b3f78add0f8a9d2fa3de5edf7d23c71f5deabcc050b9bc12da |

Playback wiring found and removed:

- `audio.js`: the `MUSIC` table, the `playMusic()` player, the
  `music` element state, auto-start on `unlock()`, resume on
  unmute in `toggleMute()`, the voice duck/restore of the music
  level in `playVoice()`, the `music`/`duck` base levels, the
  music fields of `status()`, and the `playMusic` export.
- `v1.js`: the `updateMusic()` director (suspicion → chase,
  clock → night/explore) and its call in `update()`; the
  rival-interaction `AudioSFX.playMusic('chase')` trigger; the
  now-dead `state.music` field.
- `client/sw.js`: the four music wavs in the SHELL precache
  (leaving them would have failed SW install on 404 and kept
  serving the removed music cache-first).
- `client/js/config.js`: `SW_CACHE.version` 3 → 4, so
  returning browsers drop the v3 cache that holds the old
  shell — without the bump the removed soundtrack would have
  kept playing out of cache indefinitely.

## Where the files went

Archived, not deleted (no-delete rule — a rejected asset is
still an asset): `~/workspace/skidz-soundtrack-scratch/archive-2026-11-24/`
(title/explore/night/chase.wav, hashes above). The blobs also
remain in git history up to this commit's parent.

## What was NOT touched, deliberately

- **SFX** — cash/success/warning/click are sound effects, not
  the soundtrack. Their files (which happen to share the
  `soundtrack/` folder), the `play()` path, and their ~30 call
  sites are untouched and proven live below.
- **Voice** — `playVoice()` and every voice file untouched;
  only the music-duck side effect went with the music.
- **Sound UI** — the settings SOUND on/off + VOLUME controls
  and the M-key mute govern SFX and voice too; they remain,
  working, and no longer point at any deleted asset.
- **The godot/ port tree** carries its own copies of these
  wavs (`.import` stubs) — a separate, unshipped tree; out of
  this lane's scope, named here so the estate knows they
  exist.
- **Docs** — `docs/features/F30-sound.md` and the manual still
  describe the old sound design; docs follow the replacement
  music lane, not the removal.

## Expectation superseded in place

`client/js/v1-test.js`, check "original music, SFX and voice
files are deployable": the explore.wav assertion is removed
and the check renamed to SFX + voice, with the reason written
in the file. The asset is intentionally gone; the check's
remaining purpose (SFX/voice deployable) stands.

## Proof

Suites on the modified tree: BOOT OK · bundle 63/63 ·
integration_closure 21/21 · entities_update 12/12 ·
dialogue_loop 25/25 · dialogue_ui OK · hud_layout 1269/1269 ·
last_remainders 39/39 · dial_sheet 206/206 · sw_cache OK ·
offline_chain 20/20 · u020_fallback OK · full_life 46/46 and
full_life_live 119/119 (run inside the acceptance pack).

One red, proven NOT this lane: `integration_acceptance`
crashes in `start-screen.js` `onDismiss`
(`root.setAttribute is not a function` — the suite's own DOM
stub, the item-124 latent-copy family). It fails **identically
on a pristine HEAD worktree** (e1056e0, no lane changes of any
kind), and the crash path touches no file in this delta.
Named for the start-screen family; not fixed here (scope
fence).

Headless proof (scratch dist assembled from the modified
client/, Chromium headless shell, playtest harness; script at
`~/workspace/skidz-soundtrack-scratch/proof.mjs`): PROOF PASS.
Across boot + player-style unlock (pointer + key) + module
probe, the only `.wav` requests were `soundtrack/click.wav`,
`soundtrack/cash.wav` (SFX, probe-triggered) and one voice
line. Zero requests for any music file. In-page:
`AudioSFX.playMusic` no longer exists, `status()` carries no
music fields, `play('click')`/`play('cash')` return true,
`playVoice(...)` returns true with `voicePlaying: true`, and
`status().failed` stayed false throughout — the game ships
silent on the music channel, with SFX and voice intact and no
audio errors.

## Commit hygiene disclosure

Committed via temporary index, exactly this lane's paths.
`client/js/v1.js` also carries, in the same commit, the
parallel lanes' previously-uncommitted working-tree hunks
(notice-queue discipline + touch-control prompts) — the
chronic shared-tree sweep-in, disclosed rather than hidden;
the music hunks above are this lane's.

## Verification boundary

TEST-VERIFIED in-tree only — NOT deployed. The live bundle
(v13.1) still contains the soundtrack until the next
integration deploy assembles a dist from this tree; the
replacement-music lane and the deploy are separate work.
