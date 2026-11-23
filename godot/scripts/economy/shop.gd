extends Area2D

const LedgerScript = preload("res://scripts/economy/ledger.gd")
const InventoryScript = preload("res://scripts/economy/inventory.gd")
const CATALOG_PATH := "res://data/economy/bodega.json"

var shop_id := "shop"
var shop_name := "SHOP"
var mode := "buy"
var item_id := "corner_snack"
var price := 3
var ledger = LedgerScript.new()
var inventory = InventoryScript.new()
var _offers: Dictionary = {}

func _ready() -> void:
	add_to_group("interactable")
	collision_layer = 16
	collision_mask = 0
	monitoring = false
	_load_catalog()
	var collision := CollisionShape2D.new()
	var shape := CircleShape2D.new()
	shape.radius = 22
	collision.shape = shape
	add_child(collision)

func can_interact(actor: Node) -> bool:
	return is_instance_valid(actor) and global_position.distance_to(actor.global_position) <= 72.0

func interact(_actor: Node) -> void:
	if mode == "buy":
		_buy()
	elif mode == "sell":
		_sell()

func interaction_prompt() -> String:
	return "E  %s %s ($%d)" % [mode.capitalize(), item_id.replace("_", " "), price]

func buy(quantity: int = 1) -> bool:
	var total := _total_price(quantity)
	if total <= 0 or not inventory.has_item(item_id):
		_warn("That is not a valid purchase.")
		return false
	if not GameState.can_afford(total):
		_warn("You need $%d. The city remains expensive." % total)
		return false
	if not inventory.can_add(item_id, quantity):
		_warn("No room in your pockets.")
		return false
	if not GameState.spend(total, shop_id):
		return false
	if not GameState.add_item(item_id, quantity):
		GameState.earn(total, shop_id + "_refund")
		_warn("The purchase could not be completed. Your cash was refunded.")
		return false
	ledger.record_transaction("buy", total, -total, shop_id, {
		"item_id": item_id,
		"quantity": quantity,
		"unit_price": price,
	})
	Events.notification_requested.emit("Bought %s. Questionable financial agility." % _purchase_label(quantity), "cash")
	Events.audio_requested.emit("cash")
	return true

func sell(quantity: int = 1) -> bool:
	var total := _total_price(quantity)
	if total <= 0 or not inventory.has_item(item_id):
		_warn("That is not a valid sale.")
		return false
	if not inventory.can_remove(item_id, quantity):
		_warn("You do not have enough of that item.")
		return false
	if not GameState.remove_item(item_id, quantity):
		return false
	if not GameState.earn(total, shop_id):
		GameState.add_item(item_id, quantity)
		_warn("The sale could not be completed. Your items were returned.")
		return false
	ledger.record_transaction("sell", total, total, shop_id, {
		"item_id": item_id,
		"quantity": quantity,
		"unit_price": price,
	})
	Events.notification_requested.emit("Sold %s for $%d." % [_purchase_label(quantity), total], "cash")
	Events.audio_requested.emit("cash")
	return true

func get_offers() -> Array:
	return _offers.get(shop_id, []).duplicate(true)

func select_offer(next_item_id: String, transaction_mode: String = "buy") -> bool:
	if transaction_mode not in ["buy", "sell"]:
		return false
	for offer: Variant in get_offers():
		if offer is Dictionary and str(offer.get("item_id", "")) == next_item_id:
			var offer_price := int(offer.get(transaction_mode + "_price", 0))
			if offer_price <= 0 or not inventory.has_item(next_item_id):
				return false
			item_id = next_item_id
			mode = transaction_mode
			price = offer_price
			return true
	return false

func _buy() -> void:
	buy()

func _sell() -> void:
	sell()

func _total_price(quantity: int) -> int:
	if quantity <= 0 or price <= 0 or quantity > 9223372036854775807 / price:
		return 0
	return quantity * price

func _purchase_label(quantity: int) -> String:
	var label: String = get_item_name(item_id)
	return "%s x%d" % [label, quantity] if quantity > 1 else label

func get_item_name(for_item_id: String) -> String:
	var definition := inventory.get_definition(for_item_id)
	return str(definition.get("name", for_item_id.replace("_", " ")))

func _warn(text: String) -> void:
	Events.notification_requested.emit(text, "warning")

func _load_catalog() -> void:
	_offers.clear()
	if not FileAccess.file_exists(CATALOG_PATH):
		return
	var json := JSON.new()
	var file := FileAccess.open(CATALOG_PATH, FileAccess.READ)
	if file == null or json.parse(file.get_as_text()) != OK or not json.data is Dictionary:
		return
	var catalog_id := str(json.data.get("id", ""))
	var offers: Variant = json.data.get("offers", [])
	if not catalog_id.is_empty() and offers is Array:
		_offers[catalog_id] = offers.duplicate(true)

func _draw() -> void:
	draw_rect(Rect2(-13, -10, 26, 22), Color("35145d"))
	draw_rect(Rect2(-13, -10, 26, 22), Color("28d6dc"), false, 2)
	draw_string(ThemeDB.fallback_font, Vector2(-5, 6), "$", HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color("f5e84a"))
	draw_string(ThemeDB.fallback_font, Vector2(-36, -17), shop_name, HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color("e8dfca"))
