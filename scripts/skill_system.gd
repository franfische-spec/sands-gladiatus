extends RefCounted
class_name SkillSystem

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

func calculate_bonuses(fighter: Dictionary, catalog: Dictionary) -> Dictionary:
	var result := {}
	var nodes: Array = catalog.get("classSkillTrees", {}).get(str(fighter.get("classId", "")), [])
	var learned: Array = fighter.get("skills", [])
	for node in nodes:
		if not learned.has(str(node.get("id", ""))):
			continue
		var bonus: Dictionary = node.get("bonus", {})
		for key in bonus:
			result[key] = int(result.get(key, 0)) + int(bonus[key])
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
