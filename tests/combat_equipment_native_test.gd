extends SceneTree

const RULES = preload("res://scripts/combat_equipment_rules.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var base := {
		"strength": 3,
		"technique": 7,
		"defense": 2,
		"agility": 7,
		"reflexes": 7,
		"weaponDamage": 0
	}
	var trident := {"modifiers": {"damage": 1, "agility": 1}}
	var trident_result: Dictionary = RULES.apply_primary_weapon_modifiers(base, trident)
	if int(trident_result.get("agility", 0)) != 8:
		failures.append("Retiarius trident did not apply its +1 agility modifier.")
	if int(trident_result.get("weaponDamage", -1)) != 0 or trident_result.has("damage"):
		failures.append("Primary weapon stat rules incorrectly mixed damage into actor attributes.")
	if int(base.get("agility", 0)) != 7:
		failures.append("Primary weapon modifier application mutated the source fighter.")

	var sica_result: Dictionary = RULES.apply_primary_weapon_modifiers(base, {"modifiers": {"damage": 2, "agility": 1}})
	if int(sica_result.get("agility", 0)) != 8:
		failures.append("Laquearius/Thraex sica did not apply its +1 agility modifier.")

	var crossbow_result: Dictionary = RULES.apply_primary_weapon_modifiers(base, {"modifiers": {"damage": 5, "strength": 1, "agility": -2}})
	if int(crossbow_result.get("strength", 0)) != 4 or int(crossbow_result.get("agility", 0)) != 5:
		failures.append("Crossbow strength/agility trade-offs were not applied.")

	var hasta_result: Dictionary = RULES.apply_primary_weapon_modifiers(base, {"modifiers": {"damage": 2, "reflexes": 1}})
	if int(hasta_result.get("reflexes", 0)) != 8:
		failures.append("Hasta reflex modifier was not applied.")

	var scissor_result: Dictionary = RULES.apply_primary_weapon_modifiers(base, {"modifiers": {"damage": 3, "agility": -1}})
	if int(scissor_result.get("agility", 0)) != 6:
		failures.append("Scissor negative agility modifier was not applied.")

	var empty_result: Dictionary = RULES.apply_primary_weapon_modifiers(base, {})
	if empty_result != base:
		failures.append("A weapon without modifiers changed the fighter.")

	var malformed_result: Dictionary = RULES.apply_primary_weapon_modifiers(base, {"modifiers": "invalid"})
	if malformed_result != base:
		failures.append("Malformed weapon modifiers changed the fighter.")

	if failures.is_empty():
		print("COMBAT EQUIPMENT TESTS PASSED")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
