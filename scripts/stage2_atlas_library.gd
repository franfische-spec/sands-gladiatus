extends RefCounted
class_name Stage2AtlasLibrary

const MANIFEST_PATH := "res://data/stage2_atlases.json"

static var _manifest: Dictionary = {}
static var _textures: Dictionary = {}


static func _ensure_loaded() -> void:
	if not _manifest.is_empty():
		return
	if not FileAccess.file_exists(MANIFEST_PATH):
		return
	var file := FileAccess.open(MANIFEST_PATH, FileAccess.READ)
	if file == null:
		return
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if parsed is Dictionary:
		_manifest = parsed


static func track_profile(school: String, track: String) -> Dictionary:
	_ensure_loaded()
	var schools: Dictionary = _manifest.get("schools", {})
	var school_value: Variant = schools.get(school.to_lower(), {})
	if not (school_value is Dictionary):
		return {}
	var tracks: Dictionary = school_value.get("tracks", {})
	var track_value: Variant = tracks.get(track.to_lower(), {})
	return track_value.duplicate(true) if track_value is Dictionary else {}


static func track_texture(school: String, track: String) -> Texture2D:
	var key := school.to_lower() + "/" + track.to_lower()
	if _textures.has(key):
		return _textures[key] as Texture2D
	var profile := track_profile(school, track)
	var path := str(profile.get("path", ""))
	if path.is_empty() or not ResourceLoader.exists(path):
		return null
	var texture := ResourceLoader.load(path) as Texture2D
	if texture == null:
		return null
	var cell: Array = profile.get("cell_px", [])
	var frame_count := int(profile.get("frames", 0))
	if cell.size() != 2 or frame_count <= 0:
		return null
	if texture.get_width() != int(cell[0]) * frame_count or texture.get_height() != int(cell[1]):
		push_error("Stage 2 atlas dimensions do not match the manifest: %s" % path)
		return null
	_textures[key] = texture
	return texture


static func cell_size(school: String, track: String) -> Vector2i:
	var cell: Array = track_profile(school, track).get("cell_px", [])
	if cell.size() != 2:
		return Vector2i.ZERO
	return Vector2i(int(cell[0]), int(cell[1]))


static func frame_count(school: String, track: String) -> int:
	return int(track_profile(school, track).get("frames", 0))


static func loops(school: String, track: String) -> bool:
	return bool(track_profile(school, track).get("loop", false))


static func total_duration_ms(school: String, track: String) -> float:
	var profile := track_profile(school, track)
	var target: Dictionary = profile.get("engine_target", {})
	return float(target.get("total_ms", profile.get("total_ms", 0.0)))


static func frame_index(school: String, track: String, elapsed_ms: float) -> int:
	var profile := track_profile(school, track)
	var durations: Array = profile.get("durations_ms", [])
	if durations.is_empty():
		return 0
	var target: Dictionary = profile.get("engine_target", {})
	var engine_total := float(target.get("total_ms", profile.get("total_ms", 0.0)))
	var elapsed := maxf(0.0, elapsed_ms)
	if engine_total > 0.0:
		elapsed = minf(elapsed, engine_total)
	var source_contact_value: Variant = profile.get("contact_frame_zero_based", null)
	var engine_contact_value: Variant = target.get("contact_time_ms", null)
	if source_contact_value != null and engine_contact_value != null:
		var source_contact := clampi(int(source_contact_value), 0, durations.size() - 1)
		var engine_contact := float(engine_contact_value)
		if elapsed < engine_contact:
			var source_windup_total := 0.0
			for index in range(source_contact + 1):
				source_windup_total += float(durations[index])
			var source_elapsed := elapsed * source_windup_total / maxf(0.000001, engine_contact)
			return _frame_in_range(durations, 0, source_contact, source_elapsed)
		var source_follow_total := 0.0
		for index in range(source_contact + 1, durations.size()):
			source_follow_total += float(durations[index])
		var engine_follow_total := maxf(0.000001, engine_total - engine_contact)
		var source_follow_elapsed := (elapsed - engine_contact) * source_follow_total / engine_follow_total
		return _frame_in_range(durations, source_contact + 1, durations.size() - 1, source_follow_elapsed)
	var source_total := 0.0
	for duration in durations:
		source_total += float(duration)
	var source_elapsed := elapsed * source_total / maxf(0.000001, engine_total)
	return _frame_in_range(durations, 0, durations.size() - 1, source_elapsed)


static func _frame_in_range(durations: Array, first: int, last: int, elapsed: float) -> int:
	if first > last:
		return maxi(0, last)
	var remaining := maxf(0.0, elapsed)
	for index in range(first, last + 1):
		var duration := maxf(1.0, float(durations[index]))
		if remaining < duration:
			return index
		remaining -= duration
	return last


static func pivot_px(school: String, track: String) -> Vector2:
	var pivot: Array = track_profile(school, track).get("pivot_px", [32, 60])
	if pivot.size() != 2:
		return Vector2(32.0, 60.0)
	return Vector2(float(pivot[0]), float(pivot[1]))
