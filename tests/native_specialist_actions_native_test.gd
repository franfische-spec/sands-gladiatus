extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")

var failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _fail(message: String) -> void:
	push_error(message)
	quit(1)


func _run() -> void:
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not bool(database.get("is_ready")):
		_fail("Game database did not load for specialist action tests: %s" % str(database.get("load_errors")))
		return

	_check_catalog_identity(database)
	_check_manual_orders(database)
	_check_feint_damage_and_human_weakening(database)
	_check_signature_effects(database)
	_check_beast_weakening_route(database)

	database.queue_free()
	if failures.is_empty():
		print("NATIVE SPECIALIST ACTION TESTS PASSED: Retiarius/Laquearius feints, signatures, manual orders and human/beast weakening.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)


func _check_catalog_identity(database) -> void:
	var retiarius: Dictionary = database.make_fighter("retiarius", "Native Retiarius", "p257-retiarius", 1)
	var laquearius: Dictionary = database.make_fighter("laquearius", "Native Laquearius", "p257-laquearius", 1)
	if str(retiarius.get("schoolPassive", "")) != "Openings: feints deal +3 damage." or int(retiarius.get("feintBonus", 0)) != 3:
		failures.append("GameDatabase did not transfer the Retiarius passive and +3 feint bonus.")
	if str(laquearius.get("schoolPassive", "")) != "Snare craft: feints weaken opponents." or int(laquearius.get("feintBonus", 0)) != 2:
		failures.append("GameDatabase did not transfer the Laquearius passive and +2 feint bonus.")
	var retiarius_stats := [retiarius.get("strength"), retiarius.get("technique"), retiarius.get("defense"), retiarius.get("agility"), retiarius.get("maxHp")]
	var laquearius_stats := [laquearius.get("strength"), laquearius.get("technique"), laquearius.get("defense"), laquearius.get("agility"), laquearius.get("maxHp")]
	if retiarius_stats != [3, 7, 2, 7, 38] or laquearius_stats != [3, 7, 2, 7, 37]:
		failures.append("Specialist action port changed P255 level-1 raw class statistics.")


func _fighter_source(database, school: String, fighter_id: String, level: int = 1) -> Dictionary:
	var fighter: Dictionary = database.make_fighter(school, "P257 %s" % school.capitalize(), fighter_id, level)
	if school == "retiarius":
		fighter["weaponType"] = "spear"
		fighter["weaponDamage"] = 1
	else:
		fighter["weaponType"] = "melee"
		fighter["weaponDamage"] = 2
	fighter["activeWeaponType"] = str(fighter["weaponType"])
	fighter["activeWeaponDamage"] = int(fighter["weaponDamage"])
	fighter["stamina"] = 100.0
	fighter["skillBonuses"] = {}
	fighter["weatherEvasion"] = 0.0
	return fighter


func _defender_source(database, fighter_id: String) -> Dictionary:
	var defender: Dictionary = database.make_fighter("secutor", "P257 Defender", fighter_id, 1)
	defender["weaponType"] = "melee"
	defender["weaponDamage"] = 2
	defender["activeWeaponType"] = "melee"
	defender["activeWeaponDamage"] = 2
	defender["strength"] = 4
	defender["technique"] = 2
	defender["agility"] = 0
	defender["reflexes"] = 0
	defender["defense"] = 0
	defender["perception"] = 0
	defender["hp"] = 5000
	defender["maxHp"] = 5000
	defender["stamina"] = 100.0
	defender["skillBonuses"] = {}
	defender["weatherEvasion"] = 0.0
	return defender


func _run_human_action(database, school: String, action: String, level: int, seed_value: int) -> Dictionary:
	var simulator = COMBAT_SCRIPT.new()
	var attacker_source := _fighter_source(database, school, "p257-%s-attacker" % school, level)
	attacker_source["technique"] = 12
	attacker_source["perception"] = 12
	var defender_source := _defender_source(database, "p257-%s-defender" % school)
	simulator.start_bout(attacker_source, defender_source, seed_value)
	if simulator.battle.is_empty():
		return {}
	var attacker: Dictionary = simulator.battle["players"][0]
	var defender: Dictionary = simulator.battle["enemies"][0]
	attacker["stamina"] = 100.0
	attacker["cooldown"] = 0.0
	attacker["riposteTime"] = 0.0
	attacker["skillBonuses"] = {}
	defender["phase"] = "stagger"
	defender["phaseTime"] = 2.0
	defender["agility"] = 0
	defender["reflexes"] = 0
	defender["defense"] = 0
	defender["hp"] = 5000
	defender["maxHp"] = 5000
	defender["skillBonuses"] = {}
	simulator.rng.seed = seed_value + 77000
	var profile: Dictionary = simulator._weapon_profile(attacker)
	simulator._perform_attack(attacker, defender, profile, 45.0, false, false, action)
	var hit_event: Dictionary = _find_event(simulator.battle, "hit", str(attacker.get("id", "")))
	if hit_event.is_empty():
		return {}
	return {
		"simulator": simulator,
		"attacker": attacker,
		"defender": defender,
		"event": hit_event,
		"seed": seed_value
	}


func _find_event(battle: Dictionary, kind: String, source_id: String = "") -> Dictionary:
	for event_value in battle.get("events", []):
		if not (event_value is Dictionary):
			continue
		var event: Dictionary = event_value
		if str(event.get("kind", "")) == kind and (source_id.is_empty() or str(event.get("sourceId", "")) == source_id):
			return event
	return {}


func _check_manual_orders(database) -> void:
	var simulator = COMBAT_SCRIPT.new()
	var retiarius_source := _fighter_source(database, "retiarius", "p257-manual-retiarius", 1)
	var target_source := _defender_source(database, "p257-manual-target")
	simulator.start_bout(retiarius_source, target_source, 257001)
	if simulator.battle.is_empty():
		failures.append("Could not prepare a deterministic manual-order duel.")
		return
	var order_result: Dictionary = simulator.set_actor_order("p257-manual-retiarius", "feint")
	if not bool(order_result.get("ok", false)):
		failures.append("Retiarius manual feint order was rejected.")
	var actor: Dictionary = simulator.battle["players"][0]
	var target: Dictionary = simulator.battle["enemies"][0]
	var profile: Dictionary = simulator._weapon_profile(actor)
	if str(simulator._choose_specialist_action(actor, target, profile)) != "feint":
		failures.append("Manual feint did not select the native feint action.")

	var signature_simulator = COMBAT_SCRIPT.new()
	signature_simulator.start_bout(_fighter_source(database, "laquearius", "p257-manual-laquearius", 4), target_source, 257002)
	if signature_simulator.battle.is_empty():
		failures.append("Could not prepare the Laquearius signature-order duel.")
		return
	var signature_order: Dictionary = signature_simulator.set_actor_order("p257-manual-laquearius", "signature")
	if not bool(signature_order.get("ok", false)):
		failures.append("Laquearius manual signature order was rejected.")
	var signature_actor: Dictionary = signature_simulator.battle["players"][0]
	var signature_target: Dictionary = signature_simulator.battle["enemies"][0]
	var signature_profile: Dictionary = signature_simulator._weapon_profile(signature_actor)
	if str(signature_simulator._choose_specialist_action(signature_actor, signature_target, signature_profile)) != "technique":
		failures.append("Manual signature order did not select Noose and Draw.")
		return
	signature_target["phase"] = "stagger"
	signature_target["phaseTime"] = 2.0
	signature_target["agility"] = 0
	signature_target["reflexes"] = 0
	signature_target["defense"] = 0
	signature_simulator.rng.seed = 25700277
	signature_simulator._perform_attack(signature_actor, signature_target, signature_profile, 45.0, false, false, "technique")
	if not bool(signature_actor.get("signatureTechniqueUsed", false)):
		failures.append("Manual Noose and Draw attempt did not consume the one-use signature.")
	var consumed: Dictionary = signature_simulator.set_actor_order("p257-manual-laquearius", "technique")
	if bool(consumed.get("ok", true)) or str(consumed.get("reason", "")) != "signature-not-ready":
		failures.append("A consumed melee signature could be manually ordered a second time.")

	var non_specialist_simulator = COMBAT_SCRIPT.new()
	non_specialist_simulator.start_bout(_fighter_source(database, "secutor", "p257-manual-secutor"), target_source, 257003)
	if non_specialist_simulator.battle.is_empty():
		failures.append("Could not prepare the non-specialist manual-order control.")
	else:
		var rejected: Dictionary = non_specialist_simulator.set_actor_order("p257-manual-secutor", "feint")
		if bool(rejected.get("ok", true)) or str(rejected.get("reason", "")) != "specialist-action-unavailable":
			failures.append("A non-specialist unexpectedly accepted the native feint order.")


func _check_feint_damage_and_human_weakening(database) -> void:
	var strike_result: Dictionary = {}
	var feint_result: Dictionary = {}
	for seed_value in range(1, 128):
		strike_result = _run_human_action(database, "retiarius", "strike", 1, seed_value)
		feint_result = _run_human_action(database, "retiarius", "feint", 1, seed_value)
		if not strike_result.is_empty() and not feint_result.is_empty():
			break
	if strike_result.is_empty() or feint_result.is_empty():
		failures.append("Could not resolve a deterministic Retiarius strike/feint comparison.")
	else:
		var strike_damage := int(strike_result.event.get("damage", 0))
		var feint_damage := int(feint_result.event.get("damage", 0))
		if feint_damage < strike_damage + 2:
			failures.append("Retiarius +3 feint identity did not increase native hit damage over the same-seed strike.")
		if str(feint_result.event.get("attackAction", "")) != "feint":
			failures.append("Retiarius feint hit telemetry did not report attackAction=feint.")
		if int(feint_result.defender.get("enemyWeakening", 0)) != 0:
			failures.append("Retiarius feint incorrectly applied the Laquearius weakening passive.")

	var laquearius_feint: Dictionary = {}
	for seed_value in range(129, 256):
		laquearius_feint = _run_human_action(database, "laquearius", "feint", 1, seed_value)
		if not laquearius_feint.is_empty():
			break
	if laquearius_feint.is_empty():
		failures.append("Could not resolve a deterministic Laquearius feint.")
		return
	if int(laquearius_feint.defender.get("enemyWeakening", 0)) != 1 or int(laquearius_feint.event.get("weakenApplied", 0)) != 1:
		failures.append("Laquearius feint did not apply its native one-point baseline weaken.")

	var defender: Dictionary = laquearius_feint.defender
	var attacker: Dictionary = laquearius_feint.attacker
	attacker["phase"] = "stagger"
	attacker["phaseTime"] = 1.0
	defender["phase"] = "stagger"
	defender["phaseTime"] = 1.0
	laquearius_feint.simulator.rng.seed = 257100
	laquearius_feint.simulator._perform_attack(defender, attacker, laquearius_feint.simulator._weapon_profile(defender), 45.0)
	if int(defender.get("enemyWeakening", -1)) != 0:
		failures.append("Laquearius weakening was not consumed by the target's next human attack.")
	var followup := _find_event(laquearius_feint.simulator.battle, "hit", str(defender.get("id", "")))
	if followup.is_empty():
		followup = _find_event(laquearius_feint.simulator.battle, "evade", str(attacker.get("id", "")))
	if followup.is_empty() or int(followup.get("strengthPenalty", 0)) != 1:
		failures.append("The target's next human attack did not report the consumed one-point strength penalty.")


func _check_signature_effects(database) -> void:
	for school in ["retiarius", "laquearius"]:
		var result: Dictionary = {}
		for seed_value in range(257, 384):
			result = _run_human_action(database, school, "technique", 4, seed_value)
			if not result.is_empty():
				break
		if result.is_empty():
			failures.append("%s signature failed to resolve a deterministic hit." % school)
			continue
		var expected_name := "Entangling Net" if school == "retiarius" else "Noose and Draw"
		var expected_weaken := 4 if school == "retiarius" else 5
		if str(result.event.get("signatureTechnique", "")) != expected_name:
			failures.append("%s signature telemetry did not identify %s." % [school, expected_name])
		if int(result.event.get("weakenApplied", 0)) != expected_weaken or int(result.defender.get("enemyWeakening", 0)) != expected_weaken:
			failures.append("%s signature did not apply the expected level-4 weaken value %d." % [school, expected_weaken])
		if bool(result.attacker.get("signatureTechniqueUsed", false)) != true:
			failures.append("%s signature use was not consumed for the bout." % school)


func _check_beast_weakening_route(database) -> void:
	var stages: Array = database.beasts.get("stages", [])
	if stages.is_empty():
		failures.append("Native beast stages were unavailable for specialist weakening tests.")
		return
	var fighter_source := _fighter_source(database, "retiarius", "p257-beast-retiarius", 4)
	fighter_source["technique"] = 12
	fighter_source["perception"] = 12
	var chosen: Dictionary = {}
	var simulator
	var fighter: Dictionary = {}
	var beast: Dictionary = {}
	for seed_value in range(385, 512):
		simulator = COMBAT_SCRIPT.new()
		var started: Dictionary = simulator.start_beast_encounter(fighter_source, stages[0], seed_value, {})
		if not bool(started.get("ok", false)):
			continue
		fighter = simulator.battle["players"][0]
		beast = simulator.battle["enemies"][0]
		fighter["stamina"] = 100.0
		fighter["cooldown"] = 0.0
		fighter["skillBonuses"] = {}
		beast["phase"] = "stagger"
		beast["phaseTime"] = 2.0
		beast["agility"] = 0
		beast["reflexes"] = 0
		beast["defense"] = 0
		beast["hp"] = 5000
		beast["maxHp"] = 5000
		beast["weatherEvasion"] = 0.0
		simulator.rng.seed = seed_value + 99000
		simulator._perform_attack(fighter, beast, simulator._weapon_profile(fighter), 45.0, false, false, "technique")
		var hit := _find_event(simulator.battle, "hit", str(fighter.get("id", "")))
		if not hit.is_empty():
			chosen = {"simulator": simulator, "fighter": fighter, "beast": beast, "hit": hit}
			break
	if chosen.is_empty():
		failures.append("Retiarius Entangling Net could not establish a deterministic beast weaken.")
		return
	var active_simulator = chosen.simulator
	fighter = chosen.fighter
	beast = chosen.beast
	var original_strength := int(beast.get("strength", 0))
	if int(beast.get("enemyWeakening", 0)) != 4:
		failures.append("Entangling Net did not mark the beast with its four-point weaken.")
	active_simulator.rng.seed = 257513
	active_simulator._resolve_beast_attack(beast, fighter, BEAST_RULES_SCRIPT.attack_profile(beast))
	if int(beast.get("strength", 0)) != original_strength:
		failures.append("Beast weakening mutated the source beast profile strength.")
	if int(beast.get("enemyWeakening", -1)) != 0:
		failures.append("Beast weakening was not consumed by the beast's next attack.")
	var beast_event: Dictionary = {}
	for event_value in active_simulator.battle.get("events", []):
		if event_value is Dictionary:
			var event: Dictionary = event_value
			if bool(event.get("beastAttack", false)) and str(event.get("kind", "")) in ["hit", "evade"]:
				beast_event = event
	if beast_event.is_empty() or int(beast_event.get("strengthPenalty", 0)) != 4:
		failures.append("The beast's next attack did not report its consumed four-point strength penalty.")
