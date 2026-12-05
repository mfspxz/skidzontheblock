extends Area2D

const ARCHETYPES_PATH := "res://data/npc/archetypes_a.json"
const DEFAULT_LINES: Array = ["Lovely weather for questionable decisions."]

static var _archetypes: Dictionary = {}

var npc_id := "neighbor"
var display_name := "NEIGHBOR"
var archetype := "neighbor"
var lines: Array = DEFAULT_LINES.duplicate()
var accent := Color("28d6dc")
var skin := Color("d9a066")
var walk_speed := 0.0
var wander_radius := 0.0
var dwell_time := 0.8

static func get_archetype_definition(id: String) -> Dictionary:
	if _archetypes.is_empty():
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(ARCHETYPES_PATH))
		if parsed is Dictionary:
			for definition in parsed.get("archetypes", []):
				if definition is Dictionary and not str(definition.get("id", "")).is_empty():
					_archetypes[str(definition["id"])] = definition
	return _archetypes.get(id, {}).duplicate(true)

func configure(definition: Dictionary) -> void:
	npc_id = str(definition.get("npc_id", definition.get("id", npc_id)))
	display_name = str(definition.get("name", definition.get("display_name", display_name)))
	if definition.has("lines"):
		lines = definition.get("lines", DEFAULT_LINES).duplicate(true)
	if definition.has("color") or definition.has("accent"):
		accent = Color(str(definition.get("color", definition.get("accent", accent.to_html(false)))))
	set_archetype(str(definition.get("archetype", archetype)))

func set_archetype(id: String) -> void:
	archetype = id
	var definition := get_archetype_definition(id)
	if definition.is_empty():
		return
	if display_name.is_empty() or display_name == "NEIGHBOR":
		display_name = str(definition.get("display_name", display_name))
	if lines == DEFAULT_LINES:
		lines = definition.get("lines", DEFAULT_LINES).duplicate(true)
	if accent == Color("28d6dc"):
		accent = Color(str(definition.get("accent", "#28d6dc")))
	skin = Color(str(definition.get("skin", skin.to_html(false))))
	var movement: Dictionary = definition.get("movement", {})
	walk_speed = maxf(0.0, float(movement.get("speed", 0.0)))
	wander_radius = maxf(0.0, float(movement.get("radius", 0.0)))
	dwell_time = maxf(0.0, float(movement.get("dwell", 0.8)))
	queue_redraw()

func get_dialogue() -> Array:
	return lines.duplicate(true)

func _ready() -> void:
	add_to_group("npc")
	add_to_group("interactable")
	collision_layer = 16
	collision_mask = 0
	monitoring = false
	set_archetype(archetype)
	var collision := CollisionShape2D.new()
	var shape := CircleShape2D.new()
	shape.radius = 18
	collision.shape = shape
	add_child(collision)

func can_interact(actor: Node) -> bool:
	return is_instance_valid(actor) and global_position.distance_to(actor.global_position) <= 72.0

func interact(_actor: Node) -> void:
	Events.dialogue_requested.emit(npc_id, get_dialogue())
	var met_flag := "met_" + npc_id
	if not GameState.has_flag(met_flag):
		GameState.set_flag(met_flag)
		GameState.change_relationship(npc_id, 1)

func interaction_prompt() -> String:
	return "E  Talk to %s" % display_name

func _draw() -> void:
	draw_rect(Rect2(-8, 8, 16, 4), Color(0.03, 0.02, 0.05, 0.35))
	draw_rect(Rect2(-6, 6, 4, 5), Color("171426"))
	draw_rect(Rect2(2, 6, 4, 5), Color("171426"))
	draw_rect(Rect2(-7, -4, 14, 13), accent)
	draw_rect(Rect2(-6, -13, 12, 10), skin)
	draw_rect(Rect2(-6, -15, 12, 4), Color("171426"))
	draw_rect(Rect2(-3, -9, 2, 2), Color("171426"))
	draw_rect(Rect2(2, -9, 2, 2), Color("171426"))
	match archetype:
		"hustler":
			draw_rect(Rect2(-8, -16, 16, 3), Color("f5e84a"))
			draw_rect(Rect2(5, -14, 6, 2), Color("f5e84a"))
			draw_rect(Rect2(-2, -3, 4, 4), Color("f5e84a"))
		"church":
			draw_rect(Rect2(-7, -4, 14, 13), Color("55445f"))
			draw_rect(Rect2(-3, -4, 6, 3), Color("f4f0df"))
			draw_rect(Rect2(-1, 0, 2, 6), Color("f5e84a"))
		"nightlife":
			draw_rect(Rect2(-8, -11, 6, 3), Color("28d6dc"))
			draw_rect(Rect2(2, -11, 6, 3), Color("28d6dc"))
			draw_rect(Rect2(-2, -10, 4, 1), Color("28d6dc"))
			draw_rect(Rect2(-7, 3, 14, 3), Color("8b2bc2"))
		"bodega":
			draw_rect(Rect2(-5, -1, 10, 9), Color("f0e6cf"))
			draw_rect(Rect2(-3, 2, 6, 2), accent)
			draw_rect(Rect2(7, -5, 2, 8), Color("f5e84a"))
		"pedestrian":
			draw_rect(Rect2(-10, -2, 3, 9), Color("32485c"))
			draw_rect(Rect2(-8, 0, 2, 5), Color("f5e84a"))
	var label := display_name.to_upper()
	var width := ThemeDB.fallback_font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, 10).x
	draw_string(ThemeDB.fallback_font, Vector2(-width * 0.5, -22), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color("f5e84a"))
