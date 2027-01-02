extends RefCounted
class_name CombatAnimationLibrary

const DATA_PATH := "res://data/stage2_animations.json"
static var _data: Dictionary = {}
static var _atlas_data: Dictionary = {}
static var _atlas_frame_cache: Dictionary = {}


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


static func frame_contact_geometry(school: String, action: String, frame_index_value: int) -> Dictionary:
	var geometry := contact_geometry(school, action)
	if geometry.is_empty():
		return {}
	var profile := action_profile(school, action)
	var bases: Array = profile.get("weapon_base_by_frame_px", [])
	var tips: Array = profile.get("weapon_tip_by_frame_px", [])
	if bases.is_empty() and tips.is_empty():
		return geometry
	var durations: Array = profile.get("durations_ms", [])
	if bases.size() != durations.size() or tips.size() != durations.size() or bases.size() != tips.size():
		return {}
	var frame_index_safe := clampi(frame_index_value, 0, bases.size() - 1)
	var base_value: Variant = bases[frame_index_safe]
	var tip_value: Variant = tips[frame_index_safe]
	if not (base_value is Array) or not (tip_value is Array) or base_value.size() != 2 or tip_value.size() != 2:
		return {}
	geometry["weapon_base_px"] = base_value.duplicate()
	geometry["weapon_tip_px"] = tip_value.duplicate()
	geometry["frame_index_zero_based"] = frame_index_safe
	return geometry


static func simulation_units_per_pixel() -> float:
	_ensure_loaded()
	return float(_data.get("simulation_units_per_pixel", 2.0))


static func _ensure_atlas_loaded() -> void:
	if not _atlas_data.is_empty():
		return
	const atlas_path := "res://data/stage2_atlases.json"
	if not FileAccess.file_exists(atlas_path):
		return
	var file := FileAccess.open(atlas_path, FileAccess.READ)
	if file == null:
		return
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	if parsed is Dictionary:
		_atlas_data = parsed


static func atlas_track_profile(school: String, track: String) -> Dictionary:
	_ensure_atlas_loaded()
	var schools: Dictionary = _atlas_data.get("schools", {})
	var school_value: Variant = schools.get(school.to_lower(), {})
	if not (school_value is Dictionary):
		return {}
	var tracks: Dictionary = school_value.get("tracks", {})
	var track_value: Variant = tracks.get(track.to_lower(), {})
	return track_value.duplicate(true) if track_value is Dictionary else {}


static func atlas_max_cell_px(school: String) -> Vector2i:
	_ensure_atlas_loaded()
	var schools: Dictionary = _atlas_data.get("schools", {})
	var school_value: Variant = schools.get(school.to_lower(), {})
	if not (school_value is Dictionary):
		return Vector2i(64, 64)
	var tracks: Dictionary = school_value.get("tracks", {})
	var widest := 64
	var tallest := 64
	for track_value in tracks.values():
		if not (track_value is Dictionary):
			continue
		var cell: Array = track_value.get("cell_px", [])
		if cell.size() == 2:
			widest = maxi(widest, int(cell[0]))
			tallest = maxi(tallest, int(cell[1]))
	return Vector2i(widest, tallest)


static func atlas_engine_duration_ms(school: String, track: String) -> float:
	var profile := atlas_track_profile(school, track)
	var target: Dictionary = profile.get("engine_target", {})
	return maxf(1.0, float(target.get("total_ms", profile.get("total_ms", 1))))


static func atlas_frame_index(school: String, track: String, elapsed_ms: float) -> int:
	var profile := atlas_track_profile(school, track)
	var durations: Array = profile.get("durations_ms", [])
	if durations.is_empty():
		return 0
	var target: Dictionary = profile.get("engine_target", {})
	var source_elapsed := maxf(0.0, elapsed_ms)
	var source_contact_value: Variant = profile.get("contact_time_ms", null)
	var engine_contact_value: Variant = target.get("contact_time_ms", null)
	var source_contact := int(source_contact_value) if source_contact_value != null else -1
	var engine_contact := int(engine_contact_value) if engine_contact_value != null else -1
	if source_contact >= 0 and engine_contact >= 0 and target.has("windup_scale") and target.has("followthrough_scale"):
		if source_elapsed < float(engine_contact):
			source_elapsed /= maxf(0.001, float(target.get("windup_scale", 1.0)))
		else:
			source_elapsed = float(source_contact) + (source_elapsed - float(engine_contact)) / maxf(0.001, float(target.get("followthrough_scale", 1.0)))
	else:
		var total_scale := maxf(0.001, float(target.get("total_scale", 1.0)))
		source_elapsed /= total_scale
	for index in range(durations.size()):
		var duration := maxf(1.0, float(durations[index]))
		if source_elapsed < duration:
			return index
		source_elapsed -= duration
	return durations.size() - 1


static func atlas_frame_texture(school: String, track: String, frame_index_value: int) -> Texture2D:
	var profile := atlas_track_profile(school, track)
	if profile.is_empty():
		return null
	var frame_count := int(profile.get("frames", 0))
	if frame_count <= 0:
		return null
	var frame_index_safe := clampi(frame_index_value, 0, frame_count - 1)
	var cache_key := "%s|%s" % [school.to_lower(), track.to_lower()]
	if not _atlas_frame_cache.has(cache_key):
		var path := str(profile.get("path", ""))
		if path.is_empty() or not ResourceLoader.exists(path):
			return null
		var strip := load(path) as Texture2D
		if strip == null:
			return null
		var cell: Array = profile.get("cell_px", [])
		if cell.size() != 2:
			return null
		var cell_width := int(cell[0])
		var cell_height := int(cell[1])
		if cell_width <= 0 or cell_height <= 0:
			return null
		var selected_source_indices: Array = profile.get("selected_source_indices_zero_based", [])
		var source_frame_count := int(profile.get("source_frame_count", frame_count))
		if source_frame_count < frame_count or source_frame_count * cell_width > strip.get_width() or cell_height > strip.get_height():
			return null
		if not selected_source_indices.is_empty() and selected_source_indices.size() != frame_count:
			return null
		var frame_textures: Array[Texture2D] = []
		for index in range(frame_count):
			var source_frame_index := int(selected_source_indices[index]) if not selected_source_indices.is_empty() else index
			if source_frame_index < 0 or source_frame_index >= source_frame_count:
				return null
			var frame := AtlasTexture.new()
			frame.atlas = strip
			frame.region = Rect2(Vector2(source_frame_index * cell_width, 0), Vector2(cell_width, cell_height))
			frame.filter_clip = true
			frame_textures.append(frame)
		_atlas_frame_cache[cache_key] = frame_textures
	var cached_frames: Array = _atlas_frame_cache.get(cache_key, [])
	if frame_index_safe >= cached_frames.size():
		return null
	return cached_frames[frame_index_safe] as Texture2D
