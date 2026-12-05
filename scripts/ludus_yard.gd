extends Control
class_name LudusYard

const SPRITE_VIEW_SCRIPT = preload("res://scripts/fighter_sprite_view.gd")
const STONE := Color("#655744")
const STONE_DARK := Color("#332e28")
const STONE_LIGHT := Color("#a18a67")
const WOOD := Color("#65442f")
const SAND := Color("#9e7950")
const HERB := Color("#5b7047")

var _views: Array[FighterSpriteView] = []
var _labels: Array[Label] = []
var _clock := 0.0
var _season := "summer"
var _weather := "clear"

func _ready() -> void:
	custom_minimum_size = Vector2(680, 266)
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_layout_fighters()

func populate(roster: Array, sprite_data: Dictionary, season: String = "summer", weather: String = "clear") -> void:
	_season = season
	_weather = weather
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

func _draw() -> void:
	var w := size.x
	var h := size.y
	var wall := Color("#55483a")
	var wall_shadow := Color("#382f28")
	var warm_light := Color("#b89b70")
	if _season == "winter":
		wall = Color("#4a4a47")
		wall_shadow = Color("#30383a")
		warm_light = Color("#a4a39b")
	elif _season == "spring":
		wall = Color("#625441")
		wall_shadow = Color("#353329")
		draw_rect(Rect2(0, h * 0.43, w, h * 0.24), Color("#536044"))
	draw_rect(Rect2(Vector2.ZERO, size), Color("#1b1a17"))
	# Rear courtyard wall, raised roofline and the covered colonnade.
	draw_rect(Rect2(0, h * 0.13, w, h * 0.56), wall)
	draw_rect(Rect2(0, h * 0.13, w, 5), warm_light)
	draw_rect(Rect2(0, h * 0.18, w, 3), wall_shadow)
	for arch in range(7):
		var x := w * 0.035 + float(arch) * w * 0.155
		var arch_width := w * 0.105
		var arch_height := h * 0.30
		var arch_top := h * 0.28
		draw_rect(Rect2(x, arch_top, arch_width, arch_height), wall_shadow)
		draw_arc(Vector2(x + arch_width * 0.5, arch_top + 2.0), arch_width * 0.5, PI, TAU, 16, warm_light, 3.0, false)
		draw_rect(Rect2(x + 5, arch_top + 18, arch_width - 10, arch_height - 18), Color("#292823"))
		draw_rect(Rect2(x - 3, arch_top + arch_height, arch_width + 6, 5), STONE_LIGHT)
		for column_x in [x - 4.0, x + arch_width - 1.0]:
			draw_rect(Rect2(column_x, arch_top + 5, 5, arch_height), STONE)
			draw_rect(Rect2(column_x - 2, arch_top + 5, 9, 4), STONE_LIGHT)
	# Stone floor with alternating slabs and a worn training strip.
	draw_rect(Rect2(0, h * 0.68, w, h * 0.32), SAND)
	draw_rect(Rect2(0, h * 0.68, w, 3), warm_light)
	for row in range(5):
		var y := h * 0.71 + float(row) * h * 0.055
		draw_line(Vector2(0, y), Vector2(w, y), Color("#7e6143"), 1.0)
		for tile in range(11):
			var x := float(tile) * w / 11.0 + float((row % 2) * 12)
			draw_line(Vector2(x, y + 1), Vector2(x, y + h * 0.055), Color("#8f6e4a"), 1.0)
	# Wooden palus dummy, rack of practice weapons and a stone well.
	var dummy_x := w * 0.84
	var dummy_y := h * 0.64
	draw_rect(Rect2(dummy_x - 3, dummy_y - 52, 6, 58), WOOD.darkened(0.2))
	draw_rect(Rect2(dummy_x - 17, dummy_y - 43, 34, 7), WOOD)
	draw_rect(Rect2(dummy_x - 11, dummy_y - 53, 22, 10), Color("#9c7149"))
	draw_rect(Rect2(dummy_x - 11, dummy_y - 31, 22, 10), WOOD.lightened(0.12))
	var rack_x := w * 0.12
	var rack_y := h * 0.60
	draw_rect(Rect2(rack_x - 24, rack_y, 48, 5), WOOD)
	draw_rect(Rect2(rack_x - 20, rack_y + 5, 3, 19), WOOD.darkened(0.2))
	draw_rect(Rect2(rack_x + 17, rack_y + 5, 3, 19), WOOD.darkened(0.2))
	for weapon in range(4):
		var wx := rack_x - 17.0 + float(weapon) * 11.0
		draw_line(Vector2(wx, rack_y - 22), Vector2(wx + 2.0, rack_y + 1), Color("#aeb2a3"), 2.0)
		draw_line(Vector2(wx - 3.0, rack_y - 5), Vector2(wx + 6.0, rack_y - 5), Color("#c0a46c"), 2.0)
	# Olive planters on the edge of the yard; foliage changes with the season.
	for side in [0.0, 1.0]:
		var tree_x := w * (0.035 if side == 0.0 else 0.965)
		var tree_y := h * 0.61
		draw_rect(Rect2(tree_x - 3, tree_y - 18, 6, 28), WOOD)
		var leaves := HERB
		if _season == "autumn":
			leaves = Color("#8a633d")
		elif _season == "winter":
			leaves = Color("#5f6353")
		draw_circle(Vector2(tree_x, tree_y - 25), 15, leaves)
		draw_circle(Vector2(tree_x - 8, tree_y - 18), 9, leaves.lightened(0.08))
		draw_circle(Vector2(tree_x + 8, tree_y - 17), 9, leaves.darkened(0.1))
		draw_rect(Rect2(tree_x - 14, tree_y + 7, 28, 6), Color("#594332"))
	# Dust motes catch the light, with less movement during bad weather.
	if _weather not in ["rain", "snow"]:
		for mote in range(18):
			var x := fposmod(float(mote) * 43.0 + _clock * (8.0 + float(mote % 3)), w)
			var y := h * 0.42 + float((mote * 29) % 90)
			draw_rect(Rect2(roundf(x), roundf(y), 1.0, 1.0), Color(0.9, 0.75, 0.52, 0.28))
	# Header plaque.
	draw_rect(Rect2(w * 0.34, 7, w * 0.32, 24), Color("#28231e"))
	draw_rect(Rect2(w * 0.34, 7, w * 0.32, 1), Color("#9b8059"))
	draw_string(ThemeDB.fallback_font, Vector2(w * 0.5, 24), "PALAE S T R A  ·  TRAINING COURTYARD", HORIZONTAL_ALIGNMENT_CENTER, w * 0.30, 10, Color("#e4d2b0"))
