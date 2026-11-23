extends Node

signal suspicion_changed(current: int, delta: int, reason: String)
signal wanted_level_changed(current: int, previous: int)
signal reaction_changed(reaction_id: String, level: int)
signal wanted_cleared

const CONFIG_PATH := "res://data/chaos/wanted.json"
const MAX_SUSPICION := 100
const DECAY_PER_SECOND := 5.0
const DECAY_DELAY_SECONDS := 2.0
const THRESHOLDS := [
	{"level": 0, "minimum": 0, "reaction": "unconcerned"},
	{"level": 1, "minimum": 20, "reaction": "watchful"},
	{"level": 2, "minimum": 40, "reaction": "suspicious"},
	{"level": 3, "minimum": 60, "reaction": "hostile"},
	{"level": 4, "minimum": 80, "reaction": "pursuing"},
	{"level": 5, "minimum": 100, "reaction": "lockdown"},
]

var suspicion: int:
	set(value):
		set_suspicion(value)
	get:
		return _suspicion
var wanted_level: int:
	get:
		return _wanted_level
var decay_enabled := true

var _suspicion := 0
var _wanted_level := 0
var _thresholds: Array = THRESHOLDS.duplicate(true)
var _decay_per_second := DECAY_PER_SECOND
var _decay_delay_seconds := DECAY_DELAY_SECONDS
var _decay_delay_remaining := 0.0
var _decay_fraction := 0.0

func _init() -> void:
	_load_config()

func _ready() -> void:
	var events := get_node_or_null("/root/Events")
	if events != null and not events.is_connected("run_reset", reset):
		events.connect("run_reset", reset)

func _exit_tree() -> void:
	var events := get_node_or_null("/root/Events")
	if events != null and events.is_connected("run_reset", reset):
		events.disconnect("run_reset", reset)

func _process(delta: float) -> void:
	if decay_enabled:
		advance_time(delta)

func add_suspicion(amount: int, reason: String = "") -> int:
	if amount <= 0:
		return _suspicion
	return change_suspicion(amount, reason)

func reduce_suspicion(amount: int, reason: String = "") -> int:
	if amount <= 0:
		return _suspicion
	return change_suspicion(-mini(amount, MAX_SUSPICION), reason)

func change_suspicion(delta: int, reason: String = "") -> int:
	var bounded_delta := clampi(delta, -MAX_SUSPICION, MAX_SUSPICION)
	var updated := clampi(_suspicion + bounded_delta, 0, MAX_SUSPICION)
	var actual_delta := updated - _suspicion
	if actual_delta == 0:
		return _suspicion
	var previous_level := _wanted_level
	_suspicion = updated
	_wanted_level = _level_for_suspicion(updated)
	if actual_delta > 0:
		_decay_delay_remaining = _decay_delay_seconds
		_decay_fraction = 0.0
	elif _suspicion == 0:
		_decay_delay_remaining = 0.0
		_decay_fraction = 0.0
	suspicion_changed.emit(_suspicion, actual_delta, reason)
	if _wanted_level != previous_level:
		wanted_level_changed.emit(_wanted_level, previous_level)
		reaction_changed.emit(get_reaction(), _wanted_level)
	if _suspicion == 0:
		wanted_cleared.emit()
	return _suspicion

func set_suspicion(value: int, reason: String = "set") -> int:
	return change_suspicion(clampi(value, 0, MAX_SUSPICION) - _suspicion, reason)

func decay(amount: int = 1) -> int:
	return reduce_suspicion(amount, "decay")

func advance_time(delta_seconds: float) -> int:
	if not decay_enabled or delta_seconds <= 0.0 or not is_finite(delta_seconds) or _suspicion == 0:
		return _suspicion
	var remaining := delta_seconds
	if _decay_delay_remaining > 0.0:
		var delayed := minf(remaining, _decay_delay_remaining)
		_decay_delay_remaining = maxf(0.0, _decay_delay_remaining - delayed)
		remaining -= delayed
	if remaining <= 0.0:
		return _suspicion
	_decay_fraction = minf(float(MAX_SUSPICION), _decay_fraction + remaining * _decay_per_second)
	var whole_points := floorf(_decay_fraction + 0.0000001)
	var points := mini(int(whole_points), _suspicion)
	if points <= 0:
		return _suspicion
	_decay_fraction = maxf(0.0, _decay_fraction - whole_points)
	return change_suspicion(-points, "decay")

func clear(reason: String = "cleared") -> void:
	set_suspicion(0, reason)

func reset() -> void:
	clear("reset")
	_decay_delay_remaining = 0.0
	_decay_fraction = 0.0

func get_reaction() -> String:
	return str(_thresholds[_wanted_level].get("reaction", "unconcerned"))

func get_npc_reaction() -> String:
	return get_reaction()

func get_thresholds() -> Array:
	return _thresholds.duplicate(true)

func get_snapshot() -> Dictionary:
	return {
		"suspicion": _suspicion,
		"decay_delay_remaining": _decay_delay_remaining,
		"decay_fraction": _decay_fraction,
	}

func load_snapshot(snapshot: Dictionary) -> void:
	set_suspicion(int(snapshot.get("suspicion", 0)), "load")
	var delay := float(snapshot.get("decay_delay_remaining", 0.0))
	var fraction := float(snapshot.get("decay_fraction", 0.0))
	_decay_delay_remaining = clampf(delay, 0.0, _decay_delay_seconds) if is_finite(delay) else 0.0
	_decay_fraction = clampf(fraction, 0.0, 0.999999) if is_finite(fraction) else 0.0

func _level_for_suspicion(value: int) -> int:
	var result := 0
	for threshold in _thresholds:
		if value >= int(threshold.get("minimum", 0)):
			result = int(threshold.get("level", 0))
		else:
			break
	return clampi(result, 0, _thresholds.size() - 1)

func _load_config() -> void:
	var file := FileAccess.open(CONFIG_PATH, FileAccess.READ)
	if file == null:
		return
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if not parsed is Dictionary:
		return
	var loaded_thresholds: Variant = parsed.get("thresholds", [])
	if loaded_thresholds is Array and _valid_thresholds(loaded_thresholds):
		_thresholds = loaded_thresholds.duplicate(true)
	var decay_rate := float(parsed.get("decay_per_second", DECAY_PER_SECOND))
	var decay_delay := float(parsed.get("decay_delay_seconds", DECAY_DELAY_SECONDS))
	if is_finite(decay_rate) and decay_rate > 0.0:
		_decay_per_second = decay_rate
	if is_finite(decay_delay) and decay_delay >= 0.0:
		_decay_delay_seconds = decay_delay

func _valid_thresholds(candidate: Array) -> bool:
	if candidate.size() != THRESHOLDS.size():
		return false
	for index in candidate.size():
		var threshold: Variant = candidate[index]
		if not threshold is Dictionary:
			return false
		if int(threshold.get("level", -1)) != index:
			return false
		if int(threshold.get("minimum", -1)) != int(THRESHOLDS[index]["minimum"]):
			return false
		if str(threshold.get("reaction", "")).strip_edges().is_empty():
			return false
	return true
