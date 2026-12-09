extends SceneTree
const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")

var _owned_campaign_stores: Array[Node] = []
func _initialize() -> void:
	call_deferred("_run")
func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail(failures, "Sanctuary and Hall test could not load the game database.")
		return
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	campaign.state["denarii"] = 12000
	var blocked: Dictionary = campaign.pray_at_sanctuary("glad-varro", "courage")
	if bool(blocked.get("ok", false)) or str(blocked.get("reason", "")) != "sanctuary-not-built":
		failures.append("Prayer was available before the sanctuary was commissioned.")
	var sanctuary_purchase: Dictionary = campaign.purchase_ludus_facility("sanctuary", database.catalog)
	var hall_purchase: Dictionary = campaign.purchase_ludus_facility("hallOfChampions", database.catalog)
	if not bool(sanctuary_purchase.get("ok", false)) or not bool(hall_purchase.get("ok", false)):
		failures.append("The architect could not commission both optional rooms.")
	if not bool(campaign.state.get("legacy", {}).get("hall", {}).get("built", false)):
		failures.append("Architect Hall purchase did not synchronize the legacy memorial ledger.")
	if int(campaign.state.get("ludusBuildings", {}).get("hallOfChampions", 0)) != 1:
		failures.append("Architect Hall purchase did not update the physical building level.")
	var roster: Array = campaign.state.get("roster", [])
	var varro: Dictionary = roster[0]
	varro["fear"] = 12
	varro["loyalty"] = 60
	varro["level"] = 8
	varro["record"] = "3–1"
	roster[0] = varro
	campaign.state["roster"] = roster
	var morale_before := int(campaign.state.get("morale", 0))
	var courage: Dictionary = campaign.pray_at_sanctuary("glad-varro", "courage")
	if not bool(courage.get("ok", false)) or int(campaign.state["roster"][0].get("fear", 0)) != 10:
		failures.append("Courage prayer did not reduce fear by two.")
	if int(campaign.state.get("morale", 0)) != mini(100, morale_before + 1):
		failures.append("Sanctuary visit did not provide its small capped morale effect.")
	var repeated: Dictionary = campaign.pray_at_sanctuary("glad-varro", "gratitude")
	if bool(repeated.get("ok", false)) or str(repeated.get("reason", "")) != "prayer-cooldown":
		failures.append("Personal seven-day prayer cooldown was not enforced.")
	campaign.state["day"] = int(campaign.state.get("day", 1)) + 7
	var loyalty_before := int(campaign.state["roster"][0].get("loyalty", 0))
	var gratitude: Dictionary = campaign.pray_at_sanctuary("glad-varro", "gratitude")
	if not bool(gratitude.get("ok", false)) or int(campaign.state["roster"][0].get("loyalty", 0)) != mini(100, loyalty_before + 2):
		failures.append("Gratitude prayer did not add the modest loyalty effect.")
	campaign.state["ludusBuildings"]["palusLine"] = 1
	var station: Dictionary = campaign.assign_training_station("glad-varro", "palusLine")
	if not bool(station.get("ok", false)):
		failures.append("Could not assign the trainee for sanctuary rest test.")
	var fatigue_before := int(campaign.get_training_assignment("glad-varro").get("fatigue", 0))
	campaign.state["day"] = int(campaign.state.get("day", 1)) + 7
	var rest: Dictionary = campaign.pray_at_sanctuary("glad-varro", "rest")
	if not bool(rest.get("ok", false)) or int(campaign.get_training_assignment("glad-varro").get("fatigue", -1)) != maxi(0, fatigue_before - 1):
		failures.append("Rest prayer did not reduce specialist training fatigue.")
	campaign.state["run"] = {"id": "sanctuary-test"}
	var active_bout: Dictionary = campaign.pray_at_sanctuary("glad-dama", "courage")
	if bool(active_bout.get("ok", false)) or str(active_bout.get("reason", "")) != "arena-active":
		failures.append("Prayer was allowed during an active arena run.")
	campaign.state.erase("run")
	roster = campaign.state.get("roster", [])
	var cassian: Dictionary = roster[2]
	cassian["fallen"] = true
	cassian["level"] = 8
	cassian["record"] = "4–2"
	roster[2] = cassian
	campaign.state["roster"] = roster
	var remembered: Dictionary = campaign.remember_at_sanctuary("glad-cassian")
	if not bool(remembered.get("ok", false)) or campaign.state.get("sanctuaryRemembrances", []).size() != 1:
		failures.append("A fallen gladiator was not recorded in sanctuary remembrance.")
	var duplicate_remembrance: Dictionary = campaign.remember_at_sanctuary("glad-cassian")
	if bool(duplicate_remembrance.get("ok", false)) or str(duplicate_remembrance.get("reason", "")) != "already-remembered":
		failures.append("Sanctuary accepted a duplicate remembrance.")
	var fallen_memorial: Dictionary = campaign.commission_champion_monument("glad-cassian", "statue")
	var living_memorial: Dictionary = campaign.commission_champion_monument("glad-varro", "bust")
	if not bool(fallen_memorial.get("ok", false)) or not bool(living_memorial.get("ok", false)):
		failures.append("Hall did not accept real living and fallen champion records.")
	var monuments: Array = campaign.state.get("legacy", {}).get("hall", {}).get("monuments", [])
	if monuments.size() != 2:
		failures.append("Champion monument count did not preserve both records.")
	var old_hall_state: Dictionary = campaign.state.duplicate(true)
	old_hall_state["ludusBuildings"]["hallOfChampions"] = 0
	old_hall_state["legacy"]["hall"]["built"] = true
	var migrated_old: Dictionary = campaign.call("_normalize_native_state", old_hall_state)
	if int(migrated_old["ludusBuildings"].get("hallOfChampions", 0)) != 1:
		failures.append("Older built Hall did not migrate to the architect construction ledger.")
	var new_hall_state: Dictionary = campaign.state.duplicate(true)
	new_hall_state["legacy"]["hall"]["built"] = false
	var migrated_new: Dictionary = campaign.call("_normalize_native_state", new_hall_state)
	if not bool(migrated_new["legacy"]["hall"].get("built", false)):
		failures.append("Architect-built Hall did not migrate to the legacy memorial ledger.")
	var yard = load("res://scripts/ludus_training_yard.gd").new()
	root.add_child(yard)
	yard.configure(campaign.state.get("roster", []), database.sprites, "spring", "clear", 0, 0, campaign.state.get("ludusBuildings", {}), monuments)
	var monument_ids: Array = yard.get_hall_monument_ids()
	if monument_ids.size() != 2 or str(monument_ids[0]) != "glad-cassian" or str(monument_ids[1]) != "glad-varro":
		failures.append("Physical Ludus did not receive the actual saved memorial identities.")
	var save_path := "user://ludus_sanctuary_hall_native_test.json"
	var backup_path := "user://ludus_sanctuary_hall_native_test.backup.json"
	campaign.save_path = save_path
	campaign.backup_path = backup_path
	if not campaign.save_campaign():
		failures.append("Sanctuary and Hall records did not save: %s" % campaign.last_error)
	var reloaded = _make_campaign_store()
	reloaded.save_path = save_path
	reloaded.backup_path = backup_path
	if not reloaded.load_campaign():
		failures.append("Sanctuary and Hall records did not reload.")
	else:
		if reloaded.state.get("sanctuaryVisits", []).size() != 3:
			failures.append("Sanctuary visit history did not survive save/load.")
		if reloaded.state.get("sanctuaryRemembrances", []).size() != 1:
			failures.append("Sanctuary remembrance ledger did not survive save/load.")
		if reloaded.state.get("legacy", {}).get("hall", {}).get("monuments", []).size() != 2:
			failures.append("Living/fallen champion monuments did not survive save/load.")
	for path in [save_path, backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	for campaign_store in _owned_campaign_stores:
		campaign_store.queue_free()
	_owned_campaign_stores.clear()
	yard.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("LUDUS SANCTUARY/HALL PASSED: voluntary prayer, seven-day cooldown, morale/loyalty/fear, rest, remembrance, monuments, migration and save/load.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
func _fail(failures: Array[String], message: String) -> void:
	failures.append(message)
	for failure in failures:
		push_error(failure)
	quit(1)


func _make_campaign_store():
	var campaign_store = STORE_SCRIPT.new()
	root.add_child(campaign_store)
	_owned_campaign_stores.append(campaign_store)
	return campaign_store
