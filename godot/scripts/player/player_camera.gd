extends Camera2D

var world_size := Vector2.ZERO

func _ready() -> void:
	position_smoothing_enabled = true
	position_smoothing_speed = 7.0
	limit_smoothed = true
	ignore_rotation = true
	rotation = 0.0

func set_world_bounds(size: Vector2) -> void:
	world_size = Vector2(maxf(size.x, 0.0), maxf(size.y, 0.0))
	limit_left = 0
	limit_top = 0
	limit_right = int(ceilf(world_size.x))
	limit_bottom = int(ceilf(world_size.y))
	reset_smoothing()
