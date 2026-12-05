extends Node

var config: Dictionary = {}
var _main: Node
var _layer: CanvasLayer
var _art: Control
var _phase := ""
var _elapsed := 0.0
var _source := ""
var _penalty := 0

class RespawnArt:
	extends Control

	var phase := ""
	var elapsed := 0.0
	var source := ""
	var penalty := 0
	var duration := 2.4
	var palette: Dictionary = {}

	func _draw() -> void:
		if phase.is_empty():
			return
		var center := size * 0.5
		var death := phase == "died"
		var ink := Color(str(palette.get("ink", "#171329")))
		var hot := Color(str(palette.get("death", "#ff477e"))) if death else Color(str(palette.get("respawn", "#28d6dc")))
		var paper := Color(str(palette.get("paper", "#fff3cc")))
		var intro := clampf(elapsed / 0.12, 0.0, 1.0)
		var fade := clampf((duration - elapsed) / 0.35, 0.0, 1.0) if not death else 1.0
		var alpha := intro * fade
		if alpha <= 0.0:
			return
		draw_rect(Rect2(Vector2.ZERO, size), Color(hot, 0.12 * alpha * (1.0 + sin(elapsed * 25.0))))
		var pulse := 1.0 + sin(elapsed * 18.0) * 0.035
		var points := PackedVector2Array()
		for i in range(24):
			var angle := TAU * float(i) / 24.0
			var radius := (118.0 if i % 2 == 0 else 88.0) * pulse * intro
			points.append(center + Vector2(cos(angle), sin(angle)) * radius)
		draw_colored_polygon(points, Color(ink, 0.96 * alpha))
		var inner := PackedVector2Array()
		for i in range(24):
			var angle := TAU * float(i) / 24.0
			var radius := (108.0 if i % 2 == 0 else 80.0) * pulse * intro
			inner.append(center + Vector2(cos(angle), sin(angle)) * radius)
		draw_colored_polygon(inner, Color(hot, alpha))
		for i in range(12):
			var angle := TAU * float(i) / 12.0 + 0.12
			var direction := Vector2(cos(angle), sin(angle))
			draw_line(center + direction * 132.0, center + direction * (148.0 + 8.0 * sin(elapsed * 12.0 + i)), Color(paper, alpha), 4.0, true)
		var font := ThemeDB.fallback_font
		var title := "WIPED OUT!" if death else "BACK ON THE BLOCK!"
		var title_size := 34 if death else 24
		var title_width := font.get_string_size(title, HORIZONTAL_ALIGNMENT_LEFT, -1, title_size).x
		draw_string(font, center + Vector2(-title_width * 0.5 + 3.0, 3.0), title, HORIZONTAL_ALIGNMENT_LEFT, -1, title_size, Color(ink, alpha))
		draw_string(font, center + Vector2(-title_width * 0.5, -3.0), title, HORIZONTAL_ALIGNMENT_LEFT, -1, title_size, Color(paper, alpha))
		var subtitle := _subtitle()
		var sub_width := font.get_string_size(subtitle, HORIZONTAL_ALIGNMENT_LEFT, -1, 14).x
		var box := Rect2(center + Vector2(-sub_width * 0.5 - 12.0, 74.0), Vector2(sub_width + 24.0, 34.0))
		draw_rect(box, Color(ink, 0.94 * alpha))
		draw_rect(box, Color(paper, alpha), false, 3.0)
		draw_string(font, box.position + Vector2(12.0, 22.0), subtitle, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(paper, alpha))

	func _subtitle() -> String:
		if phase == "died":
			var cause := source.strip_edges()
			return "The sidewalk wins again." if cause.is_empty() else ("Cause: " + cause).left(64)
		if penalty > 0:
			return "Hospital hustle: -$%d  |  Health restored" % penalty
		return "Health restored  |  No cash lost. Dignity: pending."

func setup(main) -> void:
	if is_instance_valid(_layer):
		return
	_main = main
	_load_config()
	_layer = CanvasLayer.new()
	_layer.name = "RespawnEffects"
	_layer.layer = 80
	add_child(_layer)
	_art = RespawnArt.new()
	_art.name = "CartoonRespawn"
	_art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_art.palette = config.get("colors", {})
	_layer.add_child(_art)
	_art.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	call_deferred("_connect_events")

func _connect_events() -> void:
	var events := get_node_or_null("/root/Events")
	if events == null:
		return
	_connect(events, "player_died", _on_player_died)
	_connect(events, "player_respawned", _on_player_respawned)
	_connect(events, "cash_changed", _on_cash_changed)

func _connect(events: Node, signal_name: StringName, callback: Callable) -> void:
	if events.has_signal(signal_name) and not events.is_connected(signal_name, callback):
		events.connect(signal_name, callback)

func _load_config() -> void:
	config = {"death_seconds": 0.85, "respawn_seconds": 2.4}
	var path := "res://data/integration/respawn.json"
	if not FileAccess.file_exists(path):
		return
	var parsed = JSON.parse_string(FileAccess.get_file_as_string(path))
	if parsed is Dictionary:
		config.merge(parsed, true)

func _on_player_died(source: String) -> void:
	_source = source
	_penalty = 0
	_show("died")

func _on_player_respawned(_position: Vector2) -> void:
	_show("respawned")

func _on_cash_changed(_balance: int, delta: int, reason: String) -> void:
	if _phase == "died" and reason == "respawn":
		_penalty = maxi(0, -delta)
		if is_instance_valid(_art):
			_art.penalty = _penalty

func _show(phase: String) -> void:
	if not is_instance_valid(_art):
		return
	_phase = phase
	_elapsed = 0.0
	_art.phase = phase
	_art.duration = float(config.get("death_seconds", 0.85)) if phase == "died" else float(config.get("respawn_seconds", 2.4))
	_art.elapsed = 0.0
	_art.source = _source
	_art.penalty = _penalty
	_art.visible = true
	_art.queue_redraw()

func _process(delta: float) -> void:
	if _phase.is_empty() or not is_instance_valid(_art):
		return
	_elapsed += delta
	_art.elapsed = _elapsed
	_art.queue_redraw()
	var limit := float(config.get("death_seconds", 0.85)) if _phase == "died" else float(config.get("respawn_seconds", 2.4))
	if _elapsed >= maxf(0.2, limit):
		_phase = ""
		_art.phase = ""
		_art.visible = false
