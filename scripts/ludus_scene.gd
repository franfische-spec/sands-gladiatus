extends Control
class_name LudusScene

const LOGICAL_SIZE := Vector2i(480, 270)
const BACKGROUND := Color("#17130f")
const ZONE_BANDS: Array[Dictionary] = [
	{"name": "top_hud", "rect": Rect2i(0, 0, 480, 16), "color": Color("#201b17")},
	{"name": "sky", "rect": Rect2i(0, 16, 480, 38), "color": Color("#5a3446")},
	{"name": "upper_floor", "rect": Rect2i(0, 54, 480, 51), "color": Color("#6a2f2c")},
	{"name": "ground_floor", "rect": Rect2i(0, 105, 480, 67), "color": Color("#6d5a45")},
	{"name": "training_yard", "rect": Rect2i(0, 172, 480, 78), "color": Color("#b98d58")},
	{"name": "bottom_navigation", "rect": Rect2i(0, 250, 480, 20), "color": Color("#201b17")}
]

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	queue_redraw()

func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED and is_node_ready():
		queue_redraw()

func get_integer_scale() -> int:
	var available := size
	return maxi(1, floori(minf(available.x / float(LOGICAL_SIZE.x), available.y / float(LOGICAL_SIZE.y))))

func get_canvas_rect() -> Rect2:
	var scale := float(get_integer_scale())
	var scaled_size := Vector2(LOGICAL_SIZE) * scale
	return Rect2(((size - scaled_size) * 0.5).floor(), scaled_size)

func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), BACKGROUND, true)
	var scale := float(get_integer_scale())
	var canvas_origin := get_canvas_rect().position
	draw_set_transform(canvas_origin, 0.0, Vector2.ONE * scale)
	for band in ZONE_BANDS:
		draw_rect(Rect2(band["rect"]), band["color"], true)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
