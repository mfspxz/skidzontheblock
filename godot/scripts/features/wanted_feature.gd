extends Node

signal suspicion_changed(value: float)
signal attack_performed(target: Node2D)
signal rival_responded(amount: int)

const DATA_PATH := "res://data/features/wanted.json"
const DEFAULT_RULES := {
	"attack_cooldown_seconds": 0.48,
	"attack_range": 62.0,
	"attack_arc_dot": 0.15,
	"attack_suspicion": 18.0,
	"hit_suspicion": 12.0,
	"knockback_pixels": 14.0,
	"suspicion_max": 100.0,
	"decay_delay_seconds": 3.0,
	"decay_per_second": 7.0,
	"response_threshold": 25.0,
	"response_delay_seconds": 0.85,
	"response_interval_seconds": 2.6,
	"response_range": 180.0,
	"response_damage": 7,
	"relationship_penalty": 2,
}

@export var data_path := DATA_PATH

var rules: Dictionary = DEFAULT_RULES.duplicate(true)
var suspicion := 0.0
var cooldown_remaining := 0.0
var response_remaining := 0.0
var last_error := ""

var _main: Node
var _player: Node2D
var _last_target: Node2D
var _decay_delay := 0.0
var _status_remaining := 0.0
var _configured := false
var _canvas: CanvasLayer
var _heat_bar: ProgressBar
var _cooldown_bar: ProgressBar
var _heat_label: Label
var _status_label: Label

class AttackBurst:
	extends Node2D

	var direction := Vector2.DOWN
	var connected := false
	var age := 0.0

	func _process(delta: float) -> void:
		age += delta
		queue_redraw()
		if age >= 0.2:
			queue_free()

	func _draw() -> void:
		var color := Color(1.0, 0.91, 0.29, 1.0 - age * 5.0) if connected else Color(0.2, 0.86, 0.86, 1.0 - age * 5.0)
		var center := direction.angle()
		draw_arc(Vector2.ZERO, 28.0, center - 0.8, center + 0.8, 8, color, 3.0, false)
		var side := direction.orthogonal()
		draw_line(direction * 12.0 - side * 7.0, direction * 31.0 + side * 7.0, color, 2.0, false)
		draw_rect(Rect2(direction * 32.0 - Vector2.ONE * 2.0, Vector2(4, 4)), color)

func setup(main) -> void:
	if _configured:
		return
	_configured = true
	_main = main as Node
	_load_rules()
	_ensure_action()
	_resolve_player()
	_build_overlay()
	if not Events.run_reset.is_connected(reset):
		Events.run_reset.connect(reset)
	if not Events.player_died.is_connected(_on_player_died):
		Events.player_died.connect(_on_player_died)
	set_process(true)
	set_process_unhandled_input(true)
	_update_overlay()

func _load_rules() -> void:
	rules = DEFAULT_RULES.duplicate(true)
	if not FileAccess.file_exists(data_path):
		last_error = "Wanted tuning missing; using defaults."
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(data_path))
	if not parsed is Dictionary:
		last_error = "Wanted tuning invalid; using defaults."
		return
	for key in DEFAULT_RULES:
		if parsed.has(key) and (parsed[key] is float or parsed[key] is int):
			rules[key] = parsed[key]

func _ensure_action() -> void:
	if not InputMap.has_action("action"):
		InputMap.add_action("action")
		var event := InputEventKey.new()
		event.physical_keycode = KEY_SPACE
		InputMap.action_add_event("action", event)

func _resolve_player() -> void:
	if is_instance_valid(_main):
		_player = _main.get("player") as Node2D
	if not is_instance_valid(_player) and is_inside_tree():
		var players := get_tree().get_nodes_in_group("player")
		if not players.is_empty():
			_player = players[0] as Node2D

func _unhandled_input(event: InputEvent) -> void:
	if not _configured or not event.is_action_pressed("action") or event.is_echo():
		return
	if attack():
		get_viewport().set_input_as_handled()

func attack() -> bool:
	if not _configured or not is_inside_tree() or get_tree().paused or cooldown_remaining > 0.0:
		return false
	_resolve_player()
	if not is_instance_valid(_player) or not bool(_player.get("controls_enabled")) or GameState.health <= 0:
		return false
	if is_instance_valid(_main):
		var hud: Variant = _main.get("hud")
		if is_instance_valid(hud) and bool(hud.get("dialogue_active")):
			return false
	cooldown_remaining = maxf(0.01, float(rules["attack_cooldown_seconds"]))
	var direction := Vector2.DOWN
	var facing: Variant = _player.get("facing_vector")
	if facing is Vector2 and facing.length_squared() > 0.01:
		direction = facing.normalized()
	var target := _nearest_target(_player.global_position, direction)
	var heat := float(rules["attack_suspicion"])
	if is_instance_valid(target):
		_last_target = target
		heat += float(rules["hit_suspicion"])
		var npc_id := str(target.get("npc_id"))
		if not npc_id.is_empty():
			GameState.change_relationship(npc_id, -int(rules["relationship_penalty"]))
		var destination: Vector2 = target.position + direction * float(rules["knockback_pixels"])
		target.create_tween().tween_property(target, "position", destination, 0.12).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		if response_remaining <= 0.0:
			response_remaining = maxf(0.05, float(rules["response_delay_seconds"]))
		_show_status("BONK! A fictional rival took that personally.", 1.5)
	else:
		_show_status("WHIFF! Somebody probably filmed that.", 1.0)
	_add_suspicion(heat)
	_spawn_burst(_player.global_position, direction, is_instance_valid(target))
	attack_performed.emit(target)
	_update_overlay()
	return true

func _nearest_target(origin: Vector2, direction: Vector2) -> Node2D:
	var nearest: Node2D
	var nearest_distance := float(rules["attack_range"])
	for candidate in get_tree().get_nodes_in_group("npc"):
		if not candidate is Node2D or candidate == _player:
			continue
		var offset: Vector2 = candidate.global_position - origin
		var distance := offset.length()
		if distance <= nearest_distance and distance > 0.01 and direction.dot(offset / distance) >= float(rules["attack_arc_dot"]):
			nearest = candidate
			nearest_distance = distance
	return nearest

func _process(delta: float) -> void:
	if not _configured:
		return
	cooldown_remaining = maxf(0.0, cooldown_remaining - delta)
	_status_remaining = maxf(0.0, _status_remaining - delta)
	_decay_delay = maxf(0.0, _decay_delay - delta)
	if _decay_delay <= 0.0 and suspicion > 0.0:
		_set_suspicion(suspicion - float(rules["decay_per_second"]) * delta)
	if response_remaining > 0.0:
		response_remaining -= delta
		if response_remaining <= 0.0:
			_rival_response()
	_update_overlay()

func _add_suspicion(amount: float) -> void:
	_decay_delay = maxf(0.0, float(rules["decay_delay_seconds"]))
	_set_suspicion(suspicion + amount)

func _set_suspicion(value: float) -> void:
	var updated := clampf(value, 0.0, maxf(1.0, float(rules["suspicion_max"])))
	if is_equal_approx(updated, suspicion):
		return
	suspicion = updated
	suspicion_changed.emit(suspicion)

func _rival_response() -> void:
	if GameState.health <= 0 or suspicion < float(rules["response_threshold"]):
		response_remaining = 0.0
		return
	if not is_instance_valid(_player):
		_resolve_player()
	if not is_instance_valid(_player) or not is_instance_valid(_last_target):
		response_remaining = 0.0
		return
	if _player.global_position.distance_to(_last_target.global_position) > float(rules["response_range"]):
		_show_status("You lost the rival. Lay low to cool off.", 1.4)
		response_remaining = 0.0
		return
	var amount := maxi(1, int(rules["response_damage"]))
	if GameState.damage(amount, "fictional rival"):
		rival_responded.emit(amount)
		_show_status("RIVAL CLAPBACK  -%d HP" % amount, 1.3)
		_spawn_burst(_player.global_position, (_last_target.global_position - _player.global_position).normalized(), true)
	response_remaining = maxf(0.1, float(rules["response_interval_seconds"]))

func _spawn_burst(at: Vector2, direction: Vector2, connected: bool) -> void:
	if not is_inside_tree():
		return
	var burst := AttackBurst.new()
	burst.direction = direction
	burst.connected = connected
	burst.z_index = 50
	add_child(burst)
	burst.global_position = at

func _build_overlay() -> void:
	if not is_inside_tree():
		return
	_canvas = CanvasLayer.new()
	_canvas.name = "WantedOverlay"
	_canvas.layer = 12
	add_child(_canvas)
	var root := Control.new()
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_canvas.add_child(root)
	var panel := ColorRect.new()
	panel.position = Vector2(8, 232)
	panel.size = Vector2(148, 30)
	panel.color = Color(0.045, 0.035, 0.075, 0.9)
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(panel)
	_heat_label = _make_label(root, Vector2(13, 233), Vector2(140, 10), "HEAT 0  |  SPACE: SWING")
	_heat_bar = _make_bar(root, Vector2(13, 244), Vector2(88, 5), Color("ff941f"))
	_cooldown_bar = _make_bar(root, Vector2(105, 244), Vector2(45, 5), Color("28d6dc"))
	_status_label = _make_label(root, Vector2(13, 251), Vector2(140, 9), "Keep it cool.")
	_heat_bar.max_value = float(rules["suspicion_max"])
	_cooldown_bar.max_value = maxf(0.01, float(rules["attack_cooldown_seconds"]))

func _make_label(parent: Control, at: Vector2, dimensions: Vector2, text: String) -> Label:
	var label := Label.new()
	label.position = at
	label.size = dimensions
	label.text = text
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	label.add_theme_font_size_override("font_size", 8)
	label.add_theme_color_override("font_color", Color("f4f0df"))
	parent.add_child(label)
	return label

func _make_bar(parent: Control, at: Vector2, dimensions: Vector2, color: Color) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.position = at
	bar.size = dimensions
	bar.show_percentage = false
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bar.add_theme_stylebox_override("background", _style(Color("251c35")))
	bar.add_theme_stylebox_override("fill", _style(color))
	parent.add_child(bar)
	return bar

func _style(color: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	return style

func _update_overlay() -> void:
	if not is_instance_valid(_heat_bar):
		return
	_heat_bar.value = suspicion
	_cooldown_bar.value = maxf(0.01, float(rules["attack_cooldown_seconds"])) - cooldown_remaining
	var state := "READY" if cooldown_remaining <= 0.0 else "WAIT"
	_heat_label.text = "HEAT %d  |  SPACE: %s" % [roundi(suspicion), state]
	if _status_remaining <= 0.0:
		_status_label.text = "Lay low: heat fading." if suspicion > 0.0 else "Keep it cool."

func _show_status(text: String, duration: float) -> void:
	if is_instance_valid(_status_label):
		_status_label.text = text
	_status_remaining = duration

func reset() -> void:
	suspicion = 0.0
	cooldown_remaining = 0.0
	response_remaining = 0.0
	_decay_delay = 0.0
	_last_target = null
	_show_status("Keep it cool.", 0.0)
	_update_overlay()

func _on_player_died(_source: String) -> void:
	reset()
