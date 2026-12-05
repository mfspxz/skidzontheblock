extends Node2D

const MissionScript = preload("res://scripts/missions/mission.gd")
const DATA_PATH := "res://data/missions/chains_a.json"

@export var mission_id := "fairy_phone"

var _mission = MissionScript.new()
var _definition: Dictionary = {}
var _loaded := false
var _target: Area2D

class MissionTarget:
	extends Area2D

	var controller: Node2D

	func _ready() -> void:
		add_to_group("interactable")
		add_to_group("mission_target")
		collision_layer = 16
		collision_mask = 0
		monitoring = false
		var collision := CollisionShape2D.new()
		var shape := CircleShape2D.new()
		shape.radius = 24.0
		collision.shape = shape
		add_child(collision)

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(actor) and global_position.distance_to(actor.global_position) <= 72.0

	func interact(actor: Node) -> void:
		if is_instance_valid(controller):
			controller.use_mission(actor)

	func interaction_prompt() -> String:
		return controller.interaction_prompt() if is_instance_valid(controller) else ""

	func _draw() -> void:
		var phone: bool = is_instance_valid(controller) and controller.mission_id == "fairy_phone"
		var ink := Color("171426")
		var accent := Color("f5e84a") if phone else Color("e927a9")
		draw_rect(Rect2(-18, -11, 36, 25), Color(0.03, 0.02, 0.05, 0.35))
		if phone:
			draw_rect(Rect2(-8, -17, 16, 28), ink)
			draw_rect(Rect2(-8, -17, 16, 28), accent, false, 2.0)
			draw_rect(Rect2(-4, -12, 8, 10), Color("28d6dc"))
			draw_rect(Rect2(-1, 3, 2, 2), accent)
			draw_line(Vector2(-13, -13), Vector2(-17, -9), accent, 2.0)
			draw_line(Vector2(13, -13), Vector2(17, -9), accent, 2.0)
		else:
			draw_rect(Rect2(-19, -17, 38, 28), ink)
			draw_rect(Rect2(-19, -17, 38, 28), accent, false, 2.0)
			draw_rect(Rect2(-15, -12, 30, 10), Color("35145d"))
			draw_string(ThemeDB.fallback_font, Vector2(-5, -3), "W", HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("f5e84a"))
			draw_rect(Rect2(-11, 3, 22, 4), accent)
		var title: String = controller.mission_title() if is_instance_valid(controller) else "MISSION"
		draw_string(ThemeDB.fallback_font, Vector2(-58, -25), title, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color("e8dfca"))

func _ready() -> void:
	_ensure_loaded()
	_target = MissionTarget.new()
	_target.controller = self
	add_child(_target)
	if not Events.run_reset.is_connected(_on_run_reset):
		Events.run_reset.connect(_on_run_reset)

func start() -> bool:
	_ensure_loaded()
	if not _mission.start():
		return false
	Events.notification_requested.emit(str(_definition.get("briefing", mission_title())), "mission")
	return true

func advance(objective_id: String, context: Dictionary = {}) -> bool:
	_ensure_loaded()
	if objective_id != current_objective_id():
		return false
	var objective := _objective(objective_id)
	if objective.is_empty() or not _mission.advance(objective_id, context):
		return false
	Events.notification_requested.emit(str(objective.get("complete_text", "Objective complete.")), "mission")
	_say(objective.get("dialogue", []))
	Events.audio_requested.emit("phone" if mission_id == "fairy_phone" else "notification")
	return true

func complete() -> bool:
	_ensure_loaded()
	if not _mission.complete():
		return false
	Events.notification_requested.emit(str(_definition.get("completion_text", "Mission complete.")), "cash")
	return true

func get_snapshot() -> Dictionary:
	_ensure_loaded()
	return _mission.get_snapshot()

func reset_mission() -> void:
	_ensure_loaded()
	_mission.reset_mission()

func use_mission(_actor: Node = null) -> bool:
	_ensure_loaded()
	if _mission.state == MissionScript.STATE_COMPLETED:
		Events.notification_requested.emit(str(_definition.get("after_text", "Already handled.")), "mission")
		return false
	if _mission.state == MissionScript.STATE_READY and not start():
		return false
	if not advance(current_objective_id()):
		return false
	if _mission.current_objective_index == _mission.objectives.size():
		return complete()
	return true

func interaction_prompt() -> String:
	_ensure_loaded()
	if _mission.state == MissionScript.STATE_READY:
		return "E  Start %s" % mission_title()
	if _mission.state == MissionScript.STATE_COMPLETED:
		return "%s complete" % mission_title()
	var objective := _objective(current_objective_id())
	if not objective.is_empty():
		return "E  %s" % str(objective.get("prompt", "Continue"))
	return "E  Continue mission"

func current_objective_id() -> String:
	_ensure_loaded()
	var index: int = _mission.current_objective_index
	if index < 0 or index >= _mission.objectives.size():
		return ""
	return str(_mission.objectives[index].get("id", ""))

func mission_title() -> String:
	_ensure_loaded()
	return _mission.title if not _mission.title.is_empty() else mission_id.replace("_", " ").to_upper()

func select_mission(next_mission_id: String) -> bool:
	if next_mission_id == mission_id and _loaded:
		return _mission.is_valid()
	mission_id = next_mission_id
	_loaded = false
	_ensure_loaded()
	return _mission.is_valid()

func get_target() -> Area2D:
	return _target

func _ensure_loaded() -> void:
	if _loaded:
		return
	_loaded = true
	_definition = {}
	if not FileAccess.file_exists(DATA_PATH):
		push_error("Missing mission data: " + DATA_PATH)
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
	if not parsed is Dictionary or not parsed.get("missions", null) is Array:
		push_error("Invalid mission catalog: " + DATA_PATH)
		return
	for candidate: Variant in parsed["missions"]:
		if candidate is Dictionary and str(candidate.get("id", "")) == mission_id:
			_definition = candidate.duplicate(true)
			break
	if not _definition.is_empty():
		var reward: Dictionary = _definition.get("reward", {})
		if reward.has("cash"):
			reward["cash"] = int(reward["cash"])
		var relationships: Dictionary = reward.get("relationships", {})
		for npc_id: Variant in relationships:
			relationships[npc_id] = int(relationships[npc_id])
	if _definition.is_empty() or not _mission.configure(_definition):
		push_error("Invalid mission definition: " + mission_id)
		_definition = {}

func _objective(objective_id: String) -> Dictionary:
	for objective: Dictionary in _mission.objectives:
		if str(objective.get("id", "")) == objective_id:
			return objective
	return {}

func _say(lines: Variant) -> void:
	if lines is Array and not lines.is_empty():
		Events.dialogue_requested.emit(str(_definition.get("speaker_id", mission_id)), lines.duplicate(true))

func _on_run_reset() -> void:
	if _loaded and not _definition.is_empty():
		_mission.configure(_definition)
