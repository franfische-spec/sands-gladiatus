extends Control
class_name LudusYard

const SPRITE_VIEW_SCRIPT = preload("res://scripts/fighter_sprite_view.gd")
const STONE := Color("#655744")
const STONE_DARK := Color("#332e28")
const STONE_LIGHT := Color("#a18a67")
const WOOD := Color("#65442f")
const SAND := Color("#9e7950")
const HERB := Color("#5b7047")
const YARD_ART_WIDTH := 320
const YARD_ART_HEIGHT := 48

var _views: Array[FighterSpriteView] = []
var _labels: Array[Label] = []
var _clock := 0.0
var _season := "summer"
var _weather := "clear"
var _yard_texture: ImageTexture

func _ready() -> void:
	custom_minimum_size = Vector2(680, 266)
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_rebuild_yard_texture()
	_layout_fighters()

func populate(roster: Array, sprite_data: Dictionary, season: String = "summer", weather: String = "clear") -> void:
	_season = season
	_weather = weather
	_rebuild_yard_texture()
	for view in _views:
		if is_instance_valid(view):
			view.queue_free()
	for label in _labels:
		if is_instance_valid(label):
			label.queue_free()
	_views.clear()
	_labels.clear()
	var active: Array = []
	for fighter in roster:
		if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
			continue
		active.append(fighter)
		if active.size() >= 3:
			break
	for index in range(active.size()):
		var fighter: Dictionary = active[index]
		var portrait := SPRITE_VIEW_SCRIPT.new()
		add_child(portrait)
		var injured := int(fighter.get("injured", 0)) > 0 or int(fighter.get("hp", 1)) < int(fighter.get("maxHp", 1))
		var pose := "recover" if injured else "approach" if index == 0 else "guard" if index == 1 else "strike"
		portrait.configure(fighter, sprite_data, index == 1, false, 3, pose)
		_views.append(portrait)
		var label := Label.new()
		label.text = str(fighter.get("name", "Unnamed"))
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label.add_theme_font_size_override("font_size", 11)
		label.add_theme_color_override("font_color", Color("#ead8b6"))
		label.add_theme_color_override("font_shadow_color", Color("#17130f"))
		label.add_theme_constant_override("shadow_offset_x", 1)
		label.add_theme_constant_override("shadow_offset_y", 1)
		add_child(label)
		_labels.append(label)
	_layout_fighters()
	queue_redraw()

func set_environment(season: String, weather: String) -> void:
	_season = season
	_weather = weather
	_rebuild_yard_texture()
	queue_redraw()

func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED and is_node_ready():
		_layout_fighters()
		queue_redraw()

func _layout_fighters() -> void:
	var count := _views.size()
	if count == 0:
		return
	var stride := size.x / float(count + 1)
	for index in range(count):
		var view := _views[index]
		var label := _labels[index]
		var center_x := stride * float(index + 1)
		view.position = Vector2(roundf(center_x - view.custom_minimum_size.x * 0.5), maxf(28.0, size.y - view.custom_minimum_size.y - 30.0))
		label.position = Vector2(center_x - 72.0, size.y - 27.0)
		label.size = Vector2(144.0, 18.0)

func _process(delta: float) -> void:
	_clock += delta
	if not _views.is_empty() and not _weather in ["rain", "snow"]:
		if int(_clock * 2.0) % 2 == 0:
			queue_redraw()

func _rebuild_yard_texture() -> void:
	var image := Image.create(YARD_ART_WIDTH, YARD_ART_HEIGHT, false, Image.FORMAT_RGBA8)
	image.fill(Color("#1b1a17"))
	var wall := Color("#594a3a")
	var wall_shadow := Color("#302820")
	var stone := Color("#78644d")
	var stone_light := Color("#b49a72")
	var stone_edge := Color("#927a5a")
	var mortar := Color("#40352b")
	var floor := SAND
	var foliage := HERB
	var banner := Color("#71343a")
	if _season == "spring":
		wall = Color("#625441")
		stone = Color("#7d6d4f")
		stone_light = Color("#b9a17a")
		foliage = Color("#65794c")
	elif _season == "autumn":
		wall = Color("#60483a")
		stone = Color("#81634d")
		stone_light = Color("#b18a62")
		foliage = Color("#8a633d")
		banner = Color("#873e32")
	elif _season == "winter":
		wall = Color("#4a4a47")
		wall_shadow = Color("#30383a")
		stone = Color("#68706e")
		stone_light = Color("#a4a39b")
		stone_edge = Color("#858a82")
		floor = Color("#8a8173")
		foliage = Color("#5f6353")
		banner = Color("#665c56")
	if _weather == "rain":
		floor = floor.darkened(0.28)
		wall = wall.darkened(0.10)

	# Roof shadow and long cornice.
	_yard_rect(image, 0, 0, YARD_ART_WIDTH, 8, wall_shadow)
	_yard_rect(image, 0, 5, YARD_ART_WIDTH, 2, stone_light)
	_yard_rect(image, 0, 7, YARD_ART_WIDTH, 1, mortar)
	_yard_rect(image, 0, 8, YARD_ART_WIDTH, 26, wall)
	_yard_rect(image, 0, 8, YARD_ART_WIDTH, 1, stone)

	# Staggered ashlar joints, then seven recessed stepped arches.
	for row in range(4):
		var joint_y := 11 + row * 6
		var joint_offset := 11 if row % 2 == 1 else 0
		_yard_rect(image, 0, joint_y, YARD_ART_WIDTH, 1, mortar)
		for block in range(14):
			var joint_x := posmod(block * 23 + joint_offset, YARD_ART_WIDTH)
			_yard_rect(image, joint_x, joint_y, 1, 4, mortar)
			if (block + row) % 4 == 0:
				_yard_rect(image, joint_x + 2, joint_y + 4, 4, 1, stone_edge)

	var arch_insets: Array[int] = [15, 10, 7, 5, 3, 2, 1]
	for arch in range(7):
		var arch_x := 15 + arch * 42
		var arch_width := 34
		_yard_rect(image, arch_x - 2, 13, arch_width + 4, 19, wall_shadow)
		for row in range(arch_insets.size()):
			var inset := arch_insets[row]
			_yard_rect(image, arch_x + inset, 9 + row, arch_width - inset * 2, 1, stone_light)
		_yard_rect(image, arch_x + 4, 15, arch_width - 8, 15, Color("#262521"))
		_yard_rect(image, arch_x + 6, 17, arch_width - 12, 1, wall_shadow)
		_yard_rect(image, arch_x + 6, 25, arch_width - 12, 1, Color("#35302a"))
		_yard_rect(image, arch_x, 14, 3, 18, stone)
		_yard_rect(image, arch_x + 1, 15, 1, 15, stone_light.darkened(0.12))
		_yard_rect(image, arch_x + arch_width - 3, 14, 3, 18, stone)
		_yard_rect(image, arch_x + arch_width - 2, 15, 1, 15, stone_light.darkened(0.12))
		_yard_rect(image, arch_x - 2, 13, 7, 2, stone_light)
		_yard_rect(image, arch_x + arch_width - 5, 13, 7, 2, stone_light)
		_yard_rect(image, arch_x - 3, 31, arch_width + 6, 2, stone_light)
		_yard_rect(image, arch_x - 2, 33, arch_width + 4, 1, mortar)
		_yard_rect(image, arch_x + 16, 9, 2, 3, stone_light)
		_yard_rect(image, arch_x + 3, 19, 1, 2, stone_edge)
		_yard_rect(image, arch_x + arch_width - 4, 22, 1, 2, stone_edge)

	# House standard and torch brackets.
	_yard_rect(image, 159, 11, 1, 13, WOOD)
	_yard_rect(image, 160, 12, 9, 7, banner)
	_yard_rect(image, 162, 14, 2, 2, Color("#d0b27a"))
	_yard_rect(image, 161, 19, 1, 2, banner.darkened(0.14))
	for torch_x in [5, 314]:
		_yard_rect(image, torch_x, 20, 2, 8, WOOD)
		_yard_rect(image, torch_x - 1, 19, 4, 1, stone_light)
		_yard_rect(image, torch_x, 17, 2, 2, Color("#df9b4e"))
		_yard_rect(image, torch_x, 16, 1, 1, Color("#f2c16e"))

	# Foreground ashlar, tessellated border and worn sand.
	_yard_rect(image, 0, 34, YARD_ART_WIDTH, 14, floor)
	_yard_rect(image, 0, 34, YARD_ART_WIDTH, 1, stone_light)
	for tile_row in range(4):
		var tile_y := 36 + tile_row * 3
		var tile_offset := 12 if tile_row % 2 == 1 else 0
		_yard_rect(image, 0, tile_y, YARD_ART_WIDTH, 1, Color("#72583e") if _weather != "rain" else Color("#51483d"))
		for tile in range(16):
			var tile_x := posmod(tile * 21 + tile_offset, YARD_ART_WIDTH)
			_yard_rect(image, tile_x, tile_y + 1, 1, 2, Color("#806344"))
	for mosaic in range(0, YARD_ART_WIDTH, 8):
		var mosaic_color := stone_light if (mosaic / 8) % 2 == 0 else Color("#6b563f")
		_yard_rect(image, mosaic, 35, 4, 1, mosaic_color)

	# Practice spear rack and wooden palus.
	_yard_rect(image, 22, 28, 24, 2, WOOD)
	_yard_rect(image, 24, 30, 2, 5, WOOD.darkened(0.22))
	_yard_rect(image, 42, 30, 2, 5, WOOD.darkened(0.22))
	for weapon in range(4):
		var weapon_x := 26 + weapon * 5
		_yard_rect(image, weapon_x, 22, 1, 9, Color("#b2b5a6"))
		_yard_rect(image, weapon_x - 1, 23, 3, 1, Color("#c5a46c"))
	_yard_rect(image, 282, 24, 5, 12, WOOD.darkened(0.16))
	_yard_rect(image, 276, 25, 17, 3, WOOD)
	_yard_rect(image, 278, 22, 13, 4, Color("#9b7047"))
	_yard_rect(image, 279, 29, 11, 4, WOOD.lightened(0.12))
	_yard_rect(image, 280, 34, 9, 2, WOOD.darkened(0.22))

	# Seasonal olive planters.
	for side in range(2):
		var planter_x := 7 if side == 0 else 305
		_yard_rect(image, planter_x, 29, 9, 4, Color("#594332"))
		_yard_rect(image, planter_x - 1, 29, 11, 1, stone_edge)
		_yard_rect(image, planter_x + 3, 23, 3, 6, WOOD)
		_yard_rect(image, planter_x + 1, 21, 7, 3, foliage)
		_yard_rect(image, planter_x + 2, 19, 5, 3, foliage.lightened(0.06))
		_yard_rect(image, planter_x, 23, 2, 2, foliage.darkened(0.10))
		_yard_rect(image, planter_x + 7, 22, 2, 2, foliage.darkened(0.14))
		_yard_rect(image, planter_x + 3, 20, 1, 1, Color("#b4a06c") if _season != "winter" else Color("#b2b6b3"))

	# Deterministic one-pixel scuffs, kept subordinate to the fighters.
	for grain in range(180):
		var seed_value := grain * 73 + 29
		var grain_x := posmod(seed_value * 97 + 43, YARD_ART_WIDTH)
		var grain_y := 36 + posmod(seed_value * 37, 11)
		var grain_color := Color("#816344") if grain % 3 == 0 else Color("#b18c5b")
		if _weather == "rain":
			grain_color = Color("#61584d") if grain % 3 == 0 else Color("#95816b")
		elif _season == "winter":
			grain_color = Color("#b9b5a9")
		_yard_rect(image, grain_x, grain_y, 1 + int(grain % 5 == 0), 1, grain_color)

	_yard_texture = ImageTexture.create_from_image(image)


func _yard_rect(image: Image, x: int, y: int, width: int, height: int, color: Color) -> void:
	var left := maxi(0, x)
	var top := maxi(0, y)
	var right := mini(image.get_width(), x + width)
	var bottom := mini(image.get_height(), y + height)
	for pixel_y in range(top, bottom):
		for pixel_x in range(left, right):
			image.set_pixel(pixel_x, pixel_y, color)


func _draw() -> void:
	if _yard_texture == null:
		_rebuild_yard_texture()
	draw_texture_rect(_yard_texture, Rect2(Vector2.ZERO, size), false)
	draw_string(ThemeDB.fallback_font, Vector2(size.x * 0.5, 24.0), "PALAESTRA · TRAINING COURTYARD", HORIZONTAL_ALIGNMENT_CENTER, size.x * 0.30, 10, Color("#e4d2b0"))
	if _weather not in ["rain", "snow"]:
		for mote in range(18):
			var x := fposmod(float(mote) * 43.0 + _clock * (8.0 + float(mote % 3)), size.x)
			var y := size.y * 0.42 + float((mote * 29) % 90)
			draw_rect(Rect2(roundf(x), roundf(y), 1.0, 1.0), Color(0.9, 0.75, 0.52, 0.28))
