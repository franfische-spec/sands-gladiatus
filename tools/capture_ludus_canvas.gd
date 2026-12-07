extends SceneTree

const LUDUS_SCENE = preload("res://scenes/ludus.tscn")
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
	}
}

func _initialize() -> void:
	call_deferred("_capture_resolutions")

func _capture_resolutions() -> void:
	var output_path := ProjectSettings.globalize_path(OUTPUT_DIRECTORY)
	var directory_error := DirAccess.make_dir_recursive_absolute(output_path)
	if directory_error != OK:
		_fail("Could not create Ludus screenshot directory: %s" % error_string(directory_error))
		return

	for capture_size in CAPTURE_SIZES:
		var capture_viewport := SubViewport.new()
		capture_viewport.name = "LudusCaptureViewport_%dx%d" % [capture_size.x, capture_size.y]
		capture_viewport.size = capture_size
		capture_viewport.disable_3d = true
		capture_viewport.transparent_bg = false
		capture_viewport.gui_disable_input = true
		capture_viewport.render_target_update_mode = SubViewport.UPDATE_ONCE
		root.add_child(capture_viewport)

		var scene := LUDUS_SCENE.instantiate() as Control
		capture_viewport.add_child(scene)
		scene.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		scene.configure_campaign_state(REVIEW_CAMPAIGN_STATE)
		await process_frame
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

		var image: Image = capture_viewport.get_texture().get_image()
		if image.is_empty() or image.get_size() != capture_size:
			_fail("Invalid screenshot size at %dx%d." % [capture_size.x, capture_size.y])
			return
		var file_name := "ludus-ground-floor-step5-%dx%d.png" % [capture_size.x, capture_size.y]
		var save_error := image.save_png(output_path.path_join(file_name))
		if save_error != OK:
			_fail("Could not save %s: %s" % [file_name, error_string(save_error)])
			return
		print("LUDUS_GROUND_FLOOR_STEP5_CAPTURE_OK size=%dx%d scale=%d file=%s" % [
			capture_size.x, capture_size.y, expected_scale, file_name
		])
		capture_viewport.queue_free()
		await process_frame
	quit(0)

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
