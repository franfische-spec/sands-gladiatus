extends SceneTree

const LIB = preload("res://scripts/combat_animation_library.gd")
const COMBAT = preload("res://scripts/combat_simulator.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	for school in ["murmillo", "thraex"]:
		if LIB.total_duration_ms(school, "tajo") != 470:
			failures.append("%s Tajo duration diverged from the exact Stage 2 spec." % school)
		if LIB.contact_time_ms(school, "tajo") != 280:
			failures.append("%s Tajo contact was not aligned to the final wind-up frame." % school)
		if LIB.frame_index(school, "tajo", 279.0) != 4 or LIB.frame_index(school, "tajo", 280.0) != 5:
			failures.append("%s Tajo did not cross the C marker at the exact authored boundary." % school)
		if LIB.total_duration_ms(school, "estocada") != 490:
			failures.append("%s Estocada duration diverged from the exact Stage 2 spec." % school)
		if LIB.frame_index(school, "estocada", 299.0) != 4 or LIB.frame_index(school, "estocada", 300.0) != 5:
			failures.append("%s Estocada did not cross the C marker at the exact authored boundary." % school)
	var sim = COMBAT.new()
	var left := Vector2(0.0, 0.0)
	var right := Vector2(58.0, 0.0)
	var geometry: Dictionary = LIB.contact_geometry("murmillo", "tajo")
	if geometry.is_empty():
		failures.append("Murmillo Tajo contact geometry was not loaded.")
	else:
		var base: Array = geometry.get("weapon_base_px", [])
		var tip: Array = geometry.get("weapon_tip_px", [])
		var box: Array = geometry.get("target_hurtbox_px", [])
		var scale_units := LIB.simulation_units_per_pixel()
		var start := left + Vector2((float(base[0]) - 32.0) * scale_units, (float(base[1]) - 60.0) * scale_units)
		var finish := left + Vector2((float(tip[0]) - 32.0) * scale_units, (float(tip[1]) - 60.0) * scale_units)
		var rect := Rect2(right + Vector2((float(box[0]) - 32.0) * scale_units, (float(box[1]) - 60.0) * scale_units), Vector2((float(box[2]) - float(box[0])) * scale_units, (float(box[3]) - float(box[1])) * scale_units))
		if not sim._stage2_segment_intersects_rect(start, finish, rect.grow(float(geometry.get("radius_px", 1.5)) * scale_units)):
			failures.append("Murmillo Tajo weapon segment did not intersect the test defender's authored hitbox.")
		if sim._stage2_segment_intersects_rect(start, finish, Rect2(Vector2(220.0, 180.0), Vector2(30.0, 40.0))):
			failures.append("Murmillo Tajo weapon segment incorrectly intersected a distant target.")
	if failures.is_empty():
		print("STAGE 2 CONTACT TESTS PASSED")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
