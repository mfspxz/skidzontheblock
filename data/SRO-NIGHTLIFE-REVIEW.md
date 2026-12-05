U-005 REVIEW — SRO + NIGHTLIFE (NOT MERGED)
Status: AWAITING ZACK'S REVIEW. Nothing here is in world.json.
Sources (verified against the files on disk, 2026-11-22):
  data/osm-sro-nightlife-raw.json (98 elements) +
  data/osm-dtes-core-raw.json (U-001). Every entry below was
  read out of those files; nothing is from memory or the
  Kimi transcript. Where the transcript and OSM disagree,
  OSM-as-filed wins and the disagreement is recorded.

ZACK'S NAMED TARGETS — VERIFIED IN OSM:
  Funky Winker Beans (bar) ......... 49.28190, -123.10589
  The Metropole Community Pub ...... 49.28251, -123.10681
  Hotel Metropole .................. (way, Gastown)
  The Lamplighter Public House ..... 49.28374, -123.10625
  Greta YVR (bar) .................. 49.28261, -123.10580
  The West Pub ..................... 49.28087, -123.10420
  Carnegie Community Centre ........ 49.28112, -123.10005

NOT FOUND in either extract (do not invent placements):
  Brandiz Pub — a "New Brandiz Fast Food" node exists at
    49.28124, -123.10208; no Brandiz Pub. Kimi's import
    claimed Brandiz; current OSM does not back it.
  The Local — not present under that name.
  The Dugout — not present (Kimi marked it fictional-legacy).
  The 44 — not present (Kimi marked it fictional-legacy).

SRO REQUIREMENT (>= 6) — satisfiable from verified data.
Tagged tourism=hotel in the box:
  Patricia Hotel ..... 49.28147, -123.09515
  Columbia Hotel ..... 49.28210, -123.10248
  Grand Union Hotel .. 49.28165, -123.10685
  Danny's Inn ........ 49.28325, -123.10942
  Skwachays Lodge .... 49.28098, -123.10614
  Victorian Hotel .... 49.28241, -123.11214 (box edge)
Hotel/SRO buildings tagged social_facility:
  Portland Hotel ..... 49.28142, -123.10550
  Beacon Hotel ....... 49.28191, -123.10502
  May Wah Hotel ...... 49.28017, -123.09828
  The Orwell Hotel ... 49.28094, -123.09417
Plus 40+ shelters/supportive sites with real names (Powell
Place, New Fountain Shelter, Al Mitchell Shelter, Tamura
House, The Cordova, Cooper Place, OPS, WISH, Triage...) —
the full list is in the raw file; these are gold for the
spec §5.8 real-services layer.

KNOWN GAP: the famous SRO names (Balmoral, Regent, Cobalt,
Astoria, Empress) are NOT tagged as hotels in either pull.
They may exist as unnamed buildings in OSM. Options: (a) a
targeted name pull over building tags only, (b) accept the
verified eight above for V1. Recommended: (b) now, (a) as a
later data unit — never hand-place from memory.

RECOMMENDATION: approve the 6 tourism=hotel + Portland +
Beacon as the V1 SRO set (8 sites), Funky/Metropole/
Lamplighter/Greta/West Pub/Carnegie as nightlife/landmark
set, and Dugout/44 stay fictional-legacy exactly as Kimi
had them. Merge happens as U-006 on Zack's word.
