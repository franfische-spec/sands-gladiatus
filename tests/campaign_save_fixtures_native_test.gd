extends SceneTree

const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const FIXTURE_PATH := "res://tests/fixtures/campaign-save-v1.json"
const SAVE_PATH := "user://campaign-save-fixture-roundtrip.json"
const BACKUP_PATH := "user://campaign-save-fixture-roundtrip.backup.json"

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var fixture_file := FileAccess.open(FIXTURE_PATH, FileAccess.READ)
	if fixture_file == null:
		push_error("Could not open the committed campaign save fixture.")
		quit(1)
		return
	var fixture_text := fixture_file.get_as_text()
	fixture_file.close()

	var fixture_parser := JSON.new()
	if fixture_parser.parse(fixture_text) != OK or not fixture_parser.data is Dictionary:
		push_error("The committed campaign save fixture is not a valid JSON object.")
		quit(1)
		return

	var store: CampaignStore = STORE_SCRIPT.new()
	root.add_child(store)
	store.save_path = SAVE_PATH
	store.backup_path = BACKUP_PATH
	var seed_file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if seed_file == null:
		push_error("Could not stage the committed campaign fixture in the user data directory.")
		store.queue_free()
		quit(1)
		return
	seed_file.store_string(fixture_text)
	seed_file.flush()
	seed_file.close()

	if not store.load_campaign():
		failures.append("The real campaign fixture did not load: %s" % store.last_error)
	else:
		var loaded: Dictionary = store.state
		if int(loaded.get("week", 0)) != 18 or int(loaded.get("year", 0)) != 2 or int(loaded.get("day", 0)) != 483:
			failures.append("Campaign fixture lost its calendar position.")
		if int(loaded.get("denarii", 0)) != 1375 or int(loaded.get("renown", 0)) != 286 or int(loaded.get("morale", 0)) != 74:
			failures.append("Campaign fixture lost its household economy or morale.")
		if loaded.get("roster", []).size() != 1:
			failures.append("Campaign fixture did not restore its persistent roster.")
		else:
			var fighter: Dictionary = loaded.roster[0]
			if str(fighter.get("id", "")) != "fixture-varro" or int(fighter.get("hp", 0)) != 29:
				failures.append("Campaign fixture lost fighter identity or current health.")
			if str(fighter.get("acuteInjury", {}).get("typeId", "")) != "sprain" or int(fighter.get("acuteInjury", {}).get("daysRemaining", 0)) != 3:
				failures.append("Campaign fixture lost its active injury lifecycle.")
			if fighter.get("scars", []).size() != 1 or int(fighter.get("tacticalExperience", 0)) != 19:
				failures.append("Campaign fixture lost career scars or tactical progression.")
			if int(fighter.get("combatMemory", {}).get("thraex|melee", {}).get("samples", 0)) != 12:
				failures.append("Campaign fixture lost learned opponent memory.")
		if int(loaded.get("ludusBuildings", {}).get("privateChambers", 0)) != 1 or loaded.get("privateChamberAssignments", {}).get("fixture-varro", -1) != 0:
			failures.append("Campaign fixture lost commissioned rooms or occupancy.")
		if int(loaded.get("weeklyDrills", {}).get("fixture-varro", 0)) != 2:
			failures.append("Campaign fixture lost the weekly training-action count.")
		if loaded.get("legacy", {}).get("hall", {}).get("monuments", []).size() != 1:
			failures.append("Campaign fixture lost its Hall of Champions record.")
		if loaded.get("legacyImport", {}).get("payload", {}).get("opaqueCampaignData", {}).get("branch", "") != "preserved":
			failures.append("Campaign fixture discarded unknown legacy payload data.")

	var baseline := JSON.stringify(store.state)
	if not store.save_campaign():
		failures.append("Campaign fixture could not be saved: %s" % store.last_error)
	var restored_store: CampaignStore = STORE_SCRIPT.new()
	root.add_child(restored_store)
	restored_store.save_path = SAVE_PATH
	restored_store.backup_path = BACKUP_PATH
	if not restored_store.load_campaign():
		failures.append("A second CampaignStore could not reload the serialized fixture: %s" % restored_store.last_error)
	elif JSON.stringify(restored_store.state) != baseline:
		failures.append("The fixture changed across a complete save/reload round trip.")
	var backup_expected: Dictionary = {}
	var saved_snapshot := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if saved_snapshot == null:
		failures.append("The serialized campaign snapshot could not be read before backup rotation.")
	else:
		var saved_parser := JSON.new()
		if saved_parser.parse(saved_snapshot.get_as_text()) != OK or not saved_parser.data is Dictionary:
			failures.append("The serialized campaign snapshot is invalid before backup rotation.")
		else:
			backup_expected = saved_parser.data
		saved_snapshot.close()

	restored_store.state["renown"] = 287
	if not restored_store.save_campaign():
		failures.append("The second campaign write failed while testing backup rotation.")
	var backup_file := FileAccess.open(BACKUP_PATH, FileAccess.READ)
	if backup_file == null:
		failures.append("The previous campaign snapshot was not retained as a backup.")
	else:
		var backup_parser := JSON.new()
		if backup_parser.parse(backup_file.get_as_text()) != OK or not backup_parser.data is Dictionary or backup_parser.data != backup_expected:
			failures.append("The rotated campaign backup does not match the previously loaded snapshot.")
		backup_file.close()

	for path in [SAVE_PATH, BACKUP_PATH]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	store.queue_free()
	restored_store.queue_free()
	await process_frame
	if failures.is_empty():
		print("CAMPAIGN SAVE FIXTURES PASSED: committed snapshot, native normalization, round-trip fidelity and backup rotation.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
