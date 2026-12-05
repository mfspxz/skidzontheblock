extends Node

const MissionScript = preload("res://scripts/missions/mission.gd")
const FRAMEWORK_PATH := "res://data/missions/framework.json"

var missions: Dictionary = {}
var active_mission_id := ""
var framework: Dictionary = {}
var last_error := ""

func _ready() -> void:
	load_framework()

func start() -> bool:
	return start_mission(active_mission_id)

func advance(objective_id: String, context: Dictionary = {}) -> bool:
	return advance_mission(active_mission_id, objective_id, context)

func complete() -> bool:
	return complete_mission(active_mission_id)

func get_snapshot() -> Dictionary:
	return get_mission_snapshot(active_mission_id)

func reset_mission() -> void:
	if missions.has(active_mission_id):
		missions[active_mission_id].reset_mission()

func register_mission(definition: Dictionary) -> bool:
	var mission = MissionScript.new(definition)
	if not mission.is_valid():
		last_error = "Invalid mission definition: %s" % str(definition.get("id", ""))
		return false
	var mission_id: String = mission.mission_id
	if missions.has(mission_id):
		last_error = "Duplicate mission ID: " + mission_id
		return false
	missions[mission_id] = mission
	if active_mission_id.is_empty():
		active_mission_id = mission_id
	last_error = ""
	return true

func add_mission(definition: Dictionary) -> bool:
	return register_mission(definition)

func unregister_mission(mission_id: String) -> bool:
	if not missions.has(mission_id):
		return false
	missions.erase(mission_id)
	if active_mission_id == mission_id:
		active_mission_id = ""
		if not missions.is_empty():
			var ids := get_mission_ids()
			active_mission_id = ids[0]
	return true

func select_mission(mission_id: String) -> bool:
	if not missions.has(mission_id):
		return false
	active_mission_id = mission_id
	return true

func start_mission(mission_id: String) -> bool:
	if not missions.has(mission_id):
		last_error = "Unknown mission ID: " + mission_id
		return false
	if not missions[mission_id].start():
		return false
	active_mission_id = mission_id
	last_error = ""
	return true

func advance_mission(mission_id: String, objective_id: String, context: Dictionary = {}) -> bool:
	if not missions.has(mission_id):
		last_error = "Unknown mission ID: " + mission_id
		return false
	return missions[mission_id].advance(objective_id, context)

func complete_mission(mission_id: String) -> bool:
	if not missions.has(mission_id):
		last_error = "Unknown mission ID: " + mission_id
		return false
	return missions[mission_id].complete()

func get_mission(mission_id: String) -> RefCounted:
	return missions.get(mission_id)

func get_mission_snapshot(mission_id: String) -> Dictionary:
	if not missions.has(mission_id):
		return {}
	return missions[mission_id].get_snapshot()

func get_snapshots() -> Array:
	var snapshots: Array = []
	for mission_id: String in get_mission_ids():
		snapshots.append(missions[mission_id].get_snapshot())
	return snapshots

func get_mission_ids() -> Array[String]:
	var ids: Array[String] = []
	for mission_id: Variant in missions:
		ids.append(str(mission_id))
	ids.sort()
	return ids

func reset_all() -> void:
	for mission: RefCounted in missions.values():
		mission.reset_mission()

func load_framework(path: String = FRAMEWORK_PATH) -> bool:
	if not load_missions_file(path):
		return false
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return false
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if not parsed is Dictionary:
		last_error = "Mission framework must contain an object: " + path
		return false
	framework = parsed.duplicate(true)
	return true

func load_missions_file(path: String) -> bool:
	last_error = ""
	if not FileAccess.file_exists(path):
		last_error = "Mission data not found: " + path
		return false
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		last_error = "Mission data could not be opened: " + path
		return false
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		last_error = "Mission JSON error at line %d: %s" % [json.get_error_line(), json.get_error_message()]
		return false
	if not json.data is Dictionary:
		last_error = "Mission data must contain an object: " + path
		return false
	var definitions: Array = []
	if json.data.has("objectives"):
		definitions.append(json.data)
	else:
		var source: Variant = json.data.get("missions", json.data.get("chains", []))
		if not source is Array:
			last_error = "Mission data requires a missions array: " + path
			return false
		definitions = source
	var staged: Array = []
	var staged_ids: Dictionary = {}
	var defaults_value: Variant = json.data.get("defaults", {})
	if not defaults_value is Dictionary:
		last_error = "Mission defaults must be an object: " + path
		return false
	var defaults: Dictionary = defaults_value
	for entry: Variant in definitions:
		if not entry is Dictionary:
			last_error = "Every mission definition must be an object: " + path
			return false
		var definition: Dictionary = defaults.duplicate(true)
		definition.merge(entry, true)
		var mission = MissionScript.new(definition)
		if not mission.is_valid():
			last_error = "Invalid mission definition in %s: %s" % [path, str(definition.get("id", ""))]
			return false
		if missions.has(mission.mission_id) or staged_ids.has(mission.mission_id):
			last_error = "Duplicate mission ID: " + mission.mission_id
			return false
		staged_ids[mission.mission_id] = true
		staged.append(mission)
	for mission: RefCounted in staged:
		missions[mission.mission_id] = mission
		if active_mission_id.is_empty():
			active_mission_id = mission.mission_id
	return true
