extends Node2D

const WorldBuilderScript = preload("res://scripts/world/world_builder.gd")
const PlayerScript = preload("res://scripts/player/player.gd")
const NpcScript = preload("res://scripts/npc/npc.gd")
const ShopScript = preload("res://scripts/economy/shop.gd")
const InputContractScript = preload("res://scripts/input_contract.gd")

@onready var world_root: Node2D = $World
@onready var actors: Node2D = $Actors
@onready var hud = $UI/HUD

var world
var player
var _respawning := false

func _ready() -> void:
	InputContractScript.configure()
	Events.interaction_requested.connect(try_interact)
	Events.player_died.connect(_on_player_died)
	world = WorldBuilderScript.new()
	world_root.add_child(world)
	world.build()
	player = PlayerScript.new()
	player.name = "Player"
	actors.add_child(player)
	player.reset_to_spawn(world.get_spawn())
	player.set_camera_bounds(world.get_world_size())
	_spawn_content()
	var arguments := OS.get_cmdline_user_args()
	if "--run-tests" in arguments:
		call_deferred("_start_tests")
	elif "--smoke-test" in arguments:
		call_deferred("_start_smoke_test")

func _spawn_content() -> void:
	for definition in world.data.get("npcs", []):
		var npc = NpcScript.new()
		npc.npc_id = str(definition.get("id", "neighbor"))
		npc.display_name = str(definition.get("name", "NEIGHBOR"))
		npc.position = _vector(definition.get("position", [0, 0]))
		npc.lines = definition.get("lines", ["..."])
		npc.accent = Color(str(definition.get("color", "#28d6dc")))
		actors.add_child(npc)
	for definition in world.data.get("shops", []):
		var shop = ShopScript.new()
		shop.shop_id = str(definition.get("id", "shop"))
		shop.shop_name = str(definition.get("name", "SHOP"))
		shop.position = _vector(definition.get("position", [0, 0]))
		shop.mode = str(definition.get("mode", "buy"))
		shop.item_id = str(definition.get("item_id", "corner_snack"))
		shop.price = int(definition.get("price", 1))
		actors.add_child(shop)

func _process(_delta: float) -> void:
	if not is_instance_valid(player):
		return
	hud.set_location(world.get_location(player.global_position))
	if get_tree().paused or hud.dialogue_active:
		hud.set_prompt("")
		return
	var target = _nearest_interactable()
	hud.set_prompt(target.interaction_prompt() if target != null else "")

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("quit"):
		get_tree().quit()
		return
	if event.is_action_pressed("pause"):
		toggle_pause()
		get_viewport().set_input_as_handled()
		return
	if get_tree().paused:
		return
	if event.is_action_pressed("interact"):
		if hud.dialogue_active:
			hud.advance_dialogue()
		else:
			try_interact(player)
		get_viewport().set_input_as_handled()
	elif event.is_action_pressed("mute"):
		var muted := not AudioServer.is_bus_mute(0)
		AudioServer.set_bus_mute(0, muted)
		hud.show_notification("Audio muted." if muted else "Audio unmuted.")
	elif event.is_action_pressed("journal"):
		hud.show_notification("Journal: Mira remembers you. So does your cousin.")

func try_interact(actor: Node) -> bool:
	var target = _nearest_interactable(actor)
	if target == null:
		return false
	target.interact(actor)
	return true

func _nearest_interactable(actor: Node = null):
	if actor == null:
		actor = player
	var nearest
	var nearest_distance := 72.0
	for candidate in get_tree().get_nodes_in_group("interactable"):
		if not candidate.has_method("can_interact") or not candidate.can_interact(actor):
			continue
		var distance: float = candidate.global_position.distance_to(actor.global_position)
		if distance <= nearest_distance:
			nearest = candidate
			nearest_distance = distance
	return nearest

func toggle_pause() -> void:
	var paused := not get_tree().paused
	get_tree().paused = paused
	for action in ["move_left", "move_right", "move_up", "move_down", "run", "sprint", "action"]:
		Input.action_release(action)
	hud.set_paused(paused)
	Events.pause_changed.emit(paused)

func _on_player_died(source: String) -> void:
	if _respawning:
		return
	_respawning = true
	player.controls_enabled = false
	hud.show_notification("Wiped out%s. The sidewalk wins again." % (" by " + source if not source.is_empty() else ""), "warning")
	await get_tree().create_timer(0.6, true).timeout
	var penalty := mini(10, GameState.cash)
	if penalty > 0:
		GameState.spend(penalty, "respawn")
	GameState.health = GameState.max_health
	Events.health_changed.emit(GameState.health, GameState.max_health)
	player.reset_to_spawn(world.get_spawn())
	Events.player_respawned.emit(player.global_position)
	_respawning = false

func _start_tests() -> void:
	var driver = load("res://tests/run_all.gd").new()
	add_child(driver)
	driver.run(self)

func _start_smoke_test() -> void:
	var driver = load("res://tests/playthrough.gd").new()
	add_child(driver)
	driver.run(self)

func _vector(value: Variant) -> Vector2:
	if value is Array and value.size() >= 2:
		return Vector2(float(value[0]), float(value[1]))
	return Vector2.ZERO
