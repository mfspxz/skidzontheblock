# F17 — Death, Tithe + Locker

> Comparative draft: ai-router, requested `nim/nvidia/nemotron-3-ultra-550b-a55b`,
> answered by **ministral-8b-2512** (router failover substitution). Draft claims
> fact-checked and corrected against the design spec before inclusion.

## What it is

Death is permanent for the character (design spec §3.7, the RotMG model).
When a character dies, the character, their cash on hand, carried inventory,
and all four faction respect meters die with them. The account survives and
pays a **death tithe**: its persistent reputation is reduced by an
operator-set dial amount. The account keeps all cosmetics and the **locker**
— a small vault, base 4 slots, whose contents are never touched by death,
never touched by being dug while asleep (§3.6), and never touchable by any
shop SKU (§7.2 never-list). Extra locker slots are a shop convenience
(U-112), capped by dial. Every death also writes a bloodstain and a ghost
into the world permanently (F18) — your new character walks the same block
as your dead ones. Package units: U-081..U-085 (WO-17), U-112, U-122.

The emotional contract: a life is a run; the account is the legacy. Cute
(a fresh face on the same corner, wearing the dead one's jacket from the
locker) and shitty (you died in an alley behind the bins and the block
barely noticed) at the same time.

## Done right

- **Realm of the Mad God** is the direct ancestor and still the benchmark:
  permadeath is total for the character, but fame earned in life and the
  vault persist, so every death still banks something. Death is frequent,
  cheap to re-enter, and never a dead end — the loop *is* the game.
- **Dark Souls** bloodstain retrieval gets one thing exactly right: death
  creates a *place*. Your loss has coordinates, and returning to it is a
  small pilgrimage with its own tension. SkidZ takes the place (the stain,
  F18) but not the retrieval stakes — our loss is final, the stain is a
  memorial and a warning, not a refund queue.
- **EV Nova on strict play**: the pilot file itself is the stake. No
  reload, no second draft of the pilot's life. That single toggle turned
  a space opera into a roguelike years before the genre had a name for it.

## Done wrong

- **Corpse-run tedium** (Hollow Knight's shade, Minecraft's five-minute
  despawn sprint): when retrieval is mandatory, death stops being a story
  and becomes an errand. Players route around fun to protect the corpse.
  SkidZ refuses retrieval entirely — nothing to fetch, nothing to babysit.
- **Permadeath as pure deletion** (early hardcore modes that wipe account
  progress too): the player doesn't get sadder, they get *gone*. Churn
  dressed as difficulty. The tithe exists precisely so the account bleeds
  a little instead of the player quitting entirely.
- **Death taxes that can be gamed or bought off**: any tithe that scales
  with wealth invites mule characters and bank-alts; any tithe that can be
  paid away with real money violates C2. Ours is a flat rep dial, checked
  from receipts by the governor, never from client claims (§3.2 pattern).

## The golden standard

**EV Nova:** the escape pod. When your ship dies, a fitted escape pod
saves the *pilot* — not the ship, not the cargo, not the money. One narrow,
legible mercy, decided in advance, priced into how you fit your ship.
SkidZ's locker is the same shape: a small, pre-committed mercy (4 slots,
chosen while calm) inside an otherwise absolute rule. The lesson is that
permadeath needs exactly one pressure valve, sized in advance, or players
build their own (save-scumming) and the rule becomes theatre.

**Hotline Miami:** death is instant, constant, and nearly free — R,
you're back, mid-flow, before the anger cools. HM proves the *frequency*
half of the equation: if death is going to be a core verb it must cost
almost no time. SkidZ can't make death free (a life is a run, not a
room), so it makes *re-entry* free: new character, same corner, locker
waiting, zero menus between death and the next life starting.

## Suite it proves (or breaks)

**Wreck's governor + proof-ledger.** Death is the highest-stakes state
transition in the game: cash destroyed, respect zeroed, tithe deducted,
locker contents provably untouched. RFC-001 §3.1 makes the governor the
public proof of the Wreck thesis — "don't merge agents, merge proven
state transitions" — and the death transition is where a governor bug
becomes item duplication or a wiped vault in front of an audience. The
tithe and the locker are ledger entries (U-122, persistent death tithe
hash log): if Wreck + proof-ledger hold here, under permadeath, they
hold anywhere in the estate. If they break, they break in public, on
the one transition every player eventually hits.

## Implementation plan

1. **Death transition as one governed event** — `client/js/v1.js` (game
   state machine) emits `character.died` on the event bus (WO-05
   contracts); a single handler in `client/js/systems/economy.js` zeroes
   character cash/inventory and applies the tithe from `client/js/config.js`
   dials. No other code path may mutate locker state.
2. **Locker store** — account-scoped locker in the save layer
   (`client/js/main.js` account state), base 4 slots, rendered in
   `client/js/ui.js`; deposits/withdrawals only at physical locker
   locations (locker room / trike cab, §3.6 best sleep spots).
3. **Death outputs** — the same handler writes the bloodstain record
   (U-083/U-084) and the tithe ledger entry (U-122); locker immunity is
   asserted in the handler, not assumed (U-085).
4. **Re-entry** — death screen → new character via `client/js/select.js`
   with locker and cosmetics already attached; target under three inputs
   from death to walking.

Units: U-081 (sleep/death state), U-082 (death tithe), U-083/U-084
(bloodstain write), U-085 (locker immunity + safe), U-112 (locker slot
purchase cap), U-122 (tithe hash log).

**Acceptance test:** scripted run — character with cash, faction respect,
and 4 locker items dies; verify (a) cash/respect zeroed, (b) account rep
reduced by exactly the config tithe dial, (c) all 4 locker items present
and identical post-death, (d) exactly one tithe entry in the hash log,
(e) a second death with an empty locker changes nothing in the locker.
