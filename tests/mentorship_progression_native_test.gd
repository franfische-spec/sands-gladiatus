extends SceneTree

const MENTORSHIP_SCRIPT = preload("res://scripts/mentorship_progression.gd")
const DOCTORE_SCRIPT = preload("res://scripts/doctore_progression.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const SKILL_SYSTEM_SCRIPT = preload("res://scripts/skill_system.gd")
const COMBAT_SIMULATOR_SCRIPT = preload("res://scripts/combat_simulator.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Game database did not initialize for the mentorship regression.")
		return

	var progression = MENTORSHIP_SCRIPT.new()
	var teacher := {"id": "teacher", "name": "Master Murmillo", "classId": "murmillo", "level": 10, "hp": 50, "maxHp": 50}
	var pupil := {"id": "pupil", "name": "Foreign Apprentice", "classId": "retiarius", "level": 1, "xp": 0, "hp": 20, "maxHp": 1000, "injured": 0, "skillPoints": 4}
	var record: Dictionary = {}
	var bond_days: Array[int] = []
	for day in range(2, 23):
		var result: Dictionary = progression.advance(record, teacher, pupil, day, ["murmillo"], [])
		if not bool(result.get("ok", false)):
			failures.append("Valid foreign-school mentorship was rejected on day %d." % day)
			break
		record = result.get("mentorship", {})
		if bool(result.get("bondDue", false)):
			bond_days.append(day)
		if day == 8 and result.get("milestonesReached", []) != [7]:
			failures.append("The seven-day apprenticeship milestone did not trigger exactly once.")
		if day == 15 and result.get("milestonesReached", []) != [14]:
			failures.append("The fourteen-day apprenticeship milestone did not trigger exactly once.")
		if day == 22 and result.get("milestonesReached", []) != [21]:
			failures.append("The twenty-one-day apprenticeship milestone did not trigger exactly once.")
	if int(record.get("trainingDays", 0)) != 21 or int(record.get("startedDay", 0)) != 2 or int(record.get("lastDay", 0)) != 22:
		failures.append("The 21-day mentorship timeline did not preserve its exact start/day counts.")
	if record.get("milestones", []) != [7, 14, 21] or int(record.get("completedDay", 0)) != 22:
		failures.append("The foreign mentorship completion or milestone record is incorrect.")
	if not bool(record.get("knowledgeTransferred", false)) or int(record.get("transferDay", 0)) != 22:
		failures.append("A mastered level-IV instructor did not transfer knowledge at day 21.")
	if bond_days != [8, 15, 22]:
		failures.append("Mentorship bond events did not fire at the 7/14/21 training-day milestones.")
	var duplicate_day: Dictionary = progression.advance(record, teacher, pupil, 22, ["murmillo"], [])
	if not bool(duplicate_day.get("alreadyProcessed", false)) or bool(duplicate_day.get("bondDue", false)):
		failures.append("Reprocessing the same campaign day advanced training or duplicated a bond event.")

	var same_school_pupil := pupil.duplicate(true)
	same_school_pupil["id"] = "same-school"
	same_school_pupil["classId"] = "murmillo"
	var same_record: Dictionary = {}
	var same_result: Dictionary = {}
	for day in range(2, 23):
		same_result = progression.advance(same_record, teacher, same_school_pupil, day, ["murmillo"], [])
		same_record = same_result.get("mentorship", {})
	if not bool(same_result.get("sameSchoolCompleted", false)) or not bool(same_result.get("completed", false)) or bool(same_record.get("knowledgeTransferred", false)):
		failures.append("A same-school 21-day apprenticeship must complete without a foreign knowledge transfer.")

	var unmastered_teacher := teacher.duplicate(true)
	unmastered_teacher["level"] = 9
	var delayed_record: Dictionary = {}
	var delayed_result: Dictionary = {}
	for day in range(2, 23):
		delayed_result = progression.advance(delayed_record, unmastered_teacher, pupil, day, [], [])
		delayed_record = delayed_result.get("mentorship", {})
	if bool(delayed_result.get("transferGranted", false)) or delayed_record.get("completedDay", null) != null or bool(delayed_record.get("knowledgeTransferred", false)):
		failures.append("A non-mastered instructor must not transfer foreign knowledge on day 21.")
	unmastered_teacher["level"] = 10
	delayed_result = progression.advance(delayed_record, unmastered_teacher, pupil, 23, ["murmillo"], [])
	if not bool(delayed_result.get("transferGranted", false)) or int(delayed_result.get("mentorship", {}).get("trainingDays", 0)) != 22:
		failures.append("A teacher who reaches mastery later must transfer knowledge on the next valid lesson.")
	var already_taught: Dictionary = progression.advance({}, teacher, pupil, 2, ["murmillo"], ["murmillo"])
	if bool(already_taught.get("transferGranted", false)) or not bool(already_taught.get("mentorship", {}).get("knowledgeTransferred", false)):
		failures.append("Previously taught schools must be recognized without granting another transfer.")

	var skill_system = SKILL_SYSTEM_SCRIPT.new()
	var borrowed_fighter := pupil.duplicate(true)
	borrowed_fighter["skillPoints"] = 2
	var foreign_nodes: Array = database.catalog.get("classSkillTrees", {}).get("murmillo", [])
	var selected_node: Dictionary = foreign_nodes[0] if not foreign_nodes.is_empty() else {}
	var selected_skill_id := str(selected_node.get("id", ""))
	var locked_before: Array = skill_system.available_foreign_schools(borrowed_fighter, database.catalog, [])
	if locked_before.has("murmillo"):
		failures.append("A school not yet taught or mastered was incorrectly available.")
	borrowed_fighter["taughtSchools"] = ["murmillo"]
	var options: Array[Dictionary] = skill_system.foreign_discipline_options(borrowed_fighter, database.catalog, [])
	if options.is_empty():
		failures.append("A taught foreign school did not expose its passive disciplines.")
	var purchase: Dictionary = skill_system.equip_cross_school(borrowed_fighter, database.catalog, [], "murmillo", selected_skill_id)
	if not bool(purchase.get("ok", false)) or int(borrowed_fighter.get("skillPoints", -1)) != 1:
		failures.append("Equipping one taught foreign passive did not consume exactly one skill point.")
	var borrowed: Dictionary = skill_system.cross_school_discipline(borrowed_fighter, database.catalog, [])
	if borrowed.is_empty() or str(borrowed.get("techniqueName", "")).is_empty():
		failures.append("The equipped foreign passive did not resolve its school's signature technique.")
	var simulator = COMBAT_SIMULATOR_SCRIPT.new()
	if str(simulator._ranged_signature_id({"classId": "retiarius", "weaponType": "bow", "crossSchoolTechniqueSchoolId": "sagittarius"})) != "piercing_volley":
		failures.append("A Sagittarius signature technique transferred by mentorship was not usable with a bow.")
	if str(simulator._ranged_signature_id({"classId": "retiarius", "weaponType": "crossbow", "crossSchoolTechniqueSchoolId": "ballistarius"})) != "crushing_bolt":
		failures.append("A Ballistarius signature technique transferred by mentorship was not usable with a crossbow.")
	if not str(simulator._ranged_signature_id({"classId": "retiarius", "weaponType": "sword", "crossSchoolTechniqueSchoolId": "sagittarius"})).is_empty():
		failures.append("A borrowed ranged signature must not activate with an incompatible weapon family.")
	var bonuses: Dictionary = skill_system.calculate_bonuses(borrowed_fighter, database.catalog, [])
	var selected_bonus: Dictionary = selected_node.get("bonus", {})
	for bonus_key in selected_bonus:
		if int(bonuses.get(bonus_key, 0)) < int(selected_bonus[bonus_key]):
			failures.append("Borrowed foreign passive bonus %s was not added to combat bonuses." % str(bonus_key))
			break
	var duplicate_purchase: Dictionary = skill_system.equip_cross_school(borrowed_fighter, database.catalog, [], "murmillo", selected_skill_id)
	if bool(duplicate_purchase.get("ok", true)) or str(duplicate_purchase.get("reason", "")) != "already-equipped":
		failures.append("The same foreign discipline was equipped twice without a replacement choice.")
	var replacement_id := str(foreign_nodes[mini(1, foreign_nodes.size() - 1)].get("id", selected_skill_id))
	if replacement_id == selected_skill_id:
		replacement_id = str(foreign_nodes.back().get("id", selected_skill_id))
	var replacement: Dictionary = skill_system.equip_cross_school(borrowed_fighter, database.catalog, [], "murmillo", replacement_id)
	if not bool(replacement.get("ok", false)) or int(borrowed_fighter.get("skillPoints", -1)) != 0:
		failures.append("Replacing a borrowed passive did not cost another skill point.")
	var cleared: Dictionary = skill_system.clear_cross_school(borrowed_fighter)
	if not bool(cleared.get("ok", false)) or not borrowed_fighter.get("crossSchool", {}).is_empty() or int(borrowed_fighter.get("skillPoints", -1)) != 0:
		failures.append("Clearing a borrowed passive must remove its effect without refunding points.")

	var store = STORE_SCRIPT.new()
	store.state = store.create_new_campaign(database)
	store.state["day"] = 1
	store.state["masteredSchools"] = ["murmillo"]
	store.state["roster"] = [teacher.duplicate(true), pupil.duplicate(true), {"id": "outsider", "name": "Unassigned", "classId": "secutor", "level": 1, "xp": 0, "hp": 20, "maxHp": 1000, "injured": 0, "skillPoints": 2}]
	var doctore: Dictionary = DOCTORE_SCRIPT.new().default_state()
	doctore["fighterId"] = "teacher"
	doctore["pupilIds"] = ["pupil"]
	store.state["doctore"] = doctore
	for week in range(3):
		store.advance_week(database)
	var stored_pupil: Dictionary = _fighter_from_store(store, "pupil")
	var stored_record: Dictionary = stored_pupil.get("mentorships", [])[0] if not stored_pupil.get("mentorships", []).is_empty() else {}
	if int(stored_record.get("trainingDays", 0)) != 21 or not stored_pupil.get("taughtSchools", []).has("murmillo"):
		failures.append("CampaignStore did not advance the assigned Doctore pupil through all 21 daily ticks.")
	var stored_teacher: Dictionary = _fighter_from_store(store, "teacher")
	if not _has_relationship_event(stored_pupil, "teacher", "mentorship") or not _has_relationship_event(stored_teacher, "pupil", "mentorship"):
		failures.append("CampaignStore did not persist reciprocal mentorship bond milestones.")
	var outsider: Dictionary = _fighter_from_store(store, "outsider")
	if not outsider.get("mentorships", []).is_empty() or outsider.get("taughtSchools", []).has("murmillo"):
		failures.append("Mentorship must affect assigned Doctore pupils only.")

	var equip_result: Dictionary = store.equip_cross_school_discipline("pupil", "murmillo", selected_skill_id, database.catalog)
	if not bool(equip_result.get("ok", false)):
		failures.append("CampaignStore rejected an eligible taught-school discipline.")
	var stored_after_equip: Dictionary = _fighter_from_store(store, "pupil")
	if not stored_after_equip.get("crossSchool", {}).has("schoolId"):
		failures.append("CampaignStore did not persist the selected foreign-school loadout.")
	var points_before_clear := int(stored_after_equip.get("skillPoints", 0))
	var clear_result: Dictionary = store.clear_cross_school_discipline("pupil")
	var stored_after_clear: Dictionary = _fighter_from_store(store, "pupil")
	if not bool(clear_result.get("ok", false)) or not stored_after_clear.get("crossSchool", {}).is_empty() or int(stored_after_clear.get("skillPoints", -1)) != points_before_clear:
		failures.append("CampaignStore clearing a foreign discipline refunded or failed to clear its loadout.")

	var save_path := "user://mentorship_progression_native_test.json"
	var backup_path := "user://mentorship_progression_native_test.backup.json"
	store.save_path = save_path
	store.backup_path = backup_path
	store.state["roster"][1]["crossSchool"] = {"schoolId": "murmillo", "passiveSkillId": selected_skill_id}
	var stale_locked_save: Dictionary = store.state.duplicate(true)
	stale_locked_save["masteredSchools"] = []
	stale_locked_save["roster"][0]["level"] = 9
	stale_locked_save["roster"][1]["taughtSchools"] = []
	stale_locked_save["roster"][1]["mentorships"] = []
	var repaired_locked_save: Dictionary = store.call("_normalize_native_state", stale_locked_save)
	var repaired_locked_pupil: Dictionary = _fighter_from_state(repaired_locked_save, "pupil")
	if not repaired_locked_pupil.get("crossSchool", {}).is_empty():
		failures.append("A saved foreign discipline must be cleared when its school is neither taught nor mastered.")
	if not store.save_campaign():
		failures.append("Mentorship and cross-school state could not be saved.")
	var loaded = STORE_SCRIPT.new()
	loaded.save_path = save_path
	loaded.backup_path = backup_path
	if not loaded.load_campaign():
		failures.append("Mentorship and cross-school state could not be reloaded.")
	else:
		var loaded_pupil: Dictionary = _fighter_from_store(loaded, "pupil")
		var loaded_record: Dictionary = loaded_pupil.get("mentorships", [])[0] if not loaded_pupil.get("mentorships", []).is_empty() else {}
		if int(loaded_record.get("trainingDays", 0)) != 21 or not loaded_pupil.get("taughtSchools", []).has("murmillo") or str(loaded_pupil.get("crossSchool", {}).get("schoolId", "")) != "murmillo":
			failures.append("The 21-day mentorship, taught school and cross-school loadout did not survive save/load.")

	for path_value in [save_path, backup_path]:
		if FileAccess.file_exists(path_value):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path_value))
	store.queue_free()
	loaded.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("MENTORSHIP PROGRESSION PASSED: 7/14/21-day milestones, mastery-gated one-time transfer, assigned-pupil scope, reciprocal bonds, foreign passive purchase and save compatibility.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _fighter_from_store(store, fighter_id: String) -> Dictionary:
	for fighter in store.state.get("roster", []):
		if str(fighter.get("id", "")) == fighter_id:
			return fighter
	return {}


func _fighter_from_state(state_value: Dictionary, fighter_id: String) -> Dictionary:
	for fighter in state_value.get("roster", []):
		if str(fighter.get("id", "")) == fighter_id:
			return fighter
	return {}


func _has_relationship_event(fighter: Dictionary, partner_id: String, event_id: String) -> bool:
	for bond in fighter.get("bonds", []):
		if str(bond.get("partnerId", "")) != partner_id:
			continue
		for entry in bond.get("history", []):
			if str(entry.get("type", "")) == event_id:
				return true
	return false


func _fail(message: String) -> void:
	push_error(message)
	quit(1)
