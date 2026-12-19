extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const BEAST_RULES = preload("res://scripts/beast_combat_rules.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Game database failed to load: %s" % str(database.load_errors))
		return

	var stages: Array = database.beasts.get("stages", [])
	if stages.size() != 3:
		failures.append("The native beast catalogue did not load all three legacy profiles.")
	else:
		var expected_ids := ["syrian-wolf", "numidian-lion", "old-lion"]
		var expected_names := ["Syrian Wolf", "Numidian Lion", "The Old Lion"]
		var expected_hp := [28, 36, 46]
		var expected_strength := [6, 7, 8]
		var expected_defense := [1, 2, 2]
		for index in range(3):
			var stage: Dictionary = stages[index]
			if str(stage.get("id", "")) != expected_ids[index] or str(stage.get("name", "")) != expected_names[index]:
				failures.append("Beast catalogue stage %d changed its stable ID/name/order." % index)
			if int(stage.get("hp", 0)) != expected_hp[index] or int(stage.get("strength", 0)) != expected_strength[index] or int(stage.get("defense", -1)) != expected_defense[index]:
				failures.append("Beast catalogue stage %d changed its legacy baseline stats." % index)

	var wolf: Dictionary = BEAST_RULES.normalize_profile(stages[0] if stages.size() > 0 else {})
	if wolf.is_empty() or not BEAST_RULES.is_beast_actor(wolf):
		failures.append("Beast profile did not normalize into an explicit classless beast actor.")
	else:
		for forbidden_key in ["classId", "weaponType", "weaponDamage", "gear", "proficiencies"]:
			if wolf.has(forbidden_key):
				failures.append("Beast actor incorrectly inherited gladiator identity/equipment: %s." % forbidden_key)
		if str(wolf.get("actorKind", "")) != "beast" or not bool(wolf.get("beast", false)):
			failures.append("Beast actor kind/legacy target marker was not preserved.")

	var scaled_wolf: Dictionary = BEAST_RULES.scale_profile(stages[0] if stages.size() > 0 else {}, 1.25, 1.5)
	if int(scaled_wolf.get("hp", 0)) != 35 or int(scaled_wolf.get("maxHp", 0)) != 35 or int(scaled_wolf.get("strength", 0)) != 9 or int(scaled_wolf.get("defense", -1)) != 1:
		failures.append("Regional scaling must affect beast HP/strength and leave defence unchanged.")

	var wolf_movement: Dictionary = BEAST_RULES.movement_profile(wolf)
	var wolf_attack: Dictionary = BEAST_RULES.attack_profile(wolf)
	if wolf_movement.get("style", "") != "pursuit" or not is_equal_approx(float(wolf_movement.get("speed", 0.0)), 82.0) or not is_equal_approx(float(wolf_movement.get("preferredRange", 0.0)), 30.0) or not is_equal_approx(float(wolf_movement.get("attackReach", 0.0)), 40.0):
		failures.append("Syrian Wolf movement profile must preserve its fast pursuit and short engagement range.")
	if wolf_attack.get("style", "") != "pounce" or not is_equal_approx(float(wolf_attack.get("interval", 0.0)), 0.94) or not is_equal_approx(float(wolf_attack.get("windup", 0.0)), 0.16) or not is_equal_approx(float(wolf_attack.get("recovery", 0.0)), 0.28):
		failures.append("Syrian Wolf attack cadence must preserve its quick pounce timing.")
	var lion: Dictionary = BEAST_RULES.normalize_profile(stages[1] if stages.size() > 1 else {})
	var old_lion: Dictionary = BEAST_RULES.normalize_profile(stages[2] if stages.size() > 2 else {})
	var lion_movement: Dictionary = BEAST_RULES.movement_profile(lion)
	var old_lion_movement: Dictionary = BEAST_RULES.movement_profile(old_lion)
	var lion_attack: Dictionary = BEAST_RULES.attack_profile(lion)
	var old_lion_attack: Dictionary = BEAST_RULES.attack_profile(old_lion)
	if not (float(wolf_movement.get("speed", 0.0)) > float(lion_movement.get("speed", 0.0)) and float(lion_movement.get("speed", 0.0)) > float(old_lion_movement.get("speed", 0.0))):
		failures.append("Beast movement must differentiate the wolf's pursuit, lion's stalk and old lion's heavy approach.")
	if not (float(wolf_attack.get("interval", 0.0)) < float(lion_attack.get("interval", 0.0)) and float(lion_attack.get("interval", 0.0)) < float(old_lion_attack.get("interval", 0.0))):
		failures.append("Beast attack intervals must distinguish quick, medium and heavy attack cadence.")
	if not is_equal_approx(BEAST_RULES.movement_step_distance(wolf, 0.1), 8.2) or not is_equal_approx(BEAST_RULES.movement_step_distance(wolf, 0.3), 16.4) or not is_equal_approx(BEAST_RULES.movement_step_distance(wolf, -0.1), 0.0):
		failures.append("Beast movement distance must be deterministic and respect the simulator's 0.20-second step cap.")
	if not BEAST_RULES.can_attack(wolf, 40.0, 0.0) or BEAST_RULES.can_attack(wolf, 40.1, 0.0) or BEAST_RULES.can_attack(wolf, 20.0, 0.01) or BEAST_RULES.can_attack({"id": "human", "actorKind": "gladiator"}, 20.0, 0.0):
		failures.append("Beast attacks must require an in-reach target, a ready cadence and a valid beast actor.")
	if not wolf.is_empty() and BEAST_RULES.scale_profile(stages[0], 1.25, 1.5).get("movement", {}) != wolf.get("movement", {}):
		failures.append("Regional HP/strength scaling must not alter the beast movement identity or cadence.")

	var malformed_speed: Dictionary = stages[0].duplicate(true)
	malformed_speed["movement"]["speed"] = -1.0
	var malformed_reach: Dictionary = stages[0].duplicate(true)
	malformed_reach["movement"]["preferredRange"] = 52.0
	malformed_reach["movement"]["attackReach"] = 40.0
	var malformed_cadence: Dictionary = stages[0].duplicate(true)
	malformed_cadence["attack"]["interval"] = 0.0
	if not BEAST_RULES.normalize_profile(malformed_speed).is_empty() or not BEAST_RULES.normalize_profile(malformed_reach).is_empty() or not BEAST_RULES.normalize_profile(malformed_cadence).is_empty():
		failures.append("Invalid movement speeds, unreachable preferred ranges and zero attack intervals must be rejected.")
	if BEAST_RULES.movement_step_distance(malformed_speed, 0.1) != 0.0 or BEAST_RULES.can_attack(malformed_cadence, 20.0, 0.0):
		failures.append("Invalid beast profiles must never produce movement or attack readiness.")

	if not wolf.is_empty():
		if BEAST_RULES.incoming_damage(wolf, 5, false, 3.0) != 7:
			failures.append("Legacy beast armour-bypass damage did not preserve floor(defence × 0.65).")
		if BEAST_RULES.incoming_damage(wolf, 5, true, 3.0, 2, 6.0) != 3:
			failures.append("Legacy beast guard base value, guard bonus and endurance contribution changed.")
		if BEAST_RULES.incoming_damage(wolf, 30, false, 3.0) != 1:
			failures.append("Beast damage must retain its minimum-one rule.")
		if BEAST_RULES.apply_weather_slip_damage(7, true) != 3 or BEAST_RULES.apply_weather_slip_damage(7, false) != 7:
			failures.append("Beast weather slip did not halve damage with floor rounding.")

	var hunter := database.make_fighter("bestiarius", "Beast Rule Hunter", "beast-rule-hunter", 4)
	hunter["beastClassBonus"] = int(database.school_info("bestiarius").get("beastBonus", 0))
	hunter["skillBonuses"] = {"beastDamage": 2}
	var ordinary := database.make_fighter("murmillo", "Human Opponent", "beast-rule-human", 4)
	if BEAST_RULES.target_damage_bonus(hunter, wolf) != 5 or BEAST_RULES.target_damage_bonus(hunter, ordinary) != 0:
		failures.append("Bestiarius passive/Beast Lore bonuses must apply only against beast targets.")
	if BEAST_RULES.bestiarius_technique_bonus(hunter, wolf, 0) != 7 or BEAST_RULES.bestiarius_technique_bonus(hunter, ordinary, 0) != 3 or BEAST_RULES.bestiarius_technique_bonus(hunter, wolf, 3) != 10:
		failures.append("Beast-Slayer Lunge bonus did not preserve its target and mastery scaling.")

	var store = STORE_SCRIPT.new()
	root.add_child(store)
	var mud: Dictionary = database.world.get("weather", {}).get("mud", {})
	var wind: Dictionary = database.world.get("weather", {}).get("wind", {})
	var mud_mods: Dictionary = store.combat_weather_modifiers(wolf, mud)
	var wind_mods: Dictionary = store.combat_weather_modifiers(wolf, wind)
	if not is_equal_approx(float(mud_mods.get("slip", -1.0)), 0.12) or not is_equal_approx(float(mud_mods.get("evasion", -1.0)), 0.0):
		failures.append("Beast weather must use the dedicated mud beast row, not general/weight rows.")
	if not is_equal_approx(float(wind_mods.get("slip", -1.0)), 0.0) or not is_equal_approx(float(wind_mods.get("evasion", -1.0)), 0.0):
		failures.append("A missing beast weather row must not inherit generic wind penalties.")

	var guarded_fighter := {
		"id": "guarded-test-fighter", "hp": 50, "maxHp": 50, "defense": 5,
		"endurance": 6, "stamina": 80.0, "phase": "guard",
		"skillBonuses": {"guardBonus": 2}
	}
	var guarded_hit: Dictionary = BEAST_RULES.resolve_beast_attack(wolf, guarded_fighter, 3.9, 1.0, 1.0, 0.0)
	if not bool(guarded_hit.get("ok", false)) or int(guarded_hit.get("damage", 0)) != 2 or not bool(guarded_hit.get("guarded", false)):
		failures.append("Native beast attack must preserve the stochastic armour-bypass and guarded-endurance damage equation.")
	var exposed_fighter := guarded_fighter.duplicate(true)
	exposed_fighter["phase"] = "approach"
	var exposed_hit: Dictionary = BEAST_RULES.resolve_beast_attack(wolf, exposed_fighter, 3.9, 1.0, 1.0, 0.0)
	if int(exposed_hit.get("damage", 0)) != 6:
		failures.append("Unblocked beast attacks must apply the fractional defence roll to armor mitigation.")
	var evading_fighter := exposed_fighter.duplicate(true)
	evading_fighter["weatherEvasion"] = 0.2
	var evaded_hit: Dictionary = BEAST_RULES.resolve_beast_attack(wolf, evading_fighter, 3.9, 0.1, 1.0, 0.0)
	if not bool(evaded_hit.get("evaded", false)) or int(evaded_hit.get("damage", -1)) != 0:
		failures.append("A successful weather evasion must prevent beast attack damage.")
	var slipped_hit: Dictionary = BEAST_RULES.resolve_beast_attack(wolf, exposed_fighter, 3.9, 1.0, 0.1, 0.12)
	if not bool(slipped_hit.get("slipped", false)) or int(slipped_hit.get("damage", 0)) != 3:
		failures.append("Beast weather slip must halve damage with floor rounding.")

	var simulator = COMBAT_SCRIPT.new()
	var generic_attempt: Dictionary = simulator.start_bout(ordinary, wolf, 44127)
	if bool(generic_attempt.get("ok", false)) or str(generic_attempt.get("reason", "")) != "beast-rules-primitive-only":
		failures.append("Generic gladiator combat silently accepted a beast without a dedicated beast encounter controller.")
	var champion := database.make_fighter("bestiarius", "Arena Hunter", "beast-controller-hunter", 4)
	champion["hp"] = 100
	champion["maxHp"] = 100
	champion["strength"] = 18
	champion["technique"] = 12
	champion["agility"] = 8
	champion["defense"] = 8
	champion["endurance"] = 8
	champion["vitality"] = 8
	champion["weaponType"] = "spear"
	champion["weaponDamage"] = 5
	champion["beastClassBonus"] = int(database.school_info("bestiarius").get("beastBonus", 0))
	champion["skillBonuses"] = {"beastDamage": 2}
	var first_simulator = COMBAT_SCRIPT.new()
	var second_simulator = COMBAT_SCRIPT.new()
	var first_encounter: Dictionary = first_simulator.start_beast_encounter(champion, stages[0], 774411, {"slip": 0.12})
	var second_encounter: Dictionary = second_simulator.start_beast_encounter(champion, stages[0], 774411, {"slip": 0.12})
	if not bool(first_encounter.get("ok", false)) or not bool(second_encounter.get("ok", false)):
		failures.append("Dedicated single-beast encounter controller did not accept a valid Bestiarius matchup.")
	else:
		if str(first_simulator.battle.get("formatId", "")) != "beast_encounter" or first_simulator.battle.get("players", []).size() != 1 or first_simulator.battle.get("enemies", []).size() != 1:
			failures.append("Beast encounter must remain a single fighter against one classless beast.")
		for frame in range(80):
			first_simulator.step(0.05)
			second_simulator.step(0.05)
		var first_player: Dictionary = first_simulator.battle.get("players", [{}])[0]
		var second_player: Dictionary = second_simulator.battle.get("players", [{}])[0]
		var first_beast: Dictionary = first_simulator.battle.get("enemies", [{}])[0]
		var second_beast: Dictionary = second_simulator.battle.get("enemies", [{}])[0]
		if int(first_player.get("hp", -1)) != int(second_player.get("hp", -2)) or int(first_beast.get("hp", -1)) != int(second_beast.get("hp", -2)) or not is_equal_approx(float(first_beast.get("x", -1.0)), float(second_beast.get("x", -2.0))):
			failures.append("Seeded single-beast encounters must produce identical health and movement after equal simulation steps.")
		var encounter_steps := 0
		while first_simulator.is_active() and encounter_steps < 6000:
			first_simulator.step(0.05)
			encounter_steps += 1
		if first_simulator.is_active() or str(first_simulator.battle.get("outcome", "ongoing")) not in ["players_win", "enemies_win", "draw"]:
			failures.append("Single-beast encounter did not reach a bounded terminal outcome.")
		var encounter_events: Array = first_simulator.battle.get("events", [])
		var saw_telegraph := false
		for encounter_event in encounter_events:
			if str(encounter_event.get("kind", "")) == "beast-telegraph":
				saw_telegraph = true
				break
		if not saw_telegraph:
			failures.append("The beast controller must emit an observable attack telegraph before resolving an attack.")
	var invalid_controller_fighter := champion.duplicate(true)
	invalid_controller_fighter["injured"] = 1
	var invalid_encounter: Dictionary = second_simulator.start_beast_encounter(invalid_controller_fighter, stages[0], 774411)
	if bool(invalid_encounter.get("ok", false)) or str(invalid_encounter.get("reason", "")) != "fighter-unavailable":
		failures.append("Single-beast encounters must reject unavailable/injured fighters without starting combat.")

	store.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("BEAST_COMBAT_RULES_NATIVE_PASSED data=true identity=true scaling=true damage=true guard=true weather=true bestiarius=true movement=true cadence=true singleBeastController=true genericCombatGate=true")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
