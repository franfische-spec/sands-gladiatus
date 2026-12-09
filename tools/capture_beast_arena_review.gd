extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const ARENA_SCRIPT = preload("res://scripts/arena_stage.gd")

const CAPTURE_SIZE := Vector2i(1440, 810)
const MAX_APPROACH_STEPS := 1800
const SAMPLE_INTERVAL := 8
const SAMPLE_COUNT := 6
const GUTTER := 8

func _initialize() -> void:
	call_deferred("_capture_beast_reviews")

func _capture_beast_reviews() -> void:
	root.size = CAPTURE_SIZE
	Engine.max_fps = 60
	var output_directory := ProjectSettings.globalize_path("res://art/generated/beast-review")
	var directory_error := DirAccess.make_dir_recursive_absolute(output_directory)
	if directory_error != OK:
		_fail("Could not create beast-review output directory: %s" % error_string(directory_error))
		return

	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Game database failed to load: %s" % str(database.load_errors))
		return

	var stages: Array = database.beasts.get("stages", [])
	if stages.size() != 3:
		_fail("Beast review requires all three native creature profiles.")
		return

	for stage_index in range(stages.size()):
		var stage_value = stages[stage_index]
		if not (stage_value is Dictionary):
			_fail("Beast review profile %d is not a dictionary." % stage_index)
			return
		var profile: Dictionary = RULES_SCRIPT.normalize_profile(stage_value)
		if profile.is_empty():
			_fail("Beast review profile %d could not be normalized." % stage_index)
			return
		var beast_id := str(profile.get("id", "beast"))
		var fighter: Dictionary = database.make_fighter(
			"bestiarius",
			"Marcus Vero",
			"beast-review-%s" % beast_id,
			4
		)
		var simulator = COMBAT_SCRIPT.new()
		var seed_value := 206000 + stage_index * 101
		var start_result: Dictionary = simulator.start_beast_encounter(fighter, profile, seed_value, {})
		if not bool(start_result.get("ok", false)):
			_fail("Could not start %s showcase encounter: %s" % [beast_id, str(start_result)])
			return

		var telegraph_found := false
		for simulation_step in range(MAX_APPROACH_STEPS):
			if not simulator.is_active():
				break
			simulator.step(1.0 / 60.0)
			var enemies: Array = simulator.battle.get("enemies", [])
			if not enemies.is_empty():
				var beast_actor: Dictionary = enemies[0]
				if str(beast_actor.get("beastActionState", "")) == "windup":
					telegraph_found = true
					break
		if not telegraph_found:
			_fail("%s did not reach its first telegraphed attack within %d deterministic steps." % [beast_id, MAX_APPROACH_STEPS])
			return

		var arena = ARENA_SCRIPT.new()
		arena.name = "BeastReview_%s" % beast_id
		arena.position = Vector2.ZERO
		arena.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		root.add_child(arena)
		await process_frame
		arena.set_environment("rome", "summer", "clear", database.world)
		var players: Array = simulator.battle.get("players", [])
		var enemies: Array = simulator.battle.get("enemies", [])
		if players.size() != 1 or enemies.size() != 1:
			_fail("%s showcase did not retain exactly one fighter and one beast." % beast_id)
			return
		arena.setup_fighters(players[0], enemies[0], database.sprites)
		arena.update_battle(simulator.battle)
		await process_frame

		var sequence: Array[Image] = []
		for sample_index in range(SAMPLE_COUNT):
			if sample_index > 0:
				for frame_step in range(SAMPLE_INTERVAL):
					if simulator.is_active():
						simulator.step(1.0 / 60.0)
					arena.update_battle(simulator.battle)
					await process_frame
			await RenderingServer.frame_post_draw
			var rendered: Image = root.get_texture().get_image()
			if rendered.is_empty() or rendered.get_width() != CAPTURE_SIZE.x or rendered.get_height() != CAPTURE_SIZE.y:
				_fail("%s showcase produced an empty or incorrectly sized rendered image." % beast_id)
				return
			sequence.append(rendered)

		if arena.staged_actor_count() != 2:
			_fail("%s screenshot did not contain exactly two staged combat actors." % beast_id)
			return
		if not _has_arena_detail(sequence[0]):
			_fail("%s screenshot is blank or has insufficient rendered arena detail." % beast_id)
			return
		if not _sequence_shows_motion(sequence, beast_id):
			return

		var still_path := output_directory.path_join("beast-arena-review-%s.png" % beast_id)
		var still_error := sequence[0].save_png(still_path)
		if still_error != OK:
			_fail("Could not save %s review screenshot: %s" % [beast_id, error_string(still_error)])
			return
		var sequence_path := output_directory.path_join("beast-arena-sequence-%s.png" % beast_id)
		if not _save_sequence(sequence, sequence_path, beast_id):
			return
		print("BEAST_ARENA_REVIEW_OK id=%s still=%s sequence=%s sim_time=%.2f fighter_hp=%d beast_hp=%d" % [
			beast_id,
			still_path,
			sequence_path,
			float(simulator.battle.get("elapsed", 0.0)),
			int(players[0].get("hp", 0)),
			int(enemies[0].get("hp", 0))
		])
		arena.queue_free()
		await process_frame

	database.queue_free()
	await process_frame
	print("BEAST_ARENA_REVIEW_COMPLETE species=3 resolution=%dx%d" % [CAPTURE_SIZE.x, CAPTURE_SIZE.y])
	quit(0)

func _has_arena_detail(image: Image) -> bool:
	var reference: Color = image.get_pixel(0, 0)
	var varied_samples := 0
	for y in range(0, image.get_height(), 4):
		for x in range(0, image.get_width(), 4):
			var sample: Color = image.get_pixel(x, y)
			var delta := absf(sample.r - reference.r) + absf(sample.g - reference.g) + absf(sample.b - reference.b)
			if delta > 0.08:
				varied_samples += 1
	return varied_samples >= 1200

func _sequence_shows_motion(frames: Array[Image], beast_id: String) -> bool:
	if frames.size() != SAMPLE_COUNT:
		_fail("%s sequence contains %d samples, expected %d." % [beast_id, frames.size(), SAMPLE_COUNT])
		return false
	for index in range(1, frames.size()):
		var changed_samples := 0
		for y in range(220, CAPTURE_SIZE.y, 4):
			for x in range(0, CAPTURE_SIZE.x, 4):
				var before: Color = frames[index - 1].get_pixel(x, y)
				var after: Color = frames[index].get_pixel(x, y)
				var delta := absf(before.r - after.r) + absf(before.g - after.g) + absf(before.b - after.b)
				if delta > 0.36:
					changed_samples += 1
		if changed_samples < 8:
			_fail("%s animation sample %d did not contain enough visible frame motion (%d changed samples)." % [beast_id, index, changed_samples])
			return false
	return true

func _save_sequence(frames: Array[Image], output_path: String, beast_id: String) -> bool:
	var rows := int(ceil(float(frames.size()) / 3.0))
	var strip := Image.create(3 * CAPTURE_SIZE.x + 4 * GUTTER, rows * CAPTURE_SIZE.y + (rows + 1) * GUTTER, false, Image.FORMAT_RGBA8)
	strip.fill(Color("#17130f"))
	for index in range(frames.size()):
		var destination := Vector2i(
			GUTTER + (index % 3) * (CAPTURE_SIZE.x + GUTTER),
			GUTTER + int(index / 3) * (CAPTURE_SIZE.y + GUTTER)
		)
		strip.blit_rect(frames[index], Rect2i(Vector2i.ZERO, CAPTURE_SIZE), destination)
	var save_error := strip.save_png(output_path)
	if save_error != OK:
		_fail("Could not save %s animation sequence: %s" % [beast_id, error_string(save_error)])
		return false
	print("BEAST_ARENA_SEQUENCE_OK id=%s path=%s size=%dx%d" % [beast_id, output_path, strip.get_width(), strip.get_height()])
	return true

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
