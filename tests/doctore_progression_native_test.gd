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
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("DOCTORE PROGRESSION PASSED: instructor identity, teaching style, pupil capacity, weekly plans, bounded effects, teaching XP and save compatibility.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
