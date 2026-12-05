extends Node

var _capture_directory := ""

func run(main) -> void:
	_capture_directory = ProjectSettings.globalize_path("res://../artifacts/screenshots")
	DirAccess.make_dir_recursive_absolute(_capture_directory)
	await get_tree().create_timer(0.35, true).timeout
	await _capture("01_spawn.png")
	Input.action_press("move_right")
	await get_tree().create_timer(0.85).timeout
	Input.action_release("move_right")
	main.try_interact(main.player)
	await get_tree().create_timer(0.25).timeout
	await _capture("02_neighborhood_dialogue.png")
	while main.hud.dialogue_active:
		main.hud.advance_dialogue()
	main.hud.show_notification("Smoke playthrough complete. The city remains questionable.")
	await get_tree().create_timer(0.25).timeout
	await _capture("03_free_roam.png")
	get_tree().quit(0)

func _capture(filename: String) -> void:
	await RenderingServer.frame_post_draw
	var image := get_viewport().get_texture().get_image()
	var path := _capture_directory.path_join(filename)
	var error := image.save_png(path)
	if error == OK:
		print("SCREENSHOT: ", path)
	else:
		push_error("Screenshot failed: %s (%d)" % [path, error])
