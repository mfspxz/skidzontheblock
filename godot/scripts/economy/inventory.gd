extends RefCounted

const ITEMS_PATH := "res://data/economy/items.json"

var _definitions: Dictionary = {}
var load_error := ""

func _init() -> void:
	reload()

func reload() -> bool:
	load_error = ""
	if not FileAccess.file_exists(ITEMS_PATH):
		load_error = "Item metadata is missing."
		return false
	var file := FileAccess.open(ITEMS_PATH, FileAccess.READ)
	if file == null:
		load_error = "Item metadata cannot be opened."
		return false
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		load_error = "Item metadata is invalid JSON at line %d." % json.get_error_line()
		return false
	var parsed: Variant = json.data
	var records: Variant = parsed.get("items", []) if parsed is Dictionary else parsed
	if not records is Array:
		load_error = "Item metadata must contain an items array."
		return false
	var loaded: Dictionary = {}
	for record: Variant in records:
		if not _valid_definition(record):
			load_error = "An item definition has an invalid id, name, kind, price, or stack limit."
			return false
		var item_id := str(record["id"])
		if loaded.has(item_id):
			load_error = "Duplicate item id: %s" % item_id
			return false
		loaded[item_id] = record.duplicate(true)
	_definitions = loaded
	return true

func has_item(item_id: String) -> bool:
	return _definitions.has(item_id)

func get_definition(item_id: String) -> Dictionary:
	var definition: Variant = _definitions.get(item_id, {})
	return definition.duplicate(true) if definition is Dictionary else {}

func get_definitions() -> Dictionary:
	return _definitions.duplicate(true)

func stack_max(item_id: String) -> int:
	return int(get_definition(item_id).get("stack_max", 0))

func count(item_id: String) -> int:
	return GameState.item_count(item_id)

func can_add(item_id: String, quantity: int = 1) -> bool:
	if quantity <= 0 or not has_item(item_id):
		return false
	var updated := count(item_id) + quantity
	return updated <= mini(stack_max(item_id), GameState.STACK_LIMIT)

func can_remove(item_id: String, quantity: int = 1) -> bool:
	return quantity > 0 and has_item(item_id) and count(item_id) >= quantity

func add(item_id: String, quantity: int = 1) -> bool:
	if not can_add(item_id, quantity):
		return false
	return GameState.add_item(item_id, quantity)

func remove(item_id: String, quantity: int = 1) -> bool:
	if not can_remove(item_id, quantity):
		return false
	return GameState.remove_item(item_id, quantity)

func _valid_definition(record: Variant) -> bool:
	if not record is Dictionary:
		return false
	for key in ["id", "name", "kind"]:
		if not record.get(key) is String or str(record.get(key, "")).strip_edges().is_empty():
			return false
	var price: Variant = record.get("base_price", -1)
	var limit: Variant = record.get("stack_max", 0)
	if typeof(price) not in [TYPE_INT, TYPE_FLOAT] or float(price) < 0.0 or float(price) != floorf(float(price)):
		return false
	if typeof(limit) not in [TYPE_INT, TYPE_FLOAT] or float(limit) != floorf(float(limit)):
		return false
	return int(limit) > 0 and int(limit) <= GameState.STACK_LIMIT
