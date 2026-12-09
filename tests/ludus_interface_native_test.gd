extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const LUDUS_SCENE = preload("res://scenes/ludus.tscn")

var _owned_campaign_stores: Array[Node] = []

func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Step 7 could not load campaign data for the native Ludus HUD.")
		return

	var store = _make_campaign_store()
	var campaign_state: Dictionary = store.create_new_campaign(database)
	campaign_state["year"] = 2
	campaign_state["week"] = 3
	campaign_state["season"] = "summer"
	campaign_state["denarii"] = 742
	campaign_state["food"] = 58
	campaign_state["morale"] = 83
	campaign_state["renown"] = 12

	var viewport := SubViewport.new()
	viewport.name = "LudusStep7TestViewport"
	viewport.size = Vector2i(1600, 900)
	viewport.disable_3d = true
	viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(viewport)

	var scene := LUDUS_SCENE.instantiate() as Control
	viewport.add_child(scene)
	scene.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	await process_frame
	scene.configure_campaign_state(campaign_state, database.sprites)
	await process_frame

	var interface_layer: Control = scene.call("get_interface_layer")
	if interface_layer == null:
		failures.append("Ludus scene did not expose its Step 7 screen-space interface layer.")
	else:
		var brand := interface_layer.call("get_hud_label", "HUD_Brand") as Label
		var date_label := interface_layer.call("get_hud_label", "HUD_CampaignDate") as Label
		var treasury_label := interface_layer.call("get_hud_label", "HUD_Treasury") as Label
		var grain_label := interface_layer.call("get_hud_label", "HUD_Grain") as Label
		var morale_label := interface_layer.call("get_hud_label", "HUD_Morale") as Label
		if brand == null or brand.text != "BLOOD & LAUREL":
			failures.append("Step 7 HUD brand label is missing.")
		if date_label == null or date_label.text != "YEAR 2  ·  WEEK 03  ·  SUMMER":
			failures.append("Step 7 campaign date is not bound to live campaign state.")
		if treasury_label == null or treasury_label.text != "742 DEN.  ·  RENOWN 12":
			failures.append("Step 7 treasury and renown are not bound to live campaign state.")
		if grain_label == null or grain_label.text != "GRAIN 58":
			failures.append("Step 7 grain stock is not bound to live campaign state.")
		if morale_label == null or morale_label.text != "MORALE 83%":
			failures.append("Step 7 morale is not bound to live campaign state.")
		for label in [brand, date_label, grain_label, morale_label, treasury_label]:
			if label != null and label.get_theme_font_size("font_size") < 16:
				failures.append("Step 7 HUD text is smaller than the 16 screen-pixel readability target.")

		var navigation_events: Array[String] = []
		var advance_events: Array[String] = []
		scene.navigation_requested.connect(_capture_navigation.bind(navigation_events))
		scene.advance_week_requested.connect(_capture_advance_week.bind(advance_events))
		var expected_routes: Array[String] = [
			"estate", "roster", "training", "arena", "skills",
			"improvements", "market", "stables", "rivals", "legacy"
		]
		var expected_labels: Array[String] = [
			"LUDUS", "GLADIATORS", "TRAINING", "ARENA", "SKILLS",
			"BUILD", "MARKET", "STABLES", "RIVALS", "HOUSEHOLD"
		]
		for index in range(expected_routes.size()):
			var view_id := expected_routes[index]
			var button := interface_layer.call("get_navigation_button", view_id) as Button
			if button == null:
				failures.append("Step 7 bottom bar is missing navigation route %s." % view_id)
				continue
			if button.text != expected_labels[index]:
				failures.append("Step 7 route %s has the wrong visible label." % view_id)
			button.pressed.emit()

		var tablinum := interface_layer.call("get_room_hotspot", "tablinum") as Button
		var triclinium := interface_layer.call("get_room_hotspot", "triclinium") as Button
		if tablinum == null or tablinum.tooltip_text.is_empty():
			failures.append("Step 7 Tablinum is not an accessible clickable hotspot.")
		else:
			tablinum.pressed.emit()
		if triclinium == null or triclinium.tooltip_text.is_empty():
			failures.append("Step 7 Triclinium is not an accessible clickable hotspot.")
		else:
			triclinium.pressed.emit()

		var end_week := interface_layer.call("get_advance_week_button") as Button
		if end_week == null or end_week.text != "END WEEK":
			failures.append("Step 7 END WEEK action is missing.")
		else:
			end_week.pressed.emit()
		var architect_hotspot := interface_layer.call("get_room_hotspot", "architect") as Button
		if architect_hotspot == null or not architect_hotspot.tooltip_text.contains("Architect"):
			failures.append("The upper-floor architect does not expose an accessible construction hotspot.")
		else:
			architect_hotspot.pressed.emit()
		var expected_all_routes: Array[String] = [
			"estate", "roster", "training", "arena", "skills",
			"improvements", "market", "stables", "rivals", "legacy",
			"improvements", "legacy", "architect"
		]
		if navigation_events != expected_all_routes:
			failures.append("Step 7 buttons did not emit the expected old-view routes: %s" % str(navigation_events))

		# Constructed private rooms must identify their saved occupants on the estate map.
		var chamber_state: Dictionary = campaign_state.duplicate(true)
		chamber_state["ludusBuildings"] = {"privateChambers": 2}
		chamber_state["privateChamberAssignments"] = {"chamber-varro": 0}
		chamber_state["roster"] = [
			database.make_fighter("murmillo", "Gaius Varro", "chamber-varro", 3)
		]
		scene.configure_campaign_state(chamber_state, database.sprites)
		await process_frame
		var private_one := interface_layer.call("get_room_hotspot", "private_chamber_1") as Button
		var private_two := interface_layer.call("get_room_hotspot", "private_chamber_2") as Button
		if private_one == null or private_one.text != "1" or not private_one.tooltip_text.contains("Gaius Varro"):
			failures.append("The first private chamber did not identify its assigned gladiator on the Ludus map.")
		if private_two == null or private_two.text != "2" or not private_two.tooltip_text.to_lower().contains("vacant"):
			failures.append("The second private chamber did not identify itself as vacant on the Ludus map.")
		if interface_layer.call("get_room_hotspot", "private_chamber_3") != null:
			failures.append("The Ludus map displayed a private chamber that had not been commissioned.")
		if private_one != null:
			private_one.pressed.emit()
			if navigation_events.is_empty() or navigation_events[navigation_events.size() - 1] != "architect":
				failures.append("Selecting a private chamber did not open the architect's assignment screen.")

		chamber_state["privateChamberAssignments"] = {"chamber-varro": 1}
		scene.configure_campaign_state(chamber_state, database.sprites)
		await process_frame
		private_one = interface_layer.call("get_room_hotspot", "private_chamber_1") as Button
		private_two = interface_layer.call("get_room_hotspot", "private_chamber_2") as Button
		if private_one == null or not private_one.tooltip_text.to_lower().contains("vacant"):
			failures.append("Changing a saved room assignment did not update the first chamber's vacant state.")
		if private_two == null or not private_two.tooltip_text.contains("Gaius Varro"):
			failures.append("Changing a saved room assignment did not move the resident label to the second chamber.")
		if advance_events.size() != 1:
			failures.append("Step 7 END WEEK did not emit exactly one advance request.")
		if int(campaign_state.get("week", 0)) != 3:
			failures.append("Step 7 emitted a week request by mutating campaign data before its owner handles it.")

		var top_bar := interface_layer.call("get_top_bar") as Control
		var bottom_bar := interface_layer.call("get_bottom_bar") as Control
		if top_bar == null or bottom_bar == null:
			failures.append("Step 7 top HUD or bottom navigation panel is missing.")
		else:
			var logical_rect: Rect2 = scene.call("get_canvas_rect")
			if top_bar.position != logical_rect.position or not is_equal_approx(top_bar.size.y, 48.0):
				failures.append("Step 7 top HUD does not occupy the 16-pixel logical top band at 3x.")
			if not is_equal_approx(bottom_bar.position.y, logical_rect.position.y + 750.0) or not is_equal_approx(bottom_bar.size.y, 60.0):
				failures.append("Step 7 bottom bar does not occupy the 20-pixel logical footer at 3x.")

	viewport.size = Vector2i(1920, 1080)
	await process_frame
	var scaled_interface: Control = scene.call("get_interface_layer")
	if int(scaled_interface.call("get_canvas_scale")) != 4:
		failures.append("Step 7 interface did not adopt 4x integer scale at 1920x1080.")
	var scaled_hotspot := scaled_interface.call("get_room_hotspot", "tablinum") as Button
	var scaled_rect: Rect2 = scene.call("get_canvas_rect")
	var scaled_private_hotspot := scaled_interface.call("get_room_hotspot", "private_chamber_1") as Button
	if scaled_private_hotspot == null:
		failures.append("A commissioned private chamber lost its map marker after the canvas changed to 4x.")
	else:
		var expected_private_position := scaled_rect.position + Vector2(130, 67) * 4.0
		if scaled_private_hotspot.position != expected_private_position or scaled_private_hotspot.size != Vector2(32, 72):
			failures.append("Private-chamber map markers did not preserve their logical coordinates at 4x.")
	if scaled_hotspot != null:
		var expected_position := scaled_rect.position + Vector2(60, 52) * 4.0
		if scaled_hotspot.position != expected_position or scaled_hotspot.size != Vector2(224, 172):
			failures.append("Step 7 Tablinum hotspot did not preserve its logical coordinates at 4x.")

	for campaign_store in _owned_campaign_stores:
		campaign_store.queue_free()
	_owned_campaign_stores.clear()
	viewport.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("STEP7_NATIVE_INTERFACE_PASSED campaign_hud=true resources=4 routes=10 hotspots=3 scales=3x,4x")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)


func _capture_navigation(view_id: String, events: Array[String]) -> void:
	events.append(view_id)


func _capture_advance_week(events: Array[String]) -> void:
	events.append("advance_week")


func _fail(message: String) -> void:
	push_error(message)
	quit(1)


func _make_campaign_store():
	var campaign_store = STORE_SCRIPT.new()
	root.add_child(campaign_store)
	_owned_campaign_stores.append(campaign_store)
	return campaign_store
