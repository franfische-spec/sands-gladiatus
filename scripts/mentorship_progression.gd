extends RefCounted
class_name MentorshipProgression

const MAX_TRAINING_DAYS := 5000
const MAX_RECORDS_PER_FIGHTER := 8
const MILESTONES := [7, 14, 21]
const VALID_SCHOOLS := [
	"murmillo", "retiarius", "thraex", "secutor", "dimachaerus", "hoplomachus",
	"provocator", "bestiarius", "laquearius", "scissor", "samurai", "norse_raider",
	"sagittarius", "ballistarius", "pugilist", "spartan"
]

func is_teacher_eligible(teacher: Dictionary) -> bool:
	return not teacher.is_empty() and not bool(teacher.get("fallen", false)) and not bool(teacher.get("freed", false)) and not bool(teacher.get("executed", false))


func is_pupil_eligible(pupil: Dictionary) -> bool:
	return not pupil.is_empty() and not bool(pupil.get("fallen", false)) and not bool(pupil.get("freed", false)) and not bool(pupil.get("executed", false)) and not bool(pupil.get("retired", false))


func normalize(raw: Variant, current_day: int = 1) -> Dictionary:
	if not raw is Dictionary:
		return {}
	var teacher_id := str(raw.get("teacherId", "")).strip_edges().substr(0, 80)
	var school_id := str(raw.get("schoolId", "")).strip_edges()
	if teacher_id.is_empty() or school_id not in VALID_SCHOOLS:
		return {}
	var day := maxi(1, current_day)
	var started_day := clampi(int(raw.get("startedDay", day)), 1, day)
	var last_day := clampi(int(raw.get("lastDay", started_day)), started_day, day)
	var training_days := clampi(int(raw.get("trainingDays", 0)), 0, MAX_TRAINING_DAYS)
	var milestones: Array[int] = []
	for milestone in MILESTONES:
		if training_days >= milestone:
			milestones.append(milestone)
	var completed_day_value: Variant = raw.get("completedDay", null)
	var completed_day: Variant = null
	if completed_day_value is int or completed_day_value is float:
		completed_day = clampi(int(completed_day_value), started_day, day)
	var transfer_day_value: Variant = raw.get("transferDay", null)
	var transfer_day: Variant = null
	if transfer_day_value is int or transfer_day_value is float:
		transfer_day = clampi(int(transfer_day_value), started_day, day)
	return {
		"teacherId": teacher_id,
		"teacherName": str(raw.get("teacherName", "Unknown instructor")).strip_edges().substr(0, 80),
		"schoolId": school_id,
		"trainingDays": training_days,
		"startedDay": started_day,
		"lastDay": last_day,
		"milestones": milestones,
		"completedDay": completed_day,
		"knowledgeTransferred": bool(raw.get("knowledgeTransferred", false)),
		"transferDay": transfer_day
	}

func advance(
	raw: Variant,
	teacher: Dictionary,
	pupil: Dictionary,
	current_day: int,
	mastered_schools: Array,
	taught_schools: Array = []
) -> Dictionary:
	var teacher_id := str(teacher.get("id", "")).strip_edges()
	var pupil_id := str(pupil.get("id", "")).strip_edges()
	var school_id := str(teacher.get("classId", "")).strip_edges()
	if teacher_id.is_empty() or pupil_id.is_empty() or teacher_id == pupil_id or school_id not in VALID_SCHOOLS:
		return {"ok": false, "reason": "invalid-pair"}
	if bool(teacher.get("fallen", false)) or bool(teacher.get("freed", false)) or bool(teacher.get("executed", false)):
		return {"ok": false, "reason": "teacher-ineligible"}
	if bool(pupil.get("fallen", false)) or bool(pupil.get("freed", false)) or bool(pupil.get("executed", false)) or bool(pupil.get("retired", false)) or int(pupil.get("hp", 1)) <= 0:
		return {"ok": false, "reason": "pupil-ineligible"}
	var day := maxi(1, current_day)
	var current := normalize(raw, day)
	if current.is_empty() or str(current.get("teacherId", "")) != teacher_id or str(current.get("schoolId", "")) != school_id:
		current = {
			"teacherId": teacher_id,
			"teacherName": str(teacher.get("name", "Unknown instructor")).substr(0, 80),
			"schoolId": school_id,
			"trainingDays": 0,
			"startedDay": day,
			"lastDay": day - 1,
			"milestones": [],
			"completedDay": null,
			"knowledgeTransferred": false,
			"transferDay": null
		}
	# A save/retry on the same campaign day must not create a second lesson or bond milestone.
	if day <= int(current.get("lastDay", 0)):
		return {"ok": true, "mentorship": current, "bondDue": false, "milestonesReached": [], "transferGranted": false, "sameSchoolCompleted": false, "alreadyProcessed": true}
	var previous_days := int(current.get("trainingDays", 0))
	var training_days := mini(MAX_TRAINING_DAYS, previous_days + 1)
	var reached: Array[int] = []
	var previous_milestones: Array = current.get("milestones", [])
	for milestone in MILESTONES:
		if previous_days < milestone and training_days >= milestone and not previous_milestones.has(milestone):
			reached.append(milestone)
	var same_school := str(pupil.get("classId", "")) == school_id
	var already_knows_school := taught_schools.has(school_id)
	var teacher_mastered := maxi(1, int(teacher.get("level", 1))) >= 10 and mastered_schools.has(school_id)
	var transfer_granted := not bool(current.get("knowledgeTransferred", false)) and not already_knows_school and not same_school and training_days >= 21 and teacher_mastered
	var knowledge_transferred := bool(current.get("knowledgeTransferred", false)) or already_knows_school or transfer_granted
	var was_completed := current.get("completedDay", null) != null
	var same_school_completed := same_school and training_days >= 21 and not was_completed
	var completed := same_school and training_days >= 21 or knowledge_transferred
	var completed_day: Variant = current.get("completedDay", null)
	if completed and completed_day == null:
		completed_day = day
	var transfer_day: Variant = current.get("transferDay", null)
	if transfer_granted and transfer_day == null:
		transfer_day = day
	var mentorship := {
		"teacherId": teacher_id,
		"teacherName": str(teacher.get("name", current.get("teacherName", "Unknown instructor"))).substr(0, 80),
		"schoolId": school_id,
		"trainingDays": training_days,
		"startedDay": int(current.get("startedDay", day)),
		"lastDay": day,
		"milestones": previous_milestones.duplicate(),
		"completedDay": completed_day,
		"knowledgeTransferred": knowledge_transferred,
		"transferDay": transfer_day
	}
	for milestone in reached:
		if not mentorship["milestones"].has(milestone):
			mentorship["milestones"].append(milestone)
	return {
		"ok": true,
		"mentorship": mentorship,
		"bondDue": training_days > 0 and training_days % 7 == 0,
		"milestonesReached": reached,
		"transferGranted": transfer_granted,
		"sameSchoolCompleted": same_school_completed,
		"teacherMastered": teacher_mastered,
		"completed": completed,
		"alreadyProcessed": false
	}
