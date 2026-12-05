extends Node

func run(main) -> void:
	var total_checks := 0
	var total_failures := 0
	var suite = load("res://tests/scaffold_smoke.gd").new()
	add_child(suite)
	await suite.run(main)
	total_checks += suite.checks
	total_failures += suite.failures.size()
	suite.queue_free()
	var voice_suite = load("res://tests/writing/voice_cast_test.gd").new()
	add_child(voice_suite)
	await voice_suite.run()
	total_checks += voice_suite.checks
	total_failures += voice_suite.failures.size()
	print("ALL TESTS: ", total_checks - total_failures, "/", total_checks, " passed")
	get_tree().quit(0 if total_failures == 0 else 1)
