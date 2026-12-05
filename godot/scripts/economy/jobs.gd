extends RefCounted

const DATA_PATH := "res://data/economy/jobs.json"
const FLAG_PREFIX := "economy.job."
const STATE_AVAILABLE := "available"
const STATE_ACCEPTED := "accepted"
const STATE_PICKED_UP := "picked_up"
const STATE_DELIVERED := "delivered"
const STATE_EXPIRED := "expired"

var load_error := ""
var _definitions: Dictionary = {}
var _deadlines: Dictionary = {}
var _clock_seconds := 0.0
var _busy: Dictionary = {}

func _init() -> void:
	reload()

func reload() -> bool:
	load_error = ""
	if not FileAccess.file_exists(DATA_PATH):
		load_error = "Courier job data is missing."
		return false
	var file := FileAccess.open(DATA_PATH, FileAccess.READ)
	if file == null:
		load_error = "Courier job data cannot be opened."
		return false
	var json := JSON.new()
	if json.parse(file.get_as_text()) != OK:
		load_error = "Courier job JSON error at line %d." % json.get_error_line()
		return false
	var records: Variant = json.data.get("jobs", []) if json.data is Dictionary else null
	if not records is Array or records.is_empty():
		load_error = "Courier job data must contain a non-empty jobs array."
		return false
	var loaded: Dictionary = {}
	for record: Variant in records:
		if not _valid_definition(record):
			load_error = "Invalid courier job definition."
			return false
		var job_id := str(record["id"])
		if loaded.has(job_id):
			load_error = "Duplicate courier job id: " + job_id
			return false
		loaded[job_id] = record.duplicate(true)
	_definitions = loaded
	_deadlines.clear()
	_clock_seconds = 0.0
	_busy.clear()
	return true

func accept(job_id: String) -> bool:
	if get_state(job_id) != STATE_AVAILABLE or _busy.has(job_id):
		return false
	_busy[job_id] = true
	_deadlines[job_id] = _clock_seconds + float(_definitions[job_id]["deadline_seconds"])
	GameState.set_flag(_flag(job_id, "accepted"), true)
	_busy.erase(job_id)
	Events.mission_started.emit(job_id)
	Events.notification_requested.emit("Courier job accepted: " + str(_definitions[job_id]["name"]), "job")
	return true

func start(job_id: String) -> bool:
	return accept(job_id)

func pickup(job_id: String) -> bool:
	if get_state(job_id) != STATE_ACCEPTED or _busy.has(job_id):
		return false
	if _past_deadline(job_id):
		_expire(job_id)
		return false
	var definition: Dictionary = _definitions[job_id]
	var cargo_item := str(definition["cargo_item"])
	var quantity := int(definition["cargo_quantity"])
	if GameState.item_count(cargo_item) + quantity > GameState.STACK_LIMIT:
		return false
	_busy[job_id] = true
	if not GameState.add_item(cargo_item, quantity):
		_busy.erase(job_id)
		return false
	GameState.set_flag(_flag(job_id, "picked_up"), true)
	_busy.erase(job_id)
	Events.mission_advanced.emit(job_id, "pickup")
	Events.notification_requested.emit("Picked up: " + str(definition["name"]), "job")
	return true

func pick_up(job_id: String) -> bool:
	return pickup(job_id)

func deliver(job_id: String) -> bool:
	if get_state(job_id) != STATE_PICKED_UP or _busy.has(job_id):
		return false
	if _past_deadline(job_id):
		_expire(job_id)
		return false
	if GameState.has_flag(_flag(job_id, "reward_paid")):
		return false
	var definition: Dictionary = _definitions[job_id]
	var cargo_item := str(definition["cargo_item"])
	var quantity := int(definition["cargo_quantity"])
	if GameState.item_count(cargo_item) < quantity:
		return false
	_busy[job_id] = true
	if not GameState.remove_item(cargo_item, quantity):
		_busy.erase(job_id)
		return false
	GameState.set_flag(_flag(job_id, "delivered"), true)
	GameState.set_flag(_flag(job_id, "reward_paid"), true)
	var reward := int(definition["cash_reward"])
	if not GameState.earn(reward, "courier:" + job_id):
		GameState.set_flag(_flag(job_id, "delivered"), false)
		GameState.set_flag(_flag(job_id, "reward_paid"), false)
		GameState.add_item(cargo_item, quantity)
		_busy.erase(job_id)
		return false
	_apply_relationship(definition)
	_apply_consequences(definition.get("consequences", {}), "delivery_effects")
	_busy.erase(job_id)
	Events.mission_completed.emit(job_id, {"cash": reward, "items": {}})
	Events.notification_requested.emit("Delivered. Paid $%d." % reward, "cash")
	Events.audio_requested.emit("cash")
	return true

func complete(job_id: String) -> bool:
	return deliver(job_id)

func advance_time(seconds: float) -> int:
	if not is_finite(seconds) or seconds < 0.0:
		return -1
	_clock_seconds += seconds
	var expired := 0
	for job_id: String in get_job_ids():
		if get_state(job_id) in [STATE_ACCEPTED, STATE_PICKED_UP] and _past_deadline(job_id):
			if _expire(job_id):
				expired += 1
	return expired

func tick(seconds: float) -> int:
	return advance_time(seconds)

func get_state(job_id: String) -> String:
	if not _definitions.has(job_id):
		return ""
	if GameState.has_flag(_flag(job_id, "delivered")):
		return STATE_DELIVERED
	if GameState.has_flag(_flag(job_id, "expired")):
		return STATE_EXPIRED
	if GameState.has_flag(_flag(job_id, "picked_up")):
		return STATE_PICKED_UP
	if GameState.has_flag(_flag(job_id, "accepted")):
		return STATE_ACCEPTED
	return STATE_AVAILABLE

func get_status(job_id: String) -> String:
	return get_state(job_id)

func time_remaining(job_id: String) -> float:
	if get_state(job_id) not in [STATE_ACCEPTED, STATE_PICKED_UP] or not _deadlines.has(job_id):
		return 0.0
	return maxf(0.0, float(_deadlines[job_id]) - _clock_seconds)

func reward_paid(job_id: String) -> bool:
	return _definitions.has(job_id) and GameState.has_flag(_flag(job_id, "reward_paid"))

func get_job(job_id: String) -> Dictionary:
	return _definitions.get(job_id, {}).duplicate(true)

func get_job_ids() -> Array:
	var ids := _definitions.keys()
	ids.sort()
	return ids

func get_snapshot() -> Dictionary:
	var states: Dictionary = {}
	var remaining: Dictionary = {}
	for job_id: String in get_job_ids():
		states[job_id] = get_state(job_id)
		remaining[job_id] = time_remaining(job_id)
	return {
		"clock_seconds": _clock_seconds,
		"deadlines": _deadlines.duplicate(true),
		"states": states,
		"time_remaining": remaining,
	}

func restore_snapshot(snapshot: Dictionary) -> bool:
	var clock: Variant = snapshot.get("clock_seconds", -1.0)
	var deadlines: Variant = snapshot.get("deadlines", {})
	if not _is_number(clock) or float(clock) < 0.0 or not deadlines is Dictionary:
		return false
	var restored: Dictionary = {}
	for job_id: Variant in deadlines:
		var deadline: Variant = deadlines[job_id]
		if not _definitions.has(str(job_id)) or not _is_number(deadline) or float(deadline) < float(clock):
			return false
		restored[str(job_id)] = float(deadline)
	_clock_seconds = float(clock)
	_deadlines = restored
	_busy.clear()
	return true

func reset_clock() -> void:
	_clock_seconds = 0.0
	_deadlines.clear()
	_busy.clear()

func _past_deadline(job_id: String) -> bool:
	return _deadlines.has(job_id) and _clock_seconds >= float(_deadlines[job_id])

func _expire(job_id: String) -> bool:
	if get_state(job_id) not in [STATE_ACCEPTED, STATE_PICKED_UP] or GameState.has_flag(_flag(job_id, "expired")):
		return false
	GameState.set_flag(_flag(job_id, "expired"), true)
	_apply_consequences(_definitions[job_id].get("expiry_consequences", {}), "expiry_effects")
	Events.mission_advanced.emit(job_id, "expired")
	Events.notification_requested.emit("Courier deadline expired: " + str(_definitions[job_id]["name"]), "warning")
	return true

func _apply_relationship(definition: Dictionary) -> void:
	var delta := int(definition.get("relationship_delta", 0))
	if delta != 0:
		GameState.change_relationship(str(definition.get("relationship_id", "")), delta)

func _apply_consequences(consequences: Variant, suffix: String) -> void:
	if not consequences is Dictionary or consequences.is_empty():
		return
	var job_id := _job_for_consequences(consequences)
	if not job_id.is_empty() and GameState.has_flag(_flag(job_id, suffix)):
		return
	if not job_id.is_empty():
		GameState.set_flag(_flag(job_id, suffix), true)
	var delta := int(consequences.get("relationship_delta", 0))
	if delta != 0:
		GameState.change_relationship(str(consequences.get("relationship_id", "")), delta)
	var flag_id := str(consequences.get("flag_id", ""))
	if not flag_id.is_empty():
		GameState.set_flag(flag_id, true)

func _job_for_consequences(consequences: Dictionary) -> String:
	for job_id: String in get_job_ids():
		var definition: Dictionary = _definitions[job_id]
		if definition.get("consequences", {}) == consequences or definition.get("expiry_consequences", {}) == consequences:
			return job_id
	return ""

func _flag(job_id: String, suffix: String) -> String:
	return FLAG_PREFIX + job_id + "." + suffix

func _valid_definition(record: Variant) -> bool:
	if not record is Dictionary:
		return false
	for key: String in ["id", "name", "kind", "pickup_id", "dropoff_id", "cargo_item"]:
		if not record.get(key) is String or str(record.get(key, "")).strip_edges().is_empty():
			return false
	if record["kind"] not in ["courier", "abstract_contraband"]:
		return false
	for key: String in ["deadline_seconds", "cargo_quantity", "cash_reward"]:
		if not _is_number(record.get(key)) or float(record[key]) != floorf(float(record[key])):
			return false
	return float(record["deadline_seconds"]) > 0.0 and int(record["cargo_quantity"]) > 0 and int(record["cargo_quantity"]) <= GameState.STACK_LIMIT and int(record["cash_reward"]) > 0 and _valid_consequences(record.get("consequences", {})) and _valid_consequences(record.get("expiry_consequences", {}))

func _valid_consequences(value: Variant) -> bool:
	if not value is Dictionary:
		return false
	var delta: Variant = value.get("relationship_delta", 0)
	return _is_number(delta) and float(delta) == floorf(float(delta))

func _is_number(value: Variant) -> bool:
	return typeof(value) in [TYPE_INT, TYPE_FLOAT] and is_finite(float(value))
