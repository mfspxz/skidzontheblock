extends Node2D

signal telegraph_started(target: Node2D, duration: float)
signal attack_hit(target: Node2D, amount: int, remaining_health: int)
signal attack_missed(target: Node2D)
signal recovery_started
signal attack_recovered

enum Phase { READY, TELEGRAPH, ACTIVE, RECOVERY }

@export_range(1, 100, 1) var damage_amount := 14
@export_range(8.0, 128.0, 1.0) var attack_range := 48.0
@export_range(10.0, 360.0, 1.0) var attack_arc_degrees := 110.0
@export_range(0.05, 2.0, 0.01) var telegraph_duration := 0.35
@export_range(0.01, 1.0, 0.01) var active_duration := 0.08
@export_range(0.05, 3.0, 0.01) var recovery_duration := 0.45
@export_range(0.0, 5.0, 0.01) var cooldown_duration := 0.85
@export var damage_source := "arcade scuffle"
@export var auto_acquire_target := true
@export var auto_attack := true

var target: Node2D
var phase: Phase = Phase.READY
var cooldown_remaining := 0.0
var phase_remaining := 0.0
var attack_serial := 0

var _attack_direction := Vector2.DOWN
var _hit_resolved := false
@onready var _hit_area: Area2D = $HitArea

func _ready() -> void:
	var circle := _hit_area.get_node("CollisionShape2D").shape as CircleShape2D
	circle.radius = attack_range
	_hit_area.collision_layer = 32
	_hit_area.collision_mask = 2
	if auto_acquire_target:
		_acquire_target()
	if "--combat-self-test" in OS.get_cmdline_user_args():
		call_deferred("_run_self_test")

func _physics_process(delta: float) -> void:
	cooldown_remaining = maxf(0.0, cooldown_remaining - delta)
	if phase != Phase.READY:
		phase_remaining -= delta
		if phase_remaining <= 0.0:
			_advance_phase()
	if auto_acquire_target and not is_instance_valid(target):
		_acquire_target()
	if auto_attack and _target_within_reach():
		try_attack(target)
	queue_redraw()

func can_attack() -> bool:
	return phase == Phase.READY and cooldown_remaining <= 0.0 and GameState.health > 0

func try_attack(actor: Node2D = null) -> bool:
	if actor != null:
		target = actor
	if not can_attack() or not is_instance_valid(target) or not _target_within_reach():
		return false
	var offset := target.global_position - global_position
	if offset.length_squared() > 0.001:
		_attack_direction = offset.normalized()
	attack_serial += 1
	_hit_resolved = false
	cooldown_remaining = cooldown_duration
	phase = Phase.TELEGRAPH
	phase_remaining = telegraph_duration
	telegraph_started.emit(target, telegraph_duration)
	queue_redraw()
	return true

func request_attack(actor: Node2D = null) -> bool:
	return try_attack(actor)

func cancel_attack() -> void:
	phase = Phase.READY
	phase_remaining = 0.0
	_hit_resolved = false
	queue_redraw()

func reset_combat() -> void:
	cancel_attack()
	cooldown_remaining = 0.0
	attack_serial = 0

func is_attacking() -> bool:
	return phase == Phase.TELEGRAPH or phase == Phase.ACTIVE

func is_recovering() -> bool:
	return phase == Phase.RECOVERY

func get_snapshot() -> Dictionary:
	return {
		"phase": Phase.keys()[phase],
		"phase_remaining": maxf(0.0, phase_remaining),
		"cooldown_remaining": cooldown_remaining,
		"attack_serial": attack_serial,
		"hit_resolved": _hit_resolved,
	}

func _advance_phase() -> void:
	match phase:
		Phase.TELEGRAPH:
			phase = Phase.ACTIVE
			phase_remaining = active_duration
			_resolve_hit()
		Phase.ACTIVE:
			phase = Phase.RECOVERY
			phase_remaining = recovery_duration
			recovery_started.emit()
		Phase.RECOVERY:
			phase = Phase.READY
			phase_remaining = 0.0
			attack_recovered.emit()

func _resolve_hit() -> void:
	if _hit_resolved:
		return
	_hit_resolved = true
	if not _target_inside_attack():
		attack_missed.emit(target)
		return
	if GameState.damage(damage_amount, damage_source):
		attack_hit.emit(target, damage_amount, GameState.health)
	else:
		attack_missed.emit(target)

func _target_within_reach() -> bool:
	if not is_instance_valid(target) or GameState.health <= 0:
		return false
	return global_position.distance_squared_to(target.global_position) <= attack_range * attack_range

func _target_inside_attack() -> bool:
	if not _target_within_reach() or not target is CollisionObject2D:
		return false
	if not _hit_area.overlaps_body(target):
		return false
	var offset := target.global_position - global_position
	if offset.length_squared() <= 0.001:
		return true
	var minimum_dot := cos(deg_to_rad(attack_arc_degrees * 0.5))
	return _attack_direction.dot(offset.normalized()) >= minimum_dot

func _acquire_target() -> void:
	var players := get_tree().get_nodes_in_group("player")
	target = players[0] as Node2D if not players.is_empty() else null

func _draw() -> void:
	if phase == Phase.READY:
		return
	var color := Color(1.0, 0.73, 0.2, 0.24)
	if phase == Phase.ACTIVE:
		color = Color(1.0, 0.25, 0.22, 0.58)
	elif phase == Phase.RECOVERY:
		color = Color(0.55, 0.35, 0.65, 0.12)
	var points := _sector_points()
	draw_colored_polygon(points, color)
	points.append(points[0])
	draw_polyline(points, Color(color, 0.9), 2.0, false)

func _sector_points() -> PackedVector2Array:
	var points := PackedVector2Array([Vector2.ZERO])
	var half_arc := deg_to_rad(attack_arc_degrees * 0.5)
	var start := _attack_direction.angle() - half_arc
	for index in range(13):
		var angle := start + half_arc * 2.0 * float(index) / 12.0
		var point := Vector2.from_angle(angle) * attack_range
		points.append(Vector2(roundf(point.x), roundf(point.y)))
	return points

func _run_self_test() -> void:
	auto_attack = false
	auto_acquire_target = false
	GameState.reset_run()
	var body := CharacterBody2D.new()
	body.collision_layer = 2
	body.collision_mask = 0
	body.position = Vector2(0, 24)
	var shape := CollisionShape2D.new()
	var circle := CircleShape2D.new()
	circle.radius = 7.0
	shape.shape = circle
	body.add_child(shape)
	add_child(body)
	target = body
	await get_tree().physics_frame
	await get_tree().physics_frame
	var starting_health: int = GameState.health
	var first: bool = try_attack(body)
	var spam: bool = try_attack(body)
	await get_tree().create_timer(0.5).timeout
	var one_hit: bool = GameState.health == starting_health - damage_amount
	var blocked_during_recovery: bool = not try_attack(body)
	await get_tree().create_timer(0.5).timeout
	var second: bool = try_attack(body)
	await get_tree().create_timer(0.5).timeout
	var two_hits: bool = GameState.health == starting_health - damage_amount * 2
	var passed: bool = first and not spam and one_hit and blocked_during_recovery and second and two_hits
	print("COMBAT SELF-TEST: ", "PASS" if passed else "FAIL", " health=", GameState.health, " snapshot=", get_snapshot())
	GameState.reset_run()
	get_tree().quit(0 if passed else 1)
