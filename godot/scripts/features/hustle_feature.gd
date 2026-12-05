extends Node

const CONFIG_PATH := "res://data/features/hustle.json"

var config: Dictionary = {}
var _main: Node
var _stops: Dictionary = {}
var _ready_to_use := false

class CourierStop extends Node2D:
	var hustle: Node
	var stop_id := ""
	var label := ""

	func _ready() -> void:
		add_to_group("interactable")

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(actor) and global_position.distance_to(actor.global_position) <= 72.0

	func interaction_prompt() -> String:
		if not is_instance_valid(hustle):
			return ""
		match stop_id:
			"pickup":
				return "E  Pick up courier parcel"
			"delivery":
				return "E  Deliver parcel ($%d)" % hustle.delivery_payout()
			"upgrade":
				return "E  Buy courier satchel ($%d)  +$%d/delivery" % [hustle.upgrade_price(), hustle.upgrade_bonus()]
		return ""

	func interact(_actor: Node) -> void:
		if not is_instance_valid(hustle):
			return
		match stop_id:
			"pickup":
				hustle.pickup_parcel()
			"delivery":
				hustle.deliver_parcel()
			"upgrade":
				hustle.purchase_upgrade()

	func _draw() -> void:
		var accent := Color("f5e84a") if stop_id == "delivery" else Color("28d6dc")
		if stop_id == "upgrade":
			accent = Color("e927a9")
		draw_rect(Rect2(-12, -10, 24, 22), Color("35145d"))
		draw_rect(Rect2(-12, -10, 24, 22), accent, false, 2)
		draw_rect(Rect2(-7, -4, 14, 10), accent)
		draw_line(Vector2(-7, -4), Vector2(0, 1), Color("35145d"), 2)
		draw_line(Vector2(7, -4), Vector2(0, 1), Color("35145d"), 2)
		draw_string(ThemeDB.fallback_font, Vector2(-34, -17), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color("e8dfca"))

func setup(main) -> void:
	if _ready_to_use:
		return
	_main = main
	_load_config()
	if get_parent() == null and is_instance_valid(main):
		main.add_child(self)
	_create_stops()
	_ready_to_use = true
	Events.notification_requested.emit("Courier hustle: grab a parcel at DISPATCH.", "info")

func has_parcel() -> bool:
	return GameState.item_count(str(config.get("parcel_item", "hustle_parcel"))) > 0

func has_upgrade() -> bool:
	return GameState.item_count(str(config.get("upgrade_item", "hustle_satchel"))) > 0

func upgrade_price() -> int:
	return int(config.get("upgrade_price", 18))

func upgrade_bonus() -> int:
	return int(config.get("upgrade_bonus", 8))

func delivery_payout() -> int:
	var payout := int(config.get("delivery_reward", 12))
	return payout + (upgrade_bonus() if has_upgrade() else 0)

func pickup_parcel() -> bool:
	if not _ready_to_use or has_parcel():
		_notify("You already have a parcel. Make the drop-off.", "warning")
		return false
	var item_id := str(config.get("parcel_item", "hustle_parcel"))
	if not GameState.add_item(item_id, 1):
		_notify("Your pockets are full. The parcel stays here.", "warning")
		return false
	_notify("Parcel secured. Take it to DROP-OFF on Hastings.", "info")
	Events.audio_requested.emit("pickup")
	return true

func deliver_parcel() -> bool:
	if not _ready_to_use or not has_parcel():
		_notify("No parcel, no payout. Visit DISPATCH first.", "warning")
		return false
	var item_id := str(config.get("parcel_item", "hustle_parcel"))
	var payout := delivery_payout()
	if payout <= 0 or not GameState.remove_item(item_id, 1):
		return false
	if not GameState.earn(payout, "f07_courier_delivery"):
		GameState.add_item(item_id, 1)
		_notify("Payment failed. Your parcel was returned.", "warning")
		return false
	_notify("Delivered! Earned $%d. DISPATCH has another parcel." % payout, "cash")
	Events.audio_requested.emit("cash")
	return true

func purchase_upgrade() -> bool:
	if not _ready_to_use or has_upgrade():
		_notify("Courier satchel already equipped.", "info")
		return false
	var price := upgrade_price()
	var item_id := str(config.get("upgrade_item", "hustle_satchel"))
	if price <= 0 or GameState.item_count(item_id) >= GameState.STACK_LIMIT:
		return false
	if not GameState.can_afford(price):
		_notify("The satchel costs $%d. Complete a delivery first." % price, "warning")
		return false
	if not GameState.spend(price, "f07_courier_satchel"):
		return false
	if not GameState.add_item(item_id, 1):
		GameState.earn(price, "f07_courier_satchel_refund")
		_notify("Purchase failed. Every dollar was refunded.", "warning")
		return false
	_notify("Satchel equipped! Deliveries now pay $%d." % delivery_payout(), "cash")
	Events.audio_requested.emit("cash")
	return true

func _create_stops() -> void:
	var parent: Node = self
	if is_instance_valid(_main) and _main.get("actors") is Node:
		parent = _main.get("actors")
	var definitions: Dictionary = config.get("stops", {})
	for stop_id in ["pickup", "delivery", "upgrade"]:
		var definition: Dictionary = definitions.get(stop_id, {})
		var stop := CourierStop.new()
		stop.name = "Hustle" + stop_id.capitalize()
		stop.hustle = self
		stop.stop_id = stop_id
		stop.label = str(definition.get("label", stop_id.to_upper()))
		stop.position = _vector(definition.get("position", [0, 0]))
		parent.add_child(stop)
		_stops[stop_id] = stop

func _load_config() -> void:
	config = {}
	if not FileAccess.file_exists(CONFIG_PATH):
		return
	var file := FileAccess.open(CONFIG_PATH, FileAccess.READ)
	if file == null:
		return
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if parsed is Dictionary:
		config = parsed

func _notify(text: String, tone: String) -> void:
	Events.notification_requested.emit(text, tone)

func _vector(value: Variant) -> Vector2:
	if value is Array and value.size() >= 2:
		return Vector2(float(value[0]), float(value[1]))
	return Vector2.ZERO
