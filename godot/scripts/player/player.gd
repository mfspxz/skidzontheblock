extends CharacterBody2D

const PlayerCameraScript = preload("res://scripts/player/player_camera.gd")
const WALK_SPEED := 115.0
const RUN_SPEED := 190.0
const SPRINT_SPEED := 285.0

var controls_enabled := true
var facing := "down"
var facing_vector := Vector2.DOWN
var move_input := Vector2.ZERO
var spawn_position := Vector2.ZERO
var _camera: Camera2D
var _camera_bounds := Vector2.ZERO
var _has_camera_bounds := false
var _walk_phase := 0.0

func _ready() -> void:
	add_to_group("player")
	collision_layer = 2
	collision_mask = 1 | 4 | 8
	motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
	safe_margin = 0.1
	if get_node_or_null("CollisionShape2D") == null:
		var collision := CollisionShape2D.new()
		collision.name = "CollisionShape2D"
		var shape := RectangleShape2D.new()
		shape.size = Vector2(14, 16)
		collision.shape = shape
		collision.position = Vector2(0, 4)
		add_child(collision)
	_camera = get_node_or_null("Camera2D") as Camera2D
	if _camera == null:
		_camera = PlayerCameraScript.new()
		_camera.name = "Camera2D"
		add_child(_camera)
	if _has_camera_bounds:
		_apply_camera_bounds()
	_camera.make_current()

func _physics_process(delta: float) -> void:
	if not controls_enabled:
		velocity = Vector2.ZERO
		move_input = Vector2.ZERO
		queue_redraw()
		return
	move_input = Input.get_vector("move_left", "move_right", "move_up", "move_down").limit_length(1.0)
	var speed := WALK_SPEED
	if Input.is_action_pressed("sprint"):
		speed = SPRINT_SPEED
	elif Input.is_action_pressed("run"):
		speed = RUN_SPEED
	velocity = move_input * speed
	if move_input.length_squared() > 0.01:
		_update_facing(move_input)
		_walk_phase += delta * speed * 0.07
	move_and_slide()
	queue_redraw()

func _update_facing(direction: Vector2) -> void:
	var angle := snappedf(direction.angle(), PI * 0.25)
	var octant := Vector2.from_angle(angle)
	var axis := Vector2i(int(roundf(octant.x)), int(roundf(octant.y)))
	facing_vector = Vector2(axis).normalized()
	var horizontal := ""
	if axis.x < 0:
		horizontal = "left"
	elif axis.x > 0:
		horizontal = "right"
	if axis.y < 0:
		facing = "up" + ("_" + horizontal if not horizontal.is_empty() else "")
	elif axis.y > 0:
		facing = "down" + ("_" + horizontal if not horizontal.is_empty() else "")
	else:
		facing = horizontal

func reset_to_spawn(at: Vector2) -> void:
	spawn_position = at
	global_position = at
	velocity = Vector2.ZERO
	move_input = Vector2.ZERO
	facing = "down"
	facing_vector = Vector2.DOWN
	_walk_phase = 0.0
	controls_enabled = true
	if is_instance_valid(_camera):
		_camera.reset_smoothing()

func set_camera_bounds(size: Vector2) -> void:
	_camera_bounds = Vector2(maxf(size.x, 0.0), maxf(size.y, 0.0))
	_has_camera_bounds = true
	if is_instance_valid(_camera):
		_apply_camera_bounds()

func _apply_camera_bounds() -> void:
	if _camera.has_method("set_world_bounds"):
		_camera.set_world_bounds(_camera_bounds)
	else:
		_camera.limit_left = 0
		_camera.limit_top = 0
		_camera.limit_right = int(_camera_bounds.x)
		_camera.limit_bottom = int(_camera_bounds.y)

func is_moving() -> bool:
	return controls_enabled and get_real_velocity().length_squared() > 1.0

func _draw() -> void:
	var step := sin(_walk_phase) * 2.0 if is_moving() else 0.0
	draw_circle(Vector2(0, 10), 9, Color(0.03, 0.02, 0.05, 0.35))
	draw_rect(Rect2(-7, 4 + step, 5, 8), Color("171426"))
	draw_rect(Rect2(2, 4 - step, 5, 8), Color("171426"))
	draw_rect(Rect2(-8, -6, 16, 13), Color("b44b3e"))
	draw_rect(Rect2(-8, -6, 16, 3), Color("ff941f"))
	draw_circle(Vector2(0, -10), 7, Color("d9a066"))
	draw_arc(Vector2(0, -11), 7, PI, TAU, 12, Color("35145d"), 5, true)
	var face_offset := facing_vector * Vector2(3, 2)
	if facing_vector.y >= 0.0:
		draw_circle(face_offset + Vector2(-2, -10), 1, Color("171426"))
		draw_circle(face_offset + Vector2(2, -10), 1, Color("171426"))
	else:
		draw_rect(Rect2(-6, -14, 12, 7), Color("35145d"))
