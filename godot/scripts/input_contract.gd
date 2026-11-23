extends RefCounted
class_name InputContract

static func configure() -> void:
	_bind("move_left", [KEY_A, KEY_LEFT])
	_bind("move_right", [KEY_D, KEY_RIGHT])
	_bind("move_up", [KEY_W, KEY_UP])
	_bind("move_down", [KEY_S, KEY_DOWN])
	_bind("run", [KEY_SHIFT])
	_bind("sprint", [KEY_CTRL])
	_bind("interact", [KEY_E])
	_bind("action", [KEY_SPACE])
	_bind("journal", [KEY_J])
	_bind("mute", [KEY_M])
	_bind("pause", [KEY_ESCAPE])
	_bind("quit", [KEY_F10])

static func _bind(action: StringName, keys: Array) -> void:
	if not InputMap.has_action(action):
		InputMap.add_action(action, 0.2)
	for key in keys:
		var event := InputEventKey.new()
		event.physical_keycode = key
		if not InputMap.action_has_event(action, event):
			InputMap.action_add_event(action, event)
