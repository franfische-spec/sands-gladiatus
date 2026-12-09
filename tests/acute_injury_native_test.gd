extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Database failed to load: %s" % str(database.load_errors))
		return

	var store = STORE_SCRIPT.new()
	root.add_child(store)
	store.save_path = "user://acute_injury_native_test.json"
	store.backup_path = "user://acute_injury_native_test.backup.json"
	store.state = store.create_new_campaign(database)
	var fighter: Dictionary = store.state["roster"][0]
	var fighter_id := str(fighter["id"])
	var actor := {
		"hp": 30,
		"tacticalExperience": 4,
		"injuryEvents": [
			{"damage": 6, "vitality": 4, "typeRoll": 0.45, "scarRoll": 0.9, "scarTypeRoll": 0.2}
		]
	}
	var settled: Dictionary = store.apply_fighter_combat_progress(fighter_id, actor)
	fighter = store.state["roster"][0]
	var wound: Dictionary = fighter.get("acuteInjury", {})
	if not bool(settled.get("ok", false)) or wound.get("typeId") != "sprain" or int(wound.get("severity", 0)) != 2 or int(wound.get("daysRemaining", 0)) != 2:
		failures.append("A qualifying arena hit did not create the expected severity-scaled sprain.")
	if int(store.injury_stat_penalty(fighter, "agility")) != 1 or int(store.injury_stat_penalty(fighter, "strength")) != 0:
		failures.append("An acute injury did not apply its temporary penalty only to the affected attribute.")

	var merged_actor := {
		"hp": 29,
		"injuryEvents": [
			{"damage": 8, "vitality": 4, "typeRoll": 0.45, "scarRoll": 0.1, "scarTypeRoll": 0.7}
		]
	}
	store.apply_fighter_combat_progress(fighter_id, merged_actor)
	fighter = store.state["roster"][0]
	wound = fighter.get("acuteInjury", {})
	if int(wound.get("severity", 0)) != 3 or int(wound.get("daysRemaining", 0)) != 4 or int(wound.get("aggravations", 0)) != 1:
		failures.append("Repeated trauma did not aggravate the existing wound with the legacy bounded timer.")

	var funds_before := int(store.state.get("denarii", 0))
	if store.acute_injury_treatment_cost(wound) != 18:
		failures.append("The legacy severity-scaled Medicus fee was not preserved.")
	var treatment: Dictionary = store.treat_fighter_injury(fighter_id)
	fighter = store.state["roster"][0]
	wound = fighter.get("acuteInjury", {})
	if not bool(treatment.get("ok", false)) or not bool(wound.get("treated", false)) or int(wound.get("daysRemaining", 0)) != 2:
		failures.append("Matching specialist treatment did not shorten a severe wound by two days.")
	if int(store.state.get("denarii", 0)) >= funds_before or int(fighter.get("loyalty", 0)) <= 50:
		failures.append("Medicus treatment did not charge the fee and improve loyalty.")
	if int(store.injury_stat_penalty(fighter, "agility")) != 1:
		failures.append("The temporary stat penalty disappeared before the treated wound healed.")

	var scar_store = STORE_SCRIPT.new()
	root.add_child(scar_store)
	scar_store.save_path = "user://acute_injury_scar_test.json"
	scar_store.backup_path = "user://acute_injury_scar_test.backup.json"
	scar_store.state = scar_store.create_new_campaign(database)
	var scar_actor := {
		"hp": 20,
		"injuryEvents": [
			{"damage": 12, "vitality": 3, "typeRoll": 0.05, "scarRoll": 0.0, "scarTypeRoll": 0.2}
		]
	}
	scar_store.apply_fighter_combat_progress("glad-varro", scar_actor)
	scar_store.advance_week(database)
	var scar_fighter: Dictionary = scar_store.state["roster"][0]
	var scars: Array = scar_fighter.get("scars", [])
	if int(scar_fighter.get("injured", -1)) != 0 or not scar_fighter.get("acuteInjury", {}).is_empty() or scars.size() != 1:
		failures.append("An untreated severe wound did not recover and produce its deterministic chronic scar.")
	elif int(scar_store.injury_stat_penalty(scar_fighter, str(scars[0].get("stat", "")))) != 1:
		failures.append("A recovered chronic scar did not retain its permanent attribute penalty.")
	if scar_store.scar_rehabilitation_cost() != 28:
		failures.append("The legacy scar-rehabilitation fee was not preserved.")
	var rehab: Dictionary = scar_store.rehabilitate_fighter_scar("glad-varro", 0)
	scar_fighter = scar_store.state["roster"][0]
	if not bool(rehab.get("ok", false)) or int(scar_store.injury_stat_penalty(scar_fighter, str(scars[0].get("stat", "")))) != 0:
		failures.append("Scar rehabilitation did not remove the lasting penalty while retaining the record.")

	var legacy_timer_store = STORE_SCRIPT.new()
	root.add_child(legacy_timer_store)
	legacy_timer_store.state = legacy_timer_store.create_new_campaign(database)
	var legacy_timer_roster: Array = legacy_timer_store.state.get("roster", [])
	legacy_timer_roster[0]["injured"] = 5
	legacy_timer_roster[0]["acuteInjury"] = {
		"typeId": "sprain", "severity": 2, "daysRemaining": 2, "scarRoll": 1.0, "scarTypeRoll": 0.2
	}
	legacy_timer_store.state["roster"] = legacy_timer_roster
	legacy_timer_store._recover_fighter_injury(legacy_timer_roster[0], 2)
	if not legacy_timer_roster[0].get("acuteInjury", {}).is_empty() or int(legacy_timer_roster[0].get("injured", 0)) != 3:
		failures.append("Acute recovery incorrectly erased a longer legacy recovery timer.")

	var compatibility_store = STORE_SCRIPT.new()
	root.add_child(compatibility_store)
	compatibility_store.state = compatibility_store._normalize_native_state({
		"roster": [{"id": "old-save", "classId": "murmillo", "injured": 2, "hp": 20, "maxHp": 40}]
	})
	var old_fighter: Dictionary = compatibility_store.state["roster"][0]
	if not old_fighter.get("acuteInjury", {}).is_empty() or int(old_fighter.get("injured", 0)) != 2 or old_fighter.get("scars", null) is not Array:
		failures.append("A legacy save without acute injury/scar metadata did not normalize safely.")
	if not store.save_campaign() or not store.load_campaign():
		failures.append("Acute injury state did not survive native save/load.")
	else:
		var restored: Dictionary = store.state["roster"][0]
		if str(restored.get("acuteInjury", {}).get("typeId", "")) != "sprain" or int(restored.get("injured", 0)) != 2:
			failures.append("Native save/load lost the acute wound and its remaining recovery days.")

	store.queue_free()
	scar_store.queue_free()
	compatibility_store.queue_free()
	legacy_timer_store.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("ACUTE_INJURY_NATIVE_PASSED creation=true aggravation=true treatment=true recovery=true scar=true rehabilitation=true compatibility=true")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
