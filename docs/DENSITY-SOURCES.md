# DENSITY SOURCES — the evidence base for SkidZ street population

Lane: POPULATION DENSITY research (Zack's order, 2026-11-23). Retrieval date for
every web source below: **2026-11-23**. Companion files:
`client/data/population-density.json` (the machine-usable model) and
`receipts/DENSITY.md` (what was found, what doesn't exist, how the model was
derived).

Rules this document follows: every number carries its value, geography, time
grain, source and a credibility note. Where sources conflict, both are printed —
**nothing is averaged silently**. Where a figure is a calculation rather than a
printed number, it is marked DERIVED with its method.

## 0. The geography warning (read first)

There is no single official "DTES". Sources below use at least four different
geographies and they are **not interchangeable**:

| Geography | What it is | Population |
|---|---|---|
| Core DTES | ~10–50 blocks around Main & Hastings; **no official boundary** | 6,000–8,000 (2009 estimate, see §1.4) |
| DTES Plan area ("greater DTES") | City of Vancouver plan area, 202 ha, 7 sub-areas, Richards/Cambie W → Clark E | 18,477 (2011) → 19,950 (2016) |
| CHSA 3221 Downtown Eastside | BC health boundary, 4 km², Gastown + DTES + Strathcona | 19,960 (2016) |
| City local areas | Downtown (west of Main) + Strathcona (Main → Clark) | 69,705 + 13,235 (2021) — includes CBD/Yaletown, **not** a DTES total |

Most "conflicts" in DTES population numbers are geography changes wearing a
number's clothes.

## 1. Residents — census and municipal profiles

### 1.1 Plan-area population (the safest anchor)
- **18,477 (2011)** — DTES Plan area — City of Vancouver, *Downtown Eastside
  Local Area Profile 2013* (Statistics Canada custom tabulation).
  https://vancouver.ca/files/cov/profile-dtes-local-area-2013.pdf
- **18,500 (2011) → 19,950 (2016)** — same plan area — City of Vancouver,
  *DTES Plan Implementation Progress* memorandum, Oct 20 2020, attributed in
  text to Statistics Canada. The 18,477 vs 18,500 gap is rounding of the same
  census, not a second count.
  https://Vancouver.ca/files/cov/2020-10-06-dtes-plan-implementation-progress.pdf
- **19,960 (2016)** — CHSA 3221 (4 km²) — PHSA / BC Ministry of Health,
  *Community Health Service Area Profile 3221 Downtown Eastside*, source line
  "Census of population, Statistics Canada, 2016". The 10-person gap vs the
  City's 19,950 is boundary. Derived density: 19,960 ÷ 4 km² = **4,990/km²**
  (DERIVED — calculation, not printed).
  http://communityhealth.phsa.ca/CHSAHealthProfiles/PdfGenerator/Downtown Eastside

### 1.2 Sub-area populations (2011, City DTES Plan)
Oppenheimer District **6,108** · Strathcona (sub-area) **5,760** · Victory
Square **2,103** · Chinatown **1,277** · Industrial Area **552** · Thornton
Park **220** · Gastown **2,457 — UNVERIFIED** (chart OCR only; do not use
without a visual PDF check). Sum of the verified six = 16,020; the balance to
18,477 is Gastown plus rounding. Source: City of Vancouver, *DTES Local Area
Plan — May 2013 Open House Information Boards*, cross-checked against The
Donum Group's summary of the same Plan.
https://vancouver.ca/files/cov/dtes-lapp-may-2013-open-house-information-boards.pdf
https://www.thedonumgroup.ca/neighbourhoods/downtown-eastside

### 1.3 Local areas 2021 (context, not DTES totals)
- Downtown local area: **69,705 (2021)**, 62,030 (2016); density **188/ha
  (18,800/km²)** vs city average 59/ha. Includes western Gastown and western
  Chinatown — and Yaletown, Coal Harbour, the CBD.
- Strathcona local area: **13,235 (2021)**, 12,585 (2016); density **34/ha
  (3,400/km²)** — low because it includes the False Creek Flats industrial land.
- City of Vancouver total: **662,248 (2021)**, 5,750/km².
Source for all three: City of Vancouver, *Social Indicators and Trends
Profiles, 2025 Edition* (Statistics Canada via Community Data Program).
https://Vancouver.Ca/files/cov/social-indicators-profile-downtown.pdf
https://Vancouver.Ca/files/cov/social-indicators-profile-strathcona.pdf

### 1.4 Core DTES — no official figure (the famous conflict)
- **6,000–8,000**, also cited as **~7,000** — core DTES, boundaries "not
  provided" in the original estimates — estimate dated 2009, repeated 2011 and
  2018. The reference summary states it flatly: *"There are no official
  population figures for the DTES."*
  https://en.wikipedia.org/wiki/Downtown_Eastside
- Older academic-era figures for similar core geographies: **16,275** with
  ~4,700 injection drug users (BC Medical Journal, citing late-1990s health
  studies); **15,870** (Human Rights Watch 2003, 1996 Census base); **~16,000**
  (Harm Reduction Journal 2008; City 2005 statistics give 16,590 for the V6A
  area). These describe a *wider* core than the 6,000–8,000 estimates and a
  different era — all reported, none blended.
  https://bcmj.org/articles/pain-and-wasting-main-and-hastings-perspective-vancouver-native-health-society-medical&via=BCMedicalJrnl&&via=BCMedicalJrnl&&via=BCMedicalJrnl&?inline=true
  https://www.hrw.org/reports/2003/canada/canada0503-03.htm

### 1.5 Chinatown residents — boundary conflict, both official-ish
- **1,277 (2011)** — City DTES Plan sub-area (§1.2).
- **1,821 (2016)**, +43% over 2011; density **108/ha (10,800/km²)** vs 54/ha
  city — City of Vancouver, *Chinatown Transformation (CHAMP) Strategic
  Framework*, Council Report Jun 8 2022, appendix on 2016 Census. Study area =
  HA-1/HA-1A historic zones.
  https://council.vancouver.ca/20220608ag/documents/cfsc1_000.pdf
- **2,943 (2021)**, 2,504 (2016) — census tract 0059.18, 0.21 km², 13,701/km² —
  VancouverCensus.com (secondary aggregator of Statistics Canada tract data).
  The 2016 values (1,821 vs 2,504) conflict because the tract ≠ the City study
  area. No City 2021 Chinatown profile exists (searched — newest is 2016).
  https://vancouvercensus.com/community/chinatown.html

### 1.6 Gastown residents
- **2,457 (2011)** — Plan sub-area — **UNVERIFIED** (see §1.2).
- **~5,200 (2021)**, 5,191 (2016), 0.57 km², 9,182/km² — census tract 0059.17 —
  VancouverCensus.com aggregator. No standalone City census profile for
  Gastown exists; the City counts it inside the Downtown local area (§1.3).
  https://vancouvercensus.com/community/gastown.html

### 1.7 SRO stock (the DTES's night-time container) — conflicts by definition
- **6,681 SRO units, 7,000+ tenants** — Low Income Housing Survey 2019 — City
  of Vancouver, *Housing Needs Report* consideration, May 10 2022.
  https://vancouver.ca/files/cov/2022-05-11-housing-needs-report-consideration-for-downtown-eastside.pdf
- **88 privately owned SRO hotels in the DTES with ~3,600 beds; 6,500+ SRO
  spaces citywide** (48% private / 52% government-nonprofit) — BC Government
  news release, May 13 2024. https://news.gov.bc.ca/releases/2024HOUS0078-000740
- **169 SRO buildings, ~7,400 rooms designated under the SRA By-Law** (2025) —
  City of Vancouver Council presentation, Nov 4 2025. Denominator is
  *designated rooms*, not occupied units — hence the spread.
  https://council.vancouver.ca/20251104/documents/r2presentation.pdf

### 1.8 Income (why the street economy looks the way it does)
53% low-income in the DTES vs 21% citywide (2013 profile); poverty (MBM) 49%
(2011) / 48% (2016); median income $23,359 (2016); V6A median individual
income **$26,650 (2022 tax year)** — lowest in the city, 40% below the city
median (City Council report, Jul 9 2025).
https://council.vancouver.ca/20250709/documents/pspc4.pdf

### 1.9 Jobs — the daytime inflow
**21,105 people employed in the DTES Plan area (2016)**; 104 jobs/ha vs 33/ha
citywide — City of Vancouver, *DTES Jobs and Economy Snapshot* (Statistics
Canada 2018 special tabulation of Census 2016). The DTES imports workers every
morning; resident counts alone understate daytime presence.
https://vancouver.ca/files/cov/jobs-and-economy-snapshot-dtes.pdf

## 2. People with no home to be counted in

- **2,420 people** (605 unsheltered, 1,815 sheltered) — City of Vancouver,
  point-in-time count, night of Mar 8 / day of Mar 9 2023 — Metro Vancouver
  Homeless Count / Lu'ma Native Housing Society / HSABC. The report itself
  notes PiT counts undercount.
  https://council.vancouver.ca/20231031/documents/regu20231031p1_2023_Homeless_Count.pdf
- **2,715 people** (763 unsheltered, 1,952 sheltered), +12% vs 2023; Metro
  Vancouver total 5,200 — PiT Mar 10–11 2025 — City Council report Apr 14
  2026; report estimates the undercount at as much as 20%.
  https://council.vancouver.ca/20260414/documents/r1.pdf
- **4,094 estimated unhoused** (2023 data) — derived from 3,500 people on
  income assistance with No Fixed Address (BC Ministry of Social Development)
  + 17% not on assistance — The Mainlander, Aug 23 2024, citing SSHRC-funded
  research. Academic/advocacy estimate, **not** the official PiT — printed
  because it shows the PiT is a floor.
  http://themainlander.com/2024/08/23/homelessness-in-vancouver-numbers-trends-analysis-for-2024/
- **DTES share: NOT PUBLISHED for 2023 or 2025.** Neither PiT report found
  publishes a DTES neighbourhood breakdown. Older claims — "around half of
  Vancouver's homeless in the greater DTES" (2011-era), "DTES = 52% of the
  city's homeless population" (2020, via UBC Wiki), "846 homeless in DTES
  (2013)" — are dated and UNVERIFIED for the current period. The model does
  **not** use a DTES share figure; zone floors are anchored to the encampment
  and service counts in §3 instead.
  https://wiki.ubc.ca/index.php?title=Framing_Analysis_of_the_Daily_Hive%27s_Coverage_of_August_9th_DTES_Decampment&oldid=736650

## 3. Street presence — services, encampments, the corner itself

### 3.1 Insite (139 E Hastings — one block east of Main & Hastings)
The single best all-day flow anchor in the DTES. Its figures conflict by year
and by what was counted — all reported:
- **>600 visits/day, operating near capacity**; 8,000+ unique visitors; 1,506
  people (18%) made 86% of visits — Health Canada Expert Advisory Committee
  final report, Mar 2008 (VCH data).
  https://www.canada.ca/en/health-canada/corporate/about-health-canada/reports-publications/vancouver-insite-service-other-supervised-injection-sites-what-been-learned-research.html
- **1,028 visits/day (2012)** — Vancouver Coastal Health statistics via the
  Canadian Medical Association's 2015 Bill C-2 submission.
  https://policybase.cma.ca/media/BriefPDF/BR2015-11.pdf?width=180&404=no-img.jpg
- **175,464 visits in 2017 (~480/day), 7,301 unique users** — VCH via
  Wikipedia; but a VCH news release (Jul 2017) reports **214,898 visits in the
  previous year**. The gap is likely total visits vs injection-room visits;
  unresolved in the sources — both stand.
  https://en.wikipedia.org/wiki/Insite
- No current (2023–2025) annual Insite visit total was found in official VCH
  material — weekly overdose surveillance publishes overdose events, not
  visits. **Coverage gap, stated.**

### 3.2 The Hastings encampment (2022–23) — the corridor's floor, four ways
- **180 structures at peak (Jul 2022) → 74 by Apr 2023; ~117 people still
  sheltering outdoors** — City of Vancouver / BC Housing, Apr 2023.
  http://vancouver.ca/news-calendar/city-of-vancouver-to-bring-east-hastings-encampment-to-a-close.aspx
  https://www.bchousing.org/news/releases/downtown-eastside-response-plan-drives-co-ordinated-efforts-to-improve-access-to-housing-supports
- **~200 people at the encampment each day** — UBC Wiki summary of Daily Hive
  coverage (secondary).
- **~400 unhoused community members** sheltering in the Hastings tents; **~70
  residents at CRAB Park** — MP Jenny Kwan open letter, Aug 3 2022 (advocacy).
  https://www.jennykwanndp.ca/open_letter_urgent_housing_crisis
- **~85–117 people remaining** at the Apr 5 2023 decampment — Anglican Diocese
  / City reporting. https://www.vancouver.anglican.ca/news/dtes-dialogue
These count people *living on the strip* — they bound the corridor's night
floor. They do not count daytime presence, which is several times larger.

### 3.3 Main & Hastings itself — the honest state of the evidence
- **"It is not uncommon for more than one hundred people to be present on the
  east side of the Carnegie Centre"**; the corner's public washrooms drew
  **500–600 visitors/day** — City of Vancouver Council Report, *Redesign and
  Reconstruction of Main & Hastings Corner*, Aug 2 2001. A second report in
  the same Council package independently says "more than one hundred people
  regularly congregate" at the intersection. **This is the only hard
  instantaneous count of the corner ever found — and it is from 2001.** It is
  used as a historical floor, not a current count.
  https://council.vancouver.ca/previous_years/010802/pe9.htm
- **No source ranks Main & Hastings as Vancouver's busiest pedestrian
  corner by count** — by counted pedestrians, Robson St (34,000/day, §4.1)
  and Water St (31,700/day, §4.1) are higher. Main & Hastings is busiest by
  *congregation and street activity*, a different quantity. Advocacy writing
  ("thousands of people are on the street each day" on E Hastings, Abbott to
  Jackson — Vision Zero Vancouver, Mar 2026) gives no count or method and is
  used only as order-of-magnitude corroboration.
  https://visionzerovancouver.ca/2026/03/17/hastings-needs-a-redesign/
- **No City Open Data / VanMap intersection pedestrian count for Main &
  Hastings, Keefer or Pender could be extracted by text search.** The City
  states all traffic counts live in VanMap (interactive) —
  https://vancouver.ca/streets-transportation/traffic-count-data.aspx —
  settling this needs a live-browser VanMap session, which a text-research
  lane cannot do. **Coverage gap, stated.**

### 3.4 People who inject drugs (the street population's core cohort) — stale conflict set
- **4,700** in ~10 blocks (Buxton 2005, VIDUS cohort literature, BC Centre for
  Excellence in HIV/AIDS). https://pmc.ncbi.nlm.nih.gov:443/articles/PMC1769365/
- **5,000** (Strathdee et al. 1997).
- **8,000–12,000** (2020 PMC review, citing older estimates).
All three are 20–30 years old. Reported for the record; **none is used as a
direct model input** — the model anchors on service volumes (§3.1) instead.

## 4. Footfall — counted pedestrians

### 4.1 Gastown / Water Street — the strongest series found anywhere in the model
City of Vancouver counts (COV Traffic Counts), Water Street Pedestrian Zone
Pilot, summer 2024, 19 count days incl. weekdays/weekends/holidays:
- Average daily (24 h) pedestrians by block, **pre-pilot: 25,300 / 12,600 /
  15,900**; **during pilot: 31,700 / 21,500 / 19,200** (busiest = Richards–
  Cambie block). Pilot effect **+35% overall, +56% weekdays, +15% weekends**.
- Saturday **peak hour: 2,734 pedestrians** (Steam Clock block), **1,972**
  (Carrall–Abbott block) — City memo, Aug 2 2024 (preliminary).
- DERIVED: peak hour ÷ daily total on the busiest block = 2,734 ÷ 31,700 ≈
  **8.6%** — the standard conversion this model uses to turn daily footfall
  into instantaneous presence.
- Visitor mix (intercept surveys): **~60% Metro Vancouver locals, 37%
  tourists**; Moneris data: Gastown sales ~7% above downtown during pilot.
- Comparator printed in the same report: **Robson St (Bute–Thurlow) 34,000
  pedestrians/day** — the city's highest-volume pedestrian block.
- Summer 2025: **160,000+ people counted across 6 Sunday Pedestrian Zone
  Days** (10:00–18:00 closures) → DERIVED ≈26,700/Sunday (160,000 ÷ 6, not
  stated in source). Event Sundays, not a normal-Sunday baseline.
Sources: City of Vancouver Council Presentation, Oct 23 2024
https://council.vancouver.ca/20241023/documents/pspc2_PDF.pdf?utm_source=www.vancitylookout.com&utm_medium=referral&utm_campaign=council-walked-back-the-water-street-pedestrianization-pilot-but-their-own-survey-data-shows-a-majority-supports-the-project
· Memo Aug 2 2024 https://Vancouver.Ca/files/cov/2024-08-02-memo-updates-on-the-water-st-pedestrian-zone-pilot.pdf
· Gastown Pilot Findings, Summer 2025 http://syc.vancouver.ca/projects/gastown-public-spaces-plan/gastown-2025-pilot-findings-summary.pdf
**Caveat: all Water St counts are July–August — peak season.** The model's
Gastown curves discount them ~20% to annual-typical and expose a summer
modifier to get back.

### 4.2 Downtown context (CBD — west of the game zones, context only)
- **130,000 people working** in the 90-block BIA district; **134,813 living**
  on the downtown peninsula (2023 data) — Downtown Van, *State of Downtown
  2024* (Environics Analytics / Statistics Canada). Peninsula population
  "slightly less than 141,000" in 2024 (State of Downtown 2025).
- **~106 million visits in 2024 (−8%), 2.2 million unique visitors** —
  Environics mobile-device data via Downtown Van / Business in Vancouver.
  "Visits" are device observations, not counted pedestrians. DERIVED average
  ≈290,000 visits/day — context for scale only, never a zone input.
- The same 2024 report claims **300,000+ daily transit boardings** downtown
  (rounded, promotional) and prints Granville St visitors as **44 million**
  (headline) vs **"over 40 million"** (body) — an internal conflict, noted,
  neither figure used.
https://www.dtvan.ca/wp-content/uploads/2024/04/State-of-Downtown-2024-Pages.pdf
https://worldbytenews.com/downtown-vancouver-sees-decline-in-visits-from-workers-shoppers

### 4.3 Chinatown footfall — does not exist as a series
No VCBIA or City daily/annual pedestrian series for Chinatown was found.
What exists is events:
- **Chinatown Festival: ~60,000 attendees (2011 festival)** — VCBIA via TD/CNW
  2012; **"more than 50,000 visitors every year"** — VCBIA copy in a 2022
  event listing. Organizer claims, no counting method. Later BIA materials
  retreat to "tens of thousands".
  https://stories.td.com/ca/en/news/2012-07-25-celebrating-the-year-of-the-dragon-at-td-vancouver-chinatown
- **Light Up Chinatown!: 5,000 (2021); ~10,000 (2022); "upwards of 20,000"
  expected (2025)** — Vancouver Chinatown Foundation via PacifiCan/CNW and
  Business Wire. The 2025 figure is a pre-event expectation, not a count.
  https://www.businesswire.com/news/home/20250715481723/en/Fifth-Annual-Light-Up-Chinatown-Festival-Wraps-up-the-Summer-in-Chinatown-Celebrating-Small-Businesses
- **Dr. Sun Yat-Sen Garden: 90,000–100,000 visitors/year** — reported in an
  Embassy of China news reprint (Oct 2022), no garden source or method —
  **low credibility, UNVERIFIED for modelling**.
- **Chinese New Year Parade: "as many as 100,000 spectators"** — tourism blog,
  no source — **LOW / UNVERIFIED as a count**; included only because it is the
  commonly repeated figure.

### 4.4 Gastown events (excluded from baselines)
Gastown Grand Prix, single evening — **20,000** (City 2017 event-counts memo;
the City itself warns organizer figures are self-reported) / **"over 20,000"**
(Gastown BIA, 2019) / **25,000** (Canadian Cyclist) / **28,000 (2002) and
40,000 (2006)** (Wikipedia summary). A 2× spread of organizer estimates —
reported as a set, never averaged.
https://vancouver.ca/files/cov/2018-05-10-attendee-participant-counts-for-2017-events.PDF

## 5. Transit flows (proxies for the shape of a day)

Boardings = taps into fare-paid zones including transfers. Annual ÷ 365 is
**not** a unique-person count. Primary source: TransLink (The Buzzer) unless
noted.

| Station | 2018 | 2022 | 2023 | 2024 | 2025 | Avg weekday (2017) |
|---|---|---|---|---|---|---|
| Waterfront | 12,616,000 | 7,891,200 | 9,890,000 | **10,471,000** | 10,684,000 | **37,500** |
| Stadium–Chinatown | 5,687,000 | 3,665,100 | 4,443,000 | **4,929,000** | 4,803,000 | **16,200** |
| Main Street–Science World | — | — | — | UNVERIFIED | **3,620,000** | **14,300** |

https://buzzer.translink.ca/2025/05/the-top-10-busiest-skytrain-stations-in-2024/
https://buzzer.translink.ca/2026/06/the-top-10-busiest-skytrain-stations-and-bus-routes-of-2025/
https://buzzer.translink.ca/?p=52664
Main Street–Science World's 2025 figure comes from Wikipedia's station list
reproducing TransLink TSPR data (the station sits below the Buzzer top-10
cutoff, so TransLink's own articles don't print it); its **2024 annual figure
was not published in the sources retrieved — UNVERIFIED**, living in the full
2024 TSPR PDF / station statistics dashboard.

Event spikiness (matters for Chinatown/Gastown edges): TransLink attributes
Stadium–Chinatown's **+29% ridership growth in 2024** to BC Place / Rogers
Arena events, with **+116% over the Taylor Swift concert period** ("most
riders ever recorded over a three-day period" at the station). This station
is event-driven, not steady-state.
https://www.translink.ca/news/2025/may/transit%20growth%20outpaces%20driving%20growth%20in%20metro%20vancouver
(Main Street station, FIFA World Cup week Jun 15–21 2026: 104,600 boardings,
+43.3% vs a typical week — implying a typical week ≈73,000, DERIVED.)

**Hourly shape (the ebb-and-flow evidence):** TransLink Expo Line entries +
exits by hour (2011, reproduced in BART's Station Access Policy Update):
classic two-peak commuter profile, but with **midday ridership ≈40% of
peak** — much flatter than BART's ~25%, because downtown Vancouver land use
keeps stations busy all day. Day-of-week scalars from TransLink Millennium
Line counts (2005): **Saturday boardings = 65% of weekday; Sunday = 48%**.
Dated (2005/2011) — used for *shape*, not volume.
https://analytics.bart.gov/sites/default/files/docs/BART%20Access%20Policy%20Update%20-%20Policy%20Context%20and%20Best%20Practices%20Review.pdf

## 6. The cheque-day pulse (a monthly rhythm the DTES actually lives by)

BC income assistance is paid monthly, on the **last Wednesday** — "Welfare
Wednesday" in the neighbourhood. The documented effects:
- **Fatal overdoses +40% in the days following payment** — Otterstätter et
  al., *International Journal of Drug Policy* 2016 (BC Centre for Disease
  Control), using daily mortality data.
- **Emergency overdose calls +29% in cheque week** vs the week before
  (Vancouver, Apr 2017).
- **Service visits +55% on cheque day, +25% on surrounding days** —
  SisterSpace (DTES) June 2017 evaluation; small numbers (17 visits on cheque
  day vs ~11/day average) and the authors flag attribution as unclear.
- UBC sociologist Lindsey Richardson's Cheque Day Study (CIHR-funded) exists
  precisely because the day is, in her words, when the neighbourhood "feels
  like a characteristically different place" — people pay bills, settle debts,
  restock, gather.
https://www.arts.ubc.ca/news/a-sociologist-responds-to-the-overdose-crisis/
http://www.atira.bc.ca/sites/default/files/June%20SisterSpace%20Evaluation%20Update.pdf
https://link.springer.com/article/10.1186/1477-7517-4-12
**Model consequence:** a presence multiplier of ×1.25–1.40 on payment day and
×1.15–1.25 for the two following days on the DTES zones — labelled DERIVED,
because the literature measures harm and service use, not headcounts.

## 7. Wastewater — asked for, hunted, and honestly not there

- Statistics Canada's **Canadian Wastewater Survey** measures drug loads at
  treatment-plant sewersheds. Metro Vancouver's **norfentanyl load was 4–5×
  every other participating city** through 2022–2023 (per 1,000 people/day) —
  *The Daily*, Sep 6 2024.
  https://www150.statcan.gc.ca/n1/daily-quotidien/240906/dq240906b-eng.htm
- **The catch:** in the CWS, population is an *input* — loads are divided by
  the census population the plant serves. Wastewater cannot be run backwards
  into a DTES population from anything published. The Iona Island plant
  serves ~600,000 people (all of Vancouver plus parts of Burnaby/Richmond);
  there is **no DTES catchment, no DTES drug-load estimate, and no UBC/BCCDC
  DTES wastewater population estimate** in anything searched. Social-media
  re-posts of CWS numbers (e.g., "22.22 mg/1,000/day" vs "14.03 mg") conflict
  with each other and with the primary release's 4–5× ratio — **UNVERIFIED,
  not used**.
- What wastewater *does* support: Metro Vancouver's drug-consumption
  intensity is an outlier nationally, consistent with a large, concentrated
  street-involved population — background corroboration, not a zone input.

## 8. Shared mobility (street-presence background — system-wide only)

No Evo, Mobi or Lime source publishes a DTES/Gastown/Chinatown cut. All
figures are City of Vancouver system-wide:
- **Evo Car Share:** >2,300 vehicles *in Vancouver* (City, *2025
  Transportation Snapshot*); 2,500 vehicles BC-wide and "almost a quarter
  million members" (Evo/BCAA, Mar 2025); **11,000+ trips/day** (2022, City of
  Saanich minutes reporting an Evo presentation — conflicts in scale with
  Evo's vaguer 2025 "thousands of trips a day"; both reported).
  https://vancouver.ca/files/cov/2025-transportation-snapshot.pdf
  https://www.newswire.ca/news-releases/happy-10th-birthday-evo-car-share--847787170.html
- **Mobi bike share:** **>1,000,000 trips in each of 2023, 2024 and 2025**
  (City Transportation Snapshots); ~260 stations / ~2,600 bikes (secondary
  summary, UNVERIFIED against the operator). One Gastown signal exists: the
  pilot Mobi station beside Maple Tree Square "jumped to top-third of most
  used stations city-wide" in summer 2024 (City pilot reporting — a rank, no
  trip count). https://vancouver.ca/files/cov/2024-transportation-snapshot.pdf
- **Lime e-scooters:** launched **Sep 12 2024 on the east side**
  (Hastings-Sunrise / Grandview-Woodland, expanding to Strathcona) — the DTES
  fringe was Lime's *first* Vancouver territory. >10,000 rides by end-2024;
  >33,000 trips by Apr 2025; >68,000 trips / >11,000 riders by Jun 2025 with
  downtown expansion (525 devices, 98 stations); **863,357 rides, 159
  stations, 810 devices** in the City's 2025 Snapshot — vs Lime's own "over
  400,000 rides in year one" (Sep 2025, via VanCity Lookout). Different end
  dates explain part of the gap; reported side by side, not merged.
  https://vancouver.ca/news-calendar/lime-rolls-out-across-downtown-june-2025.aspx
  https://www.vancitylookout.com/p/vancouver-s-shared-e-scooters-are-growing-in-popularity-but-challenges-remain-one-year-in

## 9. The local math people (who Zack asked about, graded)

- **Jens von Bergmann — MountainMath / Mountain Doodles / CensusMapper.**
  Vancouver's most credible independent census analyst; publishes code and
  method. **He has published no DTES population total.** His DTES-relevant
  work found: tax density **$26.4/m² in the DTES** vs $127.1/m² downtown
  (2015, City open assessment data) and a low-income displacement model in
  which DTES census tracts deviate from the dwellings-vs-low-income model by
  **>750 people** (2006–2016). Credibility: high for method; the numbers are
  what they are, not population counts.
  https://doodles.mountainmath.ca/posts/2015-05-31-density-in-vancouver/index.html
  https://doodles.mountainmath.ca/posts/2019-09-02-low-income-vs-new-dwellings/index.html
- **Andy Yan — SFU City Program.** Publishes downtown-peninsula demographics
  (99,230 downtown residents, 2011 Census, in his 2014 deck). **No DTES
  daytime-vs-nighttime population estimate by Yan was found** — searched his
  SFU profile/publication list; absence here is a negative result, not proof
  none exists in an unindexed lecture or report.
  http://www.sfu.ca/urban/people/faculty/andrew-yan.html
- **Uytae Lee — About Here / CBC "Stories About Here".** **No DTES, Gastown
  or Chinatown population estimate by Lee exists in anything searched. Do not
  attribute one to him.**
- **Gordon Price — Price Tags / Viewpoint Vancouver.** Republishes and
  interprets von Bergmann's downtown growth mapping; **no original DTES
  population figure** verified.
- **Daily Hive / Vancouver Is Awesome.** No "how many people live in the
  DTES" explainer with a distinct number was found in either outlet in this
  pass. Daily Hive's encampment coverage is the secondary source behind the
  ~200 people/day figure in §3.2.
- **The Donum Group neighbourhood guides.** A real-estate firm's guides that
  unusually cite City plan figures with their boundaries attached (used above
  to cross-check §1.2). Commercial source, but its DTES numbers trace to the
  City Plan — medium credibility, boundary discipline better than most media.

## 10. Credibility ladder used throughout

1. **Counted** — City traffic/pedestrian counts (Water St), TransLink
   boardings, census counts. Use as anchors.
2. **Official estimates** — City/StatCan profiles, PiT homeless counts (with
   their own stated undercounts), VCH service statistics.
3. **Peer-reviewed** — cohort and cheque-effect literature; strong on
   mechanism, often 20+ years old on levels.
4. **BIA / operator** — Downtown Van, Evo, Lime, festival organizers:
   real data, promotional framing, "visits" ≠ people.
5. **Advocacy / media / aggregators** — encampment letters, VancouverCensus
   tract pages, tourism blogs: printed with flags, never sole anchors for a
   peak; acceptable for floors when nothing better exists, and labelled.
