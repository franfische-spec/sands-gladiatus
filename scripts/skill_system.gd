extends RefCounted
class_name SkillSystem

const COMBAT_PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")

func find_node(nodes: Array, skill_id: String) -> Dictionary:
	for node in nodes:
		if node is Dictionary and str(node.get("id", "")) == skill_id:
			return node
	return {}

func unlock_status(fighter: Dictionary, catalog: Dictionary, skill_id: String) -> Dictionary:
	var school_id := str(fighter.get("classId", ""))
	var schools: Dictionary = catalog.get("schools", {})
	if not schools.has(school_id):
		return {"available": false, "reason": "fighter", "missing": []}
	var tree: Array = catalog.get("classSkillTrees", {}).get(school_id, [])
	var skill := find_node(tree, skill_id)
	if skill.is_empty():
		return {"available": false, "reason": "unknown", "missing": []}
	var required_level := maxi(1, int(skill.get("requiredLevel", 1)))
	var level := maxi(1, int(fighter.get("level", 1)))
	if level < required_level:
		return {"available": false, "reason": "level", "requiredLevel": required_level, "missing": []}
	var learned: Array = fighter.get("skills", [])
	var learned_paths: Array[String] = []
	for entry in tree:
		var path_id := str(entry.get("path", ""))
		if not path_id.is_empty() and learned.has(str(entry.get("id", ""))) and not learned_paths.has(path_id):
			learned_paths.append(path_id)
	var selected_path := ""
	var saved_path := str(fighter.get("schoolPath", ""))
	for entry in tree:
		if str(entry.get("path", "")) == saved_path and not saved_path.is_empty():
			selected_path = saved_path
			break
	if selected_path.is_empty() and learned_paths.size() == 1:
		selected_path = learned_paths[0]
	var node_path := str(skill.get("path", ""))
	if not node_path.is_empty() and not selected_path.is_empty() and node_path != selected_path:
		var path_name := node_path
		for entry in tree:
			if str(entry.get("path", "")) == selected_path:
				path_name = str(entry.get("pathName", selected_path))
				break
		return {"available": false, "reason": "path", "selectedPath": selected_path, "selectedPathName": path_name, "missing": []}
	var missing: Array = []
	for requirement in skill.get("requiresSkills", []):
		if not learned.has(str(requirement.get("id", ""))):
			missing.append(requirement)
	if not missing.is_empty():
		return {"available": false, "reason": "prerequisite", "missing": missing}
	return {"available": true, "reason": "", "selectedPath": selected_path, "missing": []}

func learn_class_skill(fighter: Dictionary, catalog: Dictionary, skill_id: String) -> Dictionary:
	var nodes: Array = catalog.get("classSkillTrees", {}).get(str(fighter.get("classId", "")), [])
	var skill := find_node(nodes, skill_id)
	if skill.is_empty():
		return {"ok": false, "reason": "unknown"}
	var learned: Array = fighter.get("skills", [])
	if learned.has(skill_id):
		return {"ok": false, "reason": "learned"}
	var unlock := unlock_status(fighter, catalog, skill_id)
	if not bool(unlock.get("available", false)):
		return {"ok": false, "reason": str(unlock.get("reason", "locked")), "unlock": unlock}
	var points := maxi(0, int(fighter.get("skillPoints", 0)))
	if points < 1:
		return {"ok": false, "reason": "points"}
	learned = learned.duplicate()
	learned.append(skill_id)
	fighter["skills"] = learned
	if not str(skill.get("path", "")).is_empty() and str(fighter.get("schoolPath", "")).is_empty():
		fighter["schoolPath"] = str(skill.get("path", ""))
	fighter["skillPoints"] = points - 1
	return {"ok": true, "reason": "", "skill": skill}

func available_foreign_schools(fighter: Dictionary, catalog: Dictionary, mastered_schools: Array = []) -> Array[String]:
	var available: Array[String] = []
	var native_school := str(fighter.get("classId", ""))
	var taught_value: Variant = fighter.get("taughtSchools", [])
	var taught: Array = taught_value if taught_value is Array else []
	var schools: Dictionary = catalog.get("schools", {})
	for school_value in mastered_schools:
		var school_id := str(school_value)
		if school_id != native_school and schools.has(school_id) and not available.has(school_id):
			available.append(school_id)
	for school_value in taught:
		var school_id := str(school_value)
		if school_id != native_school and schools.has(school_id) and not available.has(school_id):
			available.append(school_id)
	available.sort()
	return available


func foreign_discipline_options(fighter: Dictionary, catalog: Dictionary, mastered_schools: Array = []) -> Array[Dictionary]:
	var options: Array[Dictionary] = []
	var schools: Dictionary = catalog.get("schools", {})
	var trees: Dictionary = catalog.get("classSkillTrees", {})
	var taught_value: Variant = fighter.get("taughtSchools", [])
	var taught: Array = taught_value if taught_value is Array else []
	for school_id in available_foreign_schools(fighter, catalog, mastered_schools):
		var school: Dictionary = schools.get(school_id, {})
		for skill_value in trees.get(school_id, []):
			if not skill_value is Dictionary:
				continue
			var skill: Dictionary = skill_value
			options.append({
				"schoolId": school_id,
				"schoolName": str(school.get("name", school_id)),
				"techniqueName": str(school.get("technique", "Foreign technique")),
				"passiveSkillId": str(skill.get("id", "")),
				"passiveName": str(skill.get("name", skill.get("id", "Passive"))),
				"description": str(skill.get("description", "")),
				"source": "MENTOR-TAUGHT" if taught.has(school_id) and not mastered_schools.has(school_id) else "HOUSE MASTERY",
			})
	return options


func cross_school_discipline(fighter: Dictionary, catalog: Dictionary, mastered_schools: Array = []) -> Dictionary:
	var loadout_value: Variant = fighter.get("crossSchool", {})
	if not loadout_value is Dictionary or loadout_value.is_empty():
		return {}
	var loadout: Dictionary = loadout_value
	var school_id := str(loadout.get("schoolId", ""))
	var passive_id := str(loadout.get("passiveSkillId", ""))
	if school_id == str(fighter.get("classId", "")) or not available_foreign_schools(fighter, catalog, mastered_schools).has(school_id):
		return {}
	var school: Dictionary = catalog.get("schools", {}).get(school_id, {})
	var skill := find_node(catalog.get("classSkillTrees", {}).get(school_id, []), passive_id)
	if school.is_empty() or skill.is_empty():
		return {}
	return {
		"schoolId": school_id,
		"schoolName": str(school.get("name", school_id)),
		"techniqueName": str(school.get("technique", "Foreign technique")),
		"passiveSkillId": passive_id,
		"skill": skill
	}


func equip_cross_school(fighter: Dictionary, catalog: Dictionary, mastered_schools: Array, school_id: String, passive_skill_id: String) -> Dictionary:
	if school_id == str(fighter.get("classId", "")):
		return {"ok": false, "reason": "native-school"}
	if not available_foreign_schools(fighter, catalog, mastered_schools).has(school_id):
		return {"ok": false, "reason": "school-locked"}
	var skill := find_node(catalog.get("classSkillTrees", {}).get(school_id, []), passive_skill_id)
	if skill.is_empty():
		return {"ok": false, "reason": "unknown-passive"}
	var current: Dictionary = fighter.get("crossSchool", {}) if fighter.get("crossSchool", {}) is Dictionary else {}
	if str(current.get("schoolId", "")) == school_id and str(current.get("passiveSkillId", "")) == passive_skill_id:
		return {"ok": false, "reason": "already-equipped"}
	if maxi(0, int(fighter.get("skillPoints", 0))) < 1:
		return {"ok": false, "reason": "points"}
	fighter["skillPoints"] = int(fighter.get("skillPoints", 0)) - 1
	fighter["crossSchool"] = {"schoolId": school_id, "passiveSkillId": passive_skill_id}
	return {"ok": true, "skill": skill, "schoolId": school_id, "remainingPoints": int(fighter["skillPoints"])}


func clear_cross_school(fighter: Dictionary) -> Dictionary:
	var current: Variant = fighter.get("crossSchool", {})
	if not current is Dictionary or current.is_empty():
		return {"ok": false, "reason": "not-equipped"}
	var previous: Dictionary = current.duplicate(true)
	fighter["crossSchool"] = {}
	return {"ok": true, "previous": previous, "remainingPoints": int(fighter.get("skillPoints", 0))}


func calculate_bonuses(fighter: Dictionary, catalog: Dictionary, mastered_schools: Array = []) -> Dictionary:
	var proficiency = COMBAT_PROFICIENCY_SCRIPT.new()
	var proficiencies: Dictionary = proficiency.normalize(fighter.get("proficiencies", {}))
	var mastery_category := proficiency.skill_mastery_category(fighter, catalog)
	var mastery_rank := proficiency.mastery_rank(proficiencies, mastery_category)
	var mastery_scale := 1.0 + float(mastery_rank) * 0.1
	var result: Dictionary = {}
	var nodes: Array = catalog.get("classSkillTrees", {}).get(str(fighter.get("classId", "")), [])
	var learned_value: Variant = fighter.get("skills", [])
	var learned: Array = learned_value if learned_value is Array else []
	# Match legacy semantics: floor each learned node's effect before adding it,
	# rather than flooring a combined total after multiple fractional effects.
	for node in nodes:
		if not node is Dictionary or not learned.has(str(node.get("id", ""))):
			continue
		var bonus: Dictionary = node.get("bonus", {})
		for key in bonus:
			result[key] = int(result.get(key, 0)) + int(floor(float(bonus[key]) * mastery_scale))
	var borrowed := cross_school_discipline(fighter, catalog, mastered_schools)
	if not borrowed.is_empty():
		var borrowed_bonus: Dictionary = borrowed.get("skill", {}).get("bonus", {})
		for key in borrowed_bonus:
			result[key] = int(result.get(key, 0)) + int(floor(float(borrowed_bonus[key]) * mastery_scale))
	result["weaponMasteryCategory"] = mastery_category
	result["weaponMasteryRank"] = mastery_rank
	result["weaponMasteryScale"] = mastery_scale
	result["weaponMasteryDamage"] = proficiency.damage_mastery_bonus(fighter, catalog)
	return result

func node_state(fighter: Dictionary, catalog: Dictionary, skill_id: String) -> Dictionary:
	var nodes: Array = catalog.get("classSkillTrees", {}).get(str(fighter.get("classId", "")), [])
	var skill := find_node(nodes, skill_id)
	if skill.is_empty():
		return {"state": "unknown", "reason": "unknown"}
	if fighter.get("skills", []).has(skill_id):
		return {"state": "learned", "reason": ""}
	var unlock := unlock_status(fighter, catalog, skill_id)
	if not bool(unlock.get("available", false)):
		return {"state": "locked", "reason": str(unlock.get("reason", "locked"))}
	if int(fighter.get("skillPoints", 0)) < 1:
		return {"state": "points", "reason": "points"}
	return {"state": "available", "reason": ""}
