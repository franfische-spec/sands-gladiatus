extends SceneTree

const RULES = preload("res://scripts/combat_equipment_rules.gd")
const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const SKILL_SCRIPT = preload("res://scripts/skill_system.gd")
const PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")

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

	await _test_all_school_default_weapons(failures)

	if failures.is_empty():
		print("COMBAT EQUIPMENT TESTS PASSED")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _test_all_school_default_weapons(failures: Array[String]) -> void:
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		failures.append("GameDatabase could not load for the 16-school primary weapon matrix.")
		database.queue_free()
		return

	_test_legacy_loadout_compatibility(database, failures)
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var schools: Array[String] = database.school_ids()
	if schools.size() != 16:
		failures.append("Primary weapon matrix expected 16 schools, found %d." % schools.size())

	var tested := 0
	for school_id in schools:
		var source: Dictionary = database.make_fighter(school_id, "Equipment audit %s" % school_id, "equipment-audit-%s" % school_id, 1)
		var selected_weapon: Dictionary = {}
		var selected_weapon_id := ""
		for item_id in equipment.keys():
			var item_value: Variant = equipment[item_id]
			if not item_value is Dictionary:
				continue
			var item: Dictionary = item_value
			var allowed_classes: Array = item.get("classes", []) if item.get("classes", []) is Array else []
			if str(item.get("slot", "")) == "weapon" and allowed_classes.has(school_id):
				selected_weapon = item.duplicate(true)
				selected_weapon_id = str(item_id)
				break
		if selected_weapon.is_empty():
			failures.append("School %s has no compatible primary starting weapon." % school_id)
			continue

		var source_before := source.duplicate(true)
		var prepared: Dictionary = RULES.apply_primary_weapon_modifiers(source, selected_weapon)
		var modifiers: Dictionary = selected_weapon.get("modifiers", {})
		for stat_name in [
			"strength", "technique", "defense", "agility", "luck", "reflexes",
			"intelligence", "endurance", "vitality", "perception", "discipline", "charisma"
		]:
			var expected := int(source_before.get(stat_name, 0)) + int(modifiers.get(stat_name, 0))
			if int(prepared.get(stat_name, 0)) != expected:
				failures.append("%s / %s applied %s incorrectly (expected %d, got %d)." % [
					school_id, selected_weapon_id, stat_name, expected, int(prepared.get(stat_name, 0))
				])
		if source != source_before:
			failures.append("Primary weapon %s mutated the source fighter for %s." % [selected_weapon_id, school_id])
		if prepared.has("damage") or int(prepared.get("weaponDamage", 0)) != int(source_before.get("weaponDamage", 0)):
			failures.append("Primary weapon %s mixed damage into fighter attributes for %s." % [selected_weapon_id, school_id])
		tested += 1

	if tested != schools.size():
		failures.append("Primary weapon modifier matrix tested %d of %d schools." % [tested, schools.size()])
	database.queue_free()

func _test_legacy_loadout_compatibility(database, failures: Array[String]) -> void:
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var retiarius: Dictionary = database.make_fighter("retiarius", "Legacy Retiarius", "legacy-retiarius-loadout", 1)
	retiarius["gear"] = {
		"head": "trident",
		"chest": "lorica",
		"shoulders": "paddedMantle",
		"waist": "pteruges",
		"legs": "leatherGreaves",
		"shield": "wickerHunterShield",
		"weapon": "crossbow",
		"offhandWeapon": "twinDagger",
		"weaponLevel": 2,
		"armorLevel": 1
	}
	var source_snapshot: Dictionary = retiarius.duplicate(true)
	var sanitized: Dictionary = RULES.normalize_fighter_loadout(retiarius, equipment)
	var clean_gear: Dictionary = sanitized.get("gear", {})
	for invalid_slot in ["head", "chest", "weapon", "offhandWeapon"]:
		if clean_gear.has(invalid_slot):
			failures.append("Legacy Retiarius kept incompatible %s item %s." % [invalid_slot, str(clean_gear.get(invalid_slot, ""))])
	for valid_slot in ["shoulders", "waist", "legs", "shield"]:
		if not clean_gear.has(valid_slot):
			failures.append("Legacy Retiarius lost compatible %s item." % valid_slot)
	if str(clean_gear.get("shoulders", "")) != "paddedMantle" or str(clean_gear.get("waist", "")) != "pteruges":
		failures.append("Legacy loadout normalization changed compatible armour IDs.")
	if int(clean_gear.get("weaponLevel", -1)) != 2 or int(clean_gear.get("armorLevel", -1)) != 1:
		failures.append("Legacy loadout normalization discarded non-item gear metadata.")
	if retiarius != source_snapshot:
		failures.append("Legacy loadout normalization mutated the source fighter.")

	var dual_wielder: Dictionary = database.make_fighter("dimachaerus", "Legacy Dimachaerus", "legacy-dimachaerus-loadout", 1)
	dual_wielder["gear"] = {"weapon": "twinBlades", "offhandWeapon": "twinDagger"}
	var dual_clean: Dictionary = RULES.normalize_fighter_loadout(dual_wielder, equipment)
	var dual_gear: Dictionary = dual_clean.get("gear", {})
	if str(dual_gear.get("weapon", "")) != "twinBlades" or str(dual_gear.get("offhandWeapon", "")) != "twinDagger":
		failures.append("A compatible dual-wield school lost its primary or dual offhand weapon.")

	var malformed: Dictionary = database.make_fighter("murmillo", "Malformed Gear", "malformed-gear", 1)
	malformed["gear"] = "not-a-dictionary"
	var malformed_clean: Dictionary = RULES.normalize_fighter_loadout(malformed, equipment)
	if not malformed_clean.get("gear", {}) is Dictionary or not malformed_clean.get("gear", {}).is_empty():
		failures.append("Malformed legacy gear was not replaced with an empty loadout.")

	_test_incompatible_primary_weapon_mastery(database, failures)


func _test_incompatible_primary_weapon_mastery(database, failures: Array[String]) -> void:
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var fighter: Dictionary = database.make_fighter("retiarius", "Mastery compatibility probe", "mastery-compatibility-probe", 1)
	var gear: Dictionary = fighter.get("gear", {})
	gear["weapon"] = "crossbow"
	fighter["gear"] = gear
	fighter["proficiencies"] = {"crossbow": 80, "spear": 10, "unarmed": 0}

	var source_snapshot: Dictionary = fighter.duplicate(true)
	var proficiency = PROFICIENCY_SCRIPT.new()
	if proficiency.weapon_category(fighter, database.catalog) != "unarmed":
		failures.append("A Ballistarius-only crossbow changed Retiarius weapon mastery category before loadout normalization.")
	if proficiency.damage_mastery_bonus(fighter, database.catalog) != 0:
		failures.append("An incompatible primary weapon leaked its crossbow proficiency damage into a Retiarius.")

	var sanitized: Dictionary = RULES.normalize_fighter_loadout(fighter, equipment)
	var clean_gear: Dictionary = sanitized.get("gear", {})
	var default_weapon_id := ""
	for item_id in equipment:
		var item_value: Variant = equipment[item_id]
		if not item_value is Dictionary:
			continue
		var item: Dictionary = item_value
		var allowed_classes: Array = item.get("classes", []) if item.get("classes", []) is Array else []
		if str(item.get("slot", "")) == "weapon" and allowed_classes.has("retiarius"):
			default_weapon_id = str(item_id)
			break
	if default_weapon_id.is_empty():
		failures.append("Retiarius has no compatible default weapon for the mastery compatibility regression.")
	else:
		clean_gear["weapon"] = default_weapon_id
		sanitized["gear"] = clean_gear
		var skill_system = SKILL_SCRIPT.new()
		var bonuses: Dictionary = skill_system.calculate_bonuses(sanitized, database.catalog)
		if str(bonuses.get("weaponMasteryCategory", "")) != "spear":
			failures.append("The school-default Retiarius trident did not select spear mastery after invalid loadout sanitization.")
		if int(bonuses.get("weaponMasteryDamage", -1)) != 1:
			failures.append("Retiarius spear mastery damage did not use the compatible default weapon's proficiency rank.")
	if fighter != source_snapshot:
		failures.append("Primary weapon mastery compatibility checks mutated the source fighter.")
