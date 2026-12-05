extends Node2D

const DATA_PATH := "res://data/world/core.json"

var data: Dictionary = {}
var world_size := Vector2(1920, 1280)
var spawn := Vector2(560, 360)
var roads: Array = []
var buildings: Array = []
var landmarks: Dictionary = {}

func build() -> void:
	for child in get_children():
		child.free()
	landmarks.clear()
	var parser := JSON.new()
	var error := parser.parse(FileAccess.get_file_as_string(DATA_PATH))
	if error != OK or not parser.data is Dictionary:
		push_error("World data invalid: %s" % parser.get_error_message())
		return
	data = parser.data
	world_size = _vector(data.get("size", [1920, 1280]))
	spawn = _vector(data.get("spawn", [560, 360]))
	roads = data.get("roads", [])
	buildings = data.get("buildings", [])
	for building in buildings:
		_add_static_rect(_rect(building.get("rect", [])))
	_add_static_rect(Rect2(-32, -32, world_size.x + 64, 32))
	_add_static_rect(Rect2(-32, world_size.y, world_size.x + 64, 32))
	_add_static_rect(Rect2(-32, 0, 32, world_size.y))
	_add_static_rect(Rect2(world_size.x, 0, 32, world_size.y))
	for landmark_data in data.get("landmarks", []):
		var marker := Marker2D.new()
		marker.name = str(landmark_data.get("id", "landmark"))
		marker.position = _vector(landmark_data.get("position", [0, 0]))
		marker.set_meta("display_name", landmark_data.get("name", marker.name))
		add_child(marker)
		landmarks[marker.name] = marker
	queue_redraw()

func get_spawn() -> Vector2:
	return spawn

func get_world_size() -> Vector2:
	return world_size

func get_location(at: Vector2) -> String:
	for road in roads:
		if _rect(road.get("rect", [])).has_point(at):
			return str(road.get("name", "East Vancouver"))
	return "East Vancouver"

func get_landmark(landmark_id: String) -> Node2D:
	return landmarks.get(landmark_id)

func get_building_rects() -> Array:
	var result: Array = []
	for building in buildings:
		result.append(_rect(building.get("rect", [])))
	return result

func _add_static_rect(rect: Rect2) -> void:
	if rect.size.x <= 0 or rect.size.y <= 0:
		return
	var body := StaticBody2D.new()
	body.position = rect.get_center()
	body.collision_layer = 1
	body.collision_mask = 0
	body.add_to_group("world")
	var collision := CollisionShape2D.new()
	var shape := RectangleShape2D.new()
	shape.size = rect.size
	collision.shape = shape
	body.add_child(collision)
	add_child(body)

func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, world_size), Color("343b3d"))
	for road in roads:
		var road_rect := _rect(road.get("rect", []))
		draw_rect(road_rect.grow(8), Color("66686a"))
	for road in roads:
		var road_rect := _rect(road.get("rect", []))
		draw_rect(road_rect, Color("222930"))
		_draw_road_markings(road_rect)
	for index in buildings.size():
		var building = buildings[index]
		var building_rect := _rect(building.get("rect", []))
		var color := Color(str(building.get("color", "#596168")))
		draw_rect(building_rect, color)
		draw_rect(building_rect, color.darkened(0.35), false, 3)
		for vent_x in range(int(building_rect.position.x) + 24, int(building_rect.end.x) - 12, 48):
			for vent_y in range(int(building_rect.position.y) + 24, int(building_rect.end.y) - 12, 48):
				draw_rect(Rect2(vent_x, vent_y, 12, 9), color.darkened(0.22))
				draw_line(Vector2(vent_x, vent_y + 9), Vector2(vent_x + 12, vent_y + 9), color.lightened(0.2), 2)
	for road in roads:
		var road_rect := _rect(road.get("rect", []))
		draw_string(ThemeDB.fallback_font, road_rect.position + Vector2(10, 19), str(road.get("name", "")).to_upper(), HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("e8dfca"))

func _draw_road_markings(rect: Rect2) -> void:
	var color := Color(0.93, 0.8, 0.4, 0.45)
	if rect.size.x >= rect.size.y:
		var y := rect.get_center().y
		for x in range(int(rect.position.x) + 16, int(rect.end.x) - 16, 48):
			draw_line(Vector2(x, y), Vector2(x + 22, y), color, 2)
	else:
		var x := rect.get_center().x
		for y in range(int(rect.position.y) + 16, int(rect.end.y) - 16, 48):
			draw_line(Vector2(x, y), Vector2(x, y + 22), color, 2)

func _rect(value: Variant) -> Rect2:
	if value is Array and value.size() >= 4:
		return Rect2(float(value[0]), float(value[1]), float(value[2]), float(value[3]))
	return Rect2()

func _vector(value: Variant) -> Vector2:
	if value is Array and value.size() >= 2:
		return Vector2(float(value[0]), float(value[1]))
	return Vector2.ZERO
