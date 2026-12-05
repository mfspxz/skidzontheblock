extends Node

const MANIFEST_PATH := "res://data/audio/soundtrack_manifest.json"
const SILENCE_DB := -80.0

var _main
var _manifest: Dictionary = {}
var _music: Dictionary = {}
var _sfx: Dictionary = {}
var _players: Array[AudioStreamPlayer] = []
var _sfx_players: Array[AudioStreamPlayer] = []
var _active := 0
var _current_cue := ""
var _setup_called := false
var _started := false
var _muted := false
var _music_volume := 0.62
var _sfx_volume := 0.8
var _crossfade_seconds := 0.8
var _fade_duration := 0.8
var _fade_elapsed := 0.0
var _fade_from := 0
var _fading := false
var _sfx_cursor := 0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for index in range(2):
		var player := AudioStreamPlayer.new()
		player.name = "Music%d" % index
		player.volume_db = SILENCE_DB
		add_child(player)
		_players.append(player)
	for index in range(8):
		var player := AudioStreamPlayer.new()
		player.name = "Sfx%d" % index
		add_child(player)
		_sfx_players.append(player)
	_load_manifest()
	_connect_events()
	if _setup_called:
		call_deferred("_begin")

func setup(main) -> void:
	_main = main
	_setup_called = true
	if is_inside_tree():
		call_deferred("_begin")

func _begin() -> void:
	if _started or not is_inside_tree():
		return
	_started = true
	play_music("explore", 0.15)

func _exit_tree() -> void:
	for player in _players + _sfx_players:
		if is_instance_valid(player):
			player.stop()
			player.stream = null

func _load_manifest() -> void:
	if not FileAccess.file_exists(MANIFEST_PATH):
		return
	var parsed = JSON.parse_string(FileAccess.get_file_as_string(MANIFEST_PATH))
	if not parsed is Dictionary:
		return
	_manifest = parsed
	_music = _manifest.get("music", {})
	_sfx = _manifest.get("sfx", {})
	_crossfade_seconds = maxf(0.0, float(_manifest.get("crossfade_seconds", 0.8)))
	_music_volume = clampf(float(_manifest.get("music_volume", 0.62)), 0.0, 1.0)
	_sfx_volume = clampf(float(_manifest.get("sfx_volume", 0.8)), 0.0, 1.0)

func _connect_events() -> void:
	var events = get_node_or_null("/root/Events")
	if events == null:
		return
	_connect(events, "music_requested", _on_music_requested)
	_connect(events, "audio_requested", _on_audio_requested)
	_connect(events, "cash_changed", _on_cash_changed)
	_connect(events, "mission_completed", _on_mission_completed)
	_connect(events, "clue_discovered", _on_clue_discovered)
	_connect(events, "player_died", _on_player_died)
	_connect(events, "notification_requested", _on_notification_requested)

func _connect(events: Node, signal_name: StringName, callback: Callable) -> void:
	if events.has_signal(signal_name) and not events.is_connected(signal_name, callback):
		events.connect(signal_name, callback)

func play_music(cue_id: String, fade_seconds: float = -1.0) -> bool:
	if _players.is_empty() or not _music.has(cue_id):
		return false
	var entry = _music[cue_id]
	var path := str(entry.get("path", "") if entry is Dictionary else entry)
	var stream = _load_audio(path)
	if stream == null:
		return false
	if stream is AudioStreamWAV:
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_begin = 0
		stream.loop_end = int(stream.get_length() * stream.mix_rate)
	if _current_cue == cue_id and _players[_active].playing:
		return true
	var next := 1 - _active
	_fade_from = _active
	_active = next
	_current_cue = cue_id
	_players[next].stream = stream
	_players[next].volume_db = SILENCE_DB
	_players[next].play()
	_fade_elapsed = 0.0
	_fading = true
	var duration := _crossfade_seconds if fade_seconds < 0.0 else maxf(0.0, fade_seconds)
	_fade_duration = duration
	if duration <= 0.0:
		_players[_fade_from].stop()
		_players[_active].volume_db = _music_db()
		_fading = false
	return true

func _process(delta: float) -> void:
	if not _fading or _players.is_empty():
		return
	_fade_elapsed += delta
	var duration := maxf(0.001, _fade_duration)
	var weight := clampf(_fade_elapsed / duration, 0.0, 1.0)
	_players[_active].volume_db = linear_to_db(maxf(0.0001, weight * _music_linear()))
	_players[_fade_from].volume_db = linear_to_db(maxf(0.0001, (1.0 - weight) * _music_linear()))
	if weight >= 1.0:
		_players[_fade_from].stop()
		_players[_active].volume_db = _music_db()
		_fading = false

func play_sfx(cue_id: String) -> bool:
	if _sfx_players.is_empty():
		return false
	var aliases := {"purchase": "cash", "money": "cash", "complete": "success", "error": "warning", "ui": "click"}
	var resolved: String = aliases.get(cue_id, cue_id)
	if not _sfx.has(resolved):
		resolved = "click"
	if not _sfx.has(resolved):
		return false
	var entry = _sfx[resolved]
	var path := str(entry.get("path", "") if entry is Dictionary else entry)
	var stream = _load_audio(path)
	if stream == null:
		return false
	var player := _sfx_players[_sfx_cursor % _sfx_players.size()]
	_sfx_cursor += 1
	player.stream = stream
	player.volume_db = _sfx_db()
	player.play()
	return true

func _load_audio(path: String) -> AudioStream:
	if path.is_empty() or not FileAccess.file_exists(path):
		return null
	var stream: AudioStream
	if ResourceLoader.exists(path):
		stream = ResourceLoader.load(path) as AudioStream
	if stream == null:
		stream = AudioStreamWAV.load_from_file(path)
	return stream

func set_music_volume(value: float) -> void:
	_music_volume = clampf(value, 0.0, 1.0)
	if not _players.is_empty() and not _fading:
		_players[_active].volume_db = _music_db()

func set_sfx_volume(value: float) -> void:
	_sfx_volume = clampf(value, 0.0, 1.0)

func set_muted(value: bool) -> void:
	_muted = value
	if not _players.is_empty() and not _fading:
		_players[_active].volume_db = _music_db()

func toggle_mute() -> bool:
	set_muted(not _muted)
	return _muted

func is_muted() -> bool:
	return _muted

func _music_linear() -> float:
	return 0.0 if _muted else _music_volume

func _music_db() -> float:
	return linear_to_db(maxf(0.0001, _music_linear())) if _music_linear() > 0.0 else SILENCE_DB

func _sfx_db() -> float:
	return linear_to_db(maxf(0.0001, _sfx_volume)) if not _muted and _sfx_volume > 0.0 else SILENCE_DB

func _on_music_requested(cue_id: String) -> void:
	play_music(cue_id)

func _on_audio_requested(cue_id: String) -> void:
	play_sfx(cue_id)

func _on_cash_changed(_balance: int, delta: int, _reason: String) -> void:
	if delta != 0:
		play_sfx("cash")

func _on_mission_completed(_mission_id: String, _reward: Dictionary) -> void:
	play_sfx("success")

func _on_clue_discovered(_clue_id: String) -> void:
	play_sfx("success")

func _on_player_died(_source: String) -> void:
	play_sfx("warning")

func _on_notification_requested(_text: String, tone: String) -> void:
	play_sfx("warning" if tone == "warning" else "click")
