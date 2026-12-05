```
U-051 [TRANSPORT] **Traffic fleet registry** - files: `data/vehicles/traffic.json`, `assets/vehicles/` - deps: U-001, U-045 - test: Spawn 5 distinct cab types (yellow/orange/black) at Main & Hastings and verify collision avoidance with pedestrians.

U-052 [TRANSPORT] **Vehicle behavior scripts** - files: `systems/vehicles/traffic.js`, `systems/vehicles/behaviors/` - deps: U-051, U-030 - test: Drive a Cybertruck from Hastings to Pender while avoiding parked scooters and pedestrians.

U-053 [TRANSPORT] **Service vehicle logic** - files: `systems/vehicles/service.js` - deps: U-051, U-030 - test: Dispatch a cop patrol (padiwagon) from Hastings to Carnegie SW and confirm chase behavior triggers on player evasion.

U-054 [TRANSPORT] **Transit integration stub** - files: `systems/transit/gtfs-rt.js`, `data/transit/` - deps: U-051, U-045 - test: Load GTFS-RT data and render a SkyTrain arrival at Main St station with real-time updates.

U-055 [TRANSPORT] **Spray-paint surface registry** - files: `data/surfaces/spray.json`, `systems/spray.js` - deps: U-001, U-045 - test: Draw a graffiti stroke on a registered alley surface and verify collision detection blocks invalid placements.
```