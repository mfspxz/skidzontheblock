extends Control

var state_label: Label
var location_label: Label
var prompt_label: Label
var notification_panel: ColorRect
var notification_label: Label
var dialogue_panel: ColorRect
var dialogue_label: Label
var pause_panel: ColorRect
var dialogue_active := false
var _npc_id := ""
var _lines: Array = []
var _line_index := 0
var _notification_serial := 0

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_build()
	Events.cash_changed.connect(_on_cash_changed)
	Events.health_changed.connect(_on_health_changed)
	Events.notification_requested.connect(show_notification)
	Events.dialogue_requested.connect(show_dialogue)
	Events.run_reset.connect(_sync_state)
	_sync_state()

func _build() -> void:
	_add_rect(Vector2(6, 6), Vector2(468, 31), Color(0.09, 0.08, 0.15, 0.92))
	state_label = _add_label(Vector2(13, 10), Vector2(275, 23), 14)
	location_label = _add_label(Vector2(287, 11), Vector2(180, 21), 10)
	location_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	location_label.text = "EAST VANCOUVER"
	prompt_label = _add_label(Vector2(30, 190), Vector2(420, 22), 12)
	prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt_label.add_theme_color_override("font_color", Color("f5e84a"))
	notification_panel = _add_rect(Vector2(45, 42), Vector2(390, 30), Color(0.09, 0.08, 0.15, 0.94))
	notification_label = _add_label(Vector2(53, 47), Vector2(374, 21), 11)
	notification_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	notification_panel.visible = false
	notification_label.visible = false
	dialogue_panel = _add_rect(Vector2(20, 137), Vector2(440, 91), Color(0.09, 0.08, 0.15, 0.97))
	dialogue_panel.visible = false
	dialogue_label = _add_label(Vector2(31, 146), Vector2(418, 73), 12)
	dialogue_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	dialogue_label.visible = false
	pause_panel = _add_rect(Vector2.ZERO, Vector2(480, 270), Color(0.04, 0.03, 0.08, 0.9))
	var pause_label = _add_label(Vector2(70, 92), Vector2(340, 86), 17)
	pause_label.text = "PAUSED\n\nEsc  Resume    F10  Quit"
	pause_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pause_label.add_theme_color_override("font_color", Color("28d6dc"))
	pause_panel.visible = false
	pause_label.visible = false
	pause_panel.set_meta("label", pause_label)

func set_location(location: String) -> void:
	if is_instance_valid(location_label):
		location_label.text = location.to_upper()

func set_prompt(text: String) -> void:
	if is_instance_valid(prompt_label):
		prompt_label.text = text

func show_dialogue(npc_id: String, lines: Array) -> void:
	_npc_id = npc_id
	_lines = lines.duplicate(true)
	if _lines.is_empty():
		_lines = ["..."]
	_line_index = 0
	dialogue_active = true
	_notification_serial += 1
	notification_panel.visible = false
	notification_label.visible = false
	dialogue_panel.visible = true
	dialogue_label.visible = true
	_update_dialogue()

func advance_dialogue() -> void:
	if not dialogue_active:
		return
	_line_index += 1
	if _line_index >= _lines.size():
		dialogue_active = false
		dialogue_panel.visible = false
		dialogue_label.visible = false
		Events.dialogue_finished.emit(_npc_id)
		return
	_update_dialogue()

func show_notification(text: String, tone: String = "info") -> void:
	_notification_serial += 1
	var serial := _notification_serial
	notification_label.text = text
	notification_label.add_theme_color_override("font_color", Color("f5e84a") if tone == "warning" else Color("e8dfca"))
	notification_panel.visible = not dialogue_active
	notification_label.visible = not dialogue_active
	await get_tree().create_timer(3.0, true).timeout
	if serial == _notification_serial and not dialogue_active:
		notification_panel.visible = false
		notification_label.visible = false

func set_paused(paused: bool) -> void:
	pause_panel.visible = paused
	pause_panel.get_meta("label").visible = paused

func _update_dialogue() -> void:
	var line = _lines[_line_index]
	var text := str(line)
	if line is Dictionary:
		text = "%s: %s" % [line.get("speaker", _npc_id), line.get("text", "")]
	dialogue_label.text = "%s\n%s\n\nE  Continue" % [_npc_id.to_upper(), text]

func _sync_state() -> void:
	_on_cash_changed(GameState.cash, 0, "sync")
	_on_health_changed(GameState.health, GameState.max_health)

func _on_cash_changed(balance: int, _delta: int, _reason: String) -> void:
	if is_instance_valid(state_label):
		state_label.text = "$%d   HP %d/%d" % [balance, GameState.health, GameState.max_health]

func _on_health_changed(current: int, maximum: int) -> void:
	if is_instance_valid(state_label):
		state_label.text = "$%d   HP %d/%d" % [GameState.cash, current, maximum]

func _add_rect(at: Vector2, size: Vector2, color: Color) -> ColorRect:
	var panel := ColorRect.new()
	panel.position = at
	panel.size = size
	panel.color = color
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(panel)
	return panel

func _add_label(at: Vector2, size: Vector2, font_size: int) -> Label:
	var label := Label.new()
	label.position = at
	label.size = size
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", Color("e8dfca"))
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(label)
	return label
