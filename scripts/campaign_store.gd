extends Node
class_name CampaignStore

const SAVE_PATH := "user://blood_and_laurel_campaign.json"
const BACKUP_PATH := "user://blood_and_laurel_campaign.backup.json"
const LEGACY_BACKUP_PATH := "user://blood_and_laurel_legacy_import.json"
const CORRUPT_BACKUP_PATH := "user://blood_and_laurel_campaign.recovery.json"
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const LANISTA_SCRIPT = preload("res://scripts/lanista_progression.gd")
const DOCTORE_SCRIPT = preload("res://scripts/doctore_progression.gd")
const MENTORSHIP_SCRIPT = preload("res://scripts/mentorship_progression.gd")
const SKILL_SYSTEM_SCRIPT = preload("res://scripts/skill_system.gd")
const COMBAT_PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")
const WEEKLY_DRILL_LIMIT := 3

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
		"day": 1,
		"season": "spring",
		"weather": "clear",
		"selectedRegion": "rome",
		"selectedMode": "exhibition",
		"upgrades": {"medicus": 0, "trainingYard": 0, "granary": 0, "armory": 0, "doctore": 0, "baths": 0, "barracks": 0, "kitchen": 0, "stable": 0},
		"ludusBuildings": {"sanctuary": 0, "privateChambers": 0, "hallOfChampions": 0, "palusLine": 0, "logCarry": 0, "footworkLanes": 0, "shieldWall": 0},
		"yardExpansionLevel": 0,
		"privateChamberAssignments": {},
		"trainingAssignments": {},
		"sanctuaryVisits": [],
		"sanctuaryRemembrances": [],
		"settings": {"reducedMotion": false, "animationSpeed": "normal", "confirmReset": true, "theme": "imperial", "bloodEffects": "full", "damageNumbers": true, "compactUi": false, "audioEnabled": false, "audioVolume": 35},
		"lanista": {"level": 1, "xp": 0, "skillPoints": 1, "skills": {}},
		"doctore": DOCTORE_SCRIPT.new().default_state(),
		"legacy": {"nextCheckDay": 35, "active": null, "history": [], "family": [], "honors": [], "sharedHonors": [], "hall": {"built": false, "builtDay": null, "monuments": []}},
		"politics": {"officeTier": 0, "influence": 0, "issuePositions": {}, "campaign": null, "lastElection": null},
		"inventory": {"salves": 0, "manuals": 0},
		"equipmentInventory": [],
		"marketStock": {"grain": 24, "salve": 1, "manual": 1},
		"denarii": 280,
		"renown": 0,
		"morale": 65,
		"food": 90,
		"roster": roster,
		"masteredSchools": [],
		"hallBuilt": false,
		"adoptions": [],
		"honours": [],
		"monuments": [],
		"relationshipHistory": [],
		"eventLog": ["A new ludus opens its gates."],
		"legacyImport": {},
		"rivalHouses": database.rivals.duplicate(true)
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

const ACUTE_INJURY_TYPES := {
	"laceration": {"name": "Laceration", "detail": "An open cut that needs cleaning and careful dressing.", "stat": "endurance", "treatmentId": "dress", "treatmentName": "Clean & stitch", "treatmentBaseCost": 8},
	"contusion": {"name": "Deep contusion", "detail": "A heavy impact has bruised the muscle and restricted force.", "stat": "strength", "treatmentId": "compress", "treatmentName": "Cold compress", "treatmentBaseCost": 8},
	"sprain": {"name": "Joint sprain", "detail": "A damaged joint makes footwork and balance unreliable.", "stat": "agility", "treatmentId": "splint", "treatmentName": "Set a splint", "treatmentBaseCost": 10},
	"hand-trauma": {"name": "Hand trauma", "detail": "Swelling and damaged tendons make weapon handling difficult.", "stat": "technique", "treatmentId": "immobilize", "treatmentName": "Immobilize hand", "treatmentBaseCost": 12},
	"concussion": {"name": "Concussion", "detail": "A sharp blow has left the fighter dazed and slow to read danger.", "stat": "perception", "treatmentId": "quiet", "treatmentName": "Quiet recovery", "treatmentBaseCost": 14}
}
const SCAR_TYPES := [
	{"id": "split-brow", "name": "Split brow", "detail": "A pale line across the brow; depth perception is slightly impaired.", "stat": "perception"},
	{"id": "damaged-knee", "name": "Damaged knee", "detail": "An old arena wound stiffens the fighter’s footwork.", "stat": "agility"},
	{"id": "bruised-ribs", "name": "Rib trauma", "detail": "A badly healed blow makes sustained exertion harder.", "stat": "endurance"},
	{"id": "nerve-damage", "name": "Nerve damage", "detail": "A hand never fully recovered its precision.", "stat": "technique"},
	{"id": "shield-arm", "name": "Shield-arm injury", "detail": "The old wound weakens force behind a committed strike.", "stat": "strength"}
]
const INJURY_STATS := ["strength", "technique", "agility", "endurance", "perception"]

func _safe_campaign_day(value: Variant, fallback_day: int) -> int:
	if value is int or value is float:
		return maxi(1, int(value))
	if value is String and str(value).is_valid_int():
		return maxi(1, str(value).to_int())
	return maxi(1, fallback_day)

func normalize_acute_injury(raw: Variant) -> Dictionary:
	if not raw is Dictionary:
		return {}
	var type_id := str(raw.get("typeId", ""))
	var family: Dictionary = ACUTE_INJURY_TYPES.get(type_id, {})
	if family.is_empty():
		return {}
	var days := clampi(int(raw.get("daysRemaining", 0)), 0, 6)
	if days <= 0:
		return {}
	var severity := clampi(int(raw.get("severity", 1)), 1, 3)
	var scar_roll := float(raw.get("scarRoll", 1.0))
	var scar_type_roll := float(raw.get("scarTypeRoll", 0.0))
	if not is_finite(scar_roll) or scar_roll < 0.0 or scar_roll >= 1.0:
		scar_roll = 1.0
	if not is_finite(scar_type_roll) or scar_type_roll < 0.0 or scar_type_roll >= 1.0:
		scar_type_roll = 0.0
	var damage := maxf(0.0, float(raw.get("damage", 0.0)))
	var vitality := maxf(0.0, float(raw.get("vitality", 0.0)))
	return {
		"id": str(raw.get("id", type_id)).substr(0, 80),
		"typeId": type_id,
		"name": str(family.get("name", type_id)),
		"detail": str(family.get("detail", "")),
		"stat": str(family.get("stat", "")),
		"severity": severity,
		"severityLabel": ["Unknown", "Mild", "Moderate", "Severe"][severity],
		"daysRemaining": days,
		"temporaryPenalty": 1 if severity >= 2 else 0,
		"treatmentId": str(family.get("treatmentId", "")),
		"treatmentName": str(family.get("treatmentName", "")),
		"damage": damage,
		"vitality": vitality,
		"scarDamage": maxf(0.0, float(raw.get("scarDamage", damage))),
		"scarVitality": maxf(0.0, float(raw.get("scarVitality", vitality))),
		"scarRoll": scar_roll,
		"scarTypeRoll": scar_type_roll,
		"createdDay": maxi(1, int(raw.get("createdDay", 1))),
		"treated": bool(raw.get("treated", false)),
		"aggravations": clampi(int(raw.get("aggravations", 0)), 0, 8)
	}

func _create_acute_injury(damage: float, vitality: float, type_roll: float, scar_roll: float, scar_type_roll: float, day: int) -> Dictionary:
	if damage < 3.0 or type_roll < 0.0 or type_roll >= 1.0 or scar_roll < 0.0 or scar_roll >= 1.0 or scar_type_roll < 0.0 or scar_type_roll >= 1.0:
		return {}
	var type_ids: Array = ACUTE_INJURY_TYPES.keys()
	var type_id := str(type_ids[mini(type_ids.size() - 1, int(floor(type_roll * type_ids.size())))])
	var severity := 3 if damage >= 8.0 else 2 if damage >= 5.0 else 1
	var family: Dictionary = ACUTE_INJURY_TYPES[type_id]
	return normalize_acute_injury({
		"id": "%s-%d-%d" % [type_id, maxi(1, day), int(type_roll * 1000.0)],
		"typeId": type_id, "severity": severity, "daysRemaining": severity,
		"damage": damage, "vitality": vitality, "scarDamage": damage, "scarVitality": vitality,
		"scarRoll": scar_roll, "scarTypeRoll": scar_type_roll, "createdDay": maxi(1, day),
		"treated": false, "aggravations": 0
	})

func _merge_acute_injuries(current: Dictionary, incoming: Dictionary) -> Dictionary:
	var left := normalize_acute_injury(current)
	var right := normalize_acute_injury(incoming)
	if left.is_empty():
		return right
	if right.is_empty():
		return left
	var severity := maxi(int(left["severity"]), int(right["severity"]))
	var primary: Dictionary = right if int(right["severity"]) > int(left["severity"]) else left
	var scar_source: Dictionary = right if float(right["scarRoll"]) < float(left["scarRoll"]) else left
	var merged := primary.duplicate(true)
	merged["severity"] = severity
	merged["severityLabel"] = ["Unknown", "Mild", "Moderate", "Severe"][severity]
	merged["daysRemaining"] = mini(6, maxi(int(left["daysRemaining"]), int(right["daysRemaining"])) + 1)
	merged["temporaryPenalty"] = maxi(int(left["temporaryPenalty"]), int(right["temporaryPenalty"]))
	for key in ["scarDamage", "scarVitality", "scarRoll", "scarTypeRoll"]:
		merged[key] = scar_source[key]
	merged["createdDay"] = mini(int(left["createdDay"]), int(right["createdDay"]))
	merged["treated"] = bool(left["treated"]) and bool(right["treated"])
	merged["aggravations"] = mini(8, maxi(int(left["aggravations"]), int(right["aggravations"])) + 1)
	return merged

func injury_stat_penalty(fighter: Dictionary, stat_name: String) -> int:
	var penalty := 0
	for scar_value in fighter.get("scars", []):
		if scar_value is Dictionary and not bool(scar_value.get("rehabilitated", false)) and str(scar_value.get("stat", "")) == stat_name:
			penalty = 1
			break
	var wound := normalize_acute_injury(fighter.get("acuteInjury", {}))
	if not wound.is_empty() and str(wound.get("stat", "")) == stat_name:
		penalty += int(wound.get("temporaryPenalty", 0))
	return penalty

func _append_injury_history(fighter: Dictionary, message: String) -> void:
	var history: Array = fighter.get("injuryHistory", [])
	history.append({"day": maxi(1, int(state.get("day", 1))), "text": message})
	while history.size() > 12:
		history.pop_front()
	fighter["injuryHistory"] = history

func _record_recovered_scar(fighter: Dictionary, wound: Dictionary) -> Dictionary:
	var damage := float(wound.get("scarDamage", wound.get("damage", 0.0)))
	var vitality := float(wound.get("scarVitality", wound.get("vitality", 0.0)))
	var roll := float(wound.get("scarRoll", 1.0))
	var type_roll := float(wound.get("scarTypeRoll", 0.0))
	if damage < 8.0:
		return {}
	var chance := clampf(0.08 + (damage - 8.0) * 0.045 - maxf(0.0, vitality - 5.0) * 0.015, 0.04, 0.32)
	if bool(wound.get("treated", false)):
		roll = maxf(roll, 0.4)
	if roll >= chance:
		return {}
	var scar_index := posmod(int(floor(type_roll * SCAR_TYPES.size())), SCAR_TYPES.size())
	var scar: Dictionary = SCAR_TYPES[scar_index].duplicate(true)
	scar["acquiredDamage"] = damage
	scar["day"] = maxi(1, int(wound.get("createdDay", state.get("day", 1))))
	scar["healedDay"] = maxi(1, int(state.get("day", 1)))
	var scars: Array = fighter.get("scars", [])
	if scars.size() >= 3:
		return {}
	scars.append(scar)
	fighter["scars"] = scars
	var message := "The untreated %s left a permanent scar: %s. %s" % [str(wound.get("name", "wound")).to_lower(), str(scar.get("name", "scar")), str(scar.get("detail", ""))]
	_append_injury_history(fighter, message)
	_append_fighter_career_event(fighter, "scar", "%s left a permanent scar: %s." % [str(wound.get("name", "Wound")), str(scar.get("name", "scar"))])
	_append_event("%s bears a permanent scar after recovering from %s." % [str(fighter.get("name", "A gladiator")), str(wound.get("name", "a wound")).to_lower()])
	return scar

func _recover_fighter_injury(fighter: Dictionary, recovered_days: int) -> void:
	var previous_days := maxi(0, int(fighter.get("injured", 0)))
	var recovery := clampi(recovered_days, 0, 6)
	var remaining_days := maxi(0, previous_days - recovery)
	fighter["injured"] = remaining_days
	var wound := normalize_acute_injury(fighter.get("acuteInjury", {}))
	if wound.is_empty():
		return
	var next_days := maxi(0, int(wound.get("daysRemaining", 0)) - recovery)
	if next_days > 0:
		wound["daysRemaining"] = next_days
		fighter["acuteInjury"] = wound
		fighter["injured"] = maxi(int(fighter["injured"]), next_days)
		return
	fighter["acuteInjury"] = {}
	fighter["injured"] = remaining_days
	_record_recovered_scar(fighter, wound)
	var recovery_text := "Recovered from %s." % str(wound.get("name", "acute wound")).to_lower()
	_append_injury_history(fighter, recovery_text)
	_append_fighter_career_event(fighter, "recovery", recovery_text)

func _normalize_fighter_mentorships(fighter: Dictionary, current_day: int) -> void:
	var system = MENTORSHIP_SCRIPT.new()
	var records: Array = []
	var seen: Dictionary = {}
	var raw_records: Variant = fighter.get("mentorships", [])
	if raw_records is Array:
		for record_value in raw_records:
			var record: Dictionary = system.normalize(record_value, current_day)
			if record.is_empty():
				continue
			var key := "%s|%s" % [str(record.get("teacherId", "")), str(record.get("schoolId", ""))]
			if seen.has(key):
				records.erase(seen[key])
			seen[key] = record
			records.append(record)
	if records.size() > MENTORSHIP_SCRIPT.MAX_RECORDS_PER_FIGHTER:
		records = records.slice(records.size() - MENTORSHIP_SCRIPT.MAX_RECORDS_PER_FIGHTER, records.size())
	fighter["mentorships"] = records
	var taught: Array[String] = []
	var raw_taught: Variant = fighter.get("taughtSchools", [])
	if raw_taught is Array:
		for school_value in raw_taught:
			var school_id := str(school_value)
			if school_id in MENTORSHIP_SCRIPT.VALID_SCHOOLS and school_id != str(fighter.get("classId", "")) and not taught.has(school_id):
				taught.append(school_id)
	for record in records:
		var school_id := str(record.get("schoolId", ""))
		if bool(record.get("knowledgeTransferred", false)) and school_id != str(fighter.get("classId", "")) and not taught.has(school_id):
			taught.append(school_id)
	fighter["taughtSchools"] = taught.slice(0, MENTORSHIP_SCRIPT.VALID_SCHOOLS.size())
	if not fighter.get("crossSchool", {}) is Dictionary:
		fighter["crossSchool"] = {}


func _normalize_fighter_injuries(fighter: Dictionary) -> void:
	var wound := normalize_acute_injury(fighter.get("acuteInjury", {}))
	fighter["acuteInjury"] = wound
	fighter["injured"] = maxi(maxi(0, int(fighter.get("injured", 0))), int(wound.get("daysRemaining", 0)))
	var scars: Array = []
	var raw_scars: Variant = fighter.get("scars", [])
	if raw_scars is Array:
		for scar_value in raw_scars:
			if scars.size() >= 3:
				break
			if scar_value is Dictionary and str(scar_value.get("id", "")) != "" and INJURY_STATS.has(str(scar_value.get("stat", ""))):
				var scar: Dictionary = scar_value.duplicate(true)
				scar["rehabilitated"] = bool(scar.get("rehabilitated", false))
				scars.append(scar)
	fighter["scars"] = scars
	var history: Array = []
	var raw_history: Variant = fighter.get("injuryHistory", [])
	if raw_history is Array:
		for entry in raw_history:
			if entry is Dictionary and entry.has("text"):
				history.append(entry)
	fighter["injuryHistory"] = history.slice(maxi(0, history.size() - 12), history.size())


func _sync_mastered_schools(roster: Array) -> void:
	var mastered: Array[String] = []
	var current_value: Variant = state.get("masteredSchools", [])
	if current_value is Array:
		for school_value in current_value:
			var school_id := str(school_value)
			if school_id in MENTORSHIP_SCRIPT.VALID_SCHOOLS and not mastered.has(school_id):
				mastered.append(school_id)
	for fighter in roster:
		if not fighter is Dictionary:
			continue
		var school_id := str(fighter.get("classId", ""))
		if int(fighter.get("level", 1)) >= 10 and school_id in MENTORSHIP_SCRIPT.VALID_SCHOOLS and not mastered.has(school_id):
			mastered.append(school_id)
			_append_event("%s has mastered the %s school. Its signature technique and passives can now be taught across the house." % [
				str(fighter.get("name", "A gladiator")), school_id.replace("_", " ").to_upper()
			])
	state["masteredSchools"] = mastered


func _advance_daily_mentorships(roster: Array, doctore: Dictionary, day: int, system) -> void:
	var teacher_id := str(doctore.get("fighterId", ""))
	var teacher_index := _find_roster_fighter_index(roster, teacher_id)
	if teacher_index < 0:
		return
	var teacher: Dictionary = roster[teacher_index]
	if not DOCTORE_SCRIPT.new().is_teacher_eligible(teacher):
		return
	var pupil_ids: Array = doctore.get("pupilIds", [])
	var mastered: Array = state.get("masteredSchools", [])
	for pupil_id_value in pupil_ids:
		var pupil_id := str(pupil_id_value)
		var pupil_index := _find_roster_fighter_index(roster, pupil_id)
		if pupil_index < 0 or pupil_id == teacher_id:
			continue
		var pupil: Dictionary = roster[pupil_index]
		if not system.is_pupil_eligible(pupil) or int(pupil.get("hp", 0)) <= 0 or int(pupil.get("injured", 0)) > 0:
			continue
		var raw_records: Variant = pupil.get("mentorships", [])
		var records: Array = raw_records.duplicate(true) if raw_records is Array else []
		var existing_index := -1
		for record_index in range(records.size()):
			var record: Dictionary = records[record_index]
			if str(record.get("teacherId", "")) == teacher_id and str(record.get("schoolId", "")) == str(teacher.get("classId", "")):
				existing_index = record_index
				break
		var existing: Dictionary = records[existing_index] if existing_index >= 0 else {}
		var taught_value: Variant = pupil.get("taughtSchools", [])
		var taught: Array = taught_value if taught_value is Array else []
		var result: Dictionary = system.advance(existing, teacher, pupil, day, mastered, taught)
		if not bool(result.get("ok", false)) or bool(result.get("alreadyProcessed", false)):
			continue
		var mentorship: Dictionary = result.get("mentorship", {})
		if existing_index >= 0:
			records[existing_index] = mentorship
		else:
			records.append(mentorship)
		while records.size() > MENTORSHIP_SCRIPT.MAX_RECORDS_PER_FIGHTER:
			records.pop_front()
		pupil["mentorships"] = records
		for milestone_value in result.get("milestonesReached", []):
			var milestone := int(milestone_value)
			var milestone_text := "Apprenticeship with %s reached its %d-day milestone." % [str(teacher.get("name", "the Doctore")), milestone]
			if milestone == 7:
				milestone_text += " The foundations of the foreign school are established."
			elif milestone == 14:
				milestone_text += " The pupil can now follow its core rhythm and measure."
			_append_fighter_career_event(pupil, "mentorship", milestone_text, day)
			_append_event("%s: %s" % [str(pupil.get("name", "A gladiator")), milestone_text])
		if bool(result.get("sameSchoolCompleted", false)):
			var completion_text := "%s completed a 21-day apprenticeship in their native %s school." % [
				str(pupil.get("name", "A gladiator")), str(teacher.get("classId", "")).replace("_", " ").to_upper()
			]
			_append_fighter_career_event(pupil, "mentorship", completion_text, day)
			_append_event(completion_text)
		if bool(result.get("transferGranted", false)):
			var school_id := str(teacher.get("classId", ""))
			var pupil_taught: Array = pupil.get("taughtSchools", [])
			if not pupil_taught.has(school_id):
				pupil_taught.append(school_id)
			pupil["taughtSchools"] = pupil_taught
			var transfer_text := "%s received the %s signature technique and one passive discipline from %s after a 21-day apprenticeship." % [
				str(pupil.get("name", "A gladiator")), school_id.replace("_", " ").to_upper(), str(teacher.get("name", "the Doctore"))
			]
			_append_fighter_career_event(pupil, "knowledge_transfer", transfer_text, day)
			_append_event(transfer_text)
		roster[pupil_index] = pupil
		if bool(result.get("bondDue", false)):
			var bond_result: Dictionary = _apply_bond_event_to_roster(roster, teacher_id, pupil_id, "mentorship", 1, day)
			if bool(bond_result.get("ok", false)):
				_append_event("The weekly apprenticeship strengthened the bond between %s and %s." % [
					str(teacher.get("name", "The Doctore")), str(pupil.get("name", "the pupil"))
				])
			else:
				_append_event("The weekly mentorship between %s and %s continued, but their relationship record could not accept another milestone." % [
					str(teacher.get("name", "The Doctore")), str(pupil.get("name", "the pupil"))
				])


func _normalize_native_state(source: Dictionary) -> Dictionary:
	var normalized := source.duplicate(true)
	var lanista_system = LANISTA_SCRIPT.new()
	normalized["lanista"] = lanista_system.normalize(normalized.get("lanista", lanista_system.default_state()))
	var normalized_lanista_effects: Dictionary = lanista_system.effects(normalized["lanista"])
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

	var normalized_roster: Array = normalized.get("roster", [])
	for fighter_value in normalized_roster:
		if fighter_value is Dictionary:
			_normalize_fighter_bonds(fighter_value)
			_normalize_fighter_injuries(fighter_value)
	normalized["roster"] = normalized_roster
	var mentorship_day := maxi(1, int(normalized.get("day", 1)))
	for fighter_value in normalized_roster:
		if fighter_value is Dictionary:
			_normalize_fighter_mentorships(fighter_value, mentorship_day)
			var proficiency_system = COMBAT_PROFICIENCY_SCRIPT.new()
			fighter_value["proficiencies"] = proficiency_system.normalize(fighter_value.get("proficiencies", {}))
	var mastered: Array[String] = []
	var raw_mastered: Variant = normalized.get("masteredSchools", [])
	if raw_mastered is Array:
		for school_value in raw_mastered:
			var school_id := str(school_value)
			if school_id in MENTORSHIP_SCRIPT.VALID_SCHOOLS and not mastered.has(school_id):
				mastered.append(school_id)
	for fighter_value in normalized_roster:
		if not fighter_value is Dictionary:
			continue
		var fighter: Dictionary = fighter_value
		var school_id := str(fighter.get("classId", ""))
		if int(fighter.get("level", 1)) >= 10 and school_id in MENTORSHIP_SCRIPT.VALID_SCHOOLS and not mastered.has(school_id):
			mastered.append(school_id)
	normalized["masteredSchools"] = mastered
	for fighter_value in normalized_roster:
		if not fighter_value is Dictionary:
			continue
		var fighter: Dictionary = fighter_value
		var loadout: Variant = fighter.get("crossSchool", {})
		var taught_value: Variant = fighter.get("taughtSchools", [])
		var taught: Array = taught_value if taught_value is Array else []
		var borrowed_school_id := str(loadout.get("schoolId", "")) if loadout is Dictionary else ""
		var school_unlocked := mastered.has(borrowed_school_id) or taught.has(borrowed_school_id)
		if not loadout is Dictionary or str(loadout.get("schoolId", "")) == str(fighter.get("classId", "")) or borrowed_school_id not in MENTORSHIP_SCRIPT.VALID_SCHOOLS or str(loadout.get("passiveSkillId", "")).is_empty() or not school_unlocked:
			fighter["crossSchool"] = {}
	if not normalized.get("legacyImport") is Dictionary:
		normalized["legacyImport"] = {}
	var raw_buildings: Variant = normalized.get("ludusBuildings", {})
	var buildings: Dictionary = raw_buildings.duplicate(true) if raw_buildings is Dictionary else {}
	var building_caps := {
		"sanctuary": 1, "privateChambers": 4, "hallOfChampions": 1,
		"palusLine": 3, "logCarry": 2, "footworkLanes": 1, "shieldWall": 1
	}
	for building_id in building_caps:
		buildings[building_id] = clampi(int(buildings.get(building_id, 0)), 0, int(building_caps[building_id]))
	var legacy_value: Variant = normalized.get("legacy", {})
	var legacy: Dictionary = legacy_value.duplicate(true) if legacy_value is Dictionary else {}
	var hall_value: Variant = legacy.get("hall", {})
	var hall: Dictionary = hall_value.duplicate(true) if hall_value is Dictionary else {}
	if not hall.get("monuments", []) is Array:
		hall["monuments"] = []
	if bool(hall.get("built", false)):
		buildings["hallOfChampions"] = maxi(1, int(buildings.get("hallOfChampions", 0)))
	elif int(buildings.get("hallOfChampions", 0)) > 0:
		hall["built"] = true
		hall["builtDay"] = _safe_campaign_day(hall.get("builtDay", null), int(normalized.get("day", 1)))
	legacy["hall"] = hall
	for key in ["family", "honors", "history", "sharedHonors"]:
		if not legacy.get(key, []) is Array:
			legacy[key] = []
	normalized["legacy"] = legacy
	normalized["ludusBuildings"] = buildings
	normalized["yardExpansionLevel"] = clampi(int(normalized.get("yardExpansionLevel", 0)), 0, 7)
	for sanctuary_key in ["sanctuaryVisits", "sanctuaryRemembrances"]:
		if not normalized.get(sanctuary_key, []) is Array:
			normalized[sanctuary_key] = []

	var housed_ids: Dictionary = {}
	for fighter_value in normalized.get("roster", []):
		if not fighter_value is Dictionary:
			continue
		var fighter_id := str(fighter_value.get("id", ""))
		if not fighter_id.is_empty() and not bool(fighter_value.get("freed", false)) and not bool(fighter_value.get("executed", false)):
			housed_ids[fighter_id] = true
	var raw_assignments: Variant = normalized.get("privateChamberAssignments", {})
	var assignments: Dictionary = raw_assignments.duplicate(true) if raw_assignments is Dictionary else {}
	var valid_assignments: Dictionary = {}
	var occupied_chambers: Dictionary = {}
	var chamber_count := int(buildings.get("privateChambers", 0))
	for fighter_id_value in assignments.keys():
		var fighter_id := str(fighter_id_value)
		var chamber_index := int(assignments[fighter_id_value])
		if housed_ids.has(fighter_id) and chamber_index >= 0 and chamber_index < chamber_count and not occupied_chambers.has(chamber_index):
			valid_assignments[fighter_id] = chamber_index
			occupied_chambers[chamber_index] = true
	normalized["privateChamberAssignments"] = valid_assignments

	# Validate specialist-station assignments against the built facilities, active roster and station capacity.
	var active_training_ids: Dictionary = {}
	var appointed_doctore_id := str(normalized.get("doctore", {}).get("fighterId", ""))
	for fighter_value in normalized.get("roster", []):
		if not fighter_value is Dictionary:
			continue
		var fighter_id := str(fighter_value.get("id", ""))
		if fighter_id == appointed_doctore_id:
			continue
		if not fighter_id.is_empty() and not bool(fighter_value.get("fallen", false)) and not bool(fighter_value.get("freed", false)) and not bool(fighter_value.get("executed", false)):
			active_training_ids[fighter_id] = fighter_value
	var raw_training_assignments: Variant = normalized.get("trainingAssignments", {})
	var training_assignments: Dictionary = raw_training_assignments.duplicate(true) if raw_training_assignments is Dictionary else {}
	var valid_training_assignments: Dictionary = {}
	var station_occupancy: Dictionary = {}
	for fighter_id_value in training_assignments.keys():
		var fighter_id := str(fighter_id_value)
		var assignment_value: Variant = training_assignments[fighter_id_value]
		if not active_training_ids.has(fighter_id) or not assignment_value is Dictionary:
			continue
		var station_id := str(assignment_value.get("stationId", ""))
		var station_definition := _training_station_definition(station_id)
		var station_level := int(buildings.get(station_id, 0))
		if station_definition.is_empty() or station_level <= 0:
			continue
		var occupied := int(station_occupancy.get(station_id, 0))
		if occupied >= station_level * 2:
			continue
		var stat_name := str(station_definition.get("stat", ""))
		var fighter: Dictionary = active_training_ids[fighter_id]
		var progress := clampi(int(assignment_value.get("progress", 0)), 0, _training_sessions_required(station_level, int(normalized_lanista_effects.get("trainingSessionReduction", 0))) - 1)
		var fatigue := clampi(int(assignment_value.get("fatigue", 0)), 0, 3)
		if int(fighter.get(stat_name, 0)) >= 10:
			progress = 0
		valid_training_assignments[fighter_id] = {
			"stationId": station_id,
			"progress": progress,
			"fatigue": fatigue
		}
		station_occupancy[station_id] = occupied + 1
	normalized["trainingAssignments"] = valid_training_assignments
	var raw_weekly_drills: Variant = normalized.get("weeklyDrills", {})
	var weekly_drills: Dictionary = raw_weekly_drills if raw_weekly_drills is Dictionary else {}
	var valid_weekly_drills: Dictionary = {}
	for fighter_id_value in weekly_drills.keys():
		var fighter_id := str(fighter_id_value)
		if not active_training_ids.has(fighter_id):
			continue
		var drill_value: Variant = weekly_drills[fighter_id_value]
		if not (drill_value is int or drill_value is float):
			continue
		var count := clampi(int(drill_value), 0, WEEKLY_DRILL_LIMIT)
		if count > 0:
			valid_weekly_drills[fighter_id] = count
	normalized["weeklyDrills"] = valid_weekly_drills
	return normalized

func advance_week(database: GameDatabase) -> void:
	if state.is_empty():
		return
	var previous_day := maxi(1, int(state.get("day", 1)))
	var next_week := int(state.get("week", 1)) + 1
	var year := maxi(1, int(state.get("year", 1)))
	if next_week > 52:
		next_week = 1
		year += 1
	state["week"] = next_week
	state["year"] = year
	state["day"] = maxi(1, int(state.get("day", 1))) + 7
	state["weeklyDrills"] = {}
	var season_index := int(floor(float(next_week - 1) / 13.0))
	var season_ids: Array[String] = ["spring", "summer", "autumn", "winter"]
	var season_id: String = season_ids[clampi(season_index, 0, 3)]
	var weather_id := _weather_for_week(next_week, season_index, year)
	state["season"] = season_id
	state["weather"] = weather_id
	var world_weather: Dictionary = database.world.get("weather", {})
	var weather: Dictionary = world_weather.get(weather_id, world_weather.get("clear", {}))
	var week_rules: Dictionary = weather.get("week", {})
	var upgrades: Dictionary = state.get("upgrades", {})
	var lanista: Dictionary = state.get("lanista", {})
	var lanista_effects: Dictionary = LANISTA_SCRIPT.new().effects(lanista)
	var mitigated_by := str(week_rules.get("mitigatedBy", ""))
	var recovery_penalty := int(week_rules.get("recovery", 0))
	if not mitigated_by.is_empty() and int(upgrades.get(mitigated_by, 0)) > 0:
		recovery_penalty = 0
	var training_factor := clampf(float(week_rules.get("training", 1.0)), 0.85, 1.05)
	var daily_recovery := 8 + int(upgrades.get("medicus", 0)) * 4 + int(upgrades.get("baths", 0)) * 2 + int(lanista_effects.get("dailyRecovery", 0))
	var daily_experience := 8 + int(upgrades.get("trainingYard", 0)) * 4 + int(upgrades.get("doctore", 0)) * 2
	var injury_treatment := 1 + int(floor(float(upgrades.get("medicus", 0)) / 2.0))
	var grain_per_fighter := maxi(0, 2 - int(upgrades.get("granary", 0)) - int(lanista_effects.get("grainReduction", 0)))
	var kitchen_provision := mini(3, int(upgrades.get("kitchen", 0))) * 2
	var roster: Array = state.get("roster", [])
	var doctore_system = DOCTORE_SCRIPT.new()
	var doctore: Dictionary = doctore_system.normalize(state.get("doctore", doctore_system.default_state()), roster)
	var appointed_doctore_id := str(doctore.get("fighterId", ""))
	var appointed_doctore_class_id := ""
	for candidate in roster:
		if str(candidate.get("id", "")) == appointed_doctore_id:
			appointed_doctore_class_id = str(candidate.get("classId", ""))
			break
	var doctore_pupil_ids: Array = doctore.get("pupilIds", [])
	var mentorship_system = MENTORSHIP_SCRIPT.new()
	_sync_mastered_schools(roster)
	var has_active_doctore_pupil := false
	for candidate in roster:
		if doctore_pupil_ids.has(str(candidate.get("id", ""))) and doctore_system.is_pupil_eligible(candidate) and int(candidate.get("hp", 0)) > 0:
			has_active_doctore_pupil = true
			break
	var food := maxi(0, int(state.get("food", 0)))
	for day_index in range(7):
		var daily_food_cost := maxi(0, roster.size() * grain_per_fighter - kitchen_provision)
		var fed_today := food >= daily_food_cost
		for fighter_index in range(roster.size()):
			var fighter: Dictionary = roster[fighter_index]
			if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
				continue
			var fighter_id := str(fighter.get("id", ""))
			var is_doctore_pupil := doctore_pupil_ids.has(fighter_id) and doctore_system.is_pupil_eligible(fighter) and int(fighter.get("hp", 0)) > 0
			var teaching_effects: Dictionary = doctore_system.effects(doctore, appointed_doctore_class_id, str(fighter.get("classId", ""))) if is_doctore_pupil else {}
			var treatment := injury_treatment
			_recover_fighter_injury(fighter, treatment)
			var healing := maxi(0, daily_recovery + recovery_penalty)
			if fed_today and is_doctore_pupil:
				healing += int(teaching_effects.get("recovery", 0))
			fighter["hp"] = mini(int(fighter.get("maxHp", 1)), int(fighter.get("hp", 0)) + healing)
			if fighter_id == appointed_doctore_id:
				roster[fighter_index] = fighter
				continue
			var base_xp := int(round(float(daily_experience) * training_factor))
			if is_doctore_pupil:
				base_xp += int(teaching_effects.get("experience", 0))
			var bond_effort := get_bond_training_multiplier(fighter, roster)
			# Carry fractional effort across the seven native daily ticks; otherwise
			# a modest +4%/-4% modifier would be rounded away every day.
			var bond_xp_pool := maxf(0.0, float(fighter.get("bondTrainingRemainder", 0.0))) + float(base_xp) * bond_effort
			var experience: int = maxi(0, int(floor(bond_xp_pool)))
			fighter["bondTrainingRemainder"] = clampf(bond_xp_pool - float(experience), 0.0, 0.999999)
			var xp: int = maxi(0, int(fighter.get("xp", 0))) + experience
			var level := maxi(1, int(fighter.get("level", 1)))
			var levels_gained := 0
			var threshold := level * 40
			while xp >= threshold and level < 30:
				xp -= threshold
				level += 1
				levels_gained += 1
				threshold = level * 40
			fighter["xp"] = xp
			fighter["level"] = level
			fighter["skillPoints"] = maxi(0, int(fighter.get("skillPoints", 0))) + levels_gained
			if levels_gained > 0:
				fighter["maxHp"] = int(fighter.get("maxHp", 1)) + levels_gained * 2
				fighter["hp"] = mini(int(fighter["maxHp"]), int(fighter.get("hp", 0)) + levels_gained * 2)
			roster[fighter_index] = fighter
		_sync_mastered_schools(roster)
		_advance_daily_mentorships(roster, doctore, previous_day + day_index + 1, mentorship_system)
		if fed_today and has_active_doctore_pupil:
			var inspiration_bonus := int(doctore_system.effects(doctore).get("morale", 0))
			if inspiration_bonus > 0:
				state["morale"] = clampi(int(state.get("morale", 50)) + inspiration_bonus, 0, 100)
		food = maxi(0, food - roster.size() * grain_per_fighter + kitchen_provision)
	state["food"] = food
	state["doctore"] = doctore
	_advance_facility_training(roster)
	_advance_doctore_lesson(roster)
	state["roster"] = roster
	# Native turns resolve a whole week at once, so relationship atmosphere is
	# deliberately applied once per weekly turn (not seven stacked day ticks).
	var relationship_morale := get_bond_morale_adjustment(roster)
	state["morale"] = clampi(int(state.get("morale", 50)) - 1 + relationship_morale, 0, 100)
	var weather_label := str(weather.get("label", weather_id.to_upper()))
	_append_event("Week %d of year %d begins · %s · %s." % [next_week, year, season_id.to_upper(), weather_label])

func _base_weather_id(week_of_year: int, season_index: int, year: int) -> String:
	var week := clampi(week_of_year, 1, 52)
	var season := clampi(season_index, 0, 3)
	var safe_year := clampi(year, 1, 100000)
	var hash_value := ((safe_year * 0x9e3779b1) ^ (week * 0x85ebca6b) ^ ((season + 1) * 0xc2b2ae35)) & 0xffffffff
	hash_value = ((hash_value ^ (hash_value >> 16)) * 0x7feb352d) & 0xffffffff
	hash_value = ((hash_value ^ (hash_value >> 15)) * 0x846ca68b) & 0xffffffff
	hash_value = (hash_value ^ (hash_value >> 16)) & 0xffffffff
	var roll := hash_value % 100
	if season == 3:
		return "snow" if roll < 24 else "frost" if roll < 52 else "rain" if roll < 70 else "clear"
	if season == 1:
		return "rain" if roll < 12 else "wind" if roll < 32 else "heat" if roll < 62 else "clear"
	if season == 2:
		return "rain" if roll < 36 else "wind" if roll < 58 else "clear"
	return "rain" if roll < 34 else "wind" if roll < 50 else "clear"

func _weather_for_week(week_of_year: int, season_index: int, year: int) -> String:
	var week := clampi(week_of_year, 1, 52)
	var season := clampi(season_index, 0, 3)
	var weather_id := _base_weather_id(week, season, year)
	if weather_id == "rain" and season in [0, 2] and week > 1:
		var previous_season := int(floor(float(week - 2) / 13.0))
		if _base_weather_id(week - 1, previous_season, year) == "rain":
			weather_id = "mud"
	return weather_id

func resolve_arena_weather(database: GameDatabase, region_id: String) -> Dictionary:
	var weather_map: Dictionary = database.world.get("weather", {})
	var base_id := str(state.get("weather", "clear"))
	var season_id := str(state.get("season", "spring"))
	var season_index := ["spring", "summer", "autumn", "winter"].find(season_id)
	var climate := str(database.world.get("arenaClimates", {}).get(region_id, "temperate"))
	var resolved_id := base_id
	if climate == "arid":
		if resolved_id in ["snow", "mud"]:
			resolved_id = "rain"
		elif resolved_id == "frost":
			resolved_id = "clear"
		elif season_index == 1 and resolved_id in ["clear", "rain"]:
			resolved_id = "heat"
	elif climate == "marsh" and resolved_id == "rain" and season_index != 3:
		resolved_id = "mud"
	return weather_map.get(resolved_id, weather_map.get("clear", {}))

func combat_weather_modifiers(fighter: Dictionary, weather: Dictionary) -> Dictionary:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter):
		return BEAST_RULES_SCRIPT.weather_modifiers(weather)
	var class_id := str(fighter.get("classId", ""))
	var heavy_schools := ["murmillo", "secutor", "hoplomachus", "provocator", "scissor", "norse_raider"]
	var light_schools := ["retiarius", "laquearius", "sagittarius", "pugilist", "dimachaerus"]
	var rules: Dictionary = weather.get("combat", {})
	var row: Dictionary = rules.get("all", {}).duplicate(true)
	if heavy_schools.has(class_id):
		row.merge(rules.get("heavy", {}), true)
	elif light_schools.has(class_id):
		row.merge(rules.get("light", {}), true)
	else:
		row.merge({}, true)
	return {
		"slip": clampf(float(row.get("slip", 0.0)), 0.0, 0.2),
		"evasion": clampf(float(row.get("evasion", 0.0)), -0.1, 0.1),
		"ranged": weather.get("ranged", {}).duplicate(true)
	}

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


func apply_fighter_combat_progress(fighter_id: String, combat_actor: Dictionary) -> Dictionary:
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var saved_fighter: Dictionary = roster[index]
		if str(saved_fighter.get("id", "")) != fighter_id:
			continue
		saved_fighter["hp"] = clampi(int(combat_actor.get("hp", 0)), 0, int(saved_fighter.get("maxHp", 1)))
		var memory_value: Variant = combat_actor.get("combatMemory", saved_fighter.get("combatMemory", {}))
		if memory_value is Dictionary:
			saved_fighter["combatMemory"] = memory_value.duplicate(true)
		saved_fighter["tacticalExperience"] = clampi(int(combat_actor.get("tacticalExperience", saved_fighter.get("tacticalExperience", 0))), 0, 10000)
		var proficiency_system = COMBAT_PROFICIENCY_SCRIPT.new()
		saved_fighter["proficiencies"] = proficiency_system.normalize(combat_actor.get("proficiencies", saved_fighter.get("proficiencies", {})))
		var injury_events: Array = combat_actor.get("injuryEvents", []) if combat_actor.get("injuryEvents", []) is Array else []
		var new_injuries: Array[Dictionary] = []
		for injury_event in injury_events:
			if not injury_event is Dictionary:
				continue
			var incoming := _create_acute_injury(
					float(injury_event.get("damage", 0.0)),
					float(injury_event.get("vitality", saved_fighter.get("vitality", 4))),
					float(injury_event.get("typeRoll", -1.0)),
					float(injury_event.get("scarRoll", 1.0)),
					float(injury_event.get("scarTypeRoll", 0.0)),
					int(state.get("day", 1))
				)
			if incoming.is_empty():
				continue
			var current := normalize_acute_injury(saved_fighter.get("acuteInjury", {}))
			var merged := _merge_acute_injuries(current, incoming)
			var legacy_days := maxi(0, int(saved_fighter.get("injured", 0))) if current.is_empty() else 0
			var total_days := mini(6, maxi(int(merged.get("daysRemaining", 0)), legacy_days))
			merged["daysRemaining"] = total_days
			saved_fighter["acuteInjury"] = merged
			saved_fighter["injured"] = total_days
			var injury_text := "Suffered %s (%s); %d days of recovery required." % [
				str(merged.get("name", "injury")).to_lower(),
				str(merged.get("severityLabel", "mild")).to_lower(),
				total_days
			]
			_append_injury_history(saved_fighter, injury_text)
			_append_fighter_career_event(saved_fighter, "injury", injury_text)
			new_injuries.append(merged.duplicate(true))
			_append_event("%s suffered %s." % [str(saved_fighter.get("name", "A gladiator")), str(merged.get("name", "an injury")).to_lower()])
		var newly_fallen := int(saved_fighter.get("hp", 0)) <= 0 and not bool(saved_fighter.get("fallen", false))
		if newly_fallen:
			saved_fighter["fallen"] = true
			_append_fighter_career_event(saved_fighter, "fallen", "Fell in the arena during combat.")
			state["morale"] = maxi(0, int(state.get("morale", 50)) - 18)
			state["renown"] = maxi(0, int(state.get("renown", 0)) - 5)
			_append_event("%s fell in the arena. The ludus mourns a lost gladiator." % str(saved_fighter.get("name", "A gladiator")))
			var bonds_value: Variant = saved_fighter.get("bonds", [])
			var bonds: Array = bonds_value if bonds_value is Array else []
			var partner_ids: Array[String] = []
			for bond_value in bonds:
				if not bond_value is Dictionary:
					continue
				var partner_id := str(bond_value.get("partnerId", "")).strip_edges()
				if partner_id.is_empty() or partner_id == fighter_id or partner_ids.has(partner_id):
					continue
				var partner_index := _find_roster_fighter_index(roster, partner_id)
				if partner_index < 0:
					continue
				var partner: Dictionary = roster[partner_index]
				if not _is_active_relationship_fighter(partner):
					continue
				if _find_bond_index(partner, fighter_id) < 0:
					continue
				partner_ids.append(partner_id)
			roster[index] = saved_fighter
			for partner_id in partner_ids:
				_apply_bond_event_to_roster(roster, fighter_id, partner_id, "partner_death")
			# The reciprocal relationship history and the fallen fighter must be
			# committed together so a reload cannot lose the memorial consequence.
			state["roster"] = roster
			return {
				"ok": true,
				"fighterId": fighter_id,
				"hp": 0,
				"tacticalExperience": int(saved_fighter.get("tacticalExperience", 0)),
				"newlyFallen": true,
				"partnerIds": partner_ids,
				"newInjuries": new_injuries
			}
		roster[index] = saved_fighter
		state["roster"] = roster
		return {
			"ok": true,
			"fighterId": fighter_id,
			"hp": int(saved_fighter.get("hp", 0)),
			"tacticalExperience": int(saved_fighter.get("tacticalExperience", 0)),
			"newlyFallen": false,
			"partnerIds": [],
			"newInjuries": new_injuries
		}
	return {"ok": false, "reason": "fighter-not-found"}

func record_fighter_result(fighter_id: String, won: bool) -> Dictionary:
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		var parts := str(fighter.get("record", "0–0")).replace("–", "-").split("-", false)
		var wins := maxi(0, int(parts[0]) if parts.size() > 0 and str(parts[0]).is_valid_int() else 0)
		var losses := maxi(0, int(parts[1]) if parts.size() > 1 and str(parts[1]).is_valid_int() else 0)
		if won:
			wins += 1
		else:
			losses += 1
		fighter["record"] = "%d–%d" % [wins, losses]
		_append_fighter_career_event(fighter, "victory" if won else "defeat", "Won an arena bout." if won else "Lost an arena bout.")
		roster[index] = fighter
		state["roster"] = roster
		return {"ok": true, "wins": wins, "losses": losses, "record": fighter["record"]}
	return {"ok": false, "reason": "fighter-not-found"}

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
		_sync_mastered_schools(roster)
		return {
			"ok": true,
			"fighterId": fighter_id,
			"experienceGained": gained,
			"levelsGained": levels_gained,
			"skillPointsGained": skill_points_gained,
			"newLevel": level
		}
	return {"ok": false, "reason": "fighter-not-found"}

func purchase_upgrade(upgrade_id: String, catalog: Dictionary) -> Dictionary:
	var upgrades: Dictionary = state.get("upgrades", {})
	var upgrade_catalog: Dictionary = catalog.get("upgrades", {})
	var upgrade: Dictionary = upgrade_catalog.get(upgrade_id, {})
	if upgrade.is_empty():
		return {"ok": false, "reason": "unknown-upgrade"}
	var level := maxi(0, int(upgrades.get(upgrade_id, 0)))
	var max_level := int(upgrade.get("maxLevel", 0))
	var costs: Array = upgrade.get("costs", [])
	if level >= max_level or level >= costs.size():
		return {"ok": false, "reason": "max-level"}
	var cost := int(costs[level])
	if int(state.get("denarii", 0)) < cost:
		return {"ok": false, "reason": "funds", "cost": cost}
	state["denarii"] = int(state.get("denarii", 0)) - cost
	upgrades[upgrade_id] = level + 1
	state["upgrades"] = upgrades
	_append_event("%s upgraded to level %d." % [str(upgrade.get("name", upgrade_id)), level + 1])
	return {"ok": true, "cost": cost, "level": level + 1, "upgrade": upgrade}

func purchase_lanista_skill(skill_id: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "active-bout"}
	var lanista_system = LANISTA_SCRIPT.new()
	var lanista_value: Variant = state.get("lanista", lanista_system.default_state())
	var lanista: Dictionary = lanista_value.duplicate(true) if lanista_value is Dictionary else lanista_system.default_state()
	var progression = LANISTA_SCRIPT.new()
	var result: Dictionary = progression.purchase_skill(lanista, skill_id)
	if not bool(result.get("ok", false)):
		return result
	state["lanista"] = lanista
	var skill: Dictionary = result.get("skill", {})
	_append_event("Lanista learned %s · rank %d." % [str(skill.get("name", skill_id)), int(result.get("rank", 1))])
	return result

func get_housed_fighter_count() -> int:
	var count := 0
	for fighter_value in state.get("roster", []):
		if not fighter_value is Dictionary:
			continue
		if bool(fighter_value.get("fallen", false)) or bool(fighter_value.get("freed", false)) or bool(fighter_value.get("executed", false)):
			continue
		count += 1
	return count


const TRAINING_STATIONS := {
	"palusLine": {"name": "PALUS POSTS", "stat": "technique", "attribute": "TECHNIQUE"},
	"logCarry": {"name": "LOG CARRY", "stat": "strength", "attribute": "STRENGTH"},
	"footworkLanes": {"name": "FOOTWORK LANES", "stat": "agility", "attribute": "AGILITY"},
	"shieldWall": {"name": "SHIELD WALL", "stat": "defense", "attribute": "DEFENCE"}
}

const BOND_DIMENSIONS := ["trust", "respect", "resentment", "admiration", "obligation"]
const BOND_EVENT_EFFECTS := {
	"training_respect": {"affinity": 8, "trust": 2, "respect": 5, "resentment": -1, "admiration": 3, "obligation": 1},
	"drill_conflict": {"affinity": -8, "trust": -2, "respect": 0, "resentment": 5, "admiration": -1, "obligation": 0},
	"shared_victory": {"affinity": 5, "trust": 4, "respect": 3, "resentment": -1, "admiration": 4, "obligation": 1},
	"arena_rescue": {"affinity": 12, "trust": 9, "respect": 4, "resentment": -3, "admiration": 8, "obligation": 12},
	"betrayal": {"affinity": -14, "trust": -12, "respect": -3, "resentment": 12, "admiration": -5, "obligation": -4},
	"partner_death": {"affinity": 0, "trust": 0, "respect": 3, "resentment": 0, "admiration": 5, "obligation": 2},
	"fair_reward": {"affinity": 3, "trust": 2, "respect": 2, "resentment": -1, "admiration": 2, "obligation": 0},
	"medicus_care": {"affinity": 4, "trust": 4, "respect": 1, "resentment": -2, "admiration": 2, "obligation": 2},
	"mentorship": {"affinity": 6, "trust": 5, "respect": 7, "resentment": -1, "admiration": 6, "obligation": 5}
}

# First id in betrayal is perpetrator; second is victim.
const BOND_EVENT_ROLE_EFFECTS := {
	"betrayal": {
		"perpetrator": {"affinity": -8, "trust": -4, "respect": -4, "resentment": 4, "admiration": -3, "obligation": -3},
		"victim": {"affinity": -18, "trust": -20, "respect": -8, "resentment": 18, "admiration": -10, "obligation": -8}
	}
}

func _training_station_definition(station_id: String) -> Dictionary:
	return TRAINING_STATIONS.get(station_id, {})

func _training_sessions_required(station_level: int, session_reduction: int = 0) -> int:
	var base_sessions := clampi(7 - clampi(station_level, 1, 3), 4, 6)
	return maxi(4, base_sessions - clampi(session_reduction, 0, 2))

func equip_cross_school_discipline(fighter_id: String, school_id: String, passive_skill_id: String, catalog: Dictionary) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		var skill_system = SKILL_SYSTEM_SCRIPT.new()
		var result: Dictionary = skill_system.equip_cross_school(fighter, catalog, state.get("masteredSchools", []), school_id, passive_skill_id)
		if not bool(result.get("ok", false)):
			return result
		roster[index] = fighter
		state["roster"] = roster
		var skill: Dictionary = result.get("skill", {})
		var school: Dictionary = catalog.get("schools", {}).get(school_id, {})
		_append_fighter_career_event(fighter, "knowledge_attunement", "Equipped %s from %s; its signature technique is %s." % [
			str(skill.get("name", passive_skill_id)), str(school.get("name", school_id)), str(school.get("technique", "Foreign technique"))
		])
		_append_event("%s adapted the %s foreign-school passive: %s." % [
			str(fighter.get("name", "A gladiator")), str(school.get("name", school_id)), str(skill.get("name", passive_skill_id))
		])
		return result
	return {"ok": false, "reason": "fighter-not-found"}


func clear_cross_school_discipline(fighter_id: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		var skill_system = SKILL_SYSTEM_SCRIPT.new()
		var result: Dictionary = skill_system.clear_cross_school(fighter)
		if not bool(result.get("ok", false)):
			return result
		roster[index] = fighter
		state["roster"] = roster
		_append_fighter_career_event(fighter, "knowledge_attunement", "Removed the borrowed cross-school discipline; its original skill point was not refunded.")
		_append_event("%s set aside their borrowed foreign-school discipline." % str(fighter.get("name", "A gladiator")))
		return result
	return {"ok": false, "reason": "fighter-not-found"}


func assign_doctore(fighter_id: String) -> Dictionary:
	var progression = DOCTORE_SCRIPT.new()
	var doctore: Dictionary = progression.normalize(state.get("doctore", progression.default_state()), state.get("roster", []))
	if fighter_id.is_empty():
		doctore["fighterId"] = null
		doctore["pupilIds"] = []
		state["doctore"] = progression.normalize(doctore, state.get("roster", []))
		_append_event("The Doctore's appointment was left vacant.")
		return {"ok": true, "reason": "unassigned"}
	var teacher: Dictionary = {}
	for fighter_value in state.get("roster", []):
		if fighter_value is Dictionary and str(fighter_value.get("id", "")) == fighter_id:
			teacher = fighter_value
			break
	if not progression.is_teacher_eligible(teacher):
		return {"ok": false, "reason": "instructor-ineligible"}
	doctore["fighterId"] = fighter_id
	doctore["pupilIds"] = []
	state["doctore"] = progression.normalize(doctore, state.get("roster", []))
	var assignments_value: Variant = state.get("trainingAssignments", {})
	if assignments_value is Dictionary:
		var assignments: Dictionary = assignments_value.duplicate(true)
		assignments.erase(fighter_id)
		state["trainingAssignments"] = assignments
	_append_event("%s was appointed Doctore. The teaching roster must now be selected." % str(teacher.get("name", "The instructor")))
	return {"ok": true, "fighterId": fighter_id, "capacity": progression.pupil_capacity(state["doctore"])}

func configure_doctore_lesson(style_id: String, plan_id: String, pupil_ids: Array) -> Dictionary:
	var progression = DOCTORE_SCRIPT.new()
	var result: Dictionary = progression.configure(state.get("doctore", progression.default_state()), state.get("roster", []), style_id, plan_id, pupil_ids)
	if not bool(result.get("ok", false)):
		return result
	state["doctore"] = result.get("state", {})
	_append_event("The Doctore planned %s for %d pupils." % [
		str(progression.lesson_plan(plan_id).get("name", plan_id)),
		int(result.get("pupilCount", 0))
	])
	return {"ok": true, "capacity": result.get("capacity", 0), "pupilCount": result.get("pupilCount", 0)}

func doctore_pupil_capacity() -> int:
	var progression = DOCTORE_SCRIPT.new()
	return progression.pupil_capacity(progression.normalize(state.get("doctore", progression.default_state()), state.get("roster", [])))


func purchase_doctore_skill(skill_id: String) -> Dictionary:
	var progression = DOCTORE_SCRIPT.new()
	var roster: Array = state.get("roster", [])
	var doctore: Dictionary = progression.normalize(state.get("doctore", progression.default_state()), roster)
	var result: Dictionary = progression.purchase_skill(doctore, skill_id)
	if not bool(result.get("ok", false)):
		return result
	state["doctore"] = progression.normalize(result.get("state", doctore), roster)
	var skill: Dictionary = result.get("skill", {})
	_append_event("The Doctore advanced %s to rank %d." % [str(skill.get("name", skill_id)), int(result.get("rank", 0))])
	return {"ok": true, "skill": skill, "rank": result.get("rank", 0), "remainingPoints": result.get("remainingPoints", 0)}



func _advance_doctore_lesson(roster: Array) -> void:
	var progression = DOCTORE_SCRIPT.new()
	var doctore: Dictionary = progression.normalize(state.get("doctore", progression.default_state()), roster)
	var teacher_id := str(doctore.get("fighterId", ""))
	if teacher_id.is_empty():
		state["doctore"] = doctore
		return
	var teacher: Dictionary = {}
	for fighter_value in roster:
		if fighter_value is Dictionary and str(fighter_value.get("id", "")) == teacher_id:
			teacher = fighter_value
			break
	if not progression.is_teacher_eligible(teacher):
		doctore["fighterId"] = null
		doctore["pupilIds"] = []
		state["doctore"] = progression.normalize(doctore, roster)
		_append_event("The Doctore's appointment ended because the instructor is no longer available.")
		return
	var plan: Dictionary = progression.lesson_plan(str(doctore.get("lessonPlanId", "tempo")))
	var pupil_ids: Array = doctore.get("pupilIds", [])
	if plan.is_empty() or pupil_ids.size() < int(plan.get("minimum_pupils", 1)):
		state["doctore"] = doctore
		return
	var processed := 0
	var school_bonus_total := 0
	for fighter_index in range(roster.size()):
		var fighter_value: Variant = roster[fighter_index]
		if not fighter_value is Dictionary:
			continue
		var fighter: Dictionary = fighter_value
		var pupil_id := str(fighter.get("id", ""))
		if not pupil_ids.has(pupil_id):
			continue
		if not progression.is_pupil_eligible(fighter) or int(fighter.get("hp", 0)) <= 0:
			continue
		var effect := str(plan.get("effect", ""))
		if effect == "recovery":
			var previous_hp := int(fighter.get("hp", 0))
			var previous_injury := int(fighter.get("injured", 0))
			fighter["hp"] = mini(int(fighter.get("maxHp", 1)), previous_hp + 8)
			if previous_injury > 0:
				_recover_fighter_injury(fighter, 1)
			if int(fighter.get("hp", 0)) > previous_hp or int(fighter.get("injured", 0)) < previous_injury:
				processed += 1
		elif effect == "formation":
			processed += 1
		else:
			if int(fighter.get("injured", 0)) > 0:
				continue
			var attribute := str(plan.get("attribute", ""))
			if attribute.is_empty():
				continue
			var current := int(fighter.get(attribute, 0))
			if current >= 10:
				continue
			var bonus := progression.same_school_bonus(doctore, teacher, fighter)
			var improved := mini(10, current + 1 + bonus)
			fighter[attribute] = improved
			school_bonus_total += bonus
			processed += 1
			_append_event("%s improved %s to %d through the Doctore's %s lesson." % [
				str(fighter.get("name", "A gladiator")), attribute.to_upper(), improved, str(plan.get("name", "weekly"))
			])
		roster[fighter_index] = fighter
	if processed > 0:
		if str(plan.get("effect", "")) == "formation":
			state["morale"] = clampi(int(state.get("morale", 50)) + 2, 0, 100)
		var progress: Dictionary = progression.award_weekly_experience(doctore, processed)
		doctore = progress.get("state", doctore)
		var report_text := "%s: %d/%d pupils completed the weekly lesson." % [
			str(plan.get("name", "Lesson")), processed, pupil_ids.size()
		]
		doctore["lastReport"] = {
			"week": int(state.get("week", 1)),
			"year": int(state.get("year", 1)),
			"planId": str(plan.get("id", "")),
			"pupilsProcessed": processed,
			"schoolBonusGains": school_bonus_total,
			"teachingXp": int(progress.get("gained", 0)),
			"text": report_text
		}
		_append_event(report_text)
	state["doctore"] = progression.normalize(doctore, roster)

func assign_training_station(fighter_id: String, station_id: String) -> Dictionary:
	var roster: Array = state.get("roster", [])
	var fighter_index := -1
	for index in range(roster.size()):
		var candidate: Dictionary = roster[index]
		if str(candidate.get("id", "")) == fighter_id:
			fighter_index = index
			break
	if fighter_index < 0:
		return {"ok": false, "reason": "fighter-not-found"}
	var fighter: Dictionary = roster[fighter_index]
	if fighter_id == str(state.get("doctore", {}).get("fighterId", "")):
		return {"ok": false, "reason": "instructor-assigned"}
	if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
		return {"ok": false, "reason": "fighter-ineligible"}

	var raw_assignments: Variant = state.get("trainingAssignments", {})
	var assignments: Dictionary = raw_assignments.duplicate(true) if raw_assignments is Dictionary else {}
	if station_id.is_empty():
		assignments.erase(fighter_id)
		state["trainingAssignments"] = assignments
		_append_event("%s was released from specialist training." % str(fighter.get("name", "A gladiator")))
		return {"ok": true, "stationId": "", "reason": "unassigned"}

	var definition := _training_station_definition(station_id)
	if definition.is_empty():
		return {"ok": false, "reason": "unknown-station"}
	var raw_buildings: Variant = state.get("ludusBuildings", {})
	var buildings: Dictionary = raw_buildings if raw_buildings is Dictionary else {}
	var station_level := int(buildings.get(station_id, 0))
	if station_level <= 0:
		return {"ok": false, "reason": "station-not-built"}
	var stat_name := str(definition.get("stat", ""))
	var existing: Dictionary = assignments.get(fighter_id, {})
	if str(existing.get("stationId", "")) == station_id:
		return {"ok": true, "stationId": station_id, "reason": "already-assigned"}
	if int(fighter.get(stat_name, 0)) >= 10:
		return {"ok": false, "reason": "stat-capped"}

	var occupied := 0
	for assigned_fighter_id in assignments.keys():
		if str(assigned_fighter_id) == fighter_id:
			continue
		var assigned_value: Variant = assignments[assigned_fighter_id]
		if assigned_value is Dictionary and str(assigned_value.get("stationId", "")) == station_id:
			occupied += 1
	if occupied >= station_level * 2:
		return {"ok": false, "reason": "station-full", "capacity": station_level * 2}
	assignments[fighter_id] = {"stationId": station_id, "progress": 0, "fatigue": 0}
	state["trainingAssignments"] = assignments
	_append_event("%s began %s drills." % [str(fighter.get("name", "A gladiator")), str(definition.get("name", station_id))])
	return {"ok": true, "stationId": station_id, "level": station_level}

func get_training_assignment(fighter_id: String) -> Dictionary:
	if fighter_id == str(state.get("doctore", {}).get("fighterId", "")):
		return {}
	var raw_assignments: Variant = state.get("trainingAssignments", {})
	if not raw_assignments is Dictionary:
		return {}
	var assignment_value: Variant = raw_assignments.get(fighter_id, {})
	if not assignment_value is Dictionary:
		return {}
	var station_id := str(assignment_value.get("stationId", ""))
	var definition := _training_station_definition(station_id)
	if definition.is_empty():
		return {}
	var raw_buildings: Variant = state.get("ludusBuildings", {})
	var buildings: Dictionary = raw_buildings if raw_buildings is Dictionary else {}
	var station_level := int(buildings.get(station_id, 0))
	if station_level <= 0:
		return {}
	var fighter: Dictionary = {}
	for fighter_value in state.get("roster", []):
		if fighter_value is Dictionary and str(fighter_value.get("id", "")) == fighter_id:
			fighter = fighter_value
			break
	if fighter.is_empty():
		return {}
	var stat_name := str(definition.get("stat", ""))
	var training_effects: Dictionary = LANISTA_SCRIPT.new().effects(state.get("lanista", {}))
	return {
		"stationId": station_id,
		"stationName": str(definition.get("name", station_id)),
		"stat": stat_name,
		"attribute": str(definition.get("attribute", stat_name.to_upper())),
		"progress": clampi(int(assignment_value.get("progress", 0)), 0, _training_sessions_required(station_level, int(training_effects.get("trainingSessionReduction", 0)))),
		"requiredSessions": _training_sessions_required(station_level, int(training_effects.get("trainingSessionReduction", 0))),
		"fatigue": clampi(int(assignment_value.get("fatigue", 0)), 0, 3),
		"facilityLevel": station_level,
		"statValue": int(fighter.get(stat_name, 0)),
		"atCap": int(fighter.get(stat_name, 0)) >= 10
	}

func weekly_drill_limit() -> int:
	return WEEKLY_DRILL_LIMIT

func get_weekly_drill_count(fighter_id: String) -> int:
	var drills_value: Variant = state.get("weeklyDrills", {})
	if not drills_value is Dictionary:
		return 0
	var raw_count: Variant = drills_value.get(fighter_id, 0)
	if not (raw_count is int or raw_count is float):
		return 0
	return clampi(int(raw_count), 0, WEEKLY_DRILL_LIMIT)

func remaining_weekly_drills(fighter_id: String) -> int:
	return maxi(0, WEEKLY_DRILL_LIMIT - get_weekly_drill_count(fighter_id))

func record_weekly_drill(fighter_id: String) -> Dictionary:
	if fighter_id.is_empty():
		return {"ok": false, "reason": "invalid-fighter", "remaining": 0}
	if fighter_id == str(state.get("doctore", {}).get("fighterId", "")):
		return {"ok": false, "reason": "instructor-assigned", "remaining": 0}
	var drills_value: Variant = state.get("weeklyDrills", {})
	var drills: Dictionary = drills_value if drills_value is Dictionary else {}
	var raw_count: Variant = drills.get(fighter_id, 0)
	var current := 0
	if raw_count is int or raw_count is float:
		current = clampi(int(raw_count), 0, WEEKLY_DRILL_LIMIT)
	if current >= WEEKLY_DRILL_LIMIT:
		return {"ok": false, "reason": "weekly-limit", "remaining": 0}
	current += 1
	drills[fighter_id] = current
	state["weeklyDrills"] = drills
	var progression = DOCTORE_SCRIPT.new()
	var doctore: Dictionary = progression.normalize(state.get("doctore", progression.default_state()), state.get("roster", []))
	var doctore_pupils: Array = doctore.get("pupilIds", [])
	var is_doctore_pupil := doctore_pupils.has(fighter_id)
	var precision_every := int(progression.effects(doctore).get("precisionEvery", 0)) if is_doctore_pupil else 0
	var precision_bonus := precision_every > 0 and current % precision_every == 0
	return {"ok": true, "remaining": WEEKLY_DRILL_LIMIT - current, "count": current,
		"precisionBonus": precision_bonus, "precisionEvery": precision_every}

func _advance_facility_training(roster: Array) -> void:
	var raw_assignments: Variant = state.get("trainingAssignments", {})
	if not raw_assignments is Dictionary or raw_assignments.is_empty():
		return
	var assignments: Dictionary = raw_assignments.duplicate(true)
	var active_drills: Dictionary = {}
	var lanista_effects: Dictionary = LANISTA_SCRIPT.new().effects(state.get("lanista", {}))
	var training_session_reduction := clampi(int(lanista_effects.get("trainingSessionReduction", 0)), 0, 2)
	var training_food_upkeep := maxi(0, int(lanista_effects.get("trainingFoodUpkeep", 0)))
	var raw_buildings: Variant = state.get("ludusBuildings", {})
	var buildings: Dictionary = raw_buildings if raw_buildings is Dictionary else {}
	for fighter_index in range(roster.size()):
		var fighter_value: Variant = roster[fighter_index]
		if not fighter_value is Dictionary:
			continue
		var fighter: Dictionary = fighter_value
		var fighter_id := str(fighter.get("id", ""))
		if not assignments.has(fighter_id):
			continue
		if fighter_id == str(state.get("doctore", {}).get("fighterId", "")) or bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
			assignments.erase(fighter_id)
			continue
		var assignment_value: Variant = assignments.get(fighter_id, {})
		if not assignment_value is Dictionary:
			assignments.erase(fighter_id)
			continue
		var assignment: Dictionary = assignment_value.duplicate(true)
		var station_id := str(assignment.get("stationId", ""))
		var definition := _training_station_definition(station_id)
		var station_level := int(buildings.get(station_id, 0))
		if definition.is_empty() or station_level <= 0:
			assignments.erase(fighter_id)
			continue
		var stat_name := str(definition.get("stat", ""))
		var fatigue := clampi(int(assignment.get("fatigue", 0)), 0, 3)
		fatigue = maxi(0, fatigue - 1)
		var max_hp := maxi(1, int(fighter.get("maxHp", 1)))
		if int(fighter.get("injured", 0)) > 0 or int(fighter.get("hp", 0)) < int(float(max_hp) * 0.55):
			assignment["fatigue"] = maxi(0, fatigue - 1)
			assignments[fighter_id] = assignment
			continue
		if fatigue >= 2:
			assignment["fatigue"] = maxi(0, fatigue - 1)
			assignments[fighter_id] = assignment
			continue
		var stat_value := int(fighter.get(stat_name, 0))
		if stat_value >= 10:
			assignment["progress"] = 0
			assignment["fatigue"] = fatigue
			assignments[fighter_id] = assignment
			continue
		if training_food_upkeep > 0:
			var available_food := maxi(0, int(state.get("food", 0)))
			if available_food < training_food_upkeep:
				assignment["fatigue"] = fatigue
				assignments[fighter_id] = assignment
				_append_event("%s missed supervised drills because the household could not provide the extra grain." % str(fighter.get("name", "A gladiator")))
				continue
			state["food"] = available_food - training_food_upkeep
		active_drills[fighter_id] = station_id
		var progress := maxi(0, int(assignment.get("progress", 0))) + 1
		fatigue = mini(3, fatigue + 2)
		var required_sessions := _training_sessions_required(station_level, training_session_reduction)
		if progress >= required_sessions:
			var improved_value := mini(10, stat_value + 1)
			fighter[stat_name] = improved_value
			roster[fighter_index] = fighter
			progress = 0
			_append_event("%s improved %s to %d through %s drills." % [
				str(fighter.get("name", "A gladiator")),
				str(definition.get("attribute", stat_name.to_upper())),
				improved_value,
				str(definition.get("name", station_id))
			])
		assignment["progress"] = progress
		assignment["fatigue"] = fatigue
		assignments[fighter_id] = assignment
	state["trainingAssignments"] = assignments
	_advance_paired_training_bonds(roster, active_drills)

func get_roster_capacity() -> int:
	var upgrades_value: Variant = state.get("upgrades", {})
	var upgrades: Dictionary = upgrades_value if upgrades_value is Dictionary else {}
	var barracks_level := clampi(int(upgrades.get("barracks", 0)), 0, 3)
	var yard_level := clampi(int(state.get("yardExpansionLevel", 0)), 0, 7)
	return mini(50, 15 + barracks_level * 2 + yard_level * 5)


func purchase_ludus_facility(facility_id: String, catalog: Dictionary) -> Dictionary:
	var construction: Dictionary = catalog.get("ludusConstruction", {})
	var facilities: Dictionary = construction.get("facilities", {})
	var facility: Dictionary = facilities.get(facility_id, {})
	if facility.is_empty():
		return {"ok": false, "reason": "unknown-facility"}
	var raw_levels: Variant = state.get("ludusBuildings", {})
	var levels: Dictionary = raw_levels.duplicate(true) if raw_levels is Dictionary else {}
	var level := maxi(0, int(levels.get(facility_id, 0)))
	var costs: Array = facility.get("costs", [])
	var max_level := mini(int(facility.get("maxLevel", costs.size())), costs.size())
	if level >= max_level:
		return {"ok": false, "reason": "max-level"}
	var cost := int(costs[level])
	if int(state.get("denarii", 0)) < cost:
		return {"ok": false, "reason": "funds", "cost": cost}
	state["denarii"] = int(state.get("denarii", 0)) - cost
	levels[facility_id] = level + 1
	state["ludusBuildings"] = levels
	if facility_id == "hallOfChampions":
		var legacy_value: Variant = state.get("legacy", {})
		var legacy: Dictionary = legacy_value.duplicate(true) if legacy_value is Dictionary else {}
		var hall_value: Variant = legacy.get("hall", {})
		var hall: Dictionary = hall_value.duplicate(true) if hall_value is Dictionary else {}
		var first_commission := not bool(hall.get("built", false))
		hall["built"] = true
		hall["builtDay"] = _safe_campaign_day(hall.get("builtDay", null), int(state.get("day", 1)))
		if not hall.get("monuments", []) is Array:
			hall["monuments"] = []
		legacy["hall"] = hall
		state["legacy"] = legacy
		if first_commission:
			state["morale"] = mini(100, int(state.get("morale", 50)) + 2)
		_append_event("The Hall of Champions was commissioned by the architect.")
	else:
		_append_event("The architect commissioned %s." % str(facility.get("name", facility_id)))
	return {"ok": true, "cost": cost, "level": level + 1, "facility": facility}


func purchase_yard_expansion(catalog: Dictionary) -> Dictionary:
	var expansion: Dictionary = catalog.get("ludusConstruction", {}).get("yardExpansion", {})
	if expansion.is_empty():
		return {"ok": false, "reason": "missing-yard-plan"}
	var current_capacity := get_roster_capacity()
	if current_capacity >= 50:
		return {"ok": false, "reason": "capacity-reached", "capacity": current_capacity}
	var level := clampi(int(state.get("yardExpansionLevel", 0)), 0, 7)
	var costs: Array = expansion.get("costs", [])
	var max_level := mini(int(expansion.get("maxLevel", costs.size())), costs.size())
	if level >= max_level:
		return {"ok": false, "reason": "max-level"}
	var cost := int(costs[level])
	if int(state.get("denarii", 0)) < cost:
		return {"ok": false, "reason": "funds", "cost": cost}
	state["denarii"] = int(state.get("denarii", 0)) - cost
	state["yardExpansionLevel"] = level + 1
	var new_capacity := get_roster_capacity()
	_append_event("The architect expanded the training courtyard. Housing capacity is now %d." % new_capacity)
	return {"ok": true, "cost": cost, "level": level + 1, "capacity": new_capacity}


func assign_private_chamber(fighter_id: String) -> Dictionary:
	var raw_buildings: Variant = state.get("ludusBuildings", {})
	var buildings: Dictionary = raw_buildings if raw_buildings is Dictionary else {}
	var chamber_count := clampi(int(buildings.get("privateChambers", 0)), 0, 4)
	if chamber_count <= 0:
		return {"ok": false, "reason": "no-private-chambers"}
	var eligible := false
	for fighter in state.get("roster", []):
		if str(fighter.get("id", "")) == fighter_id and not bool(fighter.get("fallen", false)) and not bool(fighter.get("freed", false)) and not bool(fighter.get("executed", false)):
			eligible = true
			break
	if not eligible:
		return {"ok": false, "reason": "fighter-not-eligible"}
	var raw_assignments: Variant = state.get("privateChamberAssignments", {})
	var assignments: Dictionary = raw_assignments.duplicate(true) if raw_assignments is Dictionary else {}
	if assignments.has(fighter_id):
		return {"ok": false, "reason": "already-assigned"}
	var occupied: Dictionary = {}
	for chamber_value in assignments.values():
		occupied[int(chamber_value)] = true
	for chamber_index in range(chamber_count):
		if not occupied.has(chamber_index):
			assignments[fighter_id] = chamber_index
			state["privateChamberAssignments"] = assignments
			_append_event("A private chamber was assigned to %s." % fighter_id)
			return {"ok": true, "chamber": chamber_index}
	return {"ok": false, "reason": "no-vacant-chamber"}


func unassign_private_chamber(fighter_id: String) -> Dictionary:
	var raw_assignments: Variant = state.get("privateChamberAssignments", {})
	var assignments: Dictionary = raw_assignments.duplicate(true) if raw_assignments is Dictionary else {}
	if not assignments.has(fighter_id):
		return {"ok": false, "reason": "not-assigned"}
	var chamber_index := int(assignments[fighter_id])
	assignments.erase(fighter_id)
	state["privateChamberAssignments"] = assignments
	_append_event("Private chamber %d was vacated." % (chamber_index + 1))
	return {"ok": true, "chamber": chamber_index}


func purchase_market_item(item_id: String, catalog: Dictionary) -> Dictionary:
	var market: Dictionary = catalog.get("marketItems", {})
	var item: Dictionary = market.get(item_id, {})
	if item.is_empty():
		return {"ok": false, "reason": "unknown-item"}
	var stock: Dictionary = state.get("marketStock", {"grain": 24, "salve": 1, "manual": 1})
	var remaining := int(stock.get(item_id, item.get("stock", 0)))
	if remaining <= 0:
		return {"ok": false, "reason": "out-of-stock"}
	var base_price := int(item.get("cost", 0))
	var lanista: Dictionary = state.get("lanista", {})
	var lanista_effects: Dictionary = LANISTA_SCRIPT.new().effects(lanista)
	var discount := clampf(float(lanista_effects.get("marketDiscount", 0.0)), 0.0, 0.15)
	var price := maxi(1, int(ceil(float(base_price) * (1.0 - discount))))
	if int(state.get("denarii", 0)) < price:
		return {"ok": false, "reason": "funds", "cost": price}
	state["denarii"] = int(state.get("denarii", 0)) - price
	stock[item_id] = remaining - 1
	state["marketStock"] = stock
	match item_id:
		"grain":
			state["food"] = int(state.get("food", 0)) + 10
		"salve":
			var inventory: Dictionary = state.get("inventory", {})
			inventory["salves"] = int(inventory.get("salves", 0)) + 1
			state["inventory"] = inventory
		"manual":
			var inventory: Dictionary = state.get("inventory", {})
			inventory["manuals"] = int(inventory.get("manuals", 0)) + 1
			state["inventory"] = inventory
	_append_event("Purchased %s for %d denarii." % [str(item.get("name", item_id)), price])
	return {"ok": true, "cost": price, "item": item}

func purchase_equipment(item_id: String, fighter_id: String, database: GameDatabase) -> Dictionary:
	var item: Dictionary = database.catalog.get("equipment", {}).get(item_id, {})
	if item.is_empty():
		return {"ok": false, "reason": "unknown-equipment"}
	var roster: Array = state.get("roster", [])
	var fighter_index := -1
	var fighter: Dictionary = {}
	for index in range(roster.size()):
		if str(roster[index].get("id", "")) == fighter_id:
			fighter_index = index
			fighter = roster[index]
			break
	if fighter_index < 0:
		return {"ok": false, "reason": "fighter-not-found"}
	if not item.get("classes", []).has(str(fighter.get("classId", ""))):
		return {"ok": false, "reason": "incompatible"}
	var slot := str(item.get("slot", ""))
	if slot.is_empty():
		return {"ok": false, "reason": "invalid-slot"}
	var base_price := int(item.get("cost", 0))
	var armory_level := int(state.get("upgrades", {}).get("armory", 0))
	var lanista: Dictionary = state.get("lanista", {})
	var lanista_effects: Dictionary = LANISTA_SCRIPT.new().effects(lanista)
	var total_discount := clampf(float(armory_level) * 0.10 + float(lanista_effects.get("marketDiscount", 0.0)), 0.0, 0.55)
	var price := maxi(1, int(ceil(float(base_price) * (1.0 - total_discount))))
	if int(state.get("denarii", 0)) < price:
		return {"ok": false, "reason": "funds", "cost": price}
	state["denarii"] = int(state.get("denarii", 0)) - price
	var old_gear: Dictionary = fighter.get("gear", {})
	old_gear[slot] = item_id
	fighter["gear"] = old_gear
	roster[fighter_index] = fighter
	state["roster"] = roster
	_append_event("%s equipped %s." % [str(fighter.get("name", "A gladiator")), str(item.get("name", item_id))])
	return {"ok": true, "cost": price, "item": item, "fighter": fighter}

func acute_injury_treatment_cost(raw_wound: Dictionary) -> int:
	var wound := normalize_acute_injury(raw_wound)
	if wound.is_empty():
		return 0
	var family: Dictionary = ACUTE_INJURY_TYPES.get(str(wound.get("typeId", "")), {})
	if family.is_empty():
		return 0
	var medicus := maxi(0, int(state.get("upgrades", {}).get("medicus", 0)))
	return maxi(5, int(family.get("treatmentBaseCost", 8)) + (int(wound.get("severity", 1)) - 1) * 4 - medicus * 2)

func scar_rehabilitation_cost() -> int:
	var medicus := maxi(0, int(state.get("upgrades", {}).get("medicus", 0)))
	return maxi(16, 28 - medicus * 4)

func treat_fighter_injury(fighter_id: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "active-bout"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)) or bool(fighter.get("retired", false)):
			return {"ok": false, "reason": "ineligible"}
		var wound := normalize_acute_injury(fighter.get("acuteInjury", {}))
		if wound.is_empty():
			return {"ok": false, "reason": "no-acute-injury"}
		var family: Dictionary = ACUTE_INJURY_TYPES.get(str(wound.get("typeId", "")), {})
		if family.is_empty():
			return {"ok": false, "reason": "unknown-injury"}
		var cost := acute_injury_treatment_cost(wound)
		if int(state.get("denarii", 0)) < cost:
			return {"ok": false, "reason": "funds", "cost": cost}
		state["denarii"] = int(state.get("denarii", 0)) - cost
		var reduction := 2 if int(wound.get("severity", 1)) >= 3 else 1
		wound["daysRemaining"] = maxi(0, int(wound.get("daysRemaining", 0)) - reduction)
		wound["treated"] = true
		fighter["acuteInjury"] = wound if int(wound["daysRemaining"]) > 0 else {}
		fighter["injured"] = int(wound["daysRemaining"])
		fighter["hp"] = mini(int(fighter.get("maxHp", 1)), int(fighter.get("hp", 0)) + 4 + int(wound.get("severity", 1)) * 3)
		fighter["loyalty"] = mini(100, int(fighter.get("loyalty", 50)) + 3)
		var message := "The medicus applied %s to %s. Recovery was accelerated and chronic scarring risk was prevented." % [
			str(family.get("treatmentName", "treatment")).to_lower(), str(wound.get("name", "the wound")).to_lower()
		]
		_append_injury_history(fighter, message)
		_append_fighter_career_event(fighter, "treatment", "Medicus performed %s for %s." % [str(family.get("treatmentName", "treatment")).to_lower(), str(wound.get("name", "the wound")).to_lower()])
		_append_event("%s received specialized care for %s." % [str(fighter.get("name", "A gladiator")), str(wound.get("name", "the wound")).to_lower()])
		roster[index] = fighter
		state["roster"] = roster
		return {"ok": true, "cost": cost, "fighter": fighter, "remainingDays": int(fighter.get("injured", 0))}
	return {"ok": false, "reason": "fighter-not-found"}

func rehabilitate_fighter_scar(fighter_id: String, scar_index: int) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "active-bout"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)) or bool(fighter.get("retired", false)):
			return {"ok": false, "reason": "ineligible"}
		var scars: Array = fighter.get("scars", [])
		if scar_index < 0 or scar_index >= scars.size() or not scars[scar_index] is Dictionary:
			return {"ok": false, "reason": "scar-not-found"}
		var scar: Dictionary = scars[scar_index]
		if bool(scar.get("rehabilitated", false)):
			return {"ok": false, "reason": "already-rehabilitated"}
		var cost := scar_rehabilitation_cost()
		if int(state.get("denarii", 0)) < cost:
			return {"ok": false, "reason": "funds", "cost": cost}
		state["denarii"] = int(state.get("denarii", 0)) - cost
		scar["rehabilitated"] = true
		scar["rehabilitationDay"] = maxi(1, int(state.get("day", 1)))
		scars[scar_index] = scar
		fighter["scars"] = scars
		fighter["loyalty"] = mini(100, int(fighter.get("loyalty", 50)) + 4)
		var message := "The medicus rehabilitated %s. The scar remains in the record, but its lasting %s penalty has eased." % [str(scar.get("name", "scar")), str(scar.get("stat", "attribute"))]
		_append_injury_history(fighter, message)
		_append_fighter_career_event(fighter, "scar_rehabilitation", "Rehabilitated the lasting effects of %s; the scar remains part of the record." % str(scar.get("name", "scar")))
		_append_event("%s completed scar rehabilitation for %s." % [str(fighter.get("name", "A gladiator")), str(scar.get("name", "scar"))])
		roster[index] = fighter
		state["roster"] = roster
		return {"ok": true, "cost": cost, "scar": scar}
	return {"ok": false, "reason": "fighter-not-found"}

func use_consumable(item_id: String, fighter_id: String, companion_id: String = "") -> Dictionary:
	if not item_id in ["salves", "manuals"]:
		return {"ok": false, "reason": "unavailable"}
	if not companion_id.is_empty() and item_id != "salves":
		return {"ok": false, "reason": "companion-only-for-salve"}
	var inventory: Dictionary = state.get("inventory", {})
	var count := int(inventory.get(item_id, 0))
	if count <= 0:
		return {"ok": false, "reason": "unavailable"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)):
			return {"ok": false, "reason": "ineligible"}
		if item_id == "salves":
			var max_hp := int(fighter.get("maxHp", 1))
			var injured := int(fighter.get("injured", 0))
			if int(fighter.get("hp", 0)) >= max_hp and injured <= 0:
				return {"ok": false, "reason": "not-needed"}
			var care_companion_name := ""
			if not companion_id.is_empty():
				if companion_id == fighter_id:
					return {"ok": false, "reason": "invalid-companion"}
				var companion_index := _find_roster_fighter_index(roster, companion_id)
				if companion_index < 0:
					return {"ok": false, "reason": "companion-not-found"}
				var selected_companion: Dictionary = roster[companion_index]
				if not _is_active_relationship_fighter(fighter) or not _is_active_relationship_fighter(selected_companion):
					return {"ok": false, "reason": "companion-inactive"}
				if _find_bond_index(fighter, companion_id) < 0 or _find_bond_index(selected_companion, fighter_id) < 0:
					return {"ok": false, "reason": "companion-not-bonded"}
				care_companion_name = str(selected_companion.get("name", "a companion"))
			fighter["hp"] = mini(max_hp, int(fighter.get("hp", 0)) + 18)
			_recover_fighter_injury(fighter, 1)
			roster[index] = fighter
			if not companion_id.is_empty():
				var care_event: Dictionary = _apply_bond_event_to_roster(roster, fighter_id, companion_id, "medicus_care")
				if not bool(care_event.get("ok", false)):
					return care_event
				_append_event("%s received salve care with %s at their side." % [str(fighter.get("name", "A gladiator")), care_companion_name])
			else:
				_append_event("%s was treated with a salve." % str(fighter.get("name", "A gladiator")))
		else:
			var award: Dictionary = award_fighter_experience(fighter_id, 30)
			if not bool(award.get("ok", false)):
				return award
			roster = state.get("roster", [])
			_append_event("%s studied a training manual (+30 XP)." % str(fighter.get("name", "A gladiator")))
		inventory[item_id] = count - 1
		state["inventory"] = inventory
		state["roster"] = roster
		return {"ok": true, "companionId": companion_id}
	return {"ok": false, "reason": "fighter-not-found"}
func _has_active_run() -> bool:
	var run_value = state.get("run", null)
	if run_value == null:
		return false
	if run_value is Dictionary:
		return not run_value.is_empty()
	if run_value is Array:
		return not run_value.is_empty()
	return bool(run_value)

func _normalize_bond(raw_bond: Dictionary, partner_id: String = "") -> Dictionary:
	var affinity := clampi(int(raw_bond.get("affinity", 0)), -100, 100)
	var resolved_partner_id := partner_id if not partner_id.is_empty() else str(raw_bond.get("partnerId", ""))
	var raw_kind := str(raw_bond.get("kind", ""))
	var kind := raw_kind if raw_kind in ["acquaintance", "friend", "rival"] else "friend" if affinity >= 45 else "rival" if affinity <= -45 else "acquaintance"
	var history: Array = []
	var history_value: Variant = raw_bond.get("history", [])
	if history_value is Array:
		for event_value in history_value:
			if not event_value is Dictionary:
				continue
			var event_type := str(event_value.get("type", "")).strip_edges()
			if event_type.is_empty():
				continue
			var normalized_event := {
				"type": event_type.substr(0, 32),
				"day": maxi(1, int(event_value.get("day", 1))),
				"delta": clampi(int(event_value.get("delta", 0)), -100, 100)
			}
			var event_role := str(event_value.get("role", ""))
			if event_role in ["participant", "perpetrator", "victim"]:
				normalized_event["role"] = event_role
			history.append(normalized_event)
		if history.size() > 6:
			history = history.slice(history.size() - 6, history.size())
	return {
		"partnerId": resolved_partner_id,
		"affinity": affinity,
		"kind": kind,
		"lastDay": maxi(1, int(raw_bond.get("lastDay", 1))),
		"events": clampi(int(raw_bond.get("events", 0)), 0, 99),
		"trust": clampi(int(raw_bond.get("trust", 50 + roundi(float(affinity) * 0.25))), 0, 100),
		"respect": clampi(int(raw_bond.get("respect", 50 + roundi(float(affinity) * 0.3))), 0, 100),
		"resentment": clampi(int(raw_bond.get("resentment", maxi(0, roundi(float(-affinity) * 0.5)))), 0, 100),
		"admiration": clampi(int(raw_bond.get("admiration", 50 + roundi(float(maxi(0, affinity)) * 0.2))), 0, 100),
		"obligation": clampi(int(raw_bond.get("obligation", 0)), 0, 100),
		"history": history
	}


func _strip_training_respect_career_entries(fighter: Dictionary) -> void:
	# Legacy saves may still carry explicit training_respect rows in the
	# personal career ledger; only those rows are removed, and only when the
	# entry is an explicit relationship row with relationshipEventId.
	var raw_history: Variant = fighter.get("careerHistory", [])
	if not raw_history is Array:
		return
	var kept: Array = []
	for entry in raw_history:
		if entry is Dictionary and str(entry.get("type", "")) == "relationship" and str(entry.get("relationshipEventId", "")) == "training_respect":
			continue
		kept.append(entry)
	fighter["careerHistory"] = kept


func _normalize_fighter_bonds(fighter: Dictionary) -> void:
	if not fighter.get("careerHistory", []) is Array:
		fighter["careerHistory"] = []
	_strip_training_respect_career_entries(fighter)
	var raw_bonds: Variant = fighter.get("bonds", [])
	var bonds: Array = []
	var seen: Dictionary = {}
	if raw_bonds is Array:
		for raw_bond in raw_bonds:
			if not raw_bond is Dictionary:
				continue
			var partner_id := str(raw_bond.get("partnerId", "")).strip_edges()
			if partner_id.is_empty() or partner_id == str(fighter.get("id", "")) or seen.has(partner_id):
				continue
			seen[partner_id] = true
			bonds.append(_normalize_bond(raw_bond, partner_id))
	while bonds.size() > 8:
		bonds.pop_front()
	fighter["bonds"] = bonds


func _find_bond_index(fighter: Dictionary, partner_id: String) -> int:
	var raw_bonds: Variant = fighter.get("bonds", [])
	if not raw_bonds is Array:
		return -1
	for index in range(raw_bonds.size()):
		var bond_value: Variant = raw_bonds[index]
		if bond_value is Dictionary and str(bond_value.get("partnerId", "")) == partner_id:
			return index
	return -1


func _remove_bond_link(fighter: Dictionary, partner_id: String) -> void:
	var raw_bonds: Variant = fighter.get("bonds", [])
	var retained: Array = []
	if raw_bonds is Array:
		for bond_value in raw_bonds:
			if not bond_value is Dictionary or str(bond_value.get("partnerId", "")) != partner_id:
				retained.append(bond_value)
	fighter["bonds"] = retained


func _find_roster_fighter_index(roster: Array, fighter_id: String) -> int:
	for index in range(roster.size()):
		var fighter_value: Variant = roster[index]
		if fighter_value is Dictionary and str(fighter_value.get("id", "")) == fighter_id:
			return index
	return -1


func _find_unique_roster_fighter_index_by_name(roster: Array, fighter_name: String) -> int:
	var wanted := fighter_name.strip_edges().to_lower()
	if wanted.is_empty():
		return -1
	var match_index := -1
	for index in range(roster.size()):
		var fighter_value: Variant = roster[index]
		if not fighter_value is Dictionary:
			continue
		if str(fighter_value.get("name", "")).strip_edges().to_lower() != wanted:
			continue
		if match_index >= 0:
			return -1
		match_index = index
	return match_index


func _legacy_relationship_partner_name(history_value: Dictionary) -> String:
	var text := str(history_value.get("text", ""))
	var colon_index := text.find(": ")
	if colon_index < 0:
		return ""
	return text.substr(colon_index + 2).strip_edges().trim_suffix(".")


func _apply_bond_event_to_owner(owner: Dictionary, partner_id: String, event_id: String, effect: Dictionary, magnitude: int, event_day: int, event_role: String = "participant") -> Dictionary:
	_normalize_fighter_bonds(owner)
	var bonds: Array = owner.get("bonds", [])
	var bond_index := _find_bond_index(owner, partner_id)
	var dropped_partner_id := ""
	if bond_index < 0:
		if bonds.size() >= 8:
			dropped_partner_id = str(bonds[0].get("partnerId", ""))
			bonds.pop_front()
		var new_bond := _normalize_bond({"partnerId": partner_id, "lastDay": event_day, "events": 0}, partner_id)
		bonds.append(new_bond)
		bond_index = bonds.size() - 1
	else:
		bonds[bond_index] = _normalize_bond(bonds[bond_index], partner_id)
	var bond: Dictionary = bonds[bond_index]
	var before_affinity := int(bond.get("affinity", 0))
	var before_dimensions: Dictionary = {}
	for dimension in BOND_DIMENSIONS:
		before_dimensions[dimension] = int(bond.get(dimension, 50))
	bond["affinity"] = clampi(before_affinity + int(effect.get("affinity", 0)) * magnitude, -100, 100)
	for dimension in BOND_DIMENSIONS:
		bond[dimension] = clampi(int(before_dimensions[dimension]) + int(effect.get(dimension, 0)) * magnitude, 0, 100)
	bond["kind"] = "friend" if int(bond["affinity"]) >= 45 else "rival" if int(bond["affinity"]) <= -45 else "acquaintance"
	bond["lastDay"] = event_day
	bond["events"] = mini(99, int(bond.get("events", 0)) + 1)
	var applied: Dictionary = {"affinity": int(bond["affinity"]) - before_affinity}
	for dimension in BOND_DIMENSIONS:
		applied[dimension] = int(bond[dimension]) - int(before_dimensions[dimension])
	var history: Array = bond.get("history", [])
	history.append({
		"type": event_id,
		"day": event_day,
		"delta": clampi(int(applied["affinity"]), -100, 100),
		"role": event_role
	})
	while history.size() > 6:
		history.pop_front()
	bond["history"] = history
	bonds[bond_index] = bond
	owner["bonds"] = bonds
	return {"dropped": dropped_partner_id, "applied": applied}


func _append_relationship_career_event(owner: Dictionary, partner: Dictionary, event_id: String, event_role: String, applied: Dictionary, event_day: int) -> void:
	if event_id == "training_respect":
		# Weekly paired-training respect stays in the bond history; it must
		# not fill the personal relationship chronicle.
		return
	if event_id == "partner_death" and (bool(owner.get("fallen", false)) or bool(owner.get("executed", false)) or bool(owner.get("freed", false))):
		return
	var history_value: Variant = owner.get("careerHistory", [])
	var history: Array = history_value if history_value is Array else []
	var owner_name := str(owner.get("name", "A gladiator"))
	var partner_name := str(partner.get("name", "a companion"))
	var message := "%s: %s." % [event_id.replace("_", " ").capitalize(), partner_name]
	if event_id == "betrayal":
		if event_role == "perpetrator":
			message = "%s betrayed %s." % [owner_name, partner_name]
		elif event_role == "victim":
			message = "%s was betrayed by %s." % [owner_name, partner_name]
	var dimension_deltas: Dictionary = {}
	for dimension in ["affinity", "trust", "respect", "resentment", "admiration", "obligation"]:
		var delta := clampi(int(applied.get(dimension, 0)), -100, 100)
		if delta != 0:
			dimension_deltas[dimension] = delta
	history.append({
		"day": event_day,
		"type": "relationship",
		"text": message,
		"relationshipEventId": event_id,
		"partnerId": str(partner.get("id", "")),
		"partnerName": partner_name,
		"relationshipRole": event_role,
		"affinityDelta": clampi(int(applied.get("affinity", 0)), -100, 100),
		"dimensionDeltas": dimension_deltas
	})
	while history.size() > 120:
		history.pop_front()
	owner["careerHistory"] = history


func _apply_bond_event_to_roster(roster: Array, first_id: String, second_id: String, event_id: String, magnitude: int = 1, event_day_override: int = -1) -> Dictionary:
	var effect_value: Variant = BOND_EVENT_EFFECTS.get(event_id, {})
	if not effect_value is Dictionary or effect_value.is_empty():
		return {"ok": false, "reason": "unknown-event"}
	if first_id.is_empty() or second_id.is_empty() or first_id == second_id:
		return {"ok": false, "reason": "invalid-pair"}
	var first_index := _find_roster_fighter_index(roster, first_id)
	var second_index := _find_roster_fighter_index(roster, second_id)
	if first_index < 0 or second_index < 0:
		return {"ok": false, "reason": "fighter-not-found"}
	var first: Dictionary = roster[first_index]
	var second: Dictionary = roster[second_index]
	var event_day := maxi(1, event_day_override if event_day_override > 0 else int(state.get("day", 1)))
	var applied_magnitude := clampi(magnitude, 1, 3)
	var first_effect: Dictionary = effect_value
	var second_effect: Dictionary = effect_value
	var first_role := "participant"
	var second_role := "participant"
	var role_effects_value: Variant = BOND_EVENT_ROLE_EFFECTS.get(event_id, {})
	if role_effects_value is Dictionary:
		var perpetrator_effect: Variant = role_effects_value.get("perpetrator", {})
		var victim_effect: Variant = role_effects_value.get("victim", {})
		if perpetrator_effect is Dictionary and victim_effect is Dictionary and not perpetrator_effect.is_empty() and not victim_effect.is_empty():
			first_effect = perpetrator_effect
			second_effect = victim_effect
			first_role = "perpetrator"
			second_role = "victim"
	var first_result: Dictionary = _apply_bond_event_to_owner(first, second_id, event_id, first_effect, applied_magnitude, event_day, first_role)
	var second_result: Dictionary = _apply_bond_event_to_owner(second, first_id, event_id, second_effect, applied_magnitude, event_day, second_role)
	var dropped_first := str(first_result.get("dropped", ""))
	var dropped_second := str(second_result.get("dropped", ""))
	roster[first_index] = first
	roster[second_index] = second
	if not dropped_first.is_empty() and dropped_first != second_id:
		var dropped_index := _find_roster_fighter_index(roster, dropped_first)
		if dropped_index >= 0:
			var dropped_fighter: Dictionary = roster[dropped_index]
			_remove_bond_link(dropped_fighter, first_id)
			roster[dropped_index] = dropped_fighter
	if not dropped_second.is_empty() and dropped_second != first_id:
		var dropped_index := _find_roster_fighter_index(roster, dropped_second)
		if dropped_index >= 0:
			var dropped_fighter: Dictionary = roster[dropped_index]
			_remove_bond_link(dropped_fighter, second_id)
			roster[dropped_index] = dropped_fighter
	first = roster[first_index]
	second = roster[second_index]
	if _find_bond_index(first, second_id) < 0 or _find_bond_index(second, first_id) < 0:
		_remove_bond_link(first, second_id)
		_remove_bond_link(second, first_id)
		roster[first_index] = first
		roster[second_index] = second
		return {"ok": false, "reason": "bond-capacity"}
	var first_applied: Dictionary = first_result.get("applied", {})
	var second_applied: Dictionary = second_result.get("applied", {})
	_append_relationship_career_event(first, second, event_id, first_role, first_applied, event_day)
	_append_relationship_career_event(second, first, event_id, second_role, second_applied, event_day)
	roster[first_index] = first
	roster[second_index] = second
	return {
		"ok": true,
		"event": event_id,
		"magnitude": applied_magnitude,
		"affinityDelta": int(first_applied.get("affinity", 0)),
		"secondAffinityDelta": int(second_applied.get("affinity", 0)),
		"firstRole": first_role,
		"secondRole": second_role
	}


func apply_bond_event(first_id: String, second_id: String, event_id: String, magnitude: int = 1) -> Dictionary:
	var roster: Array = state.get("roster", [])
	var result := _apply_bond_event_to_roster(roster, first_id, second_id, event_id, magnitude)
	if bool(result.get("ok", false)):
		state["roster"] = roster
		_append_event("A relationship changed between %s and %s: %s." % [first_id, second_id, event_id.replace("_", " ")])
	return result


func get_fighter_relationships(fighter_id: String) -> Array[Dictionary]:
	var roster: Array = state.get("roster", [])
	var fighter_index := _find_roster_fighter_index(roster, fighter_id)
	var results: Array[Dictionary] = []
	if fighter_index < 0:
		return results
	var fighter: Dictionary = roster[fighter_index]
	_normalize_fighter_bonds(fighter)
	for bond_value in fighter.get("bonds", []):
		if not bond_value is Dictionary:
			continue
		var bond: Dictionary = _normalize_bond(bond_value)
		var partner_id := str(bond.get("partnerId", ""))
		var partner_index := _find_roster_fighter_index(roster, partner_id)
		var partner: Dictionary = roster[partner_index] if partner_index >= 0 else {}
		var active := not partner.is_empty() and not bool(partner.get("fallen", false)) and not bool(partner.get("freed", false)) and not bool(partner.get("executed", false)) and not bool(partner.get("retired", false))
		var score := int(bond.get("trust", 50)) + int(bond.get("respect", 50)) + int(bond.get("admiration", 50)) + int(bond.get("obligation", 0)) - int(bond.get("resentment", 0)) + roundi(absf(float(bond.get("affinity", 0))) * 0.15)
		results.append({
			"partnerId": partner_id,
			"partnerName": str(partner.get("name", "Unknown gladiator")),
			"partnerStatus": "ACTIVE" if active else "FALLEN" if bool(partner.get("fallen", false)) else "FREED" if bool(partner.get("freed", false)) else "EXECUTED" if bool(partner.get("executed", false)) else "FORMER / DEPARTED",
			"active": active,
			"score": score,
			"bond": bond
		})
	results.sort_custom(func(first: Dictionary, second: Dictionary) -> bool:
		return int(first.get("score", 0)) > int(second.get("score", 0))
	)
	return results


func get_fighter_relationship_history(fighter_id: String, partner_id: String = "", offset: int = 0, page_size: int = 8) -> Dictionary:
	var roster: Array = state.get("roster", [])
	var fighter_index := _find_roster_fighter_index(roster, fighter_id)
	if fighter_index < 0:
		return {"events": [], "total": 0, "offset": 0, "pageSize": clampi(page_size, 1, 20)}
	var fighter: Dictionary = roster[fighter_index]
	var raw_history: Variant = fighter.get("careerHistory", [])
	var events: Array[Dictionary] = []
	if raw_history is Array:
		for history_index in range(raw_history.size()):
			var history_value: Variant = raw_history[history_index]
			if not history_value is Dictionary or str(history_value.get("type", "")) != "relationship":
				continue
			var event_partner_id := str(history_value.get("partnerId", ""))
			var event_partner_name := str(history_value.get("partnerName", ""))
			var legacy := false
			if event_partner_id.is_empty():
				legacy = true
				var legacy_name := _legacy_relationship_partner_name(history_value)
				var legacy_index := _find_unique_roster_fighter_index_by_name(roster, legacy_name)
				if legacy_index >= 0:
					event_partner_id = str(roster[legacy_index].get("id", ""))
					event_partner_name = str(roster[legacy_index].get("name", legacy_name))
				elif not legacy_name.is_empty():
					event_partner_name = legacy_name
			if not partner_id.is_empty() and event_partner_id != partner_id:
				continue
			var partner_index := _find_roster_fighter_index(roster, event_partner_id)
			var partner: Dictionary = roster[partner_index] if partner_index >= 0 else {}
			if event_partner_name.is_empty():
				event_partner_name = str(partner.get("name", "Unknown companion"))
			events.append({
				"day": maxi(1, int(history_value.get("day", 1))),
				"eventId": str(history_value.get("relationshipEventId", "")),
				"role": str(history_value.get("relationshipRole", "participant")),
				"partnerId": event_partner_id,
				"partnerName": event_partner_name,
				"legacy": legacy,
				"text": str(history_value.get("text", "Relationship memory")),
				"affinityDelta": clampi(int(history_value.get("affinityDelta", history_value.get("delta", 0))), -100, 100),
				"order": history_index
			})
	events.sort_custom(func(first: Dictionary, second: Dictionary) -> bool:
		if int(first.get("day", 1)) == int(second.get("day", 1)):
			return int(first.get("order", 0)) > int(second.get("order", 0))
		return int(first.get("day", 1)) > int(second.get("day", 1))
	)
	var safe_page_size := clampi(page_size, 1, 20)
	var safe_offset := clampi(offset, 0, events.size())
	return {
		"events": events.slice(safe_offset, mini(events.size(), safe_offset + safe_page_size)),
		"total": events.size(),
		"offset": safe_offset,
		"pageSize": safe_page_size
	}


func get_bond_training_multiplier(fighter: Dictionary, roster: Array) -> float:
	if fighter.is_empty():
		return 1.0
	var active_by_id: Dictionary = {}
	for entry in roster:
		if entry is Dictionary and _is_active_relationship_fighter(entry):
			active_by_id[str(entry.get("id", ""))] = entry
	var fighter_id := str(fighter.get("id", ""))
	var cooperative := false
	var strained := false
	for bond_value in fighter.get("bonds", []):
		if not bond_value is Dictionary:
			continue
		var partner_id := str(bond_value.get("partnerId", ""))
		if partner_id.is_empty() or not active_by_id.has(partner_id):
			continue
		var partner: Dictionary = active_by_id[partner_id]
		var reciprocal_index := _find_bond_index(partner, fighter_id)
		if reciprocal_index < 0:
			continue
		var bond: Dictionary = _normalize_bond(bond_value, partner_id)
		var reciprocal: Dictionary = _normalize_bond(partner["bonds"][reciprocal_index], fighter_id)
		var trust := mini(int(bond.get("trust", 50)), int(reciprocal.get("trust", 50)))
		var respect := mini(int(bond.get("respect", 50)), int(reciprocal.get("respect", 50)))
		var resentment := maxi(int(bond.get("resentment", 0)), int(reciprocal.get("resentment", 0)))
		cooperative = cooperative or (trust >= 70 and respect >= 70 and resentment < 60)
		strained = strained or trust < 25 or resentment >= 75
	if cooperative and not strained:
		return 1.04
	if strained and not cooperative:
		return 0.96
	return 1.0


func get_bond_morale_adjustment(roster: Array) -> int:
	var active_roster: Array = []
	var active_by_id: Dictionary = {}
	for fighter_value in roster:
		if fighter_value is Dictionary and _is_active_relationship_fighter(fighter_value):
			active_roster.append(fighter_value)
			active_by_id[str(fighter_value.get("id", ""))] = fighter_value
	var counted_pairs: Dictionary = {}
	var supportive_pairs := 0
	var strained_pairs := 0
	for owner in active_roster:
		var owner_id := str(owner.get("id", ""))
		for bond_value in owner.get("bonds", []):
			if not bond_value is Dictionary:
				continue
			var partner_id := str(bond_value.get("partnerId", ""))
			if partner_id.is_empty() or partner_id == owner_id or not active_by_id.has(partner_id):
				continue
			var pair_key := "%s|%s" % [owner_id, partner_id] if owner_id < partner_id else "%s|%s" % [partner_id, owner_id]
			if counted_pairs.has(pair_key):
				continue
			counted_pairs[pair_key] = true
			var partner: Dictionary = active_by_id[partner_id]
			var reciprocal_index := _find_bond_index(partner, owner_id)
			if reciprocal_index < 0:
				continue
			var bond: Dictionary = _normalize_bond(bond_value, partner_id)
			var reciprocal: Dictionary = _normalize_bond(partner["bonds"][reciprocal_index], owner_id)
			var trust := mini(int(bond.get("trust", 50)), int(reciprocal.get("trust", 50)))
			var respect := mini(int(bond.get("respect", 50)), int(reciprocal.get("respect", 50)))
			var resentment := maxi(int(bond.get("resentment", 0)), int(reciprocal.get("resentment", 0)))
			if trust >= 70 and respect >= 65 and resentment < 50:
				supportive_pairs += 1
			elif trust < 30 or resentment >= 70:
				strained_pairs += 1
	if supportive_pairs >= 2 and supportive_pairs > strained_pairs:
		return 1
	if strained_pairs >= 2 and strained_pairs > supportive_pairs:
		return -1
	return 0


func _is_active_relationship_fighter(fighter: Dictionary) -> bool:
	return not bool(fighter.get("fallen", false)) and not bool(fighter.get("freed", false)) and not bool(fighter.get("executed", false)) and not bool(fighter.get("retired", false))


func _advance_paired_training_bonds(roster: Array, active_drills: Dictionary) -> void:
	if active_drills.is_empty():
		return
	var station_groups: Dictionary = {}
	var fighter_ids: Array = active_drills.keys()
	fighter_ids.sort()
	for fighter_id_value in fighter_ids:
		var fighter_id := str(fighter_id_value)
		var station_id := str(active_drills[fighter_id_value])
		if _find_roster_fighter_index(roster, fighter_id) < 0:
			continue
		var members: Array = station_groups.get(station_id, [])
		members.append(fighter_id)
		station_groups[station_id] = members
	var station_ids: Array = station_groups.keys()
	station_ids.sort()
	for station_id_value in station_ids:
		var members: Array = station_groups[str(station_id_value)]
		if members.size() < 2:
			continue
		for first_index in range(members.size()):
			for second_index in range(first_index + 1, members.size()):
				_apply_bond_event_to_roster(roster, str(members[first_index]), str(members[second_index]), "training_respect")



func _append_fighter_career_event(fighter: Dictionary, event_type: String, message: String, event_day_override: int = -1) -> void:
	var history: Array = fighter.get("careerHistory", [])
	var event_day := maxi(1, event_day_override if event_day_override > 0 else int(state.get("day", 1)))
	history.append({"day": event_day, "type": event_type, "text": message})
	while history.size() > 120:
		history.pop_front()
	fighter["careerHistory"] = history

func offer_adoption(fighter_id: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)):
			return {"ok": false, "reason": "ineligible"}
		var legacy: Dictionary = state.get("legacy", {})
		var family: Array = legacy.get("family", [])
		for existing in family:
			if str(existing.get("fighterId", "")) == fighter_id:
				return {"ok": false, "reason": "already-family"}
		var acceptance := clampf(float(fighter.get("loyalty", 50)) - floorf(float(fighter.get("fear", 0)) * 0.6), 0.0, 100.0)
		if acceptance < 55.0:
			return {"ok": false, "reason": "trust"}
		var relation := "formal" if bool(fighter.get("freed", false)) else "household"
		var day := int(state.get("day", 1))
		family.push_front({"fighterId": fighter_id, "name": str(fighter.get("name", "A gladiator")), "relation": relation, "day": day})
		while family.size() > 40:
			family.pop_back()
		legacy["family"] = family
		var history: Array = legacy.get("history", [])
		history.push_front({
			"day": day,
			"name": str(fighter.get("name", "A gladiator")),
			"title": "ADOPTIVE FAMILY",
			"text": "Formally adopted into the lanista's family." if relation == "formal" else "Welcomed as a household son."
		})
		while history.size() > 8:
			history.pop_back()
		legacy["history"] = history
		state["legacy"] = legacy
		fighter["adoptedFamily"] = {"relation": relation, "day": day}
		fighter["loyalty"] = mini(100, int(fighter.get("loyalty", 50)) + 3)
		_append_fighter_career_event(fighter, "adoption", "Formally adopted into the lanista's family after gaining freedom." if relation == "formal" else "Welcomed as an adoptive son of the household; legal status and arena career remain unchanged.")
		roster[index] = fighter
		state["roster"] = roster
		state["morale"] = mini(100, int(state.get("morale", 50)) + 2)
		_append_event("%s was welcomed into the household as %s." % [str(fighter.get("name", "A gladiator")), relation])
		return {"ok": true, "relation": relation, "fighterId": fighter_id}
	return {"ok": false, "reason": "fighter-not-found"}

func _champion_record_wins(fighter: Dictionary) -> int:
	var record := str(fighter.get("record", "0-0"))
	var wins_text := record.split("-", false, 1)[0] if record.contains("-") else record.split("–", false, 1)[0]
	return maxi(0, int(wins_text) if wins_text.is_valid_int() else 0)

func is_champion_candidate(fighter: Dictionary) -> bool:
	var retirement: Dictionary = fighter.get("retirement", {})
	return _champion_record_wins(fighter) >= 3 or int(fighter.get("level", 1)) >= 8 or int(retirement.get("influence", 0)) >= 65

func grant_champion_reward(fighter_id: String, reward_kind: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var rewards := {
		"purse": {"cost": 30, "value": 25, "title": "Personal purse", "text": "A private purse was placed in their keeping."},
		"laurel": {"cost": 60, "value": 0, "title": "Laureate", "text": "A laurel honour recognized their service and victories."},
		"retirement": {"cost": 100, "value": 100, "title": "Retirement fund", "text": "A protected retirement fund was set aside in their name."}
	}
	if not rewards.has(reward_kind):
		return {"ok": false, "reason": "unknown-reward"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)) or not is_champion_candidate(fighter):
			return {"ok": false, "reason": "not-champion"}
		var legacy_value: Variant = state.get("legacy", {})
		var legacy: Dictionary = legacy_value.duplicate(true) if legacy_value is Dictionary else {}
		var honors_value: Variant = legacy.get("honors", [])
		var honors: Array = honors_value.duplicate(true) if honors_value is Array else []
		for existing in honors:
			if str(existing.get("fighterId", "")) == fighter_id and str(existing.get("kind", "")) == reward_kind:
				return {"ok": false, "reason": "already-awarded"}
		var reward: Dictionary = rewards[reward_kind]
		var cost := int(reward.get("cost", 0))
		if int(state.get("denarii", 0)) < cost:
			return {"ok": false, "reason": "funds", "cost": cost}
		var reward_day := maxi(1, int(state.get("day", 1)))
		state["denarii"] = int(state.get("denarii", 0)) - cost
		honors.push_front({
			"fighterId": fighter_id,
			"name": str(fighter.get("name", "")),
			"kind": reward_kind,
			"day": reward_day,
			"value": int(reward.get("value", 0))
		})
		while honors.size() > 120:
			honors.pop_back()
		legacy["honors"] = honors
		match reward_kind:
			"purse":
				fighter["personalSavings"] = mini(10000, int(fighter.get("personalSavings", 0)) + int(reward.get("value", 0)))
			"laurel":
				fighter["honorTitle"] = "Laureate"
			"retirement":
				fighter["retirementFund"] = mini(10000, int(fighter.get("retirementFund", 0)) + int(reward.get("value", 0)))
		fighter["loyalty"] = mini(100, int(fighter.get("loyalty", 50)) + 2)
		_append_fighter_career_event(fighter, "honor", str(reward.get("text", "")))
		roster[index] = fighter
		var fair_reward_pairs := _record_same_day_fair_reward_pairs(roster, legacy, fighter_id, reward_kind, reward_day)
		state["legacy"] = legacy
		state["roster"] = roster
		_append_event("%s received %s." % [str(fighter.get("name", "A champion")), str(reward.get("title", reward_kind))])
		if fair_reward_pairs > 0:
			_append_event("Equal %s honours were recognised across %d existing champion bond%s." % [
				reward_kind.replace("_", " "),
				fair_reward_pairs,
				"" if fair_reward_pairs == 1 else "s"
			])
		return {"ok": true, "cost": cost, "reward": reward, "fairRewardPairs": fair_reward_pairs}
	return {"ok": false, "reason": "fighter-not-found"}


func _record_same_day_fair_reward_pairs(roster: Array, legacy: Dictionary, rewarded_fighter_id: String, reward_kind: String, reward_day: int) -> int:
	var recipient_index := _find_roster_fighter_index(roster, rewarded_fighter_id)
	if recipient_index < 0:
		return 0
	var recipient: Dictionary = roster[recipient_index]
	if not _is_active_relationship_fighter(recipient):
		return 0
	var honors_value: Variant = legacy.get("honors", [])
	var honors: Array = honors_value if honors_value is Array else []
	var shared_value: Variant = legacy.get("sharedHonors", [])
	var shared_honors: Array = shared_value.duplicate(true) if shared_value is Array else []
	var recorded_pair_days: Dictionary = {}
	for shared_entry in shared_honors:
		if not shared_entry is Dictionary:
			continue
		recorded_pair_days[str(shared_entry.get("key", ""))] = true
	var new_shared_pairs := 0
	for partner_value in roster:
		if not partner_value is Dictionary:
			continue
		var partner: Dictionary = partner_value
		var partner_id := str(partner.get("id", ""))
		if partner_id.is_empty() or partner_id == rewarded_fighter_id or not _is_active_relationship_fighter(partner):
			continue
		var matching_honor := false
		for honor in honors:
			if not honor is Dictionary:
				continue
			if str(honor.get("fighterId", "")) == partner_id and str(honor.get("kind", "")) == reward_kind and int(honor.get("day", -1)) == reward_day:
				matching_honor = true
				break
		if not matching_honor:
			continue
		if _find_bond_index(recipient, partner_id) < 0 or _find_bond_index(partner, rewarded_fighter_id) < 0:
			continue
		var pair_ids: Array[String] = [rewarded_fighter_id, partner_id]
		pair_ids.sort()
		# One fair-reward memory per pair per day prevents repeated relationship gains
		# from multiple different reward types during the same player session.
		var pair_day_key := "%s|%s|%d" % [pair_ids[0], pair_ids[1], reward_day]
		if recorded_pair_days.has(pair_day_key):
			continue
		var event_result: Dictionary = _apply_bond_event_to_roster(roster, rewarded_fighter_id, partner_id, "fair_reward")
		if not bool(event_result.get("ok", false)):
			continue
		shared_honors.push_front({
			"key": pair_day_key,
			"firstFighterId": pair_ids[0],
			"secondFighterId": pair_ids[1],
			"kind": reward_kind,
			"day": reward_day
		})
		recorded_pair_days[pair_day_key] = true
		new_shared_pairs += 1
		_append_event("A fair %s was recognised between %s and %s." % [
			reward_kind.replace("_", " "),
			str(recipient.get("name", rewarded_fighter_id)),
			str(partner.get("name", partner_id))
		])
	while shared_honors.size() > 120:
		shared_honors.pop_back()
	legacy["sharedHonors"] = shared_honors
	return new_shared_pairs
func pray_at_sanctuary(fighter_id: String, intention: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var buildings: Dictionary = state.get("ludusBuildings", {})
	if int(buildings.get("sanctuary", 0)) <= 0:
		return {"ok": false, "reason": "sanctuary-not-built"}
	if not intention in ["courage", "gratitude", "rest"]:
		return {"ok": false, "reason": "invalid-intention"}
	var roster: Array = state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)):
			return {"ok": false, "reason": "fighter-ineligible"}
		var day := maxi(1, int(state.get("day", 1)))
		var last_prayer_day := int(fighter.get("sanctuaryLastPrayerDay", -1000))
		if day - last_prayer_day < 7:
			return {"ok": false, "reason": "prayer-cooldown", "daysRemaining": 7 - (day - last_prayer_day)}
		if intention == "rest":
			var training_value: Variant = state.get("trainingAssignments", {})
			var training: Dictionary = training_value if training_value is Dictionary else {}
			if not training.has(fighter_id):
				return {"ok": false, "reason": "no-training-assignment"}
			var assignment: Dictionary = training[fighter_id].duplicate(true)
			assignment["fatigue"] = maxi(0, int(assignment.get("fatigue", 0)) - 1)
			training[fighter_id] = assignment
			state["trainingAssignments"] = training
		match intention:
			"courage":
				fighter["fear"] = maxi(0, int(fighter.get("fear", 0)) - 2)
			"gratitude":
				fighter["loyalty"] = mini(100, int(fighter.get("loyalty", 50)) + 2)
			"rest":
				pass
		fighter["sanctuaryLastPrayerDay"] = day
		var intention_text := {
			"courage": "prayed for courage and steadiness",
			"gratitude": "offered thanks for the household's protection",
			"rest": "sought calm and respite from training"
		}
		_append_fighter_career_event(fighter, "prayer", "At the sanctuary, %s." % str(intention_text.get(intention, "prayed quietly")))
		roster[index] = fighter
		state["roster"] = roster
		state["morale"] = mini(100, int(state.get("morale", 50)) + 1)
		var visits: Array = state.get("sanctuaryVisits", [])
		visits.push_front({"fighterId": fighter_id, "name": str(fighter.get("name", "A gladiator")), "intention": intention, "day": day})
		while visits.size() > 80:
			visits.pop_back()
		state["sanctuaryVisits"] = visits
		_append_event("%s visited the sanctuary and %s." % [str(fighter.get("name", "A gladiator")), str(intention_text.get(intention, "prayed quietly"))])
		return {"ok": true, "intention": intention, "day": day}
	return {"ok": false, "reason": "fighter-not-found"}


func remember_at_sanctuary(fighter_id: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var buildings: Dictionary = state.get("ludusBuildings", {})
	if int(buildings.get("sanctuary", 0)) <= 0:
		return {"ok": false, "reason": "sanctuary-not-built"}
	for fighter in state.get("roster", []):
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if not bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)):
			return {"ok": false, "reason": "not-fallen"}
		var remembrances: Array = state.get("sanctuaryRemembrances", [])
		for existing in remembrances:
			if str(existing.get("fighterId", "")) == fighter_id:
				return {"ok": false, "reason": "already-remembered"}
		var day := maxi(1, int(state.get("day", 1)))
		var entry := {
			"fighterId": fighter_id,
			"name": str(fighter.get("name", "A fallen gladiator")),
			"school": database_school_name(str(fighter.get("classId", ""))),
			"record": str(fighter.get("record", "0–0")),
			"day": day,
			"inscription": "%s. %s in the arena; remembered by the house." % [str(fighter.get("name", "A fallen gladiator")), str(fighter.get("record", "0–0"))]
		}
		remembrances.push_front(entry)
		while remembrances.size() > 80:
			remembrances.pop_back()
		state["sanctuaryRemembrances"] = remembrances
		_append_fighter_career_event(fighter, "remembrance", "The household gathered at the sanctuary to remember this fallen gladiator.")
		state["morale"] = mini(100, int(state.get("morale", 50)) + 1)
		_append_event("%s was remembered in the sanctuary." % str(fighter.get("name", "A fallen gladiator")))
		return {"ok": true, "entry": entry}
	return {"ok": false, "reason": "fighter-not-found"}


func build_champion_hall() -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var legacy: Dictionary = state.get("legacy", {})
	var hall: Dictionary = legacy.get("hall", {})
	if bool(hall.get("built", false)):
		return {"ok": false, "reason": "already-built"}
	if int(state.get("renown", 0)) < 100 or int(state.get("denarii", 0)) < 300:
		return {"ok": false, "reason": "requirements", "renown": 100, "cost": 300}
	state["denarii"] = int(state.get("denarii", 0)) - 300
	hall["built"] = true
	hall["builtDay"] = int(state.get("day", 1))
	if not hall.has("monuments") or not hall["monuments"] is Array:
		hall["monuments"] = []
	legacy["hall"] = hall
	state["legacy"] = legacy
	var raw_buildings: Variant = state.get("ludusBuildings", {})
	var buildings: Dictionary = raw_buildings.duplicate(true) if raw_buildings is Dictionary else {}
	buildings["hallOfChampions"] = 1
	state["ludusBuildings"] = buildings
	state["morale"] = mini(100, int(state.get("morale", 50)) + 2)
	_append_event("The Hall of Champions was founded. Its pedestals await the house's earned names.")
	return {"ok": true, "builtDay": int(hall["builtDay"])}

func commission_champion_monument(fighter_id: String, kind: String) -> Dictionary:
	if _has_active_run():
		return {"ok": false, "reason": "arena-active"}
	var costs := {"plaque": 45, "bust": 110, "statue": 240}
	if not costs.has(kind):
		return {"ok": false, "reason": "invalid-monument"}
	var legacy: Dictionary = state.get("legacy", {})
	var hall: Dictionary = legacy.get("hall", {})
	if not bool(hall.get("built", false)):
		return {"ok": false, "reason": "hall-not-built"}
	var roster: Array = state.get("roster", [])
	for fighter in roster:
		if str(fighter.get("id", "")) != fighter_id:
			continue
		if not is_champion_candidate(fighter):
			return {"ok": false, "reason": "not-champion"}
		var monuments: Array = hall.get("monuments", [])
		for existing in monuments:
			if str(existing.get("fighterId", "")) == fighter_id:
				return {"ok": false, "reason": "already-commemorated"}
		var cost := int(costs[kind])
		if int(state.get("denarii", 0)) < cost:
			return {"ok": false, "reason": "funds", "cost": cost}
		state["denarii"] = int(state.get("denarii", 0)) - cost
		var fate := "fallen" if bool(fighter.get("fallen", false)) else "freed" if bool(fighter.get("freed", false)) else "retired" if bool(fighter.get("retired", false)) else "living"
		var school_name_value := str(database_school_name(str(fighter.get("classId", ""))))
		var record := str(fighter.get("record", "0-0"))
		var title := str(fighter.get("honorTitle", ""))
		var inscription := str(fighter.get("name", "Unknown")) + ", " + (title + ". " if not title.is_empty() else school_name_value + ". ") + record + " in the arena."
		monuments.append({"fighterId": fighter_id, "name": str(fighter.get("name", "")), "school": school_name_value, "record": record, "kind": kind, "inscription": inscription, "fate": fate, "day": int(state.get("day", 1))})
		while monuments.size() > 80:
			monuments.pop_front()
		hall["monuments"] = monuments
		legacy["hall"] = hall
		state["legacy"] = legacy
		_append_fighter_career_event(fighter, "memorial", "A " + kind + " was commissioned in the Hall of Champions.")
		_append_event("A %s was commissioned for %s in the Hall of Champions." % [kind, str(fighter.get("name", "a champion"))])
		return {"ok": true, "cost": cost, "inscription": inscription}
	return {"ok": false, "reason": "fighter-not-found"}

func database_school_name(class_id: String) -> String:
	var names := {
		"murmillo": "Murmillo", "secutor": "Secutor", "thraex": "Thraex",
		"hoplomachus": "Hoplomachus", "provocator": "Provocator", "retiarius": "Retiarius",
		"dimachaerus": "Dimachaerus", "bestiarius": "Bestiarius", "laquearius": "Laquearius",
		"scissor": "Scissor", "samurai": "Samurai", "norse_raider": "Norse Raider",
		"sagittarius": "Sagittarius", "ballistarius": "Ballistarius", "pugilist": "Pugilist", "spartan": "Spartan"
	}
	return str(names.get(class_id, "Unknown school"))

func _append_event(message: String) -> void:
	var events: Array = state.get("eventLog", [])
	events.append(message)
	while events.size() > 120:
		events.pop_front()
	state["eventLog"] = events
