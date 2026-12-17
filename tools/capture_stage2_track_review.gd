extends SceneTree

const MANIFEST_PATH := "res://data/stage2_atlases.json"
const ANIMATION_DATA_PATH := "res://data/stage2_animations.json"
const OUTPUT_DIRECTORY := "res://art/generated/stage2-track-review"
const SCHOOL_ORDER := ["murmillo", "thraex"]
const TRACK_ORDER := ["guardia", "correr", "tajo", "estocada", "bloqueo", "herido"]
const DISPLAY_SCALE := 2
const HEADER_HEIGHT := 82
const ROW_HEIGHT := 196
const FRAME_START_X := 276
const CELL_GAP := 12
const MARGIN := 24


class TrackReviewCanvas extends Control:
	const DISPLAY_SCALE := 2
	const HEADER_HEIGHT := 82
	const ROW_HEIGHT := 196
	const FRAME_START_X := 276
	const CELL_GAP := 12
	var heading: String = ""
	var rows: Array = []
	var canvas_size: Vector2i = Vector2i.ZERO

	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, Vector2(canvas_size)), Color("#17130f"))
		draw_string(ThemeDB.fallback_font, Vector2(24, 37), heading, HORIZONTAL_ALIGNMENT_LEFT, -1, 23, Color("#eadfc9"))
		draw_string(ThemeDB.fallback_font, Vector2(24, 62), "2x nearest-neighbour  |  cyan = weapon base  |  coral = weapon tip  |  R = cumulative root px", HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color("#ab9b82"))

		for row_index in range(rows.size()):
			var row: Dictionary = rows[row_index]
			var row_y := float(HEADER_HEIGHT + row_index * ROW_HEIGHT)
			draw_rect(Rect2(Vector2(14, row_y), Vector2(canvas_size.x - 28, ROW_HEIGHT - 8)), Color("#211b15"), true)
			draw_rect(Rect2(Vector2(14, row_y), Vector2(canvas_size.x - 28, ROW_HEIGHT - 8)), Color("#51402e"), false, 1.0)

			draw_string(ThemeDB.fallback_font, Vector2(28, row_y + 29), str(row.get("track", "")).to_upper(), HORIZONTAL_ALIGNMENT_LEFT, 230, 18, Color("#e3c28e"))
			draw_string(ThemeDB.fallback_font, Vector2(28, row_y + 52), "%d FRAMES  |  %d ms" % [int(row.get("frames", 0)), int(row.get("total_ms", 0))], HORIZONTAL_ALIGNMENT_LEFT, 230, 12, Color("#c2b29a"))
			var contact_frame := int(row.get("contact_frame_zero_based", -1))
			if contact_frame >= 0:
				draw_string(ThemeDB.fallback_font, Vector2(28, row_y + 76), "CONTACT %d ms" % int(row.get("contact_time_ms", 0)), HORIZONTAL_ALIGNMENT_LEFT, 230, 13, Color("#ff9c65"))
				draw_string(ThemeDB.fallback_font, Vector2(28, row_y + 96), "after SRC frame %02d" % int(row.get("selected_source_indices_zero_based", [])[contact_frame]), HORIZONTAL_ALIGNMENT_LEFT, 230, 11, Color("#d1a98b"))
			else:
				draw_string(ThemeDB.fallback_font, Vector2(28, row_y + 76), "NO HIT MARKER", HORIZONTAL_ALIGNMENT_LEFT, 230, 12, Color("#8e9e83"))

			var cell: Array = row.get("cell_px", [64, 64])
			var card_x := float(FRAME_START_X)
			var card_after_contact_x := -1.0
			var frame_entries: Array = row.get("frames_data", [])
			for frame_index in range(frame_entries.size()):
				var frame_data: Dictionary = frame_entries[frame_index]
				var frame_width := int(cell[0]) * DISPLAY_SCALE
				var frame_height := int(cell[1]) * DISPLAY_SCALE
				var card_width := frame_width + 12.0
				var card := Rect2(Vector2(card_x, row_y + 7), Vector2(card_width, ROW_HEIGHT - 22))
				draw_rect(card, Color("#30271e"), true)
				draw_rect(card, Color("#6c573c"), false, 1.0)
				draw_string(ThemeDB.fallback_font, Vector2(card_x + 6.0, row_y + 23), "OUT %02d" % frame_index, HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color("#d9cbb4"))

				var texture_value: Variant = frame_data.get("texture")
				if texture_value is Texture2D:
					var sprite_rect := Rect2(Vector2(card_x + 6.0, row_y + 27), Vector2(frame_width, frame_height))
					draw_texture_rect(texture_value as Texture2D, sprite_rect, false)
				var base_value: Array = frame_data.get("weapon_base_px", [])
				var tip_value: Array = frame_data.get("weapon_tip_px", [])
				if base_value.size() == 2 and tip_value.size() == 2:
					var base_point := Vector2(card_x + 6.0 + float(base_value[0]) * DISPLAY_SCALE, row_y + 27.0 + float(base_value[1]) * DISPLAY_SCALE)
					var tip_point := Vector2(card_x + 6.0 + float(tip_value[0]) * DISPLAY_SCALE, row_y + 27.0 + float(tip_value[1]) * DISPLAY_SCALE)
					draw_line(base_point, tip_point, Color("#63cbd0"), 2.0, false)
					draw_circle(base_point, 3.0, Color("#63cbd0"))
					draw_circle(tip_point, 3.5, Color("#ff755f"))
					draw_string(ThemeDB.fallback_font, Vector2(card_x + card_width - 42.0, row_y + 23), "R%+d" % int(frame_data.get("root_offset_px", 0)), HORIZONTAL_ALIGNMENT_RIGHT, 38, 9, Color("#86cfd0"))

				draw_string(ThemeDB.fallback_font, Vector2(card_x + 6.0, row_y + 165), "SRC %02d" % int(frame_data.get("source_frame_index_zero_based", -1)), HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color("#d0c0a6"))
				draw_string(ThemeDB.fallback_font, Vector2(card_x + 6.0, row_y + 181), "%d ms  |  T+%d" % [int(frame_data.get("duration_ms", 0)), int(frame_data.get("elapsed_start_ms", 0))], HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color("#a99a84"))

				card_x += card_width + CELL_GAP
				if frame_index == contact_frame:
					card_after_contact_x = card_x - CELL_GAP * 0.5

			if contact_frame >= 0 and card_after_contact_x > 0.0:
				draw_line(Vector2(card_after_contact_x, row_y + 4), Vector2(card_after_contact_x, row_y + ROW_HEIGHT - 18), Color("#ff8456"), 3.0, false)


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var output_path := ProjectSettings.globalize_path(OUTPUT_DIRECTORY)
	var directory_error := DirAccess.make_dir_recursive_absolute(output_path)
	if directory_error != OK:
		push_error("Could not create Stage 2 review output directory: %s" % error_string(directory_error))
		quit(1)
		return

	var manifest_file := FileAccess.open(MANIFEST_PATH, FileAccess.READ)
	if manifest_file == null:
		push_error("Could not open Stage 2 atlas manifest: %s" % MANIFEST_PATH)
		quit(1)
		return
	var parsed: Variant = JSON.parse_string(manifest_file.get_as_text())
	manifest_file.close()
	if not (parsed is Dictionary) or int(parsed.get("schema_version", 0)) != 3:
		push_error("Stage 2 review requires atlas manifest schema_version 3.")
		quit(1)
		return

	var animation_file := FileAccess.open(ANIMATION_DATA_PATH, FileAccess.READ)
	if animation_file == null:
		push_error("Could not open Stage 2 animation geometry data: %s" % ANIMATION_DATA_PATH)
		quit(1)
		return
	var animation_parsed: Variant = JSON.parse_string(animation_file.get_as_text())
	animation_file.close()
	if not (animation_parsed is Dictionary):
		push_error("Stage 2 animation geometry data is not a JSON object.")
		quit(1)
		return
	var animation_schools: Dictionary = animation_parsed.get("schools", {})
	var school_source: Dictionary = parsed.get("schools", {})
	var output_manifest: Dictionary = {
		"schema_version": 1,
		"purpose": "Read-only visual review of the curated Stage 2 runtime frame selections.",
		"source_manifest": MANIFEST_PATH,
		"display_scale": DISPLAY_SCALE,
		"filter": "nearest",
		"geometry_overlay": "cyan=weapon base, coral=weapon tip, R=cumulative root offset in source pixels; approximate hand-annotated data",
		"schools": {}
	}

	for school in SCHOOL_ORDER:
		if not school_source.has(school):
			push_error("Stage 2 atlas manifest is missing school: %s" % school)
			quit(1)
			return
		var track_source: Dictionary = school_source[school].get("tracks", {})
		var rows: Array = []
		var school_metadata: Dictionary = {"sheet": "stage2-track-review-%s.png" % school, "tracks": {}}

		for track in TRACK_ORDER:
			if not track_source.has(track):
				push_error("Stage 2 atlas manifest is missing %s/%s." % [school, track])
				quit(1)
				return
			var entry: Dictionary = track_source[track]
			var cell: Array = entry.get("cell_px", [])
			var frames := int(entry.get("frames", 0))
			var source_frame_count := int(entry.get("source_frame_count", 0))
			var selected_indices: Array = entry.get("selected_source_indices_zero_based", [])
			var durations: Array = entry.get("durations_ms", [])
			if cell.size() != 2 or frames <= 0 or source_frame_count < frames or selected_indices.size() != frames or durations.size() != frames:
				push_error("Invalid frame-selection contract for %s/%s." % [school, track])
				quit(1)
				return
			var cell_width := int(cell[0])
			var cell_height := int(cell[1])
			if (cell_width != 64 and cell_width != 96) or cell_height != 64:
				push_error("Unexpected Stage 2 cell dimensions for %s/%s." % [school, track])
				quit(1)
				return

			var source_path := str(entry.get("path", ""))
			var source_image := Image.load_from_file(source_path)
			if source_image == null or source_image.is_empty():
				push_error("Could not load runtime strip for %s/%s: %s" % [school, track, source_path])
				quit(1)
				return
			source_image.convert(Image.FORMAT_RGBA8)
			if source_image.get_width() != source_frame_count * cell_width or source_image.get_height() != cell_height:
				push_error("Runtime strip dimensions do not match the manifest for %s/%s." % [school, track])
				quit(1)
				return

			var contact_value: Variant = entry.get("contact_frame_zero_based")
			var contact_frame := int(contact_value) if contact_value != null else -1
			var contact_time_value: Variant = entry.get("contact_time_ms")
			if contact_frame < -1 or contact_frame >= frames:
				push_error("Contact frame is outside the curated track for %s/%s." % [school, track])
				quit(1)
				return
			var action_value: Variant = animation_schools.get(school, {}).get("actions", {}).get(track, {})
			var action_entry: Dictionary = action_value if action_value is Dictionary else {}
			var base_points: Array = action_entry.get("weapon_base_by_frame_px", [])
			var tip_points: Array = action_entry.get("weapon_tip_by_frame_px", [])
			var root_offsets: Array = action_entry.get("root_dx_px", [])
			var has_weapon_geometry: bool = track in ["tajo", "estocada"]
			if has_weapon_geometry and (base_points.size() != frames or tip_points.size() != frames or root_offsets.size() != frames):
				push_error("Per-frame attack geometry is incomplete for %s/%s." % [school, track])
				quit(1)
				return

			var running_ms := 0
			var frame_rows: Array = []
			var frame_metadata: Array = []
			var selected_metadata: Array[int] = []
			for output_index in range(frames):
				var source_index := int(selected_indices[output_index])
				var duration_ms := int(durations[output_index])
				if source_index < 0 or source_index >= source_frame_count or duration_ms <= 0:
					push_error("Invalid selected source frame or duration for %s/%s frame %d." % [school, track, output_index])
					quit(1)
					return
				if output_index > 0 and source_index <= int(selected_indices[output_index - 1]):
					push_error("Selected source indices must be unique and ascending for %s/%s." % [school, track])
					quit(1)
					return

				var crop := source_image.get_region(Rect2i(source_index * cell_width, 0, cell_width, cell_height))
				if crop == null or crop.is_empty():
					push_error("Could not crop selected runtime frame %s/%s/%d." % [school, track, source_index])
					quit(1)
					return
				var frame_texture := ImageTexture.create_from_image(crop)
				var frame_row: Dictionary = {
					"texture": frame_texture,
					"source_frame_index_zero_based": source_index,
					"duration_ms": duration_ms,
					"elapsed_start_ms": running_ms
				}
				var frame_map_entry: Dictionary = {
					"output_index_zero_based": output_index,
					"source_frame_index_zero_based": source_index,
					"duration_ms": duration_ms,
					"elapsed_start_ms": running_ms,
					"elapsed_end_ms": running_ms + duration_ms,
					"contact_boundary_after_frame": output_index == contact_frame
				}
				if has_weapon_geometry:
					frame_row["weapon_base_px"] = base_points[output_index]
					frame_row["weapon_tip_px"] = tip_points[output_index]
					frame_row["root_offset_px"] = root_offsets[output_index]
					frame_map_entry["weapon_base_px"] = base_points[output_index]
					frame_map_entry["weapon_tip_px"] = tip_points[output_index]
					frame_map_entry["root_offset_px"] = root_offsets[output_index]
				frame_rows.append(frame_row)
				selected_metadata.append(source_index)
				frame_metadata.append(frame_map_entry)
				running_ms += duration_ms

			if int(entry.get("total_ms", -1)) != running_ms:
				push_error("Track duration total is inconsistent for %s/%s." % [school, track])
				quit(1)
				return
			if contact_frame >= 0:
				var expected_contact_ms := 0
				for frame_index in range(contact_frame + 1):
					expected_contact_ms += int(durations[frame_index])
				if contact_time_value == null or int(contact_time_value) != expected_contact_ms:
					push_error("Contact timestamp does not match the frame boundary for %s/%s." % [school, track])
					quit(1)
					return
			elif contact_time_value != null:
				push_error("A track without a contact frame must not declare a contact time: %s/%s." % [school, track])
				quit(1)
				return

			var engine_target: Dictionary = entry.get("engine_target", {})
			if str(engine_target.get("playback", "")) != "direct" or engine_target.get("durations_ms", []) != durations or int(engine_target.get("total_ms", -1)) != running_ms:
				push_error("Engine playback values are not aligned with the manifest for %s/%s." % [school, track])
				quit(1)
				return

			rows.append({
				"track": track,
				"cell_px": cell,
				"frames": frames,
				"total_ms": running_ms,
				"contact_frame_zero_based": contact_frame,
				"contact_time_ms": int(contact_time_value) if contact_time_value != null else 0,
				"selected_source_indices_zero_based": selected_metadata,
				"frames_data": frame_rows
			})
			school_metadata["tracks"][track] = {
				"source_strip": source_path,
				"cell_px": cell,
				"frame_count": frames,
				"source_frame_count": source_frame_count,
				"selected_source_indices_zero_based": selected_metadata,
				"durations_ms": durations,
				"total_ms": running_ms,
				"contact_frame_zero_based": contact_frame if contact_frame >= 0 else null,
				"contact_time_ms": int(contact_time_value) if contact_time_value != null else null,
				"frame_map": frame_metadata
			}

		var sheet_name := "stage2-track-review-%s.png" % school
		var sheet_width := FRAME_START_X + MARGIN
		for row_value in rows:
			var row: Dictionary = row_value
			var cell: Array = row.get("cell_px", [64, 64])
			var frame_count := int(row.get("frames", 0))
			var frame_width := int(cell[0]) * DISPLAY_SCALE + 12
			sheet_width = maxi(sheet_width, FRAME_START_X + frame_count * frame_width + maxi(0, frame_count - 1) * CELL_GAP + MARGIN)
		var sheet_height := HEADER_HEIGHT + rows.size() * ROW_HEIGHT + MARGIN
		var render_error := await _render_school_sheet(school, rows, Vector2i(sheet_width, sheet_height), output_path.path_join(sheet_name))
		if render_error != OK:
			push_error("Failed to render %s review sheet: %s" % [school, error_string(render_error)])
			quit(1)
			return
		school_metadata["sheet"] = sheet_name
		output_manifest["schools"][school] = school_metadata
		print("STAGE2_TRACK_REVIEW_OK school=%s tracks=%d sheet=%s size=%dx%d" % [school, rows.size(), sheet_name, sheet_width, sheet_height])

	var metadata_file := FileAccess.open(output_path.path_join("stage2-track-review.json"), FileAccess.WRITE)
	if metadata_file == null:
		push_error("Could not write Stage 2 review metadata.")
		quit(1)
		return
	metadata_file.store_string(JSON.stringify(output_manifest, "\t"))
	metadata_file.close()
	print("STAGE2_TRACK_REVIEW_ALL_PASSED schools=%d tracks_per_school=%d output=%s" % [SCHOOL_ORDER.size(), TRACK_ORDER.size(), OUTPUT_DIRECTORY])
	quit(0)


func _render_school_sheet(school: String, rows: Array, sheet_size: Vector2i, output_file: String) -> Error:
	var viewport := SubViewport.new()
	viewport.size = sheet_size
	viewport.disable_3d = true
	viewport.transparent_bg = false
	viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	root.add_child(viewport)

	var canvas := TrackReviewCanvas.new()
	canvas.heading = "BLOOD & LAUREL  /  STAGE 2 FRAME REVIEW  /  " + school.to_upper()
	canvas.rows = rows
	canvas.canvas_size = sheet_size
	canvas.position = Vector2.ZERO
	canvas.size = Vector2(sheet_size)
	canvas.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	viewport.add_child(canvas)

	await process_frame
	await process_frame
	await RenderingServer.frame_post_draw
	var review_image: Image = viewport.get_texture().get_image()
	var save_result := FAILED
	if review_image != null and not review_image.is_empty() and review_image.get_width() == sheet_size.x and review_image.get_height() == sheet_size.y:
		save_result = review_image.save_png(output_file)
	viewport.queue_free()
	await process_frame
	return save_result
