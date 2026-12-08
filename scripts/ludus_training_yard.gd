extends Node2D
class_name LudusTrainingYard

const LOGICAL_SIZE := Vector2i(480, 78)
const MAX_VISIBLE_FIGHTERS := 50
const BASE_YARD_CAPACITY := 15
const PIXEL_FIGHTER_SCRIPT = preload("res://scripts/pixel_fighter.gd")

const SAND_BASE := Color("#b98d58")
const SAND_SHADOW := Color("#8a6843")
const SAND_LIGHT := Color("#e0c690")
const WOOD_SHADOW := Color("#4a2f1c")
const WOOD_BASE := Color("#6b4528")
const WOOD_LIGHT := Color("#9b7047")
const IRON_SHADOW := Color("#3b3b3a")
const IRON_BASE := Color("#6a645c")
const IRON_LIGHT := Color("#c2c6bc")

class YardFighterActor extends Node2D:
	var fighter_id := ""
	var fighter_name := ""
	var foot_contact_y := 0.0
	var fighter_visual: PixelFighter
	var compact_preview := false

	func configure(fighter: Dictionary, sprite_data: Dictionary, position_x: int, foot_y: int, face_left: bool, pose: String, use_compact_preview: bool = false) -> void:
		fighter_id = str(fighter.get("id", ""))
		fighter_name = str(fighter.get("name", "Gladiator"))
		foot_contact_y = float(foot_y)
		compact_preview = use_compact_preview
		position = Vector2(position_x, foot_y)
		name = "YardFighter_%s" % fighter_id.validate_node_name()
		fighter_visual = PIXEL_FIGHTER_SCRIPT.new() as PixelFighter
		fighter_visual.name = "PixelFighter"
		fighter_visual.configure_yard_preview(fighter, sprite_data, face_left, pose)
		if compact_preview:
			# Downsample the authored 32×40 image itself; keep the node at 1x.
			fighter_visual.compact_yard_preview(Vector2i(16, 20))
			fighter_visual.position = Vector2(-8, -20)
		else:
			fighter_visual.position = Vector2(-16, -40)
		add_child(fighter_visual)
		queue_redraw()

	func _draw() -> void:
		if compact_preview:
			draw_rect(Rect2(-6, 0, 12, 1), Color("#62472e"), true)
			draw_rect(Rect2(-4, 1, 8, 1), Color("#4a3322"), true)
		else:
			draw_rect(Rect2(-10, 0, 20, 1), Color("#62472e"), true)
			draw_rect(Rect2(-7, 1, 14, 1), Color("#4a3322"), true)

	func get_sprite_foot_offset() -> int:
		if not is_instance_valid(fighter_visual) or not is_instance_valid(fighter_visual.sprite) or fighter_visual.sprite.texture == null:
			return -1
		return roundi(fighter_visual.position.y + fighter_visual.sprite.position.y + fighter_visual.sprite.texture.get_height())

	func get_sprite_bounds() -> Rect2:
		if not is_instance_valid(fighter_visual) or not is_instance_valid(fighter_visual.sprite) or fighter_visual.sprite.texture == null:
			return Rect2()
		return Rect2(fighter_visual.position + fighter_visual.sprite.position, fighter_visual.sprite.texture.get_size())

	func get_preview_size() -> Vector2i:
		if not is_instance_valid(fighter_visual) or not is_instance_valid(fighter_visual.sprite) or fighter_visual.sprite.texture == null:
			return Vector2i.ZERO
		return Vector2i(fighter_visual.sprite.texture.get_size())

	func is_compact_preview() -> bool:
		return compact_preview

	func has_contact_shadow() -> bool:
		return true


const STATION_LAYOUT: Array[Dictionary] = [
	{"x": 60, "y": 62, "face_left": false, "pose": "approach", "station": "palus"},
	{"x": 188, "y": 62, "face_left": false, "pose": "guard", "station": "sparring"},
	{"x": 228, "y": 66, "face_left": true, "pose": "guard", "station": "sparring"},
	{"x": 104, "y": 64, "face_left": true, "pose": "approach", "station": "palus"},
	{"x": 354, "y": 62, "face_left": false, "pose": "guard", "station": "weights"},
	{"x": 394, "y": 66, "face_left": true, "pose": "guard", "station": "weights"},
	{"x": 148, "y": 56, "face_left": false, "pose": "approach", "station": "footwork"},
	{"x": 270, "y": 58, "face_left": true, "pose": "guard", "station": "footwork"},
	{"x": 438, "y": 62, "face_left": false, "pose": "idle", "station": "footwork"},
	{"x": 314, "y": 64, "face_left": true, "pose": "retreat", "station": "footwork"},
	{"x": 374, "y": 62, "face_left": false, "pose": "retreat", "station": "footwork"}
]

var _yard_texture: ImageTexture
var _fighter_layer: Node2D
var _fighter_actors: Dictionary = {}
var _visible_fighter_ids: Array[String] = []
var _omitted_fighter_count := 0
var _compact_fighter_count := 0
var _fighter_capacity := BASE_YARD_CAPACITY
var _yard_expansion_level := 0
var _construction_levels: Dictionary = {}
var _hall_monuments: Array = []
var _season := "summer"
var _weather := "clear"
var _clock := 0.0


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	y_sort_enabled = false
	_fighter_layer = Node2D.new()
	_fighter_layer.name = "YSortedFighters"
	_fighter_layer.y_sort_enabled = true
	add_child(_fighter_layer)
	_rebuild_yard_texture()
	queue_redraw()


func configure(
	roster: Array,
	sprite_data: Dictionary,
	season: String = "summer",
	weather: String = "clear",
	yard_expansion_level: int = 0,
	barracks_level: int = 0,
	construction_levels: Dictionary = {},
	hall_monuments: Array = []
) -> void:
	_season = season
	_weather = weather
	_yard_expansion_level = clampi(yard_expansion_level, 0, 7)
	_construction_levels = construction_levels.duplicate(true)
	_hall_monuments = hall_monuments.duplicate(true)
	_fighter_capacity = mini(
		MAX_VISIBLE_FIGHTERS,
		BASE_YARD_CAPACITY + clampi(barracks_level, 0, 3) * 2 + _yard_expansion_level * 5
	)
	_rebuild_yard_texture()
	for child in _fighter_layer.get_children():
		_fighter_layer.remove_child(child)
		child.queue_free()
	_fighter_actors.clear()
	_visible_fighter_ids.clear()
	_omitted_fighter_count = 0
	_compact_fighter_count = 0

	if sprite_data.is_empty():
		queue_redraw()
		return

	var eligible: Array[Dictionary] = []
	for entry in roster:
		if not entry is Dictionary:
			continue
		if bool(entry.get("fallen", false)) or bool(entry.get("freed", false)) or bool(entry.get("executed", false)):
			continue
		eligible.append(entry)

	_omitted_fighter_count = maxi(0, eligible.size() - _fighter_capacity)
	var visible_count := mini(eligible.size(), _fighter_capacity)
	# Large rosters use authored 16×20 nearest-neighbour previews to keep all
	# fifty fighters distinct inside the shallow yard without scaling sprites.
	var compact_previews := visible_count > 26
	for index in range(visible_count):
		var fighter: Dictionary = eligible[index]
		var station: Dictionary = _station_for_roster_index(index, visible_count, compact_previews)
		var injured := int(fighter.get("injured", 0)) > 0 or int(fighter.get("hp", 1)) < int(fighter.get("maxHp", 1))
		var actor_pose := "recover" if injured else str(station.get("pose", "guard"))
		var use_compact_preview := bool(station.get("compact", false))
		var actor := YardFighterActor.new()
		actor.configure(
			fighter,
			sprite_data,
			int(station.get("x", 240)),
			int(station.get("y", 64)),
			bool(station.get("face_left", false)),
			actor_pose,
			use_compact_preview
		)
		_fighter_layer.add_child(actor)
		_fighter_actors[str(fighter.get("id", ""))] = actor
		_visible_fighter_ids.append(str(fighter.get("id", "")))
		if use_compact_preview:
			_compact_fighter_count += 1
	queue_redraw()


func _station_for_roster_index(index: int, visible_count: int = -1, compact_previews: bool = false) -> Dictionary:
	var shown := _fighter_capacity if visible_count < 0 else maxi(0, visible_count)
	var base: Dictionary = STATION_LAYOUT[posmod(index, STATION_LAYOUT.size())]
	if shown <= 15:
		# Preserve the original full-size Step 6 composition for a starter Ludus.
		var starter_columns := 8
		var starter_rows := maxi(1, ceili(float(shown) / float(starter_columns)))
		var starter_row := int(index / starter_columns)
		var starter_column := posmod(index, starter_columns)
		var starter_step_x := 390.0 / float(maxi(1, starter_columns - 1))
		var starter_stagger := starter_step_x * 0.5 if starter_row % 2 == 1 else 0.0
		var starter_x := clampi(roundi(45.0 + float(starter_column) * starter_step_x + starter_stagger), 16, 464)
		var starter_row_spacing := 36.0 / float(maxi(1, starter_rows - 1))
		var starter_foot_y := 40 + roundi(float(starter_row) * starter_row_spacing)
		return {
			"x": starter_x,
			"y": starter_foot_y,
			"face_left": bool(base.get("face_left", false)) if starter_row % 2 == 0 else starter_column % 2 == 0,
			"pose": str(base.get("pose", "guard")),
			"compact": false
		}

	var columns := 13
	var rows := maxi(1, ceili(float(shown) / float(columns)))
	var row := int(index / columns)
	var column := posmod(index, columns)
	var position_x := 24 + column * 36
	var foot_y := 40 + row * 36
	if compact_previews:
		foot_y = 20 + roundi(float(row) * 57.0 / float(maxi(1, rows - 1)))
	return {
		"x": position_x,
		"y": foot_y,
		"face_left": bool(base.get("face_left", false)) if row % 2 == 0 else column % 2 == 0,
		"pose": str(base.get("pose", "guard")),
		"compact": compact_previews
	}


func get_fighter_capacity() -> int:
	return _fighter_capacity


func get_yard_expansion_level() -> int:
	return _yard_expansion_level


func get_construction_levels() -> Dictionary:
	return _construction_levels.duplicate(true)


func get_hall_monument_ids() -> Array[String]:
	var ids: Array[String] = []
	for monument in _hall_monuments:
		ids.append(str(monument.get("fighterId", "")))
	return ids


func set_environment(season: String, weather: String) -> void:
	_season = season
	_weather = weather
	_rebuild_yard_texture()
	queue_redraw()


func get_fighter_count() -> int:
	return _fighter_actors.size()


func get_omitted_fighter_count() -> int:
	return _omitted_fighter_count


func get_compact_fighter_count() -> int:
	return _compact_fighter_count


func get_fighter_actor(fighter_id: String) -> YardFighterActor:
	return _fighter_actors.get(fighter_id) as YardFighterActor


func get_visible_fighter_ids() -> Array[String]:
	return _visible_fighter_ids.duplicate()


func get_y_sorted_fighter_ids() -> Array[String]:
	var actors: Array[YardFighterActor] = []
	for value in _fighter_actors.values():
		if value is YardFighterActor:
			actors.append(value)
	actors.sort_custom(func(a: YardFighterActor, b: YardFighterActor) -> bool:
		if is_equal_approx(a.position.y, b.position.y):
			return a.fighter_id < b.fighter_id
		return a.position.y < b.position.y
	)
	var sorted_ids: Array[String] = []
	for actor in actors:
		sorted_ids.append(actor.fighter_id)
	return sorted_ids


func get_y_sort_layer() -> Node2D:
	return _fighter_layer


func get_yard_texture() -> ImageTexture:
	return _yard_texture


func _process(delta: float) -> void:
	_clock += delta
	if _weather not in ["rain", "snow"]:
		queue_redraw()


func _rebuild_yard_texture() -> void:
	var image := Image.create(LOGICAL_SIZE.x, LOGICAL_SIZE.y, false, Image.FORMAT_RGBA8)
	image.fill(SAND_BASE)
	var sand := SAND_BASE
	var sand_shadow := SAND_SHADOW
	var sand_light := SAND_LIGHT
	var wood := WOOD_BASE
	var iron := IRON_BASE
	if _season == "spring":
		sand = Color("#bd9562")
		sand_light = Color("#e2c99d")
		wood = Color("#735032")
	elif _season == "autumn":
		sand = Color("#aa7d4e")
		sand_shadow = Color("#765638")
		wood = Color("#70452d")
	elif _season == "winter":
		sand = Color("#a69b89")
		sand_shadow = Color("#716b63")
		sand_light = Color("#d3cbbd")
		wood = Color("#665443")
	if _weather == "rain":
		sand = sand.darkened(0.24)
		sand_light = sand.lightened(0.10)
		sand_shadow = sand_shadow.darkened(0.12)

	_yard_rect(image, 0, 0, 480, 78, sand)
	# Limestone threshold from the arcade, with a dark underside and a worn edge.
	_yard_rect(image, 0, 0, 480, 3, Color("#d2bb8e"))
	_yard_rect(image, 0, 1, 480, 1, Color("#efe0ba"))
	_yard_rect(image, 0, 3, 480, 2, Color("#8d7654"))
	_yard_rect(image, 0, 5, 480, 2, Color("#55452f"))
	_yard_rect(image, 0, 7, 480, 1, Color("#40352b"))

	# Fine wear and compact footprints, deterministic across captures and reloads.
	for grain in range(340):
		var seed_value := grain * 73 + 29
		var grain_x := posmod(seed_value * 97 + 43, 480)
		var grain_y := 10 + posmod(seed_value * 37, 66)
		var grain_color := sand_shadow if grain % 3 == 0 else sand_light.darkened(0.10)
		if _weather == "rain":
			grain_color = sand_shadow if grain % 3 == 0 else Color("#9a8b78")
		elif _season == "winter":
			grain_color = Color("#c4bcac") if grain % 3 == 0 else Color("#8d887d")
		_yard_rect(image, grain_x, grain_y, 1 + int(grain % 7 == 0), 1, grain_color)
	# Scuffs and compressed sand near the practice posts.
	for scuff in range(36):
		var scuff_x := 36 + posmod(scuff * 11, 86)
		var scuff_y := 52 + posmod(scuff * 7, 15)
		_yard_rect(image, scuff_x, scuff_y, 2 + posmod(scuff, 3), 1, sand_shadow)

	_draw_palus_posts(image, wood, sand_shadow)
	_draw_sparring_ring(image, sand_shadow, sand_light)
	_draw_weights_station(image, iron)
	_draw_water_trough(image)
	_draw_practice_weapon_rack(image, wood)
	_draw_commissioned_facilities(image, sand_shadow, sand_light, wood, iron)
	_draw_yard_extensions(image, sand_shadow, sand_light, wood)
	_yard_texture = ImageTexture.create_from_image(image)


func _draw_commissioned_facilities(image: Image, sand_shadow: Color, sand_light: Color, wood: Color, iron: Color) -> void:
	var palus_count := clampi(int(_construction_levels.get("palusLine", 0)), 0, 3)
	for index in range(palus_count):
		var post_x := 126 + index * 24
		_yard_rect(image, post_x - 5, 60, 18, 2, sand_shadow)
		_yard_rect(image, post_x, 25, 6, 34, WOOD_SHADOW)
		_yard_rect(image, post_x + 1, 25, 3, 32, wood)
		_yard_rect(image, post_x + 4, 26, 1, 30, WOOD_LIGHT)
		_yard_rect(image, post_x - 4, 35, 14, 4, WOOD_SHADOW)
		_yard_rect(image, post_x - 3, 35, 12, 2, wood)
		_yard_rect(image, post_x - 1, 29, 9, 2, Color("#b88a4c"))

	var log_count := clampi(int(_construction_levels.get("logCarry", 0)), 0, 2)
	for index in range(log_count):
		var log_x := 174 + index * 23
		_yard_rect(image, log_x, 52, 21, 9, WOOD_SHADOW)
		_yard_rect(image, log_x + 1, 50, 19, 7, wood)
		_yard_rect(image, log_x + 3, 49, 15, 2, WOOD_LIGHT)
		_yard_rect(image, log_x + 2, 54, 2, 3, Color("#b88a4c"))
		_yard_rect(image, log_x + 17, 54, 2, 3, Color("#b88a4c"))

	if int(_construction_levels.get("footworkLanes", 0)) > 0:
		for lane_x in [244, 257, 270, 283, 296]:
			_yard_rect(image, lane_x, 17, 2, 49, sand_light)
		for hurdle_x in [250, 276, 289]:
			_yard_rect(image, hurdle_x, 43, 9, 3, WOOD_SHADOW)
			_yard_rect(image, hurdle_x + 1, 41, 7, 2, wood)

	if int(_construction_levels.get("shieldWall", 0)) > 0:
		_yard_rect(image, 326, 20, 88, 5, WOOD_SHADOW)
		_yard_rect(image, 329, 25, 4, 39, WOOD_SHADOW)
		_yard_rect(image, 407, 25, 4, 39, WOOD_SHADOW)
		for shield_x in [337, 355, 373, 391]:
			_yard_rect(image, shield_x, 30, 13, 20, WOOD_SHADOW)
			_yard_rect(image, shield_x + 2, 31, 9, 17, Color("#87936a"))
			_yard_rect(image, shield_x + 4, 32, 5, 15, Color("#b88a4c"))
			_yard_rect(image, shield_x + 6, 34, 1, 11, Color("#e6c56f"))

	if int(_construction_levels.get("sanctuary", 0)) > 0:
		_yard_rect(image, 7, 43, 42, 22, WOOD_SHADOW)
		_yard_rect(image, 9, 16, 38, 29, Color("#6d5a45"))
		_yard_rect(image, 7, 13, 42, 5, Color("#8d7654"))
		_yard_rect(image, 10, 9, 36, 4, Color("#4a1c1f"))
		_yard_rect(image, 14, 6, 28, 3, Color("#8e2f30"))
		_yard_rect(image, 19, 22, 18, 19, Color("#40352b"))
		_yard_rect(image, 22, 25, 12, 14, Color("#d2bb8e"))
		_yard_rect(image, 26, 27, 4, 9, Color("#b88a4c"))
		_yard_rect(image, 27, 24, 2, 3, Color("#e6c56f"))

	if int(_construction_levels.get("hallOfChampions", 0)) > 0:
		_yard_rect(image, 427, 51, 48, 10, Color("#40352b"))
		_yard_rect(image, 430, 15, 42, 36, Color("#6d5a45"))
		_yard_rect(image, 426, 12, 48, 4, Color("#d2bb8e"))
		_yard_rect(image, 430, 17, 42, 2, Color("#927a5a"))
		var bust_positions := [434, 447, 460]
		for index in range(bust_positions.size()):
			var bust_x: int = bust_positions[index]
			_yard_rect(image, bust_x - 1, 42, 9, 4, Color("#40352b"))
			_yard_rect(image, bust_x, 39, 7, 2, Color("#b88a4c"))
			if index < _hall_monuments.size():
				var monument: Dictionary = _hall_monuments[index]
				var fate := str(monument.get("fate", "living"))
				var kind := str(monument.get("kind", "bust"))
				var stone := Color("#9b7650") if fate == "fallen" else Color("#b9a37d")
				var highlight := Color("#c28b61") if fate == "fallen" else Color("#d2bb8e")
				if kind == "plaque":
					_yard_rect(image, bust_x - 1, 26, 9, 11, stone)
					_yard_rect(image, bust_x, 27, 7, 2, highlight)
					_yard_rect(image, bust_x + 1, 31, 5, 1, Color("#40352b"))
					_yard_rect(image, bust_x + 1, 34, 5, 1, Color("#40352b"))
				elif kind == "statue":
					_yard_rect(image, bust_x, 18, 7, 21, Color("#40352b"))
					_yard_rect(image, bust_x + 1, 18, 5, 20, stone)
					_yard_rect(image, bust_x + 2, 15, 3, 4, highlight)
					_yard_rect(image, bust_x + 1, 22, 5, 2, highlight)
				else:
					_yard_rect(image, bust_x, 25, 7, 7, stone)
					_yard_rect(image, bust_x + 1, 22, 5, 4, highlight)
					_yard_rect(image, bust_x + 1, 32, 5, 7, iron)
			else:
				_yard_rect(image, bust_x + 1, 26, 5, 9, Color("#40352b"))
				_yard_rect(image, bust_x + 2, 27, 3, 7, Color("#6d5a45"))


func _draw_yard_extensions(image: Image, shadow: Color, highlight: Color, wood: Color) -> void:
	for level in range(_yard_expansion_level):
		var boundary_y := 9 + level * 2
		_yard_rect(image, 2, boundary_y, 476, 1, shadow)
		_yard_rect(image, 2, boundary_y + 1, 476, 1, highlight.darkened(0.18))
		_yard_rect(image, 4 + level * 3, 4, 3, 4, WOOD_SHADOW)
		_yard_rect(image, 5 + level * 3, 4, 1, 3, wood)
		_yard_rect(image, 472 - level * 3, 4, 3, 4, WOOD_SHADOW)
		_yard_rect(image, 473 - level * 3, 4, 1, 3, wood)


func _draw_palus_posts(image: Image, wood: Color, sand_shadow: Color) -> void:
	for post_x in [52, 88]:
		# Ground shadow, three-tone post, leather striking crossbar and bronze collars.
		_yard_rect(image, post_x - 5, 60, 18, 2, sand_shadow)
		_yard_rect(image, post_x, 18, 6, 40, WOOD_SHADOW)
		_yard_rect(image, post_x + 1, 18, 3, 38, wood)
		_yard_rect(image, post_x + 4, 19, 1, 36, WOOD_LIGHT)
		_yard_rect(image, post_x - 5, 28, 17, 4, WOOD_SHADOW)
		_yard_rect(image, post_x - 4, 28, 14, 2, wood)
		_yard_rect(image, post_x - 1, 23, 9, 2, Color("#b88a4c"))
		_yard_rect(image, post_x - 1, 43, 9, 2, Color("#b88a4c"))
		_yard_rect(image, post_x + 1, 29, 2, 1, WOOD_LIGHT)
	# Chips beneath the posts give the sand a direct training history.
	for chip in range(22):
		var chip_x := 38 + posmod(chip * 17, 75)
		var chip_y := 59 + posmod(chip * 7, 11)
		_yard_rect(image, chip_x, chip_y, 1 + int(chip % 4 == 0), 1, wood.darkened(0.16))


func _draw_sparring_ring(image: Image, shadow: Color, highlight: Color) -> void:
	# A stepped ellipse, not a vector primitive: the ring stays on whole pixels.
	for pixel_x in range(148, 332):
		var normalized_x := absf(float(pixel_x - 240)) / 88.0
		var curve := sqrt(maxf(0.0, 1.0 - normalized_x * normalized_x))
		var top_y := 47 - roundi(curve * 22.0)
		var bottom_y := 47 + roundi(curve * 22.0)
		_yard_rect(image, pixel_x, top_y, 1, 1, shadow)
		_yard_rect(image, pixel_x, bottom_y, 1, 1, shadow)
		if pixel_x % 5 == 0:
			_yard_rect(image, pixel_x, top_y + 1, 1, 1, highlight.darkened(0.12))
			_yard_rect(image, pixel_x, bottom_y - 1, 1, 1, highlight.darkened(0.12))
	for pixel_y in range(25, 70):
		var normalized_y := absf(float(pixel_y - 47)) / 22.0
		var vertical_curve := sqrt(maxf(0.0, 1.0 - normalized_y * normalized_y))
		var left_x := 240 - roundi(vertical_curve * 88.0)
		var right_x := 240 + roundi(vertical_curve * 88.0)
		_yard_rect(image, left_x, pixel_y, 1, 1, shadow)
		_yard_rect(image, right_x, pixel_y, 1, 1, shadow)


func _draw_weights_station(image: Image, iron: Color) -> void:
	# Iron bell weights and a wooden lifting bar, with upper-left highlights.
	_yard_rect(image, 345, 59, 70, 2, SAND_SHADOW)
	_yard_rect(image, 356, 47, 44, 2, WOOD_SHADOW)
	_yard_rect(image, 360, 45, 36, 2, WOOD_BASE)
	for plate_x in [354, 360, 394, 400]:
		_yard_rect(image, plate_x, 35, 4, 22, IRON_SHADOW)
		_yard_rect(image, plate_x + 1, 36, 2, 18, iron)
		_yard_rect(image, plate_x + 1, 36, 1, 5, IRON_LIGHT)
		_yard_rect(image, plate_x, 42, 4, 2, Color("#3b3b3a"))
		_yard_rect(image, plate_x + 1, 54, 2, 3, Color("#3b3b3a"))
		_yard_rect(image, plate_x + 1, 58, 2, 1, Color("#c2c6bc"))


func _draw_water_trough(image: Image) -> void:
	_yard_rect(image, 8, 48, 24, 17, Color("#594332"))
	_yard_rect(image, 10, 46, 20, 4, Color("#b49a72"))
	_yard_rect(image, 11, 50, 18, 10, Color("#466a6b"))
	_yard_rect(image, 13, 51, 14, 1, Color("#8cb1a3"))
	_yard_rect(image, 14, 56, 11, 1, Color("#385757"))
	_yard_rect(image, 10, 60, 3, 5, WOOD_SHADOW)
	_yard_rect(image, 25, 60, 3, 5, WOOD_SHADOW)


func _draw_practice_weapon_rack(image: Image, wood: Color) -> void:
	_yard_rect(image, 424, 45, 42, 3, WOOD_SHADOW)
	_yard_rect(image, 426, 46, 38, 1, wood)
	_yard_rect(image, 427, 48, 2, 16, WOOD_SHADOW)
	_yard_rect(image, 460, 48, 2, 16, WOOD_SHADOW)
	for weapon in range(4):
		var weapon_x := 431 + weapon * 7
		_yard_rect(image, weapon_x, 20, 1, 28, IRON_SHADOW)
		_yard_rect(image, weapon_x - 1, 22, 3, 2, IRON_BASE)
		_yard_rect(image, weapon_x - 1, 19, 3, 2, IRON_LIGHT)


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
	draw_texture_rect(_yard_texture, Rect2(Vector2.ZERO, Vector2(LOGICAL_SIZE)), false)
	if _weather not in ["rain", "snow"]:
		for mote in range(12):
			var x := posmod(int(float(mote) * 43.0 + _clock * (8.0 + float(mote % 3))), LOGICAL_SIZE.x)
			var y := 12 + posmod(mote * 13 + int(_clock * 3.0), 55)
			draw_rect(Rect2i(x, y, 1, 1), Color("#e0c690"), true)

