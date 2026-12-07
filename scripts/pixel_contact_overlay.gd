extends Node2D
class_name PixelContactOverlay

var contact_profile: Dictionary = {}
var contact_time := 0.0
var contact_duration := 0.16
var facing_left := false

func set_contact(profile: Dictionary, duration: float, mirror: bool) -> void:
	contact_profile = profile.duplicate(true)
	contact_duration = maxf(0.01, duration)
	contact_time = contact_duration
	facing_left = mirror
	queue_redraw()

func update_contact_time(time_left: float) -> void:
	contact_time = maxf(0.0, time_left)
	if contact_time <= 0.0:
		clear_contact()
	else:
		queue_redraw()

func set_mirrored(mirror: bool) -> void:
	facing_left = mirror
	queue_redraw()

func clear_contact() -> void:
	contact_profile.clear()
	contact_time = 0.0
	queue_redraw()

func _contact_point(anchor: Vector2, offset: Vector2) -> Vector2:
	var point := anchor + offset
	if facing_left:
		point.x = 32.0 - point.x
	return point.round()

func _draw() -> void:
	if contact_time <= 0.0 or contact_profile.is_empty():
		return
	var anchor := Vector2(contact_profile.get("anchor", Vector2.ZERO))
	var fade := clampf(contact_time / contact_duration, 0.0, 1.0)
	var kind := str(contact_profile.get("kind", ""))
	var edge_color: Color = contact_profile.get("edgeColor", Color("#55432f"))
	var light_color: Color = contact_profile.get("lightColor", Color("#ddbd80"))
	edge_color.a *= fade * 0.82
	light_color.a *= fade
	for segment_value in contact_profile.get("segments", []):
		var segment: Array = segment_value
		if segment.size() < 2:
			continue
		var start_point := _contact_point(anchor, Vector2(segment[0]))
		var end_point := _contact_point(anchor, Vector2(segment[1]))
		draw_line(start_point, end_point, edge_color, 2.0, false)
		draw_line(start_point, end_point, light_color, 1.0, false)
	var flash_point := _contact_point(anchor, Vector2.ZERO)
	draw_rect(Rect2(flash_point, Vector2.ONE), light_color, true)
	if kind == "net_control":
		var barb_left := _contact_point(anchor, Vector2(4.0, 3.0))
		var barb_right := _contact_point(anchor, Vector2(6.0, 1.0))
		draw_line(barb_left, barb_right, light_color, 1.0, false)
	elif kind == "shield_check":
		var spark_start := _contact_point(anchor, Vector2(4.0, -1.0))
		var spark_end := _contact_point(anchor, Vector2(7.0, -3.0))
		var spark_lower := _contact_point(anchor, Vector2(5.0, 2.0))
		draw_line(spark_start, spark_end, edge_color, 2.0, false)
		draw_line(spark_start, spark_end, light_color, 1.0, false)
		draw_line(spark_lower, _contact_point(anchor, Vector2(8.0, 3.0)), light_color, 1.0, false)
