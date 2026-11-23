extends Node

var journal_open := false
var current_page := 0

var _main: Node
var _layer: CanvasLayer
var _root: Control
var _title: Label
var _body: RichTextLabel
var _page_hint: Label
var _missions_button: Button
var _controls_button: Button
var _paused_by_journal := false
var _met_neighbor := false

func setup(main) -> void:
	_main = main
	if is_instance_valid(_body):
		_refresh()

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_build_ui()
	Events.cash_changed.connect(_on_state_changed)
	Events.inventory_changed.connect(_on_inventory_changed)
	Events.favor_completed.connect(_on_favor_completed)
	Events.dialogue_finished.connect(_on_dialogue_finished)
	Events.run_reset.connect(_on_run_reset)
	_refresh()

func _build_ui() -> void:
	_layer = CanvasLayer.new()
	_layer.layer = 30
	add_child(_layer)
	_root = Control.new()
	_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_root.mouse_filter = Control.MOUSE_FILTER_STOP
	_layer.add_child(_root)

	var shade := ColorRect.new()
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shade.color = Color(0.025, 0.02, 0.055, 0.96)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(shade)

	var accent := ColorRect.new()
	accent.position = Vector2(20, 17)
	accent.size = Vector2(4, 27)
	accent.color = Color("f5e84a")
	accent.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(accent)
	_title = _label(Vector2(32, 15), Vector2(280, 30), 20, Color("28d6dc"))

	_missions_button = _button("1  MISSIONS", Rect2(266, 17, 88, 25), 0)
	_controls_button = _button("2  CONTROLS", Rect2(360, 17, 96, 25), 1)

	var rule := ColorRect.new()
	rule.position = Vector2(20, 49)
	rule.size = Vector2(440, 1)
	rule.color = Color("28d6dc")
	rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(rule)

	_body = RichTextLabel.new()
	_body.position = Vector2(25, 57)
	_body.size = Vector2(430, 169)
	_body.bbcode_enabled = true
	_body.scroll_active = true
	_body.selection_enabled = false
	_body.focus_mode = Control.FOCUS_NONE
	_body.mouse_filter = Control.MOUSE_FILTER_STOP
	_body.add_theme_font_size_override("normal_font_size", 12)
	_body.add_theme_font_size_override("bold_font_size", 12)
	_body.add_theme_color_override("default_color", Color("e8dfca"))
	_root.add_child(_body)

	_page_hint = _label(Vector2(24, 235), Vector2(432, 24), 10, Color("f5e84a"))
	_page_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_page_hint.text = "J / Esc  Close    Tab / 1 / 2  Page    Up / Down  Scroll"
	var close_button := _button("CLOSE  [J]", Rect2(382, 239, 74, 20), -1)
	close_button.add_theme_font_size_override("font_size", 9)
	_page_hint.size.x = 348
	_root.visible = false

func _input(event: InputEvent) -> void:
	if not is_instance_valid(_root):
		return
	if InputMap.has_action("journal") and event.is_action_pressed("journal") and not event.is_echo():
		toggle_journal()
		get_viewport().set_input_as_handled()
		return
	if not journal_open or not event is InputEventKey:
		return
	if not event.pressed or event.echo:
		return
	match event.physical_keycode:
		KEY_ESCAPE:
			close_journal()
		KEY_TAB, KEY_LEFT, KEY_RIGHT:
			set_page(1 - current_page)
		KEY_1, KEY_KP_1:
			set_page(0)
		KEY_2, KEY_KP_2:
			set_page(1)
		KEY_UP:
			_scroll(-12.0)
		KEY_DOWN:
			_scroll(12.0)
		KEY_PAGEUP:
			_scroll(-120.0)
		KEY_PAGEDOWN:
			_scroll(120.0)
		KEY_HOME:
			_body.get_v_scroll_bar().value = 0
		KEY_END:
			_body.get_v_scroll_bar().value = _body.get_v_scroll_bar().max_value
		_:
			return
	get_viewport().set_input_as_handled()

func toggle_journal() -> void:
	if journal_open:
		close_journal()
	else:
		open_journal()

func open_journal() -> void:
	if journal_open or not is_instance_valid(_root):
		return
	if is_instance_valid(_main) and is_instance_valid(_main.get("hud")) and _main.hud.dialogue_active:
		return
	journal_open = true
	_paused_by_journal = not get_tree().paused
	if _paused_by_journal:
		get_tree().paused = true
	for action in ["move_left", "move_right", "move_up", "move_down", "run", "sprint", "action"]:
		if InputMap.has_action(action):
			Input.action_release(action)
	_root.visible = true
	_refresh()
	_missions_button.grab_focus()

func close_journal() -> void:
	if not journal_open:
		return
	journal_open = false
	_root.visible = false
	if _paused_by_journal and get_tree().paused:
		get_tree().paused = false
	_paused_by_journal = false

func set_page(page: int) -> void:
	current_page = clampi(page, 0, 1)
	_refresh()

func _refresh() -> void:
	if not is_instance_valid(_body):
		return
	_title.text = "BLOCK JOURNAL"
	_missions_button.modulate = Color.WHITE if current_page == 0 else Color(0.65, 0.65, 0.7)
	_controls_button.modulate = Color.WHITE if current_page == 1 else Color(0.65, 0.65, 0.7)
	if current_page == 0:
		_body.text = _mission_text()
	else:
		_body.text = _controls_text()
	_body.get_v_scroll_bar().value = 0

func _mission_text() -> String:
	var item_count := 0
	for quantity in GameState.inventory.values():
		item_count += maxi(0, int(quantity))
	var favors_done := GameState.favors.values().count(true)
	var text := "[color=#f5e84a][b]FIRST NIGHT ON THE BLOCK[/b][/color]\n"
	text += "Ordinary goals for getting settled in East Vancouver.\n\n"
	text += _goal("Talk to a neighbor", _met_neighbor or not GameState.relationships.is_empty())
	text += _goal("Pick up a useful item", item_count > 0)
	text += _goal("Complete a neighborly favor", favors_done > 0)
	text += _goal("Build a $100 stake", GameState.cash >= 100)
	text += "\n[color=#28d6dc][b]POCKET NOTES[/b][/color]\n"
	text += "Cash: $%d    Health: %d/%d\n" % [GameState.cash, GameState.health, GameState.max_health]
	text += "Favors completed: %d\n\n" % favors_done
	text += "Walk the block, speak with neighbors, and visit marked shops.\n"
	text += "Goals update as you play. Completed favors stay checked."
	return text

func _controls_text() -> String:
	return "[color=#f5e84a][b]ON THE STREET[/b][/color]\nWASD / Arrow keys   Move\nShift   Run\nCtrl   Sprint\nE   Talk, shop, or continue dialogue\nSpace   Action\n\n[color=#28d6dc][b]GAME & AUDIO[/b][/color]\nJ   Open or close this journal\nM   Mute or unmute audio\nEsc   Close journal / pause or resume\nF10   Quit\n\n[color=#f5e84a][b]READING THIS JOURNAL[/b][/color]\nTab / Left / Right   Switch page\n1 / 2   Missions / Controls\nUp / Down   Scroll\nPgUp / PgDn   Scroll faster\nHome / End   Top / bottom\nMouse wheel and buttons also work.\n\nTip: dialogue pauses the journal shortcut until you finish reading."

func _goal(text: String, complete: bool) -> String:
	var color := "#28d6dc" if complete else "#e8dfca"
	var mark := "[DONE]" if complete else "[    ]"
	return "[color=%s]%s %s[/color]\n" % [color, mark, text]

func _scroll(amount: float) -> void:
	_body.get_v_scroll_bar().value += amount

func _button(text: String, rect: Rect2, page: int) -> Button:
	var button := Button.new()
	button.text = text
	button.position = rect.position
	button.size = rect.size
	button.focus_mode = Control.FOCUS_ALL
	button.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	button.add_theme_font_size_override("font_size", 10)
	button.add_theme_color_override("font_color", Color("e8dfca"))
	button.add_theme_color_override("font_focus_color", Color("f5e84a"))
	_root.add_child(button)
	if page < 0:
		button.pressed.connect(close_journal)
	else:
		button.pressed.connect(set_page.bind(page))
	return button

func _label(at: Vector2, dimensions: Vector2, font_size: int, color: Color) -> Label:
	var label := Label.new()
	label.position = at
	label.size = dimensions
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(label)
	return label

func _on_state_changed(_balance: int, _delta: int, _reason: String) -> void:
	if journal_open:
		_refresh()

func _on_inventory_changed(_item_id: String, _quantity: int) -> void:
	if journal_open:
		_refresh()

func _on_favor_completed(_favor_id: String) -> void:
	if journal_open:
		_refresh()

func _on_dialogue_finished(_npc_id: String) -> void:
	_met_neighbor = true
	if journal_open:
		_refresh()

func _on_run_reset() -> void:
	_met_neighbor = false
	if journal_open:
		_refresh()

func _exit_tree() -> void:
	if _paused_by_journal and is_instance_valid(get_tree()):
		get_tree().paused = false
