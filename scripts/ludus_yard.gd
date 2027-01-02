extends Control
class_name LudusYard

const SPRITE_VIEW_SCRIPT = preload("res://scripts/fighter_sprite_view.gd")
const STAGE2_ANIMATION_SCRIPT = preload("res://scripts/combat_animation_library.gd")
const STONE := Color("#655744")
const STONE_DARK := Color("#332e28")
const STONE_LIGHT := Color("#a18a67")
const WOOD := Color("#65442f")
const SAND := Color("#9e7950")
const HERB := Color("#5b7047")
# Feet line and stations of the training pieces, in art pixels.
const FLOOR_Y := 107
const STATIONS: Array[Vector3] = [Vector3(167, 0, 0), Vector3(206, 1, 0.5), Vector3(294, 0, 1.1), Vector3(68, 0, 1.7), Vector3(107, 1, 2.2)]
const DRILL: Array[String] = ["guard", "guard", "approach", "strike", "recover", "guard"]
const YARD_ATTACK_TRACKS: Array[String] = ["tajo", "estocada", "directo", "disparo", "gancho", "barrido", "golpe_de_arco"]
const YARD_ART_WIDTH := 384
const YARD_ART_HEIGHT := 112

var _views: Array[FighterSpriteView] = []
var _labels: Array[Label] = []
var _resting: Array[bool] = []
var _poses: Array[String] = []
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
	_resting.clear()
	_poses.clear()
	var active: Array = []
	for fighter in roster:
		if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
			continue
		active.append(fighter)
		if active.size() >= STATIONS.size():
			break
	for index in range(active.size()):
		var fighter: Dictionary = active[index]
		var portrait := SPRITE_VIEW_SCRIPT.new()
		add_child(portrait)
		var injured := int(fighter.get("injured", 0)) > 0 or int(fighter.get("hp", 1)) < int(fighter.get("maxHp", 1))
		var pose := "recover" if injured else "guard"
		portrait.configure(fighter, sprite_data, STATIONS[index].y > 0.0, false, _art_scale(), pose, true, true)
		_resting.append(injured)
		_poses.append(pose)
		_views.append(portrait)
		_apply_yard_atlas_pose(index, pose)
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

func _art_scale() -> int:
	if size.x <= 0.0:
		return 4
	return clampi(roundi(size.x / float(YARD_ART_WIDTH)), 2, 4)

func _layout_fighters() -> void:
	# Keep art pixels square: the courtyard grows in height with its width.
	if size.x > 0.0:
		var wanted := roundf(size.x * YARD_ART_HEIGHT / float(YARD_ART_WIDTH))
		if not is_equal_approx(custom_minimum_size.y, wanted):
			custom_minimum_size.y = wanted
	for index in range(_views.size()):
		_place_fighter(index, 0.0)

func _place_fighter(index: int, lunge: float) -> void:
	var view := _views[index]
	var label := _labels[index]
	var unit := size.x / float(YARD_ART_WIDTH)
	var direction := -1.0 if STATIONS[index].y > 0.0 else 1.0
	var center_x := (STATIONS[index].x + lunge * direction) * unit
	var feet := FLOOR_Y * unit
	# Expanded stage2 views reserve pixels below the 40-art-pixel feet line;
	# offset them so feet still land exactly on the courtyard sand line.
	var foot_inset := view.custom_minimum_size.y - 40.0 * _art_scale()
	view.position = Vector2(roundf(center_x - view.custom_minimum_size.x * 0.5), roundf(feet - view.custom_minimum_size.y + foot_inset))
	# Sparring partners stand close, so their names alternate between two rows.
	label.position = Vector2(center_x - 72.0, feet + 1.0 - (16.0 if index % 2 == 1 else 0.0) * float(unit < 3.0))
	label.size = Vector2(144.0, 18.0)

func _process(delta: float) -> void:
	_clock += delta
	for index in range(_views.size()):
		if _resting[index]:
			continue
		var step := int((_clock + STATIONS[index].z) * 4.0) % DRILL.size()
		var pose: String = DRILL[step]
		if pose != _poses[index]:
			_poses[index] = pose
			if not _apply_yard_atlas_pose(index, pose):
				_views[index].set_pose(pose)
			_place_fighter(index, 4.0 if pose == "strike" else 2.0 if pose == "approach" else 0.0)
	queue_redraw()

func _yard_atlas_track(school: String, pose: String) -> String:
	match pose:
		"approach", "retreat":
			return "correr"
		"strike":
			for candidate in YARD_ATTACK_TRACKS:
				if not STAGE2_ANIMATION_SCRIPT.atlas_track_profile(school, candidate).is_empty():
					return candidate
		"recover":
			if not STAGE2_ANIMATION_SCRIPT.atlas_track_profile(school, "bloqueo").is_empty():
				return "bloqueo"
	return "guardia"

func _apply_yard_atlas_pose(index: int, pose: String) -> bool:
	var view := _views[index]
	if view == null or not is_instance_valid(view) or view.fighter_sprite == null:
		return false
	var school := str(view.fighter_sprite.fighter_data.get("classId", "")).to_lower()
	var track := _yard_atlas_track(school, pose)
	return view.apply_atlas_track(school, track, pose, track in ["guardia", "correr"])

func _rebuild_yard_texture() -> void:
	var image := Image.create(YARD_ART_WIDTH, YARD_ART_HEIGHT, false, Image.FORMAT_RGBA8)
	image.fill(Color("#1b1a17"))
	var wall := Color("#594a3a")
	var wall_shadow := Color("#302820")
	var stone := Color("#78644d")
	var stone_light := Color("#b49a72")
	var stone_edge := Color("#927a5a")
	var mortar := Color("#40352b")
	var floor_color := SAND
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
		floor_color = Color("#8a8173")
		foliage = Color("#5f6353")
		banner = Color("#665c56")
	if _weather == "rain":
		floor_color = floor_color.darkened(0.28)
		wall = wall.darkened(0.10)

	var sky := Color("#8fa9b4")
	if _weather == "rain" or _weather == "snow":
		sky = Color("#5d6870")
	elif _season == "autumn":
		sky = Color("#c49a72")
	var tile_red := Color("#8d4a35") if _season != "winter" else Color("#b9bcb8")
	var shade := Color("#211c19")

	# Sky, distant cypresses and the terracotta roof of the house.
	_yard_rect(image, 0, 0, YARD_ART_WIDTH, 12, sky)
	_yard_rect(image, 0, 7, YARD_ART_WIDTH, 5, sky.lightened(0.12))
	for tree_x in [22, 31, 118, 259, 352, 362]:
		_yard_rect(image, tree_x, 3, 3, 9, foliage.darkened(0.35))
		_yard_rect(image, tree_x + 1, 1, 1, 2, foliage.darkened(0.35))
	_yard_rect(image, 0, 9, YARD_ART_WIDTH, 7, tile_red)
	for tile_x in range(0, YARD_ART_WIDTH, 6):
		_yard_rect(image, tile_x, 9, 1, 7, tile_red.darkened(0.30))
		_yard_rect(image, tile_x + 2, 9, 1, 6, tile_red.lightened(0.16))
	_yard_rect(image, 0, 16, YARD_ART_WIDTH, 2, stone_light)
	_yard_rect(image, 0, 18, YARD_ART_WIDTH, 2, mortar)

	# Upper gallery: painted back wall and a slender colonnade.
	_yard_rect(image, 0, 20, YARD_ART_WIDTH, 28, Color("#532d2b") if _season != "winter" else Color("#3f3a3c"))
	_yard_rect(image, 0, 20, YARD_ART_WIDTH, 3, shade)
	_yard_rect(image, 0, 38, YARD_ART_WIDTH, 1, Color("#b08b55").darkened(0.25))
	for column in range(9):
		var column_x := 6 + column * 46
		if column_x > 140 and column_x < 240:
			continue
		_yard_rect(image, column_x + 14, 24, 14, 24, shade)
		_yard_rect(image, column_x + 16, 22, 10, 2, shade)
		_yard_rect(image, column_x, 20, 5, 28, stone_light.darkened(0.08))
		_yard_rect(image, column_x + 3, 20, 2, 28, stone_edge.darkened(0.12))
		_yard_rect(image, column_x - 1, 20, 7, 2, stone_light.lightened(0.10))
	# House standards hang between the columns.
	for flag_x in [66, 318]:
		_yard_rect(image, flag_x - 1, 21, 12, 1, WOOD)
		_yard_rect(image, flag_x, 22, 10, 17, banner)
		_yard_rect(image, flag_x, 39, 4, 3, banner)
		_yard_rect(image, flag_x + 6, 39, 4, 3, banner)
		for leaf in [Vector2i(3, 26), Vector2i(2, 28), Vector2i(2, 30), Vector2i(3, 32), Vector2i(4, 34), Vector2i(6, 26), Vector2i(7, 28), Vector2i(7, 30), Vector2i(6, 32), Vector2i(5, 34)]:
			_yard_rect(image, flag_x + leaf.x, leaf.y, 1, 2, Color("#d0b27a"))

	# The dominus watches the drill from his balcony, under a striped awning.
	_yard_rect(image, 152, 20, 80, 28, shade)
	_yard_rect(image, 146, 18, 92, 5, banner)
	for stripe in range(0, 92, 8):
		_yard_rect(image, 146 + stripe, 18, 4, 7, Color("#c8ab76"))
		_yard_rect(image, 146 + stripe + 4, 23, 4, 1, banner.darkened(0.2))
	for post_x in [149, 233]:
		_yard_rect(image, post_x, 23, 2, 25, WOOD)
	# Carved chair, then the seated dominus in toga with a crimson sash.
	_yard_rect(image, 183, 29, 18, 19, WOOD.darkened(0.12))
	_yard_rect(image, 182, 28, 20, 2, Color("#c5a46c"))
	_yard_rect(image, 188, 29, 7, 7, Color("#c08a64"))
	_yard_rect(image, 188, 28, 7, 2, Color("#3a2a20"))
	_yard_rect(image, 190, 32, 1, 1, shade)
	_yard_rect(image, 193, 32, 1, 1, shade)
	_yard_rect(image, 189, 34, 5, 2, Color("#4a3426"))
	_yard_rect(image, 185, 36, 13, 12, Color("#ded3bd"))
	_yard_rect(image, 186, 36, 3, 3, banner.lightened(0.08))
	_yard_rect(image, 188, 39, 3, 3, banner)
	_yard_rect(image, 190, 42, 3, 6, banner)
	_yard_rect(image, 181, 40, 4, 3, Color("#c08a64"))
	_yard_rect(image, 198, 40, 4, 3, Color("#c08a64"))
	_yard_rect(image, 179, 37, 3, 4, Color("#d0b27a"))
	# Attendant with an amphora and a guard with a spear.
	_yard_rect(image, 166, 31, 5, 5, Color("#a87455"))
	_yard_rect(image, 165, 36, 8, 12, Color("#7d6a50"))
	_yard_rect(image, 173, 37, 4, 7, Color("#a5583c"))
	_yard_rect(image, 213, 30, 6, 6, Color("#9a9d98"))
	_yard_rect(image, 215, 28, 2, 2, banner.lightened(0.1))
	_yard_rect(image, 214, 34, 4, 3, Color("#a87455"))
	_yard_rect(image, 211, 37, 10, 11, Color("#6c5544"))
	_yard_rect(image, 223, 22, 1, 26, WOOD)
	_yard_rect(image, 222, 21, 3, 4, Color("#c9ccc4"))

	# Balustrade and the stone floor that separates both storeys.
	_yard_rect(image, 0, 42, YARD_ART_WIDTH, 2, stone_light)
	for baluster in range(2, YARD_ART_WIDTH, 7):
		_yard_rect(image, baluster, 44, 3, 5, stone_edge)
		_yard_rect(image, baluster, 44, 1, 5, stone_light)
	_yard_rect(image, 144, 41, 96, 2, Color("#c5a46c"))
	_yard_rect(image, 0, 49, YARD_ART_WIDTH, 4, stone_light)
	_yard_rect(image, 0, 53, YARD_ART_WIDTH, 2, mortar)

	# Staggered ashlar seams on the ground-floor wall.
	_yard_rect(image, 0, 55, YARD_ART_WIDTH, 33, wall)
	for row in range(4):
		var joint_y := 55 + row * 8
		_yard_rect(image, 0, joint_y, YARD_ART_WIDTH, 1, mortar)
		for block in range(18):
			var joint_x := posmod(block * 23 + (11 if row % 2 == 1 else 0), YARD_ART_WIDTH)
			_yard_rect(image, joint_x, joint_y, 1, 8, mortar)
			if (block * 3 + row) % 7 == 0:
				_yard_rect(image, joint_x + 5, joint_y + 3, 3, 1, stone_light.darkened(0.28))

	# Seven arched rooms of the ludus: cells, armoury, forge and kitchen.
	var arch_insets: Array[int] = [11, 7, 4, 2, 1]
	for arch in range(7):
		var arch_x := 13 + arch * 54
		for row in range(arch_insets.size()):
			var inset := arch_insets[row]
			_yard_rect(image, arch_x + inset - 2, 57 + row * 2, 38 - inset * 2, 2, stone_light)
			_yard_rect(image, arch_x + inset, 58 + row * 2, 34 - inset * 2, 2, shade)
		_yard_rect(image, arch_x - 2, 66, 38, 22, stone)
		_yard_rect(image, arch_x, 66, 1, 22, stone_light)
		_yard_rect(image, arch_x + 2, 66, 30, 22, shade)
		if arch % 3 == 0:
			for bar in range(6):
				_yard_rect(image, arch_x + 4 + bar * 5, 63, 1, 25, Color("#77736a"))
			_yard_rect(image, arch_x + 2, 72, 30, 1, Color("#77736a"))
		elif arch % 3 == 1:
			for blade in range(4):
				_yard_rect(image, arch_x + 7 + blade * 6, 66, 1, 16, Color("#b2b5a6"))
				_yard_rect(image, arch_x + 6 + blade * 6, 78, 3, 1, Color("#c5a46c"))
			_yard_rect(image, arch_x + 4, 82, 26, 2, WOOD)
		else:
			_yard_rect(image, arch_x + 9, 74, 16, 14, Color("#5a3526"))
			_yard_rect(image, arch_x + 12, 78, 10, 8, Color("#c9632f"))
			_yard_rect(image, arch_x + 14, 80, 5, 5, Color("#f2c16e"))
			_yard_rect(image, arch_x + 5, 85, 24, 3, Color("#7a4a2c"))

	# Wall torches and iron brackets.
	for torch_x in [57, 111, 273, 327]:
		_yard_rect(image, torch_x, 68, 2, 10, WOOD)
		_yard_rect(image, torch_x - 1, 67, 4, 2, stone_light)

	# Foreground paving and worn sand court.
	_yard_rect(image, 0, 88, YARD_ART_WIDTH, 40, floor_color)
	_yard_rect(image, 0, 88, YARD_ART_WIDTH, 2, stone_light)
	_yard_rect(image, 0, 90, YARD_ART_WIDTH, 2, mortar)
	# Sand raked in soft bands, trodden darker where the pairs spar.
	_yard_rect(image, 0, 96, YARD_ART_WIDTH, 6, floor_color.lightened(0.06))
	_yard_rect(image, 0, 108, YARD_ART_WIDTH, 4, floor_color.darkened(0.08))
	for worn in [Vector3i(156, 105, 58), Vector3i(58, 106, 52), Vector3i(282, 105, 46)]:
		_yard_rect(image, worn.x, worn.y, worn.z, 4, floor_color.darkened(0.14))
		_yard_rect(image, worn.x + 6, worn.y - 1, worn.z - 12, 6, floor_color.darkened(0.10))
	# Tesserae make a narrow, timeworn border rather than a bright decorative stripe.
	for mosaic_index in range(40):
		var mosaic_x := mosaic_index * 8
		var mosaic_color := stone_light if mosaic_index % 2 == 0 else Color("#6b563f")
		_yard_rect(image, mosaic_x, 92, 4, 1, mosaic_color)

	# Spear rack, palus dummy and low practice benches sit behind the fighter layer.
	_yard_rect(image, 30, 90, 27, 3, WOOD)
	_yard_rect(image, 32, 93, 3, 10, WOOD.darkened(0.22))
	_yard_rect(image, 52, 93, 3, 10, WOOD.darkened(0.22))
	for weapon in range(4):
		var weapon_x := 34 + weapon * 6
		_yard_rect(image, weapon_x, 74, 1, 20, Color("#b2b5a6"))
		_yard_rect(image, weapon_x - 1, 74, 3, 3, stone_light)
	for palus_x in [309, 334]:
		_yard_rect(image, palus_x - 2, 105, 10, 3, Color("#6f5136"))
		_yard_rect(image, palus_x, 77, 6, 29, WOOD.darkened(0.16))
		_yard_rect(image, palus_x, 77, 2, 29, WOOD.lightened(0.14))
		_yard_rect(image, palus_x - 1, 80, 8, 8, Color("#b39562"))
		_yard_rect(image, palus_x - 1, 83, 8, 1, WOOD)
	_yard_rect(image, 126, 96, 26, 3, WOOD)
	_yard_rect(image, 128, 99, 3, 5, WOOD.darkened(0.22))
	_yard_rect(image, 147, 99, 3, 5, WOOD.darkened(0.22))

	# Seasonal olive planters and pruned courtyard trees.
	for planter_x in [6, 366]:
		_yard_rect(image, planter_x, 95, 12, 9, Color("#8a4f36"))
		_yard_rect(image, planter_x - 1, 94, 14, 2, stone_edge)
		_yard_rect(image, planter_x + 5, 80, 3, 14, WOOD)
		_yard_rect(image, planter_x, 72, 13, 9, foliage)
		_yard_rect(image, planter_x + 2, 68, 9, 5, foliage.lightened(0.08))
		_yard_rect(image, planter_x - 3, 75, 4, 5, foliage.darkened(0.12))
		_yard_rect(image, planter_x + 12, 74, 4, 5, foliage.darkened(0.14))

	# A fixed deterministic dust/scuff pattern keeps the floor alive without visual noise.
	for grain in range(220):
		var seed_value := grain * 73 + 29
		var grain_x := posmod(seed_value * 97 + 43, YARD_ART_WIDTH)
		var grain_y := 94 + posmod(seed_value * 37, 18)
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
	var unit := size.x / float(YARD_ART_WIDTH)
	draw_string(ThemeDB.fallback_font, Vector2(10.0, 12.0 * unit), "PALAESTRA · TRAINING COURTYARD", HORIZONTAL_ALIGNMENT_LEFT, -1.0, 12, Color("#f1e3c3"))
	var frame := int(_clock * 8.0)
	for index in range(4):
		var torch_x: int = [57, 111, 273, 327][index]
		var flicker := (frame + index * 3) % 3
		draw_rect(Rect2(Vector2(torch_x - 3, 57) * unit, Vector2(8, 11) * unit), Color(1.0, 0.6, 0.25, 0.10 + 0.03 * flicker))
		draw_rect(Rect2(Vector2(torch_x, 63 - flicker) * unit, Vector2(2, 4 + flicker) * unit), Color("#df8a3e"))
		draw_rect(Rect2(Vector2(torch_x, 65) * unit, Vector2(1, 2) * unit), Color("#f7d58a"))
	if _weather == "rain":
		for drop in range(90):
			var rain := Vector2(fposmod(drop * 61.0 - _clock * 60.0, size.x), fposmod(drop * 37.0 + _clock * 520.0, size.y))
			draw_rect(Rect2(rain.round(), Vector2(1.0, 9.0)), Color(0.75, 0.82, 0.9, 0.35))
	elif _weather == "snow":
		for flake in range(80):
			var snow := Vector2(fposmod(flake * 71.0 + sin(_clock + flake) * 12.0, size.x), fposmod(flake * 29.0 + _clock * 45.0, size.y))
			draw_rect(Rect2(snow.round(), Vector2(3.0, 3.0)), Color(0.95, 0.96, 0.98, 0.75))
	else:
		for mote in range(18):
			var x := fposmod(float(mote) * 43.0 + _clock * (8.0 + float(mote % 3)), size.x)
			var y := size.y * 0.7 + float((mote * 29) % 90)
			draw_rect(Rect2(roundf(x), roundf(y), 2.0, 2.0), Color(0.9, 0.75, 0.52, 0.32))
