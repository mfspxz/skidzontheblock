extends Node

var failures: Array[String] = []

func _ready() -> void:
	call_deferred("_run")

func check_value(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)
		printerr("FAIL: " + message)

func _run() -> void:
	var ids: Array[String] = ["hustler", "church", "nightlife", "bodega", "pedestrian"]
	for id in ids:
		GameState.reset_run()
		var packed: PackedScene = load("res://scenes/npc/%s.tscn" % id)
		check_value(packed != null, id + " scene loads")
		if packed == null:
			continue
		var npc = packed.instantiate()
		root.add_child(npc)
		check_value(npc.archetype == id, id + " archetype applies")
		check_value(npc.is_in_group("npc") and npc.is_in_group("interactable"), id + " groups register")
		check_value(npc.get_child_count() == 1 and npc.get_child(0) is CollisionShape2D, id + " collision exists")
		check_value(npc.get_dialogue().size() >= 2 and not npc.interaction_prompt().is_empty(), id + " dialogue and prompt are usable")
		var actor := Node2D.new()
		root.add_child(actor)
		actor.position = Vector2(70, 0)
		check_value(npc.can_interact(actor), id + " accepts actor in range")
		actor.position = Vector2(73, 0)
		check_value(not npc.can_interact(actor), id + " rejects actor out of range")
		var received: Array = []
		var listener := func(npc_id: String, dialogue: Array) -> void: received.append([npc_id, dialogue])
		Events.dialogue_requested.connect(listener)
		npc.interact(actor)
		npc.interact(actor)
		Events.dialogue_requested.disconnect(listener)
		check_value(received.size() == 2 and received[0][0] == npc.npc_id, id + " emits dialogue with stable ID")
		check_value(GameState.relationship(npc.npc_id) == 1, id + " awards first meeting only once")
		if id == "pedestrian":
			npc.set_physics_process(false)
			for frame in range(60):
				npc._physics_process(1.0 / 60.0)
			check_value(npc.position.x > 0.0 and is_zero_approx(npc.position.y), "pedestrian walks on an orthogonal path")
			for frame in range(2000):
				npc._physics_process(1.0 / 60.0)
			check_value(npc.position.length() <= npc.wander_radius + 0.01, "pedestrian remains inside wander bounds")
		else:
			check_value(npc.walk_speed == 0.0, id + " remains stationary")
		actor.free()
		npc.free()
	print("NPC archetype checks: %d, failures: %d" % [ids.size(), failures.size()])
	quit(0 if failures.is_empty() else 1)
