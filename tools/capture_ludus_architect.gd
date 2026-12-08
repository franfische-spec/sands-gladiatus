extends SceneTree

const LUDUS_SCENE = preload("res://scenes/ludus.tscn")
const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const CAPTURE_SIZES: Array[Vector2i] = [Vector2i(1600, 900), Vector2i(1920, 1080)]
const OUTPUT_DIRECTORY := "res://art/generated/ui-review"

var _database: GameDatabase


func _initialize() -> void:
	call_deferred("_capture")


func _capture() -> void:
	var output_path := ProjectSettings.globalize_path(OUTPUT_DIRECTORY)
	var directory_error := DirAccess.make_dir_recursive_absolute(output_path)
	if directory_error != OK:
		_fail("Could not create architect capture directory: %s" % error_string(directory_error))
		return
	_database = DATABASE_SCRIPT.new()
	root.add_child(_database)
	await process_frame
	if not _database.is_ready:
		_fail("Architect capture could not load the real gladiator database.")
		return
	var schools: Array[String] = ["murmillo", "retiarius", "thraex", "hoplomachus", "secutor", "provocator", "laquearius", "dimachaerus"]
	var fighters: Array[Dictionary] = []
	for index in range(50):
		fighters.append(_database.make_fighter(schools[index % schools.size()], "Gladiator %02d" % (index + 1), "architect-review-%02d" % (index + 1), 2 + posmod(index, 5)))
	var review_state := {
		"year": 4, "week": 21, "season": "summer", "weather": "clear",
		"denarii": 1840, "renown": 92, "morale": 86, "food": 140,
		"upgrades": {"medicus": 2, "kitchen": 2, "granary": 1, "armory": 2, "baths": 1, "doctore": 2, "barracks": 2},
		"ludusBuildings": {"sanctuary": 1, "privateChambers": 4, "hallOfChampions": 1, "palusLine": 3, "logCarry": 2, "footworkLanes": 1, "shieldWall": 1},
		"yardExpansionLevel": 7,
		"privateChamberAssignments": {"architect-review-01": 0, "architect-review-02": 1},
		"roster": fighters
	}
	for capture_size in CAPTURE_SIZES:
		var viewport := SubViewport.new()
		viewport.name = "LudusArchitectExpansion_%dx%d" % [capture_size.x, capture_size.y]
		viewport.size = capture_size
		viewport.disable_3d = true
		viewport.transparent_bg = false
		viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		root.add_child(viewport)
		var scene := LUDUS_SCENE.instantiate() as Control
		viewport.add_child(scene)
		scene.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		scene.call("configure_campaign_state", review_state, _database.sprites)
		await process_frame
		await process_frame
		await RenderingServer.frame_post_draw
		var expected_scale := 3 if capture_size.x == 1600 else 4
		if int(scene.call("get_integer_scale")) != expected_scale:
			_fail("Architect capture lost integer scaling at %dx%d." % [capture_size.x, capture_size.y])
			return
		var architect: Node2D = scene.call("get_tribune_element", "Architect")
		var domina: Node2D = scene.call("get_tribune_element", "Domina")
		if architect == null or domina == null or architect.position.x <= domina.position.x:
			_fail("Architect was not rendered beside the Domina.")
			return
		var yard: Node = scene.call("get_yard_layer")
		if yard == null or int(yard.call("get_fighter_capacity")) != 50 or int(yard.call("get_fighter_count")) != 50:
			_fail("Expanded yard did not show all fifty real gladiators.")
			return
		if int(yard.call("get_omitted_fighter_count")) != 0:
			_fail("Expanded yard omitted eligible fighters.")
			return
		if int(yard.call("get_compact_fighter_count")) != 50:
			_fail("Maximum-capacity preview did not keep all fifty fighters in compact pixel form.")
			return
		var image: Image = viewport.get_texture().get_image()
		if image.is_empty() or image.get_size() != capture_size:
			_fail("Invalid expanded yard screenshot at %dx%d." % [capture_size.x, capture_size.y])
			return
		var filename := "ludus-step8-architect-expansion-%dx%d.png" % [capture_size.x, capture_size.y]
		var save_error := image.save_png(output_path.path_join(filename))
		if save_error != OK:
			_fail("Could not save screenshot %s: %s" % [filename, error_string(save_error)])
			return
		print("LUDUS_ARCHITECT_EXPANSION_CAPTURE_OK size=%dx%d scale=%d fighters=50 capacity=50" % [capture_size.x, capture_size.y, expected_scale])
		viewport.queue_free()
		await process_frame
	quit(0)


func _fail(message: String) -> void:
	push_error(message)
	quit(1)
