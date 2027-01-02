extends SceneTree

const DATABASE_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const STABLES_SCRIPT = preload("res://scripts/stables_scene.gd")
const PIXEL_FIGHTER_SCRIPT = preload("res://scripts/pixel_fighter.gd")
const ARENA_STAGE_SCRIPT = preload("res://scripts/arena_stage.gd")

func _check_impact_feedback(failures: Array[String]) -> void:
	var hitstop_light := ARENA_STAGE_SCRIPT.impact_hitstop_duration_ms("hit", false, "unarmed", 1.0, false)
	var hitstop_medium := ARENA_STAGE_SCRIPT.impact_hitstop_duration_ms("hit", false, "gladius", 2.0, false)
	var hitstop_heavy := ARENA_STAGE_SCRIPT.impact_hitstop_duration_ms("hit", false, "hammer", 5.0, false)
	var hitstop_critical := ARENA_STAGE_SCRIPT.impact_hitstop_duration_ms("hit", true, "gladius", 2.0, false)
	var hitstop_parry := ARENA_STAGE_SCRIPT.impact_hitstop_duration_ms("parry", false, "gladius", 2.0, false)
	if hitstop_light != 40 or hitstop_medium != 78 or hitstop_heavy != 125 or hitstop_critical != 135 or hitstop_parry != 45:
		failures.append("Weapon-class hitstop durations did not preserve light, medium, heavy, critical and shield-block timings.")
	var fighter = PIXEL_FIGHTER_SCRIPT.new()
	root.add_child(fighter)
	fighter.set_process(false)
	fighter.trigger_visual_hitstop(80, Vector2.RIGHT, 1.0)
	fighter._process(0.016)
	if float(fighter.visual_hitstop_remaining) <= 0.0 or fighter.visual_hitstop_offset == Vector2.ZERO:
		failures.append("Native hitstop did not freeze the sprite or produce a one-pixel shake.")
	fighter._process(0.080)
	if float(fighter.visual_hitstop_remaining) > 0.0 or fighter.visual_hitstop_offset != Vector2.ZERO:
		failures.append("Native hitstop did not restore the sprite offset after the freeze.")
	fighter.trigger_hit_flash(34)
	var flash_material := fighter.sprite.material as ShaderMaterial
	if flash_material == null or float(flash_material.get_shader_parameter("flash_strength")) < 0.99:
		failures.append("Native white hit flash did not activate or clear after two frames.")
	else:
		fighter._process(0.040)
		if float(flash_material.get_shader_parameter("flash_strength")) > 0.01:
			failures.append("Native white hit flash did not activate or clear after two frames.")
	fighter.queue_free()

func _initialize() -> void:
	call_deferred("_run_suite")

func _run_suite() -> void:
	var failures: Array[String] = []
	_check_impact_feedback(failures)
	await _check_skip_fight(failures)
	if int(ProjectSettings.get_setting("application/run/max_fps", 0)) != 60:
		failures.append("Native runtime is not capped at the 60 FPS presentation target.")
	if int(ProjectSettings.get_setting("physics/common/physics_ticks_per_second", 0)) != 60:
		failures.append("Native combat physics is not configured for 60 ticks per second.")
	var ludus_scene_instance := load("res://scenes/ludus.tscn").instantiate() as Control
	root.add_child(ludus_scene_instance)
	await process_frame
	var tribune_layer := ludus_scene_instance.get_node_or_null("TribuneLayer") as Node2D
	if tribune_layer == null or tribune_layer.get_child_count() != 7:
		failures.append("Native Ludus scene did not create seven separate tribune actors and foreground layers.")
	else:
		var required_tribune_nodes: Array[String] = [
			"TribuneCurtainLeft", "TribuneCurtainRight", "Dominus",
			"Domina", "Architect", "TribuneAttendant", "TribuneBalustradeFront"
		]
		for element_name in required_tribune_nodes:
			if ludus_scene_instance.call("get_tribune_element", element_name) == null:
				failures.append("Native Ludus tribune is missing independent node %s." % element_name)
		var dominus_node := ludus_scene_instance.call("get_tribune_element", "Dominus") as Node2D
		var domina_node := ludus_scene_instance.call("get_tribune_element", "Domina") as Node2D
		var attendant_node := ludus_scene_instance.call("get_tribune_element", "TribuneAttendant") as Node2D
		var architect_node := ludus_scene_instance.call("get_tribune_element", "Architect") as Node2D
		var curtain_right_node := ludus_scene_instance.call("get_tribune_element", "TribuneCurtainRight") as Node2D
		if dominus_node == null or str(dominus_node.get("element_role")) != "dominus":
			failures.append("Native Ludus Dominus does not use its dedicated authored pixel character.")
		if domina_node == null or str(domina_node.get("element_role")) != "domina":
			failures.append("Native Ludus domina does not use her dedicated authored pixel character.")
		if attendant_node == null or str(attendant_node.get("element_role")) != "attendant":
			failures.append("Native Ludus attendant does not use a separate authored pixel character.")
		if architect_node == null or str(architect_node.get("element_role")) != "architect" or architect_node.position.x <= domina_node.position.x:
			failures.append("Native Ludus architect is not a separate authored pixel character beside the domina.")
		if dominus_node != null and domina_node != null and attendant_node != null:
			if dominus_node.z_index <= domina_node.z_index or domina_node.z_index <= attendant_node.z_index:
				failures.append("Native Ludus Dominus is not the foremost visual focal character.")
		if curtain_right_node == null or not is_equal_approx(curtain_right_node.scale.x, -1.0):
			failures.append("Native Ludus right curtain is not independently mirrored.")
		var expected_layer_scale := float(ludus_scene_instance.call("get_integer_scale"))
		if not is_equal_approx(tribune_layer.scale.x, expected_layer_scale) or not is_equal_approx(tribune_layer.scale.y, expected_layer_scale):
			failures.append("Native Ludus tribune layer does not inherit the integer pixel scale.")
	var default_medicus := ludus_scene_instance.call("get_ground_floor_room", "medicus") as Node2D
	var default_kitchen := ludus_scene_instance.call("get_ground_floor_room", "kitchen") as Node2D
	var empty_plot := ludus_scene_instance.call("get_ground_floor_room", "bathhouse_plot") as Node2D
	var default_barracks := ludus_scene_instance.call("get_ground_floor_room", "barracks") as Node2D
	if default_medicus == null or not bool(default_medicus.call("is_bricked")):
		failures.append("An unbuilt medicus room did not render as a bricked doorway.")
	if default_kitchen == null or not bool(default_kitchen.call("is_bricked")):
		failures.append("An unbuilt kitchen did not render as a bricked doorway.")
	if default_barracks == null or not bool(default_barracks.call("is_bricked")):
		failures.append("Unbuilt barracks did not render as sealed cells.")
	if empty_plot == null or not bool(empty_plot.call("is_open_parcel")):
		failures.append("The vacant construction plot was not preserved as an open parcel.")

	var ground_layout: Dictionary = ludus_scene_instance.call("get_ground_floor_layout")
	var room_bays: Array = ground_layout.get("room_bays", [])
	if room_bays.size() != 6:
		failures.append("Native Ludus ground-floor layout did not load the six mockup bays.")
	elif int(room_bays[0].get("x", -1)) != 8 or int(room_bays[3].get("x", -1)) != 290 or int(room_bays[5].get("x", -1)) != 414:
		failures.append("Native Ludus room bays do not preserve the exact 480x270 mockup positions.")

	var review_campaign := {
		"upgrades": {
			"medicus": 2, "kitchen": 0, "granary": 1, "armory": 1,
			"baths": 0, "doctore": 1, "barracks": 2
		}
	}
	ludus_scene_instance.call("configure_campaign_state", review_campaign)
	var built_medicus := ludus_scene_instance.call("get_ground_floor_room", "medicus") as Node2D
	var locked_kitchen := ludus_scene_instance.call("get_ground_floor_room", "kitchen") as Node2D
	var built_barracks := ludus_scene_instance.call("get_ground_floor_room", "barracks") as Node2D
	if built_medicus == null or not bool(built_medicus.call("is_built")) or int(built_medicus.get("upgrade_level")) != 2:
		failures.append("An upgraded medicus room did not display its campaign level.")
	if locked_kitchen == null or not bool(locked_kitchen.call("is_bricked")):
		failures.append("A zero-level kitchen displayed as a built room.")
	if built_barracks == null or not bool(built_barracks.call("is_built")) or int(built_barracks.get("upgrade_level")) != 2:
		failures.append("Upgraded barracks cells did not respond to the campaign upgrade level.")
	var stable_scene: Control = STABLES_SCRIPT.new()
	stable_scene.set_size(Vector2(960.0, 540.0))
	root.add_child(stable_scene)
	await process_frame
	stable_scene.call("configure_stable", 2)
	if int(stable_scene.call("get_stable_level")) != 2:
		failures.append("Stables scene did not reflect the selected facility tier.")
	if int(stable_scene.call("get_stall_count")) != 3:
		failures.append("Stables scene did not render its three architectural bays.")
	if int(stable_scene.call("get_integer_scale")) != 2:
		failures.append("Stables scene did not preserve integer pixel scaling at 960x540.")
	stable_scene.call("configure_stable", 0)
	if int(stable_scene.call("get_stable_level")) != 0:
		failures.append("Unbuilt stables did not switch to their closed visual state.")
	stable_scene.queue_free()
	await process_frame

	ludus_scene_instance.queue_free()
	await process_frame
	var yard_script = load("res://scripts/ludus_yard.gd")
	var ludus_yard = yard_script.new()
	root.add_child(ludus_yard)
	await process_frame
	var summer_yard_texture := ludus_yard.get("_yard_texture") as ImageTexture
	if summer_yard_texture == null or summer_yard_texture.get_width() != 384 or summer_yard_texture.get_height() != 112:
		failures.append("Native Ludus yard did not create a 384x112 pixel texture.")
	else:
		var summer_yard_image: Image = summer_yard_texture.get_image()
		ludus_yard.set_environment("winter", "clear")
		var winter_yard_texture := ludus_yard.get("_yard_texture") as ImageTexture
		if winter_yard_texture == null or _count_different_pixels(summer_yard_image, winter_yard_texture.get_image(), 0, 383, 0, 111) < 200:
			failures.append("Native Ludus yard seasonal palette did not change the environment texture.")
	ludus_yard.queue_free()
	await process_frame

	var yard_database = DATABASE_SCRIPT.new()
	root.add_child(yard_database)
	await process_frame
	if yard_database.is_ready:
		var atlas_yard = yard_script.new()
		root.add_child(atlas_yard)
		atlas_yard.size = Vector2(1344.0, 392.0)
		atlas_yard.populate([
			yard_database.make_fighter("murmillo", "Atlas Blue", "native-yard-atlas-blue", 3),
			yard_database.make_fighter("retiarius", "Atlas Red", "native-yard-atlas-red", 3)
		], yard_database.sprites)
		await process_frame
		var atlas_view_count := 0
		for yard_view in atlas_yard.get("_views"):
			if yard_view.fighter_sprite != null and not yard_view.fighter_sprite.stage2_visual_track.is_empty() and not yard_view.stretch and yard_view.viewport.size.x >= 160:
				atlas_view_count += 1
		if atlas_view_count != 2:
			failures.append("Native Ludus yard did not load unclipped stage2 atlas views from data/stage2_atlases.json.")
		atlas_yard.queue_free()
	yard_database.queue_free()
	await process_frame

	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	if not database.is_ready:
		failures.append("Native data catalogue did not load: %s" % str(database.load_errors))
	else:
		if database.school_ids().size() != 16:
			failures.append("Expected 16 fighting schools.")

		var sampled_physiques: Dictionary = {}
		for sample_index in range(64):
			var sample_id := "physique-sample-" + str(sample_index)
			var sample_fighter: Dictionary = database.make_fighter("murmillo", "Physique Sample", sample_id, 1)
			var repeat_fighter: Dictionary = database.make_fighter("murmillo", "Physique Sample", sample_id, 1)
			var physique_id := str(sample_fighter.get("physique", ""))
			if physique_id not in ["lean", "athletic", "stocky", "heavy"]:
				failures.append("Generated fighter has an unsupported visual physique.")
			if physique_id != str(repeat_fighter.get("physique", "")):
				failures.append("Generated fighter physique is not deterministic for a stable identity.")
			sampled_physiques[physique_id] = true
		if sampled_physiques.size() < 2:
			failures.append("A same-school recruit sample did not produce individual physique variety.")
		var node_total := 0
		for school_id in database.school_ids():
			node_total += database.skill_nodes(school_id).size()
		if node_total != 350:
			failures.append("Expected 350 specialization nodes, found %d." % node_total)
		if database.sprites.get("poseFrames", []).size() != 24:
			failures.append("Expected the 24-pose sprite descriptor set.")
		if database.mythology.get("deities", {}).size() != 15:
			failures.append("Expected 15 deity records.")
		var renderer_script = load("res://scripts/pixel_template_renderer.gd")
		var pixel_renderer = renderer_script.new()
		pixel_renderer.configure(database.sprites)
		for school_id in database.school_ids():
			var sprite_fighter := {"id": "pixel-test-" + school_id, "classId": school_id, "gear": {}, "hp": 40, "maxHp": 40}
			for frame_index in range(24):
				var sprite_image: Image = pixel_renderer.render_frame(sprite_fighter, frame_index)
				if sprite_image.get_width() != 32 or sprite_image.get_height() != 40:
					failures.append("Wrong native sprite dimensions for %s." % school_id)
					break
				var opaque_pixels := 0
				for y in range(40):
					for x in range(32):
						if sprite_image.get_pixel(x, y).a > 0.0:
							opaque_pixels += 1
				if opaque_pixels < 80:
					failures.append("Pixel template %s frame %d rendered too few pixels." % [school_id, frame_index])
					break

		# Verify both thighs overlap the pelvis and torso motion never detaches the feet.
		var hip_anchor_cases: Array[Dictionary] = [
			{"waistLeft": 12, "legTopY": 22, "legWidth": 4, "bodyY": -2, "backX": -3, "frontX": 4, "backY": -1, "frontY": 1, "backFootY": -2, "frontFootY": -1},
			{"waistLeft": 14, "legTopY": 23, "legWidth": 5, "bodyY": 0, "backX": 0, "frontX": 0, "backY": 0, "frontY": 0, "backFootY": 0, "frontFootY": 0},
			{"waistLeft": 16, "legTopY": 25, "legWidth": 6, "bodyY": 4, "backX": 2, "frontX": -2, "backY": 1, "frontY": -2, "backFootY": -1, "frontFootY": -2}
		]
		for hip_case in hip_anchor_cases:
			var hip_width := int(hip_case.get("legWidth", 4))
			var safe_hip_width := clampi(hip_width, 4, 6)
			var hip_waist := int(hip_case.get("waistLeft", 14))
			var hip_body_y := int(hip_case.get("bodyY", 0))
			var hip_back_y := int(hip_case.get("backY", 0))
			var hip_front_y := int(hip_case.get("frontY", 0))
			var hip_back_foot := int(hip_case.get("backFootY", 0))
			var hip_front_foot := int(hip_case.get("frontFootY", 0))
			var hip_leg_top := int(hip_case.get("legTopY", 23))
			var hip_layout: Dictionary = pixel_renderer._profile_leg_layout(
				hip_waist, hip_leg_top, hip_width, hip_body_y,
				int(hip_case.get("backX", 0)), int(hip_case.get("frontX", 0)),
				hip_back_y, hip_front_y, hip_back_foot, hip_front_foot
			)
			var far_hip_x := int(hip_layout.get("farX", -1))
			var near_hip_x := int(hip_layout.get("nearX", -1))
			if far_hip_x < 0 or far_hip_x + safe_hip_width - 1 < hip_waist - 1:
				failures.append("Rear thigh detached from the pelvis bridge in hip case %s." % str(hip_case))
			if near_hip_x < hip_waist + 1 or near_hip_x > hip_waist + 4:
				failures.append("Lead thigh detached from the pelvis bridge in hip case %s." % str(hip_case))
			var expected_far_ankle := 36 + hip_back_y + hip_back_foot
			var expected_near_ankle := 35 + hip_front_y + hip_front_foot
			var leg_height_for_case := 37 - hip_leg_top
			var actual_far_ankle := int(hip_layout.get("farY", -999)) + leg_height_for_case - 2 + int(hip_layout.get("farFootFollow", 999))
			var actual_near_ankle := int(hip_layout.get("nearY", -999)) + leg_height_for_case - 2 + int(hip_layout.get("nearFootFollow", 999))
			if actual_far_ankle != expected_far_ankle or actual_near_ankle != expected_near_ankle:
				failures.append("Torso lift/crouch shifted a planted ankle away from its authored foot anchor.")
			if int(hip_layout.get("farY", -999)) != mini(hip_leg_top + hip_body_y + hip_back_y + 1, 24 + hip_body_y):
				failures.append("Rear thigh did not follow the moving pelvis vertically.")
			if int(hip_layout.get("nearY", -999)) != mini(hip_leg_top + hip_body_y + hip_front_y, 24 + hip_body_y):
				failures.append("Lead thigh did not follow the moving pelvis vertically.")
			if int(hip_layout.get("farY", 999)) > 24 + hip_body_y or int(hip_layout.get("nearY", 999)) > 24 + hip_body_y:
				failures.append("Upper thigh began below the pelvis bridge in hip case %s." % str(hip_case))

		# Exercise the pelvis/leg attachment across every school and recruit physique.
		var anatomy_physiques := ["lean", "athletic", "stocky", "heavy"]
		for anatomy_school in database.school_ids():
			var anatomy_kit: Dictionary = database.sprites.get("kits", {}).get(anatomy_school, {})
			for anatomy_physique in anatomy_physiques:
				var anatomy_fighter := {
					"id": "hip-grid-%s-%s" % [anatomy_school, anatomy_physique],
					"classId": anatomy_school,
					"physique": anatomy_physique,
					"gear": {},
					"hp": 40,
					"maxHp": 40
				}
				var anatomy_profile: Dictionary = pixel_renderer._physique_profile(anatomy_fighter, anatomy_kit)
				var anatomy_leg_width := clampi(int(anatomy_profile.get("legWidth", 4)), 4, 6)
				var anatomy_leg_height := int(anatomy_profile.get("legHeight", 14))
				for anatomy_body_y in [-2, 0, 4]:
					for anatomy_body_x in [-2, 2]:
						var anatomy_waist: int = 14 + int(anatomy_body_x)
						var anatomy_layout: Dictionary = pixel_renderer._profile_leg_layout(
							anatomy_waist, 37 - anatomy_leg_height, anatomy_leg_width, int(anatomy_body_y),
							-3, 4, -1, 1, -2, -1
						)
						var anatomy_far_x := int(anatomy_layout.get("farX", -1))
						var anatomy_near_x := int(anatomy_layout.get("nearX", -1))
						if anatomy_far_x < 0 or anatomy_far_x + anatomy_leg_width - 1 < anatomy_waist - 1:
							failures.append("Rear thigh lost its pelvis overlap for %s / %s." % [anatomy_school, anatomy_physique])
						if anatomy_near_x < anatomy_waist + 1 or anatomy_near_x > anatomy_waist + 4:
							failures.append("Lead thigh lost its pelvis overlap for %s / %s." % [anatomy_school, anatomy_physique])
						var anatomy_far_ankle := int(anatomy_layout.get("farY", -999)) + anatomy_leg_height - 2 + int(anatomy_layout.get("farFootFollow", 999))
						var anatomy_near_ankle := int(anatomy_layout.get("nearY", -999)) + anatomy_leg_height - 2 + int(anatomy_layout.get("nearFootFollow", 999))
						if anatomy_far_ankle != 33 or anatomy_near_ankle != 35:
							failures.append("Moving torso displaced a planted foot for %s / %s." % [anatomy_school, anatomy_physique])
						if int(anatomy_layout.get("farY", 999)) > 24 + anatomy_body_y or int(anatomy_layout.get("nearY", 999)) > 24 + anatomy_body_y:
							failures.append("Upper thigh dropped below the pelvis bridge for %s / %s." % [anatomy_school, anatomy_physique])

		var stance_profiles: Dictionary = {}
		for school_id in database.school_ids():
			var school_kit: Dictionary = database.sprites.get("kits", {}).get(school_id, {})
			var stance_id := str(school_kit.get("stanceProfile", ""))
			if stance_id not in ["square", "pressing", "bladed", "wide", "mobile", "hunter", "compact", "ranged"]:
				failures.append("School %s has no valid distinctive stance profile." % school_id)
			stance_profiles[stance_id] = true
		if stance_profiles.size() < 6:
			failures.append("Fighting schools do not have enough distinct stance profiles.")

		var lean_physique: Dictionary = {
			"id": "physique-comparison", "classId": "pugilist", "physique": "lean",
			"gear": {"weapon": "__disarmed__"}, "hp": 40, "maxHp": 40
		}
		var heavy_physique: Dictionary = lean_physique.duplicate(true)
		heavy_physique["physique"] = "heavy"
		var wide_stance: Dictionary = lean_physique.duplicate(true)
		wide_stance["stanceProfile"] = "wide"
		var compact_stance: Dictionary = lean_physique.duplicate(true)
		compact_stance["stanceProfile"] = "compact"
		var wide_stance_image: Image = pixel_renderer.render_frame(wide_stance, 0)
		var compact_stance_image: Image = pixel_renderer.render_frame(compact_stance, 0)
		if _count_different_pixels(wide_stance_image, compact_stance_image, 5, 26, 26, 39) < 4:
			failures.append("Wide and compact stance profiles did not visibly alter the planted lower-body silhouette.")
		var athletic_physique: Dictionary = lean_physique.duplicate(true)
		athletic_physique["physique"] = "athletic"
		var stocky_physique: Dictionary = lean_physique.duplicate(true)
		stocky_physique["physique"] = "stocky"
		var lean_image: Image = pixel_renderer.render_frame(lean_physique, 0)
		var athletic_image: Image = pixel_renderer.render_frame(athletic_physique, 0)
		var stocky_image: Image = pixel_renderer.render_frame(stocky_physique, 0)
		var heavy_image: Image = pixel_renderer.render_frame(heavy_physique, 0)
		var lean_body_pixels := _count_opaque_pixels(lean_image, 14, 26)
		var heavy_body_pixels := _count_opaque_pixels(heavy_image, 14, 26)
		if heavy_body_pixels <= lean_body_pixels:
			failures.append("Heavy and lean physiques did not produce measurably different native body silhouettes.")
		var physique_kit_catalog: Dictionary = database.sprites.get("kits", {})
		var physique_kit: Dictionary = physique_kit_catalog.get("pugilist", {})
		var lean_measure: Dictionary = pixel_renderer._physique_profile(lean_physique, physique_kit)
		var athletic_measure: Dictionary = pixel_renderer._physique_profile(athletic_physique, physique_kit)
		var stocky_measure: Dictionary = pixel_renderer._physique_profile(stocky_physique, physique_kit)
		var heavy_measure: Dictionary = pixel_renderer._physique_profile(heavy_physique, physique_kit)
		var shoulders_ordered := int(lean_measure["shoulderSpan"]) < int(athletic_measure["shoulderSpan"]) and int(athletic_measure["shoulderSpan"]) < int(stocky_measure["shoulderSpan"]) and int(stocky_measure["shoulderSpan"]) < int(heavy_measure["shoulderSpan"])
		var hips_ordered := int(lean_measure["waistWidth"]) < int(athletic_measure["waistWidth"]) and int(athletic_measure["waistWidth"]) < int(stocky_measure["waistWidth"]) and int(stocky_measure["waistWidth"]) < int(heavy_measure["waistWidth"])
		var leg_length_ordered := int(lean_measure["legHeight"]) > int(athletic_measure["legHeight"]) and int(athletic_measure["legHeight"]) > int(stocky_measure["legHeight"]) and int(stocky_measure["legHeight"]) > int(heavy_measure["legHeight"])
		if not shoulders_ordered or not hips_ordered or not leg_length_ordered:
			failures.append("Lean, athletic, stocky and heavy body proportions must remain progressively ordered.")
		var physique_images: Array[Image] = [lean_image, athletic_image, stocky_image, heavy_image]
		var physique_fighters: Array[Dictionary] = [lean_physique, athletic_physique, stocky_physique, heavy_physique]
		var physique_names := ["lean", "athletic", "stocky", "heavy"]
		for first_index in range(physique_images.size()):
			for second_index in range(first_index + 1, physique_images.size()):
				if _count_different_pixels(physique_images[first_index], physique_images[second_index], 4, 27, 10, 38) < 80:
					failures.append("Physique profiles %s and %s are not visibly distinct at native pixel scale." % [physique_names[first_index], physique_names[second_index]])
		var silhouette_physiques := ["lean", "athletic", "stocky", "heavy"]
		# P280: rendered clamps below follow the slimmer floors; progression shape unchanged.
		# P277: school offsets must preserve a readable rendered physique progression.
		# Every school keeps lean < athletic < stocky < heavy in rendered waist and
		# shoulder width, with a >=2 px lean/athletic step in torso and shoulders and
		# >=1 px in waist, arm and leg width. This specifically guards the previously
		# subtle Laquearius lean/athletic pair at arena scale.
		for proportions_school in database.school_ids():
			var rendered_dimensions: Array[Dictionary] = []
			for proportions_physique in silhouette_physiques:
				var proportions_fighter := {
					"id": "physique-proportions-%s-%s" % [proportions_school, proportions_physique],
					"classId": proportions_school,
					"physique": proportions_physique,
					"gear": {},
					"hp": 40,
					"maxHp": 40
				}
				var proportions_profile: Dictionary = pixel_renderer._physique_profile(proportions_fighter, {})
				var rendered_torso := clampi(int(proportions_profile["torsoWidth"]) - 2, 5, 11)
				var rendered_waist := clampi(int(proportions_profile["waistWidth"]) - 2, 4, 10)
				var rendered_arm := clampi(int(proportions_profile["armWidth"]) - 1, 2, 5)
				var rendered_shoulder: int = pixel_renderer._profile_shoulder_width(proportions_profile)
				var rendered_leg := clampi(int(proportions_profile["legWidth"]), 3, 7)
				var rendered_torso_height := int(proportions_profile["torsoHeight"])
				var rendered_leg_height := int(proportions_profile["legHeight"])
				rendered_dimensions.append({
					"torso": rendered_torso,
					"waist": rendered_waist,
					"arm": rendered_arm,
					"shoulder": rendered_shoulder,
					"leg": rendered_leg,
					"torsoHeight": rendered_torso_height,
					"legHeight": rendered_leg_height,
					"signature": "%d:%d:%d:%d:%d:%d:%d" % [rendered_torso, rendered_waist, rendered_arm, rendered_shoulder, rendered_leg, rendered_torso_height, rendered_leg_height]
				})
			for dimensions_index in range(rendered_dimensions.size() - 1):
				var current_dimensions: Dictionary = rendered_dimensions[dimensions_index]
				var next_dimensions: Dictionary = rendered_dimensions[dimensions_index + 1]
				if int(current_dimensions["waist"]) >= int(next_dimensions["waist"]):
					failures.append("School %s renders %s and %s with the same or inverted waist width." % [proportions_school, silhouette_physiques[dimensions_index], silhouette_physiques[dimensions_index + 1]])
				if dimensions_index < 2 and int(current_dimensions["shoulder"]) >= int(next_dimensions["shoulder"]):
					failures.append("School %s renders %s and %s with the same or inverted shoulder width." % [proportions_school, silhouette_physiques[dimensions_index], silhouette_physiques[dimensions_index + 1]])
				if dimensions_index == 0:
					for width_key in ["torso", "shoulder"]:
						if int(current_dimensions[width_key]) + 2 > int(next_dimensions[width_key]):
							failures.append("School %s lean/athletic %s width collapsed below a two-pixel arena-scale step." % [proportions_school, width_key])
					for width_key in ["waist", "arm", "leg"]:
						if int(current_dimensions[width_key]) + 1 > int(next_dimensions[width_key]):
							failures.append("School %s lean/athletic %s width collapsed below a one-pixel step." % [proportions_school, width_key])
				if dimensions_index == 1:
					for width_key in ["torso", "waist", "shoulder", "leg"]:
						if int(current_dimensions[width_key]) + 1 > int(next_dimensions[width_key]):
							failures.append("School %s athletic/stocky %s width collapsed below a one-pixel step." % [proportions_school, width_key])
			for first_dimensions_index in range(rendered_dimensions.size()):
				for second_dimensions_index in range(first_dimensions_index + 1, rendered_dimensions.size()):
					if str(rendered_dimensions[first_dimensions_index]["signature"]) == str(rendered_dimensions[second_dimensions_index]["signature"]):
						failures.append("School %s %s and %s share the same rendered body dimensions." % [proportions_school, silhouette_physiques[first_dimensions_index], silhouette_physiques[second_dimensions_index]])
		var pose_frames: Array = database.sprites.get("templates", {}).get("frames", [])
		if pose_frames.size() != 24:
			failures.append("Physique readability must cover all 24 approved pose frames.")
		for silhouette_school in database.school_ids():
			for pose_frame_index in range(pose_frames.size()):
				var school_physique_images: Array[Image] = []
				for school_physique in silhouette_physiques:
					var physique_fighter := {
						"id": "all-physiques-%s-%s" % [silhouette_school, school_physique],
						"classId": silhouette_school,
						"physique": school_physique,
						"gear": {},
						"hp": 40,
						"maxHp": 40
					}
					school_physique_images.append(pixel_renderer.render_frame(physique_fighter, pose_frame_index))
				for first_physique in range(school_physique_images.size()):
					for second_physique in range(first_physique + 1, school_physique_images.size()):
						var physique_difference := _count_different_pixels(
							school_physique_images[first_physique],
							school_physique_images[second_physique],
							4, 27, 10, 38
						)
						if physique_difference < 80:
							failures.append("School %s physiques %s and %s collapse to the same visible body silhouette at pose %d (%d body pixels)." % [
								silhouette_school,
								silhouette_physiques[first_physique],
								silhouette_physiques[second_physique],
								pose_frame_index,
								physique_difference
							])
		for silhouette_physique in silhouette_physiques:
			var school_body_profiles: Dictionary = {}
			var authored_school_body_catalog: Dictionary = database.sprites.get("templates", {}).get("schoolBodyProfiles", {})
			for school_id in database.school_ids():
				var school_profile_fighter: Dictionary = {
					"id": "school-profile-%s-%s" % [school_id, silhouette_physique],
					"classId": school_id,
					"physique": silhouette_physique,
					"gear": {"weapon": "__disarmed__"},
					"hp": 40,
					"maxHp": 40
				}
				var school_body_profile: Dictionary = pixel_renderer._physique_profile(school_profile_fighter, {})
				var authored_school_body: Dictionary = authored_school_body_catalog.get(school_id, {})
				var school_body_signature := "%s|%s|%s|%s|%d:%d:%d:%d:%d:%d:%d" % [
					str(authored_school_body.get("shoulder", "")),
					str(authored_school_body.get("pelvis", "")),
					str(authored_school_body.get("leg", "")),
					str(authored_school_body.get("torso", "")),
					int(school_body_profile.get("torsoWidth", 0)),
					int(school_body_profile.get("waistWidth", 0)),
					int(school_body_profile.get("armWidth", 0)),
					int(school_body_profile.get("shoulderSpan", 0)),
					int(school_body_profile.get("legWidth", 0)),
					int(school_body_profile.get("torsoHeight", 0)),
					int(school_body_profile.get("legHeight", 0))
				]
				if school_body_profiles.has(school_body_signature):
					failures.append("Schools %s and %s share the same body profile for %s recruits." % [school_body_profiles[school_body_signature], school_id, silhouette_physique])
				school_body_profiles[school_body_signature] = school_id
			if school_body_profiles.size() != database.school_ids().size():
				failures.append("All sixteen school body profiles must remain distinct for %s recruits." % silhouette_physique)

		var school_body_profile_catalog: Dictionary = database.sprites.get("templates", {}).get("schoolBodyProfiles", {})
		if school_body_profile_catalog.size() != database.school_ids().size():
			failures.append("Every fighting school must define a native body-model profile.")
		var body_profile_signatures: Dictionary = {}
		var body_profile_images: Array[Image] = []
		var body_profile_schools: Array[String] = []
		var body_profile_palette := {
			"K": Color("#191719"), "S": Color("#b67f5e"), "M": Color("#cf986b"), "H": Color("#efbf89"),
			"s": Color("#965e49"), "m": Color("#bd835e"), "g": Color("#d1b47a"), "b": Color("#ad8953"),
			"a": Color("#594a39"), "u": Color("#493126"), "w": Color("#a47a51"), "y": Color("#dfbd77"),
			"d": Color("#3c2329"), "c": Color("#71343a")
		}
		for body_school in database.school_ids():
			var body_profile: Dictionary = school_body_profile_catalog.get(body_school, {})
			for shape_key in ["shoulder", "pelvis", "leg", "torso"]:
				if str(body_profile.get(shape_key, "")).is_empty():
					failures.append("School %s is missing its %s anatomical model profile." % [body_school, shape_key])
			var body_signature := "%s|%s|%s|%s" % [
				str(body_profile.get("shoulder", "")), str(body_profile.get("pelvis", "")),
				str(body_profile.get("leg", "")), str(body_profile.get("torso", ""))
			]
			if body_profile_signatures.has(body_signature):
				failures.append("Schools %s and %s share the same authored anatomy profile." % [body_profile_signatures[body_signature], body_school])
			body_profile_signatures[body_signature] = body_school
			var body_profile_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
			body_profile_image.fill(Color(0.0, 0.0, 0.0, 0.0))
			pixel_renderer._draw_profile_shoulder_mass(body_profile_image, body_profile_palette, 9, 4, 12, "plate", false, str(body_profile.get("shoulder", "")))
			pixel_renderer._draw_profile_torso_identity(body_profile_image, body_profile_palette, str(body_profile.get("torso", "")), 10, 10, 11, 10)
			pixel_renderer._draw_profile_pelvis(body_profile_image, body_profile_palette, 10, 21, 10, "plate", false, str(body_profile.get("pelvis", "")))
			pixel_renderer._draw_profile_leg_planes(body_profile_image, body_profile_palette, 13, 23, 6, 14, 0, 0, true, true, str(body_profile.get("leg", "")))
			for body_compare_index in range(body_profile_images.size()):
				var body_profile_difference := _count_different_pixels(body_profile_images[body_compare_index], body_profile_image, 0, 31, 0, 39)
				if body_profile_difference < 4:
					failures.append("School %s shares its rendered anatomical model with %s." % [body_school, body_profile_schools[body_compare_index]])
			body_profile_images.append(body_profile_image)
			body_profile_schools.append(body_school)
		if body_profile_signatures.size() != database.school_ids().size():
			failures.append("The sixteen body-model tuples must all be unique.")

		var silhouette_masks: Dictionary = {}
		var full_silhouette_images: Array[Image] = []
		var full_silhouette_schools: Array[String] = []
		for silhouette_school in database.school_ids():
			var silhouette_fighter := {
				"id": "silhouette-" + silhouette_school,
				"classId": silhouette_school,
				"gear": {},
				"hp": 40,
				"maxHp": 40
			}
			var silhouette_image: Image = pixel_renderer.render_silhouette(silhouette_fighter, 0)
			var silhouette_signature := ""
			var silhouette_pixels := 0
			for silhouette_y in range(40):
				for silhouette_x in range(32):
					var silhouette_pixel := silhouette_image.get_pixel(silhouette_x, silhouette_y)
					if silhouette_pixel.a > 0.0:
						silhouette_pixels += 1
						silhouette_signature += "1"
						if silhouette_pixel != Color("#191719"):
							failures.append("Silhouette render contains non-black material pixels.")
					else:
						silhouette_signature += "0"
			if silhouette_pixels < 70:
				failures.append("School %s has an incomplete black silhouette." % silhouette_school)
			for comparison_index in range(full_silhouette_images.size()):
				var full_silhouette_difference := _count_different_pixels(
					full_silhouette_images[comparison_index], silhouette_image, 0, 31, 0, 39
				)
				if full_silhouette_difference < 40:
					failures.append("Schools %s and %s are too close in full-body silhouette (%d differing pixels)." % [
						full_silhouette_schools[comparison_index], silhouette_school, full_silhouette_difference
					])
			full_silhouette_images.append(silhouette_image)
			full_silhouette_schools.append(silhouette_school)
			if silhouette_masks.has(silhouette_signature):
				failures.append("Schools %s and %s share the same pure-black silhouette." % [silhouette_masks[silhouette_signature], silhouette_school])
			silhouette_masks[silhouette_signature] = silhouette_school
		if silhouette_masks.size() != database.school_ids().size():
			failures.append("Every fighting school must remain identifiable without its material colours.")

		var signature_templates: Dictionary = database.sprites.get("templates", {})
		var signature_skins: Array = signature_templates.get("skinRamps", [])
		var signature_hairs: Array = signature_templates.get("hairRamps", [])
		if signature_skins.is_empty() or signature_hairs.is_empty():
			failures.append("Native class signatures could not load their material ramps.")
		else:
			var signature_frames: Array = signature_templates.get("frames", [])
			if signature_frames.size() != 24:
				failures.append("Expected all 24 pose descriptors for class-signature visibility checks.")
			var signature_kit: Dictionary = database.sprites.get("kits", {}).get("murmillo", {})
			var signature_palette: Dictionary = pixel_renderer._material_palette(signature_kit, signature_skins[0], signature_hairs[0])
			var personal_hair_masks: Dictionary = {}
			for hair_variant in range(8):
				var hair_identity_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
				hair_identity_image.fill(Color(0.0, 0.0, 0.0, 0.0))
				pixel_renderer._draw_personal_hair(hair_identity_image, signature_palette, hair_variant * 64, 14, 4)
				var hair_identity_signature := ""
				for hair_y in range(16):
					for hair_x in range(8, 26):
						hair_identity_signature += "1" if hair_identity_image.get_pixel(hair_x, hair_y).a > 0.0 else "0"
				personal_hair_masks[hair_identity_signature] = true
			if personal_hair_masks.size() != 8:
				failures.append("Helmetless gladiators do not retain eight distinct personal hair silhouettes.")
			for hair_variant in range(8):
				var personal_head_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
				personal_head_image.fill(Color(0.0, 0.0, 0.0, 0.0))
				pixel_renderer._draw_profile_head(
					personal_head_image,
					signature_palette,
					hair_variant * 64,
					"none",
					signature_templates.get("helmetArt", {}),
					signature_templates.get("pixelLayers", {})
				)
				var personal_head_rect := personal_head_image.get_used_rect()
				if personal_head_rect.size.x > 12 or personal_head_rect.size.y > 10:
					failures.append("Personal hair variant %d breaks the compact unhelmeted head-to-body ratio." % hair_variant)

			var personal_face_images: Array[Image] = []
			for face_variant in range(8):
				var face_identity_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
				face_identity_image.fill(Color(0.0, 0.0, 0.0, 0.0))
				pixel_renderer._draw_face_details(face_identity_image, signature_palette, face_variant, "open")
				personal_face_images.append(face_identity_image)
			for first_face in range(personal_face_images.size()):
				for second_face in range(first_face + 1, personal_face_images.size()):
					if _count_different_pixels(personal_face_images[first_face], personal_face_images[second_face], 17, 25, 9, 13) < 1:
						failures.append("Personal face variants %d and %d render identically." % [first_face, second_face])

			var helmet_identity_images: Array[Image] = []
			for helmet_variant in range(4):
				var helmet_identity_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
				helmet_identity_image.fill(Color(0.0, 0.0, 0.0, 0.0))
				pixel_renderer._draw_helmet_personality(helmet_identity_image, signature_palette, helmet_variant * 512, "crest", 14, 4)
				helmet_identity_images.append(helmet_identity_image)
			for first_helmet in range(helmet_identity_images.size()):
				for second_helmet in range(first_helmet + 1, helmet_identity_images.size()):
					if _count_different_pixels(helmet_identity_images[first_helmet], helmet_identity_images[second_helmet], 10, 24, 0, 12) < 1:
						failures.append("Personal helmet trim variants %d and %d render identically." % [first_helmet, second_helmet])

			var class_signature_masks: Dictionary = {}
			var class_signature_images: Array[Image] = []
			var class_signature_schools: Array[String] = []
			for signature_school in database.school_ids():
				var signature_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
				signature_image.fill(Color(0.0, 0.0, 0.0, 0.0))
				pixel_renderer._draw_class_signature(signature_image, signature_school, signature_palette, 0, 0)
				var signature_key := ""
				var signature_pixel_count := 0
				for signature_y in range(40):
					for signature_x in range(32):
						var signature_pixel := signature_image.get_pixel(signature_x, signature_y)
						signature_key += "1" if signature_pixel.a > 0.0 else "0"
						if signature_pixel.a > 0.0:
							signature_pixel_count += 1
				if signature_pixel_count < 4:
					failures.append("School %s has no readable native equipment signature." % signature_school)
				for signature_pose_index in range(signature_frames.size()):
					var signature_pose: Dictionary = signature_frames[signature_pose_index]
					var pose_signature_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
					pose_signature_image.fill(Color(0.0, 0.0, 0.0, 0.0))
					pixel_renderer._draw_class_signature(
						pose_signature_image,
						signature_school,
						signature_palette,
						int(signature_pose.get("body", 0)),
						int(signature_pose.get("bodyY", 0))
					)
					var pose_signature_pixels := 0
					for pose_signature_y in range(40):
						for pose_signature_x in range(32):
							if pose_signature_image.get_pixel(pose_signature_x, pose_signature_y).a > 0.0:
								pose_signature_pixels += 1
					if pose_signature_pixels < 4:
						failures.append("School %s signature clipped or vanished in pose %d." % [signature_school, signature_pose_index])
				for comparison_index in range(class_signature_images.size()):
					var signature_difference := _count_different_pixels(
						class_signature_images[comparison_index], signature_image, 0, 31, 0, 39
					)
					if signature_difference < 16:
						failures.append("School %s signature is visually too close to %s (%d differing pixels)." % [
							signature_school, class_signature_schools[comparison_index], signature_difference
						])
				class_signature_images.append(signature_image)
				class_signature_schools.append(signature_school)
				if class_signature_masks.has(signature_key):
					failures.append("Schools %s and %s share the same standalone class signature." % [class_signature_masks[signature_key], signature_school])
				class_signature_masks[signature_key] = signature_school
			if class_signature_masks.size() != database.school_ids().size():
				failures.append("All sixteen class-signature masks must be distinct.")
		var champion_visual_fighter: Dictionary = lean_physique.duplicate(true)
		champion_visual_fighter["honorTitle"] = "Champion of Rome"
		var champion_visual_image: Image = pixel_renderer.render_frame(champion_visual_fighter, 0)
		if _count_different_pixels(lean_image, champion_visual_image, 0, 31, 0, 39) < 12:
			failures.append("An awarded champion title did not add a distinct ceremonial cape silhouette.")
		var scarred_fighter: Dictionary = lean_physique.duplicate(true)
		scarred_fighter["scars"] = ["cheek", "chest", "thigh"]
		var scarred_image: Image = pixel_renderer.render_frame(scarred_fighter, 0)
		if _count_different_pixels(lean_image, scarred_image, 0, 31, 0, 39) < 3:
			failures.append("Persistent career scars did not alter the gladiator's visible sprite.")
		var bandaged_fighter: Dictionary = lean_physique.duplicate(true)
		bandaged_fighter["injuries"] = ["arm"]
		var bandaged_image: Image = pixel_renderer.render_frame(bandaged_fighter, 0)
		if _count_different_pixels(lean_image, bandaged_image, 0, 31, 0, 39) < 3:
			failures.append("Persistent injuries did not add visible bandaging to the fighter.")
		var damaged_armor_fighter: Dictionary = {
			"id": "damaged-armor-visual", "classId": "provocator", "gear": {}, "hp": 40, "maxHp": 40,
			"visualArmorDamaged": true
		}
		var intact_armor_fighter: Dictionary = damaged_armor_fighter.duplicate(true)
		intact_armor_fighter.erase("visualArmorDamaged")
		var damaged_armor_image: Image = pixel_renderer.render_frame(damaged_armor_fighter, 0)
		var intact_armor_image: Image = pixel_renderer.render_frame(intact_armor_fighter, 0)
		if _count_different_pixels(intact_armor_image, damaged_armor_image, 8, 24, 13, 24) < 2:
			failures.append("Visible armour wear did not create pixel damage on the chest layer.")
		var provocator_visual_kit: Dictionary = database.sprites.get("kits", {}).get("provocator", {})
		if pixel_renderer._shield_family({}, provocator_visual_kit) != "parmula":
			failures.append("Provocator did not resolve its distinctive round parmula shield silhouette.")
		var detail_templates: Dictionary = database.sprites.get("templates", {})
		var detail_kit: Dictionary = database.sprites.get("kits", {}).get("provocator", {})
		var detail_skin_ramps: Array = detail_templates.get("skinRamps", [])
		var detail_hair_ramps: Array = detail_templates.get("hairRamps", [])
		var detail_palette: Dictionary = pixel_renderer._material_palette(detail_kit, detail_skin_ramps[0], detail_hair_ramps[0])
		var scar_pixel_cases: Array[Dictionary] = [
			{"id": "split-brow", "x1": 14, "x2": 18, "y1": 7, "y2": 8},
			{"id": "damaged-knee", "x1": 15, "x2": 18, "y1": 29, "y2": 32},
			{"id": "bruised-ribs", "x1": 13, "x2": 18, "y1": 18, "y2": 21},
			{"id": "nerve-damage", "x1": 21, "x2": 24, "y1": 21, "y2": 22},
			{"id": "shield-arm", "x1": 8, "x2": 11, "y1": 18, "y2": 21}
		]
		var scar_blank_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		scar_blank_image.fill(Color(0.0, 0.0, 0.0, 0.0))
		for scar_case in scar_pixel_cases:
			var scar_identity_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
			scar_identity_image.fill(Color(0.0, 0.0, 0.0, 0.0))
			pixel_renderer._draw_wear_and_scars(
				scar_identity_image,
				{"scars": [{"id": str(scar_case["id"])}]},
				detail_palette,
				0,
				0
			)
			if _count_different_pixels(
				scar_blank_image,
				scar_identity_image,
				int(scar_case["x1"]),
				int(scar_case["x2"]),
				int(scar_case["y1"]),
				int(scar_case["y2"])
			) < 2:
				failures.append("Persistent scar %s did not render at its matching anatomical location." % str(scar_case["id"]))
		var face_detail_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		face_detail_image.fill(Color(0, 0, 0, 0))
		pixel_renderer._draw_face_details(face_detail_image, detail_palette, 0, "none")
		if face_detail_image.get_pixel(20, 8) != Color("#191719") or face_detail_image.get_pixel(23, 9).a <= 0.0:
			failures.append("Unhelmeted side-profile face did not render one opponent-facing eye and a projecting nose.")
		var compact_head_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		compact_head_image.fill(Color(0.0, 0.0, 0.0, 0.0))
		var detail_helmet_art: Dictionary = detail_templates.get("helmetArt", {})
		var detail_pixel_layers: Dictionary = detail_templates.get("pixelLayers", {})
		pixel_renderer._draw_profile_head(compact_head_image, detail_palette, 0, "none", detail_helmet_art, detail_pixel_layers)
		var compact_head_rect := compact_head_image.get_used_rect()
		if compact_head_rect.size.x > 12 or compact_head_rect.size.y > 10:
			failures.append("Unhelmeted head-to-body ratio is still oversized for the 32x40 human profile.")
		var closed_helmet_face := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		closed_helmet_face.fill(Color(0, 0, 0, 0))
		pixel_renderer._draw_face_details(closed_helmet_face, detail_palette, 0, "closed")
		if _count_different_pixels(face_detail_image, closed_helmet_face, 0, 31, 0, 39) < 2:
			failures.append("Open-faced and closed-helmet facial detail rules were not kept distinct.")
		var profile_body_image: Image = pixel_renderer.render_frame(lean_physique, 0)
		var profile_mirror_difference := 0
		for profile_y in range(40):
			for profile_x in range(16):
				if profile_body_image.get_pixel(profile_x, profile_y) != profile_body_image.get_pixel(31 - profile_x, profile_y):
					profile_mirror_difference += 1
		if profile_mirror_difference < 24:
			failures.append("Native fighter body still reads as a front-facing symmetric sprite instead of a side profile.")
		var armor_detail_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		armor_detail_image.fill(Color(0, 0, 0, 0))
		pixel_renderer._draw_armor_finish(armor_detail_image, detail_palette, "plate", 10, 12, 10, 8)
		if armor_detail_image.get_pixel(12, 14) != detail_palette["g"] or armor_detail_image.get_pixel(15, 14) != detail_palette["g"]:
			failures.append("Plate armour finishing pass did not render its authored rivets and center ridge.")
		var mail_detail_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		mail_detail_image.fill(Color(0, 0, 0, 0))
		pixel_renderer._draw_armor_finish(mail_detail_image, detail_palette, "mail", 10, 12, 10, 8)
		if _count_different_pixels(armor_detail_image, mail_detail_image, 10, 19, 12, 19) < 8:
			failures.append("Plate and mail armour do not have sufficiently distinct pixel-material finishes.")
		var bare_torso_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		bare_torso_image.fill(Color(0, 0, 0, 0))
		pixel_renderer._draw_bare_torso_finish(bare_torso_image, detail_palette, 10, 12, 12, 12)
		if _count_different_pixels(bare_torso_image, face_detail_image, 10, 21, 12, 23) < 4:
			failures.append("Pugilist bare-torso anatomy pass did not add discrete chest and abdominal planes.")

		var lean_dimensions: Dictionary = pixel_renderer._physique_profile(lean_physique, {})
		var stocky_dimensions: Dictionary = pixel_renderer._physique_profile(stocky_physique, {})
		var heavy_dimensions: Dictionary = pixel_renderer._physique_profile(heavy_physique, {})
		if int(lean_dimensions.get("legHeight", 0)) <= int(heavy_dimensions.get("legHeight", 0)):
			failures.append("Lean fighters do not have a longer leg proportion than heavy fighters.")
		if int(heavy_dimensions.get("torsoHeight", 0)) <= int(stocky_dimensions.get("torsoHeight", 0)):
			failures.append("Heavy fighters do not have a deeper torso proportion than stocky fighters.")
		var lean_shoulder_width: int = pixel_renderer._profile_shoulder_width(lean_dimensions)
		var heavy_shoulder_width: int = pixel_renderer._profile_shoulder_width(heavy_dimensions)
		if heavy_shoulder_width <= lean_shoulder_width:
			failures.append("Heavy recruits do not gain a wider visible shoulder contour than lean recruits.")
		var shoulder_detail_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		shoulder_detail_image.fill(Color(0.0, 0.0, 0.0, 0.0))
		pixel_renderer._draw_profile_shoulder_mass(shoulder_detail_image, detail_palette, 8, 12, heavy_shoulder_width, "plate", false)
		var shoulder_detail_rect := shoulder_detail_image.get_used_rect()
		if shoulder_detail_rect.size.x < 10:
			failures.append("Shoulder mass did not produce a wider upper-body contour.")
		var pelvis_detail_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		pelvis_detail_image.fill(Color(0.0, 0.0, 0.0, 0.0))
		pixel_renderer._draw_profile_pelvis(pelvis_detail_image, detail_palette, 10, 24, 9, "plate", false)
		if _count_opaque_pixels(pelvis_detail_image, 24, 26) < 14:
			failures.append("Pelvis wedge did not bridge the waist to the separated thighs.")
		var knee_detail_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		knee_detail_image.fill(Color(0.0, 0.0, 0.0, 0.0))
		pixel_renderer._draw_profile_leg_planes(knee_detail_image, detail_palette, 8, 22, 5, 14, -2, -1, false, false)
		if _count_opaque_pixels(knee_detail_image, 28, 38) < 5:
			failures.append("Knee cap and shin planes did not render as a connected lower-leg joint.")
		if int(lean_dimensions.get("torsoWidth", 99)) > 10 or int(heavy_dimensions.get("torsoWidth", 99)) > 13:
			failures.append("The body base remains too wide for the 32×40 Domina-scale silhouette.")
		if int(lean_dimensions.get("waistWidth", 99)) >= int(lean_dimensions.get("torsoWidth", 0)):
			failures.append("The waist must taper below the ribcage instead of reading as a rectangular block.")
		if int(lean_dimensions.get("shoulderSpan", 0)) <= int(lean_dimensions.get("torsoWidth", 99)) + 3:
			failures.append("Shoulders need a controlled heroic span above a narrow torso.")
		if int(lean_dimensions.get("legHeight", 0)) < 13 or int(heavy_dimensions.get("legHeight", 0)) < 10:
			failures.append("Gladiator legs remain too short relative to the torso.")


		var articulation_data: Dictionary = database.sprites.duplicate(true)
		var articulation_templates: Dictionary = articulation_data.get("templates", {})
		var articulation_frames: Array = articulation_templates.get("frames", [])
		var neutral_descriptor: Dictionary = articulation_frames[0].duplicate(true)
		var leaning_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		leaning_descriptor["bodyY"] = -1
		leaning_descriptor["torsoLean"] = 3
		articulation_templates["frames"] = [neutral_descriptor, leaning_descriptor]
		articulation_data["templates"] = articulation_templates
		var articulation_renderer = renderer_script.new()
		articulation_renderer.configure(articulation_data)
		var neutral_pose: Image = articulation_renderer.render_frame(lean_physique, 0)
		var leaning_pose: Image = articulation_renderer.render_frame(lean_physique, 1)
		if _count_different_pixels(neutral_pose, leaning_pose, 8, 24, 10, 28) < 4:
			failures.append("Whole-body lean and crouch descriptors did not visibly alter the torso pixel composition.")
		# Isolate knee articulation from the school-specific guard crouch. Guard adds
		# deliberate knee preload, so comparing it to a second guard with fully bent
		# knees can mask the descriptor delta for compact/hunter stances.
		var neutral_knee_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		neutral_knee_descriptor["weaponPose"] = "strike"
		neutral_knee_descriptor["backKnee"] = 0
		neutral_knee_descriptor["frontKnee"] = 0
		var bent_descriptor: Dictionary = neutral_knee_descriptor.duplicate(true)
		bent_descriptor["backKnee"] = 2
		bent_descriptor["frontKnee"] = 2
		articulation_templates["frames"] = [neutral_knee_descriptor, bent_descriptor]
		articulation_data["templates"] = articulation_templates
		articulation_renderer.configure(articulation_data)
		var neutral_knee_pose: Image = articulation_renderer.render_frame(lean_physique, 0)
		var bent_legs_pose: Image = articulation_renderer.render_frame(lean_physique, 1)
		if _count_different_pixels(neutral_knee_pose, bent_legs_pose, 8, 24, 29, 39) < 3:
			failures.append("Rear and lead knee bends did not visibly alter the lower-leg and foot pixel composition.")
		var stance_render: Image = pixel_renderer.render_frame(lean_physique, 0)
		var stance_descriptor: Dictionary = pixel_renderer._stance_profile(lean_physique, detail_kit)
		var stance_render_again: Image = pixel_renderer.render_frame(lean_physique, 0, false, {"weaponPose": "strike", "body": 0})
		if _count_different_pixels(stance_render, stance_render_again, 8, 24, 10, 39) < 8:
			failures.append("Neutral school guard stance did not visibly lower and load the fighter compared with a committed strike pose.")
		if int(stance_descriptor.get("guardRearKnee", 0)) < 1 or int(stance_descriptor.get("guardLeadKnee", 0)) < 1:
			failures.append("School stance profile does not define a loaded two-leg guard.")
		var lifted_foot_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		lifted_foot_descriptor["backFootY"] = -1
		lifted_foot_descriptor["frontFootY"] = 0
		articulation_templates["frames"] = [neutral_descriptor, lifted_foot_descriptor]
		articulation_data["templates"] = articulation_templates
		articulation_renderer.configure(articulation_data)
		var lifted_rear_foot_pose: Image = articulation_renderer.render_frame(lean_physique, 1)
		if _count_different_pixels(neutral_pose, lifted_rear_foot_pose, 8, 15, 32, 39) < 2:
			failures.append("Rear foot lift did not visibly change the ankle and foot pixels.")
		if _count_different_pixels(neutral_pose, lifted_rear_foot_pose, 17, 24, 32, 39) != 0:
			failures.append("Rear foot lift incorrectly moved the lead foot.")

		var guard_geometry: Dictionary = pixel_renderer._weapon_pose_geometry(neutral_descriptor)
		var guard_hand: Vector2 = guard_geometry.get("hand", Vector2.ZERO)
		var guard_tip: Vector2 = guard_geometry.get("base_tip", Vector2.ZERO)
		if guard_tip.x - guard_hand.x < 7.0 or guard_tip.y - guard_hand.y > -2.0:
			failures.append("Neutral guard weapon did not point forward at a readable fighting angle.")
		var grip_image := Image.create(32, 40, false, Image.FORMAT_RGBA8)
		grip_image.fill(Color(0, 0, 0, 0))
		pixel_renderer._draw_weapon(grip_image, "gladius", detail_palette, neutral_descriptor, 0)
		if grip_image.get_pixel(int(guard_hand.x), int(guard_hand.y)).a <= 0.0:
			failures.append("Weapon grip was not visibly closed around the sword handle.")

		var weapon_arm_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		weapon_arm_descriptor["weaponArmY"] = 2
		weapon_arm_descriptor["weaponArmX"] = 1
		weapon_arm_descriptor["supportArmY"] = 0
		weapon_arm_descriptor["supportArmX"] = 0
		articulation_templates["frames"] = [neutral_descriptor, weapon_arm_descriptor]
		articulation_data["templates"] = articulation_templates
		articulation_renderer.configure(articulation_data)
		var armed_fighter: Dictionary = lean_physique.duplicate(true)
		armed_fighter["gear"] = {"weapon": "gladius"}
		var neutral_armed_pose: Image = articulation_renderer.render_frame(armed_fighter, 0)
		var weapon_arm_pose: Image = articulation_renderer.render_frame(armed_fighter, 1)
		if _count_different_pixels(neutral_armed_pose, weapon_arm_pose, 20, 31, 14, 26) < 3:
			failures.append("Weapon-arm pose offsets did not move the arm and grip together.")
		if _count_different_pixels(neutral_armed_pose, weapon_arm_pose, 5, 12, 15, 24) != 0:
			failures.append("Weapon-arm articulation incorrectly moved the support arm.")

		# Hold shoulder and wrist fixed while changing only the authored elbow bend.
		var straight_elbow_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		straight_elbow_descriptor["weaponElbowX"] = -2
		straight_elbow_descriptor["weaponElbowY"] = -2
		var tucked_elbow_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		tucked_elbow_descriptor["weaponElbowX"] = 2
		tucked_elbow_descriptor["weaponElbowY"] = 2
		var straight_elbow_image: Image = articulation_renderer.render_frame(armed_fighter, 0, false, straight_elbow_descriptor)
		var tucked_elbow_image: Image = articulation_renderer.render_frame(armed_fighter, 0, false, tucked_elbow_descriptor)
		if _count_different_pixels(straight_elbow_image, tucked_elbow_image, 17, 31, 11, 28) < 8:
			failures.append("A fixed shoulder and wrist did not produce a visibly articulated elbow bend.")

		if pixel_renderer._arm_segment_width(2) != 3 or pixel_renderer._arm_segment_width(3) != 4 or pixel_renderer._arm_segment_width(4) != 5:
			failures.append("Weapon-arm thickness did not preserve the three physique-driven pixel widths.")
		if pixel_renderer._weapon_elbow_bias("gladius") != Vector2i.ZERO:
			failures.append("Straight blade elbow bias unexpectedly changed the neutral weapon arm.")
		if pixel_renderer._weapon_elbow_bias("spear") != Vector2i(0, -1) or pixel_renderer._weapon_elbow_bias("trident") != Vector2i(0, -1):
			failures.append("Spear and trident handling did not use the extended elbow line.")
		if pixel_renderer._weapon_elbow_bias("northern-axe") != Vector2i(-1, 1):
			failures.append("Heavy axe handling did not load the elbow back and down.")
		if pixel_renderer._weapon_elbow_bias("composite-bow") != Vector2i(-1, -1):
			failures.append("Ranged draw posture did not tuck the elbow.")
		if pixel_renderer._weapon_elbow_bias("twin-blades") != Vector2i(1, -1):
			failures.append("Rapid dual-blade posture did not raise and advance the elbow.")

		var support_arm_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		support_arm_descriptor["weaponArmY"] = 0
		support_arm_descriptor["weaponArmX"] = 0
		support_arm_descriptor["supportArmY"] = 2
		support_arm_descriptor["supportArmX"] = -1
		articulation_templates["frames"] = [neutral_descriptor, support_arm_descriptor]
		articulation_data["templates"] = articulation_templates
		articulation_renderer.configure(articulation_data)
		var shielded_fighter: Dictionary = lean_physique.duplicate(true)
		shielded_fighter["gear"] = {"weapon": "gladius", "shield": "scutum"}
		var neutral_shield_pose: Image = articulation_renderer.render_frame(shielded_fighter, 0)
		var support_arm_pose: Image = articulation_renderer.render_frame(shielded_fighter, 1)
		if _count_different_pixels(neutral_shield_pose, support_arm_pose, 0, 13, 15, 28) < 3:
			failures.append("Support-arm pose offsets did not move the shield and arm together.")
		if _count_different_pixels(neutral_shield_pose, support_arm_pose, 20, 31, 15, 24) != 0:
			failures.append("Support-arm articulation incorrectly moved the weapon arm.")
		if pixel_renderer._shield_grip_point("scutum", neutral_descriptor) != Vector2i(12, 21):
			failures.append("Scutum support wrist is not anchored to its inner grip point.")
		if pixel_renderer._shield_grip_point("parmula", neutral_descriptor) != Vector2i(11, 21):
			failures.append("Parmula support wrist is not anchored to its inner grip point.")
		if pixel_renderer._shield_grip_point("hoplon", neutral_descriptor) != Vector2i(12, 21):
			failures.append("Hoplon support wrist is not anchored to its inner grip point.")

		var bent_support_elbow_descriptor: Dictionary = neutral_descriptor.duplicate(true)
		bent_support_elbow_descriptor["supportElbowX"] = 2
		bent_support_elbow_descriptor["supportElbowY"] = -1
		articulation_templates["frames"] = [neutral_descriptor, bent_support_elbow_descriptor]
		articulation_data["templates"] = articulation_templates
		articulation_renderer.configure(articulation_data)
		var neutral_support_elbow: Image = articulation_renderer.render_frame(shielded_fighter, 0)
		var bent_support_elbow: Image = articulation_renderer.render_frame(shielded_fighter, 1)
		if _count_different_pixels(neutral_support_elbow, bent_support_elbow, 7, 16, 10, 25) < 4:
			failures.append("Shield-side support elbow did not visibly articulate between fixed shoulder and grip anchors.")
		if _count_different_pixels(neutral_support_elbow, bent_support_elbow, 20, 31, 15, 24) != 0:
			failures.append("Shield-side elbow articulation moved the weapon-side arm or grip.")

		var arm_guard_data: Dictionary = database.sprites.duplicate(true)
		var arm_guard_renderer = renderer_script.new()
		var arm_guard_templates: Dictionary = arm_guard_data.get("templates", {})
		arm_guard_templates["frames"] = [neutral_descriptor]
		arm_guard_data["templates"] = arm_guard_templates
		arm_guard_renderer.configure(arm_guard_data)
		var arm_guard_classes := ["murmillo", "retiarius", "sagittarius", "pugilist", "spartan"]
		for arm_guard_class in arm_guard_classes:
			var guarded_fighter: Dictionary = {"id": "arm-guard-" + arm_guard_class, "classId": arm_guard_class}
			var guarded_image: Image = arm_guard_renderer.render_frame(guarded_fighter, 0)
			var unguarded_data: Dictionary = arm_guard_data.duplicate(true)
			var unguarded_kits: Dictionary = unguarded_data.get("kits", {})
			var unguarded_kit: Dictionary = unguarded_kits.get(arm_guard_class, {}).duplicate(true)
			unguarded_kit["armGuard"] = "none"
			unguarded_kits[arm_guard_class] = unguarded_kit
			unguarded_data["kits"] = unguarded_kits
			var unguarded_renderer = renderer_script.new()
			unguarded_renderer.configure(unguarded_data)
			var unguarded_image: Image = unguarded_renderer.render_frame(guarded_fighter, 0)
			if _count_different_pixels(guarded_image, unguarded_image, 0, 31, 12, 31) < 1:
				failures.append("School-specific " + arm_guard_class + " forearm protection was not visible.")
		var stable_guard_geometry: Dictionary = arm_guard_renderer._weapon_pose_geometry(neutral_descriptor)
		if stable_guard_geometry.get("hand", Vector2.ZERO) != Vector2(23, 22):
			failures.append("Forearm guard changed the weapon wrist/grip anchor.")

		var trident_guard_fighter: Dictionary = {"id": "retiarius-support-manica", "classId": "retiarius"}
		var trident_support_image: Image = pixel_renderer.render_frame(trident_guard_fighter, 0)
		var no_left_manica_data: Dictionary = database.sprites.duplicate(true)
		var no_left_manica_kits: Dictionary = no_left_manica_data.get("kits", {})
		var no_left_manica_kit: Dictionary = no_left_manica_kits.get("retiarius", {}).duplicate(true)
		no_left_manica_kit["armGuardSide"] = "weapon"
		no_left_manica_kit["shoulderGuard"] = "none"
		no_left_manica_kits["retiarius"] = no_left_manica_kit
		no_left_manica_data["kits"] = no_left_manica_kits
		var no_left_manica_renderer = renderer_script.new()
		no_left_manica_renderer.configure(no_left_manica_data)
		var weapon_side_manica_image: Image = no_left_manica_renderer.render_frame(trident_guard_fighter, 0)
		if _count_different_pixels(trident_support_image, weapon_side_manica_image, 7, 16, 10, 28) < 5:
			failures.append("Retiarius support-side manica and galerus did not visibly replace the weapon-side guard.")
		if pixel_renderer._trident_support_grip_point(neutral_descriptor, Vector2i(23, 22)) != Vector2i(26, 20):
			failures.append("Retiarius second hand is not anchored to the trident shaft.")
		var trident_geometry: Dictionary = pixel_renderer._weapon_pose_geometry(neutral_descriptor)
		if trident_geometry.get("hand", Vector2.ZERO) != Vector2(23, 22):
			failures.append("Retiarius support-arm authoring changed the primary trident hand.")

		var has_full_body_pose := false
		for pose_descriptor in database.sprites.get("templates", {}).get("frames", []):
			if abs(int(pose_descriptor.get("torsoLean", 0))) >= 2 and int(pose_descriptor.get("bodyY", 0)) != 0:
				has_full_body_pose = true
				break
		if not has_full_body_pose:
			failures.append("The 24-frame atlas is missing combined torso lean and vertical body movement.")
		var combat_pose_descriptors: Array = database.sprites.get("templates", {}).get("frames", [])
		if combat_pose_descriptors.size() == 24:
			var windup_pose: Dictionary = combat_pose_descriptors[6]
			var contact_pose: Dictionary = combat_pose_descriptors[10]
			var committed_pose: Dictionary = combat_pose_descriptors[11]
			var follow_through_pose: Dictionary = combat_pose_descriptors[13]
			if int(windup_pose.get("torsoLean", 0)) > -2 or int(committed_pose.get("torsoLean", 0)) < 3:
				failures.append("The strike choreography does not clearly separate the loaded wind-up from the committed torso drive.")
			if int(committed_pose.get("weaponArmX", 0)) <= int(windup_pose.get("weaponArmX", 0)) or int(committed_pose.get("weaponArmY", 0)) <= int(windup_pose.get("weaponArmY", 0)):
				failures.append("The weapon hand does not extend decisively from wind-up into the committed strike.")
			if int(committed_pose.get("backFootY", 0)) >= 0 or int(committed_pose.get("frontX", 0)) <= int(windup_pose.get("frontX", 0)):
				failures.append("The committed strike is missing its planted rear-foot drive and forward lead-foot reach.")
			var choreography_fighter: Dictionary = lean_physique.duplicate(true)
			choreography_fighter["gear"] = {"weapon": "gladius", "armor": "plate", "helmet": "murmillo"}
			var windup_image: Image = pixel_renderer.render_frame(choreography_fighter, 0, false, windup_pose)
			var contact_image: Image = pixel_renderer.render_frame(choreography_fighter, 0, false, contact_pose)
			var committed_image: Image = pixel_renderer.render_frame(choreography_fighter, 0, false, committed_pose)
			var follow_through_image: Image = pixel_renderer.render_frame(choreography_fighter, 0, false, follow_through_pose)
			if _count_different_pixels(windup_image, committed_image, 3, 31, 0, 28) < 18:
				failures.append("Wind-up and committed strike do not produce sufficiently distinct upper-body and weapon silhouettes.")
			if _count_different_pixels(windup_image, committed_image, 0, 31, 25, 39) < 4:
				failures.append("The committed strike does not visibly transfer weight through the legs and feet.")
			if _count_different_pixels(committed_image, follow_through_image, 3, 31, 0, 30) < 8:
				failures.append("The strike follow-through collapses into the contact pose instead of showing a separate return arc.")
			var mirrored_pose: Dictionary = database.sprites.get("poseFrames", [])[11] if database.sprites.get("poseFrames", []).size() > 11 else {}
			if int(mirrored_pose.get("torsoLean", 0)) != int(committed_pose.get("torsoLean", -99)) or int(mirrored_pose.get("weaponArmX", 0)) != int(committed_pose.get("weaponArmX", -99)):
				failures.append("Top-level pose descriptors drifted from the native renderer's combat frame catalogue.")
		else:
			failures.append("The native combat choreography requires all 24 authored key poses.")

		var weapon_attack_profiles: Dictionary = database.sprites.get("templates", {}).get("weaponAttackProfiles", {})
		var weapon_school_accents: Dictionary = database.sprites.get("templates", {}).get("schoolAttackAccents", {})
		if weapon_attack_profiles.size() != 8:
			failures.append("The native sprite catalogue must define eight authored weapon attack pose profiles.")
		if weapon_school_accents.size() != 16:
			failures.append("Every one of the sixteen schools must define a personal attack accent.")
		for profile_id_value in weapon_attack_profiles.keys():
			var profile_id := str(profile_id_value)
			var profile_data: Dictionary = weapon_attack_profiles[profile_id]
			var profile_frames: Array = profile_data.get("frames", [])
			if profile_frames.size() != 11:
				failures.append("Weapon attack profile %s must supply eleven whole-pixel key-pose offsets." % profile_id)
			if profile_data.get("riposteOffsets", {}).is_empty():
				failures.append("Weapon attack profile %s is missing its separate riposte/recovery accent." % profile_id)

		var weapon_attack_cases: Array[Dictionary] = [
			{"weapon": "gladius", "profile": "blade"},
			{"weapon": "hasta", "profile": "thrust"},
			{"weapon": "northernAxe", "profile": "heavy"},
			{"weapon": "twinBlades", "profile": "rapid"},
			{"weapon": "leatherCestus", "profile": "punch"},
			{"weapon": "recurvedBow", "profile": "ranged"},
			{"weapon": "scissorBlade", "profile": "scissor"},
			{"weapon": "weightedSling", "profile": "control"}
		]
		var attack_family_images: Array[Image] = []
		for attack_case in weapon_attack_cases:
			var attack_actor: Dictionary = lean_physique.duplicate(true)
			var attack_gear: Dictionary = attack_actor.get("gear", {}).duplicate(true)
			attack_gear["weapon"] = str(attack_case.get("weapon", ""))
			attack_actor["gear"] = attack_gear
			var attack_descriptor: Dictionary = pixel_renderer.weapon_attack_frame_descriptor(attack_actor, 10, false)
			var riposte_descriptor: Dictionary = pixel_renderer.weapon_attack_frame_descriptor(attack_actor, 10, true)
			if str(attack_descriptor.get("weaponAttackProfile", "")) != str(attack_case.get("profile", "")):
				failures.append("Weapon %s did not resolve the authored %s attack pose profile." % [attack_case.get("weapon", ""), attack_case.get("profile", "")])
			if attack_descriptor.get("weaponAttackStage", -1) != 4 or not bool(riposte_descriptor.get("weaponAttackRiposte", false)):
				failures.append("Weapon %s lost its authored strike stage or separate riposte marker." % str(attack_case.get("weapon", "")))
			var attack_image: Image = pixel_renderer.render_weapon_attack_frame(attack_actor, 10, false, false)
			var riposte_image: Image = pixel_renderer.render_weapon_attack_frame(attack_actor, 10, true, false)
			var shared_image: Image = pixel_renderer.render_frame(attack_actor, 10, false)
			if _count_different_pixels(attack_image, shared_image, 0, 31, 0, 39) < 3:
				failures.append("Weapon %s still renders the shared generic strike instead of its authored key pose." % str(attack_case.get("weapon", "")))
			if _count_different_pixels(attack_image, riposte_image, 0, 31, 0, 39) < 2:
				failures.append("Weapon %s strike and riposte variants collapsed into the same pose." % str(attack_case.get("weapon", "")))
			var attack_tip: Vector2 = pixel_renderer.weapon_tip_for_attack_frame(attack_actor, 10, false)
			if attack_tip.x < 0.0 or attack_tip.x >= 32.0 or attack_tip.y < 0.0 or attack_tip.y >= 40.0:
				failures.append("Weapon %s authored strike contact point escaped the native 32×40 frame." % str(attack_case.get("weapon", "")))
			attack_family_images.append(attack_image)
		var distinct_attack_families := 0
		for family_index in range(attack_family_images.size()):
			var matches_existing_family := false
			for earlier_index in range(family_index):
				if _count_different_pixels(attack_family_images[family_index], attack_family_images[earlier_index], 0, 31, 0, 39) < 4:
					matches_existing_family = true
					break
			if not matches_existing_family:
				distinct_attack_families += 1
		if distinct_attack_families < 7:
			failures.append("Weapon attack profiles did not produce enough visibly distinct native pixel silhouettes.")

		var accent_test_data: Dictionary = database.sprites.duplicate(true)
		var accent_test_templates: Dictionary = accent_test_data.get("templates", {}).duplicate(true)
		accent_test_templates["schoolAttackAccents"] = {}
		accent_test_data["templates"] = accent_test_templates
		var no_accent_renderer = renderer_script.new()
		no_accent_renderer.configure(accent_test_data)
		var school_attack_ids: Array[String] = [
			"murmillo", "secutor", "thraex", "hoplomachus", "provocator", "retiarius",
			"dimachaerus", "bestiarius", "laquearius", "scissor", "samurai", "norse_raider",
			"sagittarius", "ballistarius", "pugilist", "spartan"
		]
		for school_attack_id in school_attack_ids:
			var school_attack_actor: Dictionary = lean_physique.duplicate(true)
			school_attack_actor["classId"] = school_attack_id
			school_attack_actor["gear"] = {"weapon": "gladius"}
			var shared_school_attack: Image = no_accent_renderer.render_weapon_attack_frame(school_attack_actor, 10, false, false)
			var accented_school_attack: Image = pixel_renderer.render_weapon_attack_frame(school_attack_actor, 10, false, false)
			if _count_different_pixels(shared_school_attack, accented_school_attack, 0, 31, 0, 39) < 1:
				failures.append("School %s did not contribute its own whole-pixel attack accent." % school_attack_id)

		var school_riposte_profiles: Dictionary = database.sprites.get("templates", {}).get("schoolRiposteProfiles", {})
		if school_riposte_profiles.size() != 16:
			failures.append("Every school must author its own eleven-stage riposte counterattack profile.")
		var school_riposte_profile_signatures: Dictionary = {}
		var school_riposte_image_signatures: Dictionary = {}
		var no_riposte_profile_data: Dictionary = database.sprites.duplicate(true)
		var no_riposte_profile_templates: Dictionary = no_riposte_profile_data.get("templates", {}).duplicate(true)
		no_riposte_profile_templates["schoolRiposteProfiles"] = {}
		no_riposte_profile_data["templates"] = no_riposte_profile_templates
		var no_school_riposte_renderer = renderer_script.new()
		no_school_riposte_renderer.configure(no_riposte_profile_data)
		for school_riposte_id in school_attack_ids:
			var riposte_actor: Dictionary = lean_physique.duplicate(true)
			riposte_actor["classId"] = school_riposte_id
			riposte_actor["gear"] = {"weapon": "gladius"}
			var riposte_profile: Dictionary = school_riposte_profiles.get(school_riposte_id, {})
			var riposte_frames: Array = riposte_profile.get("frames", [])
			if riposte_frames.size() != 11 or str(riposte_profile.get("style", "")).is_empty():
				failures.append("School %s has no complete eleven-stage riposte profile." % school_riposte_id)
			var school_riposte_signature := JSON.stringify(riposte_frames)
			if school_riposte_profile_signatures.has(school_riposte_signature):
				failures.append("Schools %s and %s share the same riposte counterattack profile." % [str(school_riposte_profile_signatures[school_riposte_signature]), school_riposte_id])
			school_riposte_profile_signatures[school_riposte_signature] = school_riposte_id
			for riposte_frame_index in range(riposte_frames.size()):
				var riposte_stage: Dictionary = riposte_frames[riposte_frame_index]
				if riposte_stage.is_empty():
					failures.append("School %s has an empty riposte stage %d." % [school_riposte_id, riposte_frame_index])
				for value in riposte_stage.values():
					var numeric_offset := value is int or value is float
					if not numeric_offset or not is_equal_approx(float(value), roundf(float(value))):
						failures.append("School %s riposte stage %d escaped whole-pixel offsets." % [school_riposte_id, riposte_frame_index])
						break
			var school_riposte_descriptor: Dictionary = pixel_renderer.weapon_attack_frame_descriptor(riposte_actor, 10, true)
			if not bool(school_riposte_descriptor.get("weaponAttackRiposte", false)) or str(school_riposte_descriptor.get("schoolRiposteProfile", "")).is_empty():
				failures.append("School %s did not resolve its school-authored riposte descriptor." % school_riposte_id)
			if int(school_riposte_descriptor.get("schoolRiposteStage", -1)) != 4:
				failures.append("School %s lost the source-frame mapping for its fourth riposte key pose." % school_riposte_id)
			var school_riposte_image: Image = pixel_renderer.render_weapon_attack_frame(riposte_actor, 10, true, false)
			var shared_riposte_image: Image = no_school_riposte_renderer.render_weapon_attack_frame(riposte_actor, 10, true, false)
			if _count_different_pixels(school_riposte_image, shared_riposte_image, 0, 31, 0, 39) < 2:
				failures.append("School %s did not visibly add its unique counterattack accent over the weapon riposte." % school_riposte_id)
			var school_riposte_image_signature := hash(school_riposte_image.get_data())
			if school_riposte_image_signatures.has(school_riposte_image_signature):
				failures.append("Schools %s and %s rendered an identical riposte counterattack pose." % [str(school_riposte_image_signatures[school_riposte_image_signature]), school_riposte_id])
			school_riposte_image_signatures[school_riposte_image_signature] = school_riposte_id
			var ordinary_strike_descriptor: Dictionary = pixel_renderer.weapon_attack_frame_descriptor(riposte_actor, 10, false)
			if ordinary_strike_descriptor.has("schoolRiposteProfile") or bool(ordinary_strike_descriptor.get("weaponAttackRiposte", false)):
				failures.append("School %s riposte accents leaked into its ordinary strike pose." % school_riposte_id)
		if school_riposte_profile_signatures.size() != 16:
			failures.append("The native renderer did not preserve sixteen unique school-specific riposte profiles.")
		if school_riposte_image_signatures.size() != 16:
			failures.append("The native renderer did not retain sixteen school-specific riposte image identities.")

		var school_head_profiles: Dictionary = database.sprites.get("templates", {}).get("schoolHeadAccents", {})
		if school_head_profiles.size() != 16:
			failures.append("Every school must author an individual head or helmet silhouette accent.")
		var school_head_profile_signatures: Dictionary = {}
		var no_school_head_data: Dictionary = database.sprites.duplicate(true)
		var no_school_head_templates: Dictionary = no_school_head_data.get("templates", {}).duplicate(true)
		no_school_head_templates["schoolHeadAccents"] = {}
		no_school_head_data["templates"] = no_school_head_templates
		var no_school_head_renderer = renderer_script.new()
		no_school_head_renderer.configure(no_school_head_data)
		for school_head_id in school_attack_ids:
			var head_profile: Dictionary = school_head_profiles.get(school_head_id, {})
			var head_pixels: Array = head_profile.get("pixels", [])
			if str(head_profile.get("style", "")).is_empty() or head_pixels.size() < 4:
				failures.append("School %s has no complete head silhouette accent." % school_head_id)
			var head_profile_signature := JSON.stringify(head_pixels)
			if school_head_profile_signatures.has(head_profile_signature):
				failures.append("Schools %s and %s share the same head silhouette pixels." % [str(school_head_profile_signatures[head_profile_signature]), school_head_id])
			school_head_profile_signatures[head_profile_signature] = school_head_id
			for pixel_data in head_pixels:
				if not (pixel_data is Array) or pixel_data.size() != 3:
					failures.append("School %s contains a malformed head accent pixel." % school_head_id)
					break
				var head_x_is_numeric := pixel_data[0] is int or pixel_data[0] is float
				var head_y_is_numeric := pixel_data[1] is int or pixel_data[1] is float
				if not head_x_is_numeric or not head_y_is_numeric:
					failures.append("School %s head accent offsets must be numeric whole pixels." % school_head_id)
					break
				if not is_equal_approx(float(pixel_data[0]), roundf(float(pixel_data[0]))) or not is_equal_approx(float(pixel_data[1]), roundf(float(pixel_data[1]))):
					failures.append("School %s head accent offsets must be whole pixels." % school_head_id)
					break
			var head_actor: Dictionary = lean_physique.duplicate(true)
			head_actor["classId"] = school_head_id
			head_actor["gear"] = {}
			var head_image: Image = pixel_renderer.render_frame(head_actor, 0, false)
			var shared_head_image: Image = no_school_head_renderer.render_frame(head_actor, 0, false)
			if _count_different_pixels(head_image, shared_head_image, 8, 27, 0, 13) < 2:
				failures.append("School %s head accent is not visible in the native head crop." % school_head_id)
		if school_head_profile_signatures.size() != 16:
			failures.append("The native renderer did not preserve sixteen unique school head profiles.")

		var locomotion_descriptors: Array = database.sprites.get("templates", {}).get("locomotionFrames", [])
		if locomotion_descriptors.size() != 8:
			failures.append("The native pixel catalogue must provide eight authored alternating locomotion poses.")
		var locomotion_images: Array[Image] = []
		for locomotion_index in range(locomotion_descriptors.size()):
			locomotion_images.append(pixel_renderer.render_locomotion_frame(lean_physique, locomotion_index, false, false))
		if locomotion_images.size() == 8:
			for gait_index in range(locomotion_images.size()):
				var next_gait_index := (gait_index + 1) % locomotion_images.size()
				if _count_different_pixels(locomotion_images[gait_index], locomotion_images[next_gait_index], 4, 27, 27, 39) < 3:
					failures.append("Adjacent locomotion gait frames %d and %d do not visibly change their leg and foot placement." % [gait_index, next_gait_index])
				if locomotion_images[gait_index].get_width() != 32 or locomotion_images[gait_index].get_height() != 40:
					failures.append("Authored locomotion poses must preserve the 32×40 native sprite grid.")
		var gait_profile_ids: Array[String] = ["square", "pressing", "bladed", "wide", "mobile", "hunter", "compact", "ranged"]
		var gait_profile_images: Array[Image] = []
		for gait_profile_id in gait_profile_ids:
			var gait_fighter: Dictionary = lean_physique.duplicate(true)
			gait_fighter["stanceProfile"] = gait_profile_id
			gait_profile_images.append(pixel_renderer.render_locomotion_frame(gait_fighter, 2, false, false))
		var distinct_gait_profiles := 0
		for gait_index in range(gait_profile_images.size()):
			var matches_earlier_profile := false
			for earlier_index in range(gait_index):
				if _count_different_pixels(gait_profile_images[gait_index], gait_profile_images[earlier_index], 0, 31, 0, 39) < 4:
					matches_earlier_profile = true
					break
			if not matches_earlier_profile:
				distinct_gait_profiles += 1
		if distinct_gait_profiles < 6:
			failures.append("School-specific gait profiles collapsed into the same pixel composition.")
		var retreat_profile_images: Array[Image] = []
		for gait_profile_id in gait_profile_ids:
			var retreat_gait_fighter: Dictionary = lean_physique.duplicate(true)
			retreat_gait_fighter["stanceProfile"] = gait_profile_id
			retreat_profile_images.append(pixel_renderer.render_locomotion_frame(retreat_gait_fighter, 2, true, false))
		var distinct_retreat_profiles := 0
		for gait_index in range(retreat_profile_images.size()):
			var matches_earlier_retreat := false
			for earlier_index in range(gait_index):
				if _count_different_pixels(retreat_profile_images[gait_index], retreat_profile_images[earlier_index], 0, 31, 0, 39) < 4:
					matches_earlier_retreat = true
					break
			if not matches_earlier_retreat:
				distinct_retreat_profiles += 1
		if distinct_retreat_profiles < 6:
			failures.append("School-specific retreat profiles collapsed into the same pixel composition.")
		var heavy_gait_fighter: Dictionary = lean_physique.duplicate(true)
		heavy_gait_fighter["physique"] = "heavy"
		var lean_gait_image: Image = pixel_renderer.render_locomotion_frame(lean_physique, 2, false, false)
		var heavy_gait_image: Image = pixel_renderer.render_locomotion_frame(heavy_gait_fighter, 2, false, false)
		if _count_different_pixels(lean_gait_image, heavy_gait_image, 0, 31, 0, 39) < 4:
			failures.append("Lean and heavy recruit physiques did not produce different locomotion weight.")
		# P278: at stride extremes only the swinging leg gains profile lift/bend;
		# the planted support foot and knee keep authored ground contact so weight
		# visibly transfers onto the support leg in approach and retreat.
		for support_stance_id in ["mobile", "hunter"]:
			var support_fighter: Dictionary = lean_physique.duplicate(true)
			support_fighter["stanceProfile"] = support_stance_id
			for support_retreat in [false, true]:
				var support_frames: Array = database.sprites.get("templates", {}).get("retreatFrames" if support_retreat else "locomotionFrames", [])
				for support_phase in [2, 6]:
					if support_phase >= support_frames.size():
						continue
					var authored_frame: Dictionary = support_frames[support_phase]
					var gait_descriptor: Dictionary = pixel_renderer.locomotion_frame_descriptor(support_fighter, support_phase, support_retreat)
					for foot_key in ["frontFootY", "backFootY"]:
						if int(authored_frame.get(foot_key, 0)) == 0 and int(gait_descriptor.get(foot_key, 99)) != 0:
							failures.append("P278 gait support foot left the ground at a stride extreme (%s retreat=%s phase=%d %s)." % [support_stance_id, str(support_retreat), support_phase, foot_key])
						if int(authored_frame.get(foot_key, 0)) < 0 and int(gait_descriptor.get(foot_key, 0)) > int(authored_frame.get(foot_key, 0)):
							failures.append("P278 gait swinging foot lost its authored lift at a stride extreme (%s retreat=%s phase=%d %s)." % [support_stance_id, str(support_retreat), support_phase, foot_key])
					for knee_key in ["frontKnee", "backKnee"]:
						var matching_foot_key := "frontFootY" if knee_key == "frontKnee" else "backFootY"
						if int(authored_frame.get(matching_foot_key, 0)) == 0 and int(gait_descriptor.get(knee_key, 99)) != int(authored_frame.get(knee_key, 0)):
							failures.append("P278 gait support knee bent at a stride extreme (%s retreat=%s phase=%d %s)." % [support_stance_id, str(support_retreat), support_phase, knee_key])

		var retreat_descriptors: Array = database.sprites.get("templates", {}).get("retreatFrames", [])
		if retreat_descriptors.size() != 8:
			failures.append("The native pixel catalogue must provide eight guarded retreat poses.")
		var retreat_images: Array[Image] = []
		for retreat_index in range(retreat_descriptors.size()):
			retreat_images.append(pixel_renderer.render_locomotion_frame(lean_physique, retreat_index, true, false))
		if retreat_images.size() == 8:
			for retreat_index in range(retreat_images.size()):
				var next_retreat_index := (retreat_index + 1) % retreat_images.size()
				if _count_different_pixels(retreat_images[retreat_index], retreat_images[next_retreat_index], 4, 27, 27, 39) < 3:
					failures.append("Adjacent retreat gait frames %d and %d do not visibly alternate their footwork." % [retreat_index, next_retreat_index])
		for retreat_descriptor_variant in retreat_descriptors:
			var retreat_descriptor: Dictionary = retreat_descriptor_variant
			if int(retreat_descriptor.get("torsoLean", 0)) >= 0:
				failures.append("Backpedal poses must shift the torso weight away from the opponent.")
		var impact_descriptors: Array = database.sprites.get("templates", {}).get("impactFrames", [])
		if impact_descriptors.size() != 6:
			failures.append("The native pixel catalogue must provide six dedicated hit and knockdown poses.")
		var impact_images: Array[Image] = []
		for impact_variant in impact_descriptors:
			var impact_descriptor: Dictionary = impact_variant
			impact_images.append(pixel_renderer.render_frame(lean_physique, 0, false, impact_descriptor))
		if impact_images.size() == 6:
			for impact_index in range(impact_images.size() - 1):
				if _count_different_pixels(impact_images[impact_index], impact_images[impact_index + 1], 0, 31, 0, 39) < 8:
					failures.append("Impact poses %d and %d are not visibly distinct at native pixel scale." % [impact_index, impact_index + 1])

		# P279: authored impact frames carry deterministic gore flecks on the struck
		# torso (three on hit frames, tapering on stagger/knockdown); the same
		# fighter's clean guard frame carries fewer gore-colored torso pixels.
		var gore_fighter: Dictionary = {"id": "p279-gore-retiarius", "classId": "retiarius", "physique": "athletic", "gear": {}, "hp": 40, "maxHp": 40}
		var gore_guard_image: Image = pixel_renderer.render_frame(gore_fighter, 0, false)
		var gore_colors: Array[Color] = [Color("#7e292c"), Color("#c34a3e")]
		var guard_gore_pixels := 0
		for gore_y in range(8, 28):
			for gore_x in range(8, 28):
				if gore_guard_image.get_pixel(gore_x, gore_y) in gore_colors:
					guard_gore_pixels += 1
		for gore_impact_index in range(impact_descriptors.size()):
			var gore_descriptor: Dictionary = impact_descriptors[gore_impact_index]
			var gore_image: Image = pixel_renderer.render_frame(gore_fighter, 0, false, gore_descriptor)
			var gore_pixels := 0
			for gore_y in range(8, 28):
				for gore_x in range(8, 28):
					if gore_image.get_pixel(gore_x, gore_y) in gore_colors:
						gore_pixels += 1
			var gore_minimum := 2
			if gore_impact_index <= 2:
				gore_minimum = 6
			elif gore_impact_index <= 4:
				gore_minimum = 4
			if gore_pixels < guard_gore_pixels + gore_minimum:
				failures.append("P279 impact frame %d is missing gore flecks on the struck torso." % gore_impact_index)

		var settled_fall_pose: Dictionary = impact_descriptors[5] if impact_descriptors.size() == 6 else {}
		if int(settled_fall_pose.get("backKnee", -1)) != 0 or int(settled_fall_pose.get("frontKnee", -1)) != 0:
			failures.append("The terminal prone pose did not let both legs settle out of the impact tuck.")
		if int(settled_fall_pose.get("backFootY", -1)) != 0 or int(settled_fall_pose.get("frontFootY", -1)) != 0:
			failures.append("The terminal prone pose left a foot suspended instead of resting on the arena floor.")
		if absf(float(settled_fall_pose.get("weaponArmY", 99))) > 1.0 or absf(float(settled_fall_pose.get("supportArmY", 99))) > 1.0:
			failures.append("The terminal prone pose did not settle both arms alongside the body.")

		# The hit/stagger/knockdown sequence must remain legible for every school
		# and physique, not only the single lean test fixture above.
		for impact_school in database.school_ids():
			for physique_id in ["lean", "athletic", "stocky", "heavy"]:
				var impact_fighter: Dictionary = database.make_fighter(
					impact_school,
					"Impact Review",
					"impact-review-%s-%s" % [impact_school, physique_id]
				)
				impact_fighter["physique"] = physique_id
				var school_impact_images: Array[Image] = []
				for impact_descriptor_variant in impact_descriptors:
					var school_descriptor: Dictionary = impact_descriptor_variant
					school_impact_images.append(pixel_renderer.render_frame(impact_fighter, 0, false, school_descriptor))
				for impact_index in range(school_impact_images.size() - 1):
					if _count_different_pixels(school_impact_images[impact_index], school_impact_images[impact_index + 1], 0, 31, 0, 39) < 24:
						failures.append("Impact animation frames %d and %d collapsed for %s (%s)." % [
							impact_index, impact_index + 1, impact_school, physique_id
						])
						break

		var fighter_view_script = load("res://scripts/pixel_fighter.gd")
		var fighter_view = fighter_view_script.new()
		root.add_child(fighter_view)
		await process_frame
		var physique_animation_rates: Dictionary = {}
		for physique_index in range(physique_fighters.size()):
			fighter_view.configure(physique_fighters[physique_index], database.sprites, false, false, 1.0)
			physique_animation_rates[physique_names[physique_index]] = fighter_view.frames_per_second
		if not (
			float(physique_animation_rates.get("lean", 0.0)) >
			float(physique_animation_rates.get("athletic", 0.0)) and
			float(physique_animation_rates.get("athletic", 0.0)) >
			float(physique_animation_rates.get("stocky", 0.0)) and
			float(physique_animation_rates.get("stocky", 0.0)) >
			float(physique_animation_rates.get("heavy", 0.0))
		):
			failures.append("Visual animation cadence does not become more deliberate as physique mass increases.")
		var blade_motion_fighter: Dictionary = lean_physique.duplicate(true)
		blade_motion_fighter["gear"] = {"weapon": "gladius"}
		var heavy_weapon_motion_fighter: Dictionary = lean_physique.duplicate(true)
		heavy_weapon_motion_fighter["gear"] = {"weapon": "arenaHammer"}
		var rapid_motion_fighter: Dictionary = lean_physique.duplicate(true)
		rapid_motion_fighter["gear"] = {"weapon": "sica"}
		var heavy_body_motion_fighter: Dictionary = heavy_physique.duplicate(true)
		heavy_body_motion_fighter["gear"] = {"weapon": "gladius"}
		fighter_view.configure(blade_motion_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var blade_motion_response: float = fighter_view._pose_motion_response()
		fighter_view.configure(heavy_weapon_motion_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var heavy_weapon_motion_response: float = fighter_view._pose_motion_response()
		fighter_view.configure(rapid_motion_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var rapid_motion_response: float = fighter_view._pose_motion_response()
		fighter_view.configure(heavy_body_motion_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var heavy_body_motion_response: float = fighter_view._pose_motion_response()
		fighter_view.set_combat_pose("stagger")
		var stagger_motion_response: float = fighter_view._pose_motion_response()
		fighter_view.set_combat_pose("evade")
		var evade_motion_response: float = fighter_view._pose_motion_response()
		if not (rapid_motion_response > blade_motion_response and blade_motion_response > heavy_weapon_motion_response):
			failures.append("Rapid cuts did not settle faster than blade strikes and heavy weapon swings.")
		if heavy_body_motion_response >= blade_motion_response:
			failures.append("Heavy recruits did not carry more visual momentum than lean recruits.")
		if stagger_motion_response >= evade_motion_response:
			failures.append("Stagger recoil did not settle more deliberately than a quick evasion.")
		if blade_motion_response < 12.0 or rapid_motion_response > 30.0:
			failures.append("Pose motion response escaped the stable interpolation bounds.")

		var mobile_stride_fighter: Dictionary = lean_physique.duplicate(true)
		mobile_stride_fighter["classId"] = "retiarius"
		var hunter_stride_fighter: Dictionary = lean_physique.duplicate(true)
		hunter_stride_fighter["classId"] = "bestiarius"
		var wide_stride_fighter: Dictionary = lean_physique.duplicate(true)
		wide_stride_fighter["classId"] = "hoplomachus"
		var ranged_stride_fighter: Dictionary = lean_physique.duplicate(true)
		ranged_stride_fighter["classId"] = "sagittarius"
		fighter_view.configure(mobile_stride_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("approach")
		var mobile_advance: float = fighter_view.pose_offset_target.x
		var mobile_motion_response: float = fighter_view._pose_motion_response()
		fighter_view.configure(hunter_stride_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("approach")
		var hunter_advance: float = fighter_view.pose_offset_target.x
		fighter_view.configure(wide_stride_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("approach")
		var wide_advance: float = fighter_view.pose_offset_target.x
		var wide_motion_response: float = fighter_view._pose_motion_response()
		fighter_view.configure(ranged_stride_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("approach")
		var ranged_advance: float = fighter_view.pose_offset_target.x
		fighter_view.set_combat_pose("retreat")
		var ranged_retreat: float = absf(fighter_view.pose_offset_target.x)
		if not (mobile_advance > hunter_advance and hunter_advance > wide_advance):
			failures.append("Mobile, hunting and planted-wide schools did not retain distinct forward footwork distances.")
		if ranged_advance >= wide_advance or ranged_retreat <= ranged_advance:
			failures.append("Ranged footwork did not favor a restrained advance and longer guarded backpedal.")
		if mobile_motion_response <= wide_motion_response:
			failures.append("Mobile footwork did not settle faster than a planted wide stance.")
		fighter_view.configure(mobile_stride_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("approach")
		fighter_view.set_facing(-1)
		if fighter_view.pose_offset_target.x >= 0.0:
			failures.append("Stance-weighted forward footwork did not mirror for a left-facing fighter.")
		fighter_view.set_facing(1)
		if fighter_view.pose_offset_target.x <= 0.0:
			failures.append("Stance-weighted forward footwork did not restore for a right-facing fighter.")

		var seeded_guard_a: Dictionary = lean_physique.duplicate(true)
		var seeded_guard_b: Dictionary = lean_physique.duplicate(true)
		seeded_guard_a["visualSeed"] = 1
		seeded_guard_b["visualSeed"] = 4
		fighter_view.configure(seeded_guard_a, database.sprites, false, false, 1.0)
		var guard_cursor_a := int(fighter_view.frame_cursor)
		fighter_view.configure(seeded_guard_b, database.sprites, false, false, 1.0)
		var guard_cursor_b := int(fighter_view.frame_cursor)
		if guard_cursor_a == guard_cursor_b:
			failures.append("Identically posed gladiators began their guard loops on the same frame instead of a deterministic personal offset.")
		fighter_view.set_combat_pose("approach")
		var approach_cursor_b := int(fighter_view.frame_cursor)
		fighter_view.configure(seeded_guard_a, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("approach")
		var approach_cursor_a := int(fighter_view.frame_cursor)
		if approach_cursor_a == approach_cursor_b:
			failures.append("Identically posed gladiators began their walking cycles in lockstep instead of a deterministic personal offset.")
		fighter_view.set_combat_pose("attack")
		if fighter_view.frame_cursor != 0:
			failures.append("A committed attack did not begin at its authored first frame after an offset locomotion cycle.")
		fighter_view.configure(lean_physique, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("approach")
		fighter_view.frame_cursor = 2
		var advance_dust: Dictionary = fighter_view._footfall_dust_profile()
		var advance_anchor: Vector2 = advance_dust.get("anchor", Vector2.ZERO)
		if advance_dust.is_empty() or float(advance_dust.get("direction", 0.0)) >= 0.0:
			failures.append("Forward footfalls did not emit dust trailing behind the planted foot.")
		if not is_equal_approx(advance_anchor.x, 24.0) or not is_equal_approx(advance_anchor.y, 40.0):
			failures.append("Forward footfall dust did not anchor to the authored planted lead foot.")
		fighter_view.set_facing(-1)
		var mirrored_advance_dust: Dictionary = fighter_view._footfall_dust_profile()
		if not is_equal_approx(float(mirrored_advance_dust.get("anchor", Vector2.ZERO).x), 8.0):
			failures.append("Footfall dust did not mirror from the authored lead foot for a left-facing gladiator.")
		fighter_view.set_facing(1)
		fighter_view.frame_cursor = 6
		var alternate_advance_dust: Dictionary = fighter_view._footfall_dust_profile()
		var alternate_advance_anchor: Vector2 = alternate_advance_dust.get("anchor", Vector2.ZERO)
		if not is_equal_approx(alternate_advance_anchor.x, 14.0) or not is_equal_approx(alternate_advance_anchor.y, 39.0):
			failures.append("The second walking footfall did not follow the authored rear-foot contact and stance offset.")
		fighter_view.set_combat_pose("retreat")
		fighter_view.frame_cursor = 2
		var retreat_dust: Dictionary = fighter_view._footfall_dust_profile()
		var retreat_anchor: Vector2 = retreat_dust.get("anchor", Vector2.ZERO)
		if float(retreat_dust.get("direction", 0.0)) <= 0.0:
			failures.append("Retreat footfalls did not throw sand in the reverse travel direction.")
		if not is_equal_approx(retreat_anchor.x, 15.0) or not is_equal_approx(retreat_anchor.y, 39.0):
			failures.append("Retreat dust did not follow the authored planted rear foot.")
		fighter_view.frame_cursor = 6
		var alternate_retreat_dust: Dictionary = fighter_view._footfall_dust_profile()
		var alternate_retreat_anchor: Vector2 = alternate_retreat_dust.get("anchor", Vector2.ZERO)
		if not is_equal_approx(alternate_retreat_anchor.x, 23.0) or not is_equal_approx(alternate_retreat_anchor.y, 40.0):
			failures.append("The second retreat footfall did not follow the authored planted lead foot.")
		fighter_view.set_combat_pose("guard")
		if not fighter_view._footfall_dust_profile().is_empty():
			failures.append("Idle guard stances emitted locomotion dust without a footfall.")
		fighter_view.set_combat_pose("approach")
		if fighter_view.animation_frames != [24, 25, 26, 27, 28, 29, 30, 31] or not fighter_view.animation_loops:
			failures.append("Native approach did not select and loop its dedicated eight-frame walking track.")
		if fighter_view.textures.size() != 80:
			failures.append("Native sprite view did not preload 24 base poses, eight advance, eight retreat, six impact, eleven strike, eleven riposte, six school parry and six school/weapon recovery textures.")
		if fighter_view._phase_rate_multiplier() < 0.55 or fighter_view._phase_rate_multiplier() > 0.75:
			failures.append("Walking cadence fell below the fluid 13–19 fps locomotion target.")
		if fighter_view.pose_offset_target.x <= 0.0:
			failures.append("Walking pose did not lean in the direction of travel.")
		fighter_view._process(0.08)
		if int(fighter_view.frame_cursor) <= 0:
			failures.append("Walking animation did not advance at the expected 60 Hz render-step cadence.")
		fighter_view.set_facing(-1)
		if fighter_view.pose_offset_target.x >= 0.0:
			failures.append("Walking lean did not reverse for a left-facing gladiator.")
		fighter_view.set_facing(1)
		fighter_view.set_combat_pose("retreat")
		if fighter_view.animation_frames != [32, 33, 34, 35, 36, 37, 38, 39] or not fighter_view.animation_loops:
			failures.append("Sustained retreat did not select and loop its dedicated eight-frame backpedal track.")
		if fighter_view.pose_offset_target.x >= 0.0:
			failures.append("Backpedal pose did not lean away from a right-facing opponent.")
		fighter_view.set_facing(-1)
		if fighter_view.pose_offset_target.x <= 0.0:
			failures.append("Backpedal lean did not reverse when the gladiator faces left.")
		fighter_view.set_facing(1)
		var armed_contact_fighter: Dictionary = lean_physique.duplicate(true)
		var contact_gear: Dictionary = armed_contact_fighter.get("gear", {}).duplicate(true)
		contact_gear["weapon"] = "gladius"
		armed_contact_fighter["gear"] = contact_gear
		fighter_view.configure(armed_contact_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		if fighter_view.animation_frames != [6, 7, 8, 9, 10, 11, 13, 14] or fighter_view.animation_loops:
			failures.append("Native attack animation did not select its finite wind-up and strike track.")
		var strike_frame_tip: Vector2 = fighter_view.renderer.weapon_tip_for_frame(armed_contact_fighter, 10)
		var windup_frame_tip: Vector2 = fighter_view.renderer.weapon_tip_for_frame(armed_contact_fighter, 6)
		var thrust_frame_tip: Vector2 = fighter_view.renderer.weapon_tip_for_frame(armed_contact_fighter, 12)
		if strike_frame_tip == windup_frame_tip or strike_frame_tip == thrust_frame_tip:
			failures.append("Weapon contact tip did not follow its authored wind-up, strike and thrust frame geometry.")
		if fighter_view.renderer.weapon_tip_for_frame(armed_contact_fighter, 24) == Vector2.ZERO:
			failures.append("Weapon pose lookup did not resolve the first locomotion atlas frame.")
		if fighter_view.renderer.weapon_tip_for_frame(armed_contact_fighter, 40) == Vector2.ZERO:
			failures.append("Weapon pose lookup did not resolve the first impact atlas frame.")
		var strike_texture_index: int = int(fighter_view.animation_frames[4])
		fighter_view.frame_cursor = 0
		var windup_profile_tip: Vector2 = fighter_view._weapon_trail_profile().get("tip", Vector2.ZERO)
		fighter_view.frame_cursor = 4
		var active_strike_profile: Dictionary = fighter_view._weapon_trail_profile()
		var active_strike_profile_tip: Vector2 = active_strike_profile.get("tip", Vector2.ZERO)
		if active_strike_profile_tip != fighter_view.renderer.weapon_tip_for_attack_frame(armed_contact_fighter, strike_texture_index, false):
			failures.append("Active strike contact tip did not match the renderer's authored weapon pixel endpoint.")
		if active_strike_profile_tip == windup_profile_tip:
			failures.append("Live weapon contact profile did not move from wind-up to strike.")
		var weapon_contact_visuals: Dictionary = database.sprites.get("equipmentVisuals", {})
		var weapon_contact_frame: Dictionary = fighter_view.renderer._frame_for_texture_index(10)
		var weapon_contact_geometry: Dictionary = fighter_view.renderer._weapon_pose_geometry(weapon_contact_frame)
		var weapon_contact_palette := {
			"#": Color("#191719"), "K": Color("#191719"), "u": Color("#493126"),
			"v": Color("#795338"), "w": Color("#a47a51"), "j": Color("#96a4a4"),
			"k": Color("#d1d4c9"), "b": Color("#ad8953"), "g": Color("#d1b47a"),
			"a": Color("#594a39"), "y": Color("#dfbd77")
		}
		var checked_weapon_families := 0
		for weapon_id_value in weapon_contact_visuals.keys():
			var weapon_id := str(weapon_id_value)
			var weapon_visual: Dictionary = weapon_contact_visuals[weapon_id]
			if str(weapon_visual.get("slot", "")) != "weapon":
				continue
			var weapon_style := str(weapon_visual.get("family", weapon_visual.get("style", ""))).split("::")[0].to_lower()
			if weapon_style.is_empty():
				continue
			var family_actor: Dictionary = lean_physique.duplicate(true)
			var family_gear: Dictionary = family_actor.get("gear", {}).duplicate(true)
			family_gear["weapon"] = weapon_id
			family_actor["gear"] = family_gear
			var expected_family_tip: Vector2 = fighter_view.renderer._weapon_contact_tip(weapon_style, weapon_contact_geometry)
			var resolved_family_tip: Vector2 = fighter_view.renderer.weapon_tip_for_frame(family_actor, 10)
			if resolved_family_tip != expected_family_tip:
				failures.append("Weapon contact lookup did not resolve equipment family %s (%s)." % [weapon_id, weapon_style])
			var family_probe := Image.create(32, 40, false, Image.FORMAT_RGBA8)
			family_probe.fill(Color(0, 0, 0, 0))
			fighter_view.renderer._draw_weapon(family_probe, weapon_style, weapon_contact_palette, weapon_contact_frame, 0)
			if expected_family_tip.x < 0.0 or expected_family_tip.x >= 32.0 or expected_family_tip.y < 0.0 or expected_family_tip.y >= 40.0:
				failures.append("Weapon contact endpoint escaped the 32x40 frame for %s (%s)." % [weapon_id, weapon_style])
			elif family_probe.get_pixel(int(expected_family_tip.x), int(expected_family_tip.y)).a < 0.5:
				failures.append("Weapon contact endpoint missed drawn pixels for %s (%s): tip=%s used_rect=%s alpha=%.2f." % [weapon_id, weapon_style, expected_family_tip, family_probe.get_used_rect(), family_probe.get_pixel(int(expected_family_tip.x), int(expected_family_tip.y)).a])
			checked_weapon_families += 1
		if checked_weapon_families < 30:
			failures.append("Weapon contact matrix covered too few authored equipment variants (%d)." % checked_weapon_families)
		fighter_view.frame_cursor = 0
		var blade_trail: Dictionary = fighter_view._weapon_trail_profile()
		if str(blade_trail.get("family", "")) != "blade":
			failures.append("Sword attacks did not select the distinct curved slash trail.")
		var blade_path: Array = blade_trail.get("path", [])
		if blade_path.size() != 4 or blade_path[1] == blade_path[0] or blade_path[2] == blade_path[1]:
			failures.append("Sword slash trail did not retain its four-point curved pixel arc.")
		if int(blade_path[3].x) - int(blade_path[0].x) < 14:
			failures.append("Sword slash arc was too short to read at arena scale.")
		var spear_trail_actor: Dictionary = lean_physique.duplicate(true)
		var spear_trail_gear: Dictionary = spear_trail_actor.get("gear", {}).duplicate(true)
		spear_trail_gear["weapon"] = "hasta"
		spear_trail_actor["gear"] = spear_trail_gear
		fighter_view.configure(spear_trail_actor, database.sprites, false, false, 1.0)
		var thrust_profile: Dictionary = fighter_view._weapon_trail_profile()
		if str(thrust_profile.get("family", "")) != "thrust":
			failures.append("Spear attacks did not select the straight thrust trail.")
		if float(thrust_profile.get("width", 0.0)) != 1.0:
			failures.append("Spear thrust trail was widened beyond its narrow straight profile.")
		var axe_trail_actor: Dictionary = lean_physique.duplicate(true)
		var axe_trail_gear: Dictionary = axe_trail_actor.get("gear", {}).duplicate(true)
		axe_trail_gear["weapon"] = "northernAxe"
		axe_trail_actor["gear"] = axe_trail_gear
		fighter_view.configure(axe_trail_actor, database.sprites, false, false, 1.0)
		var heavy_trail_profile: Dictionary = fighter_view._weapon_trail_profile()
		if str(heavy_trail_profile.get("family", "")) != "heavy":
			failures.append("Heavy weapon attacks did not select the committed arc trail.")
		if float(heavy_trail_profile.get("width", 0.0)) != 2.0:
			failures.append("Heavy impact trail did not retain its wider committed stroke.")
		var dual_trail_actor: Dictionary = lean_physique.duplicate(true)
		var dual_trail_gear: Dictionary = dual_trail_actor.get("gear", {}).duplicate(true)
		dual_trail_gear["weapon"] = "twinDagger"
		dual_trail_actor["gear"] = dual_trail_gear
		fighter_view.configure(dual_trail_actor, database.sprites, false, false, 1.0)
		if str(fighter_view._weapon_trail_profile().get("family", "")) != "rapid":
			failures.append("Dual-blade attacks did not select the paired rapid-cut trails.")
		var sica_trail_actor: Dictionary = lean_physique.duplicate(true)
		var sica_trail_gear: Dictionary = sica_trail_actor.get("gear", {}).duplicate(true)
		sica_trail_gear["weapon"] = "thraexSica"
		sica_trail_actor["classId"] = "thraex"
		sica_trail_actor["gear"] = sica_trail_gear
		fighter_view.configure(sica_trail_actor, database.sprites, false, false, 1.0)
		var sica_trail: Dictionary = fighter_view._weapon_trail_profile()
		if str(sica_trail.get("family", "")) != "curved" or (sica_trail.get("path", []) as Array).size() < 5:
			failures.append("Single sica attacks did not use the dedicated curved-hook trail.")
		var scissor_trail_actor: Dictionary = lean_physique.duplicate(true)
		var scissor_trail_gear: Dictionary = scissor_trail_actor.get("gear", {}).duplicate(true)
		scissor_trail_gear["weapon"] = "scissorBlade"
		scissor_trail_actor["classId"] = "scissor"
		scissor_trail_actor["gear"] = scissor_trail_gear
		fighter_view.configure(scissor_trail_actor, database.sprites, false, false, 1.0)
		var scissor_trail: Dictionary = fighter_view._weapon_trail_profile()
		if str(scissor_trail.get("family", "")) != "scissor" or (scissor_trail.get("path", []) as Array).size() < 5:
			failures.append("Scissor catches did not use their short crescent control trail.")
		var cestus_trail_actor: Dictionary = lean_physique.duplicate(true)
		var cestus_trail_gear: Dictionary = cestus_trail_actor.get("gear", {}).duplicate(true)
		cestus_trail_gear["weapon"] = "leatherCestus"
		cestus_trail_actor["classId"] = "pugilist"
		cestus_trail_actor["gear"] = cestus_trail_gear
		fighter_view.configure(cestus_trail_actor, database.sprites, false, false, 1.0)
		var punch_trail: Dictionary = fighter_view._weapon_trail_profile()
		if str(punch_trail.get("family", "")) != "punch" or float(punch_trail.get("width", 0.0)) != 1.0:
			failures.append("Cestus strikes did not use the compact knuckle-impact trail.")
		var shield_contact_actor: Dictionary = lean_physique.duplicate(true)
		shield_contact_actor["classId"] = "murmillo"
		shield_contact_actor["gear"] = {"weapon": "gladius"}
		fighter_view.configure(shield_contact_actor, database.sprites, false, false, 1.0)
		var shield_contact: Dictionary = fighter_view._defensive_contact_profile()
		if str(shield_contact.get("kind", "")) != "shield_check" or (shield_contact.get("segments", []) as Array).size() != 3:
			failures.append("Shield-bearing schools did not resolve the compact rim-check contact signature.")
		fighter_view.set_defensive_contact()
		if fighter_view.defensive_contact_overlay == null:
			failures.append("Defensive contact overlay did not create its front-layer child.")
		elif fighter_view.defensive_contact_overlay.get_index() <= fighter_view.sprite.get_index() or fighter_view.defensive_contact_overlay.z_index <= fighter_view.sprite.z_index:
			failures.append("Defensive contact marks were not ordered above the fighter sprite.")
		if fighter_view.defensive_contact_overlay != null and fighter_view.defensive_contact_overlay.contact_time <= 0.0:
			failures.append("Defensive contact front-layer child did not receive the active profile.")
		var shield_anchor_right: Vector2 = fighter_view._defensive_contact_anchor()
		if str(fighter_view.defensive_contact_profile.get("kind", "")) != "shield_check" or fighter_view.defensive_contact_time <= 0.0:
			failures.append("A live shield parry did not arm its short defensive contact overlay.")
		fighter_view.set_facing(-1)
		var shield_anchor_left: Vector2 = fighter_view._defensive_contact_anchor()
		if not is_equal_approx(shield_anchor_right.x + shield_anchor_left.x, 32.0):
			failures.append("Shield contact glint did not mirror to the opposite-facing pixel anchor.")
		var scissor_contact_actor: Dictionary = lean_physique.duplicate(true)
		var scissor_contact_gear: Dictionary = scissor_contact_actor.get("gear", {}).duplicate(true)
		scissor_contact_actor["classId"] = "scissor"
		scissor_contact_gear["weapon"] = "scissorBlade"
		scissor_contact_actor["gear"] = scissor_contact_gear
		fighter_view.configure(scissor_contact_actor, database.sprites, false, false, 1.0)
		var scissor_contact: Dictionary = fighter_view._defensive_contact_profile()
		if str(scissor_contact.get("kind", "")) != "scissor_catch" or (scissor_contact.get("segments", []) as Array).size() != 4:
			failures.append("Scissor parries did not resolve the dedicated opposed-blade catch marks.")
		var net_contact_actor: Dictionary = lean_physique.duplicate(true)
		var net_contact_gear: Dictionary = net_contact_actor.get("gear", {}).duplicate(true)
		net_contact_actor["classId"] = "retiarius"
		net_contact_gear["weapon"] = "barbedTrident"
		net_contact_actor["gear"] = net_contact_gear
		fighter_view.configure(net_contact_actor, database.sprites, false, false, 1.0)
		var net_contact: Dictionary = fighter_view._defensive_contact_profile()
		var trident_profile: Dictionary = fighter_view._weapon_trail_profile()
		var expected_net_anchor := Vector2(trident_profile.get("tip", Vector2i(32, 16))) + Vector2(1.0, 2.0)
		if str(net_contact.get("kind", "")) != "net_control" or (net_contact.get("segments", []) as Array).size() != 4:
			failures.append("Retiarius trident parries did not resolve the compact net-control lattice.")
		if Vector2(net_contact.get("anchor", Vector2.ZERO)) != expected_net_anchor:
			failures.append("Retiarius net-control lattice was not centered on the active trident contact tip.")
		var unshielded_contact_actor: Dictionary = lean_physique.duplicate(true)
		unshielded_contact_actor["classId"] = "pugilist"
		unshielded_contact_actor["gear"] = {"weapon": "leatherCestus"}
		fighter_view.configure(unshielded_contact_actor, database.sprites, false, false, 1.0)
		if not fighter_view._defensive_contact_profile().is_empty():
			failures.append("An unshielded Pugilist incorrectly received a shield or specialist catch overlay.")
		fighter_view.configure(shield_contact_actor, database.sprites, false, false, 1.0)
		fighter_view.set_defensive_contact()
		fighter_view._process(0.08)
		if fighter_view.defensive_contact_overlay.contact_time <= 0.0 or fighter_view.defensive_contact_overlay.contact_time >= 0.16:
			failures.append("Defensive contact front-layer child did not follow the short decay timer.")
		if fighter_view.defensive_contact_time <= 0.0 or fighter_view.defensive_contact_time >= 0.16:
			failures.append("Defensive contact overlays did not decay smoothly over their brief visual window.")
		fighter_view._process(0.20)
		if fighter_view.defensive_contact_time > 0.0 or not fighter_view.defensive_contact_profile.is_empty():
			failures.append("Defensive contact overlays did not cleanly expire without a lingering mark.")
		if not fighter_view.defensive_contact_overlay.contact_profile.is_empty() or fighter_view.defensive_contact_overlay.contact_time > 0.0:
			failures.append("Defensive contact front-layer child did not clear after the mark expired.")

		var pugio_trail_actor: Dictionary = lean_physique.duplicate(true)
		var pugio_trail_gear: Dictionary = pugio_trail_actor.get("gear", {}).duplicate(true)
		pugio_trail_gear["weapon"] = "pugio"
		pugio_trail_actor["gear"] = pugio_trail_gear
		fighter_view.configure(pugio_trail_actor, database.sprites, false, false, 1.0)
		if str(fighter_view._weapon_trail_profile().get("family", "")) != "short":
			failures.append("Single dagger attacks did not retain a compact one-blade slash trail.")
		fighter_view.configure(lean_physique, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		if fighter_view.pose_offset_target.x <= 0.0:
			failures.append("Native attack pose did not request forward lunge motion.")
		fighter_view._process(0.09)
		if int(fighter_view.frame_cursor) <= 0:
			failures.append("Native attack animation did not advance through its authored frames.")
		if fighter_view.pose_offset.x <= 0.1:
			failures.append("Native attack sprite did not physically lunge toward its opponent.")
		fighter_view.set_combat_pose("recover")
		if fighter_view.animation_frames != [12, 13, 14, 15, 16, 17]:
			failures.append("Native recovery animation did not follow the strike with its own recovery frames.")
		fighter_view.set_combat_pose("evade")
		if fighter_view.animation_frames != [20, 21, 22, 21, 20, 23] or fighter_view.animation_loops:
			failures.append("Native evasion animation did not select its dedicated finite track.")
		if fighter_view.pose_offset_target.x >= 0.0:
			failures.append("Native evasion pose did not request a retreat away from the opponent.")
		fighter_view.set_facing(-1)
		fighter_view.set_combat_pose("hit")
		if fighter_view.animation_frames != [40, 41, 40, 42] or fighter_view.animation_loops:
			failures.append("Native hit response did not select its dedicated finite recoil track.")
		if fighter_view.pose_offset_target.x <= 0.0:
			failures.append("Native hit recoil did not move backward relative to left-facing orientation.")
		var base_hit_recoil: float = fighter_view.pose_offset_target.length()
		fighter_view.set_impact_emphasis("hit")
		if fighter_view.pose_offset_target.length() <= base_hit_recoil:
			failures.append("Native hit emphasis did not increase the recoil displacement.")
		var emphasized_hit_recoil: float = fighter_view.pose_offset_target.length()
		fighter_view.set_impact_emphasis("stagger")
		if fighter_view.pose_offset_target.length() <= emphasized_hit_recoil:
			failures.append("Native stagger emphasis did not exceed ordinary hit recoil.")
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, false)
		var light_hit_recoil: float = fighter_view.pose_offset_target.length()
		fighter_view.set_impact_emphasis("hit", 10.0, 40.0, false)
		var heavy_hit_recoil: float = fighter_view.pose_offset_target.length()
		if heavy_hit_recoil <= light_hit_recoil:
			failures.append("Higher-damage hits did not produce stronger pixel recoil than glancing hits.")
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, true)
		if fighter_view.pose_offset_target.length() <= light_hit_recoil:
			failures.append("Critical hits did not receive a stronger recoil response than ordinary hits of equal damage.")
		fighter_view.set_combat_pose("hit")
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, false, Vector2.DOWN)
		var directional_recoil: Vector2 = fighter_view._pose_motion_target()
		if directional_recoil.y <= 0.0 or absf(directional_recoil.x) > 0.01:
			failures.append("Native hit recoil did not follow the actual incoming impact direction.")
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, false, Vector2.RIGHT, "melee", 2.0, false)
		var standard_weapon_recoil: float = fighter_view.pose_offset_target.length()
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, false, Vector2.RIGHT, "melee", 5.0, false)
		var heavy_weapon_recoil: float = fighter_view.pose_offset_target.length()
		if heavy_weapon_recoil <= standard_weapon_recoil:
			failures.append("Heavy weapon impacts did not transfer more recoil than a standard melee weapon.")
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, false, Vector2.RIGHT, "unarmed", 2.0, false)
		var unarmed_recoil: float = fighter_view.pose_offset_target.length()
		if unarmed_recoil >= standard_weapon_recoil:
			failures.append("Unarmed impact recoil did not remain lighter than an armed strike.")
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, false, Vector2.RIGHT, "bow", 2.0, true)
		var projectile_recoil: float = fighter_view.pose_offset_target.length()
		if projectile_recoil >= standard_weapon_recoil:
			failures.append("Projectile impact recoil did not remain lighter than a contact weapon strike.")
		fighter_view.set_impact_emphasis("hit", 4.0, 40.0, false, Vector2.RIGHT, "spear", 2.0, false)
		var spear_recoil: float = fighter_view.pose_offset_target.length()
		if spear_recoil >= standard_weapon_recoil or spear_recoil <= projectile_recoil:
			failures.append("Spear thrust recoil did not remain between projectile and standard melee force.")
		fighter_view.set_combat_pose("stagger")
		if fighter_view.animation_frames != [41, 42, 43, 42, 44] or fighter_view.animation_loops:
			failures.append("Native stagger did not select its finite balance-loss track.")
		fighter_view._process(0.24)
		if int(fighter_view.frame_cursor) != fighter_view.animation_frames.size() - 1:
			failures.append("Native stagger did not reach its final low balance-loss pose.")
		var final_stagger_frame := int(fighter_view.animation_frames[fighter_view.frame_cursor])
		if final_stagger_frame != 44:
			failures.append("Native stagger did not settle on the authored low terminal reaction pose.")
		fighter_view._process(0.16)
		if int(fighter_view.frame_cursor) != fighter_view.animation_frames.size() - 1:
			failures.append("Native stagger wrapped back upright instead of holding its terminal reaction pose.")
		fighter_view.set_combat_pose("recover")
		if fighter_view.frame_cursor != 0 or fighter_view.animation_frames != [12, 13, 14, 15, 16, 17] or fighter_view.animation_loops:
			failures.append("Native recovery did not restart its finite authored return-to-guard track after stagger.")
		fighter_view.set_combat_pose("guard")
		if not fighter_view.animation_loops:
			failures.append("Native guard animation should remain in a living idle loop.")
		var guard_tracks: Dictionary = {}
		var guard_rates: Dictionary = {}
		for school_id in database.school_ids():
			var stance_fighter: Dictionary = {
				"id": "guard-track-" + school_id,
				"classId": school_id,
				"gear": {},
				"hp": 40,
				"maxHp": 40
			}
			fighter_view.configure(stance_fighter, database.sprites, false, false, 1.0)
			fighter_view.set_combat_pose("guard")
			var school_kit: Dictionary = database.sprites.get("kits", {}).get(school_id, {})
			var stance_id := str(school_kit.get("stanceProfile", "square"))
			var guard_track: Array = fighter_view.animation_frames.duplicate()
			guard_tracks[stance_id] = guard_track
			guard_rates[stance_id] = fighter_view._phase_rate_multiplier()
			if guard_track.is_empty() or not fighter_view.animation_loops:
				failures.append("School %s has no looping stance-specific guard track." % school_id)
			for pose_index in guard_track:
				if int(pose_index) < 0 or int(pose_index) >= 24:
					failures.append("School %s guard track references an invalid atlas frame." % school_id)
		if guard_tracks.size() < 8:
			failures.append("School stance profiles do not produce eight distinct guard rhythms.")
		if guard_tracks.get("mobile", []) == guard_tracks.get("wide", []):
			failures.append("Mobile and wide schools share the same guard animation rhythm.")
		if float(guard_rates.get("mobile", 0.0)) <= float(guard_rates.get("wide", 1.0)):
			failures.append("Mobile stance guard cadence is not faster than a planted wide stance.")
		if float(guard_rates.get("ranged", 1.0)) >= float(guard_rates.get("square", 0.0)):
			failures.append("Ranged stance guard cadence is not calmer than a square melee guard.")

		var defensive_profile_signatures: Dictionary = {}
		var defensive_image_signatures: Dictionary = {}
		var school_recovery_profile_signatures: Dictionary = {}
		var school_recovery_rendered_count := 0
		for school_id in database.school_ids():
			var defensive_fighter: Dictionary = {
				"id": "defensive-pose-" + school_id,
				"classId": school_id,
				"gear": {},
				"hp": 40,
				"maxHp": 40
			}
			fighter_view.configure(defensive_fighter, database.sprites, false, false, 1.0)
			fighter_view.set_combat_pose("parry")
			if fighter_view.animation_frames != [3, 4, 5, 7, 10, 11] or fighter_view.animation_loops:
				failures.append("School %s did not retain the six-frame finite defensive parry track." % school_id)
			var defensive_profile: Dictionary = database.sprites.get("templates", {}).get("schoolDefenseProfiles", {}).get(school_id, {})
			var defensive_frames: Array = defensive_profile.get("frames", [])
			if defensive_frames.size() != 6 or str(defensive_profile.get("style", "")).is_empty():
				failures.append("School %s has no complete authored six-stage defensive profile." % school_id)
			var defensive_profile_signature := JSON.stringify(defensive_frames)
			if defensive_profile_signatures.has(defensive_profile_signature):
				failures.append("Schools %s and %s share the same authored defensive profile." % [str(defensive_profile_signatures[defensive_profile_signature]), school_id])
			defensive_profile_signatures[defensive_profile_signature] = school_id
			var defense_image: Image = fighter_view.renderer.render_defensive_frame(defensive_fighter, 5, false)
			var neutral_image: Image = fighter_view.renderer.render_frame(defensive_fighter, 5, false)
			if defense_image.get_size() != Vector2i(32, 40) or defense_image.get_data() == neutral_image.get_data():
				failures.append("School %s defensive parry did not render a distinct native 32×40 pixel pose." % school_id)
			var image_signature := hash(defense_image.get_data())
			if defensive_image_signatures.has(image_signature):
				failures.append("Schools %s and %s render an identical defensive contact pose." % [str(defensive_image_signatures[image_signature]), school_id])
			defensive_image_signatures[image_signature] = school_id
			var defensive_texture_index := int(fighter_view.defensive_texture_indices.get(3, -1))
			if defensive_texture_index < 68 or defensive_texture_index >= fighter_view.textures.size():
				failures.append("School %s did not preload its defensive pose texture after the existing atlas textures." % school_id)
			elif fighter_view.sprite.texture != fighter_view.textures[defensive_texture_index]:
				failures.append("School %s parry phase did not select its authored defensive texture." % school_id)
			fighter_view._process(0.205)
			if fighter_view.frame_cursor < 5:
				failures.append("School %s did not display all six parry stages inside the 0.22s phase window." % school_id)
			var school_recovery_profile: Dictionary = database.sprites.get("templates", {}).get("schoolRecoveryProfiles", {}).get(school_id, {})
			var school_recovery_frames: Array = school_recovery_profile.get("frames", [])
			if school_recovery_frames.size() != 6 or str(school_recovery_profile.get("style", "")).is_empty():
				failures.append("School %s has no complete six-stage return-to-guard profile." % school_id)
			var school_recovery_signature := JSON.stringify(school_recovery_frames)
			if school_recovery_profile_signatures.has(school_recovery_signature):
				failures.append("Schools %s and %s share the same authored recovery profile." % [str(school_recovery_profile_signatures[school_recovery_signature]), school_id])
			school_recovery_profile_signatures[school_recovery_signature] = school_id
			var recovery_image: Image = fighter_view.renderer.render_weapon_recovery_frame(defensive_fighter, 15, false)
			var neutral_recovery_image: Image = fighter_view.renderer.render_frame(defensive_fighter, 15, false)
			if recovery_image.get_size() != Vector2i(32, 40) or recovery_image.get_data() == neutral_recovery_image.get_data():
				failures.append("School %s return-to-guard did not alter its native 32×40 pose." % school_id)
			else:
				school_recovery_rendered_count += 1
			fighter_view.set_combat_pose("recover")
			if fighter_view.animation_frames != [12, 13, 14, 15, 16, 17]:
				failures.append("School %s recovery changed the original six source frame IDs." % school_id)
			var recovery_texture_index := int(fighter_view.weapon_recovery_texture_indices.get(12, -1))
			if recovery_texture_index < 74 or recovery_texture_index >= fighter_view.textures.size():
				failures.append("School %s did not preload the six school/weapon recovery textures after P242." % school_id)
			elif fighter_view.sprite.texture != fighter_view.textures[recovery_texture_index]:
				failures.append("School %s recovery phase did not select its authored texture." % school_id)
			if float(fighter_view.frames_per_second) * fighter_view._phase_rate_multiplier() < 25.5:
				failures.append("School %s recovery cadence cannot fit six poses in the 0.24s phase window." % school_id)
			fighter_view._process(0.205)
			if fighter_view.frame_cursor < 5:
				failures.append("School %s did not reach its final recovery pose within the timed phase." % school_id)
		if defensive_profile_signatures.size() != 16 or defensive_image_signatures.size() != 16:
			failures.append("The native renderer did not preserve sixteen distinct school-specific defensive identities.")
		if school_recovery_profile_signatures.size() != 16 or school_recovery_rendered_count != 16:
			failures.append("The native renderer did not preserve sixteen distinct school-specific recovery identities.")

		var weapon_pose_cases: Dictionary = {
			"blade": {"weapon": "gladius", "school": "murmillo"},
			"thrust": {"weapon": "hasta", "school": "hoplomachus"},
			"heavy": {"weapon": "northernAxe", "school": "norse_raider"},
			"rapid": {"weapon": "twinBlades", "school": "dimachaerus"},
			"punch": {"weapon": "leatherCestus", "school": "pugilist"},
			"ranged": {"weapon": "recurvedBow", "school": "sagittarius"},
			"scissor": {"weapon": "scissorBlade", "school": "scissor"},
			"control": {"weapon": "weightedSling", "school": "laquearius"}
		}
		var weapon_defense_profile_signatures: Dictionary = {}
		var weapon_recovery_profile_signatures: Dictionary = {}
		var weapon_defense_rendered_count := 0
		var weapon_recovery_rendered_count := 0
		for family_id in weapon_pose_cases.keys():
			var weapon_case: Dictionary = weapon_pose_cases[family_id]
			var weapon_actor: Dictionary = {
				"id": "weapon-defense-" + str(family_id),
				"classId": str(weapon_case.get("school", "murmillo")),
				"gear": {"weapon": str(weapon_case.get("weapon", "gladius"))},
				"hp": 40,
				"maxHp": 40
			}
			fighter_view.configure(weapon_actor, database.sprites, false, false, 1.0)
			var actual_weapon_profile: String = str(fighter_view.renderer.weapon_attack_profile_id(weapon_actor))
			if actual_weapon_profile != str(family_id):
				failures.append("Weapon %s resolved the wrong defensive family %s." % [str(family_id), actual_weapon_profile])
			var weapon_defense_profile: Dictionary = database.sprites.get("templates", {}).get("weaponDefenseProfiles", {}).get(str(family_id), {})
			var weapon_defense_frames: Array = weapon_defense_profile.get("frames", [])
			if weapon_defense_frames.size() != 6 or str(weapon_defense_profile.get("style", "")).is_empty():
				failures.append("Weapon family %s has no complete six-stage parry accent." % str(family_id))
			var weapon_defense_signature := JSON.stringify(weapon_defense_frames)
			if weapon_defense_profile_signatures.has(weapon_defense_signature):
				failures.append("Weapon families %s and %s share a defensive offset profile." % [str(weapon_defense_profile_signatures[weapon_defense_signature]), str(family_id)])
			weapon_defense_profile_signatures[weapon_defense_signature] = family_id
			var defense_image: Image = fighter_view.renderer.render_defensive_frame(weapon_actor, 5, false)
			var neutral_defense_image: Image = fighter_view.renderer.render_frame(weapon_actor, 5, false)
			if defense_image.get_data() == neutral_defense_image.get_data():
				failures.append("Weapon family %s did not change its rendered parry pose." % str(family_id))
			else:
				weapon_defense_rendered_count += 1
			var weapon_recovery_profile: Dictionary = database.sprites.get("templates", {}).get("weaponRecoveryProfiles", {}).get(str(family_id), {})
			var weapon_recovery_frames: Array = weapon_recovery_profile.get("frames", [])
			if weapon_recovery_frames.size() != 6 or str(weapon_recovery_profile.get("style", "")).is_empty():
				failures.append("Weapon family %s has no complete six-stage recovery accent." % str(family_id))
			var weapon_recovery_signature := JSON.stringify(weapon_recovery_frames)
			if weapon_recovery_profile_signatures.has(weapon_recovery_signature):
				failures.append("Weapon families %s and %s share a recovery offset profile." % [str(weapon_recovery_profile_signatures[weapon_recovery_signature]), str(family_id)])
			weapon_recovery_profile_signatures[weapon_recovery_signature] = family_id
			var weapon_recovery_image: Image = fighter_view.renderer.render_weapon_recovery_frame(weapon_actor, 15, false)
			var neutral_weapon_recovery_image: Image = fighter_view.renderer.render_frame(weapon_actor, 15, false)
			if weapon_recovery_image.get_data() == neutral_weapon_recovery_image.get_data():
				failures.append("Weapon family %s did not change its rendered return-to-guard pose." % str(family_id))
			else:
				weapon_recovery_rendered_count += 1
			fighter_view.set_combat_pose("parry")
			fighter_view._process(0.205)
			if fighter_view.frame_cursor < 5:
				failures.append("Weapon %s did not display six parry frames within the 0.22s phase window." % str(family_id))
			fighter_view.set_combat_pose("recover")
			if fighter_view.animation_frames != [12, 13, 14, 15, 16, 17]:
				failures.append("Weapon %s changed the canonical six-frame recovery sequence." % str(family_id))
			var weapon_recovery_texture_index := int(fighter_view.weapon_recovery_texture_indices.get(12, -1))
			if weapon_recovery_texture_index < 74 or weapon_recovery_texture_index >= fighter_view.textures.size():
				failures.append("Weapon %s recovery texture was not cached after the existing parry atlas." % str(family_id))
			elif fighter_view.sprite.texture != fighter_view.textures[weapon_recovery_texture_index]:
				failures.append("Weapon %s recovery phase did not select its own cached texture." % str(family_id))
			fighter_view._process(0.205)
			if fighter_view.frame_cursor < 5:
				failures.append("Weapon %s did not reach its final recovery pose within the timed phase." % str(family_id))
		if weapon_defense_profile_signatures.size() != 8 or weapon_recovery_profile_signatures.size() != 8 or weapon_defense_rendered_count != 8 or weapon_recovery_rendered_count != 8:
			failures.append("The native renderer did not preserve eight unique weapon-family parry/recovery identities.")
		fighter_view.configure(lean_physique, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("guard")
		fighter_view.set_combat_pose("fallen")
		if fighter_view.animation_frames != [43, 44, 45] or fighter_view.animation_loops:
			failures.append("Native knockdown did not select its dedicated finite falling sequence.")
		if not fighter_view.sprite.centered or not is_equal_approx(absf(float(fighter_view.sprite.rotation)), PI * 0.5):
			failures.append("Native fallen fighters did not transition into a horizontal knockdown pose.")
		fighter_view.set_facing(-1)
		if not is_equal_approx(float(fighter_view.sprite.rotation), PI * 0.5):
			failures.append("Native knockdown orientation did not respect fighter facing.")
		fighter_view.set_combat_pose("guard")
		if fighter_view.sprite.centered or not is_zero_approx(float(fighter_view.sprite.rotation)):
			failures.append("A recovered fighter did not return to an upright sprite transform.")
		fighter_view.configure(lean_physique, database.sprites, false, false, 1.0)
		if fighter_view.pose_offset != Vector2.ZERO or fighter_view.sprite.position != Vector2.ZERO:
			failures.append("Reconfigured fighters inherited stale lunge or recoil offsets from a prior bout.")
		var neutral_lunge := 1.8
		var spear_fighter: Dictionary = lean_physique.duplicate(true)
		var spear_gear: Dictionary = spear_fighter.get("gear", {}).duplicate(true)
		spear_gear["weapon"] = "hasta"
		spear_fighter["gear"] = spear_gear
		fighter_view.configure(spear_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var spear_lunge := float(fighter_view.pose_offset_target.x)
		var spear_rate := float(fighter_view._phase_rate_multiplier())
		if fighter_view.animation_frames != [6, 7, 8, 10, 11, 12, 13]:
			failures.append("Spear attacks did not use the extended thrust-and-follow-through track.")
		fighter_view.set_combat_pose("riposte")
		if fighter_view.animation_frames != [8, 10, 12, 13, 15]:
			failures.append("Spear ripostes did not use the thrust recovery track.")

		var unarmed_fighter: Dictionary = lean_physique.duplicate(true)
		var unarmed_gear: Dictionary = unarmed_fighter.get("gear", {}).duplicate(true)
		unarmed_gear["weapon"] = "leatherCestus"
		unarmed_fighter["gear"] = unarmed_gear
		fighter_view.configure(unarmed_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var unarmed_rate := float(fighter_view._phase_rate_multiplier())
		if fighter_view.animation_frames != [7, 8, 10, 11, 13, 14] or unarmed_rate < 1.1:
			failures.append("Cestus strikes did not use their fast six-pose punch sequence.")
		fighter_view.set_combat_pose("riposte")
		if fighter_view.animation_frames != [7, 8, 10, 11, 13, 15]:
			failures.append("Cestus ripostes did not use their fast return-punch sequence.")
		var bow_fighter: Dictionary = lean_physique.duplicate(true)
		var bow_gear: Dictionary = bow_fighter.get("gear", {}).duplicate(true)
		bow_gear["weapon"] = "recurvedBow"
		bow_fighter["gear"] = bow_gear
		fighter_view.configure(bow_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var bow_lunge := float(fighter_view.pose_offset_target.x)
		var bow_rate := float(fighter_view._phase_rate_multiplier())
		if fighter_view.animation_frames != [6, 7, 8, 12, 13]:
			failures.append("Ranged attacks did not use their separate draw-and-release track.")
		fighter_view.set_combat_pose("riposte")
		if fighter_view.animation_frames != [6, 7, 8, 12, 14, 15]:
			failures.append("Ranged ripostes did not use their draw, release and recovery track.")
		var twin_fighter: Dictionary = lean_physique.duplicate(true)
		var twin_gear: Dictionary = twin_fighter.get("gear", {}).duplicate(true)
		twin_gear["weapon"] = "twinBlades"
		twin_fighter["gear"] = twin_gear
		fighter_view.configure(twin_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var twin_rate := float(fighter_view._phase_rate_multiplier())
		if fighter_view.animation_frames != [7, 8, 10, 11, 13, 14]:
			failures.append("Dual-blade attacks did not use the compact rapid-cut track.")
		fighter_view.set_combat_pose("riposte")
		if fighter_view.animation_frames != [7, 8, 10, 11, 13, 15]:
			failures.append("Dual-blade ripostes did not use the compact return-cut track.")
		var axe_fighter: Dictionary = lean_physique.duplicate(true)
		var axe_gear: Dictionary = axe_fighter.get("gear", {}).duplicate(true)
		axe_gear["weapon"] = "northernAxe"
		axe_fighter["gear"] = axe_gear
		fighter_view.configure(axe_fighter, database.sprites, false, false, 1.0)
		fighter_view.set_combat_pose("attack")
		var axe_rate := float(fighter_view._phase_rate_multiplier())
		if fighter_view.animation_frames != [6, 7, 8, 9, 10, 11, 12, 13]:
			failures.append("Heavy axe attacks did not use a slower committed swing track.")
		fighter_view.set_combat_pose("riposte")
		if fighter_view.animation_frames != [6, 8, 9, 10, 12, 15, 16]:
			failures.append("Heavy axe ripostes did not use the committed recovery track.")
		if spear_lunge <= neutral_lunge or bow_lunge >= neutral_lunge:
			failures.append("Native weapon handling did not distinguish spear thrust and ranged attack lunge distances.")
		if twin_rate <= spear_rate or axe_rate >= spear_rate or bow_rate >= spear_rate:
			failures.append("Weapon attack cadence did not distinguish rapid dual blades, heavy axes and ranged draws.")
		fighter_view.queue_free()

	var calendar_store = STORE_SCRIPT.new()
	root.add_child(calendar_store)
	calendar_store.state = calendar_store.create_new_campaign(database)
	calendar_store.advance_week(database)
	if int(calendar_store.state.get("week", 0)) != 2 or int(calendar_store.state.get("day", 0)) != 8:
		failures.append("The native weekly calendar did not advance exactly seven days.")
	if str(calendar_store.state.get("season", "")) != "spring":
		failures.append("The season calculation is wrong for the second campaign week.")
	if not database.world.get("weather", {}).has(str(calendar_store.state.get("weather", ""))):
		failures.append("The deterministic weekly weather id is missing from the weather catalogue.")
	if int(calendar_store.state.get("food", 0)) != 48:
		failures.append("Weekly food consumption did not apply the base grain requirements.")
	if int(calendar_store.state.get("roster", [])[0].get("xp", 0)) <= 0:
		failures.append("Weekly training did not award fighter experience.")
	calendar_store.state["weather"] = "clear"
	calendar_store.state["season"] = "summer"
	var arid_weather: Dictionary = calendar_store.resolve_arena_weather(database, "carthage")
	if str(arid_weather.get("id", "")) != "heat":
		failures.append("Arid summer arenas did not convert clear weather into heat.")
	var mud: Dictionary = database.world.get("weather", {}).get("mud", {})
	var heavy_modifiers: Dictionary = calendar_store.combat_weather_modifiers({"classId": "murmillo"}, mud)
	var light_modifiers: Dictionary = calendar_store.combat_weather_modifiers({"classId": "retiarius"}, mud)
	if not is_equal_approx(float(heavy_modifiers.get("slip", 0.0)), 0.03):
		failures.append("Mud did not apply the correct heavy-school slip probability.")
	if not is_equal_approx(float(light_modifiers.get("slip", 0.0)), 0.09):
		failures.append("Mud did not apply the correct light-school slip probability.")

	var rival_script = load("res://scripts/rival_simulation.gd")
	var rival_system_a = rival_script.new()
	var rival_system_b = rival_script.new()
	var rival_base: Dictionary = database.rivals.duplicate(true)
	if rival_base.get("houses", []).size() != 4:
		failures.append("The original four rival-house profiles were not loaded.")
	var rivals_a: Dictionary = rival_system_a.advance_week(rival_base, database.rivals, 2, 1, 100).get("state", {})
	var rivals_b: Dictionary = rival_system_b.advance_week(rival_base, database.rivals, 2, 1, 100).get("state", {})
	if JSON.stringify(rivals_a) != JSON.stringify(rivals_b):
		failures.append("Rival-house week simulation is not deterministic.")
	if str(rivals_a.get("lastSimulatedWeekKey", "")) != "1-2":
		failures.append("Rival-house simulation did not record its campaign week.")
	var duplicate_rival_tick: Dictionary = rival_system_a.advance_week(rivals_a, database.rivals, 2, 1, 100)
	if bool(duplicate_rival_tick.get("advanced", true)):
		failures.append("Rival houses advanced twice for the same campaign week.")
	for house in rivals_a.get("houses", []):
		if int(house.get("denarii", 0)) < 0 or house.get("roster", []).size() > 7:
			failures.append("A rival house exceeded its financial or roster bounds.")
			break
	var rival_crucible_result: Dictionary = rival_system_a.apply_free_for_all_result(rival_base, {
		"freeForAll": true,
		"winnerFactionId": "iron_ring",
		"allActors": [
			{"id": "ffa-loser", "factionId": "ashen_gate", "sourceFighterId": "ashen_gate-fighter-1", "hp": 0, "maxHp": 60},
			{"id": "ffa-winner", "factionId": "iron_ring", "sourceFighterId": "iron_ring-fighter-1", "hp": 27, "maxHp": 65},
			{"id": "ffa-player", "factionId": "ludus", "hp": 15, "maxHp": 40}
		]
	})
	if not bool(rival_crucible_result.get("ok", false)):
		failures.append("Rival houses rejected a completed Grand Crucible result.")
	else:
		var crucible_houses: Array = rival_crucible_result.get("state", {}).get("houses", [])
		var ashen_house: Dictionary = {}
		var iron_house: Dictionary = {}
		for house in crucible_houses:
			if str(house.get("id", "")) == "ashen_gate":
				ashen_house = house
			elif str(house.get("id", "")) == "iron_ring":
				iron_house = house
		var ashen_fighter: Dictionary = ashen_house.get("roster", [])[0]
		var iron_fighter: Dictionary = iron_house.get("roster", [])[0]
		if int(ashen_house.get("losses", 0)) != 1 or int(ashen_fighter.get("hp", -1)) != 0 or int(ashen_fighter.get("injuredWeeks", 0)) < 2:
			failures.append("A defeated rival house did not persist its loss and gladiator injury.")
		if int(iron_house.get("wins", 0)) != 1 or int(iron_fighter.get("hp", -1)) != 27 or int(iron_fighter.get("wins", 0)) != 1:
			failures.append("The winning rival house did not persist its reward and surviving gladiator progress.")

	var store = STORE_SCRIPT.new()
	root.add_child(store)
	store.save_path = "user://godot_native_test_save.json"
	store.backup_path = "user://godot_native_test_backup.json"
	store.legacy_backup_path = "user://godot_native_legacy_backup.json"
	store.configure_equipment_catalog(database.catalog.get("equipment", {}))
	store.state = store.create_new_campaign(database)
	var legacy := {
		"day": 365,
		"denarii": 920,
		"renown": 87,
		"fighters": [{"id": "legacy-1", "name": "Old Champion", "classId": "murmillo", "hp": 27, "maxHp": 40, "gear": {"head": "leatherCap", "chest": "lorica", "shoulders": "paddedMantle", "waist": "pteruges", "legs": "leatherGreaves", "shield": "scutum", "weapon": "crossbow", "offhandWeapon": "twinDagger", "weaponLevel": 2, "armorLevel": 1}}],
		"legacy": {"family": [{"id": "adoptive-tie-1"}], "honors": [{"id": "laurel-1"}], "hall": {"built": true, "monuments": [{"id": "memorial-1"}]}},
		"unportedHouseholdRecords": {"branch": "kept", "entries": [1, 2, 3]}
	}
	if not store.import_legacy_save(JSON.stringify(legacy)):
		failures.append("Legacy import failed: %s" % store.last_error)
	else:
		var payload: Dictionary = store.state.get("legacyImport", {}).get("payload", {})
		if payload.get("unportedHouseholdRecords", {}).get("branch") != "kept":
			failures.append("Legacy importer discarded unknown fields.")
		if store.state.get("roster", []).size() != 1:
			failures.append("Legacy fighters were not mapped into the native roster.")
		var imported_gear: Dictionary = store.state.get("roster", [])[0].get("gear", {})
		for invalid_slot in ["head", "shoulders", "legs", "weapon", "offhandWeapon"]:
			if imported_gear.has(invalid_slot):
				failures.append("Legacy import kept incompatible %s equipment." % invalid_slot)
		for valid_slot in ["chest", "waist", "shield"]:
			if not imported_gear.has(valid_slot):
				failures.append("Legacy import discarded compatible %s equipment." % valid_slot)
		if str(imported_gear.get("weapon", "")) == "crossbow" or str(imported_gear.get("offhandWeapon", "")) == "twinDagger":
			failures.append("Legacy import retained an incompatible weapon or sidearm.")
		if int(imported_gear.get("weaponLevel", -1)) != 2 or int(imported_gear.get("armorLevel", -1)) != 1:
			failures.append("Legacy import did not preserve non-item equipment metadata.")
		if int(store.state.get("week", 0)) != 1 or int(store.state.get("year", 0)) != 2:
			failures.append("Legacy day-to-week calendar mapping is incorrect.")
		if store.state.get("legacy", {}).get("hall", {}).get("monuments", []).size() != 1:
			failures.append("Legacy Hall of Champions records were not retained.")
		if not FileAccess.file_exists(store.legacy_backup_path):
			failures.append("Original legacy JSON backup was not created.")
		if not store.load_campaign():
			failures.append("Native save did not reload: %s" % store.last_error)
		elif store.state.get("legacyImport", {}).get("payload", {}).get("unportedHouseholdRecords", {}).get("branch") != "kept":
			failures.append("Native round-trip lost the preserved legacy payload.")

	var combat_progress: Dictionary = store.apply_fighter_combat_progress("legacy-1", {
		"hp": 21,
		"combatMemory": {"thraex|melee": {"samples": 7, "lastMove": "strike", "streak": 4, "readAnnounced": true}},
		"tacticalExperience": 13
	})
	if not bool(combat_progress.get("ok", false)):
		failures.append("Campaign store rejected learned combat progress for a persistent fighter.")
	if not store.save_campaign() or not store.load_campaign():
		failures.append("Combat learning progress did not survive a campaign save/load round trip.")
	else:
		var restored_fighter: Dictionary = store.state.get("roster", [])[0]
		var restored_memory: Dictionary = restored_fighter.get("combatMemory", {})
		var restored_pattern: Dictionary = restored_memory.get("thraex|melee", {})
		if int(restored_fighter.get("tacticalExperience", 0)) != 13 or int(restored_fighter.get("hp", 0)) != 21:
			failures.append("Campaign save did not preserve combat health and tactical experience.")
		if int(restored_pattern.get("samples", 0)) != 7 or int(restored_pattern.get("streak", 0)) != 4:
			failures.append("Campaign save did not preserve the gladiator's learned opponent pattern.")

	var economy_store = STORE_SCRIPT.new()
	root.add_child(economy_store)
	economy_store.state = economy_store.create_new_campaign(database)
	var upgrade_purchase: Dictionary = economy_store.purchase_upgrade("medicus", database.catalog)
	if not bool(upgrade_purchase.get("ok", false)) or int(economy_store.state.get("upgrades", {}).get("medicus", 0)) != 1:
		failures.append("Native Medicus facility upgrade could not be purchased.")
	var grain_purchase: Dictionary = economy_store.purchase_market_item("grain", database.catalog)
	if not bool(grain_purchase.get("ok", false)) or int(economy_store.state.get("food", 0)) != 100:
		failures.append("Native market grain purchase did not add provisions.")
	var salve_purchase: Dictionary = economy_store.purchase_market_item("salve", database.catalog)
	if not bool(salve_purchase.get("ok", false)) or int(economy_store.state.get("inventory", {}).get("salves", 0)) != 1:
		failures.append("Native market salve purchase did not add a consumable.")
	var roster_for_shop: Array = economy_store.state.get("roster", [])
	roster_for_shop[0]["hp"] = 1
	economy_store.state["roster"] = roster_for_shop
	var salve_use: Dictionary = economy_store.use_consumable("salves", "glad-varro")
	if not bool(salve_use.get("ok", false)) or int(economy_store.state.get("roster", [])[0].get("hp", 0)) < 19:
		failures.append("Native salve did not restore fighter health.")
	var equipment_purchase: Dictionary = economy_store.purchase_equipment("gladius", "glad-varro", database)
	if not bool(equipment_purchase.get("ok", false)) or str(economy_store.state.get("roster", [])[0].get("gear", {}).get("weapon", "")) != "gladius":
		failures.append("Compatible native equipment could not be purchased and equipped.")
	var manual_purchase: Dictionary = economy_store.purchase_market_item("manual", database.catalog)
	if not bool(manual_purchase.get("ok", false)):
		failures.append("Native Doctore tablet could not be purchased.")
	var manual_use: Dictionary = economy_store.use_consumable("manuals", "glad-varro")
	if not bool(manual_use.get("ok", false)) or int(economy_store.state.get("roster", [])[0].get("xp", 0)) < 30:
		failures.append("Training tablet did not award fighter experience.")
	if int(economy_store.state.get("inventory", {}).get("manuals", 0)) != 0:
		failures.append("Used training tablet was not consumed.")
	var incompatible_purchase: Dictionary = economy_store.purchase_equipment("trident", "glad-varro", database)
	if bool(incompatible_purchase.get("ok", false)) or str(incompatible_purchase.get("reason", "")) != "incompatible":
		failures.append("Native equipment shop allowed an incompatible weapon.")
	var unfunded_store = STORE_SCRIPT.new()
	root.add_child(unfunded_store)
	unfunded_store.state = unfunded_store.create_new_campaign(database)
	unfunded_store.state["denarii"] = 0
	var unfunded_upgrade: Dictionary = unfunded_store.purchase_upgrade("medicus", database.catalog)
	if bool(unfunded_upgrade.get("ok", false)):
		failures.append("Native facility shop accepted an unaffordable upgrade.")

	var death_store = STORE_SCRIPT.new()
	root.add_child(death_store)
	death_store.save_path = "user://godot_arena_death_test.json"
	death_store.backup_path = "user://godot_arena_death_test.backup.json"
	death_store.state = death_store.create_new_campaign(database)
	death_store.state["morale"] = 65
	death_store.state["renown"] = 20
	var death_bond: Dictionary = death_store.apply_bond_event("glad-varro", "glad-dama", "shared_victory")
	if not bool(death_bond.get("ok", false)):
		failures.append("Could not establish the relationship fixture for arena-death testing.")
	var death_result: Dictionary = death_store.apply_fighter_combat_progress("glad-varro", {"hp": 0, "tacticalExperience": 7})
	var death_roster: Array = death_store.state.get("roster", [])
	var fallen_fighter: Dictionary = death_roster[0]
	if not bool(death_result.get("ok", false)) or not bool(death_result.get("newlyFallen", false)) or not bool(fallen_fighter.get("fallen", false)):
		failures.append("A native arena fighter reduced to zero HP was not persistently marked fallen.")
	if int(death_store.state.get("morale", 0)) != 47 or int(death_store.state.get("renown", 0)) != 15:
		failures.append("Arena death did not apply its one-time house morale and renown consequences.")
	var fallen_history: Array = fallen_fighter.get("careerHistory", [])
	var has_fallen_entry := false
	for career_event in fallen_history:
		if career_event is Dictionary and str(career_event.get("type", "")) == "fallen":
			has_fallen_entry = true
	if not has_fallen_entry:
		failures.append("Arena death was not added to the gladiator's permanent career history.")
	var partner_bonds: Array = death_roster[1].get("bonds", [])
	var partner_remembers_death := false
	for bond_value in partner_bonds:
		if bond_value is Dictionary and str(bond_value.get("partnerId", "")) == "glad-varro":
			for bond_event in bond_value.get("history", []):
				if bond_event is Dictionary and str(bond_event.get("type", "")) == "partner_death":
					partner_remembers_death = true
	if not partner_remembers_death:
		failures.append("The fallen fighter's bonded companion did not record the partner-death event.")
	var repeated_death: Dictionary = death_store.apply_fighter_combat_progress("glad-varro", {"hp": 0, "tacticalExperience": 7})
	if bool(repeated_death.get("newlyFallen", false)) or int(death_store.state.get("morale", 0)) != 47 or int(death_store.state.get("renown", 0)) != 15:
		failures.append("Repeated combat settlement duplicated arena-death consequences.")
	if not death_store.save_campaign() or not death_store.load_campaign():
		failures.append("Arena death and memorial consequences did not survive save/load.")
	elif not bool(death_store.state.get("roster", [])[0].get("fallen", false)):
		failures.append("Campaign reload lost the fighter's fallen status.")

	var legacy_store = STORE_SCRIPT.new()
	root.add_child(legacy_store)
	legacy_store.state = legacy_store.create_new_campaign(database)
	legacy_store.state["denarii"] = 1200
	legacy_store.state["renown"] = 100
	var legacy_roster: Array = legacy_store.state.get("roster", [])
	legacy_roster[0]["loyalty"] = 82
	legacy_roster[0]["fear"] = 10
	legacy_roster[1]["freed"] = true
	legacy_roster[1]["loyalty"] = 90
	legacy_roster[1]["fear"] = 0
	legacy_roster[2]["record"] = "3–1"
	legacy_roster[2]["fallen"] = false
	legacy_store.state["roster"] = legacy_roster
	var household_adoption: Dictionary = legacy_store.offer_adoption("glad-varro")
	if not bool(household_adoption.get("ok", false)) or str(household_adoption.get("relation", "")) != "household":
		failures.append("Trusted active fighter could not accept a household adoption.")
	var duplicate_adoption: Dictionary = legacy_store.offer_adoption("glad-varro")
	if bool(duplicate_adoption.get("ok", false)):
		failures.append("A fighter was allowed to enter a duplicate family tie.")
	var formal_adoption: Dictionary = legacy_store.offer_adoption("glad-dama")
	if not bool(formal_adoption.get("ok", false)) or str(formal_adoption.get("relation", "")) != "formal":
		failures.append("Freed fighter was not offered formal adoption.")
	var low_trust: Dictionary = legacy_store.offer_adoption("glad-cassian")
	if bool(low_trust.get("ok", false)) or str(low_trust.get("reason", "")) != "trust":
		failures.append("Adoption ignored the loyalty-versus-fear trust threshold.")
	var champion_reward: Dictionary = legacy_store.grant_champion_reward("glad-cassian", "purse")
	if not bool(champion_reward.get("ok", false)) or int(legacy_store.state.get("roster", [])[2].get("personalSavings", 0)) != 25:
		failures.append("Proven fallen champion was not granted the correct purse eligibility.")
	var laurel_reward: Dictionary = legacy_store.grant_champion_reward("glad-cassian", "laurel")
	if not bool(laurel_reward.get("ok", false)) or str(legacy_store.state.get("roster", [])[2].get("honorTitle", "")) != "Laureate":
		failures.append("Champion laurel title was not recorded.")
	var duplicate_reward: Dictionary = legacy_store.grant_champion_reward("glad-cassian", "laurel")
	if bool(duplicate_reward.get("ok", false)):
		failures.append("Champion laurel reward was granted more than once.")
	legacy_roster = legacy_store.state.get("roster", [])
	legacy_roster[2]["fallen"] = true
	legacy_store.state["roster"] = legacy_roster
	var hall_result: Dictionary = legacy_store.build_champion_hall()
	if not bool(hall_result.get("ok", false)) or not bool(legacy_store.state.get("legacy", {}).get("hall", {}).get("built", false)):
		failures.append("The Hall of Champions did not build at its renown and denarii threshold.")
	var memorial_result: Dictionary = legacy_store.commission_champion_monument("glad-cassian", "statue")
	if not bool(memorial_result.get("ok", false)) or legacy_store.state.get("legacy", {}).get("hall", {}).get("monuments", []).size() != 1:
		failures.append("A fallen proven champion could not receive a persistent statue.")
	var duplicate_memorial: Dictionary = legacy_store.commission_champion_monument("glad-cassian", "plaque")
	if bool(duplicate_memorial.get("ok", false)):
		failures.append("A second monument was allowed for the same champion.")
	var career_result: Dictionary = legacy_store.record_fighter_result("glad-varro", true)
	if not bool(career_result.get("ok", false)) or str(legacy_store.state.get("roster", [])[0].get("record", "")) != "1–0":
		failures.append("Native arena result was not recorded in the fighter career.")

	var recovery_store = STORE_SCRIPT.new()
	root.add_child(recovery_store)
	recovery_store.save_path = "user://godot_corrupt_campaign_test.json"
	recovery_store.backup_path = "user://godot_corrupt_campaign_test.backup.json"
	recovery_store.legacy_backup_path = "user://godot_corrupt_legacy_test.json"
	recovery_store.corrupt_backup_path = "user://godot_corrupt_campaign_test.recovery.json"
	var damaged_payload := "{ this is not valid JSON and must stay untouched"
	var damaged_file := FileAccess.open(recovery_store.save_path, FileAccess.WRITE)
	if damaged_file == null:
		failures.append("Could not create corrupt-save recovery fixture.")
	else:
		damaged_file.store_string(damaged_payload)
		damaged_file.flush()
	recovery_store.initialize(database)
	if not recovery_store.recovery_blocked:
		failures.append("Corrupt save did not enter recovery-blocked mode.")
	if recovery_store.save_campaign():
		failures.append("Corrupt save was overwritten without explicit recovery.")
	var preserved_file := FileAccess.open(recovery_store.save_path, FileAccess.READ)
	if preserved_file == null or preserved_file.get_as_text() != damaged_payload:
		failures.append("Unreadable campaign bytes were not left untouched.")
	if not recovery_store.start_fresh_campaign(database):
		failures.append("Explicit fresh campaign recovery failed: %s" % recovery_store.last_error)
	if not FileAccess.file_exists(recovery_store.corrupt_backup_path):
		failures.append("Damaged campaign recovery backup was not created.")
	else:
		var recovery_copy := FileAccess.open(recovery_store.corrupt_backup_path, FileAccess.READ)
		if recovery_copy.get_as_text() != damaged_payload:
			failures.append("Corrupt campaign backup does not match original bytes.")
	if recovery_store.recovery_blocked:
		failures.append("Explicit recovery did not unlock native saving.")

	var skill_system_script = load("res://scripts/skill_system.gd")
	var skill_system = skill_system_script.new()
	var skill_test_fighter: Dictionary = database.make_fighter("murmillo", "Skill Test", "skill-test-murmillo", 4)
	var first_node: Dictionary = skill_system.learn_class_skill(skill_test_fighter, database.catalog, "murmillo-iron-wall")
	if not bool(first_node.get("ok", false)):
		failures.append("Murmillo foundation skill could not be learned.")
	if int(skill_test_fighter.get("skillPoints", 0)) != 2:
		failures.append("Learning a class node did not consume one skill point.")
	var foundation_bonuses: Dictionary = skill_system.calculate_bonuses(skill_test_fighter, database.catalog)
	if int(foundation_bonuses.get("defense", 0)) != 1:
		failures.append("Learned class passive did not produce its defense bonus.")
	var second_node: Dictionary = skill_system.learn_class_skill(skill_test_fighter, database.catalog, "murmillo-shield-catch")
	if not bool(second_node.get("ok", false)) or str(skill_test_fighter.get("schoolPath", "")) != "bulwark":
		failures.append("Specialization path was not committed by the first path node.")
	var opposite_path: Dictionary = skill_system.learn_class_skill(skill_test_fighter, database.catalog, "murmillo-shield-bash")
	if bool(opposite_path.get("ok", false)) or str(opposite_path.get("reason", "")) != "path":
		failures.append("A fighter was allowed to purchase both mutually exclusive specialization paths.")
	var prereq_fighter: Dictionary = database.make_fighter("murmillo", "Prerequisite Test", "skill-test-prereq", 6)
	var before_foundation: Dictionary = skill_system.learn_class_skill(prereq_fighter, database.catalog, "murmillo-second-wind")
	if bool(before_foundation.get("ok", false)) or str(before_foundation.get("reason", "")) != "prerequisite":
		failures.append("A class specialization was purchasable without its prerequisite.")
	var level_fighter: Dictionary = database.make_fighter("murmillo", "Level Test", "skill-test-level", 1)
	level_fighter["skillPoints"] = 1
	var too_early: Dictionary = skill_system.learn_class_skill(level_fighter, database.catalog, "murmillo-iron-wall")
	if bool(too_early.get("ok", false)) or str(too_early.get("reason", "")) != "level":
		failures.append("A class foundation node ignored its required fighter level.")

	var fighter_a: Dictionary = database.make_fighter("murmillo", "Test Murmillo", "test-murmillo", 4)
	var fighter_b: Dictionary = database.make_fighter("thraex", "Test Thraex", "test-thraex", 4)
	fighter_a["intelligence"] = 8
	fighter_a["perception"] = 8
	fighter_a["personality"] = {"adaptability": 100}
	fighter_a["combatMemory"] = {"thraex|melee": {"samples": 3, "lastMove": "strike", "streak": 2}}
	var first = COMBAT_SCRIPT.new()
	var second = COMBAT_SCRIPT.new()
	first.start_bout(fighter_a, fighter_b, 773311)
	second.start_bout(fighter_a, fighter_b, 773311)
	var steps := 0
	while first.is_active() and steps < 6000:
		first.step(0.05)
		second.step(0.05)
		steps += 1
	if first.battle.get("outcome", "ongoing") == "ongoing":
		var debug_events: Dictionary = {}
		var debug_recent: Array = []
		var battle_events: Array = first.battle.get("events", [])
		for event in battle_events:
			var event_kind := str(event.get("kind", ""))
			debug_events[event_kind] = int(debug_events.get(event_kind, 0)) + 1
		for event_index in range(maxi(0, battle_events.size() - 8), battle_events.size()):
			var event: Dictionary = battle_events[event_index]
			debug_recent.append({
				"kind": str(event.get("kind", "")),
				"text": str(event.get("text", "")),
				"sourceId": str(event.get("sourceId", "")),
				"targetId": str(event.get("targetId", ""))
			})
		var player_debug: Dictionary = first.battle.get("players", [])[0]
		var enemy_debug: Dictionary = first.battle.get("enemies", [])[0]
		var player_state := {
			"hp": player_debug.get("hp"), "x": player_debug.get("x"), "y": player_debug.get("y"),
			"attacks": player_debug.get("attacks"), "hits": player_debug.get("hits"),
			"phase": player_debug.get("phase"), "phaseTime": player_debug.get("phaseTime"),
			"cooldown": player_debug.get("cooldown"), "stamina": player_debug.get("stamina"),
			"balance": player_debug.get("balance"), "lastMove": player_debug.get("lastMove"),
			"stage2Action": player_debug.get("stage2AttackAction"),
			"stage2ElapsedMs": player_debug.get("stage2AttackElapsedMs"),
			"pendingContact": player_debug.get("stage2PendingContact"),
		}
		var enemy_state := {
			"hp": enemy_debug.get("hp"), "x": enemy_debug.get("x"), "y": enemy_debug.get("y"),
			"attacks": enemy_debug.get("attacks"), "hits": enemy_debug.get("hits"),
			"phase": enemy_debug.get("phase"), "phaseTime": enemy_debug.get("phaseTime"),
			"cooldown": enemy_debug.get("cooldown"), "stamina": enemy_debug.get("stamina"),
			"balance": enemy_debug.get("balance"), "lastMove": enemy_debug.get("lastMove"),
			"stage2Action": enemy_debug.get("stage2AttackAction"),
			"stage2ElapsedMs": enemy_debug.get("stage2AttackElapsedMs"),
			"pendingContact": enemy_debug.get("stage2PendingContact"),
		}
		failures.append("Deterministic bout did not reach an outcome after %d steps / %.2fs. Player=%s Enemy=%s EventKinds=%s Recent=%s" % [
			steps,
			float(first.battle.get("elapsed", 0.0)),
			JSON.stringify(player_state),
			JSON.stringify(enemy_state),
			JSON.stringify(debug_events),
			JSON.stringify(debug_recent)
		])
	if first.battle.get("outcome") != second.battle.get("outcome"):
		failures.append("Same seed did not reproduce the same combat outcome.")
	if first.battle.get("players", [])[0].get("hp", -1) < 0 or first.battle.get("enemies", [])[0].get("hp", -1) < 0:
		failures.append("Combat allowed health to fall below zero.")
	var learning_actor: Dictionary = first.battle.get("players", [])[0]
	var learned_patterns: Dictionary = learning_actor.get("combatMemory", {})
	var thraex_read: Dictionary = learned_patterns.get("thraex|melee", {})
	if int(thraex_read.get("samples", 0)) < 4 or not bool(thraex_read.get("readAnnounced", false)):
		failures.append("A tactically aware gladiator did not recognize a repeated opponent strike pattern.")
	if int(learning_actor.get("tacticalExperience", 0)) <= 0:
		failures.append("Combat observation did not accumulate tactical experience.")
	var enemy_learning_actor: Dictionary = first.battle.get("enemies", [])[0]
	if int(enemy_learning_actor.get("tacticalExperience", 0)) <= 0:
		failures.append("The autonomous opponent did not learn from player combat actions.")

	var animation_timing_sim = COMBAT_SCRIPT.new()
	var timing_duelist: Dictionary = database.make_fighter("murmillo", "Timing Duelist", "native-animation-timing-duelist", 4)
	var timing_target: Dictionary = database.make_fighter("thraex", "Timing Target", "native-animation-timing-target", 4)
	timing_duelist["hp"] = 500
	timing_duelist["maxHp"] = 500
	timing_target["hp"] = 500
	timing_target["maxHp"] = 500
	animation_timing_sim.start_bout(timing_duelist, timing_target, 771204)
	if not animation_timing_sim.is_active():
		failures.append("Native animation timing fixture did not start.")
	else:
		var timing_attacker: Dictionary = animation_timing_sim.battle.get("players", [])[0]
		var timing_defender: Dictionary = animation_timing_sim.battle.get("enemies", [])[0]
		timing_defender["phase"] = "hit"
		var melee_profile: Dictionary = animation_timing_sim._weapon_profile(timing_attacker)
		animation_timing_sim._perform_attack(timing_attacker, timing_defender, melee_profile, 46.0)
		if str(timing_attacker.get("phase", "")) != "attack":
			failures.append("A normal attack incorrectly entered the riposte animation phase.")
		if not is_equal_approx(float(timing_attacker.get("phaseTime", 0.0)), float(melee_profile.get("strikeDuration", 0.0))):
			failures.append("Normal attack animation duration did not match its weapon profile.")
		var event_payload_sim = COMBAT_SCRIPT.new()
		event_payload_sim.battle = {"events": [], "eventSequence": 0, "elapsed": 1.25}
		event_payload_sim._emit("hit", "Impact metadata fixture.", "impact-source", "impact-target", {
			"damage": 11,
			"maxHp": 40,
			"critical": true,
			"weaponType": "melee",
			"weaponDamage": 5,
			"ranged": false
		})
		var metadata_events: Array = event_payload_sim.battle.get("events", [])
		if metadata_events.size() != 1:
			failures.append("Combat impact metadata fixture did not emit exactly one event.")
		else:
			var metadata_event: Dictionary = metadata_events[0]
			if int(metadata_event.get("damage", 0)) != 11 or int(metadata_event.get("maxHp", 0)) != 40 or not bool(metadata_event.get("critical", false)):
				failures.append("Combat hit events did not retain damage, maximum health and critical metadata.")
			if int(metadata_event.get("weaponDamage", 0)) != 5 or str(metadata_event.get("weaponType", "")) != "melee":
				failures.append("Combat hit events did not retain base weapon force metadata.")
		timing_attacker["weaponType"] = "spear"
		timing_attacker["riposteTime"] = 0.72
		timing_defender["phase"] = "hit"
		var spear_profile: Dictionary = animation_timing_sim._weapon_profile(timing_attacker)
		animation_timing_sim._perform_attack(timing_attacker, timing_defender, spear_profile, 46.0)
		if str(timing_attacker.get("phase", "")) != "riposte":
			failures.append("A parry-earned counterattack did not enter the dedicated riposte animation phase.")
		if not is_equal_approx(float(timing_attacker.get("phaseTime", 0.0)), float(spear_profile.get("riposteDuration", 0.0))):
			failures.append("Spear riposte animation duration did not match its weapon profile.")
		timing_attacker["x"] = 500.0
		timing_defender["x"] = 550.0
		timing_attacker["phaseTime"] = 0.20
		timing_attacker["cooldown"] = 0.80
		animation_timing_sim._advance_actor(timing_attacker, timing_defender, 0.05)
		if str(timing_attacker.get("phase", "")) != "riposte":
			failures.append("The live riposte animation was interrupted before its weapon-specific timing window ended.")
		timing_attacker["phaseTime"] = 0.01
		timing_attacker["cooldown"] = 0.80
		animation_timing_sim._advance_actor(timing_attacker, timing_defender, 0.05)
		if str(timing_attacker.get("phase", "")) != "recover" or float(timing_attacker.get("phaseTime", 0.0)) <= 0.0:
			failures.append("An expired riposte did not transition into a visible recovery phase.")
		timing_attacker["phaseTime"] = 0.15
		timing_attacker["cooldown"] = 0.50
		animation_timing_sim._advance_actor(timing_attacker, timing_defender, 0.05)
		if str(timing_attacker.get("phase", "")) != "recover":
			failures.append("The recovery animation was cut short by the remaining attack cooldown.")
		timing_attacker["manualOrder"] = "retreat"
		timing_attacker["x"] = 720.0
		timing_defender["x"] = 760.0
		animation_timing_sim._advance_actor(timing_attacker, timing_defender, 0.05)
		if str(timing_attacker.get("phase", "")) != "retreat":
			failures.append("A sustained manual retreat did not enter its dedicated backpedal phase.")
	var bow_timing: Dictionary = animation_timing_sim._weapon_profile({"classId": "murmillo", "weaponType": "bow"})
	var crossbow_timing: Dictionary = animation_timing_sim._weapon_profile({"classId": "murmillo", "weaponType": "crossbow"})
	var spear_timing: Dictionary = animation_timing_sim._weapon_profile({"classId": "hoplomachus", "weaponType": "spear"})
	var heavy_timing: Dictionary = animation_timing_sim._weapon_profile({"classId": "norse_raider", "weaponType": "melee"})
	if float(bow_timing.get("strikeDuration", 1.0)) >= float(crossbow_timing.get("strikeDuration", 0.0)):
		failures.append("Bow draw and crossbow mechanism did not use different animation durations.")
	var standard_melee_timing: Dictionary = animation_timing_sim._weapon_profile({"classId": "murmillo", "weaponType": "melee"})
	if float(spear_timing.get("strikeDuration", 0.0)) <= float(standard_melee_timing.get("strikeDuration", 1.0)):
		failures.append("Spear thrust did not receive a longer animation window than a standard melee strike.")
	if float(heavy_timing.get("strikeDuration", 0.0)) <= float(spear_timing.get("strikeDuration", 1.0)):
		failures.append("Heavy weapon wind-up did not receive the longest animation window.")

	var crossbow_user: Dictionary = database.make_fighter("murmillo", "Aulus the Archer", "native-crossbow-user", 4)
	crossbow_user["weaponType"] = "crossbow"
	crossbow_user["hp"] = 500
	crossbow_user["maxHp"] = 500
	var durable_target: Dictionary = database.make_fighter("murmillo", "Durable Target", "native-crossbow-target", 4)
	durable_target["weaponType"] = "melee"
	durable_target["hp"] = 500
	durable_target["maxHp"] = 500
	var ranged_test = COMBAT_SCRIPT.new()
	var ranged_start: Dictionary = ranged_test.start_bout(crossbow_user, durable_target, 42017)
	if not ranged_test.is_active():
		failures.append("Native crossbow bout did not start.")
	else:
		var initial_crossbow: Dictionary = ranged_test.battle.get("players", [])[0]
		if int(initial_crossbow.get("ammoCapacity", 0)) != 4 or int(initial_crossbow.get("ammo", 0)) != 4 or not bool(initial_crossbow.get("loaded", false)):
			failures.append("Crossbow did not initialize with four loaded bolts.")
		var shot_observed := false
		var reload_started := false
		var reload_completed := false
		for ranged_step in range(360):
			ranged_test.step(0.05)
			var live_crossbow: Dictionary = ranged_test.battle.get("players", [])[0]
			if int(live_crossbow.get("ammo", 4)) < 4:
				shot_observed = true
			if str(live_crossbow.get("phase", "")) == "reload":
				reload_started = true
			if bool(live_crossbow.get("loaded", false)) and shot_observed:
				reload_completed = reload_started
			if reload_completed:
				break
		if not shot_observed:
			failures.append("Crossbow did not spend ammunition when firing.")
		if not reload_started:
			failures.append("Crossbow did not enter a visible reload phase after shooting.")
		if not reload_completed:
			failures.append("Crossbow did not finish reloading after its reload interval.")
		var reload_events := 0
		for ranged_event in ranged_test.battle.get("events", []):
			if str(ranged_event.get("kind", "")) == "reload":
				reload_events += 1
		if reload_events <= 0:
			failures.append("Crossbow reload did not emit an actor-addressable combat event.")

	var bow_user: Dictionary = database.make_fighter("murmillo", "Bow User", "native-bow-user", 4)
	bow_user["weaponType"] = "bow"
	bow_user["hp"] = 500
	bow_user["maxHp"] = 500
	var bow_target: Dictionary = database.make_fighter("murmillo", "Bow Target", "native-bow-target", 4)
	bow_target["hp"] = 500
	bow_target["maxHp"] = 500
	var bow_test = COMBAT_SCRIPT.new()
	var bow_start: Dictionary = bow_test.start_bout(bow_user, bow_target, 42018)
	if not bow_test.is_active():
		failures.append("Native bow bout did not start.")
	else:
		var bow_actor: Dictionary = bow_test.battle.get("players", [])[0]
		if int(bow_actor.get("ammoCapacity", 0)) != 6 or int(bow_actor.get("ammo", 0)) != 6:
			failures.append("Bow did not initialize with six arrows.")
		var bow_fired := false
		for bow_step in range(260):
			bow_test.step(0.05)
			bow_actor = bow_test.battle.get("players", [])[0]
			if int(bow_actor.get("ammo", 6)) < 6:
				bow_fired = true
				break
		if not bow_fired:
			failures.append("Bow did not expend an arrow on a ranged attack.")

	var solo_sidearm_sim = COMBAT_SCRIPT.new()
	solo_sidearm_sim.battle = {"events": [], "eventSequence": 0}
	solo_sidearm_sim.rng.seed = 42019
	var solo_sidearm_source: Dictionary = database.make_fighter("sagittarius", "Sextus the Archer", "native-sidearm-user", 4)
	solo_sidearm_source["weaponType"] = "bow"
	solo_sidearm_source["weaponDamage"] = 2
	solo_sidearm_source["sidearmWeaponType"] = "sidearm"
	solo_sidearm_source["sidearmWeaponId"] = "shortSword"
	solo_sidearm_source["sidearmWeaponDamage"] = 1
	var solo_sidearm_actor: Dictionary = solo_sidearm_sim._prepare_actor(solo_sidearm_source, 0, 720.0)
	var solo_sidearm_target_source: Dictionary = database.make_fighter("murmillo", "Close Opponent", "native-sidearm-target", 4)
	solo_sidearm_target_source["hp"] = 500
	solo_sidearm_target_source["maxHp"] = 500
	var solo_sidearm_target: Dictionary = solo_sidearm_sim._prepare_actor(solo_sidearm_target_source, 1, 760.0)
	solo_sidearm_actor["manualOrder"] = "sidearm"
	solo_sidearm_actor["cooldown"] = 0.0
	solo_sidearm_actor["phaseTime"] = 0.0
	solo_sidearm_target["phase"] = "attack"
	var sidearm_ammo_before := int(solo_sidearm_actor.get("ammo", 0))
	solo_sidearm_sim._advance_actor(solo_sidearm_actor, solo_sidearm_target, 0.05)
	if not bool(solo_sidearm_actor.get("usingSidearm", false)) or str(solo_sidearm_actor.get("activeWeaponType", "")) != "sidearm":
		failures.append("Native sidearm command did not activate the equipped sidearm.")
	if int(solo_sidearm_actor.get("ammo", -1)) != sidearm_ammo_before:
		failures.append("Sidearm order fired a ranged projectile instead of preserving the quiver.")
	if int(solo_sidearm_actor.get("attacks", 0)) <= 0:
		failures.append("Native sidearm command did not attack from close range.")

	var exhausted_sidearm_actor: Dictionary = solo_sidearm_sim._prepare_actor(solo_sidearm_source, 0, 720.0)
	exhausted_sidearm_actor["ammo"] = 0
	exhausted_sidearm_actor["manualOrder"] = "autonomous"
	exhausted_sidearm_actor["cooldown"] = 0.0
	exhausted_sidearm_actor["phaseTime"] = 0.0
	var exhausted_target: Dictionary = solo_sidearm_sim._prepare_actor(solo_sidearm_target_source, 1, 760.0)
	exhausted_target["phase"] = "attack"
	solo_sidearm_sim._advance_actor(exhausted_sidearm_actor, exhausted_target, 0.05)
	if not bool(exhausted_sidearm_actor.get("usingSidearm", false)) or str(exhausted_sidearm_actor.get("activeWeaponType", "")) != "sidearm":
		failures.append("Exhausted bow did not switch to its sidearm.")
	if int(exhausted_sidearm_actor.get("ammo", -1)) != 0:
		failures.append("Sidearm fallback did not preserve the remaining ammunition.")

	var no_sidearm_source: Dictionary = solo_sidearm_source.duplicate(true)
	no_sidearm_source["sidearmWeaponType"] = ""
	no_sidearm_source["sidearmWeaponId"] = ""
	no_sidearm_source["sidearmWeaponDamage"] = 0
	var no_sidearm_actor: Dictionary = solo_sidearm_sim._prepare_actor(no_sidearm_source, 0, 720.0)
	no_sidearm_actor["ammo"] = 0
	no_sidearm_actor["cooldown"] = 0.0
	no_sidearm_actor["phaseTime"] = 0.0
	var no_sidearm_target: Dictionary = solo_sidearm_sim._prepare_actor(solo_sidearm_target_source, 1, 760.0)
	no_sidearm_target["phase"] = "attack"
	solo_sidearm_sim._advance_actor(no_sidearm_actor, no_sidearm_target, 0.05)
	if str(no_sidearm_actor.get("activeWeaponType", "")) != "unarmed":
		failures.append("Ranged fallback without a sidearm did not switch to unarmed combat.")

	var solo_order_sim = COMBAT_SCRIPT.new()
	var solo_order_result: Dictionary = solo_order_sim.start_bout(solo_sidearm_source, solo_sidearm_target_source, 42020)
	if bool(solo_order_result.get("ok", false)):
		var solo_sidearm_order: Dictionary = solo_order_sim.set_actor_order("native-sidearm-user", "sidearm", "native-sidearm-target")
		var solo_ranged_order: Dictionary = solo_order_sim.set_actor_order("native-sidearm-user", "ranged", "native-sidearm-target")
		if not bool(solo_sidearm_order.get("ok", false)) or not bool(solo_ranged_order.get("ok", false)):
			failures.append("Solo Arena Command rejected a valid sidearm or ranged mode intention.")

	var melee_with_sidearm: Dictionary = database.make_fighter("murmillo", "Melee with sidearm", "native-melee-sidearm", 4)
	melee_with_sidearm["weaponType"] = "melee"
	melee_with_sidearm["sidearmWeaponType"] = "sidearm"
	melee_with_sidearm["sidearmWeaponId"] = "shortSword"
	melee_with_sidearm["sidearmWeaponDamage"] = 1
	var melee_sidearm_sim = COMBAT_SCRIPT.new()
	var melee_sidearm_result: Dictionary = melee_sidearm_sim.start_bout(melee_with_sidearm, solo_sidearm_target_source, 42022)
	if bool(melee_sidearm_result.get("ok", false)):
		var invalid_sidearm_order: Dictionary = melee_sidearm_sim.set_actor_order("native-melee-sidearm", "sidearm", "native-sidearm-target")
		if bool(invalid_sidearm_order.get("ok", false)) or str(invalid_sidearm_order.get("reason", "")) != "not-a-ranged-fighter":
			failures.append("Melee fighter with an offhand blade accepted the ranged sidearm transition.")

	var crossbow_reload_source: Dictionary = database.make_fighter("ballistarius", "Gaius the Bolt", "native-manual-reload", 4)
	crossbow_reload_source["weaponType"] = "crossbow"
	crossbow_reload_source["weaponDamage"] = 3
	crossbow_reload_source["rangedState"] = {"ammo": 3, "ammoCapacity": 4, "loaded": false}
	var manual_reload_sim = COMBAT_SCRIPT.new()
	var manual_reload_result: Dictionary = manual_reload_sim.start_bout(crossbow_reload_source, solo_sidearm_target_source, 42023)
	if bool(manual_reload_result.get("ok", false)):
		var reload_players: Array = manual_reload_sim.battle.get("players", [])
		var reload_enemies: Array = manual_reload_sim.battle.get("enemies", [])
		var reload_actor: Dictionary = reload_players[0]
		var reload_target: Dictionary = reload_enemies[0]
		reload_actor["x"] = 580.0
		reload_actor["ammo"] = 3
		reload_actor["loaded"] = false
		reload_actor["cooldown"] = 0.0
		reload_actor["phaseTime"] = 0.0
		reload_players[0] = reload_actor
		manual_reload_sim.battle["players"] = reload_players
		var manual_reload_order: Dictionary = manual_reload_sim.set_actor_order("native-manual-reload", "reload", "native-sidearm-target")
		if not bool(manual_reload_order.get("ok", false)):
			failures.append("Solo Arena Command rejected a valid manual crossbow reload.")
		else:
			reload_players = manual_reload_sim.battle.get("players", [])
			reload_enemies = manual_reload_sim.battle.get("enemies", [])
			reload_actor = reload_players[0]
			reload_target = reload_enemies[0]
			manual_reload_sim._advance_actor(reload_actor, reload_target, 0.05)
			if str(reload_actor.get("phase", "")) != "reload" or bool(reload_actor.get("loaded", true)):
				failures.append("Manual crossbow reload command did not begin the loading phase.")
			for reload_step in range(20):
				if bool(reload_actor.get("loaded", false)):
					break
				manual_reload_sim._advance_actor(reload_actor, reload_target, 0.05)
			if not bool(reload_actor.get("loaded", false)) or str(reload_actor.get("manualOrder", "")) != "ranged":
				failures.append("Manual crossbow reload did not return the actor to ranged mode.")

	var sag_signature_source: Dictionary = database.make_fighter("sagittarius", "Sextus Signature", "native-sag-signature", 4)
	sag_signature_source["weaponType"] = "bow"
	sag_signature_source["weaponDamage"] = 2
	sag_signature_source["rangedState"] = {"ammo": 6, "ammoCapacity": 6, "loaded": true}
	var sag_signature_sim = COMBAT_SCRIPT.new()
	sag_signature_sim.rng.seed = 42024
	var sag_signature_target_source: Dictionary = database.make_fighter("murmillo", "Volley Target", "native-signature-target", 4)
	sag_signature_target_source["hp"] = 500
	sag_signature_target_source["maxHp"] = 500
	var sag_signature_start: Dictionary = sag_signature_sim.start_bout(sag_signature_source, sag_signature_target_source, 42024)
	if bool(sag_signature_start.get("ok", false)):
		var sag_players: Array = sag_signature_sim.battle.get("players", [])
		var sag_enemies: Array = sag_signature_sim.battle.get("enemies", [])
		var sag_actor: Dictionary = sag_players[0]
		var sag_target: Dictionary = sag_enemies[0]
		sag_actor["x"] = 480.0
		sag_actor["cooldown"] = 0.0
		sag_actor["phaseTime"] = 0.0
		sag_target["x"] = 650.0
		sag_target["defense"] = 1
		sag_target["reflexes"] = 1
		sag_target["agility"] = 1
		sag_target["phase"] = "attack"
		sag_players[0] = sag_actor
		sag_enemies[0] = sag_target
		sag_signature_sim.battle["players"] = sag_players
		sag_signature_sim.battle["enemies"] = sag_enemies
		var sag_signature_order: Dictionary = sag_signature_sim.set_actor_order("native-sag-signature", "signature", "native-signature-target")
		if not bool(sag_signature_order.get("ok", false)):
			failures.append("Solo Sagittarius was not allowed to issue Piercing Volley.")
		else:
			sag_players = sag_signature_sim.battle.get("players", [])
			sag_enemies = sag_signature_sim.battle.get("enemies", [])
			sag_actor = sag_players[0]
			sag_target = sag_enemies[0]
			sag_signature_sim._advance_actor(sag_actor, sag_target, 0.05)
			if not bool(sag_actor.get("signatureShotUsed", false)) or str(sag_actor.get("lastMove", "")) != "signature-shot":
				failures.append("Sagittarius signature did not use Piercing Volley.")
			if int(sag_actor.get("ammo", -1)) != 5 or str(sag_actor.get("manualOrder", "")) != "ranged":
				failures.append("Piercing Volley did not consume exactly one arrow and return to ranged mode.")
			var sag_signature_event := false
			for signature_event in sag_signature_sim.battle.get("events", []):
				if str(signature_event.get("kind", "")) == "signature-shot" and str(signature_event.get("details", {}).get("signatureTechnique", "")) == "piercing_volley":
					sag_signature_event = true
			if not sag_signature_event:
				failures.append("Piercing Volley did not emit its actor-addressable signature event.")
			var repeated_sag_order: Dictionary = sag_signature_sim.set_actor_order("native-sag-signature", "signature", "native-signature-target")
			if bool(repeated_sag_order.get("ok", false)):
				failures.append("A ranged signature was reused in the same bout.")
			if sag_signature_sim._ranged_signature_hit_bonus("piercing_volley") < 0.099:
				failures.append("Piercing Volley did not apply its precision bonus.")

	var crushing_source: Dictionary = database.make_fighter("ballistarius", "Gaius Signature", "native-ballista-signature", 4)
	crushing_source["weaponType"] = "crossbow"
	crushing_source["weaponDamage"] = 3
	crushing_source["rangedState"] = {"ammo": 4, "ammoCapacity": 4, "loaded": true}
	var crushing_sim = COMBAT_SCRIPT.new()
	crushing_sim.rng.seed = 42025
	var crushing_start: Dictionary = crushing_sim.start_bout(crushing_source, sag_signature_target_source, 42025)
	if bool(crushing_start.get("ok", false)):
		var crushing_players: Array = crushing_sim.battle.get("players", [])
		var crushing_enemies: Array = crushing_sim.battle.get("enemies", [])
		var crushing_actor: Dictionary = crushing_players[0]
		var crushing_target: Dictionary = crushing_enemies[0]
		crushing_actor["x"] = 500.0
		crushing_actor["cooldown"] = 0.0
		crushing_actor["phaseTime"] = 0.0
		crushing_target["x"] = 670.0
		crushing_target["defense"] = 0
		crushing_target["reflexes"] = 0
		crushing_target["agility"] = 0
		crushing_target["balance"] = 30.0
		crushing_target["phase"] = "attack"
		crushing_players[0] = crushing_actor
		crushing_enemies[0] = crushing_target
		crushing_sim.battle["players"] = crushing_players
		crushing_sim.battle["enemies"] = crushing_enemies
		var crushing_order: Dictionary = crushing_sim.set_actor_order("native-ballista-signature", "signature", "native-signature-target")
		if not bool(crushing_order.get("ok", false)):
			failures.append("Solo Ballistarius was not allowed to issue Crushing Bolt.")
		else:
			crushing_players = crushing_sim.battle.get("players", [])
			crushing_enemies = crushing_sim.battle.get("enemies", [])
			crushing_actor = crushing_players[0]
			crushing_target = crushing_enemies[0]
			crushing_sim._advance_actor(crushing_actor, crushing_target, 0.05)
			if not bool(crushing_actor.get("signatureShotUsed", false)) or str(crushing_actor.get("lastMove", "")) != "signature-shot":
				failures.append("Ballistarius signature did not use Crushing Bolt.")
			if int(crushing_actor.get("ammo", -1)) != 3 or bool(crushing_actor.get("loaded", true)) or str(crushing_actor.get("manualOrder", "")) != "ranged":
				failures.append("Crushing Bolt did not consume one loaded bolt and return to ranged mode.")
			var crushing_hit_event := false
			for crushing_event in crushing_sim.battle.get("events", []):
				if str(crushing_event.get("kind", "")) == "hit" and str(crushing_event.get("details", {}).get("signatureTechnique", "")) == "crushing_bolt":
					crushing_hit_event = true
			if crushing_hit_event and str(crushing_target.get("phase", "")) != "stagger":
				failures.append("Crushing Bolt did not create its distinct balance-pressure stagger.")
			if crushing_sim._ranged_signature_balance_bonus("crushing_bolt") < 13.9:
				failures.append("Crushing Bolt did not apply its balance-pressure bonus.")
			if int(crushing_actor.get("weaponDamage", -1)) != 3:
				failures.append("Signature shot changed the primary weapon damage.")

	var team_order_sim = COMBAT_SCRIPT.new()
	var team_sidearm_one: Dictionary = solo_sidearm_source.duplicate(true)
	var team_sidearm_two: Dictionary = database.make_fighter("murmillo", "Team Mate", "native-sidearm-teammate", 4)
	var team_enemy_one: Dictionary = solo_sidearm_target_source.duplicate(true)
	var team_enemy_two: Dictionary = database.make_fighter("secutor", "Second Opponent", "native-sidearm-target-two", 4)
	var team_order_result: Dictionary = team_order_sim.start_team_bout([team_sidearm_one, team_sidearm_two], [team_enemy_one, team_enemy_two], 42021, "pairs")
	if bool(team_order_result.get("ok", false)):
		var team_sidearm_order: Dictionary = team_order_sim.set_actor_order("native-sidearm-user", "sidearm", "native-sidearm-target")
		if bool(team_sidearm_order.get("ok", false)) or str(team_sidearm_order.get("reason", "")) != "solo-only-order":
			failures.append("Team combat accepted a solo-only sidearm command.")
		var team_signature_order: Dictionary = team_order_sim.set_actor_order("native-sidearm-user", "signature", "native-sidearm-target")
		if bool(team_signature_order.get("ok", false)) or str(team_signature_order.get("reason", "")) != "solo-only-order":
			failures.append("Team combat accepted a solo-only ranged signature.")

	var ffa_factions: Array = [
		{"id": "ludus", "name": "House of the Laurel", "fighters": [
			database.make_fighter("murmillo", "Laurel One", "native-ffa-player-1", 4),
			database.make_fighter("thraex", "Laurel Two", "native-ffa-player-2", 4)
		]},
		{"id": "ashen_gate", "name": "The Ashen Gate", "fighters": [
			database.make_fighter("secutor", "Ashen One", "native-ffa-ashen-1", 3)
		]},
		{"id": "iron_ring", "name": "The Iron Ring", "fighters": [
			database.make_fighter("retiarius", "Iron One", "native-ffa-iron-1", 3),
			database.make_fighter("pugilist", "Iron Two", "native-ffa-iron-2", 3)
		]}
	]
	var ffa_first = COMBAT_SCRIPT.new()
	var ffa_second = COMBAT_SCRIPT.new()
	var ffa_start: Dictionary = ffa_first.start_free_for_all(ffa_factions, 83041)
	var ffa_mirror_start: Dictionary = ffa_second.start_free_for_all(ffa_factions.duplicate(true), 83041)
	if not bool(ffa_start.get("ok", false)) or not bool(ffa_mirror_start.get("ok", false)):
		failures.append("Native free-for-all did not accept three independently managed factions.")
	else:
		if ffa_first.battle.get("players", []).size() != 2 or ffa_first.battle.get("enemies", []).size() != 3:
			failures.append("Native free-for-all did not preserve per-faction roster groupings.")
		var ffa_ids: Dictionary = {}
		for actor in ffa_first.battle.get("allActors", []):
			var actor_id := str(actor.get("id", ""))
			if ffa_ids.has(actor_id):
				failures.append("Native free-for-all admitted a duplicate fighter identity.")
			ffa_ids[actor_id] = true
		ffa_first.step(0.05)
		ffa_second.step(0.05)
		for actor in ffa_first.battle.get("allActors", []):
			var target_id := str(actor.get("targetId", ""))
			if target_id.is_empty():
				continue
			for target_actor in ffa_first.battle.get("allActors", []):
				if str(target_actor.get("id", "")) == target_id and str(target_actor.get("factionId", "")) == str(actor.get("factionId", "")):
					failures.append("Native free-for-all selected a friendly fighter as an attack target.")
					break
		var ffa_steps := 0
		while ffa_first.is_active() and ffa_steps < 12000:
			ffa_first.step(0.05)
			ffa_second.step(0.05)
			ffa_steps += 1
		if ffa_first.is_active():
			failures.append("Native free-for-all did not resolve to one surviving faction.")
		if str(ffa_first.battle.get("outcome", "")) != str(ffa_second.battle.get("outcome", "")) or str(ffa_first.battle.get("winnerFactionId", "")) != str(ffa_second.battle.get("winnerFactionId", "")):
			failures.append("Native free-for-all winner was not deterministic for a fixed seed.")
		for actor_index in range(ffa_first.battle.get("allActors", []).size()):
			var first_actor: Dictionary = ffa_first.battle.get("allActors", [])[actor_index]
			var second_actor: Dictionary = ffa_second.battle.get("allActors", [])[actor_index]
			if int(first_actor.get("hp", -1)) != int(second_actor.get("hp", -2)):
				failures.append("Native free-for-all produced divergent fighter health across mirrored seeds.")
				break
	var invalid_ffa = COMBAT_SCRIPT.new()
	var invalid_ffa_result: Dictionary = invalid_ffa.start_free_for_all(ffa_factions.slice(0, 2), 83041)
	if bool(invalid_ffa_result.get("ok", true)) or str(invalid_ffa_result.get("reason", "")) != "invalid-factions":
		failures.append("Native free-for-all accepted fewer than three factions.")

	var team_cases: Array[Dictionary] = [
		{"id": "pairs", "players": 2, "enemies": 2},
		{"id": "triple_melee", "players": 3, "enemies": 3},
		{"id": "grand_melee", "players": 5, "enemies": 5},
		{"id": "arena_champion", "players": 3, "enemies": 1},
		{"id": "teams_2v3", "players": 2, "enemies": 3},
		{"id": "custom_3v1_boss", "players": 3, "enemies": 1}
	]
	var school_cycle: Array[String] = ["murmillo", "retiarius", "thraex", "secutor", "pugilist"]
	for team_case in team_cases:
		var format_id := str(team_case.get("id", ""))
		var player_count := int(team_case.get("players", 1))
		var enemy_count := int(team_case.get("enemies", 1))
		var player_team: Array = []
		var enemy_team: Array = []
		for index in range(player_count):
			player_team.append(database.make_fighter(school_cycle[index % school_cycle.size()], "Blue %d" % (index + 1), "native-%s-blue-%d" % [format_id, index + 1], 3))
		for index in range(enemy_count):
			enemy_team.append(database.make_fighter(school_cycle[(index + 2) % school_cycle.size()], "Red %d" % (index + 1), "native-%s-red-%d" % [format_id, index + 1], 3))
		var team_first = COMBAT_SCRIPT.new()
		var team_second = COMBAT_SCRIPT.new()
		var first_start: Dictionary = team_first.start_team_bout(player_team, enemy_team, 913573, format_id)
		var second_start: Dictionary = team_second.start_team_bout(player_team, enemy_team, 913573, format_id)
		if not bool(first_start.get("ok", false)) or not bool(second_start.get("ok", false)):
			failures.append("Native team format %s did not accept its documented roster sizes." % format_id)
			continue
		var command_actor_id := str(team_first.battle.get("players", [])[0].get("id", ""))
		var command_target_id := str(team_first.battle.get("enemies", [])[0].get("id", ""))
		var first_order: Dictionary = team_first.set_actor_order(command_actor_id, "guard", command_target_id)
		var second_order: Dictionary = team_second.set_actor_order(command_actor_id, "guard", command_target_id)
		if not bool(first_order.get("ok", false)) or not bool(second_order.get("ok", false)):
			failures.append("Native team format %s rejected a valid persistent guard order." % format_id)
		var invalid_order: Dictionary = team_first.set_actor_order(command_actor_id, "teleport", command_target_id)
		var invalid_target: Dictionary = team_first.set_actor_order(command_actor_id, "advance", "missing-target")
		if bool(invalid_order.get("ok", false)) or str(invalid_order.get("reason", "")) != "invalid-order":
			failures.append("Native team format %s accepted an unsupported individual order." % format_id)
		if bool(invalid_target.get("ok", false)) or str(invalid_target.get("reason", "")) != "invalid-target":
			failures.append("Native team format %s accepted a target outside the opposing roster." % format_id)
		team_first.step(0.05)
		team_second.step(0.05)
		var ordered_actor: Dictionary = team_first.battle.get("players", [])[0]
		var mirrored_ordered_actor: Dictionary = team_second.battle.get("players", [])[0]
		if str(ordered_actor.get("manualOrder", "")) != "guard" or str(ordered_actor.get("manualTargetId", "")) != command_target_id:
			failures.append("Native team format %s did not retain its assigned fighter order and target." % format_id)
		if str(ordered_actor.get("manualOrder", "")) != str(mirrored_ordered_actor.get("manualOrder", "")):
			failures.append("Native team format %s diverged after mirrored manual orders." % format_id)
		if not bool(team_first.battle.get("teamBattle", false)):
			failures.append("Native team format %s was not marked as a team battle." % format_id)
		if int(team_first.battle.get("playerCount", 0)) != player_count or int(team_first.battle.get("enemyCount", 0)) != enemy_count:
			failures.append("Native team format %s lost its side counts." % format_id)
		var team_steps := 0
		while team_first.is_active() and team_steps < 12000:
			team_first.step(0.05)
			team_second.step(0.05)
			team_steps += 1
		if team_first.battle.get("outcome", "ongoing") == "ongoing":
			failures.append("Native team format %s did not reach a result." % format_id)
		if team_first.battle.get("outcome") != team_second.battle.get("outcome"):
			failures.append("Native team format %s was not deterministic for a fixed seed." % format_id)
		var total_actions := 0
		for side_key in ["players", "enemies"]:
			var first_side: Array = team_first.battle.get(side_key, [])
			var second_side: Array = team_second.battle.get(side_key, [])
			for actor_index in range(first_side.size()):
				var first_actor: Dictionary = first_side[actor_index]
				var second_actor: Dictionary = second_side[actor_index]
				total_actions += int(first_actor.get("attacks", 0))
				if int(first_actor.get("hp", -1)) != int(second_actor.get("hp", -2)):
					failures.append("Native team format %s produced divergent fighter health." % format_id)
				if not is_equal_approx(float(first_actor.get("x", 0.0)), float(second_actor.get("x", -1.0))) or not is_equal_approx(float(first_actor.get("y", 0.0)), float(second_actor.get("y", -1.0))):
					failures.append("Native team format %s produced divergent fighter positions." % format_id)
				if int(first_actor.get("hp", -1)) < 0 or not first_actor.has("y"):
					failures.append("Native team format %s produced an invalid spatial actor." % format_id)
		if total_actions <= 0:
			failures.append("Native team format %s did not produce any attack actions." % format_id)
		var identified_events := 0
		var previous_sequence := 0
		for event_value in team_first.battle.get("events", []):
			var event: Dictionary = event_value
			var sequence := int(event.get("sequence", 0))
			if sequence <= previous_sequence:
				failures.append("Native team format %s emitted a non-monotonic event sequence." % format_id)
			previous_sequence = sequence
			if str(event.get("kind", "")) in ["hit", "parry", "evade", "stagger", "fall"]:
				if str(event.get("sourceId", "")).is_empty() or str(event.get("targetId", "")).is_empty():
					failures.append("Native team format %s emitted a combat event without actor identity." % format_id)
				else:
					identified_events += 1
		if identified_events <= 0:
			failures.append("Native team format %s did not emit actor-addressable combat events." % format_id)

	var flank_combat_test = COMBAT_SCRIPT.new()
	var facing_right_defender: Dictionary = {"x": 400.0, "facing": 1}
	var attacker_in_front: Dictionary = {"x": 500.0}
	var attacker_behind: Dictionary = {"x": 300.0}
	var front_attack_bonus: float = flank_combat_test._rear_attack_bonus(attacker_in_front, facing_right_defender)
	var rear_attack_bonus: float = flank_combat_test._rear_attack_bonus(attacker_behind, facing_right_defender)
	if not is_zero_approx(front_attack_bonus):
		failures.append("Native front attack incorrectly received a rear-attack advantage.")
	if not is_equal_approx(rear_attack_bonus, 0.06):
		failures.append("Native attack from behind did not receive the bounded 6% hit advantage.")
	var facing_left_defender: Dictionary = {"x": 400.0, "facing": -1}
	var attacker_behind_left: Dictionary = {"x": 500.0}
	var left_rear_bonus: float = flank_combat_test._rear_attack_bonus(attacker_behind_left, facing_left_defender)
	if not is_equal_approx(left_rear_bonus, 0.06):
		failures.append("Native rear-attack detection did not mirror for a left-facing defender.")
	var target_distribution_test = COMBAT_SCRIPT.new()
	var distribution_players: Array = [
		database.make_fighter("murmillo", "Blue Alpha", "native-target-blue-1", 3),
		database.make_fighter("murmillo", "Blue Beta", "native-target-blue-2", 3)
	]
	var distribution_enemies: Array = [
		database.make_fighter("retiarius", "Red Alpha", "native-target-red-1", 3),
		database.make_fighter("retiarius", "Red Beta", "native-target-red-2", 3)
	]
	var distribution_start: Dictionary = target_distribution_test.start_team_bout(distribution_players, distribution_enemies, 41129, "pairs")
	if not bool(distribution_start.get("ok", false)):
		failures.append("Native target-distribution fixture could not start.")
	else:
		var distribution_blue: Array = target_distribution_test.battle.get("players", [])
		var distribution_red: Array = target_distribution_test.battle.get("enemies", [])
		var first_blue: Dictionary = distribution_blue[0]
		var second_blue: Dictionary = distribution_blue[1]
		first_blue["x"] = 300.0
		first_blue["y"] = 185.0
		second_blue["x"] = 300.0
		second_blue["y"] = 185.0
		for red_value in distribution_red:
			var red_actor: Dictionary = red_value
			red_actor["x"] = 720.0
			red_actor["y"] = 185.0
		first_blue["targetId"] = str(distribution_red[0].get("id", ""))
		second_blue["targetId"] = ""
		var distributed_target: Dictionary = target_distribution_test._select_target(second_blue, distribution_red)
		if str(distributed_target.get("id", "")) == str(first_blue.get("targetId", "")):
			failures.append("Native team targeting stacked both allies onto one equally viable opponent.")
		var ally_gap_before: float = target_distribution_test._distance(second_blue, first_blue)
		second_blue["x"] = 355.0
		var pair_spacing_force: Vector2 = target_distribution_test._separation_force(second_blue, Vector2.RIGHT)
		if pair_spacing_force.length_squared() > 0.001:
			failures.append("Native 2v2 spacing expanded beyond its legacy 46-unit allied gap.")
		second_blue["x"] = 300.0
		var target_gap_before: float = target_distribution_test._distance(second_blue, distribution_red[0])
		target_distribution_test._move_actor(second_blue, distribution_red[0], 80.0, 0.15, true)
		var ally_gap_after: float = target_distribution_test._distance(second_blue, first_blue)
		var target_gap_after: float = target_distribution_test._distance(second_blue, distribution_red[0])
		if ally_gap_after <= ally_gap_before:
			failures.append("Native team movement did not separate a gladiator from an overlapping ally.")
		if target_gap_after >= target_gap_before:
			failures.append("Native team separation prevented a gladiator from advancing toward its assigned opponent.")
		if absf(float(second_blue.get("y", 0.0)) - float(first_blue.get("y", 0.0))) < 1.0:
			failures.append("Native team movement did not steer an overlapping fighter into a different lane.")
		var target_gap_before_retreat: float = target_distribution_test._distance(second_blue, distribution_red[0])
		target_distribution_test._move_actor(second_blue, distribution_red[0], 80.0, 0.15, false)
		var target_gap_after_retreat: float = target_distribution_test._distance(second_blue, distribution_red[0])
		if target_gap_after_retreat <= target_gap_before_retreat:
			failures.append("Native team separation overrode the requested retreat direction.")
		first_blue["x"] = 500.0
		first_blue["y"] = 185.0
		second_blue["x"] = 500.0
		second_blue["y"] = 185.0
		distribution_red[0]["x"] = 545.0
		distribution_red[0]["y"] = 185.0
		distribution_red[1]["x"] = 760.0
		distribution_red[1]["y"] = 225.0
		first_blue["targetId"] = str(distribution_red[0].get("id", ""))
		second_blue["targetId"] = str(distribution_red[0].get("id", ""))
		second_blue["cooldown"] = 0.65
		var close_range_profile: Dictionary = target_distribution_test._weapon_profile(second_blue)
		var close_range_limit: float = float(close_range_profile.get("maximum", 0.0))
		var close_range_gap_before: float = target_distribution_test._distance(second_blue, distribution_red[0])
		target_distribution_test._advance_actor(second_blue, distribution_red[0], 0.12)
		var close_range_gap: float = target_distribution_test._distance(second_blue, distribution_red[0])
		if absf(float(second_blue.get("y", 0.0)) - float(first_blue.get("y", 0.0))) < 0.5:
			failures.append("Native melee engagement failed to create lateral shoulder space between overlapping allies.")
		if close_range_gap > close_range_limit + 6.0:
			failures.append("Native melee spacing pushed the fighter outside its assigned weapon reach.")
		if absf(close_range_gap - close_range_gap_before) > 0.5:
			failures.append("Native melee shoulder footwork did not preserve the exact attack radius while orbiting.")

	var triple_distribution_test = COMBAT_SCRIPT.new()
	var triple_players: Array = [
		database.make_fighter("murmillo", "Blue One", "native-3v3-blue-1", 3),
		database.make_fighter("retiarius", "Blue Two", "native-3v3-blue-2", 3),
		database.make_fighter("thraex", "Blue Three", "native-3v3-blue-3", 3)
	]
	var triple_enemies: Array = [
		database.make_fighter("secutor", "Red One", "native-3v3-red-1", 3),
		database.make_fighter("hoplomachus", "Red Two", "native-3v3-red-2", 3),
		database.make_fighter("norse_raider", "Red Three", "native-3v3-red-3", 3)
	]
	var triple_start: Dictionary = triple_distribution_test.start_team_bout(triple_players, triple_enemies, 91135, "triple_melee")
	if not bool(triple_start.get("ok", false)):
		failures.append("Native 3v3 target-distribution fixture could not start.")
	else:
		var triple_blue: Array = triple_distribution_test.battle.get("players", [])
		var triple_red: Array = triple_distribution_test.battle.get("enemies", [])
		for actor_index in range(triple_blue.size()):
			var blue_actor: Dictionary = triple_blue[actor_index]
			blue_actor["x"] = 310.0 + float(actor_index) * 90.0
			blue_actor["y"] = 109.0 + float(actor_index) * 76.0
		for target_index in range(triple_red.size()):
			var red_target: Dictionary = triple_red[target_index]
			red_target["x"] = 710.0 + float(target_index) * 90.0
			red_target["y"] = 109.0 + float(target_index) * 76.0
		var assigned_targets: Dictionary = {}
		for actor_index in range(triple_blue.size()):
			var blue_actor: Dictionary = triple_blue[actor_index]
			var selected_red: Dictionary = triple_distribution_test._select_target(blue_actor, triple_red)
			var expected_red_id := str(triple_red[actor_index].get("id", ""))
			assigned_targets[str(selected_red.get("id", ""))] = true
			if str(selected_red.get("id", "")) != expected_red_id:
				failures.append("Native 3v3 lane targeting did not preserve the matching opposing lane for blue fighter %d." % actor_index)
		for actor_index in range(triple_red.size()):
			var red_actor: Dictionary = triple_red[actor_index]
			var selected_blue: Dictionary = triple_distribution_test._select_target(red_actor, triple_blue)
			var expected_blue_id := str(triple_blue[actor_index].get("id", ""))
			if str(selected_blue.get("id", "")) != expected_blue_id:
				failures.append("Native 3v3 lane targeting did not preserve the matching opposing lane for red fighter %d." % actor_index)
		if assigned_targets.size() != 3:
			failures.append("Native 3v3 target selection failed to distribute three equally viable opponents across three allies (assigned %d targets)." % assigned_targets.size())

	var target_retention_test = COMBAT_SCRIPT.new()
	var retention_actor: Dictionary = {
		"id": "native-retention-actor", "hp": 40, "maxHp": 40, "side": 0,
		"teamLane": -1, "x": 0.0, "y": 185.0, "targetId": "native-retention-current"
	}
	var retention_current: Dictionary = {
		"id": "native-retention-current", "hp": 40, "maxHp": 40,
		"teamLane": -1, "x": 100.0, "y": 185.0
	}
	var retention_alternative: Dictionary = {
		"id": "native-retention-alternative", "hp": 40, "maxHp": 40,
		"teamLane": -1, "x": 90.0, "y": 185.0
	}
	target_retention_test.battle = {
		"freeForAll": false,
		"players": [retention_actor],
		"enemies": [retention_current, retention_alternative]
	}
	var retained_target: Dictionary = target_retention_test._select_target(
		retention_actor, [retention_current, retention_alternative]
	)
	if str(retained_target.get("id", "")) != "native-retention-current":
		failures.append("Native target selection switched away from a still-viable opponent over a minor distance advantage.")
	retention_alternative["x"] = 60.0
	var reassessed_target: Dictionary = target_retention_test._select_target(
		retention_actor, [retention_current, retention_alternative]
	)
	if str(reassessed_target.get("id", "")) != "native-retention-alternative":
		failures.append("Native target retention prevented reassessment when another opponent became substantially more accessible.")

	var five_lane_test = COMBAT_SCRIPT.new()
	var five_lane_players: Array = [
		database.make_fighter("murmillo", "Blue Lane One", "native-5v5-blue-1", 3),
		database.make_fighter("retiarius", "Blue Lane Two", "native-5v5-blue-2", 3),
		database.make_fighter("thraex", "Blue Lane Three", "native-5v5-blue-3", 3),
		database.make_fighter("hoplomachus", "Blue Lane Four", "native-5v5-blue-4", 3),
		database.make_fighter("scissor", "Blue Lane Five", "native-5v5-blue-5", 3)
	]
	var five_lane_enemies: Array = [
		database.make_fighter("norse_raider", "Red Lane One", "native-5v5-red-1", 3),
		database.make_fighter("samurai", "Red Lane Two", "native-5v5-red-2", 3),
		database.make_fighter("sagittarius", "Red Lane Three", "native-5v5-red-3", 3),
		database.make_fighter("ballistarius", "Red Lane Four", "native-5v5-red-4", 3),
		database.make_fighter("pugilist", "Red Lane Five", "native-5v5-red-5", 3)
	]
	var five_lane_start: Dictionary = five_lane_test.start_team_bout(five_lane_players, five_lane_enemies, 55135, "grand_melee")
	if not bool(five_lane_start.get("ok", false)):
		failures.append("Native 5v5 lane-targeting fixture could not start.")
	else:
		var five_visual_stage: ArenaStage = load("res://scripts/arena_stage.gd").new()
		root.add_child(five_visual_stage)
		await process_frame
		five_visual_stage.size = Vector2(1440.0, 810.0)
		five_visual_stage.setup_team_fighters(five_lane_test.battle.get("players", []), five_lane_test.battle.get("enemies", []), database.sprites)
		five_visual_stage.update_battle(five_lane_test.battle)
		if not is_equal_approx(five_visual_stage._team_display_scale, 3.0):
			failures.append("Native 5v5 arena did not reduce to the 3x integer scale for team readability.")
		var five_visual_players: Array = five_lane_test.battle.get("players", [])
		var five_far_sprite: PixelFighter = five_visual_stage._team_sprites.get(str(five_visual_players[0].get("id", "")))
		var five_near_sprite: PixelFighter = five_visual_stage._team_sprites.get(str(five_visual_players[4].get("id", "")))
		if five_far_sprite == null or five_near_sprite == null:
			failures.append("Native 5v5 arena could not resolve both depth-scale review fighters.")
		else:
			if not is_equal_approx(five_far_sprite.scale.x, 3.0) or not is_equal_approx(five_near_sprite.scale.x, 3.0) or not is_equal_approx(five_far_sprite.scale.x, roundf(five_far_sprite.scale.x)) or not is_equal_approx(five_near_sprite.scale.x, roundf(five_near_sprite.scale.x)):
				failures.append("Native 5v5 hero sprites lost their sharp 3x integer pixel scale.")
			var five_far_actor: Dictionary = five_visual_players[0]
			var five_near_actor: Dictionary = five_visual_players[4]
			var five_floor_line := five_visual_stage.size.y * 0.735
			var five_far_floor := roundf(five_floor_line + (float(five_far_actor.get("y", 185.0)) - 185.0) * 2.02)
			var five_near_floor := roundf(five_floor_line + (float(five_near_actor.get("y", 185.0)) - 185.0) * 2.02)
			if absf(five_near_floor - five_far_floor) < 240.0:
				failures.append("Native 5v5 stage2 floor lanes did not spread far enough to prevent 64x64 sprite stacking.")
			if absf(five_far_sprite.position.y + 40.0 * five_far_sprite.scale.y - five_far_floor) > 0.51 or absf(five_near_sprite.position.y + 40.0 * five_near_sprite.scale.y - five_near_floor) > 0.51:
				failures.append("Native 5v5 enlarged sprites lost exact foot contact with their assigned arena lanes.")
		five_visual_stage.queue_free()
		var five_blue: Array = five_lane_test.battle.get("players", [])
		var five_red: Array = five_lane_test.battle.get("enemies", [])
		var five_lane_targets: Dictionary = {}
		for lane_index in range(5):
			var blue_actor: Dictionary = five_blue[lane_index]
			var red_actor: Dictionary = five_red[lane_index]
			if int(blue_actor.get("teamLane", -1)) != lane_index or int(red_actor.get("teamLane", -1)) != lane_index:
				failures.append("Native 5v5 fighter %d did not retain its stable team lane." % lane_index)
			var blue_target: Dictionary = five_lane_test._select_target(blue_actor, five_red)
			var red_target: Dictionary = five_lane_test._select_target(red_actor, five_blue)
			if str(blue_target.get("id", "")) != str(red_actor.get("id", "")):
				failures.append("Native 5v5 blue lane %d did not initially select its matching red opponent." % lane_index)
			if str(red_target.get("id", "")) != str(blue_actor.get("id", "")):
				failures.append("Native 5v5 red lane %d did not initially select its matching blue opponent." % lane_index)
			five_lane_targets[str(blue_target.get("id", ""))] = true
		if five_lane_targets.size() != 5:
			failures.append("Native 5v5 target selection did not distribute five allies across five opponents.")
		var initial_five_lane_x_gap := absf(float(five_blue[1].get("x", 0.0)) - float(five_blue[0].get("x", 0.0)))
		var initial_five_lane_y_gap := absf(float(five_blue[1].get("y", 0.0)) - float(five_blue[0].get("y", 0.0)))
		if initial_five_lane_x_gap < 63.0 or initial_five_lane_y_gap < 39.0:
			failures.append("Native 5v5 deployment still starts with overlapping adjacent formation lanes.")
		var spacing_blue: Dictionary = five_blue[0]
		var spacing_blue_ally: Dictionary = five_blue[1]
		spacing_blue["x"] = 500.0
		spacing_blue["y"] = 185.0
		spacing_blue_ally["x"] = 555.0
		spacing_blue_ally["y"] = 185.0
		var five_team_spacing: Vector2 = five_lane_test._separation_force(spacing_blue, Vector2.RIGHT)
		if five_team_spacing.length_squared() <= 0.001:
			failures.append("Native 5v5 movement did not begin lateral separation at the enlarged 64-unit allied gap.")
		var asymmetric_spacing_test = COMBAT_SCRIPT.new()
		var small_side_a: Dictionary = {"id": "small-side-a", "side": 0, "hp": 40, "x": 500.0, "y": 185.0}
		var small_side_b: Dictionary = {"id": "small-side-b", "side": 0, "hp": 40, "x": 555.0, "y": 185.0}
		var small_side_c: Dictionary = {"id": "small-side-c", "side": 0, "hp": 40, "x": 850.0, "y": 300.0}
		var large_side_a: Dictionary = {"id": "large-side-a", "side": 1, "hp": 40, "x": 900.0, "y": 185.0}
		var large_side_b: Dictionary = {"id": "large-side-b", "side": 1, "hp": 40, "x": 955.0, "y": 185.0}
		var large_side_c: Dictionary = {"id": "large-side-c", "side": 1, "hp": 40, "x": 1200.0, "y": 300.0}
		var large_side_d: Dictionary = {"id": "large-side-d", "side": 1, "hp": 40, "x": 1300.0, "y": 320.0}
		var large_side_e: Dictionary = {"id": "large-side-e", "side": 1, "hp": 40, "x": 1400.0, "y": 340.0}
		asymmetric_spacing_test.battle = {
			"freeForAll": false,
			"players": [small_side_a, small_side_b, small_side_c],
			"enemies": [large_side_a, large_side_b, large_side_c, large_side_d, large_side_e]
		}
		var small_side_force: Vector2 = asymmetric_spacing_test._separation_force(small_side_a, Vector2.RIGHT)
		var large_side_force: Vector2 = asymmetric_spacing_test._separation_force(large_side_a, Vector2.RIGHT)
		if small_side_force.length_squared() > 0.001:
			failures.append("Native 3v5 smaller side incorrectly inherited the 64-unit allied separation radius.")
		if large_side_force.length_squared() <= 0.001:
			failures.append("Native 3v5 larger side did not receive its 64-unit allied separation radius.")
		var rescue_actor: Dictionary = five_blue[0]
		var threatened_ally: Dictionary = five_blue[1]
		var rescue_opponent: Dictionary = five_red[0]
		threatened_ally["hp"] = 5
		rescue_actor["x"] = 300.0
		rescue_actor["y"] = 185.0
		rescue_opponent["x"] = 600.0
		rescue_opponent["y"] = 185.0
		five_red[1]["x"] = 600.0
		five_red[1]["y"] = 185.0
		rescue_opponent["targetId"] = str(threatened_ally.get("id", ""))
		if five_lane_test._rescue_priority(rescue_actor, rescue_opponent) <= 0.0:
			failures.append("Native rescue targeting did not prioritize an opponent threatening a wounded ally.")
		var rescue_choice: Dictionary = five_lane_test._select_target(rescue_actor, five_red)
		if str(rescue_choice.get("id", "")) != str(rescue_opponent.get("id", "")):
			failures.append("Native rescue targeting did not prioritize an opponent threatening a wounded ally.")
		rescue_opponent["targetId"] = str(rescue_actor.get("id", ""))
		if five_lane_test._rescue_priority(rescue_actor, rescue_opponent) != 0.0:
			failures.append("Native rescue targeting incorrectly rewarded an opponent already fighting the acting gladiator.")

	var ffa_distribution_test = COMBAT_SCRIPT.new()
	var distribution_factions: Array = [
		{"id": "target_blue", "name": "Blue House", "fighters": [
			database.make_fighter("murmillo", "Blue Scout", "native-ffa-target-blue", 3)
		]},
		{"id": "target_red", "name": "Red House", "fighters": [
			database.make_fighter("retiarius", "Red One", "native-ffa-target-red-1", 3),
			database.make_fighter("retiarius", "Red Two", "native-ffa-target-red-2", 3)
		]},
		{"id": "target_gold", "name": "Gold House", "fighters": [
			database.make_fighter("secutor", "Gold Scout", "native-ffa-target-gold", 3)
		]}
	]
	var ffa_distribution_start: Dictionary = ffa_distribution_test.start_free_for_all(distribution_factions, 72411)
	if not bool(ffa_distribution_start.get("ok", false)):
		failures.append("Native free-for-all target-distribution fixture could not start.")
	else:
		var ffa_blue: Dictionary = {}
		var ffa_red_one: Dictionary = {}
		var ffa_red_two: Dictionary = {}
		var ffa_gold: Dictionary = {}
		for actor_value in ffa_distribution_test.battle.get("allActors", []):
			var actor: Dictionary = actor_value
			match str(actor.get("factionId", "")):
				"target_blue":
					ffa_blue = actor
				"target_red":
					if ffa_red_one.is_empty():
						ffa_red_one = actor
					else:
						ffa_red_two = actor
				"target_gold":
					ffa_gold = actor
		ffa_blue["x"] = 300.0
		ffa_blue["y"] = 185.0
		ffa_red_one["x"] = 720.0
		ffa_red_one["y"] = 185.0
		ffa_red_two["x"] = 720.0
		ffa_red_two["y"] = 185.0
		ffa_gold["x"] = 920.0
		ffa_gold["y"] = 300.0
		ffa_gold["targetId"] = str(ffa_red_one.get("id", ""))
		var ffa_candidates: Array = [ffa_red_one, ffa_red_two, ffa_gold]
		var faction_safe_target: Dictionary = ffa_distribution_test._select_target(ffa_blue, ffa_candidates)
		if str(faction_safe_target.get("id", "")) != str(ffa_red_one.get("id", "")):
			failures.append("Native free-for-all incorrectly counted a rival faction's engagement as allied target load.")
		ffa_red_two["x"] = 755.0
		ffa_red_two["y"] = 185.0
		ffa_red_one["x"] = 100.0
		ffa_red_one["y"] = 100.0
		ffa_blue["x"] = 720.0
		ffa_blue["y"] = 185.0
		ffa_gold["x"] = 1050.0
		ffa_gold["y"] = 360.0
		var rival_spacing_force: Vector2 = ffa_distribution_test._separation_force(ffa_red_two, Vector2.RIGHT)
		if rival_spacing_force.length() > 0.001:
			failures.append("Free-for-all movement treated a rival faction as a same-side spacing partner.")
		ffa_red_one["x"] = 720.0
		ffa_red_one["y"] = 185.0
		var faction_spacing_force: Vector2 = ffa_distribution_test._separation_force(ffa_red_two, Vector2.RIGHT)
		if faction_spacing_force.length() <= 0.01:
			failures.append("Free-for-all movement failed to separate members of the same faction.")

	var spatial_test = COMBAT_SCRIPT.new()
	var spatial_players: Array = [
		database.make_fighter("murmillo", "Blue North", "native-spatial-blue-1", 3),
		database.make_fighter("thraex", "Blue South", "native-spatial-blue-2", 3)
	]
	var spatial_enemies: Array = [
		database.make_fighter("retiarius", "Red North", "native-spatial-red-1", 3),
		database.make_fighter("secutor", "Red Centre", "native-spatial-red-2", 3),
		database.make_fighter("pugilist", "Red South", "native-spatial-red-3", 3)
	]
	var spatial_start: Dictionary = spatial_test.start_team_bout(spatial_players, spatial_enemies, 66129, "teams_2v3")
	if not bool(spatial_start.get("ok", false)):
		failures.append("Native spatial team fixture could not start.")
	else:
		var before_y: Array[float] = []
		for actor in spatial_test.battle.get("players", []):
			before_y.append(float(actor.get("y", 0.0)))
		spatial_test.step(0.05)
		var changed_lane := false
		var after_players: Array = spatial_test.battle.get("players", [])
		for index in range(after_players.size()):
			if absf(float(after_players[index].get("y", 0.0)) - before_y[index]) > 0.01:
				changed_lane = true
		if not changed_lane:
			failures.append("Native team fighters did not adjust their lane in two-dimensional movement.")

	var invalid_team_sim = COMBAT_SCRIPT.new()
	var invalid_pair: Dictionary = invalid_team_sim.start_team_bout([fighter_a], [fighter_b], 7, "pairs")
	if bool(invalid_pair.get("ok", true)) or str(invalid_pair.get("reason", "")) != "roster-size":
		failures.append("Native team combat did not reject an undersized roster.")
	var duplicate_roster: Array = [fighter_a, fighter_a.duplicate(true)]
	var second_invalid_enemy := database.make_fighter("retiarius", "Second foe", "duplicate-red-2", 3)
	var duplicate_team: Dictionary = invalid_team_sim.start_team_bout(duplicate_roster, [fighter_b, second_invalid_enemy], 7, "pairs")
	if bool(duplicate_team.get("ok", true)) or str(duplicate_team.get("reason", "")) != "duplicate-fighter-id":
		failures.append("Native team combat did not reject a duplicate fighter identity.")
	var unsupported_enemies: Array = [
		database.make_fighter("murmillo", "Chariot foe", "unsupported-chariot-1", 3),
		database.make_fighter("thraex", "Chariot foe 2", "unsupported-chariot-2", 3)
	]
	var unsupported_variant: Dictionary = invalid_team_sim.start_team_bout([fighter_a, fighter_b], unsupported_enemies, 7, "chariot_pairs")
	if bool(unsupported_variant.get("ok", true)) or str(unsupported_variant.get("reason", "")) != "unsupported-format":
		failures.append("Native team combat silently accepted an unported chariot variant.")

	var effect_stage_script = load("res://scripts/arena_stage.gd")
	var effect_stage: ArenaStage = effect_stage_script.new()
	root.add_child(effect_stage)
	await process_frame
	# P285c: hit/stagger/fall also spawn the 5-particle light blood jet.
	var expected_effect_counts := {"hit": 14, "parry": 7, "stagger": 11, "fall": 17}
	var effect_gravity: Dictionary = {}
	for effect_kind in ["hit", "parry", "stagger", "fall"]:
		var effect_start := effect_stage._effects.size()
		effect_stage._spawn_impact_at(effect_kind, Vector2(160.0, 160.0))
		var expected_count := int(expected_effect_counts.get(effect_kind, 0))
		if effect_stage._effects.size() - effect_start != expected_count:
			failures.append("Native %s contact did not create its dedicated particle profile." % effect_kind)
			continue
		var first_effect: Dictionary = effect_stage._effects[effect_start]
		if str(first_effect.get("kind", "")) != effect_kind or not first_effect.has("origin"):
			failures.append("Native %s contact particles lost their effect identity or origin." % effect_kind)
		effect_gravity[effect_kind] = float(first_effect.get("gravity", 0.0))
	if effect_gravity.get("parry", 0.0) <= effect_gravity.get("hit", 0.0):
		failures.append("Parry sparks did not use their faster, brighter deflection profile.")
	if effect_gravity.get("stagger", 100.0) >= effect_gravity.get("hit", 0.0):
		failures.append("Stagger dust did not use its slower grounded drift.")
	if effect_gravity.get("fall", 0.0) == effect_gravity.get("hit", -1.0):
		failures.append("Knockdown dust was not separated from a normal hit effect.")
	var light_burst_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, false)
	var light_burst_count := effect_stage._effects.size() - light_burst_start
	var heavy_burst_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 10.0, 40.0, false)
	var heavy_burst_count := effect_stage._effects.size() - heavy_burst_start
	var critical_burst_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, true)
	var critical_burst_count := effect_stage._effects.size() - critical_burst_start
	if heavy_burst_count <= light_burst_count:
		failures.append("Heavier damage did not expand the impact particle burst.")
	if critical_burst_count <= light_burst_count:
		failures.append("Critical impact did not create a more emphatic particle burst.")
	var critical_effect: Dictionary = effect_stage._effects[critical_burst_start]
	if not bool(critical_effect.get("critical", false)) or float(critical_effect.get("impactScale", 1.0)) <= 1.0:
		failures.append("Critical impact particles lost their severity metadata.")
	var directional_burst_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, false, Vector2.RIGHT)
	var directional_velocity := Vector2.ZERO
	var directional_particle_count := effect_stage._effects.size() - directional_burst_start
	for particle_index in range(directional_burst_start, effect_stage._effects.size()):
		var directional_particle: Dictionary = effect_stage._effects[particle_index]
		var particle_velocity: Vector2 = directional_particle.get("velocity", Vector2.ZERO)
		directional_velocity += particle_velocity.normalized()
	var directional_average := directional_velocity / maxf(1.0, float(directional_particle_count))
	if directional_average.x < 0.7 or absf(directional_average.y) > 0.25:
		failures.append("Hit sparks did not fan outward along the incoming weapon direction.")
	var sword_spark_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, false, Vector2.RIGHT, "melee", 2.0, false)
	var sword_spark_count := effect_stage._effects.size() - sword_spark_start
	var sword_spark_spread := _particle_fan_span(effect_stage._effects, sword_spark_start, sword_spark_count)
	var sword_spark_speed := _first_particle_speed(effect_stage._effects, sword_spark_start)
	var heavy_spark_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, false, Vector2.RIGHT, "melee", 5.0, false)
	var heavy_spark_count := effect_stage._effects.size() - heavy_spark_start
	var heavy_spark_spread := _particle_fan_span(effect_stage._effects, heavy_spark_start, heavy_spark_count)
	var heavy_spark_speed := _first_particle_speed(effect_stage._effects, heavy_spark_start)
	var spear_spark_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, false, Vector2.RIGHT, "spear", 2.0, false)
	var spear_spark_count := effect_stage._effects.size() - spear_spark_start
	var spear_spark_spread := _particle_fan_span(effect_stage._effects, spear_spark_start, spear_spark_count)
	var spear_spark_speed := _first_particle_speed(effect_stage._effects, spear_spark_start)
	var unarmed_spark_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, false, Vector2.RIGHT, "unarmed", 1.0, false)
	var unarmed_spark_count := effect_stage._effects.size() - unarmed_spark_start
	var unarmed_spark_spread := _particle_fan_span(effect_stage._effects, unarmed_spark_start, unarmed_spark_count)
	var unarmed_spark_speed := _first_particle_speed(effect_stage._effects, unarmed_spark_start)
	var ranged_spark_start := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0), 4.0, 40.0, false, Vector2.RIGHT, "bow", 2.0, true)
	var ranged_spark_count := effect_stage._effects.size() - ranged_spark_start
	var ranged_spark_spread := _particle_fan_span(effect_stage._effects, ranged_spark_start, ranged_spark_count)
	var ranged_spark_speed := _first_particle_speed(effect_stage._effects, ranged_spark_start)
	if heavy_spark_spread <= sword_spark_spread or heavy_spark_speed <= sword_spark_speed:
		failures.append("Heavy weapon sparks did not use a wider, faster impact signature than a sword.")
	if not (sword_spark_spread > unarmed_spark_spread and unarmed_spark_spread > spear_spark_spread and spear_spark_spread > ranged_spark_spread):
		failures.append("Sword, unarmed, spear and ranged impacts did not retain distinct directional fan widths.")
	if not (sword_spark_speed > unarmed_spark_speed and unarmed_spark_speed > ranged_spark_speed):
		failures.append("Unarmed and ranged spark force did not remain lighter than a sword impact.")
	for burst_index in range(24):
		effect_stage._spawn_impact_at("fall", Vector2(160.0, 160.0))
	if effect_stage._effects.size() > 240:
		failures.append("Crowded arena impact particles exceeded the bounded effect budget.")
	effect_stage.set_reduced_motion(true)
	var reduced_effect_count := effect_stage._effects.size()
	effect_stage._spawn_impact_at("hit", Vector2(160.0, 160.0))
	if effect_stage._effects.size() != reduced_effect_count:
		failures.append("Arena contact effects ignored the reduced-motion setting.")
	effect_stage.queue_free()

	var team_stage_script = load("res://scripts/arena_stage.gd")
	var team_stage: ArenaStage = team_stage_script.new()
	root.add_child(team_stage)
	var frame_budget_fixture := PackedInt64Array([
		15000, 15100, 15200, 15300, 15400, 15500, 15600, 15700, 15800, 15900,
		16000, 16100, 16200, 16300, 16400, 16500, 16600, 16750, 16900, 17000
	])
	var frame_budget_snapshot: Dictionary = team_stage._frame_budget_snapshot(frame_budget_fixture)
	if int(frame_budget_snapshot.get("sample_count", 0)) != 20:
		failures.append("Arena frame-budget profiler did not retain its full sample window.")
	if int(frame_budget_snapshot.get("p95_us", 0)) != 16900 or int(frame_budget_snapshot.get("p99_us", 0)) != 17000:
		failures.append("Arena frame-budget profiler returned incorrect p95/p99 frame times.")
	if int(frame_budget_snapshot.get("over_budget_frames", 0)) != 3:
		failures.append("Arena frame-budget profiler failed to count frames above the 16.67 ms budget.")
	var stage_players: Array = [
		database.make_fighter("murmillo", "Stage Blue One", "stage-blue-1", 3),
		database.make_fighter("thraex", "Stage Blue Two", "stage-blue-2", 3),
		database.make_fighter("secutor", "Stage Blue Three", "stage-blue-3", 3)
	]
	var stage_enemies: Array = [
		database.make_fighter("retiarius", "Stage Red One", "stage-red-1", 3),
		database.make_fighter("pugilist", "Stage Red Two", "stage-red-2", 3)
	]
	var stage_combat = COMBAT_SCRIPT.new()
	var stage_start: Dictionary = stage_combat.start_team_bout(stage_players, stage_enemies, 88231, "teams_3v2")
	if not bool(stage_start.get("ok", false)):
		failures.append("Native team-stage fixture could not start.")
	else:
		team_stage.setup_team_fighters(stage_combat.battle.get("players", []), stage_combat.battle.get("enemies", []), database.sprites)
		if team_stage.staged_actor_count() != 5:
			failures.append("Native arena stage did not create one visible sprite per team combatant.")
		if not is_equal_approx(team_stage._team_display_scale, 5.0):
			failures.append("Native 3v3 arena did not apply the 5x hero scale for desktop readability.")
		stage_combat.step(0.05)
		team_stage.update_battle(stage_combat.battle)
		var stage_player_actors: Array = stage_combat.battle.get("players", [])
		if stage_player_actors.size() >= 3:
			var far_lane_id := str(stage_player_actors[0].get("id", ""))
			var near_lane_id := str(stage_player_actors[2].get("id", ""))
			var far_lane_sprite: PixelFighter = team_stage._team_sprites.get(far_lane_id)
			var near_lane_sprite: PixelFighter = team_stage._team_sprites.get(near_lane_id)
			if far_lane_sprite == null or near_lane_sprite == null:
				failures.append("Native team arena could not resolve sprites for depth-scale validation.")
			elif not is_equal_approx(far_lane_sprite.scale.x, 5.0) or not is_equal_approx(near_lane_sprite.scale.x, 5.0):
				failures.append("Native 3v3 hero sprites lost their sharp 5x integer pixel scale.")
			elif not is_equal_approx(far_lane_sprite.scale.x, roundf(far_lane_sprite.scale.x)) or not is_equal_approx(near_lane_sprite.scale.x, roundf(near_lane_sprite.scale.x)):
				failures.append("Native arena fighters must use integer-only pixel scaling.")
			elif not is_equal_approx(far_lane_sprite.scale.x, far_lane_sprite.scale.y) or not is_equal_approx(near_lane_sprite.scale.x, near_lane_sprite.scale.y):
				failures.append("Native arena depth scaling distorted the sprite aspect ratio.")
			else:
				var far_actor: Dictionary = stage_player_actors[0]
				var near_actor: Dictionary = stage_player_actors[2]
				var floor_line := team_stage.size.y * 0.735
				var expected_far_floor := roundf(floor_line + (float(far_actor.get("y", 185.0)) - 185.0) * 2.32)
				var expected_near_floor := roundf(floor_line + (float(near_actor.get("y", 185.0)) - 185.0) * 2.32)
				if absf(expected_near_floor - expected_far_floor) < 300.0:
					failures.append("Native 3v3 floor lanes did not preserve enough depth separation for the enlarged fighter silhouettes.")
				var far_foot_y := far_lane_sprite.position.y + 40.0 * far_lane_sprite.scale.y
				var near_foot_y := near_lane_sprite.position.y + 40.0 * near_lane_sprite.scale.y
				if absf(far_foot_y - expected_far_floor) > 0.51 or absf(near_foot_y - expected_near_floor) > 0.51:
					failures.append("Native arena depth scaling shifted a gladiator's foot contact away from its assigned sand-floor lane.")
				if far_lane_sprite.z_index >= near_lane_sprite.z_index:
					failures.append("Native arena depth sorting did not place the foreground fighter above the background lane.")
		var parry_source_id := str(stage_combat.battle.get("players", [])[0].get("id", ""))
		var parry_target_id := str(stage_combat.battle.get("enemies", [])[0].get("id", ""))
		var source_sprite: PixelFighter = team_stage._team_sprites.get(parry_source_id)
		var target_sprite: PixelFighter = team_stage._team_sprites.get(parry_target_id)
		if source_sprite != null and target_sprite != null:
			var original_source_offset := source_sprite.pose_offset
			var original_target_offset := target_sprite.pose_offset
			source_sprite.pose_offset = Vector2(1.0, 2.0)
			target_sprite.pose_offset = Vector2(-1.0, 1.0)
			var source_weapon_profile: Dictionary = source_sprite._weapon_trail_profile()
			var source_tip := Vector2(source_weapon_profile.get("tip", Vector2i(30, 21)))
			if source_sprite.facing_left:
				source_tip.x = 32.0 - source_tip.x
			var expected_source_contact := source_sprite.position + Vector2(
				(source_tip.x + source_sprite.pose_offset.x) * source_sprite.scale.x,
				(source_tip.y + source_sprite.pose_offset.y) * source_sprite.scale.y
			)
			var source_contact := team_stage._fighter_weapon_contact(source_sprite)
			if source_contact.distance_to(expected_source_contact) > 0.01:
				failures.append("Weapon contact did not follow the sprite's animated pose offset.")
			var target_contact := team_stage._fighter_weapon_contact(target_sprite)
			var expected_parry_contact := (source_contact + target_contact) * 0.5
			var actual_parry_contact: Vector2 = team_stage._team_actor_impact_position(parry_target_id, "parry", parry_source_id)
			if actual_parry_contact.distance_to(expected_parry_contact) > 0.01:
				failures.append("Team parry sparks did not appear between the two weapon contacts.")
			var defender_body_contact := target_sprite.position + Vector2(
				(16.0 + target_sprite.pose_offset.x) * target_sprite.scale.x,
				(20.0 + target_sprite.pose_offset.y) * target_sprite.scale.y
			)
			var expected_hit_contact := (source_contact + defender_body_contact) * 0.5
			var actual_hit_contact: Vector2 = team_stage._team_actor_impact_position(parry_target_id, "hit", parry_source_id, false)
			if actual_hit_contact.distance_to(expected_hit_contact) > 0.01:
				failures.append("Melee impact sparks did not sit between the animated weapon tip and defender body contact.")
			var ranged_hit_contact: Vector2 = team_stage._team_actor_impact_position(parry_target_id, "hit", parry_source_id, true)
			if ranged_hit_contact.distance_to(defender_body_contact) > 0.01:
				failures.append("Ranged impact sparks did not remain anchored to the animated defender when no melee blade contact exists.")
			var original_facing := source_sprite.facing_left
			source_sprite.set_facing(-1 if not original_facing else 1)
			var mirrored_profile: Dictionary = source_sprite._weapon_trail_profile()
			var mirrored_tip := Vector2(mirrored_profile.get("tip", Vector2i(30, 21)))
			if source_sprite.facing_left:
				mirrored_tip.x = 32.0 - mirrored_tip.x
			var expected_mirrored_contact := source_sprite.position + Vector2(
				(mirrored_tip.x + source_sprite.pose_offset.x) * source_sprite.scale.x,
				(mirrored_tip.y + source_sprite.pose_offset.y) * source_sprite.scale.y
			)
			if team_stage._fighter_weapon_contact(source_sprite).distance_to(expected_mirrored_contact) > 0.01:
				failures.append("Mirrored weapon contact did not follow the opposite-facing animated weapon tip.")
			source_sprite.set_facing(-1 if original_facing else 1)
			source_sprite.pose_offset = original_source_offset
			target_sprite.pose_offset = original_target_offset
		else:
			failures.append("Native team arena could not resolve both fighters for parry contact positioning.")
		if team_stage.staged_actor_count() != 5:
			failures.append("Native arena stage lost team sprites while updating live combat.")
		team_stage.setup_fighters(stage_players[0], stage_enemies[0], database.sprites)
		if team_stage.staged_actor_count() != 2:
			failures.append("Native arena stage did not return cleanly to the 1v1 compatibility path.")
		if not is_equal_approx(team_stage.player_sprite.scale.x, 6.0) or not is_equal_approx(team_stage.enemy_sprite.scale.x, 6.0):
			failures.append("Native 1v1 duelists did not use the enlarged 6x integer hero scale.")
		var solo_floor := team_stage.size.y * 0.80
		if absf(team_stage.player_sprite.position.y + 40.0 * 6.0 - solo_floor) > 0.51 or absf(team_stage.enemy_sprite.position.y + 40.0 * 6.0 - solo_floor) > 0.51:
			failures.append("Native 1v1 enlarged sprites lost exact foot contact with the arena floor.")
		if absf(team_stage.player_sprite.position.x + 16.0 * 6.0 - team_stage._player_x) > 0.51 or absf(team_stage.enemy_sprite.position.x + 16.0 * 6.0 - team_stage._enemy_x) > 0.51:
			failures.append("Native 1v1 enlarged sprites drifted away from their centre anchor.")
			
	for path in [store.save_path, store.backup_path, store.legacy_backup_path,
		economy_store.save_path, economy_store.backup_path, economy_store.legacy_backup_path,
		unfunded_store.save_path, unfunded_store.backup_path, unfunded_store.legacy_backup_path,
		recovery_store.save_path, recovery_store.backup_path, recovery_store.legacy_backup_path,
		recovery_store.corrupt_backup_path]:
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	if failures.is_empty():
		print("GODOT TESTS PASSED: 16 schools, 350 nodes, pixel poses, safe saves, weather, skills, market, gear, adoption, champion honours, memorials, ranged ammunition/reload and deterministic combat.")
		quit(0)
	else:
		for failure in failures:
			push_error(failure)
		quit(1)

func _count_opaque_pixels(image: Image, start_y: int, end_y: int) -> int:
	var count := 0
	for y in range(start_y, end_y + 1):
		for x in range(image.get_width()):
			if image.get_pixel(x, y).a > 0.0:
				count += 1
	return count

func _count_different_pixels(image_a: Image, image_b: Image, start_x: int, end_x: int, start_y: int, end_y: int) -> int:
	var count := 0
	for y in range(start_y, end_y + 1):
		for x in range(start_x, end_x + 1):
			if image_a.get_pixel(x, y) != image_b.get_pixel(x, y):
				count += 1
	return count

func _particle_fan_span(effects: Array, start_index: int, count: int) -> float:
	if count < 2:
		return 0.0
	var first_effect: Dictionary = effects[start_index]
	var last_effect: Dictionary = effects[start_index + count - 1]
	var first_velocity: Vector2 = first_effect.get("velocity", Vector2.ZERO)
	var last_velocity: Vector2 = last_effect.get("velocity", Vector2.ZERO)
	return absf(first_velocity.normalized().angle_to(last_velocity.normalized()))

func _first_particle_speed(effects: Array, start_index: int) -> float:
	if start_index < 0 or start_index >= effects.size():
		return 0.0
	var effect: Dictionary = effects[start_index]
	var velocity: Vector2 = effect.get("velocity", Vector2.ZERO)
	return velocity.length()


func _check_skip_fight(failures: Array[String]) -> void:
	var database = DATABASE_SCRIPT.new()
	root.add_child(database)
	await process_frame
	var report_script = load("res://scripts/battle_report.gd")
	for seed_value in [11, 4242, 90210]:
		var hero: Dictionary = database.make_fighter("murmillo", "Skip Hero", "skip-hero", 3)
		var rival: Dictionary = database.make_fighter("thraex", "Skip Rival", "skip-rival", 3)
		var watched = COMBAT_SCRIPT.new()
		var skipped = COMBAT_SCRIPT.new()
		var watched_start: Dictionary = watched.start_team_bout([hero], [rival], seed_value, "duel")
		var skipped_start: Dictionary = skipped.start_team_bout([hero], [rival], seed_value, "duel")
		if not bool(watched_start.get("ok", false)) or not bool(skipped_start.get("ok", false)):
			failures.append("Could not set up watched-versus-skipped combat for seed %d." % seed_value)
			continue
		for index in range(40):
			skipped.step(COMBAT_SCRIPT.LIVE_STEP)
		var guard := 0
		while watched.is_active() and guard < COMBAT_SCRIPT.SKIP_STEP_LIMIT:
			watched.step(COMBAT_SCRIPT.LIVE_STEP)
			guard += 1
		if watched.is_active():
			failures.append("Watched control bout did not finish for seed %d." % seed_value)
			continue
		if not skipped.resolve_to_end():
			failures.append("Skip Fight did not finish the bout for seed %d." % seed_value)
			continue
		for key in ["outcome", "elapsed", "players", "enemies"]:
			if str(watched.battle.get(key)) != str(skipped.battle.get(key)):
				failures.append("Skipped and watched fights differ in %s for seed %d." % [key, seed_value])
		if skipped.resolve_to_end():
			failures.append("Skip Fight resolved an already finished bout twice.")
		var state := {"denarii": 100, "renown": 0, "morale": 50, "roster": [hero]}
		var report: Dictionary = report_script.build(skipped.battle, report_script.snapshot(state), state)
		if report.get("fighters", []).size() != 1 or int(report.get("opponentsTotal", 0)) != 1:
			failures.append("Battle report does not list both sides of the bout.")
		if not report_script.body(report).contains("Skip Hero"):
			failures.append("Battle report text omits the player's gladiator.")
		if report_script.title(report).is_empty():
			failures.append("Battle report did not provide an outcome title.")
	database.queue_free()

