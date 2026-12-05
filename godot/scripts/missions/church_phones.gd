extends Node2D

const DATA_PATH := "res://data/missions/church_phones.json"

@export var mission_id := "church_basement"

var _catalog: Dictionary = {}
var _definition: Dictionary = {}
var _state := "not_started"
var _objective_index := 0
var _rewards_paid: Dictionary = {}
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
		var phones: bool = is_instance_valid(controller) and controller.mission_id == "five_phones_and_a_dream"
		var ink := Color("171426")
		var accent := Color("28d6dc") if phones else Color("f5e84a")
		draw_rect(Rect2(-18, -12, 36, 26), Color(0.03, 0.02, 0.05, 0.35))
		draw_rect(Rect2(-16, -16, 32, 26), ink)
		draw_rect(Rect2(-16, -16, 32, 26), accent, false, 2.0)
		if phones:
			for index in 5:
				var x := -12 + index * 5
				draw_rect(Rect2(x, -11, 4, 9), accent)
				draw_rect(Rect2(x + 1, -4, 2, 1), Color("e8dfca"))
		else:
			draw_rect(Rect2(-2, -12, 4, 17), accent)
			draw_rect(Rect2(-8, -7, 16, 4), accent)
		var title: String = controller.mission_title() if is_instance_valid(controller) else "MISSION"
		draw_string(ThemeDB.fallback_font, Vector2(-54, -24), title, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color("e8dfca"))

func _ready() -> void:
	_ensure_loaded()
	_target = MissionTarget.new()
	_target.controller = self
	add_child(_target)
	if not Events.run_reset.is_connected(_on_run_reset):
		Events.run_reset.connect(_on_run_reset)

func start() -> bool:
	_ensure_loaded()
	if _definition.is_empty() or _state != "not_started":
		return false
	_state = "active"
	GameState.set_flag(_flag("started"), true)
	Events.mission_started.emit(mission_id)
	Events.notification_requested.emit(str(_definition.get("briefing", mission_title())), "mission")
	return true

func advance(objective_id: String, _context: Dictionary = {}) -> bool:
	_ensure_loaded()
	if _state != "active" or objective_id != current_objective_id():
		return false
	var objective: Dictionary = _objectives()[_objective_index]
	var requirement: Dictionary = objective.get("requires_item", {})
	if not requirement.is_empty():
		var item_id := str(requirement.get("id", ""))
		var quantity := int(requirement.get("quantity", 0))
		if quantity <= 0 or GameState.item_count(item_id) < quantity:
			Events.notification_requested.emit("You need %d x %s." % [quantity, item_id.replace("_", " ")], "warning")
			return false
	GameState.set_flag(_objective_flag(objective_id), true)
	_apply_effects(objective.get("effects", {}))
	_objective_index += 1
	Events.mission_advanced.emit(mission_id, objective_id)
	Events.notification_requested.emit(str(objective.get("complete_text", "Objective complete.")), "mission")
	return true

func complete() -> bool:
	_ensure_loaded()
	if _state != "active" or _objective_index != _objectives().size():
		return false
	var turn_in: Dictionary = _definition.get("turn_in", {})
	if not turn_in.is_empty():
		var item_id := str(turn_in.get("id", ""))
		var quantity := int(turn_in.get("quantity", 0))
		if quantity <= 0 or not GameState.remove_item(item_id, quantity):
			Events.notification_requested.emit("The phone bundle is incomplete.", "warning")
			return false
	_state = "completed"
	GameState.set_flag(_flag("completed"), true)
	var first_completion := not GameState.has_flag(_flag("reward_paid"))
	_pay_reward_once()
	if first_completion:
		Events.mission_completed.emit(mission_id, _reward().duplicate(true))
		Events.notification_requested.emit(str(_definition.get("completion_text", "Mission complete.")), "cash")
	return true

func get_snapshot() -> Dictionary:
	_ensure_loaded()
	var objective_states: Array[Dictionary] = []
	for index in _objectives().size():
		var objective: Dictionary = _objectives()[index]
		var objective_state := "locked"
		if index < _objective_index or _state == "completed":
			objective_state = "completed"
		elif index == _objective_index and _state == "active":
			objective_state = "active"
		objective_states.append({
			"id": str(objective.get("id", "")),
			"state": objective_state,
		})
	return {
		"mission_id": mission_id,
		"state": _state,
		"current_objective": current_objective_id(),
		"objectives": objective_states,
		"rewards_paid": _rewards_paid.duplicate(true),
	}

func reset_mission() -> void:
	_ensure_loaded()
	if _definition.is_empty():
		return
	GameState.set_flag(_flag("started"), false)
	GameState.set_flag(_flag("completed"), false)
	for objective: Dictionary in _objectives():
		GameState.set_flag(_objective_flag(str(objective.get("id", ""))), false)
	_state = "not_started"
	_objective_index = 0
	_rewards_paid = _reward().duplicate(true) if GameState.has_flag(_flag("reward_paid")) else {}

func use_mission(_actor: Node = null) -> bool:
	_ensure_loaded()
	if _state == "completed":
		Events.notification_requested.emit(str(_definition.get("after_text", "Already handled.")), "mission")
		return false
	if _state == "not_started" and not start():
		return false
	if mission_id == "five_phones_and_a_dream" and current_objective_id() == "collect_phones":
		if GameState.item_count("abstract_phone") < 5:
			if not GameState.add_item("abstract_phone", 1):
				return false
			var count := GameState.item_count("abstract_phone")
			Events.audio_requested.emit("pickup")
			Events.notification_requested.emit("Abstract phone pocketed (%d/5)." % mini(count, 5), "mission")
			if count < 5:
				return true
	if not advance(current_objective_id()):
		return false
	if _objective_index == _objectives().size():
		return complete()
	return true

func interaction_prompt() -> String:
	_ensure_loaded()
	match _state:
		"not_started":
			return "E  Start %s" % mission_title()
		"completed":
			return "%s complete" % mission_title()
		"active":
			if mission_id == "five_phones_and_a_dream" and current_objective_id() == "collect_phones" and GameState.item_count("abstract_phone") < 5:
				return "E  Pick up abstract phone (%d/5)" % GameState.item_count("abstract_phone")
			for objective: Dictionary in _objectives():
				if str(objective.get("id", "")) == current_objective_id():
					return "E  %s" % str(objective.get("prompt", "Continue"))
	return "E  Continue mission"

func current_objective_id() -> String:
	_ensure_loaded()
	if _objective_index < 0 or _objective_index >= _objectives().size():
		return ""
	return str(_objectives()[_objective_index].get("id", ""))

func mission_title() -> String:
	_ensure_loaded()
	return str(_definition.get("title", mission_id.replace("_", " ").to_upper()))

func select_mission(next_mission_id: String) -> bool:
	if next_mission_id == mission_id and _loaded:
		return not _definition.is_empty()
	mission_id = next_mission_id
	_loaded = false
	_ensure_loaded()
	return not _definition.is_empty()

func _ensure_loaded() -> void:
	if _loaded:
		return
	_loaded = true
	_catalog = {}
	_definition = {}
	if FileAccess.file_exists(DATA_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
		if parsed is Dictionary:
			_catalog = parsed
	var missions: Variant = _catalog.get("missions", [])
	if missions is Array:
		for candidate: Variant in missions:
			if candidate is Dictionary and str(candidate.get("id", "")) == mission_id:
				_definition = candidate.duplicate(true)
				break
	elif missions is Dictionary:
		var candidate: Variant = missions.get(mission_id, {})
		if candidate is Dictionary:
			_definition = candidate.duplicate(true)
	_restore_from_flags()

func _restore_from_flags() -> void:
	_objective_index = 0
	for objective: Dictionary in _objectives():
		if not GameState.has_flag(_objective_flag(str(objective.get("id", "")))):
			break
		_objective_index += 1
	if GameState.has_flag(_flag("completed")):
		_state = "completed"
		_objective_index = _objectives().size()
	elif GameState.has_flag(_flag("started")):
		_state = "active"
	else:
		_state = "not_started"
		_objective_index = 0
	_rewards_paid = _reward().duplicate(true) if GameState.has_flag(_flag("reward_paid")) else {}

func _pay_reward_once() -> void:
	if GameState.has_flag(_flag("reward_paid")):
		_rewards_paid = _reward().duplicate(true)
		return
	var reward := _reward()
	var cash := int(reward.get("cash", 0))
	if cash > 0:
		GameState.earn(cash, mission_id + "_reward")
	var relationships: Dictionary = reward.get("relationships", {})
	for npc_id: Variant in relationships:
		GameState.change_relationship(str(npc_id), int(relationships[npc_id]))
	GameState.set_flag(_flag("reward_paid"), true)
	_rewards_paid = reward.duplicate(true)

func _apply_effects(effects: Dictionary) -> void:
	var favor_id := str(effects.get("favor", ""))
	if not favor_id.is_empty():
		GameState.complete_favor(favor_id)
	var relationships: Dictionary = effects.get("relationships", {})
	for npc_id: Variant in relationships:
		GameState.change_relationship(str(npc_id), int(relationships[npc_id]))

func _objectives() -> Array:
	return _definition.get("objectives", [])

func _reward() -> Dictionary:
	return _definition.get("reward", {})

func _flag(suffix: String) -> String:
	return "mission.%s.%s" % [mission_id, suffix]

func _objective_flag(objective_id: String) -> String:
	return _flag("objective." + objective_id)

func _on_run_reset() -> void:
	if _loaded:
		_restore_from_flags()
