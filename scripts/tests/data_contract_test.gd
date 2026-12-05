extends SceneTree

func _initialize() -> void:
	var database := load("res://scripts/game_database.gd").new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		push_error("Godot data catalog failed: %s" % str(database.load_errors))
		quit(1)
		return
	assert(database.catalog.get("schoolTreeNodeCount") == 350)
	assert(database.school_ids().size() == 16)
	assert(database.mythology.get("deities", {}).size() == 15)
	assert(database.sprites.get("poseFrames", []).size() == 24)
	print("DATA CONTRACT OK: 16 schools / 350 skill nodes / 15 deities / 24 pixel poses")
	quit(0)
