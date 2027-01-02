extends Node2D
class_name PixelFighter

const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const STAGE2_ANIMATION_SCRIPT = preload("res://scripts/combat_animation_library.gd")

const RENDERER_SCRIPT = preload("res://scripts/pixel_template_renderer.gd")
const DEFENSIVE_CONTACT_OVERLAY_SCRIPT = preload("res://scripts/pixel_contact_overlay.gd")
const DEFENSIVE_POSE_FRAMES: Array[int] = [3, 4, 5, 7, 10, 11]
const RECOVERY_POSE_FRAMES: Array[int] = [12, 13, 14, 15, 16, 17]

var fighter_data: Dictionary = {}
var sprite_catalog: Dictionary = {}
var renderer
var sprite: Sprite2D
var animation_phase := "guard"
var frame_clock := 0.0
var frame_cursor := 0
var animation_frames: Array[int] = []
var animation_loops := true
var stage2_external_clock := false
var stage2_visual_school := ""
var stage2_visual_track := ""
var stage2_visual_loop := false
var stage2_visual_elapsed_ms := 0.0
var stage2_visual_frame := -1
var stage2_self_clock := 0.0
var pose_offset := Vector2.ZERO
var pose_offset_target := Vector2.ZERO
var facing_left := false
var rival_tint := false
var impact_emphasis := 1.0
var impact_direction := Vector2.ZERO
var frames_per_second := 24.0
var textures: Array[Texture2D] = []
var weapon_strike_texture_indices: Dictionary = {}
var weapon_riposte_texture_indices: Dictionary = {}
var defensive_texture_indices: Dictionary = {}
var weapon_recovery_texture_indices: Dictionary = {}
var attack_trail_source_frames: Dictionary = {}
var defensive_contact_time := 0.0
var defensive_contact_profile: Dictionary = {}
var defensive_contact_overlay
var visual_hitstop_remaining := 0.0
var visual_hitstop_elapsed := 0.0
var visual_hitstop_offset := Vector2.ZERO
var visual_hitstop_direction := Vector2.ZERO
var visual_hitstop_strength := 1.0
var pending_visual_state: Dictionary = {}
var has_pending_visual_state := false
var hit_flash_remaining := 0.0
var hit_flash_material: ShaderMaterial

func _ready() -> void:
	if sprite == null:
		sprite = Sprite2D.new()
		sprite.centered = false
		sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		add_child(sprite)
	_ensure_defensive_contact_overlay()
	_ensure_hit_flash_material()

func _ensure_defensive_contact_overlay() -> void:
	if is_instance_valid(defensive_contact_overlay):
		return
	defensive_contact_overlay = DEFENSIVE_CONTACT_OVERLAY_SCRIPT.new()
	defensive_contact_overlay.name = "DefensiveContactOverlay"
	defensive_contact_overlay.z_index = 1
	add_child(defensive_contact_overlay)

func _ensure_hit_flash_material() -> void:
	if sprite == null:
		return
	if hit_flash_material == null:
		var flash_shader := Shader.new()
		flash_shader.code = "shader_type canvas_item;\nuniform float flash_strength : hint_range(0.0, 1.0) = 0.0;\nvoid fragment() {\n\tCOLOR.rgb = mix(COLOR.rgb, vec3(1.0), flash_strength);\n}\n"
		hit_flash_material = ShaderMaterial.new()
		hit_flash_material.shader = flash_shader
	sprite.material = hit_flash_material


func configure(data: Dictionary, visual_data: Dictionary, face_left: bool = false, is_rival: bool = false, display_scale: float = 4.0) -> void:
	fighter_data = data.duplicate(true)
	sprite_catalog = visual_data
	facing_left = face_left
	rival_tint = is_rival
	scale = Vector2(maxf(1.0, display_scale), maxf(1.0, display_scale))
	if sprite == null:
		sprite = Sprite2D.new()
		sprite.centered = false
		sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		add_child(sprite)
	_ensure_defensive_contact_overlay()
	_ensure_hit_flash_material()
	sprite.flip_h = facing_left
	sprite.centered = false
	sprite.position = Vector2.ZERO
	sprite.rotation = 0.0
	renderer = RENDERER_SCRIPT.new()
	renderer.configure(sprite_catalog)
	textures.clear()
	weapon_strike_texture_indices.clear()
	weapon_riposte_texture_indices.clear()
	defensive_texture_indices.clear()
	weapon_recovery_texture_indices.clear()
	attack_trail_source_frames.clear()
	defensive_contact_time = 0.0
	defensive_contact_profile.clear()
	defensive_contact_overlay.clear_contact()
	var frame_count := int(sprite_catalog.get("pixelArt", {}).get("width", 32))
	var frames: Array = sprite_catalog.get("templates", {}).get("frames", [])
	frame_count = frames.size()
	if frame_count <= 0:
		frame_count = 24
	for index in range(frame_count):
		var image: Image = renderer.render_frame(fighter_data, index, rival_tint)
		textures.append(ImageTexture.create_from_image(image))
	var locomotion_frames: Array = sprite_catalog.get("templates", {}).get("locomotionFrames", [])
	for locomotion_index in range(locomotion_frames.size()):
		var movement_image: Image = renderer.render_locomotion_frame(fighter_data, locomotion_index, false, rival_tint)
		textures.append(ImageTexture.create_from_image(movement_image))
	var retreat_frames: Array = sprite_catalog.get("templates", {}).get("retreatFrames", [])
	for retreat_index in range(retreat_frames.size()):
		var retreat_image: Image = renderer.render_locomotion_frame(fighter_data, retreat_index, true, rival_tint)
		textures.append(ImageTexture.create_from_image(retreat_image))
	var impact_frames: Array = sprite_catalog.get("templates", {}).get("impactFrames", [])
	for impact_index in range(impact_frames.size()):
		var impact_image: Image = renderer.render_frame(fighter_data, 0, rival_tint, impact_frames[impact_index])
		textures.append(ImageTexture.create_from_image(impact_image))
	if not BEAST_RULES_SCRIPT.is_beast_actor(fighter_data):
		for attack_frame_index in range(6, 17):
			var strike_image: Image = renderer.render_weapon_attack_frame(fighter_data, attack_frame_index, false, rival_tint)
			weapon_strike_texture_indices[attack_frame_index] = textures.size()
			textures.append(ImageTexture.create_from_image(strike_image))
		for riposte_frame_index in range(6, 17):
			var riposte_image: Image = renderer.render_weapon_attack_frame(fighter_data, riposte_frame_index, true, rival_tint)
			weapon_riposte_texture_indices[riposte_frame_index] = textures.size()
			textures.append(ImageTexture.create_from_image(riposte_image))
		for defensive_frame_index in DEFENSIVE_POSE_FRAMES:
			var defensive_image: Image = renderer.render_defensive_frame(fighter_data, defensive_frame_index, rival_tint)
			defensive_texture_indices[defensive_frame_index] = textures.size()
			textures.append(ImageTexture.create_from_image(defensive_image))
		for recovery_frame_index in RECOVERY_POSE_FRAMES:
			var recovery_image: Image = renderer.render_weapon_recovery_frame(fighter_data, recovery_frame_index, rival_tint)
			weapon_recovery_texture_indices[recovery_frame_index] = textures.size()
			textures.append(ImageTexture.create_from_image(recovery_image))
	frames_per_second = _base_animation_rate()
	frame_cursor = 0
	frame_clock = 0.0
	pose_offset = Vector2.ZERO
	pose_offset_target = Vector2.ZERO
	impact_direction = Vector2.ZERO
	animation_phase = ""
	set_combat_pose("guard")
	queue_redraw()

func configure_yard_preview(data: Dictionary, visual_data: Dictionary, face_left: bool = false, pose: String = "guard", is_rival: bool = false) -> void:
	# The Ludus yard needs only the active pose track. Full combat retains
	# configure(), which pre-renders every attack, reaction and movement atlas.
	fighter_data = data.duplicate(true)
	sprite_catalog = visual_data
	facing_left = face_left
	rival_tint = is_rival
	scale = Vector2.ONE
	if sprite == null:
		sprite = Sprite2D.new()
		sprite.centered = false
		sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		add_child(sprite)
	_ensure_defensive_contact_overlay()
	_ensure_hit_flash_material()
	sprite.flip_h = facing_left
	sprite.centered = false
	sprite.position = Vector2.ZERO
	sprite.rotation = 0.0
	renderer = RENDERER_SCRIPT.new()
	renderer.configure(sprite_catalog)
	textures.clear()
	weapon_strike_texture_indices.clear()
	weapon_riposte_texture_indices.clear()
	defensive_texture_indices.clear()
	weapon_recovery_texture_indices.clear()
	attack_trail_source_frames.clear()
	defensive_contact_time = 0.0
	defensive_contact_profile.clear()
	defensive_contact_overlay.clear_contact()

	var normalized := "strike" if pose == "attack" else pose
	var templates: Dictionary = sprite_catalog.get("templates", {})
	var base_frames: Array = templates.get("frames", [])
	var locomotion_frames: Array = templates.get("locomotionFrames", [])
	var retreat_frames: Array = templates.get("retreatFrames", [])
	var impact_frames: Array = templates.get("impactFrames", [])
	var source_track := _track_for_phase(normalized)
	animation_frames.clear()
	for source_frame in source_track:
		var image: Image
		if normalized == "parry":
			image = renderer.render_defensive_frame(fighter_data, source_frame, rival_tint)
		elif normalized == "recover" and RECOVERY_POSE_FRAMES.has(source_frame):
			image = renderer.render_weapon_recovery_frame(fighter_data, source_frame, rival_tint)
		elif normalized in ["strike", "riposte"] and source_frame >= 6 and source_frame <= 16:
			image = renderer.render_weapon_attack_frame(fighter_data, source_frame, normalized == "riposte", rival_tint)
		elif source_frame >= base_frames.size() and source_frame < base_frames.size() + locomotion_frames.size():
			image = renderer.render_locomotion_frame(fighter_data, source_frame - base_frames.size(), false, rival_tint)
		elif source_frame >= base_frames.size() + locomotion_frames.size() and source_frame < base_frames.size() + locomotion_frames.size() + retreat_frames.size():
			var retreat_index := source_frame - base_frames.size() - locomotion_frames.size()
			image = renderer.render_locomotion_frame(fighter_data, retreat_index, true, rival_tint)
		elif source_frame >= base_frames.size() + locomotion_frames.size() + retreat_frames.size() and source_frame < base_frames.size() + locomotion_frames.size() + retreat_frames.size() + impact_frames.size():
			var impact_index := source_frame - base_frames.size() - locomotion_frames.size() - retreat_frames.size()
			image = renderer.render_frame(fighter_data, 0, rival_tint, impact_frames[impact_index])
		else:
			image = renderer.render_frame(fighter_data, source_frame, rival_tint)
		if normalized in ["strike", "riposte"] and source_frame >= 6 and source_frame <= 16:
			attack_trail_source_frames[textures.size()] = source_frame
		textures.append(ImageTexture.create_from_image(image))
		animation_frames.append(textures.size() - 1)
		if normalized == "parry":
			defensive_texture_indices[textures.size() - 1] = textures.size() - 1
		elif normalized == "recover":
			weapon_recovery_texture_indices[textures.size() - 1] = textures.size() - 1

	frames_per_second = _base_animation_rate()
	frame_cursor = 0
	frame_clock = 0.0
	pose_offset = Vector2.ZERO
	pose_offset_target = Vector2.ZERO
	impact_direction = Vector2.ZERO
	animation_phase = normalized
	animation_loops = normalized in ["idle", "guard", "approach", "retreat"]
	var animation_seed := int(fighter_data.get("visualSeed", 0))
	if animation_loops and not animation_frames.is_empty():
		frame_cursor = posmod(animation_seed, animation_frames.size())
	_apply_pose_transform()
	_update_texture()
	queue_redraw()


func set_facing(direction: int) -> void:
	facing_left = direction < 0
	if is_instance_valid(defensive_contact_overlay) and defensive_contact_time > 0.0:
		defensive_contact_overlay.set_mirrored(facing_left)
	if sprite != null:
		sprite.flip_h = facing_left
		_apply_pose_transform()

func set_combat_pose(pose: String) -> void:
	var normalized := pose
	if pose == "attack":
		normalized = "strike"
	if not stage2_visual_track.is_empty():
		_clear_stage2_atlas_visual()
		animation_phase = ""
	stage2_external_clock = false
	if animation_phase == normalized:
		return
	animation_phase = normalized
	impact_emphasis = 1.0
	impact_direction = Vector2.ZERO
	frame_clock = 0.0
	frame_cursor = 0
	animation_frames = _track_for_phase(normalized)
	animation_loops = normalized in ["idle", "guard", "approach", "retreat"]
	var animation_seed := int(fighter_data.get("visualSeed", 0))
	frame_cursor = posmod(animation_seed, animation_frames.size()) if normalized in ["idle", "guard", "approach", "retreat"] and not animation_frames.is_empty() else 0
	_apply_pose_transform()
	_update_texture()

func set_actor_visual_state(actor: Dictionary) -> void:
	if visual_hitstop_remaining > 0.0:
		pending_visual_state = actor.duplicate(true)
		has_pending_visual_state = true
		return
	var school := str(actor.get("classId", fighter_data.get("classId", ""))).to_lower()
	var action := str(actor.get("stage2AttackAction", "")).to_lower()
	var phase := str(actor.get("phase", "guard")).to_lower()
	if actor.has("stage2Facing"):
		set_facing(int(actor.get("stage2Facing", 1)))
	elif actor.has("facing"):
		set_facing(int(actor.get("facing", 1)))
	var supports_stage2_atlas := has_stage2_art(school) and not BEAST_RULES_SCRIPT.is_beast_actor(actor)
	if supports_stage2_atlas:
		if action in ["tajo", "estocada"]:
			var attack_pose := "riposte" if phase == "riposte" else "strike"
			if _set_stage2_track_visual(school, action, float(actor.get("stage2AttackElapsedMs", 0.0)), false, attack_pose):
				return
			if not stage2_visual_track.is_empty():
				_clear_stage2_atlas_visual()
				animation_phase = ""
			_set_stage2_attack_visual(school, action, float(actor.get("stage2AttackElapsedMs", 0.0)))
			return
		if phase in ["guard", "idle", "recover"]:
			if _set_stage2_track_visual(school, "guardia", -1.0, true, "guard"):
				return
		elif phase in ["attack", "riposte", "strike", "evade", "fallen", "reload"]:
			if _set_stage2_action_visual(school, phase):
				return
		elif phase in ["approach", "retreat"]:
			if _set_stage2_track_visual(school, "correr", -1.0, true, phase):
				return
		elif phase == "parry":
			var parry_total_ms := 220.0
			var parry_remaining_ms := clampf(float(actor.get("phaseTime", 0.0)) * 1000.0, 0.0, parry_total_ms)
			var parry_progress := (parry_total_ms - parry_remaining_ms) / parry_total_ms
			var bloqueo_elapsed_ms := parry_progress * STAGE2_ANIMATION_SCRIPT.atlas_engine_duration_ms(school, "bloqueo")
			if _set_stage2_track_visual(school, "bloqueo", bloqueo_elapsed_ms, false, "parry"):
				return
		elif phase in ["hit", "stagger"]:
			var injury_total_ms := 280.0 if phase == "hit" else 380.0
			var injury_remaining_ms := clampf(float(actor.get("phaseTime", 0.0)) * 1000.0, 0.0, injury_total_ms)
			var injury_progress := (injury_total_ms - injury_remaining_ms) / injury_total_ms
			var injury_elapsed_ms := injury_progress * STAGE2_ANIMATION_SCRIPT.atlas_engine_duration_ms(school, "herido")
			if _set_stage2_track_visual(school, "herido", injury_elapsed_ms, false, phase):
				return
	if not stage2_visual_track.is_empty():
		_clear_stage2_atlas_visual()
		animation_phase = ""
	if stage2_external_clock:
		stage2_external_clock = false
		animation_phase = ""
	set_combat_pose(phase)


func has_stage2_art(school: String) -> bool:
	return not STAGE2_ANIMATION_SCRIPT.atlas_track_profile(school, "guardia").is_empty()


func _first_stage2_track(school: String, candidates: Array) -> String:
	for track in candidates:
		if not STAGE2_ANIMATION_SCRIPT.atlas_track_profile(school, track).is_empty():
			return track
	return "guardia"


# Actions without a simulator clock play through once on the sprite's own clock.
func _set_stage2_action_visual(school: String, phase: String) -> bool:
	var candidates: Array = ["tajo", "estocada", "directo", "disparo"]
	var speed := 1.6
	match phase:
		"riposte":
			candidates = ["estocada", "gancho", "golpe_de_arco", "tajo"]
		"evade":
			candidates = ["esquive"]
		"reload":
			candidates = ["recarga"]
			speed = 1.0
		"fallen":
			candidates = ["muerte"]
			speed = 1.0
	var pose := "strike" if phase == "attack" else phase
	if not _set_stage2_track_visual(school, _first_stage2_track(school, candidates), -1.0, false, pose):
		return false
	stage2_self_clock = speed
	return true


# Still and ambient views (courtyard, roster dossiers) use the same art as the arena.
func show_portrait(pose: String) -> bool:
	var school := str(fighter_data.get("classId", "")).to_lower()
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter_data) or not has_stage2_art(school):
		return false
	if pose in ["strike", "riposte"]:
		return _set_stage2_action_visual(school, pose)
	var track := "correr" if pose in ["approach", "retreat"] else "bloqueo" if pose == "parry" else "herido" if pose in ["hit", "stagger"] else "guardia"
	return _set_stage2_track_visual(school, track, -1.0, track in ["guardia", "correr"], pose)


# Static and ambient views can select an explicit manifest track from data/stage2_atlases.json.
func set_atlas_track(school: String, track: String, pose: String, loop: bool = true) -> bool:
	return _set_stage2_track_visual(school, track, -1.0, loop, pose)


func _stage2_art_pixel() -> float:
	return maxf(2.0, roundf(absf(scale.x) * 0.5))


func _clear_stage2_atlas_visual() -> void:
	stage2_visual_school = ""
	stage2_visual_track = ""
	stage2_visual_loop = false
	stage2_visual_elapsed_ms = 0.0
	stage2_visual_frame = -1
	stage2_external_clock = false
	stage2_self_clock = 0.0
	if sprite != null:
		sprite.modulate = Color.WHITE
		sprite.scale = Vector2.ONE
		sprite.centered = false


func _set_stage2_track_visual(school: String, track: String, elapsed_ms: float, loop: bool, pose: String) -> bool:
	var profile := STAGE2_ANIMATION_SCRIPT.atlas_track_profile(school, track)
	if profile.is_empty() or int(profile.get("frames", 0)) <= 0:
		return false
	var first_frame := STAGE2_ANIMATION_SCRIPT.atlas_frame_texture(school, track, 0)
	if first_frame == null:
		return false
	var entering_track := stage2_visual_school != school or stage2_visual_track != track
	if entering_track:
		stage2_visual_school = school
		stage2_visual_track = track
		stage2_visual_elapsed_ms = 0.0
		stage2_visual_frame = -1
		stage2_visual_loop = loop
	elif stage2_visual_loop != loop:
		stage2_visual_loop = loop
	stage2_self_clock = 0.0
	if not loop and elapsed_ms < 0.0:
		stage2_self_clock = 1.0
	if elapsed_ms >= 0.0:
		stage2_visual_elapsed_ms = elapsed_ms
	if stage2_visual_loop:
		var duration_ms := STAGE2_ANIMATION_SCRIPT.atlas_engine_duration_ms(school, track)
		stage2_visual_elapsed_ms = fposmod(stage2_visual_elapsed_ms, maxf(1.0, duration_ms))
	if animation_phase != pose:
		animation_phase = pose
		impact_emphasis = 1.0
		impact_direction = Vector2.ZERO
		_apply_pose_transform()
	stage2_external_clock = true
	sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	sprite.modulate = Color(1.0, 0.82, 0.80) if rival_tint else Color.WHITE
	_sync_sprite_transform()
	_update_stage2_atlas_texture()
	return true


func stage2_weapon_tip_global() -> Vector2:
	return _stage2_weapon_point_global("weapon_tip_px")


func stage2_weapon_base_global() -> Vector2:
	return _stage2_weapon_point_global("weapon_base_px")


func _stage2_weapon_point_global(geometry_key: String) -> Vector2:
	if sprite == null or not is_instance_valid(sprite) or not sprite.centered:
		return Vector2.ZERO
	if stage2_visual_track not in ["tajo", "estocada"] or stage2_visual_frame < 0:
		return Vector2.ZERO
	var geometry := STAGE2_ANIMATION_SCRIPT.frame_contact_geometry(stage2_visual_school, stage2_visual_track, stage2_visual_frame)
	var point_value: Variant = geometry.get(geometry_key, [])
	var profile := STAGE2_ANIMATION_SCRIPT.atlas_track_profile(stage2_visual_school, stage2_visual_track)
	var cell: Array = profile.get("cell_px", [])
	if not (point_value is Array) or point_value.size() != 2 or cell.size() != 2:
		return Vector2.ZERO
	var point_x := float(point_value[0])
	if facing_left:
		point_x = float(cell[0]) - point_x
	var local_point := Vector2(point_x - float(cell[0]) * 0.5, float(point_value[1]) - float(cell[1]) * 0.5)
	return sprite.to_global(local_point)


func _update_stage2_atlas_texture() -> void:
	if stage2_visual_track.is_empty() or sprite == null:
		return
	var next_frame := STAGE2_ANIMATION_SCRIPT.atlas_frame_index(stage2_visual_school, stage2_visual_track, stage2_visual_elapsed_ms)
	if next_frame == stage2_visual_frame and sprite.texture != null:
		return
	var next_texture := STAGE2_ANIMATION_SCRIPT.atlas_frame_texture(stage2_visual_school, stage2_visual_track, next_frame)
	if next_texture == null:
		_clear_stage2_atlas_visual()
		return
	stage2_visual_frame = next_frame
	sprite.texture = next_texture
	queue_redraw()


func _set_stage2_attack_visual(school: String, action: String, elapsed_ms: float) -> void:
	var profile := STAGE2_ANIMATION_SCRIPT.action_profile(school, action)
	var durations: Array = profile.get("durations_ms", [])
	var strike_track: Array[int] = _weapon_strike_track()
	if profile.is_empty() or durations.is_empty() or strike_track.is_empty():
		if stage2_external_clock:
			stage2_external_clock = false
			animation_phase = ""
		set_combat_pose("strike")
		return
	var entering_stage2 := not stage2_external_clock
	if animation_phase != "strike":
		animation_phase = "strike"
		impact_emphasis = 1.0
		impact_direction = Vector2.ZERO
		_apply_pose_transform()
	if entering_stage2:
		frame_clock = 0.0
	animation_frames = strike_track
	animation_loops = false
	var stage2_frame := STAGE2_ANIMATION_SCRIPT.frame_index(school, action, elapsed_ms)
	var mapped_cursor := clampi(
		roundi(float(stage2_frame) * float(strike_track.size() - 1) / float(maxi(1, durations.size() - 1))),
		0,
		strike_track.size() - 1
	)
	var frame_changed := entering_stage2 or mapped_cursor != frame_cursor
	frame_cursor = mapped_cursor
	stage2_external_clock = true
	if frame_changed:
		_update_texture()


func _defensive_contact_profile() -> Dictionary:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter_data):
		return {}
	var class_id := str(fighter_data.get("classId", "murmillo")).to_lower()
	var kit: Dictionary = sprite_catalog.get("kits", {}).get(class_id, {})
	var gear: Dictionary = fighter_data.get("gear", {})
	var weapon_style := _weapon_style()
	if class_id == "scissor" and weapon_style.contains("scissor"):
		var scissor_weapon: Dictionary = _weapon_trail_profile()
		var scissor_anchor := Vector2(scissor_weapon.get("tip", Vector2i(26, 21))) + Vector2(-2.0, 1.0)
		return {
			"kind": "scissor_catch",
			"anchor": scissor_anchor.round(),
			"segments": [
				[Vector2(-4.0, -3.0), Vector2.ZERO],
				[Vector2.ZERO, Vector2(4.0, -3.0)],
				[Vector2(-4.0, 3.0), Vector2.ZERO],
				[Vector2.ZERO, Vector2(4.0, 3.0)]
			],
			"edgeColor": Color("#3d4548"),
			"lightColor": Color("#e2d5b5"),
			"duration": 0.18
		}
	if class_id == "retiarius" and (weapon_style.contains("trident") or str(kit.get("shield", "")) == "net"):
		var trident_weapon: Dictionary = _weapon_trail_profile()
		var trident_anchor := Vector2(trident_weapon.get("tip", Vector2i(32, 16))) + Vector2(1.0, 2.0)
		return {
			"kind": "net_control",
			"anchor": trident_anchor.round(),
			"segments": [
				[Vector2(-3.0, -2.0), Vector2(3.0, 2.0)],
				[Vector2(-3.0, 2.0), Vector2(3.0, -2.0)],
				[Vector2(-1.0, -2.0), Vector2(-1.0, 2.0)],
				[Vector2(1.0, -2.0), Vector2(1.0, 2.0)]
			],
			"edgeColor": Color("#244d4a"),
			"lightColor": Color("#9bc4b2"),
			"duration": 0.20
		}
	var shield_style := str(kit.get("shield", "none")).to_lower()
	var shield_id := str(gear.get("shield", ""))
	if not shield_id.is_empty():
		var shield_visual: Dictionary = sprite_catalog.get("equipmentVisuals", {}).get(shield_id, {})
		if str(shield_visual.get("slot", "")) == "shield":
			shield_style = str(shield_visual.get("family", shield_visual.get("style", "shield"))).to_lower()
		else:
			shield_style = "none"
	if shield_style in ["none", "net", "lasso"]:
		return {}
	return {
		"kind": "shield_check",
		"anchor": Vector2(6.0, 21.0),
		"segments": [
			[Vector2(-3.0, -5.0), Vector2(2.0, -3.0)],
			[Vector2(2.0, -3.0), Vector2(4.0, 1.0)],
			[Vector2(4.0, 1.0), Vector2(0.0, 4.0)]
		],
		"edgeColor": Color("#55432f"),
		"lightColor": Color("#ddbd80"),
		"duration": 0.16
	}

func _defensive_contact_anchor() -> Vector2:
	if defensive_contact_profile.is_empty():
		return Vector2.ZERO
	var anchor := Vector2(defensive_contact_profile.get("anchor", Vector2.ZERO))
	if facing_left:
		anchor.x = 32.0 - anchor.x
	return anchor.round()

func set_defensive_contact() -> void:
	var profile := _defensive_contact_profile()
	if profile.is_empty():
		return
	defensive_contact_profile = profile
	defensive_contact_time = float(profile.get("duration", 0.16))
	_ensure_defensive_contact_overlay()
	_ensure_hit_flash_material()
	defensive_contact_overlay.set_contact(defensive_contact_profile, defensive_contact_time, facing_left)


func set_impact_emphasis(kind: String, damage: float = 0.0, max_hp: float = 0.0, critical: bool = false, direction: Vector2 = Vector2.ZERO, weapon_type: String = "melee", weapon_damage: float = 2.0, ranged: bool = false) -> void:
	impact_direction = direction.normalized() if direction.length_squared() > 0.001 else Vector2.ZERO
	var severity_scale := 1.0
	if damage > 0.0 and max_hp > 0.0:
		var damage_ratio := clampf(damage / max_hp, 0.0, 1.0)
		severity_scale = clampf(1.0 + damage_ratio * 0.8, 1.0, 1.25)
	if critical:
		severity_scale = maxf(severity_scale, 1.18)
	var weapon_force_scale := 1.0
	if ranged:
		weapon_force_scale = 0.72
	elif weapon_type == "unarmed":
		weapon_force_scale = 0.80
	elif weapon_damage >= 5.0:
		weapon_force_scale = 1.14
	elif weapon_damage >= 4.0:
		weapon_force_scale = 1.08
	elif weapon_type == "spear":
		weapon_force_scale = 0.96
	match kind:
		"hit":
			impact_emphasis = 1.18 * severity_scale * weapon_force_scale
		"stagger":
			impact_emphasis = 1.32 * severity_scale * weapon_force_scale
		"parry":
			impact_emphasis = 1.12
		_:
			impact_emphasis = 1.0
	_apply_pose_transform()

func trigger_visual_hitstop(duration_ms: int, direction: Vector2 = Vector2.ZERO, strength: float = 1.0) -> void:
	if duration_ms <= 0:
		return
	visual_hitstop_remaining = maxf(visual_hitstop_remaining, float(duration_ms) / 1000.0)
	visual_hitstop_elapsed = 0.0
	visual_hitstop_direction = direction.normalized() if direction.length_squared() > 0.001 else Vector2.ZERO
	visual_hitstop_strength = clampf(strength, 0.5, 2.0)
	visual_hitstop_offset = Vector2.ZERO


func trigger_hit_flash(duration_ms: int = 34) -> void:
	if duration_ms <= 0:
		return
	_ensure_hit_flash_material()
	hit_flash_remaining = maxf(hit_flash_remaining, float(duration_ms) / 1000.0)
	if hit_flash_material != null:
		hit_flash_material.set_shader_parameter("flash_strength", 1.0)
	queue_redraw()


func _base_animation_rate() -> float:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter_data):
		var movement: Dictionary = fighter_data.get("movement", {})
		var movement_speed := float(movement.get("speed", 64.0))
		# Match sprite cadence to each creature's authored pursuit speed.
		return clampf(movement_speed * 0.28, 12.0, 24.0)
	var physique_id := str(fighter_data.get("physique", fighter_data.get("bodyType", fighter_data.get("build", "")))).to_lower()
	if physique_id.is_empty():
		var kits: Dictionary = sprite_catalog.get("kits", {})
		var kit: Dictionary = kits.get(str(fighter_data.get("classId", "murmillo")), {})
		physique_id = str(kit.get("build", "athletic")).to_lower()
	match physique_id:
		"lean", "lithe", "slight":
			return 26.5
		"athletic":
			return 25.0
		"stocky", "compact":
			return 23.5
		"heavy", "powerful", "muscular":
			return 22.5
		_:
			return 25.0

func _stance_id() -> String:
	var kits: Dictionary = sprite_catalog.get("kits", {})
	var kit: Dictionary = kits.get(str(fighter_data.get("classId", "murmillo")), {})
	return str(kit.get("stanceProfile", "square"))

func _guard_track() -> Array[int]:
	match _stance_id():
		"pressing":
			return [0, 1, 3, 4, 3, 19]
		"bladed":
			return [23, 0, 19, 1]
		"wide":
			return [2, 0, 3, 19]
		"mobile":
			return [19, 0, 1, 3, 1, 23]
		"hunter":
			return [2, 3, 4, 2, 3, 19]
		"compact":
			return [0, 3, 1, 3]
		"ranged":
			return [0, 19, 1]
		_:
			return [0, 1, 2, 1, 3, 19]

func _phase_rate_multiplier() -> float:
	if not BEAST_RULES_SCRIPT.is_beast_actor(fighter_data):
		if animation_phase == "parry":
			return maxf(1.0, 26.0 / maxf(1.0, frames_per_second))
		if animation_phase == "recover":
			return maxf(1.0, 25.5 / maxf(1.0, frames_per_second))
	if animation_phase in ["strike", "riposte"]:
		var style := _weapon_style()
		if style.contains("bow") or style.contains("crossbow") or style.contains("cranequin"):
			return 0.88
		if style.contains("axe") or style.contains("mace") or style.contains("hammer") or style.contains("club") or style.contains("scissor"):
			return 0.84
		if style.contains("cestus") or style.contains("fist") or style.contains("unarmed"):
			return 1.14
		if style.contains("twin") or style.contains("dagger") or style.contains("sica") or style.contains("pugio"):
			return 1.14
		return 1.0
	if animation_phase in ["approach", "retreat"]:
		match _stance_id():
			"mobile":
				return 0.70
			"pressing":
				return 0.66
			"bladed":
				return 0.63
			"wide":
				return 0.60
			"hunter":
				return 0.68
			"compact":
				return 0.62
			"ranged":
				return 0.58
			_:
				return 0.65
	if animation_phase not in ["idle", "guard"]:
		return 1.0
	match _stance_id():
		"mobile":
			return 1.12
		"pressing":
			return 1.04
		"bladed":
			return 0.98
		"wide":
			return 0.90
		"hunter":
			return 1.0
		"compact":
			return 0.94
		"ranged":
			return 0.82
		_:
			return 1.0

func _pose_motion_response() -> float:
	# Higher response values settle faster; recruit mass and weapon weight shape the visual momentum.
	var physique_weight := clampf((frames_per_second - 22.5) / 4.0, 0.0, 1.0)
	var response := lerpf(16.0, 24.0, physique_weight)
	match animation_phase:
		"strike", "riposte":
			var style := _weapon_style()
			if style.contains("axe") or style.contains("mace") or style.contains("hammer") or style.contains("club") or style.contains("scissor"):
				response *= 0.78
			elif style.contains("bow") or style.contains("crossbow") or style.contains("cranequin"):
				response *= 0.90
			elif style.contains("spear") or style.contains("hasta") or style.contains("pilum") or style.contains("trident") or style.contains("venabulum"):
				response *= 1.08
			elif style.contains("twin") or style.contains("dagger") or style.contains("sica") or style.contains("pugio") or style.contains("cestus") or style.contains("fist"):
				response *= 1.16
		"hit":
			response *= 0.92
		"stagger":
			response *= 0.78
		"parry", "evade":
			response *= 1.10
		"approach", "retreat":
			var locomotion_profile := _stance_locomotion_profile()
			response *= float(locomotion_profile.get("response", 1.0))
			if animation_phase == "retreat":
				response *= 0.94
		"recover":
			response *= 0.86
		"fallen":
			response *= 0.68
	return clampf(response, 12.0, 30.0)

func _weapon_style() -> String:
	var gear: Dictionary = fighter_data.get("gear", {})
	var weapon_id := str(gear.get("weapon", ""))
	if weapon_id == "__disarmed__":
		return "none"
	var kits: Dictionary = sprite_catalog.get("kits", {})
	var kit: Dictionary = kits.get(str(fighter_data.get("classId", "murmillo")), {})
	if weapon_id.is_empty():
		return str(kit.get("weapon", "gladius")).to_lower()
	var visuals: Dictionary = sprite_catalog.get("equipmentVisuals", {})
	var visual: Dictionary = visuals.get(weapon_id, {})
	return str(visual.get("family", visual.get("style", kit.get("weapon", "gladius")))).to_lower().split("::")[0]

func _weapon_strike_track() -> Array[int]:
	var style := _weapon_style()
	if style.contains("bow") or style.contains("crossbow") or style.contains("cranequin"):
		return [6, 7, 8, 12, 13]
	if style.contains("spear") or style.contains("hasta") or style.contains("pilum") or style.contains("trident") or style.contains("venabulum"):
		return [6, 7, 8, 10, 11, 12, 13]
	if style.contains("cestus") or style.contains("fist") or style.contains("unarmed"):
		return [7, 8, 10, 11, 13, 14]
	if style.contains("twin") or style.contains("dagger") or style.contains("sica") or style.contains("pugio"):
		return [7, 8, 10, 11, 13, 14]
	if style.contains("axe") or style.contains("mace") or style.contains("hammer") or style.contains("club") or style.contains("scissor"):
		return [6, 7, 8, 9, 10, 11, 12, 13]
	return [6, 7, 8, 9, 10, 11, 13, 14]

func _weapon_riposte_track() -> Array[int]:
	var style := _weapon_style()
	if style.contains("bow") or style.contains("crossbow") or style.contains("cranequin"):
		return [6, 7, 8, 12, 14, 15]
	if style.contains("spear") or style.contains("hasta") or style.contains("pilum") or style.contains("trident") or style.contains("venabulum"):
		return [8, 10, 12, 13, 15]
	if style.contains("cestus") or style.contains("fist") or style.contains("unarmed"):
		return [7, 8, 10, 11, 13, 15]
	if style.contains("twin") or style.contains("dagger") or style.contains("sica") or style.contains("pugio"):
		return [7, 8, 10, 11, 13, 15]
	if style.contains("axe") or style.contains("mace") or style.contains("hammer") or style.contains("club") or style.contains("scissor"):
		return [6, 8, 9, 10, 12, 15, 16]
	return [6, 8, 10, 12, 13, 15]

func _track_for_phase(phase: String) -> Array[int]:
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter_data):
		var beast_id := str(fighter_data.get("id", "")).trim_prefix("beast:")
		match phase:
			"idle", "guard":
				return [0, 1, 2, 1, 3, 4]
			"approach":
				if beast_id == "old-lion":
					# The Old Lion plants its weight between steps instead of trotting.
					return [24, 25, 26, 26, 28, 29, 30, 30]
				return [24, 25, 26, 27, 28, 29, 30, 31]
			"retreat":
				if beast_id == "old-lion":
					return [32, 33, 34, 34, 36, 37, 38, 38]
				return [32, 33, 34, 35, 36, 37, 38, 39]
			"strike", "riposte", "attack":
				if beast_id == "old-lion":
					# Hold the compressed shoulders and extended forelimbs through the heavy lunge.
					return [6, 7, 8, 8, 9, 10, 10, 11]
				return [6, 7, 8, 9, 10, 11]
			"recover":
				return [12, 13, 14, 15, 16, 17]
			"hit":
				return [40, 41, 40, 42]
			"stagger":
				return [41, 42, 43, 42, 44]
			"evade":
				return [20, 21, 22, 21, 20, 23]
			"fallen":
				return [43, 44, 45]
			_:
				return [0, 1, 2, 1, 3, 4]
	match phase:
		"idle", "guard":
			return _guard_track()
		"approach":
			return [24, 25, 26, 27, 28, 29, 30, 31]
		"retreat":
			return [32, 33, 34, 35, 36, 37, 38, 39]
		"strike":
			return _weapon_strike_track()
		"riposte":
			return _weapon_riposte_track()
		"recover":
			return [12, 13, 14, 15, 16, 17]
		"parry":
			return [3, 4, 5, 7, 10, 11]
		"hit":
			return [40, 41, 40, 42]
		"stagger":
			return [41, 42, 43, 42, 44]
		"evade":
			return [20, 21, 22, 21, 20, 23]
		"fallen":
			return [43, 44, 45]
		"reload":
			return [14, 15, 16, 17, 18, 19]
		_:
			return [0, 1, 2, 1, 3, 19]

func _weapon_lunge_factor() -> float:
	var style := _weapon_style()
	if style.contains("bow") or style.contains("crossbow") or style.contains("cranequin"):
		return 0.25
	if style.contains("spear") or style.contains("hasta") or style.contains("pilum") or style.contains("trident") or style.contains("venabulum"):
		return 1.2
	if style.contains("axe") or style.contains("mace") or style.contains("hammer") or style.contains("club"):
		return 0.85
	if style.contains("cestus") or style.contains("fist") or style.contains("unarmed"):
		return 0.7
	return 1.0

func _stance_locomotion_profile() -> Dictionary:
	# Advance and retreat distances preserve each school’s planted or mobile fighting identity.
	match _stance_id():
		"mobile":
			return {"advance": 0.40, "retreat": 0.28, "response": 1.12}
		"hunter":
			return {"advance": 0.38, "retreat": 0.26, "response": 1.08}
		"pressing":
			return {"advance": 0.34, "retreat": 0.22, "response": 1.04}
		"bladed":
			return {"advance": 0.30, "retreat": 0.24, "response": 1.00}
		"wide":
			return {"advance": 0.20, "retreat": 0.16, "response": 0.90}
		"compact":
			return {"advance": 0.22, "retreat": 0.18, "response": 0.94}
		"ranged":
			return {"advance": 0.16, "retreat": 0.30, "response": 0.88}
		_:
			return {"advance": 0.28, "retreat": 0.22, "response": 1.00}

func _pose_motion_target() -> Vector2:
	var forward := -1.0 if facing_left else 1.0
	var target := Vector2.ZERO
	var locomotion_profile := _stance_locomotion_profile()
	match animation_phase:
		"approach":
			target = Vector2(forward * float(locomotion_profile.get("advance", 0.28)), 0.08)
		"retreat":
			target = Vector2(-forward * float(locomotion_profile.get("retreat", 0.22)), 0.12)
		"strike", "riposte":
			target = Vector2(forward * 1.8 * _weapon_lunge_factor(), -0.15)
		"parry":
			target = Vector2(-forward * 0.65, 0.0)
		"hit":
			target = Vector2(-forward * 1.25, 0.25)
		"stagger":
			target = Vector2(-forward * 2.1, 0.65)
		"evade":
			target = Vector2(-forward * 2.35, -0.25)
	if impact_direction.length_squared() > 0.001 and animation_phase in ["hit", "stagger", "evade"]:
		target = impact_direction * target.length()
	return target * impact_emphasis

func _apply_pose_transform() -> void:
	if sprite == null:
		return
	pose_offset_target = _pose_motion_target()
	_sync_sprite_transform()

func _sync_sprite_transform() -> void:
	if sprite == null:
		return
	if not stage2_visual_track.is_empty():
		var profile := STAGE2_ANIMATION_SCRIPT.atlas_track_profile(stage2_visual_school, stage2_visual_track)
		var cell: Array = profile.get("cell_px", [])
		var pivot: Array = profile.get("pivot_px", [])
		if cell.size() == 2 and pivot.size() == 2:
			var cell_width := float(cell[0])
			var cell_height := float(cell[1])
			var pivot_x := float(cell[0] - int(pivot[0])) if facing_left else float(pivot[0])
			var pivot_y := float(pivot[1])
			var parent_scale_x := maxf(1.0, absf(scale.x))
			var parent_scale_y := maxf(1.0, absf(scale.y))
			var local_pixel_scale := Vector2(_stage2_art_pixel() / parent_scale_x, _stage2_art_pixel() / parent_scale_y)
			sprite.centered = true
			sprite.scale = local_pixel_scale
			# The node origin is the top-left of the 32x40 box, so the feet sit at (16, 40).
			sprite.position = Vector2(16.0, 40.0) + pose_offset + visual_hitstop_offset + Vector2(cell_width * 0.5 - pivot_x, cell_height * 0.5 - pivot_y) * local_pixel_scale
			sprite.flip_h = facing_left
			sprite.rotation = 0.0
			return
	if animation_phase == "fallen":
		sprite.centered = true
		sprite.scale = Vector2.ONE
		sprite.position = Vector2(16.0, 24.0) + pose_offset + visual_hitstop_offset
		sprite.rotation = PI * 0.5 if facing_left else -PI * 0.5
	else:
		sprite.centered = false
		sprite.scale = Vector2.ONE
		sprite.position = pose_offset + visual_hitstop_offset
		sprite.rotation = 0.0

func _process(delta: float) -> void:
	if hit_flash_remaining > 0.0:
		hit_flash_remaining = maxf(0.0, hit_flash_remaining - delta)
		if hit_flash_material != null:
			hit_flash_material.set_shader_parameter("flash_strength", 1.0 if hit_flash_remaining > 0.0 else 0.0)
	if visual_hitstop_remaining > 0.0:
		visual_hitstop_elapsed += delta
		visual_hitstop_remaining = maxf(0.0, visual_hitstop_remaining - delta)
		if visual_hitstop_remaining > 0.0:
			var shake_phase := int(floor(visual_hitstop_elapsed * 60.0))
			var alternating_side := 1.0 if shake_phase % 2 == 0 else -1.0
			var facing_sign := -1.0 if visual_hitstop_direction.x < -0.001 else 1.0
			var effective_scale := 2.0 if not stage2_visual_track.is_empty() else maxf(1.0, absf(scale.x))
			var shake_pixels := 2.0 if visual_hitstop_strength >= 1.3 else 1.0
			visual_hitstop_offset = Vector2(alternating_side * facing_sign * shake_pixels / effective_scale, 0.0)
			_sync_sprite_transform()
			queue_redraw()
			return
		visual_hitstop_offset = Vector2.ZERO
		_sync_sprite_transform()
		if has_pending_visual_state:
			var next_visual_state := pending_visual_state.duplicate(true)
			pending_visual_state.clear()
			has_pending_visual_state = false
			set_actor_visual_state(next_visual_state)
	var motion_response := _pose_motion_response()
	var motion_blend := 1.0 - exp(-motion_response * delta)
	pose_offset = pose_offset.lerp(pose_offset_target, motion_blend)
	_sync_sprite_transform()
	if defensive_contact_time > 0.0:
		defensive_contact_time = maxf(0.0, defensive_contact_time - delta)
		if defensive_contact_time <= 0.0:
			defensive_contact_profile.clear()
			defensive_contact_overlay.clear_contact()
		else:
			defensive_contact_overlay.update_contact_time(defensive_contact_time)
	if not stage2_visual_track.is_empty():
		if stage2_visual_loop:
			var loop_duration_ms := STAGE2_ANIMATION_SCRIPT.atlas_engine_duration_ms(stage2_visual_school, stage2_visual_track)
			stage2_visual_elapsed_ms = fposmod(stage2_visual_elapsed_ms + delta * 1000.0, maxf(1.0, loop_duration_ms))
		elif stage2_self_clock > 0.0:
			stage2_visual_elapsed_ms += delta * 1000.0 * stage2_self_clock
		_update_stage2_atlas_texture()
		return
	if stage2_external_clock or textures.is_empty() or animation_frames.is_empty():
		return
	frame_clock += delta
	var frame_duration := 1.0 / (frames_per_second * _phase_rate_multiplier())
	while frame_clock >= frame_duration:
		frame_clock -= frame_duration
		if frame_cursor + 1 < animation_frames.size():
			frame_cursor += 1
		elif animation_loops:
			frame_cursor = 0
		else:
			frame_clock = 0.0
			break
		_update_texture()

func _footfall_dust_profile() -> Dictionary:
	if animation_phase not in ["approach", "retreat"] or frame_cursor not in [2, 6]:
		return {}
	if renderer == null or fighter_data.is_empty():
		return {}
	var templates: Dictionary = sprite_catalog.get("templates", {})
	var gait_key := "locomotionFrames" if animation_phase == "approach" else "retreatFrames"
	var gait_frames: Array = templates.get(gait_key, [])
	if frame_cursor >= gait_frames.size():
		return {}
	var gait_frame: Dictionary = renderer.locomotion_frame_descriptor(fighter_data, frame_cursor, animation_phase == "retreat")
	var class_id := str(fighter_data.get("classId", "murmillo"))
	var kits: Dictionary = sprite_catalog.get("kits", {})
	var kit: Dictionary = kits.get(class_id, {})
	var physique: Dictionary = renderer._physique_profile(fighter_data, kit)
	var stance: Dictionary = renderer._stance_profile(fighter_data, kit)
	var leg_width := int(physique.get("legWidth", 4))
	var back_knee := clampi(int(gait_frame.get("backKnee", 0)) + int(stance.get("rearKneeBias", 0)), 0, 2)
	var front_knee := clampi(int(gait_frame.get("frontKnee", 0)) + int(stance.get("leadKneeBias", 0)), 0, 2)
	var back_contact_y := int(gait_frame.get("backY", 0)) + int(stance.get("rearY", 0)) + int(gait_frame.get("backFootY", 0))
	var front_contact_y := int(gait_frame.get("frontY", 0)) + int(stance.get("leadY", 0)) + int(gait_frame.get("frontFootY", 0))
	var foot_x := 0.0
	var foot_y := 40.0
	if back_contact_y >= front_contact_y:
		var rear_leg_x := 13 - int(leg_width / 2)
		foot_x = float(rear_leg_x - 1 + int(gait_frame.get("backX", 0)) + int(stance.get("rearX", 0)) - back_knee + 3)
		foot_y += float(back_contact_y)
	else:
		var lead_leg_x := 20 - int(leg_width / 2)
		foot_x = float(lead_leg_x - 1 + int(gait_frame.get("frontX", 0)) + int(stance.get("leadX", 0)) + front_knee + 3)
		foot_y += float(front_contact_y)
	if facing_left:
		foot_x = 32.0 - foot_x
	var trail_direction := -1.0 if animation_phase == "approach" else 1.0
	if facing_left:
		trail_direction *= -1.0
	return {
		"anchor": Vector2(foot_x, foot_y),
		"direction": trail_direction
	}

func _weapon_trail_profile() -> Dictionary:
	var style := _weapon_style()
	var profile: Dictionary
	if style.contains("bow") or style.contains("crossbow") or style.contains("cranequin"):
		profile = {
			"family": "projectile",
			"start": Vector2i(20, 17), "middle": Vector2i(27, 17), "tip": Vector2i(31, 17),
			"path": [Vector2i(17, 17), Vector2i(22, 17), Vector2i(27, 17), Vector2i(31, 17)],
			"width": 1.0
		}
	elif style.contains("spear") or style.contains("hasta") or style.contains("pilum") or style.contains("trident") or style.contains("venabulum"):
		profile = {
			"family": "thrust",
			"start": Vector2i(22, 21), "middle": Vector2i(28, 20), "tip": Vector2i(32, 19),
			"path": [Vector2i(18, 22), Vector2i(23, 19), Vector2i(28, 17), Vector2i(32, 16)],
			"width": 1.0
		}
	elif style.contains("axe") or style.contains("mace") or style.contains("hammer") or style.contains("club"):
		profile = {
			"family": "heavy",
			"start": Vector2i(18, 7), "middle": Vector2i(27, 12), "tip": Vector2i(30, 21),
			"path": [Vector2i(14, 4), Vector2i(20, 2), Vector2i(27, 8), Vector2i(31, 21)],
			"width": 2.0
		}
	elif style.contains("cestus") or style.contains("hand-wrap") or style.contains("fist") or style.contains("unarmed"):
		profile = {
			"family": "punch",
			"start": Vector2i(17, 19), "middle": Vector2i(24, 16), "tip": Vector2i(28, 19),
			"path": [Vector2i(17, 19), Vector2i(20, 16), Vector2i(24, 16), Vector2i(28, 19)],
			"width": 1.0
		}
	elif style.contains("sica"):
		profile = {
			"family": "curved",
			"start": Vector2i(15, 10), "middle": Vector2i(26, 8), "tip": Vector2i(28, 20),
			"path": [Vector2i(15, 10), Vector2i(21, 6), Vector2i(27, 8), Vector2i(30, 14), Vector2i(28, 20)],
			"width": 1.0
		}
	elif style.contains("scissor"):
		profile = {
			"family": "scissor",
			"start": Vector2i(19, 8), "middle": Vector2i(29, 11), "tip": Vector2i(26, 21),
			"path": [Vector2i(19, 8), Vector2i(25, 7), Vector2i(29, 11), Vector2i(30, 17), Vector2i(26, 21)],
			"width": 1.0
		}
	elif style.contains("twin"):
		profile = {
			"family": "rapid",
			"start": Vector2i(20, 12), "middle": Vector2i(27, 17), "tip": Vector2i(30, 23),
			"path": [Vector2i(16, 10), Vector2i(22, 7), Vector2i(27, 14), Vector2i(31, 24)],
			"width": 1.0
		}
	elif style.contains("dagger") or style.contains("pugio"):
		profile = {
			"family": "short",
			"start": Vector2i(19, 9), "middle": Vector2i(26, 13), "tip": Vector2i(30, 20),
			"path": [Vector2i(19, 9), Vector2i(24, 7), Vector2i(29, 13), Vector2i(30, 20)],
			"width": 1.0
		}
	else:
		profile = {
			"family": "blade",
			"start": Vector2i(19, 8), "middle": Vector2i(27, 13), "tip": Vector2i(30, 21),
			"path": [Vector2i(15, 5), Vector2i(21, 3), Vector2i(27, 9), Vector2i(31, 18)],
			"width": 1.0
		}
	var texture_index := 0
	if not animation_frames.is_empty():
		var track_cursor := clampi(frame_cursor, 0, animation_frames.size() - 1)
		texture_index = posmod(animation_frames[track_cursor], textures.size()) if not textures.is_empty() else animation_frames[track_cursor]
	if renderer != null and not fighter_data.is_empty():
		var pose_tip: Vector2
		if animation_phase in ["strike", "riposte"]:
			var attack_source_frame := texture_index
			if attack_trail_source_frames.has(texture_index):
				attack_source_frame = int(attack_trail_source_frames[texture_index])
			pose_tip = renderer.weapon_tip_for_attack_frame(fighter_data, attack_source_frame, animation_phase == "riposte")
		else:
			pose_tip = renderer.weapon_tip_for_frame(fighter_data, texture_index)
		if pose_tip != Vector2.ZERO:
			var authored_tip := Vector2(profile.get("tip", pose_tip))
			var trail_shift := (pose_tip - authored_tip).round()
			var adjusted_path: Array[Vector2i] = []
			for path_point in profile.get("path", []):
				var adjusted_point := (Vector2(path_point) + trail_shift).round()
				adjusted_path.append(Vector2i(int(adjusted_point.x), int(adjusted_point.y)))
			profile["path"] = adjusted_path
			profile["tip"] = pose_tip.round()
	return profile

func _draw() -> void:
	var dust_profile := _footfall_dust_profile()
	if not dust_profile.is_empty():
		var dust_anchor: Vector2 = dust_profile.get("anchor", Vector2.ZERO)
		var dust_direction := float(dust_profile.get("direction", -1.0))
		draw_rect(Rect2((dust_anchor + Vector2(dust_direction, 0.0)).round(), Vector2(1.0, 1.0)), Color("#d6b17b", 0.44))
		draw_rect(Rect2((dust_anchor + Vector2(dust_direction * 3.0, -1.0)).round(), Vector2(1.0, 1.0)), Color("#eed09a", 0.36))
		draw_rect(Rect2((dust_anchor + Vector2(dust_direction * 4.0, 1.0)).round(), Vector2(2.0, 1.0)), Color("#aa8056", 0.30))
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter_data):
		return
	if not stage2_visual_track.is_empty():
		if stage2_visual_track == "muerte" and stage2_visual_frame >= 10:
			_draw_stage2_gore()
		return
	if animation_phase not in ["strike", "riposte"] or animation_frames.size() < 2:
		return
	var progress := float(frame_cursor) / float(animation_frames.size() - 1)
	if progress < 0.16 or progress > 0.86:
		return
	var profile := _weapon_trail_profile()
	var trail_path: Array = profile.get("path", [
		profile.get("start", Vector2.ZERO),
		profile.get("middle", Vector2.ZERO),
		profile.get("tip", Vector2.ZERO)
	])
	var path_points: Array[Vector2] = []
	for point_value in trail_path:
		var point := Vector2(point_value)
		if facing_left:
			point.x = 32.0 - point.x
		path_points.append(point.round())
	var family := str(profile.get("family", "blade"))
	var fade := clampf(minf((progress - 0.10) / 0.20, (0.95 - progress) / 0.22), 0.0, 1.0)
	var trail_color := Color("#fff0c4", 0.90 * fade)
	var edge_color := Color("#b38a52", 0.66 * fade)
	if family == "thrust":
		trail_color = Color("#fff0b8", 0.94 * fade)
		edge_color = Color("#c49a56", 0.66 * fade)
	elif family == "projectile":
		trail_color = Color("#eef7e8", 0.88 * fade)
		edge_color = Color("#a6c1bf", 0.58 * fade)
	elif family == "heavy":
		trail_color = Color("#ffd38b", 0.94 * fade)
		edge_color = Color("#c07a42", 0.68 * fade)
	elif family == "rapid":
		trail_color = Color("#f5f4e7", 0.90 * fade)
		edge_color = Color("#b2b9aa", 0.58 * fade)
	elif family == "curved":
		trail_color = Color("#f5e1bf", 0.91 * fade)
		edge_color = Color("#a8794d", 0.64 * fade)
	elif family == "scissor":
		trail_color = Color("#e6d8b3", 0.86 * fade)
		edge_color = Color("#8d7957", 0.68 * fade)
	elif family == "punch":
		trail_color = Color("#f4d4a6", 0.90 * fade)
		edge_color = Color("#a87853", 0.60 * fade)
	elif family == "short":
		trail_color = Color("#eee3c8", 0.84 * fade)
		edge_color = Color("#ad9470", 0.56 * fade)
	var trail_width := float(profile.get("width", 1.0))
	var border_width := 3.0 if family == "heavy" else 2.0 if family in ["blade", "thrust", "rapid", "curved", "scissor"] else 1.0
	for point_index in range(path_points.size() - 1):
		draw_line(path_points[point_index], path_points[point_index + 1], edge_color, border_width, false)
	for point_index in range(path_points.size() - 1):
		draw_line(path_points[point_index], path_points[point_index + 1], trail_color, trail_width, false)
	if family == "rapid":
		var rapid_echo: Array[Vector2] = [
			Vector2(16.0, 15.0), Vector2(22.0, 13.0), Vector2(27.0, 20.0), Vector2(30.0, 28.0)
		]
		for echo_index in range(rapid_echo.size()):
			var echo_point := rapid_echo[echo_index]
			if facing_left:
				echo_point.x = 32.0 - echo_point.x
			rapid_echo[echo_index] = echo_point
		for echo_index in range(rapid_echo.size() - 1):
			draw_line(rapid_echo[echo_index].round(), rapid_echo[echo_index + 1].round(), edge_color, 1.0, false)
	elif family == "punch" and not path_points.is_empty():
		# Compact knuckle shock marks replace the long blade arc for cestus strikes.
		var punch_tip := path_points[path_points.size() - 1]
		draw_line((punch_tip + Vector2(1.0, -3.0)).round(), (punch_tip + Vector2(3.0, -4.0)).round(), trail_color, 1.0, false)
		draw_line((punch_tip + Vector2(2.0, 2.0)).round(), (punch_tip + Vector2(4.0, 1.0)).round(), edge_color, 1.0, false)
	var active_contact_frame := clampi(int(round(float(animation_frames.size() - 1) * 0.58)), 0, animation_frames.size() - 1)
	if frame_cursor == active_contact_frame and path_points.size() >= 3:
		var smear_points := PackedVector2Array()
		for point_index in range(path_points.size()):
			var progress_on_arc := float(point_index) / float(path_points.size() - 1)
			var arc_lift := sin(progress_on_arc * PI) * 2.0
			smear_points.append((path_points[point_index] + Vector2(0.0, -arc_lift)).round())
		# One authored contact frame gets a brighter, curved whole-pixel smear.
		draw_polyline(smear_points, Color("#fff3d2", 0.94), 1.0, false)

# Severed forearm, spilled entrails and blood beside a fallen gladiator.
func _draw_stage2_gore() -> void:
	var unit := _stage2_art_pixel() / maxf(1.0, absf(scale.x))
	var side := -1.0 if facing_left else 1.0
	var parts := [
		[Rect2(-24, 0, 30, 3), Color("#4e1114", 0.85)], [Rect2(6, 1, 24, 3), Color("#6d171a", 0.9)],
		[Rect2(30, 1, 9, 3), Color("#b98062")], [Rect2(38, 0, 4, 3), Color("#a56f55")], [Rect2(28, 1, 3, 3), Color("#8c1f22")],
		[Rect2(2, 2, 4, 3), Color("#a9434a")], [Rect2(5, 3, 5, 2), Color("#c4656a")], [Rect2(9, 2, 3, 3), Color("#8f3038")], [Rect2(11, 4, 6, 2), Color("#a9434a")],
	]
	for part in parts:
		var rect: Rect2 = part[0]
		if side < 0.0:
			rect.position.x = -rect.position.x - rect.size.x
		draw_rect(Rect2(Vector2(16, 40) + rect.position * unit, rect.size * unit), part[1])


func compact_yard_preview(target_size: Vector2i = Vector2i(16, 20)) -> void:
	if target_size.x <= 0 or target_size.y <= 0 or textures.is_empty():
		return
	var compacted_textures: Array[Texture2D] = []
	for texture_value in textures:
		if texture_value == null:
			return
		var image := texture_value.get_image()
		if image == null or image.is_empty():
			return
		image.resize(target_size.x, target_size.y, Image.INTERPOLATE_NEAREST)
		compacted_textures.append(ImageTexture.create_from_image(image))
	if compacted_textures.size() != textures.size():
		return
	textures = compacted_textures
	if sprite != null:
		sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_update_texture()
	queue_redraw()


func _update_texture() -> void:
	if sprite == null or textures.is_empty() or animation_frames.is_empty():
		return
	var track_cursor := clampi(frame_cursor, 0, animation_frames.size() - 1)
	var source_frame_index := animation_frames[track_cursor]
	var texture_index := source_frame_index
	if animation_phase == "strike" and weapon_strike_texture_indices.has(source_frame_index):
		texture_index = int(weapon_strike_texture_indices[source_frame_index])
	elif animation_phase == "riposte" and weapon_riposte_texture_indices.has(source_frame_index):
		texture_index = int(weapon_riposte_texture_indices[source_frame_index])
	elif animation_phase == "recover" and weapon_recovery_texture_indices.has(source_frame_index):
		texture_index = int(weapon_recovery_texture_indices[source_frame_index])
	elif animation_phase == "parry" and defensive_texture_indices.has(source_frame_index):
		texture_index = int(defensive_texture_indices[source_frame_index])
	if texture_index < 0 or texture_index >= textures.size():
		return
	sprite.texture = textures[texture_index]
	queue_redraw()

