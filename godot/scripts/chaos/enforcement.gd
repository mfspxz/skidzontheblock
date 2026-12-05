extends Node2D

signal officer_state_changed(npc_id: String, state: String, wanted_level: int)
signal undercover_revealed(officer: CharacterBody2D)
signal tag_telegraphed(officer: CharacterBody2D, duration: float)
signal tag_resolved(officer: CharacterBody2D, hit: bool, damage: int)

const WantedScript = preload("res://scripts/chaos/wanted.gd")
const POLICE_ID := "beat_officer"
const UNDERCOVER_ID := "undercover_officer"

@export var reactions_enabled := true
@export var automatic_player_targeting := true

var wanted
var target: Node2D
var police_officer: CharacterBody2D
var undercover_officer: CharacterBody2D
var wanted_level := 0

var _officers: Array = []
var _test_checks := 0
var _test_failures: Array[String] = []

class Officer:
	extends CharacterBody2D

	signal state_changed(npc_id: String, state: String, level: int)
	signal revealed(officer: CharacterBody2D)
	signal telegraphed(officer: CharacterBody2D, duration: float)
	signal resolved(officer: CharacterBody2D, hit: bool, damage: int)

	var controller
	var npc_id := ""
	var display_name := ""
	var archetype := "police"
	var home_position := Vector2.ZERO
	var patrol_points: Array[Vector2] = []
	var wanted_level := 0
	var behavior_state := ""
	var is_revealed := false
	var reveal_remaining := 0.0
	var reveal_duration := 0.7
	var tag_phase := "ready"
	var tag_remaining := 0.0
	var tag_cooldown_remaining := 0.0
	var tag_windup := 0.45
	var tag_cooldown := 1.5
	var tag_range := 44.0
	var tag_damage := 8
	var tag_serial := 0
	var facing := Vector2.DOWN

	var _patrol_index := 0

	func _ready() -> void:
		add_to_group("npc")
		add_to_group("interactable")
		add_to_group("enforcement")
		collision_layer = 4
		collision_mask = 1
		motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
		safe_margin = 0.1
		var collision := CollisionShape2D.new()
		collision.name = "CollisionShape2D"
		var shape := RectangleShape2D.new()
		shape.size = Vector2(14, 16)
		collision.shape = shape
		collision.position = Vector2(0, 4)
		add_child(collision)
		set_wanted_level(wanted_level)

	func _physics_process(delta: float) -> void:
		if not is_instance_valid(controller) or not controller.reactions_enabled:
			velocity = Vector2.ZERO
			return
		tag_cooldown_remaining = maxf(0.0, tag_cooldown_remaining - delta)
		if reveal_remaining > 0.0:
			reveal_remaining = maxf(0.0, reveal_remaining - delta)
			if reveal_remaining == 0.0 and wanted_level == 2:
				_set_state("tail")
		if tag_phase == "windup":
			_update_tag(delta)
			queue_redraw()
			return
		var actor: Node2D = controller.get_target()
		match behavior_state:
			"patrol", "blend":
				_follow_patrol(30.0 if archetype == "police" else 23.0)
			"watch":
				velocity = Vector2.ZERO
				_face_actor(actor)
			"approach":
				_move_toward_actor(actor, 58.0, 0.0)
			"tail":
				_tail_actor(actor)
			"chase":
				var speed := 88.0 if archetype == "police" else 102.0
				var lead := 0.0 if archetype == "police" else 0.24
				_move_toward_actor(actor, speed + float(maxi(0, wanted_level - 3)) * 5.0, lead)
			_:
				velocity = Vector2.ZERO
		_try_start_tag(actor)
		move_and_slide()
		queue_redraw()

	func set_wanted_level(value: int) -> void:
		wanted_level = clampi(value, 0, 5)
		if archetype == "undercover":
			if wanted_level >= 2 and not is_revealed:
				is_revealed = true
				reveal_remaining = reveal_duration
				revealed.emit(self)
			elif wanted_level < 2:
				is_revealed = false
				reveal_remaining = 0.0
		if wanted_level < 3:
			cancel_tag()
		_set_state(_desired_state())

	func get_behavior_state() -> String:
		return behavior_state

	func is_undercover_revealed() -> bool:
		return is_revealed

	func is_telegraphing() -> bool:
		return tag_phase == "windup"

	func get_snapshot() -> Dictionary:
		return {
			"npc_id": npc_id,
			"archetype": archetype,
			"state": behavior_state,
			"wanted_level": wanted_level,
			"revealed": is_revealed,
			"reveal_remaining": reveal_remaining,
			"tag_phase": tag_phase,
			"tag_remaining": maxf(0.0, tag_remaining),
			"tag_cooldown_remaining": tag_cooldown_remaining,
			"tag_serial": tag_serial,
			"position": global_position,
		}

	func reset_actor() -> void:
		global_position = home_position
		velocity = Vector2.ZERO
		_patrol_index = 0
		tag_cooldown_remaining = 0.0
		tag_serial = 0
		cancel_tag()
		set_wanted_level(wanted_level)

	func cancel_tag() -> void:
		tag_phase = "ready"
		tag_remaining = 0.0

	func can_interact(actor: Node) -> bool:
		return actor is Node2D and global_position.distance_to(actor.global_position) <= 72.0

	func interact(actor: Node) -> void:
		if not can_interact(actor):
			return
		var lines: Array
		if archetype == "police":
			match wanted_level:
				0:
					lines = ["Keep it cartoon, skid.", "My beat is two rectangles and a suspicious pigeon."]
				1:
					lines = ["The wanted meter says WATCHFUL. Very official shading."]
				_:
					lines = ["That yellow ring warns about an arcade tag.", "No actual procedure. Just extremely dramatic geometry."]
		elif not is_revealed:
			lines = ["Nice weather. I am a completely ordinary hoodie rectangle."]
		else:
			lines = ["Surprise! Undercover arcade NPC.", "My disguise was one moustache and poor lighting."]
		Events.dialogue_requested.emit(npc_id, lines)

	func interaction_prompt() -> String:
		if archetype == "undercover" and not is_revealed:
			return "E  Talk to SKATER?"
		return "E  Talk to %s" % display_name

	func _desired_state() -> String:
		if archetype == "police":
			match wanted_level:
				0: return "patrol"
				1: return "watch"
				2: return "approach"
				_: return "chase"
		if wanted_level < 2:
			return "blend"
		if wanted_level >= 3:
			return "chase"
		return "reveal" if reveal_remaining > 0.0 else "tail"

	func _set_state(next_state: String) -> void:
		if behavior_state == next_state:
			return
		behavior_state = next_state
		state_changed.emit(npc_id, behavior_state, wanted_level)

	func _follow_patrol(speed: float) -> void:
		if patrol_points.is_empty():
			velocity = Vector2.ZERO
			return
		var destination := patrol_points[_patrol_index]
		if global_position.distance_to(destination) <= 3.0:
			_patrol_index = (_patrol_index + 1) % patrol_points.size()
			destination = patrol_points[_patrol_index]
		_move_toward_point(destination, speed)

	func _tail_actor(actor: Node2D) -> void:
		if not is_instance_valid(actor):
			_follow_patrol(23.0)
			return
		var actor_velocity: Vector2 = controller.get_target_velocity()
		var direction := actor_velocity.normalized() if actor_velocity.length_squared() > 4.0 else Vector2.DOWN
		var destination := actor.global_position - direction * 64.0 + direction.orthogonal() * 24.0
		if global_position.distance_to(actor.global_position) > 360.0:
			velocity = Vector2.ZERO
			return
		_move_toward_point(destination, 52.0)

	func _move_toward_actor(actor: Node2D, speed: float, lead_seconds: float) -> void:
		if not is_instance_valid(actor) or global_position.distance_to(actor.global_position) > 440.0:
			velocity = Vector2.ZERO
			return
		var destination := actor.global_position
		if lead_seconds > 0.0:
			var lead: Vector2 = controller.get_target_velocity() * lead_seconds
			destination += lead.limit_length(44.0)
		_move_toward_point(destination, speed)

	func _move_toward_point(destination: Vector2, speed: float) -> void:
		var offset := destination - global_position
		if offset.length() <= 5.0:
			velocity = Vector2.ZERO
		else:
			facing = offset.normalized()
			velocity = facing * speed

	func _face_actor(actor: Node2D) -> void:
		if is_instance_valid(actor):
			var offset := actor.global_position - global_position
			if offset.length_squared() > 1.0:
				facing = offset.normalized()

	func _try_start_tag(actor: Node2D) -> void:
		if wanted_level < 3 or reveal_remaining > 0.0 or tag_cooldown_remaining > 0.0:
			return
		if not is_instance_valid(actor) or GameState.health <= 0:
			return
		if global_position.distance_to(actor.global_position) > tag_range:
			return
		tag_phase = "windup"
		tag_remaining = tag_windup
		velocity = Vector2.ZERO
		telegraphed.emit(self, tag_windup)

	func _update_tag(delta: float) -> void:
		velocity = Vector2.ZERO
		var actor: Node2D = controller.get_target()
		if wanted_level < 3 or not is_instance_valid(actor) or GameState.health <= 0:
			cancel_tag()
			return
		_face_actor(actor)
		tag_remaining = maxf(0.0, tag_remaining - delta)
		if tag_remaining > 0.0:
			return
		tag_phase = "ready"
		tag_cooldown_remaining = tag_cooldown
		tag_serial += 1
		var hit := global_position.distance_to(actor.global_position) <= tag_range + 12.0
		var applied := 0
		if hit and GameState.damage(tag_damage, "fictional arcade enforcement tag"):
			applied = tag_damage
			Events.audio_requested.emit("arcade_hit")
		resolved.emit(self, applied > 0, applied)

	func _draw() -> void:
		var dark := Color("171426")
		var accent := Color("28d6dc") if archetype == "police" else Color("e927a9")
		draw_circle(Vector2(0, 10), 9, Color(0.03, 0.02, 0.05, 0.35))
		draw_rect(Rect2(-7, 4, 5, 8), dark)
		draw_rect(Rect2(2, 4, 5, 8), dark)
		draw_rect(Rect2(-8, -6, 16, 14), accent)
		draw_rect(Rect2(-8, -6, 16, 3), accent.lightened(0.25))
		draw_circle(Vector2(0, -10), 6, Color("d9a066"))
		if archetype == "police":
			draw_rect(Rect2(-7, -16, 14, 5), dark)
			draw_rect(Rect2(-8, -13, 16, 3), Color("28d6dc"))
			draw_rect(Rect2(-2, -3, 4, 5), Color("f5e84a"))
		else:
			draw_arc(Vector2(0, -11), 7, PI, TAU, 12, dark, 5, true)
			draw_rect(Rect2(-6, -11, 4, 2), dark)
			draw_rect(Rect2(2, -11, 4, 2), dark)
			if is_revealed:
				draw_rect(Rect2(-3, -7, 6, 1), dark)
				draw_rect(Rect2(-2, -3, 4, 5), Color("f5e84a"))
		if behavior_state == "watch" or behavior_state == "approach" or behavior_state == "reveal":
			draw_string(ThemeDB.fallback_font, Vector2(-3, -25), "!", HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("f5e84a"))
		if tag_phase == "windup":
			var progress := 1.0 - tag_remaining / tag_windup
			draw_arc(Vector2.ZERO, tag_range, 0.0, TAU, 32, Color(1.0, 0.91, 0.29, 0.35), 3.0, true)
			draw_arc(Vector2.ZERO, tag_range, -PI * 0.5, -PI * 0.5 + TAU * progress, 32, Color("f5e84a"), 2.0, true)
		var label := display_name
		if archetype == "undercover" and not is_revealed:
			label = "SKATER?"
		draw_string(ThemeDB.fallback_font, Vector2(-29, -22), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color("f5e84a"))
		draw_string(ThemeDB.fallback_font, Vector2(-23, 25), behavior_state.to_upper(), HORIZONTAL_ALIGNMENT_LEFT, -1, 8, accent)

func _ready() -> void:
	add_to_group("enforcement_controller")
	wanted = get_node_or_null("Wanted")
	if wanted == null:
		wanted = WantedScript.new()
		wanted.name = "Wanted"
		add_child(wanted)
	_connect_wanted()
	police_officer = _spawn_officer(POLICE_ID, "BEAT COP", "police", Vector2(-44, 0))
	undercover_officer = _spawn_officer(UNDERCOVER_ID, "UNDERCOVER", "undercover", Vector2(44, 0))
	_sync_wanted()
	Events.run_reset.connect(reset_enforcement)
	if "--enforcement-self-test" in OS.get_cmdline_user_args():
		call_deferred("_run_self_test")

func _exit_tree() -> void:
	if Events.has_signal("run_reset") and Events.run_reset.is_connected(reset_enforcement):
		Events.run_reset.disconnect(reset_enforcement)

func bind_wanted(source: Node) -> bool:
	if source == null or not source.has_method("set_suspicion"):
		return false
	_disconnect_wanted()
	wanted = source
	_connect_wanted()
	_sync_wanted()
	return true

func set_target(actor: Node2D) -> void:
	target = actor

func get_target() -> Node2D:
	if is_instance_valid(target):
		return target
	if not automatic_player_targeting or not is_inside_tree():
		return null
	var players := get_tree().get_nodes_in_group("player")
	return players[0] as Node2D if not players.is_empty() else null

func get_target_velocity() -> Vector2:
	var actor := get_target()
	if actor is CharacterBody2D:
		return actor.velocity
	return Vector2.ZERO

func add_suspicion(amount: int, reason: String = "") -> int:
	return wanted.add_suspicion(amount, reason) if wanted != null else 0

func reduce_suspicion(amount: int, reason: String = "") -> int:
	return wanted.reduce_suspicion(amount, reason) if wanted != null else 0

func set_suspicion(value: int, reason: String = "set") -> int:
	return wanted.set_suspicion(value, reason) if wanted != null else 0

func clear_wanted(reason: String = "cleared") -> void:
	if wanted != null:
		wanted.clear(reason)

func get_officer(npc_id: String) -> CharacterBody2D:
	for officer in _officers:
		if officer.npc_id == npc_id:
			return officer
	return null

func get_officers() -> Array:
	return _officers.duplicate()

func reset_enforcement() -> void:
	if wanted != null and wanted.has_method("reset"):
		wanted.reset()
	else:
		clear_wanted("reset")
	_sync_wanted()
	for officer in _officers:
		officer.reset_actor()

func get_snapshot() -> Dictionary:
	var states: Dictionary = {}
	for officer in _officers:
		states[officer.npc_id] = officer.get_snapshot()
	return {
		"wanted_level": wanted_level,
		"suspicion": int(wanted.get("suspicion")) if wanted != null else 0,
		"officers": states,
	}

func _spawn_officer(npc_id: String, label: String, kind: String, at: Vector2) -> CharacterBody2D:
	var officer := Officer.new()
	officer.name = "Police" if kind == "police" else "Undercover"
	officer.controller = self
	officer.npc_id = npc_id
	officer.display_name = label
	officer.archetype = kind
	officer.position = at
	officer.wanted_level = wanted_level
	if kind == "undercover":
		officer.tag_windup = 0.65
		officer.tag_cooldown = 1.8
		officer.tag_range = 38.0
		officer.tag_damage = 6
	add_child(officer)
	officer.home_position = officer.global_position
	officer.patrol_points = [
		officer.home_position + Vector2(-28, 0),
		officer.home_position + Vector2(28, 0),
		officer.home_position + Vector2(28, 32),
		officer.home_position + Vector2(-28, 32),
	]
	officer.state_changed.connect(_on_officer_state_changed)
	officer.revealed.connect(_on_undercover_revealed)
	officer.telegraphed.connect(_on_tag_telegraphed)
	officer.resolved.connect(_on_tag_resolved)
	_officers.append(officer)
	return officer

func _connect_wanted() -> void:
	if wanted != null and wanted.has_signal("wanted_level_changed") and not wanted.is_connected("wanted_level_changed", _on_wanted_level_changed):
		wanted.connect("wanted_level_changed", _on_wanted_level_changed)

func _disconnect_wanted() -> void:
	if wanted != null and wanted.has_signal("wanted_level_changed") and wanted.is_connected("wanted_level_changed", _on_wanted_level_changed):
		wanted.disconnect("wanted_level_changed", _on_wanted_level_changed)

func _sync_wanted() -> void:
	if wanted == null:
		return
	_on_wanted_level_changed(int(wanted.get("wanted_level")), wanted_level)

func _on_wanted_level_changed(current: int, _previous: int) -> void:
	wanted_level = clampi(current, 0, 5)
	for officer in _officers:
		officer.set_wanted_level(wanted_level)

func _on_officer_state_changed(npc_id: String, state: String, level: int) -> void:
	officer_state_changed.emit(npc_id, state, level)

func _on_undercover_revealed(officer: CharacterBody2D) -> void:
	undercover_revealed.emit(officer)
	Events.notification_requested.emit("UNDERCOVER REVEALED! The hoodie rectangle had a badge.", "warning")

func _on_tag_telegraphed(officer: CharacterBody2D, duration: float) -> void:
	tag_telegraphed.emit(officer, duration)

func _on_tag_resolved(officer: CharacterBody2D, hit: bool, damage: int) -> void:
	tag_resolved.emit(officer, hit, damage)
	if hit:
		Events.notification_requested.emit("ARCADE TAG! -%d HP. The wanted meter keeps cooling down." % damage, "warning")

func _run_self_test() -> void:
	await get_tree().process_frame
	wanted.decay_enabled = false
	automatic_player_targeting = false
	_check(get_officers().size() == 2, "police and undercover NPCs spawn")
	_check(police_officer.behavior_state == "patrol" and undercover_officer.behavior_state == "blend", "zero wanted has distinct calm states")
	set_suspicion(20)
	_check(police_officer.behavior_state == "watch" and undercover_officer.behavior_state == "blend", "watchful wanted changes only police behavior")
	set_suspicion(40)
	_check(police_officer.behavior_state == "approach", "police approaches at suspicious wanted")
	_check(undercover_officer.is_revealed and undercover_officer.behavior_state == "reveal", "undercover reveal is explicit and telegraphed")
	await get_tree().create_timer(0.8).timeout
	_check(undercover_officer.behavior_state == "tail", "undercover tails after reveal")
	set_suspicion(60)
	_check(police_officer.behavior_state == "chase" and undercover_officer.behavior_state == "chase", "hostile wanted starts both arcade chases")
	var actor := CharacterBody2D.new()
	actor.position = police_officer.global_position + Vector2(20, 0)
	add_child(actor)
	set_target(actor)
	undercover_officer.global_position = Vector2(600, 600)
	var starting_health: int = GameState.health
	await get_tree().create_timer(0.65).timeout
	_check(police_officer.tag_serial == 1, "police tag resolves once after its warning")
	_check(GameState.health == starting_health - police_officer.tag_damage, "arcade tag applies bounded damage through GameState")
	_check(undercover_officer.tag_serial == 0, "distant undercover cannot tag")
	clear_wanted("self_test")
	_check(police_officer.behavior_state == "patrol" and undercover_officer.behavior_state == "blend", "clearing wanted recovers both calm states")
	_check(not undercover_officer.is_revealed and not police_officer.is_telegraphing(), "recovery clears reveal and attack state")
	print("ENFORCEMENT SELF-TEST: ", _test_checks - _test_failures.size(), "/", _test_checks, " passed")
	GameState.reset_run()
	get_tree().quit(0 if _test_failures.is_empty() else 1)

func _check(condition: bool, description: String) -> void:
	_test_checks += 1
	if condition:
		print("PASS: ", description)
	else:
		_test_failures.append(description)
		push_error("FAIL: " + description)
