extends SceneTree

const LIB = preload("res://scripts/combat_animation_library.gd")
const COMBAT = preload("res://scripts/combat_simulator.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	for school in ["murmillo", "thraex"]:
		for action in ["tajo", "estocada"]:
			var contact_ms := LIB.contact_time_ms(school, action)
			var total_ms := LIB.total_duration_ms(school, action)
			var contact_frame := LIB.frame_index(school, action, float(contact_ms))
			if contact_frame != 5:
				failures.append("%s %s contact must activate curated output frame 5 at %d ms." % [school, action, contact_ms])
			var static_geometry := LIB.contact_geometry(school, action)
			var frame_geometry := LIB.frame_contact_geometry(school, action, contact_frame)
			if frame_geometry.is_empty():
				failures.append("%s %s frame-specific contact geometry did not load." % [school, action])
			else:
				if frame_geometry.get("weapon_base_px", []) != static_geometry.get("weapon_base_px", []):
					failures.append("%s %s contact base diverged from the approved P246 pose." % [school, action])
				if frame_geometry.get("weapon_tip_px", []) != static_geometry.get("weapon_tip_px", []):
					failures.append("%s %s contact tip diverged from the approved P246 pose." % [school, action])
				if int(frame_geometry.get("frame_index_zero_based", -1)) != contact_frame:
					failures.append("%s %s geometry reports an incorrect frame index." % [school, action])

			var actor := {
				"classId": school,
				"stage2AttackAction": action,
				"stage2AttackElapsedMs": 0.0,
				"stage2Facing": 1,
				"facing": 1,
				"x": 100.0,
				"y": 0.0
			}
			var simulator = COMBAT.new()
			simulator._advance_stage2_attack_animation(actor, float(contact_ms) / 1000.0)
			var contact_root := LIB.root_dx_px(school, action, contact_frame)
			var expected_contact_x := 100.0 + contact_root * LIB.simulation_units_per_pixel()
			if absf(float(actor.get("x", 0.0)) - expected_contact_x) > 0.001:
				failures.append("%s %s actor did not reach the authored contact-frame root offset." % [school, action])
			simulator._advance_stage2_attack_animation(actor, float(total_ms - contact_ms) / 1000.0)
			if absf(float(actor.get("x", 0.0)) - 100.0) > 0.001:
				failures.append("%s %s root offset did not return to the starting x-position." % [school, action])

	var combat := COMBAT.new()
	var geometry: Dictionary = LIB.frame_contact_geometry("murmillo", "tajo", 5)
	if geometry.is_empty():
		failures.append("Murmillo Tajo contact-frame geometry was not available.")
	else:
		var base: Array = geometry.get("weapon_base_px", [])
		var tip: Array = geometry.get("weapon_tip_px", [])
		var box: Array = geometry.get("target_hurtbox_px", [])
		var scale_units := LIB.simulation_units_per_pixel()
		var start := Vector2((float(base[0]) - 32.0) * scale_units, (float(base[1]) - 60.0) * scale_units)
		var finish := Vector2((float(tip[0]) - 32.0) * scale_units, (float(tip[1]) - 60.0) * scale_units)
		var rect := Rect2(Vector2(58.0 + (float(box[0]) - 32.0) * scale_units, (float(box[1]) - 60.0) * scale_units), Vector2((float(box[2]) - float(box[0])) * scale_units, (float(box[3]) - float(box[1])) * scale_units))
		if not combat._stage2_segment_intersects_rect(start, finish, rect.grow(float(geometry.get("radius_px", 1.5)) * scale_units)):
			failures.append("Murmillo Tajo contact-frame weapon segment did not intersect the test target hurtbox.")
		if combat._stage2_segment_intersects_rect(start, finish, Rect2(Vector2(220.0, 180.0), Vector2(30.0, 40.0))):
			failures.append("Murmillo Tajo contact-frame segment incorrectly intersected a distant target.")

	if failures.is_empty():
		print("STAGE 2 CONTACT TESTS PASSED")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
