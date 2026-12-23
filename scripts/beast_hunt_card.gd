extends RefCounted
class_name BeastHuntCard

const SCHEMA_VERSION := 1
const STAGE_COUNT := 3
const BASE_RECOVERY_FRACTION := 0.15
const MEDICUS_RECOVERY_PER_LEVEL := 0.05
const MAX_RECOVERY_FRACTION := 0.50
const REWARD_MULTIPLIER := 1.6
const RENOWN_MULTIPLIER := 1.5
const CHAMPION_PURSE := 85
const FINAL_RENOWN := 35

const VALID_STATUSES := ["accepted", "bout_active", "intermission", "completed", "failed", "forfeited"]

static func create_card(
	card_id: String,
	fighter_id: String,
	fighter_name: String,
	seed_value: int,
	region_id: String,
	region_reward: float,
	weather_snapshot: Dictionary,
	stage_profiles: Array,
	accepted_day: int,
	accepted_week: int
) -> Dictionary:
	if card_id.strip_edges().is_empty() or fighter_id.strip_edges().is_empty() or seed_value == 0:
		return {}
	return {
		"schemaVersion": SCHEMA_VERSION,
		"modeId": "beasts",
		"cardId": card_id,
		"status": "accepted",
		"participantId": fighter_id,
		"participantName": fighter_name,
		"acceptedDay": maxi(1, accepted_day),
		"acceptedWeek": clampi(accepted_week, 1, 52),
		"regionId": region_id,
		"regionReward": clampf(region_reward, 0.75, 2.0),
		"weatherSnapshot": weather_snapshot.duplicate(true),
		"stageProfiles": stage_profiles.duplicate(true),
		"seed": seed_value,
		"stageIndex": 0,
		"currentBoutSeed": 0,
		"stageResults": [],
		"settledStageIds": [],
		"orderLog": [],
		"recoveryLog": [],
		"ammoLedger": {},
		"currentBattle": {},
		"currentRngState": 0,
		"checkpointElapsed": 0.0,
		"createdAt": Time.get_datetime_string_from_system(true)
	}

static func normalize(source: Variant) -> Dictionary:
	if not source is Dictionary or source.is_empty():
		return {}
	var raw: Dictionary = source
	var status := str(raw.get("status", ""))
	if str(raw.get("modeId", "")) != "beasts" or status not in VALID_STATUSES:
		return {}
	var card := raw.duplicate(true)
	card["schemaVersion"] = SCHEMA_VERSION
	card["cardId"] = str(card.get("cardId", "")).substr(0, 100)
	card["participantId"] = str(card.get("participantId", "")).substr(0, 100)
	if str(card["cardId"]).is_empty() or str(card["participantId"]).is_empty():
		return {}
	card["participantName"] = str(card.get("participantName", "Gladiator")).substr(0, 80)
	card["stageIndex"] = clampi(int(card.get("stageIndex", 0)), 0, STAGE_COUNT - 1)
	card["seed"] = int(card.get("seed", 0))
	card["currentBoutSeed"] = int(card.get("currentBoutSeed", 0))
	card["regionId"] = str(card.get("regionId", "rome")).substr(0, 64)
	card["regionReward"] = clampf(float(card.get("regionReward", 1.0)), 0.75, 2.0)
	card["acceptedDay"] = maxi(1, int(card.get("acceptedDay", 1)))
	card["acceptedWeek"] = clampi(int(card.get("acceptedWeek", 1)), 1, 52)
	for key in ["stageResults", "settledStageIds", "orderLog"]:
		if not card.get(key, []) is Array:
			card[key] = []
	if not card.get("weatherSnapshot", {}) is Dictionary:
		card["weatherSnapshot"] = {}
	if not card.get("stageProfiles", []) is Array:
		card["stageProfiles"] = []
	if not card.get("recoveryLog", []) is Array:
		card["recoveryLog"] = []
	if not card.get("ammoLedger", {}) is Dictionary:
		card["ammoLedger"] = {}
	if not card.get("currentBattle", {}) is Dictionary:
		card["currentBattle"] = {}
	card["currentRngState"] = int(card.get("currentRngState", 0))
	card["checkpointElapsed"] = maxf(0.0, float(card.get("checkpointElapsed", 0.0)))
	if status == "bout_active" and card["currentBoutSeed"] == 0:
		card["status"] = "accepted"
		card["currentBattle"] = {}
		card["currentRngState"] = 0
	return card

static func start_stage(source: Dictionary) -> Dictionary:
	var card := normalize(source)
	if card.is_empty():
		return {"ok": false, "reason": "invalid-card"}
	if str(card["status"]) not in ["accepted", "intermission"]:
		return {"ok": false, "reason": "invalid-transition"}
	if int(card["stageIndex"]) < 0 or int(card["stageIndex"]) >= STAGE_COUNT:
		return {"ok": false, "reason": "stage-limit"}
	var stage_seed := int(card["seed"]) + (int(card["stageIndex"]) + 1) * 104729
	card["status"] = "bout_active"
	card["currentBoutSeed"] = stage_seed
	card["currentBattle"] = {}
	card["currentRngState"] = 0
	card["checkpointElapsed"] = 0.0
	return {"ok": true, "card": card, "stageIndex": int(card["stageIndex"]), "seed": stage_seed}

static func record_order(source: Dictionary, elapsed: float, fighter_id: String, order: String, target_id: String = "") -> Dictionary:
	var card := normalize(source)
	if card.is_empty() or str(card["status"]) != "bout_active":
		return {"ok": false, "reason": "bout-not-active"}
	if fighter_id != str(card["participantId"]) or order not in ["autonomous", "advance", "retreat", "guard", "hold", "sidearm", "ranged", "reload", "signature"]:
		return {"ok": false, "reason": "invalid-order"}
	var log: Array = card["orderLog"]
	if log.size() >= 512:
		return {"ok": false, "reason": "order-log-limit"}
	log.append({
		"stageIndex": int(card["stageIndex"]),
		"elapsed": maxf(0.0, elapsed),
		"fighterId": fighter_id,
		"order": order,
		"targetId": target_id
	})
	card["orderLog"] = log
	return {"ok": true, "card": card}

static func record_recovery(source: Dictionary, kind: String, details: Dictionary = {}) -> Dictionary:
	var card := normalize(source)
	if card.is_empty() or str(card["status"]) != "intermission" or kind not in ["standard", "salve", "forfeit"]:
		return {"ok": false, "reason": "invalid-recovery"}
	var log: Array = card["recoveryLog"]
	log.append({
		"stageIndex": int(card["stageIndex"]),
		"kind": kind,
		"details": details.duplicate(true),
		"day": int(card.get("acceptedDay", 1))
	})
	card["recoveryLog"] = log
	return {"ok": true, "card": card}

static func checkpoint_bout(source: Dictionary, battle_snapshot: Dictionary, rng_state: int) -> Dictionary:
	var card := normalize(source)
	if card.is_empty() or str(card["status"]) != "bout_active" or battle_snapshot.is_empty():
		return {"ok": false, "reason": "bout-not-active"}
	card["currentBattle"] = battle_snapshot.duplicate(true)
	card["currentRngState"] = rng_state
	card["checkpointElapsed"] = maxf(0.0, float(battle_snapshot.get("elapsed", 0.0)))
	return {"ok": true, "card": card}

static func settle_stage(source: Dictionary, outcome: String, fighter_hp: int, settlement_id: String, rewards: Dictionary = {}) -> Dictionary:
	var card := normalize(source)
	if card.is_empty() or str(card["status"]) != "bout_active":
		return {"ok": false, "reason": "bout-not-active"}
	var stage_id := "%s:%d" % [str(card["cardId"]), int(card["stageIndex"]) + 1]
	var settled: Array = card["settledStageIds"]
	if settled.has(stage_id) or str(settlement_id) != stage_id:
		return {"ok": false, "reason": "already-settled"}
	if outcome not in ["players_win", "enemies_win", "draw"]:
		return {"ok": false, "reason": "invalid-outcome"}
	var results: Array = card["stageResults"]
	results.append({
		"stageId": stage_id,
		"stageIndex": int(card["stageIndex"]),
		"outcome": outcome,
		"fighterHp": maxi(0, fighter_hp),
		"rewards": rewards.duplicate(true),
		"settlementId": settlement_id
	})
	settled.append(stage_id)
	card["stageResults"] = results
	card["settledStageIds"] = settled
	card["currentBattle"] = {}
	card["currentRngState"] = 0
	card["checkpointElapsed"] = 0.0
	if outcome != "players_win":
		card["status"] = "failed"
	elif int(card["stageIndex"]) == STAGE_COUNT - 1:
		card["status"] = "completed"
	else:
		card["status"] = "intermission"
	return {"ok": true, "card": card, "stageId": stage_id, "status": str(card["status"])}

static func advance_stage(source: Dictionary) -> Dictionary:
	var card := normalize(source)
	if card.is_empty() or str(card["status"]) != "intermission":
		return {"ok": false, "reason": "not-at-intermission"}
	if int(card["stageIndex"]) >= STAGE_COUNT - 1:
		return {"ok": false, "reason": "stage-limit"}
	card["stageIndex"] = int(card["stageIndex"]) + 1
	card["status"] = "accepted"
	card["currentBattle"] = {}
	card["currentRngState"] = 0
	card["checkpointElapsed"] = 0.0
	return {"ok": true, "card": card, "stageIndex": int(card["stageIndex"])}

static func forfeit(source: Dictionary) -> Dictionary:
	var card := normalize(source)
	if card.is_empty() or str(card["status"]) != "intermission":
		return {"ok": false, "reason": "not-at-intermission"}
	card["status"] = "forfeited"
	card["currentBattle"] = {}
	card["currentRngState"] = 0
	return {"ok": true, "card": card}

static func recovery_amount(max_hp: int, medicus_level: int) -> int:
	var fraction := minf(MAX_RECOVERY_FRACTION, BASE_RECOVERY_FRACTION + clampi(medicus_level, 0, 10) * MEDICUS_RECOVERY_PER_LEVEL)
	return ceili(float(maxi(1, max_hp)) * fraction)

static func post_victory_hp(current_hp: int, max_hp: int) -> int:
	return mini(maxi(1, max_hp), maxi(0, current_hp) + 4)

static func between_stage_hp(current_hp: int, max_hp: int, medicus_level: int) -> Dictionary:
	var safe_max := maxi(1, max_hp)
	var starting_hp := clampi(current_hp, 0, safe_max)
	var recovery := recovery_amount(safe_max, medicus_level)
	var final_hp := mini(safe_max, starting_hp + recovery)
	return {"hp": final_hp, "hpBeforeRecovery": starting_hp, "recovery": final_hp - starting_hp, "recoveryFraction": minf(MAX_RECOVERY_FRACTION, BASE_RECOVERY_FRACTION + clampi(medicus_level, 0, 10) * MEDICUS_RECOVERY_PER_LEVEL)}

static func stage_reward(stage_number: int, region_reward: float) -> Dictionary:
	var safe_stage := clampi(stage_number, 1, STAGE_COUNT)
	var multiplier := clampf(region_reward, 0.75, 2.0)
	return {
		"denarii": maxi(0, roundi(float(8 + safe_stage * 5) * REWARD_MULTIPLIER * multiplier)),
		"renown": maxi(0, roundi(float(10 + safe_stage * 3) * RENOWN_MULTIPLIER * multiplier))
	}

static func completion_reward(region_reward: float) -> Dictionary:
	var multiplier := clampf(region_reward, 0.75, 2.0)
	return {
		"denarii": maxi(0, roundi(float(CHAMPION_PURSE) * multiplier)),
		"renown": maxi(0, roundi(float(FINAL_RENOWN) * RENOWN_MULTIPLIER * multiplier))
	}
