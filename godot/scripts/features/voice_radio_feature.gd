extends Node

signal playback_started(scene_id: String)
signal playback_finished(scene_id: String)

const MANIFEST_PATH := "res://data/audio/voice_manifest.json"
const CHARACTER_PITCH := {
	"dave": 0.92, "roland": 0.78, "marty": 1.18, "rita": 0.86,
	"devon": 1.22, "mira": 0.95, "eileen": 1.08, "darren": 0.82,
	"sledge": 0.88, "nina": 1.12, "harv": 0.84, "announcer": 1.04,
	"jo": 0.96, "len": 0.9, "gloria": 1.0
}

@onready var voice: AudioStreamPlayer = $Voice
@onready var panel: PanelContainer = $RadioUI/Panel
@onready var title: Label = $RadioUI/Panel/Margin/Content/Title
@onready var subtitle: Label = $RadioUI/Panel/Margin/Content/Subtitle
@onready var status: Label = $RadioUI/Panel/Margin/Content/Controls/Status

var main: Node
var clips: Array = []
var scenes: Dictionary = {}
var voices: Dictionary = {}
var queue: Array = []
var cursor := 0
var current_scene := ""
var playing := false
var _speaker_turns: Dictionary = {}
var _events_connected := false

func setup(main_node: Node) -> void:
	main = main_node

func _ready() -> void:
	_load_manifest()
	voice.finished.connect(advance)
	$RadioUI/Panel/Margin/Content/Controls/Next.pressed.connect(advance)
	$RadioUI/Panel/Margin/Content/Controls/Skip.pressed.connect(skip)
	panel.hide()
	var events := get_node_or_null("/root/Events")
	if events != null and events.has_signal("dialogue_requested"):
		events.dialogue_requested.connect(on_npc_interaction)
		_events_connected = true

func _exit_tree() -> void:
	var events := get_node_or_null("/root/Events")
	if _events_connected and events != null and events.dialogue_requested.is_connected(on_npc_interaction):
		events.dialogue_requested.disconnect(on_npc_interaction)

func _load_manifest() -> void:
	if not FileAccess.file_exists(MANIFEST_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(MANIFEST_PATH))
	if not parsed is Dictionary:
		return
	for entry in parsed.get("clips", []):
		if not entry is Dictionary:
			continue
		var clip: Dictionary = entry.duplicate(true)
		clips.append(clip)
		var scene_id := str(clip.get("scene_id", ""))
		if not scenes.has(scene_id):
			scenes[scene_id] = []
		scenes[scene_id].append(clip)
		if str(clip.get("kind", "")) == "showcase":
			var speaker := str(clip.get("speaker", "dave")).to_lower()
			if not voices.has(speaker):
				voices[speaker] = []
			voices[speaker].append(clip)
	for scene_clips in scenes.values():
		scene_clips.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(a.get("line_index", 0)) < int(b.get("line_index", 0)))

func play_scene(scene_id: String) -> bool:
	if not scenes.has(scene_id):
		return false
	_begin(scene_id, scenes[scene_id])
	return true

func play_radio() -> bool:
	return play_scene("showcase")

func play_npc(npc_id: String, dialogue: Array = []) -> bool:
	var speaker := npc_id.to_lower().strip_edges()
	for clip in clips:
		for line in dialogue:
			if str(clip.get("text", "")) == str(line):
				_begin(str(clip.get("scene_id", "showcase")), [clip])
				return true
	var choices: Array = voices.get(speaker, [])
	if choices.is_empty():
		for clip in clips:
			if str(clip.get("speaker", "")).to_lower() == speaker:
				choices.append(clip)
	if choices.is_empty():
		return false
	var turn := int(_speaker_turns.get(speaker, 0))
	_speaker_turns[speaker] = turn + 1
	_begin("npc_" + speaker, [choices[turn % choices.size()]])
	return true

func on_npc_interaction(npc_id: String, dialogue: Array = []) -> void:
	play_npc(npc_id, dialogue)

func _begin(scene_id: String, new_queue: Array) -> void:
	voice.stop()
	queue = new_queue.duplicate(true)
	cursor = 0
	current_scene = scene_id
	playing = not queue.is_empty()
	panel.visible = playing
	if playing:
		playback_started.emit(current_scene)
		_play_current()

func _play_current() -> void:
	if cursor < 0 or cursor >= queue.size():
		skip()
		return
	var clip: Dictionary = queue[cursor]
	var speaker := str(clip.get("speaker", "dave"))
	title.text = "RADIO RAINCHECK  /  " + speaker.to_upper()
	subtitle.text = str(clip.get("text", "..."))
	status.text = "%d/%d  V: radio" % [cursor + 1, queue.size()]
	voice.pitch_scale = clampf(float(clip.get("runtime_pitch_scale", CHARACTER_PITCH.get(speaker.to_lower(), 1.0))), 0.5, 2.0)
	var path := str(clip.get("path", ""))
	if not path.is_empty() and ResourceLoader.exists(path):
		var stream := load(path)
		if stream is AudioStream:
			voice.stream = stream
			voice.play()
			return
	voice.stream = null
	var fallback_duration := clampf(1.8 + subtitle.text.length() * 0.035, 2.5, 8.0)
	get_tree().create_timer(fallback_duration).timeout.connect(_advance_if_current.bind(cursor))

func _advance_if_current(expected_cursor: int) -> void:
	if playing and cursor == expected_cursor and not voice.playing:
		advance()

func advance() -> void:
	if not playing:
		return
	voice.stop()
	cursor += 1
	_play_current()

func skip() -> void:
	if not playing:
		return
	voice.stop()
	playing = false
	queue.clear()
	panel.hide()
	playback_finished.emit(current_scene)

func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	match event.physical_keycode:
		KEY_V:
			if playing:
				skip()
			else:
				play_radio()
			get_viewport().set_input_as_handled()
		KEY_N, KEY_SPACE:
			if playing:
				advance()
				get_viewport().set_input_as_handled()
		KEY_X:
			if playing:
				skip()
				get_viewport().set_input_as_handled()
