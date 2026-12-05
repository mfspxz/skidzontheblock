extends Node

signal setting_changed(key: String, value: Variant)
signal settings_opened
signal settings_closed

const CONFIG_PATH := "res://data/integration/quick_settings.json"
const DEFAULTS := {
	"master_volume": 0.8,
	"captions": true,
	"screen_shake": true,
	"reduced_motion": false,
	"high_contrast": false,
	"large_text": false
}

var config: Dictionary = DEFAULTS.duplicate()
var settings_open := false

var _main: Node
var _options: Dictionary = {}
var _layer: CanvasLayer
var _panel: Control
var _caption_box: PanelContainer
var _caption_label: Label
var _volume_slider: HSlider
var _volume_value: Label
var _toggles: Dictionary = {}
var _caption_seconds := 0.0
var _paused_by_settings := false
var _ready_complete := false

func setup(main) -> void:
	_main = main
	_load_options()
	_load_saved()
	if not _ready_complete:
		_build_ui()
		_connect_events()
		_ready_complete = true
	_apply_all(false)

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	if not _ready_complete:
		_load_options()
		_load_saved()
		_build_ui()
		_connect_events()
		_ready_complete = true
		_apply_all(false)

func _load_options() -> void:
	_options = DEFAULTS.duplicate()
	if not FileAccess.file_exists(CONFIG_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(CONFIG_PATH))
	if not parsed is Dictionary:
		return
	_options = parsed
	config = DEFAULTS.duplicate()
	config.merge(_options.get("defaults", {}), true)

func _load_saved() -> void:
	var saved := ConfigFile.new()
	var path := str(_options.get("storage_path", "user://quick_settings.cfg"))
	if saved.load(path) != OK:
		return
	for key in DEFAULTS:
		config[key] = saved.get_value("settings", key, config[key])
	config.master_volume = clampf(float(config.master_volume), 0.0, 1.0)
	for key in ["captions", "screen_shake", "reduced_motion", "high_contrast", "large_text"]:
		config[key] = bool(config[key])

func _save() -> void:
	var saved := ConfigFile.new()
	for key in DEFAULTS:
		saved.set_value("settings", key, config[key])
	var path := str(_options.get("storage_path", "user://quick_settings.cfg"))
	var error := saved.save(path)
	if error != OK:
		push_warning("Quick settings could not be saved (error %d)." % error)

func _apply_all(persist: bool = true) -> void:
	set_master_volume(float(config.master_volume), false)
	set_captions_enabled(bool(config.captions), false)
	set_screen_shake_enabled(bool(config.screen_shake), false)
	set_reduced_motion(bool(config.reduced_motion), false)
	set_high_contrast(bool(config.high_contrast), false)
	set_large_text(bool(config.large_text), false)
	_refresh_controls()
	if persist:
		_save()

func set_volume(value: float, persist: bool = true) -> void:
	set_master_volume(value, persist)

func set_master_volume(value: float, persist: bool = true) -> void:
	config.master_volume = clampf(value, 0.0, 1.0)
	var linear := float(config.master_volume)
	AudioServer.set_bus_volume_db(0, linear_to_db(linear) if linear > 0.0001 else -80.0)
	_refresh_controls()
	setting_changed.emit("master_volume", linear)
	if persist:
		_save()

func get_master_volume() -> float:
	return float(config.get("master_volume", 0.8))

func set_captions(enabled: bool, persist: bool = true) -> void:
	set_captions_enabled(enabled, persist)

func set_captions_enabled(enabled: bool, persist: bool = true) -> void:
	config.captions = enabled
	if not enabled:
		_caption_seconds = 0.0
		if is_instance_valid(_caption_box):
			_caption_box.hide()
	_refresh_controls()
	setting_changed.emit("captions", enabled)
	if persist:
		_save()

func are_captions_enabled() -> bool:
	return bool(config.get("captions", true))

func set_screen_shake(enabled: bool, persist: bool = true) -> void:
	set_screen_shake_enabled(enabled, persist)

func set_screen_shake_enabled(enabled: bool, persist: bool = true) -> void:
	config.screen_shake = enabled
	_notify_optional("set_screen_shake_enabled", enabled)
	_refresh_controls()
	setting_changed.emit("screen_shake", enabled)
	if persist:
		_save()

func is_screen_shake_enabled() -> bool:
	return bool(config.get("screen_shake", true))

func allow_screen_shake() -> bool:
	return is_screen_shake_enabled() and not bool(config.get("reduced_motion", false))

func set_reduced_motion(enabled: bool, persist: bool = true) -> void:
	config.reduced_motion = enabled
	_notify_optional("set_reduced_motion", enabled)
	var camera := _player_camera()
	if camera != null:
		camera.position_smoothing_enabled = not enabled
	if enabled and bool(config.screen_shake):
		_notify_optional("set_screen_shake_enabled", false)
	else:
		_notify_optional("set_screen_shake_enabled", bool(config.screen_shake))
	_refresh_controls()
	setting_changed.emit("reduced_motion", enabled)
	if persist:
		_save()

func set_high_contrast(enabled: bool, persist: bool = true) -> void:
	config.high_contrast = enabled
	_apply_accessibility()
	setting_changed.emit("high_contrast", enabled)
	if persist:
		_save()

func set_large_text(enabled: bool, persist: bool = true) -> void:
	config.large_text = enabled
	_apply_accessibility()
	setting_changed.emit("large_text", enabled)
	if persist:
		_save()

func set_accessibility(option: String, enabled: bool, persist: bool = true) -> bool:
	match option:
		"reduced_motion":
			set_reduced_motion(enabled, persist)
		"high_contrast":
			set_high_contrast(enabled, persist)
		"large_text":
			set_large_text(enabled, persist)
		_:
			return false
	return true

func get_setting(key: String, fallback: Variant = null) -> Variant:
	return config.get(key, fallback)

func get_settings() -> Dictionary:
	return config.duplicate(true)

func show_caption(text: String, seconds: float = 2.5) -> void:
	if not bool(config.captions) or not is_instance_valid(_caption_box):
		return
	_caption_label.text = text.strip_edges()
	_caption_seconds = maxf(0.1, seconds)
	_caption_box.visible = not _caption_label.text.is_empty() and not settings_open

func toggle_settings() -> void:
	if settings_open:
		close_settings()
	else:
		open_settings()

func open_settings() -> void:
	if settings_open or not is_instance_valid(_panel):
		return
	settings_open = true
	_paused_by_settings = not get_tree().paused
	if _paused_by_settings:
		get_tree().paused = true
	_release_movement()
	_refresh_controls()
	_panel.show()
	if is_instance_valid(_caption_box):
		_caption_box.hide()
	_volume_slider.grab_focus()
	settings_opened.emit()

func close_settings() -> void:
	if not settings_open:
		return
	settings_open = false
	_panel.hide()
	if _paused_by_settings and get_tree().paused:
		get_tree().paused = false
	_paused_by_settings = false
	_save()
	settings_closed.emit()

func _input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	if event.physical_keycode == KEY_F8:
		toggle_settings()
		get_viewport().set_input_as_handled()
	elif settings_open and event.physical_keycode == KEY_ESCAPE:
		close_settings()
		get_viewport().set_input_as_handled()

func _process(delta: float) -> void:
	if _caption_seconds <= 0.0:
		return
	_caption_seconds -= delta
	if _caption_seconds <= 0.0 and is_instance_valid(_caption_box):
		_caption_box.hide()

func _build_ui() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_layer = CanvasLayer.new()
	_layer.name = "QuickSettingsUI"
	_layer.layer = 70
	add_child(_layer)
	_panel = Control.new()
	_panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_layer.add_child(_panel)
	var shade := ColorRect.new()
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shade.color = Color(0.025, 0.02, 0.055, 0.97)
	_panel.add_child(shade)
	var title := _label(_panel, "QUICK SETTINGS", Rect2(24, 12, 432, 25), 19)
	title.add_theme_color_override("font_color", Color("28d6dc"))
	_volume_slider = HSlider.new()
	_volume_slider.position = Vector2(25, 53)
	_volume_slider.size = Vector2(300, 22)
	_volume_slider.min_value = 0.0
	_volume_slider.max_value = 1.0
	_volume_slider.step = 0.05
	_volume_slider.value_changed.connect(func(value: float) -> void: set_master_volume(value))
	_panel.add_child(_volume_slider)
	_volume_value = _label(_panel, "", Rect2(337, 49, 115, 26), 12)
	var keys := ["captions", "screen_shake", "reduced_motion", "high_contrast", "large_text"]
	var names := ["CAPTIONS", "SCREEN SHAKE", "REDUCED MOTION", "HIGH CONTRAST", "LARGE TEXT"]
	for index in range(keys.size()):
		var button := CheckButton.new()
		button.text = names[index]
		button.position = Vector2(24, 82 + index * 27)
		button.size = Vector2(432, 25)
		button.add_theme_font_size_override("font_size", 12)
		var key: String = keys[index]
		button.toggled.connect(func(enabled: bool) -> void: _on_toggle(key, enabled))
		_panel.add_child(button)
		_toggles[key] = button
	var close := Button.new()
	close.text = "CLOSE  [F8 / Esc]"
	close.position = Vector2(302, 226)
	close.size = Vector2(154, 27)
	close.pressed.connect(close_settings)
	_panel.add_child(close)
	_label(_panel, "Changes save automatically", Rect2(24, 230, 270, 20), 10)
	_panel.hide()
	_build_caption()

func _build_caption() -> void:
	_caption_box = PanelContainer.new()
	_caption_box.position = Vector2(30, 232)
	_caption_box.size = Vector2(420, 34)
	_caption_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var style := StyleBoxFlat.new()
	style.bg_color = Color(str(_options.get("accessibility", {}).get("caption_background", "#090712")))
	style.content_margin_left = 8
	style.content_margin_right = 8
	style.content_margin_top = 4
	style.content_margin_bottom = 4
	_caption_box.add_theme_stylebox_override("panel", style)
	_layer.add_child(_caption_box)
	_caption_label = Label.new()
	_caption_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_caption_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_caption_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_caption_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_caption_label.add_theme_font_size_override("font_size", 10)
	_caption_box.add_child(_caption_label)
	_caption_box.hide()

func _label(parent: Control, text: String, rect: Rect2, font_size: int) -> Label:
	var label := Label.new()
	label.text = text
	label.position = rect.position
	label.size = rect.size
	label.add_theme_font_size_override("font_size", font_size)
	parent.add_child(label)
	return label

func _on_toggle(key: String, enabled: bool) -> void:
	match key:
		"captions": set_captions_enabled(enabled)
		"screen_shake": set_screen_shake_enabled(enabled)
		"reduced_motion": set_reduced_motion(enabled)
		"high_contrast": set_high_contrast(enabled)
		"large_text": set_large_text(enabled)

func _refresh_controls() -> void:
	if is_instance_valid(_volume_slider):
		_volume_slider.set_value_no_signal(float(config.master_volume))
	if is_instance_valid(_volume_value):
		_volume_value.text = "VOLUME  %d%%" % roundi(float(config.master_volume) * 100.0)
	for key in _toggles:
		_toggles[key].set_pressed_no_signal(bool(config.get(key, false)))

func _connect_events() -> void:
	var events := get_node_or_null("/root/Events")
	if events == null:
		return
	if events.has_signal("audio_requested"):
		events.connect("audio_requested", _on_audio_requested)
	if events.has_signal("music_requested"):
		events.connect("music_requested", _on_music_requested)
	if events.has_signal("dialogue_requested"):
		events.connect("dialogue_requested", _on_dialogue_requested)

func _on_audio_requested(cue_id: String) -> void:
	var labels: Dictionary = _options.get("captions", {})
	show_caption("[%s]" % str(labels.get(cue_id, cue_id.replace("_", " ").capitalize())))

func _on_music_requested(cue_id: String) -> void:
	var labels: Dictionary = _options.get("captions", {})
	show_caption("[Music: %s]" % str(labels.get(cue_id, cue_id.replace("_", " ").capitalize())), 3.0)

func _on_dialogue_requested(npc_id: String, lines: Array) -> void:
	if lines.is_empty():
		return
	var line: Variant = lines[0]
	var text := str(line.get("text", "")) if line is Dictionary else str(line)
	var speaker := str(line.get("speaker", npc_id)) if line is Dictionary else npc_id
	show_caption("%s: %s" % [speaker.to_upper(), text], 4.0)

func _notify_optional(method: String, value: bool) -> void:
	var targets: Array = [_main, _player_camera()]
	for target in targets:
		if is_instance_valid(target) and target.has_method(method):
			target.call(method, value)

func _player_camera() -> Camera2D:
	if not is_instance_valid(_main):
		return null
	var player: Variant = _main.get("player")
	if not is_instance_valid(player):
		return null
	for child in player.get_children():
		if child is Camera2D:
			return child
	return null

func _apply_accessibility() -> void:
	var large := bool(config.large_text)
	var contrast := bool(config.high_contrast)
	var controls: Array = []
	if is_instance_valid(_main):
		var hud: Variant = _main.get("hud")
		if is_instance_valid(hud):
			controls.append(hud)
	if is_instance_valid(_panel):
		controls.append(_panel)
	for root in controls:
		_style_tree(root, large, contrast)

func _style_tree(node: Node, large: bool, contrast: bool) -> void:
	if node is Label or node is Button or node is CheckButton:
		var control := node as Control
		if not control.has_meta("quick_settings_font_size"):
			var original := control.get_theme_font_size("font_size")
			control.set_meta("quick_settings_font_size", original)
		var base := int(control.get_meta("quick_settings_font_size"))
		control.add_theme_font_size_override("font_size", roundi(base * 1.2) if large else base)
		if node is Label:
			if not control.has_meta("quick_settings_font_color"):
				control.set_meta("quick_settings_font_color", control.get_theme_color("font_color"))
			var original_color: Color = control.get_meta("quick_settings_font_color")
			control.add_theme_color_override("font_color", Color.WHITE if contrast else original_color)
	for child in node.get_children():
		_style_tree(child, large, contrast)

func _release_movement() -> void:
	for action in ["move_left", "move_right", "move_up", "move_down", "run", "sprint", "action"]:
		if InputMap.has_action(action):
			Input.action_release(action)
