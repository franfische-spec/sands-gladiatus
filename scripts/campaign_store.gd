extends Node
class_name CampaignStore

const SAVE_PATH := "user://blood_and_laurel_campaign.json"
const BACKUP_PATH := "user://blood_and_laurel_campaign.backup.json"
const LEGACY_BACKUP_PATH := "user://blood_and_laurel_legacy_import.json"
const CORRUPT_BACKUP_PATH := "user://blood_and_laurel_campaign.recovery.json"

var state: Dictionary = {}
var save_path := SAVE_PATH
var backup_path := BACKUP_PATH
var legacy_backup_path := LEGACY_BACKUP_PATH
var corrupt_backup_path := CORRUPT_BACKUP_PATH
var last_error: String = ""
var was_loaded: bool = false
var recovery_blocked: bool = false

func initialize(database: GameDatabase) -> void:
	if was_loaded:
		return
	if FileAccess.file_exists(save_path):
		if load_campaign():
			return
		# Never silently replace an unreadable campaign. Keep the original bytes
		# untouched and require an explicit import or new-campaign action.
		recovery_blocked = true
		var warning := last_error
		state = create_new_campaign(database)
		state["recoveryWarning"] = warning
		was_loaded = true
		return
	state = create_new_campaign(database)
	was_loaded = true
	save_campaign()

func start_fresh_campaign(database: GameDatabase) -> bool:
	last_error = ""
	if FileAccess.file_exists(save_path):
		var backup_error := DirAccess.copy_absolute(save_path, corrupt_backup_path)
		if backup_error != OK:
			last_error = "Could not preserve the existing campaign before starting over."
			return false
	state = create_new_campaign(database)
	state.erase("recoveryWarning")
	recovery_blocked = false
	was_loaded = true
	return save_campaign()

func create_new_campaign(database: GameDatabase) -> Dictionary:
	var roster: Array[Dictionary] = [
		database.make_fighter("murmillo", "Gaius Varro", "glad-varro", 4),
		database.make_fighter("retiarius", "Dama of Antioch", "glad-dama", 3),
		database.make_fighter("thraex", "Cassian", "glad-cassian", 2)
	]
	return {
		"schemaVersion": 1,
		"week": 1,
		"year": 1,
		"denarii": 280,
		"renown": 0,
		"morale": 65,
		"food": 90,
		"roster": roster,
		"hallBuilt": false,
		"adoptions": [],
		"honours": [],
		"monuments": [],
		"relationshipHistory": [],
		"eventLog": ["A new ludus opens its gates."],
		"legacyImport": {}
	}

func load_campaign() -> bool:
	last_error = ""
	if not FileAccess.file_exists(save_path):
		return false
	var file := FileAccess.open(save_path, FileAccess.READ)
	if file == null:
		last_error = "The campaign file could not be opened."
		return false
	var parser := JSON.new()
	var error := parser.parse(file.get_as_text())
	if error != OK or not parser.data is Dictionary:
		last_error = "The campaign file is damaged; the original file has been left untouched."
		return false
	state = _normalize_native_state(parser.data)
	was_loaded = true
	return true

func save_campaign() -> bool:
	last_error = ""
	if recovery_blocked:
		last_error = "Saving is disabled until you explicitly import a valid campaign or start a new campaign with backup."
		return false
	if state.is_empty():
		last_error = "There is no campaign state to save."
		return false
	if FileAccess.file_exists(save_path):
		DirAccess.copy_absolute(save_path, backup_path)
	var file := FileAccess.open(save_path, FileAccess.WRITE)
	if file == null:
		last_error = "Could not write the campaign file."
		return false
	file.store_string(JSON.stringify(state, "\t"))
	file.flush()
	return true

func _normalize_native_state(source: Dictionary) -> Dictionary:
	var normalized := source.duplicate(true)
	normalized["schemaVersion"] = 1
	normalized["week"] = clampi(int(normalized.get("week", 1)), 1, 52)
	normalized["day"] = maxi(1, int(normalized.get("day", (int(normalized.get("year", 1)) - 1) * 364 + (int(normalized.get("week", 1)) - 1) * 7 + 1)))
	normalized["year"] = maxi(1, int(normalized.get("year", 1)))
	normalized["denarii"] = maxi(0, int(normalized.get("denarii", 0)))
	normalized["renown"] = maxi(0, int(normalized.get("renown", 0)))
	normalized["morale"] = clampi(int(normalized.get("morale", 50)), 0, 100)
	normalized["food"] = maxi(0, int(normalized.get("food", 0)))
	for key in ["roster", "adoptions", "honours", "monuments", "relationshipHistory", "eventLog"]:
		if not normalized.get(key) is Array:
			normalized[key] = []
	if not normalized.get("legacyImport") is Dictionary:
		normalized["legacyImport"] = {}
	return normalized

func advance_week() -> void:
	if state.is_empty():
		return
	var next_week := int(state.get("week", 1)) + 1
	if next_week > 52:
		next_week = 1
		state["year"] = int(state.get("year", 1)) + 1
	state["week"] = next_week
	state["morale"] = clampi(int(state.get("morale", 50)) - 1, 0, 100)
	state["food"] = maxi(0, int(state.get("food", 0)) - int(state.get("roster", []).size()) * 7)
	_append_event("Week %d of year %d begins." % [next_week, int(state.get("year", 1))])

func import_legacy_save(json_text: String) -> bool:
	last_error = ""
	var parser := JSON.new()
	var error := parser.parse(json_text)
	if error != OK or not parser.data is Dictionary:
		last_error = "That file is not a valid Blood & Laurel JSON save."
		return false
	var payload: Dictionary = parser.data
	if FileAccess.file_exists(save_path):
		var preserve_error := DirAccess.copy_absolute(save_path, corrupt_backup_path)
		if preserve_error != OK:
			last_error = "Could not preserve the current native save before importing this campaign."
			return false
	var backup := FileAccess.open(legacy_backup_path, FileAccess.WRITE)
	if backup == null:
		last_error = "Could not preserve a backup of the imported legacy data."
		return false
	backup.store_string(json_text)
	backup.flush()
	var campaign: Dictionary = payload.get("state", payload)
	var mapped := _normalize_native_state(campaign)
	# Preserve exact legacy day while presenting the campaign on the native weekly calendar.
	var old_day := maxi(1, int(campaign.get("day", 1)))
	mapped["legacyDay"] = old_day
	mapped["year"] = int(floor(float(old_day - 1) / 364.0)) + 1
	mapped["week"] = int(floor(float((old_day - 1) % 364) / 7.0)) + 1
	for key in ["wins", "upgrades", "settings", "lanista", "doctore", "politics", "inventory",
		"judgment", "visitors", "legacy", "mythology", "rivalHouses", "titanCrucible",
		"weeklyAgenda", "arenaOpportunities", "selectedArenaOpportunityId", "selectedMode",
		"selectedRegion", "selectedCombatFormat", "selectedTeamIds", "selectedTitanTeamIds",
		"masteredSchools", "markets", "marketSeed", "rareRecruitOffer", "lastResult", "run"]:
		if campaign.has(key):
			var value = campaign[key]
			mapped[key] = value.duplicate(true) if value is Dictionary or value is Array else value
	# Keep the entire old payload verbatim as structured data so fields not yet
	# represented by native systems are not thrown away during the port.
	mapped["legacyImport"] = {
		"source": "blood-and-laurel-save-v1",
		"importedAt": Time.get_datetime_string_from_system(true),
		"payload": payload.duplicate(true)
	}
	if campaign.has("fighters") and not campaign.has("roster"):
		mapped["roster"] = campaign["fighters"].duplicate(true) if campaign["fighters"] is Array else []
	if campaign.has("log") and campaign["log"] is Array:
		var old_log: Array = campaign["log"]
		mapped["eventLog"] = old_log.slice(maxi(0, old_log.size() - 120), old_log.size())
	state = mapped
	state.erase("recoveryWarning")
	recovery_blocked = false
	was_loaded = true
	return save_campaign()

func award_fighter_experience(fighter_id: String, amount: int) -> Dictionary:
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		var gained := maxi(0, amount)
		var xp := maxi(0, int(fighter.get("xp", 0))) + gained
		var level := maxi(1, int(fighter.get("level", 1)))
		var skill_points_gained := 0
		var levels_gained := 0
		var threshold := level * 40
		while xp >= threshold and level < 30:
			xp -= threshold
			level += 1
			levels_gained += 1
			skill_points_gained += 1
			threshold = level * 40
		var max_hp := maxi(1, int(fighter.get("maxHp", fighter.get("hp", 40))))
		var hp := clampi(int(fighter.get("hp", max_hp)), 0, max_hp)
		if levels_gained > 0:
			max_hp += levels_gained * 2
			hp = mini(max_hp, hp + levels_gained * 2)
		fighter["xp"] = xp
		fighter["level"] = level
		fighter["skillPoints"] = maxi(0, int(fighter.get("skillPoints", 0))) + skill_points_gained
		fighter["maxHp"] = max_hp
		fighter["hp"] = hp
		roster[index] = fighter
		state["roster"] = roster
		return {
			"ok": true,
			"fighterId": fighter_id,
			"experienceGained": gained,
			"levelsGained": levels_gained,
			"skillPointsGained": skill_points_gained,
			"newLevel": level
		}
	return {"ok": false, "reason": "fighter-not-found"}

func _append_event(message: String) -> void:
	var events: Array = state.get("eventLog", [])
	events.append(message)
	while events.size() > 120:
		events.pop_front()
	state["eventLog"] = events
