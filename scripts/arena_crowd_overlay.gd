extends Control
class_name ArenaCrowdOverlay

const STONE_DARK := Color("#302b29")
const STONE := Color("#625348")
const STONE_LIGHT := Color("#92775a")

var _clock := 0.0
var _ambient_redraw_clock := 0.0
var _reduced_motion := false


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip_contents = true


func set_reduced_motion(value: bool) -> void:
	_reduced_motion = value
	_ambient_redraw_clock = 0.0
	queue_redraw()


func _process(delta: float) -> void:
	if _reduced_motion:
		return
	_clock += delta
	_ambient_redraw_clock += delta
	if _ambient_redraw_clock >= 1.0 / 12.0:
		_ambient_redraw_clock = fmod(_ambient_redraw_clock, 1.0 / 12.0)
		queue_redraw()


func _draw() -> void:
	var w := size.x
	var gallery_height := size.y * 0.64
	# Seat recesses and arcade masonry sit behind spectators so the audience reads at desktop scale.
	_draw_gallery_arches(w, gallery_height)
	for tier in range(6):
		var y := gallery_height * 0.285 + float(tier) * gallery_height * 0.056
		_draw_audience_row(w, y, tier)
	_draw_house_banners(w, gallery_height)
	_draw_torches(w, gallery_height)


func _draw_audience_row(w: float, y: float, tier: int) -> void:
	var crowd_palette := [
		Color("#b98e67"), Color("#d3b58a"), Color("#6b5550"),
		Color("#7e6a54"), Color("#8b8d82"), Color("#a06d54"),
		Color("#4b5150"), Color("#c9c1a9")
	]
	var skin_palette := [Color("#d3b58a"), Color("#b98a5f"), Color("#e0c69c"), Color("#8a5f43")]
	var hair_palette := [Color("#3a2d24"), Color("#5a4632"), Color("#7a6a55"), Color("#2e2a26")]
	var count := 76
	for person in range(count):
		var x := roundf(5.0 + float(person) * (w - 10.0) / float(count - 1))
		var seed := (person * 19 + tier * 31) % crowd_palette.size()
		var rhythm := _clock * (1.15 + float(person % 5) * 0.09) + float(person * 17 + tier * 29) * 0.13
		var bob := 0.0 if _reduced_motion else roundf(maxf(0.0, sin(rhythm)) * 1.0)
		var sway := 0.0 if _reduced_motion or person % 3 != 0 else roundf(sin(_clock * 0.47 + float(person * 17 + tier * 29) * 0.13) * 1.0)
		x = roundf(x + sway)
		var body_y := roundf(y + 8.0 + float((person * 5) % 5) + bob)
		var body_height := 3.0 + float((person + tier) % 3)
		draw_rect(Rect2(x, body_y, 4.0, body_height + 1.0), crowd_palette[seed])
		# Whole-pixel heads and occasional hair caps keep spectators individually legible.
		if person % 3 != 2:
			var skin: Color = skin_palette[(person + tier) % skin_palette.size()]
			draw_rect(Rect2(x + 1.0, body_y - 3.0, 3.0, 3.0), skin)
			if person % 5 == 0:
				draw_rect(Rect2(x + 1.0, body_y - 4.0, 3.0, 1.0), hair_palette[(person + tier) % hair_palette.size()])
		var cheering := not _reduced_motion and person % 7 == tier % 7 and sin(_clock * 0.72 + float(person * 11 + tier * 7)) > 0.88
		var wave := sin(_clock * 0.45 - float(person) * 0.18 + float(tier) * 0.7)
		var waving := not _reduced_motion and person % 9 == 4 and wave > 0.72
		if cheering:
			draw_rect(Rect2(x + 3.0, body_y - 4.0, 1.0, 4.0), crowd_palette[seed].lightened(0.18))
			draw_rect(Rect2(x + 3.0, body_y - 5.0, 2.0, 1.0), skin_palette[(person + tier) % skin_palette.size()])
		elif waving:
			draw_rect(Rect2(x - 1.0, body_y - 3.0, 1.0, 3.0), crowd_palette[seed].darkened(0.08))


func _draw_gallery_arches(w: float, h: float) -> void:
	# The upper arcade overlays the moving spectators just as it did in the baked scene.
	for row in range(2):
		var base_y := h * 0.31 + float(row) * h * 0.11
		for arch in range(11):
			var cx := w * 0.045 + float(arch) * w * 0.091
			var radius := h * 0.043
			draw_rect(Rect2(cx - radius + 4.0, base_y + 8.0, radius * 2.0 - 8.0, h * 0.066), Color("#302925"))
			draw_rect(Rect2(cx - radius + 7.0, base_y + 11.0, radius * 2.0 - 14.0, h * 0.052), Color("#211f1e"))
			draw_arc(Vector2(cx, base_y), radius, PI, TAU, 14, STONE_LIGHT, 3.0, false)
			draw_arc(Vector2(cx, base_y + 2.0), radius - 5.0, PI, TAU, 12, Color("#b08f68"), 1.0, false)
			draw_rect(Rect2(cx - radius, base_y, 3.0, h * 0.095), STONE_DARK)
			draw_rect(Rect2(cx + radius - 3.0, base_y, 3.0, h * 0.095), STONE_DARK)
			draw_rect(Rect2(cx - radius + 1.0, base_y + h * 0.078, radius * 2.0 - 2.0, 2.0), STONE_LIGHT)
	for row in range(3):
		var y := h * (0.46 + float(row) * 0.055)
		draw_rect(Rect2(0, y, w, 4), STONE_LIGHT)
		draw_rect(Rect2(0, y + 4, w, 2), STONE_DARK)


func _draw_house_banners(w: float, h: float) -> void:
	_draw_banner(w * 0.10, h * 0.49, Color("#7a3437"), false)
	_draw_banner(w * 0.90, h * 0.49, Color("#5b6443"), true)
	_draw_banner(w * 0.50, h * 0.48, Color("#987548"), false)


func _draw_banner(x: float, y: float, color: Color, mirrored: bool) -> void:
	var direction := -1.0 if mirrored else 1.0
	draw_rect(Rect2(x - 1.0, y, 2.0, 26.0), Color("#2c2722"))
	draw_colored_polygon(PackedVector2Array([
		Vector2(x, y + 2.0),
		Vector2(x + direction * 18.0, y + 2.0),
		Vector2(x + direction * 15.0, y + 22.0),
		Vector2(x + direction * 9.0, y + 18.0),
		Vector2(x, y + 22.0)
	]), color)


func _draw_torches(w: float, h: float) -> void:
	# P281: four larger torches with layered warm glow so the stands read lit
	# at arena distance; flame flicker keeps the existing 12 fps crowd redraw.
	for torch_index in range(4):
		var x: float = w * [0.08, 0.36, 0.64, 0.92][torch_index]
		var torch_y := h * 0.61
		var phase := float(torch_index) * 1.7
		var flame_height := 10.0 + sin(_clock * 9.0 + phase) * 3.0
		draw_circle(Vector2(x, torch_y - flame_height * 0.4), 34.0, Color(1.0, 0.58, 0.22, 0.07))
		draw_circle(Vector2(x, torch_y - flame_height * 0.4), 19.0, Color(1.0, 0.62, 0.24, 0.13))
		draw_rect(Rect2(x - 3.0, torch_y, 6.0, 22.0), Color("#42332a"))
		draw_rect(Rect2(x - 5.0, torch_y - 2.0, 10.0, 3.0), Color("#5a4433"))
		draw_colored_polygon(PackedVector2Array([
			Vector2(x, torch_y - flame_height),
			Vector2(x + 5.0, torch_y), Vector2(x - 5.0, torch_y)
		]), Color("#efb05c"))
		draw_colored_polygon(PackedVector2Array([
			Vector2(x, torch_y - flame_height * 0.55),
			Vector2(x + 2.5, torch_y), Vector2(x - 2.5, torch_y)
		]), Color("#ffd98a"))
