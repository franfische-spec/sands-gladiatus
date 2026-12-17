extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const ARENA_SCRIPT = preload("res://scripts/arena_stage.gd")
const ANIMATION_LIBRARY = preload("res://scripts/combat_animation_library.gd")

const CAPTURE_SIZE := Vector2i(1440, 810)
const OUTPUT_DIRECTORY := "res://art/generated/stage2-contact-review"
const CONTACT_EPSILON_MS := 1.0
const CONTACT_STEP_SECONDS := 0.001

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	root.size = CAPTURE_SIZE
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not bool(database.get("is_ready")):
		push_error("Stage 2 contact review could not load the game database: %s" % str(database.get("load_errors")))
		quit(1)
		return

	var output_path := ProjectSettings.globalize_path(OUTPUT_DIRECTORY)
	var directory_error := DirAccess.make_dir_recursive_absolute(output_path)
	if directory_error != OK:
		push_error("Could not create Stage 2 review output directory: %s" % error_string(directory_error))
		quit(1)
		return

	var results: Array[Dictionary] = []
	for school in ["murmillo", "thraex"]:
		for action in ["tajo", "estocada"]:
			var result: Dictionary = await _capture_contact_case(database, school, action, output_path)
			if not bool(result.get("ok", false)):
				push_error("Stage 2 visual contact review failed for %s/%s: %s" % [school, action, str(result.get("reason", "unknown"))])
				quit(1)
				return
			results.append(result)
			print("STAGE2_VISUAL_CONTACT_OK school=%s action=%s seed=%d contact_ms=%d event_time_ms=%.3f before_cursor=%d after_cursor=%d before_pose=%d after_pose=%d" % [
				school,
				action,
				int(result.get("seed", 0)),
				int(result.get("contact_ms", 0)),
				float(result.get("event_time_ms", -1.0)),
				int(result.get("before_cursor", -1)),
				int(result.get("after_cursor", -1)),
				int(result.get("before_pose", -1)),
				int(result.get("after_pose", -1))
			])

	var manifest := {
		"schema_version": 1,
		"purpose": "Deterministic P246 Stage 2 visual/contact boundary review",
		"capture_size": [CAPTURE_SIZE.x, CAPTURE_SIZE.y],
		"contact_samples": results
	}
	var manifest_file := FileAccess.open(output_path.path_join("stage2-contact-review.json"), FileAccess.WRITE)
	if manifest_file == null:
		push_error("Could not write Stage 2 contact review manifest.")
		quit(1)
		return
	manifest_file.store_string(JSON.stringify(manifest, "\t"))
	manifest_file.close()
	print("STAGE2_VISUAL_CONTACT_ALL_PASSED cases=%d output=%s" % [results.size(), OUTPUT_DIRECTORY])
	quit(0)


func _capture_contact_case(database: Node, school: String, action: String, output_path: String) -> Dictionary:
	var player_source := _equip_fighter(database, school, "Stage 2 " + school.capitalize(), "stage2-" + school, "gladius" if school == "murmillo" else "sica")
	var enemy_source := _equip_fighter(database, "secutor", "Stage 2 Defender", "stage2-defender-" + school, "broadSpatha")
	player_source["strength"] = 12
	player_source["technique"] = 20
	player_source["perception"] = 20
	player_source["agility"] = 6
	player_source["weaponDamage"] = 12
	player_source["hp"] = 500
	player_source["maxHp"] = 500
	player_source["stamina"] = 100.0
	enemy_source["agility"] = 1
	enemy_source["reflexes"] = 1
	enemy_source["technique"] = 1
	enemy_source["defense"] = 1
	enemy_source["hp"] = 500
	enemy_source["maxHp"] = 500
	enemy_source["stamina"] = 100.0

	var contact_ms := ANIMATION_LIBRARY.contact_time_ms(school, action)
	if contact_ms <= 0:
		return {"ok": false, "reason": "missing contact timing in animation library"}
	var before_ms := float(contact_ms) - CONTACT_EPSILON_MS
	var chosen_simulator
	var chosen_before_battle: Dictionary = {}
	var chosen_seed := -1
	var chosen_event: Dictionary = {}

	# Re-seed only after actor construction so the attack/action and contact roll
	# are deterministic regardless of visual/catalog preparation.
	for seed_value in range(1, 4097):
		var simulator = COMBAT_SCRIPT.new()
		var start_result: Dictionary = simulator.start_bout(player_source, enemy_source, seed_value + 90000)
		if start_result.has("ok") and not bool(start_result.get("ok", false)):
			return {"ok": false, "reason": "could not start deterministic 1v1: %s" % str(start_result)}
		var players: Array = simulator.battle.get("players", [])
		var enemies: Array = simulator.battle.get("enemies", [])
		if players.size() != 1 or enemies.size() != 1:
			return {"ok": false, "reason": "simulator did not create one fighter per side"}
		var attacker: Dictionary = players[0]
		var defender: Dictionary = enemies[0]
		attacker["x"] = 500.0
		attacker["y"] = 170.0
		attacker["facing"] = 1
		attacker["phase"] = "guard"
		attacker["phaseTime"] = 0.0
		attacker["cooldown"] = 0.0
		attacker["stamina"] = 100.0
		attacker["hp"] = 500
		attacker["maxHp"] = 500
		attacker["balance"] = 100.0
		attacker["lastStage2Action"] = ""
		attacker["manualOrder"] = "autonomous"
		defender["x"] = 558.0
		defender["y"] = 170.0
		defender["facing"] = -1
		defender["phase"] = "stagger"
		defender["phaseTime"] = 2.0
		defender["cooldown"] = 2.0
		defender["stamina"] = 100.0
		defender["hp"] = 500
		defender["maxHp"] = 500
		defender["balance"] = 100.0
		defender["manualOrder"] = "hold"

		simulator.rng.seed = seed_value
		var attack_profile: Dictionary = simulator._weapon_profile(attacker)
		simulator._begin_stage2_attack(attacker, defender, attack_profile)
		if str(attacker.get("stage2AttackAction", "")) != action:
			continue

		simulator._advance_stage2_attack_animation(attacker, before_ms / 1000.0)
		var pending_value: Variant = attacker.get("stage2PendingContact", {})
		if not (pending_value is Dictionary) or pending_value.is_empty():
			continue
		var pending: Dictionary = pending_value
		pending["remaining"] = CONTACT_STEP_SECONDS
		attacker["stage2PendingContact"] = pending
		simulator.battle["elapsed"] = before_ms / 1000.0
		var before_battle: Dictionary = simulator.battle.duplicate(true)

		# Advance the real pending-contact path through its final 1 ms. This
		# changes the visual track from frame 4 to frame 5 and emits the real hit
		# event at the exact authored P246 contact timestamp.
		simulator.battle["elapsed"] = float(contact_ms) / 1000.0
		simulator._advance_actor(attacker, defender, CONTACT_STEP_SECONDS)
		for event_value in simulator.battle.get("events", []):
			if not (event_value is Dictionary):
				continue
			var event: Dictionary = event_value
			if str(event.get("kind", "")) == "hit" and str(event.get("sourceId", "")) == str(attacker.get("id", "")):
				chosen_event = event.duplicate(true)
				break
		if chosen_event.is_empty():
			continue
		if absf(float(chosen_event.get("time", -1.0)) - float(contact_ms) / 1000.0) > 0.000001:
			return {"ok": false, "reason": "combat hit event was not timestamped at the authored contact boundary"}
		chosen_simulator = simulator
		chosen_before_battle = before_battle
		chosen_seed = seed_value
		break

	if chosen_simulator == null:
		return {"ok": false, "reason": "no deterministic seed produced the requested Stage 2 action and a real hit"}
	var after_battle: Dictionary = chosen_simulator.battle.duplicate(true)
	var before_player: Dictionary = chosen_before_battle.get("players", [])[0]
	var before_enemy: Dictionary = chosen_before_battle.get("enemies", [])[0]

	var arena = ARENA_SCRIPT.new()
	arena.name = "NativeStage2ContactReview_%s_%s" % [school, action]
	arena.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	arena.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(arena)
	await process_frame
	arena.set_reduced_motion(true)
	arena.setup_fighters(before_player, before_enemy, database.sprites)
	arena.update_battle(chosen_before_battle)
	await process_frame
	await process_frame
	await RenderingServer.frame_post_draw
	var before_image: Image = root.get_texture().get_image()
	if before_image.is_empty() or before_image.get_width() != CAPTURE_SIZE.x or before_image.get_height() != CAPTURE_SIZE.y:
		arena.queue_free()
		return {"ok": false, "reason": "pre-contact capture is empty or has incorrect dimensions"}
	var track_size: int = arena.player_sprite.animation_frames.size()
	var before_cursor := int(arena.player_sprite.frame_cursor)
	var before_pose := int(arena.player_sprite.animation_frames[before_cursor]) if not arena.player_sprite.animation_frames.is_empty() else -1
	if not arena.player_sprite.stage2_atlas_active or not arena.player_sprite.sprite.region_enabled:
		arena.queue_free()
		return {"ok": false, "reason": "pre-contact view did not load the derived Stage 2 atlas strip"}
	if track_size != 15 or arena.player_sprite.stage2_atlas_cell_size != Vector2i(96, 64):
		arena.queue_free()
		return {"ok": false, "reason": "attack strip is not the expected 15-frame 96x64 extended atlas"}
	if before_cursor != 6 or int(arena.player_sprite.sprite.region_rect.position.x) != 6 * 96:
		arena.queue_free()
		return {"ok": false, "reason": "pre-contact atlas did not show source frame 6 at the final wind-up boundary (cursor %d)" % before_cursor}
	if not is_equal_approx(arena.player_sprite.sprite.scale.x * arena.player_sprite.scale.x, 2.0):
		arena.queue_free()
		return {"ok": false, "reason": "derived atlas is not displayed at the required nearest-neighbour 2x scale"}

	arena.update_battle(after_battle)
	await process_frame
	await process_frame
	await RenderingServer.frame_post_draw
	var after_image: Image = root.get_texture().get_image()
	if after_image.is_empty() or after_image.get_width() != CAPTURE_SIZE.x or after_image.get_height() != CAPTURE_SIZE.y:
		arena.queue_free()
		return {"ok": false, "reason": "contact capture is empty or has incorrect dimensions"}
	var after_cursor := int(arena.player_sprite.frame_cursor)
	var after_pose := int(arena.player_sprite.animation_frames[after_cursor]) if not arena.player_sprite.animation_frames.is_empty() else -1
	if after_cursor != 7 or int(arena.player_sprite.sprite.region_rect.position.x) != 7 * 96 or after_cursor <= before_cursor:
		arena.queue_free()
		return {"ok": false, "reason": "contact visual cursor %d did not advance to the impact atlas frame 7" % after_cursor}
	if float(arena.player_sprite.sprite.region_rect.size.x) != 96.0 or float(arena.player_sprite.sprite.region_rect.size.y) != 64.0:
		arena.queue_free()
		return {"ok": false, "reason": "contact sprite region is not the full 96x64 extended attack cell"}

	var slug := school + "-" + action
	var before_file := output_path.path_join("stage2-contact-" + slug + "-before.png")
	var after_file := output_path.path_join("stage2-contact-" + slug + "-contact.png")
	var strip_file := output_path.path_join("stage2-contact-" + slug + "-sequence.png")
	if before_image.save_png(before_file) != OK or after_image.save_png(after_file) != OK:
		arena.queue_free()
		return {"ok": false, "reason": "could not save pre-contact/contact captures"}
	var strip := Image.create(CAPTURE_SIZE.x * 2 + 12, CAPTURE_SIZE.y, false, Image.FORMAT_RGBA8)
	strip.fill(Color("#17130f"))
	strip.blit_rect(before_image, Rect2i(Vector2i.ZERO, CAPTURE_SIZE), Vector2i.ZERO)
	strip.blit_rect(after_image, Rect2i(Vector2i.ZERO, CAPTURE_SIZE), Vector2i(CAPTURE_SIZE.x + 12, 0))
	if strip.save_png(strip_file) != OK:
		arena.queue_free()
		return {"ok": false, "reason": "could not save combined contact sequence"}
	arena.queue_free()
	await process_frame

	return {
		"ok": true,
		"school": school,
		"action": action,
		"seed": chosen_seed,
		"contact_ms": contact_ms,
		"event_time_ms": float(chosen_event.get("time", 0.0)) * 1000.0,
		"before_cursor": before_cursor,
		"after_cursor": after_cursor,
		"before_pose": before_pose,
		"after_pose": after_pose,
		"event_kind": str(chosen_event.get("kind", "")),
		"before_file": before_file.get_file(),
		"contact_file": after_file.get_file(),
		"sequence_file": strip_file.get_file()
	}


func _equip_fighter(database: Node, class_id: String, fighter_name: String, fighter_id: String, weapon_id: String) -> Dictionary:
	var fighter: Dictionary = database.make_fighter(class_id, fighter_name, fighter_id, 4)
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var weapon: Dictionary = equipment.get(weapon_id, {})
	fighter["gear"] = {"weapon": weapon_id}
	fighter["weaponType"] = str(weapon.get("weaponType", "melee"))
	fighter["weaponDamage"] = int(weapon.get("modifiers", {}).get("damage", 1))
	return fighter
