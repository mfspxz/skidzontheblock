extends CharacterBody2D

signal rider_mounted(actor: Node)
signal rider_dismounted(actor: Node, at: Vector2)

@export var ride_speed := 220.0
@export var sprint_speed := 275.0
@export var acceleration := 900.0
@export var braking := 1200.0

var facing_vector := Vector2.UP
var move_input := Vector2.ZERO

var _rider: CharacterBody2D
var _rider_controls_enabled := true
var _rider_collision_layer := 2
var _rider_collision_mask := 1
var _rider_visible := true

func _ready() -> void:
	add_to_group("vehicle")
	add_to_group("interactable")
	collision_layer = 8
	collision_mask = 1 | 2 | 4 | 8
	motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
	safe_margin = 0.1
	if get_node_or_null("CollisionShape2D") == null:
		var collision := CollisionShape2D.new()
		collision.name = "CollisionShape2D"
		var shape := RectangleShape2D.new()
		shape.size = Vector2(16, 28)
		collision.shape = shape
		add_child(collision)

func _physics_process(delta: float) -> void:
	if not is_mounted():
		velocity = Vector2.ZERO
		move_input = Vector2.ZERO
		return
	if not is_instance_valid(_rider):
		_rider = null
		velocity = Vector2.ZERO
		return
	move_input = Input.get_vector("move_left", "move_right", "move_up", "move_down").limit_length(1.0)
	var speed := sprint_speed if Input.is_action_pressed("sprint") else ride_speed
	var rate := acceleration if move_input.length_squared() > 0.01 else braking
	velocity = velocity.move_toward(move_input * speed, rate * delta)
	if move_input.length_squared() > 0.01:
		facing_vector = move_input.normalized()
	move_and_slide()
	_rider.global_position = global_position
	queue_redraw()

func can_mount(actor: Node) -> bool:
	return (
		not is_mounted()
		and is_instance_valid(actor)
		and actor is CharacterBody2D
		and actor.is_in_group("player")
		and not actor.is_queued_for_deletion()
		and bool(actor.get("controls_enabled"))
	)

func mount(actor: Node) -> bool:
	if not can_mount(actor):
		return false
	_rider = actor as CharacterBody2D
	_rider_controls_enabled = bool(_rider.get("controls_enabled"))
	_rider_collision_layer = _rider.collision_layer
	_rider_collision_mask = _rider.collision_mask
	_rider_visible = _rider.visible
	_rider.velocity = Vector2.ZERO
	_rider.set("move_input", Vector2.ZERO)
	_rider.set("controls_enabled", false)
	_rider.collision_layer = 0
	_rider.collision_mask = 0
	_rider.hide()
	_rider.global_position = global_position
	move_input = Vector2.ZERO
	velocity = Vector2.ZERO
	rider_mounted.emit(_rider)
	queue_redraw()
	return true

func dismount() -> bool:
	if not is_mounted() or not is_instance_valid(_rider):
		return false
	var exit_position := _find_safe_exit()
	if exit_position == Vector2.INF:
		Events.notification_requested.emit("No room to get off here.", "warning")
		return false
	var actor := _rider
	_rider = null
	velocity = Vector2.ZERO
	move_input = Vector2.ZERO
	_restore_rider(actor, exit_position)
	rider_dismounted.emit(actor, exit_position)
	queue_redraw()
	return true

func is_mounted() -> bool:
	return is_instance_valid(_rider)

func get_rider() -> CharacterBody2D:
	return _rider if is_instance_valid(_rider) else null

func can_interact(actor: Node) -> bool:
	if not is_instance_valid(actor) or not actor is Node2D:
		return false
	if global_position.distance_to((actor as Node2D).global_position) > 72.0:
		return false
	return actor == _rider if is_mounted() else can_mount(actor)

func interact(actor: Node) -> void:
	if is_mounted():
		if actor == _rider:
			dismount()
	elif can_mount(actor):
		mount(actor)

func interaction_prompt() -> String:
	return "E  Dismount bicycle" if is_mounted() else "E  Ride bicycle"

func _find_safe_exit() -> Vector2:
	var side := Vector2(-facing_vector.y, facing_vector.x)
	var offsets: Array[Vector2] = [
		side * 30.0,
		-side * 30.0,
		-facing_vector * 36.0,
		facing_vector * 36.0,
		side * 44.0,
		-side * 44.0,
		-facing_vector * 50.0,
		facing_vector * 50.0,
	]
	for offset in offsets:
		var candidate := global_position + offset
		if _is_safe_exit(candidate):
			return candidate
	return Vector2.INF

func _is_safe_exit(at: Vector2) -> bool:
	if not is_instance_valid(_rider) or not is_inside_tree():
		return false
	var collision := _rider.get_node_or_null("CollisionShape2D") as CollisionShape2D
	var shape: Shape2D
	var shape_offset := Vector2.ZERO
	if collision != null and collision.shape != null:
		shape = collision.shape
		shape_offset = collision.position
	else:
		var fallback := CircleShape2D.new()
		fallback.radius = 8.0
		shape = fallback
	var query := PhysicsShapeQueryParameters2D.new()
	query.shape = shape
	query.transform = Transform2D(0.0, at + shape_offset)
	query.collision_mask = 1 | 4 | 8
	query.exclude = [get_rid(), _rider.get_rid()]
	query.margin = 0.1
	return get_world_2d().direct_space_state.intersect_shape(query, 1).is_empty()

func _restore_rider(actor: CharacterBody2D, at: Vector2) -> void:
	actor.global_position = at
	actor.velocity = Vector2.ZERO
	actor.set("move_input", Vector2.ZERO)
	actor.collision_layer = _rider_collision_layer
	actor.collision_mask = _rider_collision_mask
	actor.visible = _rider_visible
	actor.set("controls_enabled", _rider_controls_enabled)

func _exit_tree() -> void:
	if is_instance_valid(_rider):
		var actor := _rider
		_rider = null
		_restore_rider(actor, global_position)

func _draw() -> void:
	var visual_rotation := facing_vector.angle() + PI * 0.5
	draw_set_transform(Vector2.ZERO, visual_rotation)
	draw_rect(Rect2(-8, -17, 18, 36), Color(0.03, 0.02, 0.05, 0.3))
	draw_rect(Rect2(-3, -17, 6, 11), Color("171426"))
	draw_rect(Rect2(-3, 7, 6, 11), Color("171426"))
	draw_rect(Rect2(-1, -15, 2, 7), Color("8b9bb4"))
	draw_rect(Rect2(-1, 9, 2, 7), Color("8b9bb4"))
	draw_rect(Rect2(-9, -13, 18, 3), Color("d9a066"))
	draw_rect(Rect2(-8, 7, 16, 3), Color("171426"))
	draw_rect(Rect2(-2, -9, 4, 18), Color("28d6dc"))
	draw_rect(Rect2(-6, -2, 12, 4), Color("28d6dc"))
	draw_rect(Rect2(-6, 4, 4, 6), Color("28d6dc"))
	draw_rect(Rect2(2, 4, 4, 6), Color("28d6dc"))
	draw_rect(Rect2(-4, 5, 8, 4), Color("b44b3e"))
	draw_rect(Rect2(-6, -1, 12, 2), Color("f5e84a"))
	if is_mounted():
		draw_rect(Rect2(-7, -5, 14, 12), Color("b44b3e"))
		draw_rect(Rect2(-7, -5, 14, 3), Color("ff941f"))
		draw_rect(Rect2(-5, -12, 10, 8), Color("d9a066"))
		draw_rect(Rect2(-5, -13, 10, 3), Color("35145d"))
