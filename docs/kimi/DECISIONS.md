# Decisions

## Godot migration

- Preserve the recovered browser source and benchmark assets unchanged except for documentation labels that distinguish legacy contracts and art direction.
- Build the new game in `godot/` with a strict orthogonal top-down camera, 480x270 pixel viewport, nearest-neighbor filtering, and original production assets.
- Keep `project.godot`, the main scene, autoloads, and exports under main integration ownership.
- Run gameplay tests inside the normal main scene and autoload lifecycle rather than a custom SceneTree main loop.
- Keep transit offline-first and explicitly label simulated data. Do not claim live GTFS-Realtime or Windows export without actual evidence.
