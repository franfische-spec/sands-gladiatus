extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const RENDERER_SCRIPT = preload("res://scripts/pixel_template_renderer.gd")
const OUTPUT_PATH := "res://art/generated/gladiator-atlas-32x40.png"
const OUTPUT_PHYSIQUE_PATH := "res://art/generated/gladiator-physique-review-atlas-32x40.png"
const OUTPUT_LOCOMOTION_PATH := "res://art/generated/gladiator-locomotion-review-atlas-32x40.png"
const OUTPUT_SILHOUETTE_PATH := "res://art/generated/gladiator-silhouette-review-atlas-32x40.png"
const OUTPUT_IMPACT_PATH := "res://art/generated/gladiator-impact-review-atlas-32x40.png"
const PHYSIQUE_PROFILES := ["lean", "athletic", "stocky", "heavy"]
const CELL_WIDTH := 32
const CELL_HEIGHT := 40

func _initialize() -> void:
	call_deferred("_export_atlas")

func _export_atlas() -> void:
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		push_error("Cannot export sprites: data database failed validation: %s" % str(database.load_errors))
		await _finish_export(database, 1)
		return
	var renderer = RENDERER_SCRIPT.new()
	renderer.configure(database.sprites)
	var schools: Array[String] = database.school_ids()
	var pose_frames: Array = database.sprites.get("templates", {}).get("frames", [])
	if schools.size() != 16 or pose_frames.size() != 24:
		push_error("Atlas contract must remain 16 schools × 24 frames.")
		await _finish_export(database, 1)
		return
	var atlas_width := CELL_WIDTH * pose_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for row in range(schools.size()):
		var school_id := schools[row]
		var fighter := {
			"id": "atlas-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40,
			"injured": 0
		}
		for frame_index in range(pose_frames.size()):
			var frame: Image = renderer.render_frame(fighter, frame_index, false)
			atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(frame_index * CELL_WIDTH, row * CELL_HEIGHT))
	var output_directory := ProjectSettings.globalize_path("res://art/generated")
	var make_directory := DirAccess.make_dir_recursive_absolute(output_directory)
	if make_directory != OK and make_directory != ERR_ALREADY_EXISTS:
		push_error("Could not create the generated art directory: %s" % error_string(make_directory))
		await _finish_export(database, 1)
		return
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_PATH))
	if error != OK:
		push_error("Could not write the native pixel atlas: %s" % error_string(error))
		await _finish_export(database, 1)
		return
	print("NATIVE PIXEL ATLAS EXPORTED: %s" % OUTPUT_PATH)
	print("ATLAS: %d×%d px · %d schools · %d frames per school · %d cells" % [
		atlas_width, atlas_height, schools.size(), pose_frames.size(), schools.size() * pose_frames.size()
	])
	var physique_error := _export_physique_review_atlas(renderer, schools, pose_frames)
	if physique_error != OK:
		push_error("Could not export the physique review atlas: %s" % error_string(physique_error))
		await _finish_export(database, 1)
		return
	var locomotion_frames: Array = database.sprites.get("templates", {}).get("locomotionFrames", [])
	var retreat_frames: Array = database.sprites.get("templates", {}).get("retreatFrames", [])
	if locomotion_frames.size() != 8 or retreat_frames.size() != 8:
		push_error("Movement review requires eight forward and eight retreat gait frames.")
		await _finish_export(database, 1)
		return
	var locomotion_error := _export_locomotion_review_atlas(renderer, schools, locomotion_frames, retreat_frames)
	if locomotion_error != OK:
		push_error("Could not export the locomotion review atlas: %s" % error_string(locomotion_error))
		await _finish_export(database, 1)
		return
	var silhouette_error := _export_silhouette_review_atlas(renderer, schools)
	if silhouette_error != OK:
		push_error("Could not export the silhouette review atlas: %s" % error_string(silhouette_error))
		await _finish_export(database, 1)
		return
	var impact_frames: Array = database.sprites.get("templates", {}).get("impactFrames", [])
	if impact_frames.size() != 6:
		push_error("Impact review requires six authored hit, stagger and knockdown poses.")
		await _finish_export(database, 1)
		return
	var impact_error := _export_impact_review_atlas(renderer, schools, impact_frames)
	if impact_error != OK:
		push_error("Could not export the impact review atlas: %s" % error_string(impact_error))
		await _finish_export(database, 1)
		return
	await _finish_export(database, 0)

func _export_physique_review_atlas(renderer, schools: Array[String], pose_frames: Array) -> int:
	var atlas_width := CELL_WIDTH * pose_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size() * PHYSIQUE_PROFILES.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		for physique_index in range(PHYSIQUE_PROFILES.size()):
			var physique_id: String = PHYSIQUE_PROFILES[physique_index]
			var fighter := {
				"id": "physique-review-%s-%s" % [school_id, physique_id],
				"classId": school_id,
				"physique": physique_id,
				"gear": {},
				"hp": 40,
				"maxHp": 40,
				"injured": 0
			}
			var row := school_index * PHYSIQUE_PROFILES.size() + physique_index
			for frame_index in range(pose_frames.size()):
				var frame: Image = renderer.render_frame(fighter, frame_index, false)
				atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(frame_index * CELL_WIDTH, row * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_PHYSIQUE_PATH))
	if error != OK:
		return error
	print("PHYSIQUE REVIEW ATLAS EXPORTED: %s" % OUTPUT_PHYSIQUE_PATH)
	print("PHYSIQUE REVIEW: %d×%d px · %d schools · %d physiques per school · %d cells" % [
		atlas_width, atlas_height, schools.size(), PHYSIQUE_PROFILES.size(),
		schools.size() * PHYSIQUE_PROFILES.size() * pose_frames.size()
	])
	return OK

func _export_locomotion_review_atlas(renderer, schools: Array[String], locomotion_frames: Array, retreat_frames: Array) -> int:
	if locomotion_frames.size() != 8 or retreat_frames.size() != 8:
		return ERR_INVALID_DATA
	var movement_frames: Array = locomotion_frames.duplicate()
	movement_frames.append_array(retreat_frames)
	var atlas_width := CELL_WIDTH * movement_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "locomotion-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40,
			"injured": 0
		}
		for gait_index in range(movement_frames.size()):
			var frame: Image = renderer.render_frame(fighter, 0, false, movement_frames[gait_index])
			atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(gait_index * CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_LOCOMOTION_PATH))
	if error != OK:
		return error
	print("LOCOMOTION REVIEW ATLAS EXPORTED: %s" % OUTPUT_LOCOMOTION_PATH)
	print("LOCOMOTION REVIEW: %d×%d px · %d schools · %d forward + %d retreat poses per school · %d cells" % [
		atlas_width, atlas_height, schools.size(), locomotion_frames.size(), retreat_frames.size(), schools.size() * movement_frames.size()
	])
	return OK

func _export_impact_review_atlas(renderer, schools: Array[String], impact_frames: Array) -> int:
	if schools.size() != 16 or impact_frames.size() != 6:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH * impact_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "impact-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40
		}
		for impact_index in range(impact_frames.size()):
			var frame: Image = renderer.render_frame(fighter, 0, false, impact_frames[impact_index])
			atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(impact_index * CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_IMPACT_PATH))
	if error != OK:
		return error
	print("IMPACT REVIEW ATLAS EXPORTED: %s" % OUTPUT_IMPACT_PATH)
	print("IMPACT REVIEW: %d×%d px · %d schools · %d response/knockdown poses" % [
		atlas_width, atlas_height, schools.size(), impact_frames.size()
	])
	return OK

func _export_silhouette_review_atlas(renderer, schools: Array[String]) -> int:
	if schools.size() != 16:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH * 2
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "silhouette-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40
		}
		var guard_shape: Image = renderer.render_silhouette(fighter, 0)
		var attack_shape: Image = renderer.render_silhouette(fighter, 12)
		atlas.blit_rect(guard_shape, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(0, school_index * CELL_HEIGHT))
		atlas.blit_rect(attack_shape, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_SILHOUETTE_PATH))
	if error != OK:
		return error
	print("SILHOUETTE REVIEW ATLAS EXPORTED: %s" % OUTPUT_SILHOUETTE_PATH)
	print("SILHOUETTE REVIEW: %d×%d px · %d schools · guard + strike silhouettes" % [
		atlas_width, atlas_height, schools.size()
	])
	return OK


func _finish_export(database: Node, exit_code: int) -> void:
	database.queue_free()
	await process_frame
	quit(exit_code)
