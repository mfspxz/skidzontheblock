extends Node

const FeatureScript = preload("res://scripts/features/secret_feature.gd")
var failures: Array[String] = []
var checks := 0

func _ready() -> void:
	call_deferred("run")

func check(condition: bool, message: String) -> void:
	checks += 1
	if not condition:
		failures.append(message)
		printerr("F10 FAIL: " + message)

func run() -> void:
	var main = load("res://scenes/main.tscn").instantiate()
	add_child(main)
	var feature = FeatureScript.new()
	add_child(feature)
	feature.setup(main)
	await get_tree().process_frame
	check(feature.door != null, "hidden door attaches to real main scene")
	var omissions: Array[String] = ["favors", "relationships", "clues", "dog_trust", "office_discovery", "phrase"]
	for favor_id in feature.FAVORS:
		omissions.append("favor:" + favor_id)
	for npc_id in feature.FAVORS.values():
		omissions.append("relationship:" + npc_id)
	for clue_id in feature.CLUES.slice(0, 3):
		omissions.append("clue:" + clue_id)
	for omission in omissions:
		GameState.reset_run()
		var report: Dictionary = feature.qa_seed(omission)
		check(not report.eligible, "omission must stay ordinary: " + omission)
		check(feature.door_state() == "ordinary", "ordinary door state: " + omission)
		check(not feature.request_door_interaction(), "no ending transition: " + omission)
	GameState.reset_run()
	var report: Dictionary = feature.qa_seed()
	check(report.eligible, "complete deterministic seed is eligible")
	check(feature.door_state() == "invited", "earned invitation opens marked door")
	check(feature.qa_seed_and_enter(), "QA uses normal final transition")
	check(feature.door_state() == "depot", "final room active")
	check(feature.choose_ending(true), "accept choice")
	check(GameState.has_flag(feature.KEEPER), "keeper title applied")
	feature.close_depot()
	GameState.reset_run()
	feature.qa_seed()
	main.player.global_position = feature.door.global_position
	main.player.controls_enabled = true
	check(main.try_interact(main.player), "real interaction enters through hidden door")
	check(feature.door_state() == "depot", "real door runs final transition")
	check(feature.choose_ending(false), "decline choice")
	check(GameState.has_flag(feature.LIGHT_ON), "light-on promise applied")
	check(not GameState.has_flag(feature.KEEPER), "decline grants no title")
	feature.close_depot()
	check(main.player.controls_enabled, "free-roam controls restored")
	feature.queue_free()
	main.queue_free()
	await get_tree().process_frame
	if failures.is_empty():
		print("F10 SECRET: %d targeted checks passed" % checks)
		get_tree().quit(0)
	else:
		printerr("F10 SECRET: %d failures in %d checks" % [failures.size(), checks])
		get_tree().quit(1)
