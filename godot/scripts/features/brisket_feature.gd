extends Node

signal state_changed(previous: String, current: String)
signal ball_thrown(origin: Vector2, target: Vector2, direction: Vector2)
signal fetch_completed(trust: int, returns: int)

const FRIENDLY := "friendly"
const BALL := "ball"
const BARK := "bark"
const CHASE := "chase"
const TELEGRAPH := "telegraph"
const TRUST := "trust"
const CONFIG_PATH := "res://data/features/brisket.json"
const DEFAULTS := {
	"display_name": "BRISKET",
	"spawn_offset": [48, 30],
	"ball_offset": [82, 32],
	"fallback_origin": [560, 360],
	"follow_speed": 1.7,
	"chase_speed": 4.0,
	"throw_distance": 220.0,
	"ball_flight_ticks": 48,
	"telegraph_ticks": 20,
	"bark_ticks": 42,
	"trust_ticks": 72,
	"follow_distance": 88.0,
	"catch_distance": 13.0,
	"return_distance": 30.0,
	"interaction_range": 72.0,
	"trust_per_return": 1,
	"fur": "#b86b3d",
	"fur_light": "#e6ad67",
	"ball": "#ff941f"
}

var main: Node
var brisket: BrisketActor
var ball: OrangeBall
var state := FRIENDLY
var trust := 0
var returns := 0
var ball_mode := "ground"
var throw_origin := Vector2.ZERO
var throw_target := Vector2.ZERO
var throw_direction := Vector2.RIGHT
var state_tick := 0
var flight_tick := 0
var config: Dictionary = DEFAULTS.duplicate(true)
var _ready_to_play := false

func setup(main_node: Node) -> void:
	if _ready_to_play:
		return
	main = main_node
	_load_config()
	var player = _player()
	var origin := _vector(config.fallback_origin)
	if is_instance_valid(player):
		origin = player.global_position
	elif is_instance_valid(main) and main.has_method("get_spawn"):
		origin = main.get_spawn()
	var actor_root: Node = self
	if is_instance_valid(main):
		actor_root = main.get_node_or_null("Actors") as Node
		if actor_root == null:
			actor_root = main
	brisket = BrisketActor.new()
	brisket.name = "Brisket"
	brisket.feature = self
	actor_root.add_child(brisket)
	brisket.position = origin + _vector(config.spawn_offset)
	ball = OrangeBall.new()
	ball.name = "OrangeBall"
	ball.feature = self
	actor_root.add_child(ball)
	ball.position = origin + _vector(config.ball_offset)
	throw_origin = ball.position
	throw_target = throw_origin
	_ready_to_play = true
	set_physics_process(true)

func _ready() -> void:
	set_physics_process(false)

func _load_config() -> void:
	if not FileAccess.file_exists(CONFIG_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(CONFIG_PATH))
	if not parsed is Dictionary:
		return
	for key in DEFAULTS:
		if not parsed.has(key):
			continue
		var expected_type := typeof(DEFAULTS[key])
		var actual_type := typeof(parsed[key])
		if expected_type in [TYPE_INT, TYPE_FLOAT] and actual_type in [TYPE_INT, TYPE_FLOAT]:
			config[key] = parsed[key]
		elif actual_type == expected_type:
			config[key] = parsed[key]

func _physics_process(_delta: float) -> void:
	tick()

func tick() -> void:
	if not _ready_to_play or not is_instance_valid(brisket) or not is_instance_valid(ball):
		return
	state_tick += 1
	_resolve_ball_flight()
	var player = _player()
	match state:
		FRIENDLY:
			if is_instance_valid(player):
				_move_brisket_toward(player.global_position, float(config.follow_speed), float(config.follow_distance))
		BARK:
			if state_tick >= int(config.bark_ticks):
				_set_state(FRIENDLY)
		TELEGRAPH:
			if state_tick >= int(config.telegraph_ticks):
				_set_state(CHASE)
		CHASE:
			_move_brisket_toward(ball.global_position, float(config.chase_speed))
			if brisket.global_position.distance_to(ball.global_position) <= float(config.catch_distance):
				ball_mode = "carried"
				_set_state(BALL)
		BALL:
			ball.global_position = brisket.global_position + Vector2(10, -9)
			if is_instance_valid(player):
				_move_brisket_toward(player.global_position, float(config.chase_speed), float(config.return_distance))
				if brisket.global_position.distance_to(player.global_position) <= float(config.return_distance) + float(config.chase_speed):
					_complete_fetch()
			else:
				_complete_fetch()
		TRUST:
			ball.global_position = brisket.global_position + Vector2(10, -9)
			if state_tick >= int(config.trust_ticks):
				ball_mode = "ground"
				ball.global_position = brisket.global_position + Vector2(18, 10)
				throw_origin = ball.global_position
				throw_target = throw_origin
				_set_state(FRIENDLY)
	brisket.queue_redraw()
	ball.queue_redraw()

func advance_ticks(count: int) -> void:
	for index in range(maxi(0, count)):
		tick()

func interact_brisket(_actor: Node) -> void:
	if state in [CHASE, TELEGRAPH, BALL]:
		return
	_set_state(BARK)
	_emit_audio("brisket_bark")
	_notify("BRISKET: Woof! Your best boy has your back.", "good")

func interact_ball(actor: Node) -> void:
	var direction := Vector2.RIGHT
	if is_instance_valid(actor):
		var facing: Variant = actor.get("facing_vector")
		if facing is Vector2 and facing.length_squared() > 0.01:
			direction = facing
		else:
			direction = actor.global_position - brisket.global_position
	throw_ball(direction)

func throw_ball(direction: Vector2) -> bool:
	if not _ready_to_play or ball_mode != "ground" or state in [CHASE, TELEGRAPH, BALL, TRUST]:
		return false
	if direction.length_squared() <= 0.001:
		direction = Vector2.RIGHT
	throw_direction = Vector2.from_angle(snappedf(direction.angle(), PI * 0.25))
	throw_origin = ball.global_position
	throw_target = throw_origin + throw_direction * float(config.throw_distance)
	flight_tick = 0
	ball_mode = "flying"
	_set_state(TELEGRAPH)
	ball_thrown.emit(throw_origin, throw_target, throw_direction)
	_emit_audio("brisket_ball_throw")
	return true

func can_interact_brisket(actor: Node) -> bool:
	return _ready_to_play and state not in [CHASE, TELEGRAPH, BALL] and _in_range(actor, brisket)

func can_interact_ball(actor: Node) -> bool:
	return _ready_to_play and ball_mode == "ground" and state not in [CHASE, TELEGRAPH, BALL, TRUST] and _in_range(actor, ball)

func brisket_prompt() -> String:
	if state == BARK:
		return "BRISKET: WOOF!"
	if state == TRUST:
		return "BRISKET TRUSTS YOU  |  Trust %d" % trust
	return "E  Bark with Brisket  |  Trust %d" % trust

func ball_prompt() -> String:
	return "E  Throw the orange ball"

func _resolve_ball_flight() -> void:
	if ball_mode != "flying":
		return
	flight_tick += 1
	var duration := maxi(1, int(config.ball_flight_ticks))
	var weight := minf(1.0, float(flight_tick) / float(duration))
	ball.global_position = throw_origin.lerp(throw_target, weight)
	ball.arc_height = sin(weight * PI) * 24.0
	if flight_tick >= duration:
		ball_mode = "ground"
		ball.global_position = throw_target
		ball.arc_height = 0.0

func _complete_fetch() -> void:
	returns += 1
	trust += int(config.trust_per_return)
	_set_state(TRUST)
	_emit_audio("brisket_happy")
	_notify("BRISKET returned the ball! Trust +%d (total %d)" % [int(config.trust_per_return), trust], "good")
	fetch_completed.emit(trust, returns)

func _set_state(next: String) -> void:
	if state == next:
		state_tick = 0
		return
	var previous := state
	state = next
	state_tick = 0
	state_changed.emit(previous, state)

func _move_brisket_toward(target: Vector2, speed: float, stop_distance: float = 0.0) -> void:
	var difference := target - brisket.global_position
	if difference.length() <= stop_distance:
		return
	brisket.global_position += difference.normalized() * minf(speed, maxf(0.0, difference.length() - stop_distance))
	brisket.heading = difference.normalized()

func _player() -> Node:
	if is_instance_valid(main):
		var candidate: Variant = main.get("player")
		if candidate is Node and is_instance_valid(candidate):
			return candidate
	return get_tree().get_first_node_in_group("player") if is_inside_tree() else null

func _in_range(actor: Node, target: Node2D) -> bool:
	return is_instance_valid(actor) and actor is Node2D and actor.global_position.distance_to(target.global_position) <= float(config.interaction_range)

func _notify(text: String, tone: String) -> void:
	var events = get_node_or_null("/root/Events")
	if events != null and events.has_signal("notification_requested"):
		events.emit_signal("notification_requested", text, tone)

func _emit_audio(cue: String) -> void:
	var events = get_node_or_null("/root/Events")
	if events != null and events.has_signal("audio_requested"):
		events.emit_signal("audio_requested", cue)

static func _vector(value: Variant) -> Vector2:
	if value is Array and value.size() >= 2:
		return Vector2(float(value[0]), float(value[1]))
	return Vector2.ZERO

class BrisketActor extends Area2D:
	var feature: Node
	var heading := Vector2.DOWN

	func _ready() -> void:
		add_to_group("interactable")
		add_to_group("brisket")
		collision_layer = 16
		collision_mask = 0
		monitoring = false
		var collision := CollisionShape2D.new()
		var shape := CircleShape2D.new()
		shape.radius = 17.0
		collision.shape = shape
		add_child(collision)

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(feature) and feature.can_interact_brisket(actor)

	func interact(actor: Node) -> void:
		if is_instance_valid(feature):
			feature.interact_brisket(actor)

	func interaction_prompt() -> String:
		return feature.brisket_prompt() if is_instance_valid(feature) else "BRISKET"

	func _draw() -> void:
		var fur := Color("b86b3d")
		var light := Color("e6ad67")
		var current := "friendly"
		if is_instance_valid(feature):
			fur = Color(str(feature.config.fur))
			light = Color(str(feature.config.fur_light))
			current = feature.state
		var crouch := 3.0 if current == "telegraph" else 0.0
		var wag := 4.0 if current in ["friendly", "trust"] else 0.0
		draw_rect(Rect2(-17, 9, 34, 5), Color(0.03, 0.02, 0.05, 0.35))
		draw_rect(Rect2(-18, -5 + crouch, 7, 3), light)
		draw_rect(Rect2(-21, -9 + crouch - wag, 4, 6), fur)
		draw_rect(Rect2(-13, -9 + crouch, 27, 16), fur)
		draw_rect(Rect2(-10, 5 + crouch, 5, 7), light)
		draw_rect(Rect2(7, 5 + crouch, 5, 7), light)
		draw_rect(Rect2(7, -15 + crouch, 15, 14), light)
		draw_rect(Rect2(7, -18 + crouch, 5, 8), fur)
		draw_rect(Rect2(17, -18 + crouch, 5, 8), fur)
		draw_rect(Rect2(17, -9 + crouch, 3, 3), Color("171426"))
		draw_rect(Rect2(22, -6 + crouch, 3, 3), Color("171426"))
		draw_rect(Rect2(6, -1 + crouch, 16, 3), Color("28d6dc"))
		if current == "bark":
			draw_rect(Rect2(26, -12, 3, 3), Color("f5e84a"))
			draw_rect(Rect2(31, -17, 3, 3), Color("f5e84a"))
		if current in ["ball", "trust"]:
			draw_circle(Vector2(24, 0), 5, Color("ff941f"))
		var label := "BRISKET"
		var width := ThemeDB.fallback_font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, 10).x
		draw_string(ThemeDB.fallback_font, Vector2(-width * 0.5, -27), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color("f5e84a"))

class OrangeBall extends Area2D:
	var feature: Node
	var arc_height := 0.0

	func _ready() -> void:
		add_to_group("interactable")
		add_to_group("brisket_ball")
		collision_layer = 16
		collision_mask = 0
		monitoring = false
		var collision := CollisionShape2D.new()
		var shape := CircleShape2D.new()
		shape.radius = 12.0
		collision.shape = shape
		add_child(collision)

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(feature) and feature.can_interact_ball(actor)

	func interact(actor: Node) -> void:
		if is_instance_valid(feature):
			feature.interact_ball(actor)

	func interaction_prompt() -> String:
		return feature.ball_prompt() if is_instance_valid(feature) else "ORANGE BALL"

	func _draw() -> void:
		var orange := Color("ff941f")
		if is_instance_valid(feature):
			orange = Color(str(feature.config.ball))
		draw_circle(Vector2(0, 4), 6.0 - arc_height * 0.08, Color(0.03, 0.02, 0.05, 0.25))
		var at := Vector2(0, -arc_height)
		draw_circle(at, 7, Color("8f3d24"))
		draw_circle(at + Vector2(-1, -1), 5, orange)
		draw_rect(Rect2(at + Vector2(-3, -4), Vector2(3, 2)), Color("ffd166"))
