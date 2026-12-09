extends SceneTree

const LUDUS_SCENE = preload("res://scenes/ludus.tscn")
const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const CAPTURE_SIZES: Array[Vector2i] = [Vector2i(1600, 900), Vector2i(1920, 1080)]
const OUTPUT_DIRECTORY := "res://art/generated/ui-review"
const REVIEW_CAMPAIGN_STATE: Dictionary = {
	"upgrades": {
		"medicus": 2,
		"kitchen": 1,
		"granary": 1,
		"armory": 1,
		"baths": 0,
		"doctore": 1,
		"barracks": 2
	},
	"season": "summer",
	"weather": "clear"
}

var _database: GameDatabase
var _review_store: Node
var _active_viewport: SubViewport


func _initialize() -> void:
	call_deferred("_capture_resolutions")


func _capture_resolutions() -> void:
	var output_path := ProjectSettings.globalize_path(OUTPUT_DIRECTORY)
	var directory_error := DirAccess.make_dir_recursive_absolute(output_path)
	if directory_error != OK:
		_fail("Could not create Ludus screenshot directory: %s" % error_string(directory_error))
		return

	_database = DATABASE_SCRIPT.new()
	root.add_child(_database)
	await process_frame
	if not _database.is_ready:
		_fail("Could not load real Gladiator sprite data for the Step 6 yard capture.")
		return

	_review_store = STORE_SCRIPT.new()
	root.add_child(_review_store)
	var review_state: Dictionary = _review_store.create_new_campaign(_database)
	review_state["upgrades"] = REVIEW_CAMPAIGN_STATE.get("upgrades", {}).duplicate(true)
	review_state["season"] = "summer"
	review_state["weather"] = "clear"
	review_state["year"] = 1
	review_state["week"] = 3
	review_state["denarii"] = 280
	review_state["food"] = 67
	review_state["morale"] = 84
	review_state["renown"] = 12
	review_state["roster"] = [
		_database.make_fighter("murmillo", "Gaius Varro", "yard-varro", 4),
		_database.make_fighter("retiarius", "Dama of Antioch", "yard-dama", 3),
		_database.make_fighter("thraex", "Cassian", "yard-cassian", 2)
	]

	for capture_size in CAPTURE_SIZES:
		var capture_viewport := SubViewport.new()
		capture_viewport.name = "LudusCaptureViewport_%dx%d" % [capture_size.x, capture_size.y]
		capture_viewport.size = capture_size
		capture_viewport.disable_3d = true
		capture_viewport.transparent_bg = false
		capture_viewport.gui_disable_input = true
		capture_viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		_active_viewport = capture_viewport
		root.add_child(capture_viewport)

		var scene := LUDUS_SCENE.instantiate() as Control
		capture_viewport.add_child(scene)
		scene.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		scene.configure_campaign_state(review_state, _database.sprites)
		await process_frame
		await process_frame
		var interface_layer: Control = scene.call("get_interface_layer")
		if interface_layer == null:
			_fail("Ludus Step 7 interface layer was not created.")
			return
		var campaign_label: Label = interface_layer.call("get_hud_label", "HUD_CampaignDate")
		var treasury_label: Label = interface_layer.call("get_hud_label", "HUD_Treasury")
		var grain_label: Label = interface_layer.call("get_hud_label", "HUD_Grain")
		var morale_label: Label = interface_layer.call("get_hud_label", "HUD_Morale")
		if campaign_label == null or campaign_label.text != "YEAR 1  ·  WEEK 03  ·  SUMMER":
			_fail("Ludus Step 7 HUD date is not bound to the real campaign state.")
			return
		if treasury_label == null or treasury_label.text != "280 DEN.  ·  RENOWN 12":
			_fail("Ludus Step 7 HUD treasury/renown is not bound to the real campaign state.")
			return
		if grain_label == null or grain_label.text != "GRAIN 67":
			_fail("Ludus Step 7 HUD grain is not bound to the real campaign state.")
			return
		if morale_label == null or morale_label.text != "MORALE 84%":
			_fail("Ludus Step 7 HUD morale is not bound to the real campaign state.")
			return
		for view_id in ["estate", "roster", "training", "arena", "skills", "improvements", "market", "stables", "rivals", "legacy"]:
			if interface_layer.call("get_navigation_button", view_id) == null:
				_fail("Ludus Step 7 bottom navigation is missing route %s." % view_id)
				return
		if interface_layer.call("get_advance_week_button") == null:
			_fail("Ludus Step 7 END WEEK action is missing.")
			return
		if interface_layer.call("get_room_hotspot", "tablinum") == null or interface_layer.call("get_room_hotspot", "triclinium") == null:
			_fail("Ludus Step 7 Tablinum/Triclinium hotspots are missing.")
			return
		await RenderingServer.frame_post_draw

		if capture_viewport.size != capture_size or scene.size != Vector2(capture_size):
			_fail("Ludus capture viewport mismatch at %dx%d: viewport=%s scene=%s" % [
				capture_size.x, capture_size.y, str(capture_viewport.size), str(scene.size)
			])
			return
		var expected_scale := 3 if capture_size.x == 1600 else 4
		if scene.call("get_integer_scale") != expected_scale:
			_fail("Expected integer scale %d at %dx%d." % [expected_scale, capture_size.x, capture_size.y])
			return

		var yard: Node = scene.get_node_or_null("TrainingYardLayer")
		if yard == null or int(yard.call("get_fighter_count")) != 3:
			_fail("Ludus Step 6 did not place the three real review roster fighters in the yard.")
			return
		var sorted_ids: Array = yard.call("get_y_sorted_fighter_ids")
		if sorted_ids.size() != 3:
			_fail("Ludus Step 6 did not expose all three roster fighters in Y-sort order.")
			return
		for fighter_id in yard.call("get_visible_fighter_ids"):
			var actor: Node = yard.call("get_fighter_actor", str(fighter_id))
			if actor == null or int(actor.call("get_sprite_foot_offset")) != 0:
				_fail("Ludus Step 6 fighter %s does not meet its rendered foot/shadow contact line." % str(fighter_id))
				return
		var image: Image = capture_viewport.get_texture().get_image()
		if image.is_empty() or image.get_size() != capture_size:
			_fail("Invalid screenshot size at %dx%d." % [capture_size.x, capture_size.y])
			return
		var file_name := "ludus-step6-yard-%dx%d.png" % [capture_size.x, capture_size.y]
		var save_error := image.save_png(output_path.path_join(file_name))
		if save_error != OK:
			_fail("Could not save %s: %s" % [file_name, error_string(save_error)])
			return
		print("LUDUS_STEP6_YARD_CAPTURE_OK size=%dx%d scale=%d fighters=%d file=%s" % [
			capture_size.x, capture_size.y, expected_scale, int(yard.call("get_fighter_count")), file_name
		])
		var step7_file_name := "ludus-step7-interface-%dx%d.png" % [capture_size.x, capture_size.y]
		var step7_save_error := image.save_png(output_path.path_join(step7_file_name))
		if step7_save_error != OK:
			_fail("Could not save %s: %s" % [step7_file_name, error_string(step7_save_error)])
			return
		print("LUDUS_STEP7_INTERFACE_CAPTURE_OK size=%dx%d scale=%d hud=true navigation=true hotspots=true file=%s" % [
			capture_size.x, capture_size.y, expected_scale, step7_file_name
		])
		capture_viewport.queue_free()
		await process_frame
		_active_viewport = null
	await _finish_capture(0)


func _fail(message: String) -> void:
	push_error(message)
	call_deferred("_finish_capture", 1)


func _finish_capture(exit_code: int) -> void:
	if is_instance_valid(_active_viewport):
		_active_viewport.queue_free()
	_active_viewport = null
	if is_instance_valid(_review_store):
		_review_store.queue_free()
	_review_store = null
	if is_instance_valid(_database):
		_database.queue_free()
	_database = null
	await process_frame
	quit(exit_code)
