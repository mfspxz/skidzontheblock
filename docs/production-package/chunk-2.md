```
U-026 [WORLD SIMULATION] **Corner zone runtime system** - files: `client/systems/corners.js`, `data/corners.json` - deps: U-001, U-005 - test: *Place player at Main & Hastings, verify zone-specific crowd spawns (vendors, dealers) and merchant blanket boundaries enforce.*

U-027 [GEOGRAPHY] **Zone boundary collision layers** - files: `client/map.js`, `data/collision.bin` - deps: U-006, U-026 - test: *Drag player into alley from Hastings Main—verify collision blocks movement unless in "blanket" zone.*

U-028 [POPULATION] **NPC identity templates for corner zones** - files: `client/npc.js`, `data/npc-templates.json` - deps: U-026, U-027 - test: *Spawn 3 dealers at Carnegie SW corner—verify unique names, routines (e.g., "smoke vendor"), and no overlap with Native Block NPCs.*

U-029 [ECONOMY] **Merchandise blanket inventory system** - files: `client/systems/economy.js`, `data/merch.json` - deps: U-026, U-028 - test: *Buy a "dime bag" from Hastings Main vendor—verify inventory deductions, cash changes, and no cross-zone merch transfer.*

U-030 [INTERACTION] **Dialogue triggers for zone-specific NPCs** - files: `client/systems/dialogue.js`, `data/dialogue-corners.json` - deps: U-026, U-029 - test: *Talk to a dealer at Carnegie NW—verify unique dialogue options (e.g., "Trade", "Bargain") and no generic responses.*

---
U-031 [WORLD SIMULATION] **NPC routine scheduler for corner zones** - files: `client/npc.js`, `client/systems/day.js` - deps: U-005, U-028 - test: *Wait 12 in-game hours—verify vendors rotate shifts, dealers move between alleys, and Native Block NPCs avoid Main Street.*

U-032 [GEOGRAPHY] **Dynamic crowd density zones** - files: `client/map.js`, `data/corners.json` - deps: U-006, U-026 - test: *Stand at Hastings Main at 3 AM—verify crowd density drops to 0; at 2 PM, verify 5+ NPCs spawn in merchant blanket.*

U-033 [POPULATION] **Routine-based NPC movement paths** - files: `client/npc.js`, `data/paths-corners.json` - deps: U-028, U-031 - test: *Follow a dealer’s path from Carnegie SW to alley—verify waypoints, collision avoidance, and no teleportation.*

U-034 [ECONOMY] **Merchandise quality/price tiers per zone** - files: `client/systems/economy.js`, `data/merch.json` - deps: U-029, U-032 - test: *Buy from Native Block vendor—verify higher-tier merch (e.g., "medicine") costs 2x more than alley dimes.*

U-035 [INTERACTION] **Zone-exclusive dialogue flags** - files: `client/systems/dialogue.js`, `data/dialogue-corners.json` - deps: U-029, U-033 - test: *Talk to a bench dealer at Carnegie SW—verify "OWL Drugs" pharmacy reference unlocks in dialogue if player visits 26 m away.*

---
U-036 [TRANSPORT] **Ride availability per zone** - files: `client/systems/transport.js`, `data/rides.json` - deps: U-010, U-026 - test: *Request a scooter at Main & Hastings—verify only "alley-only" rides spawn; e-wheelchair unavailable in Native Block.*

U-037 [GEOGRAPHY] **Zone-restricted ride spawn points** - files: `client/map.js`, `data/ride-spots.json` - deps: U-006, U-036 - test: *Spawn a BMX at Carnegie NW—verify it only appears near alleys, not Main Street.*

U-038 [POPULATION] **NPC ride preferences by zone** - files: `client/npc.js`, `data/npc-templates.json` - deps: U-028, U-036 - test: *Vendor at Hastings Main uses scooter; Native Block NPCs avoid rides entirely.*

U-039 [ECONOMY] **Zone-specific ride pricing** - files: `client/systems/economy.js`, `data/rides.json` - deps: U-029, U-037 - test: *Rent a wheelchair at Carnegie SW—verify 30% discount vs. Main Street rates.*

U-040 [INTERACTION] **Ride theft/damage system for zones** - files: `client/systems/transport.js`, `data/ride-damage.json` - deps: U-036, U-038 - test: *Steal a scooter from alley—verify it respawns at 3 AM, but with "scratched" cosmetic damage.*
```