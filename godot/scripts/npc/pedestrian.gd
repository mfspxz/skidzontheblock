extends "res://scripts/npc/npc.gd"

const DIRECTIONS: Array[Vector2] = [Vector2.RIGHT, Vector2.DOWN, Vector2.LEFT, Vector2.UP]

var _home := Vector2.ZERO
var _leg := 0
var _dwell_remaining := 0.0

func _ready() -> void:
	super._ready()
	_home = position
	_dwell_remaining = dwell_time

func _physics_process(delta: float) -> void:
	if walk_speed <= 0.0 or wander_radius <= 0.0:
		return
	if _dwell_remaining > 0.0:
		_dwell_remaining = maxf(0.0, _dwell_remaining - delta)
		return
	var target := _home + DIRECTIONS[_leg] * wander_radius
	position = position.move_toward(target, walk_speed * delta)
	if position.is_equal_approx(target):
		_leg = (_leg + 1) % DIRECTIONS.size()
		_dwell_remaining = dwell_time
