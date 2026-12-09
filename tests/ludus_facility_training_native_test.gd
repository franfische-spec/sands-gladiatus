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
		_failures(failures, "Training facility test could not load the game database.")
		return

	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	if not campaign.state.has("trainingAssignments") or not campaign.state.get("trainingAssignments") is Dictionary:
		failures.append("New campaigns must initialize a training-assignment dictionary.")
	var blocked_before_build: Dictionary = campaign.assign_training_station("glad-varro", "palusLine")
	if bool(blocked_before_build.get("ok", false)) or str(blocked_before_build.get("reason", "")) != "station-not-built":
		failures.append("A gladiator was assigned to an uncommissioned station.")

	campaign.state["ludusBuildings"]["palusLine"] = 1
	campaign.state["ludusBuildings"]["logCarry"] = 1
	campaign.state["ludusBuildings"]["footworkLanes"] = 1
	campaign.state["ludusBuildings"]["shieldWall"] = 1
	var varro: Dictionary = campaign.state["roster"][0]
	var dama: Dictionary = campaign.state["roster"][1]
	var cassian: Dictionary = campaign.state["roster"][2]
	var base_technique := int(varro.get("technique", 0))
	var first: Dictionary = campaign.assign_training_station("glad-varro", "palusLine")
	var second: Dictionary = campaign.assign_training_station("glad-dama", "palusLine")
	var third: Dictionary = campaign.assign_training_station("glad-cassian", "palusLine")
	if not bool(first.get("ok", false)) or not bool(second.get("ok", false)):
		failures.append("The first two Palus places did not accept their selected gladiators.")
	if bool(third.get("ok", false)) or str(third.get("reason", "")) != "station-full":
		failures.append("A third gladiator occupied a full level-one Palus station.")
	var changed: Dictionary = campaign.assign_training_station("glad-dama", "")
	if not bool(changed.get("ok", false)):
		failures.append("The player could not release a gladiator from a training station.")
	var reassigned: Dictionary = campaign.assign_training_station("glad-cassian", "shieldWall")
	if not bool(reassigned.get("ok", false)):
		failures.append("The player could not assign a gladiator to the shield-wall station.")

	# An old campaign may not contain the new field; normalization must create it without touching other state.
	var legacy_state: Dictionary = campaign.state.duplicate(true)
	legacy_state.erase("trainingAssignments")
	var normalized: Dictionary = campaign.call("_normalize_native_state", legacy_state)
	if not normalized.has("trainingAssignments") or not normalized.get("trainingAssignments") is Dictionary:
		failures.append("Legacy save normalization did not add an empty training-assignment dictionary.")

	for _week in range(8):
		campaign.advance_week(database)
	var trained_varro: Dictionary = campaign.state["roster"][0]
	if int(trained_varro.get("technique", 0)) != mini(10, base_technique + 1):
		failures.append("Palus practice did not award exactly one bounded technique increase after its session cycle.")
	var summary: Dictionary = campaign.get_training_assignment("glad-varro")
	if summary.is_empty() or str(summary.get("stationId", "")) != "palusLine" or int(summary.get("statValue", 0)) != int(trained_varro.get("technique", 0)):
		failures.append("The Training dossier summary did not reflect the persisted Palus assignment and updated technique.")

	# Injury blocks specialist sessions until recovery; the ordinary weekly healing does not erase a long injury in one tick.
	var injured_dama: Dictionary = campaign.state["roster"][1]
	injured_dama["injured"] = 30
	injured_dama["hp"] = 1
	campaign.state["roster"][1] = injured_dama
	var injury_assignment: Dictionary = campaign.assign_training_station("glad-dama", "logCarry")
	if not bool(injury_assignment.get("ok", false)):
		failures.append("The player could not retain a station assignment for an injured fighter.")
	var dama_strength := int(injured_dama.get("strength", 0))
	var dama_progress_before := int(campaign.get_training_assignment("glad-dama").get("progress", 0))
	campaign.advance_week(database)
	var dama_after: Dictionary = campaign.state["roster"][1]
	var dama_summary: Dictionary = campaign.get_training_assignment("glad-dama")
	if int(dama_after.get("strength", 0)) != dama_strength or int(dama_summary.get("progress", 0)) != dama_progress_before:
		failures.append("An injured gladiator gained station progress or a strength increase before recovery.")

	# Attribute 10 is a hard ceiling even when the station remains assigned.
	var cassian_after: Dictionary = campaign.state["roster"][2]
	cassian_after["defense"] = 10
	campaign.state["roster"][2] = cassian_after
	var capped_assignment: Dictionary = campaign.get_training_assignment("glad-cassian")
	if not bool(capped_assignment.get("atCap", false)):
		failures.append("Training summary did not identify a capped attribute.")
	var cap_result: Dictionary = campaign.assign_training_station("glad-cassian", "shieldWall")
	if not bool(cap_result.get("ok", false)):
		failures.append("An existing station assignment could not be retained after the attribute reached its cap.")
	for _week in range(5):
		campaign.advance_week(database)
	if int(campaign.state["roster"][2].get("defense", 0)) != 10:
		failures.append("Shield-wall training exceeded the attribute-ten ceiling.")

	var save_path := "user://ludus_facility_training_native_test.json"
	var backup_path := "user://ludus_facility_training_native_test.backup.json"
	campaign.save_path = save_path
	campaign.backup_path = backup_path
	if not campaign.save_campaign():
		failures.append("Station assignments and fatigue could not be saved: %s" % campaign.last_error)
	var reloaded = _make_campaign_store()
	reloaded.save_path = save_path
	reloaded.backup_path = backup_path
	if not reloaded.load_campaign():
		failures.append("Station assignments and fatigue could not be reloaded.")
	else:
		var persisted: Dictionary = reloaded.get_training_assignment("glad-varro")
		if str(persisted.get("stationId", "")) != "palusLine":
			failures.append("Palus assignment did not survive save/load.")
		if int(persisted.get("fatigue", -1)) != int(campaign.get_training_assignment("glad-varro").get("fatigue", -2)):
			failures.append("Training fatigue did not survive save/load.")
		if int(reloaded.state["roster"][0].get("technique", 0)) != int(campaign.state["roster"][0].get("technique", -1)):
			failures.append("The trained attribute did not survive save/load.")

	for path in [save_path, backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	for campaign_store in _owned_campaign_stores:
		campaign_store.queue_free()
	_owned_campaign_stores.clear()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("LUDUS FACILITY TRAINING PASSED: station ownership/capacity, weekly stat gains, fatigue/rest, injury gates, attribute cap 10 and save/load.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _failures(failures: Array[String], message: String) -> void:
	failures.append(message)
	for failure in failures:
		push_error(failure)
	quit(1)


func _make_campaign_store():
	var campaign_store = STORE_SCRIPT.new()
	root.add_child(campaign_store)
	_owned_campaign_stores.append(campaign_store)
	return campaign_store
