extends Node

const DATA_PATH := "res://data/integration/transit.json"
const DEFAULT_CONFIG := {
	"station": {"stop_id": "commercial_broadway", "name": "COMMERCIAL-BROADWAY"},
	"mode": "SIMULATED",
	"offline_status": "OFFLINE  |  SIMULATED SCHEDULE  |  NOT LIVE",
	"offline_detail": "OFFLINE: No live transit feed connected. All times are fictional game estimates.",
	"cycle_minutes": 24,
	"arrivals": [
		{"trip_id": "sim_expo_01", "route": "EXPO", "destination": "King George", "platform": "1", "minutes": 3, "status": "SIMULATED"},
		{"trip_id": "sim_millennium_01", "route": "MILLENNIUM", "destination": "VCC-Clark", "platform": "3", "minutes": 6, "status": "SIMULATED"},
		{"trip_id": "sim_expo_02", "route": "EXPO", "destination": "Production Way", "platform": "2", "minutes": 11, "status": "SIMULATED"}
	]
}

var config: Dictionary = {}
var board: Control
var board_visible := true
var elapsed_seconds := 0.0
var last_error := ""

var _main: Node
var _layer: CanvasLayer
var _station_label: Label
var _status_label: Label
var _rows: Array[Label] = []
var _tick := 0.0

func setup(main) -> void:
	_main = main
	_initialize()

func _ready() -> void:
	_initialize()
	call_deferred("_connect_events")

func _initialize() -> void:
	if is_instance_valid(_layer):
		return
	_load_config()
	_build_ui()
	refresh()
	if is_inside_tree():
		call_deferred("_connect_events")

func _load_config() -> void:
	config = DEFAULT_CONFIG.duplicate(true)
	last_error = str(config["offline_detail"])
	if not FileAccess.file_exists(DATA_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
	if not parsed is Dictionary:
		return
	if parsed.get("station", null) is Dictionary:
		config["station"].merge(parsed["station"], true)
	if parsed.get("arrivals", null) is Array and not parsed["arrivals"].is_empty():
		config["arrivals"] = parsed["arrivals"].duplicate(true)
	for key in ["mode", "offline_status", "offline_detail", "cycle_minutes"]:
		if parsed.has(key):
			config[key] = parsed[key]
	config["mode"] = "SIMULATED"
	last_error = str(config["offline_detail"])

func _build_ui() -> void:
	_layer = CanvasLayer.new()
	_layer.name = "OfflineTransit"
	_layer.layer = 18
	add_child(_layer)
	var root_control := Control.new()
	root_control.name = "TransitRoot"
	root_control.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_layer.add_child(root_control)
	root_control.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	board = Panel.new()
	board.name = "StationArrivalBoard"
	board.position = Vector2(246, 42)
	board.size = Vector2(228, 151)
	board.mouse_filter = Control.MOUSE_FILTER_STOP
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.025, 0.035, 0.055, 0.97)
	style.border_color = Color("28d6dc")
	style.set_border_width_all(2)
	board.add_theme_stylebox_override("panel", style)
	root_control.add_child(board)

	_station_label = _label(board, Vector2(9, 5), Vector2(210, 18), 12, Color("f5e84a"))
	_status_label = _label(board, Vector2(9, 23), Vector2(210, 14), 8, Color("ffcf5a"))
	_status_label.text = str(config["offline_status"])
	var rule := ColorRect.new()
	rule.position = Vector2(8, 40)
	rule.size = Vector2(212, 1)
	rule.color = Color("287b83")
	rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
	board.add_child(rule)
	for index in range(3):
		var row := _label(board, Vector2(9, 44 + index * 28), Vector2(210, 27), 9, Color("e8dfca"))
		_rows.append(row)
	var footer := _label(board, Vector2(9, 130), Vector2(210, 14), 8, Color("83aab0"))
	footer.text = "T  HIDE BOARD   •   fictional game times"

func _label(parent: Control, at: Vector2, dimensions: Vector2, font_size: int, color: Color) -> Label:
	var label := Label.new()
	label.position = at
	label.size = dimensions
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(label)
	return label

func _connect_events() -> void:
	var events := get_node_or_null("/root/Events")
	if events != null and events.has_signal("transit_status_changed"):
		var callback := Callable(self, "_on_transit_status_changed")
		if not events.is_connected("transit_status_changed", callback):
			events.connect("transit_status_changed", callback)

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo and event.physical_keycode == KEY_T:
		toggle_board()
		get_viewport().set_input_as_handled()

func _process(delta: float) -> void:
	if get_tree().paused:
		return
	elapsed_seconds += delta
	_tick += delta
	if _tick >= 1.0:
		_tick = fmod(_tick, 1.0)
		_render_arrivals()

func refresh() -> void:
	config["mode"] = "SIMULATED"
	last_error = str(config.get("offline_detail", DEFAULT_CONFIG["offline_detail"]))
	if is_instance_valid(_status_label):
		_status_label.text = str(config.get("offline_status", DEFAULT_CONFIG["offline_status"]))
	_render_arrivals()

func get_mode() -> String:
	return "SIMULATED"

func get_last_error() -> String:
	return last_error

func get_arrivals(stop_id: String = "") -> Array:
	var station: Dictionary = config.get("station", DEFAULT_CONFIG["station"])
	if not stop_id.is_empty() and stop_id != str(station.get("stop_id", "commercial_broadway")):
		return []
	var result: Array = []
	var cycle_seconds := maxi(60, int(config.get("cycle_minutes", 24)) * 60)
	for entry: Variant in config.get("arrivals", []):
		if not entry is Dictionary:
			continue
		var arrival: Dictionary = entry.duplicate(true)
		var remaining := int(entry.get("minutes", 0)) * 60 - int(elapsed_seconds)
		while remaining < 0:
			remaining += cycle_seconds
		arrival["minutes"] = int(ceil(float(remaining) / 60.0))
		arrival["seconds"] = remaining
		arrival["status"] = "SIMULATED"
		arrival["stop_id"] = str(station.get("stop_id", "commercial_broadway"))
		result.append(arrival)
	return result

func toggle_board() -> void:
	set_board_visible(not board_visible)

func show_board() -> void:
	set_board_visible(true)

func hide_board() -> void:
	set_board_visible(false)

func set_board_visible(value: bool) -> void:
	board_visible = value
	if is_instance_valid(board):
		board.visible = value

func _render_arrivals() -> void:
	if not is_instance_valid(_station_label):
		return
	var station: Dictionary = config.get("station", DEFAULT_CONFIG["station"])
	_station_label.text = str(station.get("name", "COMMERCIAL-BROADWAY"))
	var arrivals := get_arrivals()
	for index in range(_rows.size()):
		if index >= arrivals.size():
			_rows[index].text = ""
			continue
		var arrival: Dictionary = arrivals[index]
		var timing := "DUE" if int(arrival["seconds"]) <= 0 else "%d MIN" % int(arrival["minutes"])
		_rows[index].text = "%s  %s  P%s\n%s  •  SIMULATED" % [
			str(arrival.get("route", "TRAIN")), timing, str(arrival.get("platform", "-")),
			str(arrival.get("destination", "Unknown"))
		]

func _on_transit_status_changed(_mode: String, _detail: String) -> void:
	show_board()
	refresh()
