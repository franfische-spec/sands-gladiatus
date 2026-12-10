extends RefCounted
class_name DoctoreProgression

const MAX_LEVEL := 20
const TEACHING_STYLES := [
	{"id": "itinerant", "name": "Itinerant Master", "capacity_bonus": 1, "same_school_only": false, "same_school_bonus": 0,
		"description": "Teach a broader mix of schools. One additional pupil slot; no school restriction."},
	{"id": "schoolmaster", "name": "Schoolmaster", "capacity_bonus": 0, "same_school_only": true, "same_school_bonus": 1,
		"description": "Teach only pupils of your own school. Matching pupils gain one additional point from a stat lesson."}
]
const LESSON_PLANS := [
	{"id": "tempo", "name": "Tempo & Footwork", "description": "A week of measured movement and distance control. Eligible pupils gain +1 Agility.", "attribute": "agility", "minimum_pupils": 1},
	{"id": "guard", "name": "Guard & Measure", "description": "A week of defensive line, shield recovery and controlled parries. Eligible pupils gain +1 Defence.", "attribute": "defense", "minimum_pupils": 1},
	{"id": "weapon_handling", "name": "Arms & Weapon Handling", "description": "A week of grip, transitions and safe weapon recovery. Eligible pupils gain +1 Technique.", "attribute": "technique", "minimum_pupils": 1},
	{"id": "formation", "name": "Formation Drill", "description": "A coordinated group lesson. Requires at least two pupils and restores +2 household morale.", "effect": "formation", "minimum_pupils": 2},
	{"id": "recovery", "name": "Recovery & Conditioning", "description": "Low-impact instruction restores up to 8 HP and advances injury recovery by one day.", "effect": "recovery", "minimum_pupils": 1}
]
const SKILLS := [
	{"id": "patientTeacher", "name": "Patient Teacher", "branch": "teaching", "maxRank": 3, "requiredLevel": 1, "requiresSkills": [],
		"description": "+2 daily training XP per rank for every assigned pupil."},
	{"id": "drillmaster", "name": "Drillmaster", "branch": "teaching", "maxRank": 3, "requiredLevel": 1, "requiresSkills": [],
		"description": "Focused drills grant +1 Technique precision: once every 3 drills at rank I, every 2 at rank II, and every drill at rank III."},
	{"id": "conditioning", "name": "Conditioning", "branch": "care", "maxRank": 3, "requiredLevel": 1, "requiresSkills": [],
		"description": "+2 daily HP recovery per rank for assigned pupils on fed days."},
	{"id": "tacticalLessons", "name": "Tactical Lessons", "branch": "combat", "maxRank": 3, "requiredLevel": 2, "requiresSkills": [{"id": "drillmaster", "rank": 1}],
		"description": "+1 technique damage per rank for assigned pupils in combat."},
	{"id": "schoolmaster", "name": "Schoolmaster's Doctrine", "branch": "teaching", "maxRank": 3, "requiredLevel": 2, "requiresSkills": [{"id": "patientTeacher", "rank": 1}],
		"description": "+2 additional daily training XP per rank for pupils who share the Doctore's school."},
	{"id": "inspiration", "name": "Inspiration", "branch": "care", "maxRank": 3, "requiredLevel": 2, "requiresSkills": [{"id": "conditioning", "rank": 1}],
		"description": "+1 household morale per rank on each fed day while at least one pupil is assigned."}
]

func default_state() -> Dictionary:
	return {"fighterId": null, "level": 1, "xp": 0, "skillPoints": 0, "skills": {},
		"teachingStyle": "itinerant", "lessonPlanId": "tempo", "pupilIds": [], "lastReport": {}}

func style(style_id: String) -> Dictionary:
	for entry in TEACHING_STYLES:
		if str(entry.get("id", "")) == style_id:
			return entry.duplicate(true)
	return {}

func lesson_plan(plan_id: String) -> Dictionary:
	for entry in LESSON_PLANS:
		if str(entry.get("id", "")) == plan_id:
			return entry.duplicate(true)
	return {}

func find_skill(skill_id: String) -> Dictionary:
	for entry in SKILLS:
		if str(entry.get("id", "")) == skill_id:
			return entry.duplicate(true)
	return {}

func rank(raw: Dictionary, skill_id: String) -> int:
	var raw_skills: Variant = raw.get("skills", {})
	var skills: Dictionary = raw_skills if raw_skills is Dictionary else {}
	var skill := find_skill(skill_id)
	return clampi(int(skills.get(skill_id, 0)), 0, int(skill.get("maxRank", 0)))

func pupil_capacity(raw: Dictionary) -> int:
	var level := clampi(int(raw.get("level", 1)), 1, MAX_LEVEL)
	var base := mini(5, 2 + int(floor(float(level - 1) / 3.0)))
	var selected_style := style(str(raw.get("teachingStyle", "itinerant")))
	if selected_style.is_empty():
		selected_style = style("itinerant")
	return clampi(base + int(selected_style.get("capacity_bonus", 0)), 1, 6)

func is_teacher_eligible(fighter: Dictionary) -> bool:
	if fighter.is_empty() or bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
		return false
	if bool(fighter.get("retired", false)):
		var retirement_value: Variant = fighter.get("retirement", {})
		var retirement: Dictionary = retirement_value if retirement_value is Dictionary else {}
		return str(retirement.get("role", "")) == "instructor"
	return true

func is_pupil_eligible(fighter: Dictionary) -> bool:
	return not fighter.is_empty() and not bool(fighter.get("fallen", false)) and not bool(fighter.get("freed", false)) and not bool(fighter.get("executed", false)) and not bool(fighter.get("retired", false))

func _fighter_by_id(roster: Array, fighter_id: String) -> Dictionary:
	for fighter_value in roster:
		if fighter_value is Dictionary and str(fighter_value.get("id", "")) == fighter_id:
			return fighter_value
	return {}

func normalize(raw: Variant, roster: Array = []) -> Dictionary:
	var state: Dictionary = raw.duplicate(true) if raw is Dictionary else default_state()
	state["fighterId"] = str(state.get("fighterId", "")).strip_edges()
	if str(state["fighterId"]).is_empty():
		state["fighterId"] = null
	var level := clampi(int(state.get("level", 1)), 1, MAX_LEVEL)
	var xp := maxi(0, int(state.get("xp", 0)))
	var points := maxi(0, int(state.get("skillPoints", 0)))
	while level < MAX_LEVEL:
		var threshold := 80 + (level - 1) * 40
		if xp < threshold:
			break
		xp -= threshold
		level += 1
		points += 1
	if level >= MAX_LEVEL:
		xp = mini(xp, 80 + (level - 1) * 40 - 1)
	state["level"] = level
	state["xp"] = xp
	state["skillPoints"] = points
	var raw_skills: Variant = state.get("skills", {})
	var skills: Dictionary = {}
	if raw_skills is Dictionary:
		for skill in SKILLS:
			var skill_id := str(skill.get("id", ""))
			skills[skill_id] = clampi(int(raw_skills.get(skill_id, 0)), 0, int(skill.get("maxRank", 1)))
	state["skills"] = skills
	var style_id := str(state.get("teachingStyle", "itinerant"))
	if style(style_id).is_empty():
		style_id = "itinerant"
	state["teachingStyle"] = style_id
	var plan_id := str(state.get("lessonPlanId", "tempo"))
	if lesson_plan(plan_id).is_empty():
		plan_id = "tempo"
	state["lessonPlanId"] = plan_id
	var teacher := _fighter_by_id(roster, str(state.get("fighterId", "")))
	if teacher.is_empty() or not is_teacher_eligible(teacher):
		state["fighterId"] = null
		teacher = {}
	var valid_pupils: Array[String] = []
	var seen: Dictionary = {}
	var raw_pupils: Variant = state.get("pupilIds", [])
	if raw_pupils is Array and not teacher.is_empty():
		var selected_style := style(style_id)
		for pupil_value in raw_pupils:
			var pupil_id := str(pupil_value).strip_edges()
			if pupil_id.is_empty() or seen.has(pupil_id) or pupil_id == str(state.get("fighterId", "")):
				continue
			var pupil := _fighter_by_id(roster, pupil_id)
			if not is_pupil_eligible(pupil):
				continue
			if bool(selected_style.get("same_school_only", false)) and str(pupil.get("classId", "")) != str(teacher.get("classId", "")):
				continue
			seen[pupil_id] = true
			valid_pupils.append(pupil_id)
			if valid_pupils.size() >= pupil_capacity(state):
				break
	var plan := lesson_plan(plan_id)
	if valid_pupils.size() < int(plan.get("minimum_pupils", 1)):
		valid_pupils.clear()
	state["pupilIds"] = valid_pupils
	var report_value: Variant = state.get("lastReport", {})
	state["lastReport"] = report_value.duplicate(true) if report_value is Dictionary else {}
	return state

func configure(raw: Variant, roster: Array, style_id: String, plan_id: String, pupil_ids: Array) -> Dictionary:
	var state := normalize(raw, roster)
	if str(state.get("fighterId", "")).is_empty():
		return {"ok": false, "reason": "no-doctore"}
	var selected_style := style(style_id)
	if selected_style.is_empty():
		return {"ok": false, "reason": "unknown-style"}
	var selected_plan := lesson_plan(plan_id)
	if selected_plan.is_empty():
		return {"ok": false, "reason": "unknown-plan"}
	state["teachingStyle"] = style_id
	state["lessonPlanId"] = plan_id
	var teacher := _fighter_by_id(roster, str(state.get("fighterId", "")))
	var selected_pupils: Array[String] = []
	var seen: Dictionary = {}
	for pupil_value in pupil_ids:
		var pupil_id := str(pupil_value).strip_edges()
		if pupil_id.is_empty() or seen.has(pupil_id) or pupil_id == str(state.get("fighterId", "")):
			continue
		var pupil := _fighter_by_id(roster, pupil_id)
		if not is_pupil_eligible(pupil):
			return {"ok": false, "reason": "pupil-ineligible", "fighterId": pupil_id}
		if bool(selected_style.get("same_school_only", false)) and str(pupil.get("classId", "")) != str(teacher.get("classId", "")):
			return {"ok": false, "reason": "school-mismatch", "fighterId": pupil_id}
		seen[pupil_id] = true
		selected_pupils.append(pupil_id)
	if selected_pupils.size() > pupil_capacity(state):
		return {"ok": false, "reason": "capacity", "capacity": pupil_capacity(state)}
	var minimum_pupils := int(selected_plan.get("minimum_pupils", 1))
	if selected_pupils.size() < minimum_pupils:
		return {"ok": false, "reason": "minimum-pupils", "minimum": minimum_pupils}
	state["pupilIds"] = selected_pupils
	return {"ok": true, "state": state, "capacity": pupil_capacity(state), "pupilCount": selected_pupils.size()}


func unlock_status(raw: Dictionary, skill_id: String) -> Dictionary:
	var skill := find_skill(skill_id)
	if skill.is_empty():
		return {"available": false, "reason": "unknown-skill", "missing": []}
	var current_rank := rank(raw, skill_id)
	if current_rank >= int(skill.get("maxRank", 1)):
		return {"available": false, "reason": "max-rank", "missing": [], "rank": current_rank}
	var level := clampi(int(raw.get("level", 1)), 1, MAX_LEVEL)
	var required_level := int(skill.get("requiredLevel", 1))
	if level < required_level:
		return {"available": false, "reason": "level", "requiredLevel": required_level, "missing": [], "rank": current_rank}
	var missing: Array = []
	for requirement in skill.get("requiresSkills", []):
		var required_id := str(requirement.get("id", ""))
		var required_rank := int(requirement.get("rank", 1))
		if rank(raw, required_id) < required_rank:
			missing.append({"id": required_id, "rank": required_rank})
	if not missing.is_empty():
		return {"available": false, "reason": "prerequisite", "missing": missing, "rank": current_rank}
	return {"available": true, "reason": "", "missing": [], "rank": current_rank}

func skill_state(raw: Dictionary, skill_id: String) -> Dictionary:
	var skill := find_skill(skill_id)
	if skill.is_empty():
		return {"state": "unknown", "reason": "unknown-skill"}
	var unlock := unlock_status(raw, skill_id)
	if str(unlock.get("reason", "")) == "max-rank":
		return {"state": "maxed", "reason": "max-rank", "rank": rank(raw, skill_id)}
	if not bool(unlock.get("available", false)):
		return {"state": "locked", "reason": str(unlock.get("reason", "locked")), "rank": rank(raw, skill_id), "unlock": unlock}
	if maxi(0, int(raw.get("skillPoints", 0))) < 1:
		return {"state": "points", "reason": "points", "rank": rank(raw, skill_id)}
	return {"state": "available", "reason": "", "rank": rank(raw, skill_id)}

func purchase_skill(raw: Dictionary, skill_id: String) -> Dictionary:
	var state := raw.duplicate(true)
	var unlock := unlock_status(state, skill_id)
	if not bool(unlock.get("available", false)):
		return {"ok": false, "reason": str(unlock.get("reason", "locked")), "unlock": unlock}
	var points := maxi(0, int(state.get("skillPoints", 0)))
	if points < 1:
		return {"ok": false, "reason": "points"}
	var skills_value: Variant = state.get("skills", {})
	var skills: Dictionary = skills_value.duplicate(true) if skills_value is Dictionary else {}
	var next_rank := rank(state, skill_id) + 1
	skills[skill_id] = next_rank
	state["skills"] = skills
	state["skillPoints"] = points - 1
	return {"ok": true, "state": state, "skill": find_skill(skill_id), "rank": next_rank, "remainingPoints": int(state["skillPoints"])}

func effects(raw: Dictionary, teacher_class_id: String = "", pupil_class_id: String = "") -> Dictionary:
	var patient_teacher := rank(raw, "patientTeacher")
	var drillmaster := rank(raw, "drillmaster")
	var conditioning := rank(raw, "conditioning")
	var tactical_lessons := rank(raw, "tacticalLessons")
	var schoolmaster := rank(raw, "schoolmaster")
	var inspiration := rank(raw, "inspiration")
	var same_school := not teacher_class_id.is_empty() and teacher_class_id == pupil_class_id
	var precision_every := 0
	if drillmaster == 1:
		precision_every = 3
	elif drillmaster == 2:
		precision_every = 2
	elif drillmaster >= 3:
		precision_every = 1
	return {
		"experience": patient_teacher * 2 + (schoolmaster * 2 if same_school else 0),
		"recovery": conditioning * 2,
		"precisionEvery": precision_every,
		"morale": inspiration,
		"techniqueDamage": tactical_lessons
	}

func same_school_bonus(raw: Dictionary, teacher: Dictionary, pupil: Dictionary) -> int:
	var selected_style := style(str(raw.get("teachingStyle", "itinerant")))
	if selected_style.is_empty() or not bool(selected_style.get("same_school_bonus", 0)):
		return 0
	return int(selected_style.get("same_school_bonus", 0)) if str(teacher.get("classId", "")) == str(pupil.get("classId", "")) else 0


func award_weekly_experience(raw: Dictionary, pupil_count: int) -> Dictionary:
	var state: Dictionary = raw.duplicate(true)
	var level := clampi(int(state.get("level", 1)), 1, MAX_LEVEL)
	var xp := maxi(0, int(state.get("xp", 0)))
	var points := maxi(0, int(state.get("skillPoints", 0)))
	var gained := clampi(pupil_count, 0, 6) * 5
	xp += gained
	var points_gained := 0
	while level < MAX_LEVEL:
		var threshold := 80 + (level - 1) * 40
		if xp < threshold:
			break
		xp -= threshold
		level += 1
		points_gained += 1
	state["level"] = level
	state["xp"] = xp if level < MAX_LEVEL else mini(xp, 80 + (level - 1) * 40 - 1)
	state["skillPoints"] = points + points_gained
	return {"state": state, "gained": gained, "levelsGained": points_gained, "level": level, "skillPoints": int(state["skillPoints"])}
