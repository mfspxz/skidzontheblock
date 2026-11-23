extends SceneTree

const RATE := 22050
const SECONDS := 8.0
const OUTPUT := "res://assets/audio/soundtrack/"

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	DirAccess.make_dir_recursive_absolute(OUTPUT)
	var tracks := {
		"title": {"bpm": 100.0, "root": 45, "notes": [0, 3, 7, 10, 7, 3, 12, 10, 0, 3, 7, 14, 12, 10, 7, 3]},
		"explore": {"bpm": 120.0, "root": 45, "notes": [0, 7, 10, 12, 3, 10, 12, 15, 0, 7, 10, 14, 5, 12, 10, 7]},
		"night": {"bpm": 88.0, "root": 42, "notes": [0, 3, 10, 7, 0, 12, 10, 3, 5, 8, 15, 12, 3, 10, 7, 3]},
		"chase": {"bpm": 148.0, "root": 40, "notes": [0, 0, 12, 0, 3, 0, 15, 12, 0, 10, 12, 15, 3, 12, 10, 7]}
	}
	var music := {}
	for cue in tracks:
		var config: Dictionary = tracks[cue]
		var path: String = OUTPUT + cue + ".wav"
		var stream := _compose(float(config.bpm), int(config.root), config.notes, cue.hash())
		var error := stream.save_to_wav(path)
		if error != OK:
			push_error("Could not save " + path)
			quit(1)
			return
		music[cue] = {"path": path, "seconds": SECONDS, "bpm": config.bpm, "loop": true}
		print("SOUNDTRACK_GENERATED ", cue, " ", stream.data.size(), " bytes")
	var sfx := {}
	for cue in ["cash", "success", "warning", "click"]:
		var path: String = OUTPUT + cue + ".wav"
		var stream := _effect(cue)
		stream.save_to_wav(path)
		sfx[cue] = {"path": path, "seconds": stream.get_length()}
	var manifest := {
		"schema_version": 1,
		"title": "East Van: Cash Money & Chaos - original synthesized soundtrack",
		"generator": "res://scripts/features/generate_soundtrack.gd",
		"source_policy": "Original deterministic oscillators and synthesized noise only; no samples",
		"sample_rate": RATE,
		"channels": 1,
		"crossfade_seconds": 0.8,
		"music_volume": 0.62,
		"sfx_volume": 0.8,
		"music": music,
		"sfx": sfx
	}
	var file := FileAccess.open("res://data/audio/soundtrack_manifest.json", FileAccess.WRITE)
	file.store_string(JSON.stringify(manifest, "\t") + "\n")
	print("SOUNDTRACK_OK 4 music loops, 4 effects")
	quit(0)

func _compose(bpm: float, root: int, notes: Array, seed_value: int) -> AudioStreamWAV:
	var count := int(RATE * SECONDS)
	var pcm := PackedByteArray()
	pcm.resize(count * 2)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	for i in range(count):
		var t := float(i) / RATE
		var beat := t * bpm / 60.0
		var step := int(beat * 2.0) % notes.size()
		var phase := fmod(beat * 2.0, 1.0)
		var envelope := exp(-4.5 * phase)
		var frequency := 440.0 * pow(2.0, float(root + 12 + int(notes[step]) - 69) / 12.0)
		var lead := (sin(TAU * frequency * t) + 0.22 * sin(TAU * frequency * 2.0 * t)) * envelope
		var bass_frequency := 440.0 * pow(2.0, float(root - 12 + (int(notes[(step / 4) * 4]) % 12)) / 12.0)
		var bass := sin(TAU * bass_frequency * t) * (0.65 + 0.35 * exp(-3.0 * fmod(beat, 1.0)))
		var kick_phase := fmod(beat, 1.0)
		var kick := sin(TAU * (48.0 + 70.0 * exp(-18.0 * kick_phase)) * kick_phase) * exp(-14.0 * kick_phase)
		var hat_phase := fmod(beat * 2.0, 1.0)
		var hat := rng.randf_range(-1.0, 1.0) * exp(-24.0 * hat_phase)
		var sample := lead * 0.22 + bass * 0.25 + kick * 0.28 + hat * 0.07
		if i < 128 or i >= count - 128:
			var edge := mini(i, count - 1 - i)
			sample *= float(edge) / 128.0
		pcm.encode_s16(i * 2, int(clampf(sample, -0.95, 0.95) * 32767.0))
	return _wav(pcm)

func _effect(cue: String) -> AudioStreamWAV:
	var duration := 0.09 if cue == "click" else (0.38 if cue == "success" else 0.28)
	var count := int(RATE * duration)
	var pcm := PackedByteArray()
	pcm.resize(count * 2)
	var rng := RandomNumberGenerator.new()
	rng.seed = cue.hash()
	for i in range(count):
		var t := float(i) / RATE
		var envelope := pow(1.0 - float(i) / count, 2.0)
		var frequency := 180.0
		if cue == "cash":
			frequency = 660.0 + 220.0 * floor(t * 18.0)
		elif cue == "success":
			frequency = [523.25, 659.25, 783.99][mini(2, int(t / duration * 3.0))]
		elif cue == "warning":
			frequency = 190.0 - 100.0 * t / duration
		else:
			frequency = 900.0
		var sample := sin(TAU * frequency * t) * envelope * 0.55
		if cue == "warning":
			sample += rng.randf_range(-0.08, 0.08) * envelope
		pcm.encode_s16(i * 2, int(clampf(sample, -0.9, 0.9) * 32767.0))
	return _wav(pcm)

func _wav(pcm: PackedByteArray) -> AudioStreamWAV:
	var stream := AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = RATE
	stream.stereo = false
	stream.data = pcm
	return stream
