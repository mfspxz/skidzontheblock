extends Node

const ShopScript = preload("res://scripts/economy/shop.gd")

var checks := 0
var failures: Array[String] = []
var _main

func run(main) -> void:
	_main = main
	await get_tree().process_frame
	await get_tree().physics_frame
	_check(main != null, "actual main scene is running")
	_check(main.player.get_node("Camera2D").rotation == 0.0, "camera is orthogonal")
	_check(main.world.get_world_size() == Vector2(1920, 1280), "world bounds load")
	_check(main.player.get_node("Camera2D").is_current(), "player camera is active")
	_check(main.player.get_node("Camera2D").limit_right == 1920 and main.player.get_node("Camera2D").limit_bottom == 1280, "camera limits match world bounds")
	_check(main.actors.y_sort_enabled and main.world_root.y_sort_enabled, "world and actors use Y sorting")
	_check(main.player.global_position == main.world.get_spawn(), "player spawns at contract point")

	GameState.reset_run()
	var walk_distance := await _travel_distance([])
	var run_distance := await _travel_distance(["run"])
	var sprint_distance := await _travel_distance(["sprint"])
	_check(walk_distance > 5.0, "walking moves the real player")
	_check(run_distance > walk_distance * 1.4, "run is faster than walking")
	_check(sprint_distance > run_distance * 1.3, "sprint is faster than running")

	var wall := Rect2()
	for candidate in main.world.get_building_rects():
		if candidate.position == Vector2(304, 400):
			wall = candidate
	_check(wall.size.x > 0, "collision test building exists")
	if wall.size.x > 0:
		main.player.reset_to_spawn(Vector2(wall.position.x - 20, wall.position.y + 48))
		Input.action_press("move_right")
		await _physics_frames(60)
		Input.action_release("move_right")
		_check(main.player.global_position.x < wall.position.x, "real player cannot cross building collision")

	var npcs = get_tree().get_nodes_in_group("npc")
	_check(not npcs.is_empty(), "recurring bootstrap NPC exists")
	if not npcs.is_empty():
		var npc = npcs[0]
		main.player.reset_to_spawn(npc.global_position + Vector2(-20, 0))
		_check(main.try_interact(main.player), "nearby NPC interaction dispatches")
		_check(main.hud.dialogue_active, "NPC dialogue opens")
		main.hud.advance_dialogue()
		main.hud.advance_dialogue()
		_check(not main.hud.dialogue_active, "NPC dialogue advances and closes")
		_check(GameState.relationship(npc.npc_id) == 1, "first meeting updates persistent NPC relationship")

	GameState.reset_run()
	var buy_shop
	var sell_shop
	for candidate in get_tree().get_nodes_in_group("interactable"):
		if candidate.get_script() == ShopScript:
			if candidate.mode == "buy":
				buy_shop = candidate
			else:
				sell_shop = candidate
	_check(buy_shop != null and sell_shop != null, "buy and sell shops exist")
	if buy_shop != null and sell_shop != null:
		buy_shop.interact(main.player)
		_check(GameState.item_count("corner_snack") == 1 and GameState.cash == 37, "bodega purchase changes inventory and cash atomically")
		sell_shop.interact(main.player)
		_check(GameState.item_count("corner_snack") == 0 and GameState.cash == 39, "resale removes item and pays cash")
	_check(not GameState.spend(-1), "negative spending is rejected")
	_check(not GameState.spend(999), "insufficient-funds spending is rejected")
	_check(GameState.cash == 39, "invalid transactions do not mutate cash")
	_check(not GameState.add_item("", 1), "empty item IDs are rejected")
	_check(not GameState.add_item("stack_overflow", 100), "inventory stack limit is enforced")
	_check(not GameState.remove_item("missing_item", 1), "removing a missing item is rejected")

	GameState.add_item("test_token", 2)
	var snapshot: Dictionary = GameState.save_state()
	GameState.reset_run()
	GameState.load_state(snapshot)
	_check(GameState.item_count("test_token") == 2, "run snapshot restores inventory")
	GameState.remove_item("test_token", 2)
	GameState.damage(20, "health test")
	GameState.heal(10)
	_check(GameState.health == 90, "damage and healing remain bounded and observable")

	GameState.damage(GameState.max_health, "test sidewalk")
	_check(GameState.health == 0, "lethal damage reaches zero health")
	await get_tree().create_timer(0.9, true).timeout
	_check(GameState.health == GameState.max_health, "death respawn restores health")
	_check(main.player.global_position.distance_to(main.world.get_spawn()) < 1.0, "death respawn restores spawn position")
	_check(GameState.cash == 29, "death consequence is applied once")

	main.toggle_pause()
	_check(get_tree().paused, "pause stops the scene tree")
	main.toggle_pause()
	_check(not get_tree().paused, "resume restores the scene tree")
	_finish()

func _travel_distance(modifiers: Array) -> float:
	_main.player.reset_to_spawn(Vector2(560, 360))
	Input.action_press("move_right")
	for modifier in modifiers:
		Input.action_press(modifier)
	var start_x: float = _main.player.global_position.x
	await _physics_frames(12)
	Input.action_release("move_right")
	for modifier in modifiers:
		Input.action_release(modifier)
	return _main.player.global_position.x - start_x

func _physics_frames(count: int) -> void:
	for index in count:
		await get_tree().physics_frame

func _check(condition: bool, description: String) -> void:
	checks += 1
	if condition:
		print("PASS: ", description)
	else:
		failures.append(description)
		push_error("FAIL: " + description)

func _finish() -> void:
	print("SCAFFOLD TESTS: ", checks - failures.size(), "/", checks, " passed")
