extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")

var _owned_campaign_stores: Array[Node] = []

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail(failures, "Relationship test could not load the game database.")
		return

	_test_legacy_normalization(database, failures)
	_test_event_reciprocity_and_bounds(database, failures)
	_test_betrayal_roles_and_chronicle(database, failures)
	_test_applied_delta_provenance(database, failures)
	_test_legacy_relationship_chronicle(database, failures)
	_test_partner_death_provenance(database, failures)
	_test_eight_bond_cap(database, failures)
	_test_weekly_training_source(database, failures)
	_test_training_respect_retention(database, failures)
	_test_weekly_xp_effect(database, failures)
	_test_training_and_morale_effects(database, failures)
	_test_persistence(database, failures)
	_test_arena_bond_coordination(database, failures)
	_test_medicus_care_companion(database, failures)
	_test_fair_reward_champion_awards(database, failures)

	for campaign_store in _owned_campaign_stores:
		campaign_store.queue_free()
	_owned_campaign_stores.clear()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("NATIVE RELATIONSHIPS PASSED: legacy migration, reciprocal bounded events, survivor-safe partner-death provenance, eight-bond cap, real shared-drill events, weekly training and morale effects, fractional XP, save/load, continuous combat coordination and rescue, training-respect bond-only retention.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)


func _test_legacy_normalization(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	var legacy_state: Dictionary = campaign.state.duplicate(true)
	var roster: Array = legacy_state.get("roster", [])
	var varro: Dictionary = roster[0]
	varro["loyalty"] = 43
	varro["fear"] = 12
	varro["bonds"] = [
		{
			"partnerId": "glad-dama",
			"affinity": -54,
			"kind": "rival",
			"lastDay": 17,
			"events": 8,
			"history": [
				{"type": "drill_conflict", "day": 8, "delta": -8},
				"malformed event"
			]
		},
		{"partnerId": "glad-varro", "affinity": 90},
		{"partnerId": "glad-dama", "affinity": 70}
	]
	varro.erase("careerHistory")
	roster[0] = varro
	legacy_state["roster"] = roster
	var normalized: Dictionary = campaign.call("_normalize_native_state", legacy_state)
	var normalized_varro: Dictionary = normalized["roster"][0]
	var bonds: Array = normalized_varro.get("bonds", [])
	if bonds.size() != 1:
		failures.append("Legacy bond normalization did not remove self-links, duplicate partners and malformed entries.")
	else:
		var bond: Dictionary = bonds[0]
		if str(bond.get("partnerId", "")) != "glad-dama" or str(bond.get("kind", "")) != "rival" or int(bond.get("affinity", 0)) != -54:
			failures.append("Legacy bond normalization changed partner identity, classification or affinity.")
		if int(bond.get("trust", -1)) < 35 or int(bond.get("trust", -1)) > 36 or int(bond.get("respect", -1)) < 33 or int(bond.get("respect", -1)) > 35:
			failures.append("Missing legacy dimensions were not migrated to sensible affinity-derived defaults.")
		if bond.get("history", []).size() != 1 or int(bond.get("events", 0)) != 8 or int(bond.get("lastDay", 0)) != 17:
			failures.append("Legacy event counts/day/recent history did not survive safe migration.")
	if not normalized_varro.get("careerHistory", []) is Array:
		failures.append("Legacy fighter normalization did not add a safe career-history array.")
	if int(normalized_varro.get("loyalty", 0)) != 43 or int(normalized_varro.get("fear", 0)) != 12:
		failures.append("Bond migration incorrectly rewrote household loyalty or fear.")


func _test_event_reciprocity_and_bounds(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	var varro_before: Dictionary = campaign.state["roster"][0]
	var loyalty_before := int(varro_before.get("loyalty", 0))
	var fear_before := int(varro_before.get("fear", 0))
	var result: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "arena_rescue")
	if not bool(result.get("ok", false)):
		failures.append("A reciprocal arena-rescue bond event was rejected.")
	var varro_bond := _bond_for(campaign.state["roster"][0], "glad-dama")
	var dama_bond := _bond_for(campaign.state["roster"][1], "glad-varro")
	if varro_bond.is_empty() or dama_bond.is_empty():
		failures.append("Bond event did not create both reciprocal partner records.")
	else:
		if int(varro_bond.get("trust", 0)) != 59 or int(dama_bond.get("trust", 0)) != 59 or int(varro_bond.get("affinity", 0)) != 12:
			failures.append("Arena rescue did not apply the documented trust/affinity dimensions symmetrically.")
		if varro_bond.get("history", []).size() != 1 or str(varro_bond.get("history", [])[0].get("type", "")) != "arena_rescue":
			failures.append("Reciprocal event provenance was not recorded.")
	var clamped: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "betrayal", 99)
	if not bool(clamped.get("ok", false)) or int(clamped.get("magnitude", 0)) != 3 or int(clamped.get("affinityDelta", 0)) != -24 or int(clamped.get("secondAffinityDelta", 0)) != -54:
		failures.append("Event magnitude or asymmetric betrayal deltas did not respect the documented three-step cap.")
	for _event_index in range(110):
		campaign.apply_bond_event("glad-varro", "glad-dama", "betrayal")
	var final_bond := _bond_for(campaign.state["roster"][0], "glad-dama")
	if int(final_bond.get("affinity", 0)) != -100 or int(final_bond.get("events", 0)) != 99:
		failures.append("Long-run relationship simulation exceeded affinity or event-count bounds.")
	if final_bond.get("history", []).size() != 6:
		failures.append("Bond provenance was not bounded to the six most recent events.")
	for dimension in ["trust", "respect", "resentment", "admiration", "obligation"]:
		if int(final_bond.get(dimension, -1)) < 0 or int(final_bond.get(dimension, 101)) > 100:
			failures.append("Relationship dimension %s escaped its 0..100 bound." % dimension)
	if int(campaign.state["roster"][0].get("loyalty", 0)) != loyalty_before or int(campaign.state["roster"][0].get("fear", 0)) != fear_before:
		failures.append("Individual bond events changed the fighter's household loyalty or fear.")
	var invalid: Dictionary = campaign.apply_bond_event("glad-varro", "glad-varro", "shared_victory")
	var unknown: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "not-a-real-event")
	if bool(invalid.get("ok", false)) or bool(unknown.get("ok", false)):
		failures.append("Invalid self-pairs or unknown relationship events were accepted.")


func _test_betrayal_roles_and_chronicle(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	var betrayal_result: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "betrayal", 1)
	if not bool(betrayal_result.get("ok", false)):
		failures.append("A role-aware betrayal event was rejected.")
		return
	if str(betrayal_result.get("firstRole", "")) != "perpetrator" or str(betrayal_result.get("secondRole", "")) != "victim":
		failures.append("Betrayal did not preserve perpetrator/victim roles.")
	var perpetrator_bond := _bond_for(campaign.state["roster"][0], "glad-dama")
	var victim_bond := _bond_for(campaign.state["roster"][1], "glad-varro")
	if int(perpetrator_bond.get("affinity", 0)) != -8 or int(victim_bond.get("affinity", 0)) != -18:
		failures.append("Betrayal affinity deltas were not asymmetric by role.")
	if int(perpetrator_bond.get("trust", 0)) != 46 or int(victim_bond.get("trust", 0)) != 30:
		failures.append("Betrayal trust loss did not distinguish perpetrator from victim.")
	if str(perpetrator_bond.get("history", [])[0].get("role", "")) != "perpetrator" or str(victim_bond.get("history", [])[0].get("role", "")) != "victim":
		failures.append("Reciprocal bond history omitted the event role.")
	var victim_history: Dictionary = campaign.get_fighter_relationship_history("glad-dama", "glad-varro", 0, 1)
	var victim_events: Array = victim_history.get("events", [])
	if victim_events.size() != 1 or str(victim_events[0].get("role", "")) != "victim" or not str(victim_events[0].get("text", "")).contains("was betrayed by"):
		failures.append("The victim's personal chronicle did not record who betrayed them.")

	for _event_index in range(10):
		var repeated: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "shared_victory")
		if not bool(repeated.get("ok", false)):
			failures.append("A shared event could not extend the personal relationship chronicle.")
			break
	var newest_page: Dictionary = campaign.get_fighter_relationship_history("glad-varro", "", 0, 8)
	var older_page: Dictionary = campaign.get_fighter_relationship_history("glad-varro", "", 8, 8)
	if int(newest_page.get("total", 0)) != 11 or newest_page.get("events", []).size() != 8 or older_page.get("events", []).size() != 3:
		failures.append("The personal relationship chronicle did not page through all bounded career events.")
	else:
		var oldest_page_event: Dictionary = older_page["events"][2]
		if str(oldest_page_event.get("eventId", "")) != "betrayal" or str(oldest_page_event.get("role", "")) != "perpetrator":
			failures.append("Chronicle pagination lost the original perpetrator-side betrayal memory.")

	var save_path := "user://relationship_roles_chronicle_native_test.json"
	var backup_path := "user://relationship_roles_chronicle_native_test.backup.json"
	campaign.save_path = save_path
	campaign.backup_path = backup_path
	if not campaign.save_campaign():
		failures.append("Role-aware relationship history did not save: %s" % campaign.last_error)
	else:
		var reloaded = _make_campaign_store()
		reloaded.save_path = save_path
		reloaded.backup_path = backup_path
		if not reloaded.load_campaign():
			failures.append("Role-aware relationship history did not reload.")
		else:
			var restored_page: Dictionary = reloaded.get_fighter_relationship_history("glad-varro", "glad-dama", 10, 1)
			var restored_events: Array = restored_page.get("events", [])
			if restored_events.size() != 1 or str(restored_events[0].get("role", "")) != "perpetrator" or str(restored_events[0].get("eventId", "")) != "betrayal":
				failures.append("Perpetrator role/provenance did not survive save/load.")
	for path in [save_path, backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func _test_applied_delta_provenance(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	for _event_index in range(5):
		campaign.apply_bond_event("glad-varro", "glad-dama", "betrayal")
	var clamped: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "betrayal", 3)
	if not bool(clamped.get("ok", false)):
		failures.append("The clamped betrayal event was rejected.")
		return
	var victim_bond := _bond_for(campaign.state["roster"][1], "glad-varro")
	var recent_history: Array = victim_bond.get("history", [])
	if recent_history.is_empty() or int(recent_history[recent_history.size() - 1].get("delta", 0)) != -10:
		failures.append("Compact bond history stored the theoretical betrayal delta instead of the applied clamp.")
	var victim_chronicle: Dictionary = campaign.get_fighter_relationship_history("glad-dama", "glad-varro", 0, 1)
	var chronicle_events: Array = victim_chronicle.get("events", [])
	if chronicle_events.is_empty() or int(chronicle_events[0].get("affinityDelta", 0)) != -10:
		failures.append("Career provenance stored the theoretical betrayal delta instead of the applied clamp.")
	if int(clamped.get("secondAffinityDelta", 0)) != -10:
		failures.append("The betrayal result did not report the applied affinity delta.")


func _test_legacy_relationship_chronicle(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	var roster: Array = campaign.state.get("roster", [])
	var varro: Dictionary = roster[0]
	var career_value: Variant = varro.get("careerHistory", [])
	var career: Array = career_value if career_value is Array else []
	career.append({"day": 2, "type": "relationship", "text": "Arena Rescue: Dama of Antioch."})
	career.append({"day": 3, "type": "relationship", "text": "Arena Rescue: A departed friend."})
	varro["careerHistory"] = career
	roster[0] = varro
	campaign.state["roster"] = roster
	var page: Dictionary = campaign.get_fighter_relationship_history("glad-varro", "", 0, 10)
	var resolved := false
	var unresolved := false
	for event in page.get("events", []):
		var text := str(event.get("text", ""))
		if text.contains("Dama of Antioch"):
			resolved = str(event.get("partnerId", "")) == "glad-dama" and bool(event.get("legacy", false))
		if text.contains("A departed friend"):
			unresolved = bool(event.get("legacy", false)) and str(event.get("partnerName", "")) == "A departed friend"
	if not resolved:
		failures.append("Legacy career entries did not resolve a partner name back to the roster.")
	if not unresolved:
		failures.append("Unknown legacy career entries were not marked as legacy provenance.")
	var duplicate = database.make_fighter("retiarius", "Dama of Antioch", "glad-dama-duplicate", 2)
	roster = campaign.state.get("roster", [])
	roster.append(duplicate)
	campaign.state["roster"] = roster
	var ambiguous_page: Dictionary = campaign.get_fighter_relationship_history("glad-varro", "", 0, 10)
	var ambiguous := false
	for event in ambiguous_page.get("events", []):
		if str(event.get("text", "")).contains("Dama of Antioch"):
			ambiguous = bool(event.get("legacy", false)) and str(event.get("partnerId", "")).is_empty() and str(event.get("partnerName", "")) == "Dama of Antioch"
	if not ambiguous:
		failures.append("An ambiguous legacy partner name was assigned to a fighter instead of staying unresolved.")


func _test_partner_death_provenance(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	var first_bond: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "training_respect")
	var inactive_bond: Dictionary = campaign.apply_bond_event("glad-varro", "glad-cassian", "training_respect")
	if not bool(first_bond.get("ok", false)) or not bool(inactive_bond.get("ok", false)):
		failures.append("Could not create the reciprocal bonds for the partner-death scenario.")
		return

	var roster: Array = campaign.state.get("roster", [])
	var cassian_index := -1
	for index in range(roster.size()):
		if str(roster[index].get("id", "")) == "glad-cassian":
			cassian_index = index
			break
	if cassian_index < 0:
		failures.append("The partner-death scenario could not find its inactive bonded companion.")
		return

	var cassian: Dictionary = roster[cassian_index]
	cassian["freed"] = true
	roster[cassian_index] = cassian
	var one_sided := database.make_fighter("murmillo", "One-sided Partner", "glad-one-sided", 1)
	roster.append(one_sided)
	var varro: Dictionary = roster[0]
	var varro_bonds: Array = varro.get("bonds", [])
	varro_bonds.append({
		"partnerId": "glad-one-sided",
		"affinity": 20,
		"kind": "acquaintance",
		"events": 1,
		"history": []
	})
	varro["bonds"] = varro_bonds
	roster[0] = varro
	campaign.state["roster"] = roster

	var varro_bond_before := _bond_for(varro, "glad-dama").duplicate(true)
	var dama_bond_before: Dictionary = _bond_for(roster[1], "glad-varro").duplicate(true)
	var morale_before := int(campaign.state.get("morale", 50))
	var renown_before := int(campaign.state.get("renown", 0))
	var fallen_result: Dictionary = campaign.apply_fighter_combat_progress("glad-varro", {
		"hp": 0,
		"tacticalExperience": 7,
		"injuryEvents": []
	})
	if not bool(fallen_result.get("ok", false)) or not bool(fallen_result.get("newlyFallen", false)):
		failures.append("A newly fallen gladiator did not enter the campaign's one-time fallen transition.")
		return
	var recorded_partners: Array = fallen_result.get("partnerIds", [])
	if recorded_partners.size() != 1 or str(recorded_partners[0]) != "glad-dama":
		failures.append("Partner-death provenance included an inactive or non-reciprocal companion.")
	var updated_roster: Array = campaign.state.get("roster", [])
	var fallen_varro: Dictionary = updated_roster[0]
	var surviving_dama: Dictionary = updated_roster[1]
	var freed_cassian: Dictionary = updated_roster[cassian_index]
	var varro_dama_bond := _bond_for(fallen_varro, "glad-dama")
	var dama_varro_bond := _bond_for(surviving_dama, "glad-varro")
	if not bool(fallen_varro.get("fallen", false)) or int(fallen_varro.get("hp", 1)) != 0:
		failures.append("The fallen fighter's campaign state was not committed with the relationship memory.")
	if _bond_history_count(varro_dama_bond, "partner_death") != 1 or _bond_history_count(dama_varro_bond, "partner_death") != 1:
		failures.append("The real partner-death event was not recorded exactly once on both reciprocal bond histories.")
	var fallen_chronicle: Dictionary = campaign.get_fighter_relationship_history("glad-varro", "", 0, 20)
	var survivor_chronicle: Dictionary = campaign.get_fighter_relationship_history("glad-dama", "", 0, 20)
	if _relationship_event_count(fallen_chronicle, "partner_death") != 0:
		failures.append("The fallen fighter's personal chronicle recorded the survivor's partner-death loss.")
	if _relationship_event_count(survivor_chronicle, "partner_death") != 1:
		failures.append("The survivor's personal chronicle did not record the partner-death loss exactly once.")
	if int(varro_dama_bond.get("respect", 0)) != int(varro_bond_before.get("respect", 0)) + 3 or int(dama_varro_bond.get("respect", 0)) != int(dama_bond_before.get("respect", 0)) + 3:
		failures.append("The partner-death event did not apply its bounded respect effect reciprocally.")
	if _bond_history_count(_bond_for(freed_cassian, "glad-varro"), "partner_death") != 0 or _bond_history_count(_bond_for(fallen_varro, "glad-cassian"), "partner_death") != 0:
		failures.append("A freed companion received a fabricated partner-death memory.")
	var one_sided_fighter: Dictionary = updated_roster[updated_roster.size() - 1]
	if _bond_history_count(_bond_for(fallen_varro, "glad-one-sided"), "partner_death") != 0 or not _bond_for(one_sided_fighter, "glad-varro").is_empty():
		failures.append("A one-sided relationship was converted into a reciprocal death memory.")
	if int(campaign.state.get("morale", 0)) != maxi(0, morale_before - 18) or int(campaign.state.get("renown", 0)) != maxi(0, renown_before - 5):
		failures.append("The existing fallen-fighter morale or renown consequence changed unexpectedly.")

	var repeated_result: Dictionary = campaign.apply_fighter_combat_progress("glad-varro", {
		"hp": 0,
		"tacticalExperience": 7,
		"injuryEvents": []
	})
	if bool(repeated_result.get("newlyFallen", true)) or not repeated_result.get("partnerIds", []).is_empty():
		failures.append("A repeated fallen-state update emitted a second partner-death event.")
	if _bond_history_count(_bond_for(campaign.state["roster"][1], "glad-varro"), "partner_death") != 1:
		failures.append("The partner-death memory was added more than once.")

	var save_path := "user://partner_death_relationship_native_test.json"
	var backup_path := "user://partner_death_relationship_native_test.backup.json"
	campaign.save_path = save_path
	campaign.backup_path = backup_path
	if not campaign.save_campaign():
		failures.append("Partner-death relationship provenance did not save: %s" % campaign.last_error)
	else:
		var reloaded = _make_campaign_store()
		reloaded.save_path = save_path
		reloaded.backup_path = backup_path
		if not reloaded.load_campaign():
			failures.append("Partner-death relationship provenance did not reload.")
		elif _bond_history_count(_bond_for(reloaded.state["roster"][1], "glad-varro"), "partner_death") != 1:
			failures.append("The surviving companion's partner-death memory did not survive save/load.")
	for path in [save_path, backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func _test_eight_bond_cap(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	var roster: Array = campaign.state.get("roster", [])
	var partner_ids: Array[String] = ["glad-dama", "glad-cassian"]
	for index in range(7):
		var fighter_id := "cap-partner-%d" % index
		var extra: Dictionary = database.make_fighter("murmillo", "Cap Partner %d" % index, fighter_id, 1)
		roster.append(extra)
		partner_ids.append(fighter_id)
	campaign.state["roster"] = roster
	for partner_id in partner_ids:
		var applied: Dictionary = campaign.apply_bond_event("glad-varro", partner_id, "training_respect")
		if not bool(applied.get("ok", false)):
			failures.append("The bounded relationship ledger rejected a new partner before reaching its eight-slot cap.")
			break
	var first: Dictionary = campaign.state["roster"][0]
	var first_bonds: Array = first.get("bonds", [])
	if first_bonds.size() != 8:
		failures.append("A gladiator retained more than eight active bond records.")
	if not _bond_for(campaign.state["roster"][1], "glad-varro").is_empty():
		failures.append("Evicting the oldest bond left an orphaned one-sided link on the former partner.")
	for bond in first_bonds:
		var partner_id := str(bond.get("partnerId", ""))
		var partner_index := -1
		for index in range(campaign.state["roster"].size()):
			if str(campaign.state["roster"][index].get("id", "")) == partner_id:
				partner_index = index
				break
		if partner_index < 0 or _bond_for(campaign.state["roster"][partner_index], "glad-varro").is_empty():
			failures.append("Eight-slot eviction left a non-reciprocal surviving relationship.")
			break


func _test_weekly_training_source(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	campaign.state["ludusBuildings"]["palusLine"] = 1
	var varro_assignment: Dictionary = campaign.assign_training_station("glad-varro", "palusLine")
	var dama_assignment: Dictionary = campaign.assign_training_station("glad-dama", "palusLine")
	if not bool(varro_assignment.get("ok", false)) or not bool(dama_assignment.get("ok", false)):
		failures.append("Two gladiators could not share the commissioned Palus station.")
		return
	campaign.advance_week(database)
	var first_bond := _bond_for(campaign.state["roster"][0], "glad-dama")
	var reciprocal := _bond_for(campaign.state["roster"][1], "glad-varro")
	if int(first_bond.get("events", 0)) != 1 or int(reciprocal.get("events", 0)) != 1:
		failures.append("A real shared Palus session did not create exactly one reciprocal training-respect event.")
	var dama: Dictionary = campaign.state["roster"][1]
	dama["injured"] = 14
	dama["hp"] = 1
	campaign.state["roster"][1] = dama
	campaign.advance_week(database)
	first_bond = _bond_for(campaign.state["roster"][0], "glad-dama")
	if int(first_bond.get("events", 0)) != 1:
		failures.append("A shared-training bond event was created while one partner could not train due to injury.")


func _test_training_respect_retention(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	# A unique career milestone exists before the shared training week.
	var betrayal: Dictionary = campaign.apply_bond_event("glad-varro", "glad-dama", "betrayal", 1)
	if not bool(betrayal.get("ok", false)):
		failures.append("A betrayal milestone could not be created for the retention test.")
		return
	var betrayal_count := 0
	for fighter in campaign.state["roster"]:
		for entry in fighter.get("careerHistory", []):
			if str(entry.get("relationshipEventId", "")) == "betrayal":
				betrayal_count += 1
	if betrayal_count == 0:
		failures.append("The unique betrayal milestone was not recorded in the personal career history.")
		return
	# Two fighters share the Palus station for one week.
	campaign.state["ludusBuildings"]["palusLine"] = 1
	var varro_assignment: Dictionary = campaign.assign_training_station("glad-varro", "palusLine")
	var dama_assignment: Dictionary = campaign.assign_training_station("glad-dama", "palusLine")
	if not bool(varro_assignment.get("ok", false)) or not bool(dama_assignment.get("ok", false)):
		failures.append("Two gladiators could not share the commissioned Palus station for the retention test.")
		return
	campaign.advance_week(database)
	# The weekly training respect stays in the bond history.
	var varro_bond: Dictionary = _bond_for(campaign.state["roster"][0], "glad-dama")
	if not _bond_history_has(varro_bond, "training_respect"):
		failures.append("The weekly training respect was not retained in the bond history.")
	# The personal career history gained no training_respect entries.
	var leaked_training_respect := false
	for fighter in campaign.state["roster"]:
		for entry in fighter.get("careerHistory", []):
			if str(entry.get("relationshipEventId", "")) == "training_respect":
				leaked_training_respect = true
	if leaked_training_respect:
		failures.append("The weekly training respect filled the personal career history.")
	# The unique betrayal milestone was not displaced.
	var betrayal_after := 0
	for fighter in campaign.state["roster"]:
		for entry in fighter.get("careerHistory", []):
			if str(entry.get("relationshipEventId", "")) == "betrayal":
				betrayal_after += 1
	if betrayal_after != betrayal_count:
		failures.append("The weekly training displaced the unique betrayal milestone.")
	# Legacy ledgers: only the explicit training_respect row is cleaned;
	# the implicit text row, shared_victory, arena_rescue, betrayal and a
	# non-relationship row all survive.
	var legacy_state: Dictionary = campaign.state.duplicate(true)
	var varro_fighter: Dictionary = legacy_state["roster"][0]
	var career: Array = varro_fighter.get("careerHistory", [])
	career.append({"day": 99, "type": "relationship", "text": "Training Respect: Explicit.", "relationshipEventId": "training_respect"})
	career.append({"day": 98, "type": "relationship", "text": "Training Respect: Implicit."})
	career.append({"day": 97, "type": "relationship", "text": "Shared Victory: Dama of Antioch.", "relationshipEventId": "shared_victory"})
	career.append({"day": 96, "type": "relationship", "text": "Arena Rescue: Dama of Antioch.", "relationshipEventId": "arena_rescue"})
	career.append({"day": 95, "type": "relationship", "text": "Betrayal: Dama of Antioch.", "relationshipEventId": "betrayal"})
	career.append({"day": 94, "type": "scar", "text": "A healed wound."})
	varro_fighter["careerHistory"] = career
	var normalized: Dictionary = campaign.call("_normalize_native_state", legacy_state)
	var normalized_varro: Dictionary = normalized["roster"][0]
	var kept_other_count := 0
	for entry in normalized_varro.get("careerHistory", []):
		if str(entry.get("relationshipEventId", "")) == "training_respect":
			failures.append("Legacy career ledgers still contained a training_respect entry after normalization.")
		var text := str(entry.get("text", ""))
		if text == "Training Respect: Implicit." or text == "Shared Victory: Dama of Antioch." or text == "Arena Rescue: Dama of Antioch." or text == "Betrayal: Dama of Antioch." or text == "A healed wound.":
			kept_other_count += 1
	if kept_other_count != 5:
		failures.append("Legacy career rows other than the explicit training_respect row were dropped during normalization.")
	# A full careerHistory (120 entries) is not evicted by a weekly advance.
	var saturated_campaign = _make_campaign_store()
	saturated_campaign.state = saturated_campaign.create_new_campaign(database)
	var saturated_roster: Array = saturated_campaign.state["roster"]
	var saturated_varro: Dictionary = saturated_roster[0]
	var saturated_career: Array = []
	for index in range(120):
		saturated_career.append({"day": index + 1, "type": "relationship", "text": "Saturated entry %d." % index, "relationshipEventId": "shared_victory"})
	saturated_varro["careerHistory"] = saturated_career
	saturated_roster[0] = saturated_varro
	saturated_campaign.state["roster"] = saturated_roster
	saturated_campaign.state["ludusBuildings"]["palusLine"] = 1
	var saturated_varro_assignment: Dictionary = saturated_campaign.assign_training_station("glad-varro", "palusLine")
	var saturated_dama_assignment: Dictionary = saturated_campaign.assign_training_station("glad-dama", "palusLine")
	if not bool(saturated_varro_assignment.get("ok", false)) or not bool(saturated_dama_assignment.get("ok", false)):
		failures.append("Two gladiators could not share the commissioned Palus station for the saturation test.")
	else:
		saturated_campaign.advance_week(database)
		var saturated_varro_after: Dictionary = saturated_campaign.state["roster"][0]
		var saturated_career_after: Array = saturated_varro_after.get("careerHistory", [])
		if int(saturated_career_after.size()) != 120:
			failures.append("A full careerHistory was not preserved at 120 entries after a weekly advance.")
		else:
			var saturated_first: Dictionary = saturated_career_after[0]
			if str(saturated_first.get("text", "")) != "Saturated entry 0.":
				failures.append("A weekly advance evicted the oldest career entry from a full careerHistory.")


func _test_weekly_xp_effect(database: GameDatabase, failures: Array[String]) -> void:
	var neutral = _make_campaign_store()
	var cooperative = _make_campaign_store()
	neutral.state = neutral.create_new_campaign(database)
	cooperative.state = cooperative.create_new_campaign(database)
	var cooperative_roster: Array = cooperative.state.get("roster", [])
	var varro: Dictionary = cooperative_roster[0]
	var dama: Dictionary = cooperative_roster[1]
	_set_pair_bond(varro, dama, 90, 90, 10, 80, 80)
	cooperative_roster[0] = varro
	cooperative_roster[1] = dama
	cooperative.state["roster"] = cooperative_roster
	neutral.advance_week(database)
	cooperative.advance_week(database)
	var neutral_xp := int(neutral.state["roster"][0].get("xp", 0))
	var cooperative_xp := int(cooperative.state["roster"][0].get("xp", 0))
	if cooperative_xp <= neutral_xp:
		failures.append("A cooperative +4% training effort was rounded away instead of accumulating across the weekly native tick.")
	if float(cooperative.state["roster"][0].get("bondTrainingRemainder", 0.0)) <= 0.0:
		failures.append("Fractional relationship training effort was not carried safely across native daily ticks.")


func _test_training_and_morale_effects(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	var roster: Array = campaign.state.get("roster", [])
	var varro: Dictionary = roster[0]
	var dama: Dictionary = roster[1]
	_set_pair_bond(varro, dama, 90, 90, 10, 90, 85)
	roster[0] = varro
	roster[1] = dama
	if not is_equal_approx(campaign.get_bond_training_multiplier(varro, roster), 1.04):
		failures.append("A trusted/respected reciprocal active partner did not grant the modest +4% training effort.")
	var orphan: Dictionary = varro.duplicate(true)
	orphan["id"] = "isolated-copy"
	orphan["bonds"] = varro.get("bonds", []).duplicate(true)
	orphan["bonds"][0]["partnerId"] = "glad-dama"
	var reciprocal_missing: Dictionary = dama.duplicate(true)
	reciprocal_missing["bonds"] = []
	if not is_equal_approx(campaign.get_bond_training_multiplier(orphan, [orphan, reciprocal_missing]), 1.0):
		failures.append("A one-sided legacy tie incorrectly modified training effort.")
	dama["fallen"] = true
	roster[1] = dama
	if not is_equal_approx(campaign.get_bond_training_multiplier(varro, roster), 1.0):
		failures.append("A fallen partner incorrectly continued to modify training effort.")
	dama["fallen"] = false
	_set_pair_bond(varro, dama, 15, 30, 82, 30, 20)
	roster[0] = varro
	roster[1] = dama
	if not is_equal_approx(campaign.get_bond_training_multiplier(varro, roster), 0.96):
		failures.append("A severely strained reciprocal active bond did not apply the bounded -4% training effort.")

	var fourth: Dictionary = database.make_fighter("secutor", "Titus", "glad-titus", 2)
	roster.append(fourth)
	var varro_pair: Dictionary = roster[0]
	var dama_pair: Dictionary = roster[1]
	var cassian_pair: Dictionary = roster[2]
	var titus_pair: Dictionary = roster[3]
	_set_pair_bond(varro_pair, dama_pair, 90, 85, 10, 70, 60)
	_set_pair_bond(cassian_pair, titus_pair, 90, 85, 10, 70, 60)
	roster[0] = varro_pair
	roster[1] = dama_pair
	roster[2] = cassian_pair
	roster[3] = titus_pair
	if campaign.get_bond_morale_adjustment(roster) != 1:
		failures.append("Two strong reciprocal pairs did not yield the capped +1 household morale effect.")
	if campaign.get_bond_morale_adjustment(roster.slice(0, 3)) != 0:
		failures.append("One strong reciprocal pair incorrectly changed household morale.")
	_set_pair_bond(varro_pair, dama_pair, 20, 35, 85, 25, 10)
	_set_pair_bond(cassian_pair, titus_pair, 20, 35, 85, 25, 10)
	roster[0] = varro_pair
	roster[1] = dama_pair
	roster[2] = cassian_pair
	roster[3] = titus_pair
	if campaign.get_bond_morale_adjustment(roster) != -1:
		failures.append("Two severely strained reciprocal pairs did not yield the capped -1 household morale effect.")
	campaign.state["roster"] = roster
	campaign.state["morale"] = 65
	campaign.advance_week(database)
	if int(campaign.state.get("morale", 0)) != 63:
		failures.append("The weekly household atmosphere did not apply one relationship point alongside the ordinary morale baseline.")


func _test_persistence(database: GameDatabase, failures: Array[String]) -> void:
	var campaign = _make_campaign_store()
	campaign.state = campaign.create_new_campaign(database)
	campaign.apply_bond_event("glad-varro", "glad-dama", "shared_victory")
	campaign.apply_bond_event("glad-varro", "glad-dama", "arena_rescue")
	var save_path := "user://relationship_bonds_native_test.json"
	var backup_path := "user://relationship_bonds_native_test.backup.json"
	campaign.save_path = save_path
	campaign.backup_path = backup_path
	if not campaign.save_campaign():
		failures.append("Reciprocal bond dimensions and provenance did not save: %s" % campaign.last_error)
		return
	var reloaded = _make_campaign_store()
	reloaded.save_path = save_path
	reloaded.backup_path = backup_path
	if not reloaded.load_campaign():
		failures.append("Reciprocal bond records did not reload.")
	else:
		var first := _bond_for(reloaded.state["roster"][0], "glad-dama")
		var second := _bond_for(reloaded.state["roster"][1], "glad-varro")
		if int(first.get("events", 0)) != 2 or int(second.get("events", 0)) != 2 or first.get("history", []).size() != 2:
			failures.append("Bond event counts or recent history did not survive save/load.")
		if reloaded.get_fighter_relationships("glad-varro").size() != 1:
			failures.append("The personal relationship query did not rebuild the saved partner summary.")
	for path in [save_path, backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func _test_arena_bond_coordination(database: GameDatabase, failures: Array[String]) -> void:
	var player_one: Dictionary = database.make_fighter("murmillo", "Varro", "arena-varro", 2)
	var player_two: Dictionary = database.make_fighter("retiarius", "Dama", "arena-dama", 2)
	var enemy_one: Dictionary = database.make_fighter("thraex", "Enemy One", "arena-enemy-one", 2)
	var enemy_two: Dictionary = database.make_fighter("secutor", "Enemy Two", "arena-enemy-two", 2)
	_set_pair_bond(player_one, player_two, 95, 90, 5, 90, 90)
	var simulator = COMBAT_SCRIPT.new()
	var started: Dictionary = simulator.start_team_bout([player_one, player_two], [enemy_one, enemy_two], 91477, "pairs")
	if not bool(started.get("ok", false)):
		failures.append("Bonded team fighters could not enter the native pair arena.")
		return
	var players: Array = simulator.battle.get("players", [])
	var enemies: Array = simulator.battle.get("enemies", [])
	var actor: Dictionary = players[0]
	var ally: Dictionary = players[1]
	var threat: Dictionary = enemies[0]
	ally["hp"] = 12
	threat["targetId"] = str(ally.get("id", ""))
	players[0] = actor
	players[1] = ally
	enemies[0] = threat
	simulator.battle["players"] = players
	simulator.battle["enemies"] = enemies
	var bonded_priority := float(simulator.call("_rescue_priority", actor, threat))
	var unbonded_actor: Dictionary = actor.duplicate(true)
	unbonded_actor["bonds"] = []
	var neutral_priority := float(simulator.call("_rescue_priority", unbonded_actor, threat))
	if bonded_priority <= neutral_priority:
		failures.append("Trusted reciprocal bonds did not improve rescue priority in continuous combat.")
	ally["targetId"] = str(threat.get("id", ""))
	players[1] = ally
	simulator.battle["players"] = players
	var focus_relief := float(simulator.call("_bonded_focus_relief", actor, str(threat.get("id", ""))))
	if focus_relief <= 0.0:
		failures.append("Trusted reciprocal bonds did not coordinate focus on a shared enemy target.")
	actor["rescuePartnerId"] = str(ally.get("id", ""))
	threat["targetId"] = str(ally.get("id", ""))
	players[0] = actor
	enemies[0] = threat
	simulator.battle["players"] = players
	simulator.battle["enemies"] = enemies
	simulator.call("_record_bond_rescue", actor, threat)
	var rescue_count := 0
	for event in simulator.battle.get("events", []):
		if str(event.get("kind", "")) == "bond-rescue":
			rescue_count += 1
	if rescue_count != 1:
		failures.append("A successful rescue intervention did not produce exactly one cooldown-limited bond event.")


func _test_medicus_care_companion(database: GameDatabase, failures: Array[String]) -> void:
	var solo_campaign = _make_campaign_store()
	solo_campaign.state = solo_campaign.create_new_campaign(database)
	solo_campaign.state["inventory"]["salves"] = 2
	var solo_roster: Array = solo_campaign.state.get("roster", [])
	var solo_patient: Dictionary = solo_roster[0]
	solo_patient["hp"] = maxi(1, int(solo_patient.get("maxHp", 1)) - 16)
	solo_patient["injured"] = 2
	solo_roster[0] = solo_patient
	solo_campaign.state["roster"] = solo_roster
	var solo_hp_before := int(solo_patient.get("hp", 0))
	var solo: Dictionary = solo_campaign.use_consumable("salves", "glad-varro")
	if not bool(solo.get("ok", false)):
		failures.append("A normal solo salve treatment stopped working.")
	else:
		var solo_after: Dictionary = solo_campaign.state["roster"][0]
		if int(solo_after.get("hp", 0)) != mini(int(solo_after.get("maxHp", 1)), solo_hp_before + 18) or int(solo_after.get("injured", 0)) != 1:
			failures.append("Solo salve treatment changed its established HP/injury effect.")
		if not _bond_for(solo_after, "glad-dama").is_empty():
			failures.append("A solo salve treatment fabricated a relationship event.")
	if int(solo_campaign.state.get("inventory", {}).get("salves", 0)) != 1:
		failures.append("Solo salve treatment did not consume exactly one salve.")

	var accompanied = _make_campaign_store()
	accompanied.state = accompanied.create_new_campaign(database)
	accompanied.state["inventory"]["salves"] = 1
	var paired_roster: Array = accompanied.state.get("roster", [])
	var paired_patient: Dictionary = paired_roster[0]
	paired_patient["hp"] = 1
	paired_patient["injured"] = 3
	paired_roster[0] = paired_patient
	accompanied.state["roster"] = paired_roster
	var initial_bond: Dictionary = accompanied.apply_bond_event("glad-varro", "glad-dama", "training_respect")
	if not bool(initial_bond.get("ok", false)):
		failures.append("Could not create the reciprocal bond used by the medical-care scenario.")
		return
	var first_before := _bond_for(accompanied.state["roster"][0], "glad-dama")
	var second_before := _bond_for(accompanied.state["roster"][1], "glad-varro")
	var treated: Dictionary = accompanied.use_consumable("salves", "glad-varro", "glad-dama")
	if not bool(treated.get("ok", false)) or str(treated.get("companionId", "")) != "glad-dama":
		failures.append("A selected active reciprocal partner could not attend a real salve treatment.")
	else:
		var patient_after: Dictionary = accompanied.state["roster"][0]
		var varro_bond := _bond_for(patient_after, "glad-dama")
		var dama_bond := _bond_for(accompanied.state["roster"][1], "glad-varro")
		if int(patient_after.get("hp", 0)) != mini(int(patient_after.get("maxHp", 1)), 19):
			failures.append("Companion-assisted salve treatment did not preserve the normal healing amount.")
		if int(patient_after.get("injured", 0)) != 2:
			failures.append("Companion-assisted salve treatment did not reduce injury severity by one.")
		if int(varro_bond.get("trust", 0)) != int(first_before.get("trust", 0)) + 4 or int(dama_bond.get("trust", 0)) != int(second_before.get("trust", 0)) + 4:
			failures.append("Medicus care did not update both partners' trust symmetrically.")
		var first_history: Array = varro_bond.get("history", [])
		var second_history: Array = dama_bond.get("history", [])
		if first_history.is_empty() or second_history.is_empty() or str(first_history[first_history.size() - 1].get("type", "")) != "medicus_care" or str(second_history[second_history.size() - 1].get("type", "")) != "medicus_care":
			failures.append("The salve encounter did not leave reciprocal Medicus-care event provenance.")
		if accompanied.state["roster"][0].get("careerHistory", []).is_empty() or accompanied.state["roster"][1].get("careerHistory", []).is_empty():
			failures.append("Companion-assisted care did not appear in both fighters' career histories.")
	if int(accompanied.state.get("inventory", {}).get("salves", 0)) != 0:
		failures.append("Companion-assisted salve treatment did not consume one salve.")

	var blocked = _make_campaign_store()
	blocked.state = blocked.create_new_campaign(database)
	blocked.state["inventory"]["salves"] = 1
	var blocked_roster: Array = blocked.state.get("roster", [])
	var blocked_patient: Dictionary = blocked_roster[0]
	blocked_patient["hp"] = maxi(1, int(blocked_patient.get("maxHp", 1)) - 18)
	blocked_patient["injured"] = 2
	blocked_roster[0] = blocked_patient
	blocked.state["roster"] = blocked_roster
	var unknown_companion: Dictionary = blocked.use_consumable("salves", "glad-varro", "glad-cassian")
	if bool(unknown_companion.get("ok", false)) or str(unknown_companion.get("reason", "")) != "companion-not-bonded":
		failures.append("Medical care accepted an unbonded companion and fabricated a relationship.")
	if int(blocked.state.get("inventory", {}).get("salves", 0)) != 1 or int(blocked.state["roster"][0].get("hp", 0)) != int(blocked_patient.get("hp", 0)):
		failures.append("A rejected unbonded companion consumed a salve or applied treatment.")
	var manual_with_companion: Dictionary = blocked.use_consumable("manuals", "glad-varro", "glad-dama")
	if bool(manual_with_companion.get("ok", false)) or str(manual_with_companion.get("reason", "")) != "companion-only-for-salve":
		failures.append("A training manual incorrectly accepted a medical recovery companion.")

	var inactive = _make_campaign_store()
	inactive.state = inactive.create_new_campaign(database)
	inactive.state["inventory"]["salves"] = 1
	var inactive_roster: Array = inactive.state.get("roster", [])
	var inactive_patient: Dictionary = inactive_roster[0]
	inactive_patient["hp"] = maxi(1, int(inactive_patient.get("maxHp", 1)) - 18)
	inactive_patient["injured"] = 1
	inactive_roster[0] = inactive_patient
	var inactive_partner: Dictionary = inactive_roster[1]
	inactive_partner["fallen"] = true
	inactive_roster[1] = inactive_partner
	inactive.state["roster"] = inactive_roster
	inactive.apply_bond_event("glad-varro", "glad-dama", "training_respect")
	var fallen_companion: Dictionary = inactive.use_consumable("salves", "glad-varro", "glad-dama")
	if bool(fallen_companion.get("ok", false)) or str(fallen_companion.get("reason", "")) != "companion-inactive":
		failures.append("A fallen gladiator was allowed to attend a partner's medical treatment.")
	if int(inactive.state.get("inventory", {}).get("salves", 0)) != 1:
		failures.append("Rejected inactive medical companion consumed a salve.")


func _test_fair_reward_champion_awards(database: GameDatabase, failures: Array[String]) -> void:
	var paired = _make_campaign_store()
	paired.state = paired.create_new_campaign(database)
	paired.state["denarii"] = 1000
	paired.state["day"] = 18
	var roster: Array = paired.state.get("roster", [])
	var first: Dictionary = roster[0]
	var second: Dictionary = roster[1]
	first["level"] = 8
	second["level"] = 8
	roster[0] = first
	roster[1] = second
	paired.state["roster"] = roster
	var bond_created: Dictionary = paired.apply_bond_event("glad-varro", "glad-dama", "training_respect")
	if not bool(bond_created.get("ok", false)):
		failures.append("Could not create the active reciprocal bond for the fair-champion-reward scenario.")
		return
	var first_before := _bond_for(paired.state["roster"][0], "glad-dama")
	var second_before := _bond_for(paired.state["roster"][1], "glad-varro")
	var first_reward: Dictionary = paired.grant_champion_reward("glad-varro", "purse")
	if not bool(first_reward.get("ok", false)) or int(first_reward.get("fairRewardPairs", -1)) != 0:
		failures.append("A champion's individual purse award incorrectly triggered a shared fair-reward event.")
	elif _bond_history_has(_bond_for(paired.state["roster"][0], "glad-dama"), "fair_reward"):
		failures.append("A one-sided champion honour changed an existing relationship.")
	var second_reward: Dictionary = paired.grant_champion_reward("glad-dama", "purse")
	if not bool(second_reward.get("ok", false)) or int(second_reward.get("fairRewardPairs", 0)) != 1:
		failures.append("Matching same-day honours for a reciprocal active champion pair did not create one fair-reward event.")
	var first_after := _bond_for(paired.state["roster"][0], "glad-dama")
	var second_after := _bond_for(paired.state["roster"][1], "glad-varro")
	if int(first_after.get("trust", 0)) != int(first_before.get("trust", 0)) + 2 or int(second_after.get("trust", 0)) != int(second_before.get("trust", 0)) + 2:
		failures.append("The fair-reward event did not change both partners' trust symmetrically.")
	if not _bond_history_has(first_after, "fair_reward") or not _bond_history_has(second_after, "fair_reward"):
		failures.append("The fair-reward provenance was not written to both reciprocal bonds.")
	var shared_honors: Array = paired.state.get("legacy", {}).get("sharedHonors", [])
	if shared_honors.size() != 1 or str(shared_honors[0].get("firstFighterId", "")) != "glad-dama" or str(shared_honors[0].get("secondFighterId", "")) != "glad-varro" or int(shared_honors[0].get("day", 0)) != 18:
		failures.append("The same-day fair-honour ledger did not preserve the stable sorted pair and reward day.")
	if int(paired.state["roster"][0].get("personalSavings", 0)) != 25 or int(paired.state["roster"][1].get("personalSavings", 0)) != 25:
		failures.append("Fairly honoured champions did not each receive their original personal purse value.")
	if int(paired.state.get("denarii", 0)) != 940:
		failures.append("Paired champion rewards did not charge the normal individual honour cost twice.")

	# More matching honours on the same day cannot farm another bond gain.
	var first_laurel: Dictionary = paired.grant_champion_reward("glad-varro", "laurel")
	var second_laurel: Dictionary = paired.grant_champion_reward("glad-dama", "laurel")
	if not bool(first_laurel.get("ok", false)) or not bool(second_laurel.get("ok", false)):
		failures.append("The pair could not receive the existing one-time laurel honours.")
	if paired.state.get("legacy", {}).get("sharedHonors", []).size() != 1:
		failures.append("A bonded champion pair farmed repeated fair-reward events on the same day.")
	if _bond_history_count(_bond_for(paired.state["roster"][0], "glad-dama"), "fair_reward") != 1 or _bond_history_count(_bond_for(paired.state["roster"][1], "glad-varro"), "fair_reward") != 1:
		failures.append("A pair received more than one fair-reward relationship gain on the same day.")

	var apart = _make_campaign_store()
	apart.state = apart.create_new_campaign(database)
	apart.state["denarii"] = 1000
	apart.state["day"] = 18
	var apart_roster: Array = apart.state.get("roster", [])
	var apart_first: Dictionary = apart_roster[0]
	var apart_second: Dictionary = apart_roster[1]
	apart_first["level"] = 8
	apart_second["level"] = 8
	apart_roster[0] = apart_first
	apart_roster[1] = apart_second
	apart.state["roster"] = apart_roster
	apart.apply_bond_event("glad-varro", "glad-dama", "training_respect")
	apart.grant_champion_reward("glad-varro", "purse")
	apart.state["day"] = 19
	apart.grant_champion_reward("glad-dama", "purse")
	if not apart.state.get("legacy", {}).get("sharedHonors", []).is_empty() or _bond_history_has(_bond_for(apart.state["roster"][0], "glad-dama"), "fair_reward"):
		failures.append("Champion rewards issued on different days were incorrectly treated as a fair simultaneous allocation.")

	var unbonded = _make_campaign_store()
	unbonded.state = unbonded.create_new_campaign(database)
	unbonded.state["denarii"] = 1000
	unbonded.state["day"] = 18
	var unbonded_roster: Array = unbonded.state.get("roster", [])
	var unbonded_first: Dictionary = unbonded_roster[0]
	var unbonded_second: Dictionary = unbonded_roster[1]
	unbonded_first["level"] = 8
	unbonded_second["level"] = 8
	unbonded_roster[0] = unbonded_first
	unbonded_roster[1] = unbonded_second
	unbonded.state["roster"] = unbonded_roster
	unbonded.grant_champion_reward("glad-varro", "purse")
	unbonded.grant_champion_reward("glad-dama", "purse")
	if not unbonded.state.get("legacy", {}).get("sharedHonors", []).is_empty():
		failures.append("Unbonded champions incorrectly generated a fair-reward relationship event.")

	var legacy_before: Dictionary = paired.state.duplicate(true)
	legacy_before["legacy"].erase("sharedHonors")
	var migrated: Dictionary = paired.call("_normalize_native_state", legacy_before)
	if not migrated.get("legacy", {}).get("sharedHonors", []) is Array:
		failures.append("Legacy campaigns did not normalize their new shared-honour ledger.")
	var save_path := "user://fair_reward_relationship_native_test.json"
	var backup_path := "user://fair_reward_relationship_native_test.backup.json"
	paired.save_path = save_path
	paired.backup_path = backup_path
	if not paired.save_campaign():
		failures.append("Fair-reward provenance did not save: %s" % paired.last_error)
	var loaded = _make_campaign_store()
	loaded.save_path = save_path
	loaded.backup_path = backup_path
	if not loaded.load_campaign():
		failures.append("Fair-reward provenance did not reload.")
	elif loaded.state.get("legacy", {}).get("sharedHonors", []).size() != 1 or not _bond_history_has(_bond_for(loaded.state["roster"][0], "glad-dama"), "fair_reward"):
		failures.append("Fair-reward pair memory or reciprocal bond history did not persist through save/load.")
	for path in [save_path, backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func _bond_history_has(bond: Dictionary, event_id: String) -> bool:
	return _bond_history_count(bond, event_id) > 0


func _bond_history_count(bond: Dictionary, event_id: String) -> int:
	var count := 0
	for event in bond.get("history", []):
		if str(event.get("type", "")) == event_id:
			count += 1
	return count


func _relationship_event_count(page: Dictionary, event_id: String) -> int:
	var count := 0
	for event in page.get("events", []):
		if str(event.get("eventId", "")) == event_id:
			count += 1
	return count


func _bond_for(fighter: Dictionary, partner_id: String) -> Dictionary:
	for bond in fighter.get("bonds", []):
		if bond is Dictionary and str(bond.get("partnerId", "")) == partner_id:
			return bond
	return {}


func _set_pair_bond(first: Dictionary, second: Dictionary, trust: int, respect: int, resentment: int, admiration: int, obligation: int) -> void:
	first["bonds"] = [{
		"partnerId": str(second.get("id", "")),
		"affinity": 55,
		"kind": "friend",
		"lastDay": 1,
		"events": 1,
		"trust": trust,
		"respect": respect,
		"resentment": resentment,
		"admiration": admiration,
		"obligation": obligation,
		"history": []
	}]
	second["bonds"] = [{
		"partnerId": str(first.get("id", "")),
		"affinity": 55,
		"kind": "friend",
		"lastDay": 1,
		"events": 1,
		"trust": trust,
		"respect": respect,
		"resentment": resentment,
		"admiration": admiration,
		"obligation": obligation,
		"history": []
	}]


func _fail(failures: Array[String], message: String) -> void:
	failures.append(message)
	for failure in failures:
		push_error(failure)
	quit(1)


func _make_campaign_store():
	var campaign_store = STORE_SCRIPT.new()
	root.add_child(campaign_store)
	_owned_campaign_stores.append(campaign_store)
	return campaign_store
