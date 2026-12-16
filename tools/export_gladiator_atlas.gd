extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const RENDERER_SCRIPT = preload("res://scripts/pixel_template_renderer.gd")
const OUTPUT_PATH := "res://art/generated/gladiator-atlas-32x40.png"
const OUTPUT_PHYSIQUE_PATH := "res://art/generated/gladiator-physique-review-atlas-32x40.png"
const OUTPUT_LOCOMOTION_PATH := "res://art/generated/gladiator-locomotion-review-atlas-32x40.png"
const OUTPUT_SILHOUETTE_PATH := "res://art/generated/gladiator-silhouette-review-atlas-32x40.png"
const OUTPUT_IMPACT_PATH := "res://art/generated/gladiator-impact-review-atlas-32x40.png"
const OUTPUT_WEAPON_ATTACK_PATH := "res://art/generated/gladiator-weapon-attack-review-atlas-32x40.png"
const OUTPUT_SCHOOL_ATTACK_PATH := "res://art/generated/gladiator-school-attack-review-atlas-32x40.png"
const OUTPUT_DEFENSE_PATH := "res://art/generated/gladiator-school-defense-review-atlas-32x40.png"
const OUTPUT_SCHOOL_RECOVERY_PATH := "res://art/generated/gladiator-school-recovery-review-atlas-32x40.png"
const OUTPUT_WEAPON_DEFENSE_RECOVERY_PATH := "res://art/generated/gladiator-weapon-defense-recovery-review-atlas-32x40.png"
const OUTPUT_SCHOOL_RIPOSTE_PATH := "res://art/generated/gladiator-school-riposte-review-atlas-32x40.png"
const OUTPUT_SCHOOL_HEAD_PATH := "res://art/generated/gladiator-school-head-identity-review-atlas-32x40.png"
const DEFENSIVE_POSE_FRAMES := [3, 4, 5, 7, 10, 11]
const RECOVERY_POSE_FRAMES := [12, 13, 14, 15, 16, 17]
const WEAPON_DEFENSE_RECOVERY_CASES := [
	{"profile": "blade", "weapon": "gladius", "school": "murmillo"},
	{"profile": "thrust", "weapon": "hasta", "school": "hoplomachus"},
	{"profile": "heavy", "weapon": "northernAxe", "school": "norse_raider"},
	{"profile": "rapid", "weapon": "twinBlades", "school": "dimachaerus"},
	{"profile": "punch", "weapon": "leatherCestus", "school": "pugilist"},
	{"profile": "ranged", "weapon": "recurvedBow", "school": "sagittarius"},
	{"profile": "scissor", "weapon": "scissorBlade", "school": "scissor"},
	{"profile": "control", "weapon": "weightedSling", "school": "laquearius"}
]
const PHYSIQUE_PROFILES := ["lean", "athletic", "stocky", "heavy"]
const WEAPON_ATTACK_CASES := [
	{"profile": "blade", "weapon": "gladius"},
	{"profile": "thrust", "weapon": "hasta"},
	{"profile": "heavy", "weapon": "northernAxe"},
	{"profile": "rapid", "weapon": "twinBlades"},
	{"profile": "punch", "weapon": "leatherCestus"},
	{"profile": "ranged", "weapon": "recurvedBow"},
	{"profile": "scissor", "weapon": "scissorBlade"},
	{"profile": "control", "weapon": "weightedSling"}
]
const CELL_WIDTH := 32
const CELL_HEIGHT := 40

func _initialize() -> void:
	call_deferred("_export_atlas")

func _export_atlas() -> void:
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		push_error("Cannot export sprites: data database failed validation: %s" % str(database.load_errors))
		await _finish_export(database, 1)
		return
	var renderer = RENDERER_SCRIPT.new()
	renderer.configure(database.sprites)
	var schools: Array[String] = database.school_ids()
	var pose_frames: Array = database.sprites.get("templates", {}).get("frames", [])
	if schools.size() != 16 or pose_frames.size() != 24:
		push_error("Atlas contract must remain 16 schools × 24 frames.")
		await _finish_export(database, 1)
		return
	var atlas_width := CELL_WIDTH * pose_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for row in range(schools.size()):
		var school_id := schools[row]
		var fighter := {
			"id": "atlas-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40,
			"injured": 0
		}
		for frame_index in range(pose_frames.size()):
			var frame: Image = renderer.render_frame(fighter, frame_index, false)
			atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(frame_index * CELL_WIDTH, row * CELL_HEIGHT))
	var output_directory := ProjectSettings.globalize_path("res://art/generated")
	var make_directory := DirAccess.make_dir_recursive_absolute(output_directory)
	if make_directory != OK and make_directory != ERR_ALREADY_EXISTS:
		push_error("Could not create the generated art directory: %s" % error_string(make_directory))
		await _finish_export(database, 1)
		return
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_PATH))
	if error != OK:
		push_error("Could not write the native pixel atlas: %s" % error_string(error))
		await _finish_export(database, 1)
		return
	print("NATIVE PIXEL ATLAS EXPORTED: %s" % OUTPUT_PATH)
	print("ATLAS: %d×%d px · %d schools · %d frames per school · %d cells" % [
		atlas_width, atlas_height, schools.size(), pose_frames.size(), schools.size() * pose_frames.size()
	])
	var physique_error := _export_physique_review_atlas(renderer, schools, pose_frames)
	if physique_error != OK:
		push_error("Could not export the physique review atlas: %s" % error_string(physique_error))
		await _finish_export(database, 1)
		return
	var locomotion_frames: Array = database.sprites.get("templates", {}).get("locomotionFrames", [])
	var retreat_frames: Array = database.sprites.get("templates", {}).get("retreatFrames", [])
	if locomotion_frames.size() != 8 or retreat_frames.size() != 8:
		push_error("Movement review requires eight forward and eight retreat gait frames.")
		await _finish_export(database, 1)
		return
	var locomotion_error := _export_locomotion_review_atlas(renderer, schools, locomotion_frames, retreat_frames)
	if locomotion_error != OK:
		push_error("Could not export the locomotion review atlas: %s" % error_string(locomotion_error))
		await _finish_export(database, 1)
		return
	var silhouette_error := _export_silhouette_review_atlas(renderer, schools)
	if silhouette_error != OK:
		push_error("Could not export the silhouette review atlas: %s" % error_string(silhouette_error))
		await _finish_export(database, 1)
		return
	var impact_frames: Array = database.sprites.get("templates", {}).get("impactFrames", [])
	if impact_frames.size() != 6:
		push_error("Impact review requires six authored hit, stagger and knockdown poses.")
		await _finish_export(database, 1)
		return
	var impact_error := _export_impact_review_atlas(renderer, schools, impact_frames)
	if impact_error != OK:
		push_error("Could not export the impact review atlas: %s" % error_string(impact_error))
		await _finish_export(database, 1)
		return
	var weapon_attack_error := _export_weapon_attack_review_atlas(renderer)
	if weapon_attack_error != OK:
		push_error("Could not export the weapon attack review atlas: %s" % error_string(weapon_attack_error))
		await _finish_export(database, 1)
		return
	var school_attack_error := _export_school_attack_review_atlas(renderer, schools)
	if school_attack_error != OK:
		push_error("Could not export the school attack review atlas: %s" % error_string(school_attack_error))
		await _finish_export(database, 1)
		return
	var school_riposte_error := _export_school_riposte_review_atlas(renderer, schools)
	if school_riposte_error != OK:
		push_error("Could not export the school riposte review atlas: %s" % error_string(school_riposte_error))
		await _finish_export(database, 1)
		return
	var school_head_error := _export_school_head_identity_review_atlas(renderer, schools)
	if school_head_error != OK:
		push_error("Could not export the school head identity review atlas: %s" % error_string(school_head_error))
		await _finish_export(database, 1)
		return
	var defense_error := _export_school_defense_review_atlas(renderer, schools)
	if defense_error != OK:
		push_error("Could not export the school defense review atlas: %s" % error_string(defense_error))
		await _finish_export(database, 1)
		return
	var school_recovery_error := _export_school_recovery_review_atlas(renderer, schools)
	if school_recovery_error != OK:
		push_error("Could not export the school recovery review atlas: %s" % error_string(school_recovery_error))
		await _finish_export(database, 1)
		return
	var weapon_defense_recovery_error := _export_weapon_defense_recovery_review_atlas(renderer)
	if weapon_defense_recovery_error != OK:
		push_error("Could not export the weapon defense/recovery review atlas: %s" % error_string(weapon_defense_recovery_error))
		await _finish_export(database, 1)
		return
	await _finish_export(database, 0)

func _export_physique_review_atlas(renderer, schools: Array[String], pose_frames: Array) -> int:
	var atlas_width := CELL_WIDTH * pose_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size() * PHYSIQUE_PROFILES.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		for physique_index in range(PHYSIQUE_PROFILES.size()):
			var physique_id: String = PHYSIQUE_PROFILES[physique_index]
			var fighter := {
				"id": "physique-review-%s-%s" % [school_id, physique_id],
				"classId": school_id,
				"physique": physique_id,
				"gear": {},
				"hp": 40,
				"maxHp": 40,
				"injured": 0
			}
			var row := school_index * PHYSIQUE_PROFILES.size() + physique_index
			for frame_index in range(pose_frames.size()):
				var frame: Image = renderer.render_frame(fighter, frame_index, false)
				atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(frame_index * CELL_WIDTH, row * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_PHYSIQUE_PATH))
	if error != OK:
		return error
	print("PHYSIQUE REVIEW ATLAS EXPORTED: %s" % OUTPUT_PHYSIQUE_PATH)
	print("PHYSIQUE REVIEW: %d×%d px · %d schools · %d physiques per school · %d cells" % [
		atlas_width, atlas_height, schools.size(), PHYSIQUE_PROFILES.size(),
		schools.size() * PHYSIQUE_PROFILES.size() * pose_frames.size()
	])
	return OK

func _export_locomotion_review_atlas(renderer, schools: Array[String], locomotion_frames: Array, retreat_frames: Array) -> int:
	if locomotion_frames.size() != 8 or retreat_frames.size() != 8:
		return ERR_INVALID_DATA
	var movement_frames: Array = locomotion_frames.duplicate()
	movement_frames.append_array(retreat_frames)
	var atlas_width := CELL_WIDTH * movement_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "locomotion-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40,
			"injured": 0
		}
		for gait_index in range(movement_frames.size()):
			var frame: Image = renderer.render_frame(fighter, 0, false, movement_frames[gait_index])
			atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(gait_index * CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_LOCOMOTION_PATH))
	if error != OK:
		return error
	print("LOCOMOTION REVIEW ATLAS EXPORTED: %s" % OUTPUT_LOCOMOTION_PATH)
	print("LOCOMOTION REVIEW: %d×%d px · %d schools · %d forward + %d retreat poses per school · %d cells" % [
		atlas_width, atlas_height, schools.size(), locomotion_frames.size(), retreat_frames.size(), schools.size() * movement_frames.size()
	])
	return OK

func _export_impact_review_atlas(renderer, schools: Array[String], impact_frames: Array) -> int:
	if schools.size() != 16 or impact_frames.size() != 6:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH * impact_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "impact-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40
		}
		for impact_index in range(impact_frames.size()):
			var frame: Image = renderer.render_frame(fighter, 0, false, impact_frames[impact_index])
			atlas.blit_rect(frame, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(impact_index * CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_IMPACT_PATH))
	if error != OK:
		return error
	print("IMPACT REVIEW ATLAS EXPORTED: %s" % OUTPUT_IMPACT_PATH)
	print("IMPACT REVIEW: %d×%d px · %d schools · %d response/knockdown poses" % [
		atlas_width, atlas_height, schools.size(), impact_frames.size()
	])
	return OK

func _export_weapon_attack_review_atlas(renderer) -> int:
	if WEAPON_ATTACK_CASES.size() != 8:
		return ERR_INVALID_DATA
	# Each profile occupies a side-by-side strike/riposte pair. Two profiles per row.
	var atlas_width := CELL_WIDTH * 4
	var atlas_height := CELL_HEIGHT * 4
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for profile_index in range(WEAPON_ATTACK_CASES.size()):
		var attack_case: Dictionary = WEAPON_ATTACK_CASES[profile_index]
		var profile_id := str(attack_case.get("profile", ""))
		var weapon_id := str(attack_case.get("weapon", ""))
		var fighter := {
			"id": "weapon-attack-review-" + profile_id,
			"classId": "murmillo",
			"gear": {"weapon": weapon_id},
			"hp": 40,
			"maxHp": 40
		}
		var strike_image: Image = renderer.render_weapon_attack_frame(fighter, 10, false, false)
		var riposte_image: Image = renderer.render_weapon_attack_frame(fighter, 10, true, false)
		var pair_column := (profile_index % 2) * 2
		var row := int(profile_index / 2)
		atlas.blit_rect(strike_image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(pair_column * CELL_WIDTH, row * CELL_HEIGHT))
		atlas.blit_rect(riposte_image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i((pair_column + 1) * CELL_WIDTH, row * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_WEAPON_ATTACK_PATH))
	if error != OK:
		return error
	print("WEAPON ATTACK REVIEW ATLAS EXPORTED: %s" % OUTPUT_WEAPON_ATTACK_PATH)
	print("WEAPON ATTACK REVIEW: %d×%d px · eight families · strike/riposte pairs; row order: blade, thrust, heavy, rapid, punch, ranged, scissor, control" % [atlas_width, atlas_height])
	return OK


func _export_school_attack_review_atlas(renderer, schools: Array[String]) -> int:
	if schools.size() != 16:
		return ERR_INVALID_DATA
	# Four schools per row; each school has an adjacent strike/riposte pair with the same gladius.
	var atlas_width := CELL_WIDTH * 8
	var atlas_height := CELL_HEIGHT * 4
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "school-attack-review-" + school_id,
			"classId": school_id,
			"gear": {"weapon": "gladius"},
			"hp": 40,
			"maxHp": 40
		}
		var strike_image: Image = renderer.render_weapon_attack_frame(fighter, 10, false, false)
		var riposte_image: Image = renderer.render_weapon_attack_frame(fighter, 10, true, false)
		var row := int(school_index / 4)
		var pair_column := (school_index % 4) * 2
		atlas.blit_rect(strike_image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(pair_column * CELL_WIDTH, row * CELL_HEIGHT))
		atlas.blit_rect(riposte_image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i((pair_column + 1) * CELL_WIDTH, row * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_SCHOOL_ATTACK_PATH))
	if error != OK:
		return error
	print("SCHOOL ATTACK REVIEW ATLAS EXPORTED: %s" % OUTPUT_SCHOOL_ATTACK_PATH)
	print("SCHOOL ATTACK REVIEW: %d×%d px · 16 schools · same gladius · strike/riposte pairs · row-major class order" % [atlas_width, atlas_height])
	return OK


func _export_school_riposte_review_atlas(renderer, schools: Array[String]) -> int:
	if schools.size() != 16:
		return ERR_INVALID_DATA
	var source_frames: Array[int] = []
	for frame_index in range(6, 17):
		source_frames.append(frame_index)
	var atlas_width := CELL_WIDTH * source_frames.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "school-riposte-review-" + school_id,
			"classId": school_id,
			"gear": {"weapon": "gladius"},
			"hp": 40,
			"maxHp": 40
		}
		for pose_index in range(source_frames.size()):
			var source_frame := source_frames[pose_index]
			var image: Image = renderer.render_weapon_attack_frame(fighter, source_frame, true, false)
			if image.get_size() != Vector2i(CELL_WIDTH, CELL_HEIGHT):
				return ERR_INVALID_DATA
			atlas.blit_rect(image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(pose_index * CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_SCHOOL_RIPOSTE_PATH))
	if error != OK:
		return error
	print("SCHOOL RIPOSTE REVIEW ATLAS EXPORTED: %s" % OUTPUT_SCHOOL_RIPOSTE_PATH)
	print("SCHOOL RIPOSTE REVIEW: %d×%d px · 16 schools · eleven school-specific riposte stages per school" % [atlas_width, atlas_height])
	return OK


func _export_school_head_identity_review_atlas(renderer, schools: Array[String]) -> int:
	if schools.size() != 16:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "school-head-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40
		}
		var image: Image = renderer.render_frame(fighter, 0, false)
		if image.get_size() != Vector2i(CELL_WIDTH, CELL_HEIGHT):
			return ERR_INVALID_DATA
		atlas.blit_rect(image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(0, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_SCHOOL_HEAD_PATH))
	if error != OK:
		return error
	print("SCHOOL HEAD IDENTITY REVIEW ATLAS EXPORTED: %s" % OUTPUT_SCHOOL_HEAD_PATH)
	print("SCHOOL HEAD IDENTITY REVIEW: %d×%d px · 16 school-specific head/helmet silhouettes" % [atlas_width, atlas_height])
	return OK


func _export_school_defense_review_atlas(renderer, schools: Array[String]) -> int:
	if schools.size() != 16 or DEFENSIVE_POSE_FRAMES.size() != 6:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH * DEFENSIVE_POSE_FRAMES.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "school-defense-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40
		}
		for pose_index in range(DEFENSIVE_POSE_FRAMES.size()):
			var source_frame := int(DEFENSIVE_POSE_FRAMES[pose_index])
			var image: Image = renderer.render_defensive_frame(fighter, source_frame, false)
			if image.get_size() != Vector2i(CELL_WIDTH, CELL_HEIGHT):
				return ERR_INVALID_DATA
			atlas.blit_rect(image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(pose_index * CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_DEFENSE_PATH))
	if error != OK:
		return error
	print("SCHOOL DEFENSE REVIEW ATLAS EXPORTED: %s" % OUTPUT_DEFENSE_PATH)
	print("SCHOOL DEFENSE REVIEW: %d×%d px · 16 schools · six authored parry poses per school · row-major class order" % [atlas_width, atlas_height])
	return OK


func _export_school_recovery_review_atlas(renderer, schools: Array[String]) -> int:
	if schools.size() != 16 or RECOVERY_POSE_FRAMES.size() != 6:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH * RECOVERY_POSE_FRAMES.size()
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "school-recovery-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40
		}
		for pose_index in range(RECOVERY_POSE_FRAMES.size()):
			var source_frame := int(RECOVERY_POSE_FRAMES[pose_index])
			var image: Image = renderer.render_weapon_recovery_frame(fighter, source_frame, false)
			if image.get_size() != Vector2i(CELL_WIDTH, CELL_HEIGHT):
				return ERR_INVALID_DATA
			atlas.blit_rect(image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(pose_index * CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_SCHOOL_RECOVERY_PATH))
	if error != OK:
		return error
	print("SCHOOL RECOVERY REVIEW ATLAS EXPORTED: %s" % OUTPUT_SCHOOL_RECOVERY_PATH)
	print("SCHOOL RECOVERY REVIEW: %d×%d px · 16 schools · six return-to-guard poses per school" % [atlas_width, atlas_height])
	return OK


func _export_weapon_defense_recovery_review_atlas(renderer) -> int:
	if WEAPON_DEFENSE_RECOVERY_CASES.size() != 8 or DEFENSIVE_POSE_FRAMES.size() != 6 or RECOVERY_POSE_FRAMES.size() != 6:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH * 12
	var atlas_height := CELL_HEIGHT * WEAPON_DEFENSE_RECOVERY_CASES.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for case_index in range(WEAPON_DEFENSE_RECOVERY_CASES.size()):
		var pose_case: Dictionary = WEAPON_DEFENSE_RECOVERY_CASES[case_index]
		var fighter := {
			"id": "weapon-defense-recovery-review-" + str(pose_case.get("profile", case_index)),
			"classId": str(pose_case.get("school", "murmillo")),
			"gear": {"weapon": str(pose_case.get("weapon", "gladius"))},
			"hp": 40,
			"maxHp": 40
		}
		if renderer.weapon_attack_profile_id(fighter) != str(pose_case.get("profile", "")):
			return ERR_INVALID_DATA
		for pose_index in range(6):
			var defense_source := int(DEFENSIVE_POSE_FRAMES[pose_index])
			var defense_image: Image = renderer.render_defensive_frame(fighter, defense_source, false)
			var recovery_source := int(RECOVERY_POSE_FRAMES[pose_index])
			var recovery_image: Image = renderer.render_weapon_recovery_frame(fighter, recovery_source, false)
			if defense_image.get_size() != Vector2i(CELL_WIDTH, CELL_HEIGHT) or recovery_image.get_size() != Vector2i(CELL_WIDTH, CELL_HEIGHT):
				return ERR_INVALID_DATA
			atlas.blit_rect(defense_image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(pose_index * CELL_WIDTH, case_index * CELL_HEIGHT))
			atlas.blit_rect(recovery_image, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i((pose_index + 6) * CELL_WIDTH, case_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_WEAPON_DEFENSE_RECOVERY_PATH))
	if error != OK:
		return error
	print("WEAPON DEFENSE/RECOVERY REVIEW ATLAS EXPORTED: %s" % OUTPUT_WEAPON_DEFENSE_RECOVERY_PATH)
	print("WEAPON DEFENSE/RECOVERY REVIEW: %d×%d px · eight weapon families · first six columns parry, last six columns recovery" % [atlas_width, atlas_height])
	return OK


func _export_silhouette_review_atlas(renderer, schools: Array[String]) -> int:
	if schools.size() != 16:
		return ERR_INVALID_DATA
	var atlas_width := CELL_WIDTH * 2
	var atlas_height := CELL_HEIGHT * schools.size()
	var atlas := Image.create(atlas_width, atlas_height, false, Image.FORMAT_RGBA8)
	atlas.fill(Color(0, 0, 0, 0))
	for school_index in range(schools.size()):
		var school_id := schools[school_index]
		var fighter := {
			"id": "silhouette-review-" + school_id,
			"classId": school_id,
			"gear": {},
			"hp": 40,
			"maxHp": 40
		}
		var guard_shape: Image = renderer.render_silhouette(fighter, 0)
		var attack_shape: Image = renderer.render_silhouette(fighter, 12)
		atlas.blit_rect(guard_shape, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(0, school_index * CELL_HEIGHT))
		atlas.blit_rect(attack_shape, Rect2i(0, 0, CELL_WIDTH, CELL_HEIGHT), Vector2i(CELL_WIDTH, school_index * CELL_HEIGHT))
	var error := atlas.save_png(ProjectSettings.globalize_path(OUTPUT_SILHOUETTE_PATH))
	if error != OK:
		return error
	print("SILHOUETTE REVIEW ATLAS EXPORTED: %s" % OUTPUT_SILHOUETTE_PATH)
	print("SILHOUETTE REVIEW: %d×%d px · %d schools · guard + strike silhouettes" % [
		atlas_width, atlas_height, schools.size()
	])
	return OK


func _finish_export(database: Node, exit_code: int) -> void:
	database.queue_free()
	await process_frame
	quit(exit_code)
