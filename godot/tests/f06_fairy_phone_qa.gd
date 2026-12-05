extends SceneTree

var failures := 0

class MockState:
	extends Node
	var cash := 40
	var inventory: Dictionary = {}
	var flags: Dictionary = {}
	func item_count(item_id: String) -> int:
		return int(inventory.get(item_id, 0))
	func add_item(item_id: String, quantity: int = 1) -> bool:
		inventory[item_id] = item_count(item_id) + quantity
		return true
	func earn(amount: int, _reason: String = "") -> bool:
		cash += amount
		return true
	func set_flag(flag: String, value: bool = true) -> void:
		flags[flag] = value

class MockWorld:
	extends Node
	func get_spawn() -> Vector2:
		return Vector2(560, 360)

class MockPlayer:
	extends Node
	var controls_enabled := true

class MockMain:
	extends Node2D
	var actors: Node2D
	var player: MockPlayer
	var world: MockWorld

func _initialize() -> void:
	call_deferred("run")

func check(condition: bool, message: String) -> void:
	if not condition:
		failures += 1
		push_error(message)

func run() -> void:
	var state = root.get_node_or_null("GameState")
	if state == null:
		state = MockState.new()
		state.name = "GameState"
		root.add_child(state)
	elif state.has_method("reset_run"):
		state.reset_run()
	var scene: PackedScene = load("res://scenes/features/fairy_phone_feature.tscn")
	check(scene != null, "Scene did not load")
	var feature = scene.instantiate()
	root.add_child(feature)
	var mock := MockMain.new()
	mock.actors = Node2D.new()
	mock.player = MockPlayer.new()
	mock.world = MockWorld.new()
	root.add_child(mock)
	mock.add_child(mock.actors)
	mock.add_child(mock.player)
	mock.add_child(mock.world)
	feature.setup(mock)
	await process_frame
	check(feature.phone != null, "Phone prop missing")
	check(feature.open_phone(), "Phone did not open")
	check(not mock.player.controls_enabled, "Player controls not disabled")
	feature.primary_action()
	check(feature.stage == 1, "Dial stage missing")
	for amount in [4, 1, 3]:
		feature.adjust_digit(amount)
		feature.move_selection(1)
	feature.primary_action()
	check(feature.stage == 2, "Catch stage not reached")
	for index in range(4):
		feature.receiver_lane = (feature.drops * 2 + 1) % 5
		feature._process(2.0)
	check(feature.stage == 3, "Tune stage not reached")
	for target in [0.5, 0.25, 0.75]:
		feature.tune_needle = target
		feature.primary_action()
	check(feature.stage == 4, "Reward stage not reached")
	check(state.cash == 65, "Cash reward incorrect")
	check(state.item_count("fairy_phone_token") == 1, "Item reward incorrect")
	feature._finish_call()
	check(state.cash == 65 and state.item_count("fairy_phone_token") == 1, "Reward duplicated")
	feature.close_phone()
	check(mock.player.controls_enabled, "Player controls not restored")
	if failures == 0:
		print("F06_QA_PASS: scene, three stages, cash/item, one-shot guard, controls")
		quit(0)
	else:
		quit(1)
