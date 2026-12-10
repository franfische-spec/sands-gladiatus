extends SceneTree
const PROGRESSION_SCRIPT = preload("res://scripts/doctore_progression.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Game database did not initialize for the Doctore regression.")
		return
	var progression = PROGRESSION_SCRIPT.new()
	var defaults: Dictionary = progression.default_state()
	if progression.pupil_capacity(defaults) != 3:
		failures.append("Itinerant teaching must start with three weekly pupil slots.")
	var specialist := defaults.duplicate(true)
	specialist["teachingStyle"] = "schoolmaster"
	if progression.pupil_capacity(specialist) != 2:
		failures.append("Schoolmaster teaching must trade one pupil slot for deeper school-specific instruction.")
	var store = STORE_SCRIPT.new()
	store.state = store.create_new_campaign(database)
	store.state["roster"] = [
		{"id": "teacher", "name": "Veteran Doctore", "classId": "murmillo", "hp": 50, "maxHp": 50},
		{"id": "pupil-one", "name": "First Pupil", "classId": "murmillo", "technique": 4, "agility": 3, "defense": 3, "hp": 40, "maxHp": 40, "injured": 0},
		{"id": "pupil-two", "name": "Second Pupil", "classId": "murmillo", "technique": 5, "agility": 4, "defense": 4, "hp": 30, "maxHp": 40, "injured": 0},
		{"id": "outsider", "name": "Foreign Pupil", "classId": "retiarius", "technique": 4, "agility": 4, "defense": 3, "hp": 40, "maxHp": 40, "injured": 0},
		{"id": "fourth", "name": "Fourth Pupil", "classId": "thraex", "technique": 3, "agility": 3, "defense": 4, "hp": 40, "maxHp": 40, "injured": 0}
	]
	var teacher_result: Dictionary = store.assign_doctore("teacher")
	if not bool(teacher_result.get("ok", false)) or int(teacher_result.get("capacity", 0)) != 3:
		failures.append("An available instructor was not appointed with the correct initial capacity.")
	var blocked_station: Dictionary = store.assign_training_station("teacher", "palusLine")
	var blocked_drill: Dictionary = store.record_weekly_drill("teacher")
	if bool(blocked_station.get("ok", true)) or str(blocked_station.get("reason", "")) != "instructor-assigned" or bool(blocked_drill.get("ok", true)):
		failures.append("An appointed Doctore must not occupy a pupil station or focused drill slot.")
	var too_many: Dictionary = store.configure_doctore_lesson("itinerant", "tempo", ["pupil-one", "pupil-two", "outsider", "fourth"])
	if bool(too_many.get("ok", true)) or str(too_many.get("reason", "")) != "capacity":
		failures.append("Lesson configuration accepted more pupils than the Doctore can teach.")
	var school_mismatch: Dictionary = store.configure_doctore_lesson("schoolmaster", "weapon_handling", ["pupil-one", "outsider"])
	if bool(school_mismatch.get("ok", true)) or str(school_mismatch.get("reason", "")) != "school-mismatch":
		failures.append("Schoolmaster accepted a pupil from a different fighting school.")
	var configured: Dictionary = store.configure_doctore_lesson("schoolmaster", "weapon_handling", ["pupil-one", "pupil-two"])
	if not bool(configured.get("ok", false)) or int(configured.get("capacity", 0)) != 2:
		failures.append("The schoolmaster could not save a valid same-school pupil roster.")
	var before_one := int(store.state["roster"][1].get("technique", 0))
	var before_two := int(store.state["roster"][2].get("technique", 0))
	store.call("_advance_doctore_lesson", store.state["roster"])
	if int(store.state["roster"][1].get("technique", 0)) != mini(10, before_one + 2) or int(store.state["roster"][2].get("technique", 0)) != mini(10, before_two + 2):
		failures.append("A schoolmaster's weapon-handling lesson did not award its bounded same-school technique gains.")
	var after_teacher: Dictionary = store.state.get("doctore", {})
	if int(after_teacher.get("xp", 0)) != 10:
		failures.append("Doctore teaching experience must scale with completed pupils, not inflate pupil XP.")
	if str(after_teacher.get("lastReport", {}).get("planId", "")) != "weapon_handling":
		failures.append("The Doctore's weekly lesson report did not persist its selected plan.")
	var formation_config: Dictionary = store.configure_doctore_lesson("itinerant", "formation", ["pupil-one", "pupil-two"])
	var morale_before := int(store.state.get("morale", 0))
	store.call("_advance_doctore_lesson", store.state["roster"])
	if not bool(formation_config.get("ok", false)) or int(store.state.get("morale", 0)) != mini(100, morale_before + 2):
		failures.append("Formation lessons must require a group and improve household morale once per weekly resolution.")
	var recovery_config: Dictionary = store.configure_doctore_lesson("itinerant", "recovery", ["pupil-two"])
	var hp_before := int(store.state["roster"][2].get("hp", 0))
	store.call("_advance_doctore_lesson", store.state["roster"])
	if not bool(recovery_config.get("ok", false)) or int(store.state["roster"][2].get("hp", 0)) != mini(int(store.state["roster"][2].get("maxHp", 1)), hp_before + 8):
		failures.append("Recovery lessons must restore up to eight HP to an assigned pupil.")
	var old_doctore := {"fighterId": "teacher", "level": 1, "xp": 0, "skillPoints": 0, "skills": {}}
	var normalized: Dictionary = progression.normalize(old_doctore, store.state["roster"])
	if str(normalized.get("teachingStyle", "")) != "itinerant" or not normalized.get("pupilIds", []) is Array:
		failures.append("A pre-P230 save must gain safe Doctore lesson defaults without losing its instructor.")
	var retired: Dictionary = {"id": "retired-teacher", "retired": true, "retirement": {"role": "instructor"}}
	if not progression.is_teacher_eligible(retired):
		failures.append("A retired veteran with the instructor role must remain eligible to teach.")
	var retired_without_role: Dictionary = {"id": "retired-other", "retired": true, "retirement": {"role": "medicus"}}
	if progression.is_teacher_eligible(retired_without_role):
		failures.append("A retired veteran with a different household role must not be appointed Doctore.")

	var specialization_state: Dictionary = progression.default_state()
	specialization_state["level"] = 2
	specialization_state["skillPoints"] = 6
	if bool(progression.unlock_status(specialization_state, "tacticalLessons").get("available", false)) or bool(progression.unlock_status(specialization_state, "schoolmaster").get("available", false)) or bool(progression.unlock_status(specialization_state, "inspiration").get("available", false)):
		failures.append("Combat, schoolmaster and inspiration specializations must require their teaching prerequisites.")
	for skill_id in ["drillmaster", "tacticalLessons", "patientTeacher", "schoolmaster", "conditioning", "inspiration"]:
		var purchase: Dictionary = progression.purchase_skill(specialization_state, skill_id)
		if not bool(purchase.get("ok", false)):
			failures.append("Doctore specialization purchase failed for %s." % skill_id)
		else:
			specialization_state = purchase.get("state", specialization_state)
	if int(specialization_state.get("skillPoints", -1)) != 0:
		failures.append("Each Doctore specialization rank must consume exactly one skill point.")
	if str(progression.skill_state(specialization_state, "patientTeacher").get("state", "")) != "points":
		failures.append("An unlocked specialization without points must be shown as unavailable until the next Doctore level.")
	var doctrine_effects: Dictionary = progression.effects(specialization_state, "murmillo", "murmillo")
	if int(doctrine_effects.get("experience", 0)) != 4 or int(doctrine_effects.get("recovery", 0)) != 2 or int(doctrine_effects.get("precisionEvery", 0)) != 3 or int(doctrine_effects.get("morale", 0)) != 1 or int(doctrine_effects.get("techniqueDamage", 0)) != 1:
		failures.append("Purchased Doctore doctrines did not produce the expected bounded teaching, care and combat effects.")
	var foreign_effects: Dictionary = progression.effects(specialization_state, "murmillo", "retiarius")
	if int(foreign_effects.get("experience", 0)) != 2:
		failures.append("Schoolmaster XP must apply only to pupils who share the instructor's school.")
	var advanced_drillmaster := specialization_state.duplicate(true)
	advanced_drillmaster["skills"]["drillmaster"] = 3
	if int(progression.effects(advanced_drillmaster).get("precisionEvery", 0)) != 1:
		failures.append("Drillmaster rank III must award precision on every focused pupil drill.")
	var normalized_skills: Dictionary = progression.normalize({"skills": {"patientTeacher": 99, "tacticalLessons": -2}}).get("skills", {})
	if int(normalized_skills.get("patientTeacher", 0)) != 3 or int(normalized_skills.get("tacticalLessons", 0)) != 0 or normalized_skills.size() != 6:
		failures.append("Legacy or malformed Doctore skill ranks were not clamped to the six stable specializations.")

	store.state["doctore"]["skillPoints"] = 1
	var campaign_purchase: Dictionary = store.purchase_doctore_skill("patientTeacher")
	if not bool(campaign_purchase.get("ok", false)) or int(store.state.get("doctore", {}).get("skills", {}).get("patientTeacher", 0)) != 1:
		failures.append("CampaignStore did not persist a purchased Doctore specialization.")

	var baseline_week = _build_doctore_week_store(database, {})
	var skilled_week = _build_doctore_week_store(database, {
		"patientTeacher": 1, "schoolmaster": 1, "conditioning": 1, "inspiration": 1
	})
	baseline_week.advance_week(database)
	skilled_week.advance_week(database)
	var baseline_pupil: Dictionary = _fighter_from_store(baseline_week, "pupil")
	var skilled_pupil: Dictionary = _fighter_from_store(skilled_week, "pupil")
	if _total_fighter_experience(skilled_pupil) - _total_fighter_experience(baseline_pupil) != 28:
		failures.append("Patient Teacher and same-school Schoolmaster must add exactly four XP per pupil per day.")
	if int(skilled_pupil.get("hp", 0)) - int(baseline_pupil.get("hp", 0)) != 14:
		failures.append("Conditioning must add two HP per fed day to assigned pupils.")
	if int(skilled_week.state.get("morale", 0)) - int(baseline_week.state.get("morale", 0)) != 7:
		failures.append("Inspiration must add one household morale per fed day, once per day.")
	var baseline_outsider: Dictionary = _fighter_from_store(baseline_week, "outsider")
	var skilled_outsider: Dictionary = _fighter_from_store(skilled_week, "outsider")
	if _total_fighter_experience(skilled_outsider) != _total_fighter_experience(baseline_outsider) or int(skilled_outsider.get("hp", 0)) != int(baseline_outsider.get("hp", 0)):
		failures.append("Doctore daily bonuses must not leak to fighters outside the assigned pupil roster.")

	var unfed_base = _build_doctore_week_store(database, {}, 0)
	var unfed_skilled = _build_doctore_week_store(database, {"conditioning": 1, "inspiration": 1}, 0)
	unfed_base.advance_week(database)
	unfed_skilled.advance_week(database)
	var unfed_base_pupil: Dictionary = _fighter_from_store(unfed_base, "pupil")
	var unfed_skilled_pupil: Dictionary = _fighter_from_store(unfed_skilled, "pupil")
	if int(unfed_skilled_pupil.get("hp", 0)) != int(unfed_base_pupil.get("hp", 0)) or int(unfed_skilled.state.get("morale", 0)) != int(unfed_base.state.get("morale", 0)):
		failures.append("Conditioning and Inspiration must not grant fed-day bonuses when the household cannot provision food.")

	var drill_store = _build_doctore_week_store(database, {"drillmaster": 1})
	for drill_index in range(1, 4):
		var drill_result: Dictionary = drill_store.record_weekly_drill("pupil")
		var expected_precision := drill_index == 3
		if not bool(drill_result.get("ok", false)) or bool(drill_result.get("precisionBonus", false)) != expected_precision:
			failures.append("Drillmaster rank I precision cadence or weekly drill action %d was incorrect." % drill_index)
	var over_limit: Dictionary = drill_store.record_weekly_drill("pupil")
	if bool(over_limit.get("ok", true)) or int(over_limit.get("remaining", -1)) != 0:
		failures.append("Drillmaster must not bypass the established three-focused-drills-per-week cap.")
	var save_path := "user://doctore_progression_native_test.json"
	var backup_path := "user://doctore_progression_native_test.backup.json"
	store.save_path = save_path
	store.backup_path = backup_path
	if not store.save_campaign():
		failures.append("Doctore lesson assignments could not be saved.")
	var reloaded = STORE_SCRIPT.new()
	reloaded.save_path = save_path
	reloaded.backup_path = backup_path
	if not reloaded.load_campaign():
		failures.append("Doctore lesson assignments could not be reloaded.")
	else:
		var saved: Dictionary = reloaded.state.get("doctore", {})
		if str(saved.get("fighterId", "")) != "teacher" or str(saved.get("lessonPlanId", "")) != "recovery" or saved.get("pupilIds", []) != ["pupil-two"]:
			failures.append("The instructor, lesson plan and selected pupils did not survive save/load.")
	for path in [save_path, backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	store.queue_free()
	reloaded.queue_free()
	baseline_week.queue_free()
	skilled_week.queue_free()
	unfed_base.queue_free()
	unfed_skilled.queue_free()
	drill_store.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("DOCTORE PROGRESSION PASSED: instructor identity, teaching style, pupil capacity, weekly plans, bounded effects, teaching XP and save compatibility.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _build_doctore_week_store(database, skills: Dictionary, starting_food: int = 1000):
	var weekly_store = STORE_SCRIPT.new()
	weekly_store.state = weekly_store.create_new_campaign(database)
	weekly_store.state["roster"] = [
		{"id": "teacher", "name": "Veteran Doctore", "classId": "murmillo", "hp": 50, "maxHp": 50},
		{"id": "pupil", "name": "Assigned Pupil", "classId": "murmillo", "hp": 1, "maxHp": 300, "xp": 0, "level": 1, "injured": 0},
		{"id": "outsider", "name": "Unassigned Pupil", "classId": "retiarius", "hp": 1, "maxHp": 300, "xp": 0, "level": 1, "injured": 0}
	]
	var doctore: Dictionary = PROGRESSION_SCRIPT.new().default_state()
	doctore["fighterId"] = "teacher"
	doctore["pupilIds"] = ["pupil"]
	doctore["skills"] = skills.duplicate(true)
	weekly_store.state["doctore"] = doctore
	weekly_store.state["food"] = starting_food
	weekly_store.state["morale"] = 50
	return weekly_store


func _fighter_from_store(weekly_store, fighter_id: String) -> Dictionary:
	for fighter in weekly_store.state.get("roster", []):
		if str(fighter.get("id", "")) == fighter_id:
			return fighter
	return {}


func _total_fighter_experience(fighter: Dictionary) -> int:
	var level := clampi(int(fighter.get("level", 1)), 1, 30)
	var total := maxi(0, int(fighter.get("xp", 0)))
	for previous_level in range(1, level):
		total += previous_level * 40
	return total

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
