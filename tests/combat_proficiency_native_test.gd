extends SceneTree

const PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")
const SKILL_SYSTEM_SCRIPT = preload("res://scripts/skill_system.gd")
const COMBAT_SIMULATOR_SCRIPT = preload("res://scripts/combat_simulator.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")

func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var failures: Array[String] = []
	var proficiency = PROFICIENCY_SCRIPT.new()
	var normalized: Dictionary = proficiency.normalize({
		"sword": 107,
		"spear": -4,
		"bow": 19,
		"unknown": 88
	})
	_expect(int(normalized.get("sword", -1)) == 100, "Sword proficiency did not clamp to 100.", failures)
	_expect(int(normalized.get("spear", -1)) == 0, "Negative proficiency did not clamp to zero.", failures)
	_expect(int(normalized.get("bow", -1)) == 19, "Valid proficiency was not preserved.", failures)
	_expect(int(normalized.get("sling", -1)) == 0, "A legacy save without sling proficiency did not default to zero.", failures)
	_expect(not normalized.has("unknown"), "Unknown proficiency keys were not discarded.", failures)
	_expect(proficiency.mastery_rank({"sword": 9}, "sword") == 0, "Nine points must remain rank zero.", failures)
	_expect(proficiency.mastery_rank({"sword": 10}, "sword") == 1, "Ten points must unlock rank one.", failures)
	_expect(proficiency.mastery_rank({"sword": 100}, "sword") == 10, "One hundred points must cap at rank ten.", failures)
	var capped: Dictionary = proficiency.award({"sword": 97}, "sword", 9)
	_expect(int(capped.get("gained", -1)) == 3 and int(capped.get("points", -1)) == 100, "Per-action award cap or 100-point cap failed.", failures)
	_expect(bool(capped.get("rankedUp", false)) and int(capped.get("rank", 0)) == 10, "Rank-up reporting failed.", failures)
	var zero_award: Dictionary = proficiency.award({"bow": 4}, "bow", 0)
	_expect(int(zero_award.get("points", -1)) == 4 and int(zero_award.get("gained", -1)) == 0, "Zero award unexpectedly changed proficiency.", failures)
	var disarm_award: Dictionary = proficiency.award({"disarm": 0}, "disarm", 1)
	_expect(int(disarm_award.get("points", -1)) == 1, "The disarm proficiency track could not receive a relevant action award.", failures)
	var sling_award: Dictionary = proficiency.award({"sling": 0}, "sling", 1)
	_expect(int(sling_award.get("points", -1)) == 1, "The sling proficiency track could not receive a relevant action award.", failures)

	var catalog := {
		"schools": {
			"murmillo": {"name": "Murmillo", "technique": "Shield Advance"},
			"retiarius": {"name": "Retiarius", "technique": "Net Cast"}
		},
		"equipment": {
			"sword": {"id": "sword", "slot": "weapon", "weaponType": "sword", "classes": ["murmillo", "dimachaerus"]},
			"bow": {"id": "bow", "slot": "weapon", "weaponType": "bow", "classes": ["sagittarius"]},
			"sling": {"id": "sling", "slot": "weapon", "weaponType": "sling", "classes": ["sagittarius", "bestiarius"]},
			"sidearm": {"id": "sidearm", "slot": "offhandWeapon", "weaponType": "sidearm", "classes": ["dimachaerus", "samurai"]},
			"dualBlade": {"id": "dualBlade", "slot": "offhandWeapon", "weaponType": "dual", "classes": ["dimachaerus", "samurai"]},
			"murmilloSidearm": {"id": "murmilloSidearm", "slot": "offhandWeapon", "weaponType": "sidearm", "classes": ["murmillo"]},
			"universalSidearm": {"id": "universalSidearm", "slot": "offhandWeapon", "weaponType": "sidearm", "classes": []},
			"invalidOffhandType": {"id": "invalidOffhandType", "slot": "offhandWeapon", "weaponType": "shield", "classes": ["murmillo"]}
		},
		"classSkillTrees": {
			"murmillo": [
				{"id": "native-guard", "name": "Native Guard", "bonus": {"strength": 5}},
				{"id": "native-bash", "name": "Native Bash", "bonus": {"strength": 5}}
			],
			"retiarius": [{"id": "foreign-net", "name": "Foreign Net", "bonus": {"strength": 5, "defense": 2}}]
		}
	}
	var sword_fighter := {"classId": "murmillo", "gear": {"weapon": "sword"}}
	_expect(proficiency.weapon_category(sword_fighter, catalog) == "sword", "Equipped sword category was not detected.", failures)
	var bow_fighter := {"classId": "sagittarius", "gear": {"weapon": "bow"}}
	_expect(proficiency.skill_mastery_category(bow_fighter, catalog) == "bow", "Bow mastery category was not detected.", failures)
	var sling_fighter := {"classId": "sagittarius", "gear": {"weapon": "sling"}, "proficiencies": {"sling": 30}}
	_expect(proficiency.weapon_category(sling_fighter, catalog) == "sling", "Sling weapon category was not detected.", failures)
	_expect(proficiency.skill_mastery_category(sling_fighter, catalog) == "sling", "Sling mastery category was not detected.", failures)
	_expect(proficiency.damage_mastery_bonus(sling_fighter, catalog) == 3, "Sling mastery rank did not contribute to its own damage bonus.", failures)
	_expect(proficiency.actor_category({"weaponType": "sling"}) == "sling", "Combat actor did not resolve its sling category.", failures)
	var dual_fighter := {"classId": "dimachaerus", "gear": {"weapon": "sword", "offhandWeapon": "sidearm"}}
	_expect(proficiency.is_dual_wield_eligible(dual_fighter, catalog), "Eligible Dimachaerus sidearm setup was not recognized.", failures)
	_expect(proficiency.skill_mastery_category(dual_fighter, catalog) == "dualWield", "Dual-wield mastery did not supersede main-hand mastery.", failures)
	var paired_weapon_fighter := {"classId": "dimachaerus", "gear": {"weapon": "sword", "offhandWeapon": "dualBlade"}}
	_expect(proficiency.is_dual_wield_eligible(paired_weapon_fighter, catalog), "A paired-blade offhand type was rejected.", failures)
	var dual_mastery_fighter: Dictionary = dual_fighter.duplicate(true)
	dual_mastery_fighter["proficiencies"] = {"sword": 20, "dualWield": 30}
	_expect(proficiency.damage_mastery_bonus(dual_mastery_fighter, catalog) == 5, "Eligible dual-wield damage did not combine main-hand and dual-wield ranks.", failures)
	var ineligible_dual := {"classId": "murmillo", "gear": {"weapon": "sword", "offhandWeapon": "sidearm"}}
	_expect(not proficiency.is_dual_wield_eligible(ineligible_dual, catalog), "A non-dual-wield school received dual-wield mastery.", failures)
	_expect(proficiency.action_category({"classId": "murmillo", "gear": {"offhandWeapon": "murmilloSidearm"}}, catalog) == "sword", "A compatible offhand-only fighter did not follow the legacy sword action category.", failures)
	_expect(proficiency.action_category({"classId": "murmillo", "gear": {"offhandWeapon": "universalSidearm"}}, catalog) == "sword", "An explicitly universal offhand sidearm was rejected.", failures)
	_expect(proficiency.action_category({"classId": "murmillo", "gear": {"offhandWeapon": "sidearm"}}, catalog) == "unarmed", "A wrong-school offhand sidearm incorrectly granted sword proficiency.", failures)
	_expect(proficiency.action_category({"classId": "murmillo", "gear": {"offhandWeapon": "sword"}}, catalog) == "unarmed", "A primary-slot item stored in the offhand slot incorrectly granted sword proficiency.", failures)
	_expect(proficiency.action_category({"classId": "murmillo", "gear": {"offhandWeapon": "invalidOffhandType"}}, catalog) == "unarmed", "A non-weapon offhand catalogue entry incorrectly granted sword proficiency.", failures)
	_expect(proficiency.action_category({"classId": "murmillo", "gear": {}}, catalog) == "unarmed", "A truly unarmed fighter did not use unarmed proficiency.", failures)
	_expect(proficiency.actor_category({"weaponType": "crossbow"}) == "crossbow", "Combat actor did not resolve its crossbow category.", failures)

	var skill_system = SKILL_SYSTEM_SCRIPT.new()
	var skilled := {
		"classId": "murmillo",
		"skills": ["native-guard", "native-bash"],
		"taughtSchools": ["retiarius"],
		"crossSchool": {"schoolId": "retiarius", "passiveSkillId": "foreign-net"},
		"skillPoints": 0,
		"proficiencies": {"sword": 10},
		"gear": {"weapon": "sword"}
	}
	var mastery_bonuses: Dictionary = skill_system.calculate_bonuses(skilled, catalog, [])
	_expect(float(mastery_bonuses.get("weaponMasteryScale", 0.0)) == 1.1, "Two weapon-mastery ranks did not produce a 1.2 skill scale.", failures)
	_expect(int(mastery_bonuses.get("strength", 0)) == 15, "Native passive did not use legacy floor scaling.", failures)
	_expect(int(mastery_bonuses.get("defense", 0)) == 2, "Borrowed passive did not use the same legacy floor scaling.", failures)
	_expect(int(mastery_bonuses.get("weaponMasteryDamage", -1)) == 1, "Direct weapon damage mastery did not use the active weapon rank.", failures)

	var simulator = COMBAT_SIMULATOR_SCRIPT.new()
	var combat_fighter := {
		"id": "proficiency-fighter",
		"name": "Test Fighter",
		"classId": "murmillo",
		"hp": 40,
		"maxHp": 40,
		"stamina": 100.0,
		"strength": 4,
		"technique": 4,
		"agility": 4,
		"perception": 4,
		"defense": 4,
		"reflexes": 4,
		"vitality": 4,
		"luck": 3,
		"weaponType": "sword",
		"weaponDamage": 2,
		"proficiencyCategory": "sword",
		"proficiencies": proficiency.default_state(),
		"skillBonuses": {}
	}
	var opponent := combat_fighter.duplicate(true)
	opponent["id"] = "proficiency-opponent"
	opponent["name"] = "Test Opponent"
	simulator.start_bout(combat_fighter, opponent, 77123)
	var started: bool = not simulator.battle.is_empty()
	_expect(started, "Combat simulator rejected the deterministic proficiency bout.", failures)
	if started:
		var players: Array = simulator.battle.get("players", [])
		var enemies: Array = simulator.battle.get("enemies", [])
		var attacker: Dictionary = players[0]
		var defender: Dictionary = enemies[0]
		simulator._perform_attack(attacker, defender, {
			"ranged": false,
			"interval": 1.0,
			"staminaCost": 8.0,
			"strikeDuration": 0.2,
			"riposteDuration": 0.2,
			"damageScale": 1.0,
			"skillKey": "damage"
		}, 50.0)
		_expect(int(attacker.get("proficiencies", {}).get("sword", 0)) == 1, "A deliberate melee attack did not award one sword proficiency point.", failures)

		var sling_source: Dictionary = combat_fighter.duplicate(true)
		sling_source["id"] = "sling-fighter"
		sling_source["name"] = "Sling Fighter"
		sling_source["classId"] = "sagittarius"
		sling_source["weaponType"] = "sling"
		sling_source["weaponDamage"] = 2
		sling_source["proficiencyCategory"] = "sling"
		sling_source["proficiencies"] = proficiency.default_state()
		sling_source["sidearmWeaponType"] = "sidearm"
		sling_source["sidearmWeaponId"] = "test-sidearm"
		sling_source["sidearmWeaponDamage"] = 1
		var sling_opponent: Dictionary = opponent.duplicate(true)
		sling_opponent["id"] = "sling-opponent"
		simulator.start_bout(sling_source, sling_opponent, 77124)
		var sling_players: Array = simulator.battle.get("players", [])
		var sling_enemies: Array = simulator.battle.get("enemies", [])
		var sling_attacker: Dictionary = sling_players[0] if not sling_players.is_empty() else {}
		var sling_defender: Dictionary = sling_enemies[0] if not sling_enemies.is_empty() else {}
		_expect(int(sling_attacker.get("ammoCapacity", 0)) == 8 and int(sling_attacker.get("ammo", 0)) == 8, "Sling did not start a bout with its eight-stone allowance.", failures)
		var sling_profile: Dictionary = simulator._weapon_profile(sling_attacker)
		_expect(bool(sling_profile.get("ranged", false)) and float(sling_profile.get("minimum", 0.0)) == 66.0 and float(sling_profile.get("maximum", 0.0)) == 222.0, "Sling did not use its dedicated mid-range profile.", failures)
		var sling_ranged_order: Dictionary = simulator.set_actor_order("sling-fighter", "ranged", "sling-opponent")
		_expect(bool(sling_ranged_order.get("ok", false)), "Sling rejected the manual ranged order.", failures)
		var sling_reload_order: Dictionary = simulator.set_actor_order("sling-fighter", "reload", "sling-opponent")
		_expect(not bool(sling_reload_order.get("ok", true)) and str(sling_reload_order.get("reason", "")) == "reload-unavailable", "Sling incorrectly accepted a crossbow reload order.", failures)
		simulator._perform_attack(sling_attacker, sling_defender, sling_profile, 140.0)
		_expect(int(sling_attacker.get("ammo", -1)) == 7, "A sling shot did not consume one stone.", failures)
		_expect(int(sling_attacker.get("proficiencies", {}).get("sling", 0)) == 1, "A sling attack did not award its dedicated proficiency point.", failures)
		sling_attacker["ammo"] = 0
		sling_attacker["stamina"] = 100.0
		sling_attacker["x"] = 300.0
		sling_defender["x"] = 400.0
		simulator._advance_actor(sling_attacker, sling_defender, 0.05)
		_expect(str(sling_attacker.get("activeWeaponType", "")) == "sidearm", "An exhausted sling did not draw its compatible sidearm.", failures)

	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		failures.append("Game database did not initialize for proficiency save normalization.")
	else:
		var store = STORE_SCRIPT.new()
		store.state = store.create_new_campaign(database)
		var roster: Array = store.state.get("roster", [])
		if roster.is_empty():
			failures.append("New campaign fixture did not contain a fighter.")
		else:
			var saved_id := str(roster[0].get("id", ""))
			var combat_result: Dictionary = roster[0].duplicate(true)
			combat_result["proficiencies"] = {"sword": 55, "bow": 140, "sling": 63}
			var applied: Dictionary = store.apply_fighter_combat_progress(saved_id, combat_result)
			_expect(bool(applied.get("ok", false)), "CampaignStore rejected combat proficiency progress.", failures)
			var saved_roster: Array = store.state.get("roster", [])
			var saved_fighter: Dictionary = saved_roster[0]
			_expect(int(saved_fighter.get("proficiencies", {}).get("sword", -1)) == 55, "CampaignStore did not persist earned proficiency.", failures)
			_expect(int(saved_fighter.get("proficiencies", {}).get("bow", -1)) == 100, "CampaignStore did not normalize proficiency on save.", failures)
			_expect(int(saved_fighter.get("proficiencies", {}).get("sling", -1)) == 63, "CampaignStore did not persist sling proficiency.", failures)
			store.save_path = "user://combat_proficiency_roundtrip.json"
			store.backup_path = "user://combat_proficiency_roundtrip.backup.json"
			var save_absolute := ProjectSettings.globalize_path(store.save_path)
			if FileAccess.file_exists(store.save_path):
				DirAccess.remove_absolute(save_absolute)
			_expect(store.save_campaign(), "CampaignStore could not write the proficiency round-trip fixture.", failures)
			var loaded_store = STORE_SCRIPT.new()
			loaded_store.save_path = store.save_path
			_expect(loaded_store.load_campaign(), "CampaignStore could not reload the proficiency round-trip fixture.", failures)
			var loaded_roster: Array = loaded_store.state.get("roster", [])
			var loaded_fighter: Dictionary = loaded_roster[0] if not loaded_roster.is_empty() else {}
			_expect(int(loaded_fighter.get("proficiencies", {}).get("sword", -1)) == 55, "Campaign save/load did not preserve earned proficiency.", failures)
			_expect(int(loaded_fighter.get("proficiencies", {}).get("bow", -1)) == 100, "Campaign load did not normalize proficiency values.", failures)
			_expect(int(loaded_fighter.get("proficiencies", {}).get("sling", -1)) == 63, "Campaign load did not preserve sling proficiency.", failures)
			DirAccess.remove_absolute(save_absolute)
			var backup_absolute := ProjectSettings.globalize_path(store.backup_path)
			if FileAccess.file_exists(store.backup_path):
				DirAccess.remove_absolute(backup_absolute)

	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("COMBAT PROFICIENCY PASSED")
		quit(0)
		return
	for failure in failures:
		push_error(failure)
	quit(1)


func _expect(condition: bool, message: String, failures: Array[String]) -> void:
	if not condition:
		failures.append(message)
