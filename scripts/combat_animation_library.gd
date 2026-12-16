extends RefCounted
class_name CombatAnimationLibrary

const DATA_PATH := "res://data/stage2_animations.json"
static var _data: Dictionary = {}


static func _ensure_loaded() -> void:
	if not _data.is_empty():
		return
	if not FileAccess.file_exists(DATA_PATH):
		return
	var file := FileAccess.open(DATA_PATH, FileAccess.READ)
	if file == null:
		return
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if parsed is Dictionary:
		_data = parsed


static func school_profile(school: String) -> Dictionary:
	_ensure_loaded()
	var schools: Dictionary = _data.get("schools", {})
	var value: Variant = schools.get(school.to_lower(), {})
	return value.duplicate(true) if value is Dictionary else {}


static func action_profile(school: String, action: String) -> Dictionary:
	var profile := school_profile(school)
	var actions: Dictionary = profile.get("actions", {})
	var value: Variant = actions.get(action.to_lower(), {})
	return value.duplicate(true) if value is Dictionary else {}


static func frame_durations_ms(school: String, action: String) -> Array:
	return action_profile(school, action).get("durations_ms", [])


static func total_duration_ms(school: String, action: String) -> int:
	var total := 0
	for duration in frame_durations_ms(school, action):
		total += int(duration)
	return total


static func contact_time_ms(school: String, action: String) -> int:
	return int(action_profile(school, action).get("contact_time_ms", 0))


static func frame_index(school: String, action: String, elapsed_ms: float) -> int:
	var durations := frame_durations_ms(school, action)
	if durations.is_empty():
		return 0
	var remaining := maxf(0.0, elapsed_ms)
	for index in range(durations.size()):
		var duration := maxf(1.0, float(durations[index]))
		if remaining < duration:
			return index
		remaining -= duration
	return durations.size() - 1


static func root_dx_px(school: String, action: String, frame_index_value: int) -> float:
	var offsets: Array = action_profile(school, action).get("root_dx_px", [])
	if frame_index_value < 0 or frame_index_value >= offsets.size():
		return 0.0
	return float(offsets[frame_index_value])


static func contact_geometry(school: String, action: String) -> Dictionary:
	var contact: Variant = action_profile(school, action).get("contact", {})
	return contact.duplicate(true) if contact is Dictionary else {}


static func simulation_units_per_pixel() -> float:
	_ensure_loaded()
	return float(_data.get("simulation_units_per_pixel", 2.0))
