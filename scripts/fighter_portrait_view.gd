extends TextureRect
class_name FighterPortraitView

const RENDERER_SCRIPT = preload("res://scripts/pixel_template_renderer.gd")

var renderer
var fighter_data: Dictionary = {}
var portrait_expression := "healthy"

func configure(fighter: Dictionary, sprite_data: Dictionary, expression: String = "healthy") -> void:
	fighter_data = fighter.duplicate(true)
	portrait_expression = expression if expression in ["healthy", "hurt", "proud", "broken"] else "healthy"
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	size_flags_horizontal = Control.SIZE_EXPAND_FILL
	size_flags_vertical = Control.SIZE_EXPAND_FILL
	custom_minimum_size = Vector2(128.0, 128.0)
	renderer = RENDERER_SCRIPT.new()
	renderer.configure(sprite_data)
	var portrait: Image = renderer.render_portrait(fighter_data, portrait_expression)
	texture = ImageTexture.create_from_image(portrait)
