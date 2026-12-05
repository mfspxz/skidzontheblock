extends Node

const START_CASH := 40
const START_HEALTH := 100
const STACK_LIMIT := 99

var cash := START_CASH
var health := START_HEALTH
var max_health := START_HEALTH
var inventory: Dictionary = {}
var relationships: Dictionary = {}
var flags: Dictionary = {}
var clues: Dictionary = {}
var favors: Dictionary = {}
var rng := RandomNumberGenerator.new()

func _ready() -> void:
	reset_run()

func reset_run() -> void:
	cash = START_CASH
	max_health = START_HEALTH
	health = max_health
	inventory.clear()
	relationships.clear()
	flags.clear()
	clues.clear()
	favors.clear()
	rng.seed = 150
	Events.run_reset.emit()
	Events.cash_changed.emit(cash, 0, "reset")
	Events.health_changed.emit(health, max_health)

func can_afford(amount: int) -> bool:
	return amount > 0 and cash >= amount

func earn(amount: int, reason: String = "") -> bool:
	if amount <= 0:
		return false
	cash += amount
	Events.cash_changed.emit(cash, amount, reason)
	return true

func spend(amount: int, reason: String = "") -> bool:
	if not can_afford(amount):
		return false
	cash -= amount
	Events.cash_changed.emit(cash, -amount, reason)
	return true

func item_count(item_id: String) -> int:
	return int(inventory.get(item_id, 0))

func add_item(item_id: String, quantity: int = 1) -> bool:
	if item_id.strip_edges().is_empty() or quantity <= 0:
		return false
	var updated := item_count(item_id) + quantity
	if updated > STACK_LIMIT:
		return false
	inventory[item_id] = updated
	Events.inventory_changed.emit(item_id, updated)
	return true

func remove_item(item_id: String, quantity: int = 1) -> bool:
	if quantity <= 0 or item_count(item_id) < quantity:
		return false
	var updated := item_count(item_id) - quantity
	if updated == 0:
		inventory.erase(item_id)
	else:
		inventory[item_id] = updated
	Events.inventory_changed.emit(item_id, updated)
	return true

func damage(amount: int, source: String = "") -> bool:
	if amount <= 0 or health <= 0:
		return false
	health = maxi(0, health - amount)
	Events.health_changed.emit(health, max_health)
	if health == 0:
		Events.player_died.emit(source)
	return true

func heal(amount: int) -> bool:
	if amount <= 0 or health <= 0 or health >= max_health:
		return false
	health = mini(max_health, health + amount)
	Events.health_changed.emit(health, max_health)
	return true

func relationship(npc_id: String) -> int:
	return int(relationships.get(npc_id, 0))

func change_relationship(npc_id: String, delta: int) -> int:
	if npc_id.strip_edges().is_empty():
		return 0
	var updated := clampi(relationship(npc_id) + delta, -100, 100)
	relationships[npc_id] = updated
	if delta != 0:
		Events.relationship_changed.emit(npc_id, updated, delta)
	return updated

func set_flag(flag_id: String, value: bool = true) -> void:
	if flag_id.strip_edges().is_empty():
		return
	flags[flag_id] = value
	Events.flag_changed.emit(flag_id, value)

func has_flag(flag_id: String) -> bool:
	return bool(flags.get(flag_id, false))

func discover_clue(clue_id: String) -> bool:
	if clue_id.strip_edges().is_empty() or clues.has(clue_id):
		return false
	clues[clue_id] = true
	Events.clue_discovered.emit(clue_id)
	return true

func complete_favor(favor_id: String) -> bool:
	if favor_id.strip_edges().is_empty() or favors.has(favor_id):
		return false
	favors[favor_id] = true
	Events.favor_completed.emit(favor_id)
	return true

func save_state() -> Dictionary:
	return {
		"cash": cash,
		"health": health,
		"max_health": max_health,
		"inventory": inventory.duplicate(true),
		"relationships": relationships.duplicate(true),
		"flags": flags.duplicate(true),
		"clues": clues.duplicate(true),
		"favors": favors.duplicate(true),
		"rng_seed": rng.seed,
		"rng_state": rng.state,
	}

func load_state(snapshot: Dictionary) -> void:
	cash = maxi(0, int(snapshot.get("cash", START_CASH)))
	max_health = maxi(1, int(snapshot.get("max_health", START_HEALTH)))
	health = clampi(int(snapshot.get("health", max_health)), 0, max_health)
	inventory = _positive_int_dictionary(snapshot.get("inventory", {}))
	relationships = _int_dictionary(snapshot.get("relationships", {}))
	flags = _bool_dictionary(snapshot.get("flags", {}))
	clues = _bool_dictionary(snapshot.get("clues", {}))
	favors = _bool_dictionary(snapshot.get("favors", {}))
	rng.seed = int(snapshot.get("rng_seed", 150))
	rng.state = int(snapshot.get("rng_state", rng.state))
	Events.run_reset.emit()
	Events.cash_changed.emit(cash, 0, "load")
	Events.health_changed.emit(health, max_health)
	for item_id in inventory:
		Events.inventory_changed.emit(item_id, inventory[item_id])

func _positive_int_dictionary(source: Variant) -> Dictionary:
	var result: Dictionary = {}
	if source is Dictionary:
		for key in source:
			var quantity := int(source[key])
			if not str(key).strip_edges().is_empty() and quantity > 0:
				result[str(key)] = mini(quantity, STACK_LIMIT)
	return result

func _int_dictionary(source: Variant) -> Dictionary:
	var result: Dictionary = {}
	if source is Dictionary:
		for key in source:
			if not str(key).strip_edges().is_empty():
				result[str(key)] = clampi(int(source[key]), -100, 100)
	return result

func _bool_dictionary(source: Variant) -> Dictionary:
	var result: Dictionary = {}
	if source is Dictionary:
		for key in source:
			if not str(key).strip_edges().is_empty():
				result[str(key)] = bool(source[key])
	return result
