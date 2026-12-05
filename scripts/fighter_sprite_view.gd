extends SubViewportContainer
class_name FighterSpriteView

const PIXEL_FIGHTER_SCRIPT = preload("res://scripts/pixel_fighter.gd")

var viewport: SubViewport
var fighter_sprite: PixelFighter

func configure(fighter: Dictionary, sprite_data: Dictionary, face_left: bool = false, rival: bool = false, display_scale: int = 3, pose: String = "guard", animated: bool = true) -> void:
	for child in get_children():
		child.queue_free()
	var scale_value := clampi(display_scale, 2, 4)
	stretch = true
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
	fighter_sprite.set_combat_pose(pose)
	fighter_sprite.set_process(animated)

func set_pose(pose: String) -> void:
	if fighter_sprite:
		fighter_sprite.set_combat_pose(pose)
