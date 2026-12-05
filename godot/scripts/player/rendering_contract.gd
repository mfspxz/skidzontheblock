extends RefCounted
class_name RenderingContract

const CONTRACT_PATH := "res://assets/manifest/rendering.json"
const LOGICAL_VIEWPORT := Vector2i(480, 270)
const DEFAULT_WINDOW_SIZE := Vector2i(960, 540)
const PROJECT_FILTER_NEAREST := 0

static func load_contract() -> Dictionary:
	if not FileAccess.file_exists(CONTRACT_PATH):
		push_error("Rendering contract is missing: " + CONTRACT_PATH)
		return {}
	var json := JSON.new()
	if json.parse(FileAccess.get_file_as_string(CONTRACT_PATH)) != OK:
		push_error("Invalid rendering contract JSON at line %d: %s" % [json.get_error_line(), json.get_error_message()])
		return {}
	if not json.data is Dictionary:
		push_error("Rendering contract must be a JSON object.")
		return {}
	return json.data

static func validate_contract(data: Dictionary) -> Array[String]:
	var errors: Array[String] = []
	if data.get("schema_version") != 1:
		errors.append("rendering.schema_version must be 1")
	if data.get("projection") != "orthogonal_top_down":
		errors.append("rendering.projection must be orthogonal_top_down")
	var viewport: Variant = data.get("viewport")
	if viewport is Dictionary:
		if viewport.get("width") != LOGICAL_VIEWPORT.x or viewport.get("height") != LOGICAL_VIEWPORT.y:
			errors.append("rendering viewport must be 480x270")
		if viewport.get("default_window_width") != DEFAULT_WINDOW_SIZE.x or viewport.get("default_window_height") != DEFAULT_WINDOW_SIZE.y:
			errors.append("rendering default window must be 960x540")
	else:
		errors.append("rendering.viewport must be an object")
	var scaling: Variant = data.get("scaling")
	if scaling is Dictionary:
		if scaling.get("stretch_mode") != "canvas_items" or scaling.get("aspect") != "keep":
			errors.append("rendering scaling must use canvas_items with keep aspect")
	else:
		errors.append("rendering.scaling must be an object")
	var camera: Variant = data.get("camera")
	if camera is Dictionary:
		if not is_zero_approx(float(camera.get("rotation_radians", -1.0))) or not is_zero_approx(float(camera.get("skew_radians", -1.0))):
			errors.append("rendering camera rotation and skew must be zero")
		if camera.get("zoom") != [1.0, 1.0] or camera.get("ignore_rotation") != true:
			errors.append("rendering camera zoom must be [1,1] and ignore_rotation must be true")
	else:
		errors.append("rendering.camera must be an object")
	var filtering: Variant = data.get("texture_filter")
	if filtering is Dictionary:
		if filtering.get("project_default") != PROJECT_FILTER_NEAREST or filtering.get("canvas_item") != "nearest":
			errors.append("rendering texture filtering must be nearest")
		if filtering.get("svg_shape_rendering") != "crispEdges":
			errors.append("rendering SVG shape rendering must be crispEdges")
	else:
		errors.append("rendering.texture_filter must be an object")
	var assets: Variant = data.get("asset_policy")
	if assets is Dictionary:
		if assets.get("projection") != "orthogonal_top_down" or assets.get("legacy_references_as_gameplay") != false:
			errors.append("rendering assets must be original orthogonal gameplay art")
		if not _pair_equals(assets.get("terrain_tile"), 32.0, 32.0) or not _pair_equals(assets.get("character_frame"), 32.0, 48.0):
			errors.append("rendering asset dimensions must be 32x32 tiles and 32x48 characters")
	else:
		errors.append("rendering.asset_policy must be an object")
	if not data.get("project_settings") is Dictionary:
		errors.append("rendering.project_settings must be an object")
	return errors

static func _pair_equals(value: Variant, x: float, y: float) -> bool:
	return value is Array and value.size() == 2 and is_equal_approx(float(value[0]), x) and is_equal_approx(float(value[1]), y)

static func audit_project_settings() -> Array[String]:
	var contract := load_contract()
	var errors := validate_contract(contract)
	if not errors.is_empty():
		return errors
	var settings: Dictionary = contract["project_settings"]
	for key: String in settings:
		if not ProjectSettings.has_setting(key):
			errors.append("Missing project setting: " + key)
			continue
		var actual: Variant = ProjectSettings.get_setting(key)
		if actual != settings[key]:
			errors.append("%s must be %s; got %s" % [key, str(settings[key]), str(actual)])
	return errors

static func enforce_camera(camera: Camera2D) -> void:
	camera.rotation = 0.0
	camera.skew = 0.0
	camera.scale = Vector2.ONE
	camera.zoom = Vector2.ONE
	camera.ignore_rotation = true

static func audit_camera(camera: Camera2D) -> Array[String]:
	var errors: Array[String] = []
	if not is_instance_valid(camera):
		return ["Camera2D is missing"]
	if not is_zero_approx(camera.rotation) or not is_zero_approx(camera.skew):
		errors.append("Camera2D local rotation and skew must be zero")
	if not camera.zoom.is_equal_approx(Vector2.ONE):
		errors.append("Camera2D zoom must be Vector2.ONE")
	if not camera.ignore_rotation:
		errors.append("Camera2D.ignore_rotation must be true")
	var basis := camera.global_transform
	if not basis.x.is_equal_approx(Vector2.RIGHT) or not basis.y.is_equal_approx(Vector2.DOWN):
		errors.append("Camera2D global basis must be unrotated, unskewed, and unit scale")
	return errors

static func audit_canvas_item(item: CanvasItem) -> Array[String]:
	if item.texture_filter != CanvasItem.TEXTURE_FILTER_NEAREST:
		return ["%s must use nearest texture filtering" % item.get_path()]
	return []

static func enforce_tree(root: Node) -> void:
	if root is CanvasItem:
		root.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if root is Camera2D:
		enforce_camera(root)
	for child in root.get_children():
		enforce_tree(child)

static func audit_tree(root: Node) -> Array[String]:
	var errors: Array[String] = []
	if root is CanvasItem:
		errors.append_array(audit_canvas_item(root))
	if root is Camera2D:
		errors.append_array(audit_camera(root))
	for child in root.get_children():
		errors.append_array(audit_tree(child))
	return errors

static func audit(root: Node) -> Array[String]:
	var errors := audit_project_settings()
	errors.append_array(audit_tree(root))
	return errors
