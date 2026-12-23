extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const SKILL_SYSTEM_SCRIPT = preload("res://scripts/skill_system.gd")
const PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")
const COMBAT_EQUIPMENT_RULES_SCRIPT = preload("res://scripts/combat_equipment_rules.gd")

const SCHOOL_IDS: Array[String] = ["sagittarius", "bestiarius"]
const SLING_WEAPON_IDS: Array[String] = ["weightedSling", "leadSling"]
const WEATHER_IDS: Array[String] = ["clear", "rain", "mud", "wind", "heat", "snow", "frost"]
const SAMPLES_PER_CELL := 100
const SEED_START := 263000
const STEP_SECONDS := 0.05
const MAX_STEPS := 1600
const REGION_ID := "rome"
const OUTPUT_DIR := "res://art/generated/sling-beast-audit"
const JSON_PATH := OUTPUT_DIR + "/native-sling-beast-audit.json"
const MARKDOWN_PATH := OUTPUT_DIR + "/native-sling-beast-audit.md"
const SLING_AMMO_CAPACITY := 8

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
		failures.append("The sling audit requires all three authored beast profiles.")
	for weather_id in WEATHER_IDS:
		if not database.world.get("weather", {}).has(weather_id):
			failures.append("The world weather catalogue is missing %s." % weather_id)
	for school_id in SCHOOL_IDS:
		if not database.school_ids().has(school_id):
			failures.append("The native school catalogue is missing %s." % school_id)
	if failures.size() > 0:
		_failures(failures)
		return

	var control_fighter := _build_sling_fighter(database, "sagittarius", "weightedSling", "p263-sling-determinism")
	if control_fighter.is_empty():
		_fail("Could not prepare the deterministic sling control fighter.")
		return
	var control_weather: Dictionary = database.world.weather["clear"]
	var control_beast: Dictionary = BEAST_RULES_SCRIPT.scale_profile(stages[0], 1.0, 1.0)
	var control_a: Dictionary = _simulate_match(database, store, control_fighter, control_beast, control_weather, SEED_START)
	var control_b: Dictionary = _simulate_match(database, store, control_fighter, control_beast, control_weather, SEED_START)
	if control_a != control_b:
		failures.append("A repeated native sling match with the same seed produced different outcome/telemetry.")

	var region: Dictionary = database.catalog.get("regions", {}).get(REGION_ID, {})
	var region_health := float(region.get("enemyHealth", 1.0))
	var region_strength := float(region.get("enemyStrength", 1.0))
	var results: Array[Dictionary] = []
	var total_matches := 0
	var total_wins := 0
	var total_losses := 0
	var total_draws := 0
	var total_timeouts := 0
	var matrix_cells := SCHOOL_IDS.size() * SLING_WEAPON_IDS.size() * stages.size() * WEATHER_IDS.size()

	for school_id in SCHOOL_IDS:
		var school: Dictionary = database.school_info(school_id)
		for weapon_id in SLING_WEAPON_IDS:
			var fighter_template := _build_sling_fighter(database, school_id, weapon_id, "p263-%s-%s" % [school_id, weapon_id])
			if fighter_template.is_empty():
				failures.append("Could not prepare %s for %s." % [weapon_id, school_id])
				continue
			var weapon_damage := int(fighter_template.get("weaponDamage", 1))
			for stage_value in stages:
				var raw_stage: Dictionary = stage_value
				var beast_profile: Dictionary = BEAST_RULES_SCRIPT.scale_profile(raw_stage, region_health, region_strength)
				for weather_id in WEATHER_IDS:
					var weather: Dictionary = database.world.weather[weather_id]
					var weather_modifiers: Dictionary = store.combat_weather_modifiers(fighter_template, weather)
					var ranged_weather: Dictionary = weather_modifiers.get("ranged", {})
					var cell := _new_cell(school_id, school, weapon_id, weapon_damage, beast_profile, weather_id, float(ranged_weather.get("sling", 0.0)))
					for sample_index in range(SAMPLES_PER_CELL):
						var seed_value := SEED_START + sample_index
						var match_result := _simulate_match(database, store, fighter_template, beast_profile, weather, seed_value)
						if not bool(match_result.get("ok", false)):
							failures.append("Match setup failed for %s/%s vs %s in %s (seed %d): %s." % [
								school_id, weapon_id, str(beast_profile.get("id", "beast")), weather_id, seed_value, str(match_result.get("reason", "unknown"))
							])
							continue
						_accumulate(cell, match_result)
					_finalize_cell(cell)
					if int(cell.get("samples", 0)) != SAMPLES_PER_CELL:
						failures.append("Incomplete sling cell %s/%s vs %s in %s: %d/%d samples." % [
							school_id, weapon_id, str(beast_profile.get("id", "beast")), weather_id,
							int(cell.get("samples", 0)), SAMPLES_PER_CELL
						])
					results.append(cell)
					total_matches += int(cell.get("samples", 0))
					total_wins += int(cell.get("wins", 0))
					total_losses += int(cell.get("losses", 0))
					total_draws += int(cell.get("draws", 0))
					total_timeouts += int(cell.get("timeouts", 0))
					print("SLING_BEAST_CELL school=%s weapon=%s beast=%s weather=%s wins=%d/%d losses=%d draws=%d timeout=%d stones=%.2f" % [
						school_id, weapon_id, str(beast_profile.get("id", "beast")), weather_id,
						int(cell.get("wins", 0)), int(cell.get("samples", 0)), int(cell.get("losses", 0)),
						int(cell.get("draws", 0)), int(cell.get("timeouts", 0)), float(cell.get("averageStonesUsed", 0.0))
					])

	var expected_matches := matrix_cells * SAMPLES_PER_CELL
	if total_matches != expected_matches:
		failures.append("The sling audit completed %d/%d expected matches." % [total_matches, expected_matches])

	var report := {
		"schemaVersion": 1,
		"auditId": "P263-native-sling-beast-matchup",
		"generatedBy": "Godot 4.7.2 CombatSimulator",
		"scope": "single fighter versus one beast; not the legacy chained three-stage Beast Hunt",
		"region": REGION_ID,
		"profile": {
			"schools": SCHOOL_IDS,
			"weapons": SLING_WEAPON_IDS,
			"fighterLevel": 1,
			"skills": "no learned skills",
			"weapon": "forced catalogue primary weapon; weightedSling and leadSling are checked against their allowed school list",
			"ammunition": "eight stones per bout; one stone consumed per ranged attack attempt",
			"exhaustion": "no sidearm; solo encounter falls back to unarmed combat after the eighth stone",
			"armor": "none",
			"sidearm": "none",
			"houseUpgrades": "none",
			"lanista": "base level-1 effects only",
			"doctore": "none",
			"injuries": "none",
			"bonds": "none",
			"schoolIdentity": "native GameDatabase.make_fighter stats, CombatEquipmentRules primary modifiers, BeastCombatRules and CombatSimulator AI"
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
			"schools": SCHOOL_IDS.size(),
			"weapons": SLING_WEAPON_IDS.size(),
			"beastSpecies": stages.size(),
			"weatherStates": WEATHER_IDS.size(),
			"cells": matrix_cells,
			"matches": total_matches
		},
		"timeoutPolicy": "A match reaching the 1600-step/80-second limit is retained as a timeout and counted as a non-win; it does not invalidate the other cells.",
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
	if not _write_report(report):
		_fail("Could not write the native sling-beast matchup report.")
		return
	if failures.is_empty():
		print("NATIVE SLING BEAST AUDIT COMPLETE: cells=%d matches=%d schools=%d weapons=%d beasts=%d weather=%d deterministic=true timeouts=%d" % [
			matrix_cells, total_matches, SCHOOL_IDS.size(), SLING_WEAPON_IDS.size(), stages.size(), WEATHER_IDS.size(), total_timeouts
		])
		quit(0)
	else:
		_failures(failures)

func _build_sling_fighter(database, school_id: String, weapon_id: String, fighter_id: String) -> Dictionary:
	var fighter: Dictionary = database.make_fighter(school_id, "P263 %s" % school_id, fighter_id, 1)
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var weapon_value: Variant = equipment.get(weapon_id, {})
	if not weapon_value is Dictionary:
		return {}
	var weapon: Dictionary = weapon_value
	var allowed_classes: Array = weapon.get("classes", []) if weapon.get("classes", []) is Array else []
	if str(weapon.get("slot", "")) != "weapon" or str(weapon.get("weaponType", "")) != "sling" or not allowed_classes.has(school_id):
		return {}
	fighter = COMBAT_EQUIPMENT_RULES_SCRIPT.apply_primary_weapon_modifiers(fighter, weapon)
	fighter["gear"] = {"weapon": weapon_id, "offhandWeapon": ""}
	fighter["weaponDamage"] = int(weapon.get("modifiers", {}).get("damage", 1))
	fighter["weaponType"] = "sling"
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
	var fighter_id := str(fighter.get("id", "p263-sling-auditor"))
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
	var accumulated := {"damageReceived": 0, "damageDealt": 0, "slingHits": 0, "slingDamage": 0}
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
			var kind := str(event.get("kind", ""))
			if kind == "hit" and str(event.get("sourceId", "")) == fighter_id and str(event.get("targetId", "")) == beast_id:
				var damage := int(event.get("damage", 0))
				accumulated["damageDealt"] = int(accumulated["damageDealt"]) + damage
				if str(event.get("weaponType", "")) == "sling":
					accumulated["slingHits"] = int(accumulated["slingHits"]) + 1
					accumulated["slingDamage"] = int(accumulated["slingDamage"]) + damage
			elif kind == "hit" and bool(event.get("beastAttack", false)) and str(event.get("targetId", "")) == fighter_id:
				accumulated["damageReceived"] = int(accumulated["damageReceived"]) + int(event.get("damage", 0))
	var battle: Dictionary = simulator.battle
	var players: Array = battle.get("players", [])
	var beasts: Array = battle.get("enemies", [])
	if players.size() != 1 or beasts.size() != 1:
		return {"ok": false, "reason": "invalid-terminal-roster"}
	var final_fighter: Dictionary = players[0]
	var final_beast: Dictionary = beasts[0]
	var outcome := str(battle.get("outcome", "ongoing"))
	var stones_remaining := clampi(int(final_fighter.get("ammo", SLING_AMMO_CAPACITY)), 0, SLING_AMMO_CAPACITY)
	var stones_used := SLING_AMMO_CAPACITY - stones_remaining
	var fighter_attacks := int(final_fighter.get("attacks", 0))
	var unarmed_followup_attacks := maxi(0, fighter_attacks - stones_used)
	var result := {
		"ok": true,
		"outcome": "timeout" if simulator.is_active() or outcome == "ongoing" else outcome,
		"steps": steps,
		"elapsed": float(battle.get("elapsed", 0.0)),
		"fighterHp": int(final_fighter.get("hp", 0)),
		"fighterMaxHp": int(final_fighter.get("maxHp", 1)),
		"beastHp": int(final_beast.get("hp", 0)),
		"damageReceived": int(accumulated["damageReceived"]),
		"damageDealt": int(accumulated["damageDealt"]),
		"slingHits": int(accumulated["slingHits"]),
		"slingDamage": int(accumulated["slingDamage"]),
		"stonesUsed": stones_used,
		"stonesRemaining": stones_remaining,
		"fighterAttacks": fighter_attacks,
		"fighterHits": int(final_fighter.get("hits", 0)),
		"unarmedFollowupAttacks": unarmed_followup_attacks,
		"activeWeaponAtEnd": str(final_fighter.get("activeWeaponType", ""))
	}
	return result

func _new_cell(school_id: String, school: Dictionary, weapon_id: String, weapon_damage: int, beast: Dictionary, weather_id: String, sling_drift: float) -> Dictionary:
	return {
		"schoolId": school_id,
		"schoolName": str(school.get("name", school_id)),
		"weaponId": weapon_id,
		"weaponType": "sling",
		"weaponDamage": weapon_damage,
		"ammoCapacity": SLING_AMMO_CAPACITY,
		"beastId": str(beast.get("id", "")),
		"beastName": str(beast.get("name", "")),
		"weatherId": weather_id,
		"slingWeatherDrift": sling_drift,
		"samples": 0,
		"wins": 0,
		"losses": 0,
		"draws": 0,
		"timeouts": 0,
		"fighterHpRemainingPercentTotal": 0.0,
		"damageReceivedTotal": 0,
		"damageDealtTotal": 0,
		"elapsedSecondsTotal": 0.0,
		"fighterAttacksTotal": 0,
		"fighterHitsTotal": 0,
		"slingHitsTotal": 0,
		"slingDamageTotal": 0,
		"stonesUsedTotal": 0,
		"stonesRemainingTotal": 0,
		"unarmedFollowupAttacksTotal": 0
	}

func _accumulate(cell: Dictionary, match_result: Dictionary) -> void:
	cell["samples"] = int(cell["samples"]) + 1
	match str(match_result.get("outcome", "draw")):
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
	cell["fighterHpRemainingPercentTotal"] = float(cell["fighterHpRemainingPercentTotal"]) + float(fighter_hp) / float(fighter_max_hp) * 100.0
	cell["damageReceivedTotal"] = int(cell["damageReceivedTotal"]) + int(match_result.get("damageReceived", 0))
	cell["damageDealtTotal"] = int(cell["damageDealtTotal"]) + int(match_result.get("damageDealt", 0))
	cell["elapsedSecondsTotal"] = float(cell["elapsedSecondsTotal"]) + float(match_result.get("elapsed", 0.0))
	cell["fighterAttacksTotal"] = int(cell["fighterAttacksTotal"]) + int(match_result.get("fighterAttacks", 0))
	cell["fighterHitsTotal"] = int(cell["fighterHitsTotal"]) + int(match_result.get("fighterHits", 0))
	cell["slingHitsTotal"] = int(cell["slingHitsTotal"]) + int(match_result.get("slingHits", 0))
	cell["slingDamageTotal"] = int(cell["slingDamageTotal"]) + int(match_result.get("slingDamage", 0))
	cell["stonesUsedTotal"] = int(cell["stonesUsedTotal"]) + int(match_result.get("stonesUsed", 0))
	cell["stonesRemainingTotal"] = int(cell["stonesRemainingTotal"]) + int(match_result.get("stonesRemaining", 0))
	cell["unarmedFollowupAttacksTotal"] = int(cell["unarmedFollowupAttacksTotal"]) + int(match_result.get("unarmedFollowupAttacks", 0))

func _finalize_cell(cell: Dictionary) -> void:
	var sample_count := maxi(1, int(cell.get("samples", 0)))
	var wins := int(cell.get("wins", 0))
	var interval := _wilson_interval(wins, sample_count)
	cell["winRate"] = float(wins) / float(sample_count)
	cell["winRate95CiLow"] = interval.x
	cell["winRate95CiHigh"] = interval.y
	cell["averageFighterHpRemainingPercent"] = float(cell["fighterHpRemainingPercentTotal"]) / float(sample_count)
	cell["averageDamageReceived"] = float(cell["damageReceivedTotal"]) / float(sample_count)
	cell["averageDamageDealt"] = float(cell["damageDealtTotal"]) / float(sample_count)
	cell["averageElapsedSeconds"] = float(cell["elapsedSecondsTotal"]) / float(sample_count)
	cell["averageFighterAttacks"] = float(cell["fighterAttacksTotal"]) / float(sample_count)
	cell["averageFighterHitRate"] = float(cell["fighterHitsTotal"]) / float(maxi(1, int(cell["fighterAttacksTotal"])))
	cell["averageSlingHitRate"] = float(cell["slingHitsTotal"]) / float(maxi(1, int(cell["stonesUsedTotal"])))
	cell["averageSlingDamage"] = float(cell["slingDamageTotal"]) / float(sample_count)
	cell["averageStonesUsed"] = float(cell["stonesUsedTotal"]) / float(sample_count)
	cell["averageStonesRemaining"] = float(cell["stonesRemainingTotal"]) / float(sample_count)
	cell["averageUnarmedFollowupAttacks"] = float(cell["unarmedFollowupAttacksTotal"]) / float(sample_count)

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
		push_error("Could not create native sling audit directory: %s" % error_string(directory_error))
		return false
	var json_file := FileAccess.open(JSON_PATH, FileAccess.WRITE)
	if json_file == null:
		push_error("Could not open native sling audit JSON output.")
		return false
	json_file.store_string(JSON.stringify(report, "\t", true, true))
	json_file.flush()
	json_file.close()
	var markdown_file := FileAccess.open(MARKDOWN_PATH, FileAccess.WRITE)
	if markdown_file == null:
		push_error("Could not open native sling audit Markdown output.")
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
		"# P263 — Native sling versus beast audit",
		"",
		"- Scope: native single-fighter/single-beast encounter; not chained Beast Hunt.",
		"- Fighters: level-1 Sagittarius and Bestiarius; each is tested with both allowed sling catalogue entries.",
		"- Loadout: no armor, sidearm, learned skills, injuries, bonds, doctore or house upgrades; normal school identity and weapon attribute modifiers remain active.",
		"- Ammunition: eight stones; each attempted ranged shot consumes one. Once exhausted, solo combat falls back to unarmed.",
		"- Region: Rome; paired deterministic seed set across every weapon/school/beast/weather cell.",
		"- Seeds: %d–%d (%d samples per cell)." % [
			int(sampling.get("seedStartInclusive", 0)), int(sampling.get("seedEndInclusive", 0)), int(sampling.get("samplesPerCell", 0))
		],
		"- Matrix: %d schools × %d sling weapons × %d beast species × %d weather states = %d cells / %d single-bout simulations." % [
			int(dimensions.get("schools", 0)), int(dimensions.get("weapons", 0)), int(dimensions.get("beastSpecies", 0)),
			int(dimensions.get("weatherStates", 0)), int(dimensions.get("cells", 0)), int(dimensions.get("matches", 0))
		],
		"- Outcomes: %d wins, %d losses, %d draws, %d timeouts." % [
			int(totals.get("wins", 0)), int(totals.get("losses", 0)), int(totals.get("draws", 0)), int(totals.get("timeouts", 0))
		],
		"- Overall single-bout win rate: %.2f%%." % [100.0 * float(totals.get("winRate", 0.0))],
		"",
		"## Cell results",
		"",
		"| School | Sling | Beast | Weather | N | W-L-D-T | Win rate (95% Wilson CI) | Avg stones used | Avg hit rate | Avg unarmed follow-ups | Avg HP left | Avg duration |",
		"|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|"
	]
	for cell_value in report.get("results", []):
		var cell: Dictionary = cell_value
		lines.append("| %s | %s (damage %d) | %s | %s (drift %.2f) | %d | %d-%d-%d-%d | %.1f%% (%.1f–%.1f%%) | %.2f | %.1f%% | %.2f | %.1f%% | %.2fs |" % [
			str(cell.get("schoolName", cell.get("schoolId", ""))),
			str(cell.get("weaponId", "")), int(cell.get("weaponDamage", 0)),
			str(cell.get("beastName", cell.get("beastId", ""))), str(cell.get("weatherId", "")), float(cell.get("slingWeatherDrift", 0.0)),
			int(cell.get("samples", 0)), int(cell.get("wins", 0)), int(cell.get("losses", 0)), int(cell.get("draws", 0)), int(cell.get("timeouts", 0)),
			100.0 * float(cell.get("winRate", 0.0)), 100.0 * float(cell.get("winRate95CiLow", 0.0)), 100.0 * float(cell.get("winRate95CiHigh", 0.0)),
			float(cell.get("averageStonesUsed", 0.0)), 100.0 * float(cell.get("averageSlingHitRate", 0.0)),
			float(cell.get("averageUnarmedFollowupAttacks", 0.0)), float(cell.get("averageFighterHpRemainingPercent", 0.0)),
			float(cell.get("averageElapsedSeconds", 0.0))
		])
	lines.append("")
	lines.append("Timeouts count as non-wins. Intervals are per-cell 95% Wilson intervals; 100 samples per cell are exploratory and do not replace a long-run campaign balance review.")
	lines.append("Hit rate uses confirmed sling hit events divided by stones spent; stones spent also includes evaded or missed ranged attempts.")
	return "\n".join(lines) + "\n"

func _fail(message: String) -> void:
	push_error(message)
	quit(1)

func _failures(failures: Array[String]) -> void:
	for failure in failures:
		push_error(failure)
	quit(1)
