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
		_fail("Architect test could not load the game database.")
		return

	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	if int(campaign.call("get_roster_capacity")) != 15:
		failures.append("A new Ludus must start with housing for exactly fifteen gladiators.")
	campaign.state["denarii"] = 0
	var poor_state: Dictionary = campaign.call("purchase_ludus_facility", "hallOfChampions", database.catalog)
	if bool(poor_state.get("ok", false)) or str(poor_state.get("reason", "")) != "funds":
		failures.append("An unaffordable construction plan was purchased.")
	campaign.state["denarii"] = 12000
	campaign.state["upgrades"]["barracks"] = 2
	if int(campaign.call("get_roster_capacity")) != 19:
		failures.append("The existing level-two barracks capacity bonus was not preserved.")

	var purchased_ids: Array[String] = [
		"sanctuary", "privateChambers", "privateChambers", "hallOfChampions",
		"palusLine", "logCarry", "footworkLanes", "shieldWall"
	]
	for facility_id in purchased_ids:
		var result: Dictionary = campaign.call("purchase_ludus_facility", facility_id, database.catalog)
		if not bool(result.get("ok", false)):
			failures.append("Architect facility purchase failed for %s: %s" % [facility_id, str(result)])

	var first_room: Dictionary = campaign.call("assign_private_chamber", "glad-varro")
	var second_room: Dictionary = campaign.call("assign_private_chamber", "glad-dama")
	if not bool(first_room.get("ok", false)) or int(first_room.get("chamber", -1)) != 0:
		failures.append("The player could not assign the first chamber to the chosen gladiator.")
	if not bool(second_room.get("ok", false)) or int(second_room.get("chamber", -1)) != 1:
		failures.append("The second chamber was not assigned to the second chosen gladiator.")
	if bool(campaign.call("assign_private_chamber", "glad-varro").get("ok", false)):
		failures.append("A gladiator occupied multiple private rooms.")
	if bool(campaign.call("assign_private_chamber", "glad-cassian").get("ok", false)):
		failures.append("A third gladiator occupied one of two built rooms.")
	if not bool(campaign.call("unassign_private_chamber", "glad-varro").get("ok", false)):
		failures.append("A private chamber could not be vacated.")

	var last_capacity := int(campaign.call("get_roster_capacity"))
	for expansion_index in range(7):
		var expansion: Dictionary = campaign.call("purchase_yard_expansion", database.catalog)
		if not bool(expansion.get("ok", false)):
			failures.append("Courtyard expansion %d failed: %s" % [expansion_index + 1, str(expansion)])
			break
		var new_capacity := int(campaign.call("get_roster_capacity"))
		if new_capacity <= last_capacity and new_capacity < 50:
			failures.append("Paid courtyard expansion %d did not raise housing capacity." % (expansion_index + 1))
		last_capacity = new_capacity
	if int(campaign.call("get_roster_capacity")) != 50:
		failures.append("Seven architect expansions must reach the fifty-gladiator housing cap.")
	var capacity_limit: Dictionary = campaign.call("purchase_yard_expansion", database.catalog)
	if bool(capacity_limit.get("ok", false)) or str(capacity_limit.get("reason", "")) != "capacity-reached":
		failures.append("The architect allowed housing capacity to exceed fifty.")

	var roster: Array = campaign.state.get("roster", [])
	var schools: Array[String] = ["murmillo", "retiarius", "thraex", "hoplomachus", "secutor", "provocator"]
	for index in range(47):
		roster.append(database.make_fighter(schools[index % schools.size()], "Yard Gladiator %02d" % (index + 4), "architect-yard-%02d" % (index + 4), 2))
	campaign.state["roster"] = roster
	if int(campaign.call("get_housed_fighter_count")) != 50:
		failures.append("Campaign housing count did not include all fifty living gladiators.")

	var save_path := "user://ludus_architect_native_test.json"
	var backup_path := "user://ludus_architect_native_test.backup.json"
	campaign.save_path = save_path
	campaign.backup_path = backup_path
	if not bool(campaign.call("save_campaign")):
		failures.append("Architect state did not save: %s" % str(campaign.get("last_error")))
	var reloaded = _make_campaign_store()
	reloaded.save_path = save_path
	reloaded.backup_path = backup_path
	if not bool(reloaded.call("load_campaign")):
		failures.append("Architect state could not reload after saving.")
	else:
		if int(reloaded.state.get("yardExpansionLevel", 0)) != 7 or int(reloaded.call("get_roster_capacity")) != 50:
			failures.append("Fifty-fighter housing capacity did not survive save/load.")
		if int(reloaded.state.get("ludusBuildings", {}).get("privateChambers", 0)) != 2:
			failures.append("Purchased private room count did not persist.")
		if int(reloaded.state.get("privateChamberAssignments", {}).get("glad-dama", -1)) != 1:
			failures.append("The selected gladiator's chamber assignment did not persist.")

	var scene := LUDUS_SCENE.instantiate() as Control
	scene.size = Vector2(1600, 900)
	root.add_child(scene)
	await process_frame
	scene.call("configure_campaign_state", reloaded.state, database.sprites)
	await process_frame
	var architect_visual: Node2D = scene.call("get_tribune_element", "Architect")
	var domina_visual: Node2D = scene.call("get_tribune_element", "Domina")
	if architect_visual == null or domina_visual == null or architect_visual.position.x <= domina_visual.position.x:
		failures.append("The architect is not positioned beside the domina on the upper floor.")
	var interface_layer: Control = scene.call("get_interface_layer")
	var architect_button: Button = interface_layer.call("get_room_hotspot", "architect") if interface_layer != null else null
	if architect_button == null:
		failures.append("The architect has no clickable construction entry.")
	else:
		var routes: Array[String] = []
		scene.navigation_requested.connect(func(view_id: String) -> void: routes.append(view_id))
		architect_button.pressed.emit()
		if routes != ["architect"]:
			failures.append("The architect click did not open its construction interface.")

	var yard: Node = scene.call("get_yard_layer")
	if yard == null:
		failures.append("Expanded training yard is missing.")
	else:
		if int(yard.call("get_fighter_capacity")) != 50:
			failures.append("Yard renderer was not given fifty places.")
		if int(yard.call("get_fighter_count")) != 50 or int(yard.call("get_omitted_fighter_count")) != 0:
			failures.append("Expanded yard did not render all fifty real campaign gladiators.")
		if int(yard.call("get_compact_fighter_count")) != 50:
			failures.append("A fifty-gladiator yard did not switch every fighter to the crisp compact preview.")
		for fighter in reloaded.state.get("roster", []):
			var actor: Node = yard.call("get_fighter_actor", str(fighter.get("id", "")))
			if actor == null or actor.position.x < 16.0 or actor.position.x > 464.0 or actor.position.y < 20.0 or actor.position.y > 77.0:
				failures.append("A gladiator fell outside the compact expanded depth-row layout.")
				break
			var actor_bounds: Rect2 = actor.call("get_sprite_bounds")
			var world_bounds := Rect2(actor.position + actor_bounds.position, actor_bounds.size)
			if world_bounds.position.x < 0.0 or world_bounds.end.x > 480.0 or world_bounds.position.y < 0.0 or world_bounds.end.y > 78.0:
				failures.append("A compact fighter sprite was clipped by the 480x78 pixel yard.")
				break
			if actor.call("get_preview_size") != Vector2i(16, 20) or not bool(actor.call("is_compact_preview")):
				failures.append("A maximum-capacity gladiator did not use its exact 16x20 nearest-neighbour texture.")
				break
			if int(actor.call("get_sprite_foot_offset")) != 0:
				failures.append("A compact gladiator lost its exact foot-contact alignment.")
				break
		if (yard.call("get_y_sorted_fighter_ids") as Array).size() != 50:
			failures.append("The complete yard roster was not depth sorted.")
	var scene_buildings: Dictionary = scene.call("get_ludus_buildings")
	for building_id in ["sanctuary", "privateChambers", "hallOfChampions", "palusLine", "logCarry", "footworkLanes", "shieldWall"]:
		if int(scene_buildings.get(building_id, 0)) < 1:
			failures.append("Purchased structure %s did not reach the native scene." % building_id)

	for campaign_store in _owned_campaign_stores:
		campaign_store.queue_free()
	_owned_campaign_stores.clear()
	scene.queue_free()
	database.queue_free()
	await process_frame
	for temp_path in [save_path, backup_path]:
		var absolute_path := ProjectSettings.globalize_path(temp_path)
		if FileAccess.file_exists(absolute_path):
			DirAccess.remove_absolute(absolute_path)
	if failures.is_empty():
		print("LUDUS_ARCHITECT_NATIVE_PASSED start_capacity=15 max_capacity=50 facilities=7 real_fighters=50 persistence=true")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)


func _fail(message: String) -> void:
	push_error(message)
	quit(1)


func _make_campaign_store():
	var campaign_store = STORE_SCRIPT.new()
	root.add_child(campaign_store)
	_owned_campaign_stores.append(campaign_store)
	return campaign_store
