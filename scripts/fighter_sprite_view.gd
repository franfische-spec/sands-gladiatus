extends SubViewportContainer
class_name FighterSpriteView

const PIXEL_FIGHTER_SCRIPT = preload("res://scripts/pixel_fighter.gd")
const STAGE2_ANIMATION_SCRIPT = preload("res://scripts/combat_animation_library.gd")

var viewport: SubViewport
var fighter_sprite: PixelFighter

func configure(fighter: Dictionary, sprite_data: Dictionary, face_left: bool = false, rival: bool = false, display_scale: int = 3, pose: String = "guard", animated: bool = true, expanded_stage2_view: bool = false) -> void:
	for child in get_children():
		child.queue_free()
	var scale_value := clampi(display_scale, 2, 4)
	# An expanded atlas frame needs an explicitly sized SubViewport; stretch=true locks its size.
	stretch = not expanded_stage2_view
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	custom_minimum_size = Vector2(32.0 * scale_value, 40.0 * scale_value)
	viewport = SubViewport.new()
	viewport.size = Vector2i(32 * scale_value, 40 * scale_value)
	viewport.transparent_bg = true
	viewport.render_target_update_mode = SubViewport.UPDATE_WHEN_VISIBLE if animated else SubViewport.UPDATE_ONCE
	viewport.gui_disable_input = true
	add_child(viewport)
	fighter_sprite = PIXEL_FIGHTER_SCRIPT.new()
	viewport.add_child(fighter_sprite)
	fighter_sprite.position = Vector2.ZERO
	fighter_sprite.configure(fighter, sprite_data, face_left, rival, float(scale_value))
	var school := str(fighter.get("classId", "")).to_lower()
	if fighter_sprite.has_stage2_art(school):
		# Weapons and shields reach past the 32 px box of the old renderer.
		if expanded_stage2_view:
			var art_pixel_scale := maxi(2, roundi(float(scale_value) * 0.5))
			var max_cell := STAGE2_ANIMATION_SCRIPT.atlas_max_cell_px(school)
			var stage2_width := maxi(48 * scale_value, 8 * scale_value + max_cell.x * art_pixel_scale)
			var stage2_height := maxi(40 * scale_value, 40 * scale_value + int((max_cell.y - 64) * art_pixel_scale * 0.5))
			custom_minimum_size = Vector2(stage2_width, stage2_height)
			viewport.size = Vector2i(stage2_width, stage2_height)
		else:
			custom_minimum_size.x = 48.0 * scale_value
			viewport.size.x = 48 * scale_value
		fighter_sprite.position.x = 8.0 * scale_value
	if not fighter_sprite.show_portrait(pose):
		fighter_sprite.set_combat_pose(pose)
	fighter_sprite.set_process(animated)

func set_pose(pose: String) -> void:
	if fighter_sprite and not fighter_sprite.show_portrait(pose):
		fighter_sprite.set_combat_pose(pose)

func apply_atlas_track(school: String, track: String, pose: String, loop: bool = true) -> bool:
	if fighter_sprite == null or not is_instance_valid(fighter_sprite):
		return false
	if STAGE2_ANIMATION_SCRIPT.atlas_track_profile(school, track).is_empty():
		return false
	return fighter_sprite.set_atlas_track(school, track, pose, loop)
