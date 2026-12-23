extends RefCounted
class_name CombatProficiency

const CATEGORIES: Array[String] = [
	"sword", "spear", "bow", "crossbow", "sling", "dualWield", "unarmed", "disarm"
]
const MAX_PROFICIENCY := 100
const MAX_GAIN_PER_ACTION := 5
const RANK_SIZE := 10
const DUAL_WIELD_CLASSES: Array[String] = ["dimachaerus", "samurai"]

func default_state() -> Dictionary:
	var state := {}
	for category in CATEGORIES:
		state[category] = 0
	return state

func normalize(raw: Variant) -> Dictionary:
	var state := default_state()
	if not raw is Dictionary:
		return state
	for category in CATEGORIES:
		state[category] = clampi(int(raw.get(category, 0)), 0, MAX_PROFICIENCY)
	return state

func mastery_rank(raw: Variant, category: String) -> int:
	if category not in CATEGORIES:
		return 0
	var state := normalize(raw)
	return int(floor(float(state.get(category, 0)) / float(RANK_SIZE)))

func proficiency_points(raw: Variant, category: String) -> int:
	if category not in CATEGORIES:
		return 0
	return int(normalize(raw).get(category, 0))

func award(raw: Variant, category: String, amount: int = 1) -> Dictionary:
	var state := normalize(raw)
	if category not in CATEGORIES:
		return {"ok": false, "reason": "unknown-category", "proficiencies": state, "gained": 0, "rank": 0}
	var current := int(state.get(category, 0))
	var requested := clampi(amount, 0, MAX_GAIN_PER_ACTION)
	var updated := mini(MAX_PROFICIENCY, current + requested)
	state[category] = updated
	return {
		"ok": true,
		"category": category,
		"proficiencies": state,
		"gained": updated - current,
		"points": updated,
		"rank": int(floor(float(updated) / float(RANK_SIZE))),
		"rankedUp": int(floor(float(updated) / float(RANK_SIZE))) > int(floor(float(current) / float(RANK_SIZE)))
	}

func weapon_category(fighter: Dictionary, catalog: Dictionary) -> String:
	var item := _main_weapon(fighter, catalog)
	if item.is_empty():
		return "unarmed"
	var weapon_type := str(item.get("weaponType", ""))
	if weapon_type in ["bow", "crossbow", "sling", "spear", "unarmed"]:
		return weapon_type
	return "sword"

func is_dual_wield_eligible(fighter: Dictionary, catalog: Dictionary) -> bool:
	var class_id := str(fighter.get("classId", ""))
	if class_id not in DUAL_WIELD_CLASSES:
		return false
	if _main_weapon(fighter, catalog).is_empty():
		return false
	var offhand := _offhand_weapon(fighter, catalog)
	return not offhand.is_empty()

func skill_mastery_category(fighter: Dictionary, catalog: Dictionary) -> String:
	if is_dual_wield_eligible(fighter, catalog):
		return "dualWield"
	return weapon_category(fighter, catalog)

func action_category(fighter: Dictionary, catalog: Dictionary) -> String:
	# Combat-use awards follow the legacy action category: an eligible
	# Dimachaerus/Samurai sidearm setup uses dualWield; offhand-only setups
	# without a main weapon remain sword, while truly unarmed fighters use unarmed.
	if is_dual_wield_eligible(fighter, catalog):
		return "dualWield"
	var main_weapon := _main_weapon(fighter, catalog)
	if main_weapon.is_empty():
		return "unarmed" if _offhand_weapon(fighter, catalog).is_empty() else "sword"
	return weapon_category(fighter, catalog)

func actor_category(actor: Dictionary) -> String:
	var saved := str(actor.get("proficiencyCategory", ""))
	if saved in CATEGORIES:
		return saved
	if bool(actor.get("dualWieldMasteryEligible", false)):
		return "dualWield"
	var weapon_type := str(actor.get("weaponType", ""))
	match weapon_type:
		"bow":
			return "bow"
		"crossbow":
			return "crossbow"
		"sling":
			return "sling"
		"spear":
			return "spear"
		"unarmed":
			return "unarmed"
		_:
			return "sword"


func award_actor_action(actor: Dictionary, amount: int = 1) -> Dictionary:
	var category := actor_category(actor)
	var result := award(actor.get("proficiencies", {}), category, amount)
	actor["proficiencies"] = result.get("proficiencies", default_state())
	return result

func damage_mastery_bonus(fighter: Dictionary, catalog: Dictionary) -> int:
	var proficiencies: Dictionary = normalize(fighter.get("proficiencies", {}))
	var main_weapon := _main_weapon(fighter, catalog)
	var category := weapon_category(fighter, catalog)
	var bonus := mastery_rank(proficiencies, category)
	# The legacy damage formula adds both weapon mastery and unarmed mastery
	# when no main-hand weapon is equipped.
	if main_weapon.is_empty():
		bonus += mastery_rank(proficiencies, "unarmed")
	if is_dual_wield_eligible(fighter, catalog):
		bonus += mastery_rank(proficiencies, "dualWield")
	return bonus

func _main_weapon(fighter: Dictionary, catalog: Dictionary) -> Dictionary:
	var gear_value: Variant = fighter.get("gear", {})
	var gear: Dictionary = gear_value if gear_value is Dictionary else {}
	var weapon_id := str(gear.get("weapon", "")).strip_edges()
	if weapon_id.is_empty():
		return {}
	var equipment_value: Variant = catalog.get("equipment", {})
	var equipment: Dictionary = equipment_value if equipment_value is Dictionary else {}
	var weapon_value: Variant = equipment.get(weapon_id, {})
	if not weapon_value is Dictionary:
		return {}
	var weapon: Dictionary = weapon_value
	if str(weapon.get("slot", "")) != "weapon":
		return {}
	var classes_value: Variant = weapon.get("classes", null)
	if not classes_value is Array:
		return {}
	var allowed_classes: Array = classes_value
	if not allowed_classes.has(str(fighter.get("classId", ""))):
		return {}
	return weapon

func _offhand_weapon(fighter: Dictionary, catalog: Dictionary) -> Dictionary:
	var gear_value: Variant = fighter.get("gear", {})
	var gear: Dictionary = gear_value if gear_value is Dictionary else {}
	var offhand_id := str(gear.get("offhandWeapon", "")).strip_edges()
	if offhand_id.is_empty():
		return {}
	var equipment_value: Variant = catalog.get("equipment", {})
	var equipment: Dictionary = equipment_value if equipment_value is Dictionary else {}
	var offhand_value: Variant = equipment.get(offhand_id, {})
	if not offhand_value is Dictionary:
		return {}
	var offhand: Dictionary = offhand_value
	if str(offhand.get("slot", "")) != "offhandWeapon":
		return {}
	if str(offhand.get("weaponType", "")) not in ["dual", "sidearm"]:
		return {}
	var classes_value: Variant = offhand.get("classes", null)
	if not classes_value is Array:
		return {}
	var allowed_classes: Array = classes_value
	var class_id := str(fighter.get("classId", ""))
	# Match P258's runtime contract: an empty offhand class list is universal.
	if not allowed_classes.is_empty() and not allowed_classes.has(class_id):
		return {}
	return offhand
