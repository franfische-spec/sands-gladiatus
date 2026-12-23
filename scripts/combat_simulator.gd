extends RefCounted
class_name CombatSimulator

const MIN_STEP := 0.05
const MAX_STEP := 0.20
# Watched and skipped fights must advance through identical time steps.
const LIVE_STEP := 0.05
const SKIP_STEP_LIMIT := 12000
const BASE_MELEE_RANGE := 58.0
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const COMBAT_PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")
const STAGE2_ANIMATION_SCRIPT = preload("res://scripts/combat_animation_library.gd")

var rng := RandomNumberGenerator.new()
var battle: Dictionary = {}

func start_bout(player_source: Dictionary, enemy_source: Dictionary, seed_value: int = 0) -> Dictionary:
	var result := start_team_bout([player_source], [enemy_source], seed_value, "duel")
	return battle if bool(result.get("ok", false)) else result

func start_beast_encounter(
	fighter_source: Dictionary,
	beast_source: Dictionary,
	seed_value: int = 0,
	beast_weather: Dictionary = {}
) -> Dictionary:
	if is_active():
		return {"ok": false, "reason": "battle-active"}
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter_source):
		return {"ok": false, "reason": "invalid-fighter"}
	var fighter_id := str(fighter_source.get("id", "")).strip_edges()
	if fighter_id.is_empty():
		return {"ok": false, "reason": "missing-fighter-id"}
	if bool(fighter_source.get("fallen", false)) or bool(fighter_source.get("freed", false)) or bool(fighter_source.get("executed", false)) or int(fighter_source.get("injured", 0)) > 0:
		return {"ok": false, "reason": "fighter-unavailable"}
	if int(fighter_source.get("hp", fighter_source.get("maxHp", 40))) <= 0:
		return {"ok": false, "reason": "fighter-defeated"}
	var beast := BEAST_RULES_SCRIPT.normalize_profile(beast_source)
	if beast.is_empty():
		return {"ok": false, "reason": "invalid-beast-profile"}
	beast["id"] = "beast:%s" % str(beast.get("id", "unknown"))
	if str(beast["id"]) == fighter_id:
		return {"ok": false, "reason": "duplicate-combatant-id"}
	rng.seed = seed_value if seed_value != 0 else int(Time.get_ticks_usec())
	var fighter := _prepare_actor(fighter_source, 0, 260.0, 185.0)
	beast["side"] = 1
	beast["x"] = 760.0
	beast["y"] = 185.0
	beast["facing"] = -1
	beast["phase"] = "approach"
	beast["phaseTime"] = 0.0
	beast["stamina"] = 100.0
	beast["maxStamina"] = 100.0
	beast["balance"] = 100.0
	beast["agility"] = 4
	beast["reflexes"] = 3
	beast["technique"] = 3
	beast["perception"] = 3
	beast["vitality"] = 5
	beast["skillBonuses"] = {}
	beast["combatMemory"] = {}
	beast["combo"] = 0
	beast["pressure"] = 0.0
	beast["attacks"] = 0
	beast["hits"] = 0
	beast["beastActionState"] = "approach"
	beast["beastActionTime"] = 0.0
	beast["beastCooldown"] = 0.25
	beast["beastWeatherSlip"] = clampf(float(beast_weather.get("slip", 0.0)), 0.0, 0.2)
	beast["weatherEvasion"] = clampf(float(beast_weather.get("evasion", 0.0)), -0.1, 0.1)
	beast["lastMove"] = "approach"
	battle = {
		"elapsed": 0.0,
		"phase": "combat",
		"outcome": "ongoing",
		"formatId": "beast_encounter",
		"teamBattle": false,
		"beastEncounter": true,
		"playerCount": 1,
		"enemyCount": 1,
		"playerSurvivors": 1,
		"enemySurvivors": 1,
		"players": [fighter],
		"enemies": [beast],
		"events": [],
		"eventSequence": 0,
		"lastEvent": "The beast is brought into the arena.",
		"paused": false
	}
	_emit("beast-encounter-start", "%s faces %s in a single-beast encounter." % [
		str(fighter.get("name", "The gladiator")),
		str(beast.get("name", "The beast"))
	], fighter_id, str(beast.get("id", "")))
	return {"ok": true, "formatId": "beast_encounter", "battle": battle}

func start_team_bout(player_sources: Array, enemy_sources: Array, seed_value: int = 0, format_id: String = "pairs") -> Dictionary:
	var expected := _expected_format_counts(format_id)
	if expected.x <= 0 or expected.y <= 0:
		return {"ok": false, "reason": "unsupported-format", "formatId": format_id}
	if player_sources.size() != expected.x or enemy_sources.size() != expected.y:
		return {"ok": false, "reason": "roster-size", "formatId": format_id, "requiredPlayers": expected.x, "requiredEnemies": expected.y, "availablePlayers": player_sources.size(), "availableEnemies": enemy_sources.size()}
	rng.seed = seed_value if seed_value != 0 else int(Time.get_ticks_usec())
	var used_ids: Dictionary = {}
	var player_actors: Array = []
	var enemy_actors: Array = []
	for index in range(player_sources.size()):
		if not (player_sources[index] is Dictionary):
			return {"ok": false, "reason": "invalid-fighter", "side": "players", "index": index}
		var source: Dictionary = player_sources[index]
		if BEAST_RULES_SCRIPT.is_beast_actor(source):
			return {"ok": false, "reason": "beast-rules-primitive-only", "side": "players", "index": index}
		var fighter_id := str(source.get("id", ""))
		if fighter_id.is_empty():
			return {"ok": false, "reason": "missing-fighter-id", "side": "players", "index": index}
		if used_ids.has(fighter_id):
			return {"ok": false, "reason": "duplicate-fighter-id", "fighterId": fighter_id}
		if bool(source.get("fallen", false)) or bool(source.get("freed", false)) or bool(source.get("executed", false)) or int(source.get("injured", 0)) > 0:
			return {"ok": false, "reason": "fighter-unavailable", "fighterId": fighter_id}
		if int(source.get("hp", source.get("maxHp", 40))) <= 0:
			return {"ok": false, "reason": "fighter-defeated", "fighterId": fighter_id}
		used_ids[fighter_id] = true
		var lane_spacing := 76.0 if player_sources.size() <= 3 else 40.0 if player_sources.size() >= 5 else 38.0
		var horizontal_lane_spacing := 110.0 if player_sources.size() == 3 else 64.0 if player_sources.size() >= 5 else 48.0 if player_sources.size() == 4 else 64.0 if player_sources.size() == 2 else 0.0
		var lane_y := 185.0 + (float(index) - float(player_sources.size() - 1) * 0.5) * lane_spacing
		var horizontal_offset := (float(index) - float(player_sources.size() - 1) * 0.5) * horizontal_lane_spacing
		var player_actor := _prepare_actor(source, 0, 260.0 + horizontal_offset, lane_y)
		player_actor["teamLane"] = index
		player_actors.append(player_actor)
	for index in range(enemy_sources.size()):
		if not (enemy_sources[index] is Dictionary):
			return {"ok": false, "reason": "invalid-fighter", "side": "enemies", "index": index}
		var source: Dictionary = enemy_sources[index]
		if BEAST_RULES_SCRIPT.is_beast_actor(source):
			return {"ok": false, "reason": "beast-rules-primitive-only", "side": "enemies", "index": index}
		var fighter_id := str(source.get("id", ""))
		if fighter_id.is_empty():
			return {"ok": false, "reason": "missing-fighter-id", "side": "enemies", "index": index}
		if used_ids.has(fighter_id):
			return {"ok": false, "reason": "duplicate-fighter-id", "fighterId": fighter_id}
		if bool(source.get("fallen", false)) or bool(source.get("freed", false)) or bool(source.get("executed", false)) or int(source.get("injured", 0)) > 0:
			return {"ok": false, "reason": "fighter-unavailable", "fighterId": fighter_id}
		if int(source.get("hp", source.get("maxHp", 40))) <= 0:
			return {"ok": false, "reason": "fighter-defeated", "fighterId": fighter_id}
		used_ids[fighter_id] = true
		var lane_spacing := 76.0 if enemy_sources.size() <= 3 else 40.0 if enemy_sources.size() >= 5 else 38.0
		var horizontal_lane_spacing := 110.0 if enemy_sources.size() == 3 else 64.0 if enemy_sources.size() >= 5 else 48.0 if enemy_sources.size() == 4 else 64.0 if enemy_sources.size() == 2 else 0.0
		var lane_y := 185.0 + (float(index) - float(enemy_sources.size() - 1) * 0.5) * lane_spacing
		var horizontal_offset := (float(index) - float(enemy_sources.size() - 1) * 0.5) * horizontal_lane_spacing
		var enemy_actor := _prepare_actor(source, 1, 760.0 + horizontal_offset, lane_y)
		enemy_actor["teamLane"] = index
		enemy_actors.append(enemy_actor)
	battle = {
		"elapsed": 0.0,
		"phase": "combat",
		"outcome": "ongoing",
		"formatId": format_id,
		"teamBattle": player_actors.size() > 1 or enemy_actors.size() > 1,
		"playerCount": player_actors.size(),
		"enemyCount": enemy_actors.size(),
		"playerSurvivors": player_actors.size(),
		"enemySurvivors": enemy_actors.size(),
		"players": player_actors,
		"enemies": enemy_actors,
		"bondRescueCooldowns": {},
		"events": [],
		"eventSequence": 0,
		"lastEvent": "The gates open. Both sides assess the opposing line.",
		"paused": false
	}
	return {"ok": true, "formatId": format_id, "battle": battle}

func start_free_for_all(faction_sources: Array, seed_value: int = 0) -> Dictionary:
	if faction_sources.size() < 3 or faction_sources.size() > 8:
		return {"ok": false, "reason": "invalid-factions", "requiredFactions": 3, "availableFactions": faction_sources.size()}
	rng.seed = seed_value if seed_value != 0 else int(Time.get_ticks_usec())
	var used_faction_ids: Dictionary = {}
	var used_fighter_ids: Dictionary = {}
	var all_actors: Array = []
	var player_actors: Array = []
	var rival_actors: Array = []
	var faction_records: Array = []
	for faction_index in range(faction_sources.size()):
		if not (faction_sources[faction_index] is Dictionary):
			return {"ok": false, "reason": "invalid-faction", "index": faction_index}
		var faction_source: Dictionary = faction_sources[faction_index]
		var faction_id := str(faction_source.get("id", ""))
		var faction_name := str(faction_source.get("name", "Rival House"))
		var fighter_sources: Array = faction_source.get("fighters", [])
		if faction_id.is_empty():
			return {"ok": false, "reason": "missing-faction-id", "index": faction_index}
		if used_faction_ids.has(faction_id):
			return {"ok": false, "reason": "duplicate-faction-id", "factionId": faction_id}
		if fighter_sources.is_empty() or fighter_sources.size() > 8:
			return {"ok": false, "reason": "invalid-faction-roster", "factionId": faction_id, "fighterCount": fighter_sources.size()}
		used_faction_ids[faction_id] = true
		var angle := -PI * 0.5 + TAU * float(faction_index) / float(faction_sources.size())
		var radial_center := Vector2(512.0 + cos(angle) * 220.0, 185.0 + sin(angle) * 92.0)
		var tangent := Vector2(-sin(angle), cos(angle))
		var faction_actors: Array = []
		for fighter_index in range(fighter_sources.size()):
			if not (fighter_sources[fighter_index] is Dictionary):
				return {"ok": false, "reason": "invalid-fighter", "factionId": faction_id, "index": fighter_index}
			var source: Dictionary = fighter_sources[fighter_index]
			if BEAST_RULES_SCRIPT.is_beast_actor(source):
				return {"ok": false, "reason": "beast-rules-primitive-only", "factionId": faction_id, "index": fighter_index}
			var fighter_id := str(source.get("id", ""))
			if fighter_id.is_empty():
				return {"ok": false, "reason": "missing-fighter-id", "factionId": faction_id, "index": fighter_index}
			if used_fighter_ids.has(fighter_id):
				return {"ok": false, "reason": "duplicate-fighter-id", "fighterId": fighter_id}
			if bool(source.get("fallen", false)) or bool(source.get("freed", false)) or bool(source.get("executed", false)) or int(source.get("injured", 0)) > 0:
				return {"ok": false, "reason": "fighter-unavailable", "fighterId": fighter_id}
			if int(source.get("hp", source.get("maxHp", 40))) <= 0:
				return {"ok": false, "reason": "fighter-defeated", "fighterId": fighter_id}
			used_fighter_ids[fighter_id] = true
			var lane_offset := (float(fighter_index) - float(fighter_sources.size() - 1) * 0.5) * 24.0
			var spawn_position := radial_center + tangent * lane_offset
			var actor := _prepare_actor(source, faction_index, spawn_position.x, spawn_position.y)
			actor["factionId"] = faction_id
			actor["factionName"] = faction_name
			actor["side"] = faction_index
			faction_actors.append(actor)
			all_actors.append(actor)
			if faction_index == 0:
				player_actors.append(actor)
			else:
				rival_actors.append(actor)
		var fighter_ids: Array[String] = []
		for faction_actor in faction_actors:
			fighter_ids.append(str(faction_actor.get("id", "")))
		faction_records.append({
			"id": faction_id,
			"name": faction_name,
			"actorIds": fighter_ids,
			"initialCount": faction_actors.size()
		})
	battle = {
		"elapsed": 0.0,
		"phase": "combat",
		"outcome": "ongoing",
		"formatId": "free_for_all",
		"teamBattle": true,
		"freeForAll": true,
		"playerFactionId": str(faction_records[0].get("id", "")),
		"playerCount": player_actors.size(),
		"enemyCount": rival_actors.size(),
		"playerSurvivors": player_actors.size(),
		"enemySurvivors": rival_actors.size(),
		"players": player_actors,
		"enemies": rival_actors,
		"allActors": all_actors,
		"factions": faction_records,
		"bondRescueCooldowns": {},
		"events": [],
		"eventSequence": 0,
		"lastEvent": "The gates rise. Every house enters the Crucible.",
		"paused": false
	}
	_emit("start", "The Grand Crucible begins with %d rival factions." % faction_sources.size())
	return {"ok": true, "formatId": "free_for_all", "factionCount": faction_sources.size(), "battle": battle}

func _expected_format_counts(format_id: String) -> Vector2i:
	match format_id:
		"duel":
			return Vector2i(1, 1)
		"pairs":
			return Vector2i(2, 2)
		"triple_melee":
			return Vector2i(3, 3)
		"grand_melee":
			return Vector2i(5, 5)
		"arena_champion":
			return Vector2i(3, 1)
	var encoded := ""
	var maximum_per_side := 0
	if format_id.begins_with("teams_"):
		encoded = format_id.substr(6)
		maximum_per_side = 5
	elif format_id.begins_with("custom_"):
		encoded = format_id.substr(7)
		maximum_per_side = 8
	else:
		return Vector2i.ZERO
	if encoded.ends_with("_boss"):
		encoded = encoded.substr(0, encoded.length() - 5)
	var separator := encoded.find("v")
	if separator <= 0 or separator >= encoded.length() - 1:
		return Vector2i.ZERO
	var player_text := encoded.substr(0, separator)
	var enemy_text := encoded.substr(separator + 1)
	if not player_text.is_valid_int() or not enemy_text.is_valid_int():
		return Vector2i.ZERO
	var player_count := int(player_text)
	var enemy_count := int(enemy_text)
	if player_count < 1 or player_count > maximum_per_side or enemy_count < 1 or enemy_count > maximum_per_side:
		return Vector2i.ZERO
	return Vector2i(player_count, enemy_count)

func step(delta_seconds: float) -> Dictionary:
	if battle.is_empty() or battle.get("outcome", "ongoing") != "ongoing" or battle.get("paused", false):
		return battle
	var dt := clampf(delta_seconds, MIN_STEP, MAX_STEP)
	if bool(battle.get("beastEncounter", false)):
		battle["elapsed"] = float(battle.get("elapsed", 0.0)) + dt
		return _step_beast_encounter(dt)
	var players: Array = battle.get("players", [])
	var enemies: Array = battle.get("enemies", [])
	if players.is_empty() or enemies.is_empty():
		return battle
	var acting_order: Array = []
	if bool(battle.get("freeForAll", false)):
		var all_actors_for_targets: Array = battle.get("allActors", [])
		for actor in all_actors_for_targets:
			if int(actor.get("hp", 0)) <= 0:
				continue
			var targets: Array = []
			for candidate in all_actors_for_targets:
				if int(candidate.get("hp", 0)) > 0 and str(candidate.get("factionId", "")) != str(actor.get("factionId", "")):
					targets.append(candidate)
			acting_order.append({"actor": actor, "targets": targets})
	else:
		for actor in players:
			if int(actor.get("hp", 0)) > 0:
				acting_order.append({"actor": actor, "targets": enemies})
		for actor in enemies:
			if int(actor.get("hp", 0)) > 0:
				acting_order.append({"actor": actor, "targets": players})
	acting_order.sort_custom(func(left: Dictionary, right: Dictionary) -> bool:
		var left_actor: Dictionary = left["actor"]
		var right_actor: Dictionary = right["actor"]
		var left_seed := float(left_actor.get("initiativeSeed", 0.0))
		var right_seed := float(right_actor.get("initiativeSeed", 0.0))
		if is_equal_approx(left_seed, right_seed):
			return str(left_actor.get("id", "")) < str(right_actor.get("id", ""))
		return left_seed < right_seed
	)
	# Stage 2 contact moments (280/300 ms) can fall inside a 50 ms live tick.
	# Split only at pending contact boundaries so every actor shares the same
	# sub-step and events are timestamped at the authored contact moment.
	var remaining_dt := dt
	var substep_guard := 0
	while remaining_dt > 0.000001 and substep_guard < 24:
		var sub_dt := _next_stage2_contact_slice(acting_order, remaining_dt)
		if sub_dt <= 0.000001:
			sub_dt = minf(remaining_dt, 0.00001)
		battle["elapsed"] = float(battle.get("elapsed", 0.0)) + sub_dt
		for entry in acting_order:
			var actor: Dictionary = entry["actor"]
			if int(actor.get("hp", 0)) <= 0:
				continue
			var target := _select_target(actor, entry["targets"])
			if target.is_empty():
				continue
			_advance_actor(actor, target, sub_dt)
		remaining_dt = maxf(0.0, remaining_dt - sub_dt)
		substep_guard += 1
	if bool(battle.get("freeForAll", false)):
		var all_actors_for_result: Array = battle.get("allActors", [])
		var player_faction_id := str(battle.get("playerFactionId", "ludus"))
		players = []
		enemies = []
		var standing_factions: Dictionary = {}
		for actor in all_actors_for_result:
			if str(actor.get("factionId", "")) == player_faction_id:
				players.append(actor)
			else:
				enemies.append(actor)
			if int(actor.get("hp", 0)) > 0:
				standing_factions[str(actor.get("factionId", ""))] = true
		var player_survivors := _alive_count(players)
		var enemy_survivors := _alive_count(enemies)
		battle["allActors"] = all_actors_for_result
		battle["players"] = players
		battle["enemies"] = enemies
		battle["playerSurvivors"] = player_survivors
		battle["enemySurvivors"] = enemy_survivors
		if standing_factions.size() <= 1:
			battle["phase"] = "result"
			if standing_factions.is_empty():
				battle["outcome"] = "draw"
				_emit("draw", "Every house is left defeated in the Crucible.")
			else:
				var winner_id := str(standing_factions.keys()[0])
				battle["winnerFactionId"] = winner_id
				var winner_name := winner_id
				for faction_record in battle.get("factions", []):
					if str(faction_record.get("id", "")) == winner_id:
						winner_name = str(faction_record.get("name", winner_id))
						break
				if winner_id == player_faction_id:
					battle["outcome"] = "players_win"
					_emit("victory", "%s stands alone in the Crucible." % winner_name)
				else:
					battle["outcome"] = "enemies_win"
					_emit("defeat", "%s defeats every rival house." % winner_name)
		return battle
	var player_survivors := _alive_count(players)
	var enemy_survivors := _alive_count(enemies)
	battle["players"] = players
	battle["enemies"] = enemies
	battle["playerSurvivors"] = player_survivors
	battle["enemySurvivors"] = enemy_survivors
	if player_survivors == 0 and enemy_survivors == 0:
		battle["outcome"] = "draw"
		battle["phase"] = "result"
		_emit("draw", "Both sides are left defeated in the sand.")
	elif player_survivors == 0:
		battle["outcome"] = "enemies_win"
		battle["phase"] = "result"
		_emit("defeat", "The last gladiator of your house falls.")
	elif enemy_survivors == 0:
		battle["outcome"] = "players_win"
		battle["phase"] = "result"
		_emit("victory", "The opposing line is defeated.")
	return battle

func _step_beast_encounter(dt: float) -> Dictionary:
	var players: Array = battle.get("players", [])
	var beasts: Array = battle.get("enemies", [])
	if players.size() != 1 or beasts.size() != 1:
		battle["outcome"] = "draw"
		battle["phase"] = "result"
		_emit("draw", "The single-beast encounter has an invalid combatant roster.")
		return battle
	var fighter: Dictionary = players[0]
	var beast: Dictionary = beasts[0]
	if int(fighter.get("hp", 0)) > 0 and int(beast.get("hp", 0)) > 0:
		_advance_actor(fighter, beast, dt)
	if int(beast.get("hp", 0)) > 0 and int(fighter.get("hp", 0)) > 0:
		_advance_beast_actor(beast, fighter, dt)
	players[0] = fighter
	beasts[0] = beast
	battle["players"] = players
	battle["enemies"] = beasts
	battle["playerSurvivors"] = 1 if int(fighter.get("hp", 0)) > 0 else 0
	battle["enemySurvivors"] = 1 if int(beast.get("hp", 0)) > 0 else 0
	if int(fighter.get("hp", 0)) <= 0 and int(beast.get("hp", 0)) <= 0:
		battle["outcome"] = "draw"
		battle["phase"] = "result"
		_emit("draw", "Both combatants fall in the sand.")
	elif int(fighter.get("hp", 0)) <= 0:
		battle["outcome"] = "enemies_win"
		battle["phase"] = "result"
		_emit("defeat", "%s is defeated by %s." % [str(fighter.get("name", "The gladiator")), str(beast.get("name", "the beast"))])
	elif int(beast.get("hp", 0)) <= 0:
		battle["outcome"] = "players_win"
		battle["phase"] = "result"
		_emit("victory", "%s defeats %s." % [str(fighter.get("name", "The gladiator")), str(beast.get("name", "the beast"))])
	return battle

func _advance_beast_actor(beast: Dictionary, fighter: Dictionary, dt: float) -> void:
	if int(beast.get("hp", 0)) <= 0 or int(fighter.get("hp", 0)) <= 0:
		return
	var action_state := str(beast.get("beastActionState", "approach"))
	var phase := str(beast.get("phase", "approach"))
	if phase in ["hit", "stagger"]:
		beast["phaseTime"] = maxf(0.0, float(beast.get("phaseTime", 0.0)) - dt)
		if float(beast["phaseTime"]) > 0.0:
			return
		beast["phase"] = "recover" if action_state == "recovery" else "approach"
		if action_state == "windup":
			beast["beastActionState"] = "approach"
			beast["beastActionTime"] = 0.0
			beast["beastCooldown"] = maxf(float(beast.get("beastCooldown", 0.0)), 0.35)
			action_state = "approach"
	var cooldown := maxf(0.0, float(beast.get("beastCooldown", 0.0)) - dt)
	beast["beastCooldown"] = cooldown
	if action_state == "windup":
		var windup_remaining := maxf(0.0, float(beast.get("beastActionTime", 0.0)) - dt)
		beast["beastActionTime"] = windup_remaining
		beast["phaseTime"] = windup_remaining
		if windup_remaining > 0.0:
			return
		var attack_profile: Dictionary = BEAST_RULES_SCRIPT.attack_profile(beast)
		if _distance(beast, fighter) <= float(BEAST_RULES_SCRIPT.movement_profile(beast).get("attackReach", 0.0)):
			_resolve_beast_attack(beast, fighter, attack_profile)
		beast["beastActionState"] = "recovery"
		beast["beastActionTime"] = float(attack_profile.get("recovery", 0.3))
		beast["phase"] = "recover"
		beast["phaseTime"] = float(attack_profile.get("recovery", 0.3))
		return
	if action_state == "recovery":
		var recovery_remaining := maxf(0.0, float(beast.get("beastActionTime", 0.0)) - dt)
		beast["beastActionTime"] = recovery_remaining
		beast["phaseTime"] = recovery_remaining
		if recovery_remaining <= 0.0:
			beast["beastActionState"] = "approach"
			beast["phase"] = "approach"
		return
	var movement: Dictionary = BEAST_RULES_SCRIPT.movement_profile(beast)
	var attack: Dictionary = BEAST_RULES_SCRIPT.attack_profile(beast)
	if movement.is_empty() or attack.is_empty():
		return
	var gap := _distance(beast, fighter)
	var reach := float(movement.get("attackReach", 0.0))
	if gap > reach:
		var current := Vector2(float(beast.get("x", 0.0)), float(beast.get("y", 0.0)))
		var target := Vector2(float(fighter.get("x", 0.0)), float(fighter.get("y", 0.0)))
		var direction := current.direction_to(target)
		var travel := BEAST_RULES_SCRIPT.movement_step_distance(beast, dt)
		var next_position := current + direction * travel
		beast["x"] = clampf(next_position.x, 40.0, 984.0)
		beast["y"] = clampf(next_position.y, 48.0, 322.0)
		beast["facing"] = 1 if target.x > current.x else -1
		beast["phase"] = "approach"
		beast["lastMove"] = str(movement.get("style", "approach"))
		return
	if BEAST_RULES_SCRIPT.can_attack(beast, gap, cooldown):
		beast["beastActionState"] = "windup"
		beast["beastActionTime"] = float(attack.get("windup", 0.2))
		beast["beastCooldown"] = float(attack.get("interval", 1.0))
		beast["phase"] = "attack"
		beast["phaseTime"] = float(attack.get("windup", 0.2))
		beast["lastMove"] = str(attack.get("style", "strike"))
		_emit("beast-telegraph", "%s prepares a %s." % [
			str(beast.get("name", "The beast")),
			str(attack.get("style", "strike")).replace("-", " ")
		], str(beast.get("id", "")), str(fighter.get("id", "")), {
			"attackStyle": str(attack.get("style", "strike")),
			"windup": float(attack.get("windup", 0.2)),
			"reach": reach
		})

func _resolve_beast_attack(beast: Dictionary, fighter: Dictionary, attack_profile: Dictionary) -> void:
	var attacking_beast: Dictionary = beast
	var strength_penalty := maxi(0, int(beast.get("enemyWeakening", 0)))
	if strength_penalty > 0:
		attacking_beast = beast.duplicate(true)
		attacking_beast["strength"] = maxi(1, int(attacking_beast.get("strength", 1)) - strength_penalty)
		beast["enemyWeakening"] = 0
	var resolution := BEAST_RULES_SCRIPT.resolve_beast_attack(
		attacking_beast,
		fighter,
		rng.randf_range(0.0, 3.999),
		rng.randf(),
		rng.randf(),
		float(beast.get("beastWeatherSlip", 0.0))
	)
	if not bool(resolution.get("ok", false)):
		return
	beast["attacks"] = int(beast.get("attacks", 0)) + 1
	var attack_style := str(attack_profile.get("style", "strike"))
	if bool(resolution.get("evaded", false)):
		fighter["phase"] = "evade"
		fighter["phaseTime"] = 0.28
		fighter["stamina"] = maxf(0.0, float(fighter.get("stamina", 0.0)) - 2.2)
		beast["lastMove"] = "missed-%s" % attack_style
		_emit("evade", "%s evades %s's %s." % [
			str(fighter.get("name", "The gladiator")),
			str(beast.get("name", "the beast")),
			attack_style.replace("-", " ")
		], str(fighter.get("id", "")), str(beast.get("id", "")), {
			"beastAttack": true,
			"attackStyle": attack_style,
			"damage": 0,
			"strengthPenalty": strength_penalty
		})
		return
	var damage := int(resolution.get("damage", 0))
	var old_hp := int(fighter.get("hp", 0))
	fighter["hp"] = maxi(0, old_hp - damage)
	fighter["stamina"] = maxf(0.0, float(fighter.get("stamina", 0.0)) - float(damage) * 0.55)
	fighter["balance"] = maxf(0.0, float(fighter.get("balance", 100.0)) - 5.5 - float(beast.get("strength", 1)) * 0.25)
	beast["hits"] = int(beast.get("hits", 0)) + 1
	var injury_events: Array = fighter.get("injuryEvents", [])
	if damage >= 3 and int(fighter["hp"]) > 0:
		injury_events.append({
			"damage": damage,
			"vitality": float(fighter.get("vitality", 4)),
			"typeRoll": rng.randf(),
			"scarRoll": rng.randf(),
			"scarTypeRoll": rng.randf()
		})
	fighter["injuryEvents"] = injury_events
	var details := {
		"damage": damage,
		"maxHp": int(fighter.get("maxHp", old_hp)),
		"beastAttack": true,
		"attackStyle": attack_style,
		"guarded": bool(resolution.get("guarded", false)),
		"weatherSlip": bool(resolution.get("slipped", false)),
		"strengthPenalty": strength_penalty
	}
	fighter["phase"] = "fallen" if int(fighter["hp"]) <= 0 else "hit"
	fighter["phaseTime"] = 0.28
	var message := "%s lands a %s on %s for %d damage." % [
		str(beast.get("name", "The beast")),
		attack_style.replace("-", " "),
		str(fighter.get("name", "the gladiator")),
		damage
	]
	if bool(resolution.get("guarded", false)):
		message += " The guard blunts the impact."
	if bool(resolution.get("slipped", false)):
		message += " The wet footing spoils part of the blow."
	_emit("hit", message, str(beast.get("id", "")), str(fighter.get("id", "")), details)
	if int(fighter["hp"]) > 0 and float(fighter["balance"]) < 22.0:
		fighter["phase"] = "stagger"
		fighter["phaseTime"] = 0.38
		_emit("stagger", "%s reels under the beast's attack." % str(fighter.get("name", "The gladiator")), str(beast.get("id", "")), str(fighter.get("id", "")), details)
	if int(fighter["hp"]) <= 0:
		_emit("fall", "%s falls beneath %s." % [str(fighter.get("name", "The gladiator")), str(beast.get("name", "the beast"))], str(beast.get("id", "")), str(fighter.get("id", "")), details)

func resolve_to_end(step_limit: int = SKIP_STEP_LIMIT) -> bool:
	if not is_active():
		return false
	set_paused(false)
	var steps := 0
	while is_active() and steps < step_limit:
		step(LIVE_STEP)
		steps += 1
	return not is_active()

func set_paused(value: bool) -> void:
	if not battle.is_empty():
		battle["paused"] = value

func set_actor_order(fighter_id: String, order: String, target_id: String = "") -> Dictionary:
	if battle.is_empty() or battle.get("outcome", "ongoing") != "ongoing":
		return {"ok": false, "reason": "battle-ended"}
	if order not in ["autonomous", "advance", "retreat", "guard", "hold", "sidearm", "ranged", "reload", "signature", "feint", "technique"]:
		return {"ok": false, "reason": "invalid-order"}
	var found_side := ""
	var actor_index := -1
	for side_key in ["players", "enemies"]:
		var actors: Array = battle.get(side_key, [])
		for index in range(actors.size()):
			if str(actors[index].get("id", "")) == fighter_id:
				found_side = side_key
				actor_index = index
				break
		if actor_index >= 0:
			break
	if actor_index < 0:
		return {"ok": false, "reason": "fighter-not-found"}
	var opposing_key := "enemies" if found_side == "players" else "players"
	if not target_id.is_empty():
		var target_found := false
		for opponent in battle.get(opposing_key, []):
			if str(opponent.get("id", "")) == target_id and int(opponent.get("hp", 0)) > 0:
				target_found = true
				break
		if not target_found:
			return {"ok": false, "reason": "invalid-target"}
	var actors: Array = battle.get(found_side, [])
	var actor: Dictionary = actors[actor_index]
	if int(actor.get("hp", 0)) <= 0:
		return {"ok": false, "reason": "fighter-defeated"}
	var specialist_actor := _is_specialist_action_actor(actor)
	if order == "feint" and (not specialist_actor or found_side != "players"):
		return {"ok": false, "reason": "specialist-action-unavailable"}
	if order == "technique" and not specialist_actor:
		return {"ok": false, "reason": "specialist-action-unavailable"}
	if order in ["sidearm", "ranged", "reload", "signature", "technique"]:
		var solo_bout := not bool(battle.get("teamBattle", false)) and not bool(battle.get("freeForAll", false))
		var primary_weapon_type := str(actor.get("weaponType", "melee"))
		if order in ["signature", "technique"] and specialist_actor:
			if found_side != "players":
				return {"ok": false, "reason": "player-only-order"}
			var specialist_profile := _weapon_profile(actor)
			var specialist_bonuses: Dictionary = actor.get("skillBonuses", {})
			var specialist_efficiency := clampf(float(specialist_bonuses.get("staminaEfficiency", 0)) * 0.035, 0.0, 0.34)
			var specialist_stamina_cost := float(specialist_profile.get("staminaCost", 9.0)) * (1.0 - specialist_efficiency) + float(actor.get("strength", 4)) * 0.22
			if bool(actor.get("signatureTechniqueUsed", false)) or float(actor.get("stamina", 0.0)) < specialist_stamina_cost:
				return {"ok": false, "reason": "signature-not-ready"}
		elif order in ["sidearm", "ranged", "reload", "signature"]:
			if not solo_bout or found_side != "players":
				return {"ok": false, "reason": "solo-only-order"}
			if order == "sidearm" and primary_weapon_type not in ["bow", "crossbow"]:
				return {"ok": false, "reason": "not-a-ranged-fighter"}
			elif order == "sidearm" and not bool(actor.get("hasSidearm", false)):
				return {"ok": false, "reason": "no-compatible-sidearm"}
			elif order == "ranged" and primary_weapon_type not in ["bow", "crossbow"]:
				return {"ok": false, "reason": "not-a-ranged-fighter"}
			elif order == "reload" and (primary_weapon_type != "crossbow" or bool(actor.get("loaded", true)) or int(actor.get("ammo", 0)) <= 0):
				return {"ok": false, "reason": "reload-unavailable"}
			elif order == "signature":
				var signature_id := _ranged_signature_id(actor)
				if signature_id.is_empty() or bool(actor.get("signatureShotUsed", false)) or int(actor.get("ammo", 0)) <= 0 or (primary_weapon_type == "crossbow" and not bool(actor.get("loaded", true))):
					return {"ok": false, "reason": "signature-not-ready"}
		elif order == "technique":
			return {"ok": false, "reason": "specialist-action-unavailable"}
	actor["manualOrder"] = order
	actor["manualTargetId"] = target_id if not target_id.is_empty() and order != "autonomous" else ""
	if order == "autonomous":
		actor["targetId"] = ""
	actors[actor_index] = actor
	battle[found_side] = actors
	return {"ok": true, "fighterId": fighter_id, "order": order, "targetId": str(actor.get("manualTargetId", ""))}

func is_active() -> bool:
	return not battle.is_empty() and battle.get("outcome", "ongoing") == "ongoing"

func _prepare_actor(source: Dictionary, side: int, start_x: float, start_y: float = 185.0) -> Dictionary:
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
	actor["y"] = start_y
	actor["targetId"] = ""
	actor["manualTargetId"] = ""
	actor["manualOrder"] = "autonomous"
	actor["side"] = side
	actor["weaponType"] = str(actor.get("weaponType", "melee"))
	var proficiency_system = COMBAT_PROFICIENCY_SCRIPT.new()
	actor["proficiencies"] = proficiency_system.normalize(actor.get("proficiencies", {}))
	actor["proficiencyCategory"] = proficiency_system.actor_category(actor)
	actor["weaponDamage"] = int(actor.get("weaponDamage", 2))
	actor["sidearmWeaponType"] = str(actor.get("sidearmWeaponType", ""))
	actor["sidearmWeaponDamage"] = maxi(0, int(actor.get("sidearmWeaponDamage", 0)))
	actor["sidearmWeaponId"] = str(actor.get("sidearmWeaponId", ""))
	actor["hasSidearm"] = actor["sidearmWeaponType"] == "sidearm" and not str(actor["sidearmWeaponId"]).is_empty()
	actor["usingSidearm"] = false
	actor["activeWeaponType"] = actor["weaponType"]
	actor["activeWeaponDamage"] = actor["weaponDamage"]
	var ranged_state: Dictionary = actor.get("rangedState", {}) if actor.get("rangedState", {}) is Dictionary else {}
	var ranged_capacity := 4 if actor["weaponType"] == "crossbow" else 6 if actor["weaponType"] == "bow" else 0
	actor["ammoCapacity"] = ranged_capacity
	actor["ammo"] = clampi(int(ranged_state.get("ammo", actor.get("ammo", ranged_capacity))), 0, ranged_capacity)
	actor["loaded"] = bool(ranged_state.get("loaded", actor.get("loaded", true))) if actor["weaponType"] == "crossbow" else true
	actor["rangedSignature"] = _ranged_signature_id(actor)
	actor["signatureShotUsed"] = false
	actor["signatureTechniqueUsed"] = false
	actor["enemyWeakening"] = 0
	actor["initiativeSeed"] = rng.randf()
	actor["skillBonuses"] = actor.get("skillBonuses", {}) if actor.get("skillBonuses", {}) is Dictionary else {}
	actor["combatMemory"] = actor.get("combatMemory", {}).duplicate(true) if actor.get("combatMemory", {}) is Dictionary else {}
	actor["injuryEvents"] = []
	actor["tacticalExperience"] = maxi(0, int(actor.get("tacticalExperience", 0)))
	actor["lastMove"] = "guard"
	return actor

func _ranged_signature_id(actor: Dictionary) -> String:
	var class_id := str(actor.get("classId", ""))
	var borrowed_school_id := str(actor.get("crossSchoolTechniqueSchoolId", ""))
	var weapon_type := str(actor.get("weaponType", ""))
	# A transferred foreign signature is usable only with its native weapon family.
	if borrowed_school_id == "sagittarius" and weapon_type == "bow":
		return "piercing_volley"
	if borrowed_school_id == "ballistarius" and weapon_type == "crossbow":
		return "crushing_bolt"
	if class_id == "sagittarius" and weapon_type == "bow":
		return "piercing_volley"
	if class_id == "ballistarius" and weapon_type == "crossbow":
		return "crushing_bolt"
	return ""


func _ranged_signature_hit_bonus(signature_id: String) -> float:
	return 0.10 if signature_id == "piercing_volley" else 0.0


func _ranged_signature_balance_bonus(signature_id: String) -> float:
	return 14.0 if signature_id == "crushing_bolt" else 0.0


func _ranged_signature_name(signature_id: String) -> String:
	if signature_id == "piercing_volley":
		return "Piercing Volley"
	if signature_id == "crushing_bolt":
		return "Crushing Bolt"
	return "Ranged Signature"


func _weapon_profile(actor: Dictionary) -> Dictionary:
	var weapon_type := str(actor.get("activeWeaponType", actor.get("weaponType", "melee")))
	var class_id := str(actor.get("classId", "murmillo"))
	if weapon_type == "sidearm":
		return {"ranged": false, "minimum": 28.0, "maximum": 58.0, "reach": 58.0, "interval": 0.88, "strikeDuration": 0.24, "riposteDuration": 0.22, "staminaCost": 7.5, "damageScale": 1.0, "skillKey": "damage"}
	if weapon_type == "unarmed":
		return {"ranged": false, "minimum": 26.0, "maximum": 48.0, "reach": 48.0, "interval": 0.92, "strikeDuration": 0.24, "riposteDuration": 0.22, "staminaCost": 7.0, "damageScale": 0.84, "skillKey": "unarmedDamage"}
	if weapon_type == "crossbow":
		return {"ranged": true, "minimum": 105.0, "maximum": 330.0, "reach": 330.0, "interval": 1.85, "strikeDuration": 0.28, "riposteDuration": 0.26, "staminaCost": 8.5, "damageScale": 1.38, "skillKey": "crossbowDamage"}
	if weapon_type == "bow":
		return {"ranged": true, "minimum": 82.0, "maximum": 285.0, "reach": 285.0, "interval": 1.18, "strikeDuration": 0.22, "riposteDuration": 0.22, "staminaCost": 6.5, "damageScale": 1.0, "skillKey": "bowDamage"}
	if weapon_type == "spear" or class_id in ["hoplomachus", "retiarius", "bestiarius", "spartan"]:
		return {"ranged": false, "minimum": 42.0, "maximum": 82.0, "reach": 82.0, "interval": 1.15, "strikeDuration": 0.36, "riposteDuration": 0.22, "staminaCost": 11.5, "damageScale": 1.12, "skillKey": "damage"}
	if weapon_type == "unarmed" or class_id == "pugilist":
		return {"ranged": false, "minimum": 28.0, "maximum": 50.0, "reach": 50.0, "interval": 0.83, "strikeDuration": 0.22, "riposteDuration": 0.22, "staminaCost": 7.0, "damageScale": 0.90, "skillKey": "unarmedDamage"}
	if class_id in ["scissor", "norse_raider", "spartan"]:
		return {"ranged": false, "minimum": 38.0, "maximum": 64.0, "reach": 64.0, "interval": 1.30, "strikeDuration": 0.42, "riposteDuration": 0.37, "staminaCost": 12.5, "damageScale": 1.25, "skillKey": "damage"}
	return {"ranged": false, "minimum": 35.0, "maximum": BASE_MELEE_RANGE, "reach": BASE_MELEE_RANGE, "interval": 1.02, "strikeDuration": 0.32, "riposteDuration": 0.25, "staminaCost": 9.0, "damageScale": 1.0, "skillKey": "damage"}

func _advance_actor(actor: Dictionary, target: Dictionary, dt: float) -> void:
	if int(actor.get("hp", 0)) <= 0 or int(target.get("hp", 0)) <= 0:
		return
	var gap := _distance(actor, target)
	var manual_order := str(actor.get("manualOrder", "autonomous"))
	var primary_weapon_type := str(actor.get("weaponType", "melee"))
	var ranged_primary := primary_weapon_type in ["bow", "crossbow"]
	var solo_bout := not bool(battle.get("teamBattle", false)) and not bool(battle.get("freeForAll", false))
	var choose_sidearm := solo_bout and ranged_primary and (manual_order == "sidearm" or (int(actor.get("ammo", 0)) <= 0 and bool(actor.get("hasSidearm", false))))
	if ranged_primary and solo_bout:
		actor["usingSidearm"] = choose_sidearm
		if choose_sidearm:
			actor["activeWeaponType"] = "sidearm"
			actor["activeWeaponDamage"] = int(actor.get("sidearmWeaponDamage", 0))
		elif int(actor.get("ammo", 0)) <= 0:
			actor["activeWeaponType"] = "unarmed"
			actor["activeWeaponDamage"] = 0
		else:
			actor["activeWeaponType"] = primary_weapon_type
			actor["activeWeaponDamage"] = int(actor.get("weaponDamage", 2))
	else:
		actor["usingSidearm"] = false
		actor["activeWeaponType"] = primary_weapon_type
		actor["activeWeaponDamage"] = int(actor.get("weaponDamage", 2))
	var profile := _weapon_profile(actor)
	var agility := float(actor.get("agility", 4))
	var endurance := float(actor.get("endurance", 4))
	var discipline := float(actor.get("discipline", 4))
	var bonuses: Dictionary = actor.get("skillBonuses", {})
	var stamina_ratio := float(actor.get("stamina", 0.0)) / maxf(1.0, float(actor.get("maxStamina", 100.0)))
	var movement_speed := (48.0 + agility * 4.4) * lerpf(0.68, 1.0, stamina_ratio)
	if manual_order == "advance":
		movement_speed *= 1.18
	var stage2_facing := int(actor.get("stage2Facing", actor.get("facing", 1)))
	var pending_before_step: Dictionary = actor.get("stage2PendingContact", {})
	if not pending_before_step.is_empty() or str(actor.get("stage2AttackAction", "")) != "":
		actor["facing"] = stage2_facing
	else:
		actor["facing"] = 1 if float(target["x"]) > float(actor["x"]) else -1
	actor["phaseTime"] = maxf(0.0, float(actor.get("phaseTime", 0.0)) - dt)
	actor["cooldown"] = maxf(0.0, float(actor.get("cooldown", 0.0)) - dt)
	actor["riposteTime"] = maxf(0.0, float(actor.get("riposteTime", 0.0)) - dt)
	actor["pressure"] = maxf(0.0, float(actor.get("pressure", 0.0)) - dt * (1.2 + discipline * 0.035))
	var pending_value: Variant = actor.get("stage2PendingContact", {})
	if pending_value is Dictionary and not pending_value.is_empty():
		var pending: Dictionary = pending_value
		var pending_target_id := str(pending.get("targetId", ""))
		var current_target_id := str(target.get("id", ""))
		if pending_target_id != current_target_id or manual_order in ["guard", "hold", "retreat"]:
			_cancel_stage2_attack(actor, true)
			return
		_advance_stage2_attack_animation(actor, dt)
		pending["remaining"] = maxf(0.0, float(pending.get("remaining", 0.0)) - dt)
		actor["stage2PendingContact"] = pending
		if float(pending["remaining"]) <= 0.000001:
			actor.erase("stage2PendingContact")
			gap = _distance(actor, target)
			var pending_profile: Dictionary = pending.get("profile", {})
			var pending_action := str(pending.get("action", ""))
			if _stage2_contact_geometry_valid(actor, target, pending_action, gap):
				_perform_attack(actor, target, pending_profile, gap, true, bool(pending.get("isRiposte", false)))
			else:
				actor["combo"] = 0
				actor["lastMove"] = "miss"
				_emit("miss", "%s's %s misses at the contact point." % [
					str(actor.get("name", "The gladiator")),
					"thrust" if pending_action == "estocada" else "cut"
				], str(actor.get("id", "")), str(target.get("id", "")), {
					"animation": pending_action,
					"contactTimeMs": int(roundf(float(pending.get("contactTimeMs", 0.0))))
				})
		if str(actor.get("phase", "")) not in ["attack", "riposte"]:
			_cancel_stage2_attack(actor, false)
			return
		# Hold the full wind-up/follow-through state. In particular, low stamina
		# must not replace an active attack with the generic recovery phase.
		return
	if str(actor.get("stage2AttackAction", "")) != "" and str(actor.get("phase", "")) in ["attack", "riposte"]:
		_advance_stage2_attack_animation(actor, dt)
		if float(actor.get("phaseTime", 0.0)) > 0.0:
			return
	if float(actor["phaseTime"]) <= 0.0:
		if actor["phase"] == "reload":
			actor["phase"] = "guard"
			actor["loaded"] = true
			actor["cooldown"] = maxf(float(actor.get("cooldown", 0.0)), 0.18)
			actor["lastMove"] = "reload"
			if str(actor.get("manualOrder", "")) == "reload":
				actor["manualOrder"] = "ranged"
			_emit("reload-complete", "%s finishes loading the crossbow and settles the next shot." % str(actor.get("name", "The gladiator")), str(actor.get("id", "")), str(actor.get("targetId", "")))
		elif actor["phase"] in ["attack", "riposte", "hit", "evade", "parry", "stagger"]:
			var completed_phase := str(actor["phase"])
			if completed_phase in ["attack", "riposte"] and str(actor.get("stage2AttackAction", "")) != "":
				_cancel_stage2_attack(actor, false)
			actor["phase"] = "recover"
			actor["phaseTime"] = 0.16 if completed_phase == "parry" else 0.24
		elif actor["phase"] == "recover":
			actor["phase"] = "guard"
		if float(actor.get("balance", 100.0)) < 100.0:
			actor["balance"] = minf(100.0, float(actor["balance"]) + dt * (5.5 + endurance * 0.55 + discipline * 0.18))
	if float(actor.get("phaseTime", 0.0)) > 0.0 and actor["phase"] == "stagger":
		return
	var ranged := bool(profile.get("ranged", false))
	if ranged and int(actor.get("ammo", 0)) <= 0:
		ranged = false
		profile["ranged"] = false
		profile["minimum"] = 35.0
		profile["maximum"] = BASE_MELEE_RANGE
		profile["interval"] = 1.02
		profile["staminaCost"] = 10.0
		profile["damageScale"] = 0.88
	var desired_min := float(profile.get("minimum", 35.0))
	var desired_max := float(profile.get("maximum", BASE_MELEE_RANGE))
	if manual_order in ["guard", "hold"]:
		var guard_recovery := 4.5 + endurance * 0.65 + discipline * 0.25
		actor["stamina"] = minf(100.0, float(actor.get("stamina", 0.0)) + dt * guard_recovery)
		actor["phase"] = "guard"
		actor["lastMove"] = manual_order
		return
	if manual_order == "reload" and str(actor.get("weaponType", "")) == "crossbow" and int(actor.get("ammo", 0)) > 0 and not bool(actor.get("loaded", true)) and str(actor.get("phase", "")) != "reload":
		if gap < desired_min:
			_move_actor(actor, target, movement_speed * 0.72, dt, false)
			actor["phase"] = "retreat"
			actor["lastMove"] = "reload-retreat"
			return
		if gap > desired_max:
			_move_actor(actor, target, movement_speed, dt, true)
			actor["phase"] = "approach"
			actor["lastMove"] = "reload-advance"
			return
		actor["phase"] = "reload"
		actor["phaseTime"] = 0.62
		actor["cooldown"] = 0.62
		actor["stamina"] = maxf(0.0, float(actor.get("stamina", 0.0)) - 4.0)
		actor["lastMove"] = "reload"
		_emit("reload", "%s begins reloading the crossbow on command." % str(actor.get("name", "The gladiator")), str(actor.get("id", "")), str(target.get("id", "")))
		return
	if manual_order == "retreat":
		var retreat_distance := maxf(desired_max * 1.45, desired_max + 28.0)
		if gap < retreat_distance:
			_move_actor(actor, target, movement_speed * 0.92, dt, false)
			actor["stamina"] = maxf(0.0, float(actor.get("stamina", 0.0)) - dt * (0.8 + agility * 0.035))
			actor["phase"] = "retreat"
			actor["lastMove"] = "retreat"
		else:
			actor["phase"] = "guard"
			actor["lastMove"] = "retreat-hold"
			actor["stamina"] = minf(100.0, float(actor.get("stamina", 0.0)) + dt * (4.5 + endurance * 0.65))
		return
	if ranged and gap > desired_max:
		_move_actor(actor, target, movement_speed, dt, true)
		actor["stamina"] = maxf(0.0, float(actor["stamina"]) - dt * (1.0 + agility * 0.045))
		actor["phase"] = "approach"
		actor["lastMove"] = "advance"
		return
	if ranged and gap < desired_min:
		_move_actor(actor, target, movement_speed * 0.72, dt, false)
		actor["stamina"] = maxf(0.0, float(actor["stamina"]) - dt * 0.6)
		actor["phase"] = "retreat"
		actor["lastMove"] = "retreat"
		return
	if not ranged and gap > desired_max:
		_move_actor(actor, target, movement_speed, dt, true)
		actor["stamina"] = maxf(0.0, float(actor["stamina"]) - dt * (1.2 + agility * 0.05))
		actor["phase"] = "approach"
		actor["lastMove"] = "advance"
		return
	if not ranged:
		_apply_close_range_spacing(actor, target, movement_speed, dt, desired_max)
		gap = _distance(actor, target)
	if float(actor["stamina"]) < 13.0:
		var rest_rate := 5.6 + endurance * 0.76 + discipline * 0.24 + float(bonuses.get("staminaRecovery", 0)) * 0.6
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
		if actor["phase"] not in ["attack", "riposte", "recover", "hit", "evade", "parry", "stagger", "reload"]:
			actor["phase"] = "guard"
			actor["lastMove"] = "guard"
		return
	if ranged and str(actor.get("weaponType", "")) == "crossbow" and not bool(actor.get("loaded", true)) and int(actor.get("ammo", 0)) > 0:
		actor["phase"] = "reload"
		actor["phaseTime"] = 0.62
		actor["cooldown"] = 0.62
		actor["stamina"] = maxf(0.0, float(actor.get("stamina", 0.0)) - 4.0)
		actor["lastMove"] = "reload"
		_emit("reload", "%s begins reloading the crossbow." % str(actor.get("name", "The gladiator")), str(actor.get("id", "")), str(target.get("id", "")))
		return
	if _is_specialist_action_actor(actor):
		var specialist_action := _choose_specialist_action(actor, target, profile)
		_perform_attack(actor, target, profile, gap, false, false, specialist_action)
	elif _should_use_stage2_contact(actor):
		_begin_stage2_attack(actor, target, profile)
	else:
		_perform_attack(actor, target, profile, gap)

func _should_use_stage2_contact(actor: Dictionary) -> bool:
	return not bool(battle.get("teamBattle", false)) and not bool(battle.get("freeForAll", false)) and not bool(battle.get("beastEncounter", false)) and str(actor.get("classId", "")).to_lower() in ["murmillo", "thraex"] and not bool(_weapon_profile(actor).get("ranged", false))


func _begin_stage2_attack(attacker: Dictionary, defender: Dictionary, profile: Dictionary) -> void:
	var school := str(attacker.get("classId", "")).to_lower()
	var last_action := str(attacker.get("lastStage2Action", ""))
	var roll := rng.randf()
	var action := "estocada" if (school == "murmillo" and roll < 0.60) or (school == "thraex" and roll < 0.30) else "tajo"
	if action == last_action:
		var alternate := "tajo" if action == "estocada" else "estocada"
		if rng.randf() < 0.24:
			action = alternate
	attacker["lastStage2Action"] = action
	var animation_profile := STAGE2_ANIMATION_SCRIPT.action_profile(school, action)
	if animation_profile.is_empty():
		_perform_attack(attacker, defender, profile, _distance(attacker, defender))
		return
	var agility := float(attacker.get("agility", 4))
	var strength := float(attacker.get("strength", 4))
	var bonuses: Dictionary = attacker.get("skillBonuses", {})
	var fatigue := 1.0 - (100.0 - float(attacker.get("stamina", 100.0))) / 230.0
	var tempo_bonus := float(bonuses.get("tempo", 0))
	var attack_speed := clampf(float(profile.get("interval", 1.0)) - agility * 0.032 - tempo_bonus * 0.035, 0.58, 1.65)
	var efficiency := clampf(float(bonuses.get("staminaEfficiency", 0)) * 0.035, 0.0, 0.34)
	var stamina_cost := float(profile.get("staminaCost", 10.0)) * (1.0 - efficiency) + strength * 0.22
	var is_riposte := float(attacker.get("riposteTime", 0.0)) > 0.0
	if is_riposte:
		stamina_cost *= 0.72
	var total_duration := float(animation_profile.get("total_duration_ms", 470.0)) / 1000.0
	var contact_time := float(animation_profile.get("contact_time_ms", 280.0)) / 1000.0
	attacker["cooldown"] = maxf(0.30, attack_speed / maxf(0.68, fatigue) + rng.randf_range(-0.09, 0.13))
	attacker["stamina"] = maxf(0.0, float(attacker.get("stamina", 100.0)) - stamina_cost)
	attacker["phase"] = "riposte" if is_riposte else "attack"
	attacker["phaseTime"] = total_duration
	attacker["attacks"] = int(attacker.get("attacks", 0)) + 1
	var proficiency_system = COMBAT_PROFICIENCY_SCRIPT.new()
	proficiency_system.award_actor_action(attacker, 1)
	attacker["stage2Facing"] = int(attacker.get("facing", 1))
	attacker["stage2AttackAction"] = action
	attacker["stage2AttackElapsedMs"] = 0.0
	attacker["stage2RootOffsetPx"] = 0.0
	attacker["stage2PendingContact"] = {
		"targetId": str(defender.get("id", "")),
		"remaining": contact_time,
		"contactTimeMs": float(animation_profile.get("contact_time_ms", 280.0)),
		"profile": profile.duplicate(true),
		"action": action,
		"isRiposte": is_riposte,
		"facing": int(attacker.get("facing", 1))
	}
	attacker["lastMove"] = "riposte-windup" if is_riposte else "attack-windup"


func _advance_stage2_attack_animation(actor: Dictionary, dt: float) -> void:
	var school := str(actor.get("classId", "")).to_lower()
	var action := str(actor.get("stage2AttackAction", ""))
	if action.is_empty():
		return
	var previous_elapsed := float(actor.get("stage2AttackElapsedMs", 0.0))
	var total_duration := float(STAGE2_ANIMATION_SCRIPT.total_duration_ms(school, action))
	var next_elapsed := minf(total_duration, previous_elapsed + dt * 1000.0)
	var previous_frame := STAGE2_ANIMATION_SCRIPT.frame_index(school, action, previous_elapsed)
	var next_frame := STAGE2_ANIMATION_SCRIPT.frame_index(school, action, next_elapsed)
	var previous_root := STAGE2_ANIMATION_SCRIPT.root_dx_px(school, action, previous_frame)
	var next_root := STAGE2_ANIMATION_SCRIPT.root_dx_px(school, action, next_frame)
	var facing := float(actor.get("stage2Facing", actor.get("facing", 1)))
	var units_per_pixel := STAGE2_ANIMATION_SCRIPT.simulation_units_per_pixel()
	actor["x"] = float(actor.get("x", 0.0)) + (next_root - previous_root) * units_per_pixel * facing
	actor["stage2RootOffsetPx"] = next_root
	actor["stage2AttackElapsedMs"] = next_elapsed


func _cancel_stage2_attack(actor: Dictionary, enter_recovery: bool) -> void:
	var root_offset := float(actor.get("stage2RootOffsetPx", 0.0))
	if not is_zero_approx(root_offset):
		actor["x"] = float(actor.get("x", 0.0)) - root_offset * STAGE2_ANIMATION_SCRIPT.simulation_units_per_pixel() * float(actor.get("stage2Facing", actor.get("facing", 1)))
	actor.erase("stage2PendingContact")
	actor.erase("stage2Facing")
	actor.erase("stage2AttackAction")
	actor.erase("stage2AttackElapsedMs")
	actor.erase("stage2RootOffsetPx")
	if enter_recovery:
		actor["phase"] = "recover"
		actor["phaseTime"] = maxf(0.12, float(actor.get("phaseTime", 0.12)))


func _next_stage2_contact_slice(acting_order: Array, maximum_dt: float) -> float:
	var result := maximum_dt
	for entry in acting_order:
		var actor: Dictionary = entry.get("actor", {})
		var pending_value: Variant = actor.get("stage2PendingContact", {})
		if not (pending_value is Dictionary) or pending_value.is_empty():
			continue
		var pending: Dictionary = pending_value
		var remaining := float(pending.get("remaining", maximum_dt))
		if remaining > 0.000001 and remaining < result:
			result = remaining
	return result


func _stage2_contact_geometry_valid(attacker: Dictionary, defender: Dictionary, action: String, gap: float) -> bool:
	var school := str(attacker.get("classId", "")).to_lower()
	var contact_frame := STAGE2_ANIMATION_SCRIPT.frame_index(school, action, float(attacker.get("stage2AttackElapsedMs", 0.0)))
	var geometry := STAGE2_ANIMATION_SCRIPT.frame_contact_geometry(school, action, contact_frame)
	if geometry.is_empty():
		return gap <= BASE_MELEE_RANGE + 12.0
	var base_value: Array = geometry.get("weapon_base_px", [])
	var tip_value: Array = geometry.get("weapon_tip_px", [])
	var hurtbox_value: Array = geometry.get("target_hurtbox_px", [])
	if base_value.size() != 2 or tip_value.size() != 2 or hurtbox_value.size() != 4:
		return false
	var pivot := Vector2(32.0, 60.0)
	var scale_units := STAGE2_ANIMATION_SCRIPT.simulation_units_per_pixel()
	var facing := float(attacker.get("facing", 1))
	var attacker_origin := Vector2(float(attacker.get("x", 0.0)), float(attacker.get("y", 0.0)))
	var defender_origin := Vector2(float(defender.get("x", 0.0)), float(defender.get("y", 0.0)))
	var base_offset := Vector2((float(base_value[0]) - pivot.x) * facing, float(base_value[1]) - pivot.y) * scale_units
	var tip_offset := Vector2((float(tip_value[0]) - pivot.x) * facing, float(tip_value[1]) - pivot.y) * scale_units
	var start_point := attacker_origin + base_offset
	var end_point := attacker_origin + tip_offset
	var min_x := float(hurtbox_value[0])
	var max_x := float(hurtbox_value[2])
	if float(defender.get("facing", -1)) < 0.0:
		var mirrored_min := 64.0 - max_x
		max_x = 64.0 - min_x
		min_x = mirrored_min
	var hurtbox := Rect2(
		defender_origin + Vector2((min_x - pivot.x) * scale_units, (float(hurtbox_value[1]) - pivot.y) * scale_units),
		Vector2((max_x - min_x) * scale_units, (float(hurtbox_value[3]) - float(hurtbox_value[1])) * scale_units)
	)
	hurtbox = hurtbox.grow(float(geometry.get("radius_px", 1.5)) * scale_units)
	return _stage2_segment_intersects_rect(start_point, end_point, hurtbox)


func _stage2_segment_intersects_rect(start_point: Vector2, end_point: Vector2, rect: Rect2) -> bool:
	var delta := end_point - start_point
	var t_min := 0.0
	var t_max := 1.0
	var p_values := [-delta.x, delta.x, -delta.y, delta.y]
	var q_values := [
		start_point.x - rect.position.x,
		rect.position.x + rect.size.x - start_point.x,
		start_point.y - rect.position.y,
		rect.position.y + rect.size.y - start_point.y
	]
	for index in range(4):
		var p := float(p_values[index])
		var q := float(q_values[index])
		if absf(p) < 0.00001:
			if q < 0.0:
				return false
		else:
			var ratio := q / p
			if p < 0.0:
				t_min = maxf(t_min, ratio)
			else:
				t_max = minf(t_max, ratio)
			if t_min > t_max:
				return false
	return true


func _is_specialist_action_actor(actor: Dictionary) -> bool:
	return str(actor.get("classId", "")).to_lower() in ["retiarius", "laquearius"]


func _specialist_mastery(actor: Dictionary) -> int:
	var level := maxi(1, int(actor.get("level", 1)))
	return clampi(floori(float(level - 1) / 3.0), 0, 3)


func _specialist_expected_damage(actor: Dictionary, target: Dictionary, profile: Dictionary, action: String) -> float:
	var bonuses: Dictionary = actor.get("skillBonuses", {})
	var strength := float(actor.get("strength", 4))
	var technique := float(actor.get("technique", 4))
	var weapon_damage := float(actor.get("activeWeaponDamage", actor.get("weaponDamage", 2)))
	var base_damage := (2.0 + strength * 0.72 + technique * 0.22 + weapon_damage) * float(profile.get("damageScale", 1.0))
	base_damage += float(bonuses.get(str(profile.get("skillKey", "damage")), 0))
	base_damage += float(bonuses.get("weaponMasteryDamage", 0))
	base_damage += float(bonuses.get("techniqueDamage", 0))
	base_damage += float(BEAST_RULES_SCRIPT.target_damage_bonus(actor, target))
	if action == "feint":
		base_damage += maxf(0.0, float(actor.get("feintBonus", 0)))
	var defense := float(target.get("defense", 0)) * 0.36
	if str(target.get("phase", "guard")) == "guard":
		var target_bonuses: Dictionary = target.get("skillBonuses", {})
		defense += 2.0 + float(target_bonuses.get("guardBonus", 0)) * 0.35
	defense = maxf(0.0, defense - float(bonuses.get("guardPierce", 0)) * 0.32)
	return maxf(1.0, base_damage - defense)


func _choose_specialist_action(actor: Dictionary, target: Dictionary, profile: Dictionary) -> String:
	if not _is_specialist_action_actor(actor):
		return "strike"
	var order := str(actor.get("manualOrder", "autonomous"))
	if order == "feint":
		return "feint"
	if order in ["technique", "signature"]:
		if not bool(actor.get("signatureTechniqueUsed", false)):
			return "technique"
		actor["manualOrder"] = "autonomous"

	var memory: Dictionary = actor.get("combatMemory", {})
	var pattern: Dictionary = memory.get(_opponent_style_key(target), {})
	var samples := maxi(0, int(pattern.get("samples", 0)))
	var streak := maxi(0, int(pattern.get("streak", 0)))
	var repeated_attack := samples >= 3 and streak >= 2 and str(pattern.get("lastMove", "")) in ["strike", "feint", "technique"]
	var repeated_defense := samples >= 3 and streak >= 2 and str(pattern.get("lastMove", "")) in ["guard", "parry", "hold", "retreat"]
	var target_guarded := str(target.get("phase", "guard")) in ["guard", "parry"]
	var target_health := float(target.get("hp", 0)) / maxf(1.0, float(target.get("maxHp", 1)))
	var actor_health := float(actor.get("hp", 0)) / maxf(1.0, float(actor.get("maxHp", 1)))
	var bonuses: Dictionary = actor.get("skillBonuses", {})
	var stamina_efficiency := clampf(float(bonuses.get("staminaEfficiency", 0)) * 0.035, 0.0, 0.34)
	var stamina_required := float(profile.get("staminaCost", 9.0)) * (1.0 - stamina_efficiency) + float(actor.get("strength", 4)) * 0.22
	var signature_ready := not bool(actor.get("signatureTechniqueUsed", false)) and float(actor.get("stamina", 0.0)) >= stamina_required
	var intelligence := int(actor.get("intelligence", 4))
	if signature_ready and (
		(target_guarded and intelligence >= 5)
		or target_health <= 0.55
		or actor_health <= 0.45
		or (repeated_attack and streak >= 3)
	):
		return "technique"

	var strike_value := _specialist_expected_damage(actor, target, profile, "strike")
	var feint_value := _specialist_expected_damage(actor, target, profile, "feint")
	var personality: Dictionary = actor.get("personality", {}) if actor.get("personality", {}) is Dictionary else {}
	var patience := float(personality.get("patience", actor.get("patience", 50.0)))
	var adaptability := float(personality.get("adaptability", actor.get("adaptability", 50.0)))
	var feint_preference := (patience - 50.0) * 0.02 + (adaptability - 50.0) * 0.01
	if float(actor.get("feintBonus", 0)) > 0.0 or feint_value >= strike_value + 1.0 - feint_preference:
		return "feint"
	return "strike"


func _perform_attack(attacker: Dictionary, defender: Dictionary, profile: Dictionary, gap: float, attack_started: bool = false, attack_is_riposte: bool = false, attack_action: String = "strike") -> void:
	var agility := float(attacker.get("agility", 4))
	var technique := float(attacker.get("technique", 4))
	var strength := float(attacker.get("strength", 4))
	var strength_penalty := maxi(0, int(attacker.get("enemyWeakening", 0)))
	if strength_penalty > 0:
		strength = maxf(1.0, strength - float(strength_penalty))
		attacker["enemyWeakening"] = 0
	var class_id := str(attacker.get("classId", "")).to_lower()
	var specialist_feint := _is_specialist_action_actor(attacker) and attack_action == "feint"
	var specialist_technique := _is_specialist_action_actor(attacker) and attack_action == "technique" and not bool(attacker.get("signatureTechniqueUsed", false))
	var specialist_signature_name := str(attacker.get("techniqueName", "Signature technique"))
	var specialist_mastery := _specialist_mastery(attacker)
	if specialist_technique:
		attacker["signatureTechniqueUsed"] = true
		if str(attacker.get("manualOrder", "autonomous")) in ["technique", "signature"]:
			attacker["manualOrder"] = "autonomous"
	var resolved_action := "technique" if specialist_technique else "feint" if specialist_feint else "strike"
	var perception := float(attacker.get("perception", 4))
	var defense := float(defender.get("defense", 3))
	var reflexes := float(defender.get("reflexes", 4))
	var active_weapon_type := str(attacker.get("activeWeaponType", attacker.get("weaponType", "melee")))
	var active_weapon_damage := int(attacker.get("activeWeaponDamage", attacker.get("weaponDamage", 2)))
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
	var rear_attack_bonus := _rear_attack_bonus(attacker, defender)
	var ranged_profile := bool(profile.get("ranged", false))
	var signature_id := str(attacker.get("rangedSignature", ""))
	var signature_shot := ranged_profile and str(attacker.get("manualOrder", "autonomous")) == "signature" and not bool(attacker.get("signatureShotUsed", false)) and not signature_id.is_empty()
	var signature_hit_bonus := _ranged_signature_hit_bonus(signature_id) if signature_shot else 0.0
	var hit_chance := clampf(0.75 + (technique + perception - reflexes - defense) * 0.011 + pressure_bonus * 0.001 + rear_attack_bonus - weather_evasion + signature_hit_bonus, 0.43, 0.94)
	if signature_shot:
		attacker["signatureShotUsed"] = true
		attacker["manualOrder"] = "ranged"
	if specialist_technique and not attack_started:
		attacker["manualOrder"] = "autonomous"
	var attack_speed := clampf(float(profile.get("interval", 1.0)) - agility * 0.032 - tempo_bonus * 0.035, 0.58, 1.65)
	var efficiency := clampf(float(attack_bonuses.get("staminaEfficiency", 0)) * 0.035, 0.0, 0.34)
	var stamina_cost := float(profile.get("staminaCost", 10.0)) * (1.0 - efficiency) + strength * 0.22
	var is_riposte := attack_is_riposte if attack_started else float(attacker.get("riposteTime", 0.0)) > 0.0
	if not attack_started:
		attacker["cooldown"] = maxf(0.30, attack_speed / maxf(0.68, fatigue) + rng.randf_range(-0.09, 0.13))
		attacker["stamina"] = maxf(0.0, float(attacker["stamina"]) - stamina_cost)
		attacker["phase"] = "riposte" if is_riposte else "attack"
		attacker["phaseTime"] = float(profile.get("riposteDuration" if is_riposte else "strikeDuration", 0.24)) * (0.82 if specialist_feint else 1.15 if specialist_technique else 1.0)
		attacker["attacks"] = int(attacker.get("attacks", 0)) + 1
		# A deliberate attack attempt earns use-based proficiency, including a
		# parried or evaded attempt; waiting, movement and passive damage do not.
		var proficiency_system = COMBAT_PROFICIENCY_SCRIPT.new()
		proficiency_system.award_actor_action(attacker, 1)
	var ranged := bool(profile.get("ranged", false))
	if ranged:
		attacker["ammo"] = maxi(0, int(attacker.get("ammo", 0)) - 1)
		if str(attacker.get("weaponType", "")) == "crossbow":
			attacker["loaded"] = false
	var move_name := "signature-shot" if signature_shot else "shot" if ranged else "technique" if specialist_technique else "feint" if specialist_feint else "strike"
	attacker["lastMove"] = move_name
	if signature_shot:
		var projectile_name := "bolt" if str(attacker.get("weaponType", "")) == "crossbow" else "arrow"
		_emit("signature-shot", "%s unleashes %s with a %s." % [str(attacker.get("name", "The gladiator")), _ranged_signature_name(signature_id), projectile_name], str(attacker.get("id", "")), str(defender.get("id", "")), {
			"signatureTechnique": signature_id,
			"projectile": str(attacker.get("weaponType", "")),
			"ammoRemaining": maxi(0, int(attacker.get("ammo", 0)) - 1)
		})

	# Each defender records the weapon-school pattern it faces. High-awareness fighters
	# can convert repeated observations into a bounded defensive response.
	var observed_pattern := _observe_opponent_action(defender, attacker, move_name)
	var read_bonus := _tactical_read_bonus(defender, attacker, observed_pattern)

	# A guarded fighter can make a timed parry before the attack roll resolves.
	if not ranged and not BEAST_RULES_SCRIPT.is_beast_actor(defender) and str(defender.get("phase", "guard")) == "guard" and float(defender.get("stamina", 0.0)) >= 10.0:
		var parry_chance := clampf(0.055 + float(defender.get("technique", 4)) * 0.012 + float(defender.get("reflexes", 4)) * 0.009 + parry_bonus * 0.004 + float(read_bonus.get("parry", 0.0)), 0.06, 0.48)
		if rear_attack_bonus > 0.0:
			parry_chance *= 0.65
		if rng.randf() < parry_chance:
			defender["phase"] = "parry"
			defender["phaseTime"] = 0.22
			defender["riposteTime"] = 0.72
			attacker["phase"] = "stagger"
			attacker["phaseTime"] = 0.38
			attacker["cooldown"] = maxf(float(attacker["cooldown"]), 0.75)
			attacker["balance"] = maxf(0.0, float(attacker.get("balance", 100.0)) - 20.0 - parry_bonus)
			defender["stamina"] = maxf(0.0, float(defender["stamina"]) - 4.0)
			_emit("parry", "%s turns aside %s's attack and threatens a riposte." % [str(defender["name"]), str(attacker["name"])], str(defender.get("id", "")), str(attacker.get("id", "")), {
				"weaponType": active_weapon_type,
				"weaponDamage": active_weapon_damage,
				"ranged": false,
				"attackAction": resolved_action,
				"signatureTechnique": specialist_signature_name if specialist_technique else "",
				"strengthPenalty": strength_penalty
			})
			return

	var dodge_chance := clampf(0.015 + (float(defender.get("agility", 4)) + reflexes - defense) * 0.013 + evasion_bonus * 0.004 + float(read_bonus.get("dodge", 0.0)), 0.01, 0.38)
	if rng.randf() > hit_chance or rng.randf() < dodge_chance:
		defender["phase"] = "evade"
		defender["phaseTime"] = 0.32
		defender["stamina"] = maxf(0.0, float(defender["stamina"]) - 2.2)
		attacker["combo"] = 0
		attacker["balance"] = maxf(0.0, float(attacker.get("balance", 100.0)) - 2.0)
		var evade_details: Dictionary = {"signatureTechnique": signature_id} if signature_shot else {"attackAction": resolved_action}
		if specialist_technique:
			evade_details["signatureTechnique"] = specialist_signature_name
		evade_details["strengthPenalty"] = strength_penalty
		_emit("evade", "%s slips clear of %s's %s." % [str(defender["name"]), str(attacker["name"]), move_name], str(defender.get("id", "")), str(attacker.get("id", "")), evade_details)
		return

	var damage_bonus := float(attack_bonuses.get(str(profile.get("skillKey", "damage")), 0))
	damage_bonus += float(attack_bonuses.get("weaponMasteryDamage", 0))
	damage_bonus += float(BEAST_RULES_SCRIPT.target_damage_bonus(attacker, defender))
	var base_damage := 2.0 + strength * 0.72 + technique * 0.22 + float(active_weapon_damage)
	base_damage *= float(profile.get("damageScale", 1.0))
	base_damage += damage_bonus + technique_bonus
	if specialist_feint:
		base_damage += maxf(0.0, float(attacker.get("feintBonus", 0)))
	elif specialist_technique:
		base_damage += float(specialist_mastery)
		if class_id == "retiarius":
			base_damage += maxf(0.0, float(attacker.get("feintBonus", 0)))
	var combo := mini(4, int(attacker.get("combo", 0)))
	if is_riposte:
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
	var specialist_weaken := 0
	if int(defender["hp"]) > 0:
		var weaken_bonus := maxi(0, int(attack_bonuses.get("weaken", 0)))
		if specialist_technique:
			specialist_weaken = (3 if class_id == "retiarius" else 4) + specialist_mastery + weaken_bonus
		elif specialist_feint and class_id == "laquearius":
			specialist_weaken = 1 + weaken_bonus
		if specialist_weaken > 0:
			defender["enemyWeakening"] = maxi(int(defender.get("enemyWeakening", 0)), specialist_weaken)
	if damage >= 3 and int(defender["hp"]) > 0:
		var injury_events: Array = defender.get("injuryEvents", [])
		injury_events.append({
			"damage": damage,
			"vitality": float(defender.get("vitality", 4)),
			"typeRoll": rng.randf(),
			"scarRoll": rng.randf(),
			"scarTypeRoll": rng.randf()
		})
		defender["injuryEvents"] = injury_events
	_cancel_stage2_attack(defender, false)
	defender["phase"] = "hit"
	defender["phaseTime"] = 0.28
	defender["stamina"] = maxf(0.0, float(defender["stamina"]) - damage * 0.55)
	attacker["combo"] = mini(5, int(attacker.get("combo", 0)) + 1)
	attacker["hits"] = int(attacker.get("hits", 0)) + 1
	attacker["pressure"] = minf(100.0, float(attacker.get("pressure", 0.0)) + 7.0 + pressure_bonus)
	var signature_balance_bonus := _ranged_signature_balance_bonus(signature_id) if signature_shot else 0.0
	var balance_damage := 5.5 + float(attack_bonuses.get("balanceDamage", 0)) * 0.7 + strength * 0.25 + signature_balance_bonus
	defender["balance"] = maxf(0.0, float(defender.get("balance", 100.0)) - balance_damage)
	var action_verb := "shoots" if ranged else "strikes"
	if specialist_technique:
		action_verb = "uses %s on" % specialist_signature_name
	elif specialist_feint:
		action_verb = "feints against"
	var message := "%s %s %s for %d damage." % [str(attacker["name"]), action_verb, str(defender["name"]), damage]
	if critical:
		message += " CRITICAL HIT."
	if weather_slip:
		message += " The weather spoils the impact."
	if ranged_drift:
		message += " The wind throws the shot off line."
	if is_riposte:
		message += " RIPOSTE."
	if rear_attack_bonus > 0.0:
		message += " STRUCK FROM BEHIND."
	var impact_details: Dictionary = {
		"damage": damage,
		"maxHp": int(defender.get("maxHp", current_hp)),
		"critical": critical,
		"weaponType": active_weapon_type,
		"weaponDamage": active_weapon_damage,
		"ranged": ranged,
		"rearAttack": rear_attack_bonus > 0.0,
		"attackAction": resolved_action,
		"strengthPenalty": strength_penalty
	}
	if specialist_technique:
		impact_details["signatureTechnique"] = specialist_signature_name
	if specialist_weaken > 0:
		impact_details["weakenApplied"] = specialist_weaken
	if signature_shot:
		impact_details["signatureTechnique"] = signature_id
	_emit("hit", message, str(attacker.get("id", "")), str(defender.get("id", "")), impact_details)
	_record_bond_rescue(attacker, defender)
	if float(defender["balance"]) < 22.0 and int(defender["hp"]) > 0:
		defender["phase"] = "stagger"
		defender["phaseTime"] = 0.38
		_emit("stagger", "%s reels under the pressure and loses balance." % str(defender["name"]), str(attacker.get("id", "")), str(defender.get("id", "")), impact_details)
	if int(defender["hp"]) <= 0:
		defender["phase"] = "fallen"
		_emit("fall", "%s is down." % str(defender["name"]), str(attacker.get("id", "")), str(defender.get("id", "")), impact_details)

func _opponent_style_key(opponent: Dictionary) -> String:
	return str(opponent.get("classId", "unknown")) + "|" + str(opponent.get("weaponType", "melee"))

func _observe_opponent_action(observer: Dictionary, opponent: Dictionary, move_name: String) -> Dictionary:
	var memory: Dictionary = observer.get("combatMemory", {})
	var style_key := _opponent_style_key(opponent)
	var pattern: Dictionary = memory.get(style_key, {})
	var previous_move := str(pattern.get("lastMove", ""))
	var samples := mini(10000, maxi(0, int(pattern.get("samples", 0))) + 1)
	var streak := int(pattern.get("streak", 0)) + 1 if previous_move == move_name else 1
	pattern["samples"] = samples
	pattern["lastMove"] = move_name
	pattern["streak"] = mini(1000, streak)
	pattern["lastSeenAt"] = float(battle.get("elapsed", 0.0))
	memory[style_key] = pattern
	observer["combatMemory"] = memory
	observer["tacticalExperience"] = mini(10000, int(observer.get("tacticalExperience", 0)) + 1)
	return pattern

func _tactical_read_bonus(observer: Dictionary, opponent: Dictionary, pattern: Dictionary) -> Dictionary:
	var samples := int(pattern.get("samples", 0))
	var streak := int(pattern.get("streak", 0))
	if samples < 3 or streak < 2:
		return {"parry": 0.0, "dodge": 0.0}
	var personality: Dictionary = observer.get("personality", {}) if observer.get("personality", {}) is Dictionary else {}
	var adaptability := clampf(float(personality.get("adaptability", observer.get("adaptability", 50.0))), 0.0, 100.0)
	var awareness := float(observer.get("intelligence", 4)) + float(observer.get("perception", 4)) + adaptability * 0.08
	if awareness < 8.0:
		return {"parry": 0.0, "dodge": 0.0}
	var experience_factor := clampf(0.65 + float(observer.get("tacticalExperience", 0)) * 0.003, 0.65, 1.0)
	var awareness_factor := clampf((awareness - 7.0) / 2.0, 0.2, 1.0)
	var repetition := clampf(float(streak - 1) * 0.05, 0.0, 0.18)
	var learned_strength := repetition * awareness_factor * experience_factor
	if not bool(pattern.get("readAnnounced", false)):
		pattern["readAnnounced"] = true
		var style_name := str(opponent.get("classId", "opponent")).replace("_", " ")
		_emit("read", "%s begins reading the repeated %s pattern of %s." % [
			str(observer.get("name", "The gladiator")), style_name, str(opponent.get("name", "the opponent"))
		], str(observer.get("id", "")), str(opponent.get("id", "")))
		var memory: Dictionary = observer.get("combatMemory", {})
		memory[_opponent_style_key(opponent)] = pattern
		observer["combatMemory"] = memory
	if str(pattern.get("lastMove", "")) == "strike":
		return {"parry": minf(0.09, learned_strength), "dodge": minf(0.045, learned_strength * 0.5)}
	if str(pattern.get("lastMove", "")) == "shot":
		return {"parry": 0.0, "dodge": minf(0.10, learned_strength * 1.1)}
	return {"parry": 0.0, "dodge": minf(0.035, learned_strength * 0.35)}

func _alive_count(actors: Array) -> int:
	var count := 0
	for actor in actors:
		if int(actor.get("hp", 0)) > 0:
			count += 1
	return count

func _distance(actor: Dictionary, target: Dictionary) -> float:
	var actor_position := Vector2(float(actor.get("x", 0.0)), float(actor.get("y", 0.0)))
	var target_position := Vector2(float(target.get("x", 0.0)), float(target.get("y", 0.0)))
	return actor_position.distance_to(target_position)

func _select_target(actor: Dictionary, candidates: Array) -> Dictionary:
	var manual_target_id := str(actor.get("manualTargetId", ""))
	if not manual_target_id.is_empty():
		actor["rescuePartnerId"] = ""
		for candidate_value in candidates:
			if not (candidate_value is Dictionary):
				continue
			var manual_candidate: Dictionary = candidate_value
			if str(manual_candidate.get("id", "")) == manual_target_id and int(manual_candidate.get("hp", 0)) > 0:
				actor["targetId"] = manual_target_id
				return manual_candidate
		actor["manualTargetId"] = ""
	var previous_target := str(actor.get("targetId", ""))
	var best_target: Dictionary = {}
	var best_score := INF
	for candidate_value in candidates:
		if not (candidate_value is Dictionary):
			continue
		var candidate: Dictionary = candidate_value
		if int(candidate.get("hp", 0)) <= 0:
			continue
		var health_ratio := float(candidate.get("hp", 0)) / maxf(1.0, float(candidate.get("maxHp", 1)))
		var score := _distance(actor, candidate) + health_ratio * 8.0
		var engagement_load := _engagement_load(actor, str(candidate.get("id", "")))
		score += minf(384.0, float(engagement_load) * 192.0)
		score -= _bonded_focus_relief(actor, str(candidate.get("id", "")))
		var actor_lane := int(actor.get("teamLane", -1))
		var candidate_lane := int(candidate.get("teamLane", -1))
		if actor_lane >= 0 and candidate_lane >= 0:
			score += float(abs(actor_lane - candidate_lane)) * 140.0
		score -= minf(4.0, float(candidate.get("pressure", 0.0)) * 0.04)
		score -= _rescue_priority(actor, candidate)
		if str(candidate.get("id", "")) == previous_target:
			# Retain a viable engagement through minor positional fluctuations.
			# A clearly better tactical opportunity can still replace it.
			score -= 24.0
		if score < best_score:
			best_score = score
			best_target = candidate
	if not best_target.is_empty():
		actor["targetId"] = str(best_target.get("id", ""))
		var threatened_partner_id := str(best_target.get("targetId", ""))
		actor["rescuePartnerId"] = threatened_partner_id if _rescue_priority(actor, best_target) > 0.0 else ""
	return best_target

func _engagement_load(actor: Dictionary, target_id: String) -> int:
	var allied_actors: Array = []
	var free_for_all := bool(battle.get("freeForAll", false))
	if free_for_all:
		allied_actors = battle.get("allActors", [])
	else:
		allied_actors = battle.get("players", []) if int(actor.get("side", 0)) == 0 else battle.get("enemies", [])
	var actor_id := str(actor.get("id", ""))
	var actor_faction_id := str(actor.get("factionId", ""))
	var engagement_count := 0
	for ally_value in allied_actors:
		if not (ally_value is Dictionary):
			continue
		var ally: Dictionary = ally_value
		if str(ally.get("id", "")) == actor_id or int(ally.get("hp", 0)) <= 0:
			continue
		if free_for_all and str(ally.get("factionId", "")) != actor_faction_id:
			continue
		if str(ally.get("targetId", "")) == target_id:
			engagement_count += 1
	return engagement_count

func _reciprocal_bond_support(first: Dictionary, second: Dictionary) -> float:
	if first.is_empty() or second.is_empty() or str(first.get("id", "")) == str(second.get("id", "")):
		return 0.0
	var first_id := str(first.get("id", ""))
	var second_id := str(second.get("id", ""))
	var first_bond: Dictionary = {}
	var second_bond: Dictionary = {}
	for bond_value in first.get("bonds", []):
		if bond_value is Dictionary and str(bond_value.get("partnerId", "")) == second_id:
			first_bond = bond_value
			break
	for bond_value in second.get("bonds", []):
		if bond_value is Dictionary and str(bond_value.get("partnerId", "")) == first_id:
			second_bond = bond_value
			break
	if first_bond.is_empty() or second_bond.is_empty():
		return 0.0
	var trust := mini(int(first_bond.get("trust", 50)), int(second_bond.get("trust", 50)))
	var respect := mini(int(first_bond.get("respect", 50)), int(second_bond.get("respect", 50)))
	var resentment := maxi(int(first_bond.get("resentment", 0)), int(second_bond.get("resentment", 0)))
	if trust < 70 or respect < 65 or resentment >= 50:
		return 0.0
	var admiration := mini(int(first_bond.get("admiration", 50)), int(second_bond.get("admiration", 50)))
	var obligation := mini(int(first_bond.get("obligation", 0)), int(second_bond.get("obligation", 0)))
	return clampf(
		12.0 + float(maxi(0, trust - 70)) * 0.35 + float(maxi(0, respect - 65)) * 0.25
		+ float(maxi(0, admiration - 50)) * 0.22 + float(maxi(0, obligation - 40)) * 0.16,
		12.0, 45.0
	)


func _bonded_focus_relief(actor: Dictionary, target_id: String) -> float:
	var allies: Array = battle.get("allActors", []) if bool(battle.get("freeForAll", false)) else battle.get("players", []) if int(actor.get("side", 0)) == 0 else battle.get("enemies", [])
	var relief := 0.0
	var faction_id := str(actor.get("factionId", ""))
	for ally_value in allies:
		if not ally_value is Dictionary:
			continue
		var ally: Dictionary = ally_value
		if str(ally.get("id", "")) == str(actor.get("id", "")) or int(ally.get("hp", 0)) <= 0:
			continue
		if bool(battle.get("freeForAll", false)) and str(ally.get("factionId", "")) != faction_id:
			continue
		if str(ally.get("targetId", "")) != target_id:
			continue
		relief += _reciprocal_bond_support(actor, ally) * 0.75
	return minf(64.0, relief)


func _rescue_priority(actor: Dictionary, candidate: Dictionary) -> float:
	# Intercept an opponent pressuring a badly wounded ally, without rewarding
	# a rescue bonus when that opponent is already fighting the acting gladiator.
	var threatened_ally_id := str(candidate.get("targetId", ""))
	if threatened_ally_id.is_empty() or threatened_ally_id == str(actor.get("id", "")):
		return 0.0
	var free_for_all := bool(battle.get("freeForAll", false))
	var allies: Array = []
	if free_for_all:
		allies = battle.get("allActors", [])
	else:
		allies = battle.get("players", []) if int(actor.get("side", 0)) == 0 else battle.get("enemies", [])
	for ally_value in allies:
		if not (ally_value is Dictionary):
			continue
		var ally: Dictionary = ally_value
		if str(ally.get("id", "")) != threatened_ally_id or int(ally.get("hp", 0)) <= 0:
			continue
		if free_for_all and str(ally.get("factionId", "")) != str(actor.get("factionId", "")):
			return 0.0
		var health_ratio := float(ally.get("hp", 0)) / maxf(1.0, float(ally.get("maxHp", 1)))
		var urgency := clampf((0.70 - health_ratio) / 0.70, 0.0, 1.0)
		var bond_support := _reciprocal_bond_support(actor, ally)
		return urgency * (190.0 + bond_support * 1.2)
	return 0.0

func _record_bond_rescue(attacker: Dictionary, defender: Dictionary) -> void:
	var rescued_partner_id := str(attacker.get("rescuePartnerId", ""))
	if rescued_partner_id.is_empty() or str(defender.get("targetId", "")) != rescued_partner_id:
		return
	var allies: Array = battle.get("allActors", []) if bool(battle.get("freeForAll", false)) else battle.get("players", []) if int(attacker.get("side", 0)) == 0 else battle.get("enemies", [])
	var rescued_partner: Dictionary = {}
	for ally_value in allies:
		if ally_value is Dictionary and str(ally_value.get("id", "")) == rescued_partner_id:
			rescued_partner = ally_value
			break
	if rescued_partner.is_empty() or int(rescued_partner.get("hp", 0)) <= 0:
		return
	var rescuer_id := str(attacker.get("id", ""))
	var cooldowns: Dictionary = battle.get("bondRescueCooldowns", {})
	var pair_key := "%s|%s" % [rescuer_id, rescued_partner_id]
	var now := float(battle.get("elapsed", 0.0))
	if now < float(cooldowns.get(pair_key, -1.0)):
		return
	cooldowns[pair_key] = now + 10.0
	battle["bondRescueCooldowns"] = cooldowns
	_emit(
		"bond-rescue",
		"%s intercepts %s to protect %s." % [str(attacker.get("name", "A gladiator")), str(defender.get("name", "an opponent")), str(rescued_partner.get("name", "a companion"))],
		rescuer_id,
		rescued_partner_id,
		{"threatId": str(defender.get("id", ""))}
	)


func _rear_attack_bonus(attacker: Dictionary, defender: Dictionary) -> float:
	var horizontal_offset := float(attacker.get("x", 0.0)) - float(defender.get("x", 0.0))
	if absf(horizontal_offset) <= 0.001:
		return 0.0
	var attacker_side := 1 if horizontal_offset > 0.0 else -1
	var defender_facing := 1 if int(defender.get("facing", 1)) >= 0 else -1
	return 0.06 if attacker_side != defender_facing else 0.0

func _apply_close_range_spacing(actor: Dictionary, target: Dictionary, speed: float, dt: float, maximum_reach: float) -> void:
	var current := Vector2(float(actor.get("x", 0.0)), float(actor.get("y", 0.0)))
	var target_position := Vector2(float(target.get("x", 0.0)), float(target.get("y", 0.0)))
	var toward_target := current.direction_to(target_position)
	if toward_target.length_squared() <= 0.001:
		return
	var lateral := Vector2(-toward_target.y, toward_target.x)
	var separation := _separation_force(actor, toward_target)
	var lateral_pressure := separation.dot(lateral)
	if absf(lateral_pressure) <= 0.001:
		return
	var radial_offset := current - target_position
	var radius := minf(radial_offset.length(), maximum_reach + 6.0)
	var orbit_sign := signf(lateral_pressure)
	var orbit_angle := clampf(absf(lateral_pressure) * speed * dt * 0.55 / maxf(radius, 1.0), 0.0, 0.04)
	if orbit_angle <= 0.0001:
		return
	var next_position := target_position + radial_offset.normalized().rotated(orbit_sign * orbit_angle) * radius
	actor["x"] = next_position.x
	actor["y"] = next_position.y

func _move_actor(actor: Dictionary, target: Dictionary, speed: float, dt: float, toward_target: bool) -> void:
	var current := Vector2(float(actor.get("x", 0.0)), float(actor.get("y", 0.0)))
	var destination := Vector2(float(target.get("x", 0.0)), float(target.get("y", 0.0)))
	var direction := current.direction_to(destination)
	if not toward_target:
		direction = -direction
	var separation := _separation_force(actor, direction)
	var movement := direction + separation
	if movement.length_squared() > 0.001:
		direction = movement.normalized()
	var next_position := current + direction * speed * dt
	actor["x"] = next_position.x
	actor["y"] = next_position.y

func _separation_force(actor: Dictionary, heading: Vector2) -> Vector2:
	var candidates: Array = []
	var free_for_all := bool(battle.get("freeForAll", false))
	if free_for_all:
		candidates = battle.get("allActors", [])
	else:
		candidates.append_array(battle.get("players", []))
		candidates.append_array(battle.get("enemies", []))
	var actor_position := Vector2(float(actor.get("x", 0.0)), float(actor.get("y", 0.0)))
	var actor_id := str(actor.get("id", ""))
	var friendly_minimum_gap := 46.0
	if not free_for_all:
		var own_side_actors: Array = battle.get("players", []) if int(actor.get("side", 0)) == 0 else battle.get("enemies", [])
		if own_side_actors.size() >= 5:
			friendly_minimum_gap = 64.0
	var force := Vector2.ZERO
	for other_value in candidates:
		if not (other_value is Dictionary):
			continue
		var other: Dictionary = other_value
		var other_id := str(other.get("id", ""))
		if other_id == actor_id or int(other.get("hp", 0)) <= 0:
			continue
		var friendly := str(other.get("factionId", "")) == str(actor.get("factionId", "")) if free_for_all else int(other.get("side", -1)) == int(actor.get("side", -2))
		var minimum_gap := friendly_minimum_gap if friendly else 26.0
		var away := actor_position - Vector2(float(other.get("x", 0.0)), float(other.get("y", 0.0)))
		var distance := away.length()
		if distance >= minimum_gap:
			continue
		if distance <= 0.001:
			away = Vector2(0.0, 1.0 if actor_id < other_id else -1.0)
		else:
			away /= distance
		if heading.length_squared() > 0.001 and away.dot(heading) < -0.6:
			var lateral := Vector2(-heading.y, heading.x)
			var lateral_sign := 1.0 if actor_id < other_id else -1.0
			if absf(away.dot(lateral)) > 0.001:
				lateral_sign = signf(away.dot(lateral))
			away = (away * 0.2 + lateral * lateral_sign * 0.85).normalized()
		var penetration := clampf((minimum_gap - distance) / minimum_gap, 0.0, 1.0)
		force += away * penetration * (0.72 if friendly else 0.32)
	return force.limit_length(0.85)

func _emit(kind: String, message: String, source_id: String = "", target_id: String = "", details: Dictionary = {}) -> void:
	var events: Array = battle.get("events", [])
	var sequence := int(battle.get("eventSequence", 0)) + 1
	battle["eventSequence"] = sequence
	var event := {"sequence": sequence, "time": float(battle.get("elapsed", 0.0)), "kind": kind, "text": message, "sourceId": source_id, "targetId": target_id}
	for key in details:
		event[key] = details[key]
	events.append(event)
	while events.size() > 100:
		events.pop_front()
	battle["events"] = events
	battle["lastEvent"] = message
	if kind == "fall":
		var falls: Array = battle.get("falls", [])
		falls.append(message)
		battle["falls"] = falls
