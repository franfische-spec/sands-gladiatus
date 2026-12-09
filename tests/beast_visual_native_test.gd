extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const RENDERER_SCRIPT = preload("res://scripts/pixel_template_renderer.gd")
const RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const ARENA_SCRIPT = preload("res://scripts/arena_stage.gd")
const FIGHTER_SCRIPT = preload("res://scripts/pixel_fighter.gd")

func _initialize() -> void:
	call_deferred("_run")

func _run() -> void:
	var failures: Array[String] = []
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		_fail("Game database failed to load: %s" % str(database.load_errors))
		return
	var renderer = RENDERER_SCRIPT.new()
	renderer.configure(database.sprites)
	var stages: Array = database.beasts.get("stages", [])
	var silhouettes: Array[Image] = []
	var opaque_counts: Array[int] = []
	var beast_animation_rates: Array[float] = []
	for stage_value in stages:
		if not (stage_value is Dictionary):
			failures.append("Beast visual catalogue contains a non-dictionary profile.")
			continue
		var beast: Dictionary = RULES_SCRIPT.normalize_profile(stage_value)
		if beast.is_empty():
			failures.append("Beast visual profile failed classless normalization: %s." % str(stage_value.get("id", "")))
			continue
		var idle: Image = renderer.render_frame(beast, 0)
		var attack: Image = renderer.render_frame(beast, 8)
		var locomotion: Image = renderer.render_frame(beast, 26)
		var silhouette: Image = renderer.render_silhouette(beast, 0)
		var animation_driver = FIGHTER_SCRIPT.new()
		animation_driver.fighter_data = beast
		animation_driver.sprite_catalog = database.sprites
		beast_animation_rates.append(animation_driver._base_animation_rate())
		var approach_track: Array[int] = animation_driver._track_for_phase("approach")
		var attack_track: Array[int] = animation_driver._track_for_phase("strike")
		animation_driver.free()
		if str(beast.get("id", "")) == "old-lion":
			if approach_track.size() != 8 or approach_track[2] != approach_track[3]:
				failures.append("The Old Lion must hold its planted approach steps to convey heavier movement.")
			if attack_track.size() != 8 or attack_track[2] != attack_track[3]:
				failures.append("The Old Lion must hold its shoulder compression through the heavy lunge.")
		if idle.get_width() != 32 or idle.get_height() != 40:
			failures.append("Beast pixel renderer must retain the 32x40 source grid.")
		var opaque := 0
		var color_count: Dictionary = {}
		for y in range(40):
			for x in range(32):
				var pixel: Color = idle.get_pixel(x, y)
				if pixel.a > 0.0:
					opaque += 1
					color_count[pixel.to_rgba32()] = true
		if opaque < 90 or opaque > 900:
			failures.append("Beast silhouette occupies an implausible pixel footprint: %s (%d)." % [str(beast.get("id", "")), opaque])
		if color_count.size() < 4:
			failures.append("Beast renderer must use several crisp fur/outline tones: %s." % str(beast.get("id", "")))
		var grounded_pixels := 0
		for y in range(33, 40):
			for x in range(32):
				if silhouette.get_pixel(x, y).a > 0.0:
					grounded_pixels += 1
		if silhouette.get_pixel(0, 0).a > 0.0 or grounded_pixels < 8:
			failures.append("Beast silhouette mask must retain transparency and readable grounded paws: %s." % str(beast.get("id", "")))
		if _image_difference(idle, attack) < 4 or _image_difference(idle, locomotion) < 4:
			failures.append("Beast attack and locomotion frames must visibly change its stance: %s." % str(beast.get("id", "")))
		silhouettes.append(silhouette)
		opaque_counts.append(opaque)
	if beast_animation_rates.size() == 3:
		if not (beast_animation_rates[0] > beast_animation_rates[1] and beast_animation_rates[1] > beast_animation_rates[2]):
			failures.append("Wolf, Numidian Lion and Old Lion animation cadence must follow their movement speeds.")
	if silhouettes.size() == 3:
		for first in range(silhouettes.size()):
			for second in range(first + 1, silhouettes.size()):
				if _image_difference(silhouettes[first], silhouettes[second]) < 35:
					failures.append("Wolf, lion and old-lion silhouettes must remain visibly distinct.")
		if _image_difference(silhouettes[1], silhouettes[2]) < 60:
			failures.append("The Old Lion must have a heavier, more distinct mane silhouette than the Numidian Lion.")
		if opaque_counts[2] < opaque_counts[1] + 30:
			failures.append("The Old Lion must have a visibly heavier body/mane footprint than the Numidian Lion.")
	var fighter := database.make_fighter("bestiarius", "Arena Visual Hunter", "arena-visual-hunter", 4)
	var beast_stage: Dictionary = stages[0] if not stages.is_empty() else {}
	var beast := RULES_SCRIPT.normalize_profile(beast_stage)
	var arena = ARENA_SCRIPT.new()
	root.add_child(arena)
	await process_frame
	arena.setup_fighters(fighter, beast, database.sprites)
	arena.update_battle({"teamBattle": false, "players": [fighter], "enemies": [beast], "events": []})
	await process_frame
	if arena.staged_actor_count() != 2:
		failures.append("Native ArenaStage must render both the gladiator and the dedicated beast pixel sprite.")
	arena.queue_free()
	database.queue_free()
	await process_frame
	if failures.is_empty():
		print("BEAST_VISUAL_NATIVE_PASSED species=true silhouettes=true oldLionMane=true speciesGaits=true cadence=true arenaStage=true")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _image_difference(first: Image, second: Image) -> int:
	var changed := 0
	for y in range(40):
		for x in range(32):
			if first.get_pixel(x, y) != second.get_pixel(x, y):
				changed += 1
	return changed

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
