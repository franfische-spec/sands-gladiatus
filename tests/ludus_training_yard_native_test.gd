extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const LUDUS_SCENE = preload("res://scenes/ludus.tscn")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Native Step 6 yard could not load the game database: %s" % str(database.load_errors))
		return
	print("STEP6_DB_READY")

	var scene := LUDUS_SCENE.instantiate() as Control
	root.add_child(scene)
	await process_frame
	var state := {
		"season": "summer",
		"weather": "clear",
		"roster": [
			database.make_fighter("murmillo", "Yard Murmillo", "yard-test-murmillo", 4)
		]
	}
	scene.call("configure_campaign_state", state, database.sprites)
	await process_frame
\tvar yard: Node = scene.call("get_yard_layer")
	if yard == null or int(yard.call("get_fighter_count")) != 1:
		failures.append("Native Step 6 yard did not render a real campaign gladiator.")
	else:
		var retreat_station: Dictionary = yard.call("_station_for_roster_index", 9, 12, false)
		var compact_retreat_station: Dictionary = yard.call("_station_for_roster_index", 10, 40, true)
		if str(retreat_station.get("pose", "")) != "retreat":
			failures.append("The starter courtyard routine rotation omitted the retreat/footwork loop.")
		if str(compact_retreat_station.get("pose", "")) != "retreat" or not bool(compact_retreat_station.get("compact", false)):
			failures.append("Expanded compact rosters did not preserve the retreat/footwork loop.")
		var sort_layer := yard.call("get_y_sort_layer") as Node2D
		if sort_layer == null or not sort_layer.y_sort_enabled:
			failures.append("Native Step 6 fighter layer is not depth-sorted by Y.")
		var sorted_ids: Array = yard.call("get_y_sorted_fighter_ids")
		if sorted_ids != ["yard-test-murmillo"]:
			failures.append("Native Step 6 roster is not returned in stable Y-sort order.")
		if int(yard.call("get_compact_fighter_count")) != 0:
			failures.append("A starter Ludus with one fighter should retain the original full-size preview.")
		var actor: Node = yard.call("get_fighter_actor", "yard-test-murmillo")
		if actor == null:
			failures.append("Native Step 6 yard omitted its live roster fighter.")
		else:
			if actor.call("get_preview_size") != Vector2i(32, 40):
				failures.append("A starter Ludus did not retain its full-size 32x40 fighter preview.")
			var fighter := actor.get_node_or_null("PixelFighter") as Node2D
			if fighter == null or fighter.scale != Vector2.ONE:
				failures.append("Native Step 6 fighter is not rendered at exact 1x logical scale.")
			elif fighter.get("textures").size() > 8:
				failures.append("Native Step 6 yard precomputed unused combat frames.")
			if not bool(actor.call("has_contact_shadow")):
				failures.append("Native Step 6 fighter is missing its contact shadow.")
			if int(actor.call("get_sprite_foot_offset")) != 0:
				failures.append("Native Step 6 fighter feet do not meet the rendered shadow/sand contact line.")
		if yard.get_node_or_null("Stables") != null:
			failures.append("Stables appeared in the Ludus courtyard instead of remaining a separate screen.")

	var summer_texture := yard.call("get_yard_texture") as ImageTexture if yard != null else null
	if summer_texture == null or summer_texture.get_width() != 480 or summer_texture.get_height() != 78:
		failures.append("Native Step 6 yard is not authored on the 480x78 logical floor strip.")
	else:
		var summer_image: Image = summer_texture.get_image()
		yard.call("set_environment", "winter", "clear")
		var winter_texture := yard.call("get_yard_texture") as ImageTexture
		if winter_texture == null or _count_different_pixels(summer_image, winter_texture.get_image()) < 150:
			failures.append("Native Step 6 yard seasonal palette did not update.")
	scene.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("STEP6_NATIVE_YARD_PASSED fighters=1 scale=1x y_sort=true foot_contact=true seasonal=true")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _count_different_pixels(first: Image, second: Image) -> int:
	var count := 0
	for y in range(78):
		for x in range(480):
			if first.get_pixel(x, y) != second.get_pixel(x, y):
				count += 1
	return count

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
