extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const ARENA_SCRIPT = preload("res://scripts/arena_stage.gd")

const CAPTURE_SIZE := Vector2i(1440, 810)
const CAPTURE_FRAMES := 140
const COMBAT_SEED := 20261205
const REVIEW_STRIP_COLUMNS := 3
const REVIEW_STRIP_GUTTER := 12

func _initialize() -> void:
	call_deferred("_capture_team_arena")

func _capture_team_arena() -> void:
	root.size = CAPTURE_SIZE
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not bool(database.get("is_ready")):
		push_error("3v3 arena capture could not load the game database: %s" % str(database.get("load_errors")))
		quit(1)
		return

	var players: Array = [
		_equip_fighter(database, "murmillo", "Aulus Varro", "capture-blue-1", "gladius"),
		_equip_fighter(database, "retiarius", "Titus Naso", "capture-blue-2", "barbedTrident"),
		_equip_fighter(database, "thraex", "Gaius Priscus", "capture-blue-3", "sica")
	]
	var enemies: Array = [
		_equip_fighter(database, "secutor", "Decimus Ferox", "capture-red-1", "broadSpatha"),
		_equip_fighter(database, "hoplomachus", "Lucius Varo", "capture-red-2", "ironHasta"),
		_equip_fighter(database, "norse_raider", "Hrothgar", "capture-red-3", "northernAxe")
	]

	var simulator = COMBAT_SCRIPT.new()
	var start_result: Dictionary = simulator.start_team_bout(players, enemies, COMBAT_SEED, "triple_melee")
	if not bool(start_result.get("ok", false)):
		push_error("3v3 arena capture could not start: %s" % str(start_result))
		quit(1)
		return

	var arena = ARENA_SCRIPT.new()
	arena.name = "NativeThreeVersusThreeReview"
	arena.position = Vector2.ZERO
	arena.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.add_child(arena)
	arena.setup_team_fighters(simulator.battle.get("players", []), simulator.battle.get("enemies", []), database.sprites)
	var sequence_frames: Array[Image] = []
	var sequence_capture_start_frame := -1
	for frame_index in range(CAPTURE_FRAMES):
		if simulator.is_active():
			simulator.step(1.0 / 60.0)
		arena.update_battle(simulator.battle)
		await process_frame
		if sequence_capture_start_frame < 0:
			for actor_value in simulator.battle.get("players", []) + simulator.battle.get("enemies", []):
				if actor_value is Dictionary and str(actor_value.get("phase", "")) in ["attack", "riposte"]:
					sequence_capture_start_frame = frame_index
					print("ARENA_SEQUENCE_TRIGGER_3V3 frame=%d actor=%s phase=%s" % [frame_index, str(actor_value.get("id", "")), str(actor_value.get("phase", ""))])
					break
		if sequence_capture_start_frame >= 0 and sequence_frames.size() < 6 and (frame_index - sequence_capture_start_frame) % 12 == 0:
			await RenderingServer.frame_post_draw
			var sequence_image: Image = root.get_texture().get_image()
			if sequence_image.is_empty() or sequence_image.get_width() != CAPTURE_SIZE.x or sequence_image.get_height() != CAPTURE_SIZE.y:
				push_error("3v3 sequence review produced an empty or incorrectly sized sample at frame %d." % frame_index)
				quit(1)
				return
			sequence_frames.append(sequence_image)
			print("ARENA_SEQUENCE_SAMPLE_3V3 sample=%d frame=%d offset=%d" % [sequence_frames.size(), frame_index, frame_index - sequence_capture_start_frame])

	var impact_events := 0
	var battle_events: Array = simulator.battle.get("events", [])
	for event_value in battle_events:
		if not (event_value is Dictionary):
			continue
		var event: Dictionary = event_value
		if str(event.get("kind", "")) in ["hit", "stagger", "parry", "fall"]:
			impact_events += 1
	if impact_events == 0:
		push_error("3v3 arena capture did not produce any combat impact events.")
		quit(1)
		return
	var actors_for_review: Array = simulator.battle.get("players", []) + simulator.battle.get("enemies", [])
	var minimum_x := INF
	var maximum_x := -INF
	for actor_value in actors_for_review:
		if actor_value is Dictionary:
			var actor: Dictionary = actor_value
			minimum_x = minf(minimum_x, float(actor.get("x", 0.0)))
			maximum_x = maxf(maximum_x, float(actor.get("x", 0.0)))
	if maximum_x - minimum_x < 160.0:
		push_error("3v3 arena capture collapsed into a narrow horizontal cluster (span %.1f)." % (maximum_x - minimum_x))
		quit(1)
		return
	print("ARENA_FORMATION_SPAN x=%.1f..%.1f width=%.1f" % [minimum_x, maximum_x, maximum_x - minimum_x])
	var players_alive := _count_alive(simulator.battle.get("players", []))
	var enemies_alive := _count_alive(simulator.battle.get("enemies", []))
	if players_alive < 2 or enemies_alive < 2:
		push_error("3v3 arena capture reached a terminal pile-up before a useful mid-fight composition (%d:%d alive)." % [players_alive, enemies_alive])
		quit(1)
		return

	await RenderingServer.frame_post_draw
	var image: Image = root.get_texture().get_image()
	if image.is_empty() or image.get_width() != CAPTURE_SIZE.x or image.get_height() != CAPTURE_SIZE.y:
		push_error("3v3 arena capture returned an empty or incorrectly sized image.")
		quit(1)
		return
	var reference: Color = image.get_pixel(0, 0)
	var varied_pixels := 0
	for y in range(0, image.get_height(), 3):
		for x in range(0, image.get_width(), 3):
			var sample: Color = image.get_pixel(x, y)
			var color_delta := absf(sample.r - reference.r) + absf(sample.g - reference.g) + absf(sample.b - reference.b)
			if color_delta > 0.08:
				varied_pixels += 1
	if varied_pixels < 1200:
		push_error("3v3 arena capture appears blank or lacks rendered arena detail (%d varied samples)." % varied_pixels)
		quit(1)
		return

	var output_directory := ProjectSettings.globalize_path("res://art/generated")
	var directory_error := DirAccess.make_dir_recursive_absolute(output_directory)
	if directory_error != OK:
		push_error("Could not create arena capture output directory: %s" % error_string(directory_error))
		quit(1)
		return
	var output_path := output_directory.path_join("arena-combat-review-3v3.png")
	var save_error := image.save_png(output_path)
	if save_error != OK:
		push_error("Could not write arena combat review image: %s" % error_string(save_error))
		quit(1)
		return
	if not _sequence_shows_motion(sequence_frames, "3v3"):
		quit(1)
		return
	var sequence_output_path := output_directory.path_join("arena-combat-sequence-review-3v3.png")
	if not _save_sequence_strip(sequence_frames, sequence_output_path):
		quit(1)
		return
	var event_count := battle_events.size()
	print("ARENA_CAPTURE_OK path=%s size=%dx%d frames=%d sim_time=%.2f events=%d impacts=%d alive=%d:%d varied_samples=%d outcome=%s" % [
		output_path,
		image.get_width(),
		image.get_height(),
		CAPTURE_FRAMES,
		float(simulator.battle.get("elapsed", 0.0)),
		event_count,
		impact_events,
		players_alive,
		enemies_alive,
		varied_pixels,
		str(simulator.battle.get("outcome", "ongoing"))
	])
	for actor_value in simulator.battle.get("players", []) + simulator.battle.get("enemies", []):
		var actor: Dictionary = actor_value
		print("ARENA_ACTOR id=%s hp=%d phase=%s position=(%.1f,%.1f) target=%s" % [
			str(actor.get("id", "")),
			int(actor.get("hp", 0)),
			str(actor.get("phase", "")),
			float(actor.get("x", 0.0)),
			float(actor.get("y", 0.0)),
			str(actor.get("targetId", ""))
		])
	arena.queue_free()
	await process_frame

	var five_players: Array = [
		_equip_fighter(database, "murmillo", "Aulus Varro", "capture-5-blue-1", "gladius"),
		_equip_fighter(database, "retiarius", "Dama of Antioch", "capture-5-blue-2", "barbedTrident"),
		_equip_fighter(database, "thraex", "Gaius Priscus", "capture-5-blue-3", "sica"),
		_equip_fighter(database, "hoplomachus", "Marcus Vero", "capture-5-blue-4", "ironHasta"),
		_equip_fighter(database, "scissor", "Lucius Varo", "capture-5-blue-5", "broadSpatha")
	]
	var five_enemies: Array = [
		_equip_fighter(database, "norse_raider", "Hrothgar", "capture-5-red-1", "northernAxe"),
		_equip_fighter(database, "samurai", "Takeshi", "capture-5-red-2", "foreignKatana"),
		_equip_fighter(database, "sagittarius", "Artemis", "capture-5-red-3", "recurvedBow"),
		_equip_fighter(database, "ballistarius", "Balin", "capture-5-red-4", "crossbow"),
		_equip_fighter(database, "pugilist", "Crispus", "capture-5-red-5", "leatherCestus")
	]
	var five_simulator = COMBAT_SCRIPT.new()
	var five_start: Dictionary = five_simulator.start_team_bout(five_players, five_enemies, COMBAT_SEED + 5, "grand_melee")
	if not bool(five_start.get("ok", false)):
		push_error("5v5 arena capture could not start: %s" % str(five_start))
		quit(1)
		return
	var five_arena = ARENA_SCRIPT.new()
	five_arena.name = "NativeFiveVersusFiveReview"
	five_arena.position = Vector2.ZERO
	five_arena.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	root.add_child(five_arena)
	five_arena.setup_team_fighters(five_simulator.battle.get("players", []), five_simulator.battle.get("enemies", []), database.sprites)
	var five_sequence_frames: Array[Image] = []
	var five_sequence_capture_start_frame := -1
	for frame_index in range(180):
		if five_simulator.is_active():
			five_simulator.step(1.0 / 60.0)
		five_arena.update_battle(five_simulator.battle)
		await process_frame
		if five_sequence_capture_start_frame < 0:
			for actor_value in five_simulator.battle.get("players", []) + five_simulator.battle.get("enemies", []):
				if actor_value is Dictionary and str(actor_value.get("phase", "")) in ["attack", "riposte"]:
					five_sequence_capture_start_frame = frame_index
					print("ARENA_SEQUENCE_TRIGGER_5V5 frame=%d actor=%s phase=%s" % [frame_index, str(actor_value.get("id", "")), str(actor_value.get("phase", ""))])
					break
		if five_sequence_capture_start_frame >= 0 and five_sequence_frames.size() < 6 and (frame_index - five_sequence_capture_start_frame) % 12 == 0:
			await RenderingServer.frame_post_draw
			var five_sequence_image: Image = root.get_texture().get_image()
			if five_sequence_image.is_empty() or five_sequence_image.get_width() != CAPTURE_SIZE.x or five_sequence_image.get_height() != CAPTURE_SIZE.y:
				push_error("5v5 sequence review produced an empty or incorrectly sized sample at frame %d." % frame_index)
				quit(1)
				return
			five_sequence_frames.append(five_sequence_image)
			print("ARENA_SEQUENCE_SAMPLE_5V5 sample=%d frame=%d offset=%d" % [five_sequence_frames.size(), frame_index, frame_index - five_sequence_capture_start_frame])
	var five_impacts := 0
	var five_events: Array = five_simulator.battle.get("events", [])
	for event_value in five_events:
		if event_value is Dictionary and str(event_value.get("kind", "")) in ["hit", "stagger", "parry", "fall"]:
			five_impacts += 1
	if five_impacts == 0:
		push_error("5v5 arena capture did not produce any combat impact events.")
		quit(1)
		return
	var five_actors: Array = five_simulator.battle.get("players", []) + five_simulator.battle.get("enemies", [])
	var five_minimum_x := INF
	var five_maximum_x := -INF
	for actor_value in five_actors:
		if actor_value is Dictionary:
			var actor: Dictionary = actor_value
			five_minimum_x = minf(five_minimum_x, float(actor.get("x", 0.0)))
			five_maximum_x = maxf(five_maximum_x, float(actor.get("x", 0.0)))
	var five_horizontal_span := five_maximum_x - five_minimum_x
	if five_horizontal_span < 180.0:
		push_error("5v5 arena capture collapsed into a narrow horizontal cluster (span %.1f)." % five_horizontal_span)
		quit(1)
		return
	var five_players_alive := _count_alive(five_simulator.battle.get("players", []))
	var five_enemies_alive := _count_alive(five_simulator.battle.get("enemies", []))
	if five_players_alive < 3 or five_enemies_alive < 3:
		push_error("5v5 arena capture reached a terminal pile-up before a useful mid-fight composition (%d:%d alive)." % [five_players_alive, five_enemies_alive])
		quit(1)
		return
	await RenderingServer.frame_post_draw
	var five_image: Image = root.get_texture().get_image()
	if five_image.is_empty() or five_image.get_width() != CAPTURE_SIZE.x or five_image.get_height() != CAPTURE_SIZE.y:
		push_error("5v5 arena capture returned an empty or incorrectly sized image.")
		quit(1)
		return
	var five_reference: Color = five_image.get_pixel(0, 0)
	var five_varied_pixels := 0
	for y in range(0, five_image.get_height(), 3):
		for x in range(0, five_image.get_width(), 3):
			var sample: Color = five_image.get_pixel(x, y)
			var color_delta := absf(sample.r - five_reference.r) + absf(sample.g - five_reference.g) + absf(sample.b - five_reference.b)
			if color_delta > 0.08:
				five_varied_pixels += 1
	if five_varied_pixels < 1200:
		push_error("5v5 arena capture appears blank or lacks rendered arena detail (%d varied samples)." % five_varied_pixels)
		quit(1)
		return
	var five_output_path := output_directory.path_join("arena-combat-review-5v5.png")
	var five_save_error := five_image.save_png(five_output_path)
	if five_save_error != OK:
		push_error("Could not write 5v5 arena combat review image: %s" % error_string(five_save_error))
		quit(1)
		return
	if not _sequence_shows_motion(five_sequence_frames, "5v5"):
		quit(1)
		return
	var five_sequence_output_path := output_directory.path_join("arena-combat-sequence-review-5v5.png")
	if not _save_sequence_strip(five_sequence_frames, five_sequence_output_path):
		quit(1)
		return
	print("ARENA_CAPTURE_5V5_OK path=%s size=%dx%d frames=180 sim_time=%.2f events=%d impacts=%d alive=%d:%d horizontal_span=%.1f varied_samples=%d outcome=%s" % [
		five_output_path,
		five_image.get_width(),
		five_image.get_height(),
		float(five_simulator.battle.get("elapsed", 0.0)),
		five_events.size(),
		five_impacts,
		five_players_alive,
		five_enemies_alive,
		five_horizontal_span,
		five_varied_pixels,
		str(five_simulator.battle.get("outcome", "ongoing"))
	])
	for actor_value in five_actors:
		var actor: Dictionary = actor_value
		print("ARENA_ACTOR_5V5 id=%s hp=%d phase=%s position=(%.1f,%.1f) target=%s" % [
			str(actor.get("id", "")),
			int(actor.get("hp", 0)),
			str(actor.get("phase", "")),
			float(actor.get("x", 0.0)),
			float(actor.get("y", 0.0)),
			str(actor.get("targetId", ""))
		])
	quit(0)

func _sequence_shows_motion(frames: Array[Image], label: String) -> bool:
	if frames.size() != 6:
		push_error("%s sequence review expected six frames before motion validation." % label)
		return false
	var meaningful_samples := 0
	for sample_index in range(1, frames.size()):
		var reference: Image = frames[sample_index - 1]
		var sample: Image = frames[sample_index]
		var changed_pixels := 0
		for y in range(220, CAPTURE_SIZE.y, 3):
			for x in range(0, CAPTURE_SIZE.x, 3):
				var reference_color := reference.get_pixel(x, y)
				var sample_color := sample.get_pixel(x, y)
				var color_delta := absf(reference_color.r - sample_color.r) + absf(reference_color.g - sample_color.g) + absf(reference_color.b - sample_color.b) + absf(reference_color.a - sample_color.a)
				if color_delta > 0.36:
					changed_pixels += 1
		if changed_pixels >= 12:
			meaningful_samples += 1
		else:
			push_error("%s sequence sample %d barely differs from the previous sample (%d changed arena samples)." % [label, sample_index + 1, changed_pixels])
			return false
	if meaningful_samples < 5:
		push_error("%s sequence review did not capture enough consecutive visibly distinct combat moments." % label)
		return false
	print("%s_SEQUENCE_MOTION_OK consecutive_motion_samples=%d cadence_frames=12" % [label, meaningful_samples])
	return true

func _save_sequence_strip(frames: Array[Image], output_path: String) -> bool:
	if frames.size() != 6:
		push_error("Arena sequence review requires exactly six rendered samples; found %d." % frames.size())
		return false
	for index in range(frames.size()):
		var frame: Image = frames[index]
		if frame.is_empty() or frame.get_width() != CAPTURE_SIZE.x or frame.get_height() != CAPTURE_SIZE.y:
			push_error("Arena sequence review sample %d is empty or has the wrong dimensions." % index)
			return false
	var rows := int(ceil(float(frames.size()) / float(REVIEW_STRIP_COLUMNS)))
	var strip_width := REVIEW_STRIP_COLUMNS * CAPTURE_SIZE.x + (REVIEW_STRIP_COLUMNS + 1) * REVIEW_STRIP_GUTTER
	var strip_height := rows * CAPTURE_SIZE.y + (rows + 1) * REVIEW_STRIP_GUTTER
	var strip := Image.create(strip_width, strip_height, false, Image.FORMAT_RGBA8)
	strip.fill(Color("#17130f"))
	for index in range(frames.size()):
		var column := index % REVIEW_STRIP_COLUMNS
		var row := int(index / REVIEW_STRIP_COLUMNS)
		var destination := Vector2i(
			REVIEW_STRIP_GUTTER + column * (CAPTURE_SIZE.x + REVIEW_STRIP_GUTTER),
			REVIEW_STRIP_GUTTER + row * (CAPTURE_SIZE.y + REVIEW_STRIP_GUTTER)
		)
		strip.blit_rect(frames[index], Rect2i(Vector2i.ZERO, CAPTURE_SIZE), destination)
	var save_error := strip.save_png(output_path)
	if save_error != OK:
		push_error("Could not write arena sequence review strip: %s" % error_string(save_error))
		return false
	print("ARENA_SEQUENCE_STRIP_OK path=%s frames=%d size=%dx%d" % [
		output_path,
		frames.size(),
		strip.get_width(),
		strip.get_height()
	])
	return true

func _count_alive(actors: Array) -> int:
	var total := 0
	for actor_value in actors:
		if actor_value is Dictionary and int(actor_value.get("hp", 0)) > 0:
			total += 1
	return total

func _equip_fighter(database: Node, class_id: String, fighter_name: String, fighter_id: String, weapon_id: String) -> Dictionary:
	var fighter: Dictionary = database.make_fighter(class_id, fighter_name, fighter_id, 4)
	var equipment: Dictionary = database.catalog.get("equipment", {})
	var weapon: Dictionary = equipment.get(weapon_id, {})
	fighter["gear"] = {"weapon": weapon_id}
	fighter["weaponType"] = str(weapon.get("weaponType", "melee"))
	fighter["weaponDamage"] = int(weapon.get("modifiers", {}).get("damage", 1))
	return fighter
