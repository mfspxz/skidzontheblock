# RECEIPT — POPULATION DENSITY lane (2026-11-23)

Zack's order: street population from REAL data — StatsCan, the Main &
Hastings / Gastown / Chinatown crossroads, Lime scooters, Evo carshares,
city wastewater, official stats, marketing, and the local data scientists
and bloggers who may already have done the math — "make the streets ebb
and flow and FILL with real plausible people."

## Delivered

1. `docs/DENSITY-SOURCES.md` — the sourced evidence base (42 sources in the
   JSON's registry; every number with value, geography, time grain, URL and
   a credibility note; conflicts printed side by side, never averaged).
2. `client/data/population-density.json` — the consumable model: 6 zones
   (DTES core / Hastings corridor / Gastown / Chinatown / Oppenheimer /
   Main & Hastings crossroads) × weekday/weekend × 24 hours of
   people-present ranges, plus cheque-day, summer, event and festival
   modifiers. Generator kept at
   `~/workspace/skidz-density-scratch/build_density.py` so every hourly
   figure can be recomputed from its peak/floor/shape inputs.

## What was found (headline anchors)

- Residents: DTES Plan area 18,477 (2011) → 19,950 (2016); sub-areas
  Oppenheimer 6,108, Chinatown 1,277 (2011) / 1,821 (2016, City study area)
  / 2,943 (2021, census tract — different boundary); Gastown ~5,200 (2021
  tract, aggregator). SRO stock 6,681 units / 7,000+ tenants (2019) to
  ~7,400 designated rooms (2025).
- The DTES imports a day shift: 21,105 jobs in the plan area (2016).
- Insite: >600 visits/day (2008), 1,028/day (2012), ~480/day (2017) — all
  three stand, by year; one address, one block from the crossroads.
- Gastown is the only zone with counted pedestrians: Water St 12,600–
  25,300/day by block pre-pilot, 19,200–31,700 during the 2024 pilot;
  Saturday peak hour 2,734 on the busiest block (= 8.6% of its day — the
  conversion used model-wide for instantaneous presence).
- Transit shape: Expo Line midday ≈ 40% of peak (2011); Saturday = 65% of
  weekday, Sunday = 48% (2005). Station boardings 2024: Waterfront
  10,471,000; Stadium–Chinatown 4,929,000 (event-spiky, +116% in the
  Taylor Swift period); Main Street–Science World 3,620,000 (2025).
- The monthly pulse is real and measured: BC cheques land the last
  Wednesday; fatal overdoses +40% in the days after (BCCDC 2016); a DTES
  service saw +55% visits on cheque day (2017, small-n).
- Encampment-era floors: Hastings strip 117–400 people living on it
  (2022–23, four conflicting official/advocacy counts, all printed);
  CRAB Park ~70.

## What does NOT exist (coverage, stated honestly)

- **No hourly people-present count exists for any DTES zone.** The only
  instantaneous count of Main & Hastings ever found is City of Vancouver
  2001: ">100 people present" at Carnegie. Every hourly figure in the
  model is therefore DERIVED from anchors + shape, and says so.
- **No City pedestrian count for Main & Hastings / Keefer / Pender** could
  be extracted — the City keeps intersection counts in VanMap
  (interactive); settling it needs a live-browser session, outside a
  text-research lane's reach.
- **No DTES wastewater estimate exists.** StatCan's wastewater survey is
  Metro-Vancouver sewershed scale and uses census population as an input,
  not an output. Zack's wastewater idea is sound science at city scale
  and impossible at DTES scale with published data — stated, not faked.
- **No DTES share of the homeless count** is published in the 2023 or
  2025 PiT reports.
- **No Chinatown daily footfall series** (VCBIA publishes none); **no
  Gastown BIA annual visitor total**; **no Evo/Mobi/Lime neighbourhood
  cut** — all system-wide.
- **No current (2023–25) Insite annual visit total** in official VCH
  material.
- **The local math people mostly haven't done this math:** von Bergmann
  publishes no DTES total; Andy Yan publishes no DTES day/night estimate;
  Uytae Lee has no DTES number at all. Anyone citing one is inventing it.

## How the JSON was derived

Per zone: people_present(h) = floor + (peak − floor) × shape(h), low and
high ends independently, rounded to the nearest 5. Peaks/floors are set
from the anchors above (residents × plausible street-present share +
service/worker inflow for DTES zones; counted footfall × the 8.6%
peak-hour conversion for Gastown; resident base + retail-day pattern for
Chinatown, whose footfall series doesn't exist). Shapes: DTES zones use a
service-day rhythm (build from 06:00, midday peak, evening shoulder, and
a 03:00 floor at 20–30% of peak — the street population does not clear,
unlike Gastown/Chinatown whose floors are ~5% of peak); Gastown blends
the transit profile with a visitor plateau and a bar shoulder; Chinatown
plateaus 10:00–17:00 and falls off a cliff after 19:00, as its retail day
actually ends. Cheque-day, summer, event and festival effects are
modifiers with their bases printed in the JSON — festival days (50,000+
on Chinatown's festival blocks) replace baselines rather than inflate
them. Oppenheimer Park is the weakest zone (no direct count exists) and
is labelled LOW confidence in the model itself.

## Verification boundary

RESEARCH-VERIFIED: every source in the registry was retrieved and read
on 2026-11-23; conflicting values were cross-checked across at least the
two independent research passes that found them. The JSON validates as
JSON and its hourly values recompute exactly from the generator.
NOT verified: VanMap intersection counts (needs live browser); the
Gastown 2,457 sub-area figure (chart OCR, flagged UNVERIFIED in both
deliverables and not used as an anchor); any figure dated after the
retrieval date. Nothing in this lane touches game code — wiring the
model into the population/street-life systems is the consumer lanes'
work.
