extends Node

signal discovery_found(discovery_id: String, item_id: String)
signal slip_started(puddle_id: String, damage: int)
signal recovered(puddle_id: String)

const DATA_PATH := "res://data/features/discoveries.json"
const FLAG_PREFIX := "digging_found_"
const FALLBACK_DATA := {
	"discoveries": [
		{"id": "mixtape", "name": "LOOSE SOIL", "position": [420, 360], "item_id": "mossy_mixtape", "item_name": "Mossy Mixtape", "story": "Side B is just rain and somebody laughing."}
	],
	"puddles": [
		{"id": "curb_puddle", "position": [620, 430], "radius": 23, "damage": 8}
	]
}

var main: Node
var world_root: Node2D
var spots: Array = []
var puddles: Array = []
var is_slipped := false
var slip_elapsed := 0.0
var recovery_seconds := 1.1
var interaction_range := 68.0

var _initialized := false
var _hazard_armed := true
var _slipped_actor: Node2D
var _active_puddle: Node2D
var _data: Dictionary = FALLBACK_DATA.duplicate(true)

func _ready() -> void:
	set_physics_process(_initialized)

func setup(main_node) -> void:
	if _initialized or not main_node is Node:
		return
	main = main_node
	_load_data()
	world_root = Node2D.new()
	world_root.name = "DiggingHazards"
	var parent: Node = main.get("world")
	if not is_instance_valid(parent):
		parent = main
	parent.add_child(world_root)
	for definition: Variant in _data.get("discoveries", []):
		if not definition is Dictionary:
			continue
		var discovery_id := str(definition.get("id", "")).strip_edges()
		var item_id := str(definition.get("item_id", "")).strip_edges()
		if discovery_id.is_empty() or item_id.is_empty():
			continue
		var spot := DiggingSpot.new()
		spot.name = "DiggingSpot_" + discovery_id
		spot.feature = self
		spot.definition = definition.duplicate(true)
		world_root.add_child(spot)
		spot.position = _vector(definition.get("position", [0, 0]))
		spots.append(spot)
	for definition: Variant in _data.get("puddles", []):
		if not definition is Dictionary:
			continue
		var puddle := Puddle.new()
		puddle.name = "Puddle_" + str(definition.get("id", puddles.size()))
		puddle.feature = self
		puddle.puddle_id = str(definition.get("id", "puddle_%d" % puddles.size()))
		puddle.radius = clampf(float(definition.get("radius", 23.0)), 12.0, 48.0)
		puddle.damage = clampi(int(definition.get("damage", 8)), 1, 25)
		world_root.add_child(puddle)
		puddle.position = _vector(definition.get("position", [0, 0]))
		puddles.append(puddle)
	_initialized = true
	set_physics_process(true)
	var events := get_node_or_null("/root/Events")
	if events != null and events.has_signal("player_respawned"):
		events.connect("player_respawned", _on_player_respawned)

func _physics_process(delta: float) -> void:
	tick(delta)

func tick(delta: float) -> void:
	if not _initialized:
		return
	var player := _player()
	if not is_instance_valid(player):
		return
	if is_slipped:
		if not is_instance_valid(_slipped_actor) or GameState.health <= 0:
			_clear_slip(false)
			return
		slip_elapsed += maxf(0.0, delta)
		if slip_elapsed >= recovery_seconds:
			recover()
		return
	if not bool(player.get("controls_enabled")):
		return
	if not _hazard_armed:
		if not _inside_puddle(player.global_position):
			_hazard_armed = true
		return
	for puddle: Puddle in puddles:
		if player.global_position.distance_to(puddle.global_position) <= puddle.radius:
			_slip(player, puddle)
			break

func can_dig(actor: Node, spot: Node2D) -> bool:
	return _initialized and is_instance_valid(actor) and actor is Node2D and is_instance_valid(spot) and actor.global_position.distance_to(spot.global_position) <= interaction_range and not is_discovered(spot.discovery_id())

func dig(actor: Node, spot: Node2D) -> bool:
	if not can_dig(actor, spot):
		return false
	var definition: Dictionary = spot.definition
	var discovery_id: String = spot.discovery_id()
	var item_id := str(definition.get("item_id", ""))
	if not GameState.add_item(item_id, 1):
		_notify("Your pockets are full. Make room before digging here.", "warning")
		return false
	GameState.set_flag(FLAG_PREFIX + discovery_id)
	var item_name := str(definition.get("item_name", item_id.replace("_", " ")))
	var story := str(definition.get("story", "A very specific piece of neighbourhood history."))
	_notify("FOUND: %s. %s" % [item_name, story], "good")
	_emit_audio("discovery")
	discovery_found.emit(discovery_id, item_id)
	spot.queue_redraw()
	return true

func is_discovered(discovery_id: String) -> bool:
	return GameState.has_flag(FLAG_PREFIX + discovery_id)

func can_recover(actor: Node, puddle: Node2D = null) -> bool:
	if not is_slipped or not is_instance_valid(actor) or actor != _slipped_actor:
		return false
	return puddle == null or puddle == _active_puddle

func recover(actor: Node = null) -> bool:
	if not is_slipped or (is_instance_valid(actor) and actor != _slipped_actor):
		return false
	var puddle_id: String = _active_puddle.puddle_id if is_instance_valid(_active_puddle) else "puddle"
	_clear_slip(GameState.health > 0)
	_notify("Back on your feet. Dignity mostly recovered.", "good")
	recovered.emit(puddle_id)
	return true

func _slip(player: Node2D, puddle: Puddle) -> void:
	_slipped_actor = player
	_active_puddle = puddle
	is_slipped = true
	slip_elapsed = 0.0
	_hazard_armed = false
	player.set("controls_enabled", false)
	if player is CharacterBody2D:
		player.velocity = Vector2.ZERO
	GameState.damage(puddle.damage, "puddle")
	_notify("SPLASH! Press E to scramble out of the puddle.", "warning")
	_emit_audio("puddle_slip")
	slip_started.emit(puddle.puddle_id, puddle.damage)

func _clear_slip(restore_controls: bool) -> void:
	if restore_controls and is_instance_valid(_slipped_actor):
		_slipped_actor.set("controls_enabled", true)
	is_slipped = false
	slip_elapsed = 0.0
	_slipped_actor = null
	_active_puddle = null

func _inside_puddle(at: Vector2) -> bool:
	for puddle: Puddle in puddles:
		if at.distance_to(puddle.global_position) <= puddle.radius + 5.0:
			return true
	return false

func _player() -> Node2D:
	if is_instance_valid(main):
		var candidate: Variant = main.get("player")
		if candidate is Node2D and is_instance_valid(candidate):
			return candidate
	if is_inside_tree():
		return get_tree().get_first_node_in_group("player") as Node2D
	return null

func _on_player_respawned(_at: Vector2) -> void:
	if is_slipped:
		_clear_slip(false)
	_hazard_armed = false

func _load_data() -> void:
	if not FileAccess.file_exists(DATA_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
	if parsed is Dictionary and parsed.get("discoveries") is Array and parsed.get("puddles") is Array:
		_data = parsed.duplicate(true)

func _notify(text: String, tone: String) -> void:
	var events := get_node_or_null("/root/Events")
	if events != null and events.has_signal("notification_requested"):
		events.emit_signal("notification_requested", text, tone)

func _emit_audio(cue: String) -> void:
	var events := get_node_or_null("/root/Events")
	if events != null and events.has_signal("audio_requested"):
		events.emit_signal("audio_requested", cue)

func _exit_tree() -> void:
	_clear_slip(false)
	if is_instance_valid(world_root) and world_root.get_parent() != self:
		world_root.queue_free()

static func _vector(value: Variant) -> Vector2:
	if value is Array and value.size() >= 2:
		return Vector2(float(value[0]), float(value[1]))
	return Vector2.ZERO

class DiggingSpot extends Area2D:
	var feature: Node
	var definition: Dictionary = {}

	func _ready() -> void:
		add_to_group("interactable")
		add_to_group("digging_spot")
		collision_layer = 16
		collision_mask = 0
		monitoring = false
		var collision := CollisionShape2D.new()
		var shape := CircleShape2D.new()
		shape.radius = 19.0
		collision.shape = shape
		add_child(collision)

	func discovery_id() -> String:
		return str(definition.get("id", "discovery"))

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(feature) and feature.can_dig(actor, self)

	func interact(actor: Node) -> void:
		if is_instance_valid(feature):
			feature.dig(actor, self)

	func interaction_prompt() -> String:
		return "E  Dig: " + str(definition.get("name", "LOOSE SOIL"))

	func _draw() -> void:
		var claimed: bool = is_instance_valid(feature) and feature.is_discovered(discovery_id)
		var soil := Color("29242b") if claimed else Color("79543b")
		draw_rect(Rect2(-16, -7, 32, 15), Color(0.03, 0.02, 0.05, 0.35))
		draw_rect(Rect2(-14, -8, 28, 13), soil)
		draw_rect(Rect2(-10, -11, 18, 4), soil.lightened(0.15))
		draw_rect(Rect2(-7, -4, 14, 3), Color("171426"))
		if not claimed:
			draw_rect(Rect2(10, -18, 3, 20), Color("d9a066"))
			draw_rect(Rect2(7, -20, 9, 5), Color("b8c5c9"))
			var label := str(definition.get("name", "LOOSE SOIL")).to_upper()
			var width := ThemeDB.fallback_font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, 9).x
			draw_string(ThemeDB.fallback_font, Vector2(-width * 0.5, -25), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color("f5e84a"))

class Puddle extends Area2D:
	var feature: Node
	var puddle_id := "puddle"
	var radius := 23.0
	var damage := 8

	func _ready() -> void:
		add_to_group("interactable")
		add_to_group("puddle_hazard")
		collision_layer = 32
		collision_mask = 0
		monitoring = false
		var collision := CollisionShape2D.new()
		var shape := CircleShape2D.new()
		shape.radius = radius
		collision.shape = shape
		add_child(collision)

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(feature) and feature.can_recover(actor, self)

	func interact(actor: Node) -> void:
		if is_instance_valid(feature):
			feature.recover(actor)

	func interaction_prompt() -> String:
		return "E  Scramble out of the puddle"

	func _draw() -> void:
		var active: bool = is_instance_valid(feature) and feature.is_slipped and feature._active_puddle == self
		var water := Color("28d6dc") if active else Color("287c91")
		draw_rect(Rect2(-radius, -radius * 0.38, radius * 2.0, radius * 0.76), Color(0.04, 0.08, 0.13, 0.65))
		draw_rect(Rect2(-radius + 4, -radius * 0.55, radius * 1.5, radius * 1.1), water.darkened(0.25))
		draw_rect(Rect2(-radius * 0.45, -radius * 0.35, radius * 0.85, 3), water.lightened(0.35))
		draw_rect(Rect2(radius * 0.35, 2, radius * 0.35, 2), water)
		if active:
			draw_arc(Vector2.ZERO, radius + 4.0, 0, TAU, 24, Color("f5e84a"), 2.0, true)
