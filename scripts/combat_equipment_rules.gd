extends RefCounted
class_name CombatEquipmentRules

const COMBAT_STAT_FIELDS: Array[String] = [
	"strength", "technique", "defense", "agility", "luck", "reflexes",
	"intelligence", "endurance", "vitality", "perception", "discipline", "charisma"
]

static func apply_primary_weapon_modifiers(fighter_source: Dictionary, weapon: Dictionary) -> Dictionary:
	var fighter := fighter_source.duplicate(true)
	var modifiers_value: Variant = weapon.get("modifiers", {})
	if not modifiers_value is Dictionary:
		return fighter
	var modifiers: Dictionary = modifiers_value
	for stat_name in COMBAT_STAT_FIELDS:
		if modifiers.has(stat_name):
			fighter[stat_name] = int(fighter.get(stat_name, 0)) + int(modifiers.get(stat_name, 0))
	return fighter
