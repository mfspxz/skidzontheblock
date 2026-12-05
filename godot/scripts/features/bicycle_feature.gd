extends Node

const BicycleScene = preload("res://scenes/vehicles/bicycle.tscn")

var bicycle: CharacterBody2D
var _main: Node

func setup(main) -> void:
	if not main is Node or bicycle != null:
		return
	_main = main
	if is_inside_tree():
		_spawn_bicycle()
	else:
		call_deferred("_spawn_bicycle")

func get_bicycle() -> CharacterBody2D:
	return bicycle

func _spawn_bicycle() -> void:
	if bicycle != null or not is_instance_valid(_main) or not is_inside_tree():
		return
	var player = _main.get("player")
	var parent: Node = _main.get("actors")
	if not is_instance_valid(parent):
		parent = _main
	bicycle = BicycleScene.instantiate() as CharacterBody2D
	if bicycle == null:
		return
	bicycle.name = "BicycleFeatureBike"
	bicycle.set("ride_speed", 240.0)
	bicycle.set("sprint_speed", 330.0)
	bicycle.set("acceleration", 1100.0)
	bicycle.set("braking", 1500.0)
	parent.add_child(bicycle)
	var spawn := _find_spawn(player)
	if spawn == Vector2.INF:
		bicycle.queue_free()
		bicycle = null
		return
	bicycle.global_position = spawn
	bicycle.connect("rider_mounted", _on_rider_mounted)
	bicycle.connect("rider_dismounted", _on_rider_dismounted)

func _find_spawn(player: Variant) -> Vector2:
	var origin := Vector2.ZERO
	if is_instance_valid(player) and player is Node2D:
		origin = player.global_position
	elif is_instance_valid(_main.get("world")) and _main.world.has_method("get_spawn"):
		origin = _main.world.get_spawn()
	for offset in [Vector2(48, 0), Vector2(-48, 0), Vector2(0, 52), Vector2(0, -52), Vector2(80, 0), Vector2(-80, 0)]:
		var candidate: Vector2 = origin + offset
		if _is_clear(candidate, player):
			return candidate
	return Vector2.INF

func _is_clear(at: Vector2, player: Variant) -> bool:
	var collision := bicycle.get_node_or_null("CollisionShape2D") as CollisionShape2D
	if collision == null or collision.shape == null:
		return false
	var query := PhysicsShapeQueryParameters2D.new()
	query.shape = collision.shape
	query.transform = Transform2D(0.0, at + collision.position)
	query.collision_mask = 1 | 4 | 8
	query.exclude = [bicycle.get_rid()]
	if is_instance_valid(player) and player is CollisionObject2D:
		query.exclude.append(player.get_rid())
	return bicycle.get_world_2d().direct_space_state.intersect_shape(query, 1).is_empty()

func _on_rider_mounted(actor: Node) -> void:
	_restore_player_camera(actor)

func _on_rider_dismounted(actor: Node, _at: Vector2) -> void:
	_restore_player_camera(actor)

func _restore_player_camera(actor: Node) -> void:
	if not is_instance_valid(actor):
		return
	var camera := actor.get_node_or_null("Camera2D") as Camera2D
	if camera == null:
		return
	camera.make_current()
	if camera.has_method("reset_smoothing"):
		camera.reset_smoothing()
