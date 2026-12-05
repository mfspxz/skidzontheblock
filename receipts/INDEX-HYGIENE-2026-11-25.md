# INDEX HYGIENE — shared real-index staged-deletion repair, 2026-11-25

**Repo:** skidzontheblock · **HEAD before:** `8a1e43ea999cb9546b4a95330564324aa7166223` (closure pass 45) · **HEAD after repair:** `8a1e43ea999cb9546b4a95330564324aa7166223` — unchanged. Index-only repair: no file content created, modified, or deleted; no commit was made by the repair itself (this note is committed separately via a temporary index).

## What was found

`git status --porcelain` at repair start showed exactly **17 staged deletions** (`D `) in the shared real index — the set closure pass 45 named, no more, no fewer (**delta vs the pass-45 list: none**). These are residue of the temporary-index commit pattern: the files were never deleted from the worktree or from HEAD, only their index entries were dropped, which also made several of them show as untracked (`??`). Alongside them the index/worktree carried other lanes' ordinary in-flight state (staged+unstaged supersede edits across the ART suites, `client/js/*`, `tools/rust/*`) — none of that was touched.

## Per-path verification (worktree sha256 vs HEAD blob sha256, before unstaging)

All 17 paths exist in the worktree and are **byte-identical to their HEAD blobs**:

| Path | sha256 (HEAD == worktree) |
|---|---|
| client/assets/buildings/chinatown-manor-iii.png | 3e87e240beef6bce155b3c740d9a56919f5fb2e4b113ce4d7d1020f0f5713c8e |
| client/assets/buildings/chinese-cultural-centre.png | 69b44d7320d78305089ce216150feead51d68149265d4bb93c95929d64663191 |
| client/assets/buildings/chinese-cultural-centre.png.sig | 855d5a0ec2c07dd9595ca76da319046f46094f0f526777d1dbbbd1f7448849b2 |
| client/assets/buildings/cooper-place.png | 0b56b199deaade2351e7596b6507f0c367e9c97888771d484a1de82623bd62d9 |
| client/assets/buildings/sun-ah-hotel.png | 36de5fa43fb5fd4ba34be15bbffe77f969ebb4fd8b79440e8b02ec39dcba3994 |
| client/assets/buildings/the-view.png | 92a7739efba4a2163bbf312c5ccae362f54c854f244888b54b7f41e7f91eaddd |
| client/assets/buildings/west-hotel.png | d8f863823f879513561268b517b85893e7d568ebea02a05824c9af3fd9d374ba |
| receipts/PLAYTEST-HUD-READABILITY.md | 97786b46ca0429b434833ae6cb35beefde7707238303ac3710cee736e1da17fd |
| receipts/RFC004-ART-063.md | f4a2b7a69bb6a98bfbfd0911942ae52851761aac189c02092a4024e587439a5 |
| receipts/RFC004-ART-067.md | 00e6a44875650ad67991d4c4aa81434838ce9ed6d5f502c2a9 |
| receipts/RFC004-ART-077.md | dd724117353d7664c97e6af6da42b32084cda0fb4a4249a3502bf7017c22ec8a |
| receipts/RFC004-ART-084.md | 5644b5408bda91e2c1aff5d91b193a1c3b514628c3917325c2f7f74ab3c87fa1 |
| receipts/RFC004-ART-093.md | 540e9aa831d3639600666c59ff334492593c8b67cbe68b5537044019bf712120 |
| receipts/RFC004-ART-098.md | dba4ba5e8a952b2b7a897c46fd1dbb01cdaf5a7cb573f4a4c2d68dfab61f0235 |
| receipts/RFC004-ART-098.md.sig | efafde863247234b30203f17ddbadb5b61450b325b911a54c60ca5d8ee81aff9 |
| tools/rfc004_art098_test.mjs | 9fcf46c40341eb401ebcc44120bec40927ae12709591bc36cf7859db8223b9c7 |
| tools/rfc004_art098_test.mjs.sig | f45ab11f1210bea94ebf401a54feb141a623ebbea2d51436ebe23ea9c9b0b6ce |

**Exceptions: none.** No path was missing and no path's bytes differed from HEAD.

## What was done

Each of the 17 paths was unstaged individually by explicit pathspec (`git restore --staged -- <paths>`) — no blanket restore, no reset/stash/clean/force. Post-repair verification: `git status --porcelain` shows **zero staged deletions** anywhere in the index, the 17 repaired paths produce **no status lines at all** (index == HEAD == worktree for each), HEAD is unchanged, and all other lanes' pre-existing index/worktree state is exactly as found.

**Standing warning, unchanged:** any future commit made from the shared real index would still sweep in the other lanes' staged supersede edits that remain there; lanes keep committing via temporary indexes built from current HEAD.
