# F03 — Live Weather + Offline Fallback

> Comparative draft: ai-router call requested
> `nim/nvidia/nemotron-3-ultra-550b-a55b`; actually answered by
> **poolside/laguna-xs-2.1** (router failover substitution,
> recorded honestly). WARNING on the draft: it fabricated
> mechanics for both golden games (EV Nova has no planetary
> weather system; Hotline Miami has no weather mechanics) —
> those claims are discarded, not repeated. Its systems points
> (staleness timestamps, telegraphing, escape hatches,
> event-driven fetch) were sound and are used. Synthesis below.

## What it is

The weather in the game is Vancouver's weather, fetched live
from Open-Meteo (no key; Environment Canada as fallback source),
and it is a **survival mechanic, not a visual** (DESIGN-SPEC
§2.5, §3.5): rain drives the Cold/Wet pressure — wet sleep
degrades, dry sleep restores; weather fronts feed the Night
Presses In; NPC routines bend around it (U-035: vendors huddle,
crowds seek cover); the traffic model takes weather as an input
(KIMI scope). Discipline per the invariants: fetch on player
events only, **never polled**; every fetch cached with its
timestamp; offline or failed fetch → last-known weather, served
with its age visible. The client already carries a weather
snapshot (`weather-current.json` pattern) as the bundle's
fallback. Cute: it rains in the game because it's raining on
Hastings, and the block dresses for it. Shitty: November in
Vancouver means the game is a rain game, and the game is fine
with that. Working: the fallback is a designed state, not an
error screen.

## Done right

- **Death Stranding:** weather (Timefall) is route-planning
  information — you check the forecast, you gear, you decide.
  Weather as *intel the player acts on*, telegraphed before it
  bites. That's our Cold/Wet design exactly: the forecast is a
  decision input (sleep dry? buy the tarp? work the dry side of
  the street?), not a random punishment.
- **Pokémon GO's real-weather boosts:** live local conditions
  change spawns and bonuses — proof at planetary scale that
  players enjoy the real sky leaking into the game, and that a
  cached, coarse weather state is enough; nobody needs
  per-second meteorology.
- **The Legend of Zelda: Breath of the Wild (rain):** rain
  changes what you can *do* (climbing slips, fires die) — and
  it's readable from across the map before you're in it.
  Mechanical bite + perfect telegraphing, the two properties
  every weather system needs and most skip one of.
- **Microsoft Flight Simulator's live weather:** real conditions
  as respect for the player's real place — the prestige version
  of the same promise we make at block scale.

## Done wrong

- **Weather as wallpaper (the default AAA sin):** rain shaders
  over unchanged gameplay — pretty, meaningless, and players
  learn to ignore the sky within an hour. Failure mode:
  **cosmetic weather**. Our refusal is §2.5's sentence: rain is
  a survival mechanic, not a visual.
- **No Man's Sky at launch:** procedural storms as unreadable
  punishment noise — hazard damage with poor telegraphing on
  planets whose weather existed to hurt, not to inform.
  Failure mode: **weather as RNG damage**.
- **Silent API failure (every live-service game, some patch):**
  the feed dies, the game quietly serves hours-old data as
  "live", or worse, breaks. Failure mode: **dishonest
  staleness**. Our rule is the estate's live-data honesty rule
  (KIMI scope): cached weather is shown *as* cached, with its
  age — the game never claims a freshness it doesn't have.
- **Poll-happy clients:** weather widgets that hammer an API
  every frame/minute "for freshness." We know this failure
  mode from the inside — it's the D1 row-burn lesson wearing a
  raincoat. Failure mode: **polling**. Event-driven reads only.

## The golden standard

- **EV Nova — environment is data that other systems read.**
  Nova's systems carry hazard/interference as data fields, and
  missions, trade, and ship choice all consult them; the
  environment is never a skin. Our weather is the same shape: a
  small state object (condition, temperature, precipitation,
  fetched-at) that survival, NPC routines, traffic, and prices
  all read — authored once, reacted to everywhere.
- **EV Nova — preparation is gameplay.** You outfit for the
  route. Ours: the weather state creates the tarp/poncho/dry-
  socks economy and the dry-sleep-spot market. If weather
  doesn't change what players *buy and choose*, it's wallpaper
  with extra steps.
- **Hotline Miami — telegraph or it didn't happen.** HM never
  kills you with information you couldn't see. Weather effects
  must be readable before they bill you: rain visible on the
  street and in the HUD state, Cold/Wet building on a meter you
  can watch, never a hidden tick. If a player gets wet without
  seeing the rain, that's our bug, not their misplay.
- **Hotline Miami — no dead states.** Even HM's downtime is
  dense. A week of real Vancouver rain can't become a week of
  "don't play": rain shifts the game (cover economies, indoor
  casts, wet-sleep risk math) rather than suspending it.

## Suite it proves (or breaks)

**The estate's feed-worker pattern — the same contract the
translink-repeater ships under** (cache + timeout + attribution
+ labelled offline fallback, reads on events never polls), and
behind it **eventd's doctrine** that events, not timers, drive
external reads. The estate burned D1's free tier three days
running by polling; F03 is where the corrected doctrine has to
survive contact with a shipped game and real players' networks.
It also re-earns the capability registry's "weather via
ai-router/exchange is reachable" claims in a harsher court: if
the game ever shows fake-fresh weather or polls in a loop, the
pattern — not just this feature — is broken, and every suite
built on it inherits the doubt.

## Implementation plan

Units: **U-017** (live weather integration), **U-018** (weather
data cache), **U-020** (offline weather fallback), **U-019**
(time-weather synchronization), consumer **U-035** (weather +
routine overrides).

1. `client/js/systems/day.js` owns the weather state beside the
   clock (F02): `getWeather()` returns `{condition, tempC,
   precipMm, fetchedAt, source: 'live'|'cache'|'bundle'}` —
   callers never fetch directly.
2. Fetch policy: on boot, on zone enter, on sleep/wake — player
   events only; Open-Meteo current-conditions for the DTES
   lat/lon from `client/js/config.js`; short timeout; failure
   is a normal path, not an exception (U-017).
3. Cache: last good response persisted (localStorage / SW
   cache, U-018) with its timestamp; the bundle ships a
   `weather-current.json` snapshot as the floor (U-020).
4. Honesty surface: HUD weather chip shows condition + data age
   when stale ("rain · 2h old"); the word "live" is never
   rendered next to cached data.
5. Mechanical wiring: Cold/Wet meter in the survival set
   (§3.5) reads precipitation + temperature; NPC routine
   overrides (U-035) and the traffic model read the same state
   object — one source, many reactions.
6. Attribution: Open-Meteo credited in-game alongside ODbL
   (feeds ship with their sources named, per invariants).

Acceptance test: the U-017/U-020 pair — with network up, the
game displays Open-Meteo's current Vancouver condition within
one event-driven fetch; then kill the network (harness offline
mode) and reload: the game boots on cached/bundled weather,
labels it stale with its age, applies Cold/Wet only from the
labelled state, and makes **zero** polling requests across 180
boot-test frames (`node tools/boot_test.mjs` green).
