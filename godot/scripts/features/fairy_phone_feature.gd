extends Node

const DATA_PATH := "res://data/features/fairy_phone.json"
const COMPLETED_FLAG := "fairy_phone.completed"
const LANES := [146.0, 190.0, 234.0, 278.0, 322.0]
const TUNE_TARGETS := [0.5, 0.25, 0.75]

var main: Node
var state: Node
var phone: FairyPhoneProp
var active := false
var stage := 0
var digits: Array = [0, 0, 0]
var selected_digit := 0
var catches := 0
var drops := 0
var spark_y := 70.0
var receiver_lane := 2
var tune_hits := 0
var tune_phase := 0.0
var tune_needle := 0.5
var reward_granted := false
var config: Dictionary = {}

var _layer: CanvasLayer
var _room: Control
var _art: FairyPhoneArt
var _speaker: Label
var _status: Label
var _primary: Button
var _left: Button
var _right: Button
var _up: Button
var _down: Button
var _controls_were_enabled := true
var _setup_complete := false

class FairyPhoneProp:
	extends Node2D
	var feature: Node

	func _ready() -> void:
		add_to_group("interactable")
		z_index = 5

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(actor) and global_position.distance_to(actor.global_position) <= 72.0

	func interact(_actor: Node) -> void:
		if is_instance_valid(feature):
			feature.open_phone()

	func interaction_prompt() -> String:
		return "E  Answer the fairy phone  /  F8 anywhere"

	func _draw() -> void:
		draw_rect(Rect2(-11, 8, 22, 4), Color(0.03, 0.02, 0.05, 0.4))
		draw_rect(Rect2(-9, -13, 18, 23), Color("35145d"))
		draw_rect(Rect2(-7, -11, 14, 12), Color("e927a9"))
		draw_rect(Rect2(-5, -9, 10, 7), Color("171426"))
		draw_rect(Rect2(-3, -7, 6, 3), Color("28d6dc"))
		draw_rect(Rect2(-10, -17, 20, 5), Color("e8dfca"))
		draw_rect(Rect2(-13, -16, 4, 7), Color("e8dfca"))
		draw_rect(Rect2(9, -16, 4, 7), Color("e8dfca"))
		draw_rect(Rect2(-15, -9, 4, 2), Color("f5e84a"))
		draw_rect(Rect2(11, -12, 5, 2), Color("f5e84a"))
		draw_rect(Rect2(-3, 2, 6, 6), Color("c89052"))
		draw_rect(Rect2(-1, 4, 2, 2), Color("171426"))

class FairyPhoneArt:
	extends Control
	var feature: Node

	func _draw() -> void:
		draw_rect(Rect2(0, 0, 480, 270), Color(0.035, 0.025, 0.075, 0.97))
		for x in range(0, 480, 24):
			draw_rect(Rect2(x, 0, 1, 270), Color(0.15, 0.09, 0.22, 0.35))
		for y in range(0, 270, 24):
			draw_rect(Rect2(0, y, 480, 1), Color(0.15, 0.09, 0.22, 0.35))
		draw_rect(Rect2(12, 10, 456, 250), Color("e927a9"), false, 2.0)
		draw_rect(Rect2(16, 14, 448, 242), Color("28d6dc"), false, 1.0)
		draw_rect(Rect2(58, 77, 48, 14), Color("e927a9"))
		draw_rect(Rect2(50, 81, 64, 6), Color("e927a9"))
		draw_rect(Rect2(366, 77, 48, 14), Color("e927a9"))
		draw_rect(Rect2(366, 81, 64, 6), Color("e927a9"))
		if feature == null:
			return
		match feature.stage:
			1:
				for index in range(3):
					var at := Vector2(179 + index * 42, 94)
					var selected: bool = index == feature.selected_digit
					draw_rect(Rect2(at, Vector2(34, 42)), Color("f5e84a") if selected else Color("5b376e"))
					draw_rect(Rect2(at + Vector2(3, 3), Vector2(28, 36)), Color("171426"))
					draw_string(ThemeDB.fallback_font, at + Vector2(10, 29), str(feature.digits[index]), HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Color("e8dfca"))
				draw_rect(Rect2(233, 143, 2, 12), Color("28d6dc"))
				draw_circle(Vector2(234, 161), 7, Color("e927a9"))
			2:
				draw_rect(Rect2(122, 74, 224, 92), Color("171426"))
				for lane_x in LANES:
					draw_rect(Rect2(lane_x, 76, 1, 86), Color("35145d"))
				var spark_lane: int = (feature.drops * 2 + 1) % LANES.size()
				var spark_x: float = LANES[spark_lane]
				draw_rect(Rect2(spark_x - 5, feature.spark_y - 5, 10, 10), Color("f5e84a"))
				draw_rect(Rect2(spark_x - 2, feature.spark_y - 9, 4, 18), Color("e927a9"))
				var receiver_x: float = LANES[feature.receiver_lane]
				draw_rect(Rect2(receiver_x - 15, 151, 30, 6), Color("28d6dc"))
				draw_rect(Rect2(receiver_x - 18, 149, 5, 10), Color("e8dfca"))
				draw_rect(Rect2(receiver_x + 13, 149, 5, 10), Color("e8dfca"))
			3:
				draw_rect(Rect2(103, 102, 262, 30), Color("171426"))
				draw_rect(Rect2(111, 117, 246, 3), Color("5b376e"))
				var target: float = TUNE_TARGETS[mini(feature.tune_hits, TUNE_TARGETS.size() - 1)]
				draw_rect(Rect2(111 + (target - 0.09) * 246, 108, 0.18 * 246, 21), Color(0.16, 0.84, 0.86, 0.35))
				var needle_x: float = 111 + feature.tune_needle * 246
				draw_rect(Rect2(needle_x - 2, 104, 4, 29), Color("f5e84a"))
				for hit in range(3):
					draw_circle(Vector2(218 + hit * 16, 151), 5, Color("e927a9") if hit < feature.tune_hits else Color("5b376e"))
			4:
				draw_rect(Rect2(183, 91, 102, 62), Color("c89052"))
				draw_rect(Rect2(188, 96, 92, 52), Color("35145d"))
				draw_circle(Vector2(234, 121), 20, Color("f5e84a"))
				draw_circle(Vector2(243, 114), 18, Color("35145d"))
				draw_rect(Rect2(224, 143, 20, 3), Color("e927a9"))
			_:
				draw_rect(Rect2(159, 91, 150, 61), Color("35145d"))
				draw_rect(Rect2(169, 101, 130, 41), Color("171426"))
				draw_rect(Rect2(151, 83, 166, 13), Color("e8dfca"))
				draw_rect(Rect2(145, 85, 14, 25), Color("e8dfca"))
				draw_rect(Rect2(309, 85, 14, 25), Color("e8dfca"))
				draw_circle(Vector2(234, 121), 13, Color("e927a9"))
				draw_circle(Vector2(234, 121), 6, Color("28d6dc"))

func setup(main_node: Node) -> void:
	if _setup_complete:
		return
	_setup_complete = true
	main = main_node
	state = get_node_or_null("/root/GameState")
	_load_data()
	_build_phone()
	_build_ui()
	var events := get_node_or_null("/root/Events")
	if events != null and events.has_signal("notification_requested"):
		events.emit_signal("notification_requested", "A fairy phone rings near spawn. F8 answers it anywhere.", "info")

func _load_data() -> void:
	config = {
		"title": "THE FAIRY PHONE",
		"phone_offset": [-36, -12],
		"dial_solution": [4, 1, 3],
		"catches_required": 4,
		"tune_hits_required": 3,
		"reward": {"cash": 25, "item_id": "fairy_phone_token", "flag": "fairy_phone.reward_claimed"},
		"intro": ["FAIRY: Four gulls, one moon, three alarms. Call me."],
		"catch_dialogue": "Catch four falling ring-tones.",
		"tune_dialogue": "Hold the note inside the glowing pocket three times.",
		"outro": "The fairy pays in cash and one brass moon token.",
	}
	if not FileAccess.file_exists(DATA_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(DATA_PATH))
	if parsed is Dictionary:
		for key in parsed:
			config[key] = parsed[key]

func _build_phone() -> void:
	if not is_instance_valid(main):
		return
	phone = FairyPhoneProp.new()
	phone.name = "FairyPhone"
	phone.feature = self
	var parent: Node = main.get("actors") if main.get("actors") is Node else self
	parent.add_child(phone)
	var spawn := Vector2(560, 360)
	var world: Variant = main.get("world")
	if world != null and world.has_method("get_spawn"):
		spawn = world.get_spawn()
	var offset: Array = config.get("phone_offset", [-36, -12])
	phone.position = spawn + Vector2(float(offset[0]), float(offset[1]))

func _build_ui() -> void:
	_layer = CanvasLayer.new()
	_layer.layer = 24
	add_child(_layer)
	_room = Control.new()
	_room.name = "FairyPhoneUI"
	_room.size = Vector2(480, 270)
	_room.mouse_filter = Control.MOUSE_FILTER_STOP
	_layer.add_child(_room)
	_art = FairyPhoneArt.new()
	_art.feature = self
	_art.size = Vector2(480, 270)
	_art.mouse_filter = Control.MOUSE_FILTER_STOP
	_room.add_child(_art)
	var title := _label(str(config.get("title", "THE FAIRY PHONE")), Rect2(28, 20, 424, 24), 15, Color("f5e84a"))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_speaker = _label("", Rect2(92, 47, 296, 42), 10, Color("e8dfca"))
	_speaker.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_speaker.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_status = _label("", Rect2(72, 172, 336, 35), 10, Color("28d6dc"))
	_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_left = _button("<", Rect2(89, 214, 40, 30), func() -> void: move_selection(-1))
	_right = _button(">", Rect2(351, 214, 40, 30), func() -> void: move_selection(1))
	_up = _button("+", Rect2(139, 214, 40, 30), func() -> void: adjust_digit(1))
	_down = _button("-", Rect2(184, 214, 40, 30), func() -> void: adjust_digit(-1))
	_primary = _button("ANSWER [E]", Rect2(236, 214, 105, 30), primary_action)
	_room.hide()

func _label(text: String, rect: Rect2, font_size: int, color: Color) -> Label:
	var label := Label.new()
	label.text = text
	label.position = rect.position
	label.size = rect.size
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_room.add_child(label)
	return label

func _button(text: String, rect: Rect2, action: Callable) -> Button:
	var button := Button.new()
	button.text = text
	button.position = rect.position
	button.size = rect.size
	button.focus_mode = Control.FOCUS_NONE
	button.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	button.add_theme_font_size_override("font_size", 11)
	button.pressed.connect(action)
	_room.add_child(button)
	return button

func open_phone() -> bool:
	if active or not is_instance_valid(_room):
		return false
	active = true
	stage = 0
	digits = [0, 0, 0]
	selected_digit = 0
	catches = 0
	drops = 0
	tune_hits = 0
	tune_phase = 0.0
	reward_granted = false
	if is_instance_valid(main) and is_instance_valid(main.get("player")):
		_controls_were_enabled = bool(main.player.get("controls_enabled"))
		main.player.set("controls_enabled", false)
	_room.show()
	_refresh_ui()
	return true

func close_phone() -> void:
	if not active:
		return
	active = false
	if is_instance_valid(main) and is_instance_valid(main.get("player")):
		main.player.set("controls_enabled", _controls_were_enabled)
	_room.hide()

func move_selection(direction: int) -> void:
	if not active:
		return
	if stage == 1:
		selected_digit = posmod(selected_digit + direction, 3)
	elif stage == 2:
		receiver_lane = clampi(receiver_lane + direction, 0, LANES.size() - 1)
	_art.queue_redraw()

func adjust_digit(direction: int) -> void:
	if not active or stage != 1:
		return
	digits[selected_digit] = posmod(int(digits[selected_digit]) + direction, 10)
	_art.queue_redraw()

func primary_action() -> void:
	if not active:
		return
	match stage:
		0:
			stage = 1
			_speaker.text = str(config.get("intro", ["Dial the number."])[-1])
		1:
			var solution: Array = config.get("dial_solution", [4, 1, 3])
			var solved := solution.size() == 3
			for index in range(3):
				if solved and int(digits[index]) != int(solution[index]):
					solved = false
			if solved:
				stage = 2
				catches = 0
				drops = 0
				spark_y = 70.0
				receiver_lane = 2
				_speaker.text = str(config.get("catch_dialogue", "Catch the falling ring-tones."))
			else:
				_status.text = "A goose says: wrong number. Follow the gull / moon / alarm clue."
				_art.queue_redraw()
				return
		3:
			var target: float = TUNE_TARGETS[mini(tune_hits, TUNE_TARGETS.size() - 1)]
			if absf(tune_needle - target) <= 0.09:
				tune_hits += 1
				_status.text = "Clean note %d/%d" % [tune_hits, int(config.get("tune_hits_required", 3))]
				if tune_hits >= int(config.get("tune_hits_required", 3)):
					_finish_call()
			else:
				_status.text = "Static! Wait for the needle to enter cyan, then HOLD."
		4:
			close_phone()
			return
	_refresh_ui()

func _process(delta: float) -> void:
	if not active:
		return
	if stage == 2:
		spark_y += delta * 46.0
		if spark_y >= 151.0:
			var spark_lane := (drops * 2 + 1) % LANES.size()
			if spark_lane == receiver_lane:
				catches += 1
				_status.text = "Ring-tone caught: %d/%d" % [catches, int(config.get("catches_required", 4))]
			else:
				_status.text = "It escaped. The next one is already falling."
			drops += 1
			spark_y = 70.0
			if catches >= int(config.get("catches_required", 4)):
				stage = 3
				tune_phase = 0.0
				tune_needle = 0.5
				_speaker.text = str(config.get("tune_dialogue", "Tune the final note."))
				_refresh_ui()
	elif stage == 3:
		tune_phase += delta
		tune_needle = (sin(tune_phase * 2.8) + 1.0) * 0.5
	_art.queue_redraw()

func _refresh_ui() -> void:
	if not is_instance_valid(_room):
		return
	_left.visible = stage in [1, 2]
	_right.visible = stage in [1, 2]
	_up.visible = stage == 1
	_down.visible = stage == 1
	_primary.visible = stage != 2
	match stage:
		0:
			var lines: Array = config.get("intro", ["The fairy is waiting."])
			_speaker.text = "\n".join(lines.slice(0, 2))
			_status.text = "A collect call from somewhere under the sky."
			_primary.text = "ANSWER [E]"
		1:
			_status.text = "Left/right select  |  Up/down dial  |  E calls"
			_primary.text = "CALL [E]"
		2:
			_status.text = "A/D or arrows move the receiver. Catch the falling star."
		3:
			_status.text = "E / SPACE / HOLD inside cyan. Three clean notes."
			_primary.text = "HOLD [E]"
		4:
			_speaker.text = str(config.get("outro", "The line goes quiet."))
			_primary.text = "HANG UP [E]"
	_art.queue_redraw()

func _finish_call() -> void:
	if not is_instance_valid(state):
		_status.text = "The reward ledger is unavailable. Hang up and try again."
		return
	stage = 4
	state.set_flag(COMPLETED_FLAG, true)
	var reward: Dictionary = config.get("reward", {})
	var flag := str(reward.get("flag", "fairy_phone.reward_claimed"))
	reward_granted = bool(state.flags.get(flag, false))
	if not reward_granted:
		var item_id := str(reward.get("item_id", "fairy_phone_token"))
		if state.item_count(item_id) >= 99:
			_status.text = "Your pockets are too full for the moon token. No reward spent; try again."
		else:
			state.add_item(item_id, 1)
			state.earn(int(reward.get("cash", 25)), "fairy_phone")
			state.set_flag(flag, true)
			reward_granted = true
			_status.text = "+$%d  +1 %s  |  Reward is once per run." % [int(reward.get("cash", 25)), item_id.replace("_", " ").to_upper()]
	else:
		_status.text = "The fairy remembers you. Encore complete; no duplicate reward."
	_refresh_ui()

func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	if not active:
		if event.physical_keycode == KEY_F8 or event.keycode == KEY_F8:
			open_phone()
			get_viewport().set_input_as_handled()
		return
	if event.physical_keycode == KEY_ESCAPE or event.keycode == KEY_ESCAPE:
		close_phone()
	elif event.is_action_pressed("move_left"):
		move_selection(-1)
	elif event.is_action_pressed("move_right"):
		move_selection(1)
	elif event.is_action_pressed("move_up"):
		adjust_digit(1)
	elif event.is_action_pressed("move_down"):
		adjust_digit(-1)
	elif event.is_action_pressed("interact") or event.is_action_pressed("action"):
		primary_action()
	else:
		return
	get_viewport().set_input_as_handled()

func _exit_tree() -> void:
	if active and is_instance_valid(main) and is_instance_valid(main.get("player")):
		main.player.set("controls_enabled", _controls_were_enabled)
