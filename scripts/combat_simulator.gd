extends RefCounted
class_name CombatSimulator

const MIN_STEP := 0.05
const MAX_STEP := 0.20
const BASE_MELEE_RANGE := 58.0

var rng := RandomNumberGenerator.new()
var battle: Dictionary = {}

func start_bout(player_source: Dictionary, enemy_source: Dictionary, seed_value: int = 0) -> Dictionary:
	rng.seed = seed_value if seed_value != 0 else int(Time.get_ticks_usec())
	var player := _prepare_actor(player_source, 0, 260.0)
	var enemy := _prepare_actor(enemy_source, 1, 760.0)
	battle = {
		"elapsed": 0.0,
		"phase": "combat",
		"outcome": "ongoing",
		"players": [player],
		"enemies": [enemy],
		"events": [],
		"lastEvent": "The gates open. Both fighters size each other up.",
		"paused": false
	}
	return battle

func step(delta_seconds: float) -> Dictionary:
	if battle.is_empty() or battle.get("outcome", "ongoing") != "ongoing" or battle.get("paused", false):
		return battle
	var dt := clampf(delta_seconds, MIN_STEP, MAX_STEP)
	battle["elapsed"] = float(battle.get("elapsed", 0.0)) + dt
	var players: Array = battle.get("players", [])
	var enemies: Array = battle.get("enemies", [])
	if players.is_empty() or enemies.is_empty():
		return battle
	var player: Dictionary = players[0]
	var enemy: Dictionary = enemies[0]
	if int(player.get("hp", 0)) > 0 and int(enemy.get("hp", 0)) > 0:
		# Each fighter owns an independent cooldown and stamina clock. Both get
		# an action opportunity on every simulation slice; no turn is advanced.
		var player_first := float(player.get("initiativeSeed", 0.0)) <= float(enemy.get("initiativeSeed", 0.0))
		if player_first:
			_advance_actor(player, enemy, dt)
			if int(enemy.get("hp", 0)) > 0:
				_advance_actor(enemy, player, dt)
		else:
			_advance_actor(enemy, player, dt)
			if int(player.get("hp", 0)) > 0:
				_advance_actor(player, enemy, dt)
	var player_alive := int(player.get("hp", 0)) > 0
	var enemy_alive := int(enemy.get("hp", 0)) > 0
	if not player_alive:
		battle["outcome"] = "enemies_win"
		battle["phase"] = "result"
		_emit("defeat", str(player.get("name", "Your fighter")) + " falls to the sand.")
	elif not enemy_alive:
		battle["outcome"] = "players_win"
		battle["phase"] = "result"
		_emit("victory", str(enemy.get("name", "The opponent")) + " is defeated.")
	return battle

func set_paused(value: bool) -> void:
	if not battle.is_empty():
		battle["paused"] = value

func is_active() -> bool:
	return not battle.is_empty() and battle.get("outcome", "ongoing") == "ongoing"

func _prepare_actor(source: Dictionary, side: int, start_x: float) -> Dictionary:
	var actor := source.duplicate(true)
	actor["hp"] = maxi(1, int(actor.get("hp", actor.get("maxHp", 40))))
	actor["maxHp"] = maxi(1, int(actor.get("maxHp", actor["hp"])))
	actor["stamina"] = clampf(float(actor.get("stamina", 100.0)), 0.0, 100.0)
	actor["maxStamina"] = 100.0
	actor["balance"] = 100.0
	actor["pressure"] = 0.0
	actor["combo"] = 0
	actor["cooldown"] = 0.35 + rng.randf() * 0.35
	actor["phase"] = "guard"
	actor["phaseTime"] = 0.0
	actor["riposteTime"] = 0.0
	actor["attacks"] = 0
	actor["hits"] = 0
	actor["facing"] = -1 if side == 1 else 1
	actor["x"] = start_x
	actor["side"] = side
	actor["weaponType"] = str(actor.get("weaponType", "melee"))
	actor["weaponDamage"] = int(actor.get("weaponDamage", 2))
	actor["initiativeSeed"] = rng.randf()
	actor["skillBonuses"] = actor.get("skillBonuses", {}) if actor.get("skillBonuses", {}) is Dictionary else {}
	actor["lastMove"] = "guard"
	return actor

func _weapon_profile(actor: Dictionary) -> Dictionary:
	var weapon_type := str(actor.get("weaponType", "melee"))
	var class_id := str(actor.get("classId", "murmillo"))
	if weapon_type == "crossbow":
		return {"ranged": true, "minimum": 105.0, "maximum": 330.0, "reach": 330.0, "interval": 1.85, "staminaCost": 9.0, "damageScale": 1.42, "skillKey": "crossbowDamage"}
	if weapon_type == "bow":
		return {"ranged": true, "minimum": 82.0, "maximum": 285.0, "reach": 285.0, "interval": 1.18, "staminaCost": 7.0, "damageScale": 1.02, "skillKey": "bowDamage"}
	if weapon_type == "spear" or class_id in ["hoplomachus", "retiarius", "bestiarius", "spartan"]:
		return {"ranged": false, "minimum": 42.0, "maximum": 82.0, "reach": 82.0, "interval": 1.15, "staminaCost": 11.5, "damageScale": 1.12, "skillKey": "damage"}
	if weapon_type == "unarmed" or class_id == "pugilist":
		return {"ranged": false, "minimum": 28.0, "maximum": 50.0, "reach": 50.0, "interval": 0.83, "staminaCost": 8.0, "damageScale": 0.90, "skillKey": "unarmedDamage"}
	if class_id in ["scissor", "norse_raider", "spartan"]:
		return {"ranged": false, "minimum": 38.0, "maximum": 64.0, "reach": 64.0, "interval": 1.30, "staminaCost": 12.5, "damageScale": 1.25, "skillKey": "damage"}
	return {"ranged": false, "minimum": 35.0, "maximum": BASE_MELEE_RANGE, "reach": BASE_MELEE_RANGE, "interval": 1.02, "staminaCost": 10.0, "damageScale": 1.0, "skillKey": "damage"}

func _advance_actor(actor: Dictionary, target: Dictionary, dt: float) -> void:
	if int(actor.get("hp", 0)) <= 0 or int(target.get("hp", 0)) <= 0:
		return
	var profile := _weapon_profile(actor)
	var gap := absf(float(target.get("x", 0.0)) - float(actor.get("x", 0.0)))
	var agility := float(actor.get("agility", 4))
	var endurance := float(actor.get("endurance", 4))
	var discipline := float(actor.get("discipline", 4))
	var bonuses: Dictionary = actor.get("skillBonuses", {})
	var stamina_ratio := float(actor.get("stamina", 0.0)) / maxf(1.0, float(actor.get("maxStamina", 100.0)))
	var movement_speed := (48.0 + agility * 4.4) * lerpf(0.68, 1.0, stamina_ratio)
	actor["facing"] = 1 if float(target["x"]) > float(actor["x"]) else -1
	actor["phaseTime"] = maxf(0.0, float(actor.get("phaseTime", 0.0)) - dt)
	actor["cooldown"] = maxf(0.0, float(actor.get("cooldown", 0.0)) - dt)
	actor["riposteTime"] = maxf(0.0, float(actor.get("riposteTime", 0.0)) - dt)
	actor["pressure"] = maxf(0.0, float(actor.get("pressure", 0.0)) - dt * (1.2 + discipline * 0.035))
	if float(actor["phaseTime"]) <= 0.0:
		if actor["phase"] in ["attack", "hit", "evade", "parry", "stagger"]:
			actor["phase"] = "recover"
			actor["phaseTime"] = 0.16 if actor["phase"] == "parry" else 0.24
		elif actor["phase"] == "recover":
			actor["phase"] = "guard"
		if float(actor.get("balance", 100.0)) < 100.0:
			actor["balance"] = minf(100.0, float(actor["balance"]) + dt * (5.5 + endurance * 0.55 + discipline * 0.18))
	if float(actor.get("phaseTime", 0.0)) > 0.0 and actor["phase"] == "stagger":
		return
	var ranged := bool(profile.get("ranged", false))
	var desired_min := float(profile.get("minimum", 35.0))
	var desired_max := float(profile.get("maximum", BASE_MELEE_RANGE))
	if ranged and gap > desired_max:
		actor["x"] = float(actor["x"]) + float(actor["facing"]) * movement_speed * dt
		actor["stamina"] = maxf(0.0, float(actor["stamina"]) - dt * (1.0 + agility * 0.045))
		actor["phase"] = "approach"
		actor["lastMove"] = "advance"
		return
	if ranged and gap < desired_min:
		actor["x"] = float(actor["x"]) - float(actor["facing"]) * movement_speed * 0.72 * dt
		actor["stamina"] = maxf(0.0, float(actor["stamina"]) - dt * 0.6)
		actor["phase"] = "evade"
		actor["lastMove"] = "retreat"
		return
	if not ranged and gap > desired_max:
		actor["x"] = float(actor["x"]) + float(actor["facing"]) * movement_speed * dt
		actor["stamina"] = maxf(0.0, float(actor["stamina"]) - dt * (1.2 + agility * 0.05))
		actor["phase"] = "approach"
		actor["lastMove"] = "advance"
		return
	if float(actor["stamina"]) < 13.0:
		var rest_rate := 5.0 + endurance * 0.72 + discipline * 0.24 + float(bonuses.get("staminaRecovery", 0)) * 0.6
		actor["stamina"] = minf(100.0, float(actor["stamina"]) + dt * rest_rate)
		actor["phase"] = "recover"
		actor["lastMove"] = "recover"
		return
	if float(actor["balance"]) < 22.0:
		actor["balance"] = minf(100.0, float(actor["balance"]) + dt * (10.0 + endurance * 0.9))
		actor["phase"] = "recover"
		actor["lastMove"] = "regain-balance"
		return
	if float(actor["cooldown"]) > 0.0:
		var recovery_rate := 1.4 + endurance * 0.2 + float(bonuses.get("staminaRecovery", 0)) * 0.3
		actor["stamina"] = minf(100.0, float(actor["stamina"]) + dt * recovery_rate)
		if actor["phase"] not in ["attack", "hit", "evade", "parry", "stagger"]:
			actor["phase"] = "guard"
			actor["lastMove"] = "guard"
		return
	_perform_attack(actor, target, profile, gap)

func _perform_attack(attacker: Dictionary, defender: Dictionary, profile: Dictionary, gap: float) -> void:
	var agility := float(attacker.get("agility", 4))
	var technique := float(attacker.get("technique", 4))
	var strength := float(attacker.get("strength", 4))
	var perception := float(attacker.get("perception", 4))
	var defense := float(defender.get("defense", 3))
	var reflexes := float(defender.get("reflexes", 4))
	var attack_bonuses: Dictionary = attacker.get("skillBonuses", {})
	var defense_bonuses: Dictionary = defender.get("skillBonuses", {})
	var fatigue := 1.0 - (100.0 - float(attacker["stamina"])) / 230.0
	var tempo_bonus := float(attack_bonuses.get("tempo", 0))
	var pressure_bonus := float(attack_bonuses.get("pressure", 0))
	var parry_bonus := float(defense_bonuses.get("parry", 0))
	var evasion_bonus := float(defense_bonuses.get("evasion", 0))
	var guard_bonus := float(defense_bonuses.get("guardBonus", 0))
	var technique_bonus := float(attack_bonuses.get("techniqueDamage", 0))
	var weather_evasion := float(defender.get("weatherEvasion", 0.0))
	var hit_chance := clampf(0.75 + (technique + perception - reflexes - defense) * 0.011 + pressure_bonus * 0.001 - weather_evasion, 0.43, 0.94)
	var attack_speed := clampf(float(profile.get("interval", 1.0)) - agility * 0.032 - tempo_bonus * 0.035, 0.58, 1.65)
	var efficiency := clampf(float(attack_bonuses.get("staminaEfficiency", 0)) * 0.035, 0.0, 0.34)
	var stamina_cost := float(profile.get("staminaCost", 10.0)) * (1.0 - efficiency) + strength * 0.22
	attacker["cooldown"] = maxf(0.30, attack_speed / maxf(0.68, fatigue) + rng.randf_range(-0.09, 0.13))
	attacker["stamina"] = maxf(0.0, float(attacker["stamina"]) - stamina_cost)
	attacker["phase"] = "attack"
	attacker["phaseTime"] = 0.24
	attacker["attacks"] = int(attacker.get("attacks", 0)) + 1
	var ranged := bool(profile.get("ranged", false))
	var move_name := "shot" if ranged else "strike"
	attacker["lastMove"] = move_name

	# A guarded fighter can make a timed parry before the attack roll resolves.
	if not ranged and str(defender.get("phase", "guard")) == "guard" and float(defender.get("stamina", 0.0)) >= 12.0:
		var parry_chance := clampf(0.055 + float(defender.get("technique", 4)) * 0.012 + float(defender.get("reflexes", 4)) * 0.009 + parry_bonus * 0.004, 0.06, 0.42)
		if rng.randf() < parry_chance:
			defender["phase"] = "parry"
			defender["phaseTime"] = 0.22
			defender["riposteTime"] = 0.72
			attacker["phase"] = "stagger"
			attacker["phaseTime"] = 0.38
			attacker["cooldown"] = maxf(float(attacker["cooldown"]), 0.75)
			attacker["balance"] = maxf(0.0, float(attacker.get("balance", 100.0)) - 20.0 - parry_bonus)
			defender["stamina"] = maxf(0.0, float(defender["stamina"]) - 4.0)
			_emit("parry", "%s turns aside %s's attack and threatens a riposte." % [str(defender["name"]), str(attacker["name"])])
			return

	var dodge_chance := clampf(0.015 + (float(defender.get("agility", 4)) + reflexes - defense) * 0.013 + evasion_bonus * 0.004, 0.01, 0.30)
	if rng.randf() > hit_chance or rng.randf() < dodge_chance:
		defender["phase"] = "evade"
		defender["phaseTime"] = 0.32
		defender["stamina"] = maxf(0.0, float(defender["stamina"]) - 2.2)
		attacker["combo"] = 0
		attacker["balance"] = maxf(0.0, float(attacker.get("balance", 100.0)) - 2.0)
		_emit("evade", "%s slips clear of %s's %s." % [str(defender["name"]), str(attacker["name"]), move_name])
		return

	var damage_bonus := float(attack_bonuses.get(str(profile.get("skillKey", "damage")), 0))
	var base_damage := 2.0 + strength * 0.72 + technique * 0.22 + float(attacker.get("weaponDamage", 2))
	base_damage *= float(profile.get("damageScale", 1.0))
	base_damage += damage_bonus + technique_bonus
	var combo := mini(4, int(attacker.get("combo", 0)))
	var riposte := float(attacker.get("riposteTime", 0.0)) > 0.0
	if riposte:
		base_damage += 2.0 + float(attack_bonuses.get("riposte", 0))
		attacker["riposteTime"] = 0.0
	base_damage += combo * 0.65
	var guard_active := str(defender.get("phase", "guard")) == "guard"
	var effective_defense := defense * 0.36
	if guard_active:
		effective_defense += 2.0 + guard_bonus * 0.35
	var guard_pierce := float(attack_bonuses.get("guardPierce", 0))
	effective_defense = maxf(0.0, effective_defense - guard_pierce * 0.32)
	var damage := maxi(1, int(round((base_damage - effective_defense) * rng.randf_range(0.84, 1.18))))
	var weather_slip := rng.randf() < clampf(float(attacker.get("weatherSlip", 0.0)), 0.0, 0.2)
	var ranged_weather: Dictionary = attacker.get("weatherRanged", {})
	var ranged_type := "crossbow" if str(attacker.get("weaponType", "")) == "crossbow" else "bow"
	var ranged_drift := ranged and rng.randf() < clampf(float(ranged_weather.get(ranged_type, 0.0)), 0.0, 0.3)
	if weather_slip or ranged_drift:
		damage = maxi(1, int(floor(float(damage) * 0.5)))
	var critical_chance := clampf(0.04 + float(attacker.get("luck", 3)) * 0.012 + float(attack_bonuses.get("critChance", 0)) * 0.004, 0.04, 0.30)
	var critical := rng.randf() < critical_chance
	if critical:
		damage = maxi(1, int(round(float(damage) * (1.5 + float(attack_bonuses.get("critDamage", 0)) * 0.01))))
	var current_hp := int(defender.get("hp", 0))
	defender["hp"] = maxi(0, current_hp - damage)
	defender["phase"] = "hit"
	defender["phaseTime"] = 0.28
	defender["stamina"] = maxf(0.0, float(defender["stamina"]) - damage * 0.55)
	attacker["combo"] = mini(5, int(attacker.get("combo", 0)) + 1)
	attacker["hits"] = int(attacker.get("hits", 0)) + 1
	attacker["pressure"] = minf(100.0, float(attacker.get("pressure", 0.0)) + 7.0 + pressure_bonus)
	var balance_damage := 5.5 + float(attack_bonuses.get("balanceDamage", 0)) * 0.7 + strength * 0.25
	defender["balance"] = maxf(0.0, float(defender.get("balance", 100.0)) - balance_damage)
	var message := "%s %s %s for %d damage." % [str(attacker["name"]), "shoots" if ranged else "strikes", str(defender["name"]), damage]
	if critical:
		message += " CRITICAL HIT."
	if weather_slip:
		message += " The weather spoils the impact."
	if ranged_drift:
		message += " The wind throws the shot off line."
	if riposte:
		message += " RIPOSTE."
	_emit("hit", message)
	if float(defender["balance"]) < 22.0 and int(defender["hp"]) > 0:
		defender["phase"] = "stagger"
		defender["phaseTime"] = 0.38
		_emit("stagger", "%s reels under the pressure and loses balance." % str(defender["name"]))
	if int(defender["hp"]) <= 0:
		defender["phase"] = "fallen"
		_emit("fall", "%s is down." % str(defender["name"]))

func _emit(kind: String, message: String) -> void:
	var events: Array = battle.get("events", [])
	var event := {"time": float(battle.get("elapsed", 0.0)), "kind": kind, "text": message}
	events.append(event)
	while events.size() > 100:
		events.pop_front()
	battle["events"] = events
	battle["lastEvent"] = message
