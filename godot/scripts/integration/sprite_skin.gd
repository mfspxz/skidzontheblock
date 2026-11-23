extends Node

const MANIFEST_PATH := "res://data/integration/sprite_skins.json"
const OVERLAY_NAME := "I02SpriteSkin"

var _main: Node
var _actors: Node
var _manifest: Dictionary = {}

func setup(main) -> void:
	if not is_instance_valid(main):
		return
	_main = main
	name = "I02SpriteSkin"
	if get_parent() == null:
		main.add_child(self)
	_manifest = _read_manifest()
	call_deferred("_install")

func _install() -> void:
	if not is_instance_valid(_main) or not is_inside_tree():
		return
	_actors = _main.get_node_or_null("Actors")
	if _actors == null:
		return
	if not _actors.child_entered_tree.is_connected(_on_actor_added):
		_actors.child_entered_tree.connect(_on_actor_added)
	for actor in _actors.get_children():
		_apply_skin.call_deferred(actor)

func _on_actor_added(actor: Node) -> void:
	_apply_skin.call_deferred(actor)

func _apply_skin(actor: Node) -> void:
	if not is_instance_valid(actor) or not actor is Node2D:
		return
	if actor.get_node_or_null(OVERLAY_NAME) != null:
		return
	var path := ""
	if actor.is_in_group("player"):
		path = str(_manifest.get("player", ""))
	elif actor.is_in_group("npc"):
		var archetype := str(actor.get("archetype"))
		var npc_skins: Dictionary = _manifest.get("npc_by_archetype", {})
		path = str(npc_skins.get(archetype, _manifest.get("npc_default", "")))
	else:
		return
	var texture := _load_texture(path)
	if texture == null:
		return
	var sprite := Sprite2D.new()
	sprite.name = OVERLAY_NAME
	sprite.texture = texture
	sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var offset: Array = _manifest.get("offset", [0, -4])
	if offset.size() >= 2:
		sprite.position = Vector2(float(offset[0]), float(offset[1]))
	actor.add_child(sprite)

func _load_texture(path: String) -> Texture2D:
	if path.is_empty() or not ResourceLoader.exists(path, "Texture2D"):
		return null
	return load(path) as Texture2D

func _read_manifest() -> Dictionary:
	if not FileAccess.file_exists(MANIFEST_PATH):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(MANIFEST_PATH))
	return parsed if parsed is Dictionary else {}
