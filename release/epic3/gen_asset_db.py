#!/usr/bin/env python3
"""Builds asset-db.json + ASSET-DB.md for SkidZ EPIC3.
Human = 1.0 height / 1.0 width. origin: OPERATOR (Dec 4 order verbatim),
RECOVERED (prior estate canon, see RECOVERED-CANON.md), INVENTED (East Van additions)."""
import json, collections

E = []
def add(**kw): E.append(kw)

def ent(id, name, cls, origin, shape, h=1.0, w=1.0, palette="", zones=None,
        rarity="common", weight=10, behaviour="", spray=False, notes="", source=""):
    add(id=id, name=name, **{"class": cls}, origin=origin, shape=shape,
        size={"heightRel": h, "widthRel": w}, palette=palette,
        spawnZones=zones or ["citywide"], rarity=rarity, spawnWeight=weight,
        behaviour=behaviour, spraypaintable=spray, notes=notes, source=source)

# ---------------- PERSONAL MOBILITY (operator list) ----------------
MOB = [
 ("crutches-stolen","Crutches (stolen off someone)","A pair of aluminium crutches carried or used as a slow hobble-aid; one grip wrapped in stolen hospital tape.",0.95,0.5,"hospital silver, tape-white","Used as mobility and as an improvised weapon pickup; original owner may appear and want them back."),
 ("walker","Walker","Four-legged aluminium walker with tennis-ball feet, grocery bag hanging off the bar.",0.9,0.7,"dull aluminium, yellow tennis-ball feet","Slow shuffle; bag holds cans for the depot run."),
 ("skateboard","Skateboard","Standard popsicle deck, worn graphic, one chipped tail.",0.12,0.35,"deck graphic varies (percyphon)","Fast on pavement, loud on brick; kickflip idle animation."),
 ("longboard","Longboard","Long pintail deck, big soft wheels.",0.12,0.45,"natural wood + percyphon graphic","Cruises arterials; carves downhill toward the water."),
 ("board-dog-tow","Skateboard/longboard pulled by dog","Rider on board, leash clipped to an eager street dog doing the pulling.",1.0,0.8,"dog varies (see street-dog)","Dog sets the speed; rider just steers and yells encouragement."),
 ("bmx","BMX","20-inch BMX, pegs, no brakes worth mentioning.",0.75,0.5,"chrome / rattle-can black","Hops curbs; couriers and teens."),
 ("mountain-bike","Mountain bike","Front-suspension MTB, knobby tires, mud on the downtube.",0.8,0.5,"mud-brown over percyphon frame colour","Cuts through alleys and park trails."),
 ("road-bike","Road bike","Drop-bar road bike, skinny tires, courier-grade lock coiled on the frame.",0.85,0.45,"percyphon frame colour","Fastest unpowered street vehicle; hates streetcar-track grooves (none here, hates potholes instead)."),
 ("ebike","E-bike","Pedal-assist e-bike with fat battery downtube; delivery-bag variants common.",0.85,0.55,"black battery slab, percyphon frame","Whines faintly uphill; delivery riders swarm at meal hours."),
 ("tricycle","Tricycle","Adult trike with a big rear basket full of cans and bottles.",0.85,0.8,"rust red, tarp over the basket","The bottle-economy's pickup truck. Slow, unstoppable."),
 ("etrike","E-trike","Electric trike, cargo box front or rear, high-vis flag.",0.9,0.85,"safety orange flag","Depot runs and accessibility transport; beeps in reverse."),
 ("pedicab-full","Full-size pedicab","Three-wheel pedicab with passenger bench, canopy, MOTUS livery (rides F11/F12 canon).",1.1,1.1,"canopy percyphon colour, warm string lights","The operator's own trade. Passengers wave hearts (WO-12 pedicab hearts)."),
 ("wheelchair","Wheelchair","Manual wheelchair, spoke guards, gloves on the push rims.",0.75,0.75,"percyphon frame + spoke-guard art","Full street speed; ramps and dropped curbs are the fast lanes."),
 ("wheelchair-electric","Electric wheelchair","Power chair with joystick pod and headrest; shopping bag on the back hook.",0.85,0.8,"deep red / navy","Quiet hum; curb-cut commuter, all weather."),
 ("roller-blades","Roller blades","Inline skates, neon wheels, knee pads worn as fashion.",1.02,0.4,"neon wheels","Fast, wobbly on gravel; see the special Roller Girl entry."),
 ("mobility-scooter","Mobility scooter","Four-wheel scooter with basket, flag, and at least one bumper sticker.",0.85,0.8,"burgundy / teal","Owns the sidewalk centre line; basket full of groceries and opinions."),
]
for id_, name, shape, h, w, pal, beh in MOB:
    ent(id_, name, "mobility", "OPERATOR", shape, h, w, pal,
        zones=["sidewalk","dtes","commercial-drive","citywide"], behaviour=beh,
        notes="Personal mobility — rideable/stealable where sensible.", source="Operator order 2026-12-04")
ent("roller-girl","Roller Girl (special)","mobility","OPERATOR","Vancouver celebrity on roller blades: retro quad-skate energy on inline wheels, flowing outfit, waves at everyone like the seawall is a parade.",1.05,0.42,"rainbow retro, headband",
    zones=["seawall","waterfront","gastown"], rarity="rare", weight=1,
    behaviour="Loops the waterfront on a fixed joyful route; passing her grants a tiny morale/sanity tick; local-celebrity spawn, one at a time.",
    notes="SPECIAL ITEM per operator: roller blades special = Roller Girl, Vancouver celebrity.", source="Operator order 2026-12-04")

# ---------------- WEAPONS (operator list) ----------------
WPN = [
 ("knife","Knife","Kitchen knife, taped handle."),
 ("nunchucks","Nunchucks","Foam-padded practice chucks that still hurt."),
 ("pipe-steel","Steel pipe","Length of galvanized steel pipe, threaded end."),
 ("pipe-cast-iron","Cast-iron pipe","Short heavy cast-iron pipe section; two-hand energy."),
 ("pipe-copper","Copper pipe","Bent copper pipe, green at the creases; also worth money at the scrap yard."),
 ("bodega-knife-fashion","Fashion bodega knife","Gas-station folding knife with a mall-ninja graphic on the blade."),
 ("ninja-sword","Ninja sword","Wall-hanger katana, stainless, mall-grade; the scabbard is the real weapon."),
 ("hammer","Hammer","Claw hammer, jobsite-worn."),
 ("sledgehammer","Sledgehammer","Full sledge; slow, final."),
 ("tazer","Tazer","Handheld stun device, crackles when brandished."),
 ("cattle-prod","Cattle prod","Long electric prod with a suspicious farm smell."),
 ("machete","Machete","Brush machete, edge kept honest."),
 ("broken-bottle","Broken bottle","Bottle neck with the classic jagged crown."),
 ("brass-knuckles","Brass knuckles","Knuckle duster, pawn-shop shine."),
 ("broom","Broom","Push broom; the janitor's lance."),
 ("dildo","Dildo","A formidable rubber implement. Nobody asks."),
 ("chain","Chain","Two feet of bike chain with a lock as a handle."),
 ("two-by-four","2x4","Length of framing lumber with one nail of destiny."),
 ("stick","Stick","A good stick. It was a great stick, once."),
 ("bear-mace","Bear mace","Bear spray canister, orange safety cap."),
 ("axe-spray-flamethrower","Axe body spray (flamethrower)","Aerosol can + lighter = the bodega flamethrower. Short bursts, big opinions."),
 ("glass-breaker","Emergency car glass breaker","Spring-loaded glass punch with a seatbelt cutter; pocket-sized mischief."),
 ("sock-change","Sock full of change","Tube sock weighted with loonies and toonies; swings like a pension."),
 ("eightball-sock","8-ball in a sock","Pool-hall classic: one billiard ball, one athletic sock."),
 ("spray-paint-weapon","Spray paint (weapon)","A rattle can used up close: blinding paint blast, then it's art supplies again."),
 ("tranq-pipe","Tranq pipe","Improvised pipe passed hand to hand in the alleys; using it is a dice roll with the night."),
 ("hockey-stick","Hockey stick","Taped blade, senior flex; slapshot optional."),
 ("weighted-gloves","Weighted gloves","SAP/weighted-knuckle gloves; quiet and mean."),
]
for id_, name, shape in WPN:
    ent(id_, name, "weapon", "OPERATOR", shape, 0.3, 0.15, "per item",
        zones=["alleys","dtes","citywide"], behaviour="World pickup (ACT to take) + shop/stash item; damage class by material weight.",
        source="Operator order 2026-12-04")
for v in ["fent","carfent","aids","mrsa","rock","side","heroin","parmesan"]:
    ent(f"dirty-rig-{v}", f"Dirty rig ({v})", "weapon", "OPERATOR",
        f"A used rig carrying the {v} debuff lottery; found in alleys, washrooms, and bad decisions.",
        0.1, 0.05, "biohazard amber", zones=["alleys","washrooms","dtes"], rarity="uncommon", weight=3,
        behaviour="Thrown/stab hazard: applies a random status from its variant; handling without gloves is its own gamble.",
        source="Operator order 2026-12-04 (dirty rig variants verbatim)")

# ---------------- VEHICLES ----------------
def veh(id_, name, shape, h, w, pal, zones, beh, origin="OPERATOR", spray=False, rarity="common", weight=10, notes="", source="Operator order 2026-12-04"):
    ent(id_, name, "vehicle", origin, shape, h, w, pal, zones=zones, rarity=rarity, weight=weight,
        behaviour=beh, spray=spray, notes=notes, source=source)

veh("bus-r5-articulated","R5 articulated bus (double-length)","60-foot (18.3 m) articulated RapidBus, green/blue RapidBus livery, three doors, accordion joint mid-body; runs the Hastings corridor Burrard <-> SFU.",
    1.9, 6.0, "RapidBus green with blue sweep", ["hastings-corridor","r5-route"],
    "Fast limited-stop runs on Hastings; all-door boarding; bends at the joint on corners.",
    notes="Real: R5 Hastings St RapidBus, 60-ft articulated buses (TransLink launch release; Wikipedia R5 Hastings St).", source="Operator order 2026-12-04 + TransLink/Wikipedia (web, 2026-12-04)")
veh("bus-standard-40","Standard 40-ft bus","40-foot city bus, blue/white TransLink livery, bike rack on the nose.",1.9,4.0,"TransLink blue/white",["citywide"],"Local routes; kneels at stops.",origin="INVENTED")
veh("bus-trolley","Trolley bus","40-ft trolley bus under the wires, poles up; sparks at the frogs on rainy nights.",1.95,4.0,"TransLink blue/white",["trolley-routes","main-st","broadway"],"Bound to wired streets; dewires rarely and dramatically.",origin="INVENTED")
veh("vpd-charger","VPD Dodge Charger Pursuit","Marked patrol sedan: white body, blue gradient door sweep with Haida eagle swoosh, 'Beyond the Call' on the trunk, light bar.",0.95,2.0,"white/blue VPD livery",["citywide","dtes"],"Primary patrol car; chase-capable.",
    notes="Real fleet: Dodge Charger Pursuit replaced the Crown Victoria fleet (Wikipedia VPD fleet list; Blue Line; 604 Now).", source="Web research 2026-12-04: en.wikipedia.org/wiki/Vancouver_Police_Department")
veh("vpd-interceptor-utility","VPD Ford Police Interceptor Utility","Marked/unmarked Explorer-based SUV; the modern patrol and supervisor workhorse.",1.1,2.1,"white/blue marked or plain unmarked",["citywide"],"Patrol + supervisor variants; AWD.",
    notes="Real fleet: Ford Police Interceptor Utility — marked, unmarked, and supervisor vehicles (Wikipedia VPD).", source="Web research 2026-12-04: Wikipedia VPD")
veh("vpd-escape","VPD Ford Escape","Compact SUV in plain colours; community-policing and admin runs.",1.0,1.9,"plain / light markings",["citywide"],"Low-profile presence.",notes="Operator-named; VPD operates assorted unmarked SUVs (Tahoe listed; Escape per operator recollection — flagged as operator-sourced).")
veh("vpd-paddywagon","VPD prisoner transport van (paddy wagon)","Tall Mercedes-Benz Sprinter-style prisoner transport, small windows, rear cage doors.",1.5,2.6,"white/blue VPD",["dtes","citywide"],"Loads arrestees at scenes; slow, heavy, final.",
    notes="604 Now (2013): VPD prisoner transports are Mercedes vans.", source="Web research 2026-12-04: 604now.com")
veh("vpd-unmarked","VPD unmarked car","Any-model sedan, black Ford Interceptor Sedan demonstrators kept by the fleet are canon; hidden grille lights, extra antennas.",0.95,2.0,"black / civilian colours",["citywide"],"Looks parked until it isn't.",notes="Real: two unmarked black Ford Police Interceptor Sedans kept (Wikipedia VPD).", source="Web research 2026-12-04: Wikipedia VPD")
veh("vpd-undercover","VPD undercover car","Beat civilian car — minivan, old sedan, contractor truck; only the antennas and the patience give it away.",0.95,2.0,"civilian, slightly too clean",["dtes","citywide"],"Surveillance; pairs with Undercoverpig (F13/pigs.js).",notes="Pairs with recovered pig canon: Undercoverpig, plainclothes.")
veh("vpd-pickup","VPD pickup truck","Ford F-150 traffic-authority pickup, light bar in the grille.",1.1,2.2,"white/blue",["arterials","citywide"],"Traffic enforcement and cone duty.",notes="Real: Ford F-150 (traffic authority), F-350 + Expedition (ERT) — Wikipedia VPD.", source="Web research 2026-12-04: Wikipedia VPD")
veh("vpd-bearcat","VPD BearCat (ERT)","Lenco BearCat armoured rescue vehicle; the Cambli Thunder 1 ARV is its older sibling.",1.6,2.8,"matte dark",["rare-response"],"Arrives only for the worst nights; event vehicle, not traffic.",rarity="rare",weight=1,notes="Real: BearCat purchase approved; Cambli Thunder 1 delivered 2010 for ERT (Wikipedia VPD).", source="Web research 2026-12-04: Wikipedia VPD")
veh("translink-supervisor","TransLink supervisor pickup/SUV","TransLink-liveried pickup or SUV with amber light bar; the uniform that can end a bus argument.",1.1,2.1,"TransLink blue, amber bar",["bus-routes","citywide"],"Parks at incidents and fare disputes; summons calm.")
veh("cov-engineering","City of Vancouver ENGINEERING vehicle","COV Engineering truck/van: city crest, 'ENGINEERING' door lettering, cones and a sign board in the back.",1.1,2.2,"city white/green crest",["citywide","construction"],"Owns every hole in the road; deploys cones, then tea.")
veh("box-truck-logo","Box truck (procedural business logo)","Cube van / box truck whose side logo is procedurally generated from Google business listings: name, trade, phone-ish digits, slogan — every truck a real-ish East Van business.",1.5,2.8,"white box, percyphon-generated logo livery",["citywide","commercial-drive","industrial"],"FULLY SPRAYPAINTABLE — the box is a rolling wall; owners react to fresh tags.",spray=True,notes="Logo text generated by percyphonai wordlist machinery from business-listing-shaped data (see PERCYPHON-WIRING.md).")
veh("cybertruck","Cybertruck","Stainless wedge. Angles only. Fully spraypaintable — the wedge begs for it.",1.05,2.1,"bare stainless / fresh tags",["citywide"],"Existing behaviour canon: reckless swerve events (v1-entities.js, LIVE since 2026-11-23).",spray=True,origin="RECOVERED",source="client/js/v1-entities.js (existing in game)")
veh("car-general","General car mix","Sedans, hatchbacks, wagons, minivans in commuter colours; a few with roof boxes, one with a mattress strapped on.",0.95,2.0,"percyphon commuter palette",["citywide"],"Background traffic; some stealable when parked.")
for id_, name, tier, price in [("bike-tier-1","Bicycle ($ tier)","beater","$"),("bike-tier-2","Bicycle ($$ tier)","mid","$$"),("bike-tier-3","Bicycle ($$$ tier)","carbon","$$$"),("ebike-tier-2","E-bike ($$ tier)","mid","$$"),("ebike-tier-3","E-bike ($$$ tier)","premium","$$$")]:
    veh(id_, name, f"{price}-tier {'e-bike' if 'E-bike' in name else 'bicycle'}: {tier} build, lock quality and theft-attractiveness scale with tier.",
        0.8, 0.5, "percyphon", ["citywide","bike-routes"], "Cyclist traffic + parked stock; higher tiers attract more thief attention (and better locks).")
veh("taxi","Taxi","Yellow-orange-black cab (existing canon livery).",0.95,2.0,"yellow/orange/black",["citywide"],"Existing traffic type.",origin="RECOVERED",source="client/js/v1-entities.js")
veh("delivery-trucks","Delivery trucks (UPS/FedEx/Amazon/Canada Post)","Existing canon delivery fleet.",1.3,2.4,"carrier liveries",["citywide"],"Existing traffic types.",origin="RECOVERED",source="client/js/v1-entities.js")
veh("fire-truck","Fire truck","VFRS engine/ladder: red, chrome, lights for days.",1.7,3.4,"fire red",["event-response"],"Responds to dumpster fires and calls; clears traffic by existing.",rarity="uncommon",weight=3)
veh("ambulance","Ambulance (BCAS)","Mercedes-style ambulance van, BCEHS livery.",1.4,2.5,"white/red",["event-response"],"Responds to ODs and injuries; the block's most-seen hero.",rarity="uncommon",weight=4,notes="604 Now: Vancouver's replacement ambulances are Mercedes vans.")
veh("spray-box-truck","Spray-paint box truck","Existing canon: the pink spray box truck — a rolling legal wall.",1.5,2.8,"hot pink",["citywide"],"Existing traffic type; spraypaintable by name and nature.",spray=True,origin="RECOVERED",source="client/js/v1-entities.js")

# Bus vinyl wraps — 1 in 5 buses (operator)
WRAPS = [
 ("wrap-odp","\"YOUR RENT IS A FEATURE, NOT A BUG\" — a full-side wrap of a smiling condo tower stepping on a tent, brought to you by the city-wide ODP."),
 ("wrap-topp","\"TOPP OF THE MARKET, BOTTOM OF THE LIST\" — the DTES TOPP rendered as a luxury-brand ad for a neighbourhood it is erasing."),
 ("wrap-trpp","\"TRPP: TENANTS RETURNING PROMPTLY, PLEASE\" — fake TransLink-style courtesy notice wrap; the small print admits nobody is returning."),
 ("wrap-120k","\"$120,000 SAYS THE PARKING SPACE GETS A SAY\" — developer-consultation wrap: a parking stall in a suit at a podium."),
 ("wrap-translink","\"WE APOLOGIZE FOR THE CONVENIENCE\" — a TransLink apology wrap apologizing for apologizing; the bus is, of course, out of service."),
 ("wrap-developer","\"COMING SOON: LUXURY AIR (BREATHING PERMIT PENDING)\" — presale wrap for a tower of studios named after the trees it removed."),
]
for id_, slogan in WRAPS:
    ent(id_, "Sarcastic bus vinyl wrap", "bus-wrap", "OPERATOR", slogan, 1.9, 4.0,
        "full-vinyl parody ad livery", zones=["bus-routes"], rarity="uncommon", weight=20,
        behaviour="Applied to exactly 1 in 5 buses (spawnWeight encodes the 20% rule across bus entries); slogan text drawn on the bus side.",
        notes="Operator: rip on the DTES TOPP, Vancouver TRPP, city-wide ODP, developers paying 120k, TransLink.", source="Operator order 2026-12-04")

# ---------------- PIGS (RECOVERED canon + operator proportions) ----------------
# LAW (operator, 2026-12-04): ALL pigs 1.5-1.8x taller than humans, 1.5-4x fatter.
PIGSRC = "RECOVERED: docs/ENEMY-ROSTER.md + client/js/systems/pigs.js (Wave B, commit d808c0d) + boards client/assets/enemies/official/"
def pig(id_, name, shape, h, w, pal, zones, beh, rarity="common", weight=10, notes=""):
    ent(id_, name, "pig", "RECOVERED", shape, h, w, pal, zones=zones, rarity=rarity, weight=weight,
        behaviour=beh, notes=notes or "Proportions per operator law: 1.5-1.8x human height, 1.5-4x human width.", source=PIGSRC)

pig("pig-skypig","Skypig","Transit overlord in SkyTrain-police dress: peaked cap, fare reader like a sceptre.",1.7,2.2,"transit navy/gold",["skytrain","stations"],"Fare-check, evict, detain, summon train pigs (pigs.js powers). Tier 3.")
pig("pig-greenpig","Greenpig (gang squad)","Gang-squad commander in green: the escalation made flesh, raid vest over bulk.",1.8,3.2,"gang-squad green",["streets","dtes"],"Raid, detain, search, disperse, summon SWAT. Tier 4.")
pig("pig-mallpig","Mallpig","Private-security mall guard, blazer two sizes optimistic.",1.55,2.6,"mall-security blazer",["mall"],"Trespass-warn, evict, hold-for-cop. Tier 1.")
pig("pig-biipig","Biipig (bylaw, green)","Bylaw officer — 'City Compliance' — green-pig variant per operator: clipboard, ticket book, hi-vis.",1.6,2.4,"bylaw green + hi-vis",["streets","sidewalk","parks"],"Fine, confiscate, move-along, ticket-cart. Tier 1. (Operator's 'bipigs (bylaw) green pigs'.)")
pig("pig-rcmpig","RCMPig","Port enforcer: red-serge echoes over working kit, coastal operations.",1.75,2.4,"rcmp red/blue",["port","waterfront"],"Inspect-cargo, detain, seal-zone, search. Tier 3.")
pig("pig-swatpig","SWATPig","Heavy-response unit: armour over an already armoured silhouette.",1.8,4.0,"matte black kit",["citywide"],"On call only — never patrols; raid, breach, detain. Tier 5.")
pig("pig-undercoverpig","Undercoverpig","Plainclothes: dressed as nobody, watching everybody; the silhouette gives it away at pig scale.",1.65,2.0,"civilian drab",["citywide"],"Surveil, infiltrate, mark-target, summon-arrest. Tier 2.")
pig("pig-inbro","Inbro Society Pig","Daywalker social pig: blazer, boat shoes, name-dropping aura; law by blacklist.",1.7,1.8,"yacht-club pastel",["bars","society-rooms","downtown"],"Work-the-room, name-drop, freeze-out, blacklist. Tier 2.")
pig("pig-street-cop","Street Cop (pigpig)","Rank-and-file pigpig: the standard patrol body of the Pig Powers; glamorous, femme, drag, fishnets, queer and competent per F13 canon.",1.65,2.8,"VPD blue",["streets","dtes"],"Beat patrol; stop, move-along, detain, summon-backup. Tier 2. Cop shop is a giant muddy pig pen (WO-9).")
pig("pig-train-pig","Train Pig","Yard/train patrol pig, slightly different kit from street cops (WO-9).",1.65,2.6,"rail navy",["rail-yards","skytrain"],"Fare-check, evict, patrol-yard. Tier 2.")
# Chauvinist pigs — harasser roster (RECOVERED), pig-bodied per Dec 4 spawn law
CHAUV = [
 ("chauvinist-skid","Skid","Streetwise slob, pig-bodied: catcall/follow behaviours (WO-12)."),
 ("chauvinist-construction","Construction Worker","Old-school creep in hi-vis; scaffolding is his catwalk (WO-12)."),
 ("chauvinist-suit","Suit Guy","Polished 'merit' professional; escalates politely (WO-12)."),
 ("chauvinist-canucks-fan","Canucks Fan","Boys'-club die-hard, jersey over bulk; riot-adjacent on game nights (WO-12)."),
 ("chauvinist-lounge-lizard","Lounge Lizard","Self-proclaimed ladies' man, cologne radius (WO-12)."),
 ("chauvinist-old-man","Old Man","Cranky traditionalist; everything was better before (WO-12)."),
]
for id_, name, desc in CHAUV:
    pig(id_, f"Chauvinist Pig: {name}", desc, 1.6, 2.6, "varies by subtype",
        ["streets","bars","dtes","downtown"], "Harasser machine from pigs.js: behaviour dealt by role and place (RFC-004 satire rules). Part of the 30% chauvinist-pig spawn share, assortment weighted by neighbourhood zone vibe.")
ent("pig-super","Super Pig (North Van dynastic)","pig", "OPERATOR",
    "RARE: skinny, towering old-money pig — 1.5-3x human height at only 0.75-1.25x human fat; tailored everything, dynastic North Van wealth, inbred-aristocracy posture. Long tailored silhouette, signet energy.", 2.2, 1.0, "north-shore tailoring, family-crest pastels",
    zones=["north-van-adjacent","downtown","society-rooms"], rarity="legendary", weight=2,
    behaviour="2% TOTAL spawn rate (operator law). Rare skinny tall super pig; where it walks, other pigs straighten up.",
    notes="Operator: 'rare skinny, tall north van inbred dynastic wealth super pigs 2% total spawn rate, .75-1.25 human fat 1.5-3x height'. Height range 1.5-3.0 encoded in notes; size.heightRel is the midpoint.",
    source="Operator order 2026-12-04")

# ---------------- HUMANS (operator archetypes, 50% share) ----------------
HUM = [
 ("human-skid","Skid (human)","Street family: layered clothes, cart or bag, the block's true locals."),
 ("human-hipster","Hipster","Fixed-gear energy, tote bag, strong opinions about natural wine."),
 ("human-ghetto","Ghetto kid","Hoodie, bike, corner-posture; runs the block's informal logistics."),
 ("human-yuppie","Yuppie","Lululemon-to-brunch pipeline; jogs past the crisis at 6 AM."),
 ("human-old-person","Old person","Senior with walker or cane; has seen four versions of this neighbourhood and outlived three."),
 ("human-cool-azn","Cool azn","Chinatown-to-Drive crossover style; auntie-approved fit, underground taste."),
 ("human-nerd","Nerd","Backpack, handheld console, Steamworks-adjacent glow; knows the sewer map."),
 ("human-punk","Punk","East Van punk: studs, patches, a dog with a bandana (INVENTED addition in-register)."),
 ("human-courier","Courier","Delivery rider with a giant square backpack (INVENTED)."),
 ("human-busker","Busker","Guitar or accordion; the corner's unpaid radio (INVENTED)."),
]
for id_, name, desc in HUM:
    o = "INVENTED" if "INVENTED" in desc else "OPERATOR"
    ent(id_, name, "human", o, desc, 1.0, 1.0, "percyphon layered generation (WO-11 tables)",
        zones=["citywide"], behaviour="Foot population; Percyphon-generated variations (charactergen). Part of the 50% normal-human spawn share.",
        source="Operator order 2026-12-04 (archetype list) + WO-11 charactergen")

# Spawn mix law (operator)
ent("spawn-mix-law","POPULATION MIX LAW","population-rule","OPERATOR",
    "50% normal humans (foot population, percyphon-generated, all types) / 30% chauvinist pigs (assortment by subculture-hood-zone vibe of the DTES) / 20% law-enforcement + inbro pigs. Super pigs: 2% of TOTAL spawns, inside the law share's tail. Pigs always 1.5-1.8x height, 1.5-4x fat (super pigs excepted per their entry).",
    1.0,1.0,"n/a",zones=["citywide"],behaviour="Governs every foot-pop spawn roll; zone vibe tables weight chauvinist subtypes.",
    source="Operator order 2026-12-04")

# ---------------- CRITTERS ----------------
ent("pigeon","Pigeon (cute)","critter","OPERATOR","Plump city pigeon, iridescent neck, one brave foot.",0.18,0.2,"grey + oil-slick green/purple neck",["citywide","pigeon-park"],"Flocks; scatters at feet and spray; the park's namesake citizens.",source="Operator order 2026-12-04")
ent("rat","Rat","critter","OPERATOR","Sewer-to-alley commuter with a pizza-crumb agenda.",0.15,0.25,"brown-grey",["alleys","sewers","dumpsters"],"Dusk-active; dumpster-dives in parallel with the humans.",source="Operator order 2026-12-04")
ent("raccoon","Raccoon (rare spawn)","critter","OPERATOR","Masked trash panda, washing its food in a piss puddle it has judged acceptable.",0.35,0.5,"bandit grey",["alleys","parks","chinatown"],rarity="rare",weight=2,behaviour="Rare night spawn; opens bins that defeat everyone else.",source="Operator order 2026-12-04")
ent("street-dog","Street dog","critter","OPERATOR","Off-leash block dog: pitty mixes, a chiweenie tyrant, one ancient lab; some tow skateboards (see board-dog-tow).",0.5,0.5,"varies",["dtes","citywide"],"Follows owners, guards carts and tents; Dogs Heavens gang membership where zoned.",source="Operator order 2026-12-04 ('street dogs as well of course')")

# ---------------- LEGEND ENEMIES ----------------
ent("legend-mrsa-man","The Literal Giant MRSA Man","legend","OPERATOR",
    "A literal giant made of the block's infections: towering, scarred, shambling — the MRSA mutant presence of WO-10 grown to boss scale.",2.6,2.2,"wound reds, bandage whites",
    zones=["oppenheimer-park","dtes"],rarity="legendary",weight=1,
    behaviour="Rare spawn, sometimes at Oppenheimer Park at night; contact applies MRSA status; the swarm (street-life.json MRSA mutants) attends him.",
    notes="RECOVERED base: MRSA mutants as dealt street presence, client/data/street-life.json (WO-10) + docs/WORK-ORDER-WORLD-EXPANSION.md:133. Giant boss form is the operator's Dec 4 escalation.",
    source="Operator order 2026-12-04 + street-life.json WO-10")
ent("legend-sticky-needle-guy","Sticky Needle Guy","legend","OPERATOR",
    "A gaunt figure trailing found rigs that stick to everything he brushes — the block's walking sharps container, feared and pitied.",1.05,0.7,"stained hi-vis over grey",
    zones=["alleys","dtes","washrooms"],rarity="legendary",weight=1,
    behaviour="Rare spawn; brushing past him can stick a dirty-rig debuff (see dirty rig entries); dogs give him a wide, respectful berth.",
    notes="Operator-named Dec 4. No prior estate description found in searched sources (see RECOVERED-CANON.md coverage) — description authored from the name per operator order.",
    source="Operator order 2026-12-04")
ent("legend-illuminaughty","The Illuminaughty","legend","OPERATOR",
    "The Robed Ones' public face: a single robed figure with a chalk-eye sigil, gold ring, and minutes of a meeting you were not invited to.",1.1,0.9,"black robe, gold accents",
    zones=["sewers","cordova-main","alleys"],rarity="legendary",weight=1,
    behaviour="Rare spawn from the sewer layer to the street; where he stands, chanting in an unknown meter; vanishes around bends.",
    notes="RECOVERED base: 'illuminati-cultist / The Robed Ones', client/data/sewers.json cryptids (WO-14), evidence-chain spawn dials included there.",
    source="Operator order 2026-12-04 + sewers.json WO-14")
ent("legend-reptilian","The Reptilian","legend","RECOVERED",
    "The tall one, standing in the trunk main, polite as a landlord. Three-toed prints, widely spaced.",1.9,0.9,"scaled green-grey",
    zones=["sewers"],rarity="legendary",weight=1,
    behaviour="Sewer cryptid on the WO-14 evidence chain: tracks -> sounds -> glimpse -> body (0.06 x 0.18 x 0.045 per type per night, storm x1.8, max 1 body/night).",
    source="client/data/sewers.json cryptids + receipts/WO14-SEWERS.md")
ent("legend-grey","The Grey","legend","RECOVERED","Two black lenses at grate height, level with yours, gone.",1.3,0.6,"grey",
    zones=["sewers"],rarity="legendary",weight=1,behaviour="Sewer cryptid, WO-14 evidence chain (see Reptilian entry).",
    source="client/data/sewers.json cryptids")
ent("legend-mole-elder","The Mole Elder","legend","RECOVERED","The eldest of the under-people, who remembers the surface streets from before the surface did; knocking code three, three, two.",0.8,0.8,"earth tones, headlamp",
    zones=["sewers"],rarity="legendary",weight=1,behaviour="Sewer cryptid, WO-14 evidence chain.",
    source="client/data/sewers.json cryptids")

# ---------------- ZONE POPULATIONS (operator) ----------------
ZP = [
 ("zone-carrall-spanish-gangs","Carrall St — Spanish gangs + the west pub","Carrall St","Spanish gangs hold Carrall; the west pub is their parliament — music, dominoes energy, colours worn openly."),
 ("zone-pigeon-park-smokes","Pigeon Park — smokes dealers","Pigeon Park (Pioneer Place)","Smokes sellers on the NW corner and the street going north (WO-10 canon: buy cheap smokes there); pigeons officiate."),
 ("zone-hookers-shelters","Carrall / Abbott / Cordova — hookers from the women's shelters","Carrall, Abbott, Cordova","Hookers permeating out from the women's shelters along the Carrall-Abbott-Cordova triangle; working strolls, lookouts, regulars."),
 ("zone-hookers-dunlevy-pandora","Dunlevy & Hastings + Pandora — hookers","Dunlevy & Hastings; Pandora Ave","Second stroll: Dunlevy & Hastings and out toward Pandora."),
 ("zone-natives-columbia-gore","North side Columbia->Gore — Natives","N side of Hastings, Columbia to Gore","Native hustles and family on the north side (WO-10 canon: the native hustles, Hastings north side going east) — EXCEPT in front of OPS/Insite."),
 ("zone-dogs-heavens-ops","In front of OPS/Insite — Dogs Heavens gang","OPS / Insite frontage, Hastings","Dogs Heavens gang holds the OPS/Insite frontage: street dogs and their people, a pack with a code."),
 ("zone-dogs-heavens-gore-south","South side on Gore — Dogs Heavens","S side at Gore","Dogs Heavens' south-side chapter on Gore."),
 ("zone-chinatown-triad-elders","Chinatown — elderly Chinese triad men","Chinatown (Pender/Keefer/Main)","Elderly Chinese criminal triad men: tea, chess, mahjong, and phones that settle things; quiet, courteous, absolute."),
]
for id_, name, zone, desc in ZP:
    ent(id_, name, "zone-population", "OPERATOR", desc, 1.0, 1.0, "per zone",
        zones=[zone], behaviour="Zone population override: these groups dominate their zone's spawn table at their hours.",
        notes="WO-10 (WORK-ORDER-WORLD-EXPANSION.md) already canonized Pigeon Park smokes + native hustles geography; Dec 4 order extends and rules the rest.",
        source="Operator order 2026-12-04")

# ---------------- STREET DRESSING & AMBIENT EVENTS ----------------
SD = [
 ("dress-hobo-sitting","Hobo sitting","Seated figure against a wall, sign optional, cup out."),
 ("dress-hobo-sleeping","Hobo sleeping","Sleeping figure on cardboard or a bench; the block steps around."),
 ("dress-cardboard","Cardboard bedding / cardboard castles","Flattened boxes to full cardboard castles with turrets of milk crates."),
 ("dress-umbrella","Umbrellas","Rain umbrellas up and collapsed; the city's true flag."),
 ("dress-tent-night","Tents at night","Night tents along Hastings and side streets; zipped, glowing faintly."),
 ("dress-bonfire","Little bonfires","Barrel and pallet bonfires; warmth, sparks, stories."),
 ("dress-shopping-cart","Shopping carts","Carts as homes, trucks, and filing systems; the block's real fleet."),
 ("dress-tarp","Tarps","Blue tarps over everything the rain wants."),
 ("dress-sro-gathering","Skidz gatherings in front of SROs","Groups in front of every SRO up Hastings and the side streets: chairs, smokes, news, weather."),
 ("dress-piss-puddle","Piss puddles","Many more piss puddles; Piss Alley earns its name (WO-10)."),
 ("dress-garbage","Garbage","Wind-sorted garbage drifts; gulls arbitrate."),
 ("dress-dumpster-diver","Dumpster divers","Divers in and around the bins; finds announced like lottery wins."),
 ("dress-cleaner","People cleaning up","Orange-vest and volunteer cleaners; the block sweeping itself (WO-15 washroom attendants' kin)."),
 ("dress-dumpster-fire","Dumpster fires","Full-send bin fires; fire truck dispatch event chained to it."),
 ("dress-ads","Ads","Posters, wheatpaste, fake luxury-condo ads (see bus wraps) and real show bills."),
 ("event-murder-scene","Murder scene","Tape, chalk, quiet pigs, quieter crowd; rare, sombre, the block goes still."),
 ("event-od-response","OD + ambulance response","Ambient OD with fall-down (WO-10 canon), naloxone, ambulance arrival."),
 ("event-arrest","Arrest in progress","Pigs effecting an arrest; crowd commentary; paddy wagon inbound."),
 ("event-conga","Ken Sim conga line","RECOVERED: lines of 13-25 cardboard-sign jock guys, sign backs 'Ken Sim! Prz herp!', chanting 'bro bro bro bro' (WO-10)."),
]
for id_, name, desc in SD:
    o = "RECOVERED" if "RECOVERED" in desc else "OPERATOR"
    cls = "ambient-event" if id_.startswith("event-") else "street-dressing"
    ent(id_, name, cls, o, desc, 1.0, 1.0, "per item", zones=["dtes","hastings","alleys","citywide"],
        behaviour="Ambient dressing/event layer; density scales with the density dials (street-life.json).",
        source="Operator order 2026-12-04" + (" + WO-10" if o=="RECOVERED" else ""))

# ---------------- INVENTED East Van additions (operator-ordered invention) ----------------
INV = [
 ("inv-drive-italian-nonni","Commercial Drive nonni","human","Nonni on benches outside the Italian cafes, judging everyone's parking since 1974.",["commercial-drive"]),
 ("inv-drive-dykes-on-bikes","Dykes on Bikes patio crew","human","Motorcycle leathers at the Drive patios; the friendliest security in East Van.",["commercial-drive"]),
 ("inv-strathcona-porch","Strathcona porch sitters","human","Porch and garden people of Strathcona: heritage houses, free libraries, strong lemonade.",["strathcona"]),
 ("inv-gw-drum-circle","Grandview-Woodland drum circle","human","Park drum circle with two dogs asleep through all of it.",["grandview-woodland","parks"]),
 ("inv-trout-lake-market","Trout Lake market crowd","human","Farmers-market families, buskers, and one man buying only garlic.",["trout-lake"]),
 ("inv-hastings-sunrise-bakers","Hastings-Sunrise bakery line","human","The morning line at the Italian bakeries; nonnas with strategy.",["hastings-sunrise"]),
 ("inv-renfrew-ravers","Renfrew raver spill-out","human","Warehouse-party spill-out at dawn near Renfrew: glitter, earplugs, regrets, breakfast.",["renfrew"]),
 ("inv-seawall-runner","Seawall resolution runner","human","January-energy runner, all year, in shorts, in the rain.",["seawall"]),
 ("inv-cargo-bike-parent","Cargo-bike parent","mobility","Longtail cargo bike with two kids, a dog, and a week of groceries.",["citywide","bike-routes"]),
 ("inv-rain-couver-umbrella-duel","Umbrella duelists","ambient-event","Two umbrellas, one narrow sidewalk, zero yields: a Vancouver standoff.",["sidewalk"]),
]
for id_, name, cls, desc, zones in INV:
    ent(id_, name, cls, "INVENTED", desc, 1.0, 1.0, "in-register percyphon variation", zones=zones,
        behaviour="Invented East Van colour, same register; marked INVENTED per operator order to add more.",
        source="Invented for EPIC3 (operator ordered additions)")

# ---------------- RADIO ----------------
STATIONS = [
 ("radio-false-soft-rock","FALSE SOFT ROCK","Soft rock that is lying to you: yacht-adjacent Vancouver ballads, sax where no sax should be, DJs named after weather."),
 ("radio-rock-and-roldies","ROCK AND ROLDIES","Classic rock + oldies: the Trooper/Prism/Loverboy canon on eternal rotation; 'roldies' are oldies that roll."),
 ("radio-workin-manns","WORKIN MANNS","Blue-collar anthems for the ride to site: working-for-the-weekend music, traffic, and tool-belt horoscopes."),
 ("radio-top-shawty","TOP SHAWTY","Top-40 pop: Mission's own Carly Rae, bbno$, Peach Pit; chart talk every six minutes."),
 ("radio-call-edge","CALL EDGE","The edge: Skinny Puppy to Japandroids — Vancouver alternative, industrial, and art-damage, late-night heavy."),
 ("radio-cee-bee-cee","CEE BEE CEE RADIO OHS","Public-radio parody: gentle CanCon eclecticism, documentary minutes, and a host who says 'oh' at everything. Radio Ohs."),
]
for id_, name, desc in STATIONS:
    ent(id_, name, "radio-station", "OPERATOR", desc, 0, 0, "audio", zones=["citywide"],
        behaviour="GTA-style station: MIDI track rotation + generated TTS DJ idents/patter between tracks (see PERCYPHON-WIRING.md radio section).",
        source="Operator order 2026-12-04")

# track: (title, artist, decade, station, origin-note)
TRACKS = [
 ("Seasons in the Sun","Terry Jacks",1970,"radio-false-soft-rock","Vancouver-produced (Poppy Family, Vancouver)"),
 ("Which Way You Goin' Billy?","The Poppy Family",1970,"radio-cee-bee-cee","Vancouver"),
 ("Lonesome Mary","Chilliwack",1970,"radio-rock-and-roldies","Vancouver"),
 ("Wildflower","Skylark",1970,"radio-false-soft-rock","Victoria BC — flagged BC, not Vancouver"),
 ("Spaceship Superstar","Prism",1970,"radio-rock-and-roldies","Vancouver"),
 ("We're Here for a Good Time (Not a Long Time)","Trooper",1970,"radio-workin-manns","Vancouver"),
 ("Raise a Little Hell","Trooper",1970,"radio-rock-and-roldies","Vancouver"),
 ("Disco Sucks","D.O.A.",1970,"radio-call-edge","Burnaby/Vancouver hardcore"),
 ("Too Bad","Doug and the Slugs",1980,"radio-rock-and-roldies","Vancouver"),
 ("Eyes of a Stranger","The Payolas",1980,"radio-call-edge","Vancouver"),
 ("Working for the Weekend","Loverboy",1980,"radio-workin-manns","Formed Calgary, made in Vancouver studios — flagged"),
 ("Turn Me Loose","Loverboy",1980,"radio-rock-and-roldies","Formed Calgary — flagged"),
 ("My Girl (Gone, Gone, Gone)","Chilliwack",1980,"radio-rock-and-roldies","Vancouver"),
 ("Run to You","Bryan Adams",1980,"radio-false-soft-rock","Career built in Vancouver (North Van) — flagged"),
 ("Cuts Like a Knife","Bryan Adams",1980,"radio-workin-manns","Vancouver-based era — flagged"),
 ("Down in the Bottom (industrial pastiche slot)","Skinny Puppy (style slot)",1980,"radio-call-edge","Vancouver industrial — pastiche arrangement, no master audio"),
 ("I Go Blind","54-40",1980,"radio-cee-bee-cee","Tsawwassen/Delta BC"),
 ("Home for a Rest","Spirit of the West",1990,"radio-cee-bee-cee","Vancouver/North Van"),
 ("And If Venice Is Sinking","Spirit of the West",1990,"radio-false-soft-rock","Vancouver"),
 ("Building a Mystery","Sarah McLachlan",1990,"radio-false-soft-rock","Halifax-born, Vancouver-based — flagged"),
 ("Northern Touch","Rascalz ft. Kardinal, Choclair, Checkmate, Thrust",1990,"radio-cee-bee-cee","Vancouver hip-hop landmark"),
 ("Testament (style slot)","Econoline Crush (style slot)",1990,"radio-call-edge","Vancouver — pastiche slot"),
 ("Naveed (style slot)","Our Lady Peace (style slot)",1990,"radio-workin-manns","Toronto — OUT OF REGION, flagged; replace with Matthew Good Band slot"),
 ("Ballad of a Thin Man (cover slot)","Matthew Good Band",1990,"radio-workin-manns","Burnaby/Coquitlam"),
 ("Mass Romantic","The New Pornographers",2000,"radio-call-edge","Vancouver supergroup"),
 ("Use It","The New Pornographers",2000,"radio-cee-bee-cee","Vancouver"),
 ("The Bleeding Heart Show","The New Pornographers",2000,"radio-false-soft-rock","Vancouver"),
 ("Everything Is Average Nowadays (style slot)","Hot Hot Heat",2000,"radio-top-shawty","Victoria BC — flagged"),
 ("This Is the Best (style slot)","Swollen Members",2000,"radio-cee-bee-cee","Vancouver hip-hop"),
 ("City of Daughters (style slot)","Destroyer",2010,"radio-call-edge","Vancouver (Dan Bejar)"),
 ("Kaputt","Destroyer",2010,"radio-call-edge","Vancouver"),
 ("Oblivion","Grimes",2010,"radio-top-shawty","Born/raised Vancouver — flagged"),
 ("Call Me Maybe","Carly Rae Jepsen",2010,"radio-top-shawty","Mission BC"),
 ("The House That Heaven Built","Japandroids",2010,"radio-call-edge","Vancouver"),
 ("Robots","Dan Mangan",2010,"radio-cee-bee-cee","Vancouver"),
 ("Tommy's Party","Peach Pit",2010,"radio-top-shawty","Vancouver"),
 ("Seventeen","Peach Pit",2010,"radio-false-soft-rock","Vancouver"),
 ("Hayloft","Mother Mother",2010,"radio-top-shawty","Quadra Island / Port Moody BC — flagged"),
 ("Lalala","bbno$ (with Y2K)",2010,"radio-top-shawty","Vancouver (2019 — decade boundary, flagged)"),
 ("edamame","bbno$ ft. Rich Brian",2020,"radio-top-shawty","Vancouver"),
 ("Hayloft II","Mother Mother",2020,"radio-cee-bee-cee","BC — flagged"),
 ("Feels Like Summer (style slot)","The Zolas",2010,"radio-top-shawty","Vancouver"),
 ("Digging for Days (style slot)","White Lung",2010,"radio-call-edge","Vancouver punk"),
 ("Below (style slot)","White Lung",2010,"radio-call-edge","Vancouver punk"),
 ("My Old Ways (style slot)","Bob Moses",2010,"radio-false-soft-rock","Vancouver duo"),
]
for i,(title, artist, decade, station, note) in enumerate(TRACKS):
    ent(f"track-{i:02d}", f"{artist} — {title}", "radio-track", "OPERATOR",
        f"Vancouver/BC-local famous track, {decade}s, assigned to {station}.", 0, 0, "MIDI",
        zones=["radio"], rarity="common", weight=10,
        behaviour="Rotation entry; played as an original lead-sheet-style MIDI arrangement (no copyrighted audio, no master samples).",
        notes=f"Origin: {note}. LICENSING: composition remains the writers'/publishers'; cataloguing + original MIDI arrangement only — in-game use needs the same sync/mechanical clearance any cover would; flagged honestly, not cleared.",
        source="Operator order 2026-12-04 (catalog Vancouver-local famous music, 5 decades)")

import os
out = os.path.dirname(os.path.abspath(__file__))
db = {
  "meta": {
    "name": "SkidZ EPIC3 Asset Database",
    "version": "1.0-draft (parent freezes with the EPIC3 packet)",
    "generatedBy": "release/epic3/gen_asset_db.py",
    "humanBaseline": "size.heightRel/widthRel are relative to a standard human = 1.0/1.0",
    "pigLaw": "ALL pigs: height 1.5-1.8x human, width 1.5-4x human. Super pig exception: height 1.5-3.0x, width 0.75-1.25x, 2% total spawn rate.",
    "spawnMix": {"human": 0.50, "chauvinistPig": 0.30, "lawAndInbroPig": 0.20, "superPigShareOfTotal": 0.02},
    "busWrapRule": "1 in 5 buses carries a sarcastic vinyl wrap (class bus-wrap).",
    "origins": "OPERATOR = Dec 4 2026 order verbatim; RECOVERED = prior estate canon (RECOVERED-CANON.md); INVENTED = East Van additions the operator ordered invented."
  },
  "assets": E,
}
with open(os.path.join(out, "asset-db.json"), "w") as f:
    json.dump(db, f, indent=1)
counts = collections.Counter(a["class"] for a in E)
origins = collections.Counter(a["origin"] for a in E)
with open(os.path.join(out, "ASSET-DB.md"), "w") as f:
    f.write("# SkidZ EPIC3 — Asset Database (summary)\n\n")
    f.write(f"Total entries: **{len(E)}** — full data in `asset-db.json` (generated by `gen_asset_db.py`; edit the generator, not the JSON).\n\n")
    f.write("## Counts by class\n\n| class | count |\n|---|---|\n")
    for k, v in sorted(counts.items()): f.write(f"| {k} | {v} |\n")
    f.write("\n## Counts by origin\n\n| origin | count |\n|---|---|\n")
    for k, v in sorted(origins.items()): f.write(f"| {k} | {v} |\n")
    f.write("\n## Governing laws (operator, 2026-12-04)\n\n- Pigs: 1.5–1.8× human height, 1.5–4× human fat. Super pigs: 2% of total spawns, 0.75–1.25× fat, 1.5–3× height.\n- Foot-pop mix: 50% humans / 30% chauvinist pigs / 20% law + inbro pigs.\n- 1 in 5 buses wears a sarcastic vinyl wrap (class `bus-wrap`).\n- Cybertrucks and box trucks are FULLY SPRAYPAINTABLE (`spraypaintable: true`).\n- Every entry carries class, shape, size vs the 1.0 human, palette, spawn zones, rarity, behaviour, and origin (OPERATOR / RECOVERED / INVENTED).\n")
print("TOTAL", len(E), dict(counts), dict(origins))

