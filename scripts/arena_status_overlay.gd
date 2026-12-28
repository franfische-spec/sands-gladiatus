extends Control
class_name ArenaStatusOverlay

const PLATE_COLOR := Color("#171412")
const BAR_EDGE := Color("#0e0d0c")
const HEALTH_BACK := Color("#49332d")
const STAMINA_BACK := Color("#40372a")
const HEALTH_COLOR := Color("#87965f")
const HEALTH_WARNING_COLOR := Color("#c19a5a")
const HEALTH_CRITICAL_COLOR := Color("#a94b3f")
const STAMINA_COLOR := Color("#c5a36d")
const FRIEND_ACCENT := Color("#7b8a5a")
const ENEMY_ACCENT := Color("#8b4140")
const BAR_HEIGHT := 6.0
const PLATE_HEIGHT := 18.0
const PLATE_ROW_STEP := 20.0
const PLATE_CLEARANCE := 2.0

var _entries: Array[Dictionary] = []

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip_contents = false
	set_process(false)

func set_statuses(entries: Array) -> void:
	_entries.clear()
	for entry_value in entries:
		if not (entry_value is Dictionary):
			continue
		var entry: Dictionary = entry_value
		var actor_id := str(entry.get("id", "")).strip_edges()
		if actor_id.is_empty():
			continue
		var center_value: Variant = entry.get("center", Vector2.ZERO)
		var center := Vector2.ZERO
		if typeof(center_value) == TYPE_VECTOR2:
			center = center_value
		if not is_finite(center.x) or not is_finite(center.y):
			continue
		var bar_width := float(entry.get("barWidth", 48.0))
		if not is_finite(bar_width):
			bar_width = 48.0
		bar_width = clampf(bar_width, 36.0, 68.0)
		_entries.append({
			"id": actor_id,
			"center": center,
			"healthRatio": normalized_ratio(float(entry.get("hp", 0.0)), float(entry.get("maxHp", 0.0))),
			"staminaRatio": normalized_ratio(float(entry.get("stamina", 0.0)), float(entry.get("maxStamina", 100.0))),
			"enemy": bool(entry.get("isEnemy", false)),
			"barWidth": bar_width
		})
	queue_redraw()

func clear_statuses() -> void:
	_entries.clear()
	queue_redraw()

func status_snapshot() -> Array[Dictionary]:
	var snapshot: Array[Dictionary] = _entries.duplicate(true)
	return snapshot

static func normalized_ratio(current: float, maximum: float) -> float:
	if not is_finite(current) or not is_finite(maximum) or maximum <= 0.0:
		return 0.0
	return clampf(current / maximum, 0.0, 1.0)

func _draw() -> void:
	var draw_entries := _entries.duplicate()
	draw_entries.sort_custom(func(left: Dictionary, right: Dictionary) -> bool:
		return str(left.get("id", "")) < str(right.get("id", ""))
	)
	var occupied_plates: Array[Rect2] = []
	var connectors: Array[Dictionary] = []
	for entry in draw_entries:
		var anchor: Vector2 = entry.get("center", Vector2.ZERO)
		var center := anchor
		var width := float(entry.get("barWidth", 48.0))
		center = find_clear_status_center(center, width, occupied_plates, draw_entries.size())
		var accent := ENEMY_ACCENT if bool(entry.get("enemy", false)) else FRIEND_ACCENT
		if not is_equal_approx(center.y, anchor.y):
			connectors.append({"from": anchor, "to": center, "color": accent})
		var left := roundf(center.x - width * 0.5)
		var top := roundf(center.y)
		var origin := Vector2(left, top)
		var plate := Rect2(origin - Vector2(2.0, 2.0), Vector2(width + 4.0, PLATE_HEIGHT))
		occupied_plates.append(plate.grow(PLATE_CLEARANCE))
		draw_rect(plate, PLATE_COLOR)
		draw_rect(Rect2(origin + Vector2(-2.0, -2.0), Vector2(3.0, PLATE_HEIGHT)), accent)
		var health_ratio := float(entry.get("healthRatio", 0.0))
		var stamina_ratio := float(entry.get("staminaRatio", 0.0))
		_draw_resource_bar(origin, width, health_ratio, _health_fill(health_ratio), HEALTH_BACK)
		_draw_resource_bar(origin + Vector2(0.0, 8.0), width, stamina_ratio, STAMINA_COLOR, STAMINA_BACK)
	# Draw connectors after every plate: lines drawn inline are painted over by
	# the next plates in a stack, leaving only invisible stubs in the 2px gaps.
	for connector in connectors:
		var connector_color: Color = connector.get("color", Color.WHITE)
		connector_color.a = 0.85
		var from_point: Vector2 = connector.get("from", Vector2.ZERO)
		var to_point: Vector2 = connector.get("to", Vector2.ZERO)
		draw_line(from_point, to_point, connector_color, 1.0, false)

static func find_clear_status_center(center: Vector2, width: float, occupied_plates: Array[Rect2], entry_count: int) -> Vector2:
	var row_offsets: Array[float] = [0.0]
	for row in range(1, entry_count + 1):
		row_offsets.append(-PLATE_ROW_STEP * float(row))
		row_offsets.append(PLATE_ROW_STEP * float(row))
	var tested_rows: Dictionary = {}
	for offset in row_offsets:
		var candidate := Vector2(center.x, roundf(maxf(2.0, center.y + offset)))
		if tested_rows.has(candidate.y):
			continue
		tested_rows[candidate.y] = true
		var left := roundf(candidate.x - width * 0.5)
		var bounds := Rect2(Vector2(left - 2.0, candidate.y - 2.0), Vector2(width + 4.0, PLATE_HEIGHT)).grow(PLATE_CLEARANCE)
		var overlaps_existing := false
		for occupied in occupied_plates:
			if bounds.intersects(occupied):
				overlaps_existing = true
				break
		if not overlaps_existing:
			return candidate
	return Vector2(center.x, roundf(maxf(2.0, center.y - PLATE_ROW_STEP * float(entry_count))))

func _health_fill(ratio: float) -> Color:
	if ratio <= 0.30:
		return HEALTH_CRITICAL_COLOR
	if ratio <= 0.60:
		return HEALTH_WARNING_COLOR
	return HEALTH_COLOR

func _draw_resource_bar(origin: Vector2, width: float, ratio: float, fill: Color, background: Color) -> void:
	var bounds := Rect2(origin, Vector2(width, BAR_HEIGHT))
	draw_rect(bounds, background)
	var inner_width := maxf(0.0, (width - 2.0) * clampf(ratio, 0.0, 1.0))
	if inner_width > 0.0:
		draw_rect(Rect2(origin + Vector2(1.0, 1.0), Vector2(inner_width, BAR_HEIGHT - 2.0)), fill)
	draw_rect(bounds, BAR_EDGE, false, 1.0)
