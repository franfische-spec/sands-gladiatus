extends Control
class_name LudusScene

class TribuneElement extends Node2D:
	const PIXEL_GRID_SIZE := Vector2i(32, 40)
	var element_role := ""

	func configure(role: String) -> void:
		element_role = role
		queue_redraw()

	func _draw() -> void:
		match element_role:
			"curtain":
				_draw_curtain()
			"dominus":
				_draw_dominus()
			"domina":
				_draw_domina()
			"attendant":
				_draw_attendant()
			"rail_front":
				_draw_rail_front()

	func _draw_curtain() -> void:
		_pixel(0, 0, 20, 48, Color("#2c1718"))
		_pixel(2, 2, 15, 42, Color("#792a2d"))
		_pixel(4, 4, 3, 34, Color("#a13a37"))
		_pixel(8, 3, 2, 37, Color("#612326"))
		_pixel(12, 4, 3, 34, Color("#8c3032"))
		_pixel(16, 5, 2, 32, Color("#4b2021"))
		_pixel(1, 0, 18, 3, Color("#d4b06b"))
		_pixel(3, 3, 13, 1, Color("#bd8050"))
		for fold_y in range(8, 39, 6):
			_pixel(4, fold_y, 2, 2, Color("#c04a40"))
			_pixel(13, fold_y + 2, 2, 2, Color("#b4473d"))
		# Gold tieback wraps each curtain at the same height on both sides.
		_pixel(1, 40, 17, 3, Color("#4e2021"))
		_pixel(3, 43, 13, 2, Color("#a13a37"))
		_pixel(5, 45, 9, 2, Color("#792a2d"))
		_pixel(8, 47, 3, 1, Color("#d4b06b"))
		_pixel(2, 27, 4, 3, Color("#6e4f26"))
		_pixel(5, 28, 11, 2, Color("#b88a4c"))
		_pixel(15, 27, 3, 3, Color("#6e4f26"))
		_pixel(8, 29, 4, 3, Color("#e6c56f"))
		_pixel(9, 32, 2, 4, Color("#b88a4c"))

	func _draw_dominus() -> void:
		_draw_shadow()
		# Sandals and the hem remain visible above the balcony rail.
		_pixel(8, 34, 6, 3, Color("#2e211b"))
		_pixel(18, 34, 6, 3, Color("#2e211b"))
		_pixel(9, 34, 4, 1, Color("#b78a52"))
		_pixel(19, 34, 4, 1, Color("#b78a52"))
		# Broad ivory toga silhouette, shaded on the left and lit at the folds.
		_pixel(6, 15, 20, 20, Color("#30221b"))
		_pixel(8, 15, 16, 3, Color("#fff0cf"))
		_pixel(7, 18, 18, 14, Color("#e6dbc0"))
		_pixel(6, 22, 20, 9, Color("#c7b58e"))
		_pixel(8, 31, 18, 3, Color("#efe3c8"))
		_pixel(9, 18, 3, 13, Color("#b3a17d"))
		_pixel(20, 19, 3, 12, Color("#fff0d2"))
		_pixel(12, 20, 2, 11, Color("#d2c09d"))
		_pixel(16, 23, 2, 9, Color("#fff0d2"))
		# Purple-red senatorial stripe, stepped on the native pixel grid.
		_pixel(9, 16, 4, 3, Color("#7a292e"))
		_pixel(11, 19, 4, 3, Color("#8e3033"))
		_pixel(13, 22, 4, 3, Color("#8e3033"))
		_pixel(15, 25, 4, 3, Color("#8e3033"))
		_pixel(17, 28, 4, 3, Color("#76252c"))
		_pixel(19, 31, 4, 2, Color("#76252c"))
		# Sleeves, hands and gold clasp.
		_pixel(5, 17, 4, 12, Color("#c7b58e"))
		_pixel(4, 20, 3, 9, Color("#e6dbc0"))
		_pixel(24, 18, 4, 12, Color("#fff0d2"))
		_pixel(25, 28, 3, 3, Color("#c58e68"))
		_pixel(4, 28, 3, 3, Color("#c58e68"))
		_pixel(14, 16, 4, 3, Color("#d5ad55"))
		_pixel(15, 17, 2, 2, Color("#f1d38b"))
		# Neck, face and dark hair with small, readable features.
		_pixel(12, 11, 8, 6, Color("#34231b"))
		_pixel(12, 5, 9, 9, Color("#3b261d"))
		_pixel(13, 6, 8, 7, Color("#c58d68"))
		_pixel(13, 7, 2, 5, Color("#a87456"))
		_pixel(17, 7, 3, 3, Color("#d9a27a"))
		_pixel(14, 9, 1, 1, Color("#271a16"))
		_pixel(19, 9, 1, 1, Color("#271a16"))
		_pixel(15, 12, 3, 1, Color("#8d4f3c"))
		_pixel(11, 4, 11, 3, Color("#3a261b"))
		_pixel(11, 6, 2, 5, Color("#3a261b"))
		_pixel(20, 6, 2, 5, Color("#3a261b"))
		_pixel(12, 3, 9, 2, Color("#271b16"))
		# Laurel wreath: olive leaves over a bronze stem.
		_pixel(11, 3, 11, 1, Color("#8a753d"))
		_pixel(10, 2, 3, 2, Color("#71884a"))
		_pixel(13, 1, 3, 2, Color("#94a85a"))
		_pixel(17, 1, 3, 2, Color("#829b4d"))
		_pixel(20, 2, 3, 2, Color("#6b8143"))
		_pixel(14, 2, 2, 1, Color("#b5bd6a"))
		_pixel(18, 2, 2, 1, Color("#b5bd6a"))

	func _draw_domina() -> void:
		_draw_shadow()
		_pixel(9, 34, 5, 3, Color("#32241e"))
		_pixel(19, 34, 5, 3, Color("#32241e"))
		_pixel(10, 34, 3, 1, Color("#d3ad64"))
		_pixel(20, 34, 3, 1, Color("#d3ad64"))
		# Teal stola, edged with a narrow bronze border.
		_pixel(7, 16, 18, 19, Color("#30231d"))
		_pixel(9, 16, 14, 3, Color("#77958a"))
		_pixel(8, 19, 17, 13, Color("#52766d"))
		_pixel(7, 23, 19, 10, Color("#3c615b"))
		_pixel(9, 31, 16, 3, Color("#78958a"))
		_pixel(11, 20, 2, 11, Color("#3c5e57"))
		_pixel(20, 20, 2, 11, Color("#78958a"))
		_pixel(14, 17, 3, 17, Color("#c5a35d"))
		_pixel(15, 20, 2, 12, Color("#e1c37a"))
		_pixel(5, 18, 4, 10, Color("#52766d"))
		_pixel(4, 25, 3, 4, Color("#b98160"))
		_pixel(23, 18, 4, 10, Color("#78958a"))
		_pixel(25, 25, 3, 4, Color("#c58d68"))
		_pixel(14, 14, 4, 3, Color("#d6ad66"))
		# Face, braided hair and a small gold hairpin.
		_pixel(12, 5, 9, 9, Color("#39271e"))
		_pixel(13, 6, 8, 7, Color("#bd8365"))
		_pixel(13, 7, 2, 5, Color("#a66d55"))
		_pixel(17, 7, 3, 3, Color("#d59b78"))
		_pixel(14, 9, 1, 1, Color("#241915"))
		_pixel(19, 9, 1, 1, Color("#241915"))
		_pixel(11, 4, 11, 3, Color("#4c3023"))
		_pixel(10, 6, 3, 8, Color("#3a261d"))
		_pixel(20, 5, 3, 9, Color("#3a261d"))
		_pixel(21, 3, 4, 4, Color("#4b2d22"))
		_pixel(22, 2, 3, 2, Color("#6a3f2b"))
		_pixel(21, 6, 2, 5, Color("#6a3f2b"))
		_pixel(19, 4, 3, 1, Color("#d6ad55"))
		_pixel(18, 13, 2, 2, Color("#d6ad55"))
		_pixel(15, 15, 2, 2, Color("#e1c37a"))

	func _draw_attendant() -> void:
		_draw_shadow()
		_pixel(9, 34, 5, 3, Color("#2e211b"))
		_pixel(19, 34, 5, 3, Color("#2e211b"))
		# Muted ochre tunic, darker belt and leather edging.
		_pixel(7, 16, 18, 19, Color("#2d211b"))
		_pixel(9, 17, 14, 3, Color("#b38a57"))
		_pixel(8, 20, 16, 12, Color("#8d6844"))
		_pixel(7, 25, 18, 8, Color("#745236"))
		_pixel(10, 20, 3, 12, Color("#a97d4d"))
		_pixel(20, 20, 2, 12, Color("#b38a57"))
		_pixel(9, 31, 16, 3, Color("#a27b4b"))
		_pixel(8, 26, 16, 2, Color("#4a3226"))
		_pixel(14, 26, 4, 2, Color("#c59b59"))
		_pixel(5, 18, 4, 10, Color("#8d6844"))
		_pixel(4, 25, 3, 4, Color("#b97d59"))
		_pixel(23, 18, 4, 10, Color("#a97d4d"))
		_pixel(25, 25, 3, 4, Color("#b97d59"))
		# Head, short hair and a narrow cloth band.
		_pixel(12, 5, 9, 9, Color("#31221b"))
		_pixel(13, 6, 8, 7, Color("#a97758"))
		_pixel(13, 7, 2, 5, Color("#8f624b"))
		_pixel(17, 7, 3, 3, Color("#c28a68"))
		_pixel(14, 9, 1, 1, Color("#241915"))
		_pixel(19, 9, 1, 1, Color("#241915"))
		_pixel(11, 4, 11, 3, Color("#4b3225"))
		_pixel(11, 3, 10, 1, Color("#755334"))
		_pixel(14, 2, 4, 1, Color("#9a774a"))

	func _draw_shadow() -> void:
		_pixel(7, 37, 18, 2, Color("#4a3322"))
		_pixel(10, 36, 12, 1, Color("#725033"))

	func _draw_rail_front() -> void:
		_pixel(40, 86, 400, 3, Color("#efe0ba"))
		_pixel(40, 89, 400, 1, Color("#8d7654"))
		_pixel(40, 98, 400, 4, Color("#d2bb8e"))
		_pixel(40, 102, 400, 3, Color("#5a4735"))

	func _pixel(x: int, y: int, width: int, height: int, color: Color) -> void:
		draw_rect(Rect2(Rect2i(x, y, width, height)), color, true)


const LOGICAL_SIZE := Vector2i(480, 270)
const BACKGROUND := Color("#17130f")
const ZONE_BANDS: Array[Dictionary] = [
	{"name": "top_hud", "rect": Rect2i(0, 0, 480, 16), "color": Color("#201b17")},
	{"name": "sky", "rect": Rect2i(0, 16, 480, 38), "color": Color("#5a3446")},
	{"name": "upper_floor", "rect": Rect2i(0, 54, 480, 51), "color": Color("#40352b")},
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

var _tribune_layer: Node2D
var _tribune_elements: Dictionary = {}

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_create_tribune_layer()
	queue_redraw()

func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED and is_node_ready():
		_sync_tribune_layer_transform()
		queue_redraw()

func get_integer_scale() -> int:
	var available := size
	return maxi(1, floori(minf(available.x / float(LOGICAL_SIZE.x), available.y / float(LOGICAL_SIZE.y))))

func get_canvas_rect() -> Rect2:
	var scale := float(get_integer_scale())
	var scaled_size := Vector2(LOGICAL_SIZE) * scale
	return Rect2(((size - scaled_size) * 0.5).floor(), scaled_size)

func _create_tribune_layer() -> void:
	_tribune_layer = Node2D.new()
	_tribune_layer.name = "TribuneLayer"
	add_child(_tribune_layer)
	_add_tribune_element("TribuneCurtainLeft", "curtain", Vector2(177, 45), 0)
	var right_curtain := _add_tribune_element("TribuneCurtainRight", "curtain", Vector2(302, 45), 0)
	right_curtain.scale = Vector2(-1.0, 1.0)
	_add_tribune_element("TribuneAttendant", "attendant", Vector2(202, 57), 0)
	_add_tribune_element("Domina", "domina", Vector2(250, 55), 1)
	_add_tribune_element("Dominus", "dominus", Vector2(224, 50), 2)
	_add_tribune_element("TribuneBalustradeFront", "rail_front", Vector2.ZERO, 3)
	_sync_tribune_layer_transform()

func _add_tribune_element(node_name: String, role: String, node_position: Vector2, depth: int) -> TribuneElement:
	var element := TribuneElement.new()
	element.name = node_name
	element.configure(role)
	element.position = node_position
	element.z_index = depth
	_tribune_layer.add_child(element)
	_tribune_elements[node_name] = element
	return element

func _sync_tribune_layer_transform() -> void:
	if not is_instance_valid(_tribune_layer):
		return
	_tribune_layer.position = get_canvas_rect().position
	_tribune_layer.scale = Vector2.ONE * float(get_integer_scale())

func get_tribune_element(node_name: String) -> Node2D:
	return _tribune_elements.get(node_name) as Node2D

func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), BACKGROUND, true)
	var canvas_origin := get_canvas_rect().position
	draw_set_transform(canvas_origin, 0.0, Vector2.ONE * float(get_integer_scale()))
	_draw_zone_bands()
	_draw_sky()
	_draw_exterior_hills_and_outer_wall()
	_draw_roof()
	_draw_upper_floor_walls()
	_draw_upper_side_rooms()
	_draw_tribune_backdrop()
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
	# The plaster and brick wall is confined to the villa footprint, x=46..434.
	_fill_rect(46, 45, 388, 50, Color("#6a2f2c"))
	_fill_rect(46, 45, 388, 5, Color("#341a1a"))
	for detail_x in range(54, 430, 14):
		_fill_rect(detail_x, 52, 6, 3, Color("#8c4a35"))
		_fill_rect(detail_x + 2, 55, 2, 2, Color("#b88a4c"))
	# Exterior margins remain visible as sky, low hills and the enclosing estate wall.
func _draw_exterior_hills_and_outer_wall() -> void:
	# The side margins sit outside the villa: distant hills above an enclosed stone wall.
	for side_x in [0, 440]:
		_fill_rect(side_x, 54, 40, 7, Color("#5a3446"))
		_fill_rect(side_x, 60, 40, 15, Color("#4a2f38"))
		_fill_rect(side_x + 2, 58, 9, 3, Color("#5a3446"))
		_fill_rect(side_x + 11, 62, 10, 3, Color("#5a3446"))
		_fill_rect(side_x + 24, 57, 11, 4, Color("#5a3446"))
		_fill_rect(side_x + 4, 67, 13, 4, Color("#3b2a3f"))
		_fill_rect(side_x + 22, 65, 14, 5, Color("#3b2a3f"))
		_fill_rect(side_x, 75, 40, 30, Color("#6d5a45"))
		_fill_rect(side_x, 75, 40, 3, Color("#927a5a"))
		_fill_rect(side_x, 78, 40, 2, Color("#40352b"))
		for block_y in [83, 93]:
			_fill_rect(side_x, block_y, 40, 1, Color("#554638"))
			for joint_x in range(side_x + 5, side_x + 40, 10):
				_fill_rect(joint_x, block_y - 4, 1, 4, Color("#927a5a"))
				_fill_rect(joint_x + 5, block_y + 1, 1, 5, Color("#554638"))
		_fill_rect(side_x, 102, 40, 3, Color("#40352b"))

func _draw_upper_side_rooms() -> void:
	_draw_tablinum()
	_draw_triclinium()

func _draw_tablinum() -> void:
	# Recessed study, drawn from the mockup's exact x=60, y=52, 56×43 footprint.
	_fill_rect(60, 52, 56, 43, Color("#2a1a18"))
	_fill_rect(64, 56, 48, 39, Color("#3d241d"))
	_fill_rect(64, 86, 48, 9, Color("#4a2f1c"))
	_fill_rect(65, 57, 46, 2, Color("#6d4b32"))
	# Wall shelf, rolled documents and wax tablet.
	_fill_rect(68, 66, 20, 2, Color("#6b4528"))
	_fill_rect(70, 63, 5, 3, Color("#d8cfae"))
	_fill_rect(77, 62, 7, 4, Color("#c9a25a"))
	_fill_rect(85, 64, 2, 3, Color("#efe6cc"))
	_fill_rect(92, 65, 16, 2, Color("#6b4528"))
	_fill_rect(94, 61, 6, 3, Color("#d8cfae"))
	_fill_rect(102, 61, 5, 3, Color("#b88a4c"))
	# Writing desk, apron and legs.
	_fill_rect(72, 78, 31, 4, Color("#4a2f1c"))
	_fill_rect(73, 78, 29, 2, Color("#9b7047"))
	_fill_rect(76, 82, 3, 9, Color("#4a2f1c"))
	_fill_rect(96, 82, 3, 9, Color("#4a2f1c"))
	_fill_rect(78, 83, 17, 2, Color("#6b4528"))
	# Strongbox with a bronze lock.
	_fill_rect(91, 72, 13, 7, Color("#3b3b3a"))
	_fill_rect(92, 73, 11, 5, Color("#6a645c"))
	_fill_rect(96, 75, 3, 3, Color("#b88a4c"))
	_fill_rect(97, 75, 1, 2, Color("#e6c56f"))
	# Oil lamp and a restrained warm flame.
	_fill_rect(105, 68, 5, 2, Color("#6e4f26"))
	_fill_rect(106, 65, 3, 3, Color("#b88a4c"))
	_fill_rect(107, 63, 1, 2, Color("#e6c56f"))
	_fill_rect(108, 61, 1, 2, Color("#e09a4e"))
	# Ledge shadow and a small limestone floor strip.
	_fill_rect(64, 92, 48, 3, Color("#2b201a"))
	_fill_rect(66, 93, 44, 1, Color("#8d7654"))

func _draw_triclinium() -> void:
	# Formal dining chamber at the mockup's x=364, y=52, 56×43 footprint.
	_fill_rect(364, 52, 56, 43, Color("#2a1a18"))
	_fill_rect(368, 56, 48, 39, Color("#3d241d"))
	_fill_rect(368, 86, 48, 9, Color("#4a2f1c"))
	_fill_rect(369, 57, 46, 2, Color("#6d4b32"))
	# Two low couches with linen cushions and bronze feet.
	_fill_rect(370, 72, 15, 12, Color("#4a2f1c"))
	_fill_rect(371, 72, 13, 5, Color("#8d7654"))
	_fill_rect(372, 73, 11, 3, Color("#d8cfae"))
	_fill_rect(370, 82, 3, 5, Color("#6b4528"))
	_fill_rect(382, 82, 3, 5, Color("#6b4528"))
	_fill_rect(399, 72, 15, 12, Color("#4a2f1c"))
	_fill_rect(400, 72, 13, 5, Color("#8d7654"))
	_fill_rect(401, 73, 11, 3, Color("#d8cfae"))
	_fill_rect(399, 82, 3, 5, Color("#6b4528"))
	_fill_rect(411, 82, 3, 5, Color("#6b4528"))
	# Central dining table and shallow fruit dish.
	_fill_rect(386, 80, 12, 3, Color("#6b4528"))
	_fill_rect(387, 83, 2, 7, Color("#4a2f1c"))
	_fill_rect(395, 83, 2, 7, Color("#4a2f1c"))
	_fill_rect(388, 79, 8, 2, Color("#9b7047"))
	_fill_rect(390, 77, 5, 2, Color("#b88a4c"))
	_fill_rect(391, 76, 2, 2, Color("#a8523a"))
	_fill_rect(394, 76, 2, 2, Color("#6f8a55"))
	_fill_rect(389, 78, 2, 1, Color("#e6c56f"))
	# Amphora at the back wall, with handles and a dark neck.
	_fill_rect(406, 63, 7, 2, Color("#7d4429"))
	_fill_rect(407, 65, 5, 8, Color("#a65f3a"))
	_fill_rect(406, 67, 7, 4, Color("#86392a"))
	_fill_rect(405, 66, 2, 4, Color("#b88a4c"))
	_fill_rect(412, 66, 2, 4, Color("#b88a4c"))
	_fill_rect(408, 61, 4, 2, Color("#4a2f1c"))
	# Oil lamp and bronze wall fittings.
	_fill_rect(373, 64, 5, 2, Color("#6e4f26"))
	_fill_rect(374, 61, 3, 3, Color("#b88a4c"))
	_fill_rect(375, 59, 1, 2, Color("#e6c56f"))
	_fill_rect(369, 92, 46, 2, Color("#2b201a"))
	_fill_rect(371, 93, 42, 1, Color("#8d7654"))

func _draw_tribune_backdrop() -> void:
	_fill_rect(180, 45, 120, 50, Color("#241412"))
	_fill_rect(186, 49, 108, 39, Color("#321c18"))
	_fill_rect(190, 52, 100, 31, Color("#3c2119"))
	_fill_rect(193, 53, 94, 27, Color("#2a1713"))
	_fill_rect(198, 54, 84, 23, Color("#382018"))
	# Warm stage light: hard nested bands, no blur or gradient.
	_fill_rect(210, 50, 60, 38, Color("#4a2f1c"))
	_fill_rect(214, 52, 52, 33, Color("#7a4630"))
	_fill_rect(219, 55, 42, 27, Color("#a55440"))
	_fill_rect(224, 58, 32, 20, Color("#8e2f30"))
	# High-backed carved chair behind the Dominus.
	_fill_rect(221, 52, 38, 32, Color("#2b201a"))
	_fill_rect(224, 50, 32, 28, Color("#4a2f1c"))
	_fill_rect(227, 52, 26, 23, Color("#6b4528"))
	_fill_rect(230, 54, 20, 18, Color("#9b7047"))
	_fill_rect(232, 55, 16, 15, Color("#6b4528"))
	_fill_rect(234, 57, 12, 11, Color("#4a2f1c"))
	_fill_rect(221, 53, 4, 30, Color("#b88a4c"))
	_fill_rect(255, 53, 4, 30, Color("#6e4f26"))
	_fill_rect(219, 49, 8, 4, Color("#6e4f26"))
	_fill_rect(253, 49, 8, 4, Color("#b88a4c"))
	_fill_rect(220, 47, 6, 3, Color("#e6c56f"))
	_fill_rect(254, 47, 6, 3, Color("#e6c56f"))
	# Red awning over the throne, edged with bronze and stepped valance.
	_fill_rect(204, 44, 72, 4, Color("#4a1c1f"))
	_fill_rect(207, 45, 66, 3, Color("#8e2f30"))
	_fill_rect(210, 46, 60, 2, Color("#c25044"))
	for awning_x in range(210, 270, 8):
		_fill_rect(awning_x, 46, 3, 2, Color("#e6c56f"))
		_fill_rect(awning_x + 2, 48, 4, 2, Color("#8e2f30"))
	_fill_rect(204, 49, 72, 2, Color("#6e4f26"))
	for valance_x in range(206, 274, 6):
		_fill_rect(valance_x, 51, 3, 2, Color("#b88a4c"))
	_fill_rect(198, 54, 84, 2, Color("#7a302d"))
	_fill_rect(198, 77, 84, 3, Color("#5a2b24"))
	_fill_rect(180, 45, 120, 3, Color("#a23a36"))
	for trim_x in range(184, 299, 6):
		_fill_rect(trim_x, 49, 3, 2, Color("#d6ad55"))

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
