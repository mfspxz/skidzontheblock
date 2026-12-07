# BRAND-ASSETS — what ships, what is held out, and the proof behind each

Date: 2026-12-07 (UTC). Lane: ship-readiness pass over the uncommitted body.
Repo: skidzontheblock (PUBLIC). Host: Windows 10.0.26300 x64, Node v26.13.1,
Python 3.12.10. Live origin under test: http://127.0.0.1:8095 (`client/serve_demo.py`).

Every byte figure below came from `stat`/`du` or `sha256sum` on this host in
this pass, not from a note. Where a thing could not be measured, it says GAP.

## 1. Webfonts — vendored, hashed, licensed

| file | bytes | sha256 (first 16) | licence |
|---|---|---|---|
| `client/assets/fonts/PermanentMarker-400.woff2` | 29,564 | `4884fec2c73aa52a` | Apache License 2.0 |
| `client/assets/fonts/JetBrainsMono-500.woff2` | 21,832 | `cb182feeed4d798f` | SIL OFL 1.1 |
| `client/assets/fonts/JetBrainsMono-700.woff2` | 21,908 | `d0d4e818808f2a0b` | SIL OFL 1.1 |
| `client/assets/fonts/JetBrainsMono-800.woff2` | 21,236 | `237d0cbcf1aacd60` | SIL OFL 1.1 |
| `client/assets/fonts/LICENSES/JetBrains-Mono-OFL.txt` | 4,399 | `b2fe5e8987594e9f` | the licence itself |
| `client/assets/fonts/LICENSES/Permanent-Marker-Apache-2.0.txt` | 11,358 | `cfc7749b96f63bd3` | the licence itself |

Full 64-char hashes, the exact Google Fonts URLs each byte came from, and a
re-runnable verification recipe live in `client/assets/fonts/NOTICE.txt` — that
file is the record of provenance, this table is its index. Nothing in the
directory was built, converted or edited here: each file is an unmodified copy
of what Google serves, retrieved and hash-compared on 2026-12-07.

**The defect this fixed.** The three JetBrains Mono files that were staged
first were three copies of ONE file — 31,432 bytes, sha256
`83c005d49d8a6a50474c73a5a36ac0468076e9c4a29da7bdb14995d80560a5be`. That is the
*variable* font, which Google returns when one request asks for
`wght@500;700;800`. Asked weight-by-weight it returns three different static
files. The shipped CSS declares three `@font-face` rules at three weights, so
three copies of one variable face meant 500/700/800 all resolved to whatever
axis instance the browser happened to default: the page could not render the
weights it asked for. Repaired by fetching per weight; the three distinct sizes
and hashes above are the proof the repair is real (identical hashes would have
meant it was not).

Where the vendored faces are wired in: `client/css/cutecity.css:6-25`
(`@font-face` for Permanent Marker + JetBrains Mono 500/700/800) and
`client/js/suite-nav.js:23-26` (the same four rules injected for pages that get
their chrome from the suite nav instead of a stylesheet).

## 2. Type that is still a network call — the open brand decision

Measured, not remembered: the only files under `client/` that reference
`fonts.googleapis.com` are `client/odin.html:8-9`, `client/mind.html:7-8`,
`client/receipts.html:7-8` (Anton), and the bundled C2 deck
(`client/c2-dashboard/index.html`, `404.html`, `index.txt`, its
`_next/static/css/88060fdf6b5bf04b.css` and `main-7d4b439b4be7e1c4.js`, pulling
Inter + JetBrains Mono + Orbitron + Fraunces). `competition.html` and
`NOTICE.txt` name the host without loading from it.

Anton is therefore the one family the suite asks a network for and does not
own, and it is also the face two different display stacks name:

- `client/css/cutecity.css:45` → `--display: "Permanent Marker", "Marker Felt", "Comic Sans MS", cursive`
- `client/odin.html:19` and `client/style.css:250` (`--mos-display`) → `"Anton","Impact",sans-serif`
- `client/index.html:114` → `font-family: Anton, Impact, "Arial Black", sans-serif`
- `client/credits.html:17` → `--display: Georgia, "Times New Roman", serif` (the corporate theme, deliberate)

Two coherent endings, both cheap, and neither is this pass's call to make:
vendor Anton (~20 KB, SIL OFL 1.1, same NOTICE recipe) and keep the two-face
split; or declare Permanent Marker the single display face and change the three
Anton sites. The brand card (`client/data/cutecity-brand.json`) currently
describes the arcade theme, which is the Permanent Marker side of the split.
Recorded in the label standard as WO-E; nothing was decided here because a face
change across the suite is a brand decision, not a bug fix.

## 3. Generated art on the entry surfaces

| file | bytes | sha256 (first 16) | referenced by |
|---|---|---|---|
| `client/assets/machine-001/cabinet-clean.png` | 1,406,834 | `51b264bcfabb8c13` | `client/competition.html:57` |
| `client/assets/machine-001/alley-bright.jpg` | 281,794 | `8b79ed35e07cdd61` | `client/competition.html:33` (backdrop) |
| `client/assets/brand/skidz-wordmark.png` | 248,476 | `f1a48e4776cd9700` | `client/js/suite-nav.js:91` |

`cabinet-clean.png` is the heaviest single file on the demo surfaces — 1.34 MB
of PNG for one hero image on the entry page. It is referenced, so it is not
slim-rule debris, but it is the obvious candidate if the artifact needs to
lighten: a WebP or an 8-bit reduction of the same art is a byte-for-byte visual
swap at roughly a fifth of the weight. Not done here because the PNG is the
asset the machine-001 set was built around and re-cutting it is an art decision.

**GAP — the wordmark has no generator.** `client/assets/brand/skidz-wordmark.png`
is a terminal artifact: nothing in `tools/` or `client/tools/` can reproduce it,
and the brand file deliberately holds no logo geometry
(`client/tools/supdox.py:412` asserts exactly that). So the wordmark is not
deterministically rebuildable, and this receipt says so rather than implying a
pipeline. The repair, when it is done, is a script that draws it from the brand
JSON at fixed sizes; until then the sha256 above is the only identity it has.

## 4. Held out of the public repo, with the reason for each

| material | measured extent | why it is not in this repo |
|---|---|---|
| ODIN survey corpus (`geojson_raw`, 13 layers) | 832,124 bytes across 13 files, 842 KB on disk | Operational survey geometry of a real event site, including lodging zones, hosts, crew stations and evac points. **Operator decision pending**: vendoring it would make `/odin-viewer/` and the C2 MAP tab work with no corpus on the judge's host, and would publish a map of private camps. `tools/tooling_status.mjs` declares it (`shambhala-corpus`), probes it live, and the host boots a labelled 503 without it. |
| the extraction it came from | 238,561 KB, 54 entries | Bulk unreferenced by the shipped demo; the slim-artifact rule keeps it out. |
| donated photograph corpus (alley art, 2026-12-06) | 352,704 KB (344.4 MB) | Third-party donations with camera EXIF including GPS. Publishing either the photos or their coordinates without a donor-rights pass would expose the donors and the people in them. Held until the operator decides on rights and stripping. |
| the estate's private repository index | not shipped | Counts repositories that are not public. A public page quoting that number discloses private inventory and cannot be checked by the person reading it. |
| KE-003 legal evidence graph | not shipped | A legal corpus on a live matter. Its node/edge counts stay off the public wall; `client/competition.html` now marks that claim `0 unverified` instead of `+1 proven`. |
| `proof-ledger/signatures/` | absent on this host | `credits_test.mjs` verifies the wall against it, so the suite reports the leg as skipped and exits 2 — a named gap, not a silent pass. |

## 5. Two numbers on the public pages that a stranger can re-run

**Estate inventory.** 26 public repositories, 1,142.6 MB (1,170,031 KB summed
from the API's `size` field). Read live from GitHub on 2026-12-06; recorded in
`pub-repos.json` in the scratch register. Reproduce with:

```
curl -s https://api.github.com/users/mfspxz | jq .public_repos
curl -s "https://api.github.com/users/mfspxz/repos?per_page=100" | jq '[.[].size]|add'
```

Both `client/estate.html`, `client/credits.html` and the entry-page ledger cite
this instead of the 128/129-repo and 2,286 MB figures they carried, which came
from the private index and could not be checked by anyone reading the page.

**Receipt chain.** `client/c2/receipts.jsonl` holds 4 entries and 2 chains:
entries 1-3 link, entry 4 opens a new tip. Verified independently of the page
(`skidz-rc-scratch/map-2026-12-06/verify-receipt-chain.mjs`): every payload hash
reproduces under `sha256(prev_hash + canonical(entry))`, canonical meaning
sorted keys and compact separators, which is the scheme in
`client/c2/serve_c2.py:183-192`. The second root is structural, not corruption:
`serve_c2.py:159` keeps `LAST_RECEIPT_HASH` in memory and never reads the file
back at boot, so every server restart opens a chain. `client/receipts.html`
now computes that from the file it renders instead of pinning a headline, so the
page cannot claim one chain on a host that booted twice.

## 6. The disclosure gate used before these files went in

`skidz-rc-scratch/map-2026-12-06/leak-gate.py` and `leak-new-disclosure.py`.
Terms are extracted from the estate's restricted JSONs as **key paths and
identifiers only — values are never read into the term set**, which is what
keeps a secret out of both the gate and its output. 178 terms; person-name and
email classes plus repo-slug classes. Two scripts, because "does this string
appear" and "does this string *newly* appear" are different questions: the
second compares against HEAD and only reports terms not already public in this
repo.

Run over the 13 files in the documentation slice: 0 person/email hits, and 2
repo-class terms not already in HEAD — two product ids on the brand card
(`client/data/cutecity-brand.json:31-32`) that coincide with repository names
the estate keeps private. Their display names are already public copy on the
credits wall and the entry page, and they are used here as brand identifiers,
not as repo references, so they ship; flagged rather than silently rewritten.
Re-run the gate before adding any file that describes material outside this repo.

## 7. Absolute paths left in the shipped docs

26 lines across 4 files carry host paths of the form `C:\Users\user\northstar\…`
(`client/docs/ESTATEMIND.md` 16, `ADAPTION.md` 5, `DEMO-RUNBOOK.md` 4,
`SUPDOX-INDEX.md` 1). They are the `log:` / `file:` citation prefix that the
SupDox format requires, and the numbers they vouch for were read from those
files on the host that froze this build. They stay because rewriting them would
sever the citation while proving nothing, and because the username is the
generic `user`. What they mean for a stranger is stated in the README and in
`client/docs/SUPDOX-INDEX.md`: those paths are pointers to evidence that is not
shipped, and `node tools/tooling_status.mjs` names each material they lack on
your own host. Stripping them wholesale is an operator call, not a fix.

## 8. What this receipt does not claim

It does not claim the suite renders offline: section 2 names the faces that
still need a network. It does not claim the wordmark is reproducible: section 3
calls that a GAP. It does not claim the held-out corpora are worthless — only
that publishing them is not this pass's decision to make. It does not claim the
demo is defect-free: the honest suite state is
`receipts/SUITE-INTEGRITY-2026-12-06.md` (311 PASS / 13 FAIL / 3 DEP-ABSENT /
0 CRASH out of 327, with every failure shown to reproduce at clean HEAD).
