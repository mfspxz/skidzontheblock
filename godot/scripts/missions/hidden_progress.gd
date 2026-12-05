extends RefCounted

const DATA_PATH := "res://data/missions/hidden_flags.json"

var last_error := ""
var _favors: Dictionary = {}
var _dialogue_gates: Array = []
var _loaded := false

func _init(path: String = DATA_PATH) -> void:
	load_flags(path)

func load_flags(path: String = DATA_PATH) -> bool:
	_loaded = false
	last_error = ""
	if not FileAccess.file_exists(path):
		return _fail("Hidden progress data not found: " + path)
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return _fail("Hidden progress data could not be opened: " + path)
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		return _fail("Hidden progress JSON error at line %d: %s" % [json.get_error_line(), json.get_error_message()])
	if not json.data is Dictionary:
		return _fail("Hidden progress data must contain an object: " + path)
	var staged_favors: Dictionary = {}
	var source: Variant = json.data.get("favors", [])
	if not source is Array:
		return _fail("Hidden progress favors must be an array: " + path)
	for entry: Variant in source:
		if not entry is Dictionary:
			return _fail("Every hidden favor must be an object: " + path)
		var favor_id := str(entry.get("id", "")).strip_edges()
		var npc_id := str(entry.get("npc_id", "")).strip_edges()
		var flag_id := str(entry.get("flag", "")).strip_edges()
		if favor_id.is_empty() or npc_id.is_empty() or staged_favors.has(favor_id):
			return _fail("Hidden favor IDs must be unique and favor/NPC IDs non-empty: " + path)
		if not _integer_value(entry.get("relationship_delta", 0)) or not _integer_value(entry.get("weight", 1)):
			return _fail("Hidden favor deltas and weights must be integers: " + favor_id)
		var weight := int(entry.get("weight", 1))
		if weight <= 0:
			return _fail("Hidden favor weight must be positive: " + favor_id)
		staged_favors[favor_id] = {
			"id": favor_id,
			"npc_id": npc_id,
			"relationship_delta": int(entry.get("relationship_delta", 0)),
			"flag": flag_id,
			"weight": weight,
		}
	var staged_gates: Array = []
	var gate_ids: Dictionary = {}
	source = json.data.get("dialogue_gates", [])
	if not source is Array:
		return _fail("Hidden dialogue gates must be an array: " + path)
	for entry: Variant in source:
		if not entry is Dictionary:
			return _fail("Every hidden dialogue gate must be an object: " + path)
		var gate_id := str(entry.get("id", "")).strip_edges()
		var npc_id := str(entry.get("npc_id", "")).strip_edges()
		var requirements: Variant = entry.get("requires", {})
		var lines: Variant = entry.get("lines", [])
		if gate_id.is_empty() or npc_id.is_empty() or gate_ids.has(gate_id):
			return _fail("Hidden dialogue IDs must be unique and gate/NPC IDs non-empty: " + path)
		if not requirements is Dictionary or not _valid_requirements(requirements):
			return _fail("Invalid hidden dialogue requirements: " + gate_id)
		if not lines is Array or lines.is_empty() or not _valid_lines(lines):
			return _fail("Hidden dialogue requires non-empty valid lines: " + gate_id)
		if not _integer_value(entry.get("priority", 0)):
			return _fail("Hidden dialogue priority must be an integer: " + gate_id)
		gate_ids[gate_id] = true
		staged_gates.append({
			"id": gate_id,
			"npc_id": npc_id,
			"priority": int(entry.get("priority", 0)),
			"once": bool(entry.get("once", true)),
			"set_flag": str(entry.get("set_flag", "hidden.dialogue." + gate_id)).strip_edges(),
			"requires": requirements.duplicate(true),
			"lines": lines.duplicate(true),
		})
	staged_gates.sort_custom(_gate_before)
	_favors = staged_favors
	_dialogue_gates = staged_gates
	_loaded = true
	return true

func complete_favor(favor_id: String) -> bool:
	if not _loaded or not _favors.has(favor_id):
		return false
	if GameState.favors.has(favor_id):
		return false
	var definition: Dictionary = _favors[favor_id]
	if not GameState.complete_favor(favor_id):
		return false
	GameState.change_relationship(str(definition.npc_id), int(definition.relationship_delta))
	var flag_id := str(definition.flag)
	if not flag_id.is_empty() and not GameState.has_flag(flag_id):
		GameState.set_flag(flag_id, true)
	return true

func record_favor(favor_id: String) -> bool:
	return complete_favor(favor_id)

func synchronize() -> int:
	if not _loaded:
		return 0
	var changed := 0
	for favor_id: String in get_favor_ids():
		if not GameState.favors.has(favor_id):
			continue
		var flag_id := str(_favors[favor_id].flag)
		if not flag_id.is_empty() and not GameState.has_flag(flag_id):
			GameState.set_flag(flag_id, true)
			changed += 1
	return changed

func get_progress() -> int:
	var progress := 0
	if not _loaded:
		return progress
	for favor_id: Variant in _favors:
		if GameState.favors.has(favor_id):
			progress += int(_favors[favor_id].weight)
	return progress

func get_hidden_progress() -> int:
	return get_progress()

func get_progress_total() -> int:
	var total := 0
	for definition: Variant in _favors.values():
		total += int(definition.weight)
	return total

func get_favor_ids() -> Array[String]:
	var ids: Array[String] = []
	for favor_id: Variant in _favors:
		ids.append(str(favor_id))
	ids.sort()
	return ids

func get_snapshot() -> Dictionary:
	var completed: Array[String] = []
	for favor_id: String in get_favor_ids():
		if GameState.favors.has(favor_id):
			completed.append(favor_id)
	var available: Array[String] = []
	for gate: Dictionary in _dialogue_gates:
		if _gate_available(gate):
			available.append(str(gate.id))
	available.sort()
	return {
		"id": "hidden_progress",
		"listed_in_missions": false,
		"progress": get_progress(),
		"total": get_progress_total(),
		"completed_favors": completed,
		"available_dialogue": available,
	}

func meets_requirements(requirements: Dictionary) -> bool:
	if not _ids_present(requirements.get("favors", []), GameState.favors):
		return false
	if not _ids_present(requirements.get("clues", []), GameState.clues):
		return false
	var flags: Variant = requirements.get("flags", [])
	if flags is Array:
		for flag_id: Variant in flags:
			if not GameState.has_flag(str(flag_id)):
				return false
	elif flags is Dictionary:
		for flag_id: Variant in flags:
			if GameState.has_flag(str(flag_id)) != bool(flags[flag_id]):
				return false
	else:
		return false
	for flag_id: Variant in requirements.get("forbidden_flags", []):
		if GameState.has_flag(str(flag_id)):
			return false
	var relationships: Variant = requirements.get("relationships", {})
	if not relationships is Dictionary:
		return false
	for npc_id: Variant in relationships:
		if GameState.relationship(str(npc_id)) < int(relationships[npc_id]):
			return false
	return get_progress() >= int(requirements.get("min_progress", 0))

func is_dialogue_eligible(dialogue_id: String) -> bool:
	for gate: Dictionary in _dialogue_gates:
		if str(gate.id) == dialogue_id:
			return _gate_available(gate)
	return false

func can_trigger_dialogue(dialogue_id: String) -> bool:
	return is_dialogue_eligible(dialogue_id)

func get_dialogue_gate(npc_id: String) -> Dictionary:
	if not _loaded or npc_id.strip_edges().is_empty():
		return {}
	for gate: Dictionary in _dialogue_gates:
		if str(gate.npc_id) == npc_id and _gate_available(gate):
			return gate.duplicate(true)
	return {}

func consume_dialogue(npc_id: String) -> Dictionary:
	var gate := get_dialogue_gate(npc_id)
	if gate.is_empty():
		return {}
	var flag_id := str(gate.set_flag)
	if not flag_id.is_empty() and not GameState.has_flag(flag_id):
		GameState.set_flag(flag_id, true)
	return gate

func get_dialogue_lines(npc_id: String, fallback_lines: Array = [], consume: bool = true) -> Array:
	var gate := consume_dialogue(npc_id) if consume else get_dialogue_gate(npc_id)
	if gate.is_empty():
		return fallback_lines.duplicate(true)
	return gate.lines.duplicate(true)

func get_secret_dialogue(npc_id: String, fallback_lines: Array = [], consume: bool = true) -> Array:
	return get_dialogue_lines(npc_id, fallback_lines, consume)

func request_dialogue(npc_id: String) -> bool:
	var gate := consume_dialogue(npc_id)
	if gate.is_empty():
		return false
	Events.dialogue_requested.emit(npc_id, gate.lines.duplicate(true))
	return true

func try_secret_dialogue(npc_id: String) -> bool:
	return request_dialogue(npc_id)

func _gate_available(gate: Dictionary) -> bool:
	if not _loaded:
		return false
	if bool(gate.once):
		var flag_id := str(gate.set_flag)
		if not flag_id.is_empty() and GameState.has_flag(flag_id):
			return false
	return meets_requirements(gate.requires)

func _ids_present(required: Variant, actual: Dictionary) -> bool:
	if not required is Array:
		return false
	for id: Variant in required:
		if not actual.has(str(id)) or not bool(actual[str(id)]):
			return false
	return true

func _valid_requirements(requirements: Dictionary) -> bool:
	for key: String in ["favors", "clues", "forbidden_flags"]:
		var value: Variant = requirements.get(key, [])
		if not value is Array:
			return false
		for id: Variant in value:
			if str(id).strip_edges().is_empty():
				return false
	var flags: Variant = requirements.get("flags", [])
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
	var relationships: Variant = requirements.get("relationships", {})
	if not relationships is Dictionary:
		return false
	for npc_id: Variant in relationships:
		if str(npc_id).strip_edges().is_empty() or not _integer_value(relationships[npc_id]):
			return false
	return _integer_value(requirements.get("min_progress", 0)) and int(requirements.get("min_progress", 0)) >= 0

func _valid_lines(lines: Array) -> bool:
	for line: Variant in lines:
		if line is String:
			if line.strip_edges().is_empty():
				return false
		elif line is Dictionary:
			if str(line.get("text", "")).strip_edges().is_empty():
				return false
		else:
			return false
	return true

func _integer_value(value: Variant) -> bool:
	return (value is int or value is float) and is_finite(float(value)) and float(value) == floor(float(value))

func _gate_before(a: Dictionary, b: Dictionary) -> bool:
	if int(a.priority) == int(b.priority):
		return str(a.id) < str(b.id)
	return int(a.priority) > int(b.priority)

func _fail(message: String) -> bool:
	last_error = message
	_favors.clear()
	_dialogue_gates.clear()
	_loaded = false
	push_error(message)
	return false
