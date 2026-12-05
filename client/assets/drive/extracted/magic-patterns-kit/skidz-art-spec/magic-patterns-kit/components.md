# SkidZ / Cute City — Magic Patterns component & variant table

Transcribed from `SKIDZ-DESIGN-SYSTEM.md` §7.4. Build in this order, binding only
the token names in `tokens.json`. Geometry and effect CSS values are pasted
verbatim from the design system §3/§4 — never paraphrased into "a glow effect."

| # | Design-system source | Magic Patterns component | Variants / states |
|---|---|---|---|
| 1 | §5.1 Game Shell & CRT Frame | `SkidzShell` | motion: default / reduced |
| 2 | §5.2 Menu Screen | `SkidzMenuScreen` | — |
| 3 | §5.3 Menu Button | `SkidzMenuButton` | state: default / hover / focus |
| 4 | §5.4 Canvas Panel & Menu | `SkidzPanel` | line: default / selected |
| 5 | §5.5 HUD Stat Bar | `SkidzStatBar` | state: good / warn / bad |
| 6 | §5.6 Zone Plate | `SkidzZonePlate` | feed: live / standing |
| 7 | §5.7 Minimap | `SkidzMinimap` | fixed 264×172 frame |
| 8 | §5.8 Prompt Sticker | `SkidzPrompt` | state: visible / hidden |
| 9 | §5.9 Dialogue Box | `SkidzDialogue` | — |
| 10 | §5.10 Touch Joystick | `SkidzJoystick` | — |
| 11 | §5.11 Touch Action Buttons | `SkidzTouchButton` | variant: default / primary / sprint |
| 12 | §5.12 Pickup Glow | `SkidzPickupGlow` | fixed 64×64 |
| 13 | §5.13 Sprayable Marker | `SkidzSprayableMarker` | fixed 160×160 |
| 14 | §5.14 Figma Master Set (14 assets) | imported as assets, not components | per FIGMA-PASS export table |
| 15 | §5.15 Odin C2 Chrome | `OdinPanel`, `OdinLayerRow` | layer dot colour per the Odin kit layer table |

First generation targets against this system (design system §7.5 step 4):
1. The composition dashboard (workflow surface).
2. The Odin C2 menus.

— Muse, 2026-12-05
