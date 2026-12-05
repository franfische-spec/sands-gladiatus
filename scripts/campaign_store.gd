extends Node
class_name CampaignStore

const SAVE_PATH := "user://blood_and_laurel_campaign.json"
const BACKUP_PATH := "user://blood_and_laurel_campaign.backup.json"
const LEGACY_BACKUP_PATH := "user://blood_and_laurel_legacy_import.json"

var state: Dictionary = {}
var last_error: String = ""
var was_loaded: bool = false

func initialize(database: GameDatabase) -> void:
	if was_loaded:
		return
	if not load_campaign():
		state = create_new_campaign(database)
		was_loaded = true
		save_campaign()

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
	if not FileAccess.file_exists(SAVE_PATH):
		return false
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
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
	if state.is_empty():
		last_error = "There is no campaign state to save."
		return false
	if FileAccess.file_exists(SAVE_PATH):
		DirAccess.copy_absolute(SAVE_PATH, BACKUP_PATH)
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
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
	var backup := FileAccess.open(LEGACY_BACKUP_PATH, FileAccess.WRITE)
	if backup == null:
		last_error = "Could not preserve a backup of the imported legacy data."
		return false
	backup.store_string(json_text)
	backup.flush()
	var campaign: Dictionary = payload.get("state", payload)
	var mapped := _normalize_native_state(campaign)
	# Keep the entire old payload verbatim as structured data so fields not yet
	# represented by native systems are not thrown away during the port.
	mapped["legacyImport"] = {
		"source": "blood-and-laurel-save-v1",
		"importedAt": Time.get_datetime_string_from_system(true),
		"payload": payload.duplicate(true)
	}
	if campaign.has("fighters") and not campaign.has("roster"):
		mapped["roster"] = campaign["fighters"].duplicate(true) if campaign["fighters"] is Array else []
	state = mapped
	was_loaded = true
	return save_campaign()

func _append_event(message: String) -> void:
	var events: Array = state.get("eventLog", [])
	events.append(message)
	while events.size() > 120:
		events.pop_front()
	state["eventLog"] = events
