extends SceneTree

const ARENA_STAGE_SCRIPT = preload("res://scripts/arena_stage.gd")
const OVERLAY_SCRIPT = preload("res://scripts/arena_status_overlay.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var stage = ARENA_STAGE_SCRIPT.new()
	root.add_child(stage)
	await process_frame
	var overlay = stage.get_node_or_null("CombatantStatusOverlay")
	if overlay == null:
		failures.append("ArenaStage did not create its combatant status overlay.")
	else:
		if int(overlay.z_index) < 1000:
			failures.append("Combatant status bars must render above fighter sprites.")
		if overlay.mouse_filter != Control.MOUSE_FILTER_IGNORE:
			failures.append("Combatant status overlay must not block Arena input.")
		var actors: Array[Dictionary] = [
			{"id": "blue-1", "center": Vector2(120.0, 180.0), "hp": 25.0, "maxHp": 50.0, "stamina": 140.0, "maxStamina": 100.0, "isEnemy": false, "barWidth": 48.0},
			{"id": "red-1", "center": Vector2(340.0, 205.0), "hp": -5.0, "maxHp": 100.0, "stamina": 25.0, "maxStamina": 100.0, "isEnemy": true, "barWidth": 36.0},
			{"center": Vector2(500.0, 220.0), "hp": 10.0, "maxHp": 10.0}
		]
		overlay.set_statuses(actors)
		var snapshot: Array = overlay.status_snapshot()
		if snapshot.size() != 2:
			failures.append("Overlay must ignore malformed actors without IDs.")
		else:
			var blue: Dictionary = snapshot[0]
			var red: Dictionary = snapshot[1]
			if not is_equal_approx(float(blue.get("healthRatio", -1.0)), 0.5) or not is_equal_approx(float(blue.get("staminaRatio", -1.0)), 1.0):
				failures.append("Health and stamina ratios must reflect live values and clamp at 100 percent.")
			if bool(blue.get("enemy", true)) or not is_equal_approx(float(blue.get("barWidth", 0.0)), 48.0):
				failures.append("Friendly side and 4x team bar width were not preserved.")
			if not is_equal_approx(float(red.get("healthRatio", -1.0)), 0.0) or not is_equal_approx(float(red.get("staminaRatio", -1.0)), 0.25):
				failures.append("Empty health and partial stamina must normalize to safe ratios.")
			if not bool(red.get("enemy", false)):
				failures.append("Enemy side marker was not preserved.")
		overlay.clear_statuses()
		if not overlay.status_snapshot().is_empty():
			failures.append("Clearing fighters must remove all stale combatant bars.")
		# P271 placement regression: nearest clear row for an 80px plate at (200,180).
		# Grown plate rects occupy Rect2((156,176),(88,22)) at the home row.
		var no_occupied: Array[Rect2] = []
		var free_center: Vector2 = OVERLAY_SCRIPT.find_clear_status_center(Vector2(200, 180), 80.0, no_occupied, 3)
		if not is_equal_approx(free_center.x, 200.0) or not is_equal_approx(free_center.y, 180.0):
			failures.append("A plate with a clear home row must not shift.")
		var side_occupied: Array[Rect2] = [Rect2(Vector2(356, 176), Vector2(88, 22))]
		var side_center: Vector2 = OVERLAY_SCRIPT.find_clear_status_center(Vector2(200, 180), 80.0, side_occupied, 3)
		if not is_equal_approx(side_center.y, 180.0):
			failures.append("A horizontally disjoint plate must not force a vertical shift.")
		var home_occupied: Array[Rect2] = [Rect2(Vector2(156, 176), Vector2(88, 22))]
		var stacked_center: Vector2 = OVERLAY_SCRIPT.find_clear_status_center(Vector2(200, 180), 80.0, home_occupied, 3)
		if not is_equal_approx(stacked_center.x, 200.0) or not is_equal_approx(stacked_center.y, 140.0):
			failures.append("A plate blocked at home must move to the nearest clear vertical row (140), got %s." % str(stacked_center))
		var blocked_rows: Array[Rect2] = [
			Rect2(Vector2(156, 176), Vector2(88, 22)),
			Rect2(Vector2(156, 136), Vector2(88, 22)),
			Rect2(Vector2(156, 216), Vector2(88, 22)),
		]
		var fallback_center: Vector2 = OVERLAY_SCRIPT.find_clear_status_center(Vector2(200, 180), 80.0, blocked_rows, 3)
		if not is_equal_approx(fallback_center.x, 200.0) or not is_equal_approx(fallback_center.y, 120.0):
			failures.append("With every tested row blocked the plate must fall back above the stack (120), got %s." % str(fallback_center))
	stage.player_sprite.scale = Vector2(4.0, 4.0)
	stage.player_sprite.position = Vector2(200.0, 300.0)
	stage.player_sprite.pose_offset = Vector2(1.0, -1.0)
	var built_entry: Dictionary = stage._build_actor_status_entry({
		"id": "position-test", "hp": 32, "maxHp": 40, "stamina": 60.0, "maxStamina": 100.0
	}, stage.player_sprite, false)
	var built_center: Vector2 = built_entry.get("center", Vector2.ZERO)
	if not is_equal_approx(built_center.x, 268.0) or not is_equal_approx(built_center.y, 288.0):
		failures.append("Status anchors must follow fighter origin, integer display scale and current pose offset.")
	if not is_equal_approx(float(built_entry.get("barWidth", 0.0)), 64.0):
		failures.append("Status bar width must scale to 64 pixels for a 4x fighter.")
	stage.queue_free()
	await process_frame
	if failures.is_empty():
		print("ARENA_STATUS_OVERLAY_NATIVE_PASSED live_health=true live_stamina=true anchor=true clamp=true cleanup=true placement=true")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)
