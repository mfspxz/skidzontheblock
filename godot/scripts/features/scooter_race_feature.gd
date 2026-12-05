extends Node

const DATA_PATH := "res://data/features/race.json"
const FALLBACK_DATA := {
	"title": "SCOOTER SCRAMBLE",
	"start": [480, 360],
	"max_speed": 175.0,
	"acceleration": 620.0,
	"brake_speed": 1100.0,
	"checkpoint_radius": 30.0,
	"checkpoints": [
		{"label": "COMMERCIAL", "position": [760, 360]},
		{"label": "BROADWAY", "position": [760, 800]},
		{"label": "CLARK FINISH", "position": [272, 800]}
	]
}

enum RaceState { READY, RACING, FINISHED }

var _main: Node
var _player: Node2D
var _scooter: Scooter
var _status: Label
var _checkpoints: Array[Checkpoint] = []
var _data: Dictionary = FALLBACK_DATA.duplicate(true)
var _state := RaceState.READY
var _elapsed := 0.0
var _best_time := 0.0
var _next_checkpoint := 0
var _previous_controls := true
var _previous_visibility := true

func setup(main) -> void:
	if is_instance_valid(_scooter):
		return
	_main = main as Node
	_load_data()
	_player = _find_player()
	_build_scooter()
	_build_checkpoints()
	_build_hud()
	_update_hud()
	set_physics_process(true)

func restart_race() -> void:
	if not is_instance_valid(_scooter):
		return
	_scooter.position = _vector(_data.get("start", [480, 360]))
	_scooter.velocity = Vector2.ZERO
	_scooter.rotation = 0.0
	_elapsed = 0.0
	_next_checkpoint = 0
	_state = RaceState.RACING if is_instance_valid(_player) else RaceState.READY
	_refresh_checkpoints()
	_update_hud()

func start_race(actor: Node) -> void:
	if _state != RaceState.READY or not is_instance_valid(_scooter):
		return
	if actor is Node2D:
		_player = actor as Node2D
	if not is_instance_valid(_player):
		return
	_previous_controls = bool(_player.get("controls_enabled")) if _has_property(_player, "controls_enabled") else true
	_previous_visibility = _player.visible
	if _has_property(_player, "controls_enabled"):
		_player.set("controls_enabled", false)
	_player.visible = false
	restart_race()
	_notify("Scooter Scramble started! Follow the numbered gates.")

func _load_data() -> void:
	if not FileAccess.file_exists(DATA_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
	if parsed is Dictionary and parsed.get("checkpoints", []) is Array and parsed.get("checkpoints", []).size() >= 3:
		_data = (parsed as Dictionary).duplicate(true)

func _find_player() -> Node2D:
	if is_instance_valid(_main):
		var candidate: Variant = _main.get("player")
		if candidate is Node2D:
			return candidate as Node2D
	var players := get_tree().get_nodes_in_group("player")
	return players[0] as Node2D if not players.is_empty() and players[0] is Node2D else null

func _build_scooter() -> void:
	_scooter = Scooter.new()
	_scooter.name = "MobilityScooter"
	_scooter.race = self
	_scooter.position = _vector(_data.get("start", [480, 360]))
	add_child(_scooter)

func _build_checkpoints() -> void:
	var definitions: Array = _data.get("checkpoints", [])
	var radius := float(_data.get("checkpoint_radius", 30.0))
	for index in mini(definitions.size(), 3):
		var definition: Dictionary = definitions[index]
		var checkpoint := Checkpoint.new()
		checkpoint.name = "Checkpoint%d" % (index + 1)
		checkpoint.position = _vector(definition.get("position", [0, 0]))
		checkpoint.number = index + 1
		checkpoint.caption = str(definition.get("label", "CHECKPOINT"))
		checkpoint.radius = radius
		add_child(checkpoint)
		_checkpoints.append(checkpoint)
	_refresh_checkpoints()

func _build_hud() -> void:
	var layer := CanvasLayer.new()
	layer.name = "ScooterRaceHUD"
	layer.layer = 12
	add_child(layer)
	var panel := PanelContainer.new()
	panel.position = Vector2(8, 211)
	panel.size = Vector2(464, 51)
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.035, 0.025, 0.07, 0.94)
	style.border_color = Color("28d6dc")
	style.set_border_width_all(2)
	style.content_margin_left = 6
	style.content_margin_right = 6
	style.content_margin_top = 4
	panel.add_theme_stylebox_override("panel", style)
	layer.add_child(panel)
	_status = Label.new()
	_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_status.add_theme_font_size_override("font_size", 11)
	_status.add_theme_color_override("font_color", Color("fff1cf"))
	_status.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(_status)

func _physics_process(delta: float) -> void:
	if _state != RaceState.RACING or not is_instance_valid(_scooter):
		return
	if not is_instance_valid(_player):
		_end_ride()
		return
	var direction := Vector2(
		float(Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT)) - float(Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT)),
		float(Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN)) - float(Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP))
	).limit_length(1.0)
	var speed := float(_data.get("max_speed", 175.0))
	var acceleration := float(_data.get("acceleration", 620.0))
	if Input.is_physical_key_pressed(KEY_SPACE):
		acceleration = float(_data.get("brake_speed", 1100.0))
		direction = Vector2.ZERO
	_scooter.velocity = _scooter.velocity.move_toward(direction * speed, acceleration * delta)
	_scooter.move_and_slide()
	if direction.length_squared() > 0.01:
		_scooter.rotation = direction.angle() + PI * 0.5
	_scooter.queue_redraw()
	_player.global_position = _scooter.global_position
	_elapsed += delta
	if _next_checkpoint < _checkpoints.size():
		var checkpoint := _checkpoints[_next_checkpoint]
		if _scooter.global_position.distance_to(checkpoint.global_position) <= checkpoint.radius:
			_next_checkpoint += 1
			_refresh_checkpoints()
			if _next_checkpoint >= _checkpoints.size():
				_finish_race()
			else:
				_notify("Gate %d cleared — next: %s" % [_next_checkpoint, _checkpoints[_next_checkpoint].caption])
	_update_hud()

func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	if event.physical_keycode == KEY_R and _state != RaceState.READY:
		restart_race()
		get_viewport().set_input_as_handled()
	elif (event.physical_keycode == KEY_E or event.physical_keycode == KEY_ENTER) and _state != RaceState.READY:
		_end_ride()
		get_viewport().set_input_as_handled()

func _finish_race() -> void:
	_state = RaceState.FINISHED
	_scooter.velocity = Vector2.ZERO
	if _best_time <= 0.0 or _elapsed < _best_time:
		_best_time = _elapsed
	_notify("Finish! %.2f seconds. Press R to race again." % _elapsed)
	_update_hud()

func _end_ride() -> void:
	_state = RaceState.READY
	_scooter.velocity = Vector2.ZERO
	if is_instance_valid(_player):
		_player.global_position = _scooter.global_position + Vector2(0, 30)
		_player.visible = _previous_visibility
		if _has_property(_player, "controls_enabled"):
			_player.set("controls_enabled", _previous_controls)
	_refresh_checkpoints()
	_update_hud()

func _refresh_checkpoints() -> void:
	for index in _checkpoints.size():
		_checkpoints[index].active = _state == RaceState.RACING and index == _next_checkpoint
		_checkpoints[index].cleared = index < _next_checkpoint
		_checkpoints[index].queue_redraw()

func _update_hud() -> void:
	if not is_instance_valid(_status):
		return
	var title := str(_data.get("title", "SCOOTER SCRAMBLE"))
	match _state:
		RaceState.READY:
			_status.text = "%s | E beside scooter: RIDE\nWASD / ARROWS: DRIVE | SPACE: BRAKE" % title
		RaceState.RACING:
			var target := _checkpoints[_next_checkpoint].caption if _next_checkpoint < _checkpoints.size() else "FINISH"
			_status.text = "%s | %05.2fs | GATE %d/3: %s\nSPACE: BRAKE | R: RESTART | E: STOP" % [title, _elapsed, mini(_next_checkpoint + 1, 3), target]
		RaceState.FINISHED:
			_status.text = "FINISH! %.2fs | BEST %.2fs\nR: RACE AGAIN | E / ENTER: GET OFF" % [_elapsed, _best_time]

func _notify(message: String) -> void:
	if is_instance_valid(_main):
		var hud: Variant = _main.get("hud")
		if is_instance_valid(hud) and hud.has_method("show_notification"):
			hud.show_notification(message)

func _has_property(object: Object, property_name: String) -> bool:
	for property in object.get_property_list():
		if property.name == property_name:
			return true
	return false

func _vector(value: Variant) -> Vector2:
	return Vector2(float(value[0]), float(value[1])) if value is Array and value.size() >= 2 else Vector2.ZERO

func _exit_tree() -> void:
	if is_instance_valid(_player) and _state != RaceState.READY:
		_player.visible = _previous_visibility
		if _has_property(_player, "controls_enabled"):
			_player.set("controls_enabled", _previous_controls)

class Scooter extends CharacterBody2D:
	var race: Node

	func _ready() -> void:
		name = "MobilityScooter"
		collision_layer = 8
		collision_mask = 1 | 4 | 8
		motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
		add_to_group("interactable")
		var collision := CollisionShape2D.new()
		var shape := RectangleShape2D.new()
		shape.size = Vector2(18, 24)
		collision.shape = shape
		add_child(collision)

	func can_interact(_actor: Node) -> bool:
		return is_instance_valid(race) and race._state == RaceState.READY

	func interaction_prompt() -> String:
		return "[E] RIDE MOBILITY SCOOTER — SCOOTER SCRAMBLE"

	func interact(actor: Node) -> void:
		if is_instance_valid(race):
			race.start_race(actor)

	func _draw() -> void:
		draw_rect(Rect2(-12, -12, 24, 27), Color(0.02, 0.02, 0.04, 0.35))
		draw_rect(Rect2(-12, -9, 4, 8), Color("171426"))
		draw_rect(Rect2(8, -9, 4, 8), Color("171426"))
		draw_rect(Rect2(-12, 8, 4, 8), Color("171426"))
		draw_rect(Rect2(8, 8, 4, 8), Color("171426"))
		draw_rect(Rect2(-8, -11, 16, 24), Color("e927a9"))
		draw_rect(Rect2(-6, -8, 12, 9), Color("35145d"))
		draw_rect(Rect2(-5, 2, 10, 8), Color("28d6dc"))
		draw_rect(Rect2(-10, -14, 20, 3), Color("fff1cf"))
		draw_rect(Rect2(-2, -16, 4, 6), Color("ff941f"))

class Checkpoint extends Node2D:
	var number := 1
	var caption := "CHECKPOINT"
	var radius := 30.0
	var active := false
	var cleared := false

	func _draw() -> void:
		var color := Color("ffdf38") if active else Color("28d6dc") if cleared else Color(0.6, 0.62, 0.7, 0.5)
		draw_arc(Vector2.ZERO, radius, 0, TAU, 32, color, 3.0 if active else 1.0, true)
		draw_rect(Rect2(-radius, -3, 5, 6), color)
		draw_rect(Rect2(radius - 5, -3, 5, 6), color)
		draw_string(ThemeDB.fallback_font, Vector2(-4, 5), str(number), HORIZONTAL_ALIGNMENT_LEFT, -1, 14, color)
		draw_string(ThemeDB.fallback_font, Vector2(-radius, -radius - 6), caption, HORIZONTAL_ALIGNMENT_LEFT, -1, 10, color)
