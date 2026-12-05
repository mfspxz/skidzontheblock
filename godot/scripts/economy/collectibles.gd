extends RefCounted

const DATA_PATH := "res://data/economy/collectibles.json"
const FLAG_PREFIX := "economy.collectible."
const RARITIES := ["uncommon", "rare", "extremely_rare"]

var load_error := ""
var _definitions: Dictionary = {}
var _busy: Dictionary = {}

func _init() -> void:
	reload()

func reload() -> bool:
	load_error = ""
	if not FileAccess.file_exists(DATA_PATH):
		load_error = "Collectible data is missing."
		return false
	var file := FileAccess.open(DATA_PATH, FileAccess.READ)
	if file == null:
		load_error = "Collectible data cannot be opened."
		return false
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		load_error = "Collectible JSON error at line %d." % json.get_error_line()
		return false
	var records: Variant = json.data.get("collectibles", []) if json.data is Dictionary else null
	if not records is Array or records.is_empty():
		load_error = "Collectible data must contain a non-empty collectibles array."
		return false
	var loaded: Dictionary = {}
	for record: Variant in records:
		if not _valid_definition(record):
			load_error = "Invalid collectible definition."
			return false
		var collectible_id := str(record["id"])
		if loaded.has(collectible_id):
			load_error = "Duplicate collectible id: " + collectible_id
			return false
		loaded[collectible_id] = record.duplicate(true)
	_definitions = loaded
	_busy.clear()
	return true

func can_collect(collectible_id: String, source_id: String) -> bool:
	if not _definitions.has(collectible_id) or source_id.strip_edges().is_empty():
		return false
	var definition: Dictionary = _definitions[collectible_id]
	if source_id not in definition["sources"] or was_collected(collectible_id, source_id):
		return false
	return GameState.item_count(collectible_id) < mini(int(definition["stack_max"]), GameState.STACK_LIMIT)

func collect(collectible_id: String, source_id: String) -> bool:
	if not can_collect(collectible_id, source_id) or _busy.has(collectible_id):
		return false
	var definition: Dictionary = _definitions[collectible_id]
	var source_flag := _source_flag(collectible_id, source_id)
	_busy[collectible_id] = true
	GameState.set_flag(source_flag, true)
	if not GameState.add_item(collectible_id, 1):
		GameState.set_flag(source_flag, false)
		_busy.erase(collectible_id)
		return false
	var reward := int(definition["discovery_reward"])
	var reward_flag := _flag(collectible_id, "discovery_reward_paid")
	if reward > 0 and not GameState.has_flag(reward_flag):
		GameState.set_flag(reward_flag, true)
		if not GameState.earn(reward, "collectible:" + collectible_id):
			GameState.set_flag(reward_flag, false)
			GameState.set_flag(source_flag, false)
			GameState.remove_item(collectible_id, 1)
			_busy.erase(collectible_id)
			return false
	_busy.erase(collectible_id)
	Events.notification_requested.emit("Found: " + str(definition["name"]), "collectible")
	Events.audio_requested.emit("collectible")
	return true

func discover(collectible_id: String, source_id: String) -> bool:
	return collect(collectible_id, source_id)

func acquire(collectible_id: String, source_id: String) -> bool:
	return collect(collectible_id, source_id)

func was_collected(collectible_id: String, source_id: String) -> bool:
	return _definitions.has(collectible_id) and GameState.has_flag(_source_flag(collectible_id, source_id))

func use(collectible_id: String) -> bool:
	if not _definitions.has(collectible_id) or GameState.item_count(collectible_id) <= 0 or _busy.has(collectible_id):
		return false
	var use_flag := _flag(collectible_id, "used")
	if GameState.has_flag(use_flag):
		return false
	var effect: Dictionary = _definitions[collectible_id]["use"]
	_busy[collectible_id] = true
	GameState.set_flag(use_flag, true)
	if bool(effect.get("consume", false)) and not GameState.remove_item(collectible_id, 1):
		GameState.set_flag(use_flag, false)
		_busy.erase(collectible_id)
		return false
	match str(effect["kind"]):
		"flag":
			GameState.set_flag(str(effect["flag_id"]), true)
		"clue":
			var clue_id := str(effect["clue_id"])
			if not GameState.clues.has(clue_id):
				GameState.discover_clue(clue_id)
		_:
			GameState.set_flag(use_flag, false)
			_busy.erase(collectible_id)
			return false
	_busy.erase(collectible_id)
	Events.notification_requested.emit(str(_definitions[collectible_id]["name"]) + ": " + str(effect["kind"]) + " discovered.", "collectible")
	return true

func sell(collectible_id: String) -> bool:
	if not _definitions.has(collectible_id) or GameState.item_count(collectible_id) <= 0 or _busy.has(collectible_id):
		return false
	var value := int(_definitions[collectible_id]["value"])
	if value <= 0:
		return false
	_busy[collectible_id] = true
	if not GameState.remove_item(collectible_id, 1):
		_busy.erase(collectible_id)
		return false
	if not GameState.earn(value, "collectible_sale:" + collectible_id):
		GameState.add_item(collectible_id, 1)
		_busy.erase(collectible_id)
		return false
	_busy.erase(collectible_id)
	Events.notification_requested.emit("Sold %s for $%d." % [_definitions[collectible_id]["name"], value], "cash")
	Events.audio_requested.emit("cash")
	return true

func get_definition(collectible_id: String) -> Dictionary:
	return _definitions.get(collectible_id, {}).duplicate(true)

func get_collectible_ids() -> Array:
	var ids := _definitions.keys()
	ids.sort()
	return ids

func get_snapshot() -> Dictionary:
	var result: Dictionary = {}
	for collectible_id: String in get_collectible_ids():
		var sources: Array = []
		for source_id: Variant in _definitions[collectible_id]["sources"]:
			if was_collected(collectible_id, str(source_id)):
				sources.append(str(source_id))
		result[collectible_id] = {
			"owned": GameState.item_count(collectible_id),
			"sources_collected": sources,
			"used": GameState.has_flag(_flag(collectible_id, "used")),
			"discovery_reward_paid": GameState.has_flag(_flag(collectible_id, "discovery_reward_paid")),
		}
	return result

func _source_flag(collectible_id: String, source_id: String) -> String:
	return FLAG_PREFIX + collectible_id + ".source." + source_id

func _flag(collectible_id: String, suffix: String) -> String:
	return FLAG_PREFIX + collectible_id + "." + suffix

func _valid_definition(record: Variant) -> bool:
	if not record is Dictionary:
		return false
	for key: String in ["id", "name", "rarity", "description"]:
		if not record.get(key) is String or str(record.get(key, "")).strip_edges().is_empty():
			return false
	if record["rarity"] not in RARITIES or not record.get("sources") is Array or record["sources"].is_empty():
		return false
	var seen_sources: Dictionary = {}
	for source: Variant in record["sources"]:
		if not source is String or source.strip_edges().is_empty() or seen_sources.has(source):
			return false
		seen_sources[source] = true
	for key: String in ["stack_max", "discovery_reward", "value"]:
		if not _is_integer(record.get(key)):
			return false
	if int(record["stack_max"]) <= 0 or int(record["stack_max"]) > GameState.STACK_LIMIT or int(record["discovery_reward"]) < 0 or int(record["value"]) <= 0:
		return false
	var effect: Variant = record.get("use")
	if not effect is Dictionary or effect.get("kind") not in ["flag", "clue"]:
		return false
	var effect_key := "flag_id" if effect["kind"] == "flag" else "clue_id"
	return effect.get(effect_key) is String and not str(effect.get(effect_key, "")).strip_edges().is_empty()

func _is_integer(value: Variant) -> bool:
	return typeof(value) in [TYPE_INT, TYPE_FLOAT] and is_finite(float(value)) and float(value) == floorf(float(value))
