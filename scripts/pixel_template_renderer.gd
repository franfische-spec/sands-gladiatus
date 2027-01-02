extends RefCounted
class_name PixelTemplateRenderer

const GRID_W := 32
const GRID_H := 40
const DEFENSIVE_POSE_FRAMES: Array[int] = [3, 4, 5, 7, 10, 11]
const RECOVERY_POSE_FRAMES: Array[int] = [12, 13, 14, 15, 16, 17]
const INK := Color("#191719")
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
# School offsets deliberately alter body proportions, not only equipment silhouettes.
# Every school remains recognisable at the native 32×40 scale across all four recruit physiques.
const CLASS_SILHOUETTE_OFFSETS := {
	"murmillo": {"torsoWidth": 1, "waistWidth": 0, "armWidth": 0, "shoulderSpan": 1, "legWidth": 0, "torsoHeight": 0, "legHeight": 0},
	"secutor": {"torsoWidth": 0, "waistWidth": 0, "armWidth": 0, "shoulderSpan": 0, "legWidth": 0, "torsoHeight": 0, "legHeight": 0},
	"thraex": {"torsoWidth": -1, "waistWidth": -1, "armWidth": -1, "shoulderSpan": -1, "legWidth": -1, "torsoHeight": -1, "legHeight": 1},
	"hoplomachus": {"torsoWidth": -2, "waistWidth": -1, "armWidth": -1, "shoulderSpan": -2, "legWidth": -1, "torsoHeight": -1, "legHeight": 2},
	"provocator": {"torsoWidth": 1, "waistWidth": 0, "armWidth": 1, "shoulderSpan": 1, "legWidth": 1, "torsoHeight": 0, "legHeight": 0},
	"retiarius": {"torsoWidth": -2, "waistWidth": -2, "armWidth": -1, "shoulderSpan": -2, "legWidth": -1, "torsoHeight": 0, "legHeight": 2},
	"dimachaerus": {"torsoWidth": -1, "waistWidth": -1, "armWidth": 0, "shoulderSpan": -1, "legWidth": 0, "torsoHeight": -1, "legHeight": 1},
	"bestiarius": {"torsoWidth": 1, "waistWidth": 1, "armWidth": 1, "shoulderSpan": 1, "legWidth": 1, "torsoHeight": 0, "legHeight": 0},
	"laquearius": {"torsoWidth": -2, "waistWidth": -2, "armWidth": 0, "shoulderSpan": -2, "legWidth": -1, "torsoHeight": -1, "legHeight": 2},
	"scissor": {"torsoWidth": 1, "waistWidth": -1, "armWidth": 2, "shoulderSpan": 2, "legWidth": 1, "torsoHeight": 0, "legHeight": 0},
	"samurai": {"torsoWidth": -1, "waistWidth": -1, "armWidth": 0, "shoulderSpan": 0, "legWidth": 0, "torsoHeight": 0, "legHeight": 1},
	"norse_raider": {"torsoWidth": 1, "waistWidth": 0, "armWidth": 1, "shoulderSpan": 1, "legWidth": 1, "torsoHeight": -1, "legHeight": 0},
	"sagittarius": {"torsoWidth": -2, "waistWidth": -2, "armWidth": -1, "shoulderSpan": -1, "legWidth": -1, "torsoHeight": 0, "legHeight": 2},
	"ballistarius": {"torsoWidth": 1, "waistWidth": 0, "armWidth": 0, "shoulderSpan": 1, "legWidth": 0, "torsoHeight": -1, "legHeight": 0},
	"pugilist": {"torsoWidth": 0, "waistWidth": -1, "armWidth": 1, "shoulderSpan": 1, "legWidth": 0, "torsoHeight": -1, "legHeight": 1},
	"spartan": {"torsoWidth": 0, "waistWidth": -1, "armWidth": 1, "shoulderSpan": 2, "legWidth": 1, "torsoHeight": 0, "legHeight": 0}
}
# P280: bases and floors lowered one step for slimmer builds (owner preference); the
# lean/athletic/stocky/heavy rendered progression below is unchanged in shape.
# P277: negative school offsets may lean a build, but they may not erase the
# recruit's physical class. Apply these floors after offsets so every school
# keeps a readable lean/athletic/stocky/heavy progression at arena scale while
# positive school offsets still preserve broader or slimmer house identities.
const PHYSIQUE_SILHOUETTE_FLOORS := {
	"lean": {"torsoWidth": 7, "waistWidth": 6, "armWidth": 3, "shoulderSpan": 13, "legWidth": 3},
	"athletic": {"torsoWidth": 9, "waistWidth": 7, "armWidth": 4, "shoulderSpan": 15, "legWidth": 4},
	"stocky": {"torsoWidth": 10, "waistWidth": 8, "armWidth": 5, "shoulderSpan": 17, "legWidth": 5},
	"heavy": {"torsoWidth": 11, "waistWidth": 9, "armWidth": 6, "shoulderSpan": 19, "legWidth": 6}
}

var sprite_data: Dictionary = {}
var templates: Dictionary = {}
var kits: Dictionary = {}
var equipment_visuals: Dictionary = {}

func configure(data: Dictionary) -> void:
	sprite_data = data
	templates = data.get("templates", {})
	kits = data.get("kits", {})
	equipment_visuals = data.get("equipmentVisuals", {})

func locomotion_frame_descriptor(fighter: Dictionary, frame_index: int, retreat: bool = false) -> Dictionary:
	var frame_key := "retreatFrames" if retreat else "locomotionFrames"
	var source_frames: Array = templates.get(frame_key, [])
	if source_frames.is_empty():
		return {}
	var phase := posmod(frame_index, source_frames.size())
	var frame: Dictionary = source_frames[phase].duplicate(true)
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter):
		return frame
	var class_id := str(fighter.get("classId", "murmillo"))
	if not kits.has(class_id):
		class_id = "murmillo"
	var kit: Dictionary = kits.get(class_id, {})
	var profile := _gait_profile(fighter, kit)
	var step_cycle: Array[int] = [0, 1, 1, 0, -1, -1, 0, 0]
	var arm_cycle: Array[int] = [0, 1, 0, -1, 0, -1, 0, 1]
	var lift_cycle: Array[int] = [0, 0, 1, 0, 0, 0, 1, 0]
	var travel_direction := -1 if retreat else 1
	var step := int(step_cycle[phase]) * int(profile.get("stride", 0)) * travel_direction
	frame["frontX"] = int(frame.get("frontX", 0)) + step
	frame["backX"] = int(frame.get("backX", 0)) - step
	frame["bodyY"] = clampi(int(frame.get("bodyY", 0)) + int(profile.get("crouch", 0)), -1, 3)
	var lean_key := "retreatLean" if retreat else "approachLean"
	frame["torsoLean"] = clampi(int(frame.get("torsoLean", 0)) + int(profile.get(lean_key, 0)), -3, 3)
	var knee_bias := int(profile.get("kneeBias", 0))
	# P278 weight transfer: at stride extremes (lift phases 2 and 6) only the
	# swinging leg (authored FootY already raised) gains lift and knee bend.
	# The planted support foot and knee keep their authored ground contact, so
	# body weight visibly settles onto the support leg instead of floating.
	var back_swinging := int(frame.get("backFootY", 0)) < 0
	var front_swinging := int(frame.get("frontFootY", 0)) < 0
	var at_stride_extreme := int(lift_cycle[phase]) != 0
	var back_knee_bias := knee_bias if (not at_stride_extreme or back_swinging) else 0
	var front_knee_bias := knee_bias if (not at_stride_extreme or front_swinging) else 0
	frame["backKnee"] = clampi(int(frame.get("backKnee", 0)) + back_knee_bias, 0, 2)
	frame["frontKnee"] = clampi(int(frame.get("frontKnee", 0)) + front_knee_bias, 0, 2)
	var foot_lift := int(profile.get("footLift", 0)) * int(lift_cycle[phase])
	frame["backFootY"] = clampi(int(frame.get("backFootY", 0)) - (foot_lift if back_swinging else 0), -2, 0)
	frame["frontFootY"] = clampi(int(frame.get("frontFootY", 0)) - (foot_lift if front_swinging else 0), -2, 0)
	var arm_swing := int(profile.get("armSwing", 0)) * int(arm_cycle[phase]) * travel_direction
	frame["weaponArmX"] = int(frame.get("weaponArmX", 0)) + arm_swing
	frame["supportArmX"] = int(frame.get("supportArmX", 0)) - arm_swing
	frame["locomotionPhase"] = "retreat" if retreat else "approach"
	return frame


func render_locomotion_frame(fighter: Dictionary, frame_index: int, retreat: bool = false, rival: bool = false) -> Image:
	var descriptor := locomotion_frame_descriptor(fighter, frame_index, retreat)
	if descriptor.is_empty():
		return render_frame(fighter, 0, rival)
	return render_frame(fighter, 0, rival, descriptor)


func weapon_attack_profile_id(fighter: Dictionary) -> String:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter):
		return ""
	var gear: Dictionary = fighter.get("gear", {})
	if str(gear.get("weapon", "")) == "__disarmed__":
		return "punch"
	var class_id := str(fighter.get("classId", "murmillo"))
	if not kits.has(class_id):
		class_id = "murmillo"
	var kit: Dictionary = kits.get(class_id, {})
	var style := _weapon_family(_resolve_loadout(gear), kit).to_lower()
	if style.contains("scissor"):
		return "scissor"
	if style.contains("bow") or style.contains("crossbow") or style.contains("cranequin"):
		return "ranged"
	if style.contains("net") or style.contains("lasso") or style.contains("sling") or style.contains("whip"):
		return "control"
	if style.contains("spear") or style.contains("hasta") or style.contains("pilum") or style.contains("trident") or style.contains("venabulum") or style.contains("pike") or style.contains("lance") or style.contains("javelin"):
		return "thrust"
	if style.contains("axe") or style.contains("mace") or style.contains("hammer") or style.contains("club"):
		return "heavy"
	if style.contains("cestus") or style.contains("fist") or style.contains("unarmed") or style.contains("hand-wrap"):
		return "punch"
	if style.contains("twin") or style.contains("dagger") or style.contains("sica") or style.contains("pugio"):
		return "rapid"
	return "blade"


func _apply_attack_pixel_offsets(frame: Dictionary, offsets: Dictionary) -> void:
	var limits := {
		"body": [-3, 3], "frontX": [-4, 4], "backX": [-4, 4],
		"frontY": [-3, 3], "backY": [-3, 3], "armY": [-3, 3],
		"shieldX": [-3, 3], "shieldY": [-3, 3], "bodyY": [-3, 3],
		"torsoLean": [-3, 3], "backKnee": [0, 2], "frontKnee": [0, 2],
		"backFootY": [-2, 0], "frontFootY": [-2, 0],
		"weaponArmX": [-4, 4], "weaponArmY": [-4, 4],
		"supportArmX": [-4, 4], "supportArmY": [-4, 4],
		"weaponElbowX": [-3, 3], "weaponElbowY": [-3, 3],
		"supportElbowX": [-3, 3], "supportElbowY": [-3, 3]
	}
	for key_value in offsets.keys():
		var key := str(key_value)
		if not limits.has(key):
			continue
		var bounds: Array = limits[key]
		var current_value := int(frame.get(key, 0))
		var offset_value := int(offsets[key_value])
		frame[key] = clampi(current_value + offset_value, int(bounds[0]), int(bounds[1]))


func weapon_attack_frame_descriptor(fighter: Dictionary, frame_index: int, riposte: bool = false) -> Dictionary:
	var base_frames: Array = templates.get("frames", [])
	if frame_index < 6 or frame_index > 16 or frame_index >= base_frames.size():
		return {}
	var profile_id := weapon_attack_profile_id(fighter)
	if profile_id.is_empty():
		return {}
	var profiles: Dictionary = templates.get("weaponAttackProfiles", {})
	var profile: Dictionary = profiles.get(profile_id, {})
	var profile_frames: Array = profile.get("frames", [])
	var profile_index := frame_index - 6
	if profile_index < 0 or profile_index >= profile_frames.size():
		return {}
	var frame: Dictionary = base_frames[frame_index].duplicate(true)
	var attack_frame: Dictionary = profile_frames[profile_index]
	var offsets: Dictionary = {}
	for key in attack_frame.keys():
		var key_name := str(key)
		if key_name == "weaponPose":
			frame[key_name] = str(attack_frame[key])
		elif key_name in ["body", "frontX", "backX", "frontY", "backY", "armY", "shieldX", "shieldY", "bodyY", "torsoLean", "backKnee", "frontKnee", "backFootY", "frontFootY", "weaponArmX", "weaponArmY", "supportArmX", "supportArmY", "weaponElbowX", "weaponElbowY", "supportElbowX", "supportElbowY"]:
			offsets[key_name] = int(attack_frame[key])
	_apply_attack_pixel_offsets(frame, offsets)
	if riposte:
		var riposte_offsets: Dictionary = profile.get("riposteOffsets", {})
		_apply_attack_pixel_offsets(frame, riposte_offsets)
	var class_id := str(fighter.get("classId", "murmillo"))
	var school_accents: Dictionary = templates.get("schoolAttackAccents", {})
	var school_offsets: Dictionary = school_accents.get(class_id, {})
	_apply_attack_pixel_offsets(frame, school_offsets)
	if riposte and not BEAST_RULES_SCRIPT.is_beast_actor(fighter):
		var school_riposte_profiles: Dictionary = templates.get("schoolRiposteProfiles", {})
		var school_riposte_profile: Dictionary = school_riposte_profiles.get(class_id, {})
		var school_riposte_frames: Array = school_riposte_profile.get("frames", [])
		if school_riposte_frames.size() == profile_frames.size():
			var school_riposte_offsets: Dictionary = school_riposte_frames[profile_index]
			_apply_attack_pixel_offsets(frame, school_riposte_offsets)
			frame["schoolRiposteProfile"] = str(school_riposte_profile.get("style", class_id))
			frame["schoolRiposteStage"] = profile_index
	frame["weaponAttackProfile"] = profile_id
	frame["weaponAttackStage"] = profile_index
	frame["weaponAttackRiposte"] = riposte
	return frame


func render_weapon_attack_frame(fighter: Dictionary, frame_index: int, riposte: bool = false, rival: bool = false) -> Image:
	var descriptor := weapon_attack_frame_descriptor(fighter, frame_index, riposte)
	if descriptor.is_empty():
		return render_frame(fighter, frame_index, rival)
	return render_frame(fighter, frame_index, rival, descriptor)


func defensive_frame_descriptor(fighter: Dictionary, source_frame_index: int) -> Dictionary:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter):
		return {}
	var profile_index := DEFENSIVE_POSE_FRAMES.find(source_frame_index)
	var base_frames: Array = templates.get("frames", [])
	if profile_index < 0 or source_frame_index < 0 or source_frame_index >= base_frames.size():
		return {}
	var class_id := str(fighter.get("classId", "murmillo"))
	var school_profiles: Dictionary = templates.get("schoolDefenseProfiles", {})
	var school_profile: Dictionary = school_profiles.get(class_id, {})
	var school_frames: Array = school_profile.get("frames", [])
	if school_frames.size() != DEFENSIVE_POSE_FRAMES.size():
		return {}
	var frame: Dictionary = base_frames[source_frame_index].duplicate(true)
	var authored_pose: Dictionary = school_frames[profile_index]
	var school_offsets: Dictionary = {}
	for key_value in authored_pose.keys():
		var key := str(key_value)
		if key == "weaponPose":
			frame[key] = str(authored_pose[key_value])
		elif key in ["body", "frontX", "backX", "frontY", "backY", "armY", "shieldX", "shieldY", "bodyY", "torsoLean", "backKnee", "frontKnee", "backFootY", "frontFootY", "weaponArmX", "weaponArmY", "supportArmX", "supportArmY", "weaponElbowX", "weaponElbowY", "supportElbowX", "supportElbowY"]:
			school_offsets[key] = int(authored_pose[key_value])
	_apply_attack_pixel_offsets(frame, school_offsets)
	var weapon_profile_id := weapon_attack_profile_id(fighter)
	var weapon_profiles: Dictionary = templates.get("weaponDefenseProfiles", {})
	var weapon_profile: Dictionary = weapon_profiles.get(weapon_profile_id, {})
	var weapon_frames: Array = weapon_profile.get("frames", [])
	if weapon_frames.size() == DEFENSIVE_POSE_FRAMES.size():
		var weapon_pose: Dictionary = weapon_frames[profile_index]
		var weapon_offsets: Dictionary = {}
		for key_value in weapon_pose.keys():
			var key := str(key_value)
			if key in ["body", "frontX", "backX", "frontY", "backY", "armY", "shieldX", "shieldY", "bodyY", "torsoLean", "backKnee", "frontKnee", "backFootY", "frontFootY", "weaponArmX", "weaponArmY", "supportArmX", "supportArmY", "weaponElbowX", "weaponElbowY", "supportElbowX", "supportElbowY"]:
				weapon_offsets[key] = int(weapon_pose[key_value])
		_apply_attack_pixel_offsets(frame, weapon_offsets)
	frame["defensiveProfile"] = str(school_profile.get("style", class_id))
	frame["weaponDefenseProfile"] = str(weapon_profile.get("style", weapon_profile_id))
	frame["defensiveStage"] = profile_index
	return frame


func render_defensive_frame(fighter: Dictionary, source_frame_index: int, rival: bool = false) -> Image:
	var descriptor := defensive_frame_descriptor(fighter, source_frame_index)
	if descriptor.is_empty():
		return render_frame(fighter, source_frame_index, rival)
	return render_frame(fighter, source_frame_index, rival, descriptor)


func weapon_recovery_frame_descriptor(fighter: Dictionary, source_frame_index: int) -> Dictionary:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter):
		return {}
	var profile_index := RECOVERY_POSE_FRAMES.find(source_frame_index)
	var base_frames: Array = templates.get("frames", [])
	if profile_index < 0 or source_frame_index < 0 or source_frame_index >= base_frames.size():
		return {}
	var class_id := str(fighter.get("classId", "murmillo"))
	var school_profiles: Dictionary = templates.get("schoolRecoveryProfiles", {})
	var school_profile: Dictionary = school_profiles.get(class_id, {})
	var school_frames: Array = school_profile.get("frames", [])
	if school_frames.size() != RECOVERY_POSE_FRAMES.size():
		return {}
	var frame: Dictionary = base_frames[source_frame_index].duplicate(true)
	var school_offsets: Dictionary = {}
	for key_value in school_frames[profile_index].keys():
		var key := str(key_value)
		if key in ["body", "frontX", "backX", "frontY", "backY", "armY", "shieldX", "shieldY", "bodyY", "torsoLean", "backKnee", "frontKnee", "backFootY", "frontFootY", "weaponArmX", "weaponArmY", "supportArmX", "supportArmY", "weaponElbowX", "weaponElbowY", "supportElbowX", "supportElbowY"]:
			school_offsets[key] = int(school_frames[profile_index][key_value])
	_apply_attack_pixel_offsets(frame, school_offsets)
	var weapon_profile_id := weapon_attack_profile_id(fighter)
	var weapon_profiles: Dictionary = templates.get("weaponRecoveryProfiles", {})
	var weapon_profile: Dictionary = weapon_profiles.get(weapon_profile_id, {})
	var weapon_frames: Array = weapon_profile.get("frames", [])
	if weapon_frames.size() != RECOVERY_POSE_FRAMES.size():
		return {}
	var weapon_offsets: Dictionary = {}
	for key_value in weapon_frames[profile_index].keys():
		var key := str(key_value)
		if key in ["body", "frontX", "backX", "frontY", "backY", "armY", "shieldX", "shieldY", "bodyY", "torsoLean", "backKnee", "frontKnee", "backFootY", "frontFootY", "weaponArmX", "weaponArmY", "supportArmX", "supportArmY", "weaponElbowX", "weaponElbowY", "supportElbowX", "supportElbowY"]:
			weapon_offsets[key] = int(weapon_frames[profile_index][key_value])
	_apply_attack_pixel_offsets(frame, weapon_offsets)
	frame["schoolRecoveryProfile"] = str(school_profile.get("style", class_id))
	frame["weaponRecoveryProfile"] = str(weapon_profile.get("style", weapon_profile_id))
	frame["weaponRecoveryStage"] = profile_index
	return frame


func render_weapon_recovery_frame(fighter: Dictionary, source_frame_index: int, rival: bool = false) -> Image:
	var descriptor := weapon_recovery_frame_descriptor(fighter, source_frame_index)
	if descriptor.is_empty():
		return render_frame(fighter, source_frame_index, rival)
	return render_frame(fighter, source_frame_index, rival, descriptor)


func _profile_leg_layout(
	waist_left: int,
	leg_top_y: int,
	leg_width: int,
	body_y: int,
	back_x: int,
	front_x: int,
	back_y: int,
	front_y: int,
	back_foot_y: int,
	front_foot_y: int
) -> Dictionary:
	# Anchor both upper thighs to the pelvis instead of leaving a fixed screen-space gap.
	# Rear hip movement is restrained; the lead hip follows a bounded forward step.
	var safe_width := clampi(leg_width, 4, 6)
	var rear_hip_sway := clampi(back_x, -1, 1)
	var lead_hip_sway := clampi(front_x, -1, 2)
	var far_x := clampi(waist_left - safe_width + 2 + rear_hip_sway, 0, GRID_W - safe_width)
	var near_x := clampi(waist_left + 2 + lead_hip_sway, 0, GRID_W - safe_width)
	var hip_bottom_y := 24 + body_y
	var far_y_raw := leg_top_y + body_y + back_y + 1
	var near_y_raw := leg_top_y + body_y + front_y
	var far_y := mini(far_y_raw, hip_bottom_y)
	var near_y := mini(near_y_raw, hip_bottom_y)
	var far_foot_follow := back_foot_y - body_y + far_y_raw - far_y
	var near_foot_follow := front_foot_y - body_y + near_y_raw - near_y
	# The hip follows torso lift/crouch; compensate down the leg so the ankle
	# remains fixed to the authored planted-foot anchor.
	return {
		"farX": far_x,
		"nearX": near_x,
		"farY": far_y,
		"nearY": near_y,
		"farFootFollow": far_foot_follow,
		"nearFootFollow": near_foot_follow
	}


func render_frame(fighter: Dictionary, frame_index: int, rival: bool = false, pose_override: Dictionary = {}) -> Image:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter):
		return _render_beast_frame(fighter, frame_index, pose_override)
	var class_id := str(fighter.get("classId", "murmillo"))
	if not kits.has(class_id):
		class_id = "murmillo"
	var kit: Dictionary = kits.get(class_id, {})
	var school_body_profiles: Dictionary = templates.get("schoolBodyProfiles", {})
	var school_body_profile: Dictionary = school_body_profiles.get(class_id, {})
	var shoulder_shape := str(school_body_profile.get("shoulder", "balanced"))
	var pelvis_shape := str(school_body_profile.get("pelvis", "balanced"))
	var leg_shape := str(school_body_profile.get("leg", "balanced"))
	var torso_shape := str(school_body_profile.get("torso", "balanced"))
	var seed_text := str(fighter.get("id", class_id))
	if seed_text.is_empty():
		seed_text = class_id
	var seed := _hash_string(seed_text + "|" + class_id)
	var skin_ramps: Array = templates.get("skinRamps", [])
	var hair_ramps: Array = templates.get("hairRamps", [])
	if skin_ramps.is_empty() or hair_ramps.is_empty():
		return _fallback_image()
	var skin_index := seed % skin_ramps.size()
	var hair_index := (seed >> 5) % hair_ramps.size()
	var palette := _material_palette(kit, skin_ramps[skin_index], hair_ramps[hair_index])
	var frames: Array = templates.get("frames", [])
	if frames.is_empty():
		return _fallback_image()
	var normalized_index := posmod(frame_index, frames.size())
	var frame: Dictionary = pose_override if not pose_override.is_empty() else frames[normalized_index]
	# P279: only the six authored impact descriptors carry gore flecks; attack,
	# recovery, locomotion and combat poses never enter this branch.
	var impact_frames: Array = templates.get("impactFrames", [])
	var impact_index := -1
	if not pose_override.is_empty():
		impact_index = impact_frames.find(pose_override)
	var data := Image.create(GRID_W, GRID_H, false, Image.FORMAT_RGBA8)
	data.fill(Color(0, 0, 0, 0))

	var layers: Dictionary = templates.get("pixelLayers", {})
	var armor_art: Dictionary = templates.get("armorArt", {})
	var helmet_art: Dictionary = templates.get("helmetArt", {})
	var shield_art: Dictionary = templates.get("shieldArt", {})
	var gear: Dictionary = fighter.get("gear", {})
	var loadout := _resolve_loadout(gear)
	var armor := _armor_family(loadout, kit)
	var chest_gear: Dictionary = loadout.get("chest", {})
	var body_x := int(frame.get("body", 0))
	var body_y := int(frame.get("bodyY", 0))
	var back_x := int(frame.get("backX", 0))
	var back_y := int(frame.get("backY", 0))
	var front_x := int(frame.get("frontX", 0))
	var front_y := int(frame.get("frontY", 0))
	var arm_y := int(frame.get("armY", 0))
	var weapon_arm_x := int(frame.get("weaponArmX", 0))
	var weapon_arm_y := int(frame.get("weaponArmY", arm_y))
	var support_arm_x := int(frame.get("supportArmX", 0))
	var support_arm_y := int(frame.get("supportArmY", arm_y))
	var back_knee := clampi(int(frame.get("backKnee", 0)), 0, 2)
	var front_knee := clampi(int(frame.get("frontKnee", 0)), 0, 2)
	var back_foot_y := clampi(int(frame.get("backFootY", 0)), -2, 0)
	var front_foot_y := clampi(int(frame.get("frontFootY", 0)), -2, 0)
	var torso_lean := clampi(int(frame.get("torsoLean", 0)), -3, 3)
	var arm_lean := int(round(float(torso_lean) * 0.5))
	var physique := _physique_profile(fighter, kit)
	var physique_shape := str(physique.get("physiqueId", "athletic"))
	var stance := _stance_profile(fighter, kit)
	back_x += int(stance.get("rearX", 0))
	front_x += int(stance.get("leadX", 0))
	back_y += int(stance.get("rearY", 0))
	front_y += int(stance.get("leadY", 0))
	back_knee = clampi(back_knee + int(stance.get("rearKneeBias", 0)), 0, 2)
	front_knee = clampi(front_knee + int(stance.get("leadKneeBias", 0)), 0, 2)
	if str(frame.get("weaponPose", "guard")) == "guard" and not frame.has("locomotionPhase"):
		torso_lean = clampi(torso_lean + int(stance.get("guardLean", 1)), -3, 3)
		body_y += int(stance.get("guardBodyY", 1))
		back_knee = maxi(back_knee, int(stance.get("guardRearKnee", 1)))
		front_knee = maxi(front_knee, int(stance.get("guardLeadKnee", 1)))
	arm_lean = int(round(float(torso_lean) * 0.5))

	# A right-facing fighting profile: narrow ribs, offset hips, one forward arm and a
	# recessed far side. PixelFighter mirrors this authored pose for left-facing actors.
	var torso_width := int(physique.get("torsoWidth", 14))
	var waist_width := int(physique.get("waistWidth", 12))
	var arm_width := int(physique.get("armWidth", 6))
	var leg_width := int(physique.get("legWidth", 6))
	var torso_height := int(physique.get("torsoHeight", 14))
	var leg_height := int(physique.get("legHeight", 10))
	var profile_torso_width := clampi(torso_width - 2, 5, 11)
	var profile_waist_width := clampi(waist_width - 2, 4, 10)
	var profile_arm_width := clampi(arm_width - 1, 2, 5)
	var profile_shoulder_width := _profile_shoulder_width(physique)
	var profile_leg_width := clampi(leg_width, 3, 7)
	var torso_top_y: int = 24 - torso_height
	var leg_top_y: int = 37 - leg_height
	var arm_top_y: int = torso_top_y + 2
	var torso_left := 12 + body_x + arm_lean
	var shoulder_left := torso_left + int(floor(float(profile_torso_width - profile_shoulder_width) * 0.5))
	var shoulder_right := shoulder_left + profile_shoulder_width - 1
	var waist_left := 14 + body_x
	var leg_layout := _profile_leg_layout(
		waist_left, leg_top_y, profile_leg_width, body_y,
		back_x, front_x, back_y, front_y, back_foot_y, front_foot_y
	)
	var far_leg_x := int(leg_layout.get("farX", 0))
	var near_leg_x := int(leg_layout.get("nearX", 0))
	var far_leg_y := int(leg_layout.get("farY", 0))
	var near_leg_y := int(leg_layout.get("nearY", 0))
	var far_foot_follow := int(leg_layout.get("farFootFollow", 0))
	var near_foot_follow := int(leg_layout.get("nearFootFollow", 0))
	var far_palette := _profile_shadow_palette(palette)
	var bare_torso := armor == "none" and chest_gear.is_empty()
	var has_leg_armor: bool = not loadout.get("legs", {}).is_empty()
	var honor_title := str(fighter.get("honorTitle", "")).to_lower()
	var champion_visual := bool(fighter.get("visualChampion", fighter.get("isChampion", false))) or honor_title.contains("champion")
	if champion_visual:
		_draw_champion_cape(data, palette, body_x, body_y)

	# The far leg is darker and planted behind the advancing near leg.
	_stamp_scaled_rows(data, layers.get("leg", []), far_leg_x, far_leg_y, far_palette, profile_leg_width, 0, -back_knee, far_foot_follow, leg_height)
	_stamp_scaled_rows(data, _mirrored(layers.get("leg", [])), near_leg_x, near_leg_y, palette, profile_leg_width, 0, front_knee, near_foot_follow, leg_height)
	var far_foot_rows := ["..KK.", ".Kuuu", "..KK."]
	var near_foot_rows := [".KKK.", "Kuuuv", ".KKK."]
	_stamp(data, far_foot_rows, far_leg_x - 1 - back_knee, 36 + back_y + back_foot_y, far_palette)
	_stamp(data, near_foot_rows, near_leg_x - 1 + front_knee, 36 + front_y + front_foot_y, palette)
	if has_leg_armor:
		_stamp_scaled_rows(data, layers.get("greave", []), far_leg_x, far_leg_y + 3, far_palette, profile_leg_width, 0, -back_knee, far_foot_follow)
		_stamp_scaled_rows(data, _mirrored(layers.get("greave", [])), near_leg_x, near_leg_y + 4, palette, profile_leg_width, 0, front_knee, near_foot_follow)
	_draw_profile_leg_planes(data, far_palette, far_leg_x, far_leg_y, profile_leg_width, leg_height, -back_knee, far_foot_follow, false, has_leg_armor, leg_shape, physique_shape)
	_draw_profile_leg_planes(data, palette, near_leg_x, near_leg_y, profile_leg_width, leg_height, front_knee, near_foot_follow, true, has_leg_armor, leg_shape, physique_shape)

	# The shield-side arm is a separate, recessed two-bone limb. Its wrist is
	# anchored to the shield grip; only the elbow bend changes through the pose.
	var far_arm_rows := [".KKK.", "KmmmK", ".KmmK.", "..KssK.", "...KmmK", "....KK."]
	var shield_style := _shield_family(loadout, kit)
	var weapon_hand_x := 23 + body_x + arm_lean + weapon_arm_x
	var weapon_hand_y := 22 + weapon_arm_y + body_y
	var arm_guard_style := str(kit.get("armGuard", "none"))
	var arm_guard_side := str(kit.get("armGuardSide", "weapon"))
	var has_shield_support_arm := shield_style not in ["none", "net", "lasso"]
	var has_two_handed_trident_arm := class_id == "retiarius" and arm_guard_side == "support" and _weapon_family(loadout, kit).contains("trident")
	var shield_support_grip := Vector2i.ZERO
	var shield_support_elbow := Vector2i.ZERO
	var trident_support_grip := Vector2i.ZERO
	var trident_support_elbow := Vector2i.ZERO
	var support_shoulder := Vector2i(shoulder_left + 2, arm_top_y + body_y + 1)
	var support_arm_width := clampi(profile_arm_width, 3, 4)
	if has_shield_support_arm:
		shield_support_grip = _shield_grip_point(shield_style, frame, support_arm_x, support_arm_y)
		var support_midpoint := (Vector2(support_shoulder) + Vector2(shield_support_grip)) * 0.5
		var support_elbow_x := clampi(int(round(support_midpoint.x)) + int(frame.get("supportElbowX", -1)), 0, GRID_W - 1)
		var support_elbow_y := clampi(int(round(support_midpoint.y)) + int(frame.get("supportElbowY", 1)), 0, GRID_H - 1)
		shield_support_elbow = Vector2i(support_elbow_x, support_elbow_y)
		# The upper segment remains behind the ribs; the forearm is layered across
		# the shield's inner face so its elbow bend remains legible at 32×40.
		_draw_articulated_arm_segment(data, support_shoulder, shield_support_elbow, far_palette, support_arm_width)
	elif has_two_handed_trident_arm:
		# A Retiarius uses the far/left hand to brace the trident shaft, leaving
		# the manica on that support forearm rather than on the weapon-side arm.
		trident_support_grip = _trident_support_grip_point(frame, Vector2i(weapon_hand_x, weapon_hand_y))
		var trident_midpoint := (Vector2(support_shoulder) + Vector2(trident_support_grip)) * 0.5
		trident_support_elbow = Vector2i(
			clampi(int(round(trident_midpoint.x)) + int(frame.get("supportElbowX", -1)), 0, GRID_W - 1),
			clampi(int(round(trident_midpoint.y)) + int(frame.get("supportElbowY", 1)), 0, GRID_H - 1)
		)
		_draw_articulated_arm_segment(data, support_shoulder, trident_support_elbow, far_palette, support_arm_width)
	else:
		# Other shieldless schools retain their compact rear-arm silhouette.
		_stamp_scaled_rows(data, far_arm_rows, 10 + support_arm_x, arm_top_y + support_arm_y + body_y, far_palette, profile_arm_width, arm_lean)
	_draw_profile_shoulder_mass(data, palette, shoulder_left, arm_top_y + body_y, profile_shoulder_width, armor, bare_torso, shoulder_shape, physique_shape)
	_stamp(data, layers.get("neck", []), 13 + body_x, 11 + body_y, palette)

	if bare_torso:
		var bare_profile_rows := [
			"..KKKKK...", ".KHHMMMMK.", "KHHMMMMMMK", "KMMMMMHHMK",
			"KMMMMMMSSK", ".KMMMMMMK.", "..KSSSSK..", "...KKK...."
		]
		_stamp_scaled_rows(data, bare_profile_rows, torso_left, torso_top_y + body_y, palette, profile_torso_width, torso_lean, 0, 0, torso_height)
		_draw_bare_torso_finish(data, palette, torso_left, torso_top_y + body_y, profile_torso_width, torso_height)
	else:
		_stamp_scaled_rows(data, layers.get("tunic", []), torso_left, torso_top_y + body_y, palette, profile_torso_width, torso_lean, 0, 0, torso_height)
	# Bare-torso schools share this same single hip bridge with armored schools.
	_draw_profile_pelvis(data, palette, waist_left - 1, 22 + body_y, profile_waist_width + 2, armor, bare_torso, pelvis_shape, physique_shape)
	_stamp_scaled_rows(data, layers.get("belt", []), waist_left, 22 + body_y, palette, profile_waist_width, int(round(float(torso_lean) * 0.25)))
	_stamp_scaled_rows(data, layers.get("pteruges", []), waist_left - 1, 24 + body_y, palette, profile_waist_width + 1, int(round(float(torso_lean) * 0.35)))

	if armor_art.has(armor) and armor != "none":
		var armor_width := maxi(6, profile_torso_width - 1)
		var armor_left := torso_left + 1
		var armor_top := torso_top_y + 2 + body_y
		var armor_height := maxi(7, torso_height - 6)
		_stamp_scaled_rows(data, armor_art[armor], armor_left, armor_top, palette, armor_width, torso_lean, 0, 0, armor_height)
		_draw_armor_finish(data, palette, armor, armor_left, armor_top, armor_width, armor_height)
		_draw_profile_armor_finish(data, palette, armor, armor_left, armor_top, armor_width, armor_height)
	if armor in ["leather", "hide"] and not bare_torso:
		_draw_tunic_finish(data, palette, torso_left, torso_top_y + body_y, profile_torso_width, torso_height)
	_draw_profile_torso_identity(data, palette, torso_shape, torso_left, torso_top_y + body_y, profile_torso_width, torso_height, physique_shape)
	if has_two_handed_trident_arm:
		# The support forearm crosses the ribs but stays behind the near weapon arm.
		_draw_articulated_arm_segment(data, trident_support_elbow, trident_support_grip, far_palette, support_arm_width)
		_draw_profile_weapon_arm_guard(data, far_palette, arm_guard_style, trident_support_elbow, trident_support_grip, support_arm_width)
	# Keep the shoulder rooted to the ribcage; only the elbow, forearm and wrist move.
	var shoulder_x := torso_left + profile_torso_width - 1
	var shoulder_y := arm_top_y + body_y + 1
	if not loadout.get("shoulders", {}).is_empty() or bool(physique.get("shoulderCaps", false)):
		_stamp(data, [".KKK.", "KbbgK", "KbbgK", ".KKK."], shoulder_x - 2, shoulder_y - 2, palette)

	# The forward arm is a two-bone silhouette: shoulder → elbow → weapon hand.
	# The hand coordinate matches _weapon_pose_geometry(), so the grip remains
	# attached to the exact same pixel as the rendered haft and weapon-contact tip.
	var shoulder := Vector2i(shoulder_x, shoulder_y)
	var wrist := Vector2i(weapon_hand_x, weapon_hand_y)
	var elbow_midpoint := (Vector2(shoulder) + Vector2(wrist)) * 0.5
	var arm_weapon_style := "none" if str(gear.get("weapon", "")) == "__disarmed__" else _weapon_family(loadout, kit).to_lower()
	var family_elbow_bias := _weapon_elbow_bias(arm_weapon_style)
	var elbow_x := clampi(int(round(elbow_midpoint.x)) + int(frame.get("weaponElbowX", 0)) + family_elbow_bias.x, 0, GRID_W - 1)
	var elbow_y := clampi(int(round(elbow_midpoint.y)) + int(frame.get("weaponElbowY", 0)) + family_elbow_bias.y, 0, GRID_H - 1)
	var elbow := Vector2i(elbow_x, elbow_y)
	var arm_segment_width := _arm_segment_width(profile_arm_width)
	_draw_articulated_arm_segment(data, shoulder, elbow, palette, arm_segment_width)
	_draw_articulated_arm_segment(data, elbow, wrist, palette, arm_segment_width)
	# Most schools wear the manica on the weapon-side forearm; Retiarius is
	# the historical exception and protects the support/left arm instead.
	# Weapon-arm guard is drawn after _fit_silhouette below (P280), remapped
	# through the same vertical fit, so scaling cannot drop its band rows.
	# A small lit elbow plane gives the joint a readable hinge at native scale.
	_set_pixel_safe(data, elbow.x, elbow.y, palette["H"])
	_set_pixel_safe(data, elbow.x + 1, elbow.y, palette["m"])
	_set_pixel_safe(data, elbow.x, elbow.y + 1, palette["s"])
	# The wrist and wrapped fingers sit above the forearm; weapon art is layered last.
	_set_pixel_safe(data, weapon_hand_x - 1, weapon_hand_y - 2, palette["u"])
	_set_pixel_safe(data, weapon_hand_x, weapon_hand_y - 2, palette["s"])
	_set_pixel_safe(data, weapon_hand_x - 1, weapon_hand_y - 1, palette["s"])
	_set_pixel_safe(data, weapon_hand_x, weapon_hand_y - 1, palette["s"])

	if not loadout.get("waist", {}).is_empty():
		_stamp_scaled_rows(data, [".KKKKKKKKKK.", "KbbggbbggbbK"], waist_left, 22 + body_y, palette, profile_waist_width, int(round(float(torso_lean) * 0.2)))
	var armor_level := clampi(int(gear.get("armorLevel", 0)), 0, 3)
	if armor_level > 0:
		_set_pixel_safe(data, 15 + body_x, 21 + body_y, palette["y"])
	if armor_level > 1:
		_set_pixel_safe(data, 17 + body_x, 21 + body_y, palette["y"])
	if armor_level > 2:
		_set_pixel_safe(data, 18 + body_x, 22 + body_y, palette["y"])

	_draw_profile_head(data, palette, seed, _helmet_family(loadout, kit), helmet_art, layers, body_x + arm_lean, body_y, class_id)
	if str(kit.get("shoulderGuard", "")) == "galerus":
		_draw_retiarius_galerus(data, palette, support_shoulder)
	_draw_shield(data, palette, shield_style, frame, shield_art, support_arm_x, support_arm_y)
	if has_shield_support_arm:
		_draw_articulated_arm_segment(data, shield_support_elbow, shield_support_grip, far_palette, support_arm_width)
		_draw_shield_support_hand(data, far_palette, shield_support_grip)
	var weapon := "none" if str(gear.get("weapon", "")) == "__disarmed__" else _weapon_family(loadout, kit)
	if weapon != "none":
		# Use the same resolved torso lean and guard drop as the wrist, so the haft cannot drift away.
		var weapon_draw_frame := frame.duplicate(true)
		weapon_draw_frame["bodyY"] = body_y
		weapon_draw_frame["torsoLean"] = torso_lean
		_draw_weapon(data, weapon, palette, weapon_draw_frame, clampi(int(gear.get("weaponLevel", 0)), 0, 3))
	if has_two_handed_trident_arm:
		_draw_trident_support_hand(data, far_palette, trident_support_grip)
	if not loadout.get("offhandWeapon", {}).is_empty():
		_draw_offhand(data, str(loadout["offhandWeapon"].get("style", "")), palette, frame)
	_draw_class_signature(data, class_id, palette, body_x + 3, body_y)
	_draw_wear_and_scars(data, fighter, palette, body_x + 3, body_y)

	# Keep the Laquearius rib cue visible after articulated arms and equipment
	# have been layered. The school-authored "light" torso profile is unique to
	# Laquearius; these marks stay inside the rear rib footprint, not the joints.
	if torso_shape == "light" and physique_shape in ["lean", "athletic"]:
		var laquearius_chest_y := torso_top_y + body_y + mini(4, torso_height - 3)
		if physique_shape == "lean":
			_pixel_line(data, torso_left + 1, laquearius_chest_y + 1, torso_left + 1, laquearius_chest_y + 4, palette["a"])
			_pixel_line(data, torso_left + 2, laquearius_chest_y + 2, torso_left + 3, laquearius_chest_y + 4, palette["a"])
			_set_pixel_safe(data, torso_left + 1, laquearius_chest_y + 5, palette["a"])
			_set_pixel_safe(data, torso_left + 2, laquearius_chest_y + 4, palette["a"])
			_set_pixel_safe(data, torso_left + 5, laquearius_chest_y + 4, palette["a"])
			_set_pixel_safe(data, torso_left + 5, laquearius_chest_y + 5, palette["a"])
			# Two rear-to-front rib-edge pixels align with the taller athletic
			# form's highlight row while keeping this lean seam visibly darker.
			_pixel_line(data, torso_left + 4, laquearius_chest_y + 3, torso_left + 4, laquearius_chest_y + 4, palette["a"])
			_set_pixel_safe(data, torso_left + 5, laquearius_chest_y + 3, palette["a"])
		else:
			_pixel_line(data, torso_left + 1, laquearius_chest_y + 1, torso_left + 2, laquearius_chest_y + 2, palette["H"])
			_pixel_line(data, torso_left + 3, laquearius_chest_y + 1, torso_left + 3, laquearius_chest_y + 4, palette["H"])
			_pixel_line(data, torso_left + 4, laquearius_chest_y + 5, torso_left + 4, laquearius_chest_y + 6, palette["H"])
			_set_pixel_safe(data, torso_left + 5, laquearius_chest_y + 5, palette["H"])

	var wounded := bool(fighter.get("visualWounded", false))
	wounded = wounded or int(fighter.get("injured", 0)) > 0
	wounded = wounded or int(fighter.get("hp", 1)) < int(fighter.get("maxHp", 1))
	if wounded:
		_set_pixel_safe(data, 19 + body_x + arm_lean, 17 + body_y, palette["R"])
		_set_pixel_safe(data, 18 + body_x + arm_lean, 18 + body_y, palette["r"])
		_set_pixel_safe(data, 13 + body_x + arm_lean, 25 + body_y, palette["R"])

	var fit_top := GRID_H
	var fit_bottom := -1
	for fit_y in range(GRID_H):
		for fit_x in range(GRID_W):
			if data.get_pixel(fit_x, fit_y).a > 0.0:
				fit_top = mini(fit_top, fit_y)
				fit_bottom = maxi(fit_bottom, fit_y)
	data = _fit_silhouette(data, 32)
	if arm_guard_side in ["weapon", "both"] and fit_bottom >= fit_top:
		var fit_height := maxi(1, mini(32, fit_bottom - fit_top + 1))
		var fit_target_bottom := mini(fit_bottom, GRID_H - 2)
		var fit_target_top := fit_target_bottom - fit_height + 1
		var fit_span := maxi(1, fit_bottom - fit_top)
		var mapped_elbow := Vector2i(elbow.x, fit_target_top + int(round(float(elbow.y - fit_top) * float(fit_height - 1) / float(fit_span))))
		var mapped_wrist := Vector2i(wrist.x, fit_target_top + int(round(float(wrist.y - fit_top) * float(fit_height - 1) / float(fit_span))))
		_draw_profile_weapon_arm_guard(data, palette, arm_guard_style, mapped_elbow, mapped_wrist, arm_segment_width)

	# P285c persistent wound stain: after fitting, a wounded fighter keeps a
	# visible torso blood cluster on standing/combat frames (impact frames use
	# the P279/P282 gore below instead). Severe wounds (under half HP or at
	# least two injuries) add a short drip down the body. Existing blood
	# palette only, painted only on opaque fitted pixels; presentation only.
	if wounded and impact_index < 0:
		var wound_min_x := GRID_W - 1
		var wound_max_x := 0
		var wound_min_y := GRID_H - 1
		var wound_max_y := 0
		for wound_scan_y in range(GRID_H):
			for wound_scan_x in range(GRID_W):
				if data.get_pixel(wound_scan_x, wound_scan_y).a > 0.0:
					wound_min_x = mini(wound_min_x, wound_scan_x)
					wound_max_x = maxi(wound_max_x, wound_scan_x)
					wound_min_y = mini(wound_min_y, wound_scan_y)
					wound_max_y = maxi(wound_max_y, wound_scan_y)
		if wound_max_x >= wound_min_x and wound_max_y >= wound_min_y:
			var wound_center := Vector2i((wound_min_x + wound_max_x) / 2, wound_min_y + int(float(wound_max_y - wound_min_y) * 0.42))
			var wound_offsets: Array[Vector2i] = [Vector2i.ZERO, Vector2i(1, -1), Vector2i(-1, 0), Vector2i(2, 1), Vector2i(-2, 1), Vector2i(0, 1), Vector2i(1, 2), Vector2i(-1, 2)]
			for wound_i in range(wound_offsets.size()):
				var wound_point: Vector2i = wound_center + wound_offsets[wound_i]
				if wound_point.x >= 0 and wound_point.x < GRID_W and wound_point.y >= 0 and wound_point.y < GRID_H and data.get_pixel(wound_point.x, wound_point.y).a > 0.0:
					_set_pixel_safe(data, wound_point.x, wound_point.y, palette["R"] if wound_i % 3 == 0 else palette["r"])
			var wound_max_hp := maxi(1, int(fighter.get("maxHp", 1)))
			var wound_severe := float(int(fighter.get("hp", wound_max_hp))) / float(wound_max_hp) < 0.5 or int(fighter.get("injured", 0)) >= 2
			if wound_severe:
				for drip_step in range(1, 4):
					var drip_point := Vector2i(wound_center.x, wound_center.y + drip_step)
					if drip_point.y < 0 or drip_point.y >= GRID_H or data.get_pixel(drip_point.x, drip_point.y).a <= 0.0:
						break
					_set_pixel_safe(data, drip_point.x, drip_point.y, palette["r"])

	# P279/P281 impact gore: deterministic spray on the struck torso; hit frames
	# 0-2 draw seven flecks, stagger frames taper to five then three, and the
	# fall frames also drop a severed forearm on the ground beside the body.
	# Drawn after silhouette fitting, anchored to the fitted torso center, with
	# the existing blood palette entries so house colors are unchanged.
	if impact_index >= 0:
		var gore_min_x := GRID_W - 1
		var gore_max_x := 0
		var gore_min_y := GRID_H - 1
		var gore_max_y := 0
		for gore_scan_y in range(GRID_H):
			for gore_scan_x in range(GRID_W):
				if data.get_pixel(gore_scan_x, gore_scan_y).a > 0.0:
					gore_min_x = mini(gore_min_x, gore_scan_x)
					gore_max_x = maxi(gore_max_x, gore_scan_x)
					gore_min_y = mini(gore_min_y, gore_scan_y)
					gore_max_y = maxi(gore_max_y, gore_scan_y)
		if gore_max_x >= gore_min_x and gore_max_y >= gore_min_y:
			var gore_center := Vector2i((gore_min_x + gore_max_x) / 2, gore_min_y + int(float(gore_max_y - gore_min_y) * 0.45))
			var gore_offsets: Array[Vector2i] = [Vector2i.ZERO, Vector2i(1, -1), Vector2i(-1, 1), Vector2i(2, 0), Vector2i(-2, -1), Vector2i(0, 2), Vector2i(1, 1)]
			var gore_count := 3
			if impact_index <= 2:
				gore_count = 7
			elif impact_index <= 4:
				gore_count = 5
			for gore_i in range(gore_count):
				var gore_point: Vector2i = gore_center + gore_offsets[gore_i]
				_set_pixel_safe(data, gore_point.x, gore_point.y, palette["r"] if gore_i % 2 == 0 else palette["R"])
			if impact_index >= 4:
				# P282: severed forearm lying on the ground beside the fallen
				# fighter (cut end toward the body) plus an exposed gut wound
				# cluster at the waist; presentation only, no rules/object change.
				var severed_anchor := Vector2i(gore_center.x - 6, gore_max_y - 1)
				var severed_colors: Array = [palette["K"], palette["s"], palette["m"], palette["m"], palette["s"], palette["K"]]
				for severed_i in range(severed_colors.size()):
					_set_pixel_safe(data, severed_anchor.x + severed_i, severed_anchor.y, severed_colors[severed_i])
				_set_pixel_safe(data, severed_anchor.x + 2, severed_anchor.y - 1, palette["R"])
				_set_pixel_safe(data, severed_anchor.x + 3, severed_anchor.y - 1, palette["r"])
				_set_pixel_safe(data, gore_center.x, gore_center.y + 4, palette["s"])
				_set_pixel_safe(data, gore_center.x + 1, gore_center.y + 4, palette["m"])
				_set_pixel_safe(data, gore_center.x - 1, gore_center.y + 5, palette["R"])
				_set_pixel_safe(data, gore_center.x, gore_center.y + 5, palette["r"])
	if bool(fighter.get("visualArmorDamaged", false)):
		_pixel_line(data, 15 + body_x, 15 + body_y, 19 + body_x, 18 + body_y, palette["R"])
		_set_pixel_safe(data, 20 + body_x, 17 + body_y, palette["a"])
		_set_pixel_safe(data, 21 + body_x, 19 + body_y, palette["K"])
	if str(fighter.get("birthright", "")) == "titan":
		_set_pixel_safe(data, 12 + body_x + arm_lean, 14 + body_y, palette["y"])
		_set_pixel_safe(data, 25 + body_x + arm_lean, 14 + body_y, palette["y"])
		data = _scale_silhouette(data, 1.15, 1.14)
	if rival:
		data = _tint_rival(data)
	return data



func _profile_shoulder_width(physique: Dictionary) -> int:
	# P280: a six-pixel floor lets lean recruits stay narrower through the
	# shoulders than athletic recruits in the lightest schools; athletic starts at 8.
	return clampi(int(physique.get("shoulderSpan", 16)) - 7, 6, 13)


func _draw_profile_shoulder_mass(image: Image, palette: Dictionary, left: int, top: int, width: int, armor: String, bare_torso: bool, school_shape: String = "balanced", physique_shape: String = "athletic") -> void:
	# The shoulder silhouette now carries a school-authored mass/guard shape,
	# not just the same shoulder block tinted by each kit's house colours.
	var rows: Array
	if bare_torso:
		rows = [".KKKKKKKK..", "KSSMMMMMMMK", ".KSSMMMMK.."]
	elif armor in ["plate", "segment"]:
		rows = [".KKKKKKKK..", "KabbggbbggK", ".KbbgggbbK."]
	elif armor in ["scale", "mail", "lamellar", "mesh"]:
		rows = [".KKKKKKKK..", "KddcbbccddK", ".KddbccddK."]
	else:
		rows = [".KKKKKKKK..", "KddccccccddK", ".KddccccddK."]
	_stamp_scaled_rows(image, rows, left, top, palette, width, 0, 0, 0, 3)
	var forward := left + width - 1
	var rear := left
	var highlight: Color = palette["H"] if bare_torso else palette["g"]
	var midtone: Color = palette["s"] if bare_torso else palette["b"]
	var shadow: Color = palette["s"] if bare_torso else palette["a"]
	match school_shape:
		"blocky", "broad", "braced":
			_pixel_line(image, rear + 1, top + 1, rear + 2, top + 3, palette["K"])
			_pixel_line(image, forward - 2, top + 1, forward - 1, top + 3, highlight)
			_set_pixel_safe(image, forward - 2, top + 2, midtone)
		"forward", "loaded", "draw":
			_pixel_line(image, forward - 4, top, forward, top + 2, highlight)
			_pixel_line(image, forward - 3, top + 2, forward - 1, top + 3, palette["K"])
			_set_pixel_safe(image, forward - 1, top + 1, midtone)
		"sloped", "narrow", "tapered":
			_pixel_line(image, rear + 2, top + 2, forward - 1, top, highlight)
			_pixel_line(image, rear + 3, top + 3, forward - 2, top + 1, palette["K"])
		"asymmetric", "mantled", "loose":
			_pixel_line(image, rear, top + 1, rear + 1, top + 3, palette["K"])
			_stamp(image, [".KK", "Kuw", ".Kw"], rear, top, palette)
			_set_pixel_safe(image, forward - 1, top + 1, highlight)
		"mobile", "rounded":
			_pixel_line(image, rear + 2, top + 2, rear + 3, top, highlight)
			_pixel_line(image, forward - 2, top, forward - 1, top + 2, highlight)
			_set_pixel_safe(image, forward - 2, top + 3, midtone)
		"massive":
			_pixel_line(image, rear + 1, top, forward - 1, top, palette["K"])
			_pixel_line(image, rear + 1, top + 3, forward - 1, top + 3, midtone)
			_set_pixel_safe(image, forward - 1, top + 1, highlight)
		"fortress":
			_pixel_line(image, rear + 1, top + 1, forward - 1, top + 1, palette["K"])
			_pixel_line(image, rear + 2, top + 2, forward - 2, top + 2, highlight)
			_pixel_line(image, rear + 2, top + 3, forward - 2, top + 3, palette["a"])
			_set_pixel_safe(image, left + int(width / 2), top, palette["y"])
		"layered":
			_pixel_line(image, rear + 2, top + 1, forward - 2, top + 1, palette["g"])
			_pixel_line(image, rear + 3, top + 2, forward - 1, top + 2, palette["a"])
			_set_pixel_safe(image, rear + 2, top + 3, palette["y"])
		_:
			_pixel_line(image, left + 2, top + 1, forward - 2, top + 1, palette["K"])
	if width >= 9 and school_shape not in ["narrow", "mobile", "loose"]:
		_pixel_line(image, left + 2, top + 1, left + width - 3, top + 1, palette["K"])
	var shoulder_center := left + int(width / 2)
	match physique_shape:
		"lean":
			_pixel_line(image, left + 1, top + 2, left + 2, top + 3, palette["K"])
			_set_pixel_safe(image, forward - 2, top, highlight)
		"athletic":
			_pixel_line(image, left + 2, top + 2, left + 3, top + 1, highlight)
			_pixel_line(image, forward - 3, top + 1, forward - 2, top + 2, midtone)
		"stocky":
			_pixel_line(image, left + 1, top + 3, forward - 1, top + 3, shadow)
			_set_pixel_safe(image, shoulder_center, top + 1, highlight)
		"heavy":
			_pixel_line(image, left + 1, top + 2, forward - 1, top + 2, midtone)
			_pixel_line(image, left + 2, top + 3, forward - 2, top + 3, shadow)


func _draw_profile_pelvis(image: Image, palette: Dictionary, left: int, top: int, width: int, armor: String, bare_torso: bool, school_shape: String = "balanced", physique_shape: String = "athletic") -> void:
	# Distinct hip bridges support the stance: locked plate, tapered runner,
	# mobile twist, broad hunter, and the compact pugilist centre of mass.
	var rows: Array
	if bare_torso:
		rows = [".KKKKKK.", "KSSMMMMK", ".KSSSSK."]
	elif armor in ["plate", "segment"]:
		rows = [".KKKKKK.", "KbbggbbK", ".KbbbK."]
	elif armor in ["scale", "mail", "lamellar", "mesh"]:
		rows = [".KKKKKK.", "KbbccbbK", ".KbbbbK."]
	else:
		rows = [".KKKKKK.", "KddccddK", ".KddddK."]
	_stamp_scaled_rows(image, rows, left, top, palette, clampi(width, 7, 10), 0, 0, 0, 3)
	var safe_width := clampi(width, 7, 10)
	var center := left + int(safe_width / 2)
	var rear := left
	var forward := left + safe_width - 1
	var highlight: Color = palette["H"] if bare_torso else palette["g"]
	var shadow: Color = palette["s"] if bare_torso else palette["a"]
	match school_shape:
		"braced", "square", "locked":
			_pixel_line(image, rear + 1, top + 1, rear + 2, top + 3, shadow)
			_pixel_line(image, forward - 2, top + 1, forward - 1, top + 3, highlight)
			_pixel_line(image, center - 1, top + 2, center + 1, top + 2, shadow)
		"tapered", "narrow", "slim", "lean":
			_pixel_line(image, center, top, center, top + 3, highlight)
			_set_pixel_safe(image, center - 2, top + 2, shadow)
			_set_pixel_safe(image, center + 2, top + 2, shadow)
		"twisted", "asymmetric", "wrapped":
			_pixel_line(image, rear + 1, top + 1, center, top + 3, highlight)
			_pixel_line(image, center, top + 3, forward - 1, top + 1, shadow)
		"wide", "heavy":
			_pixel_line(image, rear, top + 2, rear + 2, top + 3, shadow)
			_pixel_line(image, forward - 2, top + 3, forward, top + 2, highlight)
			_pixel_line(image, center - 2, top + 1, center + 2, top + 1, palette["K"])
		"compact", "guarded":
			_pixel_line(image, center - 2, top + 2, center + 2, top + 2, highlight)
			_set_pixel_safe(image, center, top + 3, shadow)
		"sealed":
			_pixel_line(image, rear + 1, top + 2, center - 1, top + 3, palette["K"])
			_pixel_line(image, center + 1, top + 3, forward - 1, top + 2, highlight)
			_pixel_line(image, center - 1, top + 1, center + 1, top + 1, shadow)
		"mobile", "spring", "runner", "hunter", "ranged":
			_pixel_line(image, rear + 2, top + 1, center - 1, top + 3, highlight)
			_pixel_line(image, center + 1, top + 3, forward - 2, top + 1, shadow)
		_:
			_pixel_line(image, left + 2, top + 1, left + maxi(3, safe_width - 3), top + 1, palette["K"])
	var hip_center := left + int(safe_width / 2)
	match physique_shape:
		"lean":
			_pixel_line(image, hip_center, top, hip_center, top + 3, highlight)
			_set_pixel_safe(image, hip_center - 2, top + 2, shadow)
		"athletic":
			_pixel_line(image, rear + 2, top + 1, hip_center, top + 3, highlight)
			_pixel_line(image, hip_center, top + 3, forward - 2, top + 1, shadow)
		"stocky":
			_pixel_line(image, rear + 1, top + 2, forward - 1, top + 2, highlight)
			_set_pixel_safe(image, hip_center, top + 3, shadow)
		"heavy":
			_pixel_line(image, rear + 1, top + 1, forward - 1, top + 1, shadow)
			_pixel_line(image, rear + 1, top + 3, forward - 1, top + 3, highlight)


func _draw_profile_leg_planes(image: Image, palette: Dictionary, leg_x: int, leg_y: int, leg_width: int, leg_height: int, knee_bend: int, foot_lift: int, near_leg: bool, armored: bool, school_shape: String = "balanced", physique_shape: String = "athletic") -> void:
	# Preserve the planted ankle, but let the school change knee mass and shin line.
	var knee_y := leg_y + clampi(int(round(float(leg_height) * 0.54)), 4, maxi(4, leg_height - 3))
	var side := 1 if near_leg else -1
	var knee_bias := 0
	match school_shape:
		"pillar", "planted", "braced":
			knee_bias = -1 if not near_leg else 0
		"locked":
			knee_bias = -1
		"mobile", "spring", "runner", "hunter":
			knee_bias = 1 if near_leg else 0
		"long", "ranged":
			knee_bias = -1
		"heavy":
			knee_bias = 1
	var knee_x := clampi(leg_x + int(leg_width / 2) + knee_bend + knee_bias, 0, GRID_W - 1)
	var joint_light: Color = palette["g"] if armored else palette["H"]
	var joint_mid: Color = palette["b"] if armored else palette["s"]
	var joint_shadow: Color = palette["a"] if armored else palette["u"]
	_set_pixel_safe(image, knee_x, knee_y - 1, joint_light)
	_pixel_line(image, knee_x - 1, knee_y, knee_x + 1, knee_y, joint_mid)
	_set_pixel_safe(image, knee_x + side, knee_y + 1, joint_shadow)
	var shin_start := Vector2i(knee_x + side, knee_y + 2)
	var ankle_x := clampi(leg_x + int(leg_width / 2) + knee_bend, 0, GRID_W - 1)
	var ankle_y := clampi(leg_y + leg_height - 2 + foot_lift, 0, GRID_H - 1)
	_pixel_line(image, shin_start.x, shin_start.y, ankle_x + side, ankle_y, joint_shadow)
	_set_pixel_safe(image, ankle_x + side + 1, ankle_y - 1, joint_light)
	match school_shape:
		"pillar", "planted":
			_pixel_line(image, knee_x + side, knee_y + 2, ankle_x + side, ankle_y - 1, joint_light)
			_set_pixel_safe(image, knee_x - side, knee_y + 2, joint_shadow)
		"locked":
			_pixel_line(image, knee_x - 1, knee_y + 1, knee_x - 1, ankle_y - 1, joint_shadow)
			_pixel_line(image, knee_x + 1, knee_y + 1, ankle_x + 1, ankle_y - 1, joint_light)
			_set_pixel_safe(image, knee_x, knee_y + 2, joint_mid)
		"mobile", "spring", "runner", "hunter":
			_set_pixel_safe(image, knee_x + side * 2, knee_y, joint_light)
			_pixel_line(image, knee_x + side, knee_y + 3, ankle_x, ankle_y - 1, joint_mid)
			_set_pixel_safe(image, ankle_x + side, ankle_y, joint_shadow)
		"long", "ranged":
			_pixel_line(image, knee_x - side, knee_y + 1, ankle_x - side, ankle_y - 2, joint_shadow)
			_set_pixel_safe(image, ankle_x + side, ankle_y - 1, joint_light)
		"heavy", "braced":
			_pixel_line(image, knee_x - 1, knee_y - 1, knee_x + 1, knee_y - 1, joint_light)
			_pixel_line(image, knee_x, knee_y + 2, ankle_x + side, ankle_y - 1, joint_shadow)
		_:
			_set_pixel_safe(image, knee_x, knee_y + 2, joint_shadow)
	match physique_shape:
		"lean":
			_pixel_line(image, knee_x + side, knee_y + 2, ankle_x + side, ankle_y - 2, joint_shadow)
			_set_pixel_safe(image, ankle_x, ankle_y - 1, joint_light)
		"athletic":
			_set_pixel_safe(image, knee_x + side * 2, knee_y + 1, joint_light)
			_pixel_line(image, knee_x + side, knee_y + 2, ankle_x, ankle_y - 2, joint_mid)
		"stocky":
			_pixel_line(image, knee_x - 2, knee_y, knee_x + 2, knee_y, joint_mid)
			_set_pixel_safe(image, ankle_x + side * 2, ankle_y - 1, joint_shadow)
		"heavy":
			_pixel_line(image, knee_x - 2, knee_y - 1, knee_x + 2, knee_y - 1, joint_light)
			_pixel_line(image, knee_x + side, knee_y + 2, ankle_x + side * 2, ankle_y - 1, joint_shadow)


func _draw_profile_torso_identity(image: Image, palette: Dictionary, school_shape: String, left: int, top: int, width: int, height: int, physique_shape: String = "athletic") -> void:
	# Small anatomy/material cues sit within the existing chest footprint and never move joints.
	if width < 6 or height < 7:
		return
	var center := left + int(width / 2)
	var right := left + width - 1
	var chest_y := top + mini(4, height - 3)
	match school_shape:
		"ribbed", "bare":
			_pixel_line(image, left + 2, chest_y, center - 1, chest_y + 1, palette["s"])
			_pixel_line(image, center + 1, chest_y + 1, right - 2, chest_y, palette["H"])
			_set_pixel_safe(image, center, chest_y + 2, palette["s"])
		"compressed", "loaded", "heavy":
			_pixel_line(image, left + 2, chest_y, right - 2, chest_y, palette["a"])
			_pixel_line(image, left + 3, chest_y + 2, right - 3, chest_y + 2, palette["g"])
		"twisted", "asymmetric", "flex":
			_pixel_line(image, left + 2, chest_y, center, chest_y + 2, palette["a"])
			_pixel_line(image, center, chest_y + 2, right - 2, chest_y + 1, palette["g"])
		"open", "draw", "light":
			_pixel_line(image, left + 2, chest_y + 1, left + 2, chest_y + 3, palette["s"])
			_pixel_line(image, center + 1, chest_y, right - 2, chest_y + 2, palette["H"])
		"reinforced", "plate", "lamellar":
			_set_pixel_safe(image, left + 2, chest_y, palette["g"])
			_set_pixel_safe(image, right - 2, chest_y, palette["g"])
			_pixel_line(image, center, chest_y, center, chest_y + 3, palette["a"])
		"hoplite":
			_pixel_line(image, left + 2, chest_y, center, chest_y + 2, palette["g"])
			_pixel_line(image, center, chest_y + 2, right - 2, chest_y, palette["a"])
			_set_pixel_safe(image, center, chest_y + 3, palette["y"])
		"rough":
			_set_pixel_safe(image, left + 2, chest_y + 1, palette["u"])
			_set_pixel_safe(image, left + 3, chest_y + 2, palette["w"])
			_set_pixel_safe(image, right - 2, chest_y + 1, palette["a"])
		_:
			_pixel_line(image, left + 2, chest_y, right - 2, chest_y, palette["g"])
	match physique_shape:
		"lean":
			_pixel_line(image, left + 2, chest_y + 1, center - 1, chest_y + 3, palette["s"])
			_set_pixel_safe(image, right - 2, chest_y + 1, palette["H"])

		"athletic":
			_pixel_line(image, left + 2, chest_y, center, chest_y + 2, palette["H"])
			_pixel_line(image, center, chest_y + 2, right - 2, chest_y, palette["g"])

		"stocky":
			_pixel_line(image, left + 2, chest_y + 2, right - 2, chest_y + 2, palette["a"])
			_set_pixel_safe(image, center, chest_y + 1, palette["g"])
		"heavy":
			_pixel_line(image, left + 1, chest_y, right - 1, chest_y, palette["a"])
			_pixel_line(image, left + 2, chest_y + 3, right - 2, chest_y + 3, palette["g"])




func _profile_shadow_palette(palette: Dictionary) -> Dictionary:
	var shadow := palette.duplicate()
	for key in ["S", "M", "H", "s", "m", "h", "u", "v", "w", "d", "c", "l", "a", "b", "g", "1", "2", "3", "r", "R", "y"]:
		if shadow.has(key) and shadow[key] is Color:
			var base_color: Color = shadow[key]
			shadow[key] = base_color.darkened(0.25)
	return shadow


func _draw_profile_head(image: Image, palette: Dictionary, seed: int, helmet_style: String, helmet_art: Dictionary, layers: Dictionary, body_x: int = 0, body_y: int = 0, school_id: String = "") -> void:
	# A compact cranial wedge, brow, nose bridge and jaw avoid the oversized spherical head.
	# P280: crown row removed and face stamped one pixel lower, so the head
	# silhouette sits one pixel smaller while chin/jaw anchoring is preserved.
	var face_rows := [
		".KHHMMK.", "KHHMMMMK", "KMMMMMMK",
		".KMMMMK.", "..KSSK.."
	]
	var head_x := 14 + body_x
	var head_y := 4 + body_y
	_stamp(image, face_rows, head_x, head_y + 1, palette)
	if helmet_style == "none":
		_stamp_scaled_rows(image, layers.get("hair", []), head_x + 1, head_y - 1, palette, 8, 0, 0, 0, 6)
		_draw_personal_hair(image, palette, seed, head_x, head_y)
	else:
		var helmet_rows: Variant = helmet_art.get(helmet_style, helmet_art.get("crest", []))
		_stamp_scaled_rows(image, helmet_rows, head_x, body_y + 1, palette, 8, 0, 0, 0, 6)
		if helmet_style != "hood":
			# A tiny hard highlight gives the iron crown a readable light-facing plane at 32x40.
			_pixel_line(image, head_x + 1, head_y + 1, head_x + 3, head_y, palette["k"])
			_set_pixel_safe(image, head_x + 4, head_y + 1, palette["j"])
		if helmet_style != "hood":
			# One recessed eye slit follows the opponent-facing plane of the face.
			_pixel_line(image, head_x + 5, head_y + 3, head_x + 6, head_y + 3, palette["#"])
			_set_pixel_safe(image, head_x + 7, head_y + 4, palette["g"])
			_pixel_line(image, head_x + 1, head_y + 7, head_x + 5, head_y + 7, palette["a"])
		# Each helmet family gets a distinct edge profile rather than the same rounded cap.
		match helmet_style:
			"crest":
				# Murmillo fish-fin ridge sweeps backward above the brow; the open cheek stays visible.
				_pixel_line(image, head_x - 5, head_y - 2, head_x - 1, head_y - 6, palette["K"])
				_pixel_line(image, head_x - 1, head_y - 6, head_x + 5, head_y - 4, palette["K"])
				_pixel_line(image, head_x - 4, head_y - 2, head_x + 3, head_y - 3, palette["g"])
				_pixel_line(image, head_x + 3, head_y - 3, head_x + 8, head_y - 2, palette["K"])
				_pixel_line(image, head_x - 1, head_y - 1, head_x + 4, head_y - 2, palette["g"])
			"high":
				_pixel_line(image, head_x - 1, head_y - 1, head_x + 2, head_y - 5, palette["K"])
				_pixel_line(image, head_x + 2, head_y - 5, head_x + 7, head_y - 2, palette["b"])
			"attic":
				_pixel_line(image, head_x - 1, head_y + 1, head_x + 4, head_y - 1, palette["K"])
				_pixel_line(image, head_x + 4, head_y - 1, head_x + 8, head_y + 1, palette["g"])
				_pixel_line(image, head_x + 7, head_y + 4, head_x + 8, head_y + 8, palette["K"])
			"nasal":
				_pixel_line(image, head_x + 7, head_y + 2, head_x + 8, head_y + 7, palette["K"])
				_set_pixel_safe(image, head_x + 8, head_y + 4, palette["g"])
			"kabuto":
				_pixel_line(image, head_x + 1, head_y + 1, head_x - 2, head_y - 2, palette["K"])
				_pixel_line(image, head_x - 2, head_y - 2, head_x + 2, head_y - 1, palette["g"])
				_pixel_line(image, head_x + 6, head_y + 6, head_x + 9, head_y + 9, palette["K"])
				_pixel_line(image, head_x + 2, head_y + 7, head_x + 6, head_y + 8, palette["b"])
			"closed":
				# Secutor mask closes the cheek and drops into a long throat/neck guard.
				_pixel_line(image, head_x + 6, head_y + 4, head_x + 9, head_y + 7, palette["K"])
				_pixel_line(image, head_x + 9, head_y + 7, head_x + 8, head_y + 11, palette["K"])
				_pixel_line(image, head_x + 3, head_y + 9, head_x + 8, head_y + 11, palette["K"])
				_pixel_line(image, head_x + 7, head_y + 7, head_x + 8, head_y + 9, palette["b"])
			"open":
				_pixel_line(image, head_x + 3, head_y + 1, head_x + 8, head_y + 1, palette["K"])
			"hood":
				_pixel_line(image, head_x - 1, head_y + 2, head_x + 1, head_y + 7, palette["u"])
				_pixel_line(image, head_x + 1, head_y + 7, head_x + 7, head_y + 8, palette["u"])
		if helmet_style != "none":
			_draw_helmet_personality(image, palette, seed, helmet_style, head_x, head_y)
	_draw_face_details(image, palette, seed, helmet_style, body_x, body_y)
	_draw_school_head_accent(image, palette, school_id, head_x, head_y)


func _draw_school_head_accent(image: Image, palette: Dictionary, school_id: String, head_x: int, head_y: int) -> void:
	# Authored pixels break up schools that share helmet families or fight bareheaded.
	# All accents stay on the original 32×40 grid and mirror with the fighter sprite.
	var profiles: Dictionary = templates.get("schoolHeadAccents", {})
	var profile: Dictionary = profiles.get(school_id, {})
	var pixels: Array = profile.get("pixels", [])
	for pixel_data in pixels:
		if not (pixel_data is Array) or pixel_data.size() < 3:
			continue
		var color_key := str(pixel_data[2])
		if not palette.has(color_key):
			continue
		_set_pixel_safe(image, head_x + int(pixel_data[0]), head_y + int(pixel_data[1]), palette[color_key])


func _draw_armor_finish(image: Image, palette: Dictionary, armor: String, left: int, top: int, width: int, height: int) -> void:
	var right := left + width - 1
	var center := left + int(width / 2)
	match armor:
		"plate":
			# A shaped breastplate: rolled rim, raised sternum and paired hammered rivets.
			_pixel_line(image, left + 1, top + 1, center - 1, top + 2, palette["g"])
			_pixel_line(image, center + 1, top + 2, right - 1, top + 1, palette["b"])
			_pixel_line(image, left + 1, top + 2, left + 1, top + height - 2, palette["a"])
			_pixel_line(image, right - 1, top + 2, right - 1, top + height - 2, palette["g"])
			for rivet_x in [left + 2, right - 2]:
				_set_pixel_safe(image, rivet_x, top + 2, palette["g"])
				_set_pixel_safe(image, rivet_x, top + 5, palette["b"])
			_pixel_line(image, center, top + 2, center, top + mini(5, height - 2), palette["g"])
			_set_pixel_safe(image, center - 1, top + 4, palette["a"])
			_set_pixel_safe(image, center + 1, top + 4, palette["a"])
			if height > 6:
				_pixel_line(image, left + 2, top + height - 2, right - 2, top + height - 2, palette["a"])
		"segment":
			# Three overlapping horizontal lames with a dark joint under each bright edge.
			for row in range(1, height - 1, 2):
				_pixel_line(image, left + 1, top + row, right - 1, top + row, palette["g"] if row == 1 else palette["b"])
				_pixel_line(image, left + 2, top + row + 1, right - 2, top + row + 1, palette["a"])
			for rivet_x in [left + 2, right - 2]:
				_set_pixel_safe(image, rivet_x, top + 2, palette["g"])
		"scale", "lamellar":
			# Small overlapping scale rows; alternating highlights and shadow notches give each plate volume.
			for row in range(1, height - 1, 2):
				var stagger := 1 if row % 4 == 1 else 0
				for column in range(1 + stagger, width - 1, 3):
					_set_pixel_safe(image, left + column, top + row, palette["g"])
					_set_pixel_safe(image, left + mini(width - 2, column + 1), top + row + 1, palette["b"])
					_set_pixel_safe(image, left + mini(width - 2, column + 2), top + row + 1, palette["a"])
		"mail":
			# Alternating chain rings replace the old sparse three-pixel sparkle row.
			for row in range(1, height - 1, 2):
				var stagger := row % 4 == 1
				for column in range(1 + int(stagger), width - 1, 2):
					_set_pixel_safe(image, left + column, top + row, palette["k"])
					_set_pixel_safe(image, left + mini(width - 2, column + 1), top + row + 1, palette["i"])
		"leather", "hide":
			# Stitched seams, worn grain and brass lacing are kept to deliberate pixel clusters.
			_pixel_line(image, left + 1, top + 2, left + 1, top + height - 2, palette["u"])
			_pixel_line(image, left + 2, top + 2, right - 2, top + height - 2, palette["w"])
			_pixel_line(image, right - 2, top + 2, right - 2, top + height - 2, palette["b"])
			for rivet_y in range(3, height - 1, 3):
				_set_pixel_safe(image, center, top + rivet_y, palette["g"])
		"mesh":
			for row in range(1, height - 1, 2):
				for column in range(1, width - 1, 2):
					_set_pixel_safe(image, left + column, top + row, palette["w"])
					_set_pixel_safe(image, left + column + 1, top + row + 1, palette["u"])

func _draw_profile_armor_finish(image: Image, palette: Dictionary, armor: String, left: int, top: int, width: int, height: int) -> void:
	# A side-lit breastplate has one rear shadow edge and one forward-facing metal edge.
	if width < 5 or height < 5:
		return
	var rear_edge := left
	var forward_edge := left + width - 1
	_pixel_line(image, rear_edge, top + 1, rear_edge, top + height - 2, palette["u"])
	_pixel_line(image, forward_edge, top + 1, forward_edge, top + height - 2, palette["g"])
	_pixel_line(image, forward_edge - 1, top + 3, forward_edge - 1, top + height - 3, palette["b"])
	_set_pixel_safe(image, forward_edge, top + 2, palette["k"])
	if armor in ["plate", "segment"]:
		_set_pixel_safe(image, forward_edge - 1, top + 5, palette["g"])
		_set_pixel_safe(image, forward_edge - 1, top + 8, palette["a"])
	elif armor in ["mail", "mesh"]:
		_pixel_line(image, forward_edge - 2, top + 2, forward_edge - 2, top + height - 2, palette["j"])
	else:
		_pixel_line(image, forward_edge - 1, top + 2, forward_edge - 1, top + height - 2, palette["w"])


func _draw_bare_torso_finish(image: Image, palette: Dictionary, left: int, top: int, width: int, height: int) -> void:
	# Pugilists expose a sculpted ribcage and abdominal line rather than a generic tunic block.
	var center := left + int(width / 2)
	var chest_y := top + mini(4, height - 2)
	_pixel_line(image, left + 2, chest_y, center - 1, chest_y + 1, palette["s"])
	_pixel_line(image, center + 1, chest_y + 1, left + width - 3, chest_y, palette["s"])
	_set_pixel_safe(image, center - 1, chest_y - 1, palette["H"])
	_set_pixel_safe(image, center + 1, chest_y - 1, palette["H"])
	var abdomen_y := top + mini(7, height - 2)
	_set_pixel_safe(image, center, abdomen_y, palette["s"])
	_set_pixel_safe(image, center - 1, abdomen_y + 1, palette["H"])
	_set_pixel_safe(image, center + 1, abdomen_y + 1, palette["H"])

func _draw_tunic_finish(image: Image, palette: Dictionary, left: int, top: int, width: int, height: int) -> void:
	# Leather harness and tunic receive a stitched neckline, side seam and a restrained house clasp.
	var right := left + width - 1
	var center := left + int(width / 2)
	_pixel_line(image, left + 2, top + 1, center - 1, top + 2, palette["l"])
	_pixel_line(image, center + 1, top + 2, right - 2, top + 1, palette["l"])
	_pixel_line(image, left + 1, top + 4, left + 1, top + height - 3, palette["d"])
	_pixel_line(image, right - 1, top + 4, right - 1, top + height - 3, palette["d"])
	_set_pixel_safe(image, center, top + mini(8, height - 2), palette["y"])
	_set_pixel_safe(image, center + 1, top + mini(8, height - 2), palette["g"])

func _draw_personal_hair(image: Image, palette: Dictionary, seed: int, head_x: int, head_y: int) -> void:
	# Personal hair silhouettes stay inside the established head contour so they
	# add identity without making an unhelmeted head larger than the body contract.
	var hair_dark: Color = palette["1"]
	var hair_mid: Color = palette["2"]
	var hair_light: Color = palette["3"]
	match posmod(seed >> 6, 8):
		0:
			# Swept-back crop: a stepped rear edge and a clean crown.
			_pixel_line(image, head_x - 2, head_y + 1, head_x - 1, head_y - 1, hair_dark)
			_pixel_line(image, head_x - 1, head_y - 1, head_x + 2, head_y - 1, hair_mid)
			_set_pixel_safe(image, head_x - 2, head_y + 2, hair_dark)
		1:
			# A tied knot is suggested by two crown pixels and a short tie.
			_set_pixel_safe(image, head_x + 1, head_y - 1, hair_dark)
			_set_pixel_safe(image, head_x + 2, head_y - 1, hair_mid)
			_pixel_line(image, head_x + 2, head_y, head_x + 4, head_y, hair_dark)
		2:
			# Braided rear edge uses a stepped, alternating three-tone strand.
			_pixel_line(image, head_x - 2, head_y + 1, head_x - 2, head_y + 3, hair_dark)
			_set_pixel_safe(image, head_x - 1, head_y + 2, hair_light)
			_set_pixel_safe(image, head_x - 2, head_y + 3, hair_mid)
		3:
			# Short raised crest runs forward along the crown.
			_pixel_line(image, head_x + 1, head_y - 1, head_x + 4, head_y - 1, hair_dark)
			_pixel_line(image, head_x + 4, head_y - 1, head_x + 5, head_y, hair_mid)
			_set_pixel_safe(image, head_x + 4, head_y, hair_light)
		4:
			# Loose rear locks break the otherwise straight back-of-head line.
			_pixel_line(image, head_x - 2, head_y + 1, head_x - 2, head_y + 3, hair_dark)
			_pixel_line(image, head_x - 2, head_y + 3, head_x, head_y + 3, hair_mid)
			_set_pixel_safe(image, head_x - 1, head_y + 2, hair_light)
		5:
			# A compact bun and tie sit behind the crown, inside the hair mass.
			_pixel_line(image, head_x - 2, head_y, head_x - 1, head_y - 1, hair_dark)
			_pixel_line(image, head_x - 1, head_y - 1, head_x, head_y, hair_mid)
			_set_pixel_safe(image, head_x - 2, head_y + 1, hair_light)
			_set_pixel_safe(image, head_x - 1, head_y + 2, hair_dark)
		6:
			# Tight curls use separated clusters and a three-tone highlight.
			_set_pixel_safe(image, head_x - 2, head_y - 1, hair_dark)
			_set_pixel_safe(image, head_x, head_y - 1, hair_mid)
			_set_pixel_safe(image, head_x + 2, head_y, hair_dark)
			_set_pixel_safe(image, head_x - 1, head_y + 1, hair_light)
			_set_pixel_safe(image, head_x + 1, head_y + 1, hair_dark)
		_:
			# Forward fringe and a short sideburn keep the cheek and jaw open.
			_pixel_line(image, head_x - 1, head_y - 1, head_x + 3, head_y - 1, hair_dark)
			_pixel_line(image, head_x + 3, head_y - 1, head_x + 4, head_y, hair_mid)
			_set_pixel_safe(image, head_x - 2, head_y + 2, hair_dark)


func _draw_helmet_personality(image: Image, palette: Dictionary, seed: int, helmet_style: String, head_x: int, head_y: int) -> void:
	# Small rivet, crest and seam variations personalize each fighter without changing school equipment.
	var variant := posmod(seed >> 9, 4)
	match helmet_style:
		"crest", "high", "attic", "kabuto":
			match variant:
				0:
					_pixel_line(image, head_x - 1, head_y - 2, head_x + 2, head_y - 3, palette["y"])
				1:
					_pixel_line(image, head_x, head_y - 4, head_x + 3, head_y - 3, palette["g"])
				2:
					_set_pixel_safe(image, head_x + 5, head_y - 1, palette["b"])
					_set_pixel_safe(image, head_x + 6, head_y, palette["g"])
				_:
					_pixel_line(image, head_x + 2, head_y + 1, head_x + 5, head_y + 1, palette["y"])
		"closed", "nasal":
			match variant:
				0:
					_set_pixel_safe(image, head_x + 5, head_y + 5, palette["g"])
					_set_pixel_safe(image, head_x + 5, head_y + 7, palette["b"])
				1:
					_pixel_line(image, head_x + 6, head_y + 5, head_x + 8, head_y + 8, palette["b"])
				2:
					_pixel_line(image, head_x + 4, head_y + 2, head_x + 7, head_y + 2, palette["y"])
				_:
					_set_pixel_safe(image, head_x + 3, head_y + 4, palette["y"])
					_set_pixel_safe(image, head_x + 4, head_y + 5, palette["g"])
		"open":
			match variant:
				0:
					_set_pixel_safe(image, head_x + 3, head_y + 1, palette["y"])
					_set_pixel_safe(image, head_x + 4, head_y + 1, palette["g"])
				1:
					_pixel_line(image, head_x + 2, head_y + 2, head_x + 5, head_y + 2, palette["b"])
				2:
					_set_pixel_safe(image, head_x + 3, head_y + 6, palette["g"])
				_:
					_pixel_line(image, head_x + 1, head_y + 2, head_x + 2, head_y + 3, palette["y"])
		"hood":
			match variant:
				0:
					_pixel_line(image, head_x + 2, head_y + 2, head_x + 5, head_y + 2, palette["w"])
				1:
					_set_pixel_safe(image, head_x + 6, head_y + 5, palette["g"])
				2:
					_pixel_line(image, head_x + 1, head_y + 7, head_x + 4, head_y + 7, palette["u"])
				_:
					_set_pixel_safe(image, head_x + 4, head_y + 3, palette["y"])


func _draw_face_details(image: Image, palette: Dictionary, seed: int, helmet_style: String, body_x: int = 0, body_y: int = 0) -> void:
	if helmet_style not in ["none", "open", "hood"]:
		return
	var face_x := 14 + body_x
	var face_y := 4 + body_y
	# One opponent-facing eye, a projecting nose and a jawline replace the old frontal pair.
	_set_pixel_safe(image, face_x + 5, face_y + 3, palette["u"])
	_set_pixel_safe(image, face_x + 6, face_y + 3, palette["v"])
	_set_pixel_safe(image, face_x + 6, face_y + 4, palette["#"])
	_set_pixel_safe(image, face_x + 8, face_y + 5, palette["H"])
	_set_pixel_safe(image, face_x + 9, face_y + 5, palette["s"])
	_set_pixel_safe(image, face_x + 7, face_y + 6, palette["u"])
	match posmod(seed, 8):
		0:
			# Split moustache and pointed beard.
			_pixel_line(image, face_x + 4, face_y + 6, face_x + 6, face_y + 6, palette["1"])
			_set_pixel_safe(image, face_x + 6, face_y + 7, palette["2"])
			_set_pixel_safe(image, face_x + 7, face_y + 7, palette["1"])
		1:
			# Full close-cropped beard with a lighter chin break.
			_pixel_line(image, face_x + 4, face_y + 6, face_x + 7, face_y + 6, palette["1"])
			_pixel_line(image, face_x + 5, face_y + 7, face_x + 7, face_y + 7, palette["2"])
		2:
			# Weathered cheek scar and stubble, leaving the jaw readable.
			_pixel_line(image, face_x + 5, face_y + 4, face_x + 6, face_y + 6, palette["r"])
			_set_pixel_safe(image, face_x + 7, face_y + 6, palette["1"])
		3:
			# Short moustache and a single jaw shadow.
			_set_pixel_safe(image, face_x + 5, face_y + 6, palette["1"])
			_set_pixel_safe(image, face_x + 7, face_y + 7, palette["s"])
		4:
			# Longer forked beard with a clean gap under the lower lip.
			_pixel_line(image, face_x + 4, face_y + 6, face_x + 7, face_y + 6, palette["1"])
			_set_pixel_safe(image, face_x + 5, face_y + 8, palette["2"])
			_set_pixel_safe(image, face_x + 7, face_y + 8, palette["1"])
		5:
			# Heavy moustache and a close jaw shadow.
			_pixel_line(image, face_x + 3, face_y + 6, face_x + 8, face_y + 6, palette["1"])
			_pixel_line(image, face_x + 4, face_y + 7, face_x + 7, face_y + 7, palette["2"])
		6:
			# A cheek scar and a bare chin distinguish a clean-shaven veteran.
			_pixel_line(image, face_x + 4, face_y + 4, face_x + 6, face_y + 6, palette["r"])
			_set_pixel_safe(image, face_x + 7, face_y + 8, palette["s"])
		_:
			# A short chin strap and rear sideburn frame a narrow jaw.
			_pixel_line(image, face_x + 3, face_y + 6, face_x + 4, face_y + 7, palette["1"])
			_pixel_line(image, face_x + 4, face_y + 7, face_x + 7, face_y + 7, palette["2"])
			_set_pixel_safe(image, face_x + 7, face_y + 8, palette["1"])


func _draw_wear_and_scars(image: Image, fighter: Dictionary, palette: Dictionary, body_x: int, body_y: int) -> void:
	var scars_array: Array = []
	var injuries_array: Array = []
	var scars_value: Variant = fighter.get("scars", [])
	var injuries_value: Variant = fighter.get("injuries", [])
	if scars_value is Array:
		scars_array = scars_value
	if injuries_value is Array:
		injuries_array = injuries_value
	var scar_count: int = scars_array.size()
	var injury_count: int = injuries_array.size()
	for scar_index in range(mini(scar_count, 6)):
		var scar_value: Variant = scars_array[scar_index]
		if scar_value is Dictionary:
			# Campaign scars have stable semantic IDs. Place each mark where the
			# injury occurred instead of choosing an unrelated mark by list order.
			var scar_id := str(scar_value.get("id", ""))
			match scar_id:
				"split-brow":
					_pixel_line(image, 14 + body_x, 7 + body_y, 18 + body_x, 8 + body_y, palette["r"])
					_set_pixel_safe(image, 17 + body_x, 7 + body_y, palette["s"])
				"damaged-knee":
					_pixel_line(image, 15 + body_x, 29 + body_y, 18 + body_x, 32 + body_y, palette["r"])
					_set_pixel_safe(image, 17 + body_x, 30 + body_y, palette["s"])
				"bruised-ribs":
					_pixel_line(image, 13 + body_x, 18 + body_y, 18 + body_x, 19 + body_y, palette["r"])
					_pixel_line(image, 15 + body_x, 21 + body_y, 18 + body_x, 20 + body_y, palette["r"])
					_set_pixel_safe(image, 17 + body_x, 19 + body_y, palette["s"])
				"nerve-damage":
					_pixel_line(image, 21 + body_x, 21 + body_y, 24 + body_x, 22 + body_y, palette["r"])
					_set_pixel_safe(image, 23 + body_x, 21 + body_y, palette["s"])
				"shield-arm":
					_pixel_line(image, 8 + body_x, 18 + body_y, 11 + body_x, 21 + body_y, palette["r"])
					_set_pixel_safe(image, 10 + body_x, 19 + body_y, palette["s"])
				_:
					# Unknown typed scars remain in the chronicle but are not assigned
					# a misleading anatomical mark.
					continue
		else:
			# Compatibility for old/test-only string entries that predate typed
			# career scars; real CampaignStore scars use the IDs above.
			match scar_index % 4:
				0:
					_pixel_line(image, 12 + body_x, 8 + body_y, 16 + body_x, 10 + body_y, palette["r"])
					_set_pixel_safe(image, 15 + body_x, 9 + body_y, palette["s"])
				1:
					_pixel_line(image, 12 + body_x, 17 + body_y, 18 + body_x, 20 + body_y, palette["r"])
					_set_pixel_safe(image, 16 + body_x, 18 + body_y, palette["s"])
				2:
					_pixel_line(image, 8 + body_x, 17 + body_y, 10 + body_x, 21 + body_y, palette["r"])
				3:
					_pixel_line(image, 13 + body_x, 28 + body_y, 16 + body_x, 30 + body_y, palette["r"])
	if injury_count > 0:
		if injury_count % 2 == 1:
			_stamp(image, [".KKK.", "KlllK", ".KKK."], 7 + body_x, 18 + body_y, palette)
		else:
			_stamp(image, [".KKK.", "KlllK", ".KKK."], 12 + body_x, 29 + body_y, palette)


func _draw_champion_cape(image: Image, palette: Dictionary, body_x: int, body_y: int) -> void:
	var cape_rows := [
		"Kcccc..............ccccK",
		".Kcccc............ccccK.",
		"..Kcccc..........ccccK..",
		"...Kcccc........ccccK...",
		"....Kcccc......ccccK....",
		".....Kcccc....ccccK.....",
		"......Kccc....cccK......",
		".......Kcc....ccK......."
	]
	_stamp(image, cape_rows, 4 + body_x, 13 + body_y, palette)

func _draw_class_signature(image: Image, class_id: String, palette: Dictionary, body_x: int, body_y: int) -> void:
	# These are equipment silhouettes and anatomical cues, placed on the side-facing
	# body planes. Their outlines are deliberately visible without relying on house colour.
	match class_id:
		"murmillo":
			# Long fish-fin silhouette sweeps rearward from the brow, unique among the Roman helmets.
			_pixel_line(image, 13 + body_x, 5 + body_y, 10 + body_x, 1 + body_y, palette["K"])
			_pixel_line(image, 10 + body_x, 1 + body_y, 16 + body_x, -2 + body_y, palette["K"])
			_pixel_line(image, 16 + body_x, -2 + body_y, 23 + body_x, 0 + body_y, palette["K"])
			_pixel_line(image, 11 + body_x, 2 + body_y, 20 + body_x, 0 + body_y, palette["g"])
			_pixel_line(image, 19 + body_x, 2 + body_y, 23 + body_x, 4 + body_y, palette["b"])
		"secutor":
			# Enclosed pursuit helmet carries a reinforced throat guard and narrow face aperture.
			_stamp(image, ["..KKKK..", ".KbbbbK.", "KbbggbbK", "KbbbggbK"], 12 + body_x, 9 + body_y, palette)
			_pixel_line(image, 18 + body_x, 12 + body_y, 22 + body_x, 12 + body_y, palette["j"])
			_pixel_line(image, 20 + body_x, 12 + body_y, 22 + body_x, 17 + body_y, palette["K"])
			_pixel_line(image, 16 + body_x, 17 + body_y, 22 + body_x, 17 + body_y, palette["K"])
			_pixel_line(image, 17 + body_x, 14 + body_y, 21 + body_x, 14 + body_y, palette["b"])
		"thraex":
			# One long curved greave and raised knee rim on the leading leg.
			_pixel_line(image, 18 + body_x, 27 + body_y, 22 + body_x, 28 + body_y, palette["K"])
			_pixel_line(image, 22 + body_x, 28 + body_y, 21 + body_x, 35 + body_y, palette["K"])
			_pixel_line(image, 19 + body_x, 28 + body_y, 21 + body_x, 30 + body_y, palette["g"])
			_pixel_line(image, 21 + body_x, 30 + body_y, 20 + body_x, 34 + body_y, palette["b"])
			_set_pixel_safe(image, 19 + body_x, 31 + body_y, palette["a"])
		"hoplomachus":
			# Raised Attic crest and a diagonal leather baldric across the narrow torso.
			_pixel_line(image, 14 + body_x, 3 + body_y, 17 + body_x, 1 + body_y, palette["K"])
			_pixel_line(image, 17 + body_x, 1 + body_y, 21 + body_x, 3 + body_y, palette["g"])
			_pixel_line(image, 11 + body_x, 13 + body_y, 18 + body_x, 21 + body_y, palette["u"])
			_pixel_line(image, 12 + body_x, 13 + body_y, 19 + body_x, 21 + body_y, palette["w"])
			_set_pixel_safe(image, 18 + body_x, 20 + body_y, palette["g"])
		"provocator":
			# A forward shoulder plate and reinforced breastplate edge.
			_stamp(image, [".KKKK.", "KbbbgK", "KbaagK", ".KbbK."], 19 + body_x, 13 + body_y, palette)
			_pixel_line(image, 19 + body_x, 18 + body_y, 23 + body_x, 20 + body_y, palette["g"])
		"retiarius":
			# The galerus is carried on one shoulder; weighted mesh hangs behind the back.
			_stamp(image, ["..KKKK.", ".KbbbgK", "KbbggbbK", ".KKKKK.."], 18 + body_x, 10 + body_y, palette)
			var net_x := 6 + body_x
			var net_y := 12 + body_y
			_pixel_line(image, net_x, net_y, net_x + 7, net_y + 3, palette["K"])
			_pixel_line(image, net_x + 7, net_y + 3, net_x + 8, net_y + 12, palette["K"])
			_pixel_line(image, net_x + 8, net_y + 12, net_x + 3, net_y + 16, palette["K"])
			_pixel_line(image, net_x + 3, net_y + 16, net_x - 1, net_y + 10, palette["K"])
			_pixel_line(image, net_x, net_y + 2, net_x + 7, net_y + 12, palette["w"])
			_pixel_line(image, net_x + 3, net_y + 1, net_x + 2, net_y + 14, palette["v"])
			_set_pixel_safe(image, net_x + 4, net_y + 16, palette["b"])
		"dimachaerus":
			# A second short blade is held independently by the recessed hand.
			_pixel_line(image, 12 + body_x, 20 + body_y, 8 + body_x, 8 + body_y, palette["K"])
			_pixel_line(image, 13 + body_x, 19 + body_y, 9 + body_x, 8 + body_y, palette["j"])
			_pixel_line(image, 8 + body_x, 8 + body_y, 5 + body_x, 6 + body_y, palette["g"])
			_pixel_line(image, 22 + body_x, 21 + body_y, 27 + body_x, 10 + body_y, palette["K"])
		"bestiarius":
			# A shaggy animal-hide mantle hangs down the rear ribs with an irregular hem.
			_stamp(image, [
				"...KKKK..", "..KuuwwuK", ".KuwuwuwK", "KuwuwuwuK",
				".KuwuwuK.", "..KuuK...", "...KK...."
			], 6 + body_x, 8 + body_y, palette)
			_pixel_line(image, 6 + body_x, 14 + body_y, 4 + body_x, 18 + body_y, palette["K"])
			_pixel_line(image, 9 + body_x, 17 + body_y, 7 + body_x, 21 + body_y, palette["w"])
			_set_pixel_safe(image, 15 + body_x, 13 + body_y, palette["g"])
		"laquearius":
			# A large rope loop trails behind the shoulder, separate from the held line.
			var loop_points: Array[Vector2i] = [
				Vector2i(9, 10), Vector2i(13, 12), Vector2i(14, 17), Vector2i(12, 22),
				Vector2i(8, 23), Vector2i(5, 20), Vector2i(5, 15), Vector2i(7, 11)
			]
			for point_index in range(loop_points.size()):
				var next_point: Vector2i = loop_points[(point_index + 1) % loop_points.size()]
				_pixel_line(image, loop_points[point_index].x + body_x, loop_points[point_index].y + body_y, next_point.x + body_x, next_point.y + body_y, palette["w"])
			_pixel_line(image, 13 + body_x, 19 + body_y, 19 + body_x, 22 + body_y, palette["b"])
		"scissor":
			# A rigid manica and projecting blade guard make the protected arm asymmetric.
			_stamp(image, ["KKKKK.", "KbbbgK", "KbbbgK", "KbbbgK", ".KKKK."], 20 + body_x, 14 + body_y, palette)
			_pixel_line(image, 23 + body_x, 20 + body_y, 28 + body_x, 26 + body_y, palette["K"])
			_pixel_line(image, 24 + body_x, 20 + body_y, 29 + body_x, 25 + body_y, palette["g"])
			_pixel_line(image, 28 + body_x, 26 + body_y, 27 + body_x, 30 + body_y, palette["K"])
		"samurai":
			# Three overlapping sode lames protect the near shoulder instead of both sides.
			for plate_index in range(3):
				var plate_y := 12 + body_y + plate_index * 2
				_pixel_line(image, 19 + body_x, plate_y, 25 + body_x, plate_y, palette["K"])
				_pixel_line(image, 20 + body_x, plate_y + 1, 25 + body_x, plate_y + 1, palette["b"])
				_set_pixel_safe(image, 25 + body_x, plate_y + 1, palette["g"])
		"norse_raider":
			# Fur mantle sits across the rear shoulder; beard and nasal guard stay close to the head.
			_stamp(image, ["..KKKK..", ".KuuwwuK", "KuwuwuwK", ".KuuwwK."], 8 + body_x, 9 + body_y, palette)
			_pixel_line(image, 18 + body_x, 10 + body_y, 22 + body_x, 11 + body_y, palette["u"])
			_pixel_line(image, 19 + body_x, 11 + body_y, 22 + body_x, 13 + body_y, palette["1"])
		"sagittarius":
			# A quiver and three arrow heads create a long, narrow back profile.
			_stamp(image, ["KKKK.", "KbbgK", "KbbgK", "KbbgK", "KbbgK", "KKKK."], 7 + body_x, 12 + body_y, palette)
			_pixel_line(image, 8 + body_x, 12 + body_y, 8 + body_x, 5 + body_y, palette["K"])
			_pixel_line(image, 10 + body_x, 12 + body_y, 11 + body_x, 5 + body_y, palette["g"])
			_pixel_line(image, 12 + body_x, 13 + body_y, 14 + body_x, 7 + body_y, palette["K"])
		"ballistarius":
			# Rigid bolt case and a visible rear loading brace identify the crossbow crew.
			_stamp(image, ["KKKKK", "Kbbbg", "Kbaag", "Kbbbg", "KgggK"], 8 + body_x, 14 + body_y, palette)
			_pixel_line(image, 9 + body_x, 12 + body_y, 12 + body_x, 8 + body_y, palette["K"])
			_pixel_line(image, 10 + body_x, 12 + body_y, 13 + body_x, 8 + body_y, palette["g"])
		"pugilist":
			# Unarmoured torso with two compact wrapped hands, not enlarged shoulder pads.
			_stamp(image, [".KKK.", "KwwuK", "KbbgK", ".KKK."], 11 + body_x, 21 + body_y, palette)
			_stamp(image, [".KKK.", "KwwuK", "KbbgK", ".KKK."], 22 + body_x, 18 + body_y, palette)
		"spartan":
			# The Lambda is a narrow chest mark; the tall crest and broad hoplon define the outline.
			_pixel_line(image, 19 + body_x, 20 + body_y, 22 + body_x, 13 + body_y, palette["g"])
			_pixel_line(image, 22 + body_x, 13 + body_y, 25 + body_x, 20 + body_y, palette["g"])
			_pixel_line(image, 22 + body_x, 16 + body_y, 23 + body_x, 20 + body_y, palette["b"])
			_set_pixel_safe(image, 22 + body_x, 12 + body_y, palette["K"])
			_pixel_line(image, 14 + body_x, 3 + body_y, 18 + body_x, 1 + body_y, palette["K"])
			_pixel_line(image, 18 + body_x, 1 + body_y, 22 + body_x, 3 + body_y, palette["g"])

func _render_beast_frame(fighter: Dictionary, frame_index: int, pose_override: Dictionary = {}) -> Image:
	var image := Image.create(GRID_W, GRID_H, false, Image.FORMAT_RGBA8)
	image.fill(Color(0.0, 0.0, 0.0, 0.0))
	var beast_id := str(fighter.get("id", "")).trim_prefix("beast:")
	var is_wolf := beast_id == "syrian-wolf"
	var is_old_lion := beast_id == "old-lion"
	var palette := {
		"ink": Color("#211c19"),
		"shadow": Color("#554238"),
		"mid": Color("#96765b"),
		"light": Color("#c6a17b"),
		"pale": Color("#e0c49a")
	}
	if is_wolf:
		palette = {
			"ink": Color("#211d1b"),
			"shadow": Color("#45413b"),
			"mid": Color("#77756a"),
			"light": Color("#aaa594"),
			"pale": Color("#d1c5aa")
		}
	elif is_old_lion:
		palette = {
			"ink": Color("#24201b"),
			"shadow": Color("#4f463d"),
			"mid": Color("#817766"),
			"light": Color("#b5a88f"),
			"pale": Color("#d6c8ad")
		}
	var body_y := int(pose_override.get("bodyY", 0))
	var front_x := int(pose_override.get("frontX", 0))
	var back_x := int(pose_override.get("backX", 0))
	var front_lift := int(pose_override.get("frontFootY", 0))
	var back_lift := int(pose_override.get("backFootY", 0))
	var attack_pose := frame_index >= 6 and frame_index <= 11
	var impact_pose := frame_index >= 40
	var stride_phase := posmod(frame_index, 8)
	if frame_index >= 24 and frame_index <= 31:
		if is_wolf:
			# The wolf uses a springing pursuit gait with a stronger rear-leg push.
			front_lift = -2 if stride_phase in [1, 2, 5] else 0
			back_lift = -2 if stride_phase in [3, 6] else 0
			front_x += 1 if stride_phase in [1, 2] else -1 if stride_phase in [5, 6] else 0
			back_x += -1 if stride_phase in [1, 2] else 1 if stride_phase in [5, 6] else 0
			body_y -= 1 if stride_phase in [2, 3, 6] else 0
		elif is_old_lion:
			# The Old Lion advances slowly, with planted forequarters and a heavy body sway.
			front_lift = -1 if stride_phase in [2, 6] else 0
			back_lift = -1 if stride_phase == 4 else 0
			front_x += 1 if stride_phase in [2, 3] else -1 if stride_phase in [6, 7] else 0
			body_y += 1 if stride_phase in [3, 4, 7] else 0
		else:
			# The Numidian Lion stalks with a low shoulder line and measured paw placement.
			front_lift = -1 if stride_phase in [2, 3] else 0
			back_lift = -1 if stride_phase in [5, 6] else 0
			front_x += 1 if stride_phase == 2 else -1 if stride_phase == 6 else 0
			back_x += -1 if stride_phase == 2 else 1 if stride_phase == 6 else 0
			body_y -= 1 if stride_phase in [1, 5] else 0
	elif frame_index >= 32 and frame_index <= 39:
		if is_old_lion:
			# A heavy retreat braces the shoulders and drags the rear quarters.
			front_lift = 0
			back_lift = -1 if stride_phase in [4, 5] else 0
			body_y += 2
		elif is_wolf:
			front_lift = -1 if stride_phase in [1, 5] else 0
			back_lift = -1 if stride_phase in [3, 7] else 0
			body_y += 1 if stride_phase in [2, 6] else 0
		else:
			front_lift = -1 if stride_phase in [2, 3] else 0
			back_lift = -1 if stride_phase in [5, 6] else 0
			body_y += 1
	elif attack_pose:
		if is_wolf:
			# The wolf drops and springs through a fast pounce.
			body_y -= 2 if frame_index in [8, 9, 10] else 0
			front_lift = -3 if frame_index in [9, 10] else -2 if frame_index == 8 else 0
		elif is_old_lion:
			body_y -= 2 if frame_index in [8, 9, 10] else 0
			front_lift = -3 if frame_index in [9, 10] else -2 if frame_index == 8 else -1
		else:
			body_y -= 1 if frame_index in [8, 9, 10] else 0
			front_lift = -2 if frame_index in [9, 10] else -1 if frame_index == 8 else 0
	elif impact_pose:
		body_y += 3 if is_old_lion else 2
		front_lift = -1 if is_wolf and frame_index == 41 else 0
		back_lift = 0
	var body_line := int(clampi(21 + body_y, 16, 25))
	var front_leg_x := int(clampi(21 + front_x + (2 if attack_pose else 0), 17, 26))
	var rear_leg_x := int(clampi(10 + back_x, 6, 14))
	var front_foot_y := int(clampi(35 + front_lift, 32, 36))
	var rear_foot_y := int(clampi(35 + back_lift, 32, 36))

	# Rear legs and the long, low tail establish the animal's four-legged silhouette.
	if is_wolf:
		_beast_line(image, Vector2i(9, body_line - 2), Vector2i(4, body_line - 7), palette["ink"], 2)
		_beast_line(image, Vector2i(4, body_line - 7), Vector2i(2, body_line - 5), palette["ink"], 2)
		_beast_line(image, Vector2i(9, body_line - 2), Vector2i(4, body_line - 7), palette["mid"], 1)
		_beast_line(image, Vector2i(2, body_line - 5), Vector2i(4, body_line - 4), palette["light"], 1)
	else:
		_beast_line(image, Vector2i(9, body_line - 2), Vector2i(4, body_line + 2), palette["ink"], 2)
		_beast_line(image, Vector2i(4, body_line + 2), Vector2i(3, body_line - 1), palette["ink"], 2)
		_beast_line(image, Vector2i(4, body_line + 2), Vector2i(3, body_line - 1), palette["shadow"], 1)
		_beast_disc(image, Vector2i(3, body_line - 1), 2, 2, palette["mid"])
	_beast_line(image, Vector2i(3, body_line - 1), Vector2i(1, body_line - 3), palette["ink"], 1)

	var body_rx := 7 if is_wolf else 9 if is_old_lion else 7
	var body_ry := 4 if is_wolf else 6 if is_old_lion else 4
	_beast_outline_ellipse(image, Vector2i(14, body_line), body_rx, body_ry, palette["mid"], palette["ink"])
	_beast_disc(image, Vector2i(13, body_line - 2), maxi(2, body_rx - 3), 2, palette["light"])
	_beast_line(image, Vector2i(9, body_line + 1), Vector2i(18, body_line + 2), palette["shadow"], 1)
	_beast_disc(image, Vector2i(18, body_line - 1), 3, 3, palette["light"])
	if is_wolf:
		_beast_line(image, Vector2i(16, body_line - 3), Vector2i(22, body_line - 7), palette["ink"], 3)
		_beast_line(image, Vector2i(17, body_line - 3), Vector2i(22, body_line - 7), palette["light"], 1)
		_beast_line(image, Vector2i(20, body_line - 2), Vector2i(24, body_line - 7), palette["shadow"], 2)
		_beast_outline_ellipse(image, Vector2i(24, body_line - 7), 4, 3, palette["mid"], palette["ink"])
		_beast_disc(image, Vector2i(26, body_line - 6), 2, 1, palette["light"])
		_beast_line(image, Vector2i(26, body_line - 5), Vector2i(30, body_line - 4), palette["ink"], 1)
		_beast_line(image, Vector2i(30, body_line - 4), Vector2i(31, body_line - 5), palette["ink"], 1)
		_beast_line(image, Vector2i(22, body_line - 9), Vector2i(21, body_line - 12), palette["ink"], 1)
		_beast_line(image, Vector2i(22, body_line - 9), Vector2i(24, body_line - 11), palette["ink"], 1)
		_beast_line(image, Vector2i(26, body_line - 9), Vector2i(27, body_line - 12), palette["ink"], 1)
		_beast_line(image, Vector2i(26, body_line - 9), Vector2i(28, body_line - 11), palette["ink"], 1)
		_beast_pixel(image, 27, body_line - 8, palette["ink"])
	else:
		var mane_rx := 10 if is_old_lion else 7
		var mane_ry := 11 if is_old_lion else 8
		var mane_center := Vector2i(21, body_line - (4 if is_old_lion else 6))
		_beast_outline_ellipse(image, mane_center, mane_rx, mane_ry, palette["shadow"], palette["ink"])
		_beast_outline_ellipse(image, mane_center + Vector2i(0, 1), maxi(3, mane_rx - 2), maxi(3, mane_ry - 2), palette["mid"], palette["shadow"])
		var tuft_count := 6 if is_old_lion else 4
		for tuft in range(tuft_count):
			var tx := (14 if is_old_lion else 17) + tuft * 3
			var ty := body_line - (15 if is_old_lion else 13) + (tuft % 2)
			_beast_line(image, Vector2i(tx, ty + 4), Vector2i(tx - 1, ty), palette["ink"], 1)
		var head_center := Vector2i(24 if is_old_lion else 25, body_line - 7)
		_beast_outline_ellipse(image, head_center, 4, 3, palette["light"], palette["ink"])
		_beast_disc(image, Vector2i(27, body_line - 6), 2, 1, palette["pale"])
		_beast_line(image, Vector2i(27, body_line - 5), Vector2i(30, body_line - 4), palette["ink"], 1)
		_beast_pixel(image, 28, body_line - 8, palette["ink"])
		_beast_line(image, Vector2i(22, body_line - 10), Vector2i(21, body_line - 13), palette["ink"], 1)
		_beast_line(image, Vector2i(24, body_line - 10), Vector2i(25, body_line - 13), palette["ink"], 1)
		if is_old_lion:
			# A heavier lower mane, pale scar and worn muzzle distinguish the old fighter.
			_beast_line(image, Vector2i(17, body_line - 1), Vector2i(19, body_line + 3), palette["ink"], 2)
			_beast_line(image, Vector2i(20, body_line + 1), Vector2i(22, body_line + 4), palette["shadow"], 2)
			_beast_line(image, Vector2i(22, body_line - 10), Vector2i(24, body_line - 9), palette["pale"], 1)
			_beast_line(image, Vector2i(24, body_line - 4), Vector2i(27, body_line - 2), palette["ink"], 1)
			_beast_line(image, Vector2i(18, body_line - 12), Vector2i(16, body_line - 9), palette["light"], 1)

	# Four articulated legs and broad paws. The far pair stays darker and recessed.
	var far_palette: Color = palette["shadow"]
	var near_palette: Color = palette["light"]
	for leg in range(2):
		var rear_x := rear_leg_x + leg * 4
		var rear_y := body_line + (2 if leg == 0 else 1)
		var knee_x := rear_x - (1 if leg == 0 else -1)
		var foot_y := rear_foot_y if leg == 0 else int(clampi(35 - back_lift, 32, 36))
		_beast_line(image, Vector2i(rear_x, rear_y), Vector2i(knee_x, 29), far_palette, 2)
		_beast_line(image, Vector2i(knee_x, 29), Vector2i(knee_x + 1, foot_y - 1), palette["ink"], 2)
		_beast_line(image, Vector2i(knee_x + 1, foot_y - 1), Vector2i(knee_x + 4, foot_y), palette["ink"], 1)
		_beast_line(image, Vector2i(rear_x, rear_y), Vector2i(knee_x, 29), far_palette, 1)
	for leg in range(2):
		var front_leg_origin_x := front_leg_x + leg * 3 - 1
		var front_y := body_line + (2 if leg == 0 else 1)
		var front_knee_x := front_leg_origin_x + (1 if leg == 0 else -1)
		var front_step_y := front_foot_y if leg == 0 else int(clampi(35 - front_lift, 32, 36))
		_beast_line(image, Vector2i(front_leg_origin_x, front_y), Vector2i(front_knee_x, 29), palette["shadow"], 2)
		_beast_line(image, Vector2i(front_knee_x, 29), Vector2i(front_knee_x, front_step_y - 1), palette["ink"], 2)
		_beast_line(image, Vector2i(front_knee_x, front_step_y - 1), Vector2i(front_knee_x + 4, front_step_y), palette["ink"], 1)
		_beast_line(image, Vector2i(front_leg_origin_x, front_y), Vector2i(front_knee_x, 29), near_palette, 1)
	_beast_line(image, Vector2i(6, 35), Vector2i(10, 35), palette["ink"], 1)
	_beast_line(image, Vector2i(17, 36), Vector2i(22, 36), palette["ink"], 1)
	if attack_pose:
		_beast_line(image, Vector2i(27, body_line - 4), Vector2i(30, body_line - 2), palette["pale"], 1)
		_beast_pixel(image, 31, body_line - 3, palette["pale"])
	if impact_pose:
		_beast_line(image, Vector2i(20, body_line - 1), Vector2i(25, body_line + 1), palette["ink"], 1)
	return image

func _beast_outline_ellipse(image: Image, center: Vector2i, radius_x: int, radius_y: int, fill: Color, outline: Color) -> void:
	_beast_disc(image, center, radius_x + 1, radius_y + 1, outline)
	_beast_disc(image, center, radius_x, radius_y, fill)

func _beast_disc(image: Image, center: Vector2i, radius_x: int, radius_y: int, color: Color) -> void:
	var rx := maxi(1, radius_x)
	var ry := maxi(1, radius_y)
	for y in range(center.y - ry, center.y + ry + 1):
		for x in range(center.x - rx, center.x + rx + 1):
			var nx := float(x - center.x) / float(rx)
			var ny := float(y - center.y) / float(ry)
			if nx * nx + ny * ny <= 1.0:
				_beast_pixel(image, x, y, color)

func _beast_line(image: Image, start: Vector2i, finish: Vector2i, color: Color, thickness: int = 1) -> void:
	var distance := maxi(absi(finish.x - start.x), absi(finish.y - start.y))
	var steps := maxi(1, distance)
	for step in range(steps + 1):
		var t := float(step) / float(steps)
		var px := roundi(lerpf(float(start.x), float(finish.x), t))
		var py := roundi(lerpf(float(start.y), float(finish.y), t))
		for offset_y in range(-thickness + 1, thickness):
			for offset_x in range(-thickness + 1, thickness):
				if abs(offset_x) + abs(offset_y) <= thickness:
					_beast_pixel(image, px + offset_x, py + offset_y, color)

func _beast_pixel(image: Image, x: int, y: int, color: Color) -> void:
	if x >= 0 and x < GRID_W and y >= 0 and y < GRID_H:
		image.set_pixel(x, y, color)

func render_silhouette(fighter: Dictionary, frame_index: int = 0, pose_override: Dictionary = {}) -> Image:
	var silhouette := render_frame(fighter, frame_index, false, pose_override)
	for y in range(GRID_H):
		for x in range(GRID_W):
			if silhouette.get_pixel(x, y).a > 0.0:
				silhouette.set_pixel(x, y, INK)
	return silhouette

func _physique_profile(fighter: Dictionary, kit: Dictionary) -> Dictionary:
	var physique_id := str(fighter.get("physique", fighter.get("bodyType", fighter.get("build", kit.get("build", "athletic"))))).to_lower()
	var canonical_physique := "athletic"
	var profile: Dictionary = {}
	match physique_id:
		"lean", "lithe", "slight":
			canonical_physique = "lean"
			# Long legs, narrow ribs, compact arms and a sharply tapered hip.
			profile = {"torsoWidth": 8, "waistWidth": 5, "armWidth": 3, "shoulderSpan": 13, "legWidth": 4, "shoulderCaps": false, "torsoHeight": 11, "legHeight": 17}
		"heavy", "powerful", "muscular":
			canonical_physique = "heavy"
			# Deep chest, broad shoulder line, thick forearms/thighs and shorter legs.
			profile = {"torsoWidth": 12, "waistWidth": 10, "armWidth": 6, "shoulderSpan": 20, "legWidth": 7, "shoulderCaps": false, "torsoHeight": 15, "legHeight": 11}
		"stocky", "compact":
			canonical_physique = "stocky"
			# Compact trunk, wide hip bridge and dense lower body.
			profile = {"torsoWidth": 11, "waistWidth": 9, "armWidth": 5, "shoulderSpan": 18, "legWidth": 6, "shoulderCaps": false, "torsoHeight": 12, "legHeight": 13}
		"athletic":
			canonical_physique = "athletic"
			# Defined shoulders and limbs with balanced torso/leg proportions.
			profile = {"torsoWidth": 10, "waistWidth": 7, "armWidth": 4, "shoulderSpan": 16, "legWidth": 5, "shoulderCaps": false, "torsoHeight": 13, "legHeight": 14}
		_:
			canonical_physique = "athletic"
			profile = {"torsoWidth": 10, "waistWidth": 7, "armWidth": 4, "shoulderSpan": 16, "legWidth": 5, "shoulderCaps": false, "torsoHeight": 13, "legHeight": 14}
	var class_id := str(fighter.get("classId", "murmillo"))
	var class_offsets: Dictionary = CLASS_SILHOUETTE_OFFSETS.get(class_id, {})
	for dimension in ["torsoWidth", "waistWidth", "armWidth", "shoulderSpan", "legWidth", "torsoHeight", "legHeight"]:
		profile[dimension] = int(profile.get(dimension, 0)) + int(class_offsets.get(dimension, 0))
	# Restore the canonical physique floors after school offsets so narrow schools
	# cannot collapse lean into athletic or athletic into stocky before rendering.
	var physique_floors: Dictionary = PHYSIQUE_SILHOUETTE_FLOORS.get(canonical_physique, {})
	for dimension in physique_floors.keys():
		profile[dimension] = maxi(int(profile.get(dimension, 0)), int(physique_floors[dimension]))
	# Keep the four physical builds distinct after school-specific silhouette offsets.
	profile["torsoWidth"] = clampi(int(profile["torsoWidth"]), 7, 13)
	profile["waistWidth"] = clampi(int(profile["waistWidth"]), 5, int(profile["torsoWidth"]) - 1)
	profile["armWidth"] = clampi(int(profile["armWidth"]), 3, 6)
	profile["shoulderSpan"] = clampi(int(profile["shoulderSpan"]), int(profile["torsoWidth"]) + 4, 21)
	profile["legWidth"] = clampi(int(profile["legWidth"]), 3, 7)
	profile["torsoHeight"] = clampi(int(profile["torsoHeight"]), 11, 15)
	profile["legHeight"] = clampi(int(profile["legHeight"]), 11, 17)
	profile["physiqueId"] = canonical_physique
	profile["shoulderCaps"] = class_id in ["bestiarius", "scissor", "retiarius", "provocator", "samurai"]
	return profile

func _stance_profile(fighter: Dictionary, kit: Dictionary) -> Dictionary:
	var stance_id := str(fighter.get("stanceProfile", kit.get("stanceProfile", "square"))).to_lower()
	match stance_id:
		"wide":
			return {"rearX": -2, "leadX": 2, "rearY": 0, "leadY": 0, "rearKneeBias": 0, "leadKneeBias": 0, "guardLean": 2, "guardBodyY": 1, "guardRearKnee": 2, "guardLeadKnee": 1}
		"bladed":
			return {"rearX": -2, "leadX": 1, "rearY": 1, "leadY": -1, "rearKneeBias": 0, "leadKneeBias": 0, "guardLean": 2, "guardBodyY": 1, "guardRearKnee": 1, "guardLeadKnee": 1}
		"pressing":
			return {"rearX": -1, "leadX": 2, "rearY": 0, "leadY": 0, "rearKneeBias": 1, "leadKneeBias": 0, "guardLean": 3, "guardBodyY": 1, "guardRearKnee": 2, "guardLeadKnee": 1}
		"mobile":
			return {"rearX": -1, "leadX": 1, "rearY": 0, "leadY": -1, "rearKneeBias": 0, "leadKneeBias": 1, "guardLean": 2, "guardBodyY": 1, "guardRearKnee": 1, "guardLeadKnee": 2}
		"hunter":
			return {"rearX": -2, "leadX": 2, "rearY": 0, "leadY": -1, "rearKneeBias": 1, "leadKneeBias": 1, "guardLean": 2, "guardBodyY": 1, "guardRearKnee": 2, "guardLeadKnee": 2}
		"compact":
			return {"rearX": 0, "leadX": 0, "rearY": 0, "leadY": 0, "rearKneeBias": 1, "leadKneeBias": 1, "guardLean": 2, "guardBodyY": 1, "guardRearKnee": 2, "guardLeadKnee": 2}
		"ranged":
			return {"rearX": -1, "leadX": 1, "rearY": 0, "leadY": -1, "rearKneeBias": 0, "leadKneeBias": 0, "guardLean": 1, "guardBodyY": 1, "guardRearKnee": 1, "guardLeadKnee": 1}
		_:
			return {"rearX": -1, "leadX": 1, "rearY": 0, "leadY": 0, "rearKneeBias": 0, "leadKneeBias": 0, "guardLean": 2, "guardBodyY": 1, "guardRearKnee": 1, "guardLeadKnee": 1}

func _gait_profile(fighter: Dictionary, kit: Dictionary) -> Dictionary:
	var stance_id := str(fighter.get("stanceProfile", kit.get("stanceProfile", "square"))).to_lower()
	var profile: Dictionary
	match stance_id:
		"pressing":
			profile = {"stride": 1, "crouch": 0, "kneeBias": 0, "approachLean": 2, "retreatLean": 0, "armSwing": 1, "footLift": 0}
		"bladed":
			profile = {"stride": 1, "crouch": 0, "kneeBias": 0, "approachLean": 0, "retreatLean": 0, "armSwing": 1, "footLift": 0}
		"wide":
			profile = {"stride": 0, "crouch": 1, "kneeBias": 1, "approachLean": 1, "retreatLean": -1, "armSwing": 0, "footLift": 0}
		"mobile":
			profile = {"stride": 2, "crouch": 0, "kneeBias": 0, "approachLean": 1, "retreatLean": -1, "armSwing": 2, "footLift": 1}
		"hunter":
			profile = {"stride": 1, "crouch": 1, "kneeBias": 1, "approachLean": 2, "retreatLean": -1, "armSwing": 1, "footLift": 1}
		"compact":
			profile = {"stride": 0, "crouch": 1, "kneeBias": 1, "approachLean": 0, "retreatLean": -1, "armSwing": 0, "footLift": 0}
		"ranged":
			profile = {"stride": 1, "crouch": 0, "kneeBias": 0, "approachLean": -1, "retreatLean": -1, "armSwing": 0, "footLift": 0}
		_:
			profile = {"stride": 0, "crouch": 0, "kneeBias": 0, "approachLean": 0, "retreatLean": 0, "armSwing": 0, "footLift": 0}
	var physique_id := str(fighter.get("physique", fighter.get("bodyType", fighter.get("build", kit.get("build", "athletic"))))).to_lower()
	if physique_id in ["lean", "lithe", "slight"]:
		profile["stride"] = mini(3, int(profile.get("stride", 0)) + 1)
	elif physique_id in ["heavy", "powerful", "muscular"]:
		profile["stride"] = maxi(0, int(profile.get("stride", 0)) - 1)
		profile["crouch"] = mini(2, int(profile.get("crouch", 0)) + 1)
	elif physique_id in ["stocky", "compact"]:
		profile["crouch"] = mini(2, int(profile.get("crouch", 0)) + 1)
	return profile


func _material_palette(kit: Dictionary, skin_values: Array, hair_values: Array) -> Dictionary:
	var skin := [Color(str(skin_values[0])), Color(str(skin_values[1])), Color(str(skin_values[2]))]
	var hair := [Color(str(hair_values[0])), Color(str(hair_values[1])), Color(str(hair_values[2]))]
	return {
		"#": INK, "K": INK,
		"S": skin[0], "M": skin[1], "H": skin[2],
		"s": skin[0], "m": skin[1], "h": skin[2],
		"d": Color(str(kit.get("shade", "#3c2329"))),
		"c": Color(str(kit.get("cloth", "#71343a"))),
		"l": Color(str(kit.get("light", "#a96a5b"))),
		"a": Color(str(kit.get("metalShade", "#594a39"))),
		"b": Color(str(kit.get("metal", "#ad8953"))),
		"g": Color(str(kit.get("metalLight", "#d1b47a"))),
		"u": Color("#493126"), "v": Color("#795338"), "w": Color("#a47a51"),
		"i": Color("#526068"), "j": Color("#96a4a4"), "k": Color("#d1d4c9"),
		"1": hair[0], "2": hair[1], "3": hair[2],
		"r": Color("#7e292c"), "R": Color("#c34a3e"), "y": Color("#dfbd77")
	}

func _resolve_loadout(gear: Dictionary) -> Dictionary:
	var result := {}
	for slot in ["weapon", "offhandWeapon", "head", "chest", "shoulders", "waist", "legs", "shield"]:
		var id_value = gear.get(slot, null)
		if not id_value is String or str(id_value).is_empty():
			result[slot] = {}
			continue
		var item: Dictionary = equipment_visuals.get(str(id_value), {})
		if item.is_empty():
			result[slot] = {}
			continue
		result[slot] = {
			"id": str(id_value),
			"style": str(item.get("family", item.get("style", ""))),
			"rarity": str(item.get("rarity", "common")),
			"slot": str(item.get("slot", slot))
		}
	return result

func _armor_family(loadout: Dictionary, kit: Dictionary) -> String:
	var chest: Dictionary = loadout.get("chest", {})
	if chest.is_empty():
		return str(kit.get("armor", "leather"))
	var key := (str(chest.get("id", "")) + " " + str(chest.get("style", ""))).to_lower()
	if key.contains("mail") or key.contains("chain"):
		return "mail"
	if key.contains("scale") or key.contains("lamellar") or key.contains("lorica"):
		return "scale"
	if key.contains("muscle") or key.contains("plate") or key.contains("iron"):
		return "plate"
	if key.contains("linen") or key.contains("padded") or key.contains("leather"):
		return "leather"
	return str(kit.get("armor", "leather"))

func _helmet_family(loadout: Dictionary, kit: Dictionary) -> String:
	var head: Dictionary = loadout.get("head", {})
	if head.is_empty():
		return str(kit.get("helmet", "crest"))
	var key := (str(head.get("id", "")) + " " + str(head.get("style", ""))).to_lower()
	if key.contains("kabuto"):
		return "kabuto"
	if key.contains("nasal") or key.contains("galea"):
		return "nasal"
	if key.contains("hood") or key.contains("cap"):
		return "hood"
	if key.contains("feather") or key.contains("high"):
		return "high"
	if key.contains("open"):
		return "open"
	if key.contains("attic"):
		return "attic"
	return "closed"

func _shield_family(loadout: Dictionary, kit: Dictionary) -> String:
	var shield: Dictionary = loadout.get("shield", {})
	if shield.is_empty():
		return str(kit.get("shield", "none"))
	var key := (str(shield.get("id", "")) + " " + str(shield.get("style", ""))).to_lower()
	if key.contains("hoplon") or key.contains("round"):
		return "hoplon"
	if key.contains("parmula") or key.contains("buckler"):
		return "parmula"
	if key.contains("scutum") or key.contains("oval"):
		return "scutum"
	return str(kit.get("shield", "none"))

func _weapon_family(loadout: Dictionary, kit: Dictionary) -> String:
	var weapon: Dictionary = loadout.get("weapon", {})
	if weapon.is_empty():
		return str(kit.get("weapon", "gladius"))
	return str(weapon.get("style", kit.get("weapon", "gladius"))).split("::")[0].to_lower()

func _draw_helmet(image: Image, palette: Dictionary, style: String, helmet_art: Dictionary, layers: Dictionary, body_x: int = 0, body_y: int = 0) -> void:
	if style == "none":
		_stamp(image, layers.get("hair", []), 12 + body_x, 2 + body_y, palette)
		return
	_stamp(image, helmet_art.get(style, helmet_art.get("crest", [])), 10 + body_x, body_y, palette)
	if style != "hood":
		_set_pixel_safe(image, 13 + body_x, 7 + body_y, palette["g"])
		_set_pixel_safe(image, 14 + body_x, 7 + body_y, palette["#"])
		_set_pixel_safe(image, 15 + body_x, 7 + body_y, palette["g"])
		_set_pixel_safe(image, 12 + body_x, 8 + body_y, palette["b"])
		_set_pixel_safe(image, 17 + body_x, 8 + body_y, palette["b"])

func _draw_shield(image: Image, palette: Dictionary, style: String, frame: Dictionary, shield_art: Dictionary, support_arm_x: int = 0, support_arm_y: int = 0) -> void:
	if style in ["none", "net", "lasso"]:
		return
	_draw_profile_shield(image, palette, style, frame, support_arm_x, support_arm_y)


func _draw_profile_shield(image: Image, palette: Dictionary, style: String, frame: Dictionary, support_arm_x: int = 0, support_arm_y: int = 0) -> void:
	# Side-on shield edges are school-specific: tall scutum, short parmula and rounded hoplon.
	var origin := _shield_origin(frame, support_arm_x, support_arm_y)
	var x := origin.x
	var y := origin.y
	match style:
		"scutum":
			_stamp(image, [
				".KKKK.", "KbbggK", "KbccccK", "Kbc#ccK", "KbcccbK",
				"Kbc#ccK", "KbcccbK", "KbcccbK", "KbcccbK", "KbcccbK",
				"KbcccbK", ".KbbK.", "..KK.."
			], x, y - 1, palette)
			_pixel_line(image, x + 4, y + 1, x + 4, y + 11, palette["g"])
			_pixel_line(image, x + 1, y + 3, x + 1, y + 10, palette["r"])
		"parmula":
			_stamp(image, [
				"..KK..", ".KbbK.", "KbbgbK", "Kbc#bK", "KbbgbK",
				".KbbK.", "..KK.."
			], x, y + 2, palette)
			_set_pixel_safe(image, x + 3, y + 5, palette["y"])
		"hoplon", "round":
			_stamp(image, [
				"...KKK...", "..KbbbgK..", ".KbbcccK.", "KbbccccbK",
				"Kbc#cccbK", "KbbccccbK", ".KbbcccK.", "..KbbbgK..",
				"...KKK..."
			], x - 1, y + 1, palette)
			_pixel_line(image, x + 3, y + 3, x + 3, y + 8, palette["g"])
			_set_pixel_safe(image, x + 3, y + 5, palette["y"])
		_:
			_stamp(image, ["..KK..", ".KbbK.", "KbbgbK", "Kbc#bK", "KbbgbK", ".KbbK.", "..KK.."], x, y + 2, palette)
			_set_pixel_safe(image, x + 3, y + 5, palette["y"])

func _shield_origin(frame: Dictionary, support_arm_x: int = 0, support_arm_y: int = 0) -> Vector2i:
	return Vector2i(
		7 + int(frame.get("body", 0)) + int(frame.get("shieldX", 0)) + support_arm_x,
		16 + int(frame.get("shieldY", 0)) + int(frame.get("bodyY", 0)) + support_arm_y
	)


func _shield_grip_point(style: String, frame: Dictionary, support_arm_x: int = 0, support_arm_y: int = 0) -> Vector2i:
	# Grip points sit just inside each school shield's inner rim, behind its face.
	var origin := _shield_origin(frame, support_arm_x, support_arm_y)
	var grip_offset_x := 5 if style in ["scutum", "hoplon", "round"] else 4
	return Vector2i(origin.x + grip_offset_x, origin.y + 5)


func _draw_shield_support_hand(image: Image, far_palette: Dictionary, grip: Vector2i) -> void:
	# A restrained shadowed knuckle cluster sits over the shield's inner rim.
	_set_pixel_safe(image, grip.x - 1, grip.y, far_palette["s"])
	_set_pixel_safe(image, grip.x, grip.y, far_palette["m"])
	_set_pixel_safe(image, grip.x, grip.y - 1, far_palette["u"])


func _draw_retiarius_galerus(image: Image, palette: Dictionary, support_shoulder: Vector2i) -> void:
	# A compact metal shoulder plate guards the support-side neck/shoulder.
	var left := support_shoulder.x - 4
	var top := support_shoulder.y - 3
	_stamp(image, ["..KKK.", ".KbbgK", "KbbgggK", ".KbbK."], left, top, palette)
	_set_pixel_safe(image, left + 2, top + 1, palette["k"])


func _draw_trident_support_hand(image: Image, far_palette: Dictionary, grip: Vector2i) -> void:
	# The off-side fingers close around the trident shaft; the primary hand stays fixed.
	_set_pixel_safe(image, grip.x - 1, grip.y - 1, far_palette["K"])
	_set_pixel_safe(image, grip.x, grip.y - 1, far_palette["u"])
	_set_pixel_safe(image, grip.x + 1, grip.y - 1, far_palette["K"])
	_set_pixel_safe(image, grip.x - 1, grip.y, far_palette["s"])
	_set_pixel_safe(image, grip.x, grip.y, far_palette["m"])
	_set_pixel_safe(image, grip.x + 1, grip.y, far_palette["s"])
	_set_pixel_safe(image, grip.x, grip.y + 1, far_palette["K"])


func _trident_support_grip_point(frame: Dictionary, primary_hand: Vector2i) -> Vector2i:
	var geometry := _weapon_pose_geometry(frame)
	var shaft_delta: Vector2 = geometry.get("base_tip", Vector2.ZERO) - geometry.get("hand", Vector2.ZERO)
	var grip_point := (Vector2(primary_hand) + shaft_delta * 0.42).round()
	return Vector2i(int(grip_point.x), int(grip_point.y))


func _frame_for_texture_index(frame_index: int) -> Dictionary:
	var index := frame_index
	for key in ["frames", "locomotionFrames", "retreatFrames", "impactFrames"]:
		var frames: Array = templates.get(key, [])
		if index < frames.size():
			var frame_value = frames[index]
			return frame_value.duplicate(true) if frame_value is Dictionary else {}
		index -= frames.size()
	return {}

func _weapon_pose_geometry(frame: Dictionary) -> Dictionary:
	var hx := 23 + int(frame.get("body", 0)) + int(round(float(frame.get("torsoLean", 0)) * 0.5)) + int(frame.get("weaponArmX", 0))
	var hy := 22 + int(frame.get("weaponArmY", frame.get("armY", 0))) + int(frame.get("bodyY", 0))
	var tracks := {
		"guard": [hx, hy, hx + 8, hy - 4],
		"high": [hx, hy, hx + 3, hy - 12],
		"windup": [hx, hy, hx - 3, hy - 11],
		"strike": [hx, hy, hx + 9, hy - 2],
		"thrust": [hx, hy, 31, hy],
		"follow": [hx, hy, hx + 8, hy + 1],
		"recover": [hx, hy, hx + 7, hy - 2],
		"low": [hx, hy, hx + 8, hy + 4],
		"evade": [hx, hy, hx + 4, hy - 7]
	}
	var point: Array = tracks.get(str(frame.get("weaponPose", "guard")), tracks["guard"])
	return {
		"hand": Vector2(hx, hy),
		"base_tip": Vector2(int(point[2]), int(point[3])),
		"weapon_pose": str(frame.get("weaponPose", "guard"))
	}

func _last_visible_line_point(start_value: Vector2, end_value: Vector2) -> Vector2:
	var x0 := int(start_value.x)
	var y0 := int(start_value.y)
	var x1 := int(end_value.x)
	var y1 := int(end_value.y)
	var dx := absi(x1 - x0)
	var sx := 1 if x0 < x1 else -1
	var dy := -absi(y1 - y0)
	var sy := 1 if y0 < y1 else -1
	var error := dx + dy
	var last_visible := Vector2(-1.0, -1.0)
	while true:
		if x0 >= 0 and x0 < GRID_W and y0 >= 0 and y0 < GRID_H:
			last_visible = Vector2(x0, y0)
		if x0 == x1 and y0 == y1:
			break
		var twice_error := 2 * error
		if twice_error >= dy:
			error += dy
			x0 += sx
		if twice_error <= dx:
			error += dx
			y0 += sy
	if last_visible.x < 0.0:
		return Vector2(-1.0, -1.0)
	return last_visible

func _weapon_contact_with_fallback(start_value: Vector2, end_value: Vector2, geometry: Dictionary) -> Vector2:
	var tip := _last_visible_line_point(start_value, end_value)
	if tip.x >= 0.0:
		return tip
	var hand: Vector2 = geometry.get("hand", Vector2.ZERO)
	var base_tip: Vector2 = geometry.get("base_tip", Vector2.ZERO)
	return _last_visible_line_point(hand, base_tip)

func _weapon_contact_tip(style: String, geometry: Dictionary) -> Vector2:
	var hand: Vector2 = geometry.get("hand", Vector2.ZERO)
	var base_tip: Vector2 = geometry.get("base_tip", Vector2.ZERO)
	var lower_style := style.to_lower()
	if lower_style.contains("falx"):
		return _weapon_contact_with_fallback(base_tip + Vector2(5.0, 1.0), base_tip + Vector2(2.0, 4.0), geometry)
	if lower_style.contains("sica"):
		return _weapon_contact_with_fallback(base_tip + Vector2(3.0, -2.0), base_tip + Vector2(4.0, 1.0), geometry)
	if lower_style.contains("falcata") or lower_style.contains("kopis") or lower_style.contains("khopesh"):
		return _weapon_contact_with_fallback(base_tip + Vector2(3.0, -3.0), base_tip + Vector2(5.0, -1.0), geometry)
	if lower_style.contains("katana"):
		return _weapon_contact_with_fallback(base_tip + Vector2(-2.0, 2.0), base_tip + Vector2(1.0, -2.0), geometry)
	if lower_style.contains("hammer"):
		return _weapon_contact_with_fallback(base_tip + Vector2(-3.0, -2.0), base_tip + Vector2(3.0, -2.0), geometry)
	if lower_style.contains("club"):
		return _weapon_contact_with_fallback(base_tip + Vector2(-1.0, -3.0), base_tip + Vector2(2.0, -1.0), geometry)
	if lower_style.contains("axe") or lower_style.contains("mace"):
		return _weapon_contact_with_fallback(base_tip, base_tip + Vector2(2.0, 0.0), geometry)
	if lower_style.contains("spear") or lower_style.contains("hasta") or lower_style.contains("pilum") or lower_style.contains("trident") or lower_style.contains("venabulum") or lower_style.contains("pike") or lower_style.contains("lance") or lower_style.contains("javelin"):
		return _weapon_contact_with_fallback(base_tip, base_tip + Vector2(0.0, -2.0), geometry)
	if lower_style.contains("cestus") or lower_style.contains("fist") or lower_style.contains("unarmed") or lower_style.contains("hand-wrap"):
		return _weapon_contact_with_fallback(hand, hand + Vector2(3.0, 1.0), geometry)
	if lower_style.contains("crossbow") or lower_style.contains("cranequin"):
		return _weapon_contact_with_fallback(hand, hand + Vector2(6.0, -4.0), geometry)
	if lower_style.contains("bow"):
		return _weapon_contact_with_fallback(hand, hand + Vector2(5.0, -6.0), geometry)
	if lower_style.contains("lasso") or lower_style.contains("net"):
		return _weapon_contact_with_fallback(hand + Vector2(8.0, -8.0), hand + Vector2(4.0, -5.0), geometry)
	if lower_style.contains("sling"):
		return _weapon_contact_with_fallback(hand + Vector2(1.0, -9.0), hand + Vector2(7.0, -3.0), geometry)
	return _last_visible_line_point(hand, base_tip)

func weapon_tip_for_attack_frame(fighter: Dictionary, frame_index: int, riposte: bool = false) -> Vector2:
	var gear: Dictionary = fighter.get("gear", {})
	if str(gear.get("weapon", "")) == "__disarmed__":
		return Vector2.ZERO
	var frame := weapon_attack_frame_descriptor(fighter, frame_index, riposte)
	if frame.is_empty():
		return weapon_tip_for_frame(fighter, frame_index)
	var class_id := str(fighter.get("classId", "murmillo"))
	if not kits.has(class_id):
		class_id = "murmillo"
	var kit: Dictionary = kits.get(class_id, {})
	var style := _weapon_family(_resolve_loadout(gear), kit).to_lower()
	if style.is_empty():
		return Vector2.ZERO
	return _weapon_contact_tip(style, _weapon_pose_geometry(frame))


func weapon_tip_for_frame(fighter: Dictionary, frame_index: int) -> Vector2:
	var gear: Dictionary = fighter.get("gear", {})
	if str(gear.get("weapon", "")) == "__disarmed__":
		return Vector2.ZERO
	var frame := _frame_for_texture_index(frame_index)
	if frame.is_empty():
		return Vector2.ZERO
	var class_id := str(fighter.get("classId", "murmillo"))
	if not kits.has(class_id):
		class_id = "murmillo"
	var kit: Dictionary = kits.get(class_id, {})
	var loadout := _resolve_loadout(gear)
	var style := _weapon_family(loadout, kit).to_lower()
	if style.is_empty():
		return Vector2.ZERO
	return _weapon_contact_tip(style, _weapon_pose_geometry(frame))

func _draw_weapon(image: Image, style: String, palette: Dictionary, frame: Dictionary, level: int) -> void:
	var kind := "blade"
	if style.contains("trident"):
		kind = "trident"
	elif style.contains("hasta") or style.contains("spear") or style.contains("pilum") or style.contains("venabulum") or style.contains("iron-hasta") or style.contains("pike") or style.contains("lance") or style.contains("javelin"):
		kind = "spear"
	elif style.contains("falx"):
		kind = "falx"
	elif style.contains("sica"):
		kind = "curved"
	elif style.contains("katana"):
		kind = "katana"
	elif style.contains("falcata") or style.contains("kopis") or style.contains("khopesh"):
		kind = "hooked"
	elif style.contains("mace") or style.contains("hammer") or style.contains("club"):
		kind = "blunt"
	elif style.contains("axe") or style.contains("broad-axe") or style.contains("northern"):
		kind = "axe"
	elif style.contains("crossbow") or style.contains("cranequin"):
		kind = "crossbow"
	elif style.contains("bow"):
		kind = "bow"
	elif style.contains("cestus") or style.contains("fist") or style.contains("unarmed") or style.contains("hand-wrap"):
		kind = "cestus"
	elif style.contains("sling"):
		kind = "sling"
	elif style.contains("scissor"):
		kind = "scissor"
	elif style.contains("twin"):
		kind = "twin"
	elif style.contains("lasso") or style.contains("net"):
		kind = "lasso"
	var geometry := _weapon_pose_geometry(frame)
	var hand: Vector2 = geometry.get("hand", Vector2.ZERO)
	var base_tip: Vector2 = geometry.get("base_tip", Vector2.ZERO)
	var hx := int(hand.x)
	var hy := int(hand.y)
	var x0 := hx
	var y0 := hy
	var x1 := int(base_tip.x)
	var y1 := int(base_tip.y)
	var shaft_color: Color = palette["v"] if kind in ["spear", "trident"] else palette["u"]
	_pixel_line(image, x0, y0, x1, y1, shaft_color)
	if kind in ["blade", "twin", "scissor", "katana", "falx", "curved", "hooked"]:
		_pixel_line(image, x0 + 1, y0 - 1, x1, y1, palette["j"])
		_pixel_line(image, x0 + 2, y0 - 1, x1 - 1, y1, palette["k"])
		_pixel_line(image, x0 - 2, y0 + 1, x0 + 2, y0 - 2, palette["b"])
		if kind == "scissor":
			_pixel_line(image, hx - 1, hy + 2, hx + 5, hy + 3, palette["a"])
		if kind == "twin":
			_pixel_line(image, hx - 6, hy + 1, hx - 2, hy - 8, palette["j"])
		if kind == "katana":
			_pixel_line(image, x1 - 1, y1 + 1, x1 + 2, y1 - 3, palette["k"])
			_pixel_line(image, x1 - 2, y1 + 2, x1 + 1, y1 - 2, palette["j"])
		if kind == "falx":
			_pixel_line(image, x1, y1, x1 + 3, y1 - 2, palette["j"])
			_pixel_line(image, x1 + 3, y1 - 2, x1 + 5, y1 + 1, palette["k"])
			_pixel_line(image, x1 + 5, y1 + 1, x1 + 2, y1 + 4, palette["j"])
		if kind == "curved":
			_pixel_line(image, x1, y1, x1 + 3, y1 - 2, palette["k"])
			_pixel_line(image, x1 + 3, y1 - 2, x1 + 4, y1 + 1, palette["j"])
		if kind == "hooked":
			_pixel_line(image, x1, y1, x1 + 3, y1 - 3, palette["k"])
			_pixel_line(image, x1 + 3, y1 - 3, x1 + 5, y1 - 1, palette["j"])
	elif kind == "blunt":
		_pixel_line(image, x0, y0, x1, y1, palette["u"])
		_stamp(image, [".KKK.", "KbbbK", "KgggK", ".KbbK"], x1 - 2, y1 - 2, palette)
		if style.contains("hammer"):
			_pixel_line(image, x1 - 3, y1 - 2, x1 + 3, y1 - 2, palette["k"])
		elif style.contains("club"):
			_pixel_line(image, x1 - 1, y1 - 3, x1 + 2, y1 - 1, palette["b"])
	elif kind in ["spear", "trident"]:
		_pixel_line(image, x1 - 1, y1 + 2, x1 + 1, y1 - 2, palette["j"])
		_pixel_line(image, x1, y1 - 2, x1 + 2, y1 + 2, palette["k"])
		if kind == "trident":
			_pixel_line(image, x1 - 2, y1 + 2, x1, y1 - 1, palette["j"])
			_pixel_line(image, x1 + 2, y1 + 2, x1 + 4, y1 - 1, palette["j"])
	elif kind == "axe":
		_stamp(image, [".KKK.", "KbbbK", "KgggK", ".KbbK"], x1 - 2, y1 - 1, palette)
	elif kind == "bow":
		_pixel_line(image, hx + 2, hy - 12, hx + 5, hy - 6, palette["b"])
		_pixel_line(image, hx + 5, hy - 6, hx + 3, hy + 2, palette["b"])
		_pixel_line(image, hx + 2, hy - 12, hx + 3, hy + 2, palette["k"])
	elif kind == "sling":
		_pixel_line(image, hx + 1, hy - 9, hx + 7, hy - 3, palette["b"])
		_pixel_line(image, hx + 7, hy - 3, hx + 4, hy + 2, palette["b"])
		_pixel_line(image, hx + 2, hy - 8, hx + 4, hy + 2, palette["k"])
		_set_pixel_safe(image, hx + 7, hy - 3, palette["g"])
	elif kind == "crossbow":
		# The stock rises from the wrist into the bow rail; keep the authored contact pixel
		# on this visible diagonal so ranged impacts land on the actual weapon silhouette.
		_pixel_line(image, hx, hy, hx + 6, hy - 4, palette["u"])
		_pixel_line(image, hx - 4, hy - 4, hx + 6, hy - 4, palette["b"])
		_pixel_line(image, hx + 1, hy - 9, hx + 1, hy + 1, palette["j"])
		if hy - 5 >= 0 and hx + 1 < GRID_W:
			image.set_pixel(hx + 1, hy - 5, palette["k"])
	elif kind == "cestus":
		_stamp(image, [".KKK.", "KbbgK", "KggbK", ".KKK."], hx - 1, hy - 1, palette)
	elif kind == "lasso":
		_pixel_line(image, hx + 1, hy - 10, hx + 6, hy - 13, palette["w"])
		_pixel_line(image, hx + 6, hy - 13, hx + 8, hy - 8, palette["w"])
		_pixel_line(image, hx + 8, hy - 8, hx + 4, hy - 5, palette["w"])
	_draw_weapon_grip(image, palette, hx, hy, kind)
	if level > 0 and hy - 2 >= 0 and hx < GRID_W:
		image.set_pixel(hx, hy - 2, palette["y"])


func _draw_weapon_grip(image: Image, palette: Dictionary, hand_x: int, hand_y: int, kind: String) -> void:
	if kind == "cestus":
		return
	# Test and fallback renderers may provide partial palettes; keep the grip visible without unsafe lookups.
	var outline_color: Color = palette.get("K", palette.get("#", INK))
	var skin_color: Color = palette.get("s", palette.get("S", Color("#b77b5b")))
	var glove_color: Color = palette.get("u", palette.get("v", outline_color))
	# The hand wraps around the haft instead of letting the blade or shaft float beside the wrist.
	_set_pixel_safe(image, hand_x - 1, hand_y - 1, outline_color)
	_set_pixel_safe(image, hand_x, hand_y - 1, glove_color)
	_set_pixel_safe(image, hand_x + 1, hand_y - 1, outline_color)
	_set_pixel_safe(image, hand_x - 1, hand_y, outline_color)
	_set_pixel_safe(image, hand_x, hand_y, skin_color)
	_set_pixel_safe(image, hand_x + 1, hand_y, skin_color)
	_set_pixel_safe(image, hand_x + 2, hand_y, outline_color)
	_set_pixel_safe(image, hand_x, hand_y + 1, outline_color)
	_set_pixel_safe(image, hand_x + 1, hand_y + 1, outline_color)

func _draw_offhand(image: Image, style: String, palette: Dictionary, frame: Dictionary) -> void:
	var off := style.split("::")[0]
	var x := 7 + int(frame.get("body", 0)) + int(round(float(frame.get("torsoLean", 0)) * 0.5)) + int(frame.get("supportArmX", 0))
	var y := 23 + int(frame.get("supportArmY", frame.get("armY", 0))) + int(frame.get("bodyY", 0))
	if off == "short-sword":
		_pixel_line(image, x, y, x - 2, y - 9, palette["u"])
		_pixel_line(image, x - 1, y - 2, x - 3, y - 10, palette["j"])
		_pixel_line(image, x - 2, y - 3, x - 4, y - 10, palette["k"])
		_pixel_line(image, x - 3, y - 2, x + 1, y - 5, palette["b"])
	elif off == "parrying-dagger":
		_pixel_line(image, x, y, x - 1, y - 7, palette["u"])
		_pixel_line(image, x - 1, y - 2, x - 3, y - 8, palette["j"])
		_pixel_line(image, x - 2, y - 2, x + 1, y - 3, palette["b"])
		_set_pixel_safe(image, x - 3, y - 8, palette["k"])
	elif off == "twin-daggers":
		_pixel_line(image, x, y, x - 2, y - 8, palette["u"])
		_pixel_line(image, x - 1, y - 2, x - 3, y - 9, palette["j"])
		_pixel_line(image, x + 2, y - 1, x + 4, y - 8, palette["u"])
		_pixel_line(image, x + 3, y - 2, x + 5, y - 9, palette["k"])
	elif off == "wakizashi":
		_pixel_line(image, x, y, x - 3, y - 10, palette["u"])
		_pixel_line(image, x - 1, y - 2, x - 4, y - 11, palette["j"])
		_pixel_line(image, x - 2, y - 3, x - 5, y - 11, palette["k"])
		_pixel_line(image, x - 4, y - 2, x + 1, y - 5, palette["b"])

func _draw_profile_weapon_arm_guard(image: Image, palette: Dictionary, style: String, elbow: Vector2i, wrist: Vector2i, arm_width: int) -> void:
	# Small whole-pixel bracers sit on the distal forearm, clear of the wrapped hand.
	if style.is_empty() or style == "none":
		return
	var direction := Vector2(wrist - elbow)
	if direction.length() < 1.0:
		return
	var axis := direction.normalized()
	var normal := Vector2(-axis.y, axis.x)
	var band_offsets: Array[float] = [0.0]
	var band_progress := 0.68
	match style:
		"segmented-bronze", "scale-splint", "lamellar-bracer":
			band_offsets = [-0.8, 0.8]
		"heavy-manica":
			# Retiarius wears this on the support forearm, behind the weapon arm.
			# Keep the three plates near the elbow so the nearer arm cannot hide them.
			band_offsets = [-1.0, 0.0, 1.0]
			band_progress = 0.25
		"steel-manica":
			band_offsets = [-1.0, 0.0, 1.0]
		"linen-wrap", "dual-wrap", "cord-wrap":
			band_offsets = [-0.7, 0.7]
		"cestus-wrap":
			# The cestus fist is drawn over the wrist; keep both linen turns on the
			# compact forearm, nearer the elbow, instead of hiding them under the glove.
			band_offsets = [-0.8, 0.8]
			band_progress = 0.25
	var band_anchor := Vector2(elbow).lerp(Vector2(wrist), band_progress)
	for offset in band_offsets:
		var center := (band_anchor + axis * offset).round()
		_draw_profile_arm_guard_band(image, palette, style, center, normal, arm_width)


func _draw_profile_arm_guard_band(image: Image, palette: Dictionary, style: String, center: Vector2, normal: Vector2, arm_width: int) -> void:
	var across_width := clampi(arm_width, 3, 5)
	var first_offset := -int(across_width / 2)
	var textile_style := style in ["linen-wrap", "dual-wrap", "cord-wrap", "cestus-wrap"]
	var hide_style := style in ["hide-bracer", "iron-fur-wrap"]
	var archer_style := style in ["archer-bracer", "crossbow-bracer"]
	for index in range(across_width):
		var offset := first_offset + index
		var point := (center + normal * float(offset)).round()
		var color: Color = palette["b"]
		if index == 0 or index == across_width - 1:
			color = palette["K"]
		elif textile_style:
			color = palette["c"] if index % 2 == 0 else palette["d"]
		elif hide_style:
			color = palette["u"] if index == 1 else palette["w"]
		elif archer_style:
			color = palette["j"] if index == 1 else palette["i"]
		elif index == 1:
			color = palette["a"]
		elif index == across_width - 2:
			color = palette["g"]
		_set_pixel_safe(image, int(point.x), int(point.y), color)
	# A single raised rivet, stitch or leather knot separates each school's guard family.
	var accent: Color = palette["l"] if textile_style else palette["w"] if hide_style else palette["k"] if archer_style else palette["y"]
	_set_pixel_safe(image, int(center.x), int(center.y), accent)


func _arm_segment_width(profile_arm_width: int) -> int:
	# Lean recruits retain a compact arm; stocky/heavy physiques gain pixel volume.
	return clampi(profile_arm_width + 1, 3, 5)


func _weapon_elbow_bias(style: String) -> Vector2i:
	# The weapon changes the loaded elbow line, but never moves the authored wrist/grip.
	var key := style.to_lower()
	if key.contains("spear") or key.contains("hasta") or key.contains("pilum") or key.contains("trident") or key.contains("venabulum") or key.contains("pike") or key.contains("lance"):
		return Vector2i(0, -1)
	if key.contains("bow") or key.contains("crossbow") or key.contains("cranequin"):
		return Vector2i(-1, -1)
	if key.contains("axe") or key.contains("hammer") or key.contains("mace") or key.contains("club"):
		return Vector2i(-1, 1)
	if key.contains("twin") or key.contains("scissor") or key.contains("dagger") or key.contains("sica") or key.contains("pugio"):
		return Vector2i(1, -1)
	if key.contains("cestus") or key.contains("fist") or key.contains("unarmed") or key.contains("hand-wrap"):
		return Vector2i(1, 0)
	return Vector2i.ZERO


func _draw_articulated_arm_segment(image: Image, start: Vector2i, finish: Vector2i, palette: Dictionary, target_width: int = 3) -> void:
	# Width is authored in whole pixels and follows the recruit's physique; outlines,
	# midtone and highlight remain discrete clusters with no sub-pixel filtering.
	var cross_width := clampi(target_width, 3, 5)
	var delta := finish - start
	var steps := maxi(absi(delta.x), absi(delta.y))
	if steps <= 0:
		_set_pixel_safe(image, start.x, start.y, palette["m"])
		return
	var normal := Vector2(-float(delta.y), float(delta.x)).normalized()
	var first_offset := -int(cross_width / 2)
	for step in range(steps + 1):
		var progress := float(step) / float(steps)
		var point := (Vector2(start) + Vector2(delta) * progress).round()
		for cross_index in range(cross_width):
			var offset := first_offset + cross_index
			var sample := (point + normal * float(offset)).round()
			var color: Color = palette["m"]
			if cross_index == 0 or cross_index == cross_width - 1:
				color = palette["K"]
			elif cross_index == 1:
				color = palette["s"]
			elif cross_index == cross_width - 2:
				color = palette["H"]
			_set_pixel_safe(image, int(sample.x), int(sample.y), color)


func _stamp(image: Image, rows_value: Variant, start_x: int, start_y: int, palette: Dictionary) -> void:
	if not rows_value is Array:
		return
	var rows: Array = rows_value
	for row_index in range(rows.size()):
		var row := str(rows[row_index])
		for column in range(row.length()):
			var symbol := row.substr(column, 1)
			if not palette.has(symbol):
				continue
			_set_pixel_safe(image, start_x + column, start_y + row_index, palette[symbol])

func _stamp_scaled_rows(image: Image, rows_value: Variant, start_x: int, start_y: int, palette: Dictionary, target_width: int, lean: int = 0, knee_bend: int = 0, foot_lift: int = 0, target_height: int = 0) -> void:
	if not rows_value is Array:
		return
	var rows: Array = rows_value
	if rows.is_empty():
		return
	var safe_width := clampi(target_width, 1, GRID_W)
	var draw_height: int = rows.size() if target_height <= 0 else clampi(target_height, 1, GRID_H)
	var source_last_row: int = maxi(1, rows.size() - 1)
	var output_last_row: int = maxi(1, draw_height - 1)
	var knee_start: float = float(mini(4, maxi(1, rows.size() - 1))) / float(source_last_row)
	var ankle_start: float = float(maxi(0, rows.size() - 3)) / float(source_last_row)
	for draw_row in range(draw_height):
		var source_row_index: int = mini(rows.size() - 1, int(round(float(draw_row * source_last_row) / float(output_last_row))))
		var row := str(rows[source_row_index])
		var source_width := row.length()
		if source_width <= 0:
			continue
		var row_progress := float(draw_row) / float(output_last_row)
		var row_lean := int(round(float(lean) * (0.5 - row_progress)))
		var knee_progress := clampf((row_progress - knee_start) / maxf(0.01, 1.0 - knee_start), 0.0, 1.0)
		var row_knee := int(round(float(knee_bend) * knee_progress))
		var ankle_progress := clampf((row_progress - ankle_start) / maxf(0.01, 1.0 - ankle_start), 0.0, 1.0)
		var row_foot_lift := int(round(float(foot_lift) * ankle_progress))
		for column in range(safe_width):
			var source_column := mini(source_width - 1, int(floor(float(column * source_width) / float(safe_width))))
			var symbol := row.substr(source_column, 1)
			if palette.has(symbol):
				_set_pixel_safe(image, start_x + row_lean + row_knee + column, start_y + draw_row + row_foot_lift, palette[symbol])

func _pixel_line(image: Image, x0: int, y0: int, x1: int, y1: int, color: Color) -> void:
	var dx := absi(x1 - x0)
	var sx := 1 if x0 < x1 else -1
	var dy := -absi(y1 - y0)
	var sy := 1 if y0 < y1 else -1
	var error := dx + dy
	while true:
		_set_pixel_safe(image, x0, y0, color)
		if x0 == x1 and y0 == y1:
			break
		var twice := 2 * error
		if twice >= dy:
			error += dy
			x0 += sx
		if twice <= dx:
			error += dx
			y0 += sy

func _set_pixel_safe(image: Image, x: int, y: int, color: Color) -> void:
	if x >= 0 and x < GRID_W and y >= 0 and y < GRID_H:
		image.set_pixel(x, y, color)

func _mirrored(rows_value: Variant) -> Array:
	var result: Array = []
	if not rows_value is Array:
		return result
	for row_value in rows_value:
		var source_row := str(row_value)
		var reversed_row := ""
		for index in range(source_row.length() - 1, -1, -1):
			reversed_row += source_row.substr(index, 1)
		result.append(reversed_row)
	return result

func _fit_silhouette(source: Image, target_height: int) -> Image:
	var top := GRID_H
	var bottom := -1
	for y in range(GRID_H):
		for x in range(GRID_W):
			if source.get_pixel(x, y).a > 0.0:
				top = mini(top, y)
				bottom = maxi(bottom, y)
	if bottom < top:
		return source
	var height := maxi(1, mini(target_height, bottom - top + 1))
	var target_bottom := mini(bottom, GRID_H - 2)
	var target_top := target_bottom - height + 1
	var fitted := Image.create(GRID_W, GRID_H, false, Image.FORMAT_RGBA8)
	fitted.fill(Color(0, 0, 0, 0))
	for y in range(target_top, target_bottom + 1):
		var source_y := top + int(round(float((y - target_top) * (bottom - top)) / float(maxi(1, height - 1))))
		for x in range(GRID_W):
			fitted.set_pixel(x, y, source.get_pixel(x, source_y))
	return fitted

func _scale_silhouette(source: Image, scale_x: float, scale_y: float) -> Image:
	var bottom := -1
	for y in range(GRID_H):
		for x in range(GRID_W):
			if source.get_pixel(x, y).a > 0.0:
				bottom = maxi(bottom, y)
	if bottom < 0:
		return source
	var center_x := float(GRID_W - 1) / 2.0
	var scaled := Image.create(GRID_W, GRID_H, false, Image.FORMAT_RGBA8)
	scaled.fill(Color(0, 0, 0, 0))
	for y in range(GRID_H):
		for x in range(GRID_W):
			var source_x := int(round(center_x + (float(x) - center_x) / scale_x))
			var source_y := int(round(float(bottom) + (float(y - bottom)) / scale_y))
			if source_x >= 0 and source_x < GRID_W and source_y >= 0 and source_y < GRID_H:
				scaled.set_pixel(x, y, source.get_pixel(source_x, source_y))
	return scaled

func _tint_rival(source: Image) -> Image:
	var tinted := source.duplicate()
	for y in range(GRID_H):
		for x in range(GRID_W):
			var color := source.get_pixel(x, y)
			if color.a <= 0.0:
				continue
			tinted.set_pixel(x, y, Color(color.r * 0.72, color.g * 0.72, minf(1.0, color.b * 0.90 + 12.0 / 255.0), color.a))
	return tinted

func _hash_string(value: String) -> int:
	var hash_value: int = 2166136261
	for index in range(value.length()):
		hash_value = ((hash_value ^ value.unicode_at(index)) * 16777619) & 0xffffffff
	return hash_value

func _fallback_image() -> Image:
	var result := Image.create(GRID_W, GRID_H, false, Image.FORMAT_RGBA8)
	result.fill(Color(0, 0, 0, 0))
	return result
