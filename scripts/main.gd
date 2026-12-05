extends Node2D

const BG := Color("#171713")
const STONE_DARK := Color("#38332b")
const STONE := Color("#75644b")
const SAND := Color("#b28b58")
const SAND_LIGHT := Color("#d0a66a")
const LAUREL := Color("#9b7840")
const TEXT := Color("#ead9b7")

var _viewport_size := Vector2(1600, 900)

func _ready() -> void:
	get_viewport().size_changed.connect(_on_viewport_resized)
	_on_viewport_resized()

func _on_viewport_resized() -> void:
	_viewport_size = get_viewport_rect().size
	queue_redraw()

func _draw() -> void:
	# Deliberately a boot-stage composition, not the final arena renderer.
	# Production fighter art will be ported as native pixel atlases.
	var center := _viewport_size * 0.5
	draw_rect(Rect2(Vector2.ZERO, _viewport_size), BG)
	_draw_header()
	_draw_arena(center)
	_draw_footer()

func _draw_header() -> void:
	draw_string(ThemeDB.fallback_font, Vector2(64, 72), "BLOOD & LAUREL", HORIZONTAL_ALIGNMENT_LEFT, -1, 30, TEXT)
	draw_string(ThemeDB.fallback_font, Vector2(66, 102), "A ROMAN HOUSE. A LIVING LEGACY.", HORIZONTAL_ALIGNMENT_LEFT, -1, 12, LAUREL)

func _draw_arena(center: Vector2) -> void:
	var arena_center := Vector2(center.x, center.y + 20.0)
	var outer := Vector2(minf(_viewport_size.x * 0.38, 570.0), minf(_viewport_size.y * 0.31, 245.0))
	for tier in range(5):
		var inset := float(tier) * 17.0
		var rect := Rect2(arena_center - outer + Vector2(inset, inset * 0.55), (outer - Vector2(inset, inset * 0.55)) * 2.0)
		draw_rect(rect, STONE_DARK if tier % 2 == 0 else STONE, false, 5.0)
	var floor_rect := Rect2(arena_center - Vector2(outer.x * 0.79, outer.y * 0.72), Vector2(outer.x * 1.58, outer.y * 1.44))
	draw_rect(floor_rect, SAND)
	draw_rect(floor_rect, SAND_LIGHT, false, 3.0)
	for i in range(17):
		var x := floor_rect.position.x + 22.0 + float(i) * (floor_rect.size.x - 44.0) / 16.0
		draw_line(Vector2(x, floor_rect.position.y + 8.0), Vector2(x + 7.0, floor_rect.end.y - 8.0), Color("#987448"), 1.0)
	draw_string(ThemeDB.fallback_font, arena_center + Vector2(-112, outer.y + 76), "THE ARENA AWAITS", HORIZONTAL_ALIGNMENT_CENTER, 224, 14, TEXT)

func _draw_footer() -> void:
	var y := _viewport_size.y - 58.0
	draw_line(Vector2(64, y - 18), Vector2(_viewport_size.x - 64, y - 18), Color("#514432"), 1.0)
	draw_string(ThemeDB.fallback_font, Vector2(64, y + 4), "GODOT RUNTIME MIGRATION  •  FOUNDATION BUILD", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, LAUREL)
	draw_string(ThemeDB.fallback_font, Vector2(_viewport_size.x - 64, y + 4), "GAMEPLAY SYSTEMS PORT IN PROGRESS", HORIZONTAL_ALIGNMENT_RIGHT, -1, 11, TEXT)
