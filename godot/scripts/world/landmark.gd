extends Area2D

const DATA_PATH := "res://data/world/landmarks.json"
const INTERACTION_RANGE := 72.0
const LANDMARK_IDS := ["waldorf", "astoria", "rickshaw", "carnegie", "commercial_broadway"]

@export var landmark_id := "landmark"
@export var display_name := "LANDMARK"
@export var kind := "venue"
@export var interaction_verb := "Enter"
@export var dialogue_lines: Array[String] = ["The door is open. Somebody inside is arguing about the set list."]
@export var primary_color := Color("596168")
@export var accent_color := Color("28d6dc")
@export var body_rect := Rect2(-80, -144, 160, 128)

func _ready() -> void:
	add_to_group("interactable")
	add_to_group("landmark")
	collision_layer = 16
	collision_mask = 0
	monitoring = false
	set_meta("landmark_id", landmark_id)
	set_meta("display_name", display_name)
	set_meta("kind", kind)
	_ensure_entry_shape()
	_ensure_building_collision()
	queue_redraw()

func configure(definition: Dictionary) -> void:
	landmark_id = str(definition.get("id", landmark_id))
	display_name = str(definition.get("name", display_name))
	kind = str(definition.get("kind", kind))
	interaction_verb = str(definition.get("verb", interaction_verb))
	dialogue_lines.clear()
	for line in definition.get("dialogue", []):
		dialogue_lines.append(str(line))
	if dialogue_lines.is_empty():
		dialogue_lines.append("Nothing is scheduled yet, but the neighborhood has opinions.")
	var colors: Dictionary = definition.get("colors", {})
	primary_color = Color(str(colors.get("primary", primary_color.to_html(false))))
	accent_color = Color(str(colors.get("accent", accent_color.to_html(false))))
	if is_node_ready():
		set_meta("landmark_id", landmark_id)
		set_meta("display_name", display_name)
		set_meta("kind", kind)
		queue_redraw()

func can_interact(actor: Node) -> bool:
	return is_instance_valid(actor) and actor is Node2D and global_position.distance_to((actor as Node2D).global_position) <= INTERACTION_RANGE

func interact(actor: Node) -> void:
	if not can_interact(actor):
		return
	if kind == "transit":
		var detail := "Commercial-Broadway: offline schedule only; no live departures connected."
		Events.transit_status_changed.emit("OFFLINE", detail)
		Events.notification_requested.emit(detail, "info")
		return
	Events.dialogue_requested.emit(landmark_id, dialogue_lines)

func interaction_prompt() -> String:
	if kind == "transit":
		return "E  Check offline departures"
	return "E  %s %s" % [interaction_verb, display_name]

func get_entry_position() -> Vector2:
	return global_position

static func load_definitions() -> Array:
	var parser := JSON.new()
	if parser.parse(FileAccess.get_file_as_string(DATA_PATH)) != OK:
		push_error("Landmark data invalid: %s" % parser.get_error_message())
		return []
	if not parser.data is Dictionary:
		push_error("Landmark data must be an object.")
		return []
	return parser.data.get("landmarks", [])

func _ensure_entry_shape() -> void:
	if has_node("EntryShape"):
		return
	var collision := CollisionShape2D.new()
	collision.name = "EntryShape"
	var shape := CircleShape2D.new()
	shape.radius = 24.0
	collision.shape = shape
	add_child(collision)

func _ensure_building_collision() -> void:
	if body_rect.size.x <= 0.0 or body_rect.size.y <= 0.0 or has_node("BuildingCollision"):
		return
	var body := StaticBody2D.new()
	body.name = "BuildingCollision"
	body.position = body_rect.get_center()
	body.collision_layer = 1
	body.collision_mask = 0
	body.add_to_group("world")
	var collision := CollisionShape2D.new()
	var shape := RectangleShape2D.new()
	shape.size = body_rect.size
	collision.shape = shape
	body.add_child(collision)
	add_child(body)

func _draw() -> void:
	if kind == "transit":
		_draw_station()
		return
	var dark := primary_color.darkened(0.45)
	var light := primary_color.lightened(0.22)
	draw_rect(Rect2(-76, -140, 160, 128), Color(0.03, 0.02, 0.05, 0.35))
	draw_rect(body_rect, primary_color)
	draw_rect(body_rect, dark, false, 3.0)
	draw_rect(Rect2(-72, -136, 144, 18), light)
	for x in range(-64, 65, 32):
		draw_rect(Rect2(x, -128, 16, 8), dark)
	draw_rect(Rect2(-72, -40, 144, 16), accent_color.darkened(0.35))
	draw_rect(Rect2(-16, -24, 32, 8), Color("171426"))
	draw_rect(Rect2(-20, -16, 40, 12), accent_color.darkened(0.55))
	draw_rect(Rect2(-20, -4, 40, 4), Color("e8dfca"))
	match landmark_id:
		"waldorf":
			draw_rect(Rect2(-64, -104, 44, 48), Color("273f3b"))
			draw_rect(Rect2(20, -104, 44, 48), Color("273f3b"))
			for x in [-58, -46, -34, 26, 38, 50]:
				draw_rect(Rect2(x, -96, 8, 24), Color("d9a066"))
			draw_rect(Rect2(-68, -116, 136, 12), accent_color)
			draw_string(ThemeDB.fallback_font, Vector2(-56, -106), "WALDORF", HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("171426"))
		"astoria":
			draw_rect(Rect2(-68, -108, 136, 28), Color("35145d"))
			draw_rect(Rect2(-64, -104, 128, 20), accent_color)
			for x in range(-58, 59, 16):
				draw_rect(Rect2(x, -100, 8, 8), Color("f5e84a"))
			draw_rect(Rect2(-12, -76, 24, 28), dark)
			draw_rect(Rect2(-8, -72, 16, 16), Color("e8dfca"))
		"rickshaw":
			draw_rect(Rect2(-66, -110, 132, 14), Color("171426"))
			draw_rect(Rect2(-62, -106, 124, 6), accent_color)
			for x in [-52, -20, 12, 44]:
				draw_rect(Rect2(x, -88, 20, 32), dark)
				draw_rect(Rect2(x + 4, -84, 12, 20), Color("e927a9"))
			draw_circle(Vector2(0, -48), 8, accent_color)
			draw_rect(Rect2(-2, -62, 4, 16), accent_color)
		"carnegie":
			draw_rect(Rect2(-68, -110, 136, 52), light)
			for x in [-54, -18, 18, 54]:
				draw_rect(Rect2(x - 6, -102, 12, 36), Color("e8dfca"))
			draw_rect(Rect2(-72, -64, 144, 8), dark)
			draw_rect(Rect2(-56, -52, 112, 8), Color("d9a066"))
			draw_rect(Rect2(24, -16, 52, 8), Color("e8dfca"))
			draw_rect(Rect2(68, -24, 8, 16), Color("e8dfca"))
	draw_string(ThemeDB.fallback_font, Vector2(-78, -150), display_name, HORIZONTAL_ALIGNMENT_CENTER, 156, 11, Color("f5e84a"))

func _draw_station() -> void:
	draw_rect(Rect2(-176, -176, 352, 160), Color("66686a"))
	draw_rect(Rect2(-176, -176, 352, 32), Color("222930"))
	for y in [-168, -152]:
		draw_line(Vector2(-176, y), Vector2(176, y), Color("b7bec2"), 3.0)
	for x in range(-168, 169, 24):
		draw_rect(Rect2(x, -174, 8, 28), Color("68554d"))
	draw_rect(Rect2(-160, -140, 320, 40), Color("92989a"))
	draw_rect(Rect2(-160, -92, 320, 40), Color("92989a"))
	draw_rect(Rect2(-160, -104, 320, 4), accent_color)
	draw_rect(Rect2(-160, -56, 320, 4), accent_color)
	for x in range(-152, 153, 16):
		draw_rect(Rect2(x, -108, 8, 4), Color("f5e84a"))
		draw_rect(Rect2(x, -60, 8, 4), Color("f5e84a"))
	draw_rect(body_rect, primary_color)
	draw_rect(body_rect, primary_color.darkened(0.45), false, 3.0)
	draw_rect(Rect2(-52, -78, 104, 14), accent_color)
	draw_string(ThemeDB.fallback_font, Vector2(-48, -67), "COMMERCIAL", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color("171426"))
	draw_rect(Rect2(-16, -32, 32, 16), Color("171426"))
	draw_rect(Rect2(-24, -16, 48, 12), accent_color.darkened(0.5))
	draw_rect(Rect2(80, -88, 24, 64), Color("596168"))
	draw_rect(Rect2(84, -84, 16, 56), Color("28d6dc"))
	draw_string(ThemeDB.fallback_font, Vector2(-100, -184), "COMMERCIAL-BROADWAY", HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("f5e84a"))
