extends Node

const CAST_PATH := "res://data/dialogue/voice_cast.json"
const SCENES_PATH := "res://data/dialogue/voice_scenes.json"
const VOCAL_FIELDS := ["register", "pace", "breath", "rhythm", "laugh", "habit", "dynamic_range"]

var checks := 0
var failures: Array[String] = []

func run() -> bool:
	var cast := _load_json(CAST_PATH)
	var scenes := _load_json(SCENES_PATH)
	_check(not cast.is_empty(), "voice cast JSON parses")
	_check(not scenes.is_empty(), "voice scenes JSON parses")
	if cast.is_empty() or scenes.is_empty():
		_finish()
		return failures.is_empty()
	var characters: Array = cast.get("characters", [])
	_check(characters.size() == 15, "ensemble contains exactly 15 characters")
	var character_ids: Dictionary = {}
	var directions: Dictionary = {}
	for character in characters:
		var errors := _character_errors(character, character_ids, directions)
		var character_id := str(character.get("id", "missing"))
		_check(errors.is_empty(), "character %s is complete%s" % [character_id, "" if errors.is_empty() else ": " + "; ".join(errors)])
	var shared: Dictionary = scenes.get("shared_scene", {})
	var finale: Dictionary = scenes.get("ensemble_finale", {})
	var shared_speakers := _scene_speakers(shared)
	var finale_speakers := _scene_speakers(finale)
	_check(_scene_errors(shared, character_ids, 20, 8).is_empty(), "shared radio scene has valid lines, references, and voice clashes")
	_check(_scene_errors(finale, character_ids, 30, 15).is_empty(), "ensemble finale has valid lines, references, and full range")
	_check(shared_speakers.size() >= 8, "shared scene uses at least eight distinct voices")
	for character_id in character_ids:
		_check(finale_speakers.has(character_id), "finale includes %s" % character_id)
	var combined_text := FileAccess.get_file_as_string(CAST_PATH) + FileAccess.get_file_as_string(SCENES_PATH)
	_check(not combined_text.contains("The Lost & Found") and not combined_text.contains("knock twice"), "ordinary voice scenes do not reveal the secret invitation")
	_finish()
	return failures.is_empty()

func _character_errors(character: Dictionary, seen_ids: Dictionary, seen_directions: Dictionary) -> Array[String]:
	var errors: Array[String] = []
	var character_id := str(character.get("id", ""))
	if character_id.strip_edges().is_empty() or seen_ids.has(character_id):
		errors.append("missing or duplicate ID")
	seen_ids[character_id] = true
	var identity: Dictionary = character.get("vocal_identity", {})
	for field in VOCAL_FIELDS:
		if str(identity.get(field, "")).strip_edges().length() < 8:
			errors.append("weak vocal field " + field)
	var elevenlabs: Dictionary = character.get("elevenlabs", {})
	var direction := str(elevenlabs.get("direction", ""))
	if direction.length() < 80 or seen_directions.has(direction):
		errors.append("missing or duplicate ElevenLabs direction")
	seen_directions[direction] = true
	if elevenlabs.get("voice_id", "missing") != null or elevenlabs.get("audio_status", "") != "not_generated":
		errors.append("unconfigured audio is not represented honestly")
	var showcase: Dictionary = character.get("showcase", {})
	var words := _word_count(str(showcase.get("text", "")))
	var maximum_words := 70
	if character_id in ["marty", "devon"]:
		maximum_words = 85
	elif character_id in ["roland", "rita", "mira", "eileen", "darren", "harv", "announcer", "jo", "len"]:
		maximum_words = 60
	if words < 45 or words > maximum_words:
		errors.append("showcase word count %d is outside the cadence target 45-%d" % [words, maximum_words])
	if int(showcase.get("target_seconds", 0)) < 15 or int(showcase.get("target_seconds", 0)) > 25:
		errors.append("target duration is outside 15-25 seconds")
	if showcase.get("performance_beats", []).size() < 3:
		errors.append("fewer than three emotional beats")
	if showcase.get("timing_status", "") != "estimate_until_recorded":
		errors.append("timing estimate is not labeled")
	if str(character.get("delusion", "")).length() < 20 or str(character.get("human_core", "")).length() < 20:
		errors.append("missing delusion or human core")
	if character.get("callbacks", []).size() < 3:
		errors.append("fewer than three continuity callbacks")
	return errors

func _scene_errors(scene: Dictionary, valid_ids: Dictionary, minimum_lines: int, minimum_speakers: int) -> Array[String]:
	var errors: Array[String] = []
	var lines: Array = scene.get("lines", [])
	if str(scene.get("id", "")).is_empty() or str(scene.get("title", "")).is_empty():
		errors.append("missing scene identity")
	if lines.size() < minimum_lines:
		errors.append("not enough lines")
	if scene.get("continuity_callbacks", []).size() < 5:
		errors.append("not enough callbacks")
	for line in lines:
		var speaker := str(line.get("speaker", ""))
		if not valid_ids.has(speaker):
			errors.append("unknown speaker " + speaker)
		if str(line.get("direction", "")).length() < 12 or str(line.get("text", "")).strip_edges().is_empty():
			errors.append("undirected or empty line for " + speaker)
	if _scene_speakers(scene).size() < minimum_speakers:
		errors.append("not enough unique speakers")
	return errors

func _scene_speakers(scene: Dictionary) -> Dictionary:
	var speakers: Dictionary = {}
	for line in scene.get("lines", []):
		speakers[str(line.get("speaker", ""))] = true
	return speakers

func _load_json(path: String) -> Dictionary:
	var parser := JSON.new()
	var error := parser.parse(FileAccess.get_file_as_string(path))
	if error != OK or not parser.data is Dictionary:
		push_error("Invalid JSON %s: %s" % [path, parser.get_error_message()])
		return {}
	return parser.data

func _word_count(text: String) -> int:
	return text.replace("\n", " ").split(" ", false).size()

func _check(condition: bool, description: String) -> void:
	checks += 1
	if condition:
		print("PASS: ", description)
	else:
		failures.append(description)
		push_error("FAIL: " + description)

func _finish() -> void:
	print("VOICE CAST TESTS: ", checks - failures.size(), "/", checks, " passed")
