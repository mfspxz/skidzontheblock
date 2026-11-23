extends SceneTree

func _initialize() -> void:
	var paths := [
		"conspiracy_uncle_north_0.svg", "conspiracy_uncle_north_1.svg",
		"conspiracy_uncle_south_0.svg", "conspiracy_uncle_south_1.svg",
		"conspiracy_uncle_east_0.svg", "conspiracy_uncle_east_1.svg",
		"conspiracy_uncle_west_0.svg", "conspiracy_uncle_west_1.svg"
	]
	var sheet := Image.create(1024, 192, false, Image.FORMAT_RGBA8)
	sheet.fill(Color(0.08, 0.09, 0.12, 1.0))
	var error: Error
	for index in paths.size():
		var image := Image.new()
		error = image.load("C:/Users/user/skidz-on-the-block/assets/art/characters/conspiracy/" + paths[index])
		if error != OK or image.get_size() != Vector2i(32, 48) or image.is_empty():
			push_error("A09 rasterization failed: %s (error %s, size %s)" % [paths[index], error, image.get_size()])
			quit(1)
			return
		image.resize(128, 192, Image.INTERPOLATE_NEAREST)
		sheet.blit_rect(image, Rect2i(Vector2i.ZERO, Vector2i(128, 192)), Vector2i(index * 128, 0))
	error = sheet.save_png("C:/Users/user/skidz-on-the-block/assets/art/characters/conspiracy/_a09_contact.png")
	if error != OK:
		push_error("A09 contact sheet save failed: %s" % error)
		quit(1)
		return
	print("A09 PASS: Godot rasterized all 8 SVG frames at 32x48")
	quit()
