# THE OPERATOR MANUAL — running a SkidZ block

WO-401 · spec §8 · RFC-001 §5. A block is a neighbourhood
run by a human: your zone server, your twin of your
streets, your dials. This manual stands one up. Nothing
in the protocol phones home, and nothing here needs the
flagship's permission — peering is a choice two operators
make, not a licence either one grants.

A human stands behind every operator (spec §8.3). You
are anonymous by default; your block's signature chain
makes you accountable for what your block signs. That is
the whole deal.

## 0. What you need

- A Cloudflare account (the reference server is a
  Worker + a D1 database + one Durable Object class;
  any host that speaks the protocol qualifies, but the
  kit's tools assume this stack).
- Node (for the kit tools and the build).
- An OpenStreetMap extract of your neighbourhood
  (Overpass format — the same shape `fetch-osm` pulls).

## 1. Be someone: the operator key

    node tools/operator_keygen.mjs --block <your-block-id> \
        --private-out ~/operator-private.json

This prints your OPERATOR_KEY_ID and OPERATOR_PUBLIC_KEY
— public config, share it freely; peer blocks need it to
verify your block's word. The private key lands in the
file, mode 600. It becomes a Worker SECRET in step 4.
Vault the file or delete it after; never commit it.

## 2. Build your twin

Fetch an extract of your box (any Overpass endpoint;
the query in tools/rust/src/bin/fetch-osm.rs is the
shape), then:

    node tools/twin_import.mjs --osm <extract.json> \
        --bbox <south,west,north,east> --id <your-block-id> \
        --name "<your block's name>" --out <dir>

You get world.json + collision.bin (your streets,
buildings, and places, compiled with the flagship's own
compiler semantics) and block.json — the manifest. Edit
block.json's `zones` list: zone ids are YOUR names for
your corners (the flagship's are main-hastings and
friends). A zone id is just a name the zone server and
the boxes agree on.

## 3. The database

    python3 operator-kit/apply-schema.py --account <acct> \
        --create --name skidz-<your-block>-db

Note the uuid it prints. backend/schema.sql is the only
schema source — the kit applies it verbatim. (Existing
databases take the ALTER migrations noted in the file's
comments, via cf-d1.py.)

## 4. Deploy the server

    sh backend/build.sh
    # write deploy.json (shape: operator-kit/deploy-oneoff.py header)
    python3 operator-kit/deploy-oneoff.py --config deploy.json
    # the private key, on stdin only, never argv:
    python3 ~/workspace/skills/cloudflare/bin/set-secret.py \
        --account <acct> --script <your-script> \
        --secret-name OPERATOR_PRIVATE_KEY_JWK \
        < ~/operator-private.json

Your deploy.json vars carry your identity: BLOCK_ID,
BLOCK_NAME, OPERATOR_KEY_ID, OPERATOR_PUBLIC_KEY, and
the dial vars below. The D1 binding points at your
database; the ZONE Durable Object binding + the
v1-zones migration ride in the same upload (that is
what deploy-oneoff.py exists for).

## 5. Prove it stands

    curl https://<your-script>.<your-subdomain>.workers.dev/v1/block

It answers with your block id, your operator key, your
peer view (empty until step 6), and your dial summary.
Register a player, sync a life, publish a paper — the
whole game runs on your block already. Federation is an
enhancement, never a prerequisite (RFC-001 C3).

## 6. The dial table (spec §8.1 — yours, all of them)

| Dial | Where it lives | What it does |
|---|---|---|
| Buff rate | WALL_BUFFS_PER_DAWN var | pieces the dawn crew may buff per dawn |
| Box policy | PRESS_FLAGSHIP_ZONES var | zones whose boxes stock every paper |
| Paper rules | PRESS_PAGE_CAP / PRESS_PRINT_BASE / PRESS_PRINT_PER_PAGE vars | issue shape + the print sink |
| Rate limits | RATE_LIMIT_MAX / RATE_LIMIT_WINDOW_S vars | per-account envelope bounds |
| SKU participation | your build's store-catalog.js | which SKUs your block's store carries at all (a peer's carried locker skips SKUs you don't carry, and says so) |
| Respect / hazard curves | your build's client dial modules (governor/dials) | the status ladder and the night — your block, your physics |
| Trust weights | FEDERATION_PEERS (per peer) | how much of a peer's attested rep stands here (WO-402) |
| Carry enables | FEDERATION_PEERS (per peer, carry:true) | whose papers your boxes may syndicate (WO-403) |
| Payment provider | STORE_PAYMENT_PROVIDER var | the swap point; ships 'none' and refuses honestly |

The protocol ships NO presets. The flagship's values are
the flagship's; the kit ships the surface, not the
settings.

## 7. Peering (WO-402)

To let players travel between your block and another:

1. Exchange operator public keys + block ids out of band
   (you are humans; talk).
2. Each of you adds the other to FEDERATION_PEERS with a
   baseUrl and a trustWeight YOU choose.
3. A player asks their home block for a travel
   attestation (their folded rep + locker, signed by the
   home block's operator key), carries it to yours, and
   arrives: your block verifies the home operator's
   signature, weights the rep by your dial, and records
   the locker as carried entitlements — ledger entries
   on YOUR chain, naming the attestation, so anyone can
   re-verify the visit end-to-end.

## 8. Defederation (WO-402, spec §8.3)

Yours alone, no centre to appeal to — by design. Set the
peer's `enabled:false` (config) or sign an
operator-defederate envelope with your operator key
(the runtime switch): new arrivals from that block
refuse from that moment. The signed switch can also
revoke every carried grant the peer's players hold on
your block, appended to their chains like any refund.
History is never rewritten; defederation is a new fact,
not an erasure.

## 9. Syndication (WO-403)

With `carry:true` on a peer, your players can carry that
block's papers into your boxes: the paper is republished
under its AUTHOR's key (the original signed envelope,
verified against the key the source block pinned), and
your block's endorsement — signed by your operator key —
is recorded on the carry. Carried papers are labelled
as carried in the box, with their home block named.
Your masthead is yours; carried papers sit beside it,
never inside it.

## Why it is shaped like this (ELI25)

A block is a corner store, not a franchise. The chain
gives you the till, the ledger book, and a printing
press that fit in a backpack; what you stock, whom you
trust, and when you lock the door are your calls, made
with your key, in public, forever. The network is just
corner stores whose owners know each other's signatures.
