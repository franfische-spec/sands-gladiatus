extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const ARENA_SCRIPT = preload("res://scripts/arena_stage.gd")

const PROFILE_SIZE := Vector2i(1440, 810)
const PROFILE_DURATION_USEC := 11000000
const MINIMUM_REPORTS := 2
const PROFILE_SEED := 20261214
const PROFILE_HP := 50000

func _initialize() -> void:
	call_deferred("_run_profiles")


func _run_profiles() -> void:
	root.size = PROFILE_SIZE
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not bool(database.get("is_ready")):
		push_error("Arena frame-budget profile could not load the game database: %s" % str(database.get("load_errors")))
		quit(1)
		return

	var profiles: Array[Dictionary] = [
		{
			"id": "1v1",
			"format_id": "duel",
			"players": [
				{"class_id": "murmillo", "name": "Aulus Varro", "weapon_id": "gladius"}
			],
			"enemies": [
				{"class_id": "secutor", "name": "Decimus Ferox", "weapon_id": "broadSpatha"}
			]
		},
		{
			"id": "3v3",
			"format_id": "triple_melee",
			"players": [
				{"class_id": "murmillo", "name": "Aulus Varro", "weapon_id": "gladius"},
				{"class_id": "retiarius", "name": "Titus Naso", "weapon_id": "barbedTrident"},
				{"class_id": "thraex", "name": "Gaius Priscus", "weapon_id": "sica"}
			],
			"enemies": [
				{"class_id": "secutor", "name": "Decimus Ferox", "weapon_id": "broadSpatha"},
				{"class_id": "hoplomachus", "name": "Lucius Varo", "weapon_id": "ironHasta"},
				{"class_id": "norse_raider", "name": "Hrothgar", "weapon_id": "northernAxe"}
			]
		},
		{
			"id": "5v5",
			"format_id": "grand_melee",
			"players": [
				{"class_id": "murmillo", "name": "Aulus Varro", "weapon_id": "gladius"},
				{"class_id": "retiarius", "name": "Dama of Antioch", "weapon_id": "barbedTrident"},
				{"class_id": "thraex", "name": "Gaius Priscus", "weapon_id": "sica"},
				{"class_id": "hoplomachus", "name": "Marcus Vero", "weapon_id": "ironHasta"},
				{"class_id": "scissor", "name": "Lucius Varo", "weapon_id": "scissorBlade"}
			],
			"enemies": [
				{"class_id": "norse_raider", "name": "Hrothgar", "weapon_id": "northernAxe"},
				{"class_id": "samurai", "name": "Takeshi", "weapon_id": "foreignKatana"},
				{"class_id": "sagittarius", "name": "Artemis", "weapon_id": "recurvedBow"},
				{"class_id": "ballistarius", "name": "Balin", "weapon_id": "crossbow"},
				{"class_id": "pugilist", "name": "Crispus", "weapon_id": "leatherCestus"}
			]
		}
	]

	var completed_profiles := 0
	for profile_index in range(profiles.size()):
		if not await _profile_scenario(database, profiles[profile_index], profile_index):
			quit(1)
			return
		completed_profiles += 1

	if completed_profiles != 3:
		push_error("Arena frame-budget profile did not complete all three fight sizes.")
		quit(1)
		return
	print("ARENA_BENCHMARK_PASSED scenarios=%d duration_seconds=%.1f minimum_windows=%d" % [
		completed_profiles,
		float(PROFILE_DURATION_USEC) / 1000000.0,
		MINIMUM_REPORTS
	])
	quit(0)


func _profile_scenario(database: Node, scenario: Dictionary, scenario_index: int) -> bool:
	var scenario_id := str(scenario.get("id", "unknown"))
	var format_id := str(scenario.get("format_id", ""))
	var players: Array = _build_roster(database, scenario.get("players", []), scenario_id + "-players")
	var enemies: Array = _build_roster(database, scenario.get("enemies", []), scenario_id + "-enemies")
	if players.is_empty() or enemies.is_empty():
		push_error("Arena frame-budget %s profile has an empty combat side." % scenario_id)
		return false

	var simulator = COMBAT_SCRIPT.new()
	var start_result: Dictionary = simulator.start_team_bout(players, enemies, PROFILE_SEED + scenario_index, format_id)
	if not bool(start_result.get("ok", false)):
		push_error("Arena frame-budget %s profile could not start: %s" % [scenario_id, str(start_result)])
		return false

	var battle_players: Array = simulator.battle.get("players", [])
	var battle_enemies: Array = simulator.battle.get("enemies", [])
	var arena = ARENA_SCRIPT.new()
	arena.name = "ArenaFrameBudget_%s" % scenario_id
	arena.position = Vector2.ZERO
	arena.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.add_child(arena)
	if bool(simulator.battle.get("teamBattle", false)):
		arena.setup_team_fighters(battle_players, battle_enemies, database.sprites)
	else:
		arena.setup_fighters(battle_players[0], battle_enemies[0], database.sprites)
	arena.configure_frame_budget_probe(scenario_id)
	await process_frame
	# Let the offscreen Arena backdrop complete its one-time rasterization before timing.
	await process_frame

	var expected_actors := players.size() + enemies.size()
	if arena.staged_actor_count() != expected_actors:
		push_error("Arena frame-budget %s staged %d of %d actors." % [scenario_id, arena.staged_actor_count(), expected_actors])
		arena.queue_free()
		await process_frame
		return false

	print("ARENA_BENCHMARK_BEGIN context=%s duration_seconds=%.1f actors=%d format=%s" % [
		scenario_id,
		float(PROFILE_DURATION_USEC) / 1000000.0,
		expected_actors,
		format_id
	])
	var started_at_usec := Time.get_ticks_usec()
	var previous_frame_usec := started_at_usec
	var simulation_accumulator := 0.0
	var rendered_frames := 0
	while Time.get_ticks_usec() - started_at_usec < PROFILE_DURATION_USEC:
		var frame_started_usec := Time.get_ticks_usec()
		var frame_delta_seconds := maxf(0.0, float(frame_started_usec - previous_frame_usec) / 1000000.0)
		previous_frame_usec = frame_started_usec
		simulation_accumulator += frame_delta_seconds
		var simulation_steps := 0
		while simulator.is_active() and simulation_accumulator >= COMBAT_SCRIPT.LIVE_STEP and simulation_steps < 240:
			simulator.step(COMBAT_SCRIPT.LIVE_STEP)
			simulation_accumulator -= COMBAT_SCRIPT.LIVE_STEP
			simulation_steps += 1
		if simulation_steps >= 240:
			simulation_accumulator = minf(simulation_accumulator, COMBAT_SCRIPT.LIVE_STEP)
		arena.update_battle(simulator.battle)
		await process_frame
		rendered_frames += 1

	var elapsed_usec := Time.get_ticks_usec() - started_at_usec
	var reports: Array = arena.get_frame_budget_reports()
	if reports.size() < MINIMUM_REPORTS:
		push_error("Arena frame-budget %s captured only %d report windows; expected at least %d." % [
			scenario_id, reports.size(), MINIMUM_REPORTS
		])
		arena.queue_free()
		await process_frame
		return false
	if not simulator.is_active():
		push_error("Arena frame-budget %s combat ended during its sustained rendering window." % scenario_id)
		arena.queue_free()
		await process_frame
		return false
	if rendered_frames <= 0:
		push_error("Arena frame-budget %s did not render any frames." % scenario_id)
		arena.queue_free()
		await process_frame
		return false

	for report_index in range(reports.size()):
		var report: Dictionary = reports[report_index]
		print("ARENA_BENCHMARK_RESULT context=%s window=%d samples=%d p95_ms=%.2f p99_ms=%.2f max_ms=%.2f over_16_67ms=%d" % [
			scenario_id,
			report_index + 1,
			int(report.get("sample_count", 0)),
			float(report.get("p95_us", 0)) / 1000.0,
			float(report.get("p99_us", 0)) / 1000.0,
			float(report.get("max_us", 0)) / 1000.0,
			int(report.get("over_budget_frames", 0))
		])
	print("ARENA_BENCHMARK_SCENARIO_OK context=%s frames=%d elapsed_ms=%d report_windows=%d actors=%d still_active=true" % [
		scenario_id,
		rendered_frames,
		int(round(float(elapsed_usec) / 1000.0)),
		reports.size(),
		expected_actors
	])
	arena.queue_free()
	await process_frame
	return true


func _build_roster(database: Node, entries: Array, id_prefix: String) -> Array:
	var roster: Array = []
	for index in range(entries.size()):
		var entry: Dictionary = entries[index]
		var fighter := _equip_fighter(
			database,
			str(entry.get("class_id", "murmillo")),
			str(entry.get("name", "The gladiator")),
			"%s-%d" % [id_prefix, index + 1],
			str(entry.get("weapon_id", "gladius"))
		)
		fighter["hp"] = PROFILE_HP
		fighter["maxHp"] = PROFILE_HP
		fighter["stamina"] = 100.0
		roster.append(fighter)
	return roster


func _equip_fighter(database: Node, class_id: String, fighter_name: String, fighter_id: String, weapon_id: String) -> Dictionary:
	var fighter: Dictionary = database.make_fighter(class_id, fighter_name, fighter_id, 4)
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var weapon: Dictionary = equipment.get(weapon_id, {})
	fighter["gear"] = {"weapon": weapon_id}
	fighter["weaponType"] = str(weapon.get("weaponType", "melee"))
	fighter["weaponDamage"] = int(weapon.get("modifiers", {}).get("damage", 1))
	return fighter
