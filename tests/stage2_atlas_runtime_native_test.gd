extends SceneTree

const ATLAS = preload("res://scripts/stage2_atlas_library.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	for school in ["murmillo", "thraex"]:
		for track in ["guardia", "correr", "tajo", "estocada", "bloqueo", "herido"]:
			var profile := ATLAS.track_profile(school, track)
			var texture := ATLAS.track_texture(school, track)
			var cell := ATLAS.cell_size(school, track)
			var expected_frames := ATLAS.frame_count(school, track)
			if profile.is_empty() or texture == null:
				failures.append("%s/%s atlas profile or texture did not load." % [school, track])
				continue
			if texture.get_width() != cell.x * expected_frames or texture.get_height() != cell.y:
				failures.append("%s/%s texture dimensions do not match its manifest cell grid." % [school, track])
			if ATLAS.pivot_px(school, track) != Vector2(32.0, 60.0):
				failures.append("%s/%s pivot is not (32,60)." % [school, track])
		if ATLAS.frame_index(school, "tajo", 279.0) != 6 or ATLAS.frame_index(school, "tajo", 280.0) != 7:
			failures.append("%s Tajo derived frames do not cross the P246 280ms contact boundary." % school)
		if ATLAS.frame_index(school, "estocada", 299.0) != 6 or ATLAS.frame_index(school, "estocada", 300.0) != 7:
			failures.append("%s Estocada derived frames do not cross the P246 300ms contact boundary." % school)
		if ATLAS.frame_index(school, "bloqueo", 39.0) != 2 or ATLAS.frame_index(school, "bloqueo", 40.0) != 3:
			failures.append("%s Bloqueo does not cross its P246 40ms contact boundary." % school)
		if ATLAS.frame_index(school, "guardia", 54.0) != 0 or ATLAS.frame_index(school, "guardia", 55.0) != 1:
			failures.append("%s Guardia time-warp does not preserve its six 110ms engine frames." % school)
		if ATLAS.frame_index(school, "correr", 34.0) != 0 or ATLAS.frame_index(school, "correr", 35.0) != 1:
			failures.append("%s Correr time-warp does not preserve its eight 70ms engine frames." % school)
		if ATLAS.total_duration_ms(school, "herido") != 360.0 or ATLAS.frame_index(school, "herido", 360.0) != 9:
			failures.append("%s Herido time-warp does not finish on the 360ms engine clock." % school)
	if failures.is_empty():
		print("STAGE 2 DERIVED ATLAS RUNTIME TESTS PASSED: 12 strips, 2 schools, 280/300/40ms contact boundaries.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
