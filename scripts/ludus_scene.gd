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

const SKY_COLORS: Array[Color] = [
	Color("#3b2a3f"),
	Color("#5a3446"),
	Color("#7d3f45"),
	Color("#a55440"),
	Color("#c97440"),
	Color("#e09a4e")
]

const COLUMN_POSITIONS: Array[int] = [50, 122, 172, 302, 352, 424]
const HOUSE_BANNER_POSITIONS: Array[int] = [146, 328]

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
	var canvas_origin := get_canvas_rect().position
	draw_set_transform(canvas_origin, 0.0, Vector2.ONE * float(get_integer_scale()))
	_draw_zone_bands()
	_draw_sky()
	_draw_roof()
	_draw_upper_floor_walls()
	_draw_columns()
	_draw_banners()
	_draw_balustrade()
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw_zone_bands() -> void:
	for band in ZONE_BANDS:
		draw_rect(Rect2(band["rect"]), band["color"], true)

func _draw_sky() -> void:
	for index in range(SKY_COLORS.size()):
		_fill_rect(0, 16 + index * 6, LOGICAL_SIZE.x, 6, SKY_COLORS[index])

	var skyline_random := RandomNumberGenerator.new()
	skyline_random.seed = 7
	for x in range(0, LOGICAL_SIZE.x, 3):
		var skyline_height := 6 + 4 * (int(x / 37) % 3) + skyline_random.randi_range(0, 2)
		_fill_rect(x, 52 - skyline_height, 3, skyline_height + 4, Color("#4a2f38"))

	for tree_x in [22, 40, 436, 455]:
		for row in range(22):
			var branch_step := int(row / 5)
			_fill_rect(tree_x - branch_step, 24 + row, 1 + 2 * branch_step, 1, Color("#222b22"))

func _draw_roof() -> void:
	_fill_rect(52, 24, 376, 4, Color("#7a3226"))
	for row in range(3):
		var roof_x := 46 - row * 3
		var roof_y := 28 + row * 4
		var roof_width := 388 + row * 6
		_fill_rect(roof_x, roof_y, roof_width, 4, Color("#9a4630") if row % 2 == 0 else Color("#86392a"))
		for tile_x in range(roof_x, 434 + row * 3, 8):
			_fill_rect(tile_x, roof_y, 2, 4, Color("#5e271d"))

	_fill_rect(40, 40, 400, 3, Color("#d2bb8e"))
	_fill_rect(40, 43, 400, 2, Color("#8d7654"))

func _draw_upper_floor_walls() -> void:
	_fill_rect(46, 45, 388, 50, Color("#6a2f2c"))
	for detail_x in range(54, 430, 14):
		_fill_rect(detail_x, 52, 6, 3, Color("#8c4a35"))
		_fill_rect(detail_x + 2, 55, 2, 2, Color("#b88a4c"))
	_fill_rect(46, 45, 388, 5, Color("#341a1a"))

func _draw_columns() -> void:
	for column_x in COLUMN_POSITIONS:
		_fill_rect(column_x, 45, 8, 50, Color("#d8c7a0"))
		_fill_rect(column_x + 5, 45, 3, 50, Color("#9d8763"))
		_fill_rect(column_x + 2, 48, 1, 44, Color("#b9a47c"))
		_fill_rect(column_x - 2, 45, 12, 4, Color("#efe0ba"))
		_fill_rect(column_x - 2, 91, 12, 4, Color("#b9a47c"))

func _draw_banners() -> void:
	for banner_x in HOUSE_BANNER_POSITIONS:
		_fill_rect(banner_x - 8, 48, 16, 28, Color("#7a2b2f"))
		_fill_rect(banner_x - 8, 48, 16, 2, Color("#d6ad55"))
		for point in range(6):
			_fill_rect(banner_x - 8 + point, 76 + point, 16 - 2 * point, 1, Color("#7a2b2f"))
		for emblem_row in range(5):
			var inset := int(emblem_row / 2)
			_fill_rect(banner_x - 5 + inset, 56 + emblem_row * 3, 2, 2, Color("#d6ad55"))
			_fill_rect(banner_x + 3 - inset, 56 + emblem_row * 3, 2, 2, Color("#d6ad55"))

func _draw_balustrade() -> void:
	_fill_rect(40, 86, 400, 3, Color("#efe0ba"))
	_fill_rect(40, 89, 400, 1, Color("#8d7654"))
	for spindle_x in range(44, 438, 9):
		_fill_rect(spindle_x + 1, 90, 3, 8, Color("#cbb68c"))
		_fill_rect(spindle_x, 92, 5, 3, Color("#cbb68c"))
		_fill_rect(spindle_x + 4, 90, 1, 8, Color("#7d6a4c"))
	_fill_rect(40, 98, 400, 4, Color("#d2bb8e"))
	_fill_rect(40, 102, 400, 3, Color("#5a4735"))

func _fill_rect(x: int, y: int, width: int, height: int, color: Color) -> void:
	draw_rect(Rect2(Rect2i(x, y, width, height)), color, true)
