// WO-4 (World Expansion work order, docs/WORK-ORDER-WORLD-
// EXPANSION.md): bespoke building art. Every building the work
// order names gets ONE generated portrait — FFVI pixel-town detail
// x Hey Arnold chunky forms x the real building's photographed
// identity (style law, WO-4) — drawn by the renderer into the
// building's silhouette rect (footprint bounds raised by its
// heightPx, the same rect buildingSilhouette culls by), clipped
// to footprint ∪ raised roof so no painted pixel leaves the lot.
// Until an image loads — and if one ever fails — the building
// keeps the procedural façade pass. No art, no error, no hole.
//
// Keys are OSM way ids from client/js/dtes-geometry.js, verified
// against the shipped geometry (receipts/WO34-ART.md carries the
// per-building reference/asset/screenshot table). Two of the eight
// have no footprint in the shipped geometry at all — Funky Winker
// Beans (its place point stands on open ground south of the Hotel
// Metropole footprint) and The 44 — so they stand as storefront
// cards on verified open ground instead of dressing a stranger's
// building.
//
// CANON CORRECTION, 2026-12-06 (receipts/LABEL-NORM-2026-12-06.md):
// The 44 is NOT fictional. It is the Evelyne Saller Centre — 404
// Alexander Street, live OSM node 12532262697 at 49.2838452,
// −123.0948183, amenity=community_centre, operator City of
// Vancouver — which serves a $2 full-course meal daily, 10:00–12:00
// (operator-attested; corroborated live). The estate already holds
// that true point under its real name (client/js/dtes-places.js:86,
// client/dtes-landmarks.json:1771, data/derived-anchors.json:206).
// What "fictional-legacy" correctly describes is THIS card: its
// centre (141774, 136396) sits ~1.17 km west of the real venue,
// beside Victory Square, and was placed as a legacy prop from the
// imported Kimi baseline. Relocating it is an operator decision in
// the anchor-moves band, not a comment to fix.

export const BUILDING_ART = new Map([
  // Carnegie Centre, 401 Main St: the Main St lot the place point
  // stands in (portico crop) and the OSM-named library polygon.
  [299338917, 'carnegie-portico'],
  [295874910, 'carnegie-wide'],
  // Rickshaw Theatre, 254 E Hastings (OSM spells it 'RIckshaw').
  [295882770, 'rickshaw'],
  // Astoria Hotel, 769 E Hastings.
  [297638010, 'astoria'],
  // Balmoral Hotel, 159 E Hastings: the unnamed lot the real
  // building's point stands in.
  [299585388, 'balmoral'],
  // Belmont Building (OSM-named).
  [297417369, 'belmont'],
  // Save-On-Meats, 43 W Hastings: the unnamed lot its point
  // stands in.
  [620738803, 'save-on-meats'],
  // RFC-004 orders 021-040 (bespoke architectural art beyond
  // WO-4's named eight): The Salvation Army — Harbour Light,
  // 119 E Cordova. The nearest named building to Main &
  // Hastings without art (its centre stands 8 m from the
  // corner) and the first unbuilt entry of the §6 vertical
  // slice. Receipts/RFC004-ART-021.md carries the full audit.
  [299339678, 'harbour-light'],
  // Maple Hotel, 177 E Hastings: the 1912 Parr & Fee brick
  // hotel (Hotel Maple, later the Washington, Maple again
  // since the 2013-14 SRO renewal), 53 m from the anchor and
  // the slice's second unbuilt entry. Receipts/
  // RFC004-ART-022.md.
  [299338913, 'maple-hotel'],
  // United Rooms, 139 E Cordova: the c.1912 Harbour Rooms,
  // renamed United Rooms 1925-1950 -- four-storey white
  // glazed brick SRO, Greek-key terra-cotta stringcourses,
  // 62 m from the anchor and the slice's third unbuilt
  // entry. Receipts/RFC004-ART-023.md.
  [299346078, 'united-rooms'],
  // Dawson Building, 375 Main St: the 1911-12 Ford/Dawson
  // Building -- eight-storey Chicago-style buff-brick block
  // on the Main & Hastings corner, gridded facade with two
  // light wells, dentil cornice, Owl Drugs at the corner
  // storefront; social housing since 1984. 80 m from the
  // anchor and the slice's fourth unbuilt entry. Receipts/
  // RFC004-ART-024.md.
  [295876029, 'dawson-building'],
  // Jubilee Rooms, 235 Main St: the two combined four-
  // storey brick SRO hotels at 233/235 and 237/239 Main —
  // 80 rooms, supportive housing run by RainCity Housing
  // since the Province's 2018 purchase. 97 m from the
  // anchor and the slice's fifth unbuilt entry. Receipts/
  // RFC004-ART-025.md.
  [295880553, 'jubilee-rooms'],
  // Sequel 138, 138 E Hastings: the six-storey mixed-use
  // block on the old Pantages Theatre site (Studio One
  // Architecture, completed 2015) — light-gray panel facade,
  // mustard-yellow accent panels on the west two-thirds,
  // coral-red on the east third, dark centre bay under a
  // wood canopy slab, glass storefronts at grade; 97 units
  // over ground-floor commercial. 104 m from the anchor and
  // the slice's sixth unbuilt entry. Receipts/
  // RFC004-ART-026.md.
  [298465053, 'sequel-138'],
  // Regent Hotel, 160 E Hastings: the 1913 eight-storey
  // Chicago-style brick hotel built for Art Clemes to Emil
  // G. Guenther's design — symmetrical grid facade,
  // full-height stone pilasters, Sullivan-inspired
  // decorated spandrels, round-arched top-floor windows,
  // vertical REGENT blade sign, cigar store and cafe at
  // grade; an SRO for decades, closed by the city in 2018
  // and city-owned since. 105 m from the anchor and the
  // slice's seventh unbuilt entry. Receipts/
  // RFC004-ART-027.md.
  [298465051, 'regent-hotel'],
  // Columbia Hotel, 303 Columbia St: the two-stage brick
  // hotel at the southwest corner of Cordova and Columbia —
  // three-storey south part (1910-1920) standing beside the
  // six-storey north section (1925-1950), brick with stone
  // trim, sash windows, the ground-floor beer parlour behind
  // the COLUMBIA HOTEL board; SRA rooms above for decades,
  // the New Columbia Hotel (hostel) today. 109 m from the
  // anchor and the slice's eighth unbuilt entry. Receipts/
  // RFC004-ART-028.md.
  [299585390, 'columbia-hotel'],
  // Hampton Hotel, 124 Powell St: the 1912 Edgar Baynes
  // brick rooming house (the Hampton Rooms) — three storeys,
  // dark brick facade in four recessed bays between
  // rusticated pilasters with corbelled heads, metal
  // cornice, centre-pivot sash windows, retail with a
  // clerestory at grade; Japantown's lodging-house era,
  // MPA supportive housing today. 110 m from the anchor and
  // the slice's ninth unbuilt entry. Receipts/
  // RFC004-ART-029.md.
  [299348074, 'hampton-hotel'],
  // Molson Hotel, 166 E Hastings: the 1911 Molson's Bank
  // East End Branch (H.L. Stevens) — six-storey Edwardian
  // early skyscraper in reinforced concrete, tripartite
  // facade: terra-cotta swags and ornamented top floor,
  // plain yellow-brick paired windows, rusticated stone
  // ground floor with arched openings; the Roosevelt
  // Hotel for a time, PHS supportive housing today.
  // 111 m from the anchor and the slice's tenth unbuilt
  // entry. Receipts/RFC004-ART-030.md.
  [298465046, 'molson-hotel'],
  // Oppenheimer Building, 100 Powell St: Vancouver's oldest
  // brick building (1886, N.S. Hoffar) — three-storey
  // Victorian Commercial warehouse at Powell & Columbia,
  // plain red-brown brick divided by pale string courses,
  // wooden cornice, flat-headed windows with wood lintels
  // and divided lights; the Oppenheimer Brothers' wholesale
  // grocery, temporary City Hall under Mayor David
  // Oppenheimer, the Warehouse Studio today. 130 m from
  // the anchor and the slice's eleventh unbuilt entry.
  // Receipts/RFC004-ART-031.md.
  [299348079, 'oppenheimer-building'],
  // Bruce Eriksen Place, 380 Main St: the 1996 Gregory
  // Henriquez concrete-frame social-housing block (35 units,
  // Neighbourhood Housing Society) named for DERA founder
  // Bruce Eriksen — five balcony rows carry Blake Williams'
  // fifteen word panels (COMMIT DREAM SHARE VISION DIGNITY /
  // HOPE VOTE HOME WORK RESPECT / CHANGE ELECT TRUST VOICE
  // COURAGE), black-and-white ceramic photo murals above the
  // first floor, a red drum at the entrance. 132 m from the
  // anchor and the slice's twelfth unbuilt entry. Receipts/
  // RFC004-ART-032.md.
  [295876021, 'bruce-eriksen-place'],
  // Four Corners Community Bank, 390 Main St: the 1927
  // Bank of Montreal temple bank on the NE corner of Main
  // & Hastings — a one-storey stone banking hall behind a
  // giant Ionic colonnade, arched windows, BANK OF
  // MONTREAL carved in the frieze; bought by the Province
  // and renovated as Four Corners Community Savings, the
  // DTES's own community bank (1996–2004), its name on the
  // hanging sign. 140 m from the anchor and the slice's
  // thirteenth unbuilt entry. Receipts/RFC004-ART-033.md.
  [136962414, 'four-corners-bank'],
  // The Lux, 65 E Hastings: the 2009 Gomberoff Bell Lyon
  // nine-storey supportive-housing block — a two-storey
  // cream-brick cap with tall narrow window slots over five
  // red-brick floors and a sage-green two-storey podium
  // with an arched entrance; RainCity Housing's 92 studio
  // units on the site of the old Lux Theatre. 145 m from
  // the anchor and the slice's fourteenth unbuilt entry.
  // Receipts/RFC004-ART-034.md.
  [299584086, 'the-lux'],
  // McLennan and McFeely Building, 55 E Cordova St: the
  // 1906 Edward Evans Blackmore five-storey brick-and-stone
  // warehouse in Gastown — buff pier-and-spandrel brickwork,
  // brick corbelling at the roofline, sandstone lintels and
  // sills, a stone string course below the second floor,
  // steel lintels with rosettes over large ground-floor
  // display windows, metal fire escapes on the Cordova
  // elevation; built for the McLennan, McFeely and Company
  // hardware firm, the Koret Lofts since 2004. 155 m from
  // the anchor and the slice's fifteenth unbuilt entry.
  // Receipts/RFC004-ART-035.md.
  [136251336, 'mclennan-mcfeely'],
  // The Commercial Block, 211 Columbia Street at Powell in
  // Gastown: two storeys and nine bays of red brick with
  // horizontal bands of split-faced stone and a classical
  // colonnade of projecting brick-and-stone pilasters
  // (William Blackmore, 1893), the parapet carrying the
  // building's name panel; a plainer three-storey, four-bay
  // addition at the north end (c. 1905-08) under a matching
  // cornice; among the first electric elevators in the city;
  // Vancouver Heritage Register C. 161 m from the anchor and
  // the slice's sixteenth unbuilt entry.
  // Receipts/RFC004-ART-036.md.
  [136251332, 'commercial-block'],
  // Vancouver Criminal Court, 222 Main St: the 1975
  // Brutalist provincial courthouse — a broad grey
  // concrete slab of louvered windows and deep planter
  // ledges trailing ivy over every floor, the entrance
  // portico on round concrete columns carrying the
  // 222 MAIN STREET sign over the glass doors, the BC
  // crest panel and the PROVINCIAL COURT OF BRITISH
  // COLUMBIA lettering flanking them; some 128,000 sq ft
  // of court and office space, opened May 30, 1975.
  // 162 m from the anchor and the slice's seventeenth
  // unbuilt entry. Receipts/RFC004-ART-037.md.
  [136259209, 'vancouver-criminal-court'],
  // Hotel Empress, 235 E Hastings St: the 1912-13
  // eight-storey Edwardian hotel F. N. Bender built for
  // L. L. Mills — the tallest building on the north side
  // of the block on a roughly ten-metre frontage, the
  // purported "world's narrowest tallest hotel":
  // imported pressed brick with alternating smooth and
  // rusticated stone bands, paired sash windows, a very
  // wide overhanging metal cornice, and the painted
  // HOTEL EMPRESS sign down the west corner of the
  // facade; an SRO today, beside the Phoenix Hotel.
  // 164 m from the anchor and the slice's eighteenth
  // unbuilt entry. Receipts/RFC004-ART-038.md.
  [297417367, 'hotel-empress'],
  // RBC Royal Bank, 400 Main St: the Royal Bank of
  // Canada's East End Branch, built c. 1907 to Howard
  // Colton Stone's design — Beaux-Arts Classicism on an
  // early reinforced-concrete frame, faced in cut ashlar
  // stone: Ionic columns along Main, pilasters along
  // Hastings, a continuous entablature whose frieze
  // carries the bank's name, arched ground-floor windows
  // and rectangular second-floor windows; extended east
  // along Hastings in 1947 and south along Main in 1975;
  // a bank on the Main & Hastings corner for over a
  // century, and still one. 165 m from the anchor and
  // the slice's nineteenth unbuilt entry.
  // Receipts/RFC004-ART-039.md.
  [295874234, 'rbc-royal-bank'],
  // Columbia House, 103 Powell St: the Fleck Brothers
  // Building, built 1910-11 to James Macfarlane
  // McLuckie's design for Boyd and Fordham — a
  // six-storey Edwardian warehouse in red brick over
  // rusticated stone ground-floor piers, brick
  // pilasters dividing the facade into window groups,
  // a corbelled brick cornice, and the painted
  // Gordon & Belyea trade bands down the Powell
  // elevation (ship chandlery; engineering and
  // mining; mill and logging supplies; iron pipe
  // and fittings; waterworks supplies) whose remains
  // the heritage register lists as character-
  // defining; an 85-unit singles residence today.
  // 172 m from the anchor and the slice's twentieth
  // unbuilt entry. Receipts/RFC004-ART-040.md.
  [136259219, 'columbia-house'],
  // Phoenix Hotel, 237 E Hastings St: the 1908 Henry B.
  // Watson five-storey Edwardian hotel built for V.W.
  // Haywood as the Empress Hotel — the "Old Hotel
  // Empress" once the taller 1913 Hotel Empress rose on
  // the shared party wall west of it, the Phoenix since
  // the mid-century renamings, the Toi Shan Benevolent
  // Society's apartments today — cream-white glazed
  // brick, two white-painted canted bay windows stacked
  // through the top three floors over a flat sash floor,
  // dentilled sheet-metal cornices at the parapet and
  // above the storefront, the PHOENIX HOTEL fascia.
  // 172 m from the anchor and the slice's twenty-first
  // unbuilt entry. Receipts/RFC004-ART-041.md.
  [297417368, 'phoenix-hotel'],
  // Vancouver Police Annex, 236 E Cordova St: the 1978
  // Cordova Annex of the 312 Main complex — four floors
  // of pale precast concrete opened in 1978 to augment
  // the 1953 headquarters across the lane (joined to it
  // by a skywalk), dark ribbon windows between broad
  // concrete spandrel bands, the raised VANCOUVER POLICE
  // letters and the department crest across the top
  // band, the entrance up concrete steps under a flat
  // canopy slab; the DTES units' house since the 2011
  // relocation. 173 m from the anchor and the slice's
  // twenty-second unbuilt entry. Receipts/
  // RFC004-ART-042.md.
  [297829048, 'vancouver-police-annex'],
  // Olivia Skye, 41 E Hastings St: the thirteen-storey
  // mixed-income tower Perkins+Will designed and the
  // Atira Development Society opened in 2018 on the old
  // United We Can bottle depot site — 198 studio and
  // junior one-bedroom homes named in honour of Marnie
  // Crassweller, after her daughters; a pale blue-grey
  // window grid in silver frames split by two dark
  // charcoal-brick piers, Judy Chartrand's fourteen
  // black-and-white art-glass panels of women around a
  // medicine wheel scattered across the side fields, a
  // vivid sky-blue band above the glazed ground floor,
  // the red entrance portal at the left end and the red
  // crown band at the top. 174 m from the anchor and
  // the slice's twenty-third unbuilt entry. Receipts/
  // RFC004-ART-043.md.
  [299584083, 'olivia-skye'],
  // Beijing Building, 87 E Pender St: the two-storey
  // red-brick corner block of 1901 at Pender and
  // Columbia in Chinatown — one tall upper floor of
  // six narrow dark windows over ground-floor
  // storefronts sheltered by a continuous white
  // canopy, recessed horizontal brick banding above
  // the windows and a heavy cornice over the
  // chamfered corner; S.U.C.C.E.S.S.'s house in the
  // 1990s, Prospero's commercial building today, and
  // no name sign on its facade then or now. 185 m
  // from the anchor and the slice's twenty-fourth
  // unbuilt entry. Receipts/RFC004-ART-044.md.
  [299568581, 'beijing-building'],
  // Cheng Wing Yeong Tong Society Building, 79 E
  // Pender St: the three-storey Chinatown clan hall —
  // restrained Italianate brick lower floors built
  // 1911 for Lang Kwan (Campbell and Dawson; the 1915
  // drawings signed by W.H. Chow), raised in 1925-26
  // by a third storey for the Tong itself (Henry
  // Holdsby Simmonds): a recessed balcony with an
  // inset frame and cast-iron balustrade under a
  // pediment-capped parapet carved 1926 over CHENG
  // WING YEONG TONG, three-light sash windows with
  // brick drip mouldings on the plainer second floor,
  // an asymmetrical storefront with a side staircase
  // at the ground; painted pale yellow with red trim
  // in its modern dress. 192 m from the anchor and
  // the slice's twenty-fifth unbuilt entry. Receipts/
  // RFC004-ART-045.md.
  [299568582, 'cheng-wing-yeong-tong'],
  // Afton Hotel, 249 E Hastings St: the four-storey
  // Edwardian Italian Renaissance Revival masonry
  // hotel of 1912 (Arthur Julius Bird for R. B.
  // Hamilton; Canadian Register place 8507) — three
  // brick upper floors of sash windows under stone
  // string courses and a medallion cornice, curved
  // pediments over the window rows, a rusticated
  // stone ground floor; the Ovaltine Cafe's 1942
  // Wallace Neon blade-and-arrow (OVALTINE down the
  // blade, CAFE on the arrow) over the red AFTON /
  // HOTEL panel, the cafe's cursive storefront
  // script, and the green 249 door at the left. 194 m
  // from the anchor and the slice's twenty-sixth
  // unbuilt entry. Receipts/RFC004-ART-046.md.
  [297417371, 'afton-hotel'],
  // A. MacDonald and Company Building, 40 Powell St:
  // the 1898 Romanesque Revival wholesale-grocery
  // warehouse William Blackmore built for the
  // Winnipeg firm (raised in 1912 by his son Edward
  // Evans Blackmore) — rusticated sandstone upper
  // floors over a rusticated granite ground floor,
  // pilasters and string courses, a wider centre
  // bay, six round-arched windows on the top floor
  // under a bracketed sheet-metal cornice, double-
  // hung sashes below, large shop windows flanked
  // by doorways at grade; Canadian Register place
  // 2257; no name sign on the Powell facade in the
  // photographic record, and none portrayed. 195 m
  // from the anchor and the slice's twenty-seventh
  // unbuilt entry. Receipts/RFC004-ART-047.md.
  [136251319, 'a-macdonald-building'],
  // The Anchor, 189 Columbia St: the City Hotel,
  // later the Anchor Hotel — the four-storey brick
  // hotel built in stages 1905-1912 at the Columbia,
  // Powell and Alexander corner, its wide chamfered
  // corner at Powell and Columbia cut for the old
  // CPR right-of-way; plain red-brown brick upper
  // floors with pilasters, cambered arches over the
  // double-hung sashes and discontinuous string
  // courses, a heavy dark cornice wrapping the
  // chamfer, and a ground floor of brick arcading
  // with generous arched windows and entries;
  // Canadian Register place 2812; no permanent name
  // sign on the facades in the register's elements
  // or the photographic record, and none portrayed.
  // 197 m from the anchor and the slice's twenty-
  // eighth unbuilt entry. Receipts/RFC004-ART-048.md.
  [136251321, 'the-anchor'],
  // Mission House, 150 Alexander St: the five-
  // storey red brick building Hugh Braunton and
  // John Leibert designed in 1912 for the Vancouver
  // Rescue Mission (B.C. Protective Association),
  // condominiums since 1982 — red brick pilasters
  // with applied cementitious cap mouldings and
  // pale string courses, contrasting stone lintels
  // and sills, multi-pane windows between the
  // pilasters under a corbelled sheet-metal
  // cornice, and a ground floor of large windows
  // flanking the central entrance door; Canadian
  // Register place 7951; no permanent name sign in
  // the register's elements or on the facade, and
  // none portrayed. 197 m from the anchor and the
  // slice's twenty-ninth unbuilt entry.
  // Receipts/RFC004-ART-049.md.
  [136259207, 'mission-house'],
  // The Van Horne, 22 E Cordova St: the eight-
  // storey brick-and-concrete loft building opened
  // in 1996 (strata LMS2636, 166 homes), named for
  // CPR president Sir William Cornelius Van Horne
  // and built by Carrall Station's developer in
  // Gastown warehouse dress — warm red-brown brick
  // with pale peach concrete string courses and
  // parapet, a strict grid of tall dark windows,
  // dark metal balconies stacked in columns, and
  // the rounded Carrall corner: curved bay windows
  // and curved balconies under a curved pale cap.
  // Eight storeys in every building record; the
  // OSM way's building:levels 13 stands unreconciled
  // and is disclosed in the receipt. No permanent
  // name sign on the facade in the photographic
  // record, and none portrayed. 197 m from the
  // anchor and the slice's thirtieth unbuilt entry.
  // Receipts/RFC004-ART-050.md.
  [136571591, 'the-vanhorne'],
  // East (The East), 71 E Pender St: the six-
  // storey boutique concrete condominium built in
  // 2008 (strata BCS2949, Walter Francl Architecture
  // for Jameson Development Corp) on the burnt
  // 1908 Gim Lee Yuen building's site in the
  // Chinatown Historic Area — vivid orange-red
  // terracotta panel piers and spandrels, very
  // large floor-to-ceiling glass windows in wide
  // bays, dark charcoal spandrel bands, recessed
  // balconies with glass railings, and a ground
  // floor of charcoal storefronts under flat metal
  // canopies with a grey grille entry gate. The
  // facade carries no name sign; the small 71
  // address plaque beside the gate is portrayed
  // and protected. Six storeys in every building
  // record. 201 m from the anchor and the slice's
  // thirty-first unbuilt entry.
  // Receipts/RFC004-ART-051.md.
  [299568583, 'the-east'],
  // Alexander Residence, 58 Alexander St: the plain
  // four-storey brick hotel built 1911-12 to William
  // F. Gardiner's design (Canadian Register id 2811),
  // its upper floors converted to non-market housing
  // in 1973 with The Dugout drop-in on the ground
  // floor — deep red painted brick, three symmetric
  // bays of tall one-over-one sashes with stone
  // sills, rows of round steel paterae between the
  // floors, a pale bracketed cornice below the roof
  // line and a second cornice over the dark teal
  // wood storefront with its recessed, asymmetrical
  // entry. The facade carries no permanent name
  // sign, and none was portrayed. 204 m from the
  // anchor and the slice's thirty-second unbuilt
  // entry. Receipts/RFC004-ART-052.md.
  [136251344, 'alexander-residence'],
  // Coroner's Court, 238-240 E Cordova St: the 1932
  // Georgian Revival civic building by City Architect
  // Arthur J. Bird, purpose-built for the City
  // Coroner's services (court, morgue and autopsy
  // suite) with the City Analyst's Laboratory —
  // municipally designated Class A heritage, the
  // Vancouver Police Museum's home from 1986 —
  // variegated brown brick with artificial-stone
  // banding courses and trim, two brick floors over a
  // raised rusticated stone basement, the entrance
  // bay's tall round-arched window over a stone
  // doorway whose carved tablet reads CORONER'S
  // COURT, carved apron panels under the ground-floor
  // sashes, and an oval window over the secondary
  // door. 204 m from the anchor and the slice's
  // thirty-third unbuilt entry. Receipts/
  // RFC004-ART-053.md.
  [297829049, 'coroners-court'],
  // The Globe, 34 Powell St: the six-storey Edwardian
  // Commercial brick warehouse built c.1913 (Canadian
  // Register id 7876), first occupied by Henry Disston
  // and Sons' saw works, rehabilitated 1993-95 to a
  // ground-floor cafe with residential lofts above —
  // warm red-brown brick with stone sills and a stone
  // string course, grooved rusticated brick on the top
  // floor, a projecting ornamented metal classical
  // cornice, double-hung wood sash windows, and a
  // large shop window with a recessed door at the
  // ground floor. The facade carries no permanent
  // name sign, and none was portrayed. 205 m from the
  // anchor and the slice's thirty-fourth unbuilt
  // entry. Receipts/RFC004-ART-054.md.
  [1307085042, 'the-globe'],
  // Bank of Commerce, 501 Main St: the three-storey
  // stone temple bank on the southwest corner of Main
  // and East Pender (Canadian Register id 2752), built
  // 1914-15 to Victor Daniel Horsburgh's design with
  // W.F. Gardiner supervising — monumental Edwardian
  // Baroque, and still CIBC's Main and Pender Banking
  // Centre. The portrait draws the long Pender Street
  // elevation the footprint's width represents:
  // rusticated stone ground floor with tall banking
  // windows and the pedimented Pender entrance, two
  // smooth stone office floors divided by pilasters
  // into nine bays of paired windows with stone
  // surrounds, the carved frieze inscription THE
  // CANADIAN BANK OF COMMERCE with the clock and its
  // curved hood moulding at the band's right end, and
  // a triglyph cornice under the parapet. The Main
  // Street facade's pediment and corner column pairs
  // belong to the other elevation and are not
  // portrayed. 208 m from the anchor and the slice's
  // thirty-fifth unbuilt entry. Receipts/
  // RFC004-ART-055.md.
  [136962434, 'bank-of-commerce'],
  // Alexander House, 176 Alexander St: the
  // eight-storey concrete seniors' apartment block
  // at the eastern end of Gastown (OSM: 81 flats,
  // building:levels 8, flat roof), operated by
  // Affordable Housing Societies — 81 seniors' homes
  // with two amenity rooms and a rooftop deck. NOT
  // the Alexander Residence at 58 Alexander (way
  // 136251344, ART-052): the BC Housing directory
  // lists the two as separate buildings, and the
  // OSM way's own tags (176 Alexander Street, its
  // website tag pointing at the operator's
  // Alexander House page) settle this way's
  // identity. The portrait draws the Alexander
  // Street elevation the operator's own photograph
  // shows: a two-storey pale concrete podium of
  // grid windows over a dark green base band, and
  // six tower floors of warm red-brown brick piers
  // and recessed balcony bays with teal-green
  // X-brace railings, the west end bay pale concrete
  // and glass with teal tile spandrels. The facade
  // carries no permanent name sign, and none was
  // portrayed. 208.5 m from the anchor and the
  // slice's thirty-sixth unbuilt entry. Receipts/
  // RFC004-ART-056.md.
  [136259216, 'alexander-house'],
  // F. Morgan Building (ART-057) — way 295882769,
  // 242 East Hastings Street, verified against the
  // OSM way itself: its own tags give the address,
  // the name, building:levels 3, start_date 1910
  // and a heritage:website link to the Canadian
  // Register of Historic Places, id 8508, which
  // carries the same address, name, date and
  // three-storey count (built 1910 to a design by
  // W.C. Stevens; Frank W. Morgan operated the
  // Empress Pool Hall from one side). The Register
  // lists "Jubilee Rooms" among this building's
  // other names — a names-in-history overlap only:
  // the game's Jubilee Rooms (ART-028) is way
  // 295880553 at 235 Main Street, a different way
  // and address. The portrait draws the East
  // Hastings elevation the Register's
  // character-defining elements describe: glazed
  // white brick with bull-nosed edges, an upper
  // cornice with dentil mouldings, a cornice above
  // the storefront, pivoted windows on the upper
  // storeys, and the raised "F MORGAN BUILDING"
  // lettering under the upper cornice — the
  // facade's one piece of permanent lettering,
  // portrayed letter-exact. The Register's painted
  // billboard stands on the west side wall, not
  // this elevation, and was not portrayed. No
  // facade photograph was in hand (the Register's
  // front-facade photo was not fetched and the
  // Heritage Site Finder slug for this address
  // returned 404), so the dress rests on the
  // Register's documented elements. 210.3 m from
  // the anchor and the slice's thirty-seventh
  // unbuilt entry. Receipts/RFC004-ART-057.md.
  // Wing Sang Building (ART-058) — way 299568579,
  // 51 East Pender Street, verified against the OSM
  // way itself: its own tags give the address, the
  // name, start_date 1889 and a heritage:website
  // link to the Canadian Register of Historic
  // Places, id 7835, which carries the same
  // address, name and date (formally recognized
  // 2003/01/14). The Register describes two
  // structures — a three-storey brick building on
  // East Pender with stores at ground level and
  // residential accommodation above, and a
  // six-storey warehouse and tenement facing the
  // rear lane — built in three components between
  // 1889 and 1912 for Yip Sang's Wing Sang
  // Company: the two-storey 1889 portion at the
  // west end (reportedly the oldest extant
  // building in Chinatown, clearly distinguishable
  // within the larger facade, its second-floor
  // front door opening — through which goods were
  // hauled up — still remaining), the 1901
  // addition by T.E. Julian extending the building
  // east and producing the third storey, and the
  // 1912 rear building. The portrait draws the
  // East Pender elevation the Register's
  // character-defining elements describe: the two
  // phases' differing treatments unified by the
  // sheet-metal cornice across the entire
  // building, moulded string courses, segmental-
  // headed windows, the row of bay windows along
  // the 1901 portion's second floor, and the 1889
  // portion's second-floor door between its
  // windows. The facade's permanent lettering —
  // the painted "WING SANG" with "1889" beneath
  // it on the 1889 portion's frieze, verified
  // letter by letter against a 2024 photograph of
  // the front facade (Wikimedia Commons) and the
  // Chinese Canadian Museum's own description of
  // the facade (the museum has occupied the
  // building since 2023; its green banner is
  // current tenant dressing and was not
  // portrayed) — is portrayed letter-exact. The
  // historic "WING SANG & CO." form is not
  // verifiable on the current facade and was not
  // portrayed. 213.5 m from the anchor and the
  // slice's thirty-eighth unbuilt entry.
  // Receipts/RFC004-ART-058.md.
  [299568579, 'wing-sang-building'],
  [295882769, 'f-morgan-building'],
  // Carrall Station (ART-059) — way 871801428,
  // 1 East Cordova Street, verified against the
  // OSM way itself: its own tags give the address,
  // the name, building:levels 5, building:flats
  // 81, building:material brick and start_date
  // 1997. The name is the trap this slice exists
  // to catch: there is no railway station on this
  // footprint and never was — the way is a
  // five-storey brick-faced condominium of 1997
  // (Kasian Kennedy Architecture; strata plan
  // LMS2854), its brick facade designed to match
  // the real heritage buildings of Gastown
  // (Vancouver Heritage Site Finder, 1 E Cordova
  // St; the site held the Gilmore and Clark Block
  // until 1963 and then a parking lot). The
  // portrait draws the East Cordova elevation of
  // the main building (the development is two
  // buildings across a courtyard under one way):
  // a pale sage-and-cream finned glass curtain
  // wall, the rounded glass corner bay at the
  // Carrall Street end under one continuous
  // curved cornice cap with the fin tops standing
  // in an open screen beneath it, ground-floor
  // commercial units in dark red-brown storefront
  // framing with the residential entrance's
  // circular canopy near the corner, a
  // standard-height second floor with Juliet
  // balconies, and three floors of tall loft
  // glass above (the upper floors are two-storey
  // lofts, which is why five levels read at this
  // height). No permanent building-name lettering
  // stands on the photographed facade and none
  // was portrayed; the ground-floor tenant
  // signage was not transcribed. 217.4 m from the
  // anchor and the slice's thirty-ninth unbuilt
  // entry. Receipts/RFC004-ART-059.md.
  [871801428, 'carrall-station'],
  // Chinese Benevolent Association Building (ART-060) —
  // way 298845667, 108 East Pender Street (the Register
  // address is 104 East Pender; the OSM way tags 108),
  // verified against the OSM way itself (building:levels
  // 4, building:material stone, start_date 1909, heritage
  // link to Canadian Register id 7800) and the Register
  // entry: a four-storey granite-clad association hall of
  // 1909 (construction from 1908 under Yip Sang's
  // supervision), the first full expression of the
  // mature Chinatown style — vertical proportions,
  // recessed balconies with decorative iron balustrades
  // on the upper three floors, pendant globe lighting,
  // dentilled cornices, rusticated stone party-wall
  // piers, a separate CBA entrance at the left of the
  // ground-floor shop, and at the top the sign and date
  // plaque over the cornice under a hipped cap with
  // Chinese eaves, its flag staff behind. The portrait
  // draws the East Pender elevation from the building's
  // 2024 photograph: the raised parapet plaque reads
  // CHINESE.B.A. / BUILDING. / 1909. letter-exact, and
  // the dark signboard above the third-floor balcony
  // carries its four gold characters in the board's own
  // traditional right-to-left arrangement (displayed
  // left to right: 館會華中, reading 中華會館) — the
  // Register's character-defining Chinese characters,
  // documented and photographed, so transcribed; the
  // board's small vertical end inscriptions and the
  // carved characters on the right-hand pier are not
  // legible enough in the photographic record to
  // transcribe and were not portrayed, and the
  // ground-floor tenant signage was not transcribed.
  // 218.4 m from the anchor and the slice's fortieth
  // unbuilt entry. Receipts/RFC004-ART-060.md.
  [298845667, 'chinese-benevolent-association'],
  // Europe Hotel Annex (ART-061) — way 136251328,
  // 43 Powell Street, verified against the OSM way
  // itself (building:levels 4, height 14, start_date
  // 1886, heritage link to Canadian Register id
  // 7961) and the Register entry: NOT the flatiron.
  // The flatiron Europe Hotel of 1908-09 (Register
  // id 7960) is the later building to the west; this
  // way is the original hotel it retained as its
  // annex — a mid-block four-storey brick hotel
  // built in two phases by Angelo B. Calori (first
  // phase 1886, among the earliest brick buildings
  // completed after the Great Fire of 1886; extended
  // west in 1890 with an exact replica), in a
  // restrained Venetian style, converted to
  // affordable housing in 1983. The portrait draws
  // the Powell Street elevation from the building's
  // 2013 photograph (Wikimedia Commons): cream-white
  // painted brick, the arcaded parapet and corbelled
  // cornice, semicircular-arched double-hung windows
  // on all three upper floors, the pierced-brick
  // lattice panels of the Venetian frieze bands,
  // French doors with black iron Juliet balconies
  // on the top floor, and dark ground-floor
  // storefronts with their transom rows. No
  // permanent building-name lettering stands on
  // either photographed facade and none was
  // portrayed (the carved ANGELO CALORI stone and
  // the HOTEL EUROPE glass lettering belong to the
  // flatiron, not this way); the ground-floor
  // tenant signage and shop numbers were not
  // transcribed. 218.6 m from the anchor and the
  // slice's forty-first unbuilt entry.
  // Receipts/RFC004-ART-061.md.
  [136251328, 'europe-hotel-annex'],
  // Walton Residence, 261 E Hastings: the OSM way
  // itself (addr 261 East Hastings Street,
  // building=apartments, operator Lookout Housing
  // and Health Society). The Walton Hotel of the
  // provincial record -- an SRO bought by the
  // Province in 2007 (51 units) and renovated to a
  // June 2009 completion, run by Lookout since 2007
  // at 48 rooms post-renovation. The portrait draws
  // the Hastings elevation on the operator's own
  // photograph: a red-brick facade with teal-green
  // window trim and teal-green storefront details,
  // exactly two lit windows. No Canadian Register
  // entry names this building and no published
  // storey count or build date was found (the search
  // is receipted in RFC004-ART-062.md); the
  // four-storey massing is the lane's disclosed
  // judgement on the documented form, not a register
  // fact. No permanent name lettering is documented
  // on the facade and none was portrayed. 220.2 m
  // from the anchor and the slice's forty-second
  // unbuilt entry. Receipts/RFC004-ART-062.md.
  [297417374, 'walton-residence'],
  // Sun Ah Hotel, 100 E Pender: the OSM way itself
  // (addr 100 East Pender Street, building=hotel,
  // building:levels 5, building:material brick,
  // start_date 1912, heritage link to Canadian
  // Register id 7761) and the Register entry read in
  // full: a brick building on the southeast corner
  // of East Pender and Columbia, built 1911-12 for
  // Loo Gee Wing, owned by the Lung Kong Kung Shaw
  // Association since 1926, the Ho Ho Restaurant at
  // the ground floor and mezzanine from 1954 and
  // the hotel's 48 rooms above, designed by R.T.
  // Perry and R.A. Nicolais. The portrait draws the
  // Pender (principal) elevation on the 2012
  // photograph: three bays of wide double-hung
  // sashes in deep reveals over the mezzanine
  // ribbon and the storefront, variegated brick,
  // soldier-course string courses, sword-motif
  // relief panels and a curbed parapet, exactly two
  // lit windows. The storey count is disclosed, not
  // settled: the way and the Register description
  // say five levels, the Register's own narrative
  // says four storeys and a mezzanine; the portrait
  // carries the photograph's five visible levels
  // (three brick floors, mezzanine, storefront).
  // The corner blade sign is portrayed letter-exact
  // (NEW / SUN / AH / HOTEL, gold on green) -- the
  // Register names it a character-defining element
  // and it is legible in the photograph; the
  // smaller lines beneath HOTEL are illegible in
  // every source in hand and were not transcribed,
  // and the Ho Ho window lettering is tenant
  // signage, not transcribed. 221.6 m from the
  // anchor and the slice's forty-third unbuilt
  // entry. Receipts/RFC004-ART-063.md.
  [298845666, 'sun-ah-hotel'],
  // Framework (OSM way 297295627), 231 East Pender
  // Street: a strata condominium completed in 2016
  // by Porte (built by Marcon, architects Bingham
  // & Hill, strata plan EPS3098), on the north
  // side of East Pender between Main and Gore.
  // Verified against the OSM way itself
  // (building=apartments, building:levels 9,
  // building:flats 64, building:material brick,
  // start_date 2016, East Pender Street) and the
  // trade record (61 homes over 8 storeys, 4,039
  // sf of retail at grade). The portrait draws the
  // East Pender elevation on Marcon's portfolio
  // photograph: three brick slabs (the west slab
  // darker red-brown, the middle and east slabs
  // buff), recessed balconies with metal railings,
  // the red-framed glass balcony slot between the
  // middle and east slabs over the entrance, a
  // set-back penthouse in salmon-orange volumes,
  // three ground-floor storefronts, exactly two
  // lit windows. The counts are disclosed, not
  // settled: the way says 9 levels and 64 flats,
  // the trade record says 8 storeys and 61 homes;
  // the portrait carries the photograph's eight
  // visible levels (ground, six balcony floors,
  // penthouse). The address's Vancouver Heritage
  // Register listing (municipal id 7791) belongs
  // to the site's predecessor, the 1931 Lion's
  // Gate (Shell) Service Station, demolished for
  // this building -- Framework itself carries no
  // heritage designation, and the station's
  // photographs were not used as reference. No
  // permanent sign stands on the facade and none
  // is portrayed; the tenant signage, the FOR
  // LEASE poster and the 231 door number are not
  // transcribed. 223.2 m from the anchor and the
  // slice's forty-fourth unbuilt entry.
  // Receipts/RFC004-ART-064.md.
  [297295627, 'framework'],
  // Firehall Number 1, 280 E Cordova: the OSM way
  // itself (building=fire_station, building:levels
  // 3, start_date 1907, architect William Tuff
  // Whiteway, heritage link to the Vancouver
  // Heritage Site Finder entry for 280 E Cordova)
  // and the Site Finder / Vancouver Heritage
  // Register record read in full: the original
  // Fire Hall No. 1, headquarters of the Vancouver
  // Fire Department, built 1906-07 to Whiteway's
  // design at the corner of Cordova and Gore,
  // municipally protected (Register category M;
  // Class B), converted in 1976 to a 175-seat
  // studio theatre (Roger Hughes) and the
  // Firehall Arts Centre since 1982. The portrait
  // draws the East Cordova (principal) elevation
  // on the Wikimedia Commons photograph: a grey
  // stucco parapet band carrying the red channel
  // letters FIREHALL ARTS CENTRE, five tall
  // Renaissance arches with red-framed multi-pane
  // arched windows and stone corbels over buff
  // brick, five bays of red apparatus doors at
  // grade, exactly two lit windows. The counts
  // are disclosed, not settled: the way tags 3
  // levels, the City's 2014 building survey says
  // two floors plus a basement; the facade's two
  // principal storeys are what the portrait
  // carries. The numbering is likewise disclosed:
  // the way, the Site Finder and the 1930-49
  // directories name it No. 1 and the
  // headquarters, while the Wikipedia heritage
  // list and a 1995 council report call the same
  // building Fire Hall No. 2. The parapet sign is
  // portrayed letter-exact (FIREHALL ARTS CENTRE,
  // red on grey) -- the venue's fixed facade
  // lettering, legible in the photograph and
  // documented standing across 2025-26
  // photographs; the LED marquee's changing text,
  // the red banners and the entrance awning are
  // changeable dressing and were not transcribed.
  // 224.2 m from the anchor and the slice's
  // forty-fifth unbuilt entry.
  // Receipts/RFC004-ART-065.md.
  [297829050, 'firehall-number-1'],
  // Templeton Building, 9 East Hastings Street
  // (the Site Finder address is 1-15 E Hastings):
  // the OSM way itself (addr 9 East Hastings
  // Street, building=commercial, building:levels
  // 2, building:material brick, heritage link to
  // Canadian Register id 8270) and the Register
  // entry read in full: a two-storey masonry
  // Edwardian commercial building at the northeast
  // corner of East Hastings and Carrall, built
  // c. 1895 as a grocery store for William
  // Templeton, later Vancouver's sixth mayor,
  // enlarged early in the 1900s by Mrs. Templeton,
  // E.S. Knowlton's drug store from 1910, renovated
  // in 2001 by the Portland Hotel Society (the
  // Interurban), designated in 2003 under the
  // Vancouver Charter; the Site Finder records
  // protection M. The portrait draws the East
  // Hastings (address) elevation on the Site
  // Finder photograph: a sheet-metal cornice and
  // stepped brick corbel course over the deep
  // rusticated stone band at the second-storey
  // window heads, seven tall one-over-one sashes
  // with dark green frames and rusticated stone
  // sills in plain red brick, dark green
  // storefronts with transoms between brick piers
  // at grade, and the chamfered corner entry with
  // brick quoins at the west end, flattened into
  // the drawn elevation per the series convention.
  // Three windows are lit, against the series'
  // two-lit habit -- disclosed, not repainted
  // (ART-059 precedent). The Carrall Street facade
  // is the more ornate one (pilasters, stepped
  // brick under the cornice) and is not the drawn
  // elevation; the series draws one elevation per
  // building. No permanent name lettering stands
  // on the building and none was portrayed; the
  // corner shop's transom tenant name is signage
  // on glass and was not transcribed. 225.9 m
  // from the anchor and the slice's forty-sixth
  // unbuilt entry. Receipts/RFC004-ART-066.md.
  [299584078, 'templeton-building'],
  // The View, 250 Powell St: the former Vancouver
  // Remand Centre (old_name on the way), built
  // 1981 to Richard Henriquez's design, closed
  // 2002, renovated 2014-15 by Henriquez Partners
  // into 96 units of affordable housing on floors
  // 2-7 over the Downtown Community Court (211
  // Gore Ave), operated by The Bloom Group. The
  // portrait draws the Gore Avenue elevation on
  // the Mierau photographs: five rows of wide
  // blue-grey windows in dark frames with pale
  // spandrel panels in a checker rhythm over the
  // blank red-brick podium band, the grey louver
  // screen and the glazed court level with its
  // plain entrance canopy, the slab's brick end
  // towers rising above the roofline at both
  // ends, exactly two lit windows. The Powell
  // Street (address) elevation is the slab's
  // brick north end, documented only obliquely
  // (the north tower and its cheek windows), and
  // is not the drawn elevation; the series draws
  // one elevation per building. The storey count
  // is disclosed, not settled: the way tags 7
  // levels and the housing covenant puts the
  // homes on floors 2-7, but the photographed
  // glass block shows five window rows over the
  // podium. The build date is disclosed, not
  // settled: BC Housing and the Province say
  // built 1981, a UCLA Luskin account says 1973.
  // No Canadian Register entry names the building
  // and no permanent building-name lettering
  // stands on it; none was portrayed. The court
  // canopy's DOWNTOWN COMMUNITY COURT lettering
  // and its 211 number are the ground floor's
  // institutional signage and were not
  // transcribed. 227.1 m from the anchor and the
  // slice's forty-seventh unbuilt entry.
  // Receipts/RFC004-ART-067.md.
  [482919232, 'the-view'],
  // Town and Robinson Block, 214 Carrall St: the
  // 1889 two-storey Victorian Italianate masonry
  // hotel block on the east side of Carrall in
  // Gastown, designed by Charles Osborn
  // Wickenden, built by McGhie and McLuckie,
  // designated 2003 (Vancouver Charter s.593;
  // Canadian Register id 2513), also the Kings,
  // Klondike and Greyhound hotels, today the
  // Blarney Stone's building. The portrait draws
  // the Carrall Street (address) elevation on the
  // Wikimedia Commons photographs: teal-painted
  // brick under a shallow parapet with a
  // corbelled brick course, seven segmental-arch
  // 1-over-1 sash windows with cream frames over
  // the continuous sandstone sill course and its
  // row of pale plates, the black sheet-metal
  // cornice between the storeys, and the black
  // storefront with its panelled folding doors,
  // transom panels and stone footings, exactly
  // two lit windows. The address range is
  // disclosed, not settled: the way and the
  // Register say 214 Carrall, the Vancouver
  // Heritage Register lists the block at 214-218
  // Carrall. No permanent building-name lettering
  // stands on the building and none was
  // portrayed; the Blarney Stone's projecting
  // neon sign and the 214 door number are the
  // tenancy's signage and were not transcribed.
  // 230.5 m from the anchor and the slice's
  // forty-eighth unbuilt entry.
  // Receipts/RFC004-ART-068.md.
  [136571585, 'town-and-robinson-block'],
  // Yue Shan Society Buildings, 33-47 E Pender:
  // the OSM way itself (building=yes,
  // historic=building, heritage link to Canadian
  // Register id 11192) and the Register entry
  // read in full: a complex of three buildings
  // around a central courtyard on the north side
  // of East Pender in Chinatown, formally
  // recognized 2003/01/14 (Vancouver Charter
  // s.593; Fed/Prov/Terr DhRs-13) -- 33-39 E
  // Pender, a three-storey brick building of the
  // early 1920s designed by W.H. Chow, the only
  // identified Chinese-Canadian architect
  // practising at the time, home since 1943 to
  // the Yue Shan Society (formed 1894 for people
  // from Pan Yu County, near Guangzhou); 41-47 E
  // Pender, a two-storey five-bay building of
  // 1889; and the three-storey tenement at 37 E
  // Pender (c. 1914) abutting the lane. The
  // portrait draws the combined East Pender
  // frontage on the Wikimedia Commons
  // photographs (2012 and 2024): the Chow
  // building's red-painted brick, green metal
  // cornice, recessed top-floor balcony with
  // globe luminaires and building-wide windows
  // over the 'cheater storey', and the 1889
  // building's variegated red brick, bracketed
  // green cornice and five tall upper windows,
  // exactly two lit windows. The lane building
  // at 37 E Pender faces the rear lane and is
  // not on the drawn elevation; the series
  // draws one elevation per building. Both
  // society boards are portrayed letter-exact:
  // the hall board 禺山總公所 (five characters,
  // displayed in the board's own traditional
  // right-to-left arrangement as 所公總山禺) and
  // the entry board 禺山 (displayed 山禺), black
  // calligraphy on white, verified
  // glyph-by-glyph on the photographs;
  // the boards' small end inscriptions are
  // illegible in every source in hand and were
  // not transcribed, and the ground floors'
  // tenant signs are changeable dressing and
  // were not transcribed. The Register's
  // headline construction date, 1889, is the
  // 41-47 building's; the Chow building is
  // early 1920s -- the complex carries both,
  // disclosed in the receipt. 233.1 m from the
  // anchor and the slice's forty-ninth unbuilt
  // entry. Receipts/RFC004-ART-069.md.
  [1364855191, 'yue-shan-society-buildings'],
  // Shiloh Place, 245 Powell Street: the OSM way
  // itself (addr 245 Powell Street, building=yes,
  // building:levels 4, website the operator's own
  // page) and the operator's record read in full:
  // The Broadway Group's four-storey seniors
  // community in the Downtown Eastside near
  // Chinatown, one-bedroom rent-geared-to-income
  // apartments in partnership with BC Housing,
  // home to 54 low-income seniors, with Whole Way
  // House community programming; BC Housing's
  // Zone 6 listing carries it at 245 Powell St.
  // No heritage register entry names this building
  // (a disclosed negative -- the way carries no
  // heritage tag and no register entry was found)
  // and no construction date was found in any
  // source in hand; neither is portrayed as fact.
  // The portrait draws the Powell (address)
  // elevation on the operator's own street
  // photograph: a red-brick ground floor under a
  // wide green patinated-metal cornice band, three
  // grey stucco floors with white-framed windows
  // carrying red-brown lintel and sill bands,
  // recessed centre balconies with glass railings,
  // wrap-around corner bays, and a stepped parapet
  // with red coping and grey louvered vent boxes,
  // exactly two lit windows. No legible permanent
  // building-name lettering stands on the drawn
  // elevation and none was portrayed; the small
  // arched plaque over the east doorway is
  // illegible in every source in hand and was not
  // transcribed. 234.2 m from the anchor and the
  // slice's fiftieth unbuilt entry.
  // Receipts/RFC004-ART-070.md.
  [295880561, 'shiloh-place'],
  // Abrams Block, 212 Carrall Street: verified
  // against the OSM way itself (addr 212 Carrall
  // Street, building=commercial, Victorian
  // Italianate, building:levels 2,
  // building:material masonry, start_date 1887,
  // heritage link to Canadian Register id 2512)
  // and the Register entry read in full: a
  // two-storey masonry commercial building of
  // 1887 on the east side of Carrall in Gastown,
  // designated 2003 (Vancouver Charter s.593,
  // DhRs-106), also the Tremont Hotel (advertised
  // as Vancouver's first brick-clad hotel) and the
  // Kings Hotel, one of the oldest buildings in
  // Vancouver still standing at its original
  // location; the City register lists the address
  // as 210-212 Carrall, the way and the Register
  // say 212 -- disclosed, not settled. The
  // portrait draws the Carrall (address) elevation
  // on the Commons photographs: a panelled
  // frieze with olive-grey trim and corbels over
  // a moulded string band, six tall 1-over-1
  // sash windows with bracketed triangular
  // pediments (iron Juliet balconies at the
  // second and fifth), a dark metal storefront
  // cornice band, and a modern dark-glass
  // storefront between brick piers, exactly two
  // lit windows. The recessed sign band's raised
  // letters are portrayed letter-exact (ABRAMS
  // BLOCK) -- the Register names the band a
  // character-defining element and the lettering
  // is legible in the photographs; the cafe's
  // window lettering and the lease banner are
  // tenant dressing and were not transcribed, and
  // the rear three-storey structure across the
  // courtyard is not on the drawn elevation.
  // 234.9 m from the anchor and the slice's
  // fifty-first unbuilt entry.
  // Receipts/RFC004-ART-071.md.
  [136571588, 'abrams-block'],
  // Holden Building (1910-1911, William Tuff
  // Whiteway), 16 East Hastings Street -- the
  // ten-storey masonry Chicago-style office
  // building that served as Vancouver's City
  // Hall 1924-1936, refurbished 1988 as a DERA
  // cooperative residence for seniors and
  // renamed Tellier Tower (Canadian Register
  // id 7982, DhRs-128, designated 2003). The
  // Hastings (address) elevation is drawn on
  // the 2011 Commons photograph: a rusticated
  // stone base (ground and second floors, the
  // second floor's tall windows under carved
  // cartouches over a medallion frieze band),
  // seven bays of 1-over-1 sash windows in
  // buff brick over the seven shaft floors, a
  // capital floor with stone pilasters and
  // decorated spandrel panels under a heavy
  // projecting cornice, and the decorated
  // Romanesque arch entry at the facade's east
  // end (the portrait's right) with HOLDEN
  // BUILDING inscribed above it, portrayed
  // letter-exact -- the Register names the
  // inscription a character-defining element;
  // tenant and storefront signage is dressing
  // and was not transcribed, and the I-shaped
  // plan's light wells are on the side
  // facades, not the drawn elevation. 235.8 m
  // from the anchor and the slice's
  // fifty-second unbuilt entry.
  // Receipts/RFC004-ART-072.md.
  [299582433, 'holden-building'],
  // Orange Hall (1904-1907, William Tuff
  // Whiteway), 341 Gore Avenue (address range
  // 329-341) -- the four-storey Richardsonian
  // Romanesque former Loyal Orange Lodge hall
  // at the north-west corner of Gore and East
  // Hastings, converted 1944 to 27 apartments
  // (the top two floors became three and the
  // round-headed top-storey windows were lost),
  // SRO housing operated by S.U.C.C.E.S.S.
  // (Canadian Register id 8554, DhRs-482,
  // recognized 1994). The Gore Avenue (east,
  // address) elevation is drawn on the
  // conservation plan's photographs: buff face
  // brick with two running sandstone belt
  // courses, a bracketed sheet-metal cornice
  // with the two pyramidal ventilation cupolas
  // above it, a tall 1907 first floor and two
  // shorter 1944 floors of rectangular sash
  // over wood storefronts divided by rock-
  // faced sandstone piers, and the sandstone
  // arch entrance on clustered columns at the
  // portrait's centre-left with ORANGE HALL
  // carved in the panel above it and 1907 on
  // the tablet at its crown, portrayed
  // letter-exact -- the Register names the
  // name and date in the archway a character-
  // defining element; tenant signage and the
  // modern gate number are dressing and were
  // not transcribed. 236.4 m from the anchor
  // and the slice's fifty-third unbuilt entry.
  // Receipts/RFC004-ART-073.md.
  [297417375, 'orange-hall'],
  // Vancouver Film School (1984), 88 East
  // Pender Street -- the five-storey dark
  // red-brown brick television centre built
  // in 1984, home of Multivan Broadcast's
  // Channel M (CHNM-TV, the "Channel M
  // Centre" of the CRTC record) and then of
  // Rogers OMNI BC until 2010, and the
  // school's Game Design campus from 2011
  // (owner Prospero, the way's operator
  // tag). The site is municipally designated
  // in the HA-1 Chinatown area but the
  // building is NOT on the Vancouver
  // Heritage Register (CHAPC agenda for
  // DP-2025-00950, the 57-suite hotel
  // conversion approved 2026 with minimal
  // exterior changes) and carries no
  // Canadian Register entry. The Pender
  // Street (north, address) elevation is
  // drawn on the August 2010 Commons
  // photograph: a stepped parapet with a
  // triangular pediment and round medallion
  // at its centre and a dentil row under
  // the cornice, four upper floors of large
  // square windows with narrow casement
  // strips in six bays, a recessed loggia
  // stack with round columns and railings
  // at the second bay, and a ground floor
  // of dark storefront glazing under sloped
  // awnings with the entrance at the
  // portrait's left (Columbia) end. Sign
  // audit: NO permanent facade lettering
  // exists -- every sign in the photograph
  // (the OMNI disc and cube signs, the
  // awning text) is tenant signage, not
  // transcribed; the portrait carries no
  // lettering. 237.6 m from the anchor and
  // the slice's fifty-fourth unbuilt entry.
  // Receipts/RFC004-ART-074.md.
  [298855107, 'vancouver-film-school'],
  // Hotel Europe (way 363651940, 43 Powell
  // Street): the 1908-09 six-storey flatiron
  // of reinforced concrete by Parr and Fee
  // for Angelo B. Calori -- the first
  // reinforced-concrete building in Canada
  // and the earliest fireproof hotel in
  // western Canada (Canadian Register id
  // 7960) -- restored 1983 as affordable
  // housing. The Alexander Street (south)
  // elevation is drawn, not the Powell
  // (address) elevation, because the
  // building's only permanent lettering
  // stands at the Alexander entrance and
  // the Powell facade carries none (the
  // ART-067 precedent): buff-brown brick
  // pierced with ranks of flat-headed sash
  // under a sweeping sheet-metal cornice
  // that curves around the apex, a curved
  // three-light corner bay stack at the
  // portrait's right (west) end, and a tall
  // ground floor between granite columns
  // with anthemion capitals over mosaic
  // panels, the entrance left of centre
  // with ANGELO CALORI. 1908-9 carved in
  // the stone lintel and HOTEL EUROPE in
  // gold on the transom glass with the
  // gold number 43 below it, portrayed
  // letter-exact -- the signs ART-061 set
  // aside as this building's, not the
  // annex's; tenant storefront signage is
  // dressing and was not transcribed.
  // 238.6 m from the anchor and the slice's
  // fifty-fifth unbuilt entry.
  // Receipts/RFC004-ART-075.md.
  [363651940, 'hotel-europe'],
  // Filion Block (way 136571593), 204 Carrall
  // Street: the three-storey white glazed
  // brick Edwardian hotel block in its 1909
  // form (Parr and Fee's two-storey addition
  // over Arthur G. Ferguson's 1889 one-storey
  // original; Canadian Register id 2511),
  // drawn on its Carrall Street (address)
  // elevation in map orientation (the north
  // end at the portrait's right): two upper
  // floors of four wide centre-pivot windows
  // each, double transoms above, sandstone
  // lintels and sills, under the articulated
  // sheet-metal cornice, over a ground floor
  // of two wide storefronts and the entrance
  // pair beneath a plain dark fascia. No
  // permanent facade lettering stands on the
  // building -- every photographed sign is
  // tenant dressing and was not transcribed.
  // 240.0 m from the anchor and the slice's
  // fifty-sixth unbuilt entry.
  // Receipts/RFC004-ART-076.md.
  [136571593, 'filion-block'],
  // Chinatown Manor III (way 295880559), 102
  // Main Street: the 1989 four-storey
  // non-market seniors' manor of the
  // Vancouver Chinatown Housing Society --
  // the City's non-market housing index 223,
  // "Chinatown Lions Manor III", 54 units
  // (48 one-bed, 6 studio), occupied April
  // 7, 1989; OSM shortens the name, dropping
  // "Lions". Drawn on its Main Street
  // (address, front) elevation in map
  // orientation (the north end at the
  // portrait's right): three upper floors of
  // eight windows in warm red-brown brick
  // over a plain panelled ground floor with
  // brick piers and the dark metal entrance
  // door, under a plain grey coping. The
  // materials follow the City inspector's
  // 2024 compliance order for this building
  // (front: metal door, wood panels; north
  // elevation: brick; south: concrete block;
  // rear: concrete). No photograph of the
  // building was found after an exhaustive
  // hunt and no heritage register entry
  // exists, so the fenestration rhythm and
  // the front's brick are disclosed
  // judgement on the documented facts (OSM:
  // building:levels 4, L-plan; City: 54
  // seniors' units, 1989), never fact. No
  // permanent facade lettering is documented
  // in any source, and none is portrayed.
  // 245.0 m from the anchor and the slice's
  // fifty-seventh unbuilt entry.
  // Receipts/RFC004-ART-077.md.
  [295880559, 'chinatown-manor-iii'],
  // Desrosiers Block (way 299582432), 6-8
  // East Hastings Street: the two-storey
  // Edwardian commercial block built for
  // Magloire "Michael" Desrosiers, a
  // French-Canadian tinsmith and plumber,
  // by contractor P.J. Donahue (Canadian
  // Register id 8271, DhRs-126, designated
  // 2003; the Register and OSM date it
  // 1901, Heritage Vancouver says 1899 --
  // disclosed on the receipt, not
  // settled). Drawn on its East Hastings
  // (address) elevation in map orientation
  // (the east end at the portrait's
  // right): a moulded sheet-metal parapet
  // whose projecting pediment is inscribed
  // DESROSIERS BLOCK between circular
  // columns, a dentilled cornice on stone
  // brackets, four large one-over-one sash
  // windows in stone surrounds between
  // three stone pilasters topped with
  // medallions, a rusticated stone string
  // course above the ground floor, and
  // the plain retail storefront. The
  // pediment inscription is the building's
  // one permanent facade lettering --
  // documented verbatim in the Register's
  // character-defining elements and
  // legible in the 2011 photograph; the
  // market awning and shop signs in the
  // photographs are tenant dressing and
  // were not transcribed. 245.8 m from
  // the anchor and the slice's
  // fifty-eighth unbuilt entry.
  // Receipts/RFC004-ART-078.md.
  [299582432, 'desrosiers-block'],
  // Vancouver Gas Company Warehouse, 135 Keefer
  // Street: the narrow four-storey brick
  // warehouse and meter repair shop built in
  // 1910 for the Vancouver Gas Company to
  // designs by Sharp and Thompson (Canadian
  // Register id 2049, DhRs-470, listed 2004;
  // the Heritage Site Finder files it under
  // 133 Keefer -- disclosed on the receipt,
  // not settled), the only extant building of
  // the first coal gas manufacturing complex
  // on the False Creek shore, rehabilitated
  // in 2009-10 as The Keefer. Drawn on its
  // Keefer Street (address) elevation in map
  // orientation (the east end at the
  // portrait's right): pale cream-white
  // glazed-brick piers at both edges, a raised
  // glazed-brick parapet over a heavy dark
  // cornice and dark frieze band, three upper
  // floors of four bays of paired small-paned
  // sash windows in a dark window wall with
  // dark brown panelled spandrels between the
  // floors, and the dark storefront with its
  // recessed entrance at the east end. No
  // permanent facade lettering exists -- the
  // tenant plaque by the door and the painted
  // sign on the west wall are dressing and
  // were not transcribed. 250.1 m from the
  // anchor and the slice's fifty-ninth
  // unbuilt entry. Receipts/RFC004-ART-079.md.
  [136962416, 'vancouver-gas-company-warehouse'],
  // Keefer House, 123 Keefer Street: the ten-storey
  // matte-black apartment hotel built in 2025 for
  // Kalido Hospitality Group (opened 22 October
  // 2025; 58 suites; City building permit
  // BP-2021-00364; the OSM way still tags it
  // building=construction) -- NOT the Keefer Rooms
  // (218 Keefer Street, Canadian Register id 2746)
  // and NOT The Keefer next door (135 Keefer
  // Street, ART-079). No heritage register entry
  // exists for this 2025 building. Drawn on its
  // Keefer Street (address) elevation in map
  // orientation (the grey-brick corner pier at
  // the portrait's left): matte-black cladding
  // and grey-brick piers, nine upper floors of
  // tall window bays and balcony bays with dark
  // railings and pale slab edges, and a ground
  // floor of dark storefront glazing and louvre
  // panels with the entrance at the west end.
  // The "Humanity Heals" mural and the vertical
  // KEEFER HOUSE lettering stand on the west
  // elevation -- a different elevation, not
  // portrayed (the ART-079 west-wall precedent).
  // 250.9 m from the anchor and the slice's
  // sixtieth unbuilt entry.
  // Receipts/RFC004-ART-080.md.
  [1364673705, 'keefer-house'],
  // Pennsylvania Hotel, 412 Carrall Street: the
  // five-storey-plus-basement masonry hotel
  // built in 1906 as the Woods Hotel for J.S.
  // and Eliza Woods, architect William Tuff
  // Whiteway (Canadian Register id 5095,
  // DhRs-111; later the Portland and Rainbow
  // hotels; restored 2008 by Merrick
  // Architecture for the Portland Hotel
  // Society, 44 studio apartments, the corner
  // turret rebuilt). Drawn on its Carrall
  // Street (address) elevation in map
  // orientation (the polygonal corner bay and
  // its turret at the portrait's left, the
  // north end): tan iron-spot brick piers and
  // four tiers of dark metal-clad bay windows
  // with pale panels, flat sections with
  // wrought-iron balconies between them,
  // continuous sill bands, a sheet-metal
  // cornice, the WOODS HOTEL sign plate in the
  // frieze and the 1906 tablet on the parapet
  // above the principal bay, and a dark
  // storefront ground floor with the entrance
  // at the corner end. The HOTEL PENNSYLVANIA
  // blade sign is a projecting sign,
  // perpendicular to this elevation -- not
  // portrayed (the ART-080 precedent).
  // 252.2 m from the anchor and the slice's
  // sixty-first unbuilt entry.
  // Receipts/RFC004-ART-081.md.
  [299582431, 'pennsylvania-hotel'],
  // Ferguson Block, 6 Powell Street: the two-storey
  // Victorian Italianate masonry block of 1886-87
  // by W.T. Whiteway (Canadian Register id 2522;
  // sold almost at once and renamed the Chamberlain
  // Block) on Maple Tree Square at Carrall, among
  // the oldest buildings in Vancouver on its
  // original site. (A.G. Ferguson named a whole
  // series of his buildings "Ferguson Block"; the
  // Register place of that name at 6 Powell is this
  // building, proven from the way's coordinates --
  // see the receipt.) Drawn on its Powell Street
  // (address) elevation in map orientation, the
  // Carrall corner pier at the portrait's left:
  // tan stucco over masonry, six segmental-arched
  // 1-over-1 sash with elaborate incised hoods, a
  // projecting sheet-metal cornice on alternating
  // large and small brackets, a break-formed band
  // between the floors, ground-floor storefronts
  // between cast-iron columns, and the vermiculated
  // corner pier carrying the architect's own
  // inscribed cornerstone, WHITEWAY ARCT. Tenant
  // signage is not portrayed. 252.4 m from the
  // anchor and the slice's sixty-second unbuilt
  // entry. Receipts/RFC004-ART-082.md.
  [136571592, 'ferguson-block'],
  // The Captian French, 41 Alexander Street: the
  // six-storey yellow-brick wholesale warehouse
  // built in 1909 by Parr and Fee for George H.
  // French, the tugboat captain who ran the first
  // log-towing business out of Vancouver
  // (Canadian Register id 2813, DhRs-94; later
  // ship's chandlers including H.A. Borgeron, and
  // Gainer's Meats; converted to housing in 1990
  // by Paul Merrick Architects). The geometry's
  // name keeps OSM's own spelling, "Captian"; the
  // building's fascia sign reads CAPTAIN. (The
  // Register counts six storeys; the strata and
  // realty records count seven levels; OSM tags
  // eight -- the portrait draws the photographed
  // facade: six window floors over the ground
  // floor.) Drawn on its Alexander Street
  // (address) elevation in map orientation:
  // coursed yellow brick, five bays of tall
  // dark-framed windows with stone sills on six
  // floors, a bracketed cornice, and a dark
  // ground floor with a vehicle grille gate at
  // each end, the entrance under a sloped glass
  // canopy at the centre, and THE CAPTAIN FRENCH
  // in gold capitals on the fascia above it --
  // the 1990 conversion's fixed fascia lettering,
  // portrayed as the building's own name in the
  // plane of the drawn elevation (the ART-075
  // transom-gold pattern); it is not 1909 fabric
  // and the Register does not document it. The
  // small oval door sign is not transcribed.
  // 257.0 m from the anchor and the slice's
  // sixty-third unbuilt entry.
  // Receipts/RFC004-ART-083.md.
  [313316057, 'the-captian-french'],
  // West Hotel, 488 Carrall Street: the
  // eight-storey plus penthouse brick hotel of
  // 1910-1912 at the northwestern edge of
  // Chinatown (Canadian Register id 2810,
  // DhRs-112; built for Yip Sang; SRO rooms
  // over a ground-floor pub; OSM's start_date
  // of 1915 conflicts with the Register's
  // 1910-1912 -- both stand on the receipt).
  // Drawn on its Pender Street (south)
  // elevation in map orientation, Carrall
  // Street at the portrait's right; the
  // Carrall principal facade, with its granite
  // and cast-iron storefront columns, is not
  // drawn. Red-brown brick west wing, the
  // Register-documented light-well court in
  // deep shade, then the cream-painted mass:
  // huge weathered red channel letters WEST
  // over HOTEL across the top, the vertical
  // COLD BEER & WINE / SOLD HERE cabinet sign
  // at the court's edge, a step down to the
  // lower eastern wing, and PUB in stacked
  // capitals on the corner strip -- the large
  // signs the Register names character-
  // defining, all flat in this elevation and
  // glyph-verified. The court's window layout
  // is documented-function judgement (no
  // photograph shows it); the second light
  // well, a 1.95 m slot, is drawn continuous.
  // 261.1 m from the anchor and the slice's
  // sixty-fourth unbuilt entry.
  // Receipts/RFC004-ART-084.md.
  [299568574, 'west-hotel'],
  // Alexander-Alexis Building, 27 Alexander
  // Street: the OSM way itself (addr 27
  // Alexander Street, building:levels 8,
  // residential) and Canadian Register id
  // 10744 read in full (DhRs-93; formally
  // recognized 1974/12/17): a five-storey
  // masonry facade of c.1907 retained as part
  // of the 1996 residential conversion -- the
  // Vancouver Supply Company Warehouse, also
  // The Alexander Building; first Knowler and
  // McCauley, candy distributors, then the
  // Vancouver Supply grocery warehouse; the
  // conversion added two distinguishable
  // storeys. The name is two eras in one: the
  // Alexander (27) and the Alexis (the
  // adjoining 25 Alexander, B.C. Market
  // Company Building, Register id 2507,
  // DhRs-92) are two interconnected buildings
  // sharing one address and lobby today, and
  // this way's footprint is the 27 facade's
  // building. The portrait draws the Alexander
  // Street elevation on the Commons
  // photographs: buff-yellow brick, three bays
  // (narrow single, wide paired centre, narrow
  // single), four upper floors divided by the
  // heavy rock-faced stone bands the Register
  // names character-defining, the plain black
  // metal cornice, one added floor above it
  // with three wide windows and the rooftop
  // pergola, and the ground floor's central
  // double door with its two small square
  // windows and recessed side doorways.
  // Storeys disclosed, not settled: the
  // Register's original five plus two added,
  // OSM's eight, the realty record's eight
  // levels and 26-34 homes in two strata
  // (LMS1862 / LMS2650). No permanent facade
  // name lettering stands on the building
  // today and none was portrayed: the single
  // sign that once stretched across both
  // facades in the Vancouver Supply tenure is
  // gone, the entrance transom's faint glass
  // text is door glass (not transcribed, the
  // ART-083 precedent), and the 27 threshold
  // numeral is not portrayed. 263.6 m from the
  // anchor and the slice's sixty-fifth
  // unbuilt entry. Receipts/RFC004-ART-085.md.
  [313315747, 'alexander-alexis-building'],
  // Keefer Block, 189 Keefer Street: the OSM
  // way itself (name Keefer Block,
  // building:levels 9, start_date 2015, and
  // its own website tag pointing at the Blu
  // Realty building page for 189 Keefer) at
  // the northwest corner of Main and Keefer,
  // and the City of Vancouver development
  // permit report DE415496 (April 4, 2012)
  // whose site plan puts the site at that
  // corner: a nine-storey mixed-use condo
  // building by Solterra Development Corp,
  // designed by Rafii Architects, completed
  // 2014 (the MLS record says built 2015),
  // 81 homes under strata EPS2384 over a
  // tall commercial ground floor -- brick
  // podium and precast cornice at the street,
  // a tower of vertical box modules in
  // coated concrete and brick above, with
  // red back-painted glazing panels on the
  // lower portion along Keefer Street (the
  // structural contractor's as-built
  // description). NOT the neighbouring
  // Keefer buildings: the Vancouver Gas
  // Company Warehouse at 135 Keefer
  // (ART-079), the Keefer House apart-hotel
  // at 123 Keefer (ART-080), and the Keefer
  // Rooms east of Main are different
  // buildings, and the red-brick rounded-
  // turret building in the Commons
  // photograph titled 'Keefer & Main' is a
  // different building at the same
  // intersection (it fails this building's
  // storey, massing and material record in
  // every testable particular). The portrait
  // draws the Keefer Street (south, address)
  // elevation in map orientation, Main
  // corner at the left, on the developer's
  // rendering and the permit elevations:
  // the full-height glazed corner bay under
  // the stepped rooftop lantern, the
  // entrance under its canopy, the tall
  // glazed ground floor between brick
  // piers, nine residential bands of
  // grey-blue panel and dark windows with
  // thin brick piers and inset balconies,
  // the deep-red panels on the lowest three
  // bands, and exactly one lit window.
  // Storeys disclosed, not settled: nine
  // levels in OSM, the strata record and
  // Blu Realty against the permit
  // application's and the presale's ten (two
  // commercial levels plus eight
  // residential); the portrait follows the
  // rendered form. No permanent facade name
  // lettering stands on the building and
  // none was portrayed: the name lives in
  // the strata and marketing record, and the
  // ground-floor signage is tenant dressing.
  // A 2014 building: no Canadian Register
  // entry and no Vancouver Heritage Register
  // listing (it stands in the Chinatown
  // HA-1A historic area, which is a zoning
  // district, not a listing of this
  // building). 264.1 m from the anchor and
  // the slice's sixty-sixth unbuilt entry.
  // Receipts/RFC004-ART-086.md.
  [136962410, 'keefer-block'],
  // Kwong Man Sang Co., 236 East Pender Street:
  // the OSM way itself (name Kwong Man Sang
  // Co., addr 236 East Pender Street,
  // building:levels 2, start_date 1932, and a
  // heritage:website tag pointing at the
  // Vancouver Heritage Foundation's Site Finder
  // page for this address, read in full: built
  // 1932, commercial, its main retail space used
  // in the early years by Yuen Fat Wah Jung Ltd
  // and Kwong Man Sing Co. Chinese grocery --
  // the geometry's "Sang" is the company's own
  // spelling (Kwong Man Sang Company Limited in
  // the Landscapes of Injustice land-titles
  // record; the Chinatown Storytelling Centre's
  // shopfront panel likewise "Kwong Man Sang,
  // established in 1903 on Carrall Street");
  // the Site Finder's "Sing" is disclosed as a
  // variant, not followed. Name traps avoided:
  // the 509 Carrall Street building (Canadian
  // Register id 7899) was probably built for
  // the same merchants in 1901 -- the company's
  // earlier Carrall Street premises, a different
  // building; the Wing Sang Building at 51 East
  // Pender is Yip Sang's, a different company;
  // the Storytelling Centre's "KWONG MAN SANG
  // 236 PENDER ST EAST" shopfront is a museum
  // recreation, not this facade. Since 2013 the
  // building has been artist-run space (221A
  // and UNIT/PITT Projects; Or Gallery is the
  // current tenant of record). Heritage status:
  // on the Vancouver Heritage Register as a
  // recognized part of the Chinatown Historic
  // Area (HA-1; Site Finder protection "M:
  // Municipal Protection", shown with the
  // historic-area O marker rather than an A/B/C
  // category); no Canadian Register entry --
  // a disclosed negative (the full Vancouver
  // CRHP list was checked). The facade is
  // grounded in the Site Finder's own
  // photograph of this building (Christine
  // Leviczky Riek), judged against the proof:
  // the Pender (south, address) elevation in
  // map orientation -- five fluted piers rising
  // above the parapet into pointed stepped
  // finials, four tall upper windows with
  // transom bars between them, the wide sign
  // band below, and the full-width dark-framed
  // storefront between the fluted edge
  // pilasters. Sign audit: NO lettering
  // portrayed -- the sign band stands blank
  // (painted over) in the photograph of the
  // building itself, no historic photograph of
  // this storefront with legible lettering was
  // found (the archival hunt returned
  // neighbours only), and the museum
  // recreation's lettering is not the building;
  // the photographed civic number is not
  // legible at the record's resolution and is
  // not portrayed; the ground-floor tenant
  // vinyl is dressing, not transcribed. One
  // lit window (third bay) ships as dealt.
  // 266.3 m from the anchor and the slice's
  // sixty-seventh unbuilt entry.
  // Receipts/RFC004-ART-087.md.
  [297618712, 'kwong-man-sang-co'],
  // One Ninety Five Alexander, 195 Alexander
  // Street: the geometry's name is its own
  // rendering of the civic address (the
  // building's operator brands it ONE NINETY
  // FIVE at the same address). The OSM way
  // itself (name One Ninety Five Alexander,
  // addr 195 Alexander Street, building
  // office, building:levels 5,
  // building:material brick, height 19, flat
  // roof). Canadian Register id 7863, read in
  // full: the historic place at 191 Alexander
  // Street -- the same building under the
  // range's first number (the Vancouver
  // Heritage Register lists the range
  // 191-195 Alexander St, class HA) -- a
  // five-storey plus basement brick and
  // heavy timber frame warehouse built in
  // 1910 for the Grand Trunk Pacific Coast
  // Steamship Company, designed by Samuel
  // Maclure and Cecil Croker Fox (most
  // likely Fox), built by Baynes and Horie,
  // an Edwardian Free Rationalist design;
  // converted in the mid-1970s to offices
  // (law firms and the Toronto Dominion
  // Bank; by 1980 the Legal Services Society
  // of BC). Name traps avoided: the
  // Alexander Residence at 58 Alexander
  // (Canadian Register id 2811, ART-052) is
  // a different building; One Alexander at
  // 1 Alexander is a different building; The
  // Alexander Building (way 136251343) is a
  // different polygon; "The Alexander" is
  // only this building's ground-floor event
  // space, not the building. The facade is
  // grounded in the Register's own photograph
  // of this building (hpimages 26360), judged
  // against two Commons photographs of the
  // same building (Wiki Loves Monuments 2017
  // and 2018, both carrying Historic Places
  // id 7863) and agreeing in every testable
  // particular: the Alexander Street (north,
  // address) elevation in map orientation --
  // three bays, four upper floors of wide
  // square-headed windows with flat brick
  // transoms defined by projecting string
  // courses, the stepped parapet with its
  // square pediment over the central bay, no
  // cornice, and the larger openings at
  // street level. Sign audit: NO lettering
  // portrayed -- the drawn elevation carries
  // no lettering in the Register's own
  // photograph; the painted vertical sign in
  // stacked white capitals on the west
  // face's corner pier (partly legible only
  // at a raking angle in the 2017 Commons
  // photograph; the operator's "bold
  // vertical sign") stands on an elevation
  // the portrait does not draw and is
  // recorded, not transcribed (the ART-080
  // precedent); the THE ALEXANDER blade sign
  // at the south-west corner is a projecting
  // sign for the ground-floor event space,
  // not transcribed (the ART-080/081
  // precedent); the script on the
  // ground-floor glass is tenant branding,
  // dressing. One lit sash (second floor,
  // centre bay) ships as dealt. 266.6 m from
  // the anchor and the slice's sixty-eighth
  // unbuilt entry.
  // Receipts/RFC004-ART-088.md.
  [136259210, 'one-ninety-five-alexander'],
  // Burrard Iron Works (way 295880560), 220 Alexander Street —
  // the works of Burrard Iron Works Limited, makers of heavy
  // marine deck machinery (towing winches, anchor windlasses,
  // mooring capstans; the company's own catalogue and its
  // Maritime Reporter advertisements give "Burrard Iron Works
  // Limited, 220 Alexander Street"). The company has been on
  // Alexander Street since 1912, first in the 100 block — the
  // 1912-13 Terminal City Iron Works facade at 144-146
  // Alexander (Canadian Register id 7950, now part of 118
  // Alexander), which Burrard Iron Works acquired before
  // 1916 — and the City of Vancouver's Railtown Historical
  // Context Report (2015), which names the works a priority
  // place, dates the facility's building at 235 Alexander to
  // 1923 and places the company "now across the street at
  // 220 Alexander". Directories put the works at 235 for
  // decades (Wrigley's 1930; BC & Yukon Directories
  // 1941-1949), and the 220/235 split is disclosed, not
  // settled beyond the records: the portrait keeps the way's
  // own address — the way tags this polygon 220 Alexander,
  // the civic number 220 stands on this building's own door
  // glass, and the company's later publications use 220 —
  // and the report's 1923 date, attributed to 235, is not
  // claimed as settled for this polygon. The drawn building
  // is THIS way: two levels (the way's tag and its
  // photograph agree), its Alexander Street (north)
  // elevation grounded in the Commons photograph taken from
  // Alexander directly in front of the polygon (camera GPS
  // 49.284167, -123.098333): a plain grey concrete west
  // section with one small barred window, the main section's
  // white parapet band carrying BURRARD IRON WORKS in large
  // black capitals — the building's own permanent painted
  // lettering, portrayed letter-exact and glyph-verified on
  // the shipped composite — over bays divided by white
  // piers, each bay with multi-pane industrial steel sash
  // over rust-red panel bands, a wide vehicle doorway in
  // the western half, and a solid rust-red east section
  // with one small window and the glazed door. The tall
  // blank concrete south wall stands across the lane from
  // Shiloh Place (the Commons alley photograph). NAME
  // TRAPS, each a different building: The Iron Works (way
  // 866403639) at 235 Alexander across the street to the
  // north-west — the company's other premises, carrying a
  // BURRARD IRON WORKS LIMITED ghost sign and an IRONWORKS
  // STUDIO storefront, neither portrayed here — and the
  // 144-146 Alexander predecessor facade above; Burrard Dry
  // Dock (North Vancouver) and Burrard Shipyard & Marine
  // Ways Ltd are different companies sharing the Burrard
  // name. Heritage is a disclosed negative: NO Canadian
  // Register entry for 220 or 235 Alexander (the full
  // Vancouver list checked), NO Vancouver Heritage
  // Foundation Site Finder page for either address, and the
  // Railtown report's priority-place entry carries no
  // register grade. The accepted master deals four window
  // bands where the building has two window levels, a red
  // panel strip above the upper windows the photograph does
  // not show, small capital blocks on the piers, and a plain
  // grey section without the drive-through passage at its
  // west edge — all disclosed; it deals exactly one lit
  // window (the western bay; the photograph shows a
  // fluorescent light inside one upper window). NO other
  // lettering is portrayed: the tenant signs on the 235
  // building and all changeable dressing are excluded, and
  // the door's 220 is not dealt as numerals in the accepted
  // master.
  [295880560, 'burrard-iron-works'],
  // Chinese Times Building (way 299568573), 1 East Pender
  // Street — a two-storey brick building on the northeast
  // corner of Pender and Carrall, the gateway to Chinatown,
  // built 1902 for Yip Sang (the Wing Sang Company) to W.T.
  // Whiteway's design, with later alterations by W.H. Chow;
  // Canadian Register id 1187 (formally recognized
  // 2003/01/14, DhRs-129; Vancouver Heritage Register "B",
  // municipally designated). The geometry's name is the
  // building's registered name — but it names a TENANT: the
  // Chinese Times newspaper, whose offices were here from
  // the 1930s until c. 1990 (the Chee Kung Tong — the
  // Chinese Freemasons — were the other significant tenant
  // and owned the newspaper). The drawn building is THIS
  // way: its Pender Street (south, principal and address)
  // elevation in map orientation, the Carrall corner at the
  // portrait's left, grounded in four Commons photographs
  // whose camera GPS stands in front of the polygon (2010,
  // 2010, 2017, 2020) and the Register's own two photographs
  // (Pender facade; Carrall Street facade), all agreeing in
  // every testable particular: red-painted brick, the deep
  // decorative metal cornice with dentils painted green,
  // brick corbelling and recessed panels expressing the
  // party walls, one tall plain sash window at the west
  // end, one tall window boarded with brown planks, three
  // green metal-clad bay windows resting on the storefront
  // string course, the slender 'cheater' storey (the
  // mezzanine the Site Finder says was added for the
  // newspaper's typesetters; the Register lists it as
  // character-defining without a date — the disagreement
  // is disclosed, not settled), the building-wide glazed
  // storefronts, and the chamfered corner with its shop
  // doorway. NAME TRAPS, each a different building: the
  // Chinese Freemasons Building at 5 West Pender (shipped
  // way 292483660 — the Freemasons were tenants here, not
  // this building); the Wing Sang Building at 51 East
  // Pender (Yip Sang's own building — he built this one,
  // but that one is not this one); the Sam Kee Building
  // across Carrall. Sign audit: NO lettering portrayed —
  // the drawn elevation carries no permanent facade
  // lettering in any photograph. Recorded, not
  // transcribed: the two projecting box signs on the
  // Carrall face (JACK CHOW INSURANCE and REG CHOW NOTARY,
  // with their Chinese text — tenant signs on an elevation
  // the portrait does not draw); the Jack Chow neon blade
  // sign (projecting, tenant; the ART-080/081 precedent);
  // the paper banner inside a Carrall second-storey window
  // (a tenant's window sign, read as a cosmos qigong
  // association's name, on the undrawn elevation); and all
  // storefront fascia and awning text on both faces
  // (Dragon Liquidation in 2010, Jack Chow Insurance in
  // 2017-2020 — the change between photographs is itself
  // the proof it is dressing). No Chinese Times lettering
  // survives on the building in any photograph found. The
  // accepted master deals the chamfer as a narrow flat
  // return at the west edge, extends the corner unit's
  // pale paint as a base band along the whole ground floor
  // where the photographs give the eastern storefronts
  // dark frames and bulkheads, deals the bays' aprons more
  // ornate than the photographs' plain panels, deals the
  // cheater band as eight even square windows where the
  // photographs mix small windows with green-painted
  // panels, and omits the first bay's small iron balcony
  // platform — all disclosed; the easternmost bay is
  // partly tree-occluded in every ground photograph found,
  // and the count of three rests on the Register's
  // photograph and the 2020 photograph. It deals exactly
  // one lit window (a ground-floor storefront unit). 271.4
  // m from the anchor and the slice's seventieth unbuilt
  // entry.
  // Receipts/RFC004-ART-090.md.
  [299568573, 'chinese-times-building'],
  // Boulder Hotel (way 136251320), 9 West Cordova Street —
  // the West Cordova (south, principal and address)
  // elevation in map orientation, the Carrall corner at the
  // portrait's right. Identity proven from the way's own
  // evidence before any photograph was trusted: OSM tags
  // this polygon 9 West Cordova, three levels, stone,
  // start_date 1890, architect Robert Mackay Fripp, and
  // links Canadian Register id 2530 (formally recognized
  // 2003/01/14, DhRs-192), which names this building at
  // this address: a three-storey stone-faced commercial
  // building at the northwest corner of West Cordova and
  // Carrall, built 1890 for Arthur G. Ferguson to Fripp's
  // design (the third storey added before 1910),
  // character-defining for its massive cubic form and flat
  // roof, its two main facades of coursed ashlar
  // rough-dressed sandstone over granite foundation
  // blocks, the single sandstone blocks spanning the
  // upper-floor window openings, the continuous running
  // band of window sill blocks, the smooth-dressed
  // sandstone cornice over the main entry, and its plain
  // 1-over-1 wood-sash windows. The Register's own other
  // name for it is 'Ferguson Block' — one of Ferguson's
  // successive buildings of that name, NOT the Ferguson
  // Block at 6 Powell (id 2522, ART-082). Three of the
  // four photographs on its Register page depict other
  // buildings and were rejected against the proof; the
  // facade is grounded in the Register's one photograph
  // of this building and five Commons photographs whose
  // camera GPS stands in front of the polygon (2016,
  // 2026). The portrait deals the building's current form
  // (the 2026 photograph): cleaned pale sandstone, black
  // window frames (red in 2016, repainted in the
  // DP-2022-00676 rehabilitation), the dark profiled metal
  // parapet cap, seven third-floor sash on the sill band,
  // seven taller second-floor sash, the taller ground
  // floor, the stone-surround main entry right of centre,
  // a plain door at the west end, and exactly one lit
  // window (a ground-floor restaurant window). NO
  // lettering is portrayed: the drawn elevation carries
  // no permanent facade lettering in any photograph — the
  // entry transom's address text is modern door glass
  // (ART-083 precedent), the BAUHAUS blade sign is a
  // projecting tenant sign on the undrawn Carrall face,
  // the restaurant window text is dressing, and the rust
  // traces on the 2016 parapet cladding are not legible
  // as any word (the ART-072 limit). The accepted master
  // deals the lit window as a two-pane sash rather than a
  // broad storefront pane and the entry as an open black
  // void — disclosed on the receipt. 273.1 m from the
  // anchor and the slice's seventy-first unbuilt entry.
  // Receipts/RFC004-ART-091.md.
  [136251320, 'boulder-hotel'],
  // ART-092: The Alexander Building -- way 136251343 is the
  // B.C. MARKET COMPANY BUILDING, 25 Alexander Street
  // (Canadian Register id 2507, DhRs-92): the geometry's name
  // is the Register's own alternate name for THIS building
  // (id 2507 lists 'The Alexander Building' under Other
  // Name(s)), and the Register ALSO lists 'The Alexander
  // Building' among the other names of the 27 Alexander
  // building (id 10744) -- the two-names-one-pair tangle is
  // documented on both Register pages, not resolved by
  // preference. THIS way is the WESTERN of the two retained
  // facades: the two-storey Romanesque Revival front of
  // 1906-07, six articulated bays under rough-dressed stone
  // trim, its ground floor one large central arch flanked by
  // two smaller arched openings, its four central second-
  // floor windows segmental-arched with the stone trim
  // joining in a running band and the flanking pair
  // rectangular; the five-storey facade at 27 Alexander (way
  // 313315747, ART-085) adjoins at the east, and the address
  // order is proven from the estate's own verified polygons
  // -- numbers increase eastward on Alexander Street. The
  // OSM address 27 is the pair's shared civic address (one
  // lobby, two strata, converted 1996), not this facade's
  // historic number. The facade was bought in the 1930s,
  // with 27 and 29, by the Pegg family for the Vancouver
  // Supply Company, whose sign once stretched across BOTH
  // facades; both fronts were retained in situ in the 1996
  // conversion, the residential block rising behind them.
  // Register id 2507's own page carries the ART-084/091
  // trap: its thumbnail 26636 depicts a turreted corner
  // building that is not this facade (the page's front-
  // elevation photograph 4952, judged against the Register
  // facts, IS this building and grounds the portrait). NOT
  // One Ninety Five Alexander (way 136259210, ART-088), NOT
  // the Alexander Residence (id 2811, ART-052), NOT 'The
  // Alexander' event space, NOT the Alexander-Alexis
  // Building as a whole (ART-085 drew its 27 Alexander
  // half). The Alexander Street (south) elevation is drawn,
  // east at the portrait's right: the rusticated grey stone
  // arcade of three round arches on heavy piers, dark glazed
  // storefronts behind them, the black fascia band, the
  // buff-brick second floor's six windows, the black
  // cornice, and the 1996 tower rising behind -- sage-green
  // glass bays between buff brick piers. Disclosed master
  // defects: the four central arches are dealt as two pairs
  // under shared surrounds; the flanking rectangular windows
  // carry invented white classical column frames; the tower
  // is dealt as one wide central green bay between two brick
  // window columns, its arched window centred in a pale
  // parapet block, at six floors, and the podium band of
  // small punched windows in the photographs is dealt as the
  // tower's lowest glass floor. SIGN AUDIT: NO lettering is
  // portrayed -- the Vancouver Supply sign that stretched
  // across both facades is gone (Register history only); the
  // storefront transom numbers '23' and '25' visible in the
  // Commons photographs are on door glass, recorded here not
  // transcribed (the ART-083 rule); the small heritage
  // plaque on a ground-floor pier is legible in no
  // photograph (the ART-072 limit) and is dealt as no
  // lettering; the FINE ART hanging sign is a projecting
  // tenant sign and the POST MODERN neon belongs to the
  // western neighbour, neither portrayed. Exactly one lit
  // window ships: the centre ground-floor storefront pane.
  // 273.5 m from the anchor, the slice's seventy-second
  // unbuilt entry.
  [136251343, 'the-alexander-building'],
  // Cooper Place, 306 East Cordova Street: the five-storey
  // assisted-living building at the southeast corner of
  // East Cordova and Gore (OSM building:levels 5,
  // building:flats 69, amenity social_facility, operator
  // Providence Living), opened in 1983 as an intermediate
  // care facility by the Wilberforce Cooper Care Society
  // -- the 'Cooper' of the geometry's name is that
  // society's, carried through the City Centre Care
  // Society amalgamation of 1997 and the Providence
  // Living merger of 2022-12-24. It stands in NO heritage
  // register: 'Cooper Place' occurs 0 times in the full
  // Canadian Register list for Vancouver (grep-verified
  // on ART-093's hunt) and no Heritage Foundation Site
  // Finder page exists for the address -- a modern,
  // unlisted building is the plain outcome. A c.2000
  // addition (Scott Gordon Architect, development permit
  // DE 404809; the CD-1 (397) By-law 8088 record spells
  // it 'Cooper's Place') was conditioned by Council to
  // complement St. Lukes Home ACROSS Cordova at 309 East
  // Cordova -- the heritage building (Heritage By-law
  // Schedule B protects its facade and roof) is the
  // north-side neighbour, NOT this building, and nothing
  // of it is drawn here. The East Cordova (north, address)
  // elevation is drawn in map orientation, the Gore
  // corner at the portrait's left: the sage-green stucco
  // podium carrying its sloped glass skylight band and
  // rust-red circle-motif frieze, the rust-red
  // circle-motif courtyard gate at the west end closing
  // the recessed entrance court, the ground floor's tall
  // white-framed multi-pane grid windows, dark red door
  // and louvred vent, and four upper floors of flat green
  // stucco with thin string lines and white-framed paired
  // sash windows under a plain parapet. The facade
  // grounds in the operator's own exterior photograph
  // (providenceliving.ca -- the page's only Cooper Place
  // exterior image, its srcset audited); the Wikimedia
  // Commons holds NO photograph of this building
  // (geosearch and title search both negative --
  // neighbours only). Disclosed master defects: the
  // circle frieze is dealt above the skylight slope where
  // the photograph shows it at the slope's eave; the
  // louvre is dealt at the east end where the photograph
  // shows it between the gate and the door; a blank attic
  // band stands above the top floor and the west notch's
  // dormer cheeks are not dealt; the ground floor deals
  // two grid windows east of the door where the
  // photograph's tree cover leaves the full count judged,
  // not counted. SIGN AUDIT: NO lettering is portrayed --
  // no facade lettering appears anywhere in the
  // operator's photograph; the small paper notice inside
  // one ground-floor window is dressing, never
  // transcribed. Exactly one lit window ships: the
  // easternmost paired unit of the third upper floor,
  // both sashes lit. 273.8 m from the anchor, the slice's
  // seventy-third unbuilt entry.
  [297829599, 'cooper-place'],
  // Chinese Cultural Centre - East Wing, 555 Columbia
  // Street: the eastern building of the Chinese Cultural
  // Centre of Greater Vancouver complex, fronting Columbia
  // Street (OSM building:levels 3, start_date 1980,
  // architect James K. M. Cheng, roof:colour #5f7b81) --
  // NOT the main building (way 298855110, 50 East Pender
  // Street), which carries a flat concrete parapet sign
  // and stone lions and no tile roof; the two ways share
  // one wikidata item, so the name settles nothing and the
  // geography settles it: this way is the block's eastern
  // building, and its own sign panel reads EAST WING. The
  // Columbia (east, address) elevation is drawn in
  // portrait composition, the Pender (north) end at the
  // portrait's right: the double-eave green-glazed-tile
  // hip roof with its ridge ornaments, the clerestory band
  // of red-brown framed sashes alternating with dark
  // lattice screens, the lower tile eave, the colonnade
  // band of blank grey brick panels with cream tile
  // borders between massive round concrete columns, and
  // the ground-floor colonnade of dark red-brown
  // storefronts with circular-lattice transoms. The
  // facade grounds in the Wikimedia Commons photograph of
  // the building itself (the Wikipedia image for the CCC
  // Museum at this address). Attribution disclosed, not
  // settled: OSM tags the way to Cheng, 1980; the
  // documentary record gives the complex to Cheng's
  // 1981-86 competition design AND a Museum and Archives
  // building added in 1998 to Joe Wai's Ming-inspired
  // design at this same address. Heritage: no Canadian
  // Register entry; the building stands in the Chinatown
  // Historic Area (HA-1), a National Historic Site since
  // 2011. Disclosed master defects: five bays are dealt
  // against the photograph's seven, the facade full-bleed
  // with its end bays and roof hips cropped at the frame
  // edges; the clerestory sashes are dealt frosted-pale;
  // small wall lights are dealt on the panel-band columns,
  // which the photograph does not show. SIGN AUDIT: the
  // centre panel's raised black lettering IS portrayed,
  // glyph-verified against the building's own photograph:
  // the Chinese line (six characters), CHINESE CULTURAL
  // CENTRE, EAST WING, and S. K. LEE ACADEMY with the
  // academy's five Chinese characters; the ground-floor
  // tenant signs are changeable dressing, never
  // transcribed, and the entrance door-glass numbers are
  // recorded not transcribed (the ART-083 rule). Exactly
  // one lit window ships: the centre (museum) entrance,
  // its doors and circular transom lit. 274.6 m from the
  // anchor, the slice's seventy-fourth unbuilt entry.
  [867181096, 'chinese-cultural-centre-east-wing'],
  // Merchants Bank, 1 West Hastings Street: the 1913
  // 'temple bank' of the Merchants Bank of Canada
  // (Canadian Register id 1518; other name Bank of
  // Montreal, into which the Merchants Bank merged in
  // 1922), designed by Somervell & Putnam -- an imposing
  // three-storey stone Beaux Arts (Neoclassical Revival)
  // structure on the north side of West Hastings at the
  // corner of Carrall, its semi-triangular plan angled
  // to the CPR spur line removed in 1931 (the land is
  // now Pioneer Place, Pigeon Park). The Carrall Street
  // (angled, park-facing) elevation is drawn in map
  // orientation, the Hastings (southwest) end at the
  // portrait's left: five bays between near-Corinthian
  // pilasters, the tall ground floor's tall windows with
  // carved panels above the recesses and cast-iron lamp
  // standards between them on a granite base, two upper
  // floors of paired sash windows with carved metal
  // spandrel panels, the festooned frieze and elegant
  // cornice. The facade grounds in the period photograph
  // of the building itself (Construction journal, April
  // 1918, via Wikimedia Commons), judged against the
  // Register's character-defining elements. SIGN AUDIT:
  // NO lettering is portrayed on the drawn elevation --
  // its frieze carries festoons only; the building's
  // carved name frieze, THE MERCHANTS BANK OF CANADA,
  // stands over the curving corner entranceway on the
  // undrawn Hastings face and is recorded, not
  // transcribed (the ART-080/088 precedent). Exactly one
  // lit window ships: the fifth bay's second-floor pair,
  // both sashes lit. Disclosed build remedy: the
  // accepted master dealt three upper window rows; the
  // short top row and its spandrel band were deleted in
  // the build (the family's band-deletion massing
  // remedy) to leave the documented two upper floors.
  // 275.0 m from the anchor, the slice's seventy-fifth
  // unbuilt entry -- dressed out of the chain's
  // nearest-first order to resolve the ART-094 flag: the
  // polygon stood nearer than Bodega Studios and
  // unbuilt, passed over without a recorded reason; the
  // geometry proves it a distinct, genuine building.
  [299753768, 'merchants-bank'],
  // ART-096: Bodega Studios (way 136251330) -- the Bodega
  // Hotel of 1900 at 225-233 Carrall Street, west side of
  // Carrall in Gastown, its north side on Trounce (Blood)
  // Alley; the geometry's civic address is 229 Carrall and
  // its alt_name 'Bodega Hotel and Saloon'. Canadian
  // Register id 2514 (read in full): Bodega Hotel (other
  // names Fraser Hotel, Bodega Hotel and Saloon), formally
  // recognized 2003/01/14, construction 1900, architect
  // John Wesley Mallory for owner John Badcock Lovell,
  // DhRs-108; it replaced the wood-frame Bodega Hotel
  // built on the site in 1886 after the Great Fire. The
  // Vancouver Heritage Register (Feb 2026) lists the same
  // range, 225-233 Carrall St, class M, HA. The Carrall
  // Street (east, address) elevation is drawn in map
  // orientation, the Trounce Alley (north, 225) end at
  // the portrait's right: the four-bay front facade, its
  // fenestration in sets of three windows a bay --
  // rectangular on the second floor, round-arched on the
  // third with running white dentil arcs above, returning
  // onto the alley facade in the photograph -- over black
  // storefronts between round cast-iron columns, the
  // central entry under the fascia sign. The facade
  // grounds in the building's own Commons photographs
  // (Bodega Hotel 01/02.JPG, 2012), judged against the
  // Register's character-defining elements. SIGN AUDIT:
  // the fascia sign BODEGA STUDIOS 229 over the central
  // entry IS portrayed -- the building's current strata
  // name (LMS738, converted 1992), permanent fascia
  // lettering legible letter-by-letter in the photograph
  // and glyph-verified in the master; disclosed as the
  // strata-era sign, not 1900 fabric (the ART-083
  // pattern). Door-glass numbers and tenant text are
  // recorded, not transcribed; the interior 'Bodega
  // Hotel' mosaic floor inset is not portrayed. Exactly
  // one lit window ships: the second floor's second
  // window. Disclosed build remedy: the accepted master
  // dealt two rectangular floors (four storeys) against
  // the documented three; the lower rectangular floor was
  // deleted entire in the build (the family's
  // band-deletion massing remedy). Further disclosed
  // defect: the fenestration is dealt as single windows
  // in a regular rhythm, not the documented threes.
  // 276.3 m from the anchor, the slice's seventy-sixth
  // unbuilt entry.
  [136251330, 'bodega-studios'],
  // ART-097: St. James' (way 297829054) -- St. James'
  // Anglican Church, 303 East Cordova Street, at the
  // north-east corner of East Cordova and Gore Avenue.
  // The live OSM way is tagged building=church,
  // amenity=place_of_worship, denomination=anglican,
  // wikidata Q7588434; the church's published coordinates
  // fall inside the way. The parish's third and present
  // building: designed by Adrian Gilbert Scott with
  // Sharp and Thompson as associate architects, built
  // 1935-1937 and consecrated 1938; a Greek cross design
  // combining Art Deco, Byzantine Revival, Gothic
  // Revival and Romanesque Revival; walls of reinforced
  // concrete, roofs of slate. Municipally designated
  // (Vancouver Heritage Register; Heritage By-law 4837);
  // NO Canadian Register entry -- a disclosed negative
  // (the full CRHP Vancouver list carries no St. James
  // Anglican Church). The Cordova (south, address)
  // entrance front is drawn in the photograph's own
  // corner composition (the ART-095 angled-elevation
  // precedent), the Gore (west) arm at the portrait's
  // left: the white-painted concrete massing, the
  // octagonal crossing tower banded with stepped
  // crenellated parapets under its steep slate pyramidal
  // spire with louvered vent band and green finial, the
  // small green-capped turret at the tower's west, the
  // steep slate roofs of the lower arms, the tall tower
  // lancet, and the wide entrance porch -- three dark
  // doors in a recessed rectangular portal up a flight
  // of steps. The facade grounds in the building's own
  // Commons photograph ('St James Anglican Church.jpg',
  // Bobanny, 2007), judged against the documented facts.
  // SIGN AUDIT: the frieze lettering ST. JAMES' ANGLICAN
  // CHURCH over the entrance IS portrayed -- permanent
  // facade lettering, legible letter-by-letter in the
  // photograph and glyph-verified in the accepted
  // master, apostrophe included; the parish notice
  // boards are dressing, recorded not transcribed.
  // Exactly one lit window ships: the right wing's
  // right-hand warm lancet. Disclosed build remedy: the
  // accepted master's painted-rule content box measured
  // six columns short of the <=2x growth bound, so the
  // box was extended by three columns of the master's
  // own background on each side (every shipped pixel a
  // master pixel). Further disclosed defects: a second
  // lancet beside the lit one is dealt warm but paler
  // (0 pixels on the strict lit band); low fragments of
  // the neighbouring houses stand at both bottom corners
  // as dealt -- they are not part of this building; the
  // finial's cross stands above the content box's top
  // edge and does not ship. Traps avoided: 'Saint James
  // Place' (way 1356080984) is a different building; the
  // parish hall and clergy house are separate structures
  // not in this way. 279.4 m from the anchor, the
  // slice's seventy-seventh unbuilt entry.
  [297829054, 'st-james'],
  // Chinese Cultural Centre (main block), 50 East
  // Pender Street: the west/central block of the
  // Chinese Cultural Centre of Greater Vancouver
  // fronting Pender (Carrall to Columbia) -- NOT the
  // East Wing at 555 Columbia (way 867181096, dressed
  // by ART-094); the two ways are distinct buildings
  // sharing wikidata Q28224474, identity settled by
  // geography. The documentary record: org founded
  // 1973; the 1978 competition won by James K. M.
  // Cheng; this complex finished 1980, officially
  // opened September 14, 1980 (the building's own
  // plaque); the Dr. David S.C. Lam Auditorium
  // adjoining completed 1986; Joe Wai's 1998 Museum
  // and Archives building is the East Wing way only.
  // The Cheng attribution for THIS way rests on the
  // documentary record -- the way itself carries no
  // architect, date or levels tags. No Canadian
  // Register entry and no Vancouver Heritage Register
  // entry for 50 E Pender (disclosed negatives); the
  // building is named in Parks Canada's statement as
  // a significant newer cultural resource of
  // Vancouver's Chinatown National Historic Site
  // (designated 2011). No source states a storey
  // count; the Pender elevation as photographed is
  // two storeys under the parapet, and the massing
  // follows the photograph (the Wikimedia Commons
  // headquarters photograph, xiquinhosilva 2017):
  // exposed-aggregate concrete, parapet with incised
  // fret lines stepping up at centre to the sign
  // block, colonnade of massive round columns under a
  // deep beam, red key-fret railing, the central open
  // passage to the courtyard flanked by a pair of
  // white marble lions. TWO signs are portrayed, both
  // permanent facade lettering legible in the
  // building's own photograph and glyph-verified
  // character-by-character at native resolution: the
  // parapet sign (three-diamond logo + six brushed-
  // silver Chinese characters over CHINESE CULTURAL
  // CENTRE) and the entrance band (red calligraphy of
  // the same six characters + CHINESE CULTURAL
  // CENTRE). The railing banner and the gift-shop
  // storefront are changeable dressing, not
  // transcribed; the door-glass '50' is recorded, not
  // transcribed (the ART-083 rule). THE BUILD IS A
  // DISCLOSED THREE-PANEL JOIN: the 5829-wide asset
  // breaks the <=2x growth bound for any single
  // master the generator returns (three whole-facade
  // masters measured 1920..2192 px wide), so the
  // facade was generated as three 1280x1920 portrait
  // panels (west / middle / east thirds) and joined
  // by integer vertical translation only, aligned on
  // the measured red-railing centroid rows -- native
  // pixels only, zero resampling, two hard seams;
  // the content box is extended by 8 of the joined
  // master's own plum-sky rows under the ART-097
  // remedy. Dealt defects disclosed: the parapet and
  // base lines step at the seams (the panels were
  // dealt at slightly different vertical scales);
  // the west panel deals one lion at the entrance in
  // addition to the passage's pair, so three lions
  // ship where the building has two. Exactly one lit
  // window ships: one upper-floor window of the
  // middle panel, warm amber through its blinds.
  // 286.1 m from the anchor, the slice's
  // seventy-eighth unbuilt entry.
  [298855110, 'chinese-cultural-centre'],
  // RFC004-ART-099: North Star Hotel, 5 West
  // Hastings Street (way 299753771) — a four-storey
  // red brick Victorian Italianate commercial
  // building at the southern edge of Gastown,
  // immediately west of the Merchants Bank
  // (ART-095) along Hastings. Identity proven
  // before any master was trusted: live OSM way
  // (5 West Hastings St, building:levels 4, brick,
  // Victorian Italianate, roof:colour #696A6F,
  // wikidata Q17017015) + Canadian Register id
  // 8616 read in full (formally recognized
  // 2003/01/14, Heritage Designation under the
  // Vancouver Charter s.593; DhRs-505; other names
  // n/a; construction date and architect NOT
  // stated) + Wikipedia read in full (completed at
  // an unidentified date between the 1890s and
  // 1904; the George William Grant attribution is
  // stated only as 'may have been') + City council
  // report RTS 10722 (the building as 'the
  // Canadian North Star', 31 SRA rooms, closed
  // 1999, 30-year housing agreement from 2016).
  // NAME TRAP AVOIDED: the geometry's 'North Star
  // Hotel' is the building's LATEST name
  // (post-1980s); from 1913 to the 1980s it was
  // the Drexel Rooms, and the Register lists it by
  // address only. DISCLOSED CONFLICT: the
  // Register's character-defining text places the
  // semi-circular arches over fourth-storey
  // windows; the building's own photographs (the
  // Commons '5 West Hastings.jpg' and the 2006
  // 'North Star Squat.png' Wikipedia carries) show
  // the arched row on the THIRD storey, rectangular
  // windows on the fourth — the portrait follows
  // the photographs. PHOTOGRAPH TRAP AVOIDED:
  // Commons '7 West Hastings Vancouver.jpg'
  // depicts the west neighbour (green metal
  // cornice with crest, triple windows, green
  // storefront), NOT this building. Facade as
  // photographed: red-painted cornice band over a
  // stepped brick dentil course; fourth floor of
  // rectangular double-hung windows; a stone
  // string band; third floor of four round-arched
  // double-hung windows with decorative notched
  // brick arch rings, rusticated stone sills and
  // a recessed stone panel below each; second
  // floor rectangular with stone sills; dark
  // modern storefront with the recessed entrance
  // door at the portrait's right. SIGN AUDIT: NO
  // lettering is portrayed — no permanent facade
  // lettering exists in either photograph; the
  // '5 W.' door mark, the grille text, the lease
  // signage and the 2006 protest banners are
  // recorded, not transcribed (the ART-083 rule;
  // dressing). Exactly one lit window ships: the
  // second floor's second window from the left,
  // warm amber. 286.8 m from the anchor, the
  // slice's seventy-ninth unbuilt entry.
  [299753771, 'north-star-hotel'],
  // RFC004-ART-100: Byrnes Block addition,
  // 2 Water Street / the Carrall Street
  // frontage south of the parent block (way
  // 136251341) — the southern of the two
  // Byrnes Block polygons, a two-storey
  // Victorian Italianate painted-brick
  // commercial block. Identity proven before
  // any master was trusted: live OSM way
  // (building:levels 2, brick, Victorian
  // Italianate, heritage link to Canadian
  // Register id 2529; nodes lat
  // 49.28303..49.28326) + the live OSM parent
  // way 136251327 ('Byrnes Block', Alhambra
  // Hotel, Elmer H. Fisher, 1887, 209 Carrall
  // Street) spanning lat 49.28326..49.28349 —
  // the two ways share the boundary at lat
  // ~49.28326, the addition directly SOUTH of
  // the parent + Canadian Register id 2529
  // read in full (ONE listing for block +
  // addition: 'a two storey, Victorian
  // Italianate commercial brick building,
  // with a later addition to the south
  // located across a narrow passageway';
  // DhRs-220; other names Herman Block,
  // Alhambra, Alhambra Hotel; the listing's
  // 1886-1887 dates are the original block's)
  // + the Heritage BC / Vancouver Heritage
  // Foundation Gastown guide (the addition
  // to the south built 1888, when the complex
  // was renamed Byrnes Block — guide-sourced,
  // not Register-stated) + PCAD id 12620.
  // THE PARENT IS NOT THIS BUILDING: its
  // chamfered corner, its arched corner
  // pediment and its Water Street frontage
  // belong to way 136251327 and are not
  // portrayed. Facade as photographed in the
  // Commons 'Byrnes Block 3.jpg' (the S.E.
  // corner, from Carrall at Trounce Alley):
  // two storeys of painted red brick; SIX
  // second-floor windows with pedimented
  // hoods; a bracketed projecting cornice
  // with THREE red brick chimneys over this
  // segment; a ground floor of broad dark
  // storefront glazing between cast-iron
  // columns; the plain common-brick south
  // wall stands on Trounce Alley. SIGN
  // AUDIT: NO lettering is portrayed — the
  // addition's Carrall facade carries no
  // permanent facade lettering in any
  // photograph; the complex's one piece of
  // permanent lettering, the raised '1887
  // BYRNES BLOCK' of the corner pediment,
  // stands on the PARENT's corner and is
  // recorded, not transcribed; tenant
  // signage and the '209' mews-passageway
  // numeral are recorded, not transcribed
  // (the ART-083 rule; dressing). Exactly
  // one lit window ships: the second floor's
  // fourth window from the left, warm amber.
  // 289.5 m from the anchor, the slice's
  // eightieth unbuilt entry.
  [136251341, 'byrnes-block-addition'],
  // Dunn Block, 1 Alexander St / 110 Carrall St: the
  // 1899-1900 MAIN block of the Dunn Block complex
  // (Register id 2506, DhRs-90) — three storeys plus
  // lower level and attic, Romanesque Revival, Noble
  // Stonestreet Hoffar for Thomas Dunn. The Register
  // treats block + subsidiary block + the 1907-08
  // Parr & Fee addition to the east as ONE listing;
  // this way is the main block only (OSM: 3 levels,
  // start_date 1899) — the addition's ribbon-window
  // fabric stands east under a separate polygon and
  // is NOT dressed here. The portrait draws the
  // Carrall Street (west, Register-address) elevation:
  // the ornate Maple Tree Square section at the
  // portrait's left (patterned red brick, paired
  // windows, continuous granite courses, slate
  // spandrel panels, semi-circular attic fanlights,
  // rusticated sandstone ground floor) and the plain
  // northern section at the right (single windows,
  // stone lintels). SIGN AUDIT: NO lettering is
  // portrayed — no photograph shows permanent facade
  // lettering on the main block; tenant signage
  // (LOCAL, the Portside neon on the ADDITION) is
  // recorded, not transcribed (the ART-083 rule).
  // Exactly one lit window ships: the first floor's
  // left pair's left sash, warm amber. 290.0 m from
  // the anchor, the slice's eighty-first unbuilt
  // entry. Receipts/RFC004-ART-101.md.
  [136251329, 'dunn-block'],
  // May Wah Hotel, 258 East Pender St: the 1913
  // four-storey Neo-Classical brick hotel (Canadian
  // Register id 7861, DhRs-152; Vancouver Heritage
  // Register class B, municipally designated),
  // William Frederick Gardiner for Barrett and Deane;
  // opened 1915 as the Loyal Hotel (the Register's
  // other name), renamed May Wah in 1980 after four
  // name changes. The portrait draws the East Pender
  // Street (south, address) elevation: dark red-brown
  // brick, six white fluted pilasters with Ionic
  // capitals dividing a symmetrical facade into five
  // bays, a deep red dentilled pressed-metal cornice
  // and medallion frieze, white lintel bands, modern
  // replacement window units (the Register's own
  // caveat), dark storefronts under a red fascia band;
  // the three lightwells of the deep lot stand behind
  // this elevation and are not drawn. SIGN AUDIT: the
  // building's two red name panels in the centre bay
  // ARE portrayed, glyph-verified against the
  // building's own 2024 photograph: MAY WAH HOTEL in
  // white capitals and the hotel's Chinese name (four
  // characters) in white; tenant awnings and signage
  // and the 'MAY WAH HOTEL 258' entrance door glass
  // are recorded, not transcribed (the ART-083 rule).
  // Exactly one lit window ships: the third floor's
  // second-bay pair's right pane, warm amber. 290.2 m
  // from the anchor, the slice's eighty-second
  // unbuilt entry. Receipts/RFC004-ART-102.md.
  [297618716, 'may-wah-hotel'],
  // Beacon Hotel, 7 West Hastings St: the 1900
  // four-storey red brick Victorian Italianate
  // building (Canadian Register id 8617, DhRs-212;
  // other names Pacific Rooms, Shasta Hotel, Grand
  // Central Rooms), built as an apartment block with
  // street-level shops, now a residential hotel run
  // by the Portland Hotel Society. The portrait draws
  // the West Hastings Street (south, address)
  // elevation: six round-arched windows on the second
  // storey, six rectangular windows with ornamental
  // brickwork above on the third, three large squared
  // bays on the fourth, an ornate sheet-metal cornice
  // with decorated finials over brick pilasters, and
  // the dark-green painted storefront. The North Star
  // Hotel (5 West Hastings) stands east of it and the
  // Merchants Bank (1 West Hastings) further east at
  // Carrall — different buildings, kept out. SIGN
  // AUDIT: the storefront fascia BEACON HOTEL in
  // white capitals IS portrayed, glyph-verified
  // against the building's own 2022 photograph; the
  // three small '7 WEST HASTINGS ST' plaques below
  // the fascia are recorded, not transcribed (the
  // ART-083 rule). Exactly one lit window ships: the
  // second storey's fifth arched window, warm amber.
  // 293.7 m from the anchor, the slice's eighty-third
  // unbuilt entry. Receipts/RFC004-ART-103.md.
  [299753772, 'beacon-hotel'],
  // British Columbia Electric Railway Company
  // Terminal, 425 Carrall St: the 1911 six-storey
  // Second Empire Renaissance interurban terminal
  // and head office (Canadian Register id 2609,
  // DhRs-211; Somervell and Putnam), wire-cut grey
  // pressed brick with terra cotta spandrels over a
  // granite foundation, its upper area remodelled
  // in 1945 (Sharp and Thompson) — the high roof
  // removed and a final storey added mirroring the
  // fifth. The Register and VHF count six storeys
  // and the photographed current form counts six;
  // OSM's building:levels 7 is carried as a
  // disclosed disagreement and the portrait follows
  // six. The portrait draws the Carrall Street
  // (east, address) elevation in portrait
  // composition (the ART-094 precedent): the south
  // (Hastings) end stands at the LEFT and the north
  // (Pender) end at the RIGHT, as seen from Carrall
  // looking west — a rounded-arch ground floor with
  // iron gates, three tall office floors, and the
  // two shorter top floors under a heavy cornice.
  // SIGN AUDIT: NO lettering is portrayed — current-
  // form photographs show no legible permanent
  // lettering on the Carrall elevation; the historic
  // fascia lettering (BRITISH COLUMBIA ELECTRIC
  // RAILWAY CO. / INTERURBAN STATION / MOTOR
  // COACHES) and the script 'B.C. Electric'
  // trainshed-portal sign belong to the pre-1958
  // station fabric and the Hastings face — recorded,
  // not transcribed. Exactly one lit window ships:
  // the lowest office floor's second-bay window in
  // the north segment, warm amber. 294.0 m from the
  // anchor, the slice's eighty-fourth unbuilt entry.
  // Receipts/RFC004-ART-104.md.
  [224056914, 'british-columbia-electric-railway-company-terminal'],
  // The Iron Works, 235 Alexander St: the 1923
  // two-storey parged-concrete industrial plant of
  // Burrard Iron Works Limited (City of Vancouver
  // Railtown Historical Context Report, Priority
  // Places entry 3; city directories 1930-1949),
  // engineers, machinists, coppersmiths and boiler
  // makers to the shipping industry; today The Iron
  // Works, a film, performance and studio venue. No
  // Canadian Register entry exists for 235 Alexander
  // (the Register's Alexander Street iron works is
  // 144-146 Alexander, the Terminal City Iron Works
  // facade wall — a different building), and no
  // architect is named in any source found. The
  // portrait draws the WEST elevation (the long
  // elevation) as photographed from Wendy Poole
  // Park, the north end at the LEFT: a near-blank
  // weathered stucco wall under the giant painted
  // sign, five small narrow windows in a mid-wall
  // row, two small square windows low on the wall, a
  // concrete base skirt. The company's later plant
  // across the street at 220 Alexander (its own OSM
  // way, named 'Burrard Iron Works') is a different
  // building, kept out. SIGN AUDIT: the painted wall
  // sign IS portrayed — BURRARD IRON WORKS in huge
  // weathered white capitals on the black band,
  // LIMITED in smaller white capitals beneath —
  // permanent painted lettering of the building's
  // historic occupant, glyph-verified against the
  // building's own photographs; the south face's
  // '235' door numerals and 'IRONWORKS STUDIO'
  // window painting are recorded, not transcribed
  // (the ART-083 rule). Exactly one lit window
  // ships: the right-hand low square window, warm
  // amber. 295.4 m from the anchor, the slice's
  // eighty-fifth unbuilt entry.
  // Receipts/RFC004-ART-105.md.
  [866403639, 'the-iron-works'],
  // Lion Hotel, 324 Powell St (also 316 Powell):
  // the 1912 four-storey brick rooming house of
  // Japantown (City of Vancouver Powell Street
  // Historical and Cultural Review, entry 48: built
  // for Chinese owners, a rooming house continuously
  // since 1912, Japanese ownership to 1942), today
  // the Lookout Housing and Health Society's Lion
  // Hotel SRO. NO Canadian Register entry exists for
  // 316/324 Powell and no architect is named in any
  // source found. The portrait draws the POWELL
  // STREET (south, address) elevation, west end at
  // the LEFT: buff brick, three upper floors of wide
  // windows with dark red-brown frames over dark
  // storefronts, a cream-painted pier panel at each
  // end. The documented WEST elevation is a blank
  // party wall with no windows and was NOT drawn.
  // The same polygon's span also carried Burrard
  // Rooms at 324 1/2 Powell — a separate rooming
  // house, disclosed on the receipt — and the King
  // Rooms building east is the next way, kept out.
  // SIGN AUDIT: both pier panels ARE portrayed —
  // the SW pier's four characters (RUI SHI LU GUAN,
  // Lion Hotel) via the disclosed ART-069 stencil
  // correction from the building's own photograph,
  // and the east pier's 'Lion' script over HOTEL
  // capitals, glyph-verified; the west wall's LION
  // HOTEL band and MONET mural, the King ROOMS
  // panel and the '324 POWELL ST.' storefront band
  // are recorded, not transcribed. Exactly one lit
  // window ships: the second upper floor's centre
  // window, warm amber. 297.0 m from the anchor,
  // the slice's eighty-sixth unbuilt entry.
  // Receipts/RFC004-ART-106.md.
  [297829602, 'lion-hotel'],
  // Byrnes Block (the parent block), 2 Water St /
  // 209 Carrall St: the original 1886-87 corner
  // block of the Byrnes Block complex (Canadian
  // Register id 2529, DhRs-220 — ONE listing for
  // the original block, the 1888 addition to the
  // south across a narrow passageway (way
  // 136251341, ART-100) and a rear ancillary
  // structure; this way is the original block
  // only), Elmer H. Fisher for George Byrnes, the
  // Alhambra Hotel on its upper floor. Two storeys,
  // Victorian Italianate, painted red brick on the
  // two main facades, trapezoidal plan on Maple
  // Tree Square. The portrait draws the WATER
  // STREET (north, Register-address) elevation,
  // west end at the LEFT, terminated at the RIGHT
  // by the chamfered corner bay dealt face-on:
  // six second-floor windows with pedimented hoods
  // along Water plus the corner window, the corner
  // entry below, dark storefronts between cast-iron
  // columns, a bracketed cornice and red brick
  // chimneys. SIGN AUDIT: the arched corner
  // pediment's raised lettering IS portrayed —
  // '1887' / 'BYRNES' / 'BLOCK' in raised red-brown
  // serif capitals on the grey-green trim,
  // glyph-verified against the building's own
  // photographs; tenant signage (OK BOOT CORRAL,
  // SIX ACRES, PECKINPAH), door numerals and the
  // municipal street signs on the corner piers are
  // recorded, not transcribed. Exactly one lit
  // window ships: the main face's fifth window,
  // warm amber. 302.3 m from the anchor, the
  // slice's eighty-seventh unbuilt entry.
  // Receipts/RFC004-ART-107.md.
  [136251327, 'byrnes-block'],
  // Chinese Freemasons Building, 5 West Pender St:
  // the 1906-07 Chee Kung Tong (later Chinese
  // Freemasons) building at the NORTHWEST corner of
  // Carrall x Pender (Canadian Register id 1511,
  // DhRs-217 — construction 'probably for the Chee
  // Kung Tong'; Samuel Buttrey Birds is named for
  // the 1913 ALTERATIONS, not the original design).
  // The facades were retained in 1975 around a
  // modern glass and concrete core. The portrait
  // draws the PENDER STREET (south) elevation flat,
  // west end at the LEFT, terminated at the RIGHT
  // by the chamfered corner bay dealt face-on:
  // buff brick under a dark dentilled sheet-metal
  // cornice, two recessed balcony floors with
  // X-lattice balustrades and sage-green columns
  // over dark glazed balcony backs — west section
  // four bays on the top floor, two wide bays
  // below; centre brick pier with one tall arched
  // sash per balcony floor and the black barred
  // lane gate at grade; east section two bays per
  // floor; tall dark shopfronts the full width.
  // SIGN AUDIT: NO lettering is portrayed — the
  // Pender elevation carries no permanent facade
  // lettering in any photograph; the PEKIN CHOP
  // SUEY HOUSE ghost sign (Carrall face), the
  // historic Pekin fascia/blade signs, the gate's
  // painted '5 WEST PENDER' and the 'CHINESE FREE
  // MASONS' balcony arc sign are recorded, not
  // transcribed. Exactly one lit window ships: the
  // east section's top-floor narrower bay, warm
  // amber. 303.7 m from the anchor, the slice's
  // eighty-eighth unbuilt entry.
  // Receipts/RFC004-ART-108.md.
  [292483660, 'chinese-freemasons-building'],
  // Rice World, 126 Gore Ave: NOT a building name
  // — the tenant business (Rice World Supermarket,
  // China Cereals & Oils Co., on the site since
  // 1985: 'a storefront twice the size of the
  // original and a warehouse in the back'). The way
  // is the NORTHERN of the two flush 126 Gore
  // buildings on the east side of Gore Ave between
  // Powell and the mid-block lane (its south face
  // is a party face shared with way 297830099). No
  // heritage register entry exists for 126 Gore
  // and no photograph of the building could be
  // downloaded (the City Archives' 1972-73 survey
  // photograph CVA 1095-09908 is Cloudflare-gated);
  // the portrait is grounded in the documented
  // facts — ONE storey, brown corrugated metal —
  // with dealt features labelled judgement. The
  // portrait draws the GORE AVENUE (west, address)
  // elevation of this way's segment only: vertical
  // brown corrugated wall under a flat parapet, one
  // recessed roller-shutter loading bay, one dark
  // louvered vent, one personnel door. SIGN AUDIT:
  // NO lettering is portrayed — the RICE WORLD
  // metallic letters and CHINA CEREALS & OILS
  // CORPORATION LTD. lettering documented on the
  // complex are not proven to stand on THIS way's
  // fabric (recorded, not transcribed); the 'For
  // Sale' signs are dressing. Exactly one lit
  // window ships: the personnel door's lit pane,
  // warm amber (dealt judgement). 304.9 m from the
  // anchor, the slice's eighty-ninth unbuilt entry.
  // Receipts/RFC004-ART-109.md.
  [297830098, 'rice-world'],
  // The McIntosh Block, 36 West Cordova St: the
  // way is the AMALGAMATED Army & Navy Cordova
  // parcel — ONE polygon covering THREE separately
  // listed heritage buildings (west to east:
  // McIntosh Block, 36 W Cordova, CRHP 8560, built
  // 1890 for Hayes & McIntosh; Callister Block, 30
  // W Cordova, CRHP 8559, built 1891; Dunn-Miller
  // Block, 8 W Cordova, CRHP 8557, built 1888,
  // architect Noble S. Hoffar, other name Lonsdale
  // Block) plus later rear additions. No other
  // polygon dresses them. The portrait draws the
  // CORDOVA (north, Register-address) elevation of
  // the whole parcel, west end at the LEFT, as an
  // ART-098 panel join (four panels, integer
  // translation only, bases aligned on the
  // storefront grade): McIntosh (natural red-brown
  // brick, five semi-circular-arched third-floor
  // windows with string course, five rectangular
  // second-floor windows, rusticated pilasters,
  // storefront on three cast-iron pillars) —
  // Callister (painted red, heavy cornice with
  // central entablature, four bays with the west
  // bay doubled) — Dunn-Miller (painted red, twin
  // rooftop pediments, five bays of three windows
  // with alternating pediment caps, rusticated
  // piers). Disclosed conflict: the Register's
  // 180 ft Dunn-Miller facade cannot fit the
  // polygon's measured 64.75 m frontage beside
  // the photographed bay counts; dealt shares
  // McIntosh 27.0% / Callister 19.3% / Dunn-Miller
  // 53.6% are judgement. SIGN AUDIT: NO lettering
  // is portrayed — no permanent facade lettering
  // is legible on the Cordova elevation in any
  // photograph judged; the A&N sale posters,
  // banners and storefront sign bands are
  // changeable dressing (recorded, not
  // transcribed). Exactly one lit window ships:
  // a McIntosh second-floor window, warm amber.
  // 306.4 m from the anchor, the slice's ninetieth
  // unbuilt entry. Receipts/RFC004-ART-110.md.
  [299755488, 'the-mcintosh-block'],
  // First United, 320 East Hastings St: the way
  // is ONE building — the NEW First United tower
  // (completed June 2026, opened July 2026) at the
  // SE corner of East Hastings and Gore, 11
  // storeys, concrete frame: floors 1-4 the First
  // United community facility, floors 5-11 the
  // social housing operated by Lu'ma Native
  // Housing Society (residential entrance 438
  // Gore Ave), NSDA Architects. A church has stood
  // on this corner since 1892; the 1965 church it
  // replaced was demolished from 2022, was NOT on
  // the Vancouver Heritage Register, and no CRHP
  // entry exists for this address (the Canada's
  // Historic Places listing at 301 E Hastings is
  // the Salvation Army temple, a different
  // building). The portrait draws the HASTINGS
  // (north, address) elevation, west end at the
  // LEFT, as an ART-098 panel join of two panels
  // with disclosed row-band deletions and zone
  // alignment growth (see the receipt): cream
  // tower with a regular grid of dark windows and
  // rust-red spandrel bands, the rust-red accent
  // column at the east edge, a tall glass base
  // with colourful art glazing (Mack Paul panels),
  // two carved house posts at the entrance, and
  // the woven brick lattice screen (Debra
  // Sparrow's pattern) at the west end. SIGN
  // AUDIT: NO lettering is portrayed — no
  // permanent tower lettering exists; the
  // entrance-glass '320 / FIRST UNITED' is
  // door-glass text (recorded, not transcribed,
  // the ART-083 rule). Exactly one lit window
  // ships: a west-half tower window, pale amber.
  // 306.7 m from the anchor, the slice's
  // ninety-first unbuilt entry.
  // Receipts/RFC004-ART-111.md.
  [297426484, 'first-united'],
  // Cecilia House, 315 Powell St: the way is ONE
  // building -- the Bloom Group's Cecelia House
  // (the operator spells it 'Cecelia'; the
  // geometry and OSM spell it 'Cecilia'), a
  // three-storey assisted-living mental-health
  // residence (8 units, paired with Santiago
  // Lodge at 333 Powell) on the north side of
  // Powell just east of Gore. NO CRHP entry
  // exists for 315 Powell and NO entry stands
  // in the Powell Street (Japantown) Historical
  // and Cultural Review; no architect is named
  // anywhere and OSM's levels 3 is the only
  // storey count. NO full-elevation photograph
  // exists (Commons geosearch within 300 m:
  // zero files; CVA Cloudflare-gated) -- the
  // portrait is the ART-077/109 pattern, the
  // POWELL (south, address) elevation grounded
  // in the operator's own entrance photograph:
  // peach salmon-pink stucco, the wall sign over
  // the door portrayed letter-by-letter
  // ('Cecelia House' on the turquoise band, the
  // orange ring + 'THE BLOOM GROUP' on the white
  // band), the white-framed multi-pane window
  // band at ground level, branch-pattern gates
  // flanking the brown mesh-pane door, and the
  // vertical '315' numerals (dealt on the pier
  // right of the door; the photograph places
  // them left -- disclosed on the receipt). The
  // upper floors are dealt from the documented
  // facts (three storeys, teal window frames),
  // labelled judgement. Exactly one lit window
  // ships: a third-floor window, pale amber.
  // 308.8 m from the anchor, the slice's
  // ninety-second unbuilt entry.
  // Receipts/RFC004-ART-112.md.
  [297830100, 'cecilia-house'],
  // Burns Block, 18 W Hastings: the 1909-10
  // six-storey white glazed-brick Edwardian
  // block built for Patrick Burns (P. Burns &
  // Company), Canadian Register id 8618. NOT
  // the other Burns Block at 342 Water Street
  // (DhRs-252, 1899) that the way's wikidata
  // tag points at -- that is a different
  // building, fenced off on the receipt.
  // Dates disclosed: the Register, the Site
  // Finder and OSM say 1909-10; a 2021 BC
  // Housing release says 1908-09; the portrait
  // follows the Register. No original
  // architect is named anywhere (the 2011
  // micro-loft rehabilitation was Bruce
  // Carscadden Architect). The HASTINGS
  // (south, address) elevation from the
  // building's own 2022 Commons photograph:
  // five upper floors of four wide dark-framed
  // windows (three-pane transom over one large
  // pane), a massive dentilled sheet-metal
  // cornice, a dark storefront band, barred
  // storefronts between white brick pilasters,
  // and the entrance at the east end carrying
  // the white serif '18' numerals on its dark
  // transom panel, portrayed letter-by-letter
  // and glyph-verified. Later life: SRO closed
  // 2006, 30 micro-lofts 2011, provincially
  // owned Atira women's supportive housing
  // since 2021. Exactly one lit window ships:
  // a third-floor window, pale amber. 312.0 m
  // from the anchor, the slice's ninety-third
  // unbuilt entry. Receipts/RFC004-ART-113.md.
  [264402765, 'burns-block'],
  // 188 Keefer (formerly 611 Main Street):
  // Westbank's 2016 mixed-use development by
  // W.T. Leung Architects Inc. -- a 17-storey
  // tower behind a 6-storey streetwall on
  // Main stepping down along Keefer (UDP and
  // CHAPC records, 2013; the first application
  // under the Rezoning Policy for Chinatown
  // South). Storey counts are DISCLOSED, not
  // settled: design record 17, a 2018 council
  // memo 16, rental listings 14, strata
  // marketing 21; OSM's levels=6 is the
  // streetwall count only; the portrait
  // follows the design record's 17 (6 + 11).
  // NO CRHP entry exists for this address
  // (the Keefer Street listing, id 2746, is
  // 218 Keefer / Keefer Rooms -- a different
  // building, fenced off on the receipt).
  // 134 market condos + 22 seniors rental
  // units. The KEEFER (north, address)
  // elevation, west at LEFT, from the
  // building's own listing photographs: dark
  // charcoal-brick streetwall with a precast
  // cornice, stepping down east to the red
  // back-painted-glass section carrying the
  // residential entrance (bronze lattice
  // screen, carved stone guardians), the
  // white tower set back behind with its
  // vertical red accent strip and podium-roof
  // trees. SIGN AUDIT: the gold '188'
  // numerals on the entrance transom ARE
  // portrayed, glyph-verified on the asset;
  // tenant signage (BMO at grade, the JUKE
  // blade sign) is changeable dressing,
  // recorded not transcribed. Exactly one lit
  // window ships: a tower window, warm amber;
  // 3 px of the '188' numeral ink fall inside
  // the lit box's colour family and are
  // measured and disclosed on the receipt
  // (the ART-111 scoping). 316.4 m from the
  // anchor, the slice's ninety-fourth
  // unbuilt entry. Receipts/RFC004-ART-114.md.
  [136962402, '188-keefer'],
  // Saint James Place (340 East Cordova
  // Street): a 1999 non-profit seniors'
  // apartment building -- 27 units (17
  // one-bedroom + 10 two-bedroom; the City's
  // Non-Market Housing inventory, index
  // 368), operated by St. Luke's Home
  // Society (the OSM way tags the operator
  // as BC Housing; BC Housing's own Zone 6
  // listing classes it NP -- non-profit --
  // with codes D,M,R,W: people with
  // disabilities accepted, market units,
  // residency requirement, wheelchair
  // accessible). NO storey count is stated
  // in any source (the OSM way carries no
  // building:levels tag); the portrait
  // deals FOUR storeys as JUDGEMENT from
  // the documented footprint and unit
  // count, and the red-brown brick and
  // punched-window grid are likewise dealt
  // judgement -- NO photograph of this
  // building could be inspected (the hunt
  // is on the receipt). HERITAGE
  // NEGATIVES, stated plainly: NO CRHP
  // entry and NO Vancouver Heritage
  // Foundation entry exist for 340 East
  // Cordova; the heritage-listed St.
  // Luke's Home at 309 East Cordova
  // (Heritage By-law Schedule B; now St
  // Luke's Court) is a DIFFERENT building
  // across the street, fenced off, as are
  // St. James' Anglican Church (303 East
  // Cordova -- the church whose photograph
  // is attached to this way's Mapcarta
  // page) and Cordova House (368 East
  // Cordova). The CORDOVA (north, address)
  // elevation, west at LEFT. SIGN AUDIT:
  // NO lettering is portrayed -- no
  // photograph proves any permanent sign
  // or numerals on this building, so none
  // is invented. Exactly one lit window
  // ships: a third-floor window, warm
  // amber. 317.1 m from the anchor, the
  // slice's ninety-fifth unbuilt entry.
  // Receipts/RFC004-ART-115.md.
  [1356080984, 'saint-james-place'],
  // ART-116: the Chinese Nationalist League
  // Building, 525 Gore Avenue (SE corner of
  // Gore Ave x E Pender St), the Canadian
  // Register of Historic Places id 2744
  // ("Nationalist League Building", other
  // names Kuomintang Building / Chinese
  // Nationalist League Building, DhRs-153,
  // formally recognized 2003/01/14): built
  // 1920 as the Kuomintang's western
  // Canadian headquarters, architect
  // William Edwardes Sproat, FOUR storeys
  // (the OSM way's building:levels 4 agrees
  // with the Register and the photographs;
  // no storey conflict). The way's
  // wikidata tag Q130362887 was VERIFIED
  // as THIS building before it was trusted
  // (its CRHP id statement is 2744, its
  // coordinates sit inside the way's bbox,
  // its Borden number is DhRs-153, its
  // address is 525 Gore Avenue) -- the
  // ART-113 trap does not fire here. ONE
  // building on ONE polygon: no
  // amalgamation (the ART-110 case does
  // not apply), no demolished predecessor,
  // no name trap. The GORE (east, address)
  // elevation, south at LEFT, the
  // chamfered corner bay dealt face-on at
  // RIGHT: pale yellow painted brick,
  // white pilasters with capitals and a
  // pressed-metal cornice, two round-
  // arched Diocletian windows on the
  // fourth floor, stores with an awning
  // at street level and the main store's
  // entry through the door on the corner
  // chamfer -- the Register's character-
  // defining elements. SIGN AUDIT: the
  // gold frieze band between the fourth
  // and third floors reads
  // 中國國民黨駐加拿大總支部 (Chinese
  // Nationalist League, Canada head
  // office), RIGHT-TO-LEFT as both
  // photographs prove, verified glyph by
  // glyph from the building's own 2025
  // photograph; the generator dealt the
  // band in modern left-to-right order, so
  // a DISCLOSED CORRECTION permuted the
  // master's own twelve glyph cells into
  // the photograph's order (nothing
  // mirrored, redrawn or imported; the
  // same band on the undrawn Pender face
  // is recorded, not transcribed). The
  // small blue plaque on the Gore face
  // could not be glyph-verified from any
  // photograph and is dealt as a plain
  // blue panel -- recorded, not
  // transcribed; the awning's tenant
  // lettering is changeable dressing,
  // recorded, not transcribed. Exactly
  // one lit window ships: a third-floor
  // window, warm amber; its invariant is
  // zone-scoped and disclosed on the
  // receipt (the band glyphs and yellow
  // palette share the amber family).
  // 321.7 m from the anchor.
  // Receipts/RFC004-ART-116.md.
  [297618721, 'chinese-nationalist-league-building'],

  // ART-117: Sparrow Chinatown, 239 Keefer
  // Street (south side of Keefer, mid-block
  // between Columbia and Gore), a MODERN
  // mixed-use building completed 2024 --
  // Rendition Developments, Mallen Gowing
  // Berzins Architecture (MGBA). The City
  // permit record (UDP minutes 2017-09-06,
  // RZ-2017-00703; CHAPC DP-2017-00703):
  // an 8-storey building, retail on the
  // first storey with a mezzanine above,
  // general office on the second and third
  // storeys, 25 market dwelling units on
  // the fourth through eighth, over two
  // levels of underground parking reached
  // by car elevator from the lane; the OSM
  // way agrees (building=apartments,
  // building:flats 25, building:levels 8).
  // STOREY CONFLICT DISCLOSED, not
  // settled: some resale marketing says 9
  // storeys and a strata unit numbered 903
  // exists; the portrait follows the
  // permit record's EIGHT. Earlier project
  // name "Keefer Gardens" (2017 proposal).
  // HERITAGE NEGATIVE: NO CRHP entry for
  // 239 Keefer (the Keefer entries are
  // other addresses -- 135, 218, 658, 828,
  // 1024); the site's predecessor was a
  // single-storey Chinatown Supermarket,
  // demolished for this building. NO
  // Commons photograph of the building
  // exists; the facade is grounded in the
  // building's own MLS listing photographs
  // (R3170614: two aerials of the built
  // building). The KEEFER (north, address)
  // elevation, west at LEFT: light
  // board-formed concrete frame, three
  // bays of full-height dark glass with
  // balconies and dark slat screens, pale
  // blinds in a few windows, dark retail
  // storefronts under flat black canopies,
  // a thick black parapet band, a rooftop
  // terrace with planters and small trees
  // and a set-back penthouse. SIGN AUDIT:
  // NO lettering is portrayed -- no
  // permanent facade lettering is legible
  // on the built building in any
  // photograph; the 2017 PROPOSAL
  // rendering's Chinese-character band was
  // never built and is NOT portrayed; the
  // ground-floor leasing posters are
  // changeable dressing, recorded not
  // transcribed; the neighbours' awning
  // signs stand on their own fabric.
  // Exactly one lit window ships (centre
  // bay); the tight box isolates it with
  // zero strays -- no amber-family fabric
  // competes. 322.3 m from the anchor.
  // Receipts/RFC004-ART-117.md.
  [297614066, 'sparrow-chinatown'],

  // ART-120: Water Street Garage, 12
  // Water Street -- ONE way, ONE 2009
  // development, TWO separately listed
  // heritage buildings under a modern
  // addition (the ART-110 amalgamation
  // pattern). Live OSM way 136571589:
  // building=apartments, addr 12 Water
  // Street V6B 1A5, building:levels 5,
  // description "renovated and added to
  // two adjacent heritage buildings".
  // Two building:part ways subdivide it,
  // each verified against its own
  // register listing: 1381037747 Nagle
  // Brothers Garage (part=commercial,
  // levels 2, art deco, start 1930,
  // heritage:website = CRHP id 2524,
  // wikidata Q102362130 -- verified as
  // THIS building) is the EAST portion;
  // 1381037748 Roberts Building,
  // alt_name Cordage Building
  // (part=commercial, levels 4,
  // architect Hugh Braunton, start 1911,
  // CRHP id 2344, wikidata Q102361884 --
  // verified) is the WEST portion.
  // CRHP 2524 (read in full): Nagle
  // Brothers Garage, 12 Water Street,
  // formally recognized 2003/01/14,
  // built 1930 by McCarter and Nairne
  // for Edgar G. Baynes (Baynes and
  // Horie), operated by the Nagle
  // Brothers; a two-storey concrete
  // structure whose Art Deco front
  // facade is intact; the 1972 H.T.D.
  // Tanner conversion created the inner
  // courtyard. Character-defining:
  // rectangular plan, flat roof,
  // two-storey height; siting on the
  // property lines with Trounce Alley
  // to the SOUTH (so the front, address
  // elevation faces NORTH on Water
  // Street); stepped-profile brackets
  // at the corners of the ground-floor
  // openings; an incised running
  // chevron shadow line; multi-paned
  // 8-over-12 wood-sash windows on the
  // front facade; banks of 12-paned
  // casements on the rear; an inset
  // soldier-course brick band at the
  // front parapet; large-span ground-
  // floor openings; board-formed
  // reinforced concrete. CRHP 2344
  // (read in full): Roberts Building,
  // 18-20 Water Street, recognized
  // 2003/01/14, built 1911, Hugh
  // Braunton -- other names Granville
  // Hotel, Red Cross Rooms, Western
  // Canada Cordage; four storeys plus
  // lower level, Classical Revival,
  // white glazed brick front facade;
  // character-defining: block modillion
  // cornice with egg-and-dart at the
  // parapet and storefront level, four
  // vertical pilasters with ornate
  // capitals, wood-sash pivot windows
  // with double transoms, a projecting
  // centre bay at the storefront.
  // THE DEVELOPMENT: City HBRP report
  // DE408878 (2006-09-01) -- an HRA to
  // restore, retain and construct
  // additions to the "B" listed
  // (Cordage) and "C" listed (Garage)
  // buildings at 12 Water Street to
  // create a SIX-storey building, 34
  // live/work units on floors 3-6,
  // Acton Ostry Architects for The
  // Salient Group. Salient's own
  // project page: "Garage", 34 live/
  // work units, height 6 storeys,
  // completed fall 2009, "melds
  // together the modern addition
  // spread across the former 1930
  // Nagle Brothers garage and the 1890
  // Cordage Building", configured
  // around the Gaoler's Mews
  // courtyard. VHF Site Finder (10-12
  // Water St): one of Vancouver's
  // first parking garages; Nagle Bros
  // operated it until 1937; in the
  // late 1940s it became the Water
  // Street Garage -- the geometry's
  // name is the building's own
  // post-1940s name; 1972 courtyard
  // conversion; rehabilitation of this
  // building and the neighbouring
  // Cordage Building completed 2009.
  // CONFLICTS DISCLOSED, not settled:
  // storeys 5 (the OSM outline's
  // levels tag; a hotel-booking
  // building page's "Levels 5") vs 6
  // (the Council HRA, the developer's
  // own page, a strata listing's "34
  // homes over 6 storeys"; a penthouse
  // unit PH 602 exists) -- the portrait
  // follows SIX, the design record;
  // suites 34 (Council, developer,
  // strata) vs 35 (the booking page);
  // the Cordage Building's date 1911
  // (its register listing and part
  // way) vs the developer's page
  // calling it both "1889" and "1890"
  // in two sentences -- the portrait
  // follows 1911; addresses 12 Water
  // (the amalgamated development and
  // the outline), 10-12 Water (the
  // garage, VHF), 18-20 Water (the
  // Roberts Building, its register).
  // PHOTOGRAPHS (Commons downloads
  // verified by SHA-1 against the
  // Commons API before grounding;
  // judged sequentially, native crops
  // only): "Nagle Brothers Garage 01"
  // -- the building's own photograph
  // at the way's coordinates: the
  // Garage's Water Street facade,
  // pale blue-grey concrete, the
  // painted sign (below), one row of
  // tall sash windows, the addition
  // rising behind the trees -- grounds
  // the EAST portion. "18 Water Street
  // yvr" (EXIF-rotated; read upright):
  // the Roberts Building's white
  // glazed brick facade with its
  // pilasters and cornice and the
  // set-back penthouse above its
  // parapet -- grounds the WEST
  // portion; the red-brick building
  // at 28 Water in the same frame and
  // the grey building at its far edge
  // are NEIGHBOURS, fenced off.
  // "Nagle Brothers Garage 02" is the
  // Gaoler's Mews courtyard INTERIOR
  // (its rooftop GARAGE letters are
  // courtyard fabric on the undrawn
  // interior -- recorded, not
  // transcribed). "Nagle Brothers
  // Garage R", the register's own
  // front-elevation image, shows a
  // two-storey grey stretch whose
  // wide squat sash rhythm does not
  // reconcile with the facade in the
  // building's own photograph -- it
  // grounded nothing.
  // ELEVATION DRAWN: the WATER STREET
  // (north, address) elevation in
  // natural street view -- Garage
  // (east) at LEFT, Roberts (west) at
  // RIGHT, bases aligned on the
  // storefront grade, the 2009
  // addition above both (four grey
  // floors over the Garage, the
  // set-back penthouse over the
  // Roberts parapet). SIGN AUDIT: the
  // painted WATER STREET GARAGE band
  // with 12 centred beneath IS
  // portrayed -- permanent painted
  // facade lettering, glyph-verified
  // on native crops of the photograph,
  // the accepted master and the
  // shipped asset (WATER STREET
  // GARAGE / 12, all glyphs correct).
  // DISCLOSED: in the only sign
  // photograph a street tree occludes
  // the first G of GARAGE and clips
  // the final E; WATER STREET and the
  // 12 are fully legible there, and
  // the word GARAGE is completed from
  // the building's documented name
  // (VHF, above), never from a guessed
  // letterform. Tenant lettering (the
  // coffee bar's window text, blade
  // signs, shopfront names) is
  // changeable dressing -- recorded,
  // not transcribed; the Roberts
  // door numeral 18 is door glass --
  // recorded, not transcribed (the
  // ART-083 rule). BUILD: an ART-110
  // panel join, integer translation
  // only -- panel-g2 (Garage +
  // addition, ACCEPTED: one sash row,
  // exactly one lit window, glyph-
  // perfect sign) and panel-r (Roberts
  // + penthouse, ACCEPTED: no lit
  // windows); panel-g REJECTED (two
  // lit windows, the sash row split
  // into two stacked rows, narrow
  // arched ground openings). Contents
  // 1153x1574 + 969x1785 joined to
  // 2122x1785, then column-repeat
  // +277 and row-repeat +1348 plans
  // (every source line at most twice;
  // lit and sign lines protected at
  // exactly once) to the asset
  // 2399x3133, exactly 2x the draw
  // rect. Background flattening
  // 231,304 + 234,762 px; an interior-
  // slot correction (the ART-116
  // class) filled 10,282 + 3 px where
  // the masters' background leaked
  // through the addition's band
  // courses, from each column's own
  // nearest facade pixel. DISCLOSED
  // JOIN DEFECTS: the panels are dealt
  // at different scales (the Roberts
  // side stands ~13% taller than its
  // neighbour against the real
  // buildings' near-equal rooflines),
  // a plum party slot stands at the
  // seam, and the roofline steps at
  // the join. Exactly one lit window
  // ships -- one of the Garage's tall
  // second-floor sash windows; the
  // tight box isolates exactly 8,094
  // px (field x 494..586, y
  // 2073..2303), zero strays. 324.3 m
  // from the anchor.
  // Receipts/RFC004-ART-120.md.
  [136571589, 'water-street-garage'],

  // ART-121: China Maple Hall -- the
  // main hall of the Dr. Sun Yat-Sen
  // Classical Chinese Garden, 578
  // Carrall Street. Live OSM way
  // 298855113: building=yes, layer=2,
  // roof:colour #898384, name "China
  // Maple Hall", name:zh the three
  // glyphs Hua Feng Tang, alt_name
  // "Hua Feng Tang"; NO levels,
  // address or wikidata tags -- the
  // ART-113 check ran, nothing to
  // distrust or lean on. A ~11.1 x
  // 11.6 m polygon at the garden's
  // north end; it shares its west
  // edge with the Garden Gift Shop
  // (way 298855112, a different
  // building, fenced off), and the
  // Hall of One Hundred Rivers
  // (298855114, the 2004 addition)
  // and the Jade Water Pavilion
  // (1369715860) are different
  // structures, fenced off. The
  // garden's register entry is CRHP
  // id 20664 (read in full) -- and
  // unlike the Moon Gate (ART-119),
  // this hall IS individually named
  // in its character-defining
  // elements: "the form, character,
  // materials and craftsmanship of
  // the built elements in the
  // Garden: China Maple Hall, the
  // double corridor, the Jade Water
  // Pavilion, the Scholar's Study,
  // the Ting"; a free-standing Lake
  // Tai rock in the main courtyard
  // is positioned to direct qi "into
  // the China Maple Hall". The
  // garden was completed in 1986,
  // built by 52 Suzhou artisans in
  // the Ming Dynasty manner --
  // wooden posts, beams, sills and
  // latticework assembled without
  // nails, screws or glue. The hall
  // stands at the north end facing
  // SOUTH onto the China Maple
  // Courtyard (pebble-and-tile
  // flower patterns, the three-metre
  // Taihu rock); it is one of the
  // garden's two furnished rooms, a
  // formal reception hall with a
  // traditional ancestral space
  // (seats for elders, an altar
  // table) and four nan-wood main
  // pillars; a ginkgo (China) and a
  // maple (Canada) are planted
  // outside its door. Name variant
  // disclosed: one garden photo site
  // calls it the "China-Maple
  // Friendship Hall" -- the
  // geometry, the register, the
  // Garden's own site and the
  // building's own plaque all say
  // China Maple Hall. Storeys: ONE
  // (no source states a count; the
  // single-storey form is what
  // every photograph shows).
  // PHOTOGRAPHS judged SEQUENTIALLY
  // (the ART-105 rule), downloads
  // SHA-1-verified against the
  // Commons API: "Dr. Sun Yat-Sen
  // Classical Chinese Garden 17"
  // grounds the SOUTH elevation --
  // the face-on three-bay timber
  // front with the documented
  // ginkgo and maple flanking its
  // door, the ancestral altar table
  // and chairs visible through the
  // open central bay, the pebble
  // courtyard and Taihu rocks in
  // front; "Dr. Sun Yat-Sen
  // Classical Chinese Garden 05" is
  // the view FROM the hall's own
  // eave across that courtyard
  // (grounds the courtyard, not the
  // facade); DSC09829 corroborates
  // the garden's materials (its own
  // subject front is unproven,
  // grounded nothing further); the
  // Jade Water Pavilion photographs
  // (Chinese Garden(Vancouver)10(js),
  // Vancouver Chinatown Classic
  // Gardens, Chinese Gardens in
  // Vancouver Chinatown) depict a
  // pond pavilion, fenced off.
  // ELEVATION DRAWN: the SOUTH
  // (courtyard) elevation -- one
  // storey, three bays of deep
  // red-brown lattice doors and
  // windows with tan lower panels
  // and lattice railings, round
  // red-brown pillars, a broad
  // grey-brown curved tile roof
  // with ridge-end ornaments and
  // bat-motif drip tiles (the
  // register names bat designs on
  // the garden's drip tiles),
  // white plaster wall stubs at the
  // edges, stone steps and terrace.
  // SIGN AUDIT: NO lettering is
  // portrayed. The hall's name
  // plaque hangs on the INTERIOR
  // face above the central doorway,
  // visible only through the open
  // doors in the grounding
  // photograph: two glyphs are
  // legible there (Tang, Feng) and
  // the third (Hua) is cut by the
  // door frame, its identity fixed
  // by the documented name (the
  // way's own name:zh) -- interior
  // lettering, recorded, not
  // transcribed (the ART-120
  // courtyard-letters precedent).
  // BUILD: master-a accepted
  // (master-b rejected: eave ends
  // swept into horns beyond the
  // photographed roofline);
  // background flattening (dist<=30
  // to the family plum) 1,014,093
  // px, an interior-slot correction
  // filled 150 px, columns shed by
  // a uniform stride (the ART-078/
  // 119 precedent) 1751 -> 713 and
  // rows shed 971 -> 844 (stray-
  // bearing rows dropped first, the
  // lit pane's rows protected).
  // Exactly one lit window ships --
  // one lattice pane of the central
  // doors; the tight box isolates
  // exactly 1,552 px (field x
  // 267..305, y 343..443), zero
  // strays. 324.8 m from the anchor.
  // Receipts/RFC004-ART-121.md.
  [298855113, 'china-maple-hall'],

  // ART-122: Sam Kee Building -- 8
  // West Pender Street, the Guinness-
  // record narrowest commercial
  // building in the world. Live OSM
  // way 147226229: building=
  // commercial, building:levels=2,
  // start_date=1913, width=1.5m;
  // heritage:website = CRHP id 2814;
  // wikidata Q4263314 VERIFIED as
  // this building (coordinates inside
  // the way's bbox, P477 = 2814 --
  // the ART-116 outcome). ONE
  // building: a ~28.5 x 1.7 m sliver
  // (the 1913 permit reads 6.19 ft
  // wide, 96.04 ft long), built 1913
  // for Chang Toy's Sam Kee Company
  // (architects Bryan and Gillam)
  // after the City expropriated most
  // of the lot for the Pender
  // widening. CRHP id 2814 (read in
  // full): the shallow envelope;
  // projecting bay windows on the
  // second floor and shop fronts on
  // the ground floor; the sloping
  // roof over the bay windows with a
  // central pediment; the central
  // curved parapet with the date
  // 1913; the wood dado beneath the
  // shopfront windows; blank side
  // walls with single arched ground
  // windows and corner quoins.
  // Ground depth 4 ft 11 in (1.50 m,
  // the way's width tag), upper 6 ft
  // through the bays; the basement
  // runs beneath the sidewalk. Name
  // disclosed: the owner renamed the
  // historic place the "World's
  // Famous Building"; the geometry
  // and register keep Sam Kee
  // Building. Portrait: the PENDER
  // STREET (north, address)
  // elevation, west (Carrall) at
  // LEFT -- black parapet band with
  // gold-trim panels and the arched
  // 1913 panel at centre, pale
  // sloping canopy with a red-brown
  // pediment, one continuous run of
  // red-brown bay windows, dark
  // storefronts with gold pilasters,
  // wicket booths and gold dado
  // grilles. Grounded in the
  // building's own 2024 photographs
  // (SHA-1-verified, judged
  // sequentially; the teal mass
  // behind the parapet is a
  // NEIGHBOUR, fenced off). SIGN
  // AUDIT: the gold serif 1913 IS
  // portrayed, glyph-verified on the
  // photograph, the accepted master
  // and the shipped asset; the white
  // 8 on the transom glass is
  // recorded, not transcribed (the
  // ART-083/120 rule); the Carrall
  // blade sign and all window neon
  // are tenant dressing, recorded
  // not transcribed. Build: master-b
  // accepted (glyph-perfect 1913);
  // master-a rejected (a malformed
  // third date glyph); background
  // flattening, interior-slot
  // correction measured at zero px,
  // a protected shed on both axes
  // (sign and lit lines at exactly
  // once). Exactly one lit window
  // ships -- one pane of the central
  // bay; the lit invariant is scoped
  // to the calibrated flat-core box
  // (the ART-118 precedent): exactly
  // 4,937 px, field x 856..903, y
  // 208..311, zero strays; the
  // family tight box's remaining
  // 11,775 px are this building's
  // own gold trim, disclosed on the
  // receipt. 325.1 m from the anchor.
  // Receipts/RFC004-ART-122.md.
  [147226229, 'sam-kee-building'],

  // ART-119: Moon Gate -- the way is a
  // STRUCTURE, not a whole building: live
  // OSM way 1369715858 is building=roof,
  // layer=2, roof:colour #716c72, the roof
  // polygon (~5.0 x 4.9 m) over the Moon
  // Gate inside the Dr. Sun Yat-Sen
  // Classical Chinese Garden, 578 Carrall
  // Street (garden way 456158488; CRHP id
  // 20664 read in full -- the garden and
  // park, completed 1986, first authentic
  // Ming Dynasty-style scholar's garden
  // built outside China; the Moon Gate is
  // NOT individually named in the
  // register's character-defining
  // elements, disclosed). The gate block
  // touches the Main Courtyard (way
  // 1369715857) on the WEST and the Double
  // Corridor (way 1369715859) on the
  // SOUTH; the Jade Water Pavilion (way
  // 1369715860) stands at the corridor's
  // south end -- its circular screen
  // opening is a DIFFERENT structure,
  // fenced off. The way carries NO levels
  // tag, NO address tag and NO wikidata
  // tag. PHOTOGRAPHS: NO verified face-on
  // photograph of this exact gate could
  // be obtained after an exhausted hunt
  // (disclosed negative, receipt): the
  // portrait's form and materials rest on
  // the OSM record, the register entry
  // and the complex's documented moon-
  // gate type (the Commons through-the-
  // gate photograph -- white plaster wall,
  // circular opening with a grey stone
  // ring, dark wood lattice doors, grey
  // stone threshold step; its Flickr GPS
  // falls outside both garden polygons,
  // so it proves the TYPE, not this gate).
  // Portrait: the WEST elevation facing
  // the Main Courtyard -- white plastered
  // wall, a centred circular opening with
  // a grey stone ring surround, a dark
  // grey tile roof band with upturned
  // eave ends (roof:colour #716c72), dark
  // red-brown wooden lattice doors opened
  // flat against the wall flanking the
  // circle, a grey stone threshold step,
  // and through the opening a dark garden
  // passage with a Taihu rock silhouette
  // and bamboo. SIGN AUDIT: NO lettering
  // is portrayed -- the one photographed
  // wall plaque is illegible and that
  // photograph's gate identity is
  // unproven, so the plaque is OMITTED
  // entirely, recorded, not transcribed.
  // Exactly one lit element ships: a warm
  // amber paper lantern glowing in the
  // passage inside the circle (the gate
  // has no windows; the tight box
  // isolates 2,857 px on the master and
  // the shipped uniform-stride shed keeps
  // exactly 161 px of it, field x
  // 168..187, y 210..241, zero strays --
  // the shed and the rejected detail-drop
  // build are disclosed on the receipt).
  // 324.0 m from the anchor.
  // Receipts/RFC004-ART-119.md.
  [1369715858, 'moon-gate'],
  // ART-118: Brixton Flats, 303 East
  // Pender Street (north side of Pender
  // at the NE corner of Gore), a MODERN
  // six-storey woodframe Passive House
  // rental building with retail at grade,
  // completed 2018 -- GMC Projects
  // (developer), Gair Williamson
  // (architect; City CHAPC agenda
  // 2015-10-13, DE 418996, the site
  // formerly addressed 450 Gore Street).
  // City Council supported the rezoning
  // (RT-3 to CD-1) on 2015-03-03 for "a
  // six storey mixed use building with
  // retail at grade and secured rental
  // residential units above". The JLL
  // offering brochure: 56 suites (30
  // studio / 11 1-bed / 9 2-bed / 1
  // 2-bed+den / 5 3-bed), site 9,526 sq
  // ft, Lot A Block 71 DL 196 Plan
  // EPP51092, 20 underground stalls,
  // Passive House certified; ground
  // retail in three units (Kevin & Kevin
  // Juice Bar & Coffee, GlosSalon,
  // Barbara Restaurant -- Barbara's own
  // address is 305 East Pender).
  // CONFLICTS DISCLOSED, not settled:
  // suites 56 (JLL) vs 59 (Changing
  // Vancouver); completion 2018 (JLL and
  // most listings) vs "built in 2017"
  // (apartments.com); storeys SIX (JLL,
  // the City rezoning, Changing
  // Vancouver) vs a Zillow listing field
  // "Stories: 5" -- the portrait follows
  // SIX. The OSM way carries NO
  // building:levels tag and no wikidata
  // tag. HERITAGE NEGATIVE: NO CRHP entry
  // for 303 East Pender; the 2018
  // building is new-build. Site history
  // (Changing Vancouver): a gas station
  // stood at 303 in 1929 (C Tanyski),
  // then garage/welders/cartage uses and
  // a Gulf station by 1968, vacant for
  // years before this building; the site
  // was also referenced as 301 East
  // Pender in the past. The rezoning
  // carried a Council condition for a new
  // mural on the building's EAST wall,
  // above the Lee Benevolent Association
  // building (313 East Pender, the east
  // neighbour) -- the east elevation is
  // not drawn here; the mural is
  // recorded, not portrayed. The PENDER
  // (south, address) elevation, west at
  // LEFT: light warm-grey brick, five
  // residential rows of paired windows in
  // deep mustard-yellow recessed frames
  // (the third column from the west wider,
  // with frosted white spandrel panels),
  // a tall ground floor with a continuous
  // mustard-yellow fascia band, frosted
  // teal-green storefront glazing and a
  // recessed residential entrance toward
  // the east end, a thin pale parapet
  // coping. SIGN AUDIT: NO lettering is
  // portrayed -- no permanent facade
  // lettering or address numerals are
  // legible on this elevation in any
  // photograph inspected (native crops of
  // the JLL cover photograph and the
  // Changing Vancouver photograph were
  // checked); the purple Barbara blade
  // sign at the west end is dealt as a
  // plain purple panel, its tenant
  // lettering recorded, not transcribed;
  // the tenants' fascia signage and the
  // ground-floor leasing posters are
  // changeable dressing, recorded, not
  // transcribed. Exactly one lit window
  // ships (third residential row, first
  // column); its invariant uses the
  // flat-core box disclosed on the
  // receipt -- the mustard-yellow frames
  // share the amber family (the ART-111/
  // 116 situation). 323.6 m from the
  // anchor. Receipts/RFC004-ART-118.md.
  [963624584, 'brixton-flats'],

  // ART-123: Swift Canadian Packing House
  // Extension -- way 136251324 is the
  // 1918 two-storey EAST ADDITION of the
  // Swift Canadian Packing House and
  // Office Building (CRHP id 2523, read
  // in full; the register lists the whole
  // complex at 21 Water Street and names
  // this fabric in its character-defining
  // elements: the two-storey flat-roofed
  // block to the east, stepped parapets,
  // precast concrete sills, brick and
  // concrete raised cross patterns on the
  // addition, tan brick on the addition's
  // two main facades, triple assembly
  // double-hung 3-over-1 wood sash
  // windows, ghosting of 'Swift Canadian
  // Co.' signs). The PARENT six-storey
  // main block is the neighbouring way
  // 136251338 ('The Packing House', 21
  // Water Street, wikidata Q102361160 =
  // the whole complex, P477 = 2523) --
  // a different polygon sharing the
  // party edge, fenced off. This way
  // carries NO wikidata tag of its own
  // (the ART-113 check ran). ADDRESSES
  // DISCLOSED: 1 Water Street (OSM, this
  // way; gastown.org for the complex)
  // vs 21 Water Street (register; the
  // parent way). Portrait: the EAST
  // elevation facing Maple Tree Square,
  // south (Water Street) at LEFT --
  // stepped parapet with concrete
  // coping, recessed concrete panels,
  // a frieze band of raised brick
  // crosses and iron tie plates, ONE
  // row of three triple 3-over-1 sash
  // windows in mauve-brown frames with
  // soldier-course lintels, corner
  // blocks and concrete sills, a tall
  // plain tan-brick field, and the
  // ground-floor restaurant storefront
  // with plain black awnings. Grounded
  // in the operator's own gallery
  // photograph of this elevation (Low
  // Tide Properties, 2022), the CRHP
  // oblique and the 1944 VPL photograph
  // (judged sequentially; the Commons
  // hunt was cut off by an HTTP 429
  // rate-limit stop, disclosed on the
  // receipt; the operator's second
  // gallery photograph depicts the
  // PARENT's Water Street facade and
  // was fenced to corroboration).
  // SIGN AUDIT: NO lettering portrayed
  // -- the documented 'Swift Canadian
  // Co.' ghost signs are not glyph-
  // legible on this elevation in any
  // photograph that could be inspected
  // (native crops of the frieze band
  // read clean brick), so they are
  // recorded, not transcribed; the
  // tenant awning lettering is dressing,
  // recorded not transcribed. Build:
  // master-a accepted (stepped parapet,
  // crosses, panels, one lit window);
  // master-b rejected (single windows
  // for the documented triple
  // assemblies, a siding-textured
  // field); a disclosed WINDOW-ROW
  // DELETION removes master-a's second
  // dealt window row (the ART-114/117
  // floor-unit class) so the portrait
  // carries the documented ONE upper
  // floor; background flattening;
  // interior-slot correction 103 px;
  // growth plans on both axes (every
  // source line at most twice, the lit
  // window's lines at exactly once).
  // Exactly one lit window ships (the
  // middle triple window); the lit
  // invariant uses the calibrated
  // flat-core box (the ART-122
  // precedent): exactly 15,798 px in
  // the window's 7 sash components,
  // field x 478..614, y 1551..1768,
  // zero strays; the family tight box's
  // 31,207 px are this building's own
  // amber-family tan brick and panels,
  // disclosed on the receipt. 326.4 m
  // from the anchor.
  // Receipts/RFC004-ART-123.md.
  [136251324, 'swift-canadian-packing-house-extension'],

  // ART-124: Tweedale Block -- way
  // 297424755 is ONE building, the
  // four-storey Edwardian rooming house
  // at 341 East Hastings Street (live
  // OSM: building=apartments, levels=4,
  // start_date=1915, architects
  // Thornton; Jones, heritage:website =
  // CRHP 8510). WIKIDATA VERIFIED:
  // Q130384449 = this building (label
  // 'Tweedale Block', P477 = 8510,
  // coordinates inside the way's bbox,
  // address 341 East Hastings Street,
  // identifier DhRs-501 -- the ART-116/
  // 122 outcome, not the ART-113 trap).
  // CRHP id 8510 read in full (built
  // c. 1915 by Baynes and Horie to a
  // design by Thornton and Jones for
  // Cyril Tweedale; rooming house:
  // Olympia Rooms, later Olympia Hotel,
  // until 1987, then Sunlight Hotel;
  // character-defining elements include
  // the glazed brick front facade, sheet
  // metal spandrels with central
  // cartouche with initials, keystone
  // at centre of each pair of upper
  // storey windows, heavy sheet metal
  // cornice with brackets, and the
  // building name in sheet metal
  // between keystones, set in an ovoid
  // block just under the cornice).
  // DATE DISCLOSED, not settled: c. 1915
  // (register; OSM start_date;
  // wikidata) vs 1910 (a 2025 Vancouver
  // Sun article) -- the portrait and
  // registry follow the register. The
  // red-brick neighbour at the west
  // (337-339 East Hastings) is a
  // different building, fenced off.
  // Portrait: the SOUTH (East Hastings,
  // address) elevation, west at LEFT --
  // bracketed sheet-metal cornice, the
  // name panel, three upper floors of
  // paired windows in dark brown frames
  // with scrolled pediments, two
  // spandrel rows, an orange-ochre
  // ground band over a grey frieze, red
  // brick piers, a dark storefront and
  // the recessed west entry. Grounded
  // in the building's own Commons
  // photographs 'Tweedale Block 01/02'
  // (SHA-1-verified against the Commons
  // API, judged sequentially with
  // native PIL crops). SIGN AUDIT: the
  // name panel TWEEDALE / BLOCK IS
  // portrayed -- permanent facade
  // lettering, register character-
  // defining, glyph-verified on native
  // crops of the photograph, the
  // accepted master and the shipped
  // asset; the red CT monogram in the
  // spandrel cartouches (Tweedale's
  // initials, register character-
  // defining) is likewise portrayed and
  // glyph-verified the same way; the
  // SUNLIGHT HOTEL entry sign, the
  // vertical ROOMS sign and all
  // storefront tenant signage are
  // dressing, recorded not transcribed.
  // Build: master-a accepted (glyph-
  // perfect name panel and monograms,
  // correct three upper floors, one lit
  // pane); master-b rejected (four dealt
  // residential floors for the
  // documented three, single wide
  // windows for the documented pairs);
  // background flattening; interior-
  // slot correction measured at ZERO
  // px; a protected column shed and a
  // row growth plan (sign-ink and lit
  // lines protected, every source line
  // at most twice). Exactly one lit
  // window ships (top floor, left
  // pane); the lit invariant uses the
  // calibrated flat-core box (the
  // ART-122/123 precedent): exactly
  // 4,680 px, one component, field
  // x 64..112, y 494..590, zero strays;
  // the family tight box's 31,947 px
  // include this building's own amber-
  // family orange-ochre ground band,
  // disclosed on the receipt. 326.9 m
  // from the anchor.
  // Receipts/RFC004-ART-124.md.
  [297424755, 'tweedale-block'],

  // ART-125: Chinatown Plaza -- way
  // 136962423 is ONE complex, the
  // city-owned Chinatown Plaza at 180
  // Keefer Street (live OSM: building=
  // retail, building:levels=4, material=
  // brick, shop=mall; NO wikidata or
  // heritage tags -- nothing to distrust
  // and nothing to lean on). Two
  // building:part ways inside it: the
  // parkade (1364594931, levels=4, west)
  // and the retail block (1364594933,
  // levels=3, east). NO register entry
  // exists: no CRHP listing (the search
  // hit is 218 Keefer Street, a
  // different building), not on the
  // Vancouver Heritage Register; it
  // stands in the Chinatown Historic
  // District. Opened fall 1995,
  // architect Joe Y. Wai (the Chinatown
  // Parkade and Plaza). DISCLOSED
  // conflicts: AIBC dates the parkade
  // 2002 vs 1995 everywhere else -- the
  // portrait follows 1995; Global News
  // calls it a seven-storey parkade vs
  // OSM levels=4 and its own aerial
  // photograph -- the portrait follows
  // OSM and the photographs. Portrait:
  // the NORTH (Keefer Street, address)
  // elevation, west at LEFT -- the
  // brick clock tower and the plain
  // blade-sign panel at the west end,
  // three open parkade deck levels over
  // blue-framed ground storefronts, the
  // retail block's tan stucco window
  // bands, its diamond medallion bay
  // and Chinese tile roof trim. Grounded
  // in the building's own photographs
  // (Commons 'Vancouver Chinatown 21',
  // the Global News aerial still, the
  // night market photograph -- downloads
  // hash-verified, judged sequentially
  // with native PIL crops). SIGN AUDIT:
  // NO lettering is portrayed -- the
  // blade sign's glyph-verified header
  // and the entrance awning's lettering
  // are dressing on a projecting sign
  // and an awning (the ART-118/122
  // rule); the sign is dealt as a plain
  // panel of stacked yellow discs, the
  // medallion as a plain decorative
  // panel (no glyphs exist on it), all
  // tenant signage recorded not
  // transcribed. Build: six generated
  // panels joined by integer
  // translation only; background
  // flattening; interior plum pockets
  // measured (282,308 px) and classified
  // dealt background / see-through
  // texture -- the ART-120 leak class
  // measured ZERO, correction 0 px; a
  // disclosed 6-px recolour of
  // medallion-frame gold that fell in
  // the lit pane's flat-core box;
  // uniform-stride growth, every source
  // line at most twice. Exactly one lit
  // window ships (retail upper band);
  // the lit invariant uses the
  // calibrated flat-core box: exactly
  // 44,056 px, one component, field
  // x 5381..5622, y 745..983, zero
  // strays; the family tight box's
  // 1,564,262 px include this building's
  // own amber-family tan stucco and
  // yellow tiles, disclosed on the
  // receipt. 329.0 m from the anchor.
  // Receipts/RFC004-ART-125.md.
  [136962423, 'chinatown-plaza'],

  // ART-126: The Edge -- way 255837632
  // is ONE building, the live/work
  // strata The Edge at 289 Alexander
  // Street (live OSM: building=
  // residential, building:levels=12,
  // addr 289 Alexander Street V6A 4H6,
  // note tag: one of few Live-Work
  // buildings in Vancouver; NO wikidata
  // or heritage tags -- nothing to
  // distrust and nothing to lean on).
  // Strata LMS3818, built 1999, concrete
  // construction, 165 homes; ~7,000 sq
  // ft of workshop/studio amenity space
  // (woodshop, metal shop, pottery,
  // print, darkroom, recording studios).
  // HERITAGE NEGATIVE, stated plainly:
  // NO CRHP entry (the register's
  // Alexander Street hits are 25
  // Alexander and 475 Alexander --
  // different buildings) and not on the
  // Vancouver Heritage Register.
  // DISCLOSED conflicts: storeys 12
  // (OSM) vs 11 (MLS building data) vs
  // 10 (a rental listing) -- the
  // portrait follows the photographs;
  // units 165 (strata/MLS-derived) vs
  // 120 (the rental listing). Portrait:
  // the SOUTH (Alexander Street,
  // address) elevation, west at LEFT --
  // the red-brown brick west wing with
  // recessed balcony loggias and its
  // narrow window strip, the central
  // pale glazed bay (curtain wall with
  // ribbed spandrel bands), the brick
  // east wing of punched white-framed
  // windows, the set-back penthouse
  // level, the entrance recessed under
  // the glazed bay between concrete
  // planters, and the ground-floor
  // louvre panel in the east wing.
  // Grounded in the building's own
  // photograph (the MLS R3165969
  // gallery's street elevation,
  // download hash-verified, judged
  // sequentially with native PIL
  // crops); a gallery photograph of the
  // St. Lawrence restaurant building is
  // a NEIGHBOUR, fenced off, and the
  // rooftop parking-court photograph
  // grounds the roof character only.
  // SIGN AUDIT: NO lettering is
  // portrayed -- no permanent facade
  // lettering is glyph-verifiable in
  // any inspectable photograph; the
  // entrance transom numerals are
  // recorded, not transcribed (the
  // ART-118 rule), and storefront
  // posters are dressing. Build: six
  // generated panels joined by integer
  // translation only (3 cols x 2 rows,
  // per-column stacking; disclosed base
  // shortfalls of 132 and 33 background
  // rows under the west and centre
  // columns; a disclosed roofline step
  // at the east penthouse fragment);
  // background flattening (1,161,864
  // px); interior plum pockets measured
  // (52,282 px) and classified dealt
  // window glass, loggia depth and
  // see-through texture -- the ART-120
  // leak class measured ZERO, correction
  // 0 px; uniform-stride line plans to
  // exactly 2x the draw rect (3868x4519),
  // every source line used at most
  // twice; the built asset passed
  // visual audit (the ART-119 rule).
  // Exactly one lit window ships (a
  // glazed-bay pane). The lit invariant
  // is field-scoped (the ART-111/116
  // precedent): the calibrated flat-core
  // box (r 200..240, g 125..170, b
  // 55..100, r-b>=115, r-g>=55 --
  // calibrated to the pane's measured
  // fill (219,144,77); the brick sits at
  // g<=110 and is excluded) counts
  // exactly 23,101 px, ALL inside the
  // pane field x 1853..2064, y
  // 2702..2917, zero outside it.
  // 329.7 m from the anchor.
  // Receipts/RFC004-ART-126.md.
  [255837632, 'the-edge'],
  // ART-127: Double Corridor -- way 1369715859
  // is a STRUCTURE, not a whole building:
  // a roof polygon (live OSM: building=
  // roof, layer=2, roof:colour #716c72,
  // NO levels, address or wikidata tags)
  // over the covered double corridor of
  // the Dr. Sun Yat-Sen Classical Chinese
  // Garden, 578 Carrall Street. The bent
  // band (~10.3 m E-W x 15.0 m N-S, two
  // roughly parallel N-S runs) runs from
  // the Moon Gate (way 1369715858, its
  // north neighbour) south to the Jade
  // Water Pavilion, crossing the pond's
  // north arm. CRHP id 20664 covers the
  // Garden + Park complex and names "the
  // double corridor" INDIVIDUALLY in its
  // character-defining elements (the
  // ART-121 pattern, not the Moon Gate's
  // omission): "A double corridor
  // separates the Scholar's Garden from
  // the 'strolling' landscape of the
  // Park, crossing a pond that links the
  // two spaces"; leak windows, bat drip
  // tiles and nail-less timber joinery
  // are likewise character-defining.
  // Documented: the corridor is laid out
  // in a zigzag so the whole path is
  // never seen at once; the garden's 43
  // leak windows are each of a different
  // design. NO source states a storey
  // count; the photographs show one
  // storey, stated plainly (the ART-121
  // precedent). FENCED OFF: the Moon
  // Gate, China Maple Hall, Jade Water
  // Pavilion, Ting, Hall of One Hundred
  // Rivers, Scholar's Study and Garden
  // Gift Shop -- different structures.
  // Portrait: the WEST (garden/pond-
  // facing) elevation, north at LEFT --
  // the dark grey tile roof with
  // upturned ends stepping up at the
  // south end, the far run's white
  // parapet band with tile coping behind
  // the roof (the "double" reading), the
  // red-brown meander fret frieze, the
  // open colonnade of red-brown pillars,
  // the white dividing wall carrying
  // leak windows of DIFFERENT patterns
  // (square interlaced lattice, quatre-
  // foil, octagonal), one railed bay
  // (the pond crossing), the low white
  // plinth on a grey stone base. Grounded
  // in photographs of the corridor
  // itself: the SHA-1-verified Commons
  // "Garden 05" (the corridor's west
  // face + pond crossing, native PIL
  // crops) and a visitor blog's face-on
  // elevation from across the pond + its
  // leak-window close-up. DISCLOSED HUNT
  // LIMIT: the Commons API returned HTTP
  // 429 mid-hunt and stayed stopped (the
  // ART-123 precedent); the facade rests
  // on the already-verified on-disk
  // Commons file and the blog's own
  // photographs. SIGN AUDIT: NO lettering
  // is portrayed -- none is documented or
  // photographed on the corridor (the
  // pavilion's interior plaques are the
  // pavilion's fabric, fenced off).
  // Build: master-a accepted (master-b
  // rejected: a plum see-through bay and
  // no double-run reading); background
  // flattening (327,914 px); interior
  // plum pockets measured ZERO; one
  // disclosed targeted correction --
  // 1,985 px of lavender gable cheek at
  // the roof step recoloured to the
  // parapet band's own sampled tone (the
  // ART-125 precedent); the railed bay's
  // lattice is dealt as a diamond lattice
  // where the photographs show a meander
  // lattice -- a disclosed dealt
  // variation; uniform-stride column
  // shed + uniform row growth to exactly
  // 2x the draw rect (659x1035), every
  // source line used at most twice; the
  // built asset passed visual audit (the
  // ART-119 rule) -- the vertical stretch
  // is the draw rect's own. Exactly ONE
  // lit element ships: one leak window
  // (the quatrefoil) glowing amber --
  // lantern light through the lattice,
  // the corridor's documented light path
  // (the ART-119 lantern rule: the
  // structure has no conventional
  // windows). The lit invariant: the
  // tight box counts exactly 2,180 px on
  // the asset, ALL inside the window
  // field x 312..343, y 575..791, zero
  // strays (the shed's stride subset of
  // the master's 6,628 px, disclosed).
  // 334.2 m from the anchor.
  // Receipts/RFC004-ART-127.md.
  [1369715859, 'double-corridor'],
  // ART-128: Portland Hotel -- way
  // 224056913 is ONE building, the NEW
  // Portland Hotel, 20 West Hastings
  // Street (live OSM: building=hotel,
  // building:levels=10, building:flats
  // =88, amenity=social_facility,
  // operator Portland Hotel Society
  // Community Services Society; the
  // operator:wikidata tag Q17092512
  // denotes the OPERATOR society, not
  // the building -- checked, not
  // inherited (the ART-123 rule); the
  // building carries NO wikidata or
  // heritage tag of its own). Ten
  // storeys of supportive housing by
  // Nick Milkovich Architects Inc.
  // with Arthur Erickson, landscape
  // Cornelia Hahn Oberlander, on a
  // City-owned site leased to the
  // Portland Hotel Society (the 1997
  // council lease report). HERITAGE
  // NEGATIVE stated plainly: NO CRHP
  // entry for this building and not
  // on the Vancouver Heritage
  // Register. NAME TRAP (the ART-092
  // pattern): CRHP id 5095, the
  // Pennsylvania Hotel, 412 Carrall
  // Street (1906, William T.
  // Whiteway), lists "Portland Hotel"
  // among its OTHER NAMES -- that
  // building was once called the
  // Portland and PHS bought it in
  // 2001 for restoration; it is a
  // DIFFERENT building, fenced off
  // entirely, as are its photographs.
  // The society's name descends from
  // the ORIGINAL Portland Hotel (the
  // 1991 DERA conversion named after
  // Portland, Oregon; PHS founded
  // 1993); PHS's own listing for this
  // building: "Named after our first
  // establishment"; City records call
  // it the NEW Portland Hotel.
  // CONFLICTS DISCLOSED, not settled:
  // completed 1999 (Guidebook to
  // Contemporary Architecture in
  // Vancouver; Canadian Architect;
  // TCLF "relocated a short distance
  // in 1999") vs 2000 (City Non-
  // Market Housing Inventory; the
  // City's 2007 supportive-housing
  // strategy; the Erickson obituary);
  // storeys 10 (OSM; City strategy;
  // TCLF; a 2023 City DP report) vs
  // 9 (one press account); units 86
  // (City inventory + strategy) vs
  // 87 (a 1998 City program doc; one
  // press account) vs 88 (OSM flats;
  // the 2023 DP report); the 1997
  // lease report's 72 units are a
  // planning-stage number. Portrait
  // follows 10 storeys. FENCED OFF:
  // the Pennsylvania Hotel (above);
  // the Burns Block, 18 West Hastings
  // (ART-113's building -- the
  // Commons "18 West Hastings" photo
  // depicts IT, not this way); the
  // white-brick neighbour at the
  // grounding photograph's left edge.
  // Portrait: the NORTH (West
  // Hastings, address) elevation,
  // west at LEFT -- pale silvery-grey
  // vertically ribbed metal panel
  // cladding (the Guidebook's "robust
  // metal cladding" and "variegated
  // street elevation"), four
  // projecting glazed bay stacks with
  // warm bronze-brown spandrel
  // panels, narrow vertical slit
  // windows in the flat fields, the
  // top two floors stepped back under
  // a sloped metal mansard cap with
  // dormer windows, the tall glazed
  // cafeteria ground floor with a
  // recessed central entrance.
  // Grounded in the OPERATOR'S OWN
  // photograph of this elevation
  // (PHS's Portland Hotel listing,
  // sha256 8f28ab44...) judged
  // sequentially with native PIL
  // sampling, plus the Guidebook's
  // description; the Commons
  // geosearch's two panoramio "Skid
  // Row" frames depict East Hastings
  // scenes (junk GPS, fenced), and
  // no Commons file depicts this
  // building. SIGN AUDIT: NO
  // lettering portrayed -- no
  // permanent facade lettering is
  // documented or glyph-legible in
  // the grounding photograph (the
  // bunting flags across the bays
  // are dressing). Build: master-a
  // accepted (master-b rejected:
  // square punched windows dealt
  // across the flat fields where the
  // photograph carries only slit
  // windows, three bay stacks for
  // the photographed four-plus, the
  // entrance dealt at the far left);
  // background flattening (144,131
  // px); interior plum pockets 1,749
  // px in 334 components, largest 53,
  // classified anti-alias speckle in
  // the glass/mullion texture -- the
  // ART-120 leak class measured
  // ZERO, correction 0 px; uniform
  // growth plans on both axes (lit
  // lines at exactly once, every
  // other line at most twice) to
  // exactly 2x the draw rect
  // (2479x2458); the built asset
  // passed visual audit (the ART-119
  // rule). LIT INVARIANT HONESTLY
  // SCOPED (the ART-122/125
  // precedent): the bronze spandrels
  // are amber-family -- the family
  // tight box counts 94,192 px on
  // the asset (disclosed); the
  // calibrated flat-core box
  // (r>=242, g 175..215, b 70..125,
  // r-b>=125; the pane's fill median
  // (253,190,114) against the
  // spandrels' (235,158,121))
  // isolates exactly 1,157 px in the
  // one lit pane's 8 mullion
  // components, ALL inside field
  // x 857..985, y 771..823, zero
  // strays. 334.9 m from the anchor.
  // Receipts/RFC004-ART-128.md.
  [224056913, 'portland-hotel'],

  // ART-129: Dr. Sun Yat Sen
  // Classical Chinese Garden Gift
  // Shop -- way 298855112, the gift
  // shop building of the Dr. Sun
  // Yat-Sen Classical Chinese
  // Garden, 578 Carrall Street.
  // Live OSM: building=yes,
  // shop=gift, roof:colour #8a8889,
  // toilets=yes; NO levels, street
  // address or wikidata tags --
  // the ART-113 check ran, nothing
  // to distrust or lean on. ONE
  // building, ~22.7 x 11.6 m along
  // the garden's north edge, its
  // east edge shared with China
  // Maple Hall (298855113, ART-121);
  // the Hall of One Hundred Rivers
  // (298855114), the Ting, Moon
  // Gate, Double Corridor, Jade
  // Water Pavilion and Scholar's
  // Study are different structures,
  // fenced off. The garden's
  // register entry is CRHP id
  // 20664 (read in full): the Gift
  // Shop is NOT individually named
  // in its character-defining
  // elements (the ART-119 pattern,
  // not ART-121/127) -- the named
  // built elements are China Maple
  // Hall, the double corridor, the
  // Jade Water Pavilion, the
  // Scholar's Study and the Ting;
  // the register does name the
  // enclosure by high white walls
  // with leak windows and bat
  // designs on the drip tiles. The
  // shop trades as the Eight
  // Treasures Gift Shop (the
  // operator's name -- disclosed,
  // not adopted; the registry
  // keeps the geometry name).
  // STOREYS: no source states a
  // count; every photograph shows
  // one storey, stated plainly.
  // Portrait: the NORTH (lane)
  // elevation, west at LEFT -- the
  // shop's public face, grounded
  // in the Commons series
  // photograph 01 (sha1
  // 84700027...) and the Commons
  // Entrance photograph (sha1
  // e2a4545b...) for the west end:
  // white plaster wall, grey stone
  // base, dark tile coping, the
  // roof stepping up in receding
  // tiers over the west end, three
  // large pierced ribbon-lattice
  // leak windows, four smaller
  // triangular-lattice leak
  // windows, one small red-brown
  // door under a tiled hood at the
  // east end. SIGN AUDIT: the
  // bronze plaque (a pavilion
  // motif over four glyphs reading
  // Zhongshan Gongyuan left to
  // right, as installed) and the
  // wall letters DR. SUN YAT-SEN /
  // CLASSICAL / CHINESE / GARDEN
  // below it ARE portrayed --
  // permanent lettering, glyph-
  // verified from the Entrance
  // photograph's native crops; the
  // G of GARDEN is worn to a ghost
  // in the photograph and the word
  // is completed from the
  // documented name, disclosed
  // (the ART-120 rule). The west
  // face's 578 / CARRALL STREET
  // letters stand on an undrawn
  // elevation: recorded, not
  // transcribed. The garden
  // entrance door's wall letters
  // and stone tablet stand on the
  // Carrall lane wall, not on this
  // building: recorded, not
  // transcribed. BUILD: master-c
  // accepted (master-a rejected --
  // its plaque glyphs deal a
  // different text and its windows
  // run full-height; master-b
  // rejected -- both window groups
  // dealt in wrong shapes, roof
  // tiers swept into horns); one
  // disclosed targeted correction
  // returned the generator's base
  // stoop and plinth extension
  // west of the documented west
  // face to plum (lit asserted
  // unchanged); background
  // flattening 351,209 px; interior
  // plum pockets ZERO; a uniform-
  // stride column shed 2479 ->
  // 1451 and a row growth plan
  // (lit rows exactly once) 667 ->
  // 859 to exactly 2x the draw
  // rect (1451x859); dealt
  // variation disclosed: the
  // windows are dealt longer and
  // lower than the photographs'
  // upper-band placement. LIT
  // INVARIANT: the middle large
  // leak window glows amber behind
  // its white lattice (the ART-127
  // leak-window device); the tight
  // box isolates exactly 3,742 px
  // on the asset, ALL inside field
  // x 500..568, y 420..713, zero
  // strays. 335.6 m from the
  // anchor.
  // Receipts/RFC004-ART-129.md.
  [298855112, 'garden-gift-shop'],

  // ART-130: UBC Learning Exchange
  // -- way 295869694, 612 Main
  // Street, Vancouver BC V6A 2V3.
  // Live OSM: building=yes,
  // amenity=university,
  // addr:housenumber 612,
  // addr:street Main Street; the
  // email/website/phone tags are
  // the TENANT program's; NO
  // levels, wikidata or heritage
  // tags -- the ART-113 check ran,
  // nothing to distrust or lean
  // on. ONE building: a closed
  // rectangle ~35.9 x 8.4 m, Main
  // Street frontage west, rear
  // lane east; the north and
  // south neighbours' polygons
  // overlap its lot lines (party
  // walls) -- way 295869693 north
  // (levels=4, the Keefer-corner
  // turret building) and way
  // 295869695 south, both fenced
  // off, as is the Chinatown
  // Plaza mass behind the lane.
  // The geometry's name is the
  // TENANT, not the building (the
  // ART-109 pattern): the UBC
  // Learning Exchange (est. 1999;
  // first storefront at 121 Main
  // in 2000 -- a different
  // building, fenced) moved here
  // ~2008. The building itself is
  // an early-1900s red-brick
  // block: T. Edwards & Co.,
  // undertakers, stood at 612
  // Main by 1919, and the
  // Heritage Vancouver permits
  // database carries permit A-139
  // (1921-01-28) to T. Edwards &
  // Company, $200, Office/Store
  // repairs -- the building
  // already stood; no original
  // construction permit is in the
  // database and no architect was
  // found (negative stated
  // plainly). HERITAGE NEGATIVE,
  // proven two ways: the City's
  // heritage-sites dataset
  // distance query (300 m)
  // returned 83 register sites,
  // none at 612 Main; the full
  // CRHP Vancouver list carries
  // no 612 Main and no Learning
  // Exchange -- not on the
  // Vancouver Heritage Register,
  // no CRHP entry. Name traps
  // fenced: secondary sources'
  // 'UBC Learning Centre' variant
  // is disclosed, not adopted;
  // the Exchange's future home at
  // 315 Main (opening 2029) is a
  // different building -- its
  // renderings are not this
  // building (the ART-117 rule).
  // STOREYS: three -- UBC's own
  // Oct 2020 description ('the
  // three-story, red brick
  // building near Main and Keefer
  // ... UBC-blue awning'),
  // corroborated by both
  // photographs (ground floor,
  // arched second floor, set-back
  // third level with terrace).
  // Portrait: the WEST (Main
  // Street) elevation, north at
  // LEFT -- the building's only
  // public elevation; the long
  // north/south faces are party
  // walls with no public
  // elevation and no photographs.
  // Composed across the draw rect
  // per family convention (the
  // rect follows the footprint's
  // long axis; the ART-122
  // precedent). Grounded in the
  // operator's own photograph
  // (learningexchange.ubc.ca,
  // photos by Paul Joseph --
  // ground floor, awning, second
  // floor feet) and the Commons
  // Keefer & Main photograph
  // (sha1 b1ac81e7... -- upper
  // floors, terrace and penthouse
  // in native crops): red brick;
  // ground floor THREE round
  // arches (a recessed plain
  // light-grey door, black
  // glass entrance doors, an
  // arched display window); the
  // UBC-blue awning above; second
  // floor THREE tall round-arched
  // windows, the centre widest;
  // the set-back third level a
  // roof terrace with a dark
  // railing (horizontal rails,
  // pale translucent panels), a
  // white penthouse with dark
  // windows, a sloped dark tile
  // roof, and a taller brick pier
  // at the south end. SIGN AUDIT:
  // no lettering portrayed. The
  // awning's crest and 'UBC
  // Learning Exchange' lettering
  // are tenant applied signage
  // (dressing) -- the awning is
  // dealt as a plain blue band
  // (the ART-118/125 plain-panel
  // precedent). The entrance
  // transom's 612 numerals are
  // entrance-glass text: recorded,
  // not transcribed (the ART-083
  // rule). Door posters, display
  // contents and newspaper boxes
  // are dressing. BUILD: master-a
  // accepted (master-b rejected --
  // the penthouse dealt as a
  // white slope with a tile
  // fringe, its windows half-
  // hidden behind the railing;
  // master-c rejected -- the
  // penthouse dealt as a gable-
  // front house and the content
  // clipped at the frame's top
  // edge; master-d rejected --
  // the penthouse wall dealt as
  // the roof slope itself with
  // its windows clustered at the
  // south end, against the
  // photograph's flat white wall
  // with glazing toward the north
  // end); background flattening
  // 212,355 px; interior plum
  // pockets 8,394 px in 6
  // components, ALL in the
  // terrace-railing band at the
  // north end -- dealt see-through
  // where the railing stands in
  // front of open sky (the
  // penthouse is narrower than
  // the terrace), classified, not
  // a leak (the ART-120 measure-
  // and-classify rule); a column
  // growth plan (lit columns
  // exactly once, every other
  // column <=2x -- the ART-128
  // plan) 1232 -> 2300 and a
  // uniform-stride row shed
  // (the ART-129 precedent) 1224
  // -> 655 to exactly 2x the draw
  // rect (2300x655). Dealt
  // variation disclosed: the grey
  // door is dealt with a shallow
  // arched top; the photograph's
  // door leaf is flat-topped.
  // LIT INVARIANT: the centre
  // second-floor arched window
  // glows amber (one lit window);
  // the tight box isolates
  // exactly 12,174 px on the
  // asset, ALL inside field
  // x 1065..1234, y 229..361,
  // zero strays. 335.8 m from
  // the anchor.
  // Receipts/RFC004-ART-130.md.
  [295869694, 'ubc-learning-exchange'],
  // ART-131: Santiago Lodge,
  // 333 Powell Street (way
  // 297830102) — the THREE-
  // storey brick supportive-
  // housing block (25 studio
  // units, The Bloom Group)
  // that also houses May's
  // Place Hospice (Providence
  // Health Care, six beds) at
  // the one address; the SOUTH
  // (Powell Street) elevation,
  // west at LEFT, grounded in
  // the operator's own four
  // photographs of the built
  // building (header + three
  // tiles, judged sequentially):
  // the red-brick ground floor
  // with its recessed black
  // barred gate at the west
  // end, the wide transomed
  // window, the narrow window,
  // the third window, the
  // beige steel entrance door
  // at the east end with the
  // metal numerals 333 (photo-
  // graph-legible, portrayed)
  // and the applied Santiago
  // Lodge sign plaque dealt as
  // the plain panel it is
  // (dressing, not transcribed);
  // the flat canopy on diagonal
  // cable stays over the ground
  // floor; the upper floors
  // split red brick (west) /
  // buff brick (east) with
  // white-framed windows and
  // the small railed balcony at
  // the east end of the second
  // floor. HERITAGE NEGATIVE,
  // proven two ways (City
  // dataset 300 m: 32 sites,
  // none at 333 Powell; full
  // CRHP Vancouver list: no
  // hit). Storey conflict
  // disclosed (a 2019 City
  // staff answer's text says
  // four, its own correction
  // says three; OSM levels=3;
  // the portrait follows
  // three). The third floor's
  // south face is photographed
  // in NO inspectable source —
  // dealt following the second
  // floor's documented pattern
  // and labelled JUDGEMENT on
  // the receipt. Master-d
  // accepted (masters a/b/c
  // rejected: pale lit fill +
  // blob numerals / two ground
  // windows + panelled door /
  // a fourth window row dealt
  // on the buff half);
  // background flattening
  // 275,781 px; interior plum
  // pockets 9,613 px in 7
  // components — five railing
  // slits at the east balcony
  // and the two canopy-overhang
  // notches at the sides — ALL
  // dealt see-through, leak
  // class ZERO; growth plans
  // on both axes (lit lines
  // exactly once, every other
  // line <=2x — the ART-128
  // plan) 1247 -> 1469 columns
  // and 1597 -> 2431 rows to
  // exactly 2x the draw rect
  // (1469x2431). LIT INVARIANT:
  // the wide second-floor
  // window in the buff half
  // glows amber (one lit
  // window); the predicate
  // isolates exactly 23,806 px
  // on the asset, ALL inside
  // field x 1109..1217,
  // y 1166..1424, zero strays.
  // 337.0 m from the anchor.
  // Receipts/RFC004-ART-131.md.
  [297830102, 'santiago-lodge'],
  // ART-132: Lotus Light
  // Temple (華光雷藏寺), 347
  // East Hastings Street (way
  // 297424756) — the TWO-storey
  // dark-brown-brick True
  // Buddha School temple
  // (building:levels=2 per the
  // way; the operator Lotus
  // Light Charity Society,
  // temple established 1996
  // per the way's start_date
  // and the temple's own 30th
  // anniversary 1996-2026).
  // Heritage NEGATIVE: no
  // entry at 347 E Hastings in
  // the City heritage-sites
  // dataset (65 sites within
  // 300 m, incl. the Tweedale
  // Block next door at 341)
  // and no CRHP entry.
  // Architect NOT FOUND. The
  // NORTH (East Hastings,
  // address) elevation, west
  // at LEFT (the family
  // convention for Hastings
  // frontages, ART-124/128;
  // as presented in the
  // grounding photograph — a
  // face-on Instagram photo
  // of the built front, the
  // LOT 604 streetscape and
  // ART-124's Tweedale frames
  // corroborating): central
  // pavilion with a red-tiled
  // hip roof (upturned eaves,
  // gold finials, green
  // brackets) over a set-back
  // upper hall; the wide RED
  // sign band carrying 華光雷藏寺
  // in gold, glyph-verified
  // LEFT-TO-RIGHT as installed;
  // three grid windows below
  // it, the gold deer-wheel-
  // deer group on the porch
  // roof in front of them; the
  // wings' red tile coping,
  // blue-white dotted bands
  // and gold sun-disc
  // medallions (DEVICES — their
  // micro-character interiors
  // are not glyph-legible in
  // any inspectable photograph,
  // dealt as plain discs,
  // interiors recorded not
  // transcribed); the west
  // wing's narrow white-framed
  // window; the porch's red
  // pillars, gold gates and
  // two grey stone lions; the
  // two red event banners are
  // DRESSING, dealt as plain
  // red panels. The society's
  // office address #200-357
  // East Hastings is the EAST
  // NEIGHBOUR's building,
  // fenced; the Facebook
  // rebuild proposal is NOT
  // built fabric, fenced.
  // Master-a accepted (master-b
  // and master-d rejected: the
  // windows dealt ABOVE the
  // sign band with a blank
  // centre wall / the wings
  // clipped at the frame
  // edges; master-c rejected:
  // a two-tier pagoda dealt
  // for the pavilion and the
  // porch dealt a third of
  // its photographed width);
  // two-step background
  // flattening (the master's
  // plum gradient spans dist
  // 0..20 from its modal, the
  // building's plum-brown
  // shadows sit at dist >=27
  // and are preserved);
  // interior plum pockets 35 px
  // of anti-alias speckle,
  // leak class ZERO; a
  // uniform-stride column shed
  // (the ART-129 precedent)
  // 1798 -> 857 and row growth
  // by the ART-128 plan (the
  // lit window's field rows
  // exactly once, every other
  // row <=2x) 1233 -> 2047 to
  // exactly 2x the draw rect
  // (857x2047). LIT INVARIANT:
  // the centre second-floor
  // grid window glows amber
  // (one lit window); the
  // facade carries GOLD fabric
  // (band glyphs, medallions,
  // deer-wheel group, finials)
  // sharing the amber family —
  // the naive predicate catches
  // 40,793 px facade-wide in
  // the master and the
  // calibrated flat-core
  // predicate (the window's
  // flat (253,204,75) fill)
  // 16,500 px on the asset
  // including specular gold
  // highlights, so the exact
  // assertion is FIELD-scoped:
  // 3,642 px inside field
  // x 390..495, y 1102..1261.
  // 337.5 m from the anchor.
  // Receipts/RFC004-ART-132.md.
  [297424756, 'lotus-light-temple'],
  // ART-133: Victory House,
  // 353 East Cordova Street
  // (way 297829057) — the
  // purpose-built Special
  // Needs Residential Facility
  // (opened under the June 27
  // 1995 Council HRA deal;
  // operator The Bloom Group,
  // formerly St. James Social
  // Service Society) that
  // replaced the original
  // Victory House at 391
  // Powell (operated there
  // since 1977, fenced). The
  // way is ONE building (no
  // building:part ways):
  // cream stucco, THREE
  // window levels under a
  // steep dark shingled
  // pitched roof with gabled
  // dormers (NO source states
  // a storey count — the
  // portrait follows the
  // operator-side engineer's
  // photograph, JSD
  // Engineering). Heritage
  // NEGATIVE: no entry at
  // 353 E Cordova in the City
  // heritage-sites dataset
  // (58 sites within 300 m,
  // incl. the HRA-restored
  // Lambert House at 347) and
  // no CRHP entry. Architect
  // NOT FOUND. The NORTH
  // (East Cordova, address)
  // elevation, west at LEFT:
  // tall glazed centre bay,
  // big curtained windows,
  // large ground-floor grid
  // windows, glass entrance
  // doors under the stucco
  // band carrying the gold
  // serif VICTORY HOUSE
  // letters (glyph-verified
  // from the photograph; the
  // smaller second line under
  // them is not legible in
  // any inspectable
  // photograph — recorded,
  // not transcribed; no
  // address numerals are
  // photograph-visible —
  // recorded, not
  // transcribed). Dealt
  // variation disclosed: the
  // entrance sits at the
  // right end of the portrait
  // where the photograph
  // shows it right of centre
  // with a plainer wing
  // beyond. Units conflict
  // disclosed: 47 (the way's
  // building:flats, the
  // operator, 211 BC) vs 48
  // (a 2013 award text) vs 33
  // (a 1998 City report's
  // grant-list figure). LIT
  // INVARIANT: one second-
  // floor window in the east
  // half glows amber; the
  // calibrated flat-fill
  // predicate (254,174,94)-
  // family isolates exactly
  // 14,712 px on the asset,
  // ALL inside field
  // x 1163..1350, y
  // 1726..1889, zero strays;
  // the sign's darker gold
  // (156,115,20)-family falls
  // outside the predicate by
  // both thresholds. 338.3 m
  // from the anchor.
  // Receipts/RFC004-ART-133.md.
  [297829057, 'victory-house'],
  // ART-134: The Packing
  // House, 21 Water Street
  // (way 136251338) — the six-
  // storey MAIN BLOCK of the
  // Swift Canadian Packing
  // House and Office Building
  // (CRHP 2523, the WHOLE
  // COMPLEX, recognized
  // 2003/01/14, DhRs-219). The
  // 1918 two-storey EAST
  // ADDITION (way 136251324,
  // ART-123) is the fenced
  // neighbour sharing the
  // party edge — the fencing
  // inverts here. The way's
  // wikidata Q102361160
  // denotes the WHOLE COMPLEX
  // (ART-123's check,
  // re-verified against this
  // way's polygon) — checked,
  // not inherited as this
  // block alone. History (the
  // register's): the original
  // 1912 building, designed
  // by Swift and Company's
  // own Construction
  // Department (in-house
  // designer — no external
  // architect is named in any
  // inspected source, stated
  // plainly), was a four-
  // storey meat warehouse and
  // packing plant; two
  // storeys were added in
  // 1925. The main block's own
  // character-defining
  // elements (the register's
  // list): six storeys plus
  // basement, flat roof,
  // stepped parapets, high-
  // fire pressed brick with
  // narrow mortar joints on
  // the front facade (common
  // red brick on the rear and
  // west), a regular grid of
  // window openings, precast
  // concrete sills and window
  // corner block detailing,
  // and the ghosting of
  // 'Swift Canadian Co.'
  // signs. Name variants
  // disclosed, never
  // normalized: Swift
  // Canadian Packing House
  // (and Office Building) /
  // The Packing House / 21
  // Water; the register's
  // other names 'Swift Canada
  // Building No. 1' / 'No. 2'
  // do not say which number
  // denotes which block in
  // any inspected source.
  // Address conflict
  // disclosed: 21 Water (the
  // register; this way; the
  // operator Low Tide
  // Properties) vs 1 Water
  // (the addition way's tag;
  // gastown.org's address for
  // the whole complex). The
  // SOUTH (Water Street,
  // address and register
  // front) elevation, west at
  // LEFT: pale ground-floor
  // storefront band, five
  // rows of triple windows
  // with precast sills, small
  // square precast panels on
  // the brick piers, a plain
  // dark barrel entrance
  // canopy at the west end
  // (its '21 / THE PACKING
  // HOUSE' lettering is
  // operator dressing —
  // recorded, not
  // transcribed; the Aesop
  // storefront and the '21'
  // banner are likewise
  // dressing). SIGN AUDIT:
  // the raised brass serif
  // CANADIAN letters with
  // LIMITED centred beneath,
  // mounted on the bare brick
  // between the floor-3 and
  // floor-4 window rows, are
  // glyph-verified letter-by-
  // letter from the Commons
  // close-up of THIS
  // elevation → PORTRAYED.
  // 'SWIFT' — the first word
  // of the documented
  // ghosting — is NOT glyph-
  // legible in any inspectable
  // photograph of this
  // elevation (a faint painted
  // patch only, in the
  // operator's photograph):
  // recorded, not transcribed
  // (the ART-123 rule). The
  // 1944 photograph's
  // 'SILVERLEAF LARD' and
  // "Swift's Premium BACON"
  // signs stand on the EAST
  // elevation in a historic
  // state — recorded, not
  // transcribed. The proposed
  // 'Seesaw Unicorn' mural
  // (DP-2026-00279, GHAPC
  // minutes 2026-05-20) is a
  // temporary-installation
  // PROPOSAL for the east
  // elevation — not fabric,
  // not portrayed. Build:
  // master-b dealt four upper
  // rows, so one floor unit
  // (a copy of the top unit)
  // was inserted above the
  // second row — a disclosed
  // floor-unit duplication
  // that gives the documented
  // five rows and lands the
  // sign band between the
  // floor-3 and floor-4 rows
  // as photographed; the
  // dealt parapet step is
  // more pronounced than the
  // photographs' shallow step
  // (dealt variation
  // disclosed). Interior plum
  // 1,752 px, diffuse anti-
  // alias and shadow speckle
  // across every floor band —
  // leak class ZERO. LIT
  // INVARIANT: one window in
  // the third row from the
  // top, second bay from the
  // left, glows amber; the
  // calibrated predicate
  // (R>=235, G>=150, 80<=B<=
  // 130, R-B>=120) is FIELD-
  // scoped: exactly 12,905 px
  // inside field x 718..846,
  // y 1302..1441; facade-wide
  // the predicate counts
  // 34,546 px, the difference
  // being the sign's own brass
  // (its highlight colour
  // (255,206,90)-family shares
  // the amber family — the
  // sign is documented
  // permanent fabric, not a
  // stray light). 339.1 m
  // from the anchor.
  // Receipts/RFC004-ART-134.md.
  [136251338, 'the-packing-house'],
  // ART-135: The Stanley
  // (Stanley Hotel), 53 West
  // Cordova Street (way
  // 136251337) — the five-
  // storey supportive-housing
  // building (80 units, BC
  // Housing owned, PHS
  // Community Services Society
  // operated) completed
  // October 2023 to Henriquez
  // Partners Architects'
  // design (project DE419722,
  // 33 West Cordova) behind
  // the retained 1899 front
  // facade of the New Fountain
  // Hotel (CRHP 2532, two
  // storeys plus lower level,
  // formally recognized
  // 2003/01/14, VHR 'B'). The
  // way carries ONLY
  // building=yes and
  // name=Stanley Hotel (v3,
  // 2026, redrawn from survey;
  // its v2 tag read 36 West
  // Cordova Street) — no
  // address, levels or
  // wikidata tags: nothing to
  // distrust, nothing to lean
  // on. FENCES: the eastern
  // way 136251339 is the
  // 11-storey Blood Alley
  // market-rental tower (23
  // West Cordova, Westbank),
  // whose Cordova frontage
  // retains the FULL three-
  // storey 1906 facade of the
  // Hotel Stanley (CRHP 2531,
  // Grant and Henderson) —
  // the historic Stanley's
  // fabric stands in front of
  // the tower, NOT this way;
  // the name moved west with
  // the redevelopment. The
  // numeric neighbour way
  // 136251338 (The Packing
  // House, ART-134) is NOT
  // physically adjacent in
  // the world frame. The mews
  // and its glass canopy sit
  // at this way's east edge —
  // passage furniture, not
  // dealt. Address conflicts
  // disclosed, never settled:
  // 36 Blood Alley Square
  // (both CRHP entries) / 21
  // West Cordova (Heritage
  // Site Finder, the Stanley)
  // / 27 West Cordova (BC
  // Housing, the New Fountain)
  // / 33 West Cordova (the
  // permit) / 23-51 West
  // Cordova (the project
  // range) / 53 West Cordova
  // (the new Stanley, BC Gov
  // opening release). Storeys:
  // the new building is FIVE
  // (the Province's release,
  // the ministry service plans
  // and the photographs
  // agree); the retained
  // facade is the New
  // Fountain's registered
  // TWO-storey form (ground +
  // one upper floor); the
  // Hotel Stanley's registered
  // THREE-storey form stands
  // retained on the eastern
  // segment (fenced). Units:
  // 80 for this building (the
  // Province); the ministry
  // table's 77+1 for the
  // combined 142-unit project
  // entry is disclosed beside
  // it, not settled. The
  // SOUTH (West Cordova)
  // elevation, west at LEFT,
  // as photographed straight-
  // on by the architect: five
  // wide dark storefronts
  // with plain black awnings
  // between pale tan brick
  // piers; FIFTEEN segmental-
  // arched windows with
  // sandstone corner blocks
  // between continuous rough-
  // dressed sandstone
  // stringcourses; the heavy
  // black bracketed sheet-
  // metal cornice; then three
  // new floors of dark
  // charcoal-brown brick in a
  // regular grid of tall
  // windows; flat roof. SIGN
  // AUDIT: NO permanent facade
  // lettering stands on this
  // elevation in any
  // photograph — nothing is
  // transcribed. The
  // storefront door numerals
  // 45 and 49 are entrance
  // dressing (recorded, the
  // ART-083 rule); the plain
  // black awnings carry no
  // lettering; the historic
  // 'CLUB 23 WEST' neon in the
  // 2012 Commons frames is
  // tenant dressing on the
  // since-demolished SRO state
  // (recorded); Douglas
  // Coupland's 'Blood Alley'
  // mural stands on the
  // TOWER's east facade — the
  // neighbour's fabric,
  // recorded, not transcribed.
  // Build: master-b dealt
  // SIXTEEN bays; flattened by
  // flood-fill from the
  // master's own background
  // (147,49,120) to the family
  // plum, then one disclosed
  // BAY-UNIT DELETION (bay 8,
  // strip x 963..1045, pier-
  // centre to pier-centre, its
  // ground-floor segment
  // inside one storefront's
  // glass) giving the
  // photographed FIFTEEN bays;
  // then uniform native growth
  // to exactly 2x the draw
  // rect, every source line
  // duplicated at most once.
  // Interior plum pockets
  // measured: ZERO. LIT
  // INVARIANT: exactly one
  // window glows amber — the
  // third row from the top,
  // fifth bay from the left;
  // the calibrated predicate
  // (R>=235, G>=150, 80<=B<=
  // 130, R-B>=120) counts
  // exactly 7,834 px FACADE-
  // WIDE, all inside the lit
  // window's field (the main
  // component is 7,813 px; 21
  // px are the same window's
  // anti-alias fringe); the
  // pale tan brick (214,187,
  // 130) measures R-B = 84,
  // outside the predicate, so
  // no field scoping is
  // needed. 340.3 m from the
  // anchor. Receipt:
  // receipts/RFC004-ART-135.md.
  [136251337, 'stanley-hotel'],
  // ART-136: the Ting (way
  // 298855116) — a STRUCTURE,
  // not a whole building: live
  // OSM building=roof, layer=1,
  // name "Ting", NO roof:colour,
  // levels, address or wikidata
  // tags (nothing to distrust,
  // nothing to lean on). The
  // roof polygon over the small
  // hexagonal open pavilion of
  // the Dr. Sun Yat-Sen
  // Classical Chinese Garden,
  // 578 Carrall Street: ~6.0 x
  // 5.5 m, perched on a mound
  // of craggy Taihu rocks at
  // the pond's edge — the
  // garden's focal point, its
  // tallest structure
  // (Ornamentum, Spring/Summer
  // 2023, which also names it
  // the Cloudy and Colourful
  // Pavilion — a variant
  // disclosed, not adopted).
  // CRHP 20664 (the Garden +
  // Park) names "the Ting
  // (garden structure)"
  // INDIVIDUALLY in its
  // character-defining
  // elements (the ART-121/127
  // pattern); the register's
  // designer for the place is
  // the Suzhou Garden
  // Administration. NO source
  // states a storey count; the
  // photographs show one open
  // pavilion level, stated
  // plainly. Portrait: the
  // face-on elevation grounded
  // in DSC09784 (SHA-1 verified
  // against the Commons
  // record): the steep
  // concave-swept dark grey
  // tile roof with upturned
  // eave corners and apex
  // finial, the red-brown
  // frieze, round posts, low
  // crisscross lattice
  // railings, the short stone
  // steps, the Taihu rock
  // mound. IDENTITY TRAP
  // DISCLOSED: the pond
  // pavilion of DSC09808 and
  // blog IMG_3437 (hip roof,
  // lattice screens, white
  // terrace over water) is NOT
  // the Ting — the register's
  // own captioned "View of
  // Ting" (2013) and the
  // Ornamentum aerial both
  // show the steep swept roof
  // on the rock mound; that
  // pavilion is fenced off.
  // SIGN AUDIT: NO lettering
  // is documented or
  // photographed on the Ting —
  // nothing is transcribed;
  // no Chinese name for the
  // Ting was found in any
  // inspected source, and none
  // is invented. Build:
  // master-b accepted
  // (master-a rejected: its
  // roof flares to twice the
  // body width, a gate-style
  // roof the photographs do
  // not show); background
  // flattening (1,029,547 px,
  // measured against the
  // master's own plum);
  // interior plum 62,466 px
  // in 35 components
  // classified DEALT
  // SEE-THROUGH — the open
  // pavilion's bays and
  // railing gaps showing the
  // master's own background,
  // exactly as photographed
  // (the ART-130/131 class);
  // leak class ZERO; uniform-
  // stride shed on both axes
  // (the ART-119 remedy at a
  // ~3.7x reduction) to
  // 386x393 pasted centred on
  // the 386x405 canvas; the
  // built asset passed visual
  // audit. LIT INVARIANT:
  // exactly ONE lit element —
  // the amber lantern hanging
  // inside the pavilion
  // (DSC09800 documents the
  // lantern glow inside the
  // Ting; the ART-119 lantern
  // rule: the structure has
  // no conventional windows);
  // the tight amber box
  // counts exactly 108 px on
  // the asset (the shed's
  // stride subset of the
  // master's 1,582 px,
  // disclosed), ALL inside
  // the lantern field x
  // 182..202, y 202..217, zero
  // strays. 340.9 m from the
  // anchor. Receipt:
  // receipts/RFC004-ART-136.md.
  [298855116, 'ting'],
  // ART-137: Lim Sai Hor
  // Association Building (way
  // 147226228), 525 Carrall
  // Street — ONE building
  // spanning the full block
  // depth from Carrall Street
  // (east frontage, 9.19 m) to
  // Shanghai Alley (west
  // frontage, 8.45 m); live
  // OSM building:levels=3.5,
  // start_date=1903, heritage:
  // website = CRHP id 2809,
  // wikidata Q136377531
  // VERIFIED as this building
  // (label + address + its
  // coordinates inside the
  // way's bbox; the ART-113
  // check ran). CRHP 2809
  // (read in full): built
  // 1903 for the Chinese
  // Empire Reform Association;
  // the Lim Sai Hor Kow Mock
  // Benevolent Association
  // moved into the upper
  // floors in 1923; Architect/
  // Designer W.H. Chow (the
  // 1914 Carrall Street
  // frontage alteration); the
  // bay-window alterations of
  // 1903-1914 'perhaps by
  // Samuel Buttrey Birds' —
  // tentative, disclosed; no
  // architect is named for
  // the 1903 original.
  // STOREY COUNTS DISCLOSED,
  // not settled: the register
  // calls it four-storey
  // (including the 'cheater'
  // storey) and the original
  // three-storey building;
  // OSM says 3.5; the portrait
  // follows the Carrall
  // photographs (ground + two
  // recessed-balcony floors).
  // Portrait: the CARRALL
  // STREET (east, address)
  // elevation, grounded in
  // two SHA-1-verified Commons
  // photographs of the
  // building itself (28 May +
  // 15 Sep 2024, judged
  // sequentially): pale grey
  // stucco, dark green trim;
  // the semicircular pediment
  // with the raised date 1903
  // and three stars (PORTRAYED
  // — permanent lettering,
  // glyph-verified on native
  // crops of the photograph,
  // the master and the asset);
  // the white sign band with
  // the five raised characters
  // dealt in the photograph's
  // installed arrangement
  // (left-to-right as installed
  // 堂總河西林, reading
  // right-to-left 林西河總堂 —
  // PORTRAYED, glyph-verified
  // character by character;
  // the small signature column
  // at the band's left end is
  // dealt as small dark marks:
  // its top glyph 林 is
  // legible in the photograph,
  // the two below it are not
  // glyph-legible — recorded,
  // not transcribed); two
  // plain gold discs flank the
  // band (glyph-less devices,
  // the ART-125 rule); the
  // arched loggia floor and
  // the tall-window balcony
  // floor, both with white
  // crisscross lattice
  // railings (the register's
  // recessed balconies); the
  // dark green storefront.
  // The window sign 'LIM SAI
  // HOR KOW MOCK BENEVOLENT
  // ASSOCIATION' and door
  // texts are dressing,
  // recorded not transcribed.
  // The SHANGHAI ALLEY (west)
  // elevation — original 1903
  // storefront + cheater
  // storey + three double-
  // height bay windows + the
  // iron fire-escape — is NOT
  // drawn (one portrait per
  // building); the register's
  // own photographs show it in
  // a since-repainted teal
  // scheme, massing only.
  // FENCED OFF: the Sam Kee
  // Building (147226229,
  // ART-122) north of the
  // unnamed way 147226230, and
  // that unnamed way itself.
  // Build: master-c accepted
  // (masters a/b rejected —
  // both dealt the pediment's
  // '1' as a diagonal slash,
  // malformed beyond reading,
  // the ART-122 rule; b also
  // dealt the lit element as
  // a radial ground-floor glow
  // and an extra lunette arch
  // line). ONE DISCLOSED
  // TARGETED CORRECTION (the
  // ART-125/127 class):
  // master-c dealt the
  // pediment's arch trim in
  // the pilaster grey; the
  // photographs show it in the
  // cornice's dark green —
  // 53,718 grey px inside the
  // pediment region only were
  // recoloured to the master's
  // own sampled cornice green
  // (0,114,44); the trim reads
  // wider than the photograph's
  // rim and small grey feet
  // remain at its base, both
  // disclosed on the receipt.
  // Background flattening
  // 383,249 px (threshold
  // measured against the
  // master's own plum
  // (146,48,115)); interior
  // plum pockets ZERO — leak
  // class ZERO; uniform-stride
  // shed on both axes (the
  // ART-119/136 remedy; glyph
  // and lit lines shed at the
  // same rate as every other
  // line) to 470x1176 pasted
  // centred on the 2236x1208
  // canvas (exactly 2x the
  // draw rect); the built
  // asset passed visual audit
  // (band glyphs legible at
  // asset scale). Dealt
  // variations disclosed: the
  // second balcony floor dealt
  // as three tall arched
  // windows (the photographs'
  // window wall is more
  // finely divided, partly
  // tree-occluded). LIT
  // INVARIANT, honestly
  // scoped: exactly ONE lit
  // window — the second
  // balcony floor's centre
  // window, its amber seen
  // through the lattice
  // railing; the tight amber
  // box counts 7,832 px
  // facade-wide, of which
  // 7,827 px sit inside the
  // lit field x 1080..1155,
  // y 680..875 and exactly 5
  // px stray (the gold
  // flagpole's tip highlights
  // and the band discs' edge
  // pixels — the gold fabric
  // shares the amber family,
  // disclosed, the ART-122/
  // 134 precedent). 341.1 m
  // from the anchor. Receipt:
  // receipts/RFC004-ART-137.md.
  [147226228, 'lim-sai-hor-association-building'],
  // ART-138: Jade Water
  // Pavilion (way 1369715860),
  // a STRUCTURE in the Dr.
  // Sun Yat-Sen Classical
  // Chinese Garden (578
  // Carrall St): live OSM
  // building=roof, layer=2,
  // roof:colour #716c72, no
  // levels, no address, no
  // wikidata. The way IS
  // individually named in
  // CRHP 20664's character-
  // defining elements, and
  // the register's own
  // captioned photograph of
  // it proves the pond
  // pavilion ART-136 fenced
  // as 'not the Ting' IS
  // this pavilion. Portrait:
  // the pond-facing front —
  // dark grey tile roof with
  // upturned horn eaves and
  // ridge ornaments, red-
  // brown meander frieze,
  // lattice screen front
  // with the large circular
  // screen opening centred,
  // red-brown posts and
  // terrace railing, white
  // plaster terrace, grey
  // Taihu rocks at both
  // corners. SIGN AUDIT: no
  // exterior lettering in
  // any judged photograph;
  // the interior name plaque
  // (read right-to-left as
  // installed) and the
  // interior couplet panel
  // are recorded, not
  // transcribed (the ART-121/
  // 127 rule). Dealt
  // variations disclosed:
  // the side bays dealt as
  // closed lattice panels
  // (one face-on photograph
  // reads them more open);
  // the open side bays'
  // see-through slits are
  // dealt see-through
  // (15,322 px interior plum
  // in 29 components, two
  // large side-bay slits
  // 7,185 + 7,464 px; leak
  // class ZERO). LIT
  // INVARIANT, honestly
  // scoped: the structure
  // has no conventional
  // windows — exactly ONE
  // lit element ships, the
  // amber lantern hanging
  // inside the circular
  // opening (the documented
  // light source); the tight
  // amber box counts 815 px,
  // ALL inside the lantern
  // field x 268..319,
  // y 361..447, zero strays
  // on the asset (the
  // master's only other
  // tight pixel, one gold
  // glint on the left ridge
  // ornament, was shed in
  // the build). 344.6 m from
  // the anchor. Receipt:
  // receipts/RFC004-ART-138.md.
  [1369715860, 'jade-water-pavilion'],
  // ART-139: Keefer Rooms
  // (way 297610727), 222
  // Keefer St (the register,
  // CRHP 2746, says 218 —
  // conflict disclosed, the
  // building's own entrance
  // sign reads 222): live
  // OSM building=apartments,
  // flats=48, levels=4,
  // start_date=1912, built
  // by owners/designers/
  // contractors Rogers and
  // McKay. Portrait: the
  // Keefer (south) elevation
  // — bracketed cornice with
  // brick detailing below,
  // TWO weathered green bay
  // columns over the upper
  // three floors, plain
  // brick piers, ground-
  // floor retail dealt
  // plain; the entrance
  // sign KEEFER / ROOMS /
  // 222 portrayed glyph-
  // verified (the register
  // lists the side entrance
  // and its 'Rooms' sign as
  // character-defining; the
  // master's spurious sixth
  // letter cell was deleted
  // in a disclosed targeted
  // correction). The large
  // painted KEEFER ROOMS
  // wall sign stands on the
  // EAST elevation —
  // recorded, not drawn.
  // Exactly ONE lit window
  // (left bay, middle
  // floor): the tight amber
  // box counts 10,854 px,
  // ALL inside the window
  // field x 98..234,
  // y 1121..1271, zero
  // strays on the asset.
  // 345.4 m from the anchor.
  // Receipt:
  // receipts/RFC004-ART-139.md.
  [297610727, 'keefer-rooms'],
  [297830903, 'veterans-memorial-manor'],
  // ART-141: Terminus Lofts
  // (way 136571587), 36 Water
  // Street — ONE 2008
  // building behind TWO
  // retained heritage
  // facades, dealt as one
  // continuous streetwall
  // with the segmentation
  // disclosed: EAST (left)
  // the Grand Hotel (1889-90,
  // built as the Granville
  // Hotel, renamed at its
  // 1903-04 expansion;
  // architect Noble
  // Stonestreet Hoffar;
  // CRHP 1521, filed under
  // Granville Hotel with
  // Grand Hotel as its other
  // name), three-storey red
  // brick: segmental-arch
  // second floor, round-arch
  // third (both dealt round-
  // arched), corbels, sheet-
  // metal cornice, cast-iron
  // storefront columns, and
  // the one-storey street-
  // wall addition above the
  // cornice dealt with 8
  // windows against 6
  // photographed; WEST
  // (right) the Terminus
  // Hotel (1901, architect
  // Emil Guenther; CRHP
  // 1525), three-storey
  // cream-painted brick:
  // three double-height
  // projecting bays with
  // flared roofs (dealt with
  // three glass levels
  // against two window
  // levels + panel
  // photographed), sheet-
  // metal cornice, and the
  // pediment name TERMINUS
  // HOTEL portrayed glyph-
  // verified (the register
  // lists it as character-
  // defining). The facades
  // front Acton Ostry
  // Architects' 2008
  // building for The Salient
  // Group (50 homes, strata
  // BCS3229); storey counts
  // conflict (OSM 4; the 2005
  // HRA massing 6 behind the
  // Grand / 5 behind the
  // Terminus; realty 7) —
  // the portrait deals the
  // streetwall as
  // photographed. The City
  // heritage plaque on the
  // Grand pier is dealt as a
  // plain panel, its text
  // recorded on the receipt.
  // Exactly ONE lit window
  // (Grand facade, lower
  // arch floor): 11,459
  // tight-amber px inside
  // its field x 231..429,
  // y 1700..2023; the
  // Terminus cream fabric is
  // amber-family — 29,310
  // tight px outside the
  // field are that fabric,
  // measured and disclosed.
  // 348.1 m from the anchor.
  // Receipt:
  // receipts/RFC004-ART-141.md.
  [136571587, 'terminus-lofts'],
  // ART-142 — The Cordova (way 297829598): ONE whole
  // supportive-housing building, ~42.9 x 33.5 m at 368 East
  // Cordova Street, The Bloom Group's CORDOVA HOUSE — the name
  // variant is disclosed, never normalized: the geometry says
  // 'The Cordova', the operator's program name and the facade
  // sign say 'Cordova House'. building=apartments flats=66
  // (the operator's page and 211 BC agree: 66 units), assisted
  // living for adults 45+, BC Housing + Vancouver Coastal
  // Health funded. The way carries NO building:levels, NO
  // start_date, NO wikidata and NO heritage tags — nothing to
  // distrust and nothing to lean on. HERITAGE NEGATIVE proven
  // two ways: the City heritage-sites dataset at 300 m (62
  // records — 303 St. James' Church and Rectory, 309 St.
  // Luke's Home, 347 Lambert House, 280 Firehall Theatre and
  // others, NONE at 368) and the full Vancouver CRHP list
  // (Cordova entries only at West Cordova addresses and at
  // 42/50/54/88/120/139 East Cordova — no 368, no Cordova
  // House). Operator history: The Bloom Group is the former
  // St. James Community Service Society (founded 1961); its
  // 2010/11 annual report dates 'the opening of the Cordova
  // House program in 1997' and its timeline a conversion 'to
  // supported housing for people 45 and over'. A City-operated
  // care facility named Cordova House existed by 1979 (Judy
  // Graves's biography; a 1996 Council report pairs Taylor
  // Manor and Cordova House surpluses) — whether that facility
  // is THIS building is NOT proven by any inspected source and
  // is disclosed as an unresolved association, not settled.
  // FENCED: a 2020 Council grant funded a $22,500 feasibility
  // study to redevelop 'the Cordova House (368 Cordova)' — a
  // study, not a built redevelopment (the ART-117/123 rule);
  // the 1942 BC Directory's 'Cordova House rooms' sat at 512
  // East Cordova, a different address, while 368 itself was
  // listed Vacant (1942) then 'Orientals' (1943) — Japantown-
  // era site occupation, not this building; the operator's
  // office address (301-128 West Pender) is elsewhere (the
  // ART-132 pattern); the shingled pitched roof behind the
  // building's east end in the photograph is a NEIGHBOUR's.
  // Architect NOT FOUND and construction date NOT FOUND —
  // both negatives stated plainly; the 1997 date is a program
  // date, not a build date. NO source states a storey count —
  // the portrait follows the photograph (the ART-133 rule).
  // Exactly ONE inspectable photograph exists after an
  // exhausted hunt (the ART-133 precedent): the operator's own
  // 453x340 exterior (sha256 b9097d6c…) — Commons text and
  // 300 m geosearches hold no photograph of this building, the
  // Council report carries none, and no larger WordPress
  // variant of the operator's image exists. The portrait deals
  // the NORTH (East Cordova, address) elevation as
  // photographed: buff-tan brick with light concrete spandrel
  // bands and piers, a flat roof with a shallow parapet and
  // one small rooftop vent box, three wide upper-floor window
  // groups with dark frames, transom rows and sheer curtains
  // over plain brick panels, a raised ground floor whose
  // recessed glass entrance (right of centre) sits under a
  // flat canopy at the top of a wide straight stair with white
  // railings, and dark trees at both ends. SIGN AUDIT: the
  // sign panel on the brick panel between the centre and right
  // upper windows — a lime-green band over a thin white strip —
  // is documented fabric and is DEALT PLAIN: its white
  // lettering is word-shape consistent with the documented
  // name 'Cordova House' (two words, 7 + 5 letters) but NOT
  // glyph-legible at the photograph's native resolution, and
  // the white strip's smaller second line is illegible — both
  // RECORDED, NOT TRANSCRIBED (the ART-116/118/125/131 rule);
  // the dark '368' numerals on the band above the entrance are
  // digit-shape consistent with the documented address (OSM
  // addr:housenumber, the operator's page and 211 BC all say
  // 368) but likewise not glyph-verifiable — RECORDED, NOT
  // TRANSCRIBED, and not dealt. The operator's cafeteria
  // photograph is an INTERIOR — recorded, not used. Dealt
  // variations disclosed: the facade's shallow plan angle is
  // dealt straight; the entrance is dealt a touch more central
  // than photographed; the ground-floor right windows are
  // dealt where the photograph's tree cover hides the wall
  // (judgement from the visible rhythm); the trees are dealt
  // as flat silhouettes at the frame edges rather than
  // occluding the facade ends; the one lit window is the
  // device (the photograph is a daytime shot — no window is
  // lit in it). Master-b accepted; master-a rejected (its
  // sign panel rides too low across the mid band and its
  // facade runs off both frame edges). Build: content
  // 1280x1092 from the master's own modal plum (72,21,68) by
  // the ART-133 two-step flattening (bbox at dist > 30,
  // outside -> family plum, inside dist <= 20 -> family plum;
  // 1,165,049 px flattened); interior plum 450 px in 3
  // components (396 + 53 + 1), ALL inside the right-hand
  // tree's foliage — background show-through in vegetation,
  // facade leak ZERO. Placement: UNIFORM 2x GROWTH on both
  // axes (every source line exactly twice — the growth bound
  // met exactly, zero lines shed). The buff brick is
  // amber-family, so the lit invariant is FIELD-SCOPED (the
  // ART-111..141 rule): asset tight-amber totals 513,812 =
  // 68,144 inside the lit window's field (x 473..828,
  // y 489..892 — the left upper window group, flat core
  // (221,155,71) 44,412 px) + 445,668 disclosed buff-brick
  // fabric px outside it. Asset 2743x2275,
  // sha256 ef8d620257068a4fac5d10062b831dcdc3ee118f5299ab975397ee0f95b93904.
  // 349.5 m from the anchor.
  // Receipt: receipts/RFC004-ART-142.md.
  [297829598, 'the-cordova'],
  // ART-143 — Hall of One Hundred Rivers & Courtyard (way
  // 298855114): a whole building=yes polygon, ~10.9 x 12.3 m,
  // the 2004-wing banquet and exhibition hall of the Dr. Sun
  // Yat-Sen Classical Chinese Garden (578 Carrall Street),
  // standing south of the Garden Gift Shop (ART-129) across
  // the entrance court. The way carries roof:colour #9b9798
  // and NO building:levels, NO street address of its own and
  // NO wikidata — nothing to distrust and nothing to lean on.
  // CRHP 20664 covers the garden as ONE place: its
  // character-defining built elements name China Maple Hall,
  // the double corridor, the Jade Water Pavilion, the
  // Scholar's Study and the Ting — the Hall of One Hundred
  // Rivers appears NOWHERE in the entry (the ART-119/129
  // pattern: covered by the place listing, not individually
  // named). ARCHITECT FOUND with a DATE CONFLICT disclosed,
  // never settled silently: the Garden's own history (quoted
  // verbatim by two independent blogs) says 'In June 2004,
  // the $1.9 million new wing, designed by Joe Wai Architects
  // and featuring the Hall of One Hundred Rivers, was
  // opened', and the register says the garden was 'expanded
  // in 2004' — while the Garden's CURRENT rentals page says
  // the hall was 'built as an extension to the original
  // Garden development in 2010'. The hall is the Garden's
  // preeminent banquet and event space (1,300 sq ft, 160
  // seats / 200 standing, Tagvenue), home to its rotating
  // art exhibition, with a private courtyard and a
  // wheelchair-accessible entrance from Carrall Street as
  // well as from the Garden interior. Chinese name: Bai
  // Chuan Tang, documented in ROMANIZATION ONLY by two
  // secondary sources (Waymarking's garden description and
  // Atlas Obscura) — RECORDED, NOT TRANSCRIBED; no character
  // is portrayed. NO source states a storey count — the
  // portrait follows the photographs (one tall volume; the
  // ART-133 rule). PHOTOGRAPH HUNT, disclosed: the full
  // Commons garden category was judged file by file (the
  // numbered series 01-19, both Courtyard DSC files, the
  // Entrance file, the Park file, Through the gate, the (js)
  // pair and more — every frame a fenced neighbour, an
  // interior or pond scenery); the Garden's own site blocks
  // image downloads (HTTP 403), so its page images ground
  // NOTHING (the ART-109 rule). NO face-on exterior
  // photograph of this hall is inspectable. The portrait
  // grounds in the ONE photograph taken from the hall's own
  // front: Commons Garden 14 (s14, sha-verified in ART-129's
  // scratch and re-verified this lane), shot from UNDER the
  // hall's north colonnade across the entrance court — it
  // proves the courtyard front's fabric: red-brown round
  // pillars on grey stone drum bases, a dark slatted soffit
  // with a meander fretwork beam, a rectangular hanging
  // lantern, and a white end wall carrying one large
  // coin-lattice leak window; the hall's interior (Commons
  // Garden 13) matches the documented interior point for
  // point (dark timber beams and rafters, carved lattice
  // doors, stone-tile floors, lit rectangular lanterns) and
  // is RECORDED, not used. The portrait deals the COURTYARD
  // (north) elevation: a broad grey tile roof (the OSM
  // roof:colour; its profile above the colonnade is
  // JUDGEMENT from the garden's documented fabric, labelled
  // as such), the colonnade across the front with its
  // pillars, drum bases and fretwork beam, the shadowed
  // lattice doors and windows behind them, white plaster
  // end walls and the stone-tile terrace. SIGN AUDIT: no
  // exterior lettering is photographed anywhere for this
  // hall — NO sign is portrayed and none invented (the
  // ART-136 rule). The one lit element is the veranda
  // lantern (the family's device applied to the documented
  // light source: the lantern type is photographed unlit in
  // s14 and lit in the hall's interior). Master-a accepted;
  // master-b rejected (its flanking white walls protrude
  // past the roof silhouette with grey caps, reading as
  // separate walls, and its end pillars are doubled). Build:
  // content 1816x993 flattened to the family plum from the
  // master's own plum (116,46,100) (348,744 px); interior
  // plum 0 px — leak class ZERO. Placement: UNIFORM-STRIDE
  // SHED on both axes (columns 1816 -> 760, rows 993 -> 877;
  // every kept line used exactly once, no growth). The lit
  // invariant is FLAT: asset tight-amber totals 596 px, ALL
  // inside the lantern field (x 364..395, y 396..545 — the
  // lantern's three panels plus its 6 px tassel), strays
  // ZERO, so no field scoping is needed. Asset 760x877,
  // sha256 f16129856c0e9472c13ed5a006604087352ae87392756e0acd2561497331e3b1.
  // 350.0 m from the anchor.
  // Receipt: receipts/RFC004-ART-143.md.
  [298855114, 'hall-of-one-hundred-rivers'],
  // ART-144 — Hazelwood Hotel (way 297426488): ONE whole
  // building=hotel polygon, ~16.3 x 37.5 m, the five-storey
  // (plus basement) Edwardian SRO hotel on the south side
  // of East Hastings between Gore and Dunlevy. Live OSM v5:
  // building:levels 5, start_date 1911, heritage:website =
  // the Vancouver Heritage Foundation's site-finder page
  // for 342 E Hastings — VERIFIED as this building.
  // ADDRESS CONFLICT disclosed, never settled: the
  // Statement of Significance, the Heritage Conservation
  // Plan, the site finder and the City heritage-sites
  // dataset all say 342 E Hastings; the operator (PHS),
  // BC Housing's SRO lists and a City FOI list say 344 E
  // Hastings; the building's own storefront transoms carry
  // 342 (east tenancy) and 346 (west tenancy) — the
  // frontage spans 342-346 and every source is carried.
  // DATE SPLIT disclosed: OSM/PHS/site-finder 1911 vs the
  // SoS construction date and the CAEE seismic paper 1912;
  // the conservation plan itself says 'Built in 1911-1912'
  // and 'dating from 1912'. ARCHITECT FOUND: Thomas Hooper
  // (the SoS's register field; the conservation plan
  // concurs). BUILDER: the SoS says unknown; the site
  // finder names the contractor J.J. Frantz ($75,000, 120
  // rooms) — both carried. UNITS: 120 rooms as built (site
  // finder) vs 107 units today (PHS; the City's 2023 FOI
  // list, operator then MPA Society; PHS since June 2024).
  // STOREYS AGREE everywhere: 5 (OSM, SoS, plan, CAEE).
  // HERITAGE STATUS stated plainly: on the Vancouver
  // Heritage Register as a C-listing (added May 2013; City
  // dataset eval C, municipal designation No, HRA No); the
  // SoS records Recognition: Not Recognized, and the name
  // and both addresses are ABSENT from the full
  // CRHP-derived list (0 hits) — a register listing, not a
  // designation. City of Vancouver Heritage Award of
  // Recognition 2017 for the exterior restoration
  // (storefronts reinstated; the blade sign reconstructed).
  // Character-defining elements (SoS + plan s1.3): siting
  // with no setbacks; rectangular massing, two side light
  // courts, flat roof; detailed buff brick (now painted
  // beige); four levels of twinned windows flanking a
  // centre column of single windows in original wood
  // frames; the sheet-metal cornice and articulated
  // parapet; the storefront's free-standing classical
  // Doric columns and flanking Doric end piers carrying
  // the facade on steel I-beams. The portrait deals the
  // HASTINGS (north) elevation exactly as photographed in
  // the restored state (the City of Vancouver photograph
  // on the site-finder page, sha256 1ea2627c..., and two
  // PHS photographs, sha256 43afab76... / 5871b772...):
  // painted buff brick, the window rhythm, cornice and
  // parapet, the grey storefront band with its two Doric
  // columns and two tenancies. SIGN AUDIT: the T-form
  // blade sign IS portrayed — HAZELWOOD across the
  // horizontal arm, HOTEL down the vertical drop, silver
  // block letters on dark panels, a small maple-leaf
  // device at the drop's foot — glyph-verified letter by
  // letter on a native crop of the operator's photograph;
  // the sign is the building's own permanent name sign
  // and a heritage conservation item (plan s3.2.17: the
  // 1940s-era neon sign, reconstructed under the SRO
  // renewal from the 1947 photograph) — the ART-140/141
  // rule. The transom numerals 346 (west) and 342 (east)
  // are portrayed, glyph-verified on native crops (346
  // corroborated by the c.1920s photograph's twin 346
  // storefront numerals; 342's 3 partly behind a mullion,
  // completed from the documented address — the ART-141
  // fragments rule, disclosed). RECORDED, not transcribed:
  // the painted HOTEL HAZELWOOD ghost sign on the EAST
  // side wall (the c.1920s photograph — an undrawn
  // elevation and a historic state); the Pigeon Park
  // Savings blade sign and all tenant lettering
  // (dressing); the thrift-store signage (the eastern
  // NEIGHBOUR's fabric, fenced). Dealt variations
  // disclosed: a panelled frieze band under the cornice
  // (read as the cornice's own articulation); two faint
  // vertical brick seams flanking the centre column; the
  // sign drop pointed at its foot where the photograph
  // shows a flat foot; the lit window's patterned curtain
  // texture. Master-b accepted; master-a REJECTED (its
  // sign drop dealt H-O-T-E plus the leaf — the L missing,
  // a wrong text no permutation can repair, the ART-139
  // rule). Build: content 1081x1720 flattened to the
  // family plum from the master's own plum (73,23,66)
  // (191,578 px; tight-amber unchanged 9,444 before and
  // after); interior plum 0 px — leak class ZERO.
  // Placement: UNIFORM-STRIDE SHED preserving aspect
  // (1081x1720 -> 1045x1663) pasted CENTRED on the
  // 1045x2452 canvas (the ART-137/139 shape — the canvas
  // follows the deep lot). Lit invariant FIELD-SCOPED
  // (the ART-141/142 shape): asset tight-amber totals
  // 8,783 = 8,781 inside the one lit window's field
  // (x 488..557, y 951..1122 — the centre single window
  // of the second floor from the top, both sashes) +
  // exactly 2 strays (one 2 px buff-brick glint at
  // (710..711, 1129), the ART-140 glint class, disclosed).
  // Asset 1045x2452, sha256
  // 07c6b9e674a1c877a7ec1835fc3c55d424fe87c8c05184d14be0686708b82705.
  // 354.8 m from the anchor.
  // Receipt: receipts/RFC004-ART-144.md.
  [297426488, 'hazelwood-hotel'],
  // ART-145 — BLUESKY Chinatown (way 295869691): ONE whole
  // building=yes polygon, ~37.4 x 39.8 m — the purpose-built
  // rental residence on the SE corner of Main and East
  // Georgia (the whole CD-1 (553) site, 1,471 m2). The
  // geometry's name is the BUILDING's own name (Bosa's
  // BLUESKY rental brand, carried on the building's own
  // neon sign), not a tenant: Dalina Cafe at the corner is
  // a tenant inside it (dressing). Live OSM v3: addr
  // 183 East Georgia Street, building:levels 7, website =
  // the operator's own page for this building — VERIFIED.
  // NO wikidata/heritage tags: nothing to distrust, nothing
  // to lean on. DUAL ADDRESS disclosed: the City's
  // rezoning/development-permit records and CD-1 (553)
  // By-law No. 10787 call the site 633 Main Street (183
  // East Georgia Street) — one corner parcel, both carried.
  // ARCHITECT FOUND: Chris Dikeakos Architects Inc.
  // (applicant of record for DE416715 on the City's
  // Chinatown Historic Area Planning Committee and Heritage
  // Commission agendas, June 2013). DEVELOPER: Bosa Blue
  // Sky Properties (Main) Inc.; operator Bosa Properties.
  // Completed 2016 (BC Assessment roll; urbanYVR, April
  // 2016, 'completed'). STOREY CONFLICT disclosed, never
  // settled: OSM says 7 (contradicted by the photographs
  // and every design-record source — not followed); the
  // 2012 rezoning application says 16 storeys (units on
  // floors 2-16, 45.7 m height cap in the bylaw); the 2013
  // development-permit application says 15 storeys;
  // SkyscraperPage says 16 storeys, built 2016; the
  // operator's floor plans place units on numbered levels
  // 2-18. UNITS CONFLICT disclosed: 151 units (2012
  // rezoning application) vs 191 strata lots (2026 BC
  // Assessment roll). HERITAGE NEGATIVE proven two ways:
  // the City heritage-sites dataset within 300 m returns
  // 74 records, none at 183 E Georgia or 633 Main (the E
  // Georgia hits are other addresses — London Hotel
  // 208-212, King Block 222-226, 252-260, 291-297); the
  // name and both addresses return 0 hits in the full
  // CRHP-derived list (all 20 'Georgia' hits are other
  // addresses). The building stands in the HA-1A Chinatown
  // Historic Area — an area zoning that governed its
  // design review, not a listing or designation of this
  // 2016 building. The portrait deals the GEORGIA (north)
  // elevation, grounded in four photographs judged
  // sequentially: urbanYVR's April 2016 corner view
  // (sha256 86bb894c...), the developer's own street view
  // (sha256 e2222fd3...) and entrance photograph (sha256
  // 33a045a8...), and a March 2016 street photograph of
  // the Georgia ground floor (sha256 dbf76359...). The
  // white tower with the red accent behind the building
  // in both street views is 188 Keefer, a NEIGHBOUR
  // (Westbank), fenced. Character: red-brown brick slab,
  // punched dark windows, glass-railed balcony stacks, a
  // pale metal-panel top floor; a set-back pale glass
  // upper mass rising above the west part; the east part
  // steps down; Georgia ground floor of brick piers,
  // black steel canopies and tall storefront glazing.
  // SIGN AUDIT: the round projecting neon sign IS
  // portrayed — BLUESKY arcing across the top, the single
  // Chinese character Jia (U+5BB6, 'home') at the centre,
  // CHINATOWN arcing across the bottom, blue neon on a
  // dark blue disc — glyph-verified letter by letter and
  // character by character on a native crop of the
  // developer's entrance photograph; it is the building's
  // own permanent name sign at its entrance — the
  // ART-140/141/144 rule. RECORDED, not transcribed:
  // Dalina's fascia signs (tenant dressing); the FITNESS
  // CENTRE window graphic (the building's amenity
  // signage, dressing); the FOR RENT leasing boards
  // (temporary dressing, 2016 photographs). Build:
  // master-c accepted (massing as photographed: ten brick
  // window rows, the glass mass five rows above the roof
  // at the west end, the east step-down at seven rows);
  // master-a REJECTED (some seventeen brick rows and a
  // full-height tower strip — massing inflated past the
  // documented sixteen storeys); master-b REJECTED (the
  // one-floor pale top band dealt as a three-storey blank
  // wall; full-width balcony rails the photographs do not
  // show). Master-c's sign centre glyph dealt the WRONG
  // character (Tang U+5510) — repaired by the brief's
  // stencil fallback: the wrong glyph erased inside its
  // cell and master-a's Jia — verified glyph by glyph
  // against the photograph — stamped in its place,
  // nothing outside the glyph cell changed (two direct
  // photograph-stencil extractions failed on the dusk
  // photograph's reflections and fragmented neon cores;
  // attempts preserved in scratch). Content 1516x1148
  // flattened to the family plum from the master's own
  // plum (75,21,71) (1,177,043 px; the warm-lit family
  // unchanged 9,391 before and after); interior plum
  // 287 px in 3 slivers at the cafe storefront head
  // (background under the canopy line — storefront
  // see-through class; facade leak ZERO). Placement:
  // UNIFORM-STRIDE GROW per axis (1516x1148 -> 2394x2260,
  // every source line used 1-2 times) pasted CENTRED on
  // the 2394x2612 canvas (the ART-137/139 shape). Dealt
  // variations disclosed: the glass upper mass dealt over
  // the west ~28% of the frontage; the sign dealt at the
  // entrance bay at the west end of the Georgia face at
  // the dealt cell's scale, its centre glyph in outline
  // neon (the stencil's own rendering); the disc's inner
  // field flattened where the wrong glyph was erased.
  // The lit invariant is FLAT (the ART-143 shape): the
  // warm-lit family (253,205,120)-class totals exactly
  // 29,282 px, all of it in the dealt lit windows and the
  // cafe interior — that colour family occurs nowhere
  // else in the portrait, so there are no strays to
  // scope. Asset 2394x2612, sha256
  // ddedd2fdc90c5df173895c7857d93712c2fee3defe4dc93fbcc63863711e5afc.
  // 355.6 m from the anchor.
  // Receipt: receipts/RFC004-ART-145.md.
  [295869691, 'bluesky-chinatown'],

  // ART-146: Scholar's Study & Courtyard
  // -- way 298855118, the Dr. Sun Yat-Sen
  // Classical Chinese Garden (578 Carrall
  // Street). Live OSM v7: building=yes,
  // roof:colour #676565, NO levels, NO
  // street address of its own, NO wikidata.
  // The shipped geometry's name is
  // DOUBLE-ENCODED (the ART-132 case): its
  // characters are the UTF-8 bytes of the
  // apostrophe in "Scholar's" read through
  // a windows-1252 lens; the live record
  // carries the clean name. ONE whole
  // building polygon, ~13.0 x 10.3 m, at
  // the garden's SOUTH end -- the study
  // room at the north side of the Scholar's
  // Courtyard, its desk facing south over
  // the courtyard (Fete Chinoise 2024
  // Design Annual garden history, read in
  // full). CRHP 20664 covers the garden as
  // ONE place and names the Scholar's
  // Study INDIVIDUALLY in its
  // character-defining built elements (the
  // ART-121/127/136/138 pattern); register
  // Architect/Designer for the place:
  // Suzhou Garden Administration (chief
  // architect Wang Zuxing); place completed
  // 1986, DhRs-881. The study is one of the
  // garden's two furnished rooms; four of
  // its pillars are protected nan wood from
  // Sichuan (the rest Jiangxi fir, camphor
  // rafters, Suzhou Lumu kiln tiles). Its
  // name plaque reads "Study Suitable for
  // the Four Seasons" (Si Yi Shu Wu) and
  // hangs INSIDE -- recorded, not
  // transcribed (the ART-121 rule); NO
  // exterior lettering is photographed, so
  // none is portrayed (the ART-136 rule).
  // NO source states a storey count -- the
  // portrait follows the photograph: ONE
  // storey. Portrait: the SOUTH (courtyard)
  // elevation, grounded in Commons
  // "Courtyard -- DSC09829" (SHA-1 verified
  // in ART-121's scratch, re-verified this
  // lane): grey curved tile roof with the
  // bat-motif drip tiles the register names
  // as character-defining, red-brown round
  // pillars, three bays of lattice doors
  // and windows, white plaster wall stubs,
  // stone steps and pebble terrace. The
  // photograph's subject was narrowed by
  // ART-121 to this study or China Maple
  // Hall; Garden 17 proved the hall's front
  // is a grander three-bay face, so the
  // study's is this one -- the elimination
  // is disclosed on the receipt. Master-a
  // accepted; master-b rejected (white
  // walls run off both frame edges, eave
  // horns beyond the photographed
  // roofline, radial lit glow). Build:
  // content 1194x824 flattened to the
  // family plum from the master's own
  // (79,38,72) -- 216,721 px, lit asserted
  // unchanged; interior-slot correction
  // (the ART-120/121 class) filled 1,220 px
  // of drip-tile and lattice gaps, facade
  // leak ZERO; UNIFORM-STRIDE SHED on both
  // axes (columns 1194 -> 817, rows 824 ->
  // 778; lit lines protected, kept exactly
  // once) to exactly 817x778 (2x the draw
  // rect); deterministic across two runs.
  // Exactly one lit element ships -- one
  // lattice pane where the photograph's
  // lantern light falls; the lit invariant
  // is FLAT: exactly 2,900 tight-amber px,
  // ALL inside the pane's field x 470..533,
  // y 349..503, strays ZERO. Asset
  // 817x778, sha256
  // 2901160cb75ee49623f215b48a4536433ad2ee254dab30b095ae70a73313f8b5.
  // 357.7 m from the anchor (px-centroid;
  // ART-145's receipt states 359.8 m for
  // this way -- the difference is
  // disclosed on this lane's receipt).
  // Receipt: receipts/RFC004-ART-146.md.
  [298855118, 'scholars-study'],

  // ART-147: Fortin Building -- way
  // 136255885, 57 West Cordova Street.
  // Live OSM v4: building=yes, NO levels,
  // NO wikidata, NO heritage tags --
  // nothing to distrust and nothing to
  // lean on. ONE whole building polygon
  // (a long strip ~10.1 m of Cordova
  // frontage, ~40 m deep). CRHP 2517,
  // read in full: Fortin Building, 57
  // West Cordova; Formally Recognized
  // 2003/01/14; Construction Date
  // 1909/01/01; Other Names Fortin Hotel,
  // Rob Roy Hotel, Travellers Hotel.
  // City heritage-sites dataset within
  // 300 m carries its own hit: evaluation
  // C, municipal designation YES, HRA No
  // -- a designated register building,
  // stated at its true level. Architects
  // FOUND: Grant and Henderson (George
  // William Grant and Alexander Ernest
  // Henderson). Character-defining
  // elements followed: four storey plus
  // lower level Edwardian hotel; white
  // glazed brick front facade (common
  // red brick on the side and rear --
  // undrawn elevations); paired THREE
  // storey high projecting bay windows;
  // sheet metal cornices between the
  // ground and first floor and at the
  // parapet; recessed entry with granite
  // threshold; the horizontal sign band
  // above the storefront with raised
  // metal letters 'Fortin Building
  // 1893' -- the band's 1893 refers to
  // an EARLIER structure, NOT this
  // building's 1909 construction; the
  // remnant structural pier of the
  // demolished 1896 Sullivan Block
  // stands at the facade's west (left)
  // edge. Storeys AGREE everywhere (four
  // plus lower level); NO source read
  // states a room/unit count. Portrait:
  // the SOUTH (West Cordova) elevation,
  // grounded in the register's own
  // captioned front-elevation photograph
  // (CRHP image 4979). Sign ruling: the
  // centre 'FORTIN BUILDING' and the
  // left '1893' panel are glyph-legible
  // in that photograph and the text is
  // register-documented, so both are
  // portrayed; the band's right panel is
  // OCCLUDED by a lamppost in the only
  // grounding photograph -- dealt as a
  // plain framed panel, its content
  // recorded, not transcribed. Master-a
  // accepted with one disclosed remedy;
  // master-b rejected (flat stucco for
  // glazed brick, dark sign band, blank
  // over-tall parapet). Master-a dealt
  // FOUR bay levels where the building
  // has THREE -- remedied by WINDOW-ROW
  // DELETION (the ART-123 class): the
  // spandrel below the lit level plus
  // the fourth level's window band (297
  // master rows) deleted across the full
  // content width, the lit window above
  // the cut untouched. Build: content
  // 894x1677 flattened to the family plum
  // from the master's own (78,40,82) --
  // 75,347 px, lit asserted unchanged;
  // interior-slot correction filled 341
  // px in 86 speckle pockets, leak ZERO;
  // UNIFORM-STRIDE GROWTH (<=2x per line)
  // to 1318x2760 pasted centred on the
  // 1318x2771 canvas (2x the draw rect);
  // deterministic across two runs. The
  // facade carries gold fabric in the
  // lit colour family, so the lit
  // invariant is FIELD-SCOPED (the
  // ART-141/142 shape): exactly 24,448
  // tight-amber px inside the one lit
  // bay window's field x 937..1161,
  // y 1551..1898, and 28,518 gold-fabric
  // px outside it (sign band letters,
  // cornice and bay trim), disclosed.
  // Asset 1318x2771, sha256
  // 4d57f275bd9830e511bcbbe5054c3ccfc89304e91bd71c3424904890e0af2676.
  // 361.0 m from the anchor.
  // Receipt: receipts/RFC004-ART-147.md.
  [136255885, 'fortin-building'],

  // ART-148: Ian Lehman Place -- way
  // 299753766, 27 West Pender Street.
  // Live OSM v5: building=apartments,
  // levels=5, start_date 2000, operator
  // British Columbia Indigenous Housing
  // Society, roof:colour #b8b4b3; NO
  // wikidata, NO heritage tags. ONE
  // whole building polygon (~43.7 m of
  // Pender frontage, north elevation
  // drawn). The geometry's name IS the
  // building's own commemorative name:
  // the operator's history (BCIHS) --
  // 'In November 2000, BCIHS opened Ian
  // Lehman Place at 27 West Pender...
  // designed by architect Joe Wai' --
  // architect FOUND (Joe Wai). Name
  // VARIANT disclosed, never normalized:
  // the City non-market housing dataset
  // and the operator's own archived
  // VNHS pages spell it 'Ian Leman
  // Place'; OSM + current BCIHS say
  // 'Lehman' -- the geometry governs.
  // Units 98 (City dataset record sums
  // to 98; BC Gov news 2012 concurs).
  // Storeys 5 (OSM tag; the photographs
  // agree -- no second textual source
  // states a count). HERITAGE NEGATIVE
  // two ways: City heritage dataset
  // 300 m query, 122 records, none at
  // 27 W Pender; full CRHP-derived list,
  // 0 'lehman' hits -- a 2000 building
  // in heritage STYLE (operator: 'Van-
  // couver Heritage style yellow
  // brick'), not a listing. Portrait
  // grounds in TWO Changing Vancouver
  // rephotographs of this address
  // (Flickr 8387246051, _b sha256
  // 7969e076..., and 5921981301):
  // yellow-tan brick, grey stone string
  // bands, rusticated stone ground
  // floor, green metal-and-glass canopy,
  // two stacked projecting balcony bays
  // on a round column, stepped glazed
  // bay at the right. The entryway
  // mural (Jerry Whitehead + tenants,
  // Community Works Mural Project) is
  // INTERIOR -- recorded on the
  // receipt, not portrayed. NO name
  // sign on the facade in either frame
  // -- none portrayed, none invented.
  // Build: master-a accepted with one
  // disclosed correction (two surplus
  // lit windows returned to the
  // master's own dark glass; the kept
  // lit window asserted untouched);
  // master-b rejected (detached triple
  // balcony column, full-height glass
  // grid tower). Lit invariant FIELD-
  // SCOPED against the yellow brick:
  // 33,126 tight-amber px inside the
  // lit window's field x 1277..1390,
  // y 709..1005, and 269,925 brick-
  // fabric px outside it, disclosed.
  // Asset 2809x2697, sha256
  // 134e3e17768be6d4024ed66b6717586895d6b768a63552bbaa7ef90ed94b07da.
  // 365.9 m from the anchor.
  // Receipt: receipts/RFC004-ART-148.md.
  [299753766, 'ian-lehman-place'],
  // ART-149: Robinson Block -- way
  // 904555429, 46 Water Street. Live
  // OSM v2: building=commercial,
  // levels=2, material brick, start_
  // date 1889, addr 46 Water St,
  // heritage:website -> CRHP 1172,
  // wikidata Q102227006 (both verified
  // as THIS building against its own
  // coordinates/register facts). ONE
  // whole building polygon: ~10.5 m of
  // Water St frontage (north elevation
  // drawn) x ~44 m deep to Trounce
  // Alley -- the 1889 front + the
  // c.1905-1909 rear half (CRHP). The
  // geometry's name IS the building's
  // own name (CRHP 1172 + the City
  // heritage plaque mounted on its
  // pier). NAME COLLISION fenced: the
  // 'Town and Robinson Block', 214
  // Carrall St (CRHP 2513, ART-141) is
  // a DIFFERENT building -- its archi-
  // tect Wickenden is NOT imported
  // here. DATE SPLIT disclosed, never
  // settled: built 1889 (CRHP, OSM,
  // the building's own plaque) vs the
  // City Council report (Jan 13, 2004)
  // 'constructed in 1887 or 1888'.
  // Original architect NOT FOUND in
  // any source read; rehabilitation
  // architect Busby + Associates
  // (2004 HRA application, Council
  // report); both this building and
  // the Kane Building 'rehabilitated
  // in 2006' (plaque). HERITAGE at its
  // true level: CRHP formally recog-
  // nized 2003/01/14; City dataset hit
  // = eval C + municipally DESIGNATED
  // Yes + HRA Yes. The present facade
  // is the HRA reconstruction of the
  // original: five tall arched windows
  // over a storefront (the Council
  // report's archival description
  // matches the photographed facade).
  // Portrait grounds in Commons
  // rb-02/rb-03/robinson-block.jpg +
  // franks-2 (the HPC list's own image
  // for CRHP 1172), SHA-1-verified:
  // salmon-red painted brick, five
  // tall arched windows, black dentil-
  // led cornice, black storefront,
  // recessed brick entry bay at the
  // left, wooden door at the right.
  // Fenced: franks-1/rb-04 (the pre-
  // reconstruction stucco state --
  // historic state, massing only),
  // franks-4 (the Trounce Alley rear
  // -- recorded, undrawn), the Kane
  // Building (50 Water, west neigh-
  // bour; the shared plaque's second
  // paragraph is ITS text). SIGN
  // AUDIT: no building name sign --
  // none portrayed. The City heritage
  // plaque is dealt as a PLAIN panel
  // on the right pier, its text
  // recorded on the receipt, not
  // transcribed. Transom numerals:
  // '44' over the left entry is glyph-
  // verified in rb-03 AND clean in the
  // master -- portrayed; '46' over the
  // wooden door is glyph-legible in
  // rb-03 but BOTH masters malformed
  // the 6 and two photo-stencil
  // extractions failed on the frosted
  // glass -- its panel is dealt PLAIN,
  // the numeral recorded, not dealt
  // (the ART-142/145 discipline).
  // Tenant lettering (m0851 blade +
  // window text) is DRESSING. Build:
  // master-a accepted with the one
  // disclosed whole-cell correction
  // above; master-b rejected (two lit
  // windows, black right door, grid
  // sashes). Exactly ONE lit element
  // ships: the centre upper window.
  // Lit invariant FIELD-SCOPED: 28,914
  // bright-amber px inside the lit
  // window's field x 654..751, y
  // 945..1493, and 146 px outside it
  // (the wooden door's warm speck,
  // grown, + window-edge anti-alias),
  // disclosed. Asset 1406x3004,
  // sha256
  // 0c59f0a2ea2ccd8b1d445f1c5846d4c3d04a2a578ed1628fdaf8260164cd487f.
  // 364.6 m from the anchor.
  // Receipt: receipts/RFC004-ART-149.md.
  [904555429, 'robinson-block'],

  // ART-150: Music Pavilion -- way
  // 867181094, the Dr. Sun Yat-Sen
  // Classical Chinese Garden (578 Carrall
  // Street). Live OSM v4 (changeset
  // 163873065, the garden changeset):
  // building=yes, roof:colour #757374,
  // addr:city/province only -- NO levels,
  // NO street address of its own, NO
  // wikidata: nothing to distrust and
  // nothing to lean on. ONE whole
  // building polygon (building=yes -- the
  // ART-121/129/143/146 case, NOT one of
  // the garden's building=roof ways),
  // ~4.7 x 10.8 m: the covered gallery on
  // the WEST side of the Scholar's
  // Courtyard, running south from beside
  // the Scholar's Study (ART-146) and
  // ending in a wider open chamber. The
  // geometry's name "Music Pavilion" is
  // the structure's own name as the
  // garden's literature gives it in
  // variant form -- docent Frank Abbott's
  // garden history (Fete Chinoise 2024
  // Design Annual, read in full) calls it
  // the "Musician's Gallery": "a bench
  // inside the Musician's Gallery in a
  // quiet corner of the Scholar's
  // Courtyard"; the variant is disclosed,
  // never normalized, and the geometry's
  // name governs. CRHP 20664 covers the
  // garden as ONE place and does NOT name
  // this structure individually (the word
  // "music" appears nowhere in the
  // entry) -- place-level coverage (the
  // ART-119/129/143 pattern), stated
  // plainly; place facts: formally
  // recognized 2003/01/14, Heritage
  // Designation (Vancouver Charter
  // s.593), Architect/Designer (place
  // level) Suzhou Garden Administration,
  // completed 1986, DhRs-881; the City
  // dataset carries the place record
  // only ("578 CARRALL ST", desig Yes) --
  // NO separate record for the pavilion.
  // NO source states a storey count --
  // the portrait follows the photograph:
  // ONE open gallery level. NO lettering
  // is photographed on the structure, so
  // none is portrayed (the ART-136 rule);
  // the small dark plaque on the
  // courtyard wall beside the chamber is
  // dealt as the plain panel it is, its
  // text not legible in any photograph --
  // recorded, not transcribed.
  // Portrait: the EAST (courtyard)
  // elevation, south end at LEFT as seen
  // from the courtyard looking west,
  // grounded in Commons "Dr. Sun Yat-Sen
  // Classical Chinese Garden 11.jpg"
  // (SHA-1 verified against the Commons
  // API record; the file sat in ART-143's
  // scratch): the chamber's grey tile
  // roof with its upturned horn eave and
  // drip tiles, red-brown round pillar on
  // a stone base, meander lattice
  // spandrels, white back wall, the
  // wooden bench inside, low stone
  // balustrade on its raised terrace; and
  // the gallery run's courtyard face --
  // white plaster wall with TWO square
  // cloud-scroll leak windows under a
  // dark tile coping with drip tiles.
  // The 99-file Commons category and the
  // garden lanes' whole on-disk corpus
  // were triaged; this is the ONLY frame
  // of the structure. Master-c accepted;
  // masters a/b/d rejected (a: the wall
  // run cropped at the frame edge + a
  // radial glow at its lit window; b: a
  // full raised tile roof over the wall
  // run where the photograph shows a low
  // coping only, plaque misplaced; d: the
  // roof dealt as a smooth untilled slab,
  // its lit fill a deep orange outside
  // the amber family). Build: content
  // 2637x655 flattened to the family plum
  // from the master's own (84,33,71) --
  // 535,703 px, lit asserted unchanged;
  // interior-slot correction (the
  // ART-120/121 class) filled 6,283 px in
  // 12 pockets (the largest, 5,580 px,
  // the plum slit inside the chamber's
  // west bay), facade leak ZERO;
  // UNIFORM-STRIDE placement (columns
  // 2637 -> 304, rows 655 -> 759) to
  // exactly 304x759 (2x the draw rect) --
  // the footprint-driven canvas
  // compresses the long low gallery
  // horizontally by the family's own rule
  // (the ART-127 case); the distortion is
  // the family's, disclosed, not
  // remedied; deterministic across two
  // runs. Dealt variations disclosed on
  // the receipt: the spandrels dealt pale
  // (the photograph's are red-brown), the
  // leak-window lattice dealt as a
  // geometric pattern (the photograph's
  // is cloud-scroll), the balustrade
  // dealt as a parapet with posts.
  // Exactly one lit element ships -- the
  // southern leak window glowing with
  // lantern light (the ART-127 device);
  // master-c deals that amber at
  // (218,170,89), below the family's
  // tight-amber line (r>=225; the master
  // holds 2 such px), so the lit
  // invariant is asserted on the
  // DEALT-amber band (r>=205, g 140..200,
  // b 60..140, r-b>=100), which isolates
  // exactly the lit fill: exactly 2,707
  // dealt-amber px, ALL inside the
  // window's field x 155..174, y 407..603,
  // strays ZERO. Asset 304x759, sha256
  // c839bc9a663d867b379b672ae92df606c433a98dd2df0cbe1e3dad7516f2d8f5.
  // 368.7 m from the anchor.
  // Receipt: receipts/RFC004-ART-150.md.
  [867181094, 'music-pavilion'],

  // ART-151: The Chinese Benevolent
  // Assocation Manor -- way 153486640.
  // The geometry's stored name carries
  // the misspelling "Assocation" (read
  // programmatically from the shipped
  // geometry; the registry and WO34
  // carry the stored string verbatim,
  // never silently corrected). The way
  // is ONE polygon for the CD-1 (348)
  // Phase 1 complex on Block 17 (34 W
  // Pender St, By-law 7556, effective
  // 1996-04-23): TWO buildings approved
  // together -- the 7-storey CBA Manor
  // (non-market housing) and the
  // 4-storey S.U.C.C.E.S.S. Social
  // Service Centre -- physically
  // connected under one footprint (the
  // ART-110/120/141 amalgam pattern).
  // City non-market housing dataset:
  // "The CBA Manor", 32 W Pender St,
  // occupancy 1998, operator CBA
  // Housing Society, 44 units (families
  // 17 + seniors 27). The 1995 hearing
  // record says "about 39" units --
  // CONFLICT disclosed, never settled.
  // Address variants disclosed: 32
  // (dataset), 34 (by-law title), 50
  // (application address, DE400437).
  // Architect of record for the built
  // form: Joe Wai Architects Inc.
  // (DE400437, approved 1996-04-23);
  // the rezoning form of development
  // was prepared by Davidson Yuen
  // Simpson Architects and Joe Wai
  // Architects -- both carried.
  // HERITAGE NEGATIVE proven two ways
  // (City heritage-sites dataset 300 m
  // query: no record at 32/34 W Pender;
  // full CRHP list: no CBA Manor hit).
  // The complex stands in the Chinatown
  // HA-1 area and the Chinatown
  // National Historic Site district --
  // area/district coverage only, never
  // promoted to an individual listing.
  // NAME-COLLISION FENCED: the Chinese
  // Benevolent Association Building,
  // 104-108 E Pender St (CRHP 7800,
  // 1909) is the association's HQ, a
  // DIFFERENT building; none of its
  // facts imported. Chinese name from
  // the City-commissioned society-
  // buildings study glossary: CBA
  // Manor An ju lou, "opened in 1998"
  // -- documented but NOT glyph-
  // verified in any photograph:
  // recorded, not portrayed. SIGN
  // AUDIT: no glyph-verified permanent
  // lettering exists for this portrait
  // -- the S.U.C.C.E.S.S. entrance sign
  // is documented (a 2026 eyewitness
  // description) but not glyph-legible
  // in any inspected photograph; the
  // entrance sign panel is dealt PLAIN,
  // its content recorded on the
  // receipt. PHOTOGRAPHS: an exhausted
  // hunt (Commons name + geosearch at
  // three radii + title search + web)
  // found exactly ONE grounding frame
  // of this complex ("Entrance to
  // Vancouver Chinatown - panoramio",
  // SHA-1 verified): the Pender
  // frontage's west portion -- vertical
  // glass bays, dark red-brown brick
  // piers, one tan brick pier, sage-
  // green spandrel panels, canopy
  // ground floor. A second frame shows
  // the 4-level east flank on Shanghai
  // Alley (attribution to the 4-storey
  // SUCCESS component is the reading
  // the storey count supports; the
  // manor-podium alternative is not
  // excluded -- both stated on the
  // receipt). PORTRAIT: the Pender
  // elevation at the manor's documented
  // 7 levels. JUDGEMENT disclosed: the
  // E-W placement of the 4-storey mass
  // on this elevation is not
  // photographically resolved; a step
  // at an unphotographed position would
  // be invented geometry, so the
  // frontage is drawn in the ONE
  // photographed treatment. Master-a
  // accepted with ONE disclosed
  // correction: a WINDOW-ROW DELETION
  // (221 master rows, one full upper
  // level) -- the master dealt 7 upper
  // levels + ground = 8 levels against
  // the documented 7 storeys; the lit
  // window asserted untouched (8,021
  // tight-amber px before and after).
  // Masters b/c/d rejected (b: punched
  // sash windows + a storey-tall blank
  // fascia; c: invented twin orange
  // end walls + radial-glow lit fill;
  // d: an invented curved glass sail
  // mass at the right end). Build:
  // content 1280x1465 flattened to the
  // family plum from the master's own
  // (88,23,72) -- 402,173 px, lit
  // asserted unchanged; interior-slot
  // correction filled 1,223 px in 762
  // pockets (anti-alias speckle class),
  // facade leak ZERO; UNIFORM placement
  // at exactly 2.000x growth both axes
  // (1280x1465 -> 2560x2930), centred
  // on the 3179x3933 canvas (exactly 2x
  // the draw rect) -- the master is
  // narrower than the canvas at the 2x
  // bound, so plum margins stand at
  // both sides, disclosed; deterministic
  // across two runs. Exactly ONE lit
  // element ships: one upper window in
  // the fourth bay. Lit invariant on
  // the family's tight-amber band:
  // exactly 32,084 px, ALL inside the
  // lit window's field x 1843..2030,
  // y 1715..1974 (the field is the
  // built amber's own bbox), strays
  // ZERO -- the tan brick pier stays
  // below the band (r < 225), so no
  // field scoping was needed. Asset
  // 3179x3933, sha256
  // 1834feaeb79e4ee012fa31d409d6d5f28051da0825c61f806a7aba46b8e87b73.
  // 370.2 m from the anchor.
  // Receipt: receipts/RFC004-ART-151.md.
  [153486640, 'chinese-benevolent-assocation-manor'],

  // ART-152: Phoenix Building -- way
  // 299753783. The geometry's name IS
  // the building's own name: the City
  // Council Hastings Street Renaissance
  // Program report (2009-11-17) names
  // "45 West Hastings Street: The
  // Phoenix Building" at this address.
  // ONE whole building (8 distinct
  // nodes, through-block polygon,
  // ~18.4 m Hastings frontage x ~40.3 m
  // deep, sharing a party-wall node
  // with the Paris Block way 299753781
  // immediately west). Uses (2009
  // Council report): Brasilian Capoeira
  // store and studio + rehearsal space
  // for dance, theatre and multi-media
  // art; non-profit partner East
  // Vancouver Arts Cooperative. Operator
  // The Narrow Group ("45 West": 13,000
  // sq ft, artist studios, opened 2008
  // -- the studio-space opening, NOT a
  // construction date; no construction
  // date and no architect were found in
  // any source read, stated plainly).
  // HERITAGE NEGATIVE proven two ways:
  // (1) City heritage-sites dataset
  // 300 m query -- 156 records, NO
  // record at 45 W Hastings and no
  // "Phoenix" name; (2) the full CRHP
  // list -- the only "Phoenix" hit is
  // the fenced namesake. The Cambie-
  // Gore stretch of Hastings is a
  // recognised Historic Area (the 2009
  // report) -- AREA-level recognition
  // only, never promoted to a listing.
  // NAME-COLLISION FENCED: the Phoenix
  // Hotel, 237 East Hastings (CRHP
  // 8501, built 1908, architect Henry
  // B. Watson, five storeys, originally
  // the Empress Hotel) is a DIFFERENT
  // building; NONE of its facts
  // imported. NAME VARIANT disclosed:
  // a City business-licence listing
  // names a licence holder "Pheonix
  // Building Co-op" at the address
  // (licence-database misspelling);
  // the geometry's "Phoenix" governs.
  // STOREY CONFLICT disclosed, never
  // settled: OSM tags building:levels=2,
  // but the ONE grounding photograph
  // shows a ground floor + TWO full
  // upper levels + a small-window attic
  // band under the parapet -- the
  // portrait follows the photograph
  // (the ART-145 rule: a geometry tag
  // contradicted by the photographic
  // record is not followed). No unit
  // count exists in any source read.
  // SIGN AUDIT: no name sign is
  // documented on the facade in any
  // inspected source -- none portrayed,
  // none invented. Tenant lettering
  // (the Phoenix Gallery, Grupo Axe
  // Capoeira, Kultura Tattoo, a FOR
  // SALE board in the grounding frame)
  // is DRESSING, recorded not
  // transcribed. The neighbour Paris
  // Block's wall lettering in the
  // historic photograph (PIERRE PARIS /
  // HOTEL STRATHCONA) stands on the
  // NEIGHBOUR's fabric -- recorded, not
  // transcribed (the ART-100/101 rule).
  // PHOTOGRAPHS: the hunt was exhausted
  // (Commons category + geosearch +
  // title checks, four web searches;
  // frames judged SEQUENTIALLY, the
  // ART-105 rule; downloads SHA-1/
  // SHA-256 verified). Exactly ONE
  // inspectable photograph of the
  // Hastings facade exists: Commons
  // "Skid Row, Vancouver, BC -
  // panoramio (1).jpg" -- white-painted
  // brick, dark chocolate-brown trim,
  // a two-storey projecting bay window
  // at the west end (panelled spandrel
  // between levels, dentilled cap),
  // flat double-hung windows east of
  // the bay on two levels, a row of
  // small square attic windows under a
  // dark parapet cap, dark storefronts
  // under a dark dentilled cornice
  // band. Identity chain: the frame's
  // grey building is the Paris Block
  // (its own Commons photograph + the
  // City dataset record at 51-53 W
  // Hastings), and the shipped geometry
  // puts the Phoenix immediately east
  // of the Paris Block, sharing a
  // party-wall node -- the white bay
  // building east of the Paris Block in
  // the frame is this building. FENCED
  // frames: the Paris Block's own
  // photograph (the WEST neighbour);
  // a historic photograph of the Paris
  // Block's PIERRE PARIS wall ad with
  // a single-storey GRAND UNION PUBLIC
  // MARKET abutting (neighbour /
  // predecessor fabric, historic state,
  // recorded not transcribed); the
  // Abbott-intersection frame (Lotus
  // Hotel / Sun Tower context); the
  // geosearch hits "Marked By a Star"
  // (a USB dead-drop wall detail) and
  // "Hildon Hotel" (50 W Cordova, a
  // different building). PORTRAIT: the
  // Hastings elevation as photographed.
  // Dealt variations disclosed: the
  // attic row is dealt at eight small
  // windows (the photograph resolves
  // at least four; the full-frontage
  // count is JUDGEMENT within the
  // photographed pattern); the upper
  // windows' photographed states
  // (blinds, boards, one painted with
  // artwork -- studio dressing) are
  // dealt as uniform dark glass.
  // Master-a accepted with NO
  // correction (levels, continuous
  // two-storey bay, dark storefronts,
  // white brick, exactly one lit
  // window all as photographed).
  // Master-b REJECTED (cream-yellow
  // brick cast; panelled unglazed
  // ground floor against the
  // photographed dark storefronts;
  // pale-yellow lit fill). Master-c
  // REJECTED (deals THREE flat upper
  // levels against the photographed
  // two; bay floats off the facade's
  // west edge; glow halo on the lit
  // window). Master-d REJECTED (bay
  // dealt as two separate stacked
  // oriels against the photographed
  // continuous bay; tan trim; the lit
  // window dealt in the attic band
  // with a glow halo). Build: master
  // plum (92,23,80) measured from the
  // master's own corners; content
  // 1220x1166 flattened to the family
  // plum (89,25,91) -- 104,424 px, lit
  // asserted unchanged; interior-slot
  // correction: no pockets, facade
  // leak ZERO; placement per the
  // family formula (per-axis stride,
  // growth x 0.966 / y 2.000, both
  // within the 2x bound) centred on
  // the 1179x2629 canvas (exactly 2x
  // the draw rect) -- the non-uniform
  // stride is the ART-127 canvas-
  // distortion class, disclosed;
  // plum margins of 148 px stand at
  // top and bottom; deterministic
  // across two runs (identical
  // sha256). Exactly ONE lit element
  // ships: one upper window in the
  // second flat bay. Lit invariant on
  // the family's tight-amber band:
  // exactly 20,878 px, ALL inside the
  // lit window's field x 724..807,
  // y 676..1075 (the field is the
  // built amber's own bbox), strays
  // ZERO -- the invariant is asserted
  // FLAT, no field scoping needed
  // (the white brick and brown trim
  // measure outside the band).
  // Asset 1179x2629, sha256
  // 7af37fa422c23dc921561d67ce71caec507f3c6055caa81a00f3b4370e1b7231.
  // 373.1 m from the anchor.
  // Receipt: receipts/RFC004-ART-152.md.
  [299753783, 'phoenix-building'],
  // ART-153: Simon K.Y. Lee Seniors Care Home
  // (way 153486312), 555 Carrall Street. The
  // geometry's name IS the building's own
  // commemorative name ("named in honour of its
  // key supporter, Mr. Simon K.Y. Lee" --
  // S.U.C.C.E.S.S.; name:etymology tag agrees).
  // Operator S.U.C.C.E.S.S. (operator:wikidata
  // Q10871751 points at the ORGANIZATION, not
  // the building -- the ART-128/132 pattern).
  // Opened 24 September 2001 (HKU, citing
  // successbc.ca; Impact Reports corroborate
  // 2001). THREE storeys (VCH "a three storey
  // building"; CD-1 (378) By-law 7852 max height
  // 3 storeys / 14 m; OSM levels=3 -- agreement
  // stated). Architect FOUND: Davidson Yuen
  // Simpson Architects (CD-1 (378) consolidated
  // by-law document, read in full: rezoning
  // applicant + form of development approved in
  // principle June 18, 1997, stamped received
  // Sept 16, 1996; DE402704 followed) -- the
  // permit-record class (ART-145/151).
  // ROOMS/BEDS, disclosed never converted: 109
  // rooms (VCH: 104 single + 5 double; OSM
  // building:flats 109 agrees) vs 103 beds
  // (Simon K.Y. Lee Foundation) vs the 1997
  // hearing's 100-bed proposal figure. Five
  // resident units named Pine / Bamboo / Cherry
  // / Birch / Cedar Garden (VCH); ground-floor
  // Special Care Unit 23 beds (VCH). BC
  // contributed CAD$14.52 million (HKU).
  // HERITAGE at its true level: the City
  // heritage-sites dataset carries a record AT
  // this address (id 232: name N/A, evaluation
  // N/A, municipal designation Yes, HRA No) --
  // the 2003 Heritage Register Update (Appendix
  // E, read in full) revised this register
  // address from 535-573 Carrall to 555 Carrall
  // with the footnote "Provincially designated
  // but without a formal A, B or C evaluation"
  // (the 1971 provincial Chinatown designation).
  // The CRHP carries NO entry at 555 Carrall
  // and no "Simon" hit. The 2001 building has
  // NO individual listing or evaluation -- the
  // record attaches to the ADDRESS at area
  // level, stated exactly so, never promoted,
  // never flattened into a clean negative.
  // ADDRESS VARIANTS disclosed: 555 Carrall
  // (current) vs 599 Carrall (the by-law's
  // former address, Phase 2a) vs 535-573
  // Carrall (the register's pre-2003 range).
  // NEIGHBOUR TRAP fenced: way 147226230 (509
  // Carrall, CRHP 7899, start_date 1901) is a
  // DIFFERENT building -- its heritage tag is
  // NOT this building's (the ART-123 rule).
  // SIGN AUDIT: no name sign on the facade in
  // the grounding photograph -- none portrayed.
  // The operator's Chinese name rides its OSM
  // operator tag only -- not the building's,
  // not portrayed. A poster banner on a brick
  // pier and the red Chinatown lamppost banners
  // are DRESSING, recorded not transcribed.
  // PORTRAIT: the Carrall (east) elevation as
  // photographed -- dark red-brown brick end
  // pavilions with stacked sage-green
  // projecting bay windows and a white band
  // course; a recessed grey centre with a
  // ribbon window band, a glazed ground floor
  // and a glass entrance canopy; a raised
  // parapet block with a louvre. Dealt
  // variations disclosed: one oriel bay per
  // pavilion (the photograph shows bays at
  // several positions along each pavilion);
  // the centre's mid-height window bands are
  // dealt partial (the photograph's centre is
  // plainer between ribbon band and glazing);
  // the pavilions' ground floors are dealt as
  // plain brick (the photograph's ground-floor
  // windows stand behind planting). Master-a
  // accepted with NO correction. Master-b
  // REJECTED (invented pavilion entrance
  // doors; two full centre ribbon bands -- a
  // surplus level; flush panel bays against
  // the photographed projecting oriels).
  // Master-c REJECTED (two full centre ribbon
  // bands against the photographed one).
  // Master-d REJECTED (THREE lit areas against
  // the one-lit-window device; two centre
  // ribbon bands; bays overhang the pavilion
  // edges). Build: master plum (59,17,63)
  // measured from the master's own corners;
  // content 2481x599 flattened to the family
  // plum (89,25,91) -- 198,327 px, lit asserted
  // unchanged; interior-slot correction 2,010
  // px in 271 pockets, facade leak ZERO;
  // placement per the family formula (per-axis
  // stride: 2481x599 -> 2750x1198, growth
  // x 1.108 / y 2.000, both within the 2x
  // bound) centred on the 2750x5448 canvas
  // (exactly 2x the draw rect) -- the
  // non-uniform stride is the ART-127 canvas-
  // distortion class, disclosed; plum margins
  // of 2,125 px stand above and below the
  // dealt band; deterministic across two runs
  // (identical sha256). Exactly ONE lit
  // element ships: one paired window in the
  // west pavilion. Lit invariant on the
  // family's tight-amber band: exactly 3,854
  // px, ALL inside the lit window's field
  // x 487..568, y 2477..2608 (the field is the
  // built amber's own bbox), strays ZERO --
  // the invariant is asserted FLAT (the sage
  // bays, brick and grey panels measure
  // outside the band). Asset 2750x5448,
  // sha256 d107ef1e0348f6fec2559a0982ac138b5
  // bba1f15bc10d5fb43e4700454f9b8f5.
  // 376.4 m from the anchor.
  // Receipt: receipts/RFC004-ART-153.md.
  [153486312, 'simon-ky-lee-seniors-care-home'],
  // ART-154: Kane Block (way 136571590), 50
  // Water Street. The geometry's name IS the
  // building's own name (CRHP 1173 "Kane Block";
  // the City dataset and the shared plaque use
  // "Kane Building" -- variant disclosed, the
  // geometry's "Block" governs). ONE whole
  // building (5 nodes, 4 distinct + closing;
  // bounds x 151125.98..152097.48, y 131162.76..
  // 132697.36 px, ~19.2 m Water Street frontage
  // x ~44 m deep), sharing its whole east edge
  // (both corner points) with the Robinson
  // Block (way 904555429, ART-149).
  // HERITAGE at its true level: CRHP 1173 --
  // formally recognized 2003/01/14 (heritage
  // DESIGNATION, Vancouver Charter s.593),
  // listed on the Canadian Register 2004/02/27;
  // City dataset id 2388: "50 WATER ST | Kane
  // Building | eval C | municipal designation
  // Yes | HRA Yes", its point inside the way's
  // bounds. Wikidata Q102227680 VERIFIED as
  // this building (coordinates inside the bbox,
  // P477 = 1173, P6375 "50 Water Street",
  // P3611 DhRs-228 -- the check ran and passed).
  // BUILT 1906 for owner Jacob Sam Kane (CRHP,
  // OSM start_date, Wikidata, the plaque) --
  // DATE SPLIT disclosed, never settled: the
  // January 16, 2004 Council HRA report for
  // this building (as "52 Water Street", the
  // Beulah Mission, DE407839, read in full)
  // states it was "constructed in 1912".
  // ADDRESS VARIANT disclosed: 50 Water (OSM /
  // CRHP / dataset / Wikidata) vs 52 Water (the
  // 2004 report). Other names (CRHP): Beulah
  // Mission; Tomlinson and Cook Building. By
  // 1942 this was the Beulah Rescue Mission,
  // here for over thirty years. ORIGINAL
  // ARCHITECT: NOT FOUND in any source read
  // (CRHP names none) -- stated plainly.
  // REHABILITATION architect: Busby +
  // Associates Architects (the 2004 report:
  // they submitted DE407839 on the owner's
  // behalf; HRA + $50,000 facade grant; the
  // work: retain and restore the rusticated
  // stone facing, windows and cornice, re-
  // arrange the cast iron columns to create a
  // single entry storefront, add a two-storey
  // addition -- the building then occupied
  // only half the depth of its property; the
  // plaque dates the completed rehabilitation
  // 2006) -- a rehab attribution only, never
  // promoted (the ART-149 rule). Fast + Epp's
  // project page for the combined "44 and 50
  // Water Street" project names Perkins + Will
  // as architect and Inform Interiors as
  // client; Introba (mechanical) describes a
  // three-storey, 28,500 sq ft rebuild behind
  // the retained Water Street facade -- the
  // THREE-STOREY descriptions attach to the
  // rebuilt complex behind the facade; the
  // facade itself is TWO storeys (CRHP, OSM
  // levels=2, the photographs) and the
  // portrait follows the facade. The way's
  // building:colour #996256 matches neither
  // the pre-restoration buff blocks nor the
  // current charcoal paint -- recorded; the
  // photographs govern.
  // THE SHARED PLAQUE: the City heritage
  // plaque stands on the ROBINSON BLOCK's pier
  // (the east neighbour's fabric, visible at
  // the frame edge in kane-02), NOT on this
  // facade -- not dealt here (the ART-100/101
  // neighbour-fabric rule). Its second
  // paragraph IS this building's text --
  // verified against CRHP 1173 point for point
  // (1906; Jacob Sam Kane; pre-cast concrete
  // blocks meant to resemble stone; the Beulah
  // Rescue Mission by 1942; both buildings
  // rehabilitated in 2006): the paragraph
  // ART-149 fenced as the neighbour's is
  // claimed here as this building's own, on
  // this way's register record. The full text
  // is recorded on the receipt.
  // SIGN AUDIT: no name sign on the facade in
  // any frame -- none portrayed, none invented.
  // The tenant "INFORM" window lettering
  // (Inform Interiors), the small gold "50"
  // above the entry doors and the reversed
  // poster text in one upper window are
  // dressing, recorded not transcribed; the
  // pre-2006 awning lettering in kane-04 is
  // dressing on a fenced historic state.
  // PORTRAIT: the Water Street (north)
  // elevation as photographed post-restoration
  // -- dark charcoal-painted pre-cast concrete
  // blocks: rusticated bands above and below a
  // smooth-faced field, tall 1-over-1 windows,
  // an elaborate projecting sheet-metal
  // cornice, the exposed black iron I-beam
  // with rosettes, and the full-width glazed
  // storefront (transom row, recessed central
  // entry, double doors). Master-c accepted
  // with NO correction. Master-a REJECTED
  // (FOUR storeys dealt -- two window rows;
  // nine windows a row; TWO lit windows).
  // Master-b REJECTED (FOURTEEN multi-pane
  // grid-sash windows against the documented
  // eleven 1-over-1; its lit fill dealt as a
  // dull orange spill mostly below the family
  // amber band, washing the lit window's
  // surround). Master-d REJECTED (windows
  // dealt as plain recessed panels without
  // glass or sashes; rustication only as side
  // quoins; invented cornice caps). Dealt
  // variations disclosed: TWELVE windows dealt
  // against ELEVEN documented (counted
  // programmatically on the master and the
  // built asset -- the dealt rhythm is one bay
  // denser); the windows are dealt as plain
  // dark slits without the 1-over-1 meeting
  // rail; one extra smooth ashlar course band
  // is dealt between the sill-level rusticated
  // band and the I-beam; a soft glow halo
  // stands around the lit window (outside the
  // tight-amber band, measured); the portrait
  // is vertically stretched by the stride plan
  // (growth x 1.499 / y 2.000). Build: master
  // plum (80,25,123) measured from the master's
  // own corners; content 1296x1028 flattened to
  // the family plum (89,25,91) -- 120,132 px,
  // lit asserted unchanged; NO interior plum
  // pockets found, facade leak ZERO; placement
  // per the family formula (per-axis stride:
  // 1296x1028 -> 1943x2056, growth x 1.499 /
  // y 2.000, both within the 2x bound) centred
  // on the 1943x3137 canvas (exactly 2x the
  // draw rect) -- the non-uniform stride is
  // the ART-127 canvas-distortion class,
  // disclosed; plum margins of 540 px above
  // and 541 px below the dealt band;
  // deterministic across two runs (identical
  // sha256). Exactly ONE lit element ships:
  // one upper window. Lit invariant on the
  // family's tight-amber band: exactly 20,740
  // px, ALL inside the lit window's field
  // x 1146..1227, y 1058..1409 (the field is
  // the built amber's own bbox), strays ZERO
  // -- asserted FLAT (the charcoal blocks, the
  // black beam and the dark glass measure
  // outside the band). Asset 1943x3137,
  // sha256 ea9607395d6cdcb22fae9447fc00df1566
  // 6b6ddbbdd7cdbc16532e9532a2bf01.
  // 379.2 m from the anchor.
  // Receipt: receipts/RFC004-ART-154.md.
  [136571590, 'kane-block'],
  // ART-155: Sakura So (way 297829610), 374
  // Powell Street. The geometry's name IS the
  // building's own operating name (OSM name
  // tag; the operator Lookout Housing and
  // Health Society's own history; City Council
  // reports "Sakura So Residence"). Styling
  // variants disclosed, never normalized:
  // "Sakura-So" / "Sakura-so" (the Places That
  // Matter guide, the City's Japantown
  // Historical and Cultural Review, the 2015
  // SRA survey, the JCCA Bulletin) -- the
  // geometry's unhyphenated "Sakura So"
  // governs. ONE whole building (9 nodes, 8
  // distinct + closing; bounds x 173936.26..
  // 174477.75, y 133409.08..134628.80 px,
  // ~16.9 m Powell Street frontage x ~38.1 m
  // deep, extending south toward Alexander).
  // BUILT 1912, architect William F. Gardiner,
  // for owner David Sanguineti (the Places
  // That Matter guide's Stop 6, read in full
  // this lane). First uses: the Sun Theatre
  // (1912-1918) and the Sun Rooms rental rooms
  // (1913-1941); S. Shibuya & Co. clothing
  // from 1919 (owner Sono Nakazawa); Aki
  // Restaurant opened here in 1963. Later the
  // Richmond Hotel (the City review: "The
  // rundown Richmond Hotel was renovated and
  // opened as Sakura-so"; the SRA survey
  // cross-references RICHMOND HOTEL to
  // SAKURA-SO 374 POWELL). The Japanese
  // Canadian Citizens' Association purchased
  // 374-378 Powell in July 1976 (the JCCA
  // Bulletin: from the Wong Family), renovated
  // the hotel and opened the Sakura-So Seniors
  // Residence in 1978; the seniors later moved
  // to the new Sakura-so at the Nikkei Centre
  // in Burnaby (the City review). Lookout
  // purchased the building in 2001 (its own
  // history) -- a purchase date, NOT a
  // construction date (the ART-142/152
  // program-date ruling). Today an SRA-
  // designated SRO residence with two
  // commercial spaces at grade, one holding
  // the H.A.V.E. Culinary Training Society
  // cafe (Lookout's history; the guide's
  // Stop 6 closes "Today, the H.A.V.E. Cafe
  // offers a sustainable culinary program" --
  // the chain that ties the 1912 Gardiner
  // building to this way: the guide's Stop 6
  // building houses H.A.V.E., and H.A.V.E.
  // sits in Sakura So's commercial space).
  // ADDRESS VARIANTS disclosed, never settled:
  // 374 Powell (OSM addr tag; the 2015 SRA
  // survey; H.A.V.E. Cafe's own address) vs
  // 376 Powell (Council reports RTS 10611
  // (2014) and RTS 11044 (2015); the Greater
  // Vancouver Food Bank partner list) vs the
  // historic range 374-378 Powell (the guide;
  // the JCCA purchase). UNIT COUNT CONFLICT
  // disclosed, never settled: 37 (OSM
  // building:flats=37; Lookout's history "a
  // 37-housekeeping unit residence") vs 38
  // (the 2014 Council report "38 rooms"; the
  // 2015 report "38 single room occupancy
  // (SRO) units"; the SRA survey's row
  // "Sakura-So 376 Powell 38"; the 2000
  // Homelessness Plan's "38 transitional
  // housing beds"). The 2014 Housing Agreement
  // + $190,000 grant (RTS 10611) secured the
  // units as social housing for 60 years / the
  // life of the building; the 2015 amendment
  // (RTS 11044) set at least one-third of
  // rooms at the shelter rate; average rent
  // $390 (2015 report). STOREYS AGREE at three
  // (OSM building:levels=3 and the grounding
  // photograph: ground + two upper floors).
  // HERITAGE NEGATIVE, proven two ways: (1)
  // the City heritage-sites dataset, 300 m
  // query at the way's centroid -- 42 records,
  // NONE at 374/376 Powell and none named
  // Sakura; the single 60 m record is the New
  // World Hotel, 390-396 Powell (dataset id
  // 1356, eval A), whose point falls EAST of
  // (outside) this way -- a NEIGHBOUR, fenced,
  // its facts not inherited; (2) the full CRHP
  // list for Vancouver -- 0 hits for "374
  // Powell" and 0 for "Sakura"; Powell Street
  // entries stand only at Gastown addresses
  // (6-124 Powell). NOT on the Vancouver
  // Heritage Register, NOT on the CRHP --
  // stated at exactly that level: a documented
  // historic building in the Japantown
  // historic area. The City review narrates
  // Sakura-so without any register entry for
  // it; a housing-partner page's colloquial
  // "heritage building" is not a listing;
  // Heritage Vancouver's watch list names the
  // Sakura-So Seniors Home as a community
  // anchor, not a register entry.
  // SIGN AUDIT: no building name sign on the
  // facade in the grounding photograph -- none
  // portrayed, none invented. The white fascia
  // band over the right-hand storefront
  // carries the tenant H.A.V.E. Culinary
  // Training Society lettering -- NOT glyph-
  // legible in the only inspectable photograph
  // (recorded, not transcribed; the band is
  // dealt PLAIN, the ART-142 rule). Tenant
  // signage is dressing (the ART-122/148
  // rule); the gooseneck lamps above the
  // storefronts are dealt as fixtures.
  // PORTRAIT: the Powell Street (north)
  // elevation as photographed c.2017 in the
  // Places That Matter guide (Powell Street
  // Festival Society) -- the ONE inspectable
  // photograph after an exhausted hunt
  // (Wikimedia Commons name searches +
  // 250 m geosearch: no photograph of this
  // building; the operator's site carries no
  // residence photograph; no VHF plaque page
  // found; the City review PDF's direct
  // download 403'd this lane -- its streetscape
  // photographs ground NOTHING, disclosed; the
  // guide's Stop 7 photograph depicts the
  // Maikawa Department Store, 365 Powell --
  // the neighbour across the street, fenced).
  // The facade as photographed: buff tan
  // brick, flat parapet, five bays; two upper
  // floors of five white-framed windows each,
  // every window with a transom light; subtle
  // pilaster strips; ground floor of dark
  // storefront glazing between brick piers.
  // Master-c accepted with NO correction.
  // Master-a REJECTED (SEVEN windows a row
  // against the documented five, the bays
  // paired unevenly). Master-b REJECTED (FOUR
  // window rows -- four storeys dealt against
  // the documented three; seven windows a
  // row). Master-d REJECTED (windows dealt
  // WITHOUT the documented transom lights;
  // dense brick coursing across the whole
  // facade against the photograph's smooth
  // buff field; brick dealt paler and more
  // yellow than photographed). Dealt
  // variations disclosed: the ground floor is
  // dealt as five equal dark storefront panels
  // between piers against the photograph's two
  // commercial fronts + entries (a
  // simplification); the middle floor's
  // recessed window panels are dealt more
  // pronounced than the photograph's shallow
  // pilasters; the top floor is dealt without
  // pilaster strips (the photograph shows
  // subtle strips on both upper floors); pier
  // bases are dealt at grade; the portrait is
  // vertically stretched by the stride plan
  // (growth x 0.639 / y 2.000, the ART-127
  // class). Build: master plum (83,24,71)
  // measured from the master's own corners;
  // content 1696x1129 flattened to the family
  // plum (89,25,91) -- 47,138 px, lit asserted
  // unchanged; NO interior plum pockets found
  // (no interior-slot correction was needed),
  // facade leak ZERO; placement per the family
  // formula (per-axis stride: 1696x1129 ->
  // 1083x2258, growth x 0.639 / y 2.000, within
  // the 2x bound) centred on the 1083x2555
  // canvas (exactly 2x the draw rect); plum
  // margins of 148 px above and 149 px below
  // the dealt band; deterministic across two
  // runs (identical sha256). Exactly ONE lit
  // element ships: the top-floor centre
  // window. The buff brick shares the lit
  // window's colour family, so the lit
  // invariant is FIELD-SCOPED (the ART-142/148
  // shape): exactly 16,622 tight-amber px
  // inside the lit window's field x 488..593,
  // y 368..898; the remaining 53,380 tight-
  // amber px of the asset's 70,002 are buff-
  // brick fabric, disclosed, not strays.
  // Asset 1083x2555, sha256 4c2dc2b164a749b6
  // ef17cca55da5fd0db9a8eeaab6e61d74d928deb
  // 20f40c801.
  // 379.3 m from the anchor.
  // Receipt: receipts/RFC004-ART-155.md.
  [297829610, 'sakura-so'],
  // ART-156: Pender Hotel (way 299753767),
  // 31 West Pender Street. The geometry's
  // name IS the register name: CRHP place
  // 7742 "Pender Hotel" (the way's own
  // heritage:website tag points at 7742;
  // the City heritage-sites dataset record
  // id 2367, "29-31 W PENDER ST | Pender
  // Hotel", eval B, has its point INSIDE
  // this way's bounds). OPERATING NAME
  // variant disclosed, never normalized:
  // Skwachays Lodge (the name given to the
  // building in a 2012 ceremony by Chief
  // Ian Campbell of the Squamish Nation;
  // the operator's site and awning) -- the
  // geometry/register name "Pender Hotel"
  // governs. Historic other names (CRHP):
  // Palmer Rooms (the original 1913 name)
  // and Wingate Hotel (from 1946, under
  // owner Lai Hing). Operator variants
  // disclosed: Vancouver Native Housing
  // Society (VNHS, the 2010-12 developer)
  // and British Columbia Indigenous
  // Housing Society (BCIHS, the society's
  // later name; Wikipedia's current
  // operator). ONE whole building (8
  // nodes, 7 distinct + closing; bounds
  // x 150488.60..151109.71, y 139715.68..
  // 140930.76 px, ~19.4 m Pender frontage
  // x ~38.0 m deep): the RETAINED 1913
  // heritage facade fronting the 2012
  // building behind it (the ART-135/154
  // retained-facade shape -- the facade is
  // dealt as photographed; the building
  // behind it is disclosed, never dealt as
  // the facade's own storeys). BUILT 1913
  // for Storey and Campbell (developers
  // Jonathan Storey and Roderick Campbell
  // Jr.), architect W. T. Whiteway (CRHP +
  // the way's architect tag agree),
  // builders Campbell & Wilkie (CRHP);
  // opened as the Palmer Rooms, lodging
  // rooms over a ground-floor retail
  // store. HERITAGE at its true level,
  // with a DESIGNATION CONFLICT disclosed,
  // never settled: CRHP 7742 formally
  // recognized 1994/11/21, listed on the
  // Canadian Register 2007/07/17; the City
  // dataset records municipal designation
  // No / HRA No, while the City Council
  // 2015 SRO report states heritage
  // designation and a Heritage
  // Revitalization Agreement were approved
  // in the 2010 conversion, and the
  // Whiteway biography likewise calls it
  // designated -- carried at exactly what
  // each source says. Character-defining
  // elements (CRHP, front elevation):
  // stepped parapet; elaborate pressed-
  // metal cornice with brackets, dentils
  // and rosettes; segmental-arched third-
  // floor windows with terra cotta lintels
  // and keystones; flat-headed second-
  // floor windows; terra cotta friezes
  // between the second and third storeys
  // and (with a wreath motif) between the
  // first and second; terra cotta
  // pilasters at the ground floor;
  // recessed entry doors. REDEVELOPMENT:
  // the City purchased the building in
  // 2008; VNHS demolished the building
  // with care to preserve the heritage
  // facade (BC Gov News 2011ENER0039) and
  // built the new building behind it --
  // redevelopment architect Joe Wai (Joe
  // Wai Architects; VNHS's own words via
  // Vancity: "Our architect for the
  // project, Joe Wai"; the longhouse is
  // his design) -- a REDEVELOPMENT
  // attribution, never the 1913 architect
  // (the ART-149/154 shape). Skwachays
  // Lodge opened in 2012: 24 supportive
  // apartments + healing lodge apartments,
  // a rooftop traditional longhouse and
  // the 40.5-foot "Dreamweaver" story
  // pole by master carver Francis Horn
  // Sr. (also spelled Horne -- variant
  // disclosed; a secondary narration's
  // attribution to Chief Janice George
  // conflicts and is not followed). UNIT
  // CONFLICT disclosed, never settled: 24
  // + 13 healing-lodge apartments (the
  // 2010 Council permit; BC Gov 2011) vs
  // 24 + 18 (the 2012 opening releases;
  // the 18 later became the hotel rooms).
  // STOREYS: the dealt FACADE is three
  // (CRHP + OSM building:levels=3 + both
  // photographs agree); the new building's
  // total is 5 (Wikipedia floor count) vs
  // 7 (Montecristo, single source) --
  // disclosed, neither dealt beyond the
  // photographed crown; the operator calls
  // the former hotel "three-and-a-half-
  // story" (its own phrasing, disclosed).
  // ADDRESS: 31 W Pender (OSM, CRHP) = the
  // dataset's range 29-31 (the operator's
  // "29/31 West Pender"; the awning's 29
  // and 31 numerals) -- disclosed.
  // SIGN AUDIT: no permanent name sign on
  // the heritage facade (the CRHP
  // character-defining elements list
  // none) -- none portrayed, none
  // invented. The red ground-floor awning
  // carries the operator's lettering
  // ("SKWACHAYS LODGE / HOTEL / GALLERY",
  // 2017 photograph): awning lettering is
  // DRESSING, recorded not transcribed;
  // the canopy is dealt PLAIN red (the
  // ART-122/145 rule). The entrance
  // welcome pole (Vancity) stands at the
  // entry, in shadow in both photographs
  // -- recorded, not portrayed. Lamppost
  // banners and sandwich boards are
  // dressing. The CRHP page's nearby-
  // places thumbnails depict OTHER
  // buildings (one judged: a cream-brick
  // building of many narrow windows) --
  // fenced, not this building (the
  // ART-147 carousel rule).
  // PORTRAIT: the Pender (south) elevation
  // as photographed in two SHA-1-verified
  // Commons frames (2012, just opened;
  // 2017, the awning in place) + the
  // CRHP's own front-elevation photograph:
  // golden-brown brick, five bays;
  // segmental-arched third floor, flat-
  // headed second floor, the two terra
  // cotta friezes, the cream pressed-metal
  // cornice, the stepped parapet, the dark
  // storefront ground floor; above the
  // parapet the grey longhouse gable with
  // its two pale formline panels and the
  // story pole, as photographed.
  // Master-d accepted with NO correction.
  // Master-a REJECTED (FOUR facade
  // storeys -- two flat-headed floors
  // dealt against the documented three
  // storeys). Master-b REJECTED (four
  // storeys again, and its longhouse gable
  // dealt as a stepped pyramid against the
  // photographed pitched gable). Master-c
  // REJECTED (FIVE facade levels; its
  // gable panels dealt as figurative whale
  // and eagle line drawings, not formline;
  // a staircase parapet). Dealt variations
  // disclosed: the story pole is dealt as
  // a carved strip recessed in the gable,
  // not standing proud above the ridge as
  // photographed; two beam ends are dealt
  // (the photographs show several); the
  // parapet steps are dealt as cream block
  // piers; the ground-floor pilasters are
  // dealt as rusticated brick piers; the
  // formline panels are dealt as symmetric
  // face motifs (the photographed panels
  // are asymmetric compositions); the
  // portrait is stretched by the stride
  // plan (growth x 1.003 / y 1.529).
  // Build: master plum (105,35,83)
  // measured from the master's own
  // corners; content 1238x1623 flattened
  // to the family plum (89,25,91) --
  // 427,421 px, lit asserted unchanged; NO
  // interior plum pockets found (no
  // interior-slot correction was needed),
  // facade leak ZERO; placement per the
  // family formula (per-axis stride:
  // 1238x1623 -> 1242x2482, growth
  // x 1.003 / y 1.529, within the 2x
  // bound) on the 1242x2482 canvas
  // (exactly 2x the draw rect), no
  // margins; deterministic across two
  // runs (identical sha256). Exactly ONE
  // lit element ships: the third-floor
  // CENTRE arched window (pale amber). The
  // golden-brown brick shares the lit
  // window's colour family, so the lit
  // invariant is FIELD-SCOPED (the
  // ART-142/148/155 shape): exactly 11,063
  // tight-amber px inside the lit window's
  // field x 551..702, y 848..1292; the
  // remaining 31,139 tight-amber px of the
  // asset's 42,202 are golden-brown brick
  // fabric, disclosed, not strays.
  // Asset 1242x2482, sha256 5a059d3efda3de
  // 9652bdbcdf1084879d184c16ca07ca410ec4e
  // 25b9b4a3ff369.
  // 381.2 m from the anchor.
  // Receipt: receipts/RFC004-ART-156.md.
  [299753767, 'pender-hotel'],
  // ART-157: Malkin Building (way 136258926),
  // 55 Water Street. The geometry's name IS
  // the building's own name: CRHP place 2604
  // "Malkin Building" (the way's own
  // heritage:website tag points at 2604; the
  // City heritage-sites dataset record id
  // 2428, "53-57 WATER ST | Malkin Building",
  // eval B, has its point INSIDE this way's
  // bounds; the way's wikidata Q56706461 is
  // VERIFIED as this building -- P477 = 2604
  // and its coordinates fall inside the
  // way's bounds). Other names (CRHP):
  // Malkin's Warehouse, Third Malkin
  // Warehouse. NAME-COLLISIONS fenced, their
  // facts NOT imported: the McLuckie
  // Warehouse, 353 Water Street (CRHP 2557),
  // carries "W.H. Malkin Building" as an
  // OTHER NAME -- a different building
  // (1901-02; Malkin was its first TENANT);
  // the Twigge Block, 141 Water Street
  // (CRHP 2536), carries "Malkin Warehouse"
  // as an other name -- also a different
  // building. ONE whole building (8 nodes,
  // 7 distinct + closing; bounds
  // x 151638.21..153226.18, y 129278.32..
  // 130896.64 px, ~49.6 m Water Street
  // frontage x ~50.6 m deep). BUILT in two
  // halves for W.H. Malkin Co., wholesale
  // grocers (the third Malkin warehouse on
  // Water Street, the first the firm
  // OWNED): the west half 1907, designed by
  // John Edmeston Parr and Thomas A. Fee;
  // the eastern half 1911-12, designed and
  // built by J.M. McLuckie (CRHP) --
  // ATTRIBUTION SPLIT disclosed: gastown.org
  // credits Parr & Fee as the architects
  // with McLuckie as the east half's
  // BUILDER; CRHP, the register of record,
  // governs as stated. DATE SPLIT disclosed:
  // CRHP construction 1907 (west half) vs
  // the way's start_date 1912 (the east
  // half's completion); gastown.org gives
  // the range 1907-1912. HERITAGE at its
  // true level: CRHP 2604 formally
  // recognized 2003/01/14 (heritage
  // designation), listed on the Canadian
  // Register 2005/03/14; the City dataset
  // records eval B, municipal designation
  // Yes, HRA Yes, provincial No -- against
  // which the City Council administrative
  // report (RTS 02172, July 9, 2001, read in
  // full) states the building "was
  // designated, along with many other
  // buildings in Gastown and Chinatown, by
  // the Provincial Government in 1971" --
  // both carried as the sources state them,
  // never settled. Character-defining
  // elements (CRHP): massive six-storey plus
  // lower level Edwardian masonry commercial
  // warehouse; flat-roofed cubic massing
  // with no setbacks; tripartite division --
  // articulated base, shaft, heavy
  // projecting cornice at the roofline;
  // rectangular storefront openings with a
  // metal cornice above; tan high-fire
  // pressed brick cladding on the front
  // facade, sandstone sills, common red
  // brick side and rear walls; heavy timber
  // post-and-beam interior. The Council
  // report adds decorative coursing and
  // medallions at the upper levels (the
  // diamond medallions dealt between the
  // lowest upper row's windows). FABRIC-
  // DESCRIPTION SPLIT disclosed: the
  // Council report says "clad in red brick"
  // and the way's facade colour tag reads
  // tan (#BDA18D) -- the photographs govern:
  // the front is a warm red-brown pressed
  // brick. STOREYS AGREE: six plus a lower
  // level (CRHP) = the way's levels 6,
  // height 21 m; the photographs show the
  // tall storefront level + FIVE upper
  // window rows (crop-counted on the
  // portrait frame). UNITS: the way's flats
  // tag reads 56 -- single source, stated
  // as such (upper floors are residential
  // live/work studios since the 2001 HRA
  // conversion, DE405358; the Old Spaghetti
  // Factory has held the ground floor since
  // the adaptive-reuse era). ADDRESS: 55
  // Water (way/CRHP/Council) vs the
  // dataset's range 53-57 -- disclosed,
  // never settled. SIGN AUDIT: no permanent
  // name sign on the facade -- none
  // portrayed. The yellow "55 WATER / FOR
  // RENT" leasing banner hung over one bay
  // in the 2012 photographs is temporary
  // DRESSING, recorded not transcribed; the
  // tenant fascias and awnings (Old
  // Spaghetti Factory, Michelle's) are
  // dressing, the awnings dealt plain
  // green; the "Malkin's Best" trademark
  // sign is known from a 1929 photograph
  // (VPL 11552, noted not inspected) -- a
  // historic state, recorded not portrayed.
  // PHOTOGRAPHS: six Commons frames of this
  // building, downloads verified by SHA-1
  // against the Commons API before
  // grounding, judged SEQUENTIALLY (the
  // ART-105 rule): "Malkin Building 01.JPG"
  // (2012, the way's wikidata image, SHA-1
  // 5a35b5fe0e6b051b8ff44daacbb06aedc86b6891)
  // a street oblique of the lower floors;
  // "Malkin Building 02.JPG" (SHA-1
  // 144136dca6ce851a82f2cdcbffaa14a3537e759b)
  // front-on lower five floors; "Malkin
  // Building 03.JPG" (SHA-1
  // 603e94dd9460f6223a1728b839e5738cbe9be28c)
  // the portrait full-height frame (cornice
  // to storefront); "Malkin Building
  // 04.JPG" (SHA-1
  // 244e8f0941660a4f07b6bf14c8723f17f0e4f15b)
  // a 2006 renovation-era view (the
  // DE405358 application sign legible at
  // its edge -- the Council report's own
  // permit); "Malkin Building 2.jpg"
  // (SHA-1 74dff234d7c81c96e58aef2d1edefcd
  // 939a7c3e1) a small full-facade frame;
  // "Malkin Building 3.jpg" (SHA-1
  // 94ca888055368baab28473437cbd845451c16f37)
  // the REAR elevation from the railway
  // side -- common red brick, large
  // industrial sash -- recorded, NOT the
  // drawn elevation. The drawn elevation
  // is the Water Street (south) front.
  // PORTRAIT: master-d accepted with NO
  // correction (six storeys, seven bays,
  // one lit window, single medallion band,
  // cream modillions and sills, green
  // storefront cornice and awnings).
  // Master-a NOT CHOSEN (it dealt a SECOND
  // diamond-medallion band the photographs
  // do not show, and grouped its windows).
  // Master-b NOT CHOSEN (its cornice dealt
  // dark green against the photographed
  // pale metal; five bays). Master-c
  // REJECTED (FOUR upper rows -- five
  // levels against six documented). Dealt
  // variations disclosed: the main
  // cornice's slab is dealt red-brown with
  // cream modillions (the photographs show
  // a pale metal cornice); seven bays are
  // dealt against the photographed eleven-
  // bay rhythm; the brick is dealt flat.
  // Build: master plum (92,33,91) measured
  // from the master's own corners; content
  // 1128x1628 flattened to the family plum
  // (89,25,91) -- 189,147 px, lit asserted
  // unchanged; NO interior plum pockets
  // found (no interior-slot correction was
  // needed), facade leak ZERO; placement
  // per the family formula (per-axis
  // stride: 1128x1628 -> 2256x3256, growth
  // x 2.000 / y 2.000, within the 2x bound)
  // on the 3176x3353 canvas (exactly 2x
  // the draw rect), no margins;
  // deterministic across two runs
  // (identical sha256). LIT: exactly ONE
  // lit element -- one upper-floor window
  // (flat amber). The cream sills and
  // modillions shed anti-alias speckle
  // into the lit window's colour family,
  // so the invariant is FIELD-SCOPED (the
  // ART-144/149 shape): exactly 38,968
  // tight-amber px inside the lit window's
  // field x 1770..1960, y 1358..1668; the
  // remaining 128 tight-amber px of the
  // asset's 39,096 are cream-fabric
  // anti-alias speckle, disclosed, not
  // strays.
  // Asset 3176x3353, sha256 dda1969c9bcb4c
  // 0a5a7a00ec8f419aa60d988e5deac325a2a7ec8
  // 2b104a9a43a.
  // 385.1 m from the anchor.
  // Receipt: receipts/RFC004-ART-157.md.
  [136258926, 'malkin-building'],
  // ART-158: Sun Wah Centre (way 297610723),
  // 268 Keefer Street. The geometry's name IS
  // the building's own name (OSM name tag;
  // name:zh-Hant 新華中心; the way's own
  // website tag is the centre's own site,
  // whose header reads "SUN WAH CENTRE
  // 新華中心"). ONE whole building (10
  // nodes, 9 distinct + closing; bounds
  // x 168456.89..170418.95, y 146519.56..
  // 147765.28 px, ~61.3 m Keefer frontage x
  // ~38.9 m deep): a red-brown brick
  // mall/parkade -- ground floor of
  // storefronts with a brick entrance arch
  // and the teal-green framed main entrance,
  // one floor of large rectangular windows,
  // one floor of small arched windows with a
  // round window and the building's gold
  // name sign, and TWO open parking deck
  // levels on top (OSM building:levels=6;
  // 200+ in-building parking spaces, the
  // centre's own site). BC Artscape Sun Wah
  // (opened March 2018, a tenancy) occupies
  // the Lower Ground, 3rd and 4th floors;
  // ZAS Architects was the ARTSCAPE tenant-
  // improvement/feasibility architect, NOT
  // the building's architect -- carried as a
  // TI attribution only. NO construction
  // date and NO original architect found in
  // any source read -- stated plainly; the
  // lobby's "SUN WAH CENTRE 30 YEARS" wrap
  // is an anniversary wrap, NOT a
  // construction date (the ART-142
  // program-date ruling). HERITAGE NEGATIVE,
  // proven two ways: (1) the City
  // heritage-sites dataset, 300 m query at
  // the way's centroid -- 68 records, NONE
  // at 268 Keefer and none named Sun Wah;
  // (2) the full CRHP list for Vancouver --
  // 0 hits for "Sun Wah" and 0 for "268
  // Keefer" (a CRHP name search likewise
  // returned no results). NOT on the
  // Vancouver Heritage Register, NOT on the
  // CRHP. The NEIGHBOUR Keefer Rooms,
  // 218-222 Keefer (dataset id 1073, eval C;
  // CRHP "218 Keefer Street") IS listed --
  // fenced, its facts NOT inherited.
  // SIGN AUDIT: the building's own permanent
  // gold name sign stands on the Keefer
  // facade (a gold "S" device + 新華中心 +
  // SUN WAH CENTRE, right of the round
  // window) -- documented as the building's
  // name (OSM name:zh-Hant; the centre's own
  // header), but its glyphs are NOT
  // glyph-legible at native resolution in
  // the only inspectable photographs, so it
  // is dealt as an abstract gold band of
  // marks and RECORDED, not transcribed
  // (the ART-142 rule). The "268" door-glass
  // numerals are entrance dressing (the
  // ART-083 rule); the red "WELCOME TO SUN
  // WAH" banner is an event banner,
  // dressing; tenant fascias are dressing.
  // Interior lettering (the lobby's
  // 新華文化中心 elevator wrap) recorded,
  // not transcribed (the ART-121 rule).
  // PHOTOGRAPHS: the hunt was exhausted;
  // grounding is the Wikimedia Commons
  // panorama "Vancouver Chinatown pano.jpg"
  // (Keefer at Gore, looking west; download
  // SHA-1 verified eefb7ea8a87a6948aab8d4
  // 5a284df576bcdce487) and its crops,
  // judged SEQUENTIALLY with PIL crops (the
  // ART-105 rule): the Keefer (south)
  // elevation -- red-brown brick, ground
  // arch + teal entrance, large-window
  // floor, arched floor + round window +
  // gold sign, two open decks. The Commons
  // Panoramio Keefer frame (SHA-1 verified)
  // depicts a LANE between NEIGHBOURING
  // brick buildings -- fenced, grounds
  // nothing. The centre's own site photos
  // are interiors (mall storefronts, the
  // entrance doors, the elevator lobby) and
  // the ZAS project photos are Artscape
  // interiors -- recorded, grounding no
  // facade; two ZAS interiors corroborate
  // the arched windows from inside.
  // PORTRAIT: the Keefer Street (south)
  // elevation as photographed. Master-c
  // accepted with NO correction (ground
  // floor brick arch + teal-green framed
  // entrance, one floor of large rectangular
  // windows with exactly ONE lit window
  // unit, one floor of small arched windows
  // + the round window + the gold sign dealt
  // as an abstract band of marks, the two
  // open parking deck levels dealt as one
  // tall open section with two railing
  // bands, its plum bays dealt SEE-THROUGH,
  // the ART-136/138 class). Master-a NOT
  // CHOSEN (it dealt a SURPLUS window floor
  // between the arched floor and the ground,
  // and put the round window on that floor
  // at the far right). Master-b NOT CHOSEN
  // (its sign dealt large PSEUDO-GLYPH marks
  // imitating characters; its round window
  // dealt as a solid amber disc; the decks
  // dealt as one railed terrace; no ground
  // arch). Master-d NOT CHOSEN (bright
  // red-orange brick; the deck bays dealt
  // DARK enclosed, not see-through; the
  // arched floor mixed with deck bays; a
  // gold sign BAR with pseudo-marks; no
  // brick arch). Dealt variations disclosed:
  // the two deck levels are dealt as one
  // tall open section; the sign band spans
  // the facade above the arched row (the
  // photographed sign is a compact group
  // within the arched floor); the round
  // window is dealt at the arched floor's
  // far right (the photographs place it
  // left of the sign group); the arched row
  // is dealt as twelve even arches (the
  // photographs show grouped arches); the
  // teal canopy is dealt as a wide flat band
  // above the arch (the photographed canopy
  // is smaller, over the entrance proper); a
  // small gabled penthouse pier is dealt at
  // the deck's centre; the portrait is
  // stride-grown x 1.658 / y 2.000.
  // Build: master plum (83,15,74) measured
  // from the master's own corners; content
  // 2366x828 flattened to the family plum
  // (89,25,91) -- 438,837 px, lit asserted
  // unchanged; the open decks' see-through
  // bays measure 281,633 px in 77 components
  // (classified, NOT filled); NO interior
  // plum pockets below the deck band (no
  // interior-slot correction was needed),
  // facade leak ZERO; placement per the
  // family formula (per-axis stride:
  // 2366x828 -> 3924x1656, growth x 1.658 /
  // y 2.000, within the 2x bound) centred on
  // the 3924x2607 canvas (exactly 2x the
  // draw rect), plum margins of 475 px above
  // and 476 px below the dealt band;
  // deterministic across two runs (identical
  // sha256). LIT: exactly ONE lit element --
  // one large-window-floor window unit (two
  // sashes). The gold sign's anti-aliased
  // edges share the lit window's colour
  // family, so the invariant is FIELD-SCOPED
  // (the ART-141/147 shape): exactly 65,484
  // tight-amber px inside the lit window's
  // field x 1542..1940, y 1405..1655; the
  // remaining 5,562 tight-amber px of the
  // asset's 71,046 are the gold sign band's
  // edge anti-aliasing, disclosed, not
  // strays.
  // Asset 3924x2607, sha256 50d9334d97b42dae
  // 9df2c7f699afc3fdabd0c295743a1d9c4794ed383
  // 0e2db02.
  // 386.9 m from the anchor.
  // Receipt: receipts/RFC004-ART-158.md.
  [297610723, 'sun-wah-centre'],
  // ART-159: Paris Block (way 299753781),
  // 53 West Hastings Street. The geometry's
  // name IS the building's register name:
  // the way's own heritage:website is CRHP
  // place 8619, "Paris Block" (formally
  // recognized 1994/11/21, Community Heritage
  // Register, Vancouver Charter s.582;
  // listed on the Canadian Register
  // 2008/01/24); the City heritage dataset
  // id 2344 (51-53 W Hastings, evaluation B,
  // designation Yes, HRA Yes) has its point
  // inside the way's bounds. ONE whole
  // building (6 nodes, 5 distinct + closing;
  // bounds x 149759.24..150695.93, y
  // 135996.00..137378.48 px, ~29.3 m
  // Hastings frontage x ~43.2 m deep): a
  // five-storey Edwardian commercial block,
  // built as the Eastern Building for John
  // F. Deeks, architect Thomas Hooper of
  // Hooper and Watkins (the OSM architect
  // tag misspells him "Thomas Hopper" --
  // disclosed, the register spelling
  // governs); other names Deeks Block /
  // Eastern Building / Strathcona Hotel
  // (CRHP). Pierre Paris Shoes traded at
  // street level from 1919 into the 1970s;
  // its painted sign on the EAST facade is
  // register-listed character-defining
  // fabric. Character-defining elements
  // (CRHP): rectangular form built to the
  // property line, symmetrical design, brick
  // construction, stone trim, ribboned swags
  // below the fifth-floor stepped brickwork,
  // columns with Ionic capitals spanning the
  // third and fourth storeys, stepped
  // ornamental brickwork, the east-facade
  // painted sign, main-floor storefront.
  // CONFLICTS disclosed, never settled:
  // construction/opening 1907 (the City
  // history board at the way's own corner
  // node, the Changing Vancouver record,
  // listings) vs a 1908 permit (CV) vs CRHP
  // construction date 1909; built as an
  // apartment block (CRHP SoS) vs offices
  // (the board's text, CV's directories);
  // hotel conversion "within two years" of
  // 1907 (board) vs by 1910 (CRHP, CV);
  // Pierre Paris tenure sixty years (CRHP,
  // board) vs over seventy (MLS copy);
  // residential conversion completed 2008
  // (CV, MLS year-built) vs 2009 (board);
  // units 29 (CV) vs 47 (MLS) vs 50
  // (estateblock); storeys five (CRHP, OSM
  // levels=5, the photographs) vs six (MLS);
  // address 53 vs the dataset range 51-53;
  // brick red (CRHP; the 1978 photograph's
  // unpainted state) vs cream-painted today
  // -- the current photographs govern the
  // portrait. R. T. Perry designed $15,000
  // of alterations in 1909 and Gair
  // Williamson rehabilitated the building
  // for Salient Developments 2006-08 (permit
  // DE4110397; HRA + designation approved at
  // the 2006-09-26 public hearing) --
  // alterations/rehabilitation attributions,
  // never promoted.
  // SIGN AUDIT: NO permanent name sign
  // stands on the Hastings facade -- none
  // portrayed, none invented. The oval ACME
  // CAFE blade sign is a TENANT sign
  // (dressing, recorded). The east-facade
  // Pierre Paris Shoes painted sign and the
  // HOTEL STRATHCONA wall band stand on the
  // UNDRAWN east elevation -- recorded, not
  // transcribed (the ART-129/137/139 rule).
  // The City history board tagged on the
  // way's corner node is street furniture --
  // its text is recorded on the receipt, the
  // board is not portrayed.
  // PHOTOGRAPHS: grounding is two CURRENT
  // photographs from the Corbel Commercial
  // brochure (the building's own leasing
  // brochure) and the post-2008 frame of the
  // Changing Vancouver diptych, judged
  // SEQUENTIALLY with PIL crops (the ART-105
  // rule): cream painted brick, 3 bays x 4
  // upper floors of paired casements in dark
  // teal-green frames, pilasters with
  // red-brown Ionic capitals, ONE ribboned-
  // swag frieze below the top floor, dentil
  // cornice, dark teal-green storefront. The
  // CRHP's own front photograph and the 1978
  // diptych document the pre-renovation /
  // unpainted states -- historic, massing
  // only. Wikimedia Commons holds NO
  // photograph of this building (name
  // searches and a 120 m geosearch returned
  // none) -- hunt limit disclosed.
  // PORTRAIT: the Hastings Street (south)
  // elevation as photographed. Master-a
  // accepted with NO correction (cream
  // facade, 3 bays x 4 upper floors, ONE swag
  // frieze band, red-brown Ionic capitals,
  // dark dentil cornice, dark teal multi-pane
  // storefront, exactly ONE lit window).
  // Master-b REJECTED (TWO lit windows, two
  // capital rows). Master-c NOT CHOSEN (TWO
  // swag frieze bands; the building has one).
  // Master-d NOT CHOSEN (five upper window
  // rows, six levels; two swag bands). Dealt
  // variations disclosed: window units dealt
  // as triples (wide centre + sidelights
  // under a multi-pane transom row) against
  // the photographs' paired casements; the
  // Ionic capitals crown pilasters spanning
  // floors 2-4 (CRHP: columns spanning the
  // 3rd-4th storeys); the swag band sits
  // directly atop the capitals; the cornice
  // is dealt dark teal (photographs: dark
  // metal); the parapet is dealt as a plain
  // cream band.
  // Build: master plum (84,34,76) measured
  // from the master's own corners; content
  // 1059x1675 flattened to the family plum
  // (89,25,91) -- 106,614 px, lit asserted
  // unchanged through flattening; NO interior
  // plum pockets (no interior-slot
  // correction was needed), facade leak ZERO;
  // placement per the family formula
  // (per-axis stride: 1059x1675 -> 1873x2849,
  // growth x 1.769 / y 1.701, within the 2x
  // bound) on the 1873x2849 canvas (exactly
  // 2x the draw rect), no margins;
  // deterministic across two runs (identical
  // sha256). LIT: exactly ONE lit element --
  // one upper-floor window unit. The cream
  // frieze and speckle shed tight-amber
  // anti-aliasing into the lit window's
  // colour family, so the invariant is
  // FIELD-SCOPED (the ART-141/147 shape):
  // exactly 77,415 tight-amber px inside the
  // lit window's field x 159..636, y
  // 833..1377; the remaining 3,274 tight-
  // amber px of the asset's 80,689 are
  // cream-frieze/speckle anti-aliasing,
  // disclosed, not strays.
  // Asset 1873x2849, sha256 17fd7d868cdbec9e
  // 10dde312d3ecf52a98dd67b79ccb12ebb87bdbb3e
  // 70132ae.
  // 389.0 m from the anchor.
  // Receipt: receipts/RFC004-ART-159.md.
  [299753781, 'paris-block'],
  // ART-160: China Villa (way 1031493991),
  // 300 East Pender Street. The geometry's
  // name IS the building's own operating
  // name: a seniors assisted-living
  // residence operated by the Christ Church
  // of China at the same address (BC Housing
  // Zone 6 listing, May 2025: "China Villa,
  // 300 Pender St E", 51 units -- 48 bachelor
  // + 3 one-bedroom, 65+, non-profit; the
  // City non-market housing inventory names
  // the church as sponsor). The way carries
  // NO wikidata and NO heritage:website tag
  // -- nothing to distrust, nothing to lean
  // on. ONE whole building of a COMPLEX:
  // satellite imagery with both OSM polygons
  // projected proves the way is the long
  // rectangular EAST block of the Christ
  // Church of China complex on Lot A, Block
  // 122, Plan VAP13208, DL196; the church
  // building itself stands on the
  // neighbouring way 299600872 to the west
  // (fenced -- church fabric is NOT dealt),
  // and the tall apartment tower east of the
  // villa (way 299600873) is a neighbour,
  // fenced. 13 nodes, 12 distinct; bounds x
  // 172473.87..174135.72, y 143621.32..
  // 144159.56 px, 51.9 m x 16.8 m.
  // HERITAGE NEGATIVE proven two ways: the
  // City heritage-sites dataset 300 m query
  // returned 67 records, NONE inside the
  // way's bounds, none at 300 E Pender, none
  // named China Villa; the estate's cached
  // full CRHP Vancouver list (367 rows) holds
  // 0 hits for "China Villa", 0 for "Christ
  // Church", no entry at 300 E Pender. The
  // site's zoning is CD-1 (52B) (By-law
  // 4393, 1968) -- zoning, NOT a heritage
  // listing or designation, stated at that
  // level. The neighbouring CD-1 (396) at
  // 333 East Pender (Grace Seniors Home) is
  // a DIFFERENT building -- fenced, its
  // height limit is not this site's.
  // CONSTRUCTION: the City property-tax
  // record for the parcel (PID 008-706-212)
  // gives year_built 1970; OIC 2348
  // (1971-07-06) records an Elderly Citizens
  // Housing Aid Act grant to the church.
  // The villa was built as part of the
  // church's relocation project on Parcel A
  // (the church itself opened around 1974 --
  // the CHURCH's date, NOT promoted to the
  // villa's). NO architect found for the
  // villa or the complex in any source read
  // -- stated plainly. NO source states a
  // storey count for the villa -- stated
  // plainly; the portrait follows the
  // photographs.
  // SIGN AUDIT: NO "China Villa" name sign
  // is documented in any inspected source --
  // none portrayed, none invented. The
  // operator's vertical character column
  // beside the entrance is the OPERATOR's
  // sign (the church's name) -- recorded,
  // NOT portrayed (the ART-153 rule). The
  // small rectangular sign by the entrance
  // is not legible -- recorded, not
  // transcribed.
  // PHOTOGRAPHS: grounding is the complex's
  // Pender frontage photographs from the
  // church's own site, a 2016 partner-page
  // entrance photograph and a 2024 forum
  // front view, judged SEQUENTIALLY with PIL
  // crops (the ART-105 rule), plus satellite
  // imagery with a polygon overlay proving
  // the complex composition: the villa's
  // Pender (north) elevation is a tall
  // off-white stucco wall, largely blank,
  // with a continuous dark clerestory band
  // directly under the eave, under a long
  // shallow brown gabled roof with deep
  // overhanging eaves; the entrance portico
  // stands at the EAST end (flat canopy on
  // posts, steps, handrails, ramp, recessed
  // glazed doors). Wikimedia Commons holds
  // NO photograph of this building (geosearch
  // 250 m zero, 500 m neighbours only) --
  // hunt limits disclosed on the receipt
  // (KartaView image hosts unreachable; the
  // Assisted Living Registry 403'd, its entry
  // NOT read, no ALR claims made).
  // PORTRAIT: the Pender (north) elevation
  // as photographed. Master-a accepted with
  // NO correction (blank off-white wall,
  // continuous dark clerestory band with
  // exactly ONE amber-lit segment, long
  // brown gabled roof, flat-canopy portico
  // on two wooden posts at the east end).
  // Master-b NOT CHOSEN (pitched portico
  // canopy; lit segment a tiny sliver).
  // Master-c NOT CHOSEN (broad multi-pane
  // lit stretch; white glass-block grid
  // band). Master-d NOT CHOSEN (pitched
  // shingled portico canopy; white-mullioned
  // band). Dealt variations disclosed: the
  // clerestory band is dealt as segmented
  // dark window units (the photographs show
  // a continuous dark band); the roof's end
  // eaves turn slightly (the photographed
  // east end turns the same way); the
  // portico's brown panel above the doors
  // is dealt as the recess shadow.
  // Build: master plum (81,40,83) measured
  // from the master's own corners; content
  // 1876x390 flattened to the family plum
  // (89,25,91) -- 105,093 px, lit asserted
  // unchanged through flattening; interior
  // plum pockets filled with their ring
  // median (73 pockets, 296 px -- the
  // ART-120/121/146 interior-slot class),
  // facade leak ZERO; placement per the
  // family formula (per-axis stride:
  // 1876x390 -> 3324x780, growth x 1.772 /
  // y 2.000, within the 2x bound) on the
  // 3324x1192 canvas (exactly 2x the draw
  // rect); deterministic across two runs
  // (identical sha256). LIT: exactly ONE lit
  // element -- one segment of the clerestory
  // band. The invariant is FIELD-SCOPED (the
  // ART-141/147 shape) to the lit segment's
  // field x 2037..2250, y 346..496: exactly
  // 4,582 tight-amber px, ALL inside the
  // field -- speckle outside ZERO, disclosed.
  // Asset 3324x1192, sha256 f20716c3fc3c493
  // c99fa6cd7e6de90b054e7cc2b3f6f191946c3cb
  // b755ff168c.
  // 391.6 m from the anchor.
  // Receipt: receipts/RFC004-ART-160.md.
  [1031493991, 'china-villa'],
  // ART-161: Sun K. S. Floral (way 297424757),
  // 389 East Hastings Street, Vancouver. The
  // geometry's name is the TENANT's: a Chinese
  // florist at street level (OSM shop=florist,
  // phone +1-604-687-4094 — the same number
  // the place listings carry for "Ing Suey Sun
  // Tong Association Sun K.S. Floral"). The
  // BUILDING is the Ing Suey Sun Tong
  // Association headquarters: the BC Heritage
  // Branch clan-association study (read in
  // full) records 389 Hastings Street East,
  // built 1901, purchased by the association
  // through member donations in 1920,
  // originally built for Thomas Jeffs by
  // contractor Robert E. Maxwell (contractor
  // carried as contractor, never promoted to
  // architect; NO architect named in any
  // source read). The 1949 directory puts the
  // association at 389 1/2 — the half address
  // is THIS building's upper floor, the store
  // at 389 (Sunkist Produce in 1942-49; the
  // florist today). The way carries NO
  // wikidata and NO heritage:website tag —
  // nothing to distrust, nothing to lean on.
  // ONE whole building: satellite imagery
  // (z19/z20, polygon projected) proves the
  // way is the corner house at Hastings x
  // Dunlevy — the one-storey storefront
  // addition at the south end, the steep-
  // roofed house behind it, a lower rear
  // addition and the yard wall along Dunlevy;
  // the detached houses west (383 East
  // Hastings and its neighbours) and the
  // hotel east across Dunlevy are NEIGHBOURS
  // — fenced. 12 nodes, 11 distinct; bounds
  // x 174962.80..175236.32, y 138421.52..
  // 139270.40 px, 8.5 m x 26.5 m.
  // HERITAGE NEGATIVE proven two ways: the
  // City heritage-sites dataset 300 m query
  // returned 64 records, NONE inside the
  // way's bounds, none at 389 East Hastings,
  // none named Ing Suey Sun Tong (a direct
  // streetnumber=389 query also returns no
  // record for this address); the estate's
  // cached full CRHP Vancouver list (the
  // ART-093 cache) holds 0 hits for "Ing
  // Suey", 0 for "Jeffs", no entry at 389
  // East Hastings. The clan-association
  // study's inclusion is a heritage STUDY
  // mention, NOT a register listing or a
  // designation — stated at that level (the
  // ART-140/155 rule).
  // CONSTRUCTION: built 1901 (the clan study,
  // single source — labelled single-source);
  // the association's 1920 purchase is the
  // study's and the Courier feature's agreed
  // fact. OSM building:levels=2 agrees with
  // the photographed two storeys plus attic.
  // NO unit count stated in any source read —
  // stated plainly (the 1949 person index
  // shows several renters at 389 — a historic
  // rooming use, not a unit count).
  // SIGN AUDIT: the building's own permanent
  // sign IS portrayed: the white box sign
  // mounted on the addition's roof against
  // the house's south wall, red characters
  // 伍胥山公所 (read left-to-right as
  // installed, verified letter-by-letter in
  // the photograph) over black capitals ING
  // SUEY SUN TONG ASSOCIATION — the
  // association is the building's owner-
  // occupant since 1920 and the building is
  // documented under its name (the
  // ART-140/141 own-sign shape, NOT the
  // ART-153 operator rule: that operator's
  // sign stood on a NEIGHBOURING way's
  // building; this headquarters IS this
  // building). The florist tenant's fascia
  // panels on the addition (a small panel
  // reading SUN K.S. FLORAL in part, occluded
  // by the traffic light in the photograph,
  // and a red-character panel 新奇士 — the
  // tenant's own name, Sun Kei Si) are TENANT
  // dressing — dealt PLAIN, recorded, not
  // transcribed. The vertical character sign
  // on the Dunlevy yard wall stands on the
  // UNDRAWN east elevation — recorded, not
  // transcribed (not glyph-legible at the
  // photograph's resolution either).
  // PHOTOGRAPHS: exactly ONE inspectable
  // photograph of the building found after an
  // exhausted hunt — the clan study's own
  // photograph (extracted from the study PDF,
  // sha256-verified), a south-east corner view
  // (sha256 d9a78c6a...): white house, steep
  // dark shingled cross-gabled roof, one-
  // storey corner storefront with barred
  // window and gated entry, the association
  // box sign, the white fire escape on the
  // south wall, the oriel bay and yard wall
  // on the Dunlevy elevation; judged
  // SEQUENTIALLY with PIL crops (the ART-105
  // rule), plus z19/z20 satellite imagery
  // with the polygon projected proving the
  // footprint composition. The study's second
  // page-7 photograph depicts the Kong Chow
  // building at 251 East Pender — a NEIGHBOUR
  // in the document, fenced. Hunt limits
  // disclosed: Commons geosearch 250 m holds
  // NO photograph of this building (the
  // Tweedale Block frames are the neighbour
  // at 341 East Hastings — fenced); no
  // Changing Vancouver post found; Street
  // View endpoints dead (the ART-160
  // finding). The beige gable visible behind
  // the storefront in the photograph is the
  // WESTERN NEIGHBOUR's (383 East Hastings —
  // its brown roofs on satellite, its wall
  // colour differs) — fenced, NOT dealt.
  // PORTRAIT: the Hastings (south) elevation
  // as photographed. Master-a accepted with
  // ONE disclosed correction (the ART-145
  // glyph-cell class): its sign dealt
  // 伍督山公所 — glyph 2 督 (U+7763) for the
  // documented 胥 (U+80E5); the wrong glyph
  // was erased whole-cell (per-row panel
  // interpolation; a first flat-fill attempt
  // left a visible patch and clipped the
  // English line's anti-aliasing and was
  // redone) and 胥 was stamped in from a Noto
  // Serif CJK Bold stencil coloured with the
  // master's own sign red sampled from glyph
  // 1; the built sign was re-verified glyph
  // by glyph (伍胥山公所 + ING SUEY SUN TONG
  // ASSOCIATION). Masters b/c/d NOT CHOSEN
  // (b: spire roof, fire escape floating off
  // the silhouette, glyph 脊; c: pyramid
  // roof, four-flight fire escape spilling
  // off the silhouette, glyph 督; d:
  // truncated flat-topped roof, lit-window
  // glow halo, glyph 脊 — no master dealt 胥,
  // so no sibling donor existed; the stencil
  // is the disclosed fallback). Dealt
  // variations disclosed: the roof is dealt
  // as a full front gable (the photographed
  // south aspect shows the steep front slope;
  // the documented cross-gable stands on the
  // Dunlevy elevation); the fire escape is
  // dealt as a two-balcony zigzag spanning
  // the upper wall (the photographed escape
  // is a more compact zigzag); the two upper
  // south-wall windows are dealt as a pair —
  // the photograph resolves the escape
  // clearly but the south wall only partly
  // (sign and escape occlude), so the pair is
  // JUDGEMENT informed by the east
  // elevation's paired rhythm; the gated
  // entry is dealt as a full-height scissor-
  // gate door (the photograph shows a
  // recessed gated entry). Build: master plum
  // (71,34,67) measured from the corrected
  // master's own corners; content 739x1728
  // flattened to the family plum (89,25,91)
  // — 216,505 px, lit asserted unchanged
  // through flattening; interior plum pockets
  // filled with their ring median (281
  // pockets, 437 px — the ART-120/121/146
  // interior-slot class), facade leak ZERO;
  // placement per the family formula
  // (per-axis stride: 739x1728 -> 547x1814,
  // growth x 0.740 — a uniform-stride shed —
  // / y 1.050, within the 2x bound) on the
  // 547x1814 canvas (exactly 2x the draw
  // rect); deterministic across two runs
  // (identical sha256).
  // LIT: exactly ONE lit element — the upper
  // right window. The invariant is
  // FIELD-SCOPED (the ART-141/147 shape) to
  // the lit window's field x 370..441,
  // y 505..710: exactly 2,541 tight-amber px,
  // ALL inside the field — speckle outside
  // ZERO, disclosed.
  // Asset 547x1814, sha256 060918120bf59eae
  // 2d20e25101cf128fa202e6eb94d1cf09830e810
  // 8ac97a319.
  // 394.3 m from the anchor.
  // Receipt: receipts/RFC004-ART-161.md.
  [297424757, 'sun-k-s-floral'],
  // ART-162: Lore Krill Housing Co-operative
  // (way 1496426575), 65 West Cordova
  // Street, Vancouver. The geometry's name
  // IS the building's own name — the way's
  // own tags carry addr:housenumber 65 /
  // addr:street West Cordova Street and no
  // wikidata and no heritage:website tag —
  // nothing to distrust, nothing to lean
  // on. A non-market housing co-operative
  // designed by Henriquez Partners
  // Architects (team: Gregory Henriquez,
  // Shawn Strasman, Jaime Dejo, Fred
  // Markowsky, John Maki, Frank Stebner,
  // Jason Martin — the Canadian Architect
  // project record), opened fall 2002,
  // winner of a 2004 Governor General's
  // Medal in Architecture (cited as "Lore
  // Krill Housing Co-op and City of
  // Vancouver Parkade"; the City Council
  // minutes of 2004-07-06 congratulate the
  // co-op for the award "for 65 West
  // Cordova St."). Named in honour of Lore
  // Krill, the late Downtown Eastside
  // co-op and poverty activist (d. 1999).
  // ONE whole COMPLEX inside one way,
  // proven by satellite imagery with the
  // OSM polygon projected onto it: two
  // connected eight-storey slabs around a
  // multi-level courtyard, joined by a
  // ground-floor podium and two galvanized
  // steel bridges, over a three-level
  // underground parkade owned by the City
  // of Vancouver. 11 nodes, 10 distinct;
  // bounds x 150050.43..151614.51,
  // y 132527.44..134110.84 px, 48.9 m x
  // 49.5 m. Neighbours fenced: the Rees &
  // Higgins Block (way 1496426574, sharing
  // two nodes) west; the Fortin Building,
  // 57 W Cordova, east; and the
  // co-operative's SECOND building at 230
  // East Georgia (way 297468429) — a
  // different building of the same co-op,
  // its 97 units are NOT this building's.
  // UNITS, disclosed never settled: 106 at
  // THIS building (Canadian Architect:
  // 86 non-market + 20 market; CHF BC's
  // directory: "106 apartments at 65 West
  // Cordova"; the CMHC tour page's own
  // 2003 charge table sums to 106) vs the
  // tour page's prose "213 units" (its own
  // table contradicts it) vs ~203 quoted
  // co-op-wide (106 here + 97 at 230 East
  // Georgia per CHF BC = 203 — a co-op
  // total, not this building). A UBC
  // student wiki gives the co-op's address
  // as 239 East Georgia — that is the
  // OTHER building's address (CHF BC's
  // headline address is the Georgia
  // building's), fenced, not imported. A
  // City Council parkade report spells the
  // name "Laurie Krill" — a document
  // misspelling, disclosed; the co-op's
  // own name governs.
  // HERITAGE — NOT a clean negative, NOT
  // a listing, carried at exactly what the
  // record says (the ART-153 shape): the
  // City heritage-sites dataset carries a
  // record AT this address — id 2289,
  // 65-69 W CORDOVA ST, its point INSIDE
  // the way's bounds — category HERITAGE
  // BUILDINGS, building name "N/A",
  // evaluation group "N/A", municipal
  // designation Yes, provincial No, HRA
  // No, status Active (the 300 m query
  // returned 157 records; every other
  // in-range record is another address,
  // fenced). The record names no building
  // and evaluates none — it is not
  // promoted to a listing of the co-op
  // building, and it is not flattened
  // into a negative either. The estate's
  // cached full CRHP Vancouver list (the
  // ART-093 cache) holds 0 hits for "Lore
  // Krill", "Krill" or 65 (West) Cordova:
  // no CRHP entry. The Gastown historic
  // district context is stated as
  // context, not as this building's
  // status.
  // SIGN AUDIT: NO permanent name sign is
  // documented in any photograph judged —
  // none portrayed, none invented. No
  // address numerals are legible in the
  // photographs — recorded, not dealt. The
  // ground-floor storefront glazing
  // carries no legible lettering in the
  // grounding frames.
  // PHOTOGRAPHS: the CMHC Faculty Design
  // Summit 2003 tour gallery (tboake.com)
  // — 20 frames, sha256-verified, judged
  // SEQUENTIALLY with PIL crops (the
  // ART-105 rule). Grounding for the
  // Cordova elevation: lore2590 (street
  // oblique: continuous dark canopy,
  // setback glazed ground floor between
  // brick piers) and lore2588 (upward
  // view: basket-weave brick, wide
  // windows with red frames, dark
  // diagonally-braced spandrel panels).
  // The courtyard, bridge, roof-terrace
  // and rear frames are recorded, not
  // drawn (red steel bridges; concrete
  // courtyard faces with wood-tone
  // frames; the north elevation's
  // sawtooth angled bays; five landscaped
  // roof terraces). One gallery frame
  // (lore2629) depicts a DIFFERENT
  // building — small punched windows, a
  // bank storefront, uniform brick —
  // fenced, grounds nothing (a gallery
  // can hold another building). Wikimedia
  // Commons geosearch at 250 m holds NO
  // photograph of this building
  // (neighbours only) — hunt limit
  // disclosed. Satellite imagery (Esri
  // z20, polygon projected) proves the
  // complex composition and the roof
  // terraces.
  // PORTRAIT: the West Cordova (south)
  // elevation as photographed. Master-a
  // accepted with ONE disclosed correction
  // (the ART-134 floor-unit-duplication
  // class): it dealt five upper window
  // rows over the ground floor (six
  // levels) against the documented eight
  // storeys, so floor units 2 and 3
  // (measured units 142-234 and 235-326
  // in content coords) were duplicated in
  // place; the lit window's unit was NOT
  // duplicated and the dealt-amber count
  // is asserted identical before/after
  // (1,122 px). Masters b/c/d NOT CHOSEN
  // (b: four upper rows of ribbon strips,
  // lit-window glow spilling onto the
  // brick above it; c: six rows of
  // curtain-glass bays against the
  // photographed brick-dominant facade,
  // the lit element a half-window sliver;
  // d: six rows, plum notches through the
  // ground floor at both ends, bays dealt
  // as a glass curtain). Dealt variations
  // disclosed: the brick is dealt with a
  // herringbone-woven texture (the
  // building's documented "basket weave"
  // is TONAL — barely discernible brick
  // colour differences bay by bay over
  // running bond); the parapet line
  // undulates slightly bay to bay (the
  // photographed parapet is flat); the
  // window rows are dealt uniform (the
  // photographs show narrower punched
  // windows on the upper floors); the
  // stepped penthouse element of the
  // Cordova face is not dealt. Build:
  // master plum (75,38,71) measured from
  // the corrected master's own corners;
  // content 2517x774 flattened to the
  // family plum (89,25,91) — 44,065 px,
  // lit asserted unchanged through
  // flattening; interior plum pockets
  // filled with their ring median (92
  // pockets, 177 px — the ART-120/121/146
  // interior-slot class), facade leak
  // ZERO; placement per the family formula
  // (per-axis stride: 2517x774 ->
  // 3128x1548, growth x 1.243 / y 2.000,
  // within the 2x bound) on the 3128x3251
  // canvas (exactly 2x the draw rect);
  // deterministic across two runs
  // (identical sha256).
  // LIT: exactly ONE lit element — one
  // window on the sixth dealt row. The
  // master's lit fill falls BELOW the
  // family's tight-amber line, so the
  // invariant is scoped to the DEALT-AMBER
  // band that isolates the lit core (the
  // ART-150 shape): exactly 2,770
  // dealt-amber px, ALL inside the lit
  // window's field x 1144..1220,
  // y 1867..1993 — speckle outside ZERO,
  // disclosed.
  // Asset 3128x3251, sha256 447147f0ee3116
  // 692fedadf8800f5a1e5cdf89003c0d3007d1a7
  // aef2d29cfa26.
  // 394.4 m from the anchor.
  // Receipt: receipts/RFC004-ART-162.md.
  [1496426575, 'lore-krill-housing-co-operative'],
  // ART-163: The FOMO (way 297468428) —
  // the geometry's name is the TENANT's:
  // The FOMO Gallery, a 2,000 sq ft events
  // venue (12794187 Canada Inc) that held
  // Unit 100 (the ground floor) of the
  // building at 221 East Georgia Street
  // c. 2021-2023; a venue listing marks it
  // permanently closed and a 2024 account
  // states it no longer exists. The
  // BUILDING is the three-storey brick
  // block at 221 East Georgia (built 1912
  // per the City property-tax record for
  // PID 015-662-128, Lot 12 Block 17 Plan
  // VAP184 DL196 — single-source; NO
  // architect found in any source read).
  // The way's own addr tags read 221 Main
  // Street — a CONFLICT, disclosed: the
  // polygon stands on the north side of
  // E Georgia ~150 m east of Main, and the
  // venue's own site, the City business
  // licence records and the tax record
  // (postal V6A 1Z6) all place the building
  // at 221 E Georgia, which governs. The
  // ground floor's earlier occupant was
  // 221A Artist Run Centre (2008 - exited
  // 2020-03-31), which took its NAME from
  // this address; the space housed the
  // Pollyanna Library 2017-2020. ONE whole
  // narrow building, 7.2 x 23.0 m, flat
  // roof (satellite overlay, sha256
  // bda7cb09...), fronting SOUTH onto
  // Georgia. Neighbours fenced: WEST the
  // unnamed six-storey building (way
  // 136962430); EAST the Lore Krill
  // co-op's SECOND building (way
  // 297468429; OSM addr 239 E Georgia,
  // ART-162's sources gave 230 — the
  // sibling's own conflict, not this
  // building's); ACROSS Georgia the King
  // Block (222-226 E Georgia) and the
  // London Hotel (208-212 E Georgia).
  // HERITAGE NEGATIVE two ways: the City
  // heritage-sites dataset at 300 m
  // returns 67 records, NONE at this
  // address and NONE inside the way's
  // bounds (nearest are the neighbours
  // above); the cached full CRHP
  // Vancouver list (333 rows) holds 0
  // hits for the address. Zoning HA-1A
  // (tax record) is zoning only, never
  // heritage. PORTRAIT: the Georgia
  // (south) elevation. The GROUND FLOOR is
  // grounded in THREE inspectable
  // photographs judged sequentially — the
  // ArtsBuild Ontario 221A case study's
  // captioned "221A's flagship space on
  // E Georgia (2014)" frame (PDF-extracted,
  // sha256 62b18bf5...) and two FOMO-era
  // Eventective frames (sha256 abe40958...,
  // 08930489...) — one consistent black
  // storefront system across both
  // tenancies: full-height glazing in
  // black frames (large window west,
  // glass double doors centre, window
  // pair east), black tile surround, a
  // black fascia band and a dark bulkhead
  // beam. The UPPER FLOORS are
  // UNPHOTOGRAPHED after an exhausted
  // hunt (Commons geosearch 250 m holds
  // NO photograph of this building; the
  // Flickr static CDN rate-limited the
  // hunt — 429, scope stopped, disclosed;
  // a Wayback image fetch returned HTML)
  // and are dealt JUDGEMENT from the
  // documented facts: three storeys (the
  // way's building:levels tag), weathered
  // dark brick (the sliver visible above
  // the storefront beam in the dusk
  // frame), two windows per floor, flat
  // parapet. The case study's other
  // frames depict 825 Pacific and the
  // King Block across the street —
  // fenced. NO permanent name sign of the
  // building is documented — none
  // portrayed: 221A's lit box sign and the
  // FOMO fascia letters + door decals are
  // TENANT dressing, recorded, not
  // transcribed; the fascia is dealt
  // PLAIN black. No address numerals are
  // legible in the grounding photographs
  // — none dealt. Master-a accepted
  // CLEAN (no correction): correct three
  // storeys, the grounded storefront
  // layout, blank fascia, exactly ONE lit
  // window. Master-b NOT CHOSEN (three
  // brick floors over the storefront —
  // four storeys against the documented
  // three — plus invented stone string
  // courses). Master-c NOT CHOSEN (the
  // storefront dealt as solid black
  // panels, its glazing lost). Master-d
  // NOT CHOSEN (an invented stone cornice
  // cap and a mid-height string-course
  // ledge; storefront panelled solid).
  // Dealt variations disclosed: the upper
  // windows are dealt as tall two-sash
  // units and their two-per-floor rhythm
  // is JUDGEMENT (unphotographed floors);
  // the doors are dealt panelled glass
  // (the photographs show flat glass
  // doors under tenant decals); the brick
  // is dealt uniform dark grey (the
  // photographed sliver reads weathered
  // grey-brown); the slim pale parapet
  // coping is dealt from the flat-roof
  // satellite reading. Build: master plum
  // (98,41,80) measured from master-a's
  // own corners; content 656x1831
  // flattened to the family plum
  // (89,25,91) — 204,061 px, lit asserted
  // unchanged through flattening; interior
  // plum pockets filled with their ring
  // median (3,082 pockets, 118,898 px —
  // the ART-120/121/146 interior-slot
  // class at texture scale: master-a's
  // gradient plum background put the dark
  // brick/glass texture's anti-alias
  // speckle within the flatten threshold;
  // the fill restored each speck from its
  // own ring; the built asset was audited
  // visually and reads clean), facade leak
  // ZERO (edge-connected flood fill on the
  // final asset); placement per-axis
  // stride 656x1831 -> 462x1538 (growth
  // x 0.704 / y 0.840, within the 2x
  // bound) on the 462x1538 canvas (exactly
  // 2x the draw rect); deterministic
  // across two runs (identical sha256).
  // LIT: exactly ONE lit element — one
  // window on the second dealt floor; the
  // lit invariant is FLAT on the family's
  // tight-amber band (no amber-family
  // fabric on this building): exactly
  // 19,760 lit px, ALL inside the lit
  // window's field x 290..364,
  // y 661..949 — speckle outside ZERO.
  // Asset 462x1538, sha256 8613986cffbcfcc
  // 7ec729c2e8c1e2a932eb55af6ff46d561602f
  // 01d68ee6ae24.
  // 394.8 m from the anchor.
  // Receipt: receipts/RFC004-ART-163.md.
  [297468428, 'the-fomo'],
  // ART-164: Lore Krill Housing Co-op
  // (way 297468429) — the geometry's name
  // IS the building's own name: the Lore
  // Krill Housing Co-operative's SECOND
  // building, at 239 East Georgia Street.
  // (ART-162 dressed the co-op's FIRST
  // building, 65 West Cordova, way
  // 1496426575; ART-162/163 fenced THIS
  // way as the sibling — its facts are
  // proven fresh here, not imported.)
  // IDENTITY: the architect's own project
  // record (JYW Architecture Inc. — Joe
  // Y. Wai Architect Inc., read in full):
  // "LORE KRILL CO-OPERATIVE HOUSING, 239
  // East Georgia Street" — a 97-dwelling-
  // unit 10-storey affordable housing
  // project with 5,000 sq ft of ground-
  // level commercial, in the HA-1A
  // historical area, completed July 2002,
  // construction cost $12M; traditional
  // reddish brick with muted textured
  // concrete and glass, colourful accent
  // colours at window sashes, canopies,
  // balconies and outdoor playspace
  // elements. Henriquez Partners is the
  // CORDOVA building's architect — NOT
  // imported here (Canadian Architect's
  // project record, read in full, is the
  // sibling's in every particular:
  // Henriquez, 86 non-market + 20 market
  // units, completed May 2002, $11M).
  // The City's non-market housing
  // inventory (queried live) carries the
  // project at 239 E Georgia, operator
  // Lore Krill Co-operative Housing
  // Association, occupancy year 2002, 97
  // units (the design-field sum), its
  // point (-123.09841302, 49.27881639)
  // INSIDE this way's bounds — the
  // identity chain proving which of the
  // co-op's two buildings this polygon is
  // (the inventory's 65 W Cordova point
  // falls inside ART-162's way, fenced).
  // A City Council Woodward's update
  // (April 2003, read in full) records
  // the Lore Krill Co-op's two buildings
  // with a total of 203 units at 65 West
  // Cordova and 239 East Georgia — 106 +
  // 97 = 203, reconciled (the fetched
  // text runs the figures together,
  // "2030 units" / "239127 East
  // Georgia" — an extraction artefact,
  // disclosed). The City property-tax
  // record for the parcel (Strata Plan
  // LMS4618, eight strata lots addressed
  // 223-237 E Georgia, PIDs 025-329-553
  // through 025-329-634, legal type
  // STRATA) reads year_built 2002 and
  // big_improvement_year 2002 for every
  // lot, zoning HA-1A, postal code
  // V6A 1Z6 — corroborating 2002.
  // ADDRESS CONFLICT, this building's
  // own, disclosed never settled
  // silently: 239 East Georgia is carried
  // by the way's own addr tags, the
  // architect's record, BC Housing's zone
  // listing, the City inventory and the
  // Council update; 230 East Georgia
  // appears ONLY in CHF BC's summary
  // prose ("97 apartments at 230 East
  // Georgia") — while CHF BC's own
  // address field for the co-op reads
  // "239 East Georgia Street*": one source
  // contradicting itself, 239 governing
  // on five independent sources, 230
  // carried as CHF BC's variant; the tax
  // record's strata addresses (223-237)
  // are the parcel's, disclosed beside
  // both. The co-operative is named in
  // honour of Lore Krill, the late
  // activist who worked tirelessly for
  // the area's residents (Canadian
  // Architect). NO award is claimed for
  // this building (the 2004 Governor
  // General's Medal cited 65 West Cordova
  // — the sibling's, not imported).
  // COMPOSITION: ONE whole building on
  // the full lot, Georgia frontage to the
  // lane — proven by the Esri z20
  // satellite frame with the polygon
  // projected (overlay in the lane
  // scratch): a ten-storey slab whose
  // west end steps down, a podium
  // courtyard with trees at the centre-
  // south, rooftop penthouses and a tan
  // tower element at the north-east, the
  // long white roof plane along the east
  // edge. 14 points, 13 distinct; bounds
  // x 167689.24..169201.07, y
  // 148051.68..149117.84 px, 47.2 m x
  // 33.3 m. The way's building:levels tag
  // reads 1 — flatly WRONG against the
  // documented ten storeys, disclosed,
  // not followed (the ART-145/152/163 tag
  // rule). NEIGHBOURS FENCED: WEST way
  // 297468428 (The FOMO, ART-163), sharing
  // this way's west edge at the south, and
  // the unnamed six-storey building (OSM
  // way 136962430) beyond; EAST the
  // unnamed way 297468430 and the Albert
  // Block, 245 E Georgia (way 297468435);
  // SOUTH across Georgia the King Block
  // (222-226 E Georgia) and the London
  // Hotel (208 E Georgia); NORTH across
  // the lane the Keefer-side buildings
  // incl. Sparrow Chinatown (239 Keefer).
  // The large flat gravel roof at the
  // satellite frame's north-west reads
  // continuous WEST past the polygon's
  // edge — a satellite observation, NOT
  // an amalgamation claim (the ART-163
  // shape).
  // HERITAGE NEGATIVE — proven two ways:
  // (1) the City heritage-sites dataset
  // 300 m query run live returns 65
  // records, NONE inside the way's bounds
  // and NONE at 239 or 230 E Georgia (the
  // nearest are the fenced neighbours:
  // King Block id 661 across Georgia,
  // 252-260 E Georgia id 662, Keefer Rooms
  // id 1073); (2) the estate's cached full
  // CRHP Vancouver list (the ART-093
  // cache, sha256 51e0b1e1...) holds 0 hits
  // for Lore Krill, 239 or 230 East
  // Georgia — its Georgia entries are
  // neighbours'. The HA-1A zoning is
  // district-level only, NOT a listing
  // (the ART-151 district rule). NO
  // wikidata or heritage:website tag rides
  // on the way — nothing to distrust,
  // nothing to lean on.
  // PHOTOGRAPHS — judged SEQUENTIALLY
  // with PIL crops: the architect's own
  // project photographs ground the
  // portrait — Lore1 (sha256 fa117a4c...):
  // an elevated view from the south-east
  // of the whole Georgia elevation (the
  // stepped west end, brick piers, cream
  // balcony bands, the podium terrace,
  // the tan tower at the north-east, the
  // ground-floor storefronts under glass
  // canopies, a blue project banner at the
  // podium face — dressing, recorded, not
  // transcribed); Lore2 (sha256
  // 8cc69a47...): the upper floors close
  // up (cream textured concrete panels,
  // solid balcony parapets, red brick
  // piers, the wooden roof pergola). The
  // JYW page is a one-pager: only the two
  // files NAMED for this project were
  // taken as its own — the images in the
  // preceding HTML segment belong to the
  // preceding project, fenced. CHF BC's
  // featured photograph for the co-op
  // (sha256 9ef0bc1b..., its file named
  // for E Georgia, its listing coordinates
  // this building's point) shows the
  // courtyard elevation — the recessed
  // centre bay stack, brick wings and the
  // roof pergola matching Lore1/Lore2's
  // fabric — recorded as corroboration,
  // not the drawn elevation's ground.
  // Wikimedia Commons geosearch at 250 m
  // holds NO photograph of this building
  // (50 files, neighbours only) — a hunt
  // limit, disclosed.
  // SIGN AUDIT: NO permanent name sign is
  // documented in any photograph judged —
  // none portrayed, none invented. No
  // address numerals are legible in the
  // photographs — recorded, not dealt.
  // PORTRAIT: the Georgia (south)
  // elevation. Master-a accepted CLEAN
  // (no correction): the documented ten
  // storeys (ground commercial + nine
  // rows); the terraced step-down at the
  // west end; reddish-brown brick piers
  // and cream balcony bands; the podium
  // terrace with wooden railing; the
  // wooden pergola on the roof; the plain
  // tan brick tower above the east roof;
  // exactly ONE lit window. Master-b NOT
  // CHOSEN (the west end dealt as one flat
  // two-bay step, the tower too wide and
  // too central, the lit fill a dull
  // brown-orange). Master-c NOT CHOSEN
  // (an invented cascading diagonal of
  // cantilevered slabs across the west
  // half, double-height glass walls).
  // Master-d NOT CHOSEN (a flat five-
  // storey west annex, double-height glass
  // bays, an invented black door on the
  // tower's face, solid white awning slabs
  // at the second level). Dealt variations
  // disclosed: the west step-down is dealt
  // as a regular five-step terrace (the
  // photographs show a less regular
  // stepping in two main stages); the
  // podium terrace is dealt at the centre
  // at the third level (the photographs
  // place it centre-west at the second);
  // the balconies are dealt as uniform
  // cream spandrel bands on every bay (the
  // photographs show projecting solid-
  // parapet balconies in the centre bays,
  // flush bands elsewhere); the ground
  // floor is dealt as uniform storefront
  // glazing (the photographs show varied
  // storefronts and a recessed entrance
  // zone); the tower is dealt at the
  // roof's east edge (the satellite places
  // it at the north-east, slightly in from
  // the edge). Build: master plum
  // (115,58,103) measured from master-a's
  // own corners; content 1803x1036
  // flattened to the family plum
  // (89,25,91) — 364,503 px, lit asserted
  // unchanged; interior plum pockets
  // filled with their ring median (847
  // pockets, 4,840 px — the ART-120/121/
  // 146 interior-slot class), facade leak
  // ZERO; placement 1803x1036 ->
  // 3024x2072 at offset (0,72) (growth
  // x 1.677 / y 2.000, within the 2x
  // bound) on the 3024x2216 canvas
  // (exactly 2x the draw rect);
  // deterministic across two runs
  // (identical sha256).
  // LIT: exactly ONE lit element — one
  // window (two panes, the left in shade)
  // in the slab's eastern half. The
  // window's shaded pane falls below the
  // family's tight-amber line, so the
  // invariant is scoped to the DEALT-AMBER
  // BAND that isolates the window (r>=180,
  // 120<=g<=200, 40<=b<=120, r-b>=110 —
  // the ART-150/162 shape): exactly 6,766
  // dealt-amber px, ALL inside the lit
  // window's field x 2093..2218,
  // y 1314..1448 — speckle outside ZERO
  // (the tight-amber core inside the same
  // window measures 2,954 px).
  // Asset 3024x2216, sha256 c88f495fcaadfe
  // 5b316ce13a8f313195fea2189b8c9c7bbb158
  // 88096aac99b52.
  // 398.2 m from the anchor.
  // Receipt: receipts/RFC004-ART-164.md.
  [297468429, 'lore-krill-housing-co-op'],
  // ART-165: New World Hotel;Tamura House
  // (way 297829611) — ONE building with TWO
  // names: the Tamura Building (Tamura
  // Hotel), 396 Powell Street, at the
  // southwest corner of Powell and Dunlevy,
  // and its historic hotel name, the New
  // World Hotel — the City register's own
  // 2025 administrative update adds 'Tamura
  // Building' to the New World Hotel
  // listing (one listing, two names).
  // Four-storey Edwardian Commercial block,
  // built 1912 (Statement of Significance;
  // the conservation plan says 1912/13, VHF
  // 1912-1914, the OSM start_date tag 1914 —
  // disclosed, never settled), designed by
  // Townsend & Townsend (Joseph and Alfred
  // Townsend, the way's own architect tag)
  // for Shinkichi Tamura. Vancouver
  // Heritage Register 'A' resource (City
  // dataset id 1356 at 390-396 Powell,
  // evaluation A, point inside this way);
  // municipal designation No, provincial
  // No, HRA No — a register listing, NOT a
  // designation, and no entry in the cached
  // full CRHP Vancouver list. Restored
  // 2016, completed January 2017, Merrick
  // Architecture (rehabilitation
  // attribution, never promoted); now
  // provincially owned SRO housing, 109
  // units, operated by the Lookout Society.
  // The drawn elevation is Powell (north):
  // buff face brick, three upper floors of
  // punched windows in four bays, applied
  // sheet-metal Corinthian columns (a pair
  // at the corner, one at the west end),
  // the bracketed sheet-metal cornice, and
  // the centred roof-top gabled pediment
  // carrying the building's own permanent
  // sign TAMURA / BUILDING (glyph-verified
  // letter-by-letter from the restoration
  // architect's own photographs), flanked
  // by urns. The Dunlevy (east) elevation —
  // the hotel entry with its HOTEL WORLD
  // sign (verified letter-by-letter) and
  // the corner suite entry pediment — is
  // recorded on the receipt, not drawn.
  // Asset 1384x2514, sha256 d6530e9bc0ad11
  // cebdd7d1d8b15cb4e3af4b79564d24020cea
  // c558bad5a48ee8.
  // 399.2 m from the anchor.
  // Receipt: receipts/RFC004-ART-165.md.
  [297829611, 'new-world-hotel-tamura-house'],
  // ART-166: Lipsett Building
  // (way 136571594) — the geometry's name
  // IS the building's own name: the
  // Lipsett Building, 66-68 Water Street,
  // Gastown — ONE whole building built in
  // TWO STAGES under ONE listing: the
  // eastern half built 1906 of brick with
  // heavy timber frame for Edward Lipsett
  // (sail and tent factory) on the site of
  // the former Gold Hotel, doubled in 1912
  // by a western half in board-formed
  // poured-in-place concrete, almost
  // identical in look. Designed by Dalton
  // and Eveleigh (the way's architect tag
  // names the partners individually,
  // Eveleigh first; architect:wikidata
  // points at Eveleigh alone — the firm
  // governs). The CRHP's Other Name is
  // 'Gold Building' — carried as an other
  // name, never merged. The way's
  // wikidata Q102362984 VERIFIED as this
  // building (P477 CRHP id 2525, coords
  // inside the way, address 66 Water).
  // Canadian Register place 2525: formally
  // recognized 2003/01/14, listed
  // 2005/03/08; City heritage dataset
  // record id 2429 (66-68 Water, eval C,
  // municipal designation Yes, provincial
  // No, HRA No, point inside this way).
  // Address variants disclosed: 68 (way
  // tag) / 66-68 (VHF + dataset) / 66
  // (CRHP + wikidata). The drawn elevation
  // is Water Street (north): red-brown
  // brick storefront ground floor under a
  // sheet-metal storefront cornice, three
  // cream-painted upper floors carrying
  // the CRHP's twin bands of ribbon
  // windows per half with sandstone sills,
  // projecting metal cornice, flat roof.
  // NO permanent name sign is documented
  // in any inspected photograph — none
  // portrayed; tenant awnings (Fabric
  // Night Club, World Wrap Place) are
  // dressing, recorded not transcribed.
  // The way's building:colour #27201C is
  // the dark SIDE/REAR wall colour (proven
  // by photograph), NOT the cream front —
  // photographs govern. The rear (lane)
  // elevation and the east party wall's
  // worn patches (possible ghost-sign
  // remnants, not glyph-legible) are
  // recorded on the receipt, not drawn.
  // Master-b accepted with ONE disclosed
  // correction (ART-148 surplus-lit class):
  // it dealt TWO adjacent lit windows; the
  // left-hand one was returned to the
  // master's own dark glass (9,143 warm px,
  // window-rectangle only), the kept
  // window's dealt-amber count asserted
  // identical before/after (7,742). The
  // lit fill (210,139,70) falling to
  // (186,122,68) sits below the family's
  // tight-amber line, so the invariant is
  // scoped to the DEALT-AMBER BAND that
  // isolates it (r 175..230, g 110..160,
  // b 50..100, r-b>=100 — the ART-150/162
  // shape): exactly 23,700 dealt-amber px
  // in the asset, ALL inside the lit
  // window's field x 824..901,
  // y 1213..1578 — speckle outside ZERO.
  // The background flatten threshold is 12,
  // not the family-usual 30: the master's
  // dark maroon brick sits at distance
  // 24..33 from its plum, and a 30
  // threshold flattened the brick piers to
  // plum (caught in-build, disclosed on
  // the receipt).
  // Asset 1969x3158, sha256 86777a46408888
  // 0c26e8bcb87daa2af3374f18f24147f0d929f9
  // b05f361a3970.
  // 399.5 m from the anchor.
  // Receipt: receipts/RFC004-ART-166.md.
  [136571594, 'lipsett-building'],
  // ART-167: Somerville Place
  // (way 297830109) — the geometry's name
  // IS the building's own operating name:
  // Somerville Place, 377 Powell Street —
  // 31 studio apartments of affordable
  // housing operated by The Bloom Group
  // Community Services Society (formerly
  // St. James Community Service Society),
  // occupancy 2002 (City non-market
  // housing dataset IndexNum 344, point
  // inside this way: 2 accessible + 29
  // standard studios = 31, matching the
  // way's building:flats 31). The project
  // is Development Permit DE404082 (DEOD):
  // Council minutes July 27, 1999 record
  // the 0.40 FSR amenity bonus (2,428 sq
  // ft) and the lease to St. James
  // restricting the bonused space to a
  // social service centre at nominal rent
  // to a non-profit agency. Dates
  // disclosed, never settled: DE approved
  // 1999 / DCL accounting year 2000 /
  // occupancy 2002. NO architect found in
  // any source read — a stated negative.
  // HERITAGE NEGATIVE proven two ways:
  // the City heritage-sites dataset 300 m
  // query holds NO record inside the way,
  // none at 377 Powell, none named
  // Somerville; the cached full CRHP
  // Vancouver list holds 0 hits for
  // 'Somerville' and 0 for '377 Powell'.
  // DEOD is zoning only, never heritage.
  // PHOTOGRAPH HUNT EXHAUSTED: no
  // inspectable photograph of the building
  // exists in any source read (Commons
  // geosearch + categories, the operator's
  // site incl. its 2014 Wayback snapshot;
  // three nearest Commons frames depict
  // other subjects and are fenced on the
  // receipt). The portrait is therefore
  // dealt from DOCUMENTED FACTS — four
  // storeys (way tag; 400-series unit
  // numbers corroborate), 31 studios,
  // flat roof (satellite), the narrow
  // Powell (south) frontage, the
  // ground-floor social service centre —
  // with facade material, colour, window
  // rhythm and entrance placement dealt
  // JUDGEMENT and labelled as such on the
  // receipt. NO sign is documented —
  // none portrayed; no address numerals
  // documented — none dealt. Master-c
  // accepted CLEAN (no correction):
  // exactly one lit window. Interior
  // pockets 824 / 43,416 px (enclosed
  // plum-family accents inside glass and
  // frame areas) restored by ring median,
  // the ART-163 interior-slot class. One
  // in-build repair, caught by the visual
  // audit and disclosed: the first build's
  // integer-stride shed repeated the
  // content's last row ~570 times as a
  // streaked void below the ground floor;
  // the shed now samples proportionally
  // (nearest native pixel). The lit fill
  // meets the family's TIGHT-AMBER line
  // (r>=225, g 140..200, b<110, r-b>=140):
  // exactly 13,709 tight-amber px in the
  // asset, ALL inside the lit window's
  // field x 639..710, y 909..1156 —
  // speckle outside ZERO.
  // Asset 1103x2423, sha256 b8e51574cd105d
  // ff3a5d57279632dc07ec216c689cde291c1ad
  // 0aefc5739076a.
  // 405.5 m from the anchor.
  // Receipt: receipts/RFC004-ART-167.md.
  [297830109, 'somerville-place'],
  // ART-168: Atlantic Furnished Rooms
  // (way 136258923), 81 West Cordova
  // Street, Gastown. The geometry's name
  // IS the building's own name. Identity
  // proven from the way's own evidence +
  // the registers: the way (addr 81 W
  // Cordova, heritage=yes mapper tag)
  // names the building; CRHP 2540
  // (formally recognized 2003/01/14,
  // listed 2005/03/08) is titled Atlantic
  // Furnished Rooms at 81 West Cordova
  // Street, and the City heritage-sites
  // dataset record id 2291 (81-85 W
  // Cordova, eval C, municipal
  // designation Yes, provincial No, HRA
  // No) has its point INSIDE the way's
  // bounds. Built 1906 for the original
  // owner Baron and Marquis James Canby
  // Cyprian DeBiddle Cope (site acquired
  // 1890, family owned until 1927). NO
  // architect is named in any source
  // read — a stated negative. ONE whole
  // building (satellite overlay: one
  // grey flat roof) on the NORTH side of
  // Cordova, fronting Cordova on its
  // SOUTH edge (the drawn elevation);
  // the current ground-floor tenant
  // (Neighbour menswear) is a tenancy,
  // not the building. Address carried
  // 81 (OSM + CRHP); the dataset and the
  // VHF Site Finder page carry the range
  // 81-85 — disclosed, never settled.
  // Grounding: the register's OWN 2004
  // front-elevation photograph (City of
  // Vancouver, via the CRHP page,
  // sha256-verified) + the register's
  // character-defining elements: two
  // storeys, flat roof, tan brick front
  // with rough-dressed sandstone
  // detailing, SIX segmental arched
  // window openings on the second floor
  // with corbelled recesses, sheet metal
  // cornice at parapet, ONE cast iron
  // column at storefront, monolithic
  // granite storefront threshold blocks.
  // Commons holds NO photograph of this
  // building (geosearch 500 m empty;
  // title searches return neighbours
  // only) — hunt limit disclosed. SIGNS:
  // NO permanent name sign is documented
  // — none portrayed; the two sloped
  // storefront awnings in the 2004
  // photograph are tenant dressing,
  // dealt PLAIN; the pale transom panel
  // over the wooden entry door carries
  // text in the photograph that is NOT
  // glyph-legible at the register
  // photograph's resolution — dealt as a
  // plain panel, recorded not
  // transcribed; no address numerals
  // glyph-verified — none dealt.
  // Master-a accepted CLEAN (no
  // correction): exactly one lit window.
  // Interior pockets 6,361 / 51,003 px
  // (enclosed plum-family components
  // inside glass and shadow areas)
  // restored by ring median, the ART-163
  // interior-slot class; a post-place
  // pass restored a further 122 px of
  // enclosed plum stranded by the
  // LANCZOS place step (same class, at
  // asset scale), and a saved-file
  // verify+repair loop filled a final
  // 4 px at the building's base (a
  // plum-gradient shadow channel whose
  // ring median was itself plum-family;
  // filled with the nearest non-plum
  // pixel's colour by BFS, verified
  // ZERO on the saved file); built
  // asset visually audited clean. The lit
  // window's fill is a PALE amber
  // gradient sharing the colour family
  // of the building's own tan brick /
  // cream stone, so the invariant is
  // FIELD-SCOPED (the ART-156/165
  // shape): tight-amber exactly 75 px,
  // ALL inside the lit field x 471..552,
  // y 353..678, speckle outside ZERO;
  // the wider dealt-amber band counts
  // 5,896 px in-field and 74,207 px of
  // brick/stone fabric outside,
  // disclosed.
  // Asset 886x1182, sha256 255afa565ee014
  // 875575ccd9fc960a744187802e1316ce43d9
  // da5b03419de31e.
  // 409.7 m from the anchor.
  // Receipt: receipts/RFC004-ART-168.md.
  [136258923, 'atlantic-furnished-rooms'],
  // ART-169: Albert Block (way
  // 297468435), 245 East Georgia Street,
  // Chinatown. The geometry's name IS
  // the building's own operating name
  // (also "Albert Block Studios").
  // Identity proven from the way's own
  // tags (245 East Georgia Street,
  // building:levels=9) + the City's
  // Urban Design Panel minutes
  // 2013-01-16 (DE 416284: a 9-storey
  // mixed-use building, ground-floor
  // retail + 40 rental units under
  // Rental 100, five units per floor;
  // architect Gair Williamson
  // Architects; owner 245 East Georgia
  // Holdings Inc.) + the building's own
  // site (albertblockstudios.ca, which
  // names Gair Williamson Architects)
  // + Modo's building directory.
  // Architect: Gair Williamson
  // Architects. Conflicts disclosed,
  // never settled: unit sizes 320-or-
  // 380 sq ft (UDP minutes) vs 320-365
  // sq ft (the firm's Canadian
  // Architect open letter); owner 245
  // East Georgia Holdings Inc. (UDP)
  // vs developer CJAD Holdings Ltd (a
  // UBC course table, which also gives
  // completion 2018, single secondary
  // source). HERITAGE NEGATIVE proven
  // two ways: the City heritage-sites
  // dataset (300 m: 56 records, none
  // inside the way, none at 245 E
  // Georgia, none named Albert Block;
  // the cached full pull from the
  // ART-168 lane) + the full CRHP list
  // (cached list sha256 d9f06814...,
  // verified as the real list via the
  // Lipsett entry idm 2525: zero hits
  // for Albert / 245 E Georgia). HA-1A
  // is zoning only. ONE whole building
  // (satellite overlay: one dark roof
  // running the polygon's full depth,
  // a mid-roof mechanical break),
  // fronting East Georgia on its SOUTH
  // edge (the drawn elevation); the
  // ground-floor shop (La Bomba) is a
  // tenancy, not the building.
  // Grounding: the building's OWN site
  // media library — day photograph
  // (sha256 cb6f1d4c...) + dusk
  // photograph (sha256 374a7c04...):
  // nine storeys, a fully glazed
  // frontage in TWO bays with white
  // frames (transom row over main
  // panes), a slatted sunshade band at
  // every floor line, ONE round
  // porthole disc per floor on the
  // centre pier, dark panel edge bands,
  // a dark sloped roof cap, a black
  // sloped canopy over a dark
  // ground-floor storefront. The rear
  // elevation (same glazed system) and
  // two interiors were inspected and
  // recorded, not drawn. The Canadian
  // Architect photographs are
  // access-gated (403) — noted, not
  // inspected, grounding nothing.
  // Commons holds NO photograph of
  // this building (geosearch 500 m:
  // 50 hits, all neighbours; title
  // search none) — hunt limit
  // disclosed. SIGNS: the building's
  // own permanent ALBERT neon outline
  // sign (A-L-B / E-R-T inside a square
  // outline, glyph-verified from the
  // site's own photograph, sha256
  // 59e21f2c...) stands on the EAST
  // side wall — an UNDRAWN elevation —
  // recorded, NOT portrayed (the
  // ART-165 shape); the ground-floor
  // tenant's LA BOMBA sign is dressing,
  // recorded not transcribed; no name
  // sign on the drawn elevation and no
  // glyph-verified address numerals —
  // none dealt. Master-a chosen with
  // ONE disclosed correction: the
  // master dealt TEN residential rows
  // for a documented EIGHT — TWO
  // complete dark floor units below
  // the lit unit deleted (master rows
  // 1711..2131; the cut region held
  // ZERO dealt-amber px and the
  // dealt-amber count is identical
  // before/after, 476 — the ART-162
  // floor-unit correction class; the
  // lit unit untouched). Masters b
  // (two warm floors) and d (two warm
  // zones) rejected; c not chosen
  // (lattice transoms + slatted
  // canopy). Interior pockets 6,978 /
  // 35,622 px (enclosed plum-family
  // speckle in the watercolour wash)
  // restored by ring median, the
  // ART-163 class; a post-place pass
  // restored a further 6 px; the
  // saved-file verify loop measures
  // enclosed-plum leak ZERO; built
  // asset visually audited clean
  // (eight rows, one lit window, no
  // seam at the deletion join). LIT:
  // the lit fill falls BELOW the
  // family's tight-amber line (master
  // tight-amber ZERO px), so the
  // invariant is scoped to the
  // DEALT-AMBER band (the ART-162/164/
  // 166 shape): asset dealt-amber
  // exactly 413 px, ALL inside the lit
  // field x 299..477, y 1730..1934 —
  // outside ZERO. Dealt variations:
  // the roof cap is dealt as a steep
  // wedge where the photographs show a
  // shallow mono-pitch slab; the
  // porthole discs are dealt at the
  // floor line where the photographs
  // carry them on the pier face.
  // Asset 587x2538, sha256 1c07f42bc9ef
  // e2d123f48fcbf2bddd4ec5410e94dcf4d41
  // a0aa2368f101e6e58.
  // 411.6 m from the anchor.
  // Receipt: receipts/RFC004-ART-169.md.
  [297468435, 'albert-block'],
  [136255880, 'hickey-block'],
  [1496426574, 'rees-and-higgins-block'],
  [512160936, 'hotel-metropole'],
  [295876023, '312-main'],
  [153486642, 'the-taylor'],
  [299755495, 'dougall-house'],
  [136962412, 'london-hotel'],
  [136258921, 'union-bank-building'],
  [136258922, 'dominion-hotel'],
  [299756768, 'pender-community-health-centre'],
  [390908516, 'grand-union-hotel'],
  [136258919, 'leeson-dickie-gross-co-warehouse'],
  [1190904678, 'strathcona-edge'],
  [299756769, 'arco-hotel'],
  [295769098, 'ginger'],
  [224056912, 'abbot-mansion'],
  [297968282, 'hugh-bird-residence'],
  [136570550, 'runkle-block'],
  [136570553, 'central-city-mission'],
  [297468436, 'arno-hotel'],
  [147224794, 'phnom-penh-restaurant'],
  [295769099, 'brickhouse'],
  [136570547, 'cook-block'],
  [37111511, 'international-village'],
  [297830916, 'settlement-building'],
  [136962420, 'murrin-rectifier-station'],
  [363413673, 'woodwards-pedestrian-bridge'],
  [136570540, 'gastown-hotel'],
  [297968283, 'mavis-mcmullen-place-downtown'],
]);

export function buildingArtKey(building) {
  if (!building) return null;
  return BUILDING_ART.get(Number(building.id)) || null;
}

// The rect the portrait fills: the footprint bounds extended up
// by the building's dealt height — the raised-roof silhouette.
export function buildingArtRect(building) {
  const b = building.bounds;
  return {
    x: b.x,
    y: b.y - building.heightPx,
    width: b.width,
    height: b.height + building.heightPx,
  };
}

// Storefront cards for the two named buildings with no footprint
// of their own. Rects verified clear of every building footprint
// and every road band in the shipped geometry (WO34 receipt).
// LIFE-SIZE (docs/WORLD-SCALE.md): positions are the exact
// transform of the shipped cards (tools/rescale_world.mjs) and
// the cards keep their real size — 21 x 15 m fronts.
export const STOREFRONT_CARDS = [
  { key: 'funky-winker-beans', name: 'FUNKY WINKER BEANS', x: 148329, y: 135692, width: 672, height: 480 },
  { key: 'the-44', name: 'THE 44', x: 141774, y: 136396, width: 672, height: 480 },
  { key: 'dctrl-328-w-hastings', name: 'DCTRL · 328 W HASTINGS', x: 132482, y: 136100, width: 672, height: 480 },
];
