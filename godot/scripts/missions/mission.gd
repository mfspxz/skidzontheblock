extends RefCounted

const STATE_READY := "ready"
const STATE_ACTIVE := "active"
const STATE_COMPLETED := "completed"
const OBJECTIVE_PENDING := "pending"
const OBJECTIVE_ACTIVE := "active"
const OBJECTIVE_COMPLETED := "completed"

var mission_id := ""
var title := ""
var auto_complete := true
var state := STATE_READY
var objectives: Array = []
var rewards: Dictionary = {}
var current_objective_index := 0
var rewards_paid := false

var _valid := false
var _completing := false

func _init(definition: Dictionary = {}) -> void:
	if not definition.is_empty():
		configure(definition)

func configure(definition: Dictionary) -> bool:
	_valid = false
	mission_id = str(definition.get("id", definition.get("mission_id", ""))).strip_edges()
	title = str(definition.get("title", definition.get("name", mission_id))).strip_edges()
	auto_complete = bool(definition.get("auto_complete", true))
	var reward_source: Variant = definition.get("rewards", definition.get("reward", {}))
	if not reward_source is Dictionary:
		return false
	rewards = reward_source.duplicate(true)
	objectives.clear()
	state = STATE_READY
	current_objective_index = 0
	rewards_paid = false
	_completing = false
	if mission_id.is_empty() or not _valid_rewards(rewards):
		return false
	var source: Variant = definition.get("objectives", [])
	if not source is Array or source.is_empty():
		return false
	var seen: Dictionary = {}
	for entry: Variant in source:
		var objective: Dictionary
		if entry is String:
			objective = {"id": entry.strip_edges(), "title": entry}
		elif entry is Dictionary:
			objective = entry.duplicate(true)
		else:
			return false
		var objective_id := str(objective.get("id", "")).strip_edges()
		if objective_id.is_empty() or seen.has(objective_id):
			return false
		var required_context: Variant = objective.get("requires_context", {})
		if not required_context is Dictionary:
			return false
		seen[objective_id] = true
		objective["id"] = objective_id
		objective["title"] = str(objective.get("title", objective.get("name", objective_id)))
		objective["state"] = OBJECTIVE_PENDING
		objective["context"] = {}
		objectives.append(objective)
	_valid = true
	_restore_flags()
	return true

func is_valid() -> bool:
	return _valid

func start() -> bool:
	if not _valid or _completing or state != STATE_READY or rewards_paid:
		return false
	if GameState.has_flag(_flag("rewards_paid")) or GameState.has_flag(_flag("completed")):
		return false
	state = STATE_ACTIVE
	GameState.set_flag(_flag("started"), true)
	_sync_objective_states()
	Events.mission_started.emit(mission_id)
	return true

func advance(objective_id: String, context: Dictionary = {}) -> bool:
	if not _valid or _completing or state != STATE_ACTIVE:
		return false
	if current_objective_index < 0 or current_objective_index >= objectives.size():
		return false
	var objective: Dictionary = objectives[current_objective_index]
	if objective_id.strip_edges().is_empty() or objective_id != str(objective.get("id", "")):
		return false
	var required: Dictionary = objective.get("requires_context", {})
	for key: Variant in required:
		if not context.has(key) or context[key] != required[key]:
			return false
	objective["context"] = context.duplicate(true)
	GameState.set_flag(_objective_flag(objective_id), true)
	current_objective_index += 1
	Events.mission_advanced.emit(mission_id, objective_id)
	if state == STATE_COMPLETED:
		return true
	if current_objective_index >= objectives.size() and auto_complete:
		return complete()
	_sync_objective_states()
	return true

func complete() -> bool:
	if not _valid or _completing or state != STATE_ACTIVE or rewards_paid:
		return false
	if current_objective_index != objectives.size() or GameState.has_flag(_flag("rewards_paid")):
		return false
	for objective: Dictionary in objectives:
		if str(objective.get("state", "")) == OBJECTIVE_COMPLETED and not GameState.has_flag(_objective_flag(str(objective.id))):
			return false
	_completing = true
	if not _deliver_rewards():
		_completing = false
		return false
	rewards_paid = true
	state = STATE_COMPLETED
	GameState.set_flag(_flag("rewards_paid"), true)
	GameState.set_flag(_flag("completed"), true)
	_sync_objective_states()
	_completing = false
	Events.mission_completed.emit(mission_id, rewards.duplicate(true))
	return true

func get_snapshot() -> Dictionary:
	var objective_snapshots: Array = []
	for objective: Dictionary in objectives:
		objective_snapshots.append({
			"id": str(objective.get("id", "")),
			"title": str(objective.get("title", "")),
			"state": str(objective.get("state", OBJECTIVE_PENDING)),
			"context": objective.get("context", {}).duplicate(true),
		})
	var current_id := ""
	if current_objective_index >= 0 and current_objective_index < objectives.size():
		current_id = str(objectives[current_objective_index].get("id", ""))
	return {
		"id": mission_id,
		"mission_id": mission_id,
		"title": title,
		"state": state,
		"objectives": objective_snapshots,
		"current_objective_index": current_objective_index,
		"current_objective_id": current_id,
		"rewards": rewards.duplicate(true),
		"rewards_paid": rewards_paid,
		"reward_paid": rewards_paid,
	}

func reset_mission() -> void:
	var prefix := _flag("")
	for key: Variant in GameState.flags.keys():
		if str(key).begins_with(prefix):
			GameState.flags.erase(key)
	state = STATE_READY
	current_objective_index = 0
	rewards_paid = false
	_completing = false
	for objective: Dictionary in objectives:
		objective["state"] = OBJECTIVE_PENDING
		objective["context"] = {}

func _restore_flags() -> void:
	rewards_paid = GameState.has_flag(_flag("rewards_paid"))
	var completed := GameState.has_flag(_flag("completed"))
	if rewards_paid or completed:
		state = STATE_COMPLETED
		current_objective_index = objectives.size()
		rewards_paid = rewards_paid or completed
		_sync_objective_states()
		return
	var started := GameState.has_flag(_flag("started"))
	for index in objectives.size():
		if GameState.has_flag(_objective_flag(str(objectives[index].id))):
			started = true
		else:
			current_objective_index = index
			break
		current_objective_index = index + 1
	if started:
		state = STATE_ACTIVE
	_sync_objective_states()

func _sync_objective_states() -> void:
	for index in objectives.size():
		if state == STATE_COMPLETED or index < current_objective_index:
			objectives[index]["state"] = OBJECTIVE_COMPLETED
		elif state == STATE_ACTIVE and index == current_objective_index:
			objectives[index]["state"] = OBJECTIVE_ACTIVE
		else:
			objectives[index]["state"] = OBJECTIVE_PENDING

func _flag(suffix: String) -> String:
	return "mission:%s:%s" % [mission_id, suffix]

func _objective_flag(objective_id: String) -> String:
	return _flag("objective:" + objective_id)

func _valid_rewards(value: Dictionary) -> bool:
	for key: Variant in value:
		if str(key) not in ["cash", "items", "relationships", "relationship", "flags", "clues", "favors"]:
			return false
	if value.has("cash") and (not value.cash is int or value.cash < 0):
		return false
	var items: Variant = value.get("items", {})
	if not _valid_quantity_map(items):
		return false
	var relationships: Variant = value.get("relationships", {})
	if not relationships is Dictionary:
		return false
	for npc_id: Variant in relationships:
		if str(npc_id).strip_edges().is_empty() or not relationships[npc_id] is int:
			return false
	if value.has("relationship"):
		var relationship: Variant = value.relationship
		if not relationship is Dictionary or str(relationship.get("npc_id", "")).strip_edges().is_empty() or not relationship.get("delta", 0) is int:
			return false
	var flags: Variant = value.get("flags", {})
	if flags is Array:
		for flag_id: Variant in flags:
			if str(flag_id).strip_edges().is_empty():
				return false
	elif flags is Dictionary:
		for flag_id: Variant in flags:
			if str(flag_id).strip_edges().is_empty() or not flags[flag_id] is bool:
				return false
	else:
		return false
	return _valid_id_collection(value.get("clues", [])) and _valid_id_collection(value.get("favors", []))

func _valid_quantity_map(value: Variant) -> bool:
	if value is Array:
		for entry: Variant in value:
			if not entry is Dictionary or str(entry.get("id", entry.get("item_id", ""))).strip_edges().is_empty():
				return false
			var quantity: Variant = entry.get("quantity", 1)
			if not quantity is int or quantity <= 0:
				return false
		return true
	if value is Dictionary:
		for item_id: Variant in value:
			if str(item_id).strip_edges().is_empty() or not value[item_id] is int or value[item_id] <= 0:
				return false
		return true
	return false

func _valid_id_collection(value: Variant) -> bool:
	if value is Array:
		for id: Variant in value:
			if str(id).strip_edges().is_empty():
				return false
		return true
	if value is Dictionary:
		for id: Variant in value:
			if str(id).strip_edges().is_empty() or not value[id] is bool:
				return false
		return true
	return false

func _deliver_rewards() -> bool:
	var before: Dictionary = GameState.save_state()
	var items: Variant = rewards.get("items", {})
	if items is Array:
		for entry: Dictionary in items:
			var item_id := str(entry.get("id", entry.get("item_id", "")))
			if GameState.item_count(item_id) + int(entry.get("quantity", 1)) > GameState.STACK_LIMIT:
				return false
	else:
		for item_id: Variant in items:
			if GameState.item_count(str(item_id)) + int(items[item_id]) > GameState.STACK_LIMIT:
				return false
	var cash := int(rewards.get("cash", 0))
	if cash > 0 and not GameState.earn(cash, "mission:" + mission_id):
		return false
	if items is Array:
		for entry: Dictionary in items:
			if not GameState.add_item(str(entry.get("id", entry.get("item_id", ""))), int(entry.get("quantity", 1))):
				GameState.load_state(before)
				return false
	else:
		for item_id: Variant in items:
			if not GameState.add_item(str(item_id), int(items[item_id])):
				GameState.load_state(before)
				return false
	var relationships: Dictionary = rewards.get("relationships", {})
	for npc_id: Variant in relationships:
		GameState.change_relationship(str(npc_id), int(relationships[npc_id]))
	if rewards.has("relationship"):
		var relationship: Dictionary = rewards.relationship
		GameState.change_relationship(str(relationship.npc_id), int(relationship.delta))
	var flags: Variant = rewards.get("flags", {})
	if flags is Array:
		for flag_id: Variant in flags:
			GameState.set_flag(str(flag_id), true)
	else:
		for flag_id: Variant in flags:
			GameState.set_flag(str(flag_id), bool(flags[flag_id]))
	for clue_id: Variant in _reward_ids(rewards.get("clues", [])):
		if not GameState.has_flag("clue:" + clue_id) and not GameState.clues.has(clue_id):
			GameState.discover_clue(clue_id)
	for favor_id: Variant in _reward_ids(rewards.get("favors", [])):
		if not GameState.favors.has(favor_id):
			GameState.complete_favor(favor_id)
	return true

func _reward_ids(value: Variant) -> Array:
	var ids: Array = []
	if value is Array:
		ids = value.duplicate()
	elif value is Dictionary:
		for id: Variant in value:
			if bool(value[id]):
				ids.append(id)
	return ids
