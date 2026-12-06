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
  The Dugout — no way of that name in either extract.
    CORRECTED 2026-12-06: that is a *naming* result, not an
    existence one. The Dugout is a real drop-in centre run by
    the First United Church on the ground floor of 328 East
    Hastings (way 297426484), on the site since about 1979-80
    (receipts/RFC004-ART-052.md:44 — Register history, Wikidata
    alias). It is a tenant of a documented building, so it has
    no separate OSM way and must not be read as fictional.
  The 44 — not under that name, and **the point is in this
    review's own source file**: node 12532262697
    "Evelyne Saller Centre", amenity=community_centre,
    49.2838452 / -123.0948183, present in
    `data/osm-dtes-core-raw.json` (probed again 2026-12-06).
    CORRECTED 2026-12-06: the "not present" line was a
    name-keyed miss, not an absence. The 44 is the Evelyne
    Saller Centre, 404 Alexander Street, which serves a $2
    full-course meal daily 10:00-12:00 (operator-attested
    2026-12-06, corroborated live). The estate ships it under
    its real name at client/js/dtes-places.js:86,
    client/dtes-landmarks.json:1771 and
    data/derived-anchors.json:206. It was never fictional; the
    in-game card at (141774, 136396) is the Kimi-baseline prop
    and sits ~1.17 km west of the real door — a placement to
    settle, not an existence to deny.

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
had them. **This clause is withdrawn (2026-12-06):** neither is
fictional — see the two CORRECTED lines above. The SRO/nightlife
merge set is unchanged by the withdrawal; what changes is that
neither venue may be described in canon as invented, and The 44's
in-game placement is an open item instead of a fiction. Merge happens as U-006 on Zack's word.
