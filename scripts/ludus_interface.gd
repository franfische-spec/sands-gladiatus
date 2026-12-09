extends Control
class_name LudusInterface

signal navigation_requested(view_id: String)
signal advance_week_requested

const NAV_ITEMS: Array[Dictionary] = [
	{"id": "estate", "label": "LUDUS", "color": Color("#7a2b2f")},
	{"id": "roster", "label": "GLADIATORS", "color": Color("#443a30")},
	{"id": "training", "label": "TRAINING", "color": Color("#526044")},
	{"id": "arena", "label": "ARENA", "color": Color("#7b3737")},
	{"id": "skills", "label": "SKILLS", "color": Color("#5a4d39")},
	{"id": "improvements", "label": "BUILD", "color": Color("#556040")},
	{"id": "market", "label": "MARKET", "color": Color("#443a30")},
	{"id": "stables", "label": "STABLES", "color": Color("#745538")},
	{"id": "rivals", "label": "RIVALS", "color": Color("#4e4640")},
	{"id": "legacy", "label": "HOUSEHOLD", "color": Color("#514033")}
]

var _canvas_rect := Rect2(Vector2.ZERO, Vector2(480.0, 270.0))
var _integer_scale := 1
var _campaign_state: Dictionary = {}
var _top_bar: PanelContainer
var _bottom_bar: PanelContainer
var _top_row: HBoxContainer
var _bottom_row: HBoxContainer
var _hud_labels: Dictionary = {}
var _navigation_buttons: Dictionary = {}
var _hotspots: Dictionary = {}
var _private_chamber_hotspot_ids: Array[String] = []
var _advance_button: Button


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_build_top_bar()
	_build_bottom_bar()
	_build_room_hotspots()
	_refresh_campaign_text()
	_layout_controls()


func configure_campaign_state(campaign_state: Dictionary) -> void:
	_campaign_state = campaign_state.duplicate(true)
	_refresh_campaign_text()
	_refresh_private_chamber_hotspots()


func set_canvas_frame(canvas_rect: Rect2, integer_scale: int) -> void:
	_canvas_rect = canvas_rect
	_integer_scale = maxi(1, integer_scale)
	_layout_controls()


func get_navigation_button(view_id: String) -> Button:
	return _navigation_buttons.get(view_id) as Button


func get_advance_week_button() -> Button:
	return _advance_button


func get_room_hotspot(room_id: String) -> Button:
	return _hotspots.get(room_id) as Button


func get_hud_label(label_id: String) -> Label:
	return _hud_labels.get(label_id) as Label


func get_top_bar() -> Control:
	return _top_bar


func get_bottom_bar() -> Control:
	return _bottom_bar


func get_canvas_scale() -> int:
	return _integer_scale


func _build_top_bar() -> void:
	_top_bar = PanelContainer.new()
	_top_bar.name = "LudusTopHUD"
	_top_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_top_bar.add_theme_stylebox_override("panel", _panel_style(Color("#201b17"), Color("#8b6b43"), 1))
	add_child(_top_bar)

	_top_row = HBoxContainer.new()
	_top_row.name = "LudusTopHUDRow"
	_top_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_top_row.add_theme_constant_override("separation", 12)
	_top_bar.add_child(_top_row)

	var brand := _make_hud_label("BLOOD & LAUREL", "HUD_Brand", 18, Color("#ead8b6"), true)
	brand.custom_minimum_size = Vector2(250.0, 0.0)
	brand.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_top_row.add_child(brand)

	var campaign_date := _make_hud_label("", "HUD_CampaignDate", 16, Color("#bda985"), false)
	campaign_date.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	campaign_date.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_top_row.add_child(campaign_date)

	var grain := _make_hud_label("", "HUD_Grain", 16, Color("#d8cfae"), false)
	grain.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	grain.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_top_row.add_child(grain)

	var morale := _make_hud_label("", "HUD_Morale", 16, Color("#c6d08a"), true)
	morale.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	morale.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_top_row.add_child(morale)

	var treasury := _make_hud_label("", "HUD_Treasury", 16, Color("#e6c56f"), true)
	treasury.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	treasury.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_top_row.add_child(treasury)


func _build_bottom_bar() -> void:
	_bottom_bar = PanelContainer.new()
	_bottom_bar.name = "LudusBottomNavigation"
	_bottom_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bottom_bar.add_theme_stylebox_override("panel", _panel_style(Color("#201b17"), Color("#8b6b43"), 1))
	add_child(_bottom_bar)

	_bottom_row = HBoxContainer.new()
	_bottom_row.name = "LudusBottomNavigationRow"
	_bottom_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bottom_row.add_theme_constant_override("separation", 4)
	_bottom_bar.add_child(_bottom_row)

	for item in NAV_ITEMS:
		var view_id := str(item.get("id", ""))
		var button := _make_navigation_button(str(item.get("label", view_id.to_upper())), item.get("color", Color("#443a30")))
		button.name = "LudusNav_%s" % view_id.capitalize()
		button.pressed.connect(_emit_navigation.bind(view_id))
		_navigation_buttons[view_id] = button
		_bottom_row.add_child(button)

	_advance_button = _make_navigation_button("END WEEK", Color("#755530"))
	_advance_button.name = "LudusNav_EndWeek"
	_advance_button.pressed.connect(_emit_advance_week)
	_bottom_row.add_child(_advance_button)


func _build_room_hotspots() -> void:
	_add_room_hotspot("tablinum", Rect2i(60, 52, 56, 43), "Tablinum · household administration", "improvements")
	_add_room_hotspot("triclinium", Rect2i(364, 52, 56, 43), "Triclinium · household and legacy", "legacy")
	_add_room_hotspot("architect", Rect2i(278, 56, 32, 43), "Architect beside the Domina · commission Ludus buildings and courtyard expansion", "architect")


func _add_room_hotspot(room_id: String, logical_rect: Rect2i, tooltip: String, view_id: String) -> void:
	var hotspot := Button.new()
	hotspot.name = "%sHotspot" % room_id.capitalize()
	hotspot.text = ""
	hotspot.tooltip_text = tooltip
	hotspot.focus_mode = Control.FOCUS_ALL
	hotspot.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	hotspot.add_theme_stylebox_override("normal", _panel_style(Color(0.0, 0.0, 0.0, 0.0), Color(0.0, 0.0, 0.0, 0.0), 0))
	hotspot.add_theme_stylebox_override("hover", _panel_style(Color(0.72, 0.52, 0.25, 0.10), Color("#d6ad55"), 1))
	hotspot.add_theme_stylebox_override("pressed", _panel_style(Color(0.72, 0.52, 0.25, 0.18), Color("#e6c56f"), 1))
	hotspot.add_theme_stylebox_override("focus", _panel_style(Color(0.72, 0.52, 0.25, 0.08), Color("#e6c56f"), 1))
	hotspot.pressed.connect(_emit_navigation.bind(view_id))
	_hotspots[room_id] = hotspot
	add_child(hotspot)
	_position_hotspot(hotspot, logical_rect)


func _position_hotspot(hotspot: Button, logical_rect: Rect2i) -> void:
	hotspot.position = _canvas_rect.position + Vector2(logical_rect.position) * float(_integer_scale)
	hotspot.size = Vector2(logical_rect.size) * float(_integer_scale)


func _layout_controls() -> void:
	if not is_instance_valid(_top_bar):
		return
	var scale_value := float(_integer_scale)
	_top_bar.position = _canvas_rect.position
	_top_bar.size = Vector2(_canvas_rect.size.x, 16.0 * scale_value)
	_top_row.position = Vector2(8.0 * scale_value, 0.0)
	_top_row.size = Vector2(maxf(0.0, _canvas_rect.size.x - 16.0 * scale_value), 16.0 * scale_value)

	_bottom_bar.position = _canvas_rect.position + Vector2(0.0, 250.0 * scale_value)
	_bottom_bar.size = Vector2(_canvas_rect.size.x, 20.0 * scale_value)
	_bottom_row.position = Vector2(4.0 * scale_value, 2.0 * scale_value)
	_bottom_row.size = Vector2(maxf(0.0, _canvas_rect.size.x - 8.0 * scale_value), 16.0 * scale_value)
	_bottom_row.add_theme_constant_override("separation", 4 * _integer_scale)
	for button in _navigation_buttons.values():
		_configure_navigation_button(button as Button)
	_configure_navigation_button(_advance_button)
	_position_hotspot(_hotspots.get("tablinum") as Button, Rect2i(60, 52, 56, 43))
	_position_hotspot(_hotspots.get("triclinium") as Button, Rect2i(364, 52, 56, 43))
	_position_hotspot(_hotspots.get("architect") as Button, Rect2i(278, 56, 32, 43))
	for chamber_index in range(_private_chamber_hotspot_ids.size()):
		var room_id := _private_chamber_hotspot_ids[chamber_index]
		var chamber_hotspot := _hotspots.get(room_id) as Button
		_position_hotspot(chamber_hotspot, Rect2i(130 + chamber_index * 10, 67, 8, 18))


func _refresh_private_chamber_hotspots() -> void:
	var buildings: Variant = _campaign_state.get("ludusBuildings", {})
	var chamber_count := 0
	if buildings is Dictionary:
		chamber_count = clampi(int(buildings.get("privateChambers", 0)), 0, 4)

	var fighter_names: Dictionary = {}
	var roster: Variant = _campaign_state.get("roster", [])
	if roster is Array:
		for fighter in roster:
			if not fighter is Dictionary:
				continue
			var fighter_id := str(fighter.get("id", ""))
			if not fighter_id.is_empty():
				fighter_names[fighter_id] = str(fighter.get("name", "Gladiator"))

	var occupants_by_room: Dictionary = {}
	var assignments: Variant = _campaign_state.get("privateChamberAssignments", {})
	if assignments is Dictionary:
		for fighter_id_value in assignments:
			var room_index := int(assignments[fighter_id_value])
			if room_index < 0 or room_index >= chamber_count:
				continue
			var fighter_id := str(fighter_id_value)
			occupants_by_room[room_index] = str(fighter_names.get(fighter_id, "Unknown gladiator"))

	var desired_ids: Array[String] = []
	for chamber_index in range(chamber_count):
		var room_id := "private_chamber_%d" % (chamber_index + 1)
		var occupant_name := str(occupants_by_room.get(chamber_index, ""))
		var tooltip := "PRIVATE CHAMBER %d · VACANT. Select to open the architect and assign a gladiator." % (chamber_index + 1)
		if not occupant_name.is_empty():
			tooltip = "PRIVATE CHAMBER %d · OCCUPIED BY %s. Select to manage the assignment with the architect." % [
				chamber_index + 1,
				occupant_name
			]
		var chamber_hotspot := _hotspots.get(room_id) as Button
		if chamber_hotspot == null:
			_add_room_hotspot(room_id, Rect2i(130 + chamber_index * 10, 67, 8, 18), tooltip, "architect")
			chamber_hotspot = _hotspots.get(room_id) as Button
		else:
			chamber_hotspot.tooltip_text = tooltip
		chamber_hotspot.text = str(chamber_index + 1)
		chamber_hotspot.add_theme_font_size_override("font_size", 12)
		chamber_hotspot.add_theme_color_override(
			"font_color",
			Color("#e6c56f") if not occupant_name.is_empty() else Color("#c5b79d")
		)
		chamber_hotspot.add_theme_color_override("font_hover_color", Color("#fff0d4"))
		chamber_hotspot.add_theme_color_override("font_pressed_color", Color("#e6c56f"))
		_position_hotspot(chamber_hotspot, Rect2i(130 + chamber_index * 10, 67, 8, 18))
		desired_ids.append(room_id)

	for old_room_id in _private_chamber_hotspot_ids:
		if desired_ids.has(old_room_id):
			continue
		var old_hotspot := _hotspots.get(old_room_id) as Button
		if old_hotspot != null:
			remove_child(old_hotspot)
			old_hotspot.queue_free()
		_hotspots.erase(old_room_id)
	_private_chamber_hotspot_ids = desired_ids


func _configure_navigation_button(button: Button) -> void:
	if button == null:
		return
	button.custom_minimum_size = Vector2(38.0 * float(_integer_scale), 14.0 * float(_integer_scale))
	button.add_theme_font_size_override("font_size", 16)
	button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	button.size_flags_vertical = Control.SIZE_SHRINK_CENTER


func _make_navigation_button(label_text: String, base_color: Color) -> Button:
	var button := Button.new()
	button.text = label_text
	button.focus_mode = Control.FOCUS_ALL
	button.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	button.add_theme_font_size_override("font_size", 16)
	button.add_theme_color_override("font_color", Color("#f0dfbd"))
	button.add_theme_color_override("font_hover_color", Color("#fff0d4"))
	button.add_theme_color_override("font_pressed_color", Color("#e6c56f"))
	button.add_theme_color_override("font_focus_color", Color("#fff0d4"))
	button.add_theme_stylebox_override("normal", _panel_style(base_color, Color("#8b6b43"), 1))
	button.add_theme_stylebox_override("hover", _panel_style(base_color.lightened(0.10), Color("#d6ad55"), 1))
	button.add_theme_stylebox_override("pressed", _panel_style(base_color.darkened(0.18), Color("#e6c56f"), 1))
	button.add_theme_stylebox_override("focus", _panel_style(base_color, Color("#e6c56f"), 1))
	button.add_theme_stylebox_override("disabled", _panel_style(base_color.darkened(0.24), Color("#514231"), 1))
	return button


func _make_hud_label(label_text: String, node_name: String, font_size: int, color: Color, bold: bool) -> Label:
	var label := Label.new()
	label.name = node_name
	label.text = label_text
	label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	if bold:
		label.add_theme_color_override("font_shadow_color", Color("#100e0d"))
	_hud_labels[node_name] = label
	return label


func _refresh_campaign_text() -> void:
	var year := maxi(1, int(_campaign_state.get("year", 1)))
	var week := clampi(int(_campaign_state.get("week", 1)), 1, 52)
	var season := str(_campaign_state.get("season", "spring")).to_upper()
	var denarii := maxi(0, int(_campaign_state.get("denarii", 0)))
	var renown := maxi(0, int(_campaign_state.get("renown", 0)))
	var campaign_date := _hud_labels.get("HUD_CampaignDate") as Label
	var treasury := _hud_labels.get("HUD_Treasury") as Label
	var grain := _hud_labels.get("HUD_Grain") as Label
	var morale := _hud_labels.get("HUD_Morale") as Label
	if is_instance_valid(campaign_date):
		campaign_date.text = "YEAR %d  ·  WEEK %02d  ·  %s" % [year, week, season]
	if is_instance_valid(grain):
		grain.text = "GRAIN %d" % maxi(0, int(_campaign_state.get("food", 0)))
	if is_instance_valid(morale):
		morale.text = "MORALE %d%%" % clampi(int(_campaign_state.get("morale", 50)), 0, 100)
	if is_instance_valid(treasury):
		treasury.text = "%d DEN.  ·  RENOWN %d" % [denarii, renown]


func _emit_navigation(view_id: String) -> void:
	navigation_requested.emit(view_id)


func _emit_advance_week() -> void:
	advance_week_requested.emit()


func _panel_style(background: Color, border_color: Color, border_width: int) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = background
	style.border_color = border_color
	style.set_border_width_all(border_width)
	style.set_corner_radius_all(0)
	style.content_margin_left = 4.0
	style.content_margin_right = 4.0
	style.content_margin_top = 2.0
	style.content_margin_bottom = 2.0
	return style
