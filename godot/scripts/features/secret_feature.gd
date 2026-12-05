extends Node

const FAVORS := {
	"mira_neighborhood_favor": "mira",
	"lost_phone_return": "night_dispatcher",
	"church_basement_supper": "church_community",
	"nightlife_message_favor": "nightlife_regular",
}
const CLUES := ["receipt_door", "platform_phrase", "basement_chord", "dog_tag_mark"]
const MIN_RELATIONSHIP := 2
const MIN_CLUES := 3
const INVITATION := "secret.invitation"
const DOG_TRUST := "secret.dog_trust"
const OFFICE_DISCOVERED := "secret.office_discovered"
const PHRASE_ASKED := "secret.office_phrase_asked"
const CHOICE_MADE := "secret.choice_made"
const KEEPER := "secret.keeper_of_the_lost_and_found"
const LIGHT_ON := "secret.leave_the_light_on"

var main: Node
var door: SecretDoor
var _layer: CanvasLayer
var _room: Control
var _art: DepotArt
var _speaker: Label
var _text: Label
var _continue: Button
var _knock: Button
var _light: Button
var _depot_active := false
var _lines: Array = []
var _line_index := 0
var _controls_were_enabled := true
var _setup_complete := false

class SecretDoor:
	extends Node2D
	var feature: Node

	func _ready() -> void:
		add_to_group("interactable")
		z_index = 4

	func can_interact(actor: Node) -> bool:
		return is_instance_valid(actor) and global_position.distance_to(actor.global_position) <= 76.0

	func interact(actor: Node) -> void:
		if is_instance_valid(feature):
			feature.request_door_interaction(actor)

	func interaction_prompt() -> String:
		if is_instance_valid(feature) and feature.door_state() == "invited":
			return "E  Knock twice at the crooked cyan door"
		return "E  Venables Lost Property Office"

	func _draw() -> void:
		draw_rect(Rect2(-12, -17, 24, 30), Color("e927a9"), false, 2.0)
		draw_rect(Rect2(-7, -12, 13, 23), Color("17242d"))
		draw_polyline(PackedVector2Array([Vector2(-7, 11), Vector2(-6, -11), Vector2(7, -9), Vector2(5, 11)]), Color("28d6dc"), 2.0)
		draw_rect(Rect2(1, 0, 2, 2), Color("f5e84a"))
		draw_rect(Rect2(-15, 14, 30, 3), Color(0.03, 0.02, 0.05, 0.4))

class DepotArt:
	extends Control

	func _draw() -> void:
		draw_rect(Rect2(0, 0, 480, 270), Color("171426"))
		draw_rect(Rect2(0, 0, 480, 158), Color("5b3742"))
		for y in range(0, 158, 16):
			for x in range(0, 480, 16):
				if (x / 16 + y / 16) as int % 2 == 0:
					draw_rect(Rect2(x, y, 16, 16), Color("643e48"))
		draw_rect(Rect2(0, 0, 480, 16), Color("282134"))
		draw_rect(Rect2(28, 34, 110, 42), Color("382b35"))
		draw_rect(Rect2(34, 28, 98, 12), Color("c89052"))
		for x in [44, 68, 92, 116]:
			draw_circle(Vector2(x, 25), 6, Color("f5d77a"))
			draw_rect(Rect2(x - 1, 25, 2, 11), Color("e8dfca"))
		draw_rect(Rect2(328, 34, 112, 54), Color("362c42"))
		draw_rect(Rect2(334, 40, 100, 42), Color("b37a4e"))
		for x in [346, 372, 398]:
			draw_rect(Rect2(x, 49, 13, 8), Color("e8dfca"))
			draw_rect(Rect2(x + 3, 57, 7, 9), Color("28d6dc"))
		for p in [Vector2(190, 55), Vector2(238, 72), Vector2(278, 42)]:
			draw_rect(Rect2(p + Vector2(-7, -5), Vector2(14, 21)), Color("28d6dc"))
			draw_rect(Rect2(p + Vector2(-6, -16), Vector2(12, 11)), Color("d9a066"))
			draw_rect(Rect2(p + Vector2(-7, -19), Vector2(14, 4)), Color("171426"))
		draw_rect(Rect2(186, 115, 58, 22), Color("e927a9"))
		draw_rect(Rect2(192, 109, 34, 18), Color("9b715b"))
		draw_circle(Vector2(230, 111), 9, Color("b98b6f"))
		draw_rect(Rect2(232, 104, 5, 5), Color("b98b6f"))
		draw_rect(Rect2(228, 110, 2, 2), Color("171426"))
		draw_rect(Rect2(195, 105, 25, 5), Color("28d6dc"))
		draw_string(ThemeDB.fallback_font, Vector2(14, 151), "THE NIGHT DEPOT  /  SOUP, KEYS & SECOND CHANCES", HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color("f5e84a"))

func setup(main_node: Node) -> void:
	if _setup_complete:
		return
	_setup_complete = true
	main = main_node
	Events.run_reset.connect(_on_progress_changed)
	Events.favor_completed.connect(_on_progress_changed)
	Events.relationship_changed.connect(_on_progress_changed)
	Events.clue_discovered.connect(_on_progress_changed)
	Events.flag_changed.connect(_on_flag_changed)
	call_deferred("_build_door")

func _build_door() -> void:
	if door != null or not is_instance_valid(main):
		return
	door = SecretDoor.new()
	door.name = "SecretLostPropertyDoor"
	door.feature = self
	var parent: Node = main.get("actors") if main.get("actors") is Node else self
	parent.add_child(door)
	door.position = Vector2(920, 136)
	var world: Variant = main.get("world")
	if world != null and world.has_method("get_landmark"):
		var landmark: Node2D = world.get_landmark("night_depot")
		if is_instance_valid(landmark):
			door.global_position = landmark.global_position + Vector2(0, 56)

func _on_flag_changed(flag_id: String, _value: bool) -> void:
	if flag_id in [DOG_TRUST, OFFICE_DISCOVERED, PHRASE_ASKED]:
		_on_progress_changed()

func _on_progress_changed(_a: Variant = null, _b: Variant = null, _c: Variant = null) -> void:
	if _setup_complete:
		_refresh_invitation.call_deferred()

func clue_count() -> int:
	var count := 0
	for clue_id in CLUES:
		if bool(GameState.clues.get(clue_id, false)):
			count += 1
	return count

func eligibility_report() -> Dictionary:
	var missing: Array[String] = []
	for favor_id in FAVORS:
		if not bool(GameState.favors.get(favor_id, false)):
			missing.append("favor:" + favor_id)
		var npc_id: String = FAVORS[favor_id]
		if GameState.relationship(npc_id) < MIN_RELATIONSHIP:
			missing.append("relationship:" + npc_id)
	if clue_count() < MIN_CLUES:
		missing.append("clues")
	if not GameState.has_flag(DOG_TRUST):
		missing.append("dog_trust")
	if not GameState.has_flag(OFFICE_DISCOVERED):
		missing.append("office_discovery")
	if not GameState.has_flag(PHRASE_ASKED):
		missing.append("phrase")
	return {"eligible": missing.is_empty(), "missing": missing, "clues": clue_count()}

func is_invitation_eligible() -> bool:
	return bool(eligibility_report().eligible)

func _refresh_invitation() -> void:
	if not is_invitation_eligible() or GameState.has_flag(INVITATION):
		return
	GameState.set_flag(INVITATION, true)
	Events.notification_requested.emit("A hand-stamped cyan transfer ticket arrives.", "info")
	Events.dialogue_requested.emit("dog_owner", [
		{"speaker": "DOG OWNER", "text": "You brought the ball back. More importantly, you noticed she wanted it back."},
		{"speaker": "DOG OWNER", "text": "Take this transfer ticket. If the city forgets you, knock twice."},
	])

func door_state() -> String:
	if _depot_active:
		return "depot"
	if GameState.has_flag(INVITATION) and is_invitation_eligible():
		return "invited"
	return "ordinary"

func request_door_interaction(_actor: Node = null) -> bool:
	if not GameState.has_flag(OFFICE_DISCOVERED):
		GameState.set_flag(OFFICE_DISCOVERED, true)
		Events.dialogue_requested.emit("lost_property_clerk", [
			{"speaker": "CLERK", "text": "Venables Lost Property Office. Umbrellas, keys, instruments. No appointments."},
			{"speaker": "CLERK", "text": "A crooked cyan door sticker marks the side entrance."},
		])
		return false
	if not GameState.has_flag(PHRASE_ASKED) and clue_count() >= MIN_CLUES:
		GameState.set_flag(PHRASE_ASKED, true)
		Events.dialogue_requested.emit("lost_property_clerk", [
			{"speaker": "YOU", "text": "If the city forgets you, knock twice. Does that mean anything here?"},
			{"speaker": "CLERK", "text": "Ask the dog owner. And mind the terrifyingly organized volunteer's sign-in sheet."},
		])
		_refresh_invitation()
		return false
	if not is_invitation_eligible():
		Events.dialogue_requested.emit("lost_property_clerk", [
			{"speaker": "CLERK", "text": "Closed. The umbrellas inside are not going anywhere."},
		])
		return false
	if not GameState.has_flag(INVITATION):
		_refresh_invitation()
		return false
	return enter_depot()

func enter_depot() -> bool:
	if _depot_active or door_state() != "invited":
		return false
	_depot_active = true
	if is_instance_valid(main) and is_instance_valid(main.get("player")):
		_controls_were_enabled = bool(main.player.get("controls_enabled"))
		main.player.set("controls_enabled", false)
	_build_room()
	Events.music_requested.emit("secret_ending")
	_lines = [
		{"speaker": "HOST", "text": "You counted Mira's stock, carried a lost phone home, and helped in the church basement. No advert. No boss."},
		{"speaker": "HOST", "text": "The nightlife regular passed messages. The theorist got the logistics right and everything else magnificently wrong."},
		{"speaker": "HOST", "text": "We are not a cabal. We return umbrellas and remember names. Keeping it secret is admittedly ridiculous bureaucracy."},
		{"speaker": "HOST", "text": "The pitbull has claimed your ticket. We need a neighborhood runner, not another boss. What do you say?"},
	]
	if GameState.has_flag(CHOICE_MADE):
		_lines[3] = {"speaker": "HOST", "text": "You already know the way in. The soup is warm and the dog is still not returning your ticket."}
	_line_index = 0
	_show_line()
	return true

func _build_room() -> void:
	if is_instance_valid(_layer):
		_layer.queue_free()
	_layer = CanvasLayer.new()
	_layer.layer = 30
	add_child(_layer)
	_room = Control.new()
	_room.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_layer.add_child(_room)
	_art = DepotArt.new()
	_art.size = Vector2(480, 270)
	_room.add_child(_art)
	var panel := ColorRect.new()
	panel.position = Vector2(8, 162)
	panel.size = Vector2(464, 102)
	panel.color = Color(0.055, 0.045, 0.09, 0.97)
	_room.add_child(panel)
	_speaker = _label(Vector2(18, 167), Vector2(440, 18), 11, Color("28d6dc"))
	_text = _label(Vector2(18, 187), Vector2(444, 47), 10, Color("e8dfca"))
	_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_continue = _button("Continue  [E]", Rect2(350, 233, 112, 25), _advance)
	_knock = _button("Knock twice", Rect2(30, 231, 195, 28), func() -> void: choose_ending(true))
	_light = _button("Leave the light on", Rect2(255, 231, 195, 28), func() -> void: choose_ending(false))
	_knock.hide()
	_light.hide()

func _label(at: Vector2, dimensions: Vector2, font_size: int, color: Color) -> Label:
	var label := Label.new()
	label.position = at
	label.size = dimensions
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	_room.add_child(label)
	return label

func _button(title: String, rect: Rect2, action: Callable) -> Button:
	var button := Button.new()
	button.text = title
	button.position = rect.position
	button.size = rect.size
	button.add_theme_font_size_override("font_size", 10)
	button.pressed.connect(action)
	_room.add_child(button)
	return button

func _show_line() -> void:
	if _line_index >= _lines.size():
		if GameState.has_flag(CHOICE_MADE):
			_show_credits()
		else:
			_show_choice()
		return
	var line: Dictionary = _lines[_line_index]
	_speaker.text = str(line.speaker)
	_text.text = str(line.text)
	_continue.show()
	_knock.hide()
	_light.hide()
	_continue.grab_focus()

func _advance() -> void:
	if not _depot_active or not is_instance_valid(_continue) or not _continue.visible:
		return
	_line_index += 1
	_show_line()

func _show_choice() -> void:
	_speaker.text = "YOUR ANSWER"
	_text.text = "Either way, this door stays open to you."
	_continue.hide()
	_knock.show()
	_light.show()
	_knock.grab_focus()

func choose_ending(knock_twice: bool) -> bool:
	if not _depot_active or GameState.has_flag(CHOICE_MADE):
		return false
	GameState.set_flag(KEEPER, knock_twice)
	GameState.set_flag(LIGHT_ON, not knock_twice)
	GameState.set_flag(CHOICE_MADE, true)
	_show_credits()
	return true

func _show_credits() -> void:
	_art.hide()
	_continue.hide()
	_knock.hide()
	_light.hide()
	var ticket := ColorRect.new()
	ticket.name = "CyanTicketCredits"
	ticket.position = Vector2(34, 20)
	ticket.size = Vector2(412, 230)
	ticket.color = Color("28d6dc")
	_room.add_child(ticket)
	var heading := Label.new()
	heading.position = Vector2(18, 12)
	heading.size = Vector2(376, 28)
	heading.add_theme_font_size_override("font_size", 16)
	heading.add_theme_color_override("font_color", Color("171426"))
	heading.text = "KEEPER OF THE LOST & FOUND" if GameState.has_flag(KEEPER) else "THE LIGHT STAYS ON"
	ticket.add_child(heading)
	var history: Array[String] = []
	for favor_id in FAVORS:
		if GameState.favors.has(favor_id):
			history.append("RETURNED: " + str(favor_id).replace("_", " ").to_upper())
	var credits := Label.new()
	credits.position = Vector2(18, 45)
	credits.size = Vector2(376, 128)
	credits.add_theme_font_size_override("font_size", 10)
	credits.add_theme_color_override("font_color", Color("171426"))
	credits.text = "A neighborhood cast production\n\n" + "\n".join(history) + "\n\nDog: herself  /  Soup: still warm"
	ticket.add_child(credits)
	var back := Button.new()
	back.text = "Return to East Van"
	back.position = Vector2(120, 187)
	back.size = Vector2(172, 30)
	back.pressed.connect(close_depot)
	ticket.add_child(back)
	back.grab_focus()

func close_depot() -> void:
	if not _depot_active:
		return
	_depot_active = false
	if is_instance_valid(main) and is_instance_valid(main.get("player")):
		main.player.set("controls_enabled", _controls_were_enabled)
	if is_instance_valid(_layer):
		_layer.queue_free()
	_layer = null
	Events.music_requested.emit("city")

func _unhandled_input(event: InputEvent) -> void:
	if _depot_active and event.is_action_pressed("interact"):
		_advance()
		get_viewport().set_input_as_handled()

func qa_seed(omission: String = "") -> Dictionary:
	for favor_id in FAVORS:
		var npc_id: String = FAVORS[favor_id]
		if omission != "favor:" + favor_id and omission != "favors":
			GameState.complete_favor(favor_id)
		if omission != "relationship:" + npc_id and omission != "relationships":
			var delta := MIN_RELATIONSHIP - GameState.relationship(npc_id)
			if delta > 0:
				GameState.change_relationship(npc_id, delta)
	for clue_id in CLUES.slice(0, MIN_CLUES):
		if omission != "clue:" + clue_id and omission != "clues":
			GameState.discover_clue(clue_id)
	if omission != "dog_trust":
		GameState.set_flag(DOG_TRUST, true)
	if omission != "office_discovery":
		GameState.set_flag(OFFICE_DISCOVERED, true)
	if omission != "phrase":
		GameState.set_flag(PHRASE_ASKED, true)
	_refresh_invitation()
	return eligibility_report()

func qa_seed_and_enter() -> bool:
	qa_seed()
	return request_door_interaction()
