extends RefCounted

const FLAG_PREFIX := "economy.favor."

var _definitions: Dictionary = {}
var load_error := ""

func _init() -> void:
	for definition: Dictionary in [
		{
			"id": "mira_neighborhood_favor",
			"name": "Mira's Stock Count",
			"npc_id": "mira",
			"relationship_delta": 2,
			"flag_id": "hidden.favor.mira_neighborhood_favor",
			"cash_reward": 0,
		},
		{
			"id": "church_basement_supper",
			"name": "Community Supper",
			"npc_id": "church_community",
			"relationship_delta": 2,
			"flag_id": "economy.favor.church_basement_supper.complete",
			"cash_reward": 0,
		},
		{
			"id": "night_depot_lost_property",
			"name": "Lost Property Return",
			"npc_id": "night_dispatcher",
			"relationship_delta": 2,
			"flag_id": "economy.favor.night_depot_lost_property.complete",
			"cash_reward": 8,
		},
	]:
		register_favor(definition)

func register_favor(definition: Dictionary) -> bool:
	if not _valid_definition(definition):
		load_error = "A favor needs unique stable id, npc_id, integer effects, and an optional flag_id."
		return false
	var favor_id := str(definition["id"])
	if _definitions.has(favor_id):
		load_error = "Duplicate favor id: " + favor_id
		return false
	_definitions[favor_id] = definition.duplicate(true)
	load_error = ""
	return true

func complete(favor_id: String) -> bool:
	if not _definitions.has(favor_id) or GameState.favors.has(favor_id):
		return false
	var definition: Dictionary = _definitions[favor_id]
	if not GameState.complete_favor(favor_id):
		return false
	var effects_flag := FLAG_PREFIX + favor_id + ".effects_applied"
	if GameState.has_flag(effects_flag):
		return false
	GameState.set_flag(effects_flag, true)
	var cash_reward := int(definition.get("cash_reward", 0))
	if cash_reward > 0 and not GameState.earn(cash_reward, "favor:" + favor_id):
		GameState.set_flag(effects_flag, false)
		return false
	GameState.change_relationship(str(definition["npc_id"]), int(definition["relationship_delta"]))
	var flag_id := str(definition.get("flag_id", ""))
	if not flag_id.is_empty():
		GameState.set_flag(flag_id, true)
	Events.notification_requested.emit(str(definition["name"]) + " complete.", "favor")
	return true

func complete_favor(favor_id: String) -> bool:
	return complete(favor_id)

func record_favor(favor_id: String) -> bool:
	return complete(favor_id)

func is_completed(favor_id: String) -> bool:
	return _definitions.has(favor_id) and GameState.favors.has(favor_id)

func get_favor(favor_id: String) -> Dictionary:
	return _definitions.get(favor_id, {}).duplicate(true)

func get_favor_ids() -> Array:
	var ids := _definitions.keys()
	ids.sort()
	return ids

func get_snapshot() -> Dictionary:
	var completed: Array = []
	var effects: Dictionary = {}
	for favor_id: String in get_favor_ids():
		if is_completed(favor_id):
			completed.append(favor_id)
		effects[favor_id] = GameState.has_flag(FLAG_PREFIX + favor_id + ".effects_applied")
	return {"completed": completed, "effects_applied": effects}

func _valid_definition(definition: Dictionary) -> bool:
	for key: String in ["id", "name", "npc_id"]:
		if not definition.get(key) is String or str(definition.get(key, "")).strip_edges().is_empty():
			return false
	var delta: Variant = definition.get("relationship_delta")
	var cash: Variant = definition.get("cash_reward", 0)
	if not _is_integer(delta) or not _is_integer(cash) or int(cash) < 0:
		return false
	var flag_id: Variant = definition.get("flag_id", "")
	return flag_id is String and (flag_id.is_empty() or not flag_id.strip_edges().is_empty())

func _is_integer(value: Variant) -> bool:
	return typeof(value) in [TYPE_INT, TYPE_FLOAT] and is_finite(float(value)) and float(value) == floorf(float(value))
