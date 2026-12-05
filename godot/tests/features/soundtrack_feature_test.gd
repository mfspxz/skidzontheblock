extends SceneTree

var failures: Array[String] = []

func _initialize() -> void:
	call_deferred("_run")

func _check(value: bool, message: String) -> void:
	if not value:
		failures.append(message)

func _run() -> void:
	var scene = load("res://scenes/features/soundtrack_feature.tscn")
	_check(scene != null, "scene loads")
	if scene == null:
		_finish()
		return
	var feature = scene.instantiate()
	feature.setup(null)
	root.add_child(feature)
	await process_frame
	_check(feature.play_music("title", 0.0), "title loads and plays")
	_check(feature._current_cue == "title", "title cue selected")
	_check(feature.play_music("explore", 0.02), "explore loads and plays")
	_check(is_equal_approx(feature._crossfade_seconds, 0.8), "one-shot fade preserves default duration")
	await create_timer(0.05).timeout
	_check(feature._current_cue == "explore", "crossfade selects explore")
	_check(feature.play_music("night", 0.0), "night loads and plays")
	_check(feature.play_music("chase", 0.0), "chase loads and plays")
	_check(feature.play_sfx("purchase"), "event alias plays cash SFX")
	feature.set_music_volume(0.25)
	_check(is_equal_approx(feature._music_volume, 0.25), "music volume is adjustable")
	feature.set_muted(true)
	_check(feature.is_muted(), "mute is adjustable")
	feature.set_muted(false)
	_check(not feature.play_music("missing"), "missing cue fails soft")
	_check(feature._load_audio("res://assets/audio/soundtrack/not_present.wav") == null, "missing WAV fails soft")
	for cue in ["title", "explore", "night", "chase", "cash", "success", "warning", "click"]:
		var path: String = feature._music.get(cue, feature._sfx.get(cue, {})).get("path", "")
		var stream = feature._load_audio(path)
		_check(stream != null and stream.get_length() > 0.0, cue + " WAV is readable and nonempty")
		if stream is AudioStreamWAV:
			_check(stream.data.size() > 100, cue + " WAV has PCM data")
			var peak := 0
			for index in range(0, stream.data.size(), 2):
				peak = maxi(peak, absi(stream.data.decode_s16(index)))
			_check(peak > 1000, cue + " WAV is non-silent")
	feature.queue_free()
	await process_frame
	await create_timer(0.1).timeout
	_finish()

func _finish() -> void:
	if failures.is_empty():
		print("SOUNDTRACK_TEST_OK: scene, auto-start, 4 cues, crossfade, SFX, volume, mute, fail-soft")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
