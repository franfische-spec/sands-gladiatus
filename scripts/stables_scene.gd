extends Control
class_name StablesScene

const LOGICAL_SIZE := Vector2i(480, 270)
const BACKGROUND := Color("#17130f")

var stable_level := 0

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	queue_redraw()

func configure_stable(level: int) -> void:
	stable_level = clampi(level, 0, 3)
	queue_redraw()

func get_stable_level() -> int:
	return stable_level

func get_stall_count() -> int:
	# Three visible bays are part of the architectural scene, not a gameplay capacity claim.
	return 3

func get_integer_scale() -> int:
	return maxi(1, floori(minf(size.x / float(LOGICAL_SIZE.x), size.y / float(LOGICAL_SIZE.y))))

func get_canvas_rect() -> Rect2:
	var scale := float(get_integer_scale())
	var scaled_size := Vector2(LOGICAL_SIZE) * scale
	return Rect2(((size - scaled_size) * 0.5).floor(), scaled_size)

func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED and is_node_ready():
		queue_redraw()

func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), BACKGROUND, true)
	var origin := get_canvas_rect().position
	draw_set_transform(origin, 0.0, Vector2.ONE * float(get_integer_scale()))
	_draw_floor_and_back_wall()
	_draw_roof_and_beams()
	_draw_ventilation_windows()
	_draw_stall_bays()
	_draw_feed_and_water()
	_draw_tack_room()
	_draw_groom()
	_draw_lighting()
	if stable_level <= 0:
		_draw_closed_stable()
	else:
		_draw_operational_details()
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _draw_floor_and_back_wall() -> void:
	_rect(0, 0, 480, 270, Color("#2d211b"))
	_rect(0, 16, 480, 174, Color("#403027"))
	_rect(0, 190, 480, 80, Color("#6b4b32"))
	_rect(0, 190, 480, 4, Color("#b18a56"))
	for row in range(24, 188, 9):
		_rect(0, row, 480, 1, Color("#33241c"))
		for joint_x in range((row % 18), 480, 24):
			_rect(joint_x, row - 4, 1, 4, Color("#5a4030"))
			_rect(joint_x + 11, row + 1, 1, 7, Color("#33241c"))
	for board_x in range(0, 480, 32):
		_rect(board_x, 196, 1, 74, Color("#8a6240"))
		_rect(board_x + 3, 202 + (board_x % 3) * 3, 8, 1, Color("#4c3427"))
	_rect(0, 264, 480, 6, Color("#2a1d17"))

func _draw_roof_and_beams() -> void:
	_rect(0, 16, 480, 7, Color("#241914"))
	_rect(0, 23, 480, 4, Color("#8d613b"))
	_rect(0, 27, 480, 3, Color("#4b3022"))
	for beam_x in [14, 154, 294, 434]:
		_rect(beam_x, 24, 9, 166, Color("#65452e"))
		_rect(beam_x + 6, 24, 3, 166, Color("#39271d"))
		_rect(beam_x - 3, 24, 15, 5, Color("#b18a56"))
		_rect(beam_x - 2, 184, 13, 7, Color("#4a3022"))
	_rect(0, 181, 480, 8, Color("#4c3426"))
	_rect(0, 189, 480, 4, Color("#a27b4b"))
	for brace_x in [34, 174, 314, 454]:
		_rect(brace_x, 31, 4, 10, Color("#b18a56"))
		_rect(brace_x + 4, 40, 23, 3, Color("#7c5738"))

func _draw_ventilation_windows() -> void:
	for window_x in [68, 220, 372]:
		_rect(window_x, 42, 42, 25, Color("#211813"))
		_rect(window_x + 3, 45, 36, 19, Color("#6c5540"))
		_rect(window_x + 5, 47, 32, 15, Color("#9c7951"))
		_rect(window_x + 6, 48, 30, 12, Color("#3c4035"))
		for bar_x in range(window_x + 12, window_x + 36, 8):
			_rect(bar_x, 48, 2, 12, Color("#b18a56"))
		_rect(window_x + 2, 64, 38, 3, Color("#37241a"))

func _draw_stall_bays() -> void:
	for index in range(3):
		var x := 22 + index * 146
		_rect(x, 72, 134, 116, Color("#211813"))
		_rect(x + 4, 76, 126, 108, Color("#33231a"))
		_rect(x + 7, 79, 120, 3, Color("#986d43"))
		_rect(x + 7, 82, 3, 99, Color("#6c492e"))
		_rect(x + 124, 82, 3, 99, Color("#4a3021"))
		_rect(x + 9, 145, 115, 3, Color("#8d613b"))
		_rect(x + 9, 148, 115, 3, Color("#4b3022"))
		_rect(x + 9, 151, 115, 3, Color("#8d613b"))
		_rect(x + 9, 154, 115, 3, Color("#4b3022"))
		_rect(x + 9, 157, 115, 3, Color("#8d613b"))
		_rect(x + 9, 160, 115, 4, Color("#4b3022"))
		_rect(x + 14, 170, 44, 8, Color("#9a6e43"))
		_rect(x + 17, 168, 39, 4, Color("#c0955f"))
		for hay_index in range(5):
			var hay_x := x + 14 + hay_index * 9
			_rect(hay_x, 166 - (hay_index % 2) * 2, 6, 3, Color("#d1ac69"))
			_rect(hay_x + 2, 164 - (hay_index % 2) * 2, 3, 2, Color("#e0c181"))
		_rect(x + 14, 90, 42, 3, Color("#513522"))
		_rect(x + 14, 92, 3, 28, Color("#7e5735"))
		_rect(x + 53, 92, 3, 28, Color("#513522"))
		_rect(x + 17, 119, 38, 3, Color("#ad8150"))
		# Hinges and a small bronze stall plaque.
		_rect(x + 117, 149, 3, 5, Color("#b88a4c"))
		_rect(x + 113, 92, 8, 5, Color("#9c7448"))
		_rect(x + 115, 93, 4, 2, Color("#e0bf7a"))
		if stable_level >= 2:
			_rect(x + 9, 141, 115, 2, Color("#b18a56"))
			_rect(x + 10, 165, 114, 1, Color("#b18a56"))
		if stable_level >= 3:
			_rect(x + 10, 75, 114, 2, Color("#c9a56d"))
			_rect(x + 11, 83, 1, 54, Color("#a98452"))

func _draw_feed_and_water() -> void:
	# Central water trough, with hard-edged water highlights and stone feet.
	_rect(184, 216, 112, 26, Color("#29211a"))
	_rect(188, 218, 104, 19, Color("#b69a70"))
	_rect(191, 220, 98, 14, Color("#466a6b"))
	_rect(194, 222, 92, 2, Color("#8cb1a3"))
	_rect(198, 229, 83, 2, Color("#385757"))
	_rect(191, 237, 8, 9, Color("#6b5540"))
	_rect(281, 237, 8, 9, Color("#4a382a"))
	# Feed bin and neatly stacked hay bales.
	_rect(22, 212, 56, 30, Color("#4d3321"))
	_rect(25, 215, 50, 24, Color("#9a7045"))
	_rect(29, 216, 42, 17, Color("#c19a58"))
	_rect(30, 224, 39, 2, Color("#765335"))
	for hay_x in [32, 46, 60]:
		_rect(hay_x, 219, 2, 8, Color("#e0c181"))
	_rect(24, 239, 51, 5, Color("#5b3c27"))

func _draw_tack_room() -> void:
	# Saddles, bridles and grooming tools hang on the right-hand wall.
	_rect(402, 78, 62, 5, Color("#513522"))
	for hook_x in [408, 426, 444]:
		_rect(hook_x, 83, 3, 21, Color("#b18a56"))
		_rect(hook_x - 3, 101, 9, 3, Color("#6b4b32"))
	_rect(406, 109, 20, 7, Color("#38251b"))
	_rect(409, 116, 5, 19, Color("#2a1a14"))
	_rect(412, 116, 17, 4, Color("#8a4d30"))
	_rect(430, 108, 26, 7, Color("#7a5131"))
	_rect(434, 115, 19, 3, Color("#b18a56"))
	_rect(439, 118, 4, 18, Color("#68452e"))
	_rect(407, 143, 47, 3, Color("#513522"))
	_rect(411, 146, 3, 14, Color("#b18a56"))
	_rect(438, 146, 3, 14, Color("#8d613b"))
	_rect(415, 153, 22, 7, Color("#74442c"))
	_rect(418, 150, 16, 5, Color("#9c7048"))
	if stable_level >= 2:
		for strap_x in [409, 423, 437, 451]:
			_rect(strap_x, 88, 2, 14, Color("#8e302d"))
			_rect(strap_x + 2, 94, 5, 2, Color("#c49b59"))

func _draw_groom() -> void:
	# A compact stablehand silhouette; no horse is fabricated in the absence of a horse roster.
	var x := 370
	var y := 180
	_rect(x + 8, y + 36, 18, 2, Color("#3a261b"))
	_rect(x + 10, y + 32, 5, 6, Color("#292018"))
	_rect(x + 21, y + 32, 5, 6, Color("#292018"))
	_rect(x + 7, y + 16, 20, 17, Color("#17100d"))
	_rect(x + 9, y + 17, 16, 14, Color("#7a5438"))
	_rect(x + 10, y + 18, 4, 10, Color("#b18a56"))
	_rect(x + 20, y + 18, 3, 10, Color("#513522"))
	_rect(x + 8, y + 26, 17, 2, Color("#3f2b20"))
	_rect(x + 14, y + 26, 4, 2, Color("#b88a4c"))
	_rect(x + 11, y + 5, 10, 11, Color("#211711"))
	_rect(x + 12, y + 6, 8, 9, Color("#c58d68"))
	_rect(x + 13, y + 7, 2, 5, Color("#9c6a4a"))
	_rect(x + 18, y + 8, 2, 2, Color("#e2ae85"))
	_rect(x + 10, y + 4, 12, 3, Color("#3a261b"))
	_rect(x + 8, y + 17, 5, 11, Color("#7a5438"))
	_rect(x + 25, y + 20, 4, 9, Color("#7a5438"))
	_rect(x + 27, y + 28, 3, 4, Color("#c58d68"))
	# A broom leans beside the groom.
	_rect(x + 36, y + 5, 2, 44, Color("#8d613b"))
	_rect(x + 31, y + 45, 13, 4, Color("#c19a58"))
	_rect(x + 32, y + 42, 11, 3, Color("#d7b775"))

func _draw_lighting() -> void:
	for torch_x in [18, 157, 303, 462]:
		_rect(torch_x, 42, 4, 16, Color("#4a3022"))
		_rect(torch_x - 2, 38, 8, 6, Color("#9b3d2e"))
		_rect(torch_x, 34, 4, 7, Color("#e8742f"))
		_rect(torch_x + 1, 31, 2, 5, Color("#f6c25a"))
		_rect(torch_x - 5, 58, 14, 2, Color("#9a6237"))

func _draw_closed_stable() -> void:
	# The room remains accessible as a destination, but the unbuilt stable is sealed.
	_rect(0, 68, 480, 8, Color("#2a1b15"))
	_rect(0, 72, 480, 5, Color("#8c6440"))
	for board_y in [90, 112, 134, 156, 178]:
		_rect(0, board_y, 480, 5, Color("#60412b"))
		_rect(0, board_y + 4, 480, 2, Color("#302119"))
	for lock_x in [100, 240, 380]:
		_rect(lock_x, 120, 12, 18, Color("#4a453d"))
		_rect(lock_x + 3, 124, 6, 9, Color("#d0b26f"))

func _draw_operational_details() -> void:
	# Improved bedding and hardware appear at higher architectural tiers.
	if stable_level >= 2:
		_rect(0, 68, 480, 3, Color("#b18a56"))
		_rect(18, 70, 444, 2, Color("#d0b26f"))
	if stable_level >= 3:
		_rect(16, 30, 448, 3, Color("#b18a56"))
		for loft_x in range(25, 460, 22):
			_rect(loft_x, 32, 2, 18, Color("#63452e"))
		_rect(24, 48, 432, 3, Color("#3b2a20"))
		_rect(26, 34, 55, 13, Color("#ad8651"))
		_rect(29, 37, 48, 8, Color("#d1ac69"))
		_rect(350, 34, 70, 13, Color("#ad8651"))
		_rect(353, 37, 63, 8, Color("#d1ac69"))

func _rect(x: int, y: int, width: int, height: int, color: Color) -> void:
	draw_rect(Rect2(Rect2i(x, y, width, height)), color, true)
