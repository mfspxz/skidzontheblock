```
U-091 [PRESENTATION] Newspaper box UI - files: client/ui/newspaper-box.html, client/ui/newspaper-box.js, assets/newspaper-box.png - deps: U-086 - test: Insert a paper into a box, verify it appears in the box and is visible to passersby.

U-092 [WORLD STATE] Paper registry system - files: data/papers.json, systems/papers.js, systems/player.js - deps: U-086, U-091 - test: Create a paper via Noter, verify it’s listed in the registry and can be placed in a box.

U-093 [INTERACTION] Paper publishing workflow - files: client/minigames/publish.js, client/ui/noter.js, systems/papers.js - deps: U-091, U-092 - test: Write a headline in Noter, publish to a box, confirm it’s readable by others.

U-094 [ECONOMY] Paper distribution economy - files: systems/economy.js, systems/papers.js, assets/paper-costs.json - deps: U-092, U-093 - test: Buy a box from a vendor, verify cost deducted; verify free boxes exist for certain factions.

U-095 [WORLD SIMULATION] RAG (The Cute City) system - files: systems/rag.js, data/rag-content.json, client/ui/rag-editor.html - deps: U-092, U-094 - test: Edit RAG content via editor, verify it populates boxes and is distinct from player papers.

U-096 [INTERACTION] Organelle tie-in (Noter) - files: client/minigames/noter.js, systems/papers.js, assets/noter-templates.json - deps: U-092, U-093 - test: Use Noter to draft a paper, verify it auto-formats into a publishable template.

U-097 [PRESENTATION] Paper reading UI - files: client/ui/paper-reader.html, client/ui/paper-reader.js, assets/paper-font.ttf - deps: U-091, U-093 - test: Click a box, read a paper, verify text is legible and scrollable.

U-098 [WORLD STATE] Async paper traces - files: systems/papers.js, data/player-events.json - deps: U-092, U-095 - test: Publish a paper, verify its hash appears in player event logs as a sealed replay.

U-099 [TRANSPORT] Paper delivery simulation - files: systems/papers.js, systems/transit.js, data/paper-delivery.json - deps: U-094, U-097 - test: Place a paper in a box, verify it’s "collected" by transit (e.g., white van) during a route.

U-100 [INTERACTION] Secret ending trigger (Fairy Phone) - files: systems/secret-ending.js, systems/papers.js, assets/fairy-phone.json - deps: U-092, U-095 - test: Publish a paper referencing "Fairy Phone," verify hidden social network unlocks after 72h in-game.

U-101 [PRESENTATION] Haunting/async traces UI - files: client/ui/haunting-viewer.html, systems/haunting.js, data/haunting-log.json - deps: U-098, U-100 - test: View haunting logs, confirm player actions (e.g., bloodstains) persist as ghostly traces.

U-102 [WORLD SIMULATION] Async paper decay - files: systems/papers.js, systems/day.js, data/paper-lifespan.json - deps: U-092, U-099 - test: Publish a paper, verify it disappears after 3 days unless republished.

U-103 [INTERACTION] Shop integration (paper slots) - files: client/ui/shop.js, systems/papers.js, assets/shop-items.json - deps: U-094, U-102 - test: Buy a premium box in the shop, verify it persists across sessions.

U-104 [WORLD STATE] Paper faction modifiers - files: systems/papers.js, systems/trust.js, data/faction-paper.json - deps: U-092, U-096 - test: Publish a pro-DEALERS paper, verify it boosts faction respect for DEALERS.

U-105 [PRESENTATION] SupDox manual entry - files: docs/manual/papers.md, assets/manual-diagrams/papers.png - deps: U-091, U-103 - test: Verify manual includes paper mechanics, faction effects, and secret ending hints.
```