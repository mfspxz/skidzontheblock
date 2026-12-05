extends Node2D

signal reputation_changed(faction_id: String, value: int, delta: int, reason: String)
signal territory_entered(faction_id: String, territory_id: String)
signal territory_exited(faction_id: String, territory_id: String)
signal territory_consequence(faction_id: String, territory_id: String, effect: String, amount: int)
signal rival_resolved(rival_id: String, faction_id: String, outcome: String)

const DATA_PATH := "res://data/chaos/factions.json"
const DEFAULT_RULES := {
	"hostile_threshold": -20,
	"allied_threshold": 20,
	"neutral_stake": 2,
	"neutral_reputation_gain": 6,
	"allied_tip": 5,
	"allied_reputation_gain": 2,
	"rival_reputation_loss": 2,
	"territory_pressure_damage": 4,
	"territory_pressure_cooldown_seconds": 8.0,
	"patrol_speed": 24.0,
}

@export var data_path := DATA_PATH
@export var patrols_enabled := true
@export var territory_pressure_enabled := true
@export var automatic_player_tracking := true

var data: Dictionary = {}
var rules: Dictionary = DEFAULT_RULES.duplicate(true)
var last_error := ""

var _factions: Dictionary = {}
var _faction_order: Array[String] = []
var _territories: Dictionary = {}
var _rivals: Array = []
var _current_territory_id := ""
var _pressure_cooldown_remaining := 0.0
var _test_checks := 0
var _test_failures: Array[String] = []

class Rival:
	extends CharacterBody2D

	var controller
	var definition: Dictionary = {}
	var faction: Dictionary = {}
	var npc_id := ""
	var display_name := ""
	var faction_id := ""
	var patrol_points: Array[Vector2] = []
	var _patrol_index := 0

	func _ready() -> void:
		add_to_group("npc")
		add_to_group("interactable")
		add_to_group("rival_hustler")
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

	func _physics_process(delta: float) -> void:
		if not is_instance_valid(controller) or not controller.patrols_enabled or patrol_points.size() < 2:
			velocity = Vector2.ZERO
			return
		var offset := patrol_points[_patrol_index] - position
		if offset.length() <= 2.0:
			_patrol_index = (_patrol_index + 1) % patrol_points.size()
			offset = patrol_points[_patrol_index] - position
		var speed := float(controller.rules.get("patrol_speed", 24.0))
		velocity = offset.normalized() * speed
		move_and_slide()
		queue_redraw()

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(actor) and global_position.distance_to(actor.global_position) <= 72.0

	func interact(actor: Node) -> void:
		if is_instance_valid(controller) and can_interact(actor):
			controller.interact_with_rival(self, actor)

	func interaction_prompt() -> String:
		if not is_instance_valid(controller):
			return "E  Talk to %s" % display_name
		return controller.get_interaction_prompt(self)

	func lines_for(tier: String) -> Array:
		var resolved := GameState.has_flag(controller.flag_for_rival(npc_id))
		var key := "resolved_lines" if resolved else tier + "_lines"
		var lines: Variant = definition.get(key, ["..."])
		return lines.duplicate(true) if lines is Array else ["..."]

	func _draw() -> void:
		var color := Color(str(faction.get("color", "#28d6dc")))
		var accent := Color(str(faction.get("accent", "#f5e84a")))
		var dark := Color("171426")
		draw_circle(Vector2(0, 10), 9, Color(0.03, 0.02, 0.05, 0.35))
		draw_rect(Rect2(-7, 5, 5, 7), dark)
		draw_rect(Rect2(2, 5, 5, 7), dark)
		draw_rect(Rect2(-8, -5, 16, 13), color)
		draw_rect(Rect2(-8, -5, 16, 3), accent)
		draw_circle(Vector2(0, -10), 6, Color("d9a066"))
		if str(definition.get("style", "cap")) == "visor":
			draw_rect(Rect2(-7, -15, 14, 4), dark)
			draw_rect(Rect2(-7, -12, 14, 2), accent)
			draw_rect(Rect2(-9, -7, 18, 2), color.lightened(0.25))
		else:
			draw_rect(Rect2(-7, -16, 14, 5), dark)
			draw_rect(Rect2(-9, -12, 15, 2), color)
		if str(faction.get("marker", "diamond")) == "bars":
			draw_rect(Rect2(-4, -1, 2, 6), dark)
			draw_rect(Rect2(2, -1, 2, 6), dark)
		else:
			draw_colored_polygon(PackedVector2Array([Vector2(0, -2), Vector2(4, 2), Vector2(0, 6), Vector2(-4, 2)]), dark)
		draw_string(ThemeDB.fallback_font, Vector2(-22, -23), display_name, HORIZONTAL_ALIGNMENT_LEFT, -1, 10, accent)
		var short_name := str(faction.get("short_name", faction_id.to_upper()))
		draw_string(ThemeDB.fallback_font, Vector2(-25, 24), short_name, HORIZONTAL_ALIGNMENT_LEFT, -1, 8, color)

func _ready() -> void:
	add_to_group("faction_controller")
	reload()
	Events.run_reset.connect(_on_run_reset)
	if "--factions-self-test" in OS.get_cmdline_user_args():
		call_deferred("_run_self_test")

func _process(delta: float) -> void:
	_pressure_cooldown_remaining = maxf(0.0, _pressure_cooldown_remaining - delta)
	if not automatic_player_tracking:
		return
	var players := get_tree().get_nodes_in_group("player")
	if not players.is_empty():
		update_territory(players[0].global_position)

func reload(path: String = "") -> bool:
	if not load_data(path):
		return false
	if is_inside_tree():
		spawn_rivals()
	return true

func load_data(path: String = "") -> bool:
	var source_path := data_path if path.is_empty() else path
	last_error = ""
	if not FileAccess.file_exists(source_path):
		last_error = "Faction data not found: %s" % source_path
		return false
	var parser := JSON.new()
	if parser.parse(FileAccess.get_file_as_string(source_path)) != OK or not parser.data is Dictionary:
		last_error = "Faction data invalid: %s" % parser.get_error_message()
		return false
	last_error = _validation_error(parser.data)
	if not last_error.is_empty():
		return false
	data_path = source_path
	data = parser.data
	rules = DEFAULT_RULES.duplicate(true)
	for key in data.get("rules", {}):
		rules[key] = data["rules"][key]
	_rebuild_definitions()
	queue_redraw()
	return true

func spawn_rivals() -> int:
	for rival in _rivals:
		if is_instance_valid(rival):
			remove_child(rival)
			rival.queue_free()
	_rivals.clear()
	for faction_id in _faction_order:
		var faction: Dictionary = _factions[faction_id]
		for definition in faction.get("rivals", []):
			var rival := Rival.new()
			rival.name = str(definition.get("id", "rival")).to_pascal_case()
			rival.controller = self
			rival.definition = definition
			rival.faction = faction
			rival.npc_id = str(definition.get("id", "rival"))
			rival.display_name = str(definition.get("name", "RIVAL"))
			rival.faction_id = faction_id
			rival.position = _vector(definition.get("position", [0, 0]))
			for point in definition.get("patrol", []):
				rival.patrol_points.append(_vector(point))
			add_child(rival)
			_rivals.append(rival)
	return _rivals.size()

func get_faction_ids() -> Array[String]:
	return _faction_order.duplicate()

func get_factions() -> Array:
	var result: Array = []
	for faction_id in _faction_order:
		result.append(_factions[faction_id].duplicate(true))
	return result

func get_faction(faction_id: String) -> Dictionary:
	return _factions.get(faction_id, {}).duplicate(true)

func get_rivals(faction_id: String = "") -> Array:
	var result: Array = []
	for rival in _rivals:
		if faction_id.is_empty() or rival.faction_id == faction_id:
			result.append(rival)
	return result

func get_rival(rival_id: String):
	for rival in _rivals:
		if rival.npc_id == rival_id:
			return rival
	return null

func reputation_key(faction_id: String) -> String:
	return str(_factions.get(faction_id, {}).get("reputation_id", ""))

func get_reputation(faction_id: String) -> int:
	var key := reputation_key(faction_id)
	return GameState.relationship(key) if not key.is_empty() else 0

func set_reputation(faction_id: String, value: int, reason: String = "set") -> int:
	return change_reputation(faction_id, clampi(value, -100, 100) - get_reputation(faction_id), reason)

func change_reputation(faction_id: String, delta: int, reason: String = "") -> int:
	var key := reputation_key(faction_id)
	if key.is_empty():
		return 0
	var previous := GameState.relationship(key)
	if delta == 0:
		return previous
	var updated := GameState.change_relationship(key, delta)
	reputation_changed.emit(faction_id, updated, updated - previous, reason)
	return updated

func get_reputation_tier(faction_id: String) -> String:
	if not _factions.has(faction_id):
		return "unknown"
	var reputation := get_reputation(faction_id)
	if reputation <= int(rules.get("hostile_threshold", -20)):
		return "hostile"
	if reputation >= int(rules.get("allied_threshold", 20)):
		return "allied"
	return "neutral"

func get_interaction_prompt(rival: Node) -> String:
	var tier := get_reputation_tier(rival.faction_id)
	var reputation := get_reputation(rival.faction_id)
	if GameState.has_flag(flag_for_rival(rival.npc_id)) or tier == "hostile":
		return "E  Talk to %s  [%s %+d]" % [rival.display_name, tier.to_upper(), reputation]
	if tier == "allied":
		return "E  Ally tip from %s  [$%d]" % [rival.display_name, int(rules.get("allied_tip", 5))]
	return "E  Hustle with %s  [$%d / REP %+d]" % [rival.display_name, int(rules.get("neutral_stake", 2)), int(rules.get("neutral_reputation_gain", 6))]

func interact_with_rival(rival: Node, actor: Node) -> bool:
	if not is_instance_valid(rival) or not _rivals.has(rival) or not rival.can_interact(actor):
		return false
	var faction_id: String = rival.faction_id
	var tier := get_reputation_tier(faction_id)
	Events.dialogue_requested.emit(rival.npc_id, rival.lines_for(tier))
	if GameState.has_flag(flag_for_rival(rival.npc_id)):
		return true
	if tier == "hostile":
		Events.notification_requested.emit("%s refuses the hustle. Reputation matters on this block." % rival.display_name, "warning")
		rival_resolved.emit(rival.npc_id, faction_id, "refused")
		return true
	if tier == "allied":
		GameState.earn(int(rules.get("allied_tip", 5)), "rival_ally_" + rival.npc_id)
		_change_own_and_rival(faction_id, int(rules.get("allied_reputation_gain", 2)), "allied_hustle")
		GameState.set_flag(flag_for_rival(rival.npc_id))
		Events.notification_requested.emit("Ally dividend: +$%d. The rival faction takes the reputation hit." % int(rules.get("allied_tip", 5)), "cash")
		Events.audio_requested.emit("cash")
		rival_resolved.emit(rival.npc_id, faction_id, "allied_tip")
		return true
	var stake := int(rules.get("neutral_stake", 2))
	if not GameState.spend(stake, "rival_hustle_" + rival.npc_id):
		Events.notification_requested.emit("You need $%d for this absurdly official hustle." % stake, "warning")
		rival_resolved.emit(rival.npc_id, faction_id, "insufficient_cash")
		return true
	_change_own_and_rival(faction_id, int(rules.get("neutral_reputation_gain", 6)), "neutral_hustle")
	GameState.set_flag(flag_for_rival(rival.npc_id))
	Events.notification_requested.emit("Hustle complete: -$%d, faction reputation up, rival reputation down." % stake, "cash")
	Events.audio_requested.emit("cash")
	rival_resolved.emit(rival.npc_id, faction_id, "neutral_hustle")
	return true

func flag_for_rival(rival_id: String) -> String:
	return "rival_hustle_" + rival_id

func get_territory_at(at: Vector2) -> Dictionary:
	for territory_id in _territories:
		var territory: Dictionary = _territories[territory_id]
		if territory["rect"].has_point(at):
			return territory.duplicate(true)
	return {}

func update_territory(at: Vector2) -> String:
	var territory := get_territory_at(at)
	var next_id := str(territory.get("id", ""))
	if next_id == _current_territory_id:
		return str(territory.get("faction_id", ""))
	if not _current_territory_id.is_empty():
		var previous: Dictionary = _territories.get(_current_territory_id, {})
		territory_exited.emit(str(previous.get("faction_id", "")), _current_territory_id)
	_current_territory_id = next_id
	if next_id.is_empty():
		return ""
	var faction_id := str(territory.get("faction_id", ""))
	territory_entered.emit(faction_id, next_id)
	var tier := get_reputation_tier(faction_id)
	var damage := int(rules.get("territory_pressure_damage", 4))
	var applied := tier == "hostile" and territory_pressure_enabled and _pressure_cooldown_remaining <= 0.0 and GameState.health > 0
	if applied:
		GameState.damage(damage, str(_factions[faction_id].get("name", faction_id)) + " territory")
		_pressure_cooldown_remaining = float(rules.get("territory_pressure_cooldown_seconds", 8.0))
		territory_consequence.emit(faction_id, next_id, "damage", damage)
	var suffix := "  HOSTILE: -%d HP" % damage if applied else "  Rep: " + tier.to_upper()
	Events.notification_requested.emit("%s / %s%s" % [str(territory.get("name", next_id)).to_upper(), str(_factions[faction_id].get("name", faction_id)), suffix], "warning" if applied else "info")
	return faction_id

func reset_territory_tracking() -> void:
	_current_territory_id = ""
	_pressure_cooldown_remaining = 0.0

func get_snapshot() -> Dictionary:
	var reputations: Dictionary = {}
	var resolved: Array[String] = []
	for faction_id in _faction_order:
		reputations[faction_id] = get_reputation(faction_id)
	for rival in _rivals:
		if GameState.has_flag(flag_for_rival(rival.npc_id)):
			resolved.append(rival.npc_id)
	return {
		"id": str(data.get("id", "rival_hustlers")),
		"factions": _faction_order.duplicate(),
		"reputations": reputations,
		"current_territory": _current_territory_id,
		"resolved_rivals": resolved,
	}

func _change_own_and_rival(faction_id: String, gain: int, reason: String) -> void:
	change_reputation(faction_id, gain, reason)
	var rival_id := str(_factions.get(faction_id, {}).get("rival_id", ""))
	if not rival_id.is_empty():
		change_reputation(rival_id, -int(rules.get("rival_reputation_loss", 2)), reason + "_rival")

func _on_run_reset() -> void:
	reset_territory_tracking()
	for rival in _rivals:
		rival.queue_redraw()
	queue_redraw()

func _rebuild_definitions() -> void:
	_factions.clear()
	_faction_order.clear()
	_territories.clear()
	for faction in data.get("factions", []):
		var faction_id := str(faction.get("id", ""))
		_factions[faction_id] = faction
		_faction_order.append(faction_id)
		var territory: Dictionary = faction.get("territory", {}).duplicate(true)
		territory["rect"] = _rect(territory.get("rect", []))
		territory["faction_id"] = faction_id
		_territories[str(territory.get("id", faction_id + "_territory"))] = territory

func _validation_error(candidate: Dictionary) -> String:
	var factions: Variant = candidate.get("factions", [])
	if not factions is Array or factions.size() < 2:
		return "Faction data needs at least two factions"
	var faction_ids: Dictionary = {}
	var rival_ids: Dictionary = {}
	for faction in factions:
		if not faction is Dictionary:
			return "Every faction must be an object"
		var faction_id := str(faction.get("id", "")).strip_edges()
		if faction_id.is_empty() or faction_ids.has(faction_id):
			return "Faction IDs must be non-empty and unique"
		if str(faction.get("name", "")).strip_edges().is_empty() or str(faction.get("reputation_id", "")).strip_edges().is_empty():
			return "Faction %s needs a name and stable reputation ID" % faction_id
		faction_ids[faction_id] = true
		var territory: Variant = faction.get("territory", {})
		if not territory is Dictionary or _rect(territory.get("rect", [])).size.x <= 0.0 or _rect(territory.get("rect", [])).size.y <= 0.0:
			return "Faction %s needs a positive territory rectangle" % faction_id
		var members: Variant = faction.get("rivals", [])
		if not members is Array or members.is_empty():
			return "Faction %s needs at least one rival hustler" % faction_id
		for member in members:
			if not member is Dictionary:
				return "Every rival hustler must be an object"
			var rival_id := str(member.get("id", "")).strip_edges()
			if rival_id.is_empty() or rival_ids.has(rival_id):
				return "Rival IDs must be non-empty and globally unique"
			rival_ids[rival_id] = true
	for faction in factions:
		var opponent := str(faction.get("rival_id", ""))
		if opponent.is_empty() or not faction_ids.has(opponent) or opponent == str(faction.get("id", "")):
			return "Every faction needs a different valid rival_id"
	return ""

func _draw() -> void:
	for territory_id in _territories:
		var territory: Dictionary = _territories[territory_id]
		var faction: Dictionary = _factions.get(str(territory.get("faction_id", "")), {})
		var color := Color(str(faction.get("color", "#28d6dc")))
		var rect: Rect2 = territory["rect"]
		draw_rect(rect, Color(color, 0.08))
		draw_rect(rect, Color(color, 0.65), false, 2.0)
		draw_string(ThemeDB.fallback_font, rect.position + Vector2(8, 17), str(territory.get("name", territory_id)).to_upper(), HORIZONTAL_ALIGNMENT_LEFT, -1, 10, color)

func _vector(value: Variant) -> Vector2:
	if value is Array and value.size() >= 2:
		return Vector2(float(value[0]), float(value[1]))
	return Vector2.ZERO

func _rect(value: Variant) -> Rect2:
	if value is Array and value.size() >= 4:
		return Rect2(float(value[0]), float(value[1]), float(value[2]), float(value[3]))
	return Rect2()

func _run_self_test() -> void:
	await get_tree().process_frame
	_test_checks = 0
	_test_failures.clear()
	var ids := get_faction_ids()
	_check(ids.size() >= 2, "at least two data-driven factions")
	_check(get_rivals().size() >= 2, "both factions spawn rival hustlers")
	if ids.size() < 2 or get_rivals().size() < 2:
		_finish_self_test()
		return
	_check(_factions[ids[0]].get("name") != _factions[ids[1]].get("name") and _factions[ids[0]].get("color") != _factions[ids[1]].get("color"), "factions have distinct names and visual identities")
	GameState.reset_run()
	set_reputation(ids[0], 25)
	set_reputation(ids[1], -25)
	_check(get_reputation_tier(ids[0]) == "allied", "positive reputation unlocks allied tier")
	_check(get_reputation_tier(ids[1]) == "hostile", "negative reputation unlocks hostile tier")
	GameState.reset_run()
	var first = get_rivals(ids[0])[0]
	var actor := Node2D.new()
	add_child(actor)
	actor.global_position = first.global_position
	var cash_before := GameState.cash
	_check(interact_with_rival(first, actor), "nearby neutral rival interaction is handled")
	_check(GameState.cash == cash_before - int(rules["neutral_stake"]), "neutral hustle charges its stake once")
	_check(get_reputation(ids[0]) == int(rules["neutral_reputation_gain"]) and get_reputation(ids[1]) == -int(rules["rival_reputation_loss"]), "helping one faction costs rival reputation")
	interact_with_rival(first, actor)
	_check(GameState.cash == cash_before - int(rules["neutral_stake"]), "repeat interaction cannot charge or reward twice")
	_check(GameState.has_flag(flag_for_rival(first.npc_id)), "resolved hustle persists as a stable run flag")
	GameState.reset_run()
	set_reputation(ids[1], 25)
	var second = get_rivals(ids[1])[0]
	actor.global_position = second.global_position
	cash_before = GameState.cash
	interact_with_rival(second, actor)
	_check(GameState.cash == cash_before + int(rules["allied_tip"]), "allied reputation grants a once-only tip")
	GameState.reset_run()
	set_reputation(ids[0], -25)
	reset_territory_tracking()
	var territory := get_territory_at(first.global_position)
	_check(str(territory.get("faction_id", "")) == ids[0], "world positions resolve to faction territory")
	var health_before := GameState.health
	update_territory(first.global_position)
	_check(GameState.health == health_before - int(rules["territory_pressure_damage"]), "hostile territory entry applies bounded damage")
	update_territory(first.global_position)
	_check(GameState.health == health_before - int(rules["territory_pressure_damage"]), "remaining in territory does not retrigger entry damage")
	actor.free()
	_finish_self_test()

func _check(condition: bool, description: String) -> void:
	_test_checks += 1
	if condition:
		print("PASS: ", description)
	else:
		_test_failures.append(description)
		push_error("FAIL: " + description)

func _finish_self_test() -> void:
	print("FACTIONS SELF-TEST: ", _test_checks - _test_failures.size(), "/", _test_checks, " passed")
	get_tree().quit(0 if _test_failures.is_empty() else 1)
