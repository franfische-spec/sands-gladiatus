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
	var movement_source: Dictionary = raw.get("movement", {}) if raw.get("movement", {}) is Dictionary else {}
	var attack_source: Dictionary = raw.get("attack", {}) if raw.get("attack", {}) is Dictionary else {}
	var movement := _normalize_movement(movement_source)
	var attack := _normalize_attack(attack_source)
	if profile_id.is_empty() or name.is_empty() or hp <= 0 or strength <= 0 or defense < 0 or movement.is_empty() or attack.is_empty():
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
		"defense": defense,
		"movement": movement,
		"attack": attack
	}

static func _normalize_movement(raw: Dictionary) -> Dictionary:
	var style := str(raw.get("style", ""))
	var speed := float(raw.get("speed", 0.0))
	var preferred_range := float(raw.get("preferredRange", 0.0))
	var attack_reach := float(raw.get("attackReach", 0.0))
	if style not in ["pursuit", "stalk", "heavy-lunge"] or not is_finite(speed) or not is_finite(preferred_range) or not is_finite(attack_reach):
		return {}
	if speed <= 0.0 or preferred_range <= 0.0 or attack_reach < preferred_range:
		return {}
	return {
		"style": style,
		"speed": clampf(speed, 20.0, 110.0),
		"preferredRange": clampf(preferred_range, 20.0, 64.0),
		"attackReach": clampf(attack_reach, 24.0, 76.0)
	}

static func _normalize_attack(raw: Dictionary) -> Dictionary:
	var style := str(raw.get("style", ""))
	var interval := float(raw.get("interval", 0.0))
	var windup := float(raw.get("windup", 0.0))
	var recovery := float(raw.get("recovery", 0.0))
	if style not in ["pounce", "maul", "heavy-lunge"] or not is_finite(interval) or not is_finite(windup) or not is_finite(recovery):
		return {}
	if interval <= 0.0 or windup <= 0.0 or recovery <= 0.0:
		return {}
	return {
		"style": style,
		"interval": clampf(interval, 0.65, 2.5),
		"windup": clampf(windup, 0.10, 0.75),
		"recovery": clampf(recovery, 0.12, 1.2)
	}

static func movement_profile(beast: Dictionary) -> Dictionary:
	if not is_beast_actor(beast):
		return {}
	var raw: Dictionary = beast.get("movement", {}) if beast.get("movement", {}) is Dictionary else {}
	return _normalize_movement(raw)

static func attack_profile(beast: Dictionary) -> Dictionary:
	if not is_beast_actor(beast):
		return {}
	var raw: Dictionary = beast.get("attack", {}) if beast.get("attack", {}) is Dictionary else {}
	return _normalize_attack(raw)

static func movement_step_distance(beast: Dictionary, delta_seconds: float) -> float:
	var movement := movement_profile(beast)
	if movement.is_empty() or not is_finite(delta_seconds):
		return 0.0
	# Match the simulator's maximum integration step; callers still own direction and collision.
	return float(movement["speed"]) * clampf(delta_seconds, 0.0, 0.20)

static func can_attack(beast: Dictionary, distance: float, cooldown: float) -> bool:
	var attack := attack_profile(beast)
	var movement := movement_profile(beast)
	if attack.is_empty() or movement.is_empty() or not is_finite(distance) or not is_finite(cooldown):
		return false
	return distance >= 0.0 and distance <= float(movement["attackReach"]) and cooldown <= 0.0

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

static func effective_beast_defense(fighter_defense: int, defense_roll_fraction: float) -> int:
	# The fractional part of the same uniform attack roll provides unbiased
	# stochastic rounding while keeping 65% armor bypass and monotonic defense.
	var safe_defense := maxf(0.0, float(fighter_defense))
	var safe_fraction := clampf(defense_roll_fraction if is_finite(defense_roll_fraction) else 0.0, 0.0, 0.999999)
	return floori(safe_defense * 0.65 + safe_fraction)

static func incoming_damage(beast: Dictionary, fighter_defense: int, guarding: bool, random_roll: float, guard_bonus: int = 0, endurance: float = 4.0) -> int:
	if not is_beast_actor(beast):
		return 0
	var safe_roll: float = clampf(random_roll if is_finite(random_roll) else 0.0, 0.0, 3.999999)
	var roll_floor: float = floorf(safe_roll)
	var roll: int = clampi(floori(safe_roll), 0, 3)
	var roll_fraction: float = safe_roll - roll_floor
	var effective_defense: int = effective_beast_defense(fighter_defense, roll_fraction)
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

static func resolve_beast_attack(
	beast: Dictionary,
	fighter: Dictionary,
	random_roll: float,
	evasion_roll: float,
	slip_roll: float,
	weather_slip: float = 0.0
) -> Dictionary:
	if not is_beast_actor(beast) or is_beast_actor(fighter):
		return {"ok": false, "reason": "invalid-combatants"}
	if int(beast.get("hp", 0)) <= 0 or int(fighter.get("hp", 0)) <= 0:
		return {"ok": false, "reason": "combatant-defeated"}
	if not is_finite(random_roll) or not is_finite(evasion_roll) or not is_finite(slip_roll) or not is_finite(weather_slip):
		return {"ok": false, "reason": "invalid-roll"}
	var evasion_chance := clampf(float(fighter.get("weatherEvasion", 0.0)), 0.0, 0.95)
	if evasion_roll < evasion_chance:
		return {"ok": true, "damage": 0, "evaded": true, "slipped": false, "guarded": false}
	var guarding := str(fighter.get("phase", "approach")) == "guard" and float(fighter.get("stamina", 0.0)) > 0.0
	var skill_bonuses: Dictionary = fighter.get("skillBonuses", {}) if fighter.get("skillBonuses", {}) is Dictionary else {}
	var guard_bonus := int(skill_bonuses.get("guardBonus", fighter.get("guardBonus", 0)))
	var raw_damage := incoming_damage(
		beast,
		int(fighter.get("defense", 0)),
		guarding,
		random_roll,
		guard_bonus,
		float(fighter.get("endurance", 4.0))
	)
	var slipped := slip_roll < clampf(weather_slip, 0.0, 0.2)
	return {
		"ok": true,
		"damage": apply_weather_slip_damage(raw_damage, slipped),
		"rawDamage": raw_damage,
		"evaded": false,
		"slipped": slipped,
		"guarded": guarding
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
