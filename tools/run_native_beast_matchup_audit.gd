extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const SKILL_SYSTEM_SCRIPT = preload("res://scripts/skill_system.gd")
const PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")

const WEATHER_IDS: Array[String] = ["clear", "rain", "mud", "wind", "heat", "snow", "frost"]
const SAMPLES_PER_CELL := 100
const SEED_START := 255000
const STEP_SECONDS := 0.05
const MAX_STEPS := 6000
const REGION_ID := "rome"
const OUTPUT_DIR := "res://art/generated/beast-matchup-audit"
const JSON_PATH := OUTPUT_DIR + "/native-beast-matchup-audit.json"
const MARKDOWN_PATH := OUTPUT_DIR + "/native-beast-matchup-audit.md"

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Game database failed to load: %s" % str(database.load_errors))
		return

	var store = STORE_SCRIPT.new()
	root.add_child(store)
	await process_frame

	var stages: Array = database.beasts.get("stages", [])
	if stages.size() != 3:
		failures.append("The native audit requires all three authored beast profiles.")
	for weather_id in WEATHER_IDS:
		if not database.world.get("weather", {}).has(weather_id):
			failures.append("The world weather catalogue is missing %s." % weather_id)
	if failures.size() > 0:
		_failures(failures)
		return

	var school_ids: Array[String] = database.school_ids()
	if school_ids.size() != 16:
		failures.append("Expected all 16 native schools; found %d." % school_ids.size())

	# Verify that the same school/beast/weather/seed tuple reproduces identical results.
	var control_fighter := _build_baseline_fighter(database, "murmillo", "audit-determinism")
	var control_weather: Dictionary = database.world.weather["clear"]
	var control_beast: Dictionary = BEAST_RULES_SCRIPT.scale_profile(stages[0], 1.0, 1.0)
	var control_a: Dictionary = _simulate_match(database, store, control_fighter, control_beast, control_weather, SEED_START)
	var control_b: Dictionary = _simulate_match(database, store, control_fighter, control_beast, control_weather, SEED_START)
	if control_a != control_b:
		failures.append("A repeated native match with the same seed produced different outcome/telemetry.")

	var region: Dictionary = database.catalog.get("regions", {}).get(REGION_ID, {})
	var region_health: float = float(region.get("enemyHealth", 1.0))
	var region_strength: float = float(region.get("enemyStrength", 1.0))
	var results: Array[Dictionary] = []
	var total_matches := 0
	var total_wins := 0
	var total_losses := 0
	var total_draws := 0
	var total_timeouts := 0
	var matrix_cells := school_ids.size() * stages.size() * WEATHER_IDS.size()

	for school_id in school_ids:
		var fighter_template := _build_baseline_fighter(database, school_id, "audit-%s" % school_id)
		var weapon_id := str(fighter_template.get("auditWeaponId", ""))
		var weapon_type := str(fighter_template.get("weaponType", "melee"))
		var weapon_damage := int(fighter_template.get("weaponDamage", 1))
		var school: Dictionary = database.school_info(school_id)
		for stage_value in stages:
			var raw_stage: Dictionary = stage_value
			var beast_profile: Dictionary = BEAST_RULES_SCRIPT.scale_profile(raw_stage, region_health, region_strength)
			for weather_id in WEATHER_IDS:
				var weather: Dictionary = database.world.weather[weather_id]
				var cell := _new_cell(school_id, school, weapon_id, weapon_type, weapon_damage, beast_profile, weather_id)
				for sample_index in range(SAMPLES_PER_CELL):
					var seed_value := SEED_START + sample_index
					var match_result := _simulate_match(database, store, fighter_template, beast_profile, weather, seed_value)
					if not bool(match_result.get("ok", false)):
						failures.append("Match setup failed for %s vs %s in %s (seed %d): %s." % [
							school_id, str(beast_profile.get("id", "beast")), weather_id, seed_value, str(match_result.get("reason", "unknown"))
						])
						continue
					_accumulate(cell, match_result)
				_finalize_cell(cell)
				results.append(cell)
				total_matches += int(cell.get("samples", 0))
				total_wins += int(cell.get("wins", 0))
				total_losses += int(cell.get("losses", 0))
				total_draws += int(cell.get("draws", 0))
				total_timeouts += int(cell.get("timeouts", 0))
				print("BEAST_MATCHUP_CELL school=%s beast=%s weather=%s wins=%d/%d losses=%d draws=%d timeout=%d" % [
					school_id, str(beast_profile.get("id", "beast")), weather_id,
					int(cell.get("wins", 0)), int(cell.get("samples", 0)), int(cell.get("losses", 0)),
					int(cell.get("draws", 0)), int(cell.get("timeouts", 0))
				])

	if total_matches != matrix_cells * SAMPLES_PER_CELL:
		failures.append("The audit completed %d/%d expected matches." % [total_matches, matrix_cells * SAMPLES_PER_CELL])
	if total_timeouts > 0:
		failures.append("The native matchup matrix contains %d unresolved 6000-step timeouts." % total_timeouts)

	var report := {
		"schemaVersion": 1,
		"auditId": "P255-native-single-beast-school-weather",
		"generatedBy": "Godot 4.7.2 CombatSimulator",
		"scope": "single fighter versus one beast; not the legacy chained three-stage Beast Hunt",
		"region": REGION_ID,
		"profile": {
			"fighterLevel": 1,
			"skills": "none learned",
			"weapon": "first compatible slot=weapon entry in catalog equipment order, matching main.gd::_default_weapon_for",
			"armor": "none",
			"sidearm": "none",
			"houseUpgrades": "none",
			"lanista": "base level-1 effects only",
			"doctore": "none",
			"injuries": "none",
			"bonds": "none",
			"schoolIdentity": "native GameDatabase.make_fighter stats, BeastCombatRules and normal CombatSimulator AI"
		},
		"sampling": {
			"samplesPerCell": SAMPLES_PER_CELL,
			"seedStartInclusive": SEED_START,
			"seedEndInclusive": SEED_START + SAMPLES_PER_CELL - 1,
			"pairedSeedSetAcrossCells": true,
			"stepSeconds": STEP_SECONDS,
			"maximumStepsPerMatch": MAX_STEPS,
			"maximumSimulatedSeconds": STEP_SECONDS * MAX_STEPS,
			"weatherIds": WEATHER_IDS,
			"adverseWeatherCount": WEATHER_IDS.size() - 1
		},
		"dimensions": {
			"schools": school_ids.size(),
			"beastSpecies": stages.size(),
			"weatherStates": WEATHER_IDS.size(),
			"cells": matrix_cells,
			"matches": total_matches
		},
		"totals": {
			"wins": total_wins,
			"losses": total_losses,
			"draws": total_draws,
			"timeouts": total_timeouts,
			"winRate": float(total_wins) / float(maxi(1, total_matches))
		},
		"results": results,
		"failures": failures
	}

	var write_result := _write_report(report)
	if not write_result:
		_fail("Could not write the native beast matchup report.")
		return
	if failures.is_empty():
		print("NATIVE BEAST MATCHUP AUDIT PASSED: cells=%d matches=%d schools=%d beasts=%d weather=%d deterministic=true timeouts=0" % [
			matrix_cells, total_matches, school_ids.size(), stages.size(), WEATHER_IDS.size()
		])
		quit(0)
	else:
		_failures(failures)

func _build_baseline_fighter(database, school_id: String, fighter_id: String) -> Dictionary:
	var fighter: Dictionary = database.make_fighter(school_id, "P255 %s" % school_id, fighter_id, 1)
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var weapon_id := ""
	var weapon: Dictionary = {}
	for item_id in equipment.keys():
		var item_value: Variant = equipment[item_id]
		if not item_value is Dictionary:
			continue
		var item: Dictionary = item_value
		var allowed_classes: Array = item.get("classes", []) if item.get("classes", []) is Array else []
		if str(item.get("slot", "")) == "weapon" and allowed_classes.has(school_id):
			weapon_id = str(item_id)
			weapon = item
			break
	fighter["gear"] = {"weapon": weapon_id, "offhandWeapon": ""}
	fighter["weaponDamage"] = int(weapon.get("modifiers", {}).get("damage", 1))
	fighter["weaponType"] = str(weapon.get("weaponType", "melee"))
	fighter["sidearmWeaponId"] = ""
	fighter["sidearmWeaponType"] = ""
	fighter["sidearmWeaponDamage"] = 0
	fighter["hasSidearm"] = false
	var proficiency = PROFICIENCY_SCRIPT.new()
	fighter["proficiencies"] = proficiency.normalize(fighter.get("proficiencies", {}))
	fighter["dualWieldMasteryEligible"] = proficiency.is_dual_wield_eligible(fighter, database.catalog)
	fighter["proficiencyCategory"] = proficiency.action_category(fighter, database.catalog)
	var skills = SKILL_SYSTEM_SCRIPT.new()
	fighter["skillBonuses"] = skills.calculate_bonuses(fighter, database.catalog, [])
	fighter["beastClassBonus"] = int(database.school_info(school_id).get("beastBonus", 0)) if school_id == "bestiarius" else 0
	fighter["auditWeaponId"] = weapon_id
	return fighter

func _simulate_match(database, store, fighter_template: Dictionary, beast_profile: Dictionary, weather: Dictionary, seed_value: int) -> Dictionary:
	var fighter := fighter_template.duplicate(true)
	var fighter_id := str(fighter.get("id", "p255-auditor"))
	var weather_modifiers: Dictionary = store.combat_weather_modifiers(fighter, weather)
	fighter["weatherSlip"] = float(weather_modifiers.get("slip", 0.0))
	fighter["weatherEvasion"] = float(weather_modifiers.get("evasion", 0.0))
	fighter["weatherRanged"] = weather_modifiers.get("ranged", {})
	var beast_weather: Dictionary = BEAST_RULES_SCRIPT.weather_modifiers(weather)
	var simulator = COMBAT_SCRIPT.new()
	var start: Dictionary = simulator.start_beast_encounter(fighter, beast_profile, seed_value, beast_weather)
	if not bool(start.get("ok", false)):
		return {"ok": false, "reason": str(start.get("reason", "start-rejected"))}
	var beast_id := "beast:%s" % str(beast_profile.get("id", "unknown"))
	var accumulated := {
		"damageReceived": 0,
		"damageDealt": 0,
		"evades": 0,
		"guardedHits": 0,
		"weatherSlips": 0
	}
	var previous_sequence := int(simulator.battle.get("eventSequence", 0))
	var steps := 0
	while simulator.is_active() and steps < MAX_STEPS:
		simulator.step(STEP_SECONDS)
		steps += 1
		var events: Array = simulator.battle.get("events", [])
		for event_value in events:
			if not event_value is Dictionary:
				continue
			var event: Dictionary = event_value
			var sequence := int(event.get("sequence", 0))
			if sequence <= previous_sequence:
				continue
			previous_sequence = maxi(previous_sequence, sequence)
			var details := event
			var kind := str(event.get("kind", ""))
			if kind == "evade" and bool(details.get("beastAttack", false)):
				accumulated["evades"] = int(accumulated["evades"]) + 1
			elif kind == "hit" and bool(details.get("beastAttack", false)) and str(event.get("targetId", "")) == fighter_id:
				accumulated["damageReceived"] = int(accumulated["damageReceived"]) + int(details.get("damage", 0))
				if bool(details.get("guarded", false)):
					accumulated["guardedHits"] = int(accumulated["guardedHits"]) + 1
				if bool(details.get("weatherSlip", false)):
					accumulated["weatherSlips"] = int(accumulated["weatherSlips"]) + 1
			elif kind == "hit" and str(event.get("sourceId", "")) == fighter_id and str(event.get("targetId", "")) == beast_id:
				accumulated["damageDealt"] = int(accumulated["damageDealt"]) + int(details.get("damage", 0))
	var battle: Dictionary = simulator.battle
	var players: Array = battle.get("players", [])
	var beasts: Array = battle.get("enemies", [])
	if players.size() != 1 or beasts.size() != 1:
		return {"ok": false, "reason": "invalid-terminal-roster"}
	var final_fighter: Dictionary = players[0]
	var final_beast: Dictionary = beasts[0]
	var outcome := str(battle.get("outcome", "ongoing"))
	if simulator.is_active() or outcome == "ongoing":
		return {
			"ok": true,
			"outcome": "timeout",
			"steps": steps,
			"elapsed": float(battle.get("elapsed", 0.0)),
			"fighterHp": int(final_fighter.get("hp", 0)),
			"fighterMaxHp": int(final_fighter.get("maxHp", 1)),
			"beastHp": int(final_beast.get("hp", 0)),
			"damageReceived": int(accumulated["damageReceived"]),
			"damageDealt": int(accumulated["damageDealt"]),
			"beastAttacks": int(final_beast.get("attacks", 0)),
			"beastHits": int(final_beast.get("hits", 0)),
			"fighterAttacks": int(final_fighter.get("attacks", 0)),
			"fighterHits": int(final_fighter.get("hits", 0)),
			"evades": int(accumulated["evades"]),
			"guardedHits": int(accumulated["guardedHits"]),
			"weatherSlips": int(accumulated["weatherSlips"])
		}
	return {
		"ok": true,
		"outcome": outcome,
		"steps": steps,
		"elapsed": float(battle.get("elapsed", 0.0)),
		"fighterHp": int(final_fighter.get("hp", 0)),
		"fighterMaxHp": int(final_fighter.get("maxHp", 1)),
		"beastHp": int(final_beast.get("hp", 0)),
		"damageReceived": int(accumulated["damageReceived"]),
		"damageDealt": int(accumulated["damageDealt"]),
		"beastAttacks": int(final_beast.get("attacks", 0)),
		"beastHits": int(final_beast.get("hits", 0)),
		"fighterAttacks": int(final_fighter.get("attacks", 0)),
		"fighterHits": int(final_fighter.get("hits", 0)),
		"evades": int(accumulated["evades"]),
		"guardedHits": int(accumulated["guardedHits"]),
		"weatherSlips": int(accumulated["weatherSlips"])
	}

func _new_cell(school_id: String, school: Dictionary, weapon_id: String, weapon_type: String, weapon_damage: int, beast: Dictionary, weather_id: String) -> Dictionary:
	return {
		"schoolId": school_id,
		"schoolName": str(school.get("name", school_id)),
		"recruitable": bool(school.get("recruitable", not bool(school.get("special", false)))),
		"weaponId": weapon_id,
		"weaponType": weapon_type,
		"weaponDamage": weapon_damage,
		"baseDefense": int(school.get("stats", {}).get("defense", 0)),
		"beastId": str(beast.get("id", "")),
		"beastName": str(beast.get("name", "")),
		"weatherId": weather_id,
		"samples": 0,
		"wins": 0,
		"losses": 0,
		"draws": 0,
		"timeouts": 0,
		"fighterHpRemainingTotal": 0,
		"fighterHpRemainingPercentTotal": 0.0,
		"beastHpRemainingTotal": 0,
		"damageReceivedTotal": 0,
		"damageDealtTotal": 0,
		"elapsedSecondsTotal": 0.0,
		"fighterAttacksTotal": 0,
		"fighterHitsTotal": 0,
		"beastAttacksTotal": 0,
		"beastHitsTotal": 0,
		"evadesTotal": 0,
		"guardedHitsTotal": 0,
		"weatherSlipsTotal": 0
	}

func _accumulate(cell: Dictionary, match_result: Dictionary) -> void:
	cell["samples"] = int(cell["samples"]) + 1
	var outcome := str(match_result.get("outcome", "draw"))
	match outcome:
		"players_win":
			cell["wins"] = int(cell["wins"]) + 1
		"enemies_win":
			cell["losses"] = int(cell["losses"]) + 1
		"timeout":
			cell["timeouts"] = int(cell["timeouts"]) + 1
		_:
			cell["draws"] = int(cell["draws"]) + 1
	var fighter_hp := int(match_result.get("fighterHp", 0))
	var fighter_max_hp := maxi(1, int(match_result.get("fighterMaxHp", 1)))
	cell["fighterHpRemainingTotal"] = int(cell["fighterHpRemainingTotal"]) + fighter_hp
	cell["fighterHpRemainingPercentTotal"] = float(cell["fighterHpRemainingPercentTotal"]) + float(fighter_hp) / float(fighter_max_hp) * 100.0
	cell["beastHpRemainingTotal"] = int(cell["beastHpRemainingTotal"]) + int(match_result.get("beastHp", 0))
	cell["damageReceivedTotal"] = int(cell["damageReceivedTotal"]) + int(match_result.get("damageReceived", 0))
	cell["damageDealtTotal"] = int(cell["damageDealtTotal"]) + int(match_result.get("damageDealt", 0))
	cell["elapsedSecondsTotal"] = float(cell["elapsedSecondsTotal"]) + float(match_result.get("elapsed", 0.0))
	cell["fighterAttacksTotal"] = int(cell["fighterAttacksTotal"]) + int(match_result.get("fighterAttacks", 0))
	cell["fighterHitsTotal"] = int(cell["fighterHitsTotal"]) + int(match_result.get("fighterHits", 0))
	cell["beastAttacksTotal"] = int(cell["beastAttacksTotal"]) + int(match_result.get("beastAttacks", 0))
	cell["beastHitsTotal"] = int(cell["beastHitsTotal"]) + int(match_result.get("beastHits", 0))
	cell["evadesTotal"] = int(cell["evadesTotal"]) + int(match_result.get("evades", 0))
	cell["guardedHitsTotal"] = int(cell["guardedHitsTotal"]) + int(match_result.get("guardedHits", 0))
	cell["weatherSlipsTotal"] = int(cell["weatherSlipsTotal"]) + int(match_result.get("weatherSlips", 0))

func _finalize_cell(cell: Dictionary) -> void:
	var sample_count := maxi(1, int(cell.get("samples", 0)))
	var wins := int(cell.get("wins", 0))
	var interval := _wilson_interval(wins, sample_count)
	cell["winRate"] = float(wins) / float(sample_count)
	cell["winRate95CiLow"] = interval.x
	cell["winRate95CiHigh"] = interval.y
	cell["averageFighterHpRemaining"] = float(cell["fighterHpRemainingTotal"]) / float(sample_count)
	cell["averageFighterHpRemainingPercent"] = float(cell["fighterHpRemainingPercentTotal"]) / float(sample_count)
	cell["averageBeastHpRemaining"] = float(cell["beastHpRemainingTotal"]) / float(sample_count)
	cell["averageDamageReceived"] = float(cell["damageReceivedTotal"]) / float(sample_count)
	cell["averageDamageDealt"] = float(cell["damageDealtTotal"]) / float(sample_count)
	cell["averageElapsedSeconds"] = float(cell["elapsedSecondsTotal"]) / float(sample_count)
	cell["averageFighterAttacks"] = float(cell["fighterAttacksTotal"]) / float(sample_count)
	cell["averageFighterHits"] = float(cell["fighterHitsTotal"]) / float(sample_count)
	cell["averageBeastAttacks"] = float(cell["beastAttacksTotal"]) / float(sample_count)
	cell["averageBeastHits"] = float(cell["beastHitsTotal"]) / float(sample_count)
	cell["averageEvades"] = float(cell["evadesTotal"]) / float(sample_count)
	cell["averageGuardedBeastHits"] = float(cell["guardedHitsTotal"]) / float(sample_count)
	cell["averageWeatherSlips"] = float(cell["weatherSlipsTotal"]) / float(sample_count)

func _wilson_interval(wins: int, samples: int) -> Vector2:
	var total := float(maxi(1, samples))
	var z := 1.96
	var proportion := float(wins) / total
	var denominator := 1.0 + z * z / total
	var center := (proportion + z * z / (2.0 * total)) / denominator
	var margin := z * sqrt((proportion * (1.0 - proportion) + z * z / (4.0 * total)) / total) / denominator
	return Vector2(maxf(0.0, center - margin), minf(1.0, center + margin))

func _write_report(report: Dictionary) -> bool:
	var absolute_directory := ProjectSettings.globalize_path(OUTPUT_DIR)
	var directory_error := DirAccess.make_dir_recursive_absolute(absolute_directory)
	if directory_error != OK and directory_error != ERR_ALREADY_EXISTS:
		push_error("Could not create native beast audit directory: %s" % error_string(directory_error))
		return false
	var json_file := FileAccess.open(JSON_PATH, FileAccess.WRITE)
	if json_file == null:
		push_error("Could not open native beast matchup JSON output.")
		return false
	json_file.store_string(JSON.stringify(report, "\t", true, true))
	json_file.flush()
	json_file.close()
	var markdown_file := FileAccess.open(MARKDOWN_PATH, FileAccess.WRITE)
	if markdown_file == null:
		push_error("Could not open native beast matchup Markdown output.")
		return false
	markdown_file.store_string(_markdown_report(report))
	markdown_file.flush()
	markdown_file.close()
	return true

func _markdown_report(report: Dictionary) -> String:
	var sampling: Dictionary = report.get("sampling", {})
	var dimensions: Dictionary = report.get("dimensions", {})
	var totals: Dictionary = report.get("totals", {})
	var lines: Array[String] = [
		"# P255 — Native single-beast school/weather matchup audit",
		"",
		"- Scope: one level-1 native fighter versus one native beast; this is not chained Beast Hunt.",
		"- Region: Rome; class-specific first compatible starting weapon; no armor, sidearm, learned skills, injuries, bonds or house upgrades.",
		"- Seeds: %d–%d, paired across every school/beast/weather cell (%d samples per cell)." % [
			int(sampling.get("seedStartInclusive", 0)), int(sampling.get("seedEndInclusive", 0)), int(sampling.get("samplesPerCell", 0))
		],
		"- Matrix: %d schools × %d beast species × %d weather states = %d cells / %d single-bout simulations." % [
			int(dimensions.get("schools", 0)), int(dimensions.get("beastSpecies", 0)), int(dimensions.get("weatherStates", 0)),
			int(dimensions.get("cells", 0)), int(dimensions.get("matches", 0))
		],
		"- Outcomes: %d wins, %d losses, %d draws, %d timeouts." % [
			int(totals.get("wins", 0)), int(totals.get("losses", 0)), int(totals.get("draws", 0)), int(totals.get("timeouts", 0))
		],
		"- Overall single-bout win rate: %.2f%%." % [100.0 * float(totals.get("winRate", 0.0))],
		"",
		"## Cell results",
		"",
		"| School | Starting weapon | Beast | Weather | N | W-L-D | Win rate (95% Wilson CI) | Avg HP left | Avg damage received | Avg duration |",
		"|---|---|---|---|---:|---:|---:|---:|---:|---:|"
	]
	for cell_value in report.get("results", []):
		var cell: Dictionary = cell_value
		lines.append("| %s | %s (%s) | %s | %s | %d | %d-%d-%d | %.1f%% (%.1f–%.1f%%) | %.1f%% | %.1f | %.2fs |" % [
			str(cell.get("schoolName", cell.get("schoolId", ""))),
			str(cell.get("weaponId", "")), str(cell.get("weaponType", "")),
			str(cell.get("beastName", cell.get("beastId", ""))), str(cell.get("weatherId", "")),
			int(cell.get("samples", 0)), int(cell.get("wins", 0)), int(cell.get("losses", 0)), int(cell.get("draws", 0)),
			100.0 * float(cell.get("winRate", 0.0)), 100.0 * float(cell.get("winRate95CiLow", 0.0)), 100.0 * float(cell.get("winRate95CiHigh", 0.0)),
			float(cell.get("averageFighterHpRemainingPercent", 0.0)), float(cell.get("averageDamageReceived", 0.0)),
			float(cell.get("averageElapsedSeconds", 0.0))
		])
	lines.append("")
	lines.append("Timeouts are counted as non-wins and remain explicit. Confidence intervals are per-cell 95% Wilson intervals; samples are exploratory and do not replace a 2,000-seed chained-card balance run.")
	return "\n".join(lines) + "\n"

func _new_cell(school_id: String, school: Dictionary, weapon_id: String, weapon_type: String, weapon_damage: int, beast: Dictionary, weather_id: String) -> Dictionary:
	return {
		"schoolId": school_id,
		"schoolName": str(school.get("name", school_id)),
		"recruitable": bool(school.get("recruitable", not bool(school.get("special", false)))),
		"weaponId": weapon_id,
		"weaponType": weapon_type,
		"weaponDamage": weapon_damage,
		"baseDefense": int(school.get("stats", {}).get("defense", 0)),
		"beastId": str(beast.get("id", "")),
		"beastName": str(beast.get("name", "")),
		"weatherId": weather_id,
		"samples": 0,
		"wins": 0,
		"losses": 0,
		"draws": 0,
		"timeouts": 0,
		"fighterHpRemainingTotal": 0,
		"fighterHpRemainingPercentTotal": 0.0,
		"beastHpRemainingTotal": 0,
		"damageReceivedTotal": 0,
		"damageDealtTotal": 0,
		"elapsedSecondsTotal": 0.0,
		"fighterAttacksTotal": 0,
		"fighterHitsTotal": 0,
		"beastAttacksTotal": 0,
		"beastHitsTotal": 0,
		"evadesTotal": 0,
		"guardedHitsTotal": 0,
		"weatherSlipsTotal": 0
	}

func _accumulate(cell: Dictionary, match_result: Dictionary) -> void:
	cell["samples"] = int(cell["samples"]) + 1
	var outcome := str(match_result.get("outcome", "draw"))
	match outcome:
		"players_win":
			cell["wins"] = int(cell["wins"]) + 1
		"enemies_win":
			cell["losses"] = int(cell["losses"]) + 1
		"timeout":
			cell["timeouts"] = int(cell["timeouts"]) + 1
		_:
			cell["draws"] = int(cell["draws"]) + 1
	var fighter_hp := int(match_result.get("fighterHp", 0))
	var fighter_max_hp := maxi(1, int(match_result.get("fighterMaxHp", 1)))
	cell["fighterHpRemainingTotal"] = int(cell["fighterHpRemainingTotal"]) + fighter_hp
	cell["fighterHpRemainingPercentTotal"] = float(cell["fighterHpRemainingPercentTotal"]) + float(fighter_hp) / float(fighter_max_hp) * 100.0
	cell["beastHpRemainingTotal"] = int(cell["beastHpRemainingTotal"]) + int(match_result.get("beastHp", 0))
	cell["damageReceivedTotal"] = int(cell["damageReceivedTotal"]) + int(match_result.get("damageReceived", 0))
	cell["damageDealtTotal"] = int(cell["damageDealtTotal"]) + int(match_result.get("damageDealt", 0))
	cell["elapsedSecondsTotal"] = float(cell["elapsedSecondsTotal"]) + float(match_result.get("elapsed", 0.0))
	cell["fighterAttacksTotal"] = int(cell["fighterAttacksTotal"]) + int(match_result.get("fighterAttacks", 0))
	cell["fighterHitsTotal"] = int(cell["fighterHitsTotal"]) + int(match_result.get("fighterHits", 0))
	cell["beastAttacksTotal"] = int(cell["beastAttacksTotal"]) + int(match_result.get("beastAttacks", 0))
	cell["beastHitsTotal"] = int(cell["beastHitsTotal"]) + int(match_result.get("beastHits", 0))
	cell["evadesTotal"] = int(cell["evadesTotal"]) + int(match_result.get("evades", 0))
	cell["guardedHitsTotal"] = int(cell["guardedHitsTotal"]) + int(match_result.get("guardedHits", 0))
	cell["weatherSlipsTotal"] = int(cell["weatherSlipsTotal"]) + int(match_result.get("weatherSlips", 0))

func _finalize_cell(cell: Dictionary) -> void:
	var sample_count := maxi(1, int(cell.get("samples", 0)))
	var wins := int(cell.get("wins", 0))
	var interval := _wilson_interval(wins, sample_count)
	cell["winRate"] = float(wins) / float(sample_count)
	cell["winRate95CiLow"] = interval.x
	cell["winRate95CiHigh"] = interval.y
	cell["averageFighterHpRemaining"] = float(cell["fighterHpRemainingTotal"]) / float(sample_count)
	cell["averageFighterHpRemainingPercent"] = float(cell["fighterHpRemainingPercentTotal"]) / float(sample_count)
	cell["averageBeastHpRemaining"] = float(cell["beastHpRemainingTotal"]) / float(sample_count)
	cell["averageDamageReceived"] = float(cell["damageReceivedTotal"]) / float(sample_count)
	cell["averageDamageDealt"] = float(cell["damageDealtTotal"]) / float(sample_count)
	cell["averageElapsedSeconds"] = float(cell["elapsedSecondsTotal"]) / float(sample_count)
	cell["averageFighterAttacks"] = float(cell["fighterAttacksTotal"]) / float(sample_count)
	cell["averageFighterHits"] = float(cell["fighterHitsTotal"]) / float(sample_count)
	cell["averageBeastAttacks"] = float(cell["beastAttacksTotal"]) / float(sample_count)
	cell["averageBeastHits"] = float(cell["beastHitsTotal"]) / float(sample_count)
	cell["averageEvades"] = float(cell["evadesTotal"]) / float(sample_count)
	cell["averageGuardedBeastHits"] = float(cell["guardedHitsTotal"]) / float(sample_count)
	cell["averageWeatherSlips"] = float(cell["weatherSlipsTotal"]) / float(sample_count)

func _wilson_interval(wins: int, samples: int) -> Vector2:
	var total := float(maxi(1, samples))
	var z := 1.96
	var proportion := float(wins) / total
	var denominator := 1.0 + z * z / total
	var center := (proportion + z * z / (2.0 * total)) / denominator
	var margin := z * sqrt((proportion * (1.0 - proportion) + z * z / (4.0 * total)) / total) / denominator
	return Vector2(maxf(0.0, center - margin), minf(1.0, center + margin))

func _write_report(report: Dictionary) -> bool:
	var absolute_directory := ProjectSettings.globalize_path(OUTPUT_DIR)
	var directory_error := DirAccess.make_dir_recursive_absolute(absolute_directory)
	if directory_error != OK and directory_error != ERR_ALREADY_EXISTS:
		push_error("Could not create native beast audit directory: %s" % error_string(directory_error))
		return false
	var json_file := FileAccess.open(JSON_PATH, FileAccess.WRITE)
	if json_file == null:
		push_error("Could not open native beast matchup JSON output.")
		return false
	json_file.store_string(JSON.stringify(report, "\t", true, true))
	json_file.flush()
	json_file.close()
	var markdown_file := FileAccess.open(MARKDOWN_PATH, FileAccess.WRITE)
	if markdown_file == null:
		push_error("Could not open native beast matchup Markdown output.")
		return false
	markdown_file.store_string(_markdown_report(report))
	markdown_file.flush()
	markdown_file.close()
	return true

func _markdown_report(report: Dictionary) -> String:
	var sampling: Dictionary = report.get("sampling", {})
	var dimensions: Dictionary = report.get("dimensions", {})
	var totals: Dictionary = report.get("totals", {})
	var lines: Array[String] = [
		"# P255 — Native single-beast school/weather matchup audit",
		"",
		"- Scope: one level-1 native fighter versus one native beast; this is not chained Beast Hunt.",
		"- Region: Rome; class-specific first compatible starting weapon; no armor, sidearm, learned skills, injuries, bonds or house upgrades.",
		"- Seeds: %d–%d, paired across every school/beast/weather cell (%d samples per cell)." % [
			int(sampling.get("seedStartInclusive", 0)), int(sampling.get("seedEndInclusive", 0)), int(sampling.get("samplesPerCell", 0))
		],
		"- Matrix: %d schools × %d beast species × %d weather states = %d cells / %d single-bout simulations." % [
			int(dimensions.get("schools", 0)), int(dimensions.get("beastSpecies", 0)), int(dimensions.get("weatherStates", 0)),
			int(dimensions.get("cells", 0)), int(dimensions.get("matches", 0))
		],
		"- Outcomes: %d wins, %d losses, %d draws, %d timeouts." % [
			int(totals.get("wins", 0)), int(totals.get("losses", 0)), int(totals.get("draws", 0)), int(totals.get("timeouts", 0))
		],
		"- Overall single-bout win rate: %.2f%%." % [100.0 * float(totals.get("winRate", 0.0))],
		"",
		"## Cell results",
		"",
		"| School | Starting weapon | Beast | Weather | N | W-L-D | Win rate (95% Wilson CI) | Avg HP left | Avg damage received | Avg duration |",
		"|---|---|---|---|---:|---:|---:|---:|---:|---:|"
	]
	for cell_value in report.get("results", []):
		var cell: Dictionary = cell_value
		lines.append("| %s | %s (%s) | %s | %s | %d | %d-%d-%d | %.1f%% (%.1f–%.1f%%) | %.1f%% | %.1f | %.2fs |" % [
			str(cell.get("schoolName", cell.get("schoolId", ""))),
			str(cell.get("weaponId", "")), str(cell.get("weaponType", "")),
			str(cell.get("beastName", cell.get("beastId", ""))), str(cell.get("weatherId", "")),
			int(cell.get("samples", 0)), int(cell.get("wins", 0)), int(cell.get("losses", 0)), int(cell.get("draws", 0)),
			100.0 * float(cell.get("winRate", 0.0)), 100.0 * float(cell.get("winRate95CiLow", 0.0)), 100.0 * float(cell.get("winRate95CiHigh", 0.0)),
			float(cell.get("averageFighterHpRemainingPercent", 0.0)), float(cell.get("averageDamageReceived", 0.0)),
			float(cell.get("averageElapsedSeconds", 0.0))
		])
	lines.append("")
	lines.append("Timeouts are counted as non-wins and remain explicit. Confidence intervals are per-cell 95% Wilson intervals; samples are exploratory and do not replace a 2,000-seed chained-card balance run.")
	return "\n".join(lines) + "\n"

func _new_cell(school_id: String, school: Dictionary, weapon_id: String, weapon_type: String, weapon_damage: int, beast: Dictionary, weather_id: String) -> Dictionary:
	return {
		"schoolId": school_id,
		"schoolName": str(school.get("name", school_id)),
		"recruitable": bool(school.get("recruitable", not bool(school.get("special", false)))),
		"weaponId": weapon_id,
		"weaponType": weapon_type,
		"weaponDamage": weapon_damage,
		"baseDefense": int(school.get("stats", {}).get("defense", 0)),
		"beastId": str(beast.get("id", "")),
		"beastName": str(beast.get("name", "")),
		"weatherId": weather_id,
		"samples": 0,
		"wins": 0,
		"losses": 0,
		"draws": 0,
		"timeouts": 0,
		"fighterHpRemainingTotal": 0,
		"fighterHpRemainingPercentTotal": 0.0,
		"beastHpRemainingTotal": 0,
		"damageReceivedTotal": 0,
		"damageDealtTotal": 0,
		"elapsedSecondsTotal": 0.0,
		"fighterAttacksTotal": 0,
		"fighterHitsTotal": 0,
		"beastAttacksTotal": 0,
		"beastHitsTotal": 0,
		"evadesTotal": 0,
		"guardedHitsTotal": 0,
		"weatherSlipsTotal": 0
	}

func _accumulate(cell: Dictionary, match_result: Dictionary) -> void:
	cell["samples"] = int(cell["samples"]) + 1
	var outcome := str(match_result.get("outcome", "draw"))
	match outcome:
		"players_win":
			cell["wins"] = int(cell["wins"]) + 1
		"enemies_win":
			cell["losses"] = int(cell["losses"]) + 1
		"timeout":
			cell["timeouts"] = int(cell["timeouts"]) + 1
		_:
			cell["draws"] = int(cell["draws"]) + 1
	var fighter_hp := int(match_result.get("fighterHp", 0))
	var fighter_max_hp := maxi(1, int(match_result.get("fighterMaxHp", 1)))
	cell["fighterHpRemainingTotal"] = int(cell["fighterHpRemainingTotal"]) + fighter_hp
	cell["fighterHpRemainingPercentTotal"] = float(cell["fighterHpRemainingPercentTotal"]) + float(fighter_hp) / float(fighter_max_hp) * 100.0
	cell["beastHpRemainingTotal"] = int(cell["beastHpRemainingTotal"]) + int(match_result.get("beastHp", 0))
	cell["damageReceivedTotal"] = int(cell["damageReceivedTotal"]) + int(match_result.get("damageReceived", 0))
	cell["damageDealtTotal"] = int(cell["damageDealtTotal"]) + int(match_result.get("damageDealt", 0))
	cell["elapsedSecondsTotal"] = float(cell["elapsedSecondsTotal"]) + float(match_result.get("elapsed", 0.0))
	cell["fighterAttacksTotal"] = int(cell["fighterAttacksTotal"]) + int(match_result.get("fighterAttacks", 0))
	cell["fighterHitsTotal"] = int(cell["fighterHitsTotal"]) + int(match_result.get("fighterHits", 0))
	cell["beastAttacksTotal"] = int(cell["beastAttacksTotal"]) + int(match_result.get("beastAttacks", 0))
	cell["beastHitsTotal"] = int(cell["beastHitsTotal"]) + int(match_result.get("beastHits", 0))
	cell["evadesTotal"] = int(cell["evadesTotal"]) + int(match_result.get("evades", 0))
	cell["guardedHitsTotal"] = int(cell["guardedHitsTotal"]) + int(match_result.get("guardedHits", 0))
	cell["weatherSlipsTotal"] = int(cell["weatherSlipsTotal"]) + int(match_result.get("weatherSlips", 0))

func _finalize_cell(cell: Dictionary) -> void:
	var sample_count := maxi(1, int(cell.get("samples", 0)))
	var wins := int(cell.get("wins", 0))
	var interval := _wilson_interval(wins, sample_count)
	cell["winRate"] = float(wins) / float(sample_count)
	cell["winRate95CiLow"] = interval.x
	cell["winRate95CiHigh"] = interval.y
	cell["averageFighterHpRemaining"] = float(cell["fighterHpRemainingTotal"]) / float(sample_count)
	cell["averageFighterHpRemainingPercent"] = float(cell["fighterHpRemainingPercentTotal"]) / float(sample_count)
	cell["averageBeastHpRemaining"] = float(cell["beastHpRemainingTotal"]) / float(sample_count)
	cell["averageDamageReceived"] = float(cell["damageReceivedTotal"]) / float(sample_count)
	cell["averageDamageDealt"] = float(cell["damageDealtTotal"]) / float(sample_count)
	cell["averageElapsedSeconds"] = float(cell["elapsedSecondsTotal"]) / float(sample_count)
	cell["averageFighterAttacks"] = float(cell["fighterAttacksTotal"]) / float(sample_count)
	cell["averageFighterHits"] = float(cell["fighterHitsTotal"]) / float(sample_count)
	cell["averageBeastAttacks"] = float(cell["beastAttacksTotal"]) / float(sample_count)
	cell["averageBeastHits"] = float(cell["beastHitsTotal"]) / float(sample_count)
	cell["averageEvades"] = float(cell["evadesTotal"]) / float(sample_count)
	cell["averageGuardedBeastHits"] = float(cell["guardedHitsTotal"]) / float(sample_count)
	cell["averageWeatherSlips"] = float(cell["weatherSlipsTotal"]) / float(sample_count)

func _wilson_interval(wins: int, samples: int) -> Vector2:
	var total := float(maxi(1, samples))
	var z := 1.96
	var proportion := float(wins) / total
	var denominator := 1.0 + z * z / total
	var center := (proportion + z * z / (2.0 * total)) / denominator
	var margin := z * sqrt((proportion * (1.0 - proportion) + z * z / (4.0 * total)) / total) / denominator
	return Vector2(maxf(0.0, center - margin), minf(1.0, center + margin))

func _write_report(report: Dictionary) -> bool:
	var absolute_directory := ProjectSettings.globalize_path(OUTPUT_DIR)
	var directory_error := DirAccess.make_dir_recursive_absolute(absolute_directory)
	if directory_error != OK and directory_error != ERR_ALREADY_EXISTS:
		push_error("Could not create native beast audit directory: %s" % error_string(directory_error))
		return false
	var json_file := FileAccess.open(JSON_PATH, FileAccess.WRITE)
	if json_file == null:
		push_error("Could not open native beast matchup JSON output.")
		return false
	json_file.store_string(JSON.stringify(report, "\t", true, true))
	json_file.flush()
	json_file.close()
	var markdown_file := FileAccess.open(MARKDOWN_PATH, FileAccess.WRITE)
	if markdown_file == null:
		push_error("Could not open native beast matchup Markdown output.")
		return false
	markdown_file.store_string(_markdown_report(report))
	markdown_file.flush()
	markdown_file.close()
	return true

func _markdown_report(report: Dictionary) -> String:
	var sampling: Dictionary = report.get("sampling", {})
	var dimensions: Dictionary = report.get("dimensions", {})
	var totals: Dictionary = report.get("totals", {})
	var lines: Array[String] = [
		"# P255 — Native single-beast school/weather matchup audit",
		"",
		"- Scope: one level-1 native fighter versus one native beast; this is not chained Beast Hunt.",
		"- Region: Rome; class-specific first compatible starting weapon; no armor, sidearm, learned skills, injuries, bonds or house upgrades.",
		"- Seeds: %d–%d, paired across every school/beast/weather cell (%d samples per cell)." % [
			int(sampling.get("seedStartInclusive", 0)), int(sampling.get("seedEndInclusive", 0)), int(sampling.get("samplesPerCell", 0))
		],
		"- Matrix: %d schools × %d beast species × %d weather states = %d cells / %d single-bout simulations." % [
			int(dimensions.get("schools", 0)), int(dimensions.get("beastSpecies", 0)), int(dimensions.get("weatherStates", 0)),
			int(dimensions.get("cells", 0)), int(dimensions.get("matches", 0))
		],
		"- Outcomes: %d wins, %d losses, %d draws, %d timeouts." % [
			int(totals.get("wins", 0)), int(totals.get("losses", 0)), int(totals.get("draws", 0)), int(totals.get("timeouts", 0))
		],
		"- Overall single-bout win rate: %.2f%%." % [100.0 * float(totals.get("winRate", 0.0))],
		"",
		"## Cell results",
		"",
		"| School | Starting weapon | Beast | Weather | N | W-L-D | Win rate (95% Wilson CI) | Avg HP left | Avg damage received | Avg duration |",
		"|---|---|---|---|---:|---:|---:|---:|---:|---:|"
	]
	for cell_value in report.get("results", []):
		var cell: Dictionary = cell_value
		lines.append("| %s | %s (%s) | %s | %s | %d | %d-%d-%d | %.1f%% (%.1f–%.1f%%) | %.1f%% | %.1f | %.2fs |" % [
			str(cell.get("schoolName", cell.get("schoolId", ""))),
			str(cell.get("weaponId", "")), str(cell.get("weaponType", "")),
			str(cell.get("beastName", cell.get("beastId", ""))), str(cell.get("weatherId", "")),
			int(cell.get("samples", 0)), int(cell.get("wins", 0)), int(cell.get("losses", 0)), int(cell.get("draws", 0)),
			100.0 * float(cell.get("winRate", 0.0)), 100.0 * float(cell.get("winRate95CiLow", 0.0)), 100.0 * float(cell.get("winRate95CiHigh", 0.0)),
			float(cell.get("averageFighterHpRemainingPercent", 0.0)), float(cell.get("averageDamageReceived", 0.0)),
			float(cell.get("averageElapsedSeconds", 0.0))
		])
	lines.append("")
	lines.append("Timeouts are counted as non-wins and remain explicit. Confidence intervals are per-cell 95% Wilson intervals; samples are exploratory and do not replace a 2,000-seed chained-card balance run.")
	return "\n".join(lines) + "\n"

func _fail(message: String) -> void:
	push_error(message)
	quit(1)

func _failures(failures: Array[String]) -> void:
	for failure in failures:
		push_error(failure)
	quit(1)
