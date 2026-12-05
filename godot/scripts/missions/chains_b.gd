extends Node2D

const DATA_PATH := "res://data/missions/chains_b.json"
const SKYTRAIN_ID := "skytrain_is_late_again"
const SCOOTER_ID := "mobility_scooter_grand_prix"
const TRANSIT_MODES := ["SIMULATED", "LIVE", "CACHED", "OFFLINE"]

@export var mission_id := SKYTRAIN_ID

var _definition: Dictionary = {}
var _state := "not_started"
var _objective_index := 0
var _rewards_paid: Dictionary = {}
var _loaded := false
var _completing := false
var _target: Area2D
var _transit_provider
var transit_mode := "SIMULATED"
var transit_detail := "SIMULATED offline timetable; no live feed connected."
var transit_arrivals: Array = []
var race_state := "idle"
var race_elapsed := 0.0
var split_times: Array[Dictionary] = []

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
		return (
			is_instance_valid(actor)
			and actor is Node2D
			and global_position.distance_to((actor as Node2D).global_position) <= 72.0
		)

	func interact(actor: Node) -> void:
		if is_instance_valid(controller):
			controller.use_mission(actor)

	func interaction_prompt() -> String:
		return controller.interaction_prompt() if is_instance_valid(controller) else ""

	func _draw() -> void:
		if not is_instance_valid(controller):
			return
		var scooter: bool = controller.mission_id == SCOOTER_ID
		var ink := Color("171426")
		var accent := Color("f5e84a") if scooter else Color("28d6dc")
		draw_rect(Rect2(-20, 10, 40, 5), Color(0.03, 0.02, 0.05, 0.4))
		if scooter:
			draw_line(Vector2(-17, 8), Vector2(17, 8), accent, 3.0)
			draw_line(Vector2(-14, -13), Vector2(-14, 8), ink, 3.0)
			draw_line(Vector2(14, -13), Vector2(14, 8), ink, 3.0)
			for index in 5:
				draw_rect(Rect2(-14 + index * 6, -15, 6, 6), accent if index % 2 == 0 else Color("e8dfca"))
			draw_circle(Vector2(0, 2), 5.0, accent)
		else:
			draw_rect(Rect2(-19, -14, 38, 25), ink)
			draw_rect(Rect2(-19, -14, 38, 25), accent, false, 2.0)
			draw_rect(Rect2(-13, -8, 26, 7), Color("35145d"))
			draw_circle(Vector2(-10, 5), 2.0, accent)
			draw_circle(Vector2(10, 5), 2.0, accent)
			draw_line(Vector2(-11, 12), Vector2(-15, 18), accent, 2.0)
			draw_line(Vector2(11, 12), Vector2(15, 18), accent, 2.0)
		var label := "SCOOTER GP" if scooter else "SKYTRAIN"
		draw_string(ThemeDB.fallback_font, Vector2(-37, -23), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color("e8dfca"))

func _ready() -> void:
	_ensure_loaded()
	_target = MissionTarget.new()
	_target.controller = self
	add_child(_target)
	_update_target()
	if not Events.run_reset.is_connected(_on_run_reset):
		Events.run_reset.connect(_on_run_reset)

func _process(delta: float) -> void:
	tick_race(delta)

func start() -> bool:
	_ensure_loaded()
	if _definition.is_empty() or _state != "not_started" or _completing:
		return false
	_state = "active"
	race_elapsed = 0.0
	split_times.clear()
	if mission_id == SCOOTER_ID:
		race_state = "running"
	else:
		_refresh_transit()
	GameState.set_flag(_flag("started"), true)
	Events.mission_started.emit(mission_id)
	Events.notification_requested.emit(str(_definition.get("briefing", mission_title())), "mission")
	_update_target()
	return true

func advance(objective_id: String, context: Dictionary = {}) -> bool:
	_ensure_loaded()
	if _state != "active" or _completing or objective_id != current_objective_id():
		return false
	if mission_id == SCOOTER_ID and race_state != "running":
		return false
	var objective: Dictionary = _objectives()[_objective_index]
	var required: Dictionary = objective.get("requires_context", {})
	for key: Variant in required:
		if not context.has(key) or context[key] != required[key]:
			return false
	if mission_id == SKYTRAIN_ID and objective_id == "check_departure_board":
		_refresh_transit()
	GameState.set_flag(_objective_flag(objective_id), true)
	_objective_index += 1
	if mission_id == SCOOTER_ID:
		split_times.append({"objective_id": objective_id, "elapsed_seconds": snappedf(race_elapsed, 0.001)})
	else:
		transit_detail = str(objective.get("announcement", transit_detail))
		Events.transit_status_changed.emit(transit_mode, transit_detail)
	Events.mission_advanced.emit(mission_id, objective_id)
	Events.notification_requested.emit(str(objective.get("complete_text", "Objective complete.")), "mission")
	_say(objective.get("dialogue", []))
	Events.audio_requested.emit("race_checkpoint" if mission_id == SCOOTER_ID else "transit_chime")
	_update_target()
	return true

func complete() -> bool:
	_ensure_loaded()
	if (
		_state != "active"
		or _completing
		or _objective_index != _objectives().size()
		or (mission_id == SCOOTER_ID and race_state != "running")
	):
		return false
	_completing = true
	_state = "completed"
	if mission_id == SCOOTER_ID:
		race_state = "finished"
	GameState.set_flag(_flag("completed"), true)
	var first_completion := not GameState.has_flag(_flag("reward_paid"))
	_pay_reward_once()
	if first_completion:
		Events.mission_completed.emit(mission_id, _reward().duplicate(true))
		Events.notification_requested.emit(str(_definition.get("completion_text", "Mission complete.")), "cash")
	_completing = false
	_update_target()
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
		objective_states.append({"id": str(objective.get("id", "")), "state": objective_state})
	var snapshot := {
		"id": mission_id,
		"mission_id": mission_id,
		"title": mission_title(),
		"state": _state,
		"current_objective": current_objective_id(),
		"current_objective_id": current_objective_id(),
		"current_objective_index": _objective_index,
		"objectives": objective_states,
		"rewards_paid": _rewards_paid.duplicate(true),
		"reward_paid": GameState.has_flag(_flag("reward_paid")),
	}
	if mission_id == SKYTRAIN_ID:
		snapshot["transit"] = {
			"mode": transit_mode,
			"detail": transit_detail,
			"is_live": transit_mode == "LIVE",
			"stop_id": str(_definition.get("transit", {}).get("stop_id", "")),
			"arrivals": transit_arrivals.duplicate(true),
		}
	else:
		snapshot["race"] = {
			"state": race_state,
			"elapsed_seconds": snappedf(race_elapsed, 0.001),
			"time_limit_seconds": _time_limit(),
			"remaining_seconds": snappedf(maxf(0.0, _time_limit() - race_elapsed), 0.001),
			"splits": split_times.duplicate(true),
			"route": get_route(),
		}
	return snapshot

func reset_mission() -> void:
	_ensure_loaded()
	if _definition.is_empty():
		return
	GameState.set_flag(_flag("started"), false)
	GameState.set_flag(_flag("completed"), false)
	_clear_objective_flags()
	_state = "not_started"
	_objective_index = 0
	_completing = false
	race_state = "idle"
	race_elapsed = 0.0
	split_times.clear()
	_rewards_paid = _reward().duplicate(true) if GameState.has_flag(_flag("reward_paid")) else {}
	_set_default_transit()
	_update_target()

func use_mission(_actor: Node = null) -> bool:
	_ensure_loaded()
	if _state == "completed":
		Events.notification_requested.emit(str(_definition.get("after_text", "Already handled.")), "mission")
		return false
	if mission_id == SCOOTER_ID and race_state == "failed":
		return restart_race()
	if _state == "not_started":
		if not start():
			return false
		if mission_id == SCOOTER_ID:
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
			if mission_id == SCOOTER_ID:
				if race_state == "failed":
					return "E  Retry Grand Prix"
				return "E  %s (%ds left)" % [_current_prompt(), int(ceil(maxf(0.0, _time_limit() - race_elapsed)))]
			return "E  %s" % _current_prompt()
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
	_transit_provider = null
	_ensure_loaded()
	_update_target()
	return not _definition.is_empty()

func get_target() -> Area2D:
	return _target

func get_route() -> Array[Dictionary]:
	var route: Array[Dictionary] = []
	if mission_id != SCOOTER_ID:
		return route
	for index in _objectives().size():
		var objective: Dictionary = _objectives()[index]
		route.append({
			"objective_id": str(objective.get("id", "")),
			"position": global_position + _vector(objective.get("position", [0, 0])),
			"state": "completed" if index < _objective_index or _state == "completed" else "pending",
		})
	return route

func tick_race(delta: float) -> void:
	if mission_id != SCOOTER_ID or _state != "active" or race_state != "running" or delta <= 0.0:
		return
	race_elapsed = minf(_time_limit(), race_elapsed + delta)
	if race_elapsed < _time_limit():
		return
	race_state = "failed"
	_objective_index = 0
	split_times.clear()
	_clear_objective_flags()
	Events.notification_requested.emit("Time! Gloria waves you back to the start. Interact to retry the full route.", "warning")
	_update_target()

func restart_race() -> bool:
	if mission_id != SCOOTER_ID or _state != "active" or race_state != "failed":
		return false
	_objective_index = 0
	race_elapsed = 0.0
	split_times.clear()
	race_state = "running"
	Events.notification_requested.emit("Grand Prix restarted. Five checkpoints, in order!", "mission")
	_update_target()
	return true

func set_transit_provider(provider = null) -> bool:
	if mission_id != SKYTRAIN_ID:
		return false
	if provider == null:
		_transit_provider = null
		_set_default_transit()
		return true
	for method in ["refresh", "get_arrivals", "get_mode", "get_last_error"]:
		if not provider.has_method(method):
			return false
	_transit_provider = provider
	_refresh_transit()
	return true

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
	if _definition.is_empty() or _objectives().is_empty():
		push_error("Missing objectives for mission: " + mission_id)
		_definition = {}
		return
	_set_default_transit()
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
	if mission_id == SCOOTER_ID:
		race_state = "finished" if _state == "completed" else ("running" if _state == "active" else "idle")
		race_elapsed = 0.0
		split_times.clear()
	_rewards_paid = _reward().duplicate(true) if GameState.has_flag(_flag("reward_paid")) else {}
	_update_target()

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

func _refresh_transit() -> void:
	if mission_id != SKYTRAIN_ID:
		return
	if _transit_provider == null or not is_instance_valid(_transit_provider):
		_set_default_transit()
		return
	_transit_provider.refresh()
	var mode := str(_transit_provider.get_mode()).strip_edges().to_upper()
	var arrivals: Array = _transit_provider.get_arrivals(str(_definition.get("transit", {}).get("stop_id", "")))
	if mode == "LIVE" and arrivals.is_empty():
		_set_default_transit("Live feed has no validated arrivals; SIMULATED offline timetable active.")
		return
	transit_mode = mode if mode in TRANSIT_MODES else "OFFLINE"
	transit_arrivals = arrivals.duplicate(true)
	transit_detail = "%s transit data for Commercial-Broadway." % transit_mode
	if transit_mode == "OFFLINE" or transit_mode == "CACHED":
		var error := str(_transit_provider.get_last_error())
		if not error.is_empty():
			transit_detail += " " + error
	Events.transit_status_changed.emit(transit_mode, transit_detail)

func _set_default_transit(detail: String = "") -> void:
	if mission_id != SKYTRAIN_ID or _definition.is_empty():
		return
	var transit: Dictionary = _definition.get("transit", {})
	transit_mode = str(transit.get("mode", "SIMULATED"))
	transit_detail = detail if not detail.is_empty() else str(transit.get("detail", "SIMULATED offline timetable."))
	transit_arrivals = transit.get("arrivals", []).duplicate(true)
	Events.transit_status_changed.emit(transit_mode, transit_detail)

func _update_target() -> void:
	if not is_instance_valid(_target):
		return
	_target.position = Vector2.ZERO
	if mission_id == SCOOTER_ID and (_state == "active" or _state == "completed"):
		var index := mini(_objective_index, _objectives().size() - 1)
		if index >= 0:
			_target.position = _vector(_objectives()[index].get("position", [0, 0]))
	_target.queue_redraw()

func _clear_objective_flags() -> void:
	for objective: Dictionary in _objectives():
		GameState.set_flag(_objective_flag(str(objective.get("id", ""))), false)

func _current_prompt() -> String:
	if _objective_index >= 0 and _objective_index < _objectives().size():
		return str(_objectives()[_objective_index].get("prompt", "Continue"))
	return "Continue"

func _say(lines: Variant) -> void:
	if lines is Array and not lines.is_empty():
		Events.dialogue_requested.emit(str(_definition.get("speaker_id", mission_id)), lines.duplicate(true))

func _time_limit() -> float:
	return maxf(1.0, float(_definition.get("time_limit_seconds", 75)))

func _objectives() -> Array:
	return _definition.get("objectives", [])

func _reward() -> Dictionary:
	return _definition.get("reward", {})

func _flag(suffix: String) -> String:
	return "mission.%s.%s" % [mission_id, suffix]

func _objective_flag(objective_id: String) -> String:
	return _flag("objective." + objective_id)

func _vector(value: Variant) -> Vector2:
	if value is Array and value.size() >= 2:
		return Vector2(float(value[0]), float(value[1]))
	return Vector2.ZERO

func _on_run_reset() -> void:
	if _loaded:
		_restore_from_flags()
