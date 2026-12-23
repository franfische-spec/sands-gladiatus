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

const LOADOUT_SLOTS: Array[String] = [
	"weapon", "head", "chest", "shoulders", "waist", "legs", "shield", "offhandWeapon"
]

static func normalize_fighter_loadout(fighter_source: Dictionary, equipment_catalog: Dictionary) -> Dictionary:
	var fighter := fighter_source.duplicate(true)
	var raw_gear: Variant = fighter.get("gear", {})
	if not raw_gear is Dictionary:
		fighter["gear"] = {}
		return fighter
	var gear: Dictionary = raw_gear.duplicate(true)
	if equipment_catalog.is_empty():
		fighter["gear"] = gear
		return fighter

	var class_id := str(fighter.get("classId", ""))
	for slot in LOADOUT_SLOTS:
		if not gear.has(slot):
			continue
		var item_id := str(gear.get(slot, "")).strip_edges()
		if item_id.is_empty():
			gear.erase(slot)
			continue
		# The renderer uses this sentinel for a disarmed pose; keep its existing
		# representation rather than interpreting it as a catalogue item.
		if slot == "weapon" and item_id == "__disarmed__":
			continue
		var item_value: Variant = equipment_catalog.get(item_id, null)
		if not item_value is Dictionary:
			gear.erase(slot)
			continue
		var item: Dictionary = item_value
		var classes_value: Variant = item.get("classes", null)
		if str(item.get("slot", "")) != slot or not classes_value is Array:
			gear.erase(slot)
			continue
		var allowed_classes: Array = classes_value
		var class_compatible := allowed_classes.has(class_id)
		# The runtime sidearm path treats an empty offhand class list as universal.
		# Preserve that rule for legacy loadouts; all other slots require an explicit class.
		if slot == "offhandWeapon" and allowed_classes.is_empty():
			class_compatible = true
		if not class_compatible:
			gear.erase(slot)

	fighter["gear"] = gear
	return fighter
