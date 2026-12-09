extends RefCounted
class_name BeastCombatRules
## Deterministic primitives for beast combatants. This is not an arena-event controller.

static func is_beast_actor(actor: Dictionary) -> bool:
	return str(actor.get("actorKind", "")) == "beast" or bool(actor.get("beast", false))

static func normalize_profile(raw: Dictionary) -> Dictionary:
	if not is_beast_actor(raw):
		return {}
	var profile_id := str(raw.get("id", "")).strip_edges()
	var name := str(raw.get("name", "")).strip_edges()
	var hp := int(raw.get("hp", 0))
	var strength := int(raw.get("strength", 0))
	var defense := int(raw.get("defense", 0))
	if profile_id.is_empty() or name.is_empty() or hp <= 0 or strength <= 0 or defense < 0:
		return {}
	return {
		"id": profile_id,
		"name": name,
		"style": str(raw.get("style", "Arena beast")),
		"actorKind": "beast",
		"beast": true,
		"hp": hp,
		"maxHp": hp,
		"strength": strength,
		"defense": defense
	}

static func scale_profile(raw: Dictionary, region_health: float = 1.0, region_strength: float = 1.0) -> Dictionary:
	var profile := normalize_profile(raw)
	if profile.is_empty():
		return {}
	var health_scale := region_health if is_finite(region_health) else 1.0
	var strength_scale := region_strength if is_finite(region_strength) else 1.0
	profile["hp"] = maxi(1, roundi(float(profile["hp"]) * maxf(0.0, health_scale)))
	profile["maxHp"] = int(profile["hp"])
	profile["strength"] = maxi(1, roundi(float(profile["strength"]) * maxf(0.0, strength_scale)))
	# Legacy region scaling leaves beast defence unchanged.
	return profile

static func incoming_damage(beast: Dictionary, fighter_defense: int, guarding: bool, random_roll: float, guard_bonus: int = 0, endurance: float = 4.0) -> int:
	if not is_beast_actor(beast):
		return 0
	var roll := clampi(floori(random_roll), 0, 3)
	var effective_defense := floori(maxf(0.0, float(fighter_defense)) * 0.65)
	var guard_value := 0
	if guarding:
		var endurance_bonus := floori(maxf(0.0, endurance - 3.0) / 3.0)
		guard_value = 1 + maxi(0, guard_bonus) + endurance_bonus
	return maxi(1, int(beast.get("strength", 1)) + roll + 1 - effective_defense - guard_value)

static func apply_weather_slip_damage(damage: int, slipped: bool) -> int:
	var safe_damage := maxi(1, damage)
	return maxi(1, floori(float(safe_damage) * 0.5)) if slipped else safe_damage

static func weather_modifiers(weather: Dictionary) -> Dictionary:
	var combat_rules: Dictionary = weather.get("combat", {}) if weather.get("combat", {}) is Dictionary else {}
	var beast_row: Dictionary = combat_rules.get("beast", {}) if combat_rules.get("beast", {}) is Dictionary else {}
	return {
		"slip": clampf(float(beast_row.get("slip", 0.0)), 0.0, 0.2),
		"evasion": clampf(float(beast_row.get("evasion", 0.0)), -0.1, 0.1),
		"ranged": {}
	}

static func target_damage_bonus(fighter: Dictionary, target: Dictionary) -> int:
	if not is_beast_actor(target) or str(fighter.get("classId", "")) != "bestiarius":
		return 0
	var skill_bonuses: Dictionary = fighter.get("skillBonuses", {}) if fighter.get("skillBonuses", {}) is Dictionary else {}
	return maxi(0, int(fighter.get("beastClassBonus", 0))) + maxi(0, int(skill_bonuses.get("beastDamage", 0)))

static func bestiarius_technique_bonus(fighter: Dictionary, target: Dictionary, mastery_bonus: int = 0) -> int:
	if str(fighter.get("classId", "")) != "bestiarius":
		return 0
	return 3 + clampi(mastery_bonus, 0, 3) + (4 if is_beast_actor(target) else 0)
