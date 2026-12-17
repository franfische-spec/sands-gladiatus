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
			print("STAGE2_VISUAL_CONTACT_OK school=%s action=%s seed=%d contact_ms=%d event_time_ms=%.3f before_frame=%d contact_frame=%d followthrough_frame=%d before_target=%s contact_target=%s followthrough_target=%s followthrough_ms=%.1f" % [
				school,
				action,
				int(result.get("seed", 0)),
				int(result.get("contact_ms", 0)),
				float(result.get("event_time_ms", -1.0)),
				int(result.get("before_frame", -1)),
				int(result.get("contact_frame", -1)),
				int(result.get("followthrough_frame", -1)),
				str(result.get("before_target_track", "")),
				str(result.get("contact_target_track", "")),
				str(result.get("followthrough_target_track", "")),
				float(result.get("followthrough_elapsed_ms", 0.0))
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
	var defender_school := "thraex" if school == "murmillo" else "murmillo"
	var enemy_source := _equip_fighter(database, defender_school, "Stage 2 Defender", "stage2-defender-" + school, "broadSpatha")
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
		if not bool(start_result.get("ok", false)):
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
		defender["phase"] = "recover"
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
	var before_frame: int = int(arena.player_sprite.stage2_visual_frame)
	var expected_before_frame: int = ANIMATION_LIBRARY.atlas_frame_index(school, action, before_ms)
	var before_target_track: String = arena.enemy_sprite.stage2_visual_track
	var before_target_frame: int = int(arena.enemy_sprite.stage2_visual_frame)
	if arena.player_sprite.stage2_visual_track != action or not arena.player_sprite.stage2_external_clock:
		arena.queue_free()
		return {"ok": false, "reason": "pre-contact attacker is not using its Stage 2 %s atlas track" % action}
	if before_frame != expected_before_frame or before_frame < 0:
		arena.queue_free()
		return {"ok": false, "reason": "pre-contact atlas frame %d does not match expected wind-up frame %d" % [before_frame, expected_before_frame]}
	if before_target_track != "guardia" or before_target_frame < 0:
		arena.queue_free()
		return {"ok": false, "reason": "pre-contact defender did not enter its guardia atlas track"}

	arena.update_battle(after_battle)
	await process_frame
	await process_frame
	await RenderingServer.frame_post_draw
	var after_image: Image = root.get_texture().get_image()
	if after_image.is_empty() or after_image.get_width() != CAPTURE_SIZE.x or after_image.get_height() != CAPTURE_SIZE.y:
		arena.queue_free()
		return {"ok": false, "reason": "contact capture is empty or has incorrect dimensions"}
	var contact_frame: int = int(arena.player_sprite.stage2_visual_frame)
	var expected_contact_frame: int = ANIMATION_LIBRARY.atlas_frame_index(school, action, float(contact_ms))
	var contact_target_track: String = arena.enemy_sprite.stage2_visual_track
	var contact_target_frame: int = int(arena.enemy_sprite.stage2_visual_frame)
	if arena.player_sprite.stage2_visual_track != action or contact_frame != expected_contact_frame or contact_frame <= before_frame:
		arena.queue_free()
		return {"ok": false, "reason": "contact atlas frame %d did not advance to expected frame %d after %d" % [contact_frame, expected_contact_frame, before_frame]}
	if contact_target_track != "herido" or contact_target_frame < 0:
		arena.queue_free()
		return {"ok": false, "reason": "the struck defender did not switch from guardia to herido at contact"}

	# Continue the same attack clock 120 ms beyond contact. This exercises
	# the actual authored follow-through frames while the target's hit reaction
	# is still active, without inventing a second combat event or changing damage.
	var total_duration_ms := float(ANIMATION_LIBRARY.total_duration_ms(school, action))
	var followthrough_elapsed_ms := minf(total_duration_ms - 1.0, float(contact_ms) + 120.0)
	var followthrough_battle: Dictionary = after_battle.duplicate(true)
	var followthrough_attacker: Dictionary = followthrough_battle.get("players", [])[0]
	followthrough_attacker["stage2AttackElapsedMs"] = followthrough_elapsed_ms
	followthrough_attacker["phaseTime"] = maxf(0.001, (total_duration_ms - followthrough_elapsed_ms) / 1000.0)
	var followthrough_defender: Dictionary = followthrough_battle.get("enemies", [])[0]
	followthrough_defender["phaseTime"] = maxf(0.0, float(followthrough_defender.get("phaseTime", 0.0)) - 0.12)
	followthrough_battle["elapsed"] = followthrough_elapsed_ms / 1000.0
	arena.update_battle(followthrough_battle)
	await process_frame
	await process_frame
	await RenderingServer.frame_post_draw
	var followthrough_image: Image = root.get_texture().get_image()
	if followthrough_image.is_empty() or followthrough_image.get_width() != CAPTURE_SIZE.x or followthrough_image.get_height() != CAPTURE_SIZE.y:
		arena.queue_free()
		return {"ok": false, "reason": "follow-through capture is empty or has incorrect dimensions"}
	var followthrough_frame: int = int(arena.player_sprite.stage2_visual_frame)
	var expected_followthrough_frame: int = ANIMATION_LIBRARY.atlas_frame_index(school, action, followthrough_elapsed_ms)
	var followthrough_target_track: String = arena.enemy_sprite.stage2_visual_track
	var followthrough_target_frame: int = int(arena.enemy_sprite.stage2_visual_frame)
	var target_remaining_ms := maxf(0.0, float(followthrough_defender.get("phaseTime", 0.0)) * 1000.0)
	var target_elapsed_ms := (1.0 - clampf(target_remaining_ms / 280.0, 0.0, 1.0)) * ANIMATION_LIBRARY.atlas_engine_duration_ms(defender_school, "herido")
	var expected_target_followthrough_frame: int = ANIMATION_LIBRARY.atlas_frame_index(defender_school, "herido", target_elapsed_ms)
	if arena.player_sprite.stage2_visual_track != action or followthrough_frame != expected_followthrough_frame or followthrough_frame <= contact_frame:
		arena.queue_free()
		return {"ok": false, "reason": "follow-through atlas frame %d did not advance to expected frame %d after contact frame %d" % [followthrough_frame, expected_followthrough_frame, contact_frame]}
	if followthrough_target_track != "herido" or followthrough_target_frame != expected_target_followthrough_frame or followthrough_target_frame < contact_target_frame:
		arena.queue_free()
		return {"ok": false, "reason": "defender injury track did not progress after impact (frame %d expected %d)" % [followthrough_target_frame, expected_target_followthrough_frame]}

	var slug := school + "-" + action
	var before_file := output_path.path_join("stage2-contact-" + slug + "-before.png")
	var after_file := output_path.path_join("stage2-contact-" + slug + "-contact.png")
	var followthrough_file := output_path.path_join("stage2-contact-" + slug + "-followthrough.png")
	var strip_file := output_path.path_join("stage2-contact-" + slug + "-sequence.png")
	if before_image.save_png(before_file) != OK or after_image.save_png(after_file) != OK or followthrough_image.save_png(followthrough_file) != OK:
		arena.queue_free()
		return {"ok": false, "reason": "could not save pre-contact/contact/follow-through captures"}
	var strip := Image.create(CAPTURE_SIZE.x * 3 + 24, CAPTURE_SIZE.y, false, Image.FORMAT_RGBA8)
	strip.fill(Color("#17130f"))
	strip.blit_rect(before_image, Rect2i(Vector2i.ZERO, CAPTURE_SIZE), Vector2i.ZERO)
	strip.blit_rect(after_image, Rect2i(Vector2i.ZERO, CAPTURE_SIZE), Vector2i(CAPTURE_SIZE.x + 12, 0))
	strip.blit_rect(followthrough_image, Rect2i(Vector2i.ZERO, CAPTURE_SIZE), Vector2i(CAPTURE_SIZE.x * 2 + 24, 0))
	if strip.save_png(strip_file) != OK:
		arena.queue_free()
		return {"ok": false, "reason": "could not save combined three-phase contact sequence"}
	arena.queue_free()
	await process_frame

	return {
		"ok": true,
		"school": school,
		"action": action,
		"seed": chosen_seed,
		"contact_ms": contact_ms,
		"event_time_ms": float(chosen_event.get("time", 0.0)) * 1000.0,
		"before_frame": before_frame,
		"contact_frame": contact_frame,
		"followthrough_frame": followthrough_frame,
		"before_target_track": before_target_track,
		"contact_target_track": contact_target_track,
		"followthrough_target_track": followthrough_target_track,
		"followthrough_elapsed_ms": followthrough_elapsed_ms,
		"before_file": before_file.get_file(),
		"contact_file": after_file.get_file(),
		"followthrough_file": followthrough_file.get_file(),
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
