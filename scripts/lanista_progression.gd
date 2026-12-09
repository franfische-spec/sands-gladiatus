extends RefCounted
class_name LanistaProgression

const MAX_LEVEL := 20

const SKILLS := [
	{
		"id": "mindControl", "name": "Arena Command", "branch": "command",
		"branchName": "COMMAND", "maxRank": 1, "requiredLevel": 1,
		"requiresSkills": [], "effect": "Unlock direct orders during live combat."
	},
	{
		"id": "tactician", "name": "Arena Tactician", "branch": "command",
		"branchName": "COMMAND", "maxRank": 3, "requiredLevel": 1,
		"requiresSkills": [{"id": "mindControl", "rank": 1}],
		"effect": "+1 weapon damage per rank."
	},
	{
		"id": "fieldcraft", "name": "Field Commander", "branch": "command",
		"branchName": "COMMAND", "maxRank": 3, "requiredLevel": 2,
		"requiresSkills": [{"id": "mindControl", "rank": 1}],
		"effect": "+1 defense per rank."
	},
	{
		"id": "fieldMedic", "name": "Field Medic", "branch": "command",
		"branchName": "COMMAND", "maxRank": 3, "requiredLevel": 2,
		"requiresSkills": [{"id": "fieldcraft", "rank": 1}],
		"effect": "+2 daily recovery per rank."
	},
	{
		"id": "patronage", "name": "Patron Network", "branch": "influence",
		"branchName": "INFLUENCE", "maxRank": 3, "requiredLevel": 2,
		"requiresSkills": [], "effect": "+5% bout purse per rank."
	},
	{
		"id": "oratory", "name": "Voice of the Crowd", "branch": "influence",
		"branchName": "INFLUENCE", "maxRank": 3, "requiredLevel": 3,
		"requiresSkills": [{"id": "patronage", "rank": 1}],
		"effect": "+5% house renown from bouts per rank."
	},
	{
		"id": "quartermaster", "name": "Clever Quartermaster", "branch": "household",
		"branchName": "HOUSEHOLD", "maxRank": 3, "requiredLevel": 1,
		"requiresSkills": [], "effect": "Market and equipment goods cost 5% less per rank."
	},
	{
		"id": "stewardship", "name": "House Steward", "branch": "household",
		"branchName": "HOUSEHOLD", "maxRank": 2, "requiredLevel": 3,
		"requiresSkills": [{"id": "quartermaster", "rank": 1}],
		"choiceGroup": "householdTrainingPolicy",
		"effect": "Reduce daily grain upkeep by 1 per fighter per rank. Mutually exclusive with Yard Prefect."
	},
	{
		"id": "yardPrefect", "name": "Yard Prefect", "branch": "household",
		"branchName": "HOUSEHOLD", "maxRank": 2, "requiredLevel": 4,
		"requiresSkills": [{"id": "quartermaster", "rank": 1}],
		"choiceGroup": "householdTrainingPolicy",
		"effect": "Reduce specialist-training sessions by 1 per rank (minimum 4), at +1 food per trainee completing a supervised facility drill per week per rank. Mutually exclusive with House Steward."
	}
]

const BRANCHES := [
	{"id": "command", "name": "COMMAND", "description": "Direct orders, battlefield preparation and medical readiness."},
	{"id": "household", "name": "HOUSEHOLD", "description": "Choose lean provisioning or faster supervised training; these household policies are mutually exclusive."},
	{"id": "influence", "name": "INFLUENCE", "description": "Patronage, public standing and the house's reputation in the arena."}
]

func default_state() -> Dictionary:
	return {"level": 1, "xp": 0, "skillPoints": 1, "skills": {}}

func normalize(raw: Variant) -> Dictionary:
	var state: Dictionary = raw.duplicate(true) if raw is Dictionary else {}
	var level := clampi(int(state.get("level", 1)), 1, MAX_LEVEL)
	var xp := maxi(0, int(state.get("xp", 0)))
	var skill_points := maxi(0, int(state.get("skillPoints", 0)))
	while level < MAX_LEVEL and xp >= experience_to_next_level(level):
		xp -= experience_to_next_level(level)
		level += 1
		skill_points += 1
	if level >= MAX_LEVEL:
		xp = mini(xp, experience_to_next_level(level) - 1)
	state["level"] = level
	state["xp"] = xp
	state["skillPoints"] = skill_points
	var raw_ranks: Variant = state.get("skills", {})
	var ranks: Dictionary = raw_ranks.duplicate(true) if raw_ranks is Dictionary else {}
	for skill in SKILLS:
		var skill_id := str(skill.get("id", ""))
		ranks[skill_id] = clampi(int(ranks.get(skill_id, 0)), 0, int(skill.get("maxRank", 1)))
	# Preserve the earlier established policy if a save ever contains conflicting
	# ranks. House Steward predates Yard Prefect and therefore keeps legacy saves.
	var selected_choice_groups: Dictionary = {}
	for skill in SKILLS:
		var choice_group := str(skill.get("choiceGroup", ""))
		var skill_id := str(skill.get("id", ""))
		if choice_group.is_empty() or int(ranks.get(skill_id, 0)) <= 0:
			continue
		if selected_choice_groups.has(choice_group):
			ranks[skill_id] = 0
		else:
			selected_choice_groups[choice_group] = skill_id
	state["skills"] = ranks
	return state

func experience_to_next_level(level: int) -> int:
	var safe_level := clampi(level, 1, MAX_LEVEL)
	return 100 + (safe_level - 1) * 50

func award_experience(lanista: Dictionary, amount: int) -> Dictionary:
	var normalized := normalize(lanista)
	var gained := maxi(0, amount)
	var level := int(normalized.get("level", 1))
	var xp := int(normalized.get("xp", 0)) + gained
	var points_gained := 0
	while level < MAX_LEVEL and xp >= experience_to_next_level(level):
		xp -= experience_to_next_level(level)
		level += 1
		points_gained += 1
	normalized["level"] = level
	normalized["xp"] = xp if level < MAX_LEVEL else mini(xp, experience_to_next_level(level) - 1)
	normalized["skillPoints"] = int(normalized.get("skillPoints", 0)) + points_gained
	lanista.clear()
	lanista.merge(normalized, true)
	return {"ok": true, "gained": gained, "levelsGained": points_gained, "level": level, "skillPoints": int(normalized["skillPoints"]), "xp": int(normalized["xp"]), "nextLevelXp": experience_to_next_level(level)}

func find_skill(skill_id: String) -> Dictionary:
	for skill in SKILLS:
		if str(skill.get("id", "")) == skill_id:
			return skill
	return {}

func rank(lanista: Dictionary, skill_id: String) -> int:
	var normalized := normalize(lanista)
	return int(normalized.get("skills", {}).get(skill_id, 0))

func unlock_status(lanista: Dictionary, skill_id: String) -> Dictionary:
	var skill := find_skill(skill_id)
	if skill.is_empty():
		return {"available": false, "reason": "unknown", "missing": []}
	var normalized := normalize(lanista)
	var level := int(normalized.get("level", 1))
	var ranks: Dictionary = normalized.get("skills", {})
	var current_rank := int(ranks.get(skill_id, 0))
	if current_rank >= int(skill.get("maxRank", 1)):
		return {"available": false, "reason": "max-rank", "missing": [], "rank": current_rank}
	var choice_group := str(skill.get("choiceGroup", ""))
	if not choice_group.is_empty():
		for other_skill in SKILLS:
			var other_id := str(other_skill.get("id", ""))
			if other_id == skill_id or str(other_skill.get("choiceGroup", "")) != choice_group:
				continue
			if int(ranks.get(other_id, 0)) > 0:
				return {
					"available": false,
					"reason": "exclusive-choice",
					"chosenSkillId": other_id,
					"chosenSkillName": str(other_skill.get("name", other_id)),
					"missing": [],
					"rank": current_rank
				}
	var required_level := int(skill.get("requiredLevel", 1))
	if level < required_level:
		return {"available": false, "reason": "level", "requiredLevel": required_level, "missing": [], "rank": current_rank}
	var missing: Array = []
	for requirement in skill.get("requiresSkills", []):
		var required_id := str(requirement.get("id", ""))
		var required_rank := int(requirement.get("rank", 1))
		if int(ranks.get(required_id, 0)) < required_rank:
			missing.append({"id": required_id, "rank": required_rank})
	if not missing.is_empty():
		return {"available": false, "reason": "prerequisite", "missing": missing, "rank": current_rank}
	return {"available": true, "reason": "", "missing": [], "rank": current_rank}

func skill_state(lanista: Dictionary, skill_id: String) -> Dictionary:
	var skill := find_skill(skill_id)
	if skill.is_empty():
		return {"state": "unknown", "reason": "unknown"}
	var normalized := normalize(lanista)
	var current_rank := rank(normalized, skill_id)
	var unlock := unlock_status(normalized, skill_id)
	if str(unlock.get("reason", "")) == "max-rank":
		return {"state": "maxed", "reason": "max-rank", "rank": current_rank}
	if not bool(unlock.get("available", false)):
		return {"state": "locked", "reason": str(unlock.get("reason", "locked")), "rank": current_rank, "unlock": unlock}
	if int(normalized.get("skillPoints", 0)) < 1:
		return {"state": "points", "reason": "points", "rank": current_rank}
	return {"state": "available", "reason": "", "rank": current_rank}

func purchase_skill(lanista: Dictionary, skill_id: String) -> Dictionary:
	var skill := find_skill(skill_id)
	if skill.is_empty():
		return {"ok": false, "reason": "unknown-skill"}
	var normalized := normalize(lanista)
	var unlock := unlock_status(normalized, skill_id)
	if not bool(unlock.get("available", false)):
		return {"ok": false, "reason": str(unlock.get("reason", "locked")), "unlock": unlock}
	if int(normalized.get("skillPoints", 0)) < 1:
		return {"ok": false, "reason": "points"}
	var ranks: Dictionary = normalized.get("skills", {})
	var next_rank := int(ranks.get(skill_id, 0)) + 1
	ranks[skill_id] = next_rank
	normalized["skills"] = ranks
	normalized["skillPoints"] = int(normalized.get("skillPoints", 0)) - 1
	lanista.clear()
	lanista.merge(normalized, true)
	return {"ok": true, "skill": skill, "rank": next_rank, "remainingPoints": int(normalized["skillPoints"])}

func effects(lanista: Dictionary) -> Dictionary:
	var ranks: Dictionary = normalize(lanista).get("skills", {})
	var patronage := clampi(int(ranks.get("patronage", 0)), 0, 3)
	var oratory := clampi(int(ranks.get("oratory", 0)), 0, 3)
	var quartermaster := clampi(int(ranks.get("quartermaster", 0)), 0, 3)
	var yard_prefect := clampi(int(ranks.get("yardPrefect", 0)), 0, 2)
	return {
		"manualControl": int(ranks.get("mindControl", 0)) > 0,
		"damageBonus": clampi(int(ranks.get("tactician", 0)), 0, 3),
		"defenseBonus": clampi(int(ranks.get("fieldcraft", 0)), 0, 3),
		"dailyRecovery": clampi(int(ranks.get("fieldMedic", 0)), 0, 3) * 2,
		"marketDiscount": float(quartermaster) * 0.05,
		"grainReduction": clampi(int(ranks.get("stewardship", 0)), 0, 2),
		"trainingSessionReduction": yard_prefect,
		"trainingFoodUpkeep": yard_prefect,
		"boutRewardMultiplier": 1.0 + float(patronage) * 0.05,
		"renownMultiplier": 1.0 + float(oratory) * 0.05
	}
