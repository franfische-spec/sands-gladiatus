extends Node
class_name GameDatabase

const COMBAT_PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")

var catalog: Dictionary = {}
var world: Dictionary = {}
var mythology: Dictionary = {}
var sprites: Dictionary = {}
var audio: Dictionary = {}
var rivals: Dictionary = {}
var beasts: Dictionary = {}
var load_errors: Array[String] = []
var is_ready: bool = false

func _ready() -> void:
	load_all()

func load_all() -> bool:
	load_errors.clear()
	catalog = _read_json("res://data/catalog.json")
	world = _read_json("res://data/world.json")
	mythology = _read_json("res://data/mythology.json")
	sprites = _read_json("res://data/sprites.json")
	audio = _read_json("res://data/audio.json")
	rivals = _read_json("res://data/rivals.json")
	beasts = _read_json("res://data/beasts.json")
	if not load_errors.is_empty():
		is_ready = false
		return false
	var schools: Dictionary = catalog.get("schools", {})
	var trees: Dictionary = catalog.get("classSkillTrees", {})
	if rivals.get("houses", []).size() != 4:
		load_errors.append("Expected the four persistent rival houses.")
	var beast_stages: Array = beasts.get("stages", [])
	if int(beasts.get("schemaVersion", -1)) != 2 or str(beasts.get("modeId", "")) != "beasts":
		load_errors.append("Beast profile catalogue must use schema version 2 and mode ID 'beasts'.")
	if int(beasts.get("requiredRenown", -1)) != 160 or beast_stages.size() != 3:
		load_errors.append("Beast profile catalogue must preserve the three stages and 160-renown legacy gate.")
	var expected_beast_ids := ["syrian-wolf", "numidian-lion", "old-lion"]
	for index in range(mini(beast_stages.size(), expected_beast_ids.size())):
		var stage_value: Variant = beast_stages[index]
		if not stage_value is Dictionary:
			load_errors.append("Beast profile %d is not a dictionary." % index)
			continue
		var stage: Dictionary = stage_value
		if str(stage.get("id", "")) != expected_beast_ids[index] or not bool(stage.get("beast", false)) or str(stage.get("actorKind", "")) != "beast":
			load_errors.append("Beast profile %d lost its stable order or actor identity." % index)
		if int(stage.get("hp", 0)) <= 0 or int(stage.get("strength", 0)) <= 0 or int(stage.get("defense", -1)) < 0:
			load_errors.append("Beast profile %d has invalid combat values." % index)
	var school_count := schools.size()
	var node_count := 0
	for school_id in trees:
		var nodes: Array = trees[school_id]
		node_count += nodes.size()
		for node in nodes:
			if not node.has("id") or not node.has("requiredLevel"):
				load_errors.append("Skill node in %s is missing its stable ID or level." % school_id)
	if school_count != 16:
		load_errors.append("Expected 16 fighting schools; found %d." % school_count)
	if node_count != 350 or int(catalog.get("schoolTreeNodeCount", -1)) != 350:
		load_errors.append("Expected exactly 350 specialization nodes; found %d." % node_count)
	if sprites.get("pixelArt", {}).get("width", 0) != 32 or sprites.get("pixelArt", {}).get("height", 0) != 40:
		load_errors.append("Pixel-art source contract must remain 32×40.")
	var sprite_templates: Dictionary = sprites.get("templates", {})
	if sprite_templates.get("frames", []).size() != 24:
		load_errors.append("Native sprite atlas must contain all 24 authored integer poses.")
	for required_layer in ["leg", "foot", "arm", "face", "tunic", "belt", "pteruges"]:
		if not sprite_templates.get("pixelLayers", {}).has(required_layer):
			load_errors.append("Missing original pixel-art layer: %s" % required_layer)
	is_ready = load_errors.is_empty()
	return is_ready

func _read_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		load_errors.append("Missing data file: %s" % path)
		return {}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		load_errors.append("Could not open data file: %s" % path)
		return {}
	var parser := JSON.new()
	var error := parser.parse(file.get_as_text())
	if error != OK:
		load_errors.append("Invalid JSON in %s at line %d: %s" % [path, parser.get_error_line(), parser.get_error_message()])
		return {}
	if not parser.data is Dictionary:
		load_errors.append("Expected a JSON object in %s." % path)
		return {}
	return parser.data

func school_ids() -> Array[String]:
	var result: Array[String] = []
	for key in catalog.get("schools", {}).keys():
		result.append(str(key))
	result.sort()
	return result

func make_fighter(class_id: String, fighter_name: String, fighter_id: String, level: int = 1) -> Dictionary:
	var schools: Dictionary = catalog.get("schools", {})
	var school: Dictionary = schools.get(class_id, schools.get("murmillo", {}))
	var stats: Dictionary = school.get("stats", {})
	var max_hp: int = int(stats.get("maxHp", 40)) + maxi(0, level - 1) * 2
	var valid_class_id: String = class_id if schools.has(class_id) else "murmillo"
	var visual_seed: int = absi(fighter_id.hash()) % 2147483647
	var sprite_kits: Dictionary = sprites.get("kits", {})
	var school_kit: Dictionary = sprite_kits.get(valid_class_id, {})
	var physique: String = str(school_kit.get("build", "athletic"))
	var physique_roll: int = visual_seed % 100
	if physique_roll < 12:
		physique = "athletic"
	elif physique_roll < 20:
		physique = "stocky"
	var combat_proficiency = COMBAT_PROFICIENCY_SCRIPT.new()
	return {
		"id": fighter_id,
		"name": fighter_name,
		"classId": valid_class_id,
		"physique": physique,
		"level": max(1, level),
		"xp": 0,
		"hp": max_hp,
		"maxHp": max_hp,
		"strength": int(stats.get("strength", 4)),
		"technique": int(stats.get("technique", 4)),
		"defense": int(stats.get("defense", 3)),
		"agility": int(stats.get("agility", 4)),
		"reflexes": int(stats.get("reflexes", 4)),
		"perception": int(stats.get("perception", 4)),
		"endurance": int(stats.get("endurance", 4)),
		"vitality": int(stats.get("vitality", 4)),
		"discipline": int(stats.get("discipline", 4)),
		"techniqueName": str(school.get("technique", "Measured Assault")),
		"schoolPassive": str(school.get("passive", "")),
		"feintBonus": maxi(0, int(school.get("feintBonus", 0))),
		"bonds": [],
		"loyalty": 50,
		"fear": 0,
		"freed": false,
		"fallen": false,
		"executed": false,
		"record": "0–0",
		"personalSavings": 0,
		"retirementFund": 0,
		"honorTitle": null,
		"adoptedFamily": null,
		"careerHistory": [],
		"injuries": [],
		"scars": [],
		"skills": [],
		"skillPoints": maxi(0, level - 1),
		"schoolPath": "",
		"skillRanks": {},
		"proficiencies": combat_proficiency.default_state(),
		"career": [],
		"visualSeed": visual_seed
	}

func school_info(class_id: String) -> Dictionary:
	return catalog.get("schools", {}).get(class_id, {})

func skill_nodes(class_id: String) -> Array:
	return catalog.get("classSkillTrees", {}).get(class_id, [])
