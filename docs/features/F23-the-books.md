# F23 — THE BOOKS (governor receipts in print)

> Comparative call: requested `nim/nvidia/nemotron-3-ultra-550b-a55b`
> via ai-router; actually answered by `ministral-8b-2512`
> (router failover substitution — recorded, not hidden). The
> draft hallucinated an EV Nova "public audit log" that does not
> exist; cut. This dossier is the owner's synthesis.

## What it is

THE BOOKS is a standing column in THE CUTE CITY RAG (RFC-002
rule D5: "The RAG publishes THE BOOKS: real governor receipt
aggregates from the live game economy. The press prints the
proof."). Every value transition in the game economy — merch
confiscated by city trucks, depot payouts on sealed receipts,
sleep-and-dug tolls, death tithes, locker purchases — passes
through the Wreck governor pattern: deterministic verification,
receipts-or-it-didn't-happen (RFC-002 mapping). Each issue, the
paper prints the aggregates: how much the city seized, how much
the depot paid out, how much the night took, how many
transitions verified and how many were refused. No individual
is exposed (aggregates only, C6), but no number in the column
exists unless it can be rebuilt from the hash-chained receipt
log alone. It is the estate's whole thesis — don't merge
agents, merge proven state transitions — printed as a newspaper
feature that players actually read because it's funny and it's
about their block.

## Done right

- **EVE Online's Monthly Economic Report** — the industry's
  real gold standard: CCP publishes genuine aggregate data from
  a live player economy (production, destruction, money supply,
  regional indices), and the playerbase plans wars and markets
  around it. Published aggregates from a real economy are
  content, intelligence, and trust in one artefact.
- **CS2's plain-ledger item economy** — the largest cosmetic
  economy in gaming (~$6B, cited in RFC-001 C5) runs on a boring
  central ledger plus public price transparency from third
  parties. No chain, no token: verifiable records and visible
  prices were enough.
- **Old School RuneScape's Grand Exchange data** — official
  price history made the economy legible to ordinary players,
  not just merchant clans; a whole culture of price-checking
  grew on published numbers.
- **EV Nova's inspectable economy** — commodity prices are data:
  set per-system, moved by visible events, reproducible. No
  black box, no hidden hand; a trader can learn the whole
  system because the system is files.

## Done wrong

- **Diablo III's real-money auction house** — the canonical
  self-own: an opaque, cash-denominated market bolted onto a
  loot game destroyed the loot loop so completely that Blizzard
  shut it down (2014) and rebuilt the game around its absence.
  An economy players can't verify or trust eats the game.
- **Fallout 76's duping epidemics** — unverifiable item state
  transitions meant dupes repeatedly detonated the player
  economy. This is the exact failure the governor exists to
  prevent: a transition that isn't proven didn't happen, or
  everything is counterfeit.
- **Axie Infinity and the NFT-game economies** — published
  numbers (token prices, "earnings") that nobody could check
  against a deterministic core; emissions dressed as yield.
  When the music stopped, the "books" were fiction. Printing
  unverifiable numbers is worse than printing none (RFC-001
  F4 is the reputational version of this).
- **EVE's own failure mode** — the data exists but is dense
  enough to be elite-only. Transparency that requires a
  spreadsheet priesthood is a press release, not a newspaper.

## The golden standard

**EV Nova**: determinism as honesty. Nova's world state is
data and bits; replay the inputs and you get the world. SkidZ
already has the same primitive in fiction — bloodstains are
hash-sealed input-log replays (DIGEST) — and THE BOOKS applies
it to money: the receipt log is the input log, the aggregates
are a pure function of it, and anyone holding the log can
recompute the column. **Hotline Miami**: legibility at speed.
HM has no economy, but its score screen is a masterclass in
numbers that land: big, immediate, no footnotes, the total is
the truth and you feel it in one glance. THE BOOKS prints like
that — a handful of large numbers per issue ("SEIZED BY CITY:
$4,310 · PAID BY DEPOT: $11,205 · TAKEN BY THE NIGHT: $2,940 ·
TRANSITIONS REFUSED: 3"), written by the Night Editor, never a
data dump. If a number can't be rebuilt from receipts, it
doesn't print. If it needs a footnote, it's cut.

## Suite it proves (or breaks)

- **Wreck (governor)** — this is the governor's public proof
  (RFC-001 §3.1): every economic transition verified before it
  commits, receipts hash-chained. If THE BOOKS can be made to
  disagree with the receipt log by even one dollar, the
  governor pattern is broken in the most visible place we own.
- **proof-ledger** — the receipt chain is the same signing
  machinery as the issues themselves; the paper that prints
  the proof is itself proven by the same key (RFC-002 thesis).
- **VanCan** — the depot's sealed-receipt payout is the
  in-world precedent (issue #1: "the count is honest because
  the depot's whole personality is a sealed receipt"); THE
  BOOKS generalizes VanCan's discipline to the whole economy.
- **The exchange** — receipt discipline and exact binding are
  its operating pattern; THE BOOKS is that pattern made
  legible to non-engineers.

## Implementation plan

1. **Receipt feed** — economy transitions in
   `client/js/v1-economy.js` and `client/js/systems/economy.js`
   emit governor receipts over the WO-05 event bus
   (U-021..U-025) into the persistent artifact log (U-109:
   hash-sealed, signature-preserving across logout/login).
2. **Economy surface** — WO-08 merch/vendor units
   (U-036..U-040) and the box economy (U-103) are the
   transition sources: confiscations, sales, payouts, tolls.
3. **Aggregation** — a pure reducer over the receipt log
   produces the BOOKS table (totals by kind, by zone, refused
   count); it runs inside the U-105 paper generation cycle so
   each new issue of the RAG carries fresh books.
4. **Print** — the reducer's output becomes a generated
   section in the issue JSON (`client/data/rag/`), rendered by
   the existing `client/js/rag.js` reader; the section carries
   the receipt-log head hash it was computed from, printed in
   the colophon line.
5. **QA** — U-148 vendor-system pass verifies inventory/cash
   persistence; extend its harness with the books-diff check
   below.

Acceptance test: run a scripted session (one city-truck
confiscation, one depot payout, one sleep-and-dug toll, one
forged receipt injected by hand). The forged receipt fails
chain verification and is counted under REFUSED; the printed
BOOKS table, recomputed independently from the raw receipt
log, matches the issue's numbers to the dollar — or the issue
does not ship.
