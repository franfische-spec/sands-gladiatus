extends SceneTree

const LANISTA_SCRIPT = preload("res://scripts/lanista_progression.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const DB_SCRIPT = preload("res://scripts/game_database.gd")

func _initialize() -> void:
	var progression = LANISTA_SCRIPT.new()
	var failures: Array[String] = []
	var fresh: Dictionary = progression.default_state()
	if int(fresh.get("skillPoints", 0)) != 1 or int(fresh.get("level", 0)) != 1:
		failures.append("New Lanista state must start at level one with one doctrine point.")
	var normalized := progression.normalize({
		"level": 999,
		"xp": -12,
		"skillPoints": -4,
		"skills": {"mindControl": 9, "tactician": -3, "futureSkill": 2}
	})
	if int(normalized.get("level", 0)) != LANISTA_SCRIPT.MAX_LEVEL or int(normalized.get("xp", -1)) != 0 or int(normalized.get("skillPoints", -1)) != 0:
		failures.append("Lanista level, experience and unspent points must be normalized safely.")
	var ranks: Dictionary = normalized.get("skills", {})
	if int(ranks.get("mindControl", 0)) != 1 or int(ranks.get("tactician", -1)) != 0 or int(ranks.get("futureSkill", 0)) != 2:
		failures.append("Known skill ranks must be clamped without discarding unknown forward-compatible ranks.")
	var recovered_xp := progression.normalize({"level": 1, "xp": 100, "skillPoints": 0, "skills": {}})
	if int(recovered_xp.get("level", 0)) != 2 or int(recovered_xp.get("xp", -1)) != 0 or int(recovered_xp.get("skillPoints", 0)) != 1:
		failures.append("Saved XP that crosses a level threshold must be normalized into a level and doctrine point.")
	var state := progression.normalize({
		"level": 3,
		"xp": 0,
		"skillPoints": 20,
		"skills": {"mindControl": 1, "patronage": 1, "quartermaster": 1}
	})
	var field_medic_before: Dictionary = progression.unlock_status(state, "fieldMedic")
	if bool(field_medic_before.get("available", true)) or str(field_medic_before.get("reason", "")) != "prerequisite":
		failures.append("Field Medic must require Field Commander rank one.")
	var tactician := progression.purchase_skill(state, "tactician")
	var fieldcraft := progression.purchase_skill(state, "fieldcraft")
	var field_medic := progression.purchase_skill(state, "fieldMedic")
	var oratory := progression.purchase_skill(state, "oratory")
	var stewardship := progression.purchase_skill(state, "stewardship")
	if not bool(tactician.get("ok", false)) or not bool(fieldcraft.get("ok", false)) or not bool(field_medic.get("ok", false)) or not bool(oratory.get("ok", false)) or not bool(stewardship.get("ok", false)):
		failures.append("Unlocked command, influence and household disciplines must accept purchases.")
	var effects: Dictionary = progression.effects(state)
	if int(effects.get("damageBonus", 0)) != 1 or int(effects.get("defenseBonus", 0)) != 1 or int(effects.get("dailyRecovery", 0)) != 2:
		failures.append("Command ranks must produce the expected combat and recovery effects.")
	if not bool(effects.get("manualControl", false)) or not is_equal_approx(float(effects.get("boutRewardMultiplier", 0.0)), 1.05) or not is_equal_approx(float(effects.get("renownMultiplier", 0.0)), 1.05):
		failures.append("Arena command and influence ranks must expose their expected effects.")
	if not is_equal_approx(float(effects.get("marketDiscount", 0.0)), 0.05) or int(effects.get("grainReduction", 0)) != 1:
		failures.append("Household ranks must expose market and grain effects.")
	var yard_policy_state := progression.normalize({
		"level": 4, "skillPoints": 2, "skills": {"quartermaster": 1}
	})
	var yard_purchase: Dictionary = progression.purchase_skill(yard_policy_state, "yardPrefect")
	var steward_after_yard: Dictionary = progression.purchase_skill(yard_policy_state, "stewardship")
	var yard_effects: Dictionary = progression.effects(yard_policy_state)
	if not bool(yard_purchase.get("ok", false)) or bool(steward_after_yard.get("ok", true)) or str(steward_after_yard.get("reason", "")) != "exclusive-choice":
		failures.append("Yard Prefect and House Steward must be mutually exclusive household policies.")
	if int(yard_effects.get("trainingSessionReduction", 0)) != 1 or int(yard_effects.get("trainingFoodUpkeep", 0)) != 1 or int(yard_effects.get("grainReduction", 0)) != 0:
		failures.append("Yard Prefect must trade faster specialist training for additional weekly food upkeep.")
	var conflicting_legacy_state := progression.normalize({
		"level": 4, "skillPoints": 0, "skills": {"quartermaster": 1, "stewardship": 2, "yardPrefect": 1}
	})
	var conflict_ranks: Dictionary = conflicting_legacy_state.get("skills", {})
	if int(conflict_ranks.get("stewardship", 0)) != 2 or int(conflict_ranks.get("yardPrefect", -1)) != 0:
		failures.append("Save normalization must preserve the established House Steward choice if conflicting household policy ranks appear.")
	var rank_two_yard_state := progression.normalize({
		"level": 4, "skillPoints": 0, "skills": {"quartermaster": 1, "yardPrefect": 2}
	})
	var rank_two_effects: Dictionary = progression.effects(rank_two_yard_state)
	if int(rank_two_effects.get("trainingSessionReduction", 0)) != 2 or int(rank_two_effects.get("trainingFoodUpkeep", 0)) != 2:
		failures.append("Yard Prefect rank two must apply the capped second-rank training and upkeep effects.")
	var steward_policy_state := progression.normalize({
		"level": 4, "skillPoints": 2, "skills": {"quartermaster": 1}
	})
	var steward_purchase: Dictionary = progression.purchase_skill(steward_policy_state, "stewardship")
	var yard_after_steward: Dictionary = progression.purchase_skill(steward_policy_state, "yardPrefect")
	if not bool(steward_purchase.get("ok", false)) or bool(yard_after_steward.get("ok", true)) or str(yard_after_steward.get("reason", "")) != "exclusive-choice":
		failures.append("House Steward must also block the Yard Prefect path once selected.")
	var training_store = STORE_SCRIPT.new()
	var training_roster: Array = [{
		"id": "yard-trainee", "name": "Yard Trainee", "technique": 2,
		"hp": 100, "maxHp": 100, "bonds": []
	}]
	training_store.state = {
		"lanista": yard_policy_state,
		"ludusBuildings": {"palusLine": 1},
		"trainingAssignments": {"yard-trainee": {"stationId": "palusLine", "progress": 4, "fatigue": 0}},
		"food": 8, "eventLog": [], "roster": training_roster
	}
	var yard_assignment: Dictionary = training_store.get_training_assignment("yard-trainee")
	training_store._advance_facility_training(training_roster)
	var trained_fighter: Dictionary = training_roster[0]
	var trained_assignment: Dictionary = training_store.state.get("trainingAssignments", {}).get("yard-trainee", {})
	if int(yard_assignment.get("requiredSessions", 0)) != 5 or int(yard_assignment.get("progress", -1)) != 4 or int(trained_fighter.get("technique", 0)) != 3 or int(training_store.state.get("food", 0)) != 7 or int(trained_assignment.get("progress", -1)) != 0:
		failures.append("Yard Prefect must expose the shortened progress target, complete the facility cycle and charge one food per assigned trainee.")
	if training_store._training_sessions_required(3, 2) != 4 or training_store._training_sessions_required(1, 0) != 6:
		failures.append("Yard Prefect ranks must respect the four-session floor and preserve the legacy training pace without the doctrine.")
	training_store.state["food"] = 0
	training_store.state["trainingAssignments"] = {"yard-trainee": {"stationId": "palusLine", "progress": 4, "fatigue": 0}}
	training_roster[0]["technique"] = 2
	training_store._advance_facility_training(training_roster)
	var unpaid_assignment: Dictionary = training_store.state.get("trainingAssignments", {}).get("yard-trainee", {})
	if int(training_roster[0].get("technique", 0)) != 2 or int(unpaid_assignment.get("progress", -1)) != 4 or int(training_store.state.get("food", -1)) != 0:
		failures.append("Yard Prefect cannot run accelerated training when its additional food upkeep cannot be paid.")
	training_store.free()
	var no_points := progression.normalize({"level": 1, "skillPoints": 0, "skills": {}})
	var no_points_purchase: Dictionary = progression.purchase_skill(no_points, "mindControl")
	if bool(no_points_purchase.get("ok", true)) or str(no_points_purchase.get("reason", "")) != "points":
		failures.append("Lanista cannot purchase a discipline without an unspent point.")
	var unknown_purchase: Dictionary = progression.purchase_skill(state, "not-a-skill")
	if bool(unknown_purchase.get("ok", true)) or str(unknown_purchase.get("reason", "")) != "unknown-skill":
		failures.append("Unknown Lanista disciplines must be rejected.")
	var experience := progression.normalize({"level": 1, "xp": 90, "skillPoints": 0, "skills": {}})
	var first_level: Dictionary = progression.award_experience(experience, 10)
	if int(first_level.get("level", 0)) != 2 or int(first_level.get("levelsGained", 0)) != 1 or int(experience.get("skillPoints", 0)) != 1 or int(experience.get("xp", -1)) != 0:
		failures.append("Crossing the first XP threshold must grant one level and one doctrine point.")
	var multi_level: Dictionary = progression.award_experience(experience, 350)
	if int(multi_level.get("level", 0)) != 4 or int(multi_level.get("levelsGained", 0)) != 2 or int(experience.get("skillPoints", 0)) != 3:
		failures.append("A large XP award must resolve every earned level and doctrine point.")
	var store = STORE_SCRIPT.new()
	store.state = {"lanista": progression.default_state(), "eventLog": []}
	var store_purchase: Dictionary = store.purchase_lanista_skill("mindControl")
	if not bool(store_purchase.get("ok", false)) or int(store.state.get("lanista", {}).get("skills", {}).get("mindControl", 0)) != 1:
		failures.append("CampaignStore must persist successful Lanista doctrine purchases in campaign state.")
	var market_store = STORE_SCRIPT.new()
	market_store.state = {
		"denarii": 100, "food": 0, "marketStock": {"grain": 1}, "eventLog": [],
		"lanista": {"level": 1, "xp": 0, "skillPoints": 0, "skills": {"quartermaster": 1}}
	}
	var market_result: Dictionary = market_store.purchase_market_item("grain", {"marketItems": {"grain": {"cost": 100, "stock": 1, "name": "Grain"}}})
	if not bool(market_result.get("ok", false)) or int(market_result.get("cost", 0)) != 95:
		failures.append("Quartermaster rank one must reduce market goods cost by five percent.")
	var equipment_store = STORE_SCRIPT.new()
	equipment_store.state = {
		"denarii": 200, "eventLog": [], "upgrades": {"armory": 0},
		"lanista": {"level": 1, "xp": 0, "skillPoints": 0, "skills": {"quartermaster": 1}},
		"roster": [{"id": "test-fighter", "classId": "murmillo", "gear": {}}]
	}
	var database = DB_SCRIPT.new()
	root.add_child(database)
	database.catalog = {"equipment": {"test-gladius": {"cost": 100, "slot": "weapon", "classes": ["murmillo"], "name": "Test gladius"}}}
	var equipment_result: Dictionary = equipment_store.purchase_equipment("test-gladius", "test-fighter", database)
	if not bool(equipment_result.get("ok", false)) or int(equipment_result.get("cost", 0)) != 95:
		failures.append("Quartermaster rank one must reduce equipment cost by five percent.")
	database.queue_free()
	store.free()
	market_store.free()
	equipment_store.free()
	if failures.is_empty():
		print("LANISTA PROGRESSION PASSED: normalization, prerequisites, purchases, all three branches, effects and level rewards.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
