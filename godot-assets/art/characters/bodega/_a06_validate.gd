extends SceneTree

func _initialize() -> void:
	var root_path := "C:/Users/user/skidz-on-the-block/"
	var palette = JSON.parse_string(FileAccess.get_file_as_string(root_path + "assets/art/characters/bodega/mira_palette.json"))
	var manifest = JSON.parse_string(FileAccess.get_file_as_string(root_path + "assets/manifest/bodega.json"))
	if palette == null or palette.colors.size() != 20:
		push_error("A06: invalid palette")
		quit(1)
		return
	if manifest == null or manifest.animations.size() != 4:
		push_error("A06: invalid manifest")
		quit(1)
		return
	var hashes := {}
	for direction in ["north", "south", "east", "west"]:
		if not manifest.animations.has(direction) or manifest.animations[direction].frames.size() != 2:
			push_error("A06: missing direction or frame")
			quit(1)
			return
		for relative_path in manifest.animations[direction].frames:
			var source := FileAccess.get_file_as_string(root_path + relative_path)
			var parser := XMLParser.new()
			if parser.open_buffer(source.to_utf8_buffer()) != OK:
				push_error("A06: XML open failed: " + relative_path)
				quit(1)
				return
			while parser.read() != ERR_FILE_EOF:
				pass
			if not source.contains("shape-rendering=\"crispEdges\""):
				push_error("A06: missing crispEdges: " + relative_path)
				quit(1)
				return
			var image := Image.new()
			if image.load_svg_from_string(source, 1.0) != OK:
				push_error("A06: SVG rasterization failed: " + relative_path)
				quit(1)
				return
			if image.get_width() != 32 or image.get_height() != 48 or image.is_empty():
				push_error("A06: bad raster dimensions or empty image: " + relative_path)
				quit(1)
				return
			hashes[source.sha256_text()] = true
	if hashes.size() != 8:
		push_error("A06: frames are not unique")
		quit(1)
		return
	print("A06 PASS: Mira 4 directions x 2 unique frames; XML, crispEdges, and 32x48 Godot SVG rasterization verified")
	quit(0)
