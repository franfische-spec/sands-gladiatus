extends RefCounted
class_name CombatSimulator

const MIN_STEP := 0.05
const MAX_STEP := 0.20
const MELEE_RANGE := 58.0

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
	var players: Array = battle["players"]
	var enemies: Array = battle["enemies"]
	if not players.is_empty() and not enemies.is_empty():
		_advance_actor(players[0], enemies[0], dt)
		if int(enemies[0].get("hp", 0)) > 0:
			_advance_actor(enemies[0], players[0], dt)
	var player_alive := int(players[0].get("hp", 0)) > 0
	var enemy_alive := int(enemies[0].get("hp", 0)) > 0
	if not player_alive:
		battle["outcome"] = "enemies_win"
		_emit("defeat", str(players[0].get("name", "Your fighter")) + " falls to the sand.")
	elif not enemy_alive:
		battle["outcome"] = "players_win"
		_emit("victory", str(enemies[0].get("name", "The opponent")) + " is defeated.")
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
	actor["stamina"] = 100.0
	actor["maxStamina"] = 100.0
	actor["x"] = start_x
	actor["side"] = side
	actor["cooldown"] = 0.4 + rng.randf() * 0.4
	actor["phase"] = "guard"
	actor["phaseTime"] = 0.0
	actor["attacks"] = 0
	actor["facing"] = -1 if side == 1 else 1
	actor["weaponType"] = str(actor.get("weaponType", "melee"))
	actor["weaponDamage"] = int(actor.get("weaponDamage", 2))
	return actor

func _advance_actor(actor: Dictionary, target: Dictionary, dt: float) -> void:
	if int(actor.get("hp", 0)) <= 0 or int(target.get("hp", 0)) <= 0:
		return
	var gap := absf(float(target.get("x", 0.0)) - float(actor.get("x", 0.0)))
	var agility := float(actor.get("agility", 4))
	var endurance := float(actor.get("endurance", 4))
	var discipline := float(actor.get("discipline", 4))
	var speed := 50.0 + agility * 4.0
	actor["facing"] = 1 if float(target["x"]) > float(actor["x"]) else -1
	actor["phaseTime"] = maxf(0.0, float(actor.get("phaseTime", 0.0)) - dt)
	actor["cooldown"] = maxf(0.0, float(actor.get("cooldown", 0.0)) - dt)
	if float(actor["phaseTime"]) <= 0.0:
		if actor["phase"] in ["attack", "hit", "evade"]:
			actor["phase"] = "recover"
			actor["phaseTime"] = 0.22
		elif actor["phase"] == "recover":
			actor["phase"] = "guard"
	if gap > MELEE_RANGE:
		actor["x"] = float(actor["x"]) + float(actor["facing"]) * speed * dt
		actor["stamina"] = maxf(0.0, float(actor["stamina"]) - dt * (1.4 + agility * 0.06))
		actor["phase"] = "approach"
		return
	if float(actor["stamina"]) < 13.0:
		actor["stamina"] = minf(100.0, float(actor["stamina"]) + dt * (5.0 + endurance * 0.75 + discipline * 0.2))
		actor["phase"] = "recover"
		return
	if float(actor["cooldown"]) > 0.0:
		actor["stamina"] = minf(100.0, float(actor["stamina"]) + dt * (1.4 + endurance * 0.2))
		if actor["phase"] not in ["attack", "hit", "evade"]:
			actor["phase"] = "guard"
		return
	_perform_attack(actor, target)

func _perform_attack(attacker: Dictionary, defender: Dictionary) -> void:
	var agility := float(attacker.get("agility", 4))
	var technique := float(attacker.get("technique", 4))
	var strength := float(attacker.get("strength", 4))
	var perception := float(attacker.get("perception", 4))
	var defense := float(defender.get("defense", 3))
	var reflexes := float(defender.get("reflexes", 4))
	var fatigue := 1.0 - (100.0 - float(attacker["stamina"])) / 230.0
	var hit_chance := clampf(0.76 + (technique + perception - reflexes - defense) * 0.012, 0.48, 0.94)
	var attack_speed := clampf(1.45 - agility * 0.055, 0.62, 1.30)
	var stamina_cost := 10.0 + strength * 0.35
	attacker["cooldown"] = attack_speed / maxf(0.72, fatigue) + rng.randf_range(-0.08, 0.12)
	attacker["stamina"] = maxf(0.0, float(attacker["stamina"]) - stamina_cost)
	attacker["phase"] = "attack"
	attacker["phaseTime"] = 0.28
	attacker["attacks"] = int(attacker.get("attacks", 0)) + 1
	if rng.randf() > hit_chance:
		defender["phase"] = "evade"
		defender["phaseTime"] = 0.34
		_emit("evade", "%s slips outside %s's attack." % [str(defender["name"]), str(attacker["name"])])
		return
	var base_damage := 2.0 + strength * 0.72 + technique * 0.22 + float(attacker.get("weaponDamage", 2))
	var armor := defense * 0.38
	var damage := maxi(1, int(round((base_damage - armor) * rng.randf_range(0.84, 1.18))))
	var current_hp := int(defender.get("hp", 0))
	defender["hp"] = maxi(0, current_hp - damage)
	defender["phase"] = "hit"
	defender["phaseTime"] = 0.30
	defender["stamina"] = maxf(0.0, float(defender["stamina"]) - damage * 0.6)
	_emit("hit", "%s lands a strike on %s (%d)." % [str(attacker["name"]), str(defender["name"]), damage])
	if int(defender["hp"]) <= 0:
		defender["phase"] = "fallen"
		_emit("fall", "%s is down." % str(defender["name"]))

func _emit(kind: String, message: String) -> void:
	var events: Array = battle.get("events", [])
	var event := {"time": float(battle.get("elapsed", 0.0)), "kind": kind, "text": message}
	events.append(event)
	while events.size() > 80:
		events.pop_front()
	battle["events"] = events
	battle["lastEvent"] = message
