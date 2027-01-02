extends Control

const DB_SCRIPT = preload("res://scripts/game_database.gd")
const STORE_SCRIPT = preload("res://scripts/campaign_store.gd")
const COMBAT_SCRIPT = preload("res://scripts/combat_simulator.gd")
const ARENA_SCRIPT = preload("res://scripts/arena_stage.gd")
const SKILL_SCRIPT = preload("res://scripts/skill_system.gd")
const COMBAT_PROFICIENCY_SCRIPT = preload("res://scripts/combat_proficiency.gd")
const LANISTA_SCRIPT = preload("res://scripts/lanista_progression.gd")
const DOCTORE_SCRIPT = preload("res://scripts/doctore_progression.gd")
const SPRITE_VIEW_SCRIPT = preload("res://scripts/fighter_sprite_view.gd")
const YARD_SCRIPT = preload("res://scripts/ludus_yard.gd")
const RIVAL_SCRIPT = preload("res://scripts/rival_simulation.gd")
const STABLES_SCRIPT = preload("res://scripts/stables_scene.gd")
const LUDUS_SCENE_SCRIPT = preload("res://scenes/ludus.tscn")
const REPORT_SCRIPT = preload("res://scripts/battle_report.gd")
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const BEAST_HUNT_CARD_SCRIPT = preload("res://scripts/beast_hunt_card.gd")
const COMBAT_EQUIPMENT_RULES_SCRIPT = preload("res://scripts/combat_equipment_rules.gd")

var database: GameDatabase
var campaign: CampaignStore
var combat: CombatSimulator
var skill_system: SkillSystem
var lanista_system: LanistaProgression
var rival_simulation: RivalSimulation
var active_view := "estate"
var arena_stage: ArenaStage
var arena_status: Label
var arena_log: Label
var health_label: Label
var week_label: Label
var money_label: Label
var _combat_accumulator := 0.0
var _reward_applied := false
var _reduced_motion := false
var _arena_speed := 1
var _suppress_roster_signal := false
var _school_selector: OptionButton
var _skill_fighter_selector: OptionButton
var _selected_skill_fighter_id := ""
var _selected_skill_school_id := ""
var _selected_shop_fighter_id := ""
var _selected_shop_slot_filter := "all"
var _selected_relationship_fighter_id := ""
var _view_container: VBoxContainer
var _skill_node_list: VBoxContainer
var _arena_format_selector: OptionButton
var _arena_deployment_panel: PanelContainer
var _arena_start_button: Button
var _arena_roster_selector: ItemList
var _arena_reward_preview_label: Label
var _arena_selection_hint_label: Label
var _arena_command_actor_selector: OptionButton
var _arena_command_target_selector: OptionButton
var _arena_command_order_selector: OptionButton
var _arena_command_apply_button: Button
var _arena_speed_button: Button
var _arena_beast_panel: PanelContainer
var _arena_beast_selector: OptionButton
var _arena_beast_start_button: Button
var _arena_beast_hint_label: Label
var _beast_hunt_start_button: Button
var _beast_hunt_continue_button: Button
var _beast_hunt_forfeit_button: Button
var _beast_hunt_salve_button: Button
var _beast_hunt_hint_label: Label
var _beast_hunt_last_checkpoint_elapsed := 0.0

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	database = DB_SCRIPT.new()
	add_child(database)
	campaign = STORE_SCRIPT.new()
	add_child(campaign)
	campaign.initialize(database)
	combat = COMBAT_SCRIPT.new()
	skill_system = SKILL_SCRIPT.new()
	lanista_system = LANISTA_SCRIPT.new()
	rival_simulation = RIVAL_SCRIPT.new()
	var saved_rivals: Dictionary = campaign.state.get("rivalHouses", {})
	if saved_rivals.get("houses", []).is_empty():
		campaign.state["rivalHouses"] = database.rivals.duplicate(true)
		campaign.save_campaign()
	_build_interface()
	_restore_active_beast_hunt()
	var active_card: Dictionary = campaign.state.get("activeArenaCard", {})
	if not active_card.is_empty():
		show_view("arena")
		if str(active_card.get("status", "")) == "accepted":
			_start_beast_hunt_stage()
	else:
		show_view("estate")

func _process(delta: float) -> void:
	if combat == null or not combat.is_active():
		return
	_combat_accumulator += delta * float(maxi(1, _arena_speed))
	var steps := 0
	while _combat_accumulator >= COMBAT_SCRIPT.LIVE_STEP and steps < 240:
		combat.step(COMBAT_SCRIPT.LIVE_STEP)
		_combat_accumulator -= COMBAT_SCRIPT.LIVE_STEP
		steps += 1
		if combat.battle.get("outcome", "ongoing") != "ongoing":
			break
	if steps >= 240:
		# Avoid a long catch-up spiral after stalls; keep remainder bounded.
		_combat_accumulator = minf(_combat_accumulator, COMBAT_SCRIPT.LIVE_STEP)
	if _is_active_beast_hunt_bout():
		var checkpoint_elapsed := float(combat.battle.get("elapsed", 0.0))
		var last_saved := float(campaign.state.get("activeArenaCard", {}).get("checkpointElapsed", 0.0))
		if checkpoint_elapsed - last_saved >= 1.0:
			var checkpoint_result := campaign.checkpoint_active_beast_hunt_bout(combat.battle, combat.rng.state)
			if not bool(checkpoint_result.get("ok", false)):
				combat.set_paused(true)
				arena_status.text = "BEAST HUNT PAUSED · Save checkpoint failed: %s" % str(checkpoint_result.get("reason", campaign.last_error))
				_refresh_arena_command_controls()
	if active_view == "arena" and arena_stage != null:
		arena_stage.update_battle(combat.battle)
		_refresh_arena_hud()
	if combat.battle.get("outcome", "ongoing") != "ongoing":
		_apply_bout_result()

func _build_interface() -> void:
	var shell := VBoxContainer.new()
	shell.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shell.add_theme_constant_override("separation", 0)
	add_child(shell)
	_build_header(shell)
	_build_navigation(shell)
	_view_container = VBoxContainer.new()
	_view_container.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_view_container.add_theme_constant_override("separation", 10)
	var view_margin := _with_margin(_view_container, 22, 14)
	view_margin.size_flags_vertical = Control.SIZE_EXPAND_FILL
	view_margin.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shell.add_child(view_margin)

func _build_header(parent: VBoxContainer) -> void:
	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#211d1a"), Color("#756044"), 0))
	parent.add_child(panel)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 18)
	row.add_child(_with_margin(_header_brand(), 18, 12))
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(spacer)
	money_label = _label("", 15, Color("#e1c58e"), true)
	money_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	row.add_child(money_label)
	week_label = _label("", 13, Color("#c8baa0"))
	week_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	row.add_child(week_label)
	var advance := _button("CLOSE THE WEEK", Color("#76532f"))
	advance.pressed.connect(_on_advance_week)
	row.add_child(advance)
	panel.add_child(row)

func _header_brand() -> Control:
	var brand := VBoxContainer.new()
	brand.add_theme_constant_override("separation", 1)
	brand.add_child(_label("BLOOD & LAUREL", 24, Color("#ead7b4"), true))
	brand.add_child(_label("DOMUS · A LIVING ROMAN HOUSE", 10, Color("#b08b55"), true))
	return brand

## Views without a tab of their own light up the tab they are reached from.
const NAV_PARENT_VIEW := {
	"architect": "estate", "sanctuary": "estate", "hall": "estate", "stables": "estate",
	"relationships": "roster", "lanista": "skills"
}
## 9x9 pixel icons: "#" is drawn, anything else stays clear.
const NAV_ICONS := {
	"estate": ["....#....", "...###...", "..#####..", ".#######.", "#########", ".#.#.#.#.", ".#.#.#.#.", ".#.#.#.#.", "#########"],
	"ludus": ["....#....", "....#....", "....#....", "....#....", "#########", "....#....", "....#....", "....#....", "....#...."],
	"roster": ["...###...", "..#####..", ".#######.", ".##...##.", ".#.#.#.#.", ".##...##.", ".###.###.", "..##.##..", "........."],
	"training": ["....#....", "..#####..", "....#....", "....#....", "...###...", "....#....", "....#....", "..#####..", "........."],
	"arena": ["#.......#", "##.....##", ".##...##.", "..##.##..", "...###...", "..##.##..", "###...###", ".##...##.", "#.#...#.#"],
	"skills": ["..#...#..", ".#.....#.", "##.....##", ".##...##.", "##.....##", ".##...##.", "..##.##..", "...###...", "....#...."],
	"improvements": [".#####...", "########.", ".#####...", "...##....", "...##....", "...##....", "...##....", "...##....", "...##...."],
	"market": ["..#####..", ".#.....#.", "#..###..#", "#..#....#", "#..###..#", "#....#..#", "#..###..#", ".#.....#.", "..#####.."],
	"rivals": ["#########", "#.#####.#", "#..###..#", "#...#...#", "#..###..#", ".#.###.#.", "..#.#.#..", "...###...", "....#...."],
	"legacy": ["...###...", "..#...#..", "..#...#..", "...###...", "....#....", "..#####..", ".#.###.#.", "...#.#...", "..##.##.."]
}
var _nav_buttons: Dictionary = {}

func _nav_icon(view_id: String) -> ImageTexture:
	var rows: Array = NAV_ICONS[view_id]
	var image := Image.create_empty(18, 18, false, Image.FORMAT_RGBA8)
	for y in rows.size():
		for x in str(rows[y]).length():
			if str(rows[y])[x] == "#":
				image.fill_rect(Rect2i(x * 2, y * 2, 2, 2), Color("#e1c58e"))
	return ImageTexture.create_from_image(image)

func _refresh_navigation() -> void:
	var current: String = NAV_PARENT_VIEW.get(active_view, active_view)
	for view_id in _nav_buttons:
		var button: Button = _nav_buttons[view_id]
		var selected: bool = view_id == current
		var color := Color("#7a3a2c") if selected else Color("#463b30")
		var border := Color("#e1c58e") if selected else color.lightened(0.18)
		button.add_theme_stylebox_override("normal", _panel_style(color, border, 0))
		button.add_theme_stylebox_override("hover", _panel_style(color.lightened(0.10), border.lightened(0.10), 0))
		button.set_meta("nav_selected", selected)

func _build_navigation(parent: VBoxContainer) -> void:
	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#302922"), Color("#514231"), 0))
	parent.add_child(panel)
	var nav := HBoxContainer.new()
	nav.add_theme_constant_override("separation", 6)
	for item in [
		["estate", "THE ESTATE"], ["ludus", "NEW LUDUS"], ["roster", "GLADIATORS"], ["training", "TRAINING"],
		["arena", "ARENA"], ["skills", "SKILL TREES"], ["improvements", "BUILD"], ["market", "MARKET"], ["rivals", "RIVAL HOUSES"], ["legacy", "HOUSEHOLD"]
	]:
		# Thin rules split the bar into house, fighters, arena and business.
		if item[0] in ["roster", "arena", "improvements"]:
			nav.add_child(VSeparator.new())
		var button := _button(item[1], Color("#463b30"))
		button.name = "Nav_%s" % item[0]
		button.icon = _nav_icon(item[0])
		button.add_theme_constant_override("h_separation", 8)
		button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		button.pressed.connect(show_view.bind(item[0]))
		_nav_buttons[item[0]] = button
		nav.add_child(button)
	panel.add_child(_with_margin(nav, 12, 8))

func show_view(view_id: String) -> void:
	active_view = view_id
	_refresh_navigation()
	_skill_node_list = null
	_arena_deployment_panel = null
	_arena_start_button = null
	_arena_format_selector = null
	_arena_roster_selector = null
	_arena_command_actor_selector = null
	_arena_command_target_selector = null
	_arena_command_order_selector = null
	_arena_command_apply_button = null
	for child in _view_container.get_children():
		child.queue_free()
	arena_stage = null
	match view_id:
		"estate": _build_estate_view()
		"ludus": _build_ludus_view()
		"architect": _build_architect_view()
		"sanctuary": _build_sanctuary_view()
		"hall": _build_champions_hall_view()
		"stables": _build_stables_view()
		"roster": _build_roster_view()
		"relationships": _build_relationship_history_view()
		"training": _build_training_view()
		"arena": _build_arena_view()
		"skills": _build_skills_view()
		"lanista": _build_lanista_view()
		"improvements": _build_improvements_view()
		"market": _build_market_view()
		"rivals": _build_rivals_view()
		"legacy": _build_legacy_view()
		_: _build_estate_view()
	_refresh_header()

func _make_house_crest() -> TextureRect:
	var image := Image.create(24, 32, false, Image.FORMAT_RGBA8)
	image.fill(Color(0.0, 0.0, 0.0, 0.0))
	for row in range(2, 28):
		var half_width := 9 if row <= 17 else maxi(2, 9 - int((row - 17) * 0.62))
		var left := 12 - half_width
		var right := 12 + half_width
		for pixel_x in range(left, right + 1):
			var edge := pixel_x == left or pixel_x == right or row == 2 or row == 27
			var pixel_color := Color("#6b3033") if not edge else Color("#c19c60")
			if pixel_x == left + 1 or pixel_x == right - 1:
				pixel_color = Color("#9b7650")
			image.set_pixel(pixel_x, row, pixel_color)
	# Crown, central stem and a mirrored pair of laurel branches.
	for pixel_x in range(8, 17):
		image.set_pixel(pixel_x, 3, Color("#d5b878"))
	image.set_pixel(11, 5, Color("#e5c987"))
	image.set_pixel(12, 5, Color("#e5c987"))
	image.set_pixel(12, 6, Color("#e5c987"))
	for pixel_y in range(7, 23):
		image.set_pixel(12, pixel_y, Color("#d5b878"))
	for point in [
		Vector2i(9, 9), Vector2i(10, 8), Vector2i(8, 12), Vector2i(9, 11),
		Vector2i(9, 15), Vector2i(10, 14), Vector2i(10, 18), Vector2i(11, 17),
		Vector2i(14, 9), Vector2i(13, 8), Vector2i(16, 12), Vector2i(15, 11),
		Vector2i(15, 15), Vector2i(14, 14), Vector2i(14, 18), Vector2i(13, 17)
	]:
		image.set_pixel(point.x, point.y, Color("#d7b574"))
	for point in [Vector2i(8, 10), Vector2i(9, 13), Vector2i(10, 16), Vector2i(15, 10), Vector2i(14, 13), Vector2i(13, 16)]:
		image.set_pixel(point.x, point.y, Color("#87905f"))
	image.set_pixel(12, 24, Color("#d5b878"))
	image.set_pixel(11, 25, Color("#b18a56"))
	image.set_pixel(13, 25, Color("#b18a56"))
	var crest := TextureRect.new()
	crest.name = "LaurelHouseCrest"
	crest.texture = ImageTexture.create_from_image(image)
	crest.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	crest.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	crest.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	crest.custom_minimum_size = Vector2(56.0, 72.0)
	crest.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	return crest



func _make_armoury_icon(slot: String, rarity: String) -> TextureRect:
	var image := Image.create(24, 24, false, Image.FORMAT_RGBA8)
	image.fill(Color("#171513"))
	var outline := Color("#392f26")
	var metal := Color("#b9a37d")
	var accent := Color("#87936a")
	match rarity:
		"uncommon":
			accent = Color("#87936a")
		"rare":
			accent = Color("#c19a60")
		_:
			accent = Color("#a99b83")
	match slot:
		"weapon":
			image.fill_rect(Rect2i(10, 3, 4, 13), outline)
			image.fill_rect(Rect2i(11, 2, 2, 12), metal)
			image.fill_rect(Rect2i(7, 14, 10, 2), accent)
			image.fill_rect(Rect2i(11, 16, 3, 5), outline)
			image.fill_rect(Rect2i(12, 17, 1, 4), metal)
		"offhandWeapon":
			image.fill_rect(Rect2i(9, 6, 5, 10), outline)
			image.fill_rect(Rect2i(11, 4, 2, 11), metal)
			image.fill_rect(Rect2i(7, 14, 9, 2), accent)
			image.fill_rect(Rect2i(11, 16, 3, 4), outline)
		"head":
			image.fill_rect(Rect2i(4, 7, 16, 9), outline)
			image.fill_rect(Rect2i(6, 6, 12, 8), metal)
			image.fill_rect(Rect2i(3, 14, 18, 3), accent)
			image.fill_rect(Rect2i(9, 10, 7, 2), outline)
		"chest":
			image.fill_rect(Rect2i(5, 5, 14, 15), outline)
			image.fill_rect(Rect2i(7, 6, 10, 12), metal)
			image.fill_rect(Rect2i(9, 8, 6, 2), accent)
			image.fill_rect(Rect2i(10, 11, 4, 6), accent.darkened(0.18))
		"shoulders":
			image.fill_rect(Rect2i(3, 7, 18, 10), outline)
			image.fill_rect(Rect2i(5, 8, 6, 7), metal)
			image.fill_rect(Rect2i(13, 8, 6, 7), metal)
			image.fill_rect(Rect2i(8, 11, 8, 3), accent)
		"waist":
			image.fill_rect(Rect2i(5, 5, 14, 4), outline)
			image.fill_rect(Rect2i(6, 6, 12, 2), accent)
			image.fill_rect(Rect2i(6, 9, 4, 11), metal)
			image.fill_rect(Rect2i(10, 9, 4, 13), outline)
			image.fill_rect(Rect2i(14, 9, 4, 11), metal)
		"legs":
			image.fill_rect(Rect2i(5, 4, 6, 17), outline)
			image.fill_rect(Rect2i(13, 4, 6, 17), outline)
			image.fill_rect(Rect2i(6, 6, 4, 12), metal)
			image.fill_rect(Rect2i(14, 6, 4, 12), metal)
			image.fill_rect(Rect2i(6, 16, 4, 3), accent)
			image.fill_rect(Rect2i(14, 16, 4, 3), accent)
		"shield":
			image.fill_rect(Rect2i(5, 3, 14, 18), outline)
			image.fill_rect(Rect2i(7, 4, 10, 14), metal)
			image.fill_rect(Rect2i(9, 7, 6, 8), accent)
			image.fill_rect(Rect2i(11, 5, 2, 12), outline)
		_:
			image.fill_rect(Rect2i(7, 4, 10, 16), outline)
			image.fill_rect(Rect2i(9, 6, 6, 12), metal)
	var icon := TextureRect.new()
	icon.name = "ArmouryIcon"
	icon.texture = ImageTexture.create_from_image(image)
	icon.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	icon.custom_minimum_size = Vector2(40.0, 40.0)
	return icon

func _equipment_modifier_summary(modifiers: Dictionary) -> String:
	var keys: Array = modifiers.keys()
	keys.sort()
	var entries := PackedStringArray()
	for key in keys:
		var amount := int(modifiers[key])
		if amount == 0:
			continue
		var sign := "+" if amount > 0 else ""
		entries.append("%s %s" % [sign + str(amount), str(key).replace("_", " ").to_upper()])
	return " · ".join(entries) if not entries.is_empty() else "NO ATTRIBUTE CHANGE"

func _build_estate_view() -> void:
	_view_container.add_child(_section_heading("THE LUDUS", "A place of discipline, ambition, rivalry and memory."))
	var hero := PanelContainer.new()
	hero.custom_minimum_size = Vector2(0.0, 126.0)
	hero.add_theme_stylebox_override("panel", _panel_style(Color("#30251f"), Color("#8b6b43"), 0))
	_view_container.add_child(hero)
	var inside := HBoxContainer.new()
	inside.add_theme_constant_override("separation", 18)
	hero.add_child(_with_margin(inside, 14, 10))
	inside.add_child(_make_house_crest())

	var identity := VBoxContainer.new()
	identity.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	identity.add_theme_constant_override("separation", 4)
	inside.add_child(identity)
	identity.add_child(_label("HOUSE STANDARD · PALAESTRA", 9, Color("#b08b55"), true))
	identity.add_child(_label("THE HOUSE OF THE LAUREL", 20, Color("#e6d4b1"), true))
	identity.add_child(_label("Its walls remember every triumph, wound and name.", 10, Color("#c6b69c")))
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 16)
	identity.add_child(summary)
	var metrics := [
		_metric("ROSTER", str(campaign.state.get("roster", []).size())),
		_metric("HOUSE RENOWN", str(campaign.state.get("renown", 0))),
		_metric("MORALE", str(campaign.state.get("morale", 50)) + "%")
	]
	for index in range(metrics.size()):
		if index > 0:
			var divider := ColorRect.new()
			divider.color = Color("#786043")
			divider.custom_minimum_size = Vector2(1.0, 28.0)
			divider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
			summary.add_child(divider)
		summary.add_child(metrics[index])

	var actions := VBoxContainer.new()
	actions.custom_minimum_size = Vector2(188.0, 0.0)
	actions.add_theme_constant_override("separation", 6)
	actions.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	inside.add_child(actions)
	var arena_button := _button("ENTER THE ARENA", Color("#7b3737"))
	arena_button.custom_minimum_size = Vector2(168.0, 34.0)
	arena_button.pressed.connect(show_view.bind("arena"))
	actions.add_child(arena_button)
	var train_button := _button("TRAIN THE ROSTER", Color("#526044"))
	train_button.custom_minimum_size = Vector2(168.0, 34.0)
	train_button.pressed.connect(show_view.bind("training"))
	actions.add_child(train_button)
	var stables_button := _button("VISIT THE STABLES", Color("#745538"))
	stables_button.custom_minimum_size = Vector2(188.0, 34.0)
	stables_button.pressed.connect(show_view.bind("stables"))
	actions.add_child(stables_button)

	var yard_view = YARD_SCRIPT.new()
	yard_view.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	yard_view.custom_minimum_size = Vector2(680, 266)
	yard_view.populate(campaign.state.get("roster", []), database.sprites, str(campaign.state.get("season", "spring")), str(campaign.state.get("weather", "clear")))
	_view_container.add_child(yard_view)
	var columns := HBoxContainer.new()
	columns.add_theme_constant_override("separation", 10)
	_view_container.add_child(columns)
	columns.add_child(_info_card("THE SCHOOL", "Sixteen fighting doctrines. Three hundred and fifty specialization nodes. Every school has its own equipment and combat identity.", Color("#465347")))
	columns.add_child(_info_card("THE HOUSEHOLD", "Trust, admiration, resentment, adoption, earned honours and the memory of champions shape a house beyond the arena.", Color("#4a3b37")))
	columns.add_child(_info_card("THE CAMPAIGN", "The calendar advances by weeks. Weather, food, recovery, training and rival houses belong to the living campaign.", Color("#4d4536")))
	_view_container.add_child(_label("RECENT CHRONICLE", 12, Color("#b08b55"), true))
	var events: Array = campaign.state.get("eventLog", [])
	var recent := PackedStringArray()
	for event in events.slice(maxi(0, events.size() - 3), events.size()):
		recent.append(str(event))
	_view_container.add_child(_label("   ·   ".join(recent) if not recent.is_empty() else "No events recorded.", 12, Color("#c7b99f")))

func _build_ludus_view() -> void:
	var ludus_view = LUDUS_SCENE_SCRIPT.instantiate()
	ludus_view.name = "NativeLudusPreview"
	ludus_view.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ludus_view.size_flags_vertical = Control.SIZE_EXPAND_FILL
	ludus_view.connect("navigation_requested", Callable(self, "_on_ludus_navigation_requested"))
	ludus_view.connect("advance_week_requested", Callable(self, "_on_advance_week"))
	_view_container.add_child(ludus_view)
	ludus_view.call("configure_campaign_state", campaign.state, database.sprites)


func _on_ludus_navigation_requested(view_id: String) -> void:
	var reachable_views: Array[String] = [
		"estate", "roster", "training", "arena", "skills",
		"improvements", "market", "stables", "rivals", "legacy", "architect", "sanctuary", "hall"
	]
	if view_id in reachable_views:
		show_view(view_id)


func _build_architect_view() -> void:
	_view_container.add_child(_section_heading("THE ARCHITECT", "Commission optional Ludus buildings, training stations and larger practice grounds. Every purchase changes the estate."))
	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	_view_container.add_child(actions)
	var return_button := _button("RETURN TO THE LUDUS", Color("#665136"))
	return_button.pressed.connect(show_view.bind("ludus"))
	actions.add_child(return_button)
	var improvements_button := _button("HOUSE UPGRADES", Color("#526044"))
	improvements_button.pressed.connect(show_view.bind("improvements"))
	actions.add_child(improvements_button)
	var commissioned_buildings: Dictionary = campaign.state.get("ludusBuildings", {})
	if int(commissioned_buildings.get("sanctuary", 0)) > 0:
		var sanctuary_button := _button("ENTER THE SANCTUARY", Color("#665136"))
		sanctuary_button.pressed.connect(show_view.bind("sanctuary"))
		actions.add_child(sanctuary_button)
	if bool(campaign.state.get("legacy", {}).get("hall", {}).get("built", false)):
		var hall_button := _button("ENTER HALL OF CHAMPIONS", Color("#745538"))
		hall_button.pressed.connect(show_view.bind("hall"))
		actions.add_child(hall_button)

	var capacity := campaign.get_roster_capacity()
	var housed := campaign.get_housed_fighter_count()
	var yard_level := int(campaign.state.get("yardExpansionLevel", 0))
	var buildings: Dictionary = campaign.state.get("ludusBuildings", {})
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 18)
	_view_container.add_child(summary)
	summary.add_child(_metric("HOUSE FUNDS", "%d DENARII" % int(campaign.state.get("denarii", 0))))
	summary.add_child(_metric("GLADIATORS HOUSED", "%d / 50" % housed))
	summary.add_child(_metric("CURRENT CAPACITY", str(capacity)))
	summary.add_child(_metric("YARD WORKS", "%d / 7" % yard_level))

	var plans: Dictionary = database.catalog.get("ludusConstruction", {})
	var expansion: Dictionary = plans.get("yardExpansion", {})
	var expansion_costs: Array = expansion.get("costs", [])
	var next_expansion_cost := int(expansion_costs[yard_level]) if yard_level < expansion_costs.size() else 0
	var next_capacity := mini(50, capacity + 5)
	var yard_panel := PanelContainer.new()
	yard_panel.name = "ArchitectYardExpansion"
	yard_panel.add_theme_stylebox_override("panel", _panel_style(Color("#302922"), Color("#9b7047"), 0))
	_view_container.add_child(yard_panel)
	var yard_row := HBoxContainer.new()
	yard_row.add_theme_constant_override("separation", 12)
	yard_panel.add_child(_with_margin(yard_row, 12, 9))
	var yard_info := VBoxContainer.new()
	yard_info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	yard_row.add_child(yard_info)
	yard_info.add_child(_label("EXPAND THE TRAINING COURTYARD", 14, Color("#ead8b6"), true))
	yard_info.add_child(_label("CAPACITY %d → %d · EACH PLAN ADDS FIVE HOUSING PLACES · MAXIMUM 50" % [
		capacity, next_capacity
	], 10, Color("#b8aa91")))
	var yard_label := "MAXIMUM CAPACITY" if capacity >= 50 else "EXTEND · %d DEN." % next_expansion_cost
	if capacity < 50 and yard_level < expansion_costs.size() and int(campaign.state.get("denarii", 0)) < next_expansion_cost:
		yard_label = "NEED %d" % next_expansion_cost
	var yard_button := _button(yard_label, Color("#745538"))
	yard_button.disabled = capacity >= 50 or yard_level >= expansion_costs.size() or int(campaign.state.get("denarii", 0)) < next_expansion_cost
	if not yard_button.disabled:
		yard_button.pressed.connect(_on_purchase_yard_expansion)
	yard_row.add_child(yard_button)

	var scroll := ScrollContainer.new()
	scroll.name = "ArchitectPlansScroll"
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.name = "ArchitectPlans"
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 7)
	scroll.add_child(list)

	var facilities: Dictionary = plans.get("facilities", {})
	var facility_order: Array[String] = [
		"sanctuary", "privateChambers", "hallOfChampions",
		"palusLine", "logCarry", "footworkLanes", "shieldWall"
	]
	for facility_id in facility_order:
		var facility: Dictionary = facilities.get(facility_id, {})
		if facility.is_empty():
			continue
		var level := clampi(int(buildings.get(facility_id, 0)), 0, int(facility.get("maxLevel", 1)))
		var costs: Array = facility.get("costs", [])
		var max_level := mini(int(facility.get("maxLevel", costs.size())), costs.size())
		var at_cap := level >= max_level
		var price := int(costs[level]) if not at_cap else 0
		var panel := PanelContainer.new()
		panel.name = "ArchitectPlan_%s" % facility_id
		panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#66523a"), 0))
		list.add_child(panel)
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 12)
		panel.add_child(_with_margin(row, 11, 7))
		var info := VBoxContainer.new()
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(info)
		info.add_child(_label("%s · %s" % [str(facility.get("name", facility_id)), str(facility.get("category", "Ludus"))], 13, Color("#ead8b6"), true))
		info.add_child(_label("BUILT %d / %d · %s" % [level, max_level, str(facility.get("description", ""))], 10, Color("#b8aa91")))
		var buy_label := "COMPLETED" if at_cap else "COMMISSION · %d DEN." % price
		if not at_cap and int(campaign.state.get("denarii", 0)) < price:
			buy_label = "NEED %d" % price
		var buy := _button(buy_label, Color("#526044"))
		buy.disabled = at_cap or int(campaign.state.get("denarii", 0)) < price
		if not at_cap:
			buy.pressed.connect(_on_purchase_ludus_facility.bind(facility_id))
		row.add_child(buy)

	var chamber_count := int(buildings.get("privateChambers", 0))
	var assignments: Dictionary = campaign.state.get("privateChamberAssignments", {})
	var room_panel := PanelContainer.new()
	room_panel.name = "ArchitectPrivateRoomAssignments"
	room_panel.add_theme_stylebox_override("panel", _panel_style(Color("#26221d"), Color("#80613d"), 0))
	list.add_child(room_panel)
	var room_list := VBoxContainer.new()
	room_list.add_theme_constant_override("separation", 5)
	room_panel.add_child(_with_margin(room_list, 11, 8))
	room_list.add_child(_label("ASSIGN PRIVATE CHAMBERS", 13, Color("#ead8b6"), true))
	room_list.add_child(_label("%d rooms commissioned · %d occupied · choose each occupant yourself." % [
		chamber_count, assignments.size()
	], 10, Color("#b8aa91")))
	for fighter in campaign.state.get("roster", []):
		if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
			continue
		var fighter_id := str(fighter.get("id", ""))
		var assigned := assignments.has(fighter_id)
		var fighter_row := HBoxContainer.new()
		fighter_row.add_theme_constant_override("separation", 10)
		room_list.add_child(fighter_row)
		var fighter_label := _label(str(fighter.get("name", "Gladiator")) + (" · ROOM %d" % (int(assignments[fighter_id]) + 1) if assigned else " · NO PRIVATE ROOM"), 10, Color("#d8c7a0"))
		fighter_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		fighter_row.add_child(fighter_label)
		var assign_label := "VACATE" if assigned else "ASSIGN ROOM"
		if not assigned and chamber_count <= 0:
			assign_label = "NO ROOMS"
		elif not assigned and chamber_count <= assignments.size():
			assign_label = "NO VACANCY"
		var assign_button := _button(assign_label, Color("#665136") if assigned else Color("#526044"))
		assign_button.disabled = not assigned and (chamber_count <= assignments.size())
		if assigned:
			assign_button.pressed.connect(_on_unassign_private_chamber.bind(fighter_id))
		else:
			assign_button.pressed.connect(_on_assign_private_chamber.bind(fighter_id))
		fighter_row.add_child(assign_button)


func _on_purchase_ludus_facility(facility_id: String) -> void:
	var result: Dictionary = campaign.purchase_ludus_facility(facility_id, database.catalog)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var messages := {
			"funds": "Commissioning that facility requires %d denarii." % int(result.get("cost", 0)),
			"max-level": "That facility is already at its maximum level."
		}
		campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "That facility cannot be commissioned right now.")))
		campaign.save_campaign()
	show_view("architect")


func _on_purchase_yard_expansion() -> void:
	var result: Dictionary = campaign.purchase_yard_expansion(database.catalog)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var messages := {
			"funds": "Expanding the courtyard requires %d denarii." % int(result.get("cost", 0)),
			"capacity-reached": "Housing capacity is already at the maximum of 50.",
			"max-level": "The courtyard cannot be expanded any further."
		}
		campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "The courtyard cannot be expanded right now.")))
		campaign.save_campaign()
	show_view("architect")


func _on_assign_private_chamber(fighter_id: String) -> void:
	var result: Dictionary = campaign.assign_private_chamber(fighter_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var messages := {
			"no-private-chambers": "No private chambers have been commissioned yet.",
			"no-vacant-chamber": "Every private chamber is occupied.",
			"fighter-not-eligible": "That gladiator cannot receive a private chamber.",
			"already-assigned": "That gladiator already has a private chamber."
		}
		campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "A private chamber cannot be assigned right now.")))
		campaign.save_campaign()
	show_view("architect")


func _on_unassign_private_chamber(fighter_id: String) -> void:
	var result: Dictionary = campaign.unassign_private_chamber(fighter_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		campaign.state["eventLog"].append("That gladiator has no private chamber to vacate.")
		campaign.save_campaign()
	show_view("architect")


func _build_stables_view() -> void:
	var stable_data: Dictionary = database.catalog.get("upgrades", {}).get("stable", {})
	var stable_level := clampi(int(campaign.state.get("upgrades", {}).get("stable", 0)), 0, int(stable_data.get("maxLevel", 3)))
	_view_container.add_child(_section_heading("THE STABLES", "A separate wing of the ludus, reached from the courtyard and entered as its own place."))

	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	_view_container.add_child(actions)
	var back_button := _button("RETURN TO THE LUDUS", Color("#665136"))
	back_button.pressed.connect(show_view.bind("estate"))
	actions.add_child(back_button)
	var improvements_button := _button("HOUSE IMPROVEMENTS", Color("#526044"))
	improvements_button.pressed.connect(show_view.bind("improvements"))
	actions.add_child(improvements_button)

	var status_panel := PanelContainer.new()
	status_panel.name = "StableFacilityStatus"
	status_panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#80613d"), 0))
	_view_container.add_child(status_panel)
	var status_row := HBoxContainer.new()
	status_row.add_theme_constant_override("separation", 18)
	status_panel.add_child(_with_margin(status_row, 12, 8))
	status_row.add_child(_metric("FACILITY", "NOT BUILT" if stable_level <= 0 else "OPERATIONAL"))
	status_row.add_child(_metric("BUILDING TIER", "%d / %d" % [stable_level, int(stable_data.get("maxLevel", 3))]))
	status_row.add_child(_metric("HOUSE FUNDS", "%d DENARII" % int(campaign.state.get("denarii", 0))))
	var stable_costs: Array = stable_data.get("costs", [])
	var next_cost := int(stable_costs[stable_level]) if stable_level < stable_costs.size() else 0
	var upgrade_text := "MAXIMUM TIER REACHED" if next_cost <= 0 else "NEXT WORKS · %d DENARII" % next_cost
	status_row.add_child(_metric("NEXT IMPROVEMENT", upgrade_text))

	if stable_level <= 0:
		var notice := _label("The stable site is reserved but has not been built. Commission its first tier from House Improvements.", 11, Color("#c58b72"))
		notice.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_view_container.add_child(notice)
	else:
		var notice := _label("The stable building is open. Its architecture and fittings reflect the current facility tier.", 11, Color("#b8aa91"))
		notice.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_view_container.add_child(notice)

	var viewport_scroll := ScrollContainer.new()
	viewport_scroll.name = "StableInteriorScroll"
	viewport_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	viewport_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	viewport_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_view_container.add_child(viewport_scroll)
	var stable_scene: Control = STABLES_SCRIPT.new()
	stable_scene.name = "StablesInterior"
	stable_scene.custom_minimum_size = Vector2(960.0, 540.0)
	stable_scene.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stable_scene.call("configure_stable", stable_level)
	viewport_scroll.add_child(stable_scene)

	var registry_note := _label("The native campaign does not yet store owned mounts or horse assignments; this screen shows the stable itself without inventing animals or capacity.", 10, Color("#9f927d"))
	registry_note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_view_container.add_child(registry_note)

func _build_roster_view() -> void:
	_view_container.add_child(_section_heading("THE GLADIATORS", "Every name is a life in the house: school, scars, loyalty, victories and the equipment carried into the sand."))
	var housed_count := campaign.get_housed_fighter_count()
	var housing_capacity := campaign.get_roster_capacity()
	_view_container.add_child(_label("LUDUS HOUSING · %d / %d · COMMISSION COURTYARD SPACE FROM THE ARCHITECT" % [housed_count, housing_capacity], 11, Color("#b08b55"), true))
	var recruit_label := "RECRUIT A PUGILIST · 70 DENARII"
	if housed_count >= housing_capacity:
		recruit_label = "LUDUS FULL"
	elif int(campaign.state.get("denarii", 0)) < 70:
		recruit_label = "NEED 70"
	var recruit := _button(recruit_label, Color("#526044"))
	recruit.disabled = housed_count >= housing_capacity or int(campaign.state.get("denarii", 0)) < 70
	if housed_count >= housing_capacity:
		recruit.tooltip_text = "Commission courtyard space from the architect to house another gladiator."
	elif int(campaign.state.get("denarii", 0)) < 70:
		recruit.tooltip_text = "Recruiting a pugilist costs 70 denarii."
	recruit.pressed.connect(_on_recruit)
	_view_container.add_child(recruit)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.add_theme_constant_override("separation", 8)
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(list)
	var equipment_catalog: Dictionary = database.catalog.get("equipment", {})
	for fighter in campaign.state.get("roster", []):
		var fighter_id := str(fighter.get("id", "unknown"))
		var class_id := str(fighter.get("classId", "murmillo"))
		var class_data: Dictionary = database.school_info(class_id)
		var panel := PanelContainer.new()
		panel.name = "RosterFighter_%s" % fighter_id
		panel.custom_minimum_size = Vector2(0.0, 178.0)
		panel.add_theme_stylebox_override("panel", _panel_style(Color("#25211d"), Color("#80613d"), 0))
		list.add_child(panel)
		var body := HBoxContainer.new()
		body.add_theme_constant_override("separation", 12)
		panel.add_child(_with_margin(body, 8, 6))

		var portrait_frame := PanelContainer.new()
		portrait_frame.name = "RosterPortrait_%s" % fighter_id
		portrait_frame.custom_minimum_size = Vector2(144.0, 164.0)
		portrait_frame.add_theme_stylebox_override("panel", _panel_style(Color("#171513"), Color("#685239"), 0))
		body.add_child(portrait_frame)
		var portrait = SPRITE_VIEW_SCRIPT.new()
		portrait.configure(fighter, database.sprites, false, false, 4, "guard", false)
		portrait_frame.add_child(portrait)

		# Left centre: the fighter's identity, signature condition and equipped kit.
		var dossier := VBoxContainer.new()
		dossier.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		dossier.add_theme_constant_override("separation", 5)
		body.add_child(dossier)
		var identity := HBoxContainer.new()
		identity.add_theme_constant_override("separation", 12)
		dossier.add_child(identity)
		var identity_text := VBoxContainer.new()
		identity_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		identity_text.add_theme_constant_override("separation", 1)
		identity.add_child(identity_text)
		identity_text.add_child(_label(str(class_data.get("name", class_id)).to_upper() + " · " + str(class_data.get("style", "DOCTRINE")).to_upper(), 9, Color("#b18b57"), true))
		identity_text.add_child(_label(str(fighter.get("name", "Unnamed")), 19, Color("#ead8b6"), true))
		identity_text.add_child(_label("%s BUILD  ·  LEVEL %d  ·  RECORD %s" % [
			str(fighter.get("physique", "athletic")).to_upper(),
			int(fighter.get("level", 1)),
			str(fighter.get("record", "0–0"))
		], 9, Color("#aaa08d")))
		var condition := "FIT FOR THE SAND"
		var condition_color := Color("#87936a")
		if bool(fighter.get("fallen", false)):
			condition = "FALLEN · REMEMBERED"
			condition_color = Color("#a66c5d")
		elif bool(fighter.get("freed", false)):
			condition = "FREED"
			condition_color = Color("#a98a5d")
		elif bool(fighter.get("executed", false)):
			condition = "EXECUTED"
			condition_color = Color("#a66c5d")
		elif int(fighter.get("injured", 0)) > 0:
			condition = "RECOVERING · %d DAYS" % int(fighter.get("injured", 0))
			condition_color = Color("#c28b61")
		elif int(fighter.get("hp", 0)) < int(fighter.get("maxHp", 1)):
			condition = "WOUNDED"
			condition_color = Color("#c28b61")
		var max_hp := maxi(1, int(fighter.get("maxHp", 1)))
		var hp := int(fighter.get("hp", 0))
		var health_row := HBoxContainer.new()
		health_row.add_theme_constant_override("separation", 10)
		dossier.add_child(health_row)
		var health_caption := _label("VITALITY", 9, Color("#a98a5d"), true)
		health_caption.custom_minimum_size = Vector2(54.0, 0.0)
		health_row.add_child(health_caption)
		var health_bar := ProgressBar.new()
		health_bar.name = "RosterHealth_%s" % fighter_id
		health_bar.min_value = 0.0
		health_bar.max_value = float(max_hp)
		health_bar.value = clampf(float(hp), 0.0, float(max_hp))
		health_bar.show_percentage = false
		health_bar.custom_minimum_size = Vector2(0.0, 10.0)
		health_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		health_bar.add_theme_stylebox_override("background", _panel_style(Color("#171513"), Color("#4b4032"), 0))
		var hp_ratio := health_bar.value / health_bar.max_value
		var health_fill := StyleBoxFlat.new()
		health_fill.bg_color = Color("#87936a") if hp_ratio >= 0.65 else Color("#b18a56") if hp_ratio >= 0.3 else Color("#9b5148")
		health_fill.set_corner_radius_all(0)
		health_bar.add_theme_stylebox_override("fill", health_fill)
		health_row.add_child(health_bar)
		health_row.add_child(_label("%d / %d" % [hp, max_hp], 10, Color("#e0cfad"), true))
		var gear: Dictionary = fighter.get("gear", {})
		var equipped_names := PackedStringArray()
		for item_id in gear.values():
			var equipment_id := str(item_id)
			if equipment_catalog.has(equipment_id):
				equipped_names.append(str(equipment_catalog[equipment_id].get("name", equipment_id)))
		var equipment_text := "BARE KIT" if equipped_names.is_empty() else " · ".join(equipped_names.slice(0, 4))
		var equipment_label := _label("EQUIPPED  ·  " + equipment_text, 9, Color("#b8aa91"))
		equipment_label.clip_text = true
		dossier.add_child(equipment_label)
		var active_wound: Dictionary = campaign.normalize_acute_injury(fighter.get("acuteInjury", {}))
		if not active_wound.is_empty():
			var wound_summary := "%s · %s · %d DAYS · %s −%d" % [
				str(active_wound.get("name", "WOUND")).to_upper(),
				str(active_wound.get("severityLabel", "MILD")).to_upper(),
				int(active_wound.get("daysRemaining", 0)),
				str(active_wound.get("stat", "ATTRIBUTE")).to_upper(),
				int(active_wound.get("temporaryPenalty", 0))
			]
			dossier.add_child(_label(wound_summary, 9, Color("#c28b61"), true))

		# Middle right: all six attributes are grouped in a bounded bronze panel.
		var stats_panel := PanelContainer.new()
		stats_panel.name = "RosterAttributes_%s" % fighter_id
		stats_panel.custom_minimum_size = Vector2(330.0, 0.0)
		stats_panel.add_theme_stylebox_override("panel", _panel_style(Color("#302a23"), Color("#655038"), 0))
		body.add_child(stats_panel)
		var stats := GridContainer.new()
		stats.columns = 3
		stats.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		stats.add_theme_constant_override("h_separation", 12)
		stats.add_theme_constant_override("v_separation", 8)
		stats_panel.add_child(_with_margin(stats, 8, 10))
		for stat in [
			["STRENGTH", "strength"], ["TECHNIQUE", "technique"], ["DEFENCE", "defense"],
			["ENDURANCE", "endurance"], ["AGILITY", "agility"], ["DISCIPLINE", "discipline"]
		]:
			var effective_value := maxi(0, int(fighter.get(str(stat[1]), 0)) - campaign.injury_stat_penalty(fighter, str(stat[1])))
			var stat_metric := _metric(str(stat[0]), str(effective_value))
			stat_metric.custom_minimum_size = Vector2(90.0, 0.0)
			stat_metric.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			stats.add_child(stat_metric)

		# Far right: current condition, career standing and the two contextual shortcuts.
		var career_panel := PanelContainer.new()
		career_panel.name = "RosterCareer_%s" % fighter_id
		career_panel.custom_minimum_size = Vector2(214.0, 0.0)
		career_panel.add_theme_stylebox_override("panel", _panel_style(Color("#29241e"), Color("#574633"), 0))
		body.add_child(career_panel)
		var career := VBoxContainer.new()
		career.add_theme_constant_override("separation", 5)
		career_panel.add_child(_with_margin(career, 8, 8))
		var condition_label := _label(condition, 9, condition_color, true)
		condition_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		career.add_child(condition_label)
		var career_metrics := HBoxContainer.new()
		career_metrics.add_theme_constant_override("separation", 12)
		career.add_child(career_metrics)
		career_metrics.add_child(_metric("LOYALTY", "%d%%" % int(fighter.get("loyalty", 50))))
		career_metrics.add_child(_metric("SKILL POINTS", str(int(fighter.get("skillPoints", 0)))))
		var active_fighter := not bool(fighter.get("fallen", false)) and not bool(fighter.get("freed", false)) and not bool(fighter.get("executed", false))
		var actions := HBoxContainer.new()
		actions.add_theme_constant_override("separation", 6)
		career.add_child(actions)
		var doctrine_button := _button("DOCTRINES", Color("#665136"))
		doctrine_button.custom_minimum_size = Vector2(88.0, 30.0)
		doctrine_button.disabled = not active_fighter
		doctrine_button.pressed.connect(_on_open_fighter_skills.bind(fighter_id))
		actions.add_child(doctrine_button)
		var equipment_button := _button("EQUIPMENT", Color("#526044"))
		equipment_button.custom_minimum_size = Vector2(88.0, 30.0)
		equipment_button.disabled = not active_fighter
		equipment_button.pressed.connect(_on_open_fighter_market.bind(fighter_id))
		actions.add_child(equipment_button)
		var relationship_button := _button("BONDS & HISTORY", Color("#665136"))
		relationship_button.custom_minimum_size = Vector2(184.0, 29.0)
		relationship_button.pressed.connect(_on_open_fighter_relationships.bind(fighter_id))
		career.add_child(relationship_button)
		var wound: Dictionary = campaign.normalize_acute_injury(fighter.get("acuteInjury", {}))
		if active_fighter and not wound.is_empty():
			var treatment_cost := campaign.acute_injury_treatment_cost(wound)
			var treatment_label := "MEDICUS · %s · %d D" % [str(wound.get("treatmentName", "TREAT WOUND")).to_upper(), treatment_cost]
			if int(campaign.state.get("denarii", 0)) < treatment_cost:
				treatment_label = "NEED %d D" % treatment_cost
			var treatment_button := _button(treatment_label, Color("#74513a"))
			treatment_button.custom_minimum_size = Vector2(184.0, 28.0)
			treatment_button.disabled = combat.is_active() or int(campaign.state.get("denarii", 0)) < treatment_cost
			treatment_button.pressed.connect(_on_treat_fighter_injury.bind(fighter_id))
			career.add_child(treatment_button)
		var scars: Array = fighter.get("scars", [])
		for scar_index in range(scars.size()):
			var scar_value: Variant = scars[scar_index]
			if scar_value is Dictionary and active_fighter and not bool(scar_value.get("rehabilitated", false)):
				var scar_cost := campaign.scar_rehabilitation_cost()
				var scar_label := "REHAB · %s · %d D" % [str(scar_value.get("name", "SCAR")).to_upper(), scar_cost]
				if int(campaign.state.get("denarii", 0)) < scar_cost:
					scar_label = "NEED %d D" % scar_cost
				var scar_button := _button(scar_label, Color("#526044"))
				scar_button.custom_minimum_size = Vector2(184.0, 28.0)
				scar_button.disabled = combat.is_active() or int(campaign.state.get("denarii", 0)) < scar_cost
				scar_button.pressed.connect(_on_rehabilitate_fighter_scar.bind(fighter_id, scar_index))
				career.add_child(scar_button)

func _build_relationship_history_view() -> void:
	_view_container.add_child(_section_heading("BONDS & SHARED HISTORY", "Friendship, rivalry, trust and debt are built through shared events. Household loyalty and fear remain separate."))
	var roster: Array = campaign.state.get("roster", [])
	if roster.is_empty():
		_view_container.add_child(_label("No gladiator records are available.", 11, Color("#b8aa91")))
		return
	var navigation := HBoxContainer.new()
	navigation.add_theme_constant_override("separation", 9)
	_view_container.add_child(navigation)
	var back := _button("RETURN TO ROSTER", Color("#665136"))
	back.pressed.connect(show_view.bind("roster"))
	navigation.add_child(back)
	var selector := OptionButton.new()
	selector.name = "RelationshipFighterSelector"
	selector.custom_minimum_size = Vector2(250, 32)
	var selected_index := 0
	for index in range(roster.size()):
		var roster_fighter: Dictionary = roster[index]
		var roster_id := str(roster_fighter.get("id", ""))
		selector.add_item(str(roster_fighter.get("name", "Gladiator")))
		selector.set_item_metadata(index, roster_id)
		if roster_id == _selected_relationship_fighter_id:
			selected_index = index
	selector.select(selected_index)
	_selected_relationship_fighter_id = str(selector.get_item_metadata(selected_index))
	selector.item_selected.connect(_on_relationship_fighter_selected.bind(selector))
	navigation.add_child(selector)
	var fighter := _fighter_by_id(_selected_relationship_fighter_id)
	if fighter.is_empty():
		fighter = roster[0]
		_selected_relationship_fighter_id = str(fighter.get("id", ""))
	var condition := "FALLEN" if bool(fighter.get("fallen", false)) else "FREED" if bool(fighter.get("freed", false)) else "EXECUTED" if bool(fighter.get("executed", false)) else "ACTIVE"
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 18)
	_view_container.add_child(summary)
	summary.add_child(_metric("GLADIATOR", str(fighter.get("name", "Unknown"))))
	summary.add_child(_metric("RECORD", str(fighter.get("record", "0–0"))))
	summary.add_child(_metric("STATUS", condition))
	var relationships: Array[Dictionary] = campaign.get_fighter_relationships(_selected_relationship_fighter_id)
	var active_relationships: Array[Dictionary] = []
	var former_relationships: Array[Dictionary] = []
	for relationship in relationships:
		if bool(relationship.get("active", false)):
			active_relationships.append(relationship)
		else:
			former_relationships.append(relationship)
	_view_container.add_child(_section_heading("CLOSEST ACTIVE BONDS", "The three strongest current ties. Each relationship is reciprocal and carries its own recent event history."))
	var active_list := VBoxContainer.new()
	active_list.name = "ActiveRelationshipHistory"
	active_list.add_theme_constant_override("separation", 8)
	_view_container.add_child(active_list)
	for index in range(mini(3, active_relationships.size())):
		_add_relationship_history_card(active_list, active_relationships[index])
	if active_relationships.is_empty():
		active_list.add_child(_label("No active bonds yet. Shared station drills can build respect; arena rescues and team victories leave lasting memories.", 10, Color("#b8aa91")))
	if active_relationships.size() > 3:
		active_list.add_child(_label("%d additional active bonds remain in the roster record." % (active_relationships.size() - 3), 9, Color("#b08b55")))
	if not former_relationships.is_empty():
		_view_container.add_child(_section_heading("FORMER COMPANIONS", "A fallen or departed gladiator can remain part of someone's personal history."))
		var former_list := VBoxContainer.new()
		former_list.name = "FormerRelationshipHistory"
		former_list.add_theme_constant_override("separation", 8)
		_view_container.add_child(former_list)
		for relationship in former_relationships.slice(0, 3):
			_add_relationship_history_card(former_list, relationship)


func _add_relationship_history_card(container: VBoxContainer, relationship: Dictionary) -> void:
	var bond: Dictionary = relationship.get("bond", {})
	var partner_id := str(relationship.get("partnerId", "unknown"))
	var panel := PanelContainer.new()
	panel.name = "RelationshipBond_%s" % partner_id.validate_node_name()
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#6d5637"), 0))
	container.add_child(panel)
	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 6)
	panel.add_child(_with_margin(content, 10, 8))
	var heading := HBoxContainer.new()
	heading.add_theme_constant_override("separation", 12)
	content.add_child(heading)
	var name_label := _label(str(relationship.get("partnerName", "Unknown gladiator")), 13, Color("#ead8b6"), true)
	name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	heading.add_child(name_label)
	var kind := str(bond.get("kind", "acquaintance")).to_upper()
	var kind_color := Color("#82946b") if kind == "FRIEND" else Color("#ad7164") if kind == "RIVAL" else Color("#b08b55")
	heading.add_child(_label("%s · %s" % [kind, str(relationship.get("partnerStatus", "ACTIVE"))], 9, kind_color, true))
	content.add_child(_label("AFFINITY %+d · %d SHARED EVENTS" % [int(bond.get("affinity", 0)), int(bond.get("events", 0))], 9, Color("#b8aa91")))
	var dimensions := GridContainer.new()
	dimensions.name = "RelationshipDimensions_%s" % partner_id.validate_node_name()
	dimensions.columns = 5
	dimensions.add_theme_constant_override("h_separation", 8)
	dimensions.add_theme_constant_override("v_separation", 4)
	content.add_child(dimensions)
	for item in [["TRUST", "trust"], ["RESPECT", "respect"], ["RESENTMENT", "resentment"], ["ADMIRATION", "admiration"], ["OBLIGATION", "obligation"]]:
		var metric_cell := VBoxContainer.new()
		metric_cell.custom_minimum_size = Vector2(88, 0)
		metric_cell.add_child(_label(str(item[0]), 8, Color("#b08b55"), true))
		var value := clampi(int(bond.get(str(item[1]), 50 if str(item[1]) != "resentment" and str(item[1]) != "obligation" else 0)), 0, 100)
		var bar := ProgressBar.new()
		bar.name = "Bond_%s_%s" % [partner_id.validate_node_name(), str(item[1])]
		bar.min_value = 0
		bar.max_value = 100
		bar.value = value
		bar.show_percentage = false
		bar.custom_minimum_size = Vector2(0, 8)
		bar.add_theme_stylebox_override("background", _panel_style(Color("#171513"), Color("#4b4032"), 0))
		var fill := StyleBoxFlat.new()
		fill.bg_color = Color("#a9824f") if str(item[1]) != "resentment" else Color("#98574c")
		fill.set_corner_radius_all(0)
		bar.add_theme_stylebox_override("fill", fill)
		metric_cell.add_child(bar)
		metric_cell.add_child(_label(str(value), 9, Color("#d8c7a0"), true))
		dimensions.add_child(metric_cell)
	var history: Array = bond.get("history", [])
	content.add_child(_label("RECENT SHARED EVENTS", 9, Color("#c4a16b"), true))
	var recent_events: Array = history.slice(maxi(0, history.size() - 4), history.size())
	recent_events.reverse()
	if recent_events.is_empty():
		content.add_child(_label("No shared event recorded yet.", 9, Color("#988d7b")))
	else:
		var event_names := {
			"training_respect": "Shared training built respect",
			"drill_conflict": "A drill ended in conflict",
			"shared_victory": "Won an arena bout together",
			"arena_rescue": "Intervened to protect a companion",
			"betrayal": "A betrayal strained the bond",
			"partner_death": "Remembered a fallen companion",
			"fair_reward": "A fair reward was shared",
			"medicus_care": "Received care during recovery",
			"mentorship": "A lesson deepened the bond"
		}
		for event in recent_events:
			content.add_child(_label("DAY %d · %s · AFFINITY %+d" % [
				int(event.get("day", 1)),
				str(event_names.get(str(event.get("type", "")), str(event.get("type", "Shared event")).replace("_", " ").capitalize())),
				int(event.get("delta", 0))
			], 9, Color("#c8b99d")))


func _on_open_fighter_relationships(fighter_id: String) -> void:
	_selected_relationship_fighter_id = fighter_id
	show_view("relationships")


func _on_relationship_fighter_selected(index: int, selector: OptionButton) -> void:
	if selector == null or index < 0 or index >= selector.item_count:
		return
	_selected_relationship_fighter_id = str(selector.get_item_metadata(index))
	show_view("relationships")


func _on_open_fighter_skills(fighter_id: String) -> void:
	_selected_skill_fighter_id = fighter_id
	show_view("skills")

func _on_open_fighter_market(fighter_id: String) -> void:
	_selected_shop_fighter_id = fighter_id
	show_view("market")

func _build_training_view() -> void:
	_view_container.add_child(_section_heading("THE TRAINING YARD", "Every drill builds a career. Fatigue, injury and hard-earned experience travel with each fighter."))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.name = "TrainingDossierList"
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 8)
	scroll.add_child(list)
	_build_doctore_instruction_panel(list)
	for fighter in campaign.state.get("roster", []):
		var fighter_id := str(fighter.get("id", "unknown"))
		var class_id := str(fighter.get("classId", "murmillo"))
		var class_data: Dictionary = database.school_info(class_id)
		var panel := PanelContainer.new()
		panel.name = "TrainingFighter_%s" % fighter_id
		panel.custom_minimum_size = Vector2(0.0, 244.0)
		panel.add_theme_stylebox_override("panel", _panel_style(Color("#25211d"), Color("#80613d"), 0))
		list.add_child(panel)
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 14)
		panel.add_child(_with_margin(row, 8, 7))
		var recovering := int(fighter.get("injured", 0)) > 0 or int(fighter.get("hp", 1)) < int(fighter.get("maxHp", 1))
		var portrait = SPRITE_VIEW_SCRIPT.new()
		portrait.name = "TrainingPortrait_%s" % fighter_id
		portrait.configure(fighter, database.sprites, false, false, 4, "recover" if recovering else "guard", true)
		row.add_child(portrait)
		var info := VBoxContainer.new()
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		info.add_theme_constant_override("separation", 4)
		row.add_child(info)
		info.add_child(_label("%s  ·  %s" % [str(class_data.get("name", class_id)).to_upper(), str(class_data.get("style", "DOCTRINE")).to_upper()], 9, Color("#b18b57"), true))
		info.add_child(_label(str(fighter.get("name", "Fighter")), 18, Color("#ead8b6"), true))
		info.add_child(_label("%s BUILD  ·  LEVEL %d  ·  %s" % [
			str(fighter.get("physique", "athletic")).to_upper(),
			int(fighter.get("level", 1)),
			str(fighter.get("techniqueName", "TRAINING")).to_upper()
		], 9, Color("#aaa08d")))
		var xp := maxi(0, int(fighter.get("xp", 0)))
		var level := maxi(1, int(fighter.get("level", 1)))
		var xp_target := maxi(1, level * 40)
		var xp_row := HBoxContainer.new()
		xp_row.add_theme_constant_override("separation", 8)
		info.add_child(xp_row)
		xp_row.add_child(_label("EXPERIENCE", 8, Color("#a98a5d"), true))
		var xp_bar := ProgressBar.new()
		xp_bar.name = "TrainingXP_%s" % fighter_id
		xp_bar.min_value = 0.0
		xp_bar.max_value = float(xp_target)
		xp_bar.value = clampf(float(xp), 0.0, float(xp_target))
		xp_bar.show_percentage = false
		xp_bar.custom_minimum_size = Vector2(0.0, 9.0)
		xp_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		xp_bar.add_theme_stylebox_override("background", _panel_style(Color("#171513"), Color("#4b4032"), 0))
		var xp_fill := StyleBoxFlat.new()
		xp_fill.bg_color = Color("#b18a56")
		xp_fill.set_corner_radius_all(0)
		xp_bar.add_theme_stylebox_override("fill", xp_fill)
		xp_row.add_child(xp_bar)
		xp_row.add_child(_label("%d / %d" % [xp, xp_target], 9, Color("#e0cfad"), true))
		var hp := int(fighter.get("hp", 0))
		var max_hp := maxi(1, int(fighter.get("maxHp", 1)))
		var vitality_row := HBoxContainer.new()
		vitality_row.add_theme_constant_override("separation", 8)
		info.add_child(vitality_row)
		vitality_row.add_child(_label("VITALITY", 8, Color("#a98a5d"), true))
		var health_bar := ProgressBar.new()
		health_bar.name = "TrainingHealth_%s" % fighter_id
		health_bar.min_value = 0.0
		health_bar.max_value = float(max_hp)
		health_bar.value = clampf(float(hp), 0.0, float(max_hp))
		health_bar.show_percentage = false
		health_bar.custom_minimum_size = Vector2(0.0, 9.0)
		health_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		health_bar.add_theme_stylebox_override("background", _panel_style(Color("#171513"), Color("#4b4032"), 0))
		var hp_ratio := health_bar.value / health_bar.max_value
		var health_fill := StyleBoxFlat.new()
		health_fill.bg_color = Color("#87936a") if hp_ratio >= 0.65 else Color("#b18a56") if hp_ratio >= 0.3 else Color("#9b5148")
		health_fill.set_corner_radius_all(0)
		health_bar.add_theme_stylebox_override("fill", health_fill)
		vitality_row.add_child(health_bar)
		vitality_row.add_child(_label("%d / %d" % [hp, max_hp], 9, Color("#e0cfad"), true))
		var career_panel := PanelContainer.new()
		career_panel.custom_minimum_size = Vector2(228.0, 0.0)
		career_panel.add_theme_stylebox_override("panel", _panel_style(Color("#29241e"), Color("#574633"), 0))
		row.add_child(career_panel)
		var career := VBoxContainer.new()
		career.add_theme_constant_override("separation", 7)
		career_panel.add_child(_with_margin(career, 9, 8))
		var is_doctore := fighter_id == str(campaign.state.get("doctore", {}).get("fighterId", ""))
		var condition := "READY FOR DRILL"
		var condition_color := Color("#87936a")
		if is_doctore:
			condition = "DOCTORE · TEACHES HOUSEHOLD"
			condition_color = Color("#c4a16b")
		elif bool(fighter.get("fallen", false)):
			condition = "FALLEN · REMEMBERED"
			condition_color = Color("#a66c5d")
		elif bool(fighter.get("freed", false)):
			condition = "FREED"
			condition_color = Color("#a98a5d")
		elif bool(fighter.get("executed", false)):
			condition = "EXECUTED"
			condition_color = Color("#a66c5d")
		elif int(fighter.get("injured", 0)) > 0:
			condition = "RECOVERING · %d DAYS" % int(fighter.get("injured", 0))
			condition_color = Color("#c28b61")
		elif hp < max_hp:
			condition = "WOUNDED"
			condition_color = Color("#c28b61")
		career.add_child(_label(condition, 9, condition_color, true))
		career.add_child(_metric("SKILL POINTS", str(int(fighter.get("skillPoints", 0)))))
		career.add_child(_metric("CAREER RECORD", str(fighter.get("record", "0–0"))))

		var buildings_value: Variant = campaign.state.get("ludusBuildings", {})
		var buildings: Dictionary = buildings_value if buildings_value is Dictionary else {}
		var current_assignment: Dictionary = campaign.get_training_assignment(fighter_id)
		var current_station_id := str(current_assignment.get("stationId", ""))
		var station_selector := OptionButton.new()
		station_selector.name = "TrainingStation_%s" % fighter_id
		station_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		station_selector.custom_minimum_size = Vector2(0.0, 27.0)
		station_selector.add_item("REST · NO ASSIGNMENT")
		station_selector.set_item_metadata(0, "")
		var selected_station_index := 0
		var station_options: Array[Dictionary] = [
			{"id": "palusLine", "label": "PALUS · TECHNIQUE"},
			{"id": "logCarry", "label": "LOG CARRY · STRENGTH"},
			{"id": "footworkLanes", "label": "FOOTWORK · AGILITY"},
			{"id": "shieldWall", "label": "SHIELD WALL · DEFENCE"}
		]
		for station in station_options:
			var station_id := str(station.get("id", ""))
			var station_level := int(buildings.get(station_id, 0))
			if station_level <= 0:
				continue
			var option_index := station_selector.item_count
			station_selector.add_item("%s · LV %d" % [str(station.get("label", station_id)), station_level])
			station_selector.set_item_metadata(option_index, station_id)
			if station_id == current_station_id:
				selected_station_index = option_index
		station_selector.select(selected_station_index)
		career.add_child(station_selector)

		var assignment_status := "NO SPECIALIST STATION ASSIGNED"
		if is_doctore:
			assignment_status = "INSTRUCTOR · NOT ASSIGNED TO A PUPIL STATION"
		elif not current_assignment.is_empty():
			assignment_status = "%s · %d/%d SESSIONS · FATIGUE %d/3 · %s %d/10" % [
				str(current_assignment.get("stationName", current_station_id)),
				int(current_assignment.get("progress", 0)),
				int(current_assignment.get("requiredSessions", 6)),
				int(current_assignment.get("fatigue", 0)),
				str(current_assignment.get("attribute", "STAT")),
				int(current_assignment.get("statValue", 0))
			]
			if bool(current_assignment.get("atCap", false)):
				assignment_status = "%s · MASTERED" % assignment_status
		var assignment_label := _label(assignment_status, 8, Color("#c4a16b"), true)
		assignment_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		career.add_child(assignment_label)
		var can_practise := not bool(fighter.get("fallen", false)) and not bool(fighter.get("freed", false)) and not bool(fighter.get("executed", false)) and not is_doctore and int(fighter.get("injured", 0)) <= 0 and hp > 0
		var station_button := _button("SET / CHANGE STATION", Color("#745538"))
		station_button.disabled = station_selector.item_count <= 1 and current_station_id.is_empty()
		station_button.disabled = station_button.disabled or is_doctore or (not can_practise and not current_station_id.is_empty() and selected_station_index > 0)
		station_button.pressed.connect(_on_assign_training_station.bind(fighter_id, station_selector))
		career.add_child(station_button)

		var drills_left := campaign.remaining_weekly_drills(fighter_id)
		var drill_label := "DOCTORE · TEACHES HOUSEHOLD" if is_doctore else "FOCUSED DRILL · +12 XP / +4 HP · %d LEFT" % drills_left
		var drill := _button(drill_label, Color("#745538") if is_doctore else Color("#526044"))
		drill.disabled = not can_practise or drills_left <= 0
		if drills_left <= 0:
			drill.tooltip_text = "This fighter has completed their focused drills this week. Advance the week to recover training actions."
		elif is_doctore:
			drill.tooltip_text = "The appointed Doctore teaches the household instead of taking pupil drills."
		elif not can_practise:
			drill.tooltip_text = "This fighter cannot train until they are healthy and available."
		drill.pressed.connect(_on_train_fighter.bind(fighter_id))
		career.add_child(drill)

func _build_arena_view() -> void:
	_view_container.add_child(_section_heading("THE ARENA", "Continuous combat across the full sand. Every gladiator acts, moves, chooses targets and reacts independently."))
	var controls := HBoxContainer.new()
	controls.add_theme_constant_override("separation", 8)
	_view_container.add_child(controls)
	var format_label := _label("FORMAT", 9, Color("#e4ca8f"), true)
	controls.add_child(format_label)
	_arena_format_selector = OptionButton.new()
	_arena_format_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_populate_arena_format_selector()
	controls.add_child(_arena_format_selector)
	var start := _button("BEGIN BOUT", Color("#7b3737"))
	start.disabled = combat.is_active()
	if _eligible_arena_roster().is_empty():
		start.disabled = true
	_arena_start_button = start
	start.pressed.connect(_on_start_bout)
	controls.add_child(start)
	_refresh_arena_start_button()
	if _eligible_arena_roster().is_empty():
		_view_container.add_child(_label("No eligible gladiators are ready. Heal or free up injured/fallen fighters in Training.", 10, Color("#e0b07a")))
	var pause := _button("PAUSE / RESUME", Color("#665136"))
	pause.pressed.connect(_on_toggle_pause)
	controls.add_child(pause)
	_arena_speed_button = _button("SPEED x%d" % _arena_speed, Color("#5a4a33"))
	_arena_speed_button.tooltip_text = "Cycle watch speed (1x/2x/4x). Rewards and simulation outcome are unchanged."
	_arena_speed_button.pressed.connect(_on_cycle_arena_speed)
	controls.add_child(_arena_speed_button)
	var has_format := _arena_format_selector != null and _arena_format_selector.get_selected() >= 0
	var auto_pick := _button("AUTO-PICK", Color("#5a4a33"))
	auto_pick.tooltip_text = "Select the strongest eligible fighters for this format." if has_format else "No arena format is available for the current roster."
	auto_pick.disabled = _eligible_arena_roster().is_empty() or not has_format
	auto_pick.pressed.connect(_on_auto_pick_arena_roster)
	controls.add_child(auto_pick)
	var quick := _button("RESOLVE INSTANTLY", Color("#526044"))
	quick.tooltip_text = "Resolves the bout using the same combat simulation (no RNG shortcut). Rewards are identical to watching." if has_format else "No arena format is available for the current roster."
	quick.disabled = _eligible_arena_roster().is_empty() or not has_format
	quick.pressed.connect(_on_quick_resolution)
	controls.add_child(quick)

	var selection_panel := PanelContainer.new()
	selection_panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#5c4a35"), 8))
	selection_panel.visible = not combat.is_active()
	_arena_deployment_panel = selection_panel
	_view_container.add_child(selection_panel)
	var selection_body := VBoxContainer.new()
	selection_body.add_theme_constant_override("separation", 6)
	selection_panel.add_child(_with_margin(selection_body, 10, 8))
	var selection_title := _label("DEPLOYMENT - CHOOSE YOUR FIGHTERS", 11, Color("#c4a16b"), true)
	selection_body.add_child(selection_title)
	var eligible := _eligible_arena_roster()

	_arena_roster_selector = ItemList.new()
	_arena_roster_selector.custom_minimum_size = Vector2(360, 112)
	_arena_roster_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_arena_roster_selector.select_mode = ItemList.SELECT_MULTI
	_arena_roster_selector.max_columns = 1
	_arena_roster_selector.multi_selected.connect(_on_arena_roster_multi_selected)
	for fighter in eligible:
		var item_index := _arena_roster_selector.item_count
		_arena_roster_selector.add_item("%s  -  %s  -  Lv %d  -  %d/%d HP" % [
			str(fighter.get("name", "Gladiator")),
			str(fighter.get("classId", "unknown")).to_upper(),
			maxi(1, int(fighter.get("level", 1))),
			int(fighter.get("hp", 0)),
			int(fighter.get("maxHp", 1))
		])
		_arena_roster_selector.set_item_metadata(item_index, str(fighter.get("id", "")))
	selection_body.add_child(_arena_roster_selector)
	if not eligible.is_empty():
		var default_count := 1
		if _arena_format_selector != null and _arena_format_selector.get_selected() >= 0:
			default_count = _arena_format_counts(str(_arena_format_selector.get_item_metadata(_arena_format_selector.get_selected()))).x
		_select_default_arena_roster(default_count)
	_arena_reward_preview_label = _label("", 10, Color("#d8c7a2"))
	_arena_reward_preview_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	selection_body.add_child(_arena_reward_preview_label)
	_arena_selection_hint_label = _label("", 10, Color("#b8aa91"))
	_arena_selection_hint_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	selection_body.add_child(_arena_selection_hint_label)
	if _arena_format_selector != null and _arena_format_selector.item_count > 0 and _arena_format_selector.get_selected() >= 0:
		_arena_reward_preview_label.text = _arena_reward_preview(str(_arena_format_selector.get_item_metadata(_arena_format_selector.get_selected())))
	_update_arena_selection_hint()
	if eligible.is_empty():
		selection_body.add_child(_label("No eligible gladiators. Recover injured fighters or recruit a new member of the house.", 11, Color("#c58b72")))
	else:
		selection_body.add_child(_label("Injured, fallen and freed fighters cannot deploy. Rewards scale with format, region and risk.", 10, Color("#b8aa91")))

	var beast_panel := PanelContainer.new()
	beast_panel.add_theme_stylebox_override("panel", _panel_style(Color("#29241f"), Color("#8c6540"), 8))
	beast_panel.visible = not combat.is_active()
	_arena_beast_panel = beast_panel
	_view_container.add_child(beast_panel)
	var beast_body := VBoxContainer.new()
	beast_body.add_theme_constant_override("separation", 6)
	beast_panel.add_child(_with_margin(beast_body, 10, 8))
	beast_body.add_child(_label("BEAST CHALLENGE · ONE CREATURE", 11, Color("#d2a66a"), true))
	beast_body.add_child(_label("%d renown required. Select one eligible gladiator above. This is one independent encounter with normal single-bout settlement." % int(database.beasts.get("requiredRenown", 160)), 10, Color("#c4b49a")))
	var beast_row := HBoxContainer.new()
	beast_row.add_theme_constant_override("separation", 8)
	beast_body.add_child(beast_row)
	_arena_beast_selector = OptionButton.new()
	_arena_beast_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for beast_stage in database.beasts.get("stages", []):
		if not (beast_stage is Dictionary):
			continue
		var beast_index := _arena_beast_selector.item_count
		_arena_beast_selector.add_item(str(beast_stage.get("name", "Arena beast")))
		_arena_beast_selector.set_item_metadata(beast_index, str(beast_stage.get("id", "")))
	if _arena_beast_selector.item_count > 0:
		_arena_beast_selector.select(0)
	_arena_beast_selector.item_selected.connect(_on_arena_beast_selected)
	beast_row.add_child(_arena_beast_selector)
	_arena_beast_start_button = _button("FIGHT BEAST", Color("#8b5738"))
	_arena_beast_start_button.tooltip_text = "Deploy one eligible gladiator against the selected arena beast."
	_arena_beast_start_button.pressed.connect(_on_start_beast_encounter)
	beast_row.add_child(_arena_beast_start_button)
	_arena_beast_hint_label = _label("", 10, Color("#bba88d"))
	_arena_beast_hint_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	beast_body.add_child(_arena_beast_hint_label)
	var hunt_row := HBoxContainer.new()
	hunt_row.add_theme_constant_override("separation", 8)
	beast_body.add_child(hunt_row)
	_beast_hunt_start_button = _button("START 3-STAGE BEAST HUNT", Color("#76502e"))
	_beast_hunt_start_button.tooltip_text = "Challenge the full legacy three-stage card with one gladiator."
	_beast_hunt_start_button.pressed.connect(_on_start_beast_hunt_card)
	hunt_row.add_child(_beast_hunt_start_button)
	_beast_hunt_continue_button = _button("CONTINUE HUNT", Color("#665136"))
	_beast_hunt_continue_button.pressed.connect(_on_continue_beast_hunt_card)
	hunt_row.add_child(_beast_hunt_continue_button)
	_beast_hunt_salve_button = _button("USE MEDICUS SALVE", Color("#526044"))
	_beast_hunt_salve_button.pressed.connect(_on_use_beast_hunt_salve)
	hunt_row.add_child(_beast_hunt_salve_button)
	_beast_hunt_forfeit_button = _button("FORFEIT", Color("#68403b"))
	_beast_hunt_forfeit_button.pressed.connect(_on_forfeit_beast_hunt_card)
	hunt_row.add_child(_beast_hunt_forfeit_button)
	_beast_hunt_hint_label = _label("", 10, Color("#c4b49a"))
	_beast_hunt_hint_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	beast_body.add_child(_beast_hunt_hint_label)
	_refresh_arena_beast_controls()
	_refresh_beast_hunt_controls()

	var command_panel := PanelContainer.new()
	command_panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#514632"), 7))
	_view_container.add_child(command_panel)
	var command_body := VBoxContainer.new()
	command_body.add_theme_constant_override("separation", 5)
	command_panel.add_child(_with_margin(command_body, 10, 7))
	command_body.add_child(_label("LIVE ORDERS · COMMAND ONE GLADIATOR WHILE THE REST OF THE ARENA KEEPS MOVING", 10, Color("#c4a16b"), true))
	var command_row := HBoxContainer.new()
	command_row.add_theme_constant_override("separation", 8)
	command_body.add_child(command_row)
	_arena_command_actor_selector = OptionButton.new()
	_arena_command_actor_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_arena_command_actor_selector.item_selected.connect(_on_arena_command_selection_changed)
	command_row.add_child(_arena_command_actor_selector)
	_arena_command_target_selector = OptionButton.new()
	_arena_command_target_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_arena_command_target_selector.item_selected.connect(_on_arena_command_selection_changed)
	command_row.add_child(_arena_command_target_selector)
	_arena_command_order_selector = OptionButton.new()
	_arena_command_order_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_arena_command_order_selector.item_selected.connect(_on_arena_command_selection_changed)
	for order in [
		["AUTONOMOUS", "autonomous"],
		["ADVANCE", "advance"],
		["RETREAT", "retreat"],
		["GUARD", "guard"],
		["HOLD POSITION", "hold"],
		["DRAW SIDEARM", "sidearm"],
		["RANGED MODE", "ranged"],
		["RELOAD CROSSBOW", "reload"],
		["SIGNATURE SHOT", "signature"]
	]:
		var order_index := _arena_command_order_selector.item_count
		_arena_command_order_selector.add_item(str(order[0]))
		_arena_command_order_selector.set_item_metadata(order_index, str(order[1]))
	_arena_command_order_selector.select(0)
	command_row.add_child(_arena_command_order_selector)
	_arena_command_apply_button = _button("ISSUE ORDER", Color("#665136"))
	_arena_command_apply_button.pressed.connect(_on_assign_arena_order)
	_arena_command_apply_button.disabled = true
	command_row.add_child(_arena_command_apply_button)
	arena_status = _label("The sand is raked. The gates are closed.", 12, Color("#d1bd99"), true)
	_view_container.add_child(arena_status)
	var weather_note: Dictionary = campaign.resolve_arena_weather(database, str(campaign.state.get("selectedRegion", "rome")))
	var weather_name := str(weather_note.get("name", "Clear"))
	var weather_fx := campaign.combat_weather_modifiers({"classId": "murmillo"}, weather_note)
	var weather_hint := "Arena weather: %s. Footing/ranged conditions may affect the bout." % weather_name
	if float(weather_fx.get("slip", 0.0)) > 0.0:
		weather_hint += " Slick ground increases slips."
	if not weather_fx.get("ranged", {}).is_empty():
		weather_hint += " Ranged accuracy is affected."
	_view_container.add_child(_label(weather_hint, 10, Color("#b8aa91")))
	arena_stage = ARENA_SCRIPT.new()
	arena_stage.size_flags_vertical = Control.SIZE_EXPAND_FILL
	arena_stage.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	arena_stage.custom_minimum_size = Vector2(680, 420)
	arena_stage.set_reduced_motion(_reduced_motion)
	var region_id := str(campaign.state.get("selectedRegion", "rome"))
	var week := int(campaign.state.get("week", 1))
	var season_id := "spring" if week <= 13 else "summer" if week <= 26 else "autumn" if week <= 39 else "winter"
	var weather_id := str(campaign.state.get("weather", "clear"))
	arena_stage.set_environment(region_id, season_id, weather_id, database.world)
	_view_container.add_child(arena_stage)
	health_label = _label("Choose your deployment and begin the bout.", 12, Color("#d6c7a9"))
	health_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	health_label.visible = not combat.is_active()
	_view_container.add_child(health_label)
	arena_log = _label("", 12, Color("#b59c78"))
	arena_log.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_view_container.add_child(arena_log)
	if not combat.battle.is_empty():
		var players: Array = combat.battle.get("players", [])
		var enemies: Array = combat.battle.get("enemies", [])
		if not players.is_empty() and not enemies.is_empty():
			if bool(combat.battle.get("teamBattle", false)):
				arena_stage.setup_team_fighters(players, enemies, database.sprites)
			else:
				arena_stage.setup_fighters(players[0], enemies[0], database.sprites)
			arena_stage.update_battle(combat.battle)
			_refresh_arena_hud()
	_refresh_arena_command_controls()

func _eligible_arena_roster() -> Array:
	var eligible: Array = []
	var appointed_doctore_id := str(campaign.state.get("doctore", {}).get("fighterId", ""))
	for fighter in campaign.state.get("roster", []):
		if str(fighter.get("id", "")) == appointed_doctore_id:
			continue
		if bool(fighter.get("fallen", false)) or bool(fighter.get("freed", false)) or bool(fighter.get("executed", false)):
			continue
		if int(fighter.get("injured", 0)) > 0 or int(fighter.get("hp", fighter.get("maxHp", 1))) <= 0:
			continue
		eligible.append(fighter)
	return eligible

func _available_ffa_houses() -> Array:
	var rival_state: Dictionary = campaign.state.get("rivalHouses", database.rivals)
	var houses: Array = rival_state.get("houses", [])
	var player_renown := int(campaign.state.get("renown", 0))
	var available: Array = []
	for house in houses:
		if player_renown < int(house.get("requiredRenown", 0)):
			continue
		var ready_fighters := 0
		for fighter in house.get("roster", []):
			if int(fighter.get("hp", fighter.get("maxHp", 1))) <= 0 or int(fighter.get("injuredWeeks", 0)) > 0:
				continue
			ready_fighters += 1
		if ready_fighters > 0:
			available.append(house)
	return available

func _populate_arena_format_selector() -> void:
	if _arena_format_selector == null:
		return
	_arena_format_selector.clear()
	if _arena_format_selector.item_selected.is_connected(_on_arena_format_selected):
		_arena_format_selector.item_selected.disconnect(_on_arena_format_selected)
	var eligible := _eligible_arena_roster()
	var format_ids: Array = database.catalog.get("combatFormats", {}).keys()
	format_ids.sort_custom(func(a, b):
		var fa: Dictionary = database.catalog.get("combatFormats", {}).get(str(a), {})
		var fb: Dictionary = database.catalog.get("combatFormats", {}).get(str(b), {})
		var pa := int(fa.get("playerCount", 0))
		var pb := int(fb.get("playerCount", 0))
		if pa != pb:
			return pa < pb
		var ea := int(fa.get("enemyCount", 0))
		var eb := int(fb.get("enemyCount", 0))
		if ea != eb:
			return ea < eb
		return str(fa.get("name", a)) < str(fb.get("name", b))
	)
	var first_format := -1
	for format_id_value in format_ids:
		var format_id := str(format_id_value)
		var format: Dictionary = database.catalog.get("combatFormats", {}).get(format_id, {})
		var players := int(format.get("playerCount", 0))
		var enemies := int(format.get("enemyCount", 0))
		if players <= 0:
			continue
		if format_id == "free_for_all":
			var available_ffa_houses := _available_ffa_houses()
			if eligible.size() < players or available_ffa_houses.size() < 2:
				continue
			var index := _arena_format_selector.item_count
			_arena_format_selector.add_item("Grand Crucible - %d rival houses - free-for-all" % (available_ffa_houses.size() + 1))
			_arena_format_selector.set_item_metadata(index, format_id)
			if first_format < 0:
				first_format = index
			continue
		if eligible.size() < players:
			continue
		var fname := str(format.get("name", format_id))
		var index := _arena_format_selector.item_count
		_arena_format_selector.add_item("%s - %d vs %d" % [fname, players, enemies])
		_arena_format_selector.set_item_metadata(index, format_id)
		if first_format < 0:
			first_format = index
	if _arena_format_selector.item_count > 0:
		_arena_format_selector.select(first_format)
		_arena_format_selector.item_selected.connect(_on_arena_format_selected)
	else:
		_arena_format_selector.add_item("No formats available")
		_arena_format_selector.set_item_disabled(0, true)
		_arena_format_selector.select(-1)

func _arena_format_counts(format_id: String) -> Vector2i:
	if format_id == "free_for_all":
		var ffa: Dictionary = database.catalog.get("combatFormats", {}).get("free_for_all", {})
		return Vector2i(int(ffa.get("playerCount", 3)), int(ffa.get("enemyCount", 0)))
	var format: Dictionary = database.catalog.get("combatFormats", {}).get(format_id, {})
	if not format.is_empty():
		return Vector2i(maxi(0, int(format.get("playerCount", 0))), maxi(0, int(format.get("enemyCount", 0))))
	return Vector2i.ZERO

func _format_entry(format_id: String) -> Dictionary:
	return database.catalog.get("combatFormats", {}).get(format_id, {})

func _arena_reward_preview(format_id: String) -> String:
	var reward := _arena_reward("players_win", format_id)
	var draw := _arena_reward("draw", format_id)
	var defeat := _arena_reward("enemies_win", format_id)
	var format: Dictionary = _format_entry(format_id)
	var region: Dictionary = database.world.get("regions", {}).get(str(campaign.state.get("selectedRegion", "rome")), {})
	var region_name := str(region.get("name", "Rome"))
	var format_name := str(format.get("name", format_id.replace("_", " ")))
	var multiplier := float(format.get("rewardMultiplier", 1.0))
	return "%s  |  Region: %s  |  Format x%.2f\nWin: +%d denarii, +%d renown, +%d XP each  -  Draw: +%d denarii, +%d XP each, %+d morale  -  Defeat: +%d XP each, %+d morale" % [
		format_name,
		region_name,
		multiplier,
		int(reward.get("denarii", 0)), int(reward.get("renown", 0)), int(reward.get("xp", 0)),
		int(draw.get("denarii", 0)), int(draw.get("xp", 0)), int(draw.get("morale", 0)),
		int(defeat.get("xp", 0)), int(defeat.get("morale", 0))
	]

func _arena_reward(outcome: String, format_id: String = "") -> Dictionary:
	var resolved_format := format_id
	if resolved_format.is_empty() and not combat.battle.is_empty():
		resolved_format = str(combat.battle.get("formatId", "duel"))
	if resolved_format.is_empty() and _arena_format_selector != null and _arena_format_selector.get_selected() >= 0:
		resolved_format = str(_arena_format_selector.get_item_metadata(_arena_format_selector.get_selected()))
	var format: Dictionary = _format_entry(resolved_format)
	var multiplier := maxf(0.5, float(format.get("rewardMultiplier", 1.0)))
	var player_count := maxi(1, int(format.get("playerCount", 1)))
	var enemy_count := maxi(1, int(format.get("enemyCount", 1)))
	if not combat.battle.is_empty() and str(combat.battle.get("formatId", "")) == resolved_format:
		player_count = maxi(1, int(combat.battle.get("players", []).size()))
		var enemies: Array = combat.battle.get("enemies", [])
		enemy_count = maxi(1, enemies.size())
	var region_id := str(campaign.state.get("selectedRegion", "rome"))
	var region: Dictionary = database.world.get("regions", {}).get(region_id, {})
	var region_reward := maxf(0.75, float(region.get("reward", 1.0)))
	var renown := maxi(0, int(campaign.state.get("renown", 0)))
	var difficulty := 0.9 + (float(enemy_count) / float(maxi(1, player_count))) * 0.35 + minf(0.35, float(renown) / 1200.0)
	var format_scale := 0.85 + multiplier * 0.45
	var base_denarii := int(round((18.0 + enemy_count * 5.0 + player_count * 1.5) * format_scale * region_reward * difficulty))
	var base_renown := maxi(1, int(round((2.5 + enemy_count * 1.2 + multiplier * 1.2) * region_reward)))
	var base_xp := maxi(6, int(round((10.0 + enemy_count * 2.5 + multiplier * 2.0) * (0.9 + region_reward * 0.1))))
	base_denarii = clampi(base_denarii, 8, 450)
	base_renown = clampi(base_renown, 1, 60)
	var lanista_effects: Dictionary = lanista_system.effects(campaign.state.get("lanista", {}))
	base_denarii = mini(450, int(round(float(base_denarii) * float(lanista_effects.get("boutRewardMultiplier", 1.0)))))
	base_renown = mini(60, int(round(float(base_renown) * float(lanista_effects.get("renownMultiplier", 1.0)))))
	base_xp = clampi(base_xp, 6, 80)
	if outcome == "players_win":
		return {"denarii": base_denarii, "renown": base_renown, "xp": base_xp, "morale": clampi(2 + enemy_count, 2, 8)}
	if outcome == "draw":
		return {"denarii": maxi(2, int(round(float(base_denarii) * 0.25))), "renown": maxi(1, int(round(float(base_renown) * 0.35))), "xp": maxi(4, int(round(float(base_xp) * 0.45))), "morale": -1}
	return {"denarii": maxi(0, int(round(float(base_denarii) * 0.08))), "renown": 0, "xp": maxi(3, int(round(float(base_xp) * 0.3))), "morale": -3}

func _select_default_arena_roster(required_count: int) -> void:
	if _arena_roster_selector == null:
		return
	_suppress_roster_signal = true
	_arena_roster_selector.deselect_all()
	_suppress_roster_signal = false
	# Prefer highest-level, then healthiest fighters for the default deployment.
	var scored: Array = []
	for index in range(_arena_roster_selector.item_count):
		var fighter_id := str(_arena_roster_selector.get_item_metadata(index))
		var level := 1
		var hp_ratio := 0.0
		for fighter in campaign.state.get("roster", []):
			if str(fighter.get("id", "")) != fighter_id:
				continue
			level = int(fighter.get("level", 1))
			var max_hp := maxi(1, int(fighter.get("maxHp", 1)))
			hp_ratio = float(int(fighter.get("hp", max_hp))) / float(max_hp)
			break
		scored.append({"index": index, "level": level, "hpRatio": hp_ratio})
	scored.sort_custom(func(a, b):
		if int(a.get("level", 0)) != int(b.get("level", 0)):
			return int(a.get("level", 0)) > int(b.get("level", 0))
		return float(a.get("hpRatio", 0.0)) > float(b.get("hpRatio", 0.0))
	)
	for i in range(mini(required_count, scored.size())):
		_suppress_roster_signal = true
		_arena_roster_selector.select(int(scored[i].get("index", i)), false)
		_suppress_roster_signal = false
	_update_arena_selection_hint()
	_refresh_arena_start_button()

func _on_arena_roster_multi_selected(index: int, selected: bool) -> void:
	if _suppress_roster_signal:
		return
	if _arena_format_selector == null or _arena_roster_selector == null:
		return
	if _arena_format_selector.get_selected() < 0:
		_update_arena_selection_hint()
		return
	var format_id := str(_arena_format_selector.get_item_metadata(_arena_format_selector.get_selected()))
	var required := _arena_format_counts(format_id).x
	var selected_items := _arena_roster_selector.get_selected_items()
	if selected and selected_items.size() > required:
		# Keep selection size exact for the chosen format.
		_suppress_roster_signal = true
		_arena_roster_selector.deselect(index)
		_suppress_roster_signal = false
	_update_arena_selection_hint()

func _on_arena_format_selected(index: int) -> void:
	if _arena_format_selector == null:
		return
	var format_id := str(_arena_format_selector.get_item_metadata(index))
	var counts := _arena_format_counts(format_id)
	if _arena_roster_selector.get_selected_items().size() != counts.x:
		_select_default_arena_roster(counts.x)
	if is_instance_valid(_arena_reward_preview_label):
		_arena_reward_preview_label.text = _arena_reward_preview(format_id)
	_update_arena_selection_hint()

func _update_arena_selection_hint() -> void:
	if not is_instance_valid(_arena_selection_hint_label) or _arena_format_selector == null or _arena_roster_selector == null:
		return
	if _arena_format_selector.get_selected() < 0:
		_arena_selection_hint_label.text = ""
		_refresh_arena_start_button()
		return
	var format_id := str(_arena_format_selector.get_item_metadata(_arena_format_selector.get_selected()))
	var required := _arena_format_counts(format_id).x
	var selected := _arena_roster_selector.get_selected_items().size()
	if selected == required:
		_arena_selection_hint_label.text = "Deployment ready: %d/%d fighters selected." % [selected, required]
		_arena_selection_hint_label.modulate = Color("#9fc08a")
	else:
		_arena_selection_hint_label.text = "Select %d fighters for this format (%d selected)." % [required, selected]
		_arena_selection_hint_label.modulate = Color("#e0b07a")
	_refresh_arena_start_button()
	_refresh_arena_beast_controls()

func _build_skills_view() -> void:
	_view_container.add_child(_section_heading("SCHOOL DOCTRINES", "Choose a fighter, commit to a specialization path and spend earned skill points."))
	var lanista_button := _button("LANISTA COMMAND · HOUSEHOLD · INFLUENCE", Color("#665136"))
	lanista_button.pressed.connect(show_view.bind("lanista"))
	_view_container.add_child(lanista_button)
	var filters := HBoxContainer.new()
	filters.add_theme_constant_override("separation", 10)
	_view_container.add_child(filters)
	_school_selector = OptionButton.new()
	_school_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	filters.add_child(_school_selector)
	var school_ids := database.school_ids()
	for school_id in school_ids:
		var school: Dictionary = database.school_info(school_id)
		var index := _school_selector.item_count
		_school_selector.add_item(str(school.get("name", school_id)), index)
		_school_selector.set_item_metadata(index, school_id)
	_skill_fighter_selector = OptionButton.new()
	_skill_fighter_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	filters.add_child(_skill_fighter_selector)
	var roster: Array = campaign.state.get("roster", [])
	var preferred_index := -1
	for fighter in roster:
		var fighter_index := _skill_fighter_selector.item_count
		var fighter_id := str(fighter.get("id", ""))
		_skill_fighter_selector.add_item("%s · %s" % [str(fighter.get("name", "Fighter")), str(fighter.get("classId", "murmillo")).to_upper()])
		_skill_fighter_selector.set_item_metadata(fighter_index, fighter_id)
		if fighter_id == _selected_skill_fighter_id:
			preferred_index = fighter_index
	if not _school_selector.item_selected.is_connected(_on_school_selected):
		_school_selector.item_selected.connect(_on_school_selected)
	if not _skill_fighter_selector.item_selected.is_connected(_on_skill_fighter_selected):
		_skill_fighter_selector.item_selected.connect(_on_skill_fighter_selected)
	var total_nodes := 0
	for school_id in school_ids:
		total_nodes += database.skill_nodes(school_id).size()
	_view_container.add_child(_label("%d unique nodes across %d schools." % [total_nodes, school_ids.size()], 11, Color("#b08b55")))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var node_list := VBoxContainer.new()
	node_list.name = "SkillNodeList"
	node_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	node_list.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.add_child(node_list)
	_skill_node_list = node_list
	if not school_ids.is_empty():
		if _skill_fighter_selector.item_count > 0:
			var selected_index := preferred_index if preferred_index >= 0 else 0
			_skill_fighter_selector.select(selected_index)
			_selected_skill_fighter_id = str(_skill_fighter_selector.get_item_metadata(selected_index))
		var selected_fighter := _selected_skill_fighter()
		var initial_school := _selected_skill_school_id if _find_school_index(_selected_skill_school_id) >= 0 else school_ids[0]
		if not selected_fighter.is_empty():
			initial_school = str(selected_fighter.get("classId", initial_school))
		_selected_skill_school_id = initial_school
		var school_index := _find_school_index(initial_school)
		_school_selector.select(maxi(0, school_index))
		_render_skill_nodes(initial_school)

func _build_lanista_view() -> void:
	_view_container.add_child(_section_heading("THE LANISTA", "A finite pool of doctrine points defines how your house commands, sustains and influences its fortunes."))
	var back := _button("RETURN TO GLADIATOR DOCTRINES", Color("#526044"))
	back.pressed.connect(show_view.bind("skills"))
	_view_container.add_child(back)
	var state_value: Variant = campaign.state.get("lanista", {})
	var lanista: Dictionary = lanista_system.normalize(state_value)
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 18)
	_view_container.add_child(summary)
	summary.add_child(_metric("LANISTA LEVEL", str(lanista.get("level", 1))))
	var lanista_level := int(lanista.get("level", 1))
	var next_level_xp := lanista_system.experience_to_next_level(lanista_level)
	summary.add_child(_metric("EXPERIENCE", "%d / %d" % [int(lanista.get("xp", 0)), next_level_xp]))
	summary.add_child(_metric("UNSPENT POINTS", str(int(lanista.get("skillPoints", 0)))))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 9)
	scroll.add_child(list)
	for branch in LANISTA_SCRIPT.BRANCHES:
		var branch_id := str(branch.get("id", ""))
		var panel := PanelContainer.new()
		panel.add_theme_stylebox_override("panel", _panel_style(Color("#29241e"), Color("#71583a"), 0))
		list.add_child(panel)
		var body := VBoxContainer.new()
		body.add_theme_constant_override("separation", 6)
		panel.add_child(_with_margin(body, 12, 9))
		body.add_child(_label(str(branch.get("name", branch_id)).to_upper(), 12, Color("#c49a5d"), true))
		body.add_child(_label(str(branch.get("description", "")), 9, Color("#b8aa91")))
		for skill in LANISTA_SCRIPT.SKILLS:
			if str(skill.get("branch", "")) != branch_id:
				continue
			var skill_id := str(skill.get("id", ""))
			var current_rank := lanista_system.rank(lanista, skill_id)
			var maximum := int(skill.get("maxRank", 1))
			var status := lanista_system.skill_state(lanista, skill_id)
			var row := HBoxContainer.new()
			row.add_theme_constant_override("separation", 10)
			body.add_child(row)
			var details := VBoxContainer.new()
			details.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			details.add_theme_constant_override("separation", 2)
			row.add_child(details)
			details.add_child(_label("%s  ·  %d/%d" % [str(skill.get("name", skill_id)), current_rank, maximum], 11, Color("#ead8b6"), true))
			details.add_child(_label(str(skill.get("effect", "")), 9, Color("#b8aa91")))
			var reason := str(status.get("reason", ""))
			var button_text := "LEARN · 1 SP"
			if str(status.get("state", "")) == "maxed":
				button_text = "MASTERED"
			elif reason == "level":
				button_text = "LEVEL %d" % int(skill.get("requiredLevel", 1))
			elif reason == "prerequisite":
				var missing: Array = status.get("unlock", {}).get("missing", [])
				var needed := str(missing[0].get("id", "")) if not missing.is_empty() else "PREREQUISITE"
				button_text = "REQUIRES " + needed.to_upper()
			elif reason == "points":
				button_text = "NEED SKILL POINT"
			elif reason == "exclusive-choice":
				button_text = "OTHER POLICY CHOSEN"
			elif str(status.get("state", "")) == "locked":
				button_text = "LOCKED"
			if combat.is_active():
				button_text = "BOUT IN PROGRESS"
			var learn := _button(button_text, Color("#526044") if str(status.get("state", "")) == "available" and not combat.is_active() else Color("#403a32"))
			learn.custom_minimum_size = Vector2(150.0, 30.0)
			learn.disabled = str(status.get("state", "")) != "available" or combat.is_active()
			if not learn.disabled:
				learn.pressed.connect(_on_purchase_lanista_skill.bind(skill_id))
			row.add_child(learn)

func _on_purchase_lanista_skill(skill_id: String) -> void:
	if combat.is_active():
		return
	var result: Dictionary = campaign.purchase_lanista_skill(skill_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
		show_view("lanista")
		return
	var reason := str(result.get("reason", ""))
	var messages := {
		"points": "The Lanista has no unspent doctrine points.",
		"level": "The Lanista has not reached the required level.",
		"prerequisite": "A required discipline has not been learned.",
		"exclusive-choice": "The other household policy has already been chosen; this decision is permanent.",
		"max-rank": "That discipline is already mastered.",
		"active-bout": "Lanista doctrines cannot be changed during a live bout."
	}
	var event_log: Array = campaign.state.get("eventLog", [])
	event_log.append(str(messages.get(reason, "That doctrine cannot be learned.")))
	campaign.state["eventLog"] = event_log
	show_view("lanista")

func _find_school_index(school_id: String) -> int:
	if _school_selector == null:
		return -1
	for index in range(_school_selector.item_count):
		if str(_school_selector.get_item_metadata(index)) == school_id:
			return index
	return -1

func _selected_skill_fighter() -> Dictionary:
	var fighter_id := _selected_skill_fighter_id
	if fighter_id.is_empty() and _skill_fighter_selector != null and _skill_fighter_selector.item_count > 0:
		fighter_id = str(_skill_fighter_selector.get_item_metadata(_skill_fighter_selector.selected))
	for fighter in campaign.state.get("roster", []):
		if str(fighter.get("id", "")) == fighter_id:
			return fighter
	return {}

func _render_skill_nodes(school_id: String) -> void:
	var list := _skill_node_list
	if not is_instance_valid(list):
		return
	for child in list.get_children():
		child.queue_free()
	var school: Dictionary = database.school_info(school_id)
	var fighter := _selected_skill_fighter()
	var matching_fighter := not fighter.is_empty() and str(fighter.get("classId", "")) == school_id
	list.add_child(_label(str(school.get("name", school_id)).to_upper() + " · " + str(school.get("style", "Fighting doctrine")), 17, Color("#ead8b6"), true))
	if fighter.is_empty():
		list.add_child(_label("Recruit a gladiator to learn school skills.", 11, Color("#b8aa91")))
	else:
		list.add_child(_skill_fighter_dossier(fighter, school_id, matching_fighter))
		if matching_fighter:
			list.add_child(_label("PERSONAL DOCTRINE · THIS GLADIATOR CAN LEARN THE DISCIPLINES BELOW", 9, Color("#b08b55"), true))
		else:
			list.add_child(_label("CATALOGUE STUDY · SELECT A %s TO PURCHASE THESE NODES" % str(school.get("name", school_id)).to_upper(), 9, Color("#d1a779"), true))
		_build_cross_school_discipline_panel(list, fighter)
		_build_weapon_mastery_panel(list, fighter)

	var root_node: Dictionary = {}
	var path_ids: Array[String] = []
	var path_nodes: Dictionary = {}
	for node_value in database.skill_nodes(school_id):
		if not (node_value is Dictionary):
			continue
		var node: Dictionary = node_value
		var path_id := str(node.get("path", ""))
		if path_id.is_empty():
			root_node = node
			continue
		if not path_nodes.has(path_id):
			path_ids.append(path_id)
			path_nodes[path_id] = []
		var grouped_nodes: Array = path_nodes[path_id]
		grouped_nodes.append(node)
		path_nodes[path_id] = grouped_nodes

	if not root_node.is_empty():
		var root_holder := CenterContainer.new()
		root_holder.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var root_card := _skill_node_card(root_node, fighter, matching_fighter)
		root_card.custom_minimum_size = Vector2(520.0, 54.0)
		root_holder.add_child(root_card)
		list.add_child(root_holder)

	if path_ids.is_empty():
		return
	list.add_child(_label("THE SHARED DOCTRINE OPENS TWO SPECIALIZATIONS · COMMIT TO ONE PATH", 9, Color("#a98a5d"), true))
	list.add_child(_skill_tree_link(true, 10.0))
	list.add_child(_skill_tree_link(false, 0.0))
	var branches := HBoxContainer.new()
	branches.add_theme_constant_override("separation", 14)
	branches.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for path_id in path_ids:
		var column := VBoxContainer.new()
		column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		column.add_theme_constant_override("separation", 0)
		var path_title := ""
		var branch_nodes: Array = path_nodes[path_id]
		if not branch_nodes.is_empty():
			path_title = str(branch_nodes[0].get("pathName", path_id))
		var branch_header := PanelContainer.new()
		branch_header.add_theme_stylebox_override("panel", _panel_style(Color("#342d24"), Color("#856941"), 0))
		var header_label := _label(path_title.to_upper() + " · %d DISCIPLINES" % branch_nodes.size(), 10, Color("#d8ba83"), true)
		header_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		branch_header.add_child(_with_margin(header_label, 6, 7))
		column.add_child(_skill_tree_link(true, 8.0))
		column.add_child(branch_header)
		column.add_child(_skill_tree_link(true, 8.0))
		for index in range(branch_nodes.size()):
			if index > 0:
				column.add_child(_skill_tree_link(true, 6.0))
			column.add_child(_skill_node_card(branch_nodes[index], fighter, matching_fighter))
		branches.add_child(column)
	list.add_child(branches)


func _build_weapon_mastery_panel(parent: VBoxContainer, fighter: Dictionary) -> void:
	var proficiency = COMBAT_PROFICIENCY_SCRIPT.new()
	var values: Dictionary = proficiency.normalize(fighter.get("proficiencies", {}))
	var mastery_category := proficiency.skill_mastery_category(fighter, database.catalog)
	var mastery_rank := int(values.get(mastery_category, 0)) / 10
	var panel := PanelContainer.new()
	panel.name = "WeaponMasteryPanel"
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#211d18"), Color("#746040"), 0))
	parent.add_child(panel)
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation", 5)
	panel.add_child(_with_margin(body, 8, 7))
	body.add_child(_label("WEAPON MASTERY · %s RANK %d/10" % [mastery_category.replace("dualWield", "DUAL WIELD").to_upper(), mastery_rank], 9, Color("#c4a16b"), true))
	body.add_child(_label("Combat actions build proficiency. Every ten points unlocks a rank; passive school bonuses scale with active weapon mastery.", 8, Color("#aaa08d")))
	var grid := GridContainer.new()
	grid.name = "WeaponMasteryGrid"
	grid.columns = 4
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 8)
	grid.add_theme_constant_override("v_separation", 5)
	body.add_child(grid)
	for category in COMBAT_PROFICIENCY_SCRIPT.CATEGORIES:
		var points := int(values.get(category, 0))
		var rank := int(floor(float(points) / 10.0))
		var card := VBoxContainer.new()
		card.name = "WeaponMastery_%s" % category
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.add_theme_constant_override("separation", 2)
		grid.add_child(card)
		card.add_child(_label("%s · RANK %d/10" % [category.replace("dualWield", "DUAL WIELD").to_upper(), rank], 8, Color("#e0cfad"), true))
		var bar := ProgressBar.new()
		bar.name = "WeaponProficiency_%s" % category
		bar.min_value = 0.0
		bar.max_value = 100.0
		bar.value = points
		bar.show_percentage = false
		bar.custom_minimum_size = Vector2(0.0, 8.0)
		bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		bar.add_theme_stylebox_override("background", _panel_style(Color("#171513"), Color("#4b4032"), 0))
		var fill := StyleBoxFlat.new()
		fill.bg_color = Color("#a98250")
		fill.set_corner_radius_all(0)
		bar.add_theme_stylebox_override("fill", fill)
		card.add_child(bar)
		card.add_child(_label("%d / 100" % points, 7, Color("#918777")))


func _build_cross_school_discipline_panel(parent: VBoxContainer, fighter: Dictionary) -> void:
	var panel := PanelContainer.new()
	panel.name = "CrossSchoolDisciplinePanel"
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#211d18"), Color("#80613d"), 0))
	parent.add_child(panel)
	var body := VBoxContainer.new()
	body.name = "CrossSchoolDisciplineBody"
	body.add_theme_constant_override("separation", 6)
	panel.add_child(_with_margin(body, 9, 8))
	body.add_child(_label("CROSS-SCHOOL APPRENTICESHIP", 10, Color("#c4a16b"), true))
	body.add_child(_label("A mastered house or a completed 21-day Doctore apprenticeship unlocks one foreign passive discipline. Equipping or replacing it costs one fighter skill point; clearing it gives no refund.", 8, Color("#aaa08d")))
	var progress_list := VBoxContainer.new()
	progress_list.name = "CrossSchoolMentorshipProgress"
	progress_list.add_theme_constant_override("separation", 3)
	body.add_child(progress_list)
	var raw_mentorships: Variant = fighter.get("mentorships", [])
	var mentorships: Array = raw_mentorships if raw_mentorships is Array else []
	var displayed_records := 0
	for record_value in mentorships:
		if not record_value is Dictionary:
			continue
		var record: Dictionary = record_value
		var days := maxi(0, int(record.get("trainingDays", 0)))
		var school_id := str(record.get("schoolId", ""))
		var teacher_name := str(record.get("teacherName", "Unknown instructor"))
		var status := ""
		if bool(record.get("knowledgeTransferred", false)):
			status = "KNOWLEDGE TRANSFERRED · DAY %d" % days
		elif record.get("completedDay", null) != null:
			status = "NATIVE SCHOOL APPRENTICESHIP COMPLETE · DAY %d" % days
		elif days >= 21:
			status = "AWAITING INSTRUCTOR MASTERY · DAY %d" % days
		else:
			var next_milestone := 7 if days < 7 else 14 if days < 14 else 21
			status = "DAY %d/21 · NEXT MILESTONE %d" % [days, next_milestone]
		var progress_label := _label("%s · %s · %s" % [teacher_name.to_upper(), school_id.replace("_", " ").to_upper(), status], 8, Color("#c9ad7b"))
		progress_label.name = "MentorshipProgress_%s_%s" % [str(record.get("teacherId", "teacher")), school_id]
		progress_list.add_child(progress_label)
		displayed_records += 1
	if displayed_records == 0:
		var empty_progress := _label("NO APPRENTICESHIP RECORDED · Set a Doctore and assign pupils in the Training Yard.", 8, Color("#918777"))
		empty_progress.name = "MentorshipProgress_Empty"
		progress_list.add_child(empty_progress)
	var mastered: Array = campaign.state.get("masteredSchools", [])
	var options: Array[Dictionary] = skill_system.foreign_discipline_options(fighter, database.catalog, mastered)
	var current: Dictionary = skill_system.cross_school_discipline(fighter, database.catalog, mastered)
	if current.is_empty():
		body.add_child(_label("NO FOREIGN DISCIPLINE EQUIPPED", 8, Color("#b08b55")))
	else:
		body.add_child(_label("ACTIVE · %s — %s · %s" % [
			str(current.get("schoolName", "Foreign school")).to_upper(),
			str(current.get("techniqueName", "Signature technique")),
			str(current.get("skill", {}).get("name", current.get("passiveSkillId", "Passive")))
		], 9, Color("#e0cfad"), true))
	if options.is_empty():
		body.add_child(_label("No foreign school is available yet. Complete a 21-day apprenticeship with a level-IV instructor or master a school in the house.", 8, Color("#aaa08d")))
	else:
		var selector := OptionButton.new()
		selector.name = "ForeignDisciplineSelector"
		selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		body.add_child(selector)
		var preferred := -1
		for option in options:
			var index := selector.item_count
			var label_text := "%s · %s → %s · %s" % [
				str(option.get("schoolName", option.get("schoolId", ""))).to_upper(),
				str(option.get("techniqueName", "Technique")),
				str(option.get("passiveName", "Passive")),
				str(option.get("source", ""))
			]
			selector.add_item(label_text)
			selector.set_item_metadata(index, {
				"schoolId": str(option.get("schoolId", "")),
				"passiveSkillId": str(option.get("passiveSkillId", ""))
			})
			if str(option.get("schoolId", "")) == str(current.get("schoolId", "")) and str(option.get("passiveSkillId", "")) == str(current.get("passiveSkillId", "")):
				preferred = index
		if preferred >= 0:
			selector.select(preferred)
		var actions := HBoxContainer.new()
		actions.add_theme_constant_override("separation", 8)
		body.add_child(actions)
		var equip := _button("STUDY / REPLACE · 1 SKILL POINT", Color("#725438"))
		equip.name = "EquipCrossSchoolDiscipline"
		equip.disabled = int(fighter.get("skillPoints", 0)) < 1
		equip.pressed.connect(_on_equip_cross_school_discipline.bind(str(fighter.get("id", "")), selector))
		actions.add_child(equip)
		if not current.is_empty():
			var clear := _button("CLEAR · NO REFUND", Color("#55463a"))
			clear.name = "ClearCrossSchoolDiscipline"
			clear.pressed.connect(_on_clear_cross_school_discipline.bind(str(fighter.get("id", ""))))
			actions.add_child(clear)


func _on_equip_cross_school_discipline(fighter_id: String, selector: OptionButton) -> void:
	if selector == null or selector.selected < 0:
		return
	var choice_value: Variant = selector.get_item_metadata(selector.selected)
	if not choice_value is Dictionary:
		return
	var choice: Dictionary = choice_value
	var result: Dictionary = campaign.equip_cross_school_discipline(
		fighter_id, str(choice.get("schoolId", "")), str(choice.get("passiveSkillId", "")), database.catalog
	)
	if not bool(result.get("ok", false)):
		var messages := {
			"arena-active": "A foreign-school discipline cannot be changed during an active Arena run.",
			"school-locked": "This school has not been mastered by the house or taught to this gladiator.",
			"unknown-passive": "That foreign-school passive is not recognized.",
			"points": "The gladiator needs one available skill point.",
			"already-equipped": "That discipline is already active.",
			"native-school": "Choose a different school from the gladiator's own."
		}
		var notice := AcceptDialog.new()
		notice.dialog_text = str(messages.get(str(result.get("reason", "")), "The foreign-school discipline could not be equipped."))
		add_child(notice)
		notice.popup_centered()
		return
	campaign.save_campaign()
	show_view("skills")


func _on_clear_cross_school_discipline(fighter_id: String) -> void:
	var result: Dictionary = campaign.clear_cross_school_discipline(fighter_id)
	if not bool(result.get("ok", false)):
		var notice := AcceptDialog.new()
		notice.dialog_text = "The foreign-school discipline could not be cleared. An active Arena run must finish first."
		add_child(notice)
		notice.popup_centered()
		return
	campaign.save_campaign()
	show_view("skills")


func _skill_fighter_dossier(fighter: Dictionary, school_id: String, matching_fighter: bool) -> PanelContainer:
	var fighter_id := str(fighter.get("id", "unknown"))
	var school: Dictionary = database.school_info(school_id)
	var panel := PanelContainer.new()
	panel.name = "SkillFighterDossier"
	panel.custom_minimum_size = Vector2(0.0, 132.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#25211d"), Color("#80613d"), 0))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	panel.add_child(_with_margin(row, 8, 6))

	var portrait_frame := PanelContainer.new()
	portrait_frame.custom_minimum_size = Vector2(108.0, 120.0)
	portrait_frame.add_theme_stylebox_override("panel", _panel_style(Color("#171513"), Color("#685239"), 0))
	row.add_child(portrait_frame)
	var portrait = SPRITE_VIEW_SCRIPT.new()
	portrait.name = "SkillPortrait_%s" % fighter_id
	portrait.configure(fighter, database.sprites, false, false, 3, "guard", false)
	portrait_frame.add_child(portrait)

	var identity := VBoxContainer.new()
	identity.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	identity.add_theme_constant_override("separation", 4)
	row.add_child(identity)
	identity.add_child(_label(str(fighter.get("name", "Gladiator")), 18, Color("#ead8b6"), true))
	identity.add_child(_label("%s · %s" % [
		str(school.get("name", school_id)).to_upper(),
		str(school.get("style", "FIGHTING DOCTRINE")).to_upper()
	], 9, Color("#b18b57"), true))
	identity.add_child(_label("%s BUILD · LEVEL %d · RECORD %s" % [
		str(fighter.get("physique", "athletic")).to_upper(),
		int(fighter.get("level", 1)),
		str(fighter.get("record", "0–0"))
	], 9, Color("#aaa08d")))
	identity.add_child(_skill_dossier_progress("SkillXP_%s" % fighter_id, "EXPERIENCE", int(fighter.get("xp", 0)), maxi(1, int(fighter.get("level", 1)) * 40), Color("#b18a56")))
	identity.add_child(_skill_dossier_progress("SkillVitality_%s" % fighter_id, "VITALITY", int(fighter.get("hp", 0)), maxi(1, int(fighter.get("maxHp", 1))), Color("#87936a") if int(fighter.get("hp", 0)) >= int(fighter.get("maxHp", 1)) * 0.65 else Color("#b18a56")))

	var school_nodes: Array = database.skill_nodes(school_id)
	var learned: Array = fighter.get("skills", [])
	var learned_count := 0
	var path_name := "UNCOMMITTED"
	var saved_path := str(fighter.get("schoolPath", ""))
	for node_value in school_nodes:
		if not (node_value is Dictionary):
			continue
		var node: Dictionary = node_value
		var node_id := str(node.get("id", ""))
		if learned.has(node_id):
			learned_count += 1
		if not saved_path.is_empty() and str(node.get("path", "")) == saved_path:
			path_name = str(node.get("pathName", saved_path)).to_upper()

	var career_panel := PanelContainer.new()
	career_panel.custom_minimum_size = Vector2(212.0, 0.0)
	career_panel.add_theme_stylebox_override("panel", _panel_style(Color("#29241e"), Color("#574633"), 0))
	row.add_child(career_panel)
	var career := VBoxContainer.new()
	career.add_theme_constant_override("separation", 6)
	career_panel.add_child(_with_margin(career, 9, 8))
	career.add_child(_label("DOCTRINE RECORD", 9, Color("#b18b57"), true))
	var count := _label("%d / %d DISCIPLINES LEARNED" % [learned_count, school_nodes.size()], 12, Color("#ead8b6"), true)
	count.name = "SkillLearned_%s" % fighter_id
	career.add_child(count)
	career.add_child(_metric("SKILL POINTS", str(int(fighter.get("skillPoints", 0)))))
	var path_label := _label("PATH · " + path_name, 9, Color("#a98a5d"), true)
	path_label.name = "SkillPath_%s" % fighter_id
	path_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	career.add_child(path_label)
	career.add_child(_label("MATCHED SCHOOL" if matching_fighter else "OFF-SCHOOL PREVIEW", 9, Color("#87936a") if matching_fighter else Color("#d1a779"), true))
	return panel

func _skill_dossier_progress(node_name: String, caption: String, current: int, maximum: int, fill_color: Color) -> Control:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	var heading := _label(caption, 8, Color("#a98a5d"), true)
	heading.custom_minimum_size = Vector2(66.0, 0.0)
	row.add_child(heading)
	var bar := ProgressBar.new()
	bar.name = node_name
	bar.min_value = 0.0
	bar.max_value = float(maxi(1, maximum))
	bar.value = clampf(float(current), 0.0, bar.max_value)
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0.0, 9.0)
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bar.add_theme_stylebox_override("background", _panel_style(Color("#171513"), Color("#4b4032"), 0))
	var fill := StyleBoxFlat.new()
	fill.bg_color = fill_color
	fill.set_corner_radius_all(0)
	bar.add_theme_stylebox_override("fill", fill)
	row.add_child(bar)
	row.add_child(_label("%d / %d" % [current, maximum], 9, Color("#e0cfad"), true))
	return row

func _skill_tree_link(vertical: bool, length: float) -> ColorRect:
	var link := ColorRect.new()
	link.color = Color("#806342")
	if vertical:
		link.custom_minimum_size = Vector2(2.0, length)
		link.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	else:
		link.custom_minimum_size = Vector2(0.0, 2.0)
		link.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return link

func _skill_node_card(node: Dictionary, fighter: Dictionary, matching_fighter: bool) -> PanelContainer:
	var status_text := "VIEW ONLY"
	var state_id := "view"
	var available := false
	if matching_fighter:
		var state := skill_system.node_state(fighter, database.catalog, str(node.get("id", "")))
		var reason := str(state.get("reason", ""))
		state_id = str(state.get("state", "locked"))
		match state_id:
			"learned":
				status_text = "LEARNED"
			"available":
				status_text = "LEARN · 1 SP"
				available = true
			"points":
				status_text = "NEED SKILL POINT"
			"locked":
				if reason == "level":
					status_text = "REQUIRES LEVEL %d" % int(node.get("requiredLevel", 1))
				elif reason == "path":
					status_text = "OTHER PATH"
				elif reason == "prerequisite":
					status_text = "PREREQUISITE"
				else:
					status_text = "LOCKED"
	var fill := Color("#28251f")
	var frame := Color("#554b3b")
	match state_id:
		"learned":
			fill = Color("#30382c")
			frame = Color("#78825b")
		"available":
			fill = Color("#3c3325")
			frame = Color("#b48b51")
		"points":
			fill = Color("#302b24")
			frame = Color("#776347")
		"locked":
			fill = Color("#272521")
			frame = Color("#484238")
	var panel := PanelContainer.new()
	panel.name = "SkillNode_%s" % str(node.get("id", "unknown"))
	panel.custom_minimum_size = Vector2(0.0, 52.0)
	panel.add_theme_stylebox_override("panel", _panel_style(fill, frame, 0))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	panel.add_child(_with_margin(row, 7, 5))
	var level := _label("L%02d" % int(node.get("requiredLevel", 1)), 9, Color("#c29c64"), true)
	level.custom_minimum_size = Vector2(34.0, 0.0)
	level.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	level.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	row.add_child(level)
	var description := VBoxContainer.new()
	description.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	description.add_theme_constant_override("separation", 1)
	row.add_child(description)
	description.add_child(_label(str(node.get("name", "Unnamed technique")), 11, Color("#ead8b6"), true))
	var detail := _label(str(node.get("description", "")), 9, Color("#b8aa91"))
	detail.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	description.add_child(detail)
	var learn_button := _button(status_text, Color("#526044") if available else Color("#403a32"))
	learn_button.custom_minimum_size = Vector2(126.0, 32.0)
	learn_button.disabled = not available
	if available:
		learn_button.pressed.connect(_on_learn_skill.bind(str(fighter.get("id", "")), str(node.get("id", ""))))
	row.add_child(learn_button)
	return panel

func _on_school_selected(index: int) -> void:
	if _school_selector == null or index < 0:
		return
	var school_id := str(_school_selector.get_item_metadata(index))
	_selected_skill_school_id = school_id
	# Keep the selected fighter and displayed doctrine in agreement.
	for fighter_index in range(_skill_fighter_selector.item_count if _skill_fighter_selector else 0):
		var fighter_id := str(_skill_fighter_selector.get_item_metadata(fighter_index))
		for fighter in campaign.state.get("roster", []):
			if str(fighter.get("id", "")) == fighter_id and str(fighter.get("classId", "")) == school_id:
				_skill_fighter_selector.select(fighter_index)
				_selected_skill_fighter_id = fighter_id
				break
	_render_skill_nodes(school_id)

func _on_skill_fighter_selected(index: int) -> void:
	if _skill_fighter_selector == null or index < 0:
		return
	var fighter_id := str(_skill_fighter_selector.get_item_metadata(index))
	_selected_skill_fighter_id = fighter_id
	var fighter := _selected_skill_fighter()
	if fighter.is_empty():
		return
	var school_index := _find_school_index(str(fighter.get("classId", "murmillo")))
	if school_index >= 0:
		_school_selector.select(school_index)
		_selected_skill_school_id = str(_school_selector.get_item_metadata(school_index))
		_render_skill_nodes(_selected_skill_school_id)

func _on_learn_skill(fighter_id: String, skill_id: String) -> void:
	var roster: Array = campaign.state.get("roster", [])
	for index in range(roster.size()):
		var fighter: Dictionary = roster[index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		var result := skill_system.learn_class_skill(fighter, database.catalog, skill_id)
		if not bool(result.get("ok", false)):
			return
		roster[index] = fighter
		campaign.state["roster"] = roster
		campaign.state["eventLog"].append("%s learned %s." % [str(fighter.get("name", "A gladiator")), str(result.get("skill", {}).get("name", skill_id))])
		campaign.save_campaign()
		show_view("skills")
		return

func _build_improvements_view() -> void:
	_view_container.add_child(_section_heading("HOUSE IMPROVEMENTS", "Build the facilities that support training, medicine, provisions and arena logistics."))
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 18)
	_view_container.add_child(summary)
	summary.add_child(_metric("DENARII", str(campaign.state.get("denarii", 0))))
	summary.add_child(_metric("ACTIVE FIGHTERS", str(campaign.state.get("roster", []).size())))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.add_theme_constant_override("separation", 7)
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(list)
	var upgrades: Dictionary = database.catalog.get("upgrades", {})
	var levels: Dictionary = campaign.state.get("upgrades", {})
	for upgrade_id in upgrades.keys():
		var upgrade: Dictionary = upgrades[upgrade_id]
		var level := int(levels.get(upgrade_id, 0))
		var max_level := int(upgrade.get("maxLevel", 0))
		var costs: Array = upgrade.get("costs", [])
		var at_cap := level >= max_level or level >= costs.size()
		var price := int(costs[level]) if not at_cap else 0
		var panel := PanelContainer.new()
		panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#5c4a35"), 8))
		list.add_child(panel)
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 12)
		panel.add_child(_with_margin(row, 12, 9))
		var info := VBoxContainer.new()
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(info)
		info.add_child(_label(str(upgrade.get("name", upgrade_id)), 14, Color("#ead8b6"), true))
		info.add_child(_label("LEVEL %d / %d - %s" % [level, max_level, str(upgrade.get("description", ""))], 10, Color("#b8aa91")))
		var buy_label := "MAX LEVEL" if at_cap else "UPGRADE - %d" % price
		if not at_cap and int(campaign.state.get("denarii", 0)) < price:
			buy_label = "NEED %d" % price
		var buy := _button(buy_label, Color("#526044"))
		buy.disabled = at_cap or int(campaign.state.get("denarii", 0)) < price
		if not at_cap:
			buy.pressed.connect(_on_purchase_upgrade.bind(str(upgrade_id)))
		row.add_child(buy)

func _build_market_view() -> void:
	var lanista: Dictionary = campaign.state.get("lanista", {})
	var quartermaster := int(lanista.get("skills", {}).get("quartermaster", 0))
	var market_sub := "Food, medical supplies, training materials and school-compatible equipment."
	if quartermaster > 0:
		market_sub += " Quartermaster discount active: -%d%% on goods." % int(round(clampf(float(quartermaster) * 0.05, 0.0, 0.15) * 100.0))
	_view_container.add_child(_section_heading("THE MARKET", market_sub))
	var roster: Array = campaign.state.get("roster", [])
	var selector_row := HBoxContainer.new()
	selector_row.add_theme_constant_override("separation", 10)
	_view_container.add_child(selector_row)
	var fighter_selector := OptionButton.new()
	fighter_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	selector_row.add_child(fighter_selector)
	var selected_index := 0
	for fighter in roster:
		var index := fighter_selector.item_count
		fighter_selector.add_item("%s · %s" % [str(fighter.get("name", "Fighter")), str(fighter.get("classId", "murmillo")).to_upper()])
		fighter_selector.set_item_metadata(index, str(fighter.get("id", "")))
		if str(fighter.get("id", "")) == _selected_shop_fighter_id:
			selected_index = index
	if fighter_selector.item_count > 0:
		fighter_selector.select(selected_index)
		_selected_shop_fighter_id = str(fighter_selector.get_item_metadata(selected_index))
	fighter_selector.item_selected.connect(_on_shop_fighter_selected.bind(fighter_selector))
	var inventory: Dictionary = campaign.state.get("inventory", {})
	var goods := HBoxContainer.new()
	goods.add_theme_constant_override("separation", 12)
	_view_container.add_child(goods)
	goods.add_child(_metric("FOOD", str(campaign.state.get("food", 0))))
	goods.add_child(_metric("MEDICUS SALVES", str(inventory.get("salves", 0))))
	goods.add_child(_metric("DOCTORE TABLETS", str(inventory.get("manuals", 0))))
	if not _selected_shop_fighter_id.is_empty():
		var consumables := HBoxContainer.new()
		consumables.add_theme_constant_override("separation", 8)
		_view_container.add_child(consumables)
		var fighter := _fighter_by_id(_selected_shop_fighter_id)
		var max_hp := int(fighter.get("maxHp", 1))
		var needs_salve := not fighter.is_empty() and (int(fighter.get("hp", 0)) < max_hp or int(fighter.get("injured", 0)) > 0)
		var care_companion_selector := OptionButton.new()
		care_companion_selector.name = "MedicusCareCompanionSelector"
		care_companion_selector.custom_minimum_size = Vector2(190, 32)
		care_companion_selector.add_item("TREAT ALONE")
		care_companion_selector.set_item_metadata(0, "")
		for relationship in campaign.get_fighter_relationships(_selected_shop_fighter_id):
			if not bool(relationship.get("active", false)):
				continue
			var companion_index := care_companion_selector.item_count
			care_companion_selector.add_item("WITH · %s" % str(relationship.get("partnerName", "COMPANION")))
			care_companion_selector.set_item_metadata(companion_index, str(relationship.get("partnerId", "")))
		consumables.add_child(_label("RECOVERY COMPANION", 8, Color("#b08b55"), true))
		consumables.add_child(care_companion_selector)
		var salve := _button("USE SALVE · +18 HP" + ("" if needs_salve else " (NOT NEEDED)"), Color("#526044"))
		salve.disabled = int(inventory.get("salves", 0)) <= 0 or not needs_salve
		salve.pressed.connect(_on_use_consumable.bind("salves", _selected_shop_fighter_id, care_companion_selector))
		consumables.add_child(salve)
		var manual := _button("USE TABLETS · +30 XP", Color("#665136"))
		manual.disabled = int(inventory.get("manuals", 0)) <= 0 or fighter.is_empty() or bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false))
		manual.pressed.connect(_on_use_consumable.bind("manuals", _selected_shop_fighter_id))
		consumables.add_child(manual)
	var goods_panel := PanelContainer.new()
	goods_panel.add_theme_stylebox_override("panel", _panel_style(Color("#302922"), Color("#745b3c"), 8))
	_view_container.add_child(goods_panel)
	var goods_list := VBoxContainer.new()
	goods_list.add_theme_constant_override("separation", 5)
	goods_panel.add_child(_with_margin(goods_list, 12, 10))
	goods_list.add_child(_label("MARKET GOODS", 12, Color("#d6b982"), true))
	var market: Dictionary = database.catalog.get("marketItems", {})
	var stock: Dictionary = campaign.state.get("marketStock", {})
	for item_id in ["grain", "salve", "manual"]:
		if not market.has(item_id):
			continue
		var item: Dictionary = market[item_id]
		var remaining := int(stock.get(item_id, item.get("stock", 0)))
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		goods_list.add_child(row)
		var text_col := VBoxContainer.new()
		text_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(text_col)
		var base_price := int(item.get("cost", 0))
		var ranks: Dictionary = lanista.get("skills", {})
		var discount := clampf(float(ranks.get("quartermaster", 0)) * 0.05, 0.0, 0.15)
		var price := maxi(1, int(ceil(float(base_price) * (1.0 - discount))))
		var price_label := "%d denarii" % price
		if price != base_price:
			price_label = "%d denarii (was %d)" % [price, base_price]
		text_col.add_child(_label("%s · %s · STOCK %d" % [str(item.get("name", item_id)), price_label, remaining], 11, Color("#ead8b6"), true))
		text_col.add_child(_label(str(item.get("description", "")), 9, Color("#b8aa91")))
		var buy_label := "BUY"
		if remaining <= 0:
			buy_label = "OUT OF STOCK"
		elif int(campaign.state.get("denarii", 0)) < price:
			buy_label = "NEED %d" % price
		var buy := _button(buy_label, Color("#526044"))
		buy.disabled = remaining <= 0 or int(campaign.state.get("denarii", 0)) < price
		buy.pressed.connect(_on_purchase_market_item.bind(item_id))
		row.add_child(buy)
	if not _selected_shop_fighter_id.is_empty():
		var fighter := _fighter_by_id(_selected_shop_fighter_id)
		if not fighter.is_empty():
			_view_container.add_child(_section_heading("EQUIPMENT FOR %s" % str(fighter.get("name", "FIGHTER")).to_upper(), "Only equipment compatible with this gladiator's school is offered."))
			var equipment_scroll := ScrollContainer.new()
			equipment_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
			_view_container.add_child(equipment_scroll)
			var equipment_list := VBoxContainer.new()
			equipment_list.name = "EquipmentList"
			equipment_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			equipment_list.size_flags_vertical = Control.SIZE_EXPAND_FILL
			equipment_scroll.add_child(equipment_list)
			var equipment: Dictionary = database.catalog.get("equipment", {})
			var compatible: Array[String] = []
			for item_id in equipment:
				var item: Dictionary = equipment[item_id]
				if item.get("classes", []).has(str(fighter.get("classId", ""))):
					compatible.append(str(item_id))
			compatible.sort()
			var slot_counts: Dictionary = {}
			for compatible_item_id in compatible:
				var compatible_item: Dictionary = equipment[compatible_item_id]
				var compatible_slot := str(compatible_item.get("slot", ""))
				slot_counts[compatible_slot] = int(slot_counts.get(compatible_slot, 0)) + 1
			var slot_order: Array[String] = ["weapon", "offhandWeapon", "head", "chest", "shoulders", "waist", "legs", "shield"]
			var available_filters: Array[String] = ["all"]
			for slot_id in slot_order:
				if slot_counts.has(slot_id):
					available_filters.append(slot_id)
			var other_slots: Array[String] = []
			for slot_value in slot_counts.keys():
				var other_slot := str(slot_value)
				if not slot_order.has(other_slot):
					other_slots.append(other_slot)
			other_slots.sort()
			available_filters.append_array(other_slots)
			if _selected_shop_slot_filter != "all" and not slot_counts.has(_selected_shop_slot_filter):
				_selected_shop_slot_filter = "all"
			var filter_header := HBoxContainer.new()
			filter_header.add_theme_constant_override("separation", 10)
			filter_header.add_child(_label("BROWSE BY SLOT", 9, Color("#b08b55"), true))
			var filter_spacer := Control.new()
			filter_spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			filter_header.add_child(filter_spacer)
			filter_header.add_child(_label("%d COMPATIBLE PIECES" % compatible.size(), 8, Color("#b8aa91")))
			_view_container.add_child(filter_header)
			var filter_row := HBoxContainer.new()
			filter_row.name = "ArmourySlotFilters"
			filter_row.add_theme_constant_override("separation", 6)
			_view_container.add_child(filter_row)
			for slot_id in available_filters:
				var filter_label := "ALL"
				var filter_count := compatible.size()
				if slot_id != "all":
					filter_label = _armoury_slot_label(slot_id)
					filter_count = int(slot_counts.get(slot_id, 0))
				var selected := _selected_shop_slot_filter == slot_id
				var filter_color := Color("#40372c") if not selected else Color("#725536")
				var filter_button := _button("%s · %d" % [filter_label, filter_count], filter_color)
				filter_button.name = "ArmourySlotFilter_%s" % slot_id
				filter_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				filter_button.toggle_mode = true
				filter_button.button_pressed = selected
				filter_button.tooltip_text = "Show only %s equipment for this gladiator." % filter_label.to_lower()
				filter_button.pressed.connect(_on_shop_slot_filter_selected.bind(slot_id))
				filter_row.add_child(filter_button)
			var gear: Dictionary = fighter.get("gear", {})
			var displayed_equipment_count := 0
			for item_id in compatible:
				var item: Dictionary = equipment[item_id]
				var slot := str(item.get("slot", ""))
				if _selected_shop_slot_filter != "all" and slot != _selected_shop_slot_filter:
					continue
				displayed_equipment_count += 1
				var owned := str(gear.get(slot, "")) == item_id
				var rarity := str(item.get("rarity", "common"))
				var rarity_border := Color("#655b49")
				if rarity == "uncommon":
					rarity_border = Color("#718363")
				elif rarity == "rare":
					rarity_border = Color("#a27b4e")
				var panel := PanelContainer.new()
				panel.name = "ArmouryItem_%s" % item_id
				panel.set_meta("ArmourySlot", slot)
				panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), rarity_border, 0))
				equipment_list.add_child(panel)
				var row := HBoxContainer.new()
				row.add_theme_constant_override("separation", 12)
				panel.add_child(_with_margin(row, 10, 7))
				var icon_frame := PanelContainer.new()
				icon_frame.custom_minimum_size = Vector2(52.0, 52.0)
				icon_frame.add_theme_stylebox_override("panel", _panel_style(Color("#171513"), rarity_border, 0))
				row.add_child(icon_frame)
				icon_frame.add_child(_with_margin(_make_armoury_icon(slot, rarity), 6, 6))
				var info := VBoxContainer.new()
				info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				info.add_theme_constant_override("separation", 2)
				row.add_child(info)
				info.add_child(_label("%s · %s" % [str(item.get("name", item_id)), slot.to_upper()], 11, Color("#ead8b6"), true))
				info.add_child(_label(str(item.get("description", "")), 9, Color("#b8aa91")))
				var modifier_summary := _equipment_modifier_summary(item.get("modifiers", {}))
				info.add_child(_label("%s  ·  %s" % [rarity.to_upper(), modifier_summary], 8, rarity_border, true))
				var base_price := int(item.get("cost", 0))
				var armory_level := int(campaign.state.get("upgrades", {}).get("armory", 0))
				var lanista_effects: Dictionary = lanista_system.effects(campaign.state.get("lanista", {}))
				var combined_discount := clampf(float(armory_level) * 0.10 + float(lanista_effects.get("marketDiscount", 0.0)), 0.0, 0.55)
				var price := maxi(1, int(ceil(float(base_price) * (1.0 - combined_discount))))
				var label := "EQUIPPED" if owned else "BUY - %d" % price
				if not owned and price != base_price:
					label = "BUY - %d (was %d)" % [price, base_price]
				if not owned and int(campaign.state.get("denarii", 0)) < price:
					label = "NEED %d" % price
				var buy := _button(label, Color("#526044"))
				buy.disabled = owned or int(campaign.state.get("denarii", 0)) < price
				if not owned:
					buy.pressed.connect(_on_purchase_equipment.bind(item_id, _selected_shop_fighter_id))
				row.add_child(buy)
			if displayed_equipment_count == 0:
				equipment_list.add_child(_label("No compatible equipment is currently listed for this slot.", 10, Color("#b8aa91")))

func _on_shop_fighter_selected(index: int, selector: OptionButton) -> void:
	if index < 0:
		return
	_selected_shop_fighter_id = str(selector.get_item_metadata(index))
	_selected_shop_slot_filter = "all"
	show_view("market")

func _on_shop_slot_filter_selected(slot_id: String) -> void:
	_selected_shop_slot_filter = slot_id
	show_view("market")


func _armoury_slot_label(slot: String) -> String:
	match slot:
		"offhandWeapon":
			return "OFF-HAND"
		"shoulders":
			return "SHOULDERS"
		_:
			return slot.replace("_", " ").to_upper()


func _fighter_by_id(fighter_id: String) -> Dictionary:
	for fighter in campaign.state.get("roster", []):
		if str(fighter.get("id", "")) == fighter_id:
			return fighter
	return {}

func _on_purchase_upgrade(upgrade_id: String) -> void:
	var result: Dictionary = campaign.purchase_upgrade(upgrade_id, database.catalog)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var reason := str(result.get("reason", ""))
		if reason == "funds":
			campaign.state["eventLog"].append("Not enough denarii for that improvement (%d needed)." % int(result.get("cost", 0)))
		elif reason == "max-level":
			campaign.state["eventLog"].append("That improvement is already at maximum level.")
		campaign.save_campaign()
	show_view("improvements")

func _on_purchase_market_item(item_id: String) -> void:
	var result: Dictionary = campaign.purchase_market_item(item_id, database.catalog)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var reason := str(result.get("reason", ""))
		if reason == "funds":
			campaign.state["eventLog"].append("Not enough denarii for that purchase (%d needed)." % int(result.get("cost", 0)))
		elif reason == "out-of-stock":
			campaign.state["eventLog"].append("That market item is out of stock.")
		campaign.save_campaign()
	show_view("market")


func _on_use_consumable(item_id: String, fighter_id: String, companion_selector: OptionButton = null) -> void:
	var companion_id := ""
	if item_id == "salves" and is_instance_valid(companion_selector) and companion_selector.selected >= 0:
		companion_id = str(companion_selector.get_item_metadata(companion_selector.selected))
	var result: Dictionary = campaign.use_consumable(item_id, fighter_id, companion_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var reason := str(result.get("reason", "unavailable"))
		var messages := {
			"not-needed": "That fighter does not need a salve right now.",
			"unavailable": "No consumable of that type is available.",
			"ineligible": "That fighter cannot use consumables right now.",
			"companion-only-for-salve": "Only a medical salve can be shared with a recovery companion.",
			"companion-not-bonded": "Only an existing reciprocal partner can attend the recovery.",
			"companion-inactive": "That companion is no longer active in the Ludus.",
			"companion-not-found": "That companion is no longer in the roster.",
			"invalid-companion": "A gladiator cannot accompany their own treatment."
		}
		campaign.state["eventLog"].append(str(messages.get(reason, "The treatment could not be completed.")))
		campaign.save_campaign()
	show_view("market")
func _on_purchase_equipment(item_id: String, fighter_id: String) -> void:
	var result: Dictionary = campaign.purchase_equipment(item_id, fighter_id, database)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
		show_view("market")
		return
	var reason := str(result.get("reason", ""))
	if reason == "funds":
		campaign.state["eventLog"].append("Not enough denarii for that equipment (%d needed)." % int(result.get("cost", 0)))
	elif reason == "incompatible":
		campaign.state["eventLog"].append("That equipment is not compatible with this fighter's school.")
	elif reason == "fighter-not-found":
		campaign.state["eventLog"].append("Select a fighter before buying equipment.")
	campaign.save_campaign()
	show_view("market")



func _build_rivals_view() -> void:
	_view_container.add_child(_section_heading("RIVAL HOUSES", "Four competing ludus evolve between campaign weeks. Their finances, rosters, training and setbacks are persistent."))
	var rivals: Dictionary = campaign.state.get("rivalHouses", database.rivals)
	var houses: Array = rivals.get("houses", [])
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 18)
	_view_container.add_child(summary)
	summary.add_child(_metric("ACTIVE HOUSES", str(houses.size())))
	summary.add_child(_metric("SIMULATED THROUGH", str(rivals.get("lastSimulatedWeekKey", "1-1"))))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.add_theme_constant_override("separation", 9)
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(list)
	for house in houses:
		var panel := PanelContainer.new()
		panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#70553a"), 10))
		list.add_child(panel)
		var box := VBoxContainer.new()
		box.add_theme_constant_override("separation", 6)
		panel.add_child(_with_margin(box, 14, 12))
		box.add_child(_label("%s" % str(house.get("name", "Rival house")), 17, Color("#ead8b6"), true))
		box.add_child(_label("%s · %s · %s" % [str(house.get("owner", "Unknown patron")), str(house.get("epithet", "")), str(house.get("homeRegion", "")).to_upper()], 10, Color("#b08b55")))
		box.add_child(_label(str(house.get("motto", "")), 11, Color("#d0be9a")))
		var metrics := HBoxContainer.new()
		metrics.add_theme_constant_override("separation", 18)
		box.add_child(metrics)
		metrics.add_child(_metric("DENARII", str(house.get("denarii", 0))))
		metrics.add_child(_metric("RENOWN", str(house.get("renown", 0))))
		metrics.add_child(_metric("MORALE", str(house.get("morale", 0))))
		metrics.add_child(_metric("RECORD", "%d–%d" % [int(house.get("wins", 0)), int(house.get("losses", 0))]))
		var unlocked := bool(house.get("unlocked", false))
		box.add_child(_label("INVITATIONS AVAILABLE" if unlocked else "NOT YET A FEATURED RIVAL · CONTINUE BUILDING RENOWN", 9, Color("#8da57a") if unlocked else Color("#c09a70"), true))
		box.add_child(_label("DOCTRINE · %s" % str(house.get("style", "Unrecorded")), 10, Color("#b8aa91")))
		var roster: Array = house.get("roster", [])
		var names := PackedStringArray()
		for fighter in roster:
			names.append("%s (%s · Lv.%d)" % [str(fighter.get("name", "Fighter")), str(fighter.get("classId", "murmillo")).replace("_", " "), int(fighter.get("level", 1))])
		var roster_label := _label("ROSTER · " + "  /  ".join(names), 9, Color("#c8b99d"))
		roster_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		box.add_child(roster_label)
		box.add_child(_label("THIS WEEK · " + str(house.get("lastAction", "The house is preparing its next move.")), 10, Color("#d2bd96")))

func _build_legacy_view() -> void:
	_view_container.add_child(_section_heading("HOUSEHOLD & LEGACY", "Family, honours and memorials preserve the human history of your ludus."))
	var legacy: Dictionary = campaign.state.get("legacy", {})
	var family: Array = legacy.get("family", [])
	var honors: Array = legacy.get("honors", [])
	var shared_honors: Array = legacy.get("sharedHonors", [])
	var hall: Dictionary = legacy.get("hall", {})
	var monuments: Array = hall.get("monuments", [])
	var stats := HBoxContainer.new()
	stats.add_theme_constant_override("separation", 18)
	_view_container.add_child(stats)
	stats.add_child(_metric("FAMILY TIES", str(family.size())))
	stats.add_child(_metric("CHAMPION HONOURS", str(honors.size())))
	stats.add_child(_metric("FAIR PAIR HONOURS", str(shared_honors.size())))
	stats.add_child(_metric("MEMORIALS", str(monuments.size())))
	stats.add_child(_metric("HALL", "BUILT" if bool(hall.get("built", false)) else "NOT BUILT"))
	if not shared_honors.is_empty():
		_view_container.add_child(_section_heading("FAIR PAIR HONOURS", "Matching champion honours recognised between existing companions."))
		var fair_pair_list := VBoxContainer.new()
		fair_pair_list.add_theme_constant_override("separation", 4)
		_view_container.add_child(fair_pair_list)
		for entry in shared_honors.slice(0, 4):
			var first_fighter := _fighter_by_id(str(entry.get("firstFighterId", "")))
			var second_fighter := _fighter_by_id(str(entry.get("secondFighterId", "")))
			var first_name := str(first_fighter.get("name", entry.get("firstFighterId", "Champion")))
			var second_name := str(second_fighter.get("name", entry.get("secondFighterId", "Champion")))
			fair_pair_list.add_child(_label("%s & %s · %s · DAY %d" % [
				first_name, second_name, str(entry.get("kind", "honour")).to_upper(), int(entry.get("day", 1))
			], 9, Color("#d8c7a0")))
	var active_run_value = campaign.state.get("run", null)
	var active_run: bool = false
	if active_run_value is Dictionary:
		active_run = not active_run_value.is_empty()
	elif active_run_value is Array:
		active_run = not active_run_value.is_empty()
	elif active_run_value != null:
		active_run = true
	_view_container.add_child(_section_heading("ADOPTION & BELONGING", "An active gladiator can become a household son without losing legal status. Formal adoption is reserved for freed fighters."))
	var family_list := VBoxContainer.new()
	family_list.add_theme_constant_override("separation", 6)
	_view_container.add_child(family_list)
	for entry in family:
		var row := PanelContainer.new()
		row.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#514632"), 7))
		family_list.add_child(row)
		var text_col := VBoxContainer.new()
		text_col.add_child(_label(str(entry.get("name", "A family member")), 12, Color("#ead8b6"), true))
		text_col.add_child(_label("%s · DAY %d" % [str(entry.get("relation", "household")).to_upper(), int(entry.get("day", 1))], 10, Color("#b08b55")))
		row.add_child(_with_margin(text_col, 10, 7))
	if family.is_empty():
		family_list.add_child(_label("No adoptive family ties have been made yet.", 10, Color("#b8aa91")))
	var roster: Array = campaign.state.get("roster", [])
	for fighter in roster:
		if bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)):
			continue
		var already_family := false
		for entry in family:
			if str(entry.get("fighterId", "")) == str(fighter.get("id", "")):
				already_family = true
				break
		if already_family:
			continue
		var acceptance := clampf(float(fighter.get("loyalty", 50)) - floorf(float(fighter.get("fear", 0)) * 0.6), 0.0, 100.0)
		var relation := "FORMAL ADOPTION" if bool(fighter.get("freed", false)) else "HOUSEHOLD SON"
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		family_list.add_child(row)
		var info := VBoxContainer.new()
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(info)
		info.add_child(_label("%s · %s" % [str(fighter.get("name", "Fighter")), relation], 11, Color("#ead8b6"), true))
		info.add_child(_label("LOYALTY %d · FEAR %d · TRUST SCORE %d" % [int(fighter.get("loyalty", 50)), int(fighter.get("fear", 0)), int(acceptance)], 9, Color("#b08b55")))
		var adopt := _button("OFFER ADOPTION" if acceptance >= 55 else "TRUST NOT EARNED", Color("#526044"))
		adopt.disabled = active_run or acceptance < 55
		if active_run:
			adopt.tooltip_text = "Finish the current arena run before offering adoption."
		elif acceptance < 55:
			adopt.tooltip_text = "Trust score %d of 55 required." % int(acceptance)
		adopt.pressed.connect(_on_offer_adoption.bind(str(fighter.get("id", ""))))
		row.add_child(adopt)
	_view_container.add_child(_section_heading("CHAMPION HONOURS", "Material support, laurel titles and retirement security reward proven careers without inflating combat attributes."))
	var champion_list := VBoxContainer.new()
	champion_list.add_theme_constant_override("separation", 6)
	_view_container.add_child(champion_list)
	var fair_reward_note := _label("Equal honours granted to both members of an active reciprocal bond on the same day are remembered as a fair shared reward.", 9, Color("#b8aa91"))
	fair_reward_note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	champion_list.add_child(fair_reward_note)
	var honored: Array = honors
	var champion_count := 0
	for fighter in roster:
		if not campaign.is_champion_candidate(fighter):
			continue
		champion_count += 1
		var row := PanelContainer.new()
		row.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#6d5637"), 7))
		champion_list.add_child(row)
		var box := VBoxContainer.new()
		box.add_theme_constant_override("separation", 6)
		row.add_child(_with_margin(box, 10, 8))
		var school: Dictionary = database.school_info(str(fighter.get("classId", "")))
		box.add_child(_label("%s · %s · %s" % [str(fighter.get("name", "Champion")), str(school.get("name", "Unknown school")), str(fighter.get("record", "0–0"))], 12, Color("#ead8b6"), true))
		var actions := HBoxContainer.new()
		actions.add_theme_constant_override("separation", 6)
		box.add_child(actions)
		for reward in [
			["purse", "PURSE · 30", 30],
			["laurel", "LAUREL · 60", 60],
			["retirement", "RETIREMENT · 100", 100]
		]:
			var awarded := false
			for entry in honored:
				if str(entry.get("fighterId", "")) == str(fighter.get("id", "")) and str(entry.get("kind", "")) == reward[0]:
					awarded = true
					break
			var cost := int(reward[2])
			var label := str(reward[1])
			if awarded:
				label = "AWARDED"
			elif int(campaign.state.get("denarii", 0)) < cost:
				label = "NEED %d" % cost
			var button := _button(label, Color("#526044"))
			button.disabled = awarded or active_run or bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)) or int(campaign.state.get("denarii", 0)) < cost
			if active_run:
				button.tooltip_text = "Finish the current arena run before granting honours."
			if not awarded:
				button.pressed.connect(_on_grant_champion_reward.bind(str(fighter.get("id", "")), reward[0]))
			actions.add_child(button)
	if champion_count == 0:
		champion_list.add_child(_label("No gladiator yet meets the recognition threshold: three victories, level eight, or a veteran influence score of sixty-five.", 10, Color("#b8aa91")))
		_view_container.add_child(_section_heading("THE HALL OF CHAMPIONS", "A permanent memorial for living champions and fallen heroes, commissioned through the Ludus architect."))
	if not bool(hall.get("built", false)):
		_view_container.add_child(_label("The hall has not been commissioned. Its construction is managed by the architect.", 10, Color("#b8aa91")))
		var architect_button := _button("VISIT THE ARCHITECT", Color("#76532f"))
		architect_button.pressed.connect(show_view.bind("architect"))
		_view_container.add_child(architect_button)
	else:
		_view_container.add_child(_label("ESTABLISHED DAY %d · %d MEMORIALS" % [int(hall.get("builtDay", 1)), monuments.size()], 10, Color("#b08b55"), true))
		var hall_button := _button("ENTER HALL OF CHAMPIONS", Color("#665136"))
		hall_button.pressed.connect(show_view.bind("hall"))
		_view_container.add_child(hall_button)
	var import_button := _button("IMPORT LEGACY CAMPAIGN JSON", Color("#665136"))
	import_button.pressed.connect(_on_import_legacy)
	_view_container.add_child(import_button)
	if campaign.recovery_blocked:
		var warning := _label("RECOVERY MODE · THE UNREADABLE ORIGINAL SAVE HAS NOT BEEN OVERWRITTEN. Import a valid legacy save or explicitly start a new campaign after backing up the damaged file.", 11, Color("#e2a477"), true)
		warning.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_view_container.add_child(warning)
		var fresh_button := _button("BACK UP DAMAGED SAVE & START FRESH", Color("#7b3737"))
		fresh_button.pressed.connect(_on_start_fresh_campaign)
		_view_container.add_child(fresh_button)

func _on_offer_adoption(fighter_id: String) -> void:
	var result: Dictionary = campaign.offer_adoption(fighter_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var messages := {
			"arena-active": "Finish the current arena run before offering adoption.",
			"trust": "Trust is not yet earned; adoption requires a trust score of at least 55.",
			"already-family": "That gladiator already belongs to the household family.",
			"ineligible": "Fallen and executed gladiators cannot be adopted."
		}
		campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "Adoption cannot be offered right now.")))
		campaign.save_campaign()
	show_view("legacy")

func _on_grant_champion_reward(fighter_id: String, reward_kind: String) -> void:
	var result: Dictionary = campaign.grant_champion_reward(fighter_id, reward_kind)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var messages := {
			"arena-active": "Finish the current arena run before granting honours.",
			"funds": "The house lacks the %d denarii for that honour." % int(result.get("cost", 0)),
			"not-champion": "Only a champion (three victories, level eight, or veteran influence sixty-five) can receive honours.",
			"already-awarded": "That honour has already been granted.",
			"unknown-reward": "That honour is not recognized by the house."
		}
		campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "That honour cannot be granted right now.")))
		campaign.save_campaign()
	show_view("legacy")

func _on_build_champion_hall() -> void:
	var result: Dictionary = campaign.build_champion_hall()
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	show_view("hall")

func _build_sanctuary_view() -> void:
	_view_container.add_child(_section_heading("THE SANCTUARY", "Prayer is voluntary. A quiet visit can steady a gladiator, strengthen trust or give a weary trainee a moment of rest."))
	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	_view_container.add_child(actions)
	var back_button := _button("RETURN TO THE ARCHITECT", Color("#665136"))
	back_button.pressed.connect(show_view.bind("architect"))
	actions.add_child(back_button)
	var household_button := _button("HOUSEHOLD HISTORY", Color("#526044"))
	household_button.pressed.connect(show_view.bind("legacy"))
	actions.add_child(household_button)

	var buildings: Dictionary = campaign.state.get("ludusBuildings", {})
	if int(buildings.get("sanctuary", 0)) <= 0:
		_view_container.add_child(_label("The sanctuary has not yet been commissioned. The architect can build this quiet place of remembrance.", 11, Color("#b8aa91")))
		return
	var visits: Array = campaign.state.get("sanctuaryVisits", [])
	var remembrances: Array = campaign.state.get("sanctuaryRemembrances", [])
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 18)
	_view_container.add_child(summary)
	summary.add_child(_metric("HOUSEHOLD MORALE", str(int(campaign.state.get("morale", 50)))))
	summary.add_child(_metric("PRAYER VISITS", str(visits.size())))
	summary.add_child(_metric("REMEMBRANCES", str(remembrances.size())))

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.name = "SanctuaryRoster"
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 7)
	scroll.add_child(list)
	list.add_child(_label("THE LIVING · A VOLUNTARY PRAYER", 12, Color("#c4a16b"), true))
	var current_day := int(campaign.state.get("day", 1))
	for fighter in campaign.state.get("roster", []):
		if bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)):
			continue
		var fighter_id := str(fighter.get("id", ""))
		var row := PanelContainer.new()
		row.name = "SanctuaryPrayerRow_%s" % fighter_id
		row.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#66523a"), 0))
		list.add_child(row)
		var content := HBoxContainer.new()
		content.add_theme_constant_override("separation", 10)
		row.add_child(_with_margin(content, 10, 7))
		var fighter_info := VBoxContainer.new()
		fighter_info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		content.add_child(fighter_info)
		fighter_info.add_child(_label(str(fighter.get("name", "Gladiator")), 12, Color("#ead8b6"), true))
		fighter_info.add_child(_label("LOYALTY %d · FEAR %d · %s" % [
			int(fighter.get("loyalty", 50)),
			int(fighter.get("fear", 0)),
			"TRAINING ASSIGNED" if campaign.get_training_assignment(fighter_id).size() > 0 else "AT REST"
		], 9, Color("#b8aa91")))
		var last_prayer_day := int(fighter.get("sanctuaryLastPrayerDay", -1000))
		var days_remaining := maxi(0, 7 - (current_day - last_prayer_day))
		var intention_selector := OptionButton.new()
		intention_selector.name = "SanctuaryIntention_%s" % fighter_id
		intention_selector.add_item("COURAGE")
		intention_selector.set_item_metadata(0, "courage")
		intention_selector.add_item("GRATITUDE")
		intention_selector.set_item_metadata(1, "gratitude")
		if campaign.get_training_assignment(fighter_id).size() > 0:
			intention_selector.add_item("REST FROM TRAINING")
			intention_selector.set_item_metadata(intention_selector.item_count - 1, "rest")
		content.add_child(intention_selector)
		var prayer_button := _button("PRAY" if days_remaining == 0 else "PRAY AGAIN IN %d DAYS" % days_remaining, Color("#526044"))
		prayer_button.name = "SanctuaryPrayer_%s" % fighter_id
		prayer_button.disabled = days_remaining > 0 or bool(campaign.call("_has_active_run"))
		prayer_button.pressed.connect(_on_sanctuary_prayer.bind(fighter_id, intention_selector))
		content.add_child(prayer_button)

	list.add_child(_label("THE FALLEN · THEIR NAMES ARE KEPT", 12, Color("#c4a16b"), true))
	for fighter in campaign.state.get("roster", []):
		if not bool(fighter.get("fallen", false)) or bool(fighter.get("executed", false)):
			continue
		var fighter_id := str(fighter.get("id", ""))
		var already_remembered := false
		for entry in remembrances:
			if str(entry.get("fighterId", "")) == fighter_id:
				already_remembered = true
				break
		var remembrance_row := HBoxContainer.new()
		remembrance_row.name = "SanctuaryRemembrance_%s" % fighter_id
		list.add_child(remembrance_row)
		var fallen_identity := _label(str(fighter.get("name", "A fallen gladiator")) + " · " + str(fighter.get("record", "0–0")), 10, Color("#d8c7a0"))
		fallen_identity.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		remembrance_row.add_child(fallen_identity)
		var remember_button := _button("REMEMBERED" if already_remembered else "REMEMBER", Color("#665136"))
		remember_button.disabled = already_remembered or bool(campaign.call("_has_active_run"))
		if not already_remembered:
			remember_button.pressed.connect(_on_sanctuary_remembrance.bind(fighter_id))
		remembrance_row.add_child(remember_button)

	list.add_child(_label("RECENT VISITS", 11, Color("#c4a16b"), true))
	for visit in visits.slice(0, mini(5, visits.size())):
		list.add_child(_label("%s · %s · DAY %d" % [
			str(visit.get("name", "A gladiator")),
			str(visit.get("intention", "prayer")).to_upper(),
			int(visit.get("day", 1))
		], 9, Color("#b8aa91")))


func _on_sanctuary_prayer(fighter_id: String, selector: OptionButton) -> void:
	if selector == null or selector.selected < 0:
		return
	var intention := str(selector.get_item_metadata(selector.selected))
	var result: Dictionary = campaign.pray_at_sanctuary(fighter_id, intention)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
		show_view("sanctuary")
		return
	var messages := {
		"prayer-cooldown": "This gladiator has recently visited the sanctuary.",
		"no-training-assignment": "Assign a training station before requesting rest.",
		"sanctuary-not-built": "The sanctuary must be commissioned by the architect.",
		"arena-active": "The sanctuary is quiet during an active bout."
	}
	var notice := AcceptDialog.new()
	notice.dialog_text = str(messages.get(str(result.get("reason", "")), "The prayer could not be completed."))
	add_child(notice)
	notice.popup_centered()


func _on_sanctuary_remembrance(fighter_id: String) -> void:
	var result: Dictionary = campaign.remember_at_sanctuary(fighter_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
		show_view("sanctuary")
		return
	var messages := {
		"arena-active": "The sanctuary is quiet during an active bout.",
		"sanctuary-not-built": "The sanctuary must be commissioned by the architect.",
		"not-fallen": "Only fallen gladiators can be remembered here.",
		"already-remembered": "That gladiator has already been remembered."
	}
	var notice := AcceptDialog.new()
	notice.dialog_text = str(messages.get(str(result.get("reason", "")), "The fallen gladiator could not be remembered."))
	add_child(notice)
	notice.popup_centered()


func _build_champions_hall_view() -> void:
	_view_container.add_child(_section_heading("HALL OF CHAMPIONS", "The house keeps the names, records and final standing of its greatest gladiators. Every inscription is drawn from a real campaign career."))
	var actions := HBoxContainer.new()
	actions.add_theme_constant_override("separation", 8)
	_view_container.add_child(actions)
	var architect_button := _button("THE ARCHITECT", Color("#665136"))
	architect_button.pressed.connect(show_view.bind("architect"))
	actions.add_child(architect_button)
	var household_button := _button("HOUSEHOLD HISTORY", Color("#526044"))
	household_button.pressed.connect(show_view.bind("legacy"))
	actions.add_child(household_button)

	var legacy: Dictionary = campaign.state.get("legacy", {})
	var hall: Dictionary = legacy.get("hall", {})
	if not bool(hall.get("built", false)):
		_view_container.add_child(_label("The hall is not yet commissioned. Return to the architect to build it.", 11, Color("#b8aa91")))
		return
	var monuments: Array = hall.get("monuments", [])
	var roster: Array = campaign.state.get("roster", [])
	var champion_count := 0
	for fighter in roster:
		if campaign.is_champion_candidate(fighter):
			champion_count += 1
	var summary := HBoxContainer.new()
	summary.add_theme_constant_override("separation", 18)
	_view_container.add_child(summary)
	summary.add_child(_metric("ESTABLISHED DAY", str(int(hall.get("builtDay", 1)))))
	summary.add_child(_metric("MEMORIALS", str(monuments.size())))
	summary.add_child(_metric("CHAMPIONS", str(champion_count)))

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_view_container.add_child(scroll)
	var list := VBoxContainer.new()
	list.name = "ChampionsHallRecords"
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 8)
	scroll.add_child(list)
	list.add_child(_label("THE HOUSE'S MEMORIALS", 12, Color("#c4a16b"), true))
	for monument in monuments:
		var fighter_id := str(monument.get("fighterId", ""))
		var panel := PanelContainer.new()
		panel.name = "ChampionMemorial_%s" % fighter_id.validate_node_name()
		panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#80613d"), 0))
		list.add_child(panel)
		var memorial_info := VBoxContainer.new()
		memorial_info.add_theme_constant_override("separation", 4)
		panel.add_child(_with_margin(memorial_info, 11, 8))
		memorial_info.add_child(_label("%s · %s" % [
			str(monument.get("name", "Champion")),
			str(monument.get("kind", "plaque")).to_upper()
		], 13, Color("#ead8b6"), true))
		memorial_info.add_child(_label("%s · %s · %s · DAY %d" % [
			str(monument.get("school", "Unknown school")),
			str(monument.get("record", "0–0")),
			str(monument.get("fate", "living")).to_upper(),
			int(monument.get("day", 1))
		], 9, Color("#b08b55")))
		var inscription := _label(str(monument.get("inscription", "")), 11, Color("#d8c7a0"))
		inscription.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		memorial_info.add_child(inscription)
	if monuments.is_empty():
		list.add_child(_label("The plinths are empty. The first champions will earn their place here.", 10, Color("#b8aa91")))

	list.add_child(_label("ELIGIBLE CHAMPIONS · ONE MEMORIAL PER CAREER", 12, Color("#c4a16b"), true))
	for fighter in roster:
		if not campaign.is_champion_candidate(fighter):
			continue
		var fighter_id := str(fighter.get("id", ""))
		var already_memorialized := false
		for monument in monuments:
			if str(monument.get("fighterId", "")) == fighter_id:
				already_memorialized = true
				break
		var candidate_row := HBoxContainer.new()
		candidate_row.name = "ChampionCandidate_%s" % fighter_id.validate_node_name()
		candidate_row.add_theme_constant_override("separation", 7)
		list.add_child(candidate_row)
		var identity := _label("%s · %s · %s · %s" % [
			str(fighter.get("name", "Champion")),
			str(fighter.get("classId", "unknown")).to_upper(),
			str(fighter.get("record", "0–0")),
			"FALLEN" if bool(fighter.get("fallen", false)) else "LIVING"
		], 10, Color("#ead8b6"))
		identity.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		candidate_row.add_child(identity)
		for item in [["plaque", "PLAQUE · 45", 45], ["bust", "BUST · 110", 110], ["statue", "STATUE · 240", 240]]:
			var cost := int(item[2])
			var commission_label := str(item[1])
			if already_memorialized:
				commission_label = "COMMEMORATED"
			elif int(campaign.state.get("denarii", 0)) < cost:
				commission_label = "NEED %d" % cost
			var commission := _button(commission_label, Color("#665136"))
			commission.disabled = already_memorialized or bool(campaign.call("_has_active_run")) or int(campaign.state.get("denarii", 0)) < cost
			if not already_memorialized:
				commission.pressed.connect(_on_commission_monument.bind(fighter_id, item[0]))
			candidate_row.add_child(commission)


func _on_commission_monument(fighter_id: String, kind: String) -> void:
	var result: Dictionary = campaign.commission_champion_monument(fighter_id, kind)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
	else:
		var messages := {
			"arena-active": "Finish the current arena run before commissioning a memorial.",
			"funds": "Commissioning that memorial requires %d denarii." % int(result.get("cost", 0)),
			"hall-not-built": "The Hall of Champions must be built before memorials can be commissioned.",
			"already-commemorated": "That gladiator already has a memorial in the hall.",
			"not-champion": "Only champions can be commemorated in the hall."
		}
		campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "That memorial cannot be commissioned right now.")))
		campaign.save_campaign()
	show_view("hall")



func _on_start_bout() -> void:
	if _has_active_beast_hunt_card():
		if is_instance_valid(arena_status):
			arena_status.text = "Finish or forfeit the active Beast Hunt before starting another Arena format."
		return
	if _arena_format_selector == null or _arena_roster_selector == null:
		arena_status.text = "Choose a deployment before opening the gates."
		return
	var format_index := _arena_format_selector.get_selected()
	if format_index < 0:
		arena_status.text = "No valid deployment is available until a gladiator is ready."
		return
	var format_id := str(_arena_format_selector.get_item_metadata(format_index))
	var required := _arena_format_counts(format_id)
	if required == Vector2i.ZERO:
		arena_status.text = "That arena format is not available."
		return
	var eligible := _eligible_arena_roster()
	var selected_indices := _arena_roster_selector.get_selected_items()
	if selected_indices.size() != required.x:
		_select_default_arena_roster(required.x)
		selected_indices = _arena_roster_selector.get_selected_items()
		if selected_indices.size() == required.x:
			arena_status.text = "Deployment auto-selected for %d fighter(s)." % required.x
	if selected_indices.size() != required.x:
		arena_status.text = "This format requires exactly %d eligible gladiators (%d selected)." % [required.x, selected_indices.size()]
		_update_arena_selection_hint()
		return
	var player_team: Array = []
	for item_index in selected_indices:
		if item_index < 0 or item_index >= _arena_roster_selector.item_count:
			continue
		var fighter_id := str(_arena_roster_selector.get_item_metadata(item_index))
		for fighter in eligible:
			if str(fighter.get("id", "")) == fighter_id:
				player_team.append(_prepare_combat_fighter(fighter))
				break
	if player_team.size() != required.x:
		arena_status.text = "One or more selected fighters are no longer eligible."
		return

	var week := int(campaign.state.get("week", 1))
	var enemy_team: Array = []
	var faction_sources: Array = []
	var is_free_for_all := format_id == "free_for_all"
	if is_free_for_all:
		faction_sources.append({"id": "ludus", "name": "House of the Laurel", "fighters": player_team})
		var rival_houses := _available_ffa_houses()
		for house in rival_houses:
			var rival_team: Array = []
			for rival_source in house.get("roster", []):
				if int(rival_source.get("hp", rival_source.get("maxHp", 1))) <= 0 or int(rival_source.get("injuredWeeks", 0)) > 0:
					continue
				var school_id := str(rival_source.get("classId", "murmillo"))
				var rival_id := "ffa-%s-%s-week-%d" % [str(house.get("id", "house")), str(rival_source.get("id", "fighter")), week]
				var rival_fighter: Dictionary = database.make_fighter(
					school_id,
					str(rival_source.get("name", "Rival gladiator")),
					rival_id,
					clampi(int(rival_source.get("level", 1)), 1, 30)
				)
				for stat_name in ["strength", "technique", "defense", "agility", "reflexes", "perception", "endurance", "vitality", "discipline", "luck", "intelligence"]:
					if rival_source.has(stat_name):
						rival_fighter[stat_name] = int(rival_source.get(stat_name, rival_fighter.get(stat_name, 4)))
				rival_fighter["maxHp"] = maxi(int(rival_fighter.get("maxHp", 40)), int(rival_source.get("maxHp", 40)))
				rival_fighter["hp"] = clampi(int(rival_source.get("hp", rival_fighter.get("maxHp", 40))), 1, int(rival_fighter.get("maxHp", 40)))
				rival_fighter["sourceFighterId"] = str(rival_source.get("id", ""))
				rival_fighter["factionId"] = str(house.get("id", "rival"))
				rival_fighter["factionName"] = str(house.get("name", "Rival House"))
				rival_team.append(_prepare_combat_fighter(rival_fighter))
				if rival_team.size() >= 2:
					break
			if not rival_team.is_empty():
				faction_sources.append({
					"id": str(house.get("id", "rival")),
					"name": str(house.get("name", "Rival House")),
					"fighters": rival_team
				})
		if faction_sources.size() < 3:
			arena_status.text = "The Grand Crucible requires your house and at least two unlocked rival houses with healthy gladiators."
			return
	else:
		var enemy_schools: Array[String] = ["thraex", "retiarius", "secutor", "murmillo", "pugilist"]
		var enemy_names: Array[String] = ["The Syrian Falcon", "Carthage's Red Bear", "The Ashen Spear", "The Copper Jackal", "The Arena Veteran"]
		var avg_player_level := 1.0
		if not player_team.is_empty():
			var total_level := 0
			for fighter in player_team:
				total_level += int(fighter.get("level", 1))
			avg_player_level = float(total_level) / float(player_team.size())
		var enemy_level := int(round(clampf(avg_player_level + 0.5 + float(required.y - required.x) * 0.35 + minf(1.5, float(campaign.state.get("renown", 0)) / 180.0), 1.0, 12.0)))
		for index in range(required.y):
			var school_id := enemy_schools[index % enemy_schools.size()]
			var enemy_name := enemy_names[index % enemy_names.size()] if required.y > 1 else "The Syrian Falcon"
			var enemy_source: Dictionary = database.make_fighter(
				school_id,
				enemy_name,
				"arena-%s-%d-%d" % [format_id, week, index + 1],
				enemy_level
			)
			enemy_team.append(_prepare_combat_fighter(enemy_source))

	var region_id := str(campaign.state.get("selectedRegion", "rome"))
	var arena_weather: Dictionary = campaign.resolve_arena_weather(database, region_id)
	for fighter in player_team:
		_apply_arena_weather(fighter, arena_weather)
	for fighter in enemy_team:
		_apply_arena_weather(fighter, arena_weather)
	for faction in faction_sources:
		var faction_fighters: Array = faction.get("fighters", [])
		for fighter in faction_fighters:
			_apply_arena_weather(fighter, arena_weather)
	var enemy_fighter_count := 0
	for faction in faction_sources.slice(1):
		enemy_fighter_count += faction.get("fighters", []).size()
	var seed_value := int(player_team[0].get("visualSeed", 1)) + week * 7919 + player_team.size() * 101 + (enemy_fighter_count if is_free_for_all else enemy_team.size()) * 17
	var start_result: Dictionary = combat.start_free_for_all(faction_sources, seed_value) if is_free_for_all else combat.start_team_bout(player_team, enemy_team, seed_value, format_id)
	if not bool(start_result.get("ok", false)):
		arena_status.text = "The deployment was rejected: %s." % str(start_result.get("reason", "invalid roster"))
		return
	_reward_applied = false
	var players: Array = combat.battle.get("players", [])
	var enemies: Array = combat.battle.get("enemies", [])
	if bool(combat.battle.get("teamBattle", false)):
		arena_stage.setup_team_fighters(players, enemies, database.sprites)
	else:
		arena_stage.setup_fighters(players[0], enemies[0], database.sprites)
	arena_stage.update_battle(combat.battle)
	var fmt_name := str(_format_entry(format_id).get("name", format_id)).to_upper()
	if is_free_for_all:
		arena_status.text = "THE GRAND CRUCIBLE - %d HOUSES - %d GLADIATORS" % [faction_sources.size(), players.size() + enemies.size()]
	else:
		arena_status.text = "THE GATES ARE OPEN - %s - %d vs %d" % [fmt_name, players.size(), enemies.size()]
	_refresh_arena_command_controls()
	if is_instance_valid(_arena_deployment_panel):
		_arena_deployment_panel.visible = false
	if is_instance_valid(_arena_beast_panel):
		_arena_beast_panel.visible = false
	if is_instance_valid(_arena_start_button):
		_arena_start_button.disabled = true
	if is_instance_valid(health_label):
		health_label.visible = false
	if is_instance_valid(arena_stage):
		arena_stage.custom_minimum_size = Vector2(680, 420)

func _selected_beast_profile() -> Dictionary:
	if not is_instance_valid(_arena_beast_selector) or _arena_beast_selector.get_selected() < 0:
		return {}
	var selected_id := str(_arena_beast_selector.get_item_metadata(_arena_beast_selector.get_selected()))
	for stage_value in database.beasts.get("stages", []):
		if stage_value is Dictionary and str(stage_value.get("id", "")) == selected_id:
			return stage_value.duplicate(true)
	return {}

func _scaled_selected_beast() -> Dictionary:
	var profile := _selected_beast_profile()
	if profile.is_empty():
		return {}
	var region_id := str(campaign.state.get("selectedRegion", "rome"))
	var region: Dictionary = database.catalog.get("regions", {}).get(region_id, {})
	return BEAST_RULES_SCRIPT.scale_profile(
		profile,
		float(region.get("enemyHealth", 1.0)),
		float(region.get("enemyStrength", 1.0))
	)

func _beast_reward_preview() -> String:
	var win := _arena_reward("players_win", "beast_encounter")
	var defeat := _arena_reward("enemies_win", "beast_encounter")
	return "Single bout - Win: +%d denarii, +%d renown, +%d XP  -  Defeat: +%d XP, %+d morale." % [
		int(win.get("denarii", 0)),
		int(win.get("renown", 0)),
		int(win.get("xp", 0)),
		int(defeat.get("xp", 0)),
		int(defeat.get("morale", 0))
	]

func _refresh_arena_beast_controls() -> void:
	if not is_instance_valid(_arena_beast_start_button) or not is_instance_valid(_arena_beast_hint_label):
		return
	var required_renown := int(database.beasts.get("requiredRenown", 160))
	var renown := int(campaign.state.get("renown", 0))
	var eligible := _eligible_arena_roster()
	var scaled_beast := _scaled_selected_beast()
	var locked := renown < required_renown
	var active := combat != null and combat.is_active()
	var card_active := _has_active_beast_hunt_card()
	var ready := not active and not card_active and not locked and not eligible.is_empty() and not scaled_beast.is_empty()
	_arena_beast_start_button.disabled = not ready
	if active:
		_arena_beast_start_button.text = "FIGHT BEAST"
		_arena_beast_start_button.tooltip_text = "Finish the current bout before opening a beast challenge."
	elif locked:
		_arena_beast_start_button.text = "NEED %d RENOWN" % maxi(1, required_renown - renown)
		_arena_beast_start_button.tooltip_text = "Requires %d house renown." % required_renown
	elif eligible.is_empty():
		_arena_beast_start_button.text = "NO FIGHTER"
		_arena_beast_start_button.tooltip_text = "No healthy, eligible gladiators are available."
	else:
		_arena_beast_start_button.text = "FIGHT BEAST"
		_arena_beast_start_button.tooltip_text = "Fight one selected creature with one eligible gladiator."
	if locked:
		_arena_beast_hint_label.text = "LOCKED · %d / %d renown. No chained stages or intermission recovery are included." % [renown, required_renown]
	elif scaled_beast.is_empty():
		_arena_beast_hint_label.text = "No valid creature profile is available."
	else:
		var region_id := str(campaign.state.get("selectedRegion", "rome"))
		var region: Dictionary = database.catalog.get("regions", {}).get(region_id, {})
		var weather: Dictionary = campaign.resolve_arena_weather(database, region_id)
		var weather_rules := campaign.combat_weather_modifiers(scaled_beast, weather)
		var movement: Dictionary = scaled_beast.get("movement", {})
		var attack: Dictionary = scaled_beast.get("attack", {})
		_arena_beast_hint_label.text = "%s · %s | %s: %d HP · %d strength · %d defence | %s / %s | Weather: %s (slip %.0f%%).\n%s" % [
			str(scaled_beast.get("name", "Beast")),
			str(region.get("name", "Rome")),
			str(scaled_beast.get("style", "Arena beast")),
			int(scaled_beast.get("hp", 0)),
			int(scaled_beast.get("strength", 0)),
			int(scaled_beast.get("defense", 0)),
			str(movement.get("style", "pursuit")).replace("-", " "),
			str(attack.get("style", "strike")).replace("-", " "),
			str(weather.get("name", "Clear")),
			float(weather_rules.get("slip", 0.0)) * 100.0,
			_beast_reward_preview()
		]
	_refresh_beast_hunt_controls()

func _on_arena_beast_selected(_index: int) -> void:
	_refresh_arena_beast_controls()

func _on_start_beast_encounter() -> void:
	if _has_active_beast_hunt_card():
		arena_status.text = "Finish or forfeit the active three-stage Beast Hunt before opening a standalone challenge."
		return
	if combat.is_active():
		if is_instance_valid(arena_status):
			arena_status.text = "Finish the current bout before deploying against a beast."
		return
	var required_renown := int(database.beasts.get("requiredRenown", 160))
	if int(campaign.state.get("renown", 0)) < required_renown:
		arena_status.text = "The beast challenge requires %d house renown." % required_renown
		_refresh_arena_beast_controls()
		return
	if not is_instance_valid(_arena_roster_selector):
		arena_status.text = "Open the Arena deployment panel and select one eligible gladiator."
		return
	var eligible := _eligible_arena_roster()
	if eligible.is_empty():
		arena_status.text = "No healthy gladiators are available for the beast challenge."
		return
	var selected_indices := _arena_roster_selector.get_selected_items()
	if selected_indices.size() != 1:
		_select_default_arena_roster(1)
		selected_indices = _arena_roster_selector.get_selected_items()
	if selected_indices.size() != 1:
		arena_status.text = "Select exactly one eligible gladiator for a beast challenge."
		return
	var selected_index := int(selected_indices[0])
	if selected_index < 0 or selected_index >= _arena_roster_selector.item_count:
		arena_status.text = "The selected gladiator is no longer available."
		return
	var fighter_id := str(_arena_roster_selector.get_item_metadata(selected_index))
	var fighter_source: Dictionary = {}
	for roster_entry in eligible:
		if str(roster_entry.get("id", "")) == fighter_id:
			fighter_source = roster_entry
			break
	if fighter_source.is_empty():
		arena_status.text = "The selected gladiator is no longer eligible."
		return
	var beast := _scaled_selected_beast()
	if beast.is_empty():
		arena_status.text = "The selected creature could not be prepared."
		return
	var fighter := _prepare_combat_fighter(fighter_source)
	var region_id := str(campaign.state.get("selectedRegion", "rome"))
	var arena_weather: Dictionary = campaign.resolve_arena_weather(database, region_id)
	_apply_arena_weather(fighter, arena_weather)
	var beast_weather: Dictionary = campaign.combat_weather_modifiers(beast, arena_weather)
	var week := int(campaign.state.get("week", 1))
	var selected_beast_index := _arena_beast_selector.get_selected() if is_instance_valid(_arena_beast_selector) else 0
	var seed_value := int(fighter.get("visualSeed", 1)) + week * 7919 + maxi(0, selected_beast_index) * 101
	var start_result: Dictionary = combat.start_beast_encounter(fighter, beast, seed_value, beast_weather)
	if not bool(start_result.get("ok", false)):
		arena_status.text = "The beast deployment was rejected: %s." % str(start_result.get("reason", "invalid roster"))
		return
	_reward_applied = false
	var players: Array = combat.battle.get("players", [])
	var beasts: Array = combat.battle.get("enemies", [])
	arena_stage.setup_fighters(players[0], beasts[0], database.sprites)
	arena_stage.update_battle(combat.battle)
	arena_status.text = "BEAST CHALLENGE · %s vs %s · %s" % [
		str(players[0].get("name", "Gladiator")),
		str(beasts[0].get("name", "Beast")).to_upper(),
		str(arena_weather.get("name", "Clear")).to_upper()
	]
	_refresh_arena_command_controls()
	if is_instance_valid(_arena_deployment_panel):
		_arena_deployment_panel.visible = false
	if is_instance_valid(_arena_beast_panel):
		_arena_beast_panel.visible = false
	if is_instance_valid(_arena_beast_start_button):
		_arena_beast_start_button.disabled = true
	if is_instance_valid(_arena_start_button):
		_arena_start_button.disabled = true
	if is_instance_valid(health_label):
		health_label.visible = false
	if is_instance_valid(arena_stage):
		arena_stage.custom_minimum_size = Vector2(680, 420)

func _active_beast_hunt_card() -> Dictionary:
	var value: Variant = campaign.state.get("activeArenaCard", {})
	return value if value is Dictionary else {}

func _has_active_beast_hunt_card() -> bool:
	var card := _active_beast_hunt_card()
	return not card.is_empty() and str(card.get("status", "")) in ["accepted", "bout_active", "intermission"]

func _is_active_beast_hunt_bout() -> bool:
	return not combat.battle.is_empty() and not str(combat.battle.get("beastHuntCardId", "")).is_empty() and _has_active_beast_hunt_card() and str(_active_beast_hunt_card().get("status", "")) == "bout_active"

func _is_beast_hunt_bout() -> bool:
	return not combat.battle.is_empty() and not str(combat.battle.get("beastHuntCardId", "")).is_empty()

func _restore_active_beast_hunt() -> void:
	var card := _active_beast_hunt_card()
	if card.is_empty() or str(card.get("status", "")) != "bout_active":
		return
	var snapshot: Dictionary = card.get("currentBattle", {}) if card.get("currentBattle", {}) is Dictionary else {}
	if snapshot.is_empty():
		card["status"] = "accepted"
		card["currentBoutSeed"] = 0
		card["currentRngState"] = 0
		card["checkpointElapsed"] = 0.0
		campaign.state["activeArenaCard"] = card
		campaign.save_campaign()
		return
	combat.battle = snapshot.duplicate(true)
	combat.rng.state = int(card.get("currentRngState", 0))
	_reward_applied = false
	_beast_hunt_last_checkpoint_elapsed = float(snapshot.get("elapsed", 0.0))

func _refresh_beast_hunt_controls() -> void:
	_refresh_arena_start_button()
	if not is_instance_valid(_beast_hunt_start_button) or not is_instance_valid(_beast_hunt_continue_button) or not is_instance_valid(_beast_hunt_forfeit_button) or not is_instance_valid(_beast_hunt_salve_button) or not is_instance_valid(_beast_hunt_hint_label):
		return
	var card := _active_beast_hunt_card()
	var status := str(card.get("status", ""))
	var active := not card.is_empty() and status in ["accepted", "bout_active", "intermission"]
	var stage_no := int(card.get("stageIndex", 0)) + 1
	_beast_hunt_start_button.visible = not active
	_beast_hunt_start_button.disabled = active or combat.is_active() or int(campaign.state.get("renown", 0)) < int(database.beasts.get("requiredRenown", 160)) or _eligible_arena_roster().is_empty()
	_beast_hunt_continue_button.visible = active and status in ["accepted", "intermission"]
	_beast_hunt_continue_button.disabled = combat.is_active() or not active or status == "bout_active"
	_beast_hunt_continue_button.text = "FIGHT STAGE %d / 3" % stage_no
	_beast_hunt_forfeit_button.visible = active and status == "intermission"
	_beast_hunt_forfeit_button.disabled = combat.is_active() or status != "intermission"
	var fighter := _fighter_by_id(str(card.get("participantId", ""))) if active else {}
	var inventory: Dictionary = campaign.state.get("inventory", {})
	var salves := maxi(0, int(inventory.get("salves", 0)))
	var needs_salve := not fighter.is_empty() and (int(fighter.get("hp", 0)) < int(fighter.get("maxHp", 1)) or int(fighter.get("injured", 0)) > 0)
	_beast_hunt_salve_button.visible = active and status == "intermission"
	_beast_hunt_salve_button.disabled = status != "intermission" or salves <= 0 or not needs_salve or combat.is_active()
	_beast_hunt_salve_button.text = "USE MEDICUS SALVE (%d)" % salves
	if not active:
		_beast_hunt_hint_label.text = "%d renown required · Three beasts · One gladiator · 15%% base recovery plus 5%% per Medicus level (50%% cap)." % int(database.beasts.get("requiredRenown", 160))
	elif status == "bout_active":
		_beast_hunt_hint_label.text = "BEAST HUNT · STAGE %d / 3 · %s · Progress saves during the bout; watched and instant resolution use the same simulator." % [stage_no, str(card.get("participantName", "Gladiator"))]
	elif status == "intermission":
		var results: Array = card.get("stageResults", [])
		var hp := int(fighter.get("hp", 0))
		_beast_hunt_hint_label.text = "INTERMISSION · STAGE %d CLEARED · %d / 3 victories · %d HP remaining. The legacy 15% recovery and Medicus bonus are already applied; use an existing salve if needed or continue. Partial rewards are kept if you forfeit." % [stage_no, results.size(), hp]
	else:
		_beast_hunt_hint_label.text = "BEAST HUNT · %s" % status.to_upper()

func _on_start_beast_hunt_card() -> void:
	if _has_active_beast_hunt_card() or combat.is_active():
		return
	var required_renown := int(database.beasts.get("requiredRenown", 160))
	if int(campaign.state.get("renown", 0)) < required_renown:
		arena_status.text = "The three-stage Beast Hunt requires %d renown." % required_renown
		_refresh_beast_hunt_controls()
		return
	if not is_instance_valid(_arena_roster_selector):
		arena_status.text = "Open Arena deployment and select one healthy gladiator."
		return
	var eligible := _eligible_arena_roster()
	var selected_indices := _arena_roster_selector.get_selected_items()
	if selected_indices.size() != 1:
		_select_default_arena_roster(1)
		selected_indices = _arena_roster_selector.get_selected_items()
	if selected_indices.size() != 1:
		arena_status.text = "The Beast Hunt requires exactly one gladiator."
		return
	var selected_index := int(selected_indices[0])
	if selected_index < 0 or selected_index >= _arena_roster_selector.item_count:
		return
	var fighter_id := str(_arena_roster_selector.get_item_metadata(selected_index))
	var fighter := _fighter_by_id(fighter_id)
	var fighter_is_eligible := false
	for candidate in eligible:
		if str(candidate.get("id", "")) == fighter_id:
			fighter_is_eligible = true
			break
	if fighter.is_empty() or not fighter_is_eligible:
		arena_status.text = "That gladiator is no longer eligible."
		return
	var region_id := str(campaign.state.get("selectedRegion", "rome"))
	var region: Dictionary = database.catalog.get("regions", {}).get(region_id, {})
	var region_reward: Dictionary = database.world.get("regions", {}).get(region_id, {})
	var weather: Dictionary = campaign.resolve_arena_weather(database, region_id)
	var snapshots: Array = []
	var stages: Array = database.beasts.get("stages", [])
	if stages.size() != BEAST_HUNT_CARD_SCRIPT.STAGE_COUNT:
		arena_status.text = "The three-beast catalogue is incomplete; the card cannot begin."
		return
	for stage_value in stages:
		if not stage_value is Dictionary:
			arena_status.text = "A beast profile is invalid; the card cannot begin."
			return
		snapshots.append(BEAST_RULES_SCRIPT.scale_profile(
			stage_value,
			float(region.get("enemyHealth", 1.0)),
			float(region.get("enemyStrength", 1.0))
		))
	var seed_value := int(fighter.get("visualSeed", 1)) + int(campaign.state.get("day", 1)) * 7919 + int(campaign.state.get("week", 1)) * 104729
	if seed_value == 0:
		seed_value = 1
	var history: Array = campaign.state.get("arenaCardHistory", []) if campaign.state.get("arenaCardHistory", []) is Array else []
	var card_id := "beast-hunt-%d-%d-%d-%d" % [int(campaign.state.get("day", 1)), int(campaign.state.get("week", 1)), int(fighter.get("visualSeed", 1)), history.size()]
	var card: Dictionary = BEAST_HUNT_CARD_SCRIPT.create_card(
		card_id,
		fighter_id,
		str(fighter.get("name", "Gladiator")),
		seed_value,
		region_id,
		float(region_reward.get("reward", 1.0)),
		weather,
		snapshots,
		int(campaign.state.get("day", 1)),
		int(campaign.state.get("week", 1))
	)
	if card.is_empty():
		arena_status.text = "The Beast Hunt card could not be prepared."
		return
	campaign.state["activeArenaCard"] = card
	if not campaign.save_campaign():
		arena_status.text = "The Beast Hunt could not be saved: %s" % campaign.last_error
		campaign.state["activeArenaCard"] = {}
		return
	_start_beast_hunt_stage()

func _on_continue_beast_hunt_card() -> void:
	var card := _active_beast_hunt_card()
	if card.is_empty() or combat.is_active():
		return
	if str(card.get("status", "")) == "intermission":
		var campaign_state_before_advance: Dictionary = campaign.state.duplicate(true)
		var advanced := BEAST_HUNT_CARD_SCRIPT.advance_stage(card)
		if not bool(advanced.get("ok", false)):
			arena_status.text = "The next Beast Hunt stage is unavailable."
			return
		campaign.state["activeArenaCard"] = advanced["card"]
		if not campaign.save_campaign():
			campaign.state = campaign_state_before_advance
			arena_status.text = "The next stage could not be saved: %s" % campaign.last_error
			_refresh_beast_hunt_controls()
			return
	_start_beast_hunt_stage()

func _start_beast_hunt_stage() -> void:
	var card := _active_beast_hunt_card()
	if card.is_empty() or str(card.get("status", "")) != "accepted" or combat.is_active():
		return
	var stage_index := int(card.get("stageIndex", 0))
	var profiles: Array = card.get("stageProfiles", [])
	if stage_index < 0 or stage_index >= profiles.size() or not profiles[stage_index] is Dictionary:
		arena_status.text = "The saved Beast Hunt opponent snapshot is invalid."
		return
	var fighter_id := str(card.get("participantId", ""))
	var fighter_source := _fighter_by_id(fighter_id)
	if fighter_source.is_empty() or bool(fighter_source.get("fallen", false)) or int(fighter_source.get("hp", 0)) <= 0:
		arena_status.text = "The selected gladiator cannot continue the Beast Hunt."
		var failed := card.duplicate(true)
		failed["status"] = "failed"
		campaign.state["activeArenaCard"] = failed
		campaign.archive_active_beast_hunt_card()
		campaign.save_campaign()
		_refresh_beast_hunt_controls()
		return
	var fighter := _prepare_combat_fighter(fighter_source)
	# The chain permits persistent combat injuries to carry into later stages;
	# their stat penalties remain applied by _prepare_combat_fighter().
	fighter["injured"] = 0
	var ammo_ledger: Dictionary = card.get("ammoLedger", {})
	if not ammo_ledger.is_empty():
		fighter["rangedState"] = {"ammo": int(ammo_ledger.get("ammo", 0)), "loaded": bool(ammo_ledger.get("loaded", true))}
	var weather: Dictionary = card.get("weatherSnapshot", {})
	_apply_arena_weather(fighter, weather)
	var beast: Dictionary = profiles[stage_index].duplicate(true)
	var beast_weather := campaign.combat_weather_modifiers(beast, weather)
	var started := BEAST_HUNT_CARD_SCRIPT.start_stage(card)
	if not bool(started.get("ok", false)):
		arena_status.text = "The next Beast Hunt bout could not start."
		return
	var next_card: Dictionary = started["card"]
	var campaign_state_before_start: Dictionary = campaign.state.duplicate(true)
	campaign.state["activeArenaCard"] = next_card
	if not campaign.save_campaign():
		campaign.state = campaign_state_before_start
		arena_status.text = "The Beast Hunt stage could not be saved: %s" % campaign.last_error
		_refresh_beast_hunt_controls()
		return
	var start_result: Dictionary = combat.start_beast_encounter(fighter, beast, int(started.get("seed", 0)), beast_weather)
	if not bool(start_result.get("ok", false)):
		next_card["status"] = "accepted"
		next_card["currentBoutSeed"] = 0
		campaign.state["activeArenaCard"] = next_card
		campaign.save_campaign()
		arena_status.text = "Beast Hunt stage rejected: %s" % str(start_result.get("reason", "invalid roster"))
		_refresh_beast_hunt_controls()
		return
	combat.battle["beastHuntCardId"] = str(next_card.get("cardId", ""))
	combat.battle["beastHuntStageIndex"] = stage_index
	combat.battle["beastHuntSettlementId"] = "%s:%d" % [str(next_card.get("cardId", "")), stage_index + 1]
	_reward_applied = false
	var initial_checkpoint := campaign.checkpoint_active_beast_hunt_bout(combat.battle, combat.rng.state)
	if not bool(initial_checkpoint.get("ok", false)):
		combat.set_paused(true)
		arena_status.text = "BEAST HUNT PAUSED · Initial battle save failed: %s" % str(initial_checkpoint.get("reason", campaign.last_error))
	var players: Array = combat.battle.get("players", [])
	var beasts: Array = combat.battle.get("enemies", [])
	arena_stage.setup_fighters(players[0], beasts[0], database.sprites)
	arena_stage.update_battle(combat.battle)
	arena_status.text = "BEAST HUNT · STAGE %d / 3 · %s vs %s · %s" % [
		stage_index + 1,
		str(players[0].get("name", "Gladiator")),
		str(beasts[0].get("name", "Beast")).to_upper(),
		str(weather.get("name", "Clear")).to_upper()
	]
	_refresh_arena_command_controls()
	if is_instance_valid(_arena_deployment_panel):
		_arena_deployment_panel.visible = false
	if is_instance_valid(_arena_beast_panel):
		_arena_beast_panel.visible = false
	if is_instance_valid(_arena_start_button):
		_arena_start_button.disabled = true
	if is_instance_valid(health_label):
		health_label.visible = false
	if is_instance_valid(arena_stage):
		arena_stage.custom_minimum_size = Vector2(680, 420)

func _on_use_beast_hunt_salve() -> void:
	var card := _active_beast_hunt_card()
	if card.is_empty() or str(card.get("status", "")) != "intermission":
		return
	var state_before_salve: Dictionary = campaign.state.duplicate(true)
	var fighter_id := str(card.get("participantId", ""))
	var result: Dictionary = campaign.use_consumable("salves", fighter_id)
	if not bool(result.get("ok", false)):
		arena_status.text = "Medicus salve unavailable: %s" % str(result.get("reason", "not-needed"))
		_refresh_beast_hunt_controls()
		return
	var recorded := BEAST_HUNT_CARD_SCRIPT.record_recovery(card, "salve", {"inventoryItem": "salves"})
	if not bool(recorded.get("ok", false)):
		campaign.state = state_before_salve
		arena_status.text = "Medicus recovery could not be recorded; the salve was not consumed."
		_refresh_beast_hunt_controls()
		return
	campaign.state["activeArenaCard"] = recorded["card"]
	if not campaign.save_campaign():
		campaign.state = state_before_salve
		arena_status.text = "Medicus salve save failed; no salve was consumed: %s" % campaign.last_error
		_refresh_beast_hunt_controls()
		return
	arena_status.text = "The Medicus salve was applied. The gladiator remains in the hunt."
	_refresh_header()
	_refresh_beast_hunt_controls()

func _on_forfeit_beast_hunt_card() -> void:
	var card := _active_beast_hunt_card()
	if card.is_empty() or str(card.get("status", "")) != "intermission":
		return
	var state_before_forfeit: Dictionary = campaign.state.duplicate(true)
	var result := BEAST_HUNT_CARD_SCRIPT.forfeit(card)
	if not bool(result.get("ok", false)):
		return
	campaign.state["activeArenaCard"] = result["card"]
	campaign.archive_active_beast_hunt_card()
	campaign.state["eventLog"].append("The house forfeited the Beast Hunt after stage %d. Earned stage rewards were retained." % (int(card.get("stageIndex", 0)) + 1))
	if not campaign.save_campaign():
		campaign.state = state_before_forfeit
		arena_status.text = "Beast Hunt forfeit could not be saved: %s" % campaign.last_error
		_refresh_beast_hunt_controls()
		return
	arena_status.text = "BEAST HUNT FORFEITED · All settled stage rewards are retained; no champion purse was awarded."
	_refresh_header()
	_refresh_beast_hunt_controls()
	_refresh_arena_beast_controls()

func _apply_beast_hunt_bout_result() -> void:
	if _reward_applied or combat.battle.is_empty():
		return
	var card := _active_beast_hunt_card()
	if card.is_empty() or str(card.get("status", "")) != "bout_active":
		return
	_reward_applied = true
	var campaign_state_before_settlement: Dictionary = campaign.state.duplicate(true)
	var before: Dictionary = REPORT_SCRIPT.snapshot(campaign.state)
	var outcome := str(combat.battle.get("outcome", "draw"))
	var players: Array = combat.battle.get("players", [])
	if players.is_empty():
		_reward_applied = false
		return
	var actor: Dictionary = players[0]
	var fighter_id := str(actor.get("id", ""))
	var progress: Dictionary = campaign.apply_fighter_combat_progress(fighter_id, actor)
	if not bool(progress.get("ok", false)):
		arena_status.text = "Beast Hunt settlement could not save fighter progress: %s" % str(progress.get("reason", "unknown"))
		_reward_applied = false
		return
	campaign.record_fighter_result(fighter_id, outcome == "players_win")
	var ordinary_reward: Dictionary = _arena_reward(outcome, "beast_encounter")
	var xp_gained := maxi(0, int(ordinary_reward.get("xp", 0)))
	campaign.award_fighter_experience(fighter_id, xp_gained)
	var ammo_ledger := {
		"weaponType": str(actor.get("weaponType", "melee")),
		"ammo": maxi(0, int(actor.get("ammo", 0))),
		"loaded": bool(actor.get("loaded", true))
	}
	var updated_fighter := _fighter_by_id(fighter_id)
	var stage_no := int(card.get("stageIndex", 0)) + 1
	var stage_reward: Dictionary = BEAST_HUNT_CARD_SCRIPT.stage_reward(stage_no, float(card.get("regionReward", 1.0))) if outcome == "players_win" else {}
	if outcome == "players_win":
		campaign.state["denarii"] = int(campaign.state.get("denarii", 0)) + int(stage_reward.get("denarii", 0))
		campaign.state["renown"] = int(campaign.state.get("renown", 0)) + int(stage_reward.get("renown", 0))
		campaign.state["morale"] = clampi(int(campaign.state.get("morale", 50)) + 2, 0, 100)
	else:
		campaign.state["morale"] = clampi(int(campaign.state.get("morale", 50)) - 2, 0, 100)
	var settlement_id := str(combat.battle.get("beastHuntSettlementId", "%s:%d" % [str(card.get("cardId", "")), stage_no]))
	var settled := BEAST_HUNT_CARD_SCRIPT.settle_stage(card, outcome, int(actor.get("hp", 0)), settlement_id, stage_reward)
	if not bool(settled.get("ok", false)):
		arena_status.text = "Beast Hunt stage settlement was rejected: %s" % str(settled.get("reason", "unknown"))
		_reward_applied = false
		return
	var next_card: Dictionary = settled["card"]
	next_card["ammoLedger"] = ammo_ledger
	if outcome == "players_win" and not updated_fighter.is_empty():
		var max_hp := int(updated_fighter.get("maxHp", 1))
		var victory_hp := BEAST_HUNT_CARD_SCRIPT.post_victory_hp(int(updated_fighter.get("hp", 0)), max_hp)
		var roster: Array = campaign.state.get("roster", [])
		for fighter_index in range(roster.size()):
			if str(roster[fighter_index].get("id", "")) == fighter_id:
				roster[fighter_index]["hp"] = victory_hp
				updated_fighter = roster[fighter_index]
				break
		campaign.state["roster"] = roster
		var healing_message := "+4 HP victory heal"
		if stage_no < BEAST_HUNT_CARD_SCRIPT.STAGE_COUNT:
			var medicus_level := int(campaign.state.get("upgrades", {}).get("medicus", 0))
			var hp_recovery: Dictionary = BEAST_HUNT_CARD_SCRIPT.between_stage_hp(victory_hp, max_hp, medicus_level)
			roster = campaign.state.get("roster", [])
			for fighter_index in range(roster.size()):
				if str(roster[fighter_index].get("id", "")) == fighter_id:
					roster[fighter_index]["hp"] = int(hp_recovery.get("hp", roster[fighter_index].get("hp", 0)))
					updated_fighter = roster[fighter_index]
					break
			campaign.state["roster"] = roster
			var recovery_record := BEAST_HUNT_CARD_SCRIPT.record_recovery(next_card, "standard", {
				"hpBefore": victory_hp,
				"hpAfter": int(hp_recovery.get("hp", victory_hp)),
				"recovery": int(hp_recovery.get("recovery", 0)),
				"medicusLevel": medicus_level,
				"fraction": float(hp_recovery.get("recoveryFraction", 0.15))
			})
			if bool(recovery_record.get("ok", false)):
				next_card = recovery_record["card"]
			healing_message += " +%d HP inter-stage recovery (15%% base + Medicus level %d)" % [int(hp_recovery.get("recovery", 0)), medicus_level]
		else:
			healing_message += " · final victory has no further inter-stage recovery"
		campaign.state["eventLog"].append("%s survived beast stage %d and received %s." % [
			str(updated_fighter.get("name", "The gladiator")), stage_no, healing_message
		])
	if str(next_card.get("status", "")) == "completed":
		var final_reward: Dictionary = BEAST_HUNT_CARD_SCRIPT.completion_reward(float(next_card.get("regionReward", 1.0)))
		campaign.state["denarii"] = int(campaign.state.get("denarii", 0)) + int(final_reward.get("denarii", 0))
		campaign.state["renown"] = int(campaign.state.get("renown", 0)) + int(final_reward.get("renown", 0))
		campaign.state["morale"] = clampi(int(campaign.state.get("morale", 50)) + 4, 0, 100)
		campaign.state["eventLog"].append("The house completed the three-stage Beast Hunt and claimed the champion purse of %d denarii and %d renown." % [int(final_reward.get("denarii", 0)), int(final_reward.get("renown", 0))])
	elif str(next_card.get("status", "")) == "failed":
		campaign.state["eventLog"].append("The Beast Hunt ended at stage %d. Rewards already settled from earlier stages were retained; no champion purse was awarded." % stage_no)
	campaign.state["activeArenaCard"] = next_card
	var card_status := str(next_card.get("status", ""))
	if card_status in ["completed", "failed"]:
		campaign.archive_active_beast_hunt_card()
	if not campaign.save_campaign():
		campaign.state = campaign_state_before_settlement
		_reward_applied = false
		arena_status.text = "BEAST HUNT RESULT PAUSED · Settlement save failed and will retry: %s" % campaign.last_error
		return
	var result_name := "WOLF" if stage_no == 1 else "NUMIDIAN LION" if stage_no == 2 else "OLD LION"
	if outcome == "players_win":
		arena_status.text = "STAGE %d CLEARED · %s · +%d DENARII · +%d RENOWN · +%d XP" % [
			stage_no, result_name, int(stage_reward.get("denarii", 0)), int(stage_reward.get("renown", 0)), xp_gained
		]
		if card_status == "completed":
			var final_paid: Dictionary = BEAST_HUNT_CARD_SCRIPT.completion_reward(float(card.get("regionReward", 1.0)))
			arena_status.text += " · CARD COMPLETE · PURSE +%d" % int(final_paid.get("denarii", 0))
		else:
			arena_status.text += " · INTERMISSION · RECOVERY APPLIED"
	else:
		var ending_reason := str(combat.battle.get("terminationReason", ""))
		arena_status.text = "BEAST HUNT %s AT STAGE %d · %s · +%d XP · PREVIOUS REWARDS RETAINED" % ["TIMED OUT" if ending_reason == "timeout" else "ENDED", stage_no, result_name, xp_gained]
	_refresh_header()
	_refresh_arena_command_controls()
	_refresh_beast_hunt_controls()
	_refresh_arena_beast_controls()
	if is_instance_valid(_arena_deployment_panel):
		_arena_deployment_panel.visible = true
	if is_instance_valid(_arena_beast_panel):
		_arena_beast_panel.visible = true
	if is_instance_valid(_arena_start_button):
		_arena_start_button.disabled = true if card_status == "intermission" else false
	if is_instance_valid(health_label):
		health_label.visible = true
	if is_instance_valid(arena_stage):
		arena_stage.custom_minimum_size = Vector2(680, 370)
	_show_battle_report(REPORT_SCRIPT.build(combat.battle, before, campaign.state, []))

func _apply_arena_weather(fighter: Dictionary, arena_weather: Dictionary) -> void:
	var modifiers: Dictionary = campaign.combat_weather_modifiers(fighter, arena_weather)
	fighter["weatherSlip"] = float(modifiers.get("slip", 0.0))
	fighter["weatherEvasion"] = float(modifiers.get("evasion", 0.0))
	fighter["weatherRanged"] = modifiers.get("ranged", {})

func _on_treat_fighter_injury(fighter_id: String) -> void:
	if combat.is_active():
		return
	var result: Dictionary = campaign.treat_fighter_injury(fighter_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
		show_view("roster")
		return
	var messages := {
		"active-bout": "The medicus cannot treat wounds during an active bout.",
		"funds": "The medicus requires %d denarii for that treatment." % int(result.get("cost", 0)),
		"ineligible": "That gladiator cannot receive medicus treatment.",
		"no-acute-injury": "That gladiator has no acute wound to treat.",
		"unknown-injury": "The medicus does not recognize that wound."
	}
	campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "The medicus could not treat that wound.")))
	campaign.save_campaign()
	show_view("roster")

func _on_rehabilitate_fighter_scar(fighter_id: String, scar_index: int) -> void:
	if combat.is_active():
		return
	var result: Dictionary = campaign.rehabilitate_fighter_scar(fighter_id, scar_index)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
		show_view("roster")
		return
	var messages := {
		"active-bout": "The medicus cannot rehabilitate scars during an active bout.",
		"funds": "Scar rehabilitation requires %d denarii." % int(result.get("cost", 0)),
		"ineligible": "That gladiator cannot receive scar rehabilitation.",
		"scar-not-found": "That scar is no longer in the fighter record.",
		"already-rehabilitated": "That scar has already been rehabilitated."
	}
	campaign.state["eventLog"].append(str(messages.get(str(result.get("reason", "unavailable")), "Scar rehabilitation could not be completed.")))
	campaign.save_campaign()
	show_view("roster")

func _prepare_combat_fighter(source: Dictionary) -> Dictionary:
	var fighter := source.duplicate(true)
	var equipment: Dictionary = database.catalog.get("equipment", {})
	fighter = COMBAT_EQUIPMENT_RULES_SCRIPT.normalize_fighter_loadout(fighter, equipment)
	var gear: Dictionary = fighter.get("gear", {})
	var weapon_id := str(gear.get("weapon", ""))
	var weapon: Dictionary = equipment.get(weapon_id, {})
	if weapon.is_empty():
		weapon = _default_weapon_for(str(fighter.get("classId", "murmillo")))
		# Resolve the same school-default weapon before proficiency is calculated,
		# so an invalid legacy primary cannot lend its weapon category to mastery.
		if weapon_id != "__disarmed__" and not weapon.is_empty():
			var default_weapon_id := str(weapon.get("id", ""))
			if not default_weapon_id.is_empty():
				gear["weapon"] = default_weapon_id
				fighter["gear"] = gear
	var mastered_schools: Array = campaign.state.get("masteredSchools", [])
	var bonuses: Dictionary = skill_system.calculate_bonuses(fighter, database.catalog, mastered_schools)
	var borrowed_discipline: Dictionary = skill_system.cross_school_discipline(fighter, database.catalog, mastered_schools)
	if not borrowed_discipline.is_empty():
		fighter["crossSchoolTechniqueName"] = str(borrowed_discipline.get("techniqueName", ""))
		fighter["crossSchoolTechniqueSchoolId"] = str(borrowed_discipline.get("schoolId", ""))
	var school_data: Dictionary = database.school_info(str(fighter.get("classId", "murmillo")))
	fighter["beastClassBonus"] = int(school_data.get("beastBonus", 0)) if str(fighter.get("classId", "")) == "bestiarius" else 0
	for stat_name in ["strength", "technique", "defense", "agility", "luck", "reflexes", "intelligence", "endurance", "vitality", "perception", "discipline", "charisma"]:
		fighter[stat_name] = int(fighter.get(stat_name, 0)) + int(bonuses.get(stat_name, 0)) - campaign.injury_stat_penalty(fighter, stat_name)
	var lanista_effects: Dictionary = lanista_system.effects(campaign.state.get("lanista", {}))
	fighter["defense"] = int(fighter.get("defense", 0)) + int(lanista_effects.get("defenseBonus", 0))
	for slot in ["head", "chest", "shoulders", "waist", "legs", "shield", "offhandWeapon"]:
		var item_id := str(gear.get(slot, ""))
		var item: Dictionary = equipment.get(item_id, {})
		for stat_name in item.get("modifiers", {}).keys():
			if stat_name != "damage":
				fighter[stat_name] = int(fighter.get(stat_name, 0)) + int(item.get("modifiers", {}).get(stat_name, 0))
	fighter = COMBAT_EQUIPMENT_RULES_SCRIPT.apply_primary_weapon_modifiers(fighter, weapon)
	var weapon_modifiers: Dictionary = weapon.get("modifiers", {})
	fighter["weaponDamage"] = int(weapon_modifiers.get("damage", 1)) + int(lanista_effects.get("damageBonus", 0))
	fighter["weaponType"] = str(weapon.get("weaponType", "melee"))
	var sidearm_id := str(gear.get("offhandWeapon", ""))
	var sidearm: Dictionary = equipment.get(sidearm_id, {})
	var sidearm_classes: Array = sidearm.get("classes", []) if sidearm.get("classes", []) is Array else []
	var sidearm_compatible: bool = sidearm.get("slot", "") == "offhandWeapon" and sidearm.get("weaponType", "") == "sidearm" and (sidearm_classes.is_empty() or sidearm_classes.has(str(fighter.get("classId", "murmillo"))))
	fighter["sidearmWeaponId"] = sidearm_id if sidearm_compatible else ""
	fighter["sidearmWeaponType"] = str(sidearm.get("weaponType", "")) if sidearm_compatible else ""
	fighter["sidearmWeaponDamage"] = int(sidearm.get("modifiers", {}).get("damage", 0)) if sidearm_compatible else 0
	var proficiency_system = COMBAT_PROFICIENCY_SCRIPT.new()
	fighter["proficiencies"] = proficiency_system.normalize(fighter.get("proficiencies", {}))
	fighter["dualWieldMasteryEligible"] = proficiency_system.is_dual_wield_eligible(fighter, database.catalog)
	fighter["proficiencyCategory"] = proficiency_system.action_category(fighter, database.catalog)
	var doctore_progression = DOCTORE_SCRIPT.new()
	var doctore: Dictionary = doctore_progression.normalize(campaign.state.get("doctore", doctore_progression.default_state()), campaign.state.get("roster", []))
	var doctore_pupils: Array = doctore.get("pupilIds", [])
	if doctore_pupils.has(str(fighter.get("id", ""))):
		var teacher_class_id := ""
		for candidate in campaign.state.get("roster", []):
			if str(candidate.get("id", "")) == str(doctore.get("fighterId", "")):
				teacher_class_id = str(candidate.get("classId", ""))
				break
		var doctore_effects: Dictionary = doctore_progression.effects(doctore, teacher_class_id, str(fighter.get("classId", "")))
		bonuses["techniqueDamage"] = int(bonuses.get("techniqueDamage", 0)) + int(doctore_effects.get("techniqueDamage", 0))
	fighter["skillBonuses"] = bonuses
	return fighter

func _default_weapon_for(class_id: String) -> Dictionary:
	var equipment: Dictionary = database.catalog.get("equipment", {})
	for weapon_id in equipment:
		var item: Dictionary = equipment[weapon_id]
		if item.get("slot") == "weapon" and item.get("classes", []).has(class_id):
			return item
	return {}

func _on_toggle_pause() -> void:
	if combat.battle.is_empty():
		return
	combat.set_paused(not bool(combat.battle.get("paused", false)))
	arena_status.text = "COMBAT PAUSED" if combat.battle["paused"] else "COMBAT RESUMED"
	_refresh_arena_hud()

func _on_auto_pick_arena_roster() -> void:
	if _arena_format_selector == null or _arena_format_selector.get_selected() < 0:
		return
	var format_id := str(_arena_format_selector.get_item_metadata(_arena_format_selector.get_selected()))
	var required := _arena_format_counts(format_id).x
	_select_default_arena_roster(required)

func _on_cycle_arena_speed() -> void:
	_arena_speed = 2 if _arena_speed == 1 else 4 if _arena_speed == 2 else 1
	if is_instance_valid(_arena_speed_button):
		_arena_speed_button.text = "SPEED x%d" % _arena_speed
	if is_instance_valid(arena_status) and not combat.battle.is_empty() and not bool(combat.battle.get("paused", false)):
		arena_status.text = "WATCH SPEED x%d" % _arena_speed

func _refresh_arena_start_button() -> void:
	if not is_instance_valid(_arena_start_button):
		return
	if _has_active_beast_hunt_card():
		_arena_start_button.disabled = true
		_arena_start_button.tooltip_text = "Complete or forfeit the active Beast Hunt card first."
		return
	if combat.is_active():
		_arena_start_button.disabled = true
		_arena_start_button.tooltip_text = "A bout is already underway."
		return
	if _eligible_arena_roster().is_empty():
		_arena_start_button.disabled = true
		_arena_start_button.tooltip_text = "No eligible gladiators are available."
		return
	if _arena_format_selector == null or _arena_format_selector.get_selected() < 0:
		_arena_start_button.disabled = true
		_arena_start_button.tooltip_text = "No valid arena format is available for the current roster."
		return
	var format_id := str(_arena_format_selector.get_item_metadata(_arena_format_selector.get_selected()))
	var required := _arena_format_counts(format_id).x
	var selected := 0
	if _arena_roster_selector != null:
		selected = _arena_roster_selector.get_selected_items().size()
	_arena_start_button.disabled = selected != required
	if selected != required:
		_arena_start_button.tooltip_text = "Select exactly %d fighter(s) to begin." % required
	else:
		_arena_start_button.tooltip_text = "Begin the selected arena bout."

func _on_quick_resolution() -> void:
	if not combat.is_active():
		_on_start_bout()
	if not combat.is_active():
		return
	if not combat.resolve_to_end():
		if is_instance_valid(arena_status):
			arena_status.text = "Safety step limit reached; the bout remains active."
		return
	_combat_accumulator = 0.0
	if is_instance_valid(arena_stage):
		arena_stage.update_battle(combat.battle)
	if active_view == "arena":
		_refresh_arena_hud()
	_apply_bout_result()

func _show_battle_report(report: Dictionary) -> void:
	var overlay := ColorRect.new()
	overlay.name = "BattleReport"
	overlay.color = Color(0.03, 0.02, 0.02, 0.82)
	overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(overlay)
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var center := CenterContainer.new()
	overlay.add_child(center)
	center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var panel := PanelContainer.new()
	panel.custom_minimum_size = Vector2(620.0, 0.0)
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), Color("#8b6b43"), 0))
	center.add_child(panel)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 12)
	panel.add_child(_with_margin(column, 22, 18))
	column.add_child(_label(REPORT_SCRIPT.title(report), 24, Color("#e6c56f"), true))
	var scroll := ScrollContainer.new()
	scroll.custom_minimum_size = Vector2(576.0, 340.0)
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	column.add_child(scroll)
	var report_text := _label(REPORT_SCRIPT.body(report), 13, Color("#ead8b6"))
	report_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	report_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	scroll.add_child(report_text)
	var close := _button("CONTINUE", Color("#665136"))
	close.name = "BattleReportContinue"
	close.pressed.connect(overlay.queue_free)
	column.add_child(close)

func _apply_bout_result() -> void:
	if _reward_applied or combat.battle.is_empty():
		return
	if _is_beast_hunt_bout():
		_apply_beast_hunt_bout_result()
		return
	_reward_applied = true
	var before: Dictionary = REPORT_SCRIPT.snapshot(campaign.state)
	var rival_events: Array = []
	var outcome := str(combat.battle.get("outcome", "ongoing"))
	if bool(combat.battle.get("freeForAll", false)):
		var rival_state: Dictionary = campaign.state.get("rivalHouses", database.rivals)
		var rival_result: Dictionary = rival_simulation.apply_free_for_all_result(rival_state, combat.battle)
		if bool(rival_result.get("ok", false)):
			campaign.state["rivalHouses"] = rival_result.get("state", rival_state)
			var event_log: Array = campaign.state.get("eventLog", [])
			rival_events = rival_result.get("events", [])
			for rival_event in rival_events:
				event_log.append(str(rival_event))
			campaign.state["eventLog"] = event_log
	var players: Array = combat.battle.get("players", [])
	var roster: Array = campaign.state.get("roster", [])
	var participant_ids: Array[String] = []
	for actor in players:
		var fighter_id := str(actor.get("id", ""))
		if fighter_id.is_empty():
			continue
		for index in range(roster.size()):
			if str(roster[index].get("id", "")) != fighter_id:
				continue
			var progress: Dictionary = campaign.apply_fighter_combat_progress(fighter_id, actor)
			if bool(progress.get("ok", false)):
				participant_ids.append(fighter_id)
			break
	campaign.state["roster"] = roster
	for fighter_id in participant_ids:
		campaign.record_fighter_result(fighter_id, outcome == "players_win")
	if outcome == "players_win":
		var surviving_players: Array[String] = []
		for actor in players:
			var survivor_id := str(actor.get("id", ""))
			if int(actor.get("hp", 0)) > 0 and participant_ids.has(survivor_id):
				surviving_players.append(survivor_id)
		for first_index in range(surviving_players.size()):
			for second_index in range(first_index + 1, surviving_players.size()):
				campaign.apply_bond_event(surviving_players[first_index], surviving_players[second_index], "shared_victory")
	var processed_rescues: Dictionary = {}
	for battle_event in combat.battle.get("events", []):
		if str(battle_event.get("kind", "")) != "bond-rescue":
			continue
		var rescuer_id := str(battle_event.get("sourceId", ""))
		var rescued_id := str(battle_event.get("targetId", ""))
		var rescue_key := "%s|%s" % [rescuer_id, rescued_id]
		if rescuer_id.is_empty() or rescued_id.is_empty() or processed_rescues.has(rescue_key):
			continue
		if not participant_ids.has(rescuer_id) or not participant_ids.has(rescued_id):
			continue
		processed_rescues[rescue_key] = true
		campaign.apply_bond_event(rescuer_id, rescued_id, "arena_rescue")
	var reward := _arena_reward(outcome)
	var lanista_value: Variant = campaign.state.get("lanista", {})
	var lanista_state: Dictionary = lanista_value.duplicate(true) if lanista_value is Dictionary else {}
	var lanista_xp := maxi(10, int(reward.get("xp", 0)))
	var lanista_progress: Dictionary = lanista_system.award_experience(lanista_state, lanista_xp)
	campaign.state["lanista"] = lanista_state
	if int(lanista_progress.get("levelsGained", 0)) > 0:
		var lanista_event_log: Array = campaign.state.get("eventLog", [])
		lanista_event_log.append("The Lanista reached level %d and gained %d doctrine point(s)." % [int(lanista_progress.get("level", 1)), int(lanista_progress.get("levelsGained", 0))])
		campaign.state["eventLog"] = lanista_event_log
	for fighter_id in participant_ids:
		campaign.award_fighter_experience(fighter_id, int(reward.get("xp", 0)))
	var beast_bout := str(combat.battle.get("formatId", "")) == "beast_encounter"
	var beast_name := "Arena beast"
	if beast_bout:
		var beasts: Array = combat.battle.get("enemies", [])
		if not beasts.is_empty() and beasts[0] is Dictionary:
			beast_name = str(beasts[0].get("name", beast_name))
	var status_text := ""
	if outcome == "players_win":
		campaign.state["denarii"] = int(campaign.state.get("denarii", 0)) + int(reward.get("denarii", 0))
		campaign.state["renown"] = int(campaign.state.get("renown", 0)) + int(reward.get("renown", 0))
		campaign.state["morale"] = clampi(int(campaign.state.get("morale", 50)) + int(reward.get("morale", 0)), 0, 100)
		if beast_bout:
			status_text = "BEAST SLAIN - %s - +%d DENARII - +%d RENOWN - +%d XP" % [beast_name.to_upper(), int(reward.get("denarii", 0)), int(reward.get("renown", 0)), int(reward.get("xp", 0))]
			campaign.state["eventLog"].append("The house felled %s in the arena and earned %d denarii and %d renown." % [beast_name, int(reward.get("denarii", 0)), int(reward.get("renown", 0))])
		else:
			status_text = "VICTORY - %d GLADIATORS - +%d DENARII - +%d RENOWN - +%d XP" % [participant_ids.size(), int(reward.get("denarii", 0)), int(reward.get("renown", 0)), int(reward.get("xp", 0))]
			campaign.state["eventLog"].append("The house won an arena bout with %d gladiators and earned %d denarii and %d renown." % [participant_ids.size(), int(reward.get("denarii", 0)), int(reward.get("renown", 0))])
	elif outcome == "draw":
		campaign.state["denarii"] = int(campaign.state.get("denarii", 0)) + int(reward.get("denarii", 0))
		campaign.state["renown"] = int(campaign.state.get("renown", 0)) + int(reward.get("renown", 0))
		campaign.state["morale"] = clampi(int(campaign.state.get("morale", 50)) + int(reward.get("morale", 0)), 0, 100)
		if beast_bout:
			status_text = "THE BEAST STANDS - BOTH SIDES EXHAUSTED - +%d DENARII - +%d XP" % [int(reward.get("denarii", 0)), int(reward.get("xp", 0))]
			campaign.state["eventLog"].append("%s and the challenger exhausted each other. The crowd still tossed %d denarii." % [beast_name, int(reward.get("denarii", 0))])
		else:
			status_text = "DRAW - BOTH SIDES EXHAUSTED - +%d DENARII - +%d XP" % [int(reward.get("denarii", 0)), int(reward.get("xp", 0))]
			campaign.state["eventLog"].append("An arena bout ended without a surviving side. The crowd still tossed %d denarii." % int(reward.get("denarii", 0)))
	else:
		campaign.state["denarii"] = int(campaign.state.get("denarii", 0)) + int(reward.get("denarii", 0))
		campaign.state["renown"] = int(campaign.state.get("renown", 0)) + int(reward.get("renown", 0))
		campaign.state["morale"] = clampi(int(campaign.state.get("morale", 50)) + int(reward.get("morale", 0)), 0, 100)
		status_text = ("THE BEAST PREVAILS" if beast_bout else "DEFEAT") + " - THE HOUSE MUST RECOVER - +%d XP" % int(reward.get("xp", 0))
		if int(reward.get("denarii", 0)) > 0:
			status_text += " - +%d DENARII" % int(reward.get("denarii", 0))
		if beast_bout:
			campaign.state["eventLog"].append("%s survived the challenge. The survivors gain %d XP and the house plans the next card." % [beast_name, int(reward.get("xp", 0))])
		else:
			campaign.state["eventLog"].append("The arena bout ended in defeat. The survivors gain %d XP and the house plans the next card." % int(reward.get("xp", 0)))
	campaign.save_campaign()
	if is_instance_valid(arena_status):
		arena_status.text = status_text
	_refresh_header()
	_refresh_arena_command_controls()
	if is_instance_valid(_arena_deployment_panel):
		_arena_deployment_panel.visible = true
	if is_instance_valid(_arena_beast_panel):
		_arena_beast_panel.visible = true
	_refresh_arena_beast_controls()
	if is_instance_valid(_arena_start_button):
		_arena_start_button.disabled = false
	if is_instance_valid(health_label):
		health_label.visible = true
	if is_instance_valid(arena_stage):
		arena_stage.custom_minimum_size = Vector2(680, 370)
	_show_battle_report(REPORT_SCRIPT.build(combat.battle, before, campaign.state, rival_events))

func _refresh_arena_hud() -> void:
	if combat.battle.is_empty():
		return
	var players: Array = combat.battle.get("players", [])
	var enemies: Array = combat.battle.get("enemies", [])
	if players.is_empty() or enemies.is_empty():
		return
	var events: Array = combat.battle.get("events", [])
	if not events.is_empty():
		arena_log.text = str(events.back().get("text", ""))
	if bool(combat.battle.get("freeForAll", false)):
		var all_actors: Array = combat.battle.get("allActors", [])
		var faction_lines := PackedStringArray()
		for faction in combat.battle.get("factions", []):
			var faction_actors: Array = []
			for actor_id in faction.get("actorIds", []):
				for actor in all_actors:
					if str(actor.get("id", "")) == str(actor_id):
						faction_actors.append(actor)
						break
			faction_lines.append("%s · %d/%d STANDING\n%s" % [
				str(faction.get("name", "Rival House")),
				_count_living_actors(faction_actors),
				faction_actors.size(),
				_arena_side_hud(faction_actors, all_actors)
			])
		health_label.text = "\n\n".join(faction_lines)
		if combat.battle.get("outcome", "ongoing") == "ongoing":
			arena_status.text = "LIVE GRAND CRUCIBLE · %d HOUSES · %.1f SECONDS" % [
				combat.battle.get("factions", []).size(), float(combat.battle.get("elapsed", 0.0))
			]
	elif bool(combat.battle.get("teamBattle", false)):
		var player_alive := _count_living_actors(players)
		var enemy_alive := _count_living_actors(enemies)
		health_label.text = "YOUR HOUSE · %d/%d STANDING\n%s\nOPPOSITION · %d/%d STANDING\n%s" % [
			player_alive, players.size(), _arena_side_hud(players, enemies),
			enemy_alive, enemies.size(), _arena_side_hud(enemies, players)
		]
		if combat.battle.get("outcome", "ongoing") == "ongoing":
			arena_status.text = "LIVE TEAM COMBAT · %d vs %d · %.1f SECONDS" % [
				players.size(), enemies.size(), float(combat.battle.get("elapsed", 0.0))
			]
	else:
		var player: Dictionary = players[0]
		var enemy: Dictionary = enemies[0]
		var player_ammo := " · AMMO %d/%d" % [int(player.get("ammo", 0)), int(player.get("ammoCapacity", 0))] if str(player.get("weaponType", "")) in ["bow", "crossbow", "sling"] else ""
		var enemy_ammo := " · AMMO %d/%d" % [int(enemy.get("ammo", 0)), int(enemy.get("ammoCapacity", 0))] if str(enemy.get("weaponType", "")) in ["bow", "crossbow", "sling"] else ""
		health_label.text = "%s  %d/%d HP  ·  %d%% STAMINA%s       VS       %s  %d/%d HP  ·  %d%% STAMINA%s" % [
			str(player.get("name", "Player")), int(player.get("hp", 0)), int(player.get("maxHp", 1)), int(player.get("stamina", 0)), player_ammo,
			str(enemy.get("name", "Opponent")), int(enemy.get("hp", 0)), int(enemy.get("maxHp", 1)), int(enemy.get("stamina", 0)), enemy_ammo
		]
		if combat.battle.get("outcome", "ongoing") == "ongoing":
			arena_status.text = "LIVE DUEL · %.1f SECONDS" % float(combat.battle.get("elapsed", 0.0))

func _refresh_arena_command_controls() -> void:
	if not is_instance_valid(_arena_command_actor_selector) or not is_instance_valid(_arena_command_target_selector) or not is_instance_valid(_arena_command_apply_button):
		return
	_arena_command_actor_selector.clear()
	_arena_command_target_selector.clear()
	var players: Array = combat.battle.get("players", []) if not combat.battle.is_empty() else _eligible_arena_roster()
	var enemies: Array = combat.battle.get("enemies", []) if not combat.battle.is_empty() else []
	for actor in players:
		if int(actor.get("hp", actor.get("maxHp", 1))) <= 0:
			continue
		var actor_index := _arena_command_actor_selector.item_count
		_arena_command_actor_selector.add_item(str(actor.get("name", "Gladiator")))
		_arena_command_actor_selector.set_item_metadata(actor_index, str(actor.get("id", "")))
	for opponent in enemies:
		if int(opponent.get("hp", 0)) <= 0:
			continue
		var target_index := _arena_command_target_selector.item_count
		_arena_command_target_selector.add_item(str(opponent.get("name", "Opponent")))
		_arena_command_target_selector.set_item_metadata(target_index, str(opponent.get("id", "")))
	if _arena_command_actor_selector.item_count > 0:
		_arena_command_actor_selector.select(0)
	if _arena_command_target_selector.item_count > 0:
		_arena_command_target_selector.select(0)
	else:
		_arena_command_target_selector.add_item("No living opponent")
		_arena_command_target_selector.set_item_metadata(0, "")
		_arena_command_target_selector.select(0)
	_update_arena_command_apply_state()


func _on_arena_command_selection_changed(_index: int = -1) -> void:
	_update_arena_command_apply_state()


func _update_arena_command_apply_state() -> void:
	if not is_instance_valid(_arena_command_actor_selector) or not is_instance_valid(_arena_command_target_selector) or not is_instance_valid(_arena_command_order_selector) or not is_instance_valid(_arena_command_apply_button):
		return
	var disabled := not combat.is_active() or not bool(lanista_system.effects(campaign.state.get("lanista", {})).get("manualControl", false))
	var actor_index := _arena_command_actor_selector.get_selected()
	var target_index := _arena_command_target_selector.get_selected()
	var order_index := _arena_command_order_selector.get_selected()
	if actor_index < 0 or target_index < 0 or order_index < 0:
		disabled = true
	else:
		var actor_id := str(_arena_command_actor_selector.get_item_metadata(actor_index))
		var target_id := str(_arena_command_target_selector.get_item_metadata(target_index))
		var order := str(_arena_command_order_selector.get_item_metadata(order_index))
		if actor_id.is_empty() or target_id.is_empty():
			disabled = true
		else:
			var actor: Dictionary = {}
			for candidate in combat.battle.get("players", []):
				if str(candidate.get("id", "")) == actor_id:
					actor = candidate
					break
			var weapon_type := str(actor.get("weaponType", "melee"))
			var is_solo_duel := not bool(combat.battle.get("teamBattle", false)) and not bool(combat.battle.get("freeForAll", false))
			if order == "sidearm":
				disabled = actor.is_empty() or not is_solo_duel or weapon_type not in ["bow", "crossbow", "sling"] or not bool(actor.get("hasSidearm", false))
			elif order == "ranged":
				disabled = actor.is_empty() or not is_solo_duel or weapon_type not in ["bow", "crossbow", "sling"]
			elif order == "reload":
				disabled = actor.is_empty() or not is_solo_duel or weapon_type != "crossbow" or bool(actor.get("loaded", true)) or int(actor.get("ammo", 0)) <= 0
			elif order == "signature":
				disabled = actor.is_empty() or not is_solo_duel or str(actor.get("rangedSignature", "")).is_empty() or bool(actor.get("signatureShotUsed", false)) or int(actor.get("ammo", 0)) <= 0 or (weapon_type == "crossbow" and not bool(actor.get("loaded", true)))
	if not bool(lanista_system.effects(campaign.state.get("lanista", {})).get("manualControl", false)):
		disabled = true
	_arena_command_apply_button.disabled = disabled


func _on_assign_arena_order() -> void:
	if not combat.is_active() or _arena_command_actor_selector == null or _arena_command_target_selector == null:
		return
	if not bool(lanista_system.effects(campaign.state.get("lanista", {})).get("manualControl", false)):
		arena_status.text = "Unlock Arena Command in the Lanista doctrine tree before issuing direct orders."
		return
	var actor_index := _arena_command_actor_selector.get_selected()
	var target_index := _arena_command_target_selector.get_selected()
	var order_index := _arena_command_order_selector.get_selected()
	if actor_index < 0 or target_index < 0 or order_index < 0:
		return
	var fighter_id := str(_arena_command_actor_selector.get_item_metadata(actor_index))
	var target_id := str(_arena_command_target_selector.get_item_metadata(target_index))
	var order := str(_arena_command_order_selector.get_item_metadata(order_index))
	var result: Dictionary = combat.set_actor_order(fighter_id, order, target_id)
	if not bool(result.get("ok", false)):
		var messages := {
			"battle-ended": "The bout has ended; orders can no longer be given.",
			"invalid-order": "That order is not recognized.",
			"fighter-not-found": "That gladiator is no longer in the bout.",
			"invalid-target": "That target is no longer standing.",
			"fighter-defeated": "A fallen gladiator cannot take orders.",
			"solo-only-order": "Ranged orders apply only to your gladiator in a solo duel.",
			"not-a-ranged-fighter": "This fighter does not wield a bow or crossbow.",
			"no-compatible-sidearm": "This fighter carries no compatible sidearm.",
			"reload-unavailable": "Reload is unavailable: not a crossbow, already loaded, or out of bolts.",
			"signature-not-ready": "The signature shot is not ready: already used, out of ammunition, or crossbow not loaded."
		}
		arena_status.text = "Order rejected: %s" % str(messages.get(str(result.get("reason", "")), "That order cannot be carried out."))
		return
	if _is_active_beast_hunt_bout():
		var order_saved := campaign.record_active_beast_hunt_order(float(combat.battle.get("elapsed", 0.0)), fighter_id, order, target_id)
		var battle_saved := campaign.checkpoint_active_beast_hunt_bout(combat.battle, combat.rng.state)
		if not bool(order_saved.get("ok", false)) or not bool(battle_saved.get("ok", false)):
			combat.set_paused(true)
			arena_status.text = "BEAST HUNT PAUSED · Could not persist that Arena command."
			_refresh_arena_command_controls()
	arena_status.text = "%s · %s" % [order.to_upper(), str(result.get("fighterId", fighter_id))]
	if not target_id.is_empty():
		arena_status.text += " → " + str(_arena_command_target_selector.get_item_text(target_index))
	arena_log.text = "COMMAND · %s · %s" % [str(_arena_command_actor_selector.get_item_text(actor_index)), order.to_upper()]

func _count_living_actors(actors: Array) -> int:
	var count := 0
	for actor in actors:
		if int(actor.get("hp", 0)) > 0:
			count += 1
	return count

func _arena_side_hud(actors: Array, opponents: Array) -> String:
	var lines := PackedStringArray()
	for actor in actors:
		var target_name := "—"
		var range_readout := "RANGE —"
		var target_id := str(actor.get("targetId", ""))
		for opponent in opponents:
			if str(opponent.get("id", "")) == target_id:
				target_name = str(opponent.get("name", "opponent"))
				var distance := Vector2(float(actor.get("x", 0.0)), float(actor.get("y", 0.0))).distance_to(Vector2(float(opponent.get("x", 0.0)), float(opponent.get("y", 0.0))))
				var range_band := "CLOSE" if distance <= 58.0 else "ENGAGED" if distance <= 105.0 else "LONG" if distance <= 285.0 else "EXTREME"
				range_readout = "RANGE %s · %.0f" % [range_band, distance]
				break
		var status := "FALLEN" if int(actor.get("hp", 0)) <= 0 else str(actor.get("phase", "guard")).to_upper()
		var order := str(actor.get("manualOrder", "autonomous")).to_upper()
		if order != "AUTONOMOUS":
			status += " / " + order
		var faction_name := str(actor.get("factionName", ""))
		var display_name := str(actor.get("name", "Gladiator"))
		if not faction_name.is_empty():
			display_name += " · " + faction_name
		var weapon_type := str(actor.get("weaponType", "melee"))
		var active_weapon_type := str(actor.get("activeWeaponType", weapon_type))
		var weapon_label := "SIDEARM" if active_weapon_type == "sidearm" else "UNARMED" if active_weapon_type == "unarmed" else "CROSSBOW" if active_weapon_type == "crossbow" else "BOW" if active_weapon_type == "bow" else active_weapon_type.to_upper()
		var ammunition := ""
		if weapon_type in ["bow", "crossbow", "sling"]:
			ammunition = "  ·  AMMO %d/%d" % [int(actor.get("ammo", 0)), int(actor.get("ammoCapacity", 0))]
		var active_weapon_readout := "  ·  %s" % weapon_label
		var ranged_signature := str(actor.get("rangedSignature", ""))
		if not ranged_signature.is_empty():
			var signature_name := "PIERCING VOLLEY" if ranged_signature == "piercing_volley" else "CRUSHING BOLT"
			var signature_state := "USED" if bool(actor.get("signatureShotUsed", false)) else "READY"
			active_weapon_readout += "  ·  %s %s" % [signature_name, signature_state]
		lines.append("%s  %d/%d HP  ·  %d%% STA  ·  %s  ·  %s  ·  %s%s  ·  %s" % [
			display_name,
			int(actor.get("hp", 0)),
			int(actor.get("maxHp", 1)),
			int(actor.get("stamina", 0)),
			status,
			range_readout,
			ammunition,
			active_weapon_readout,
			target_name
		])
	return "\n".join(lines)

func _on_advance_week() -> void:
	campaign.advance_week(database)
	var current_rivals: Dictionary = campaign.state.get("rivalHouses", database.rivals)
	var rival_result: Dictionary = rival_simulation.advance_week(
		current_rivals,
		database.rivals,
		int(campaign.state.get("week", 1)),
		int(campaign.state.get("year", 1)),
		int(campaign.state.get("renown", 0))
	)
	campaign.state["rivalHouses"] = rival_result.get("state", current_rivals)
	for event in rival_result.get("events", []):
		var event_log: Array = campaign.state.get("eventLog", [])
		event_log.append(str(event.get("text", "A rival house acted this week.")))
		while event_log.size() > 120:
			event_log.pop_front()
		campaign.state["eventLog"] = event_log
	campaign.save_campaign()
	_refresh_header()
	if active_view in ["estate", "rivals", "ludus", "training", "architect"]:
		show_view(active_view)

func _on_recruit() -> void:
	if campaign.get_housed_fighter_count() >= campaign.get_roster_capacity():
		campaign.state["eventLog"].append("The ludus is full. Commission courtyard space from the architect before recruiting another gladiator.")
		campaign.save_campaign()
		show_view("roster")
		return
	if int(campaign.state.get("denarii", 0)) < 70:
		campaign.state["eventLog"].append("Recruiting a pugilist costs 70 denarii.")
		campaign.save_campaign()
		show_view("roster")
		return
	var roster: Array = campaign.state.get("roster", [])
	var number := roster.size() + 1
	var recruit := database.make_fighter("pugilist", "Aulus Cestus %d" % number, "recruit-pugilist-%d" % number, 1)
	roster.append(recruit)
	campaign.state["roster"] = roster
	campaign.state["denarii"] = int(campaign.state.get("denarii", 0)) - 70
	campaign.state["eventLog"].append("%s joined the ludus." % recruit["name"])
	campaign.save_campaign()
	show_view("roster")

func _build_doctore_instruction_panel(parent: VBoxContainer) -> void:
	var progression = DOCTORE_SCRIPT.new()
	var doctore_value: Variant = campaign.state.get("doctore", progression.default_state())
	var doctore: Dictionary = progression.normalize(doctore_value, campaign.state.get("roster", []))
	var roster: Array = campaign.state.get("roster", [])
	var panel := PanelContainer.new()
	panel.name = "DoctoreInstructionDossier"
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#29241e"), Color("#80613d"), 0))
	parent.add_child(panel)
	var body := VBoxContainer.new()
	body.add_theme_constant_override("separation", 7)
	panel.add_child(_with_margin(body, 10, 9))
	body.add_child(_label("THE DOCTORE · LEVEL %d · %d / %d TEACHING XP" % [
		int(doctore.get("level", 1)), int(doctore.get("xp", 0)),
		80 + (int(doctore.get("level", 1)) - 1) * 40
	], 10, Color("#c4a16b"), true))
	var instructor_row := HBoxContainer.new()
	instructor_row.add_theme_constant_override("separation", 8)
	body.add_child(instructor_row)
	instructor_row.add_child(_label("INSTRUCTOR", 8, Color("#b18b57"), true))
	var instructor_selector := OptionButton.new()
	instructor_selector.name = "DoctoreInstructorSelector"
	instructor_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	instructor_selector.add_item("NO DOCTORE")
	instructor_selector.set_item_metadata(0, "")
	var instructor_index := 0
	for fighter in roster:
		if not progression.is_teacher_eligible(fighter):
			continue
		var option_index := instructor_selector.item_count
		instructor_selector.add_item("%s · %s%s" % [
			str(fighter.get("name", "Gladiator")), str(fighter.get("classId", "school")).to_upper(),
			" · VETERAN" if bool(fighter.get("retired", false)) else ""
		])
		instructor_selector.set_item_metadata(option_index, str(fighter.get("id", "")))
		if str(fighter.get("id", "")) == str(doctore.get("fighterId", "")):
			instructor_index = option_index
	instructor_selector.select(instructor_index)
	instructor_row.add_child(instructor_selector)
	var appoint := _button("APPOINT", Color("#745538"))
	appoint.name = "AppointDoctore"
	appoint.pressed.connect(_on_assign_doctore.bind(instructor_selector))
	instructor_row.add_child(appoint)
	var teacher: Dictionary = {}
	for fighter in roster:
		if str(fighter.get("id", "")) == str(doctore.get("fighterId", "")):
			teacher = fighter
			break
	if teacher.is_empty():
		body.add_child(_label("Choose a living instructor or a retired veteran whose role is Instructor. The appointed Doctore cannot be assigned as their own pupil.", 9, Color("#aaa08d")))
		_build_doctore_specializations(body, doctore, progression)
		return
	var capacity := progression.pupil_capacity(doctore)
	var current_pupils: Array = doctore.get("pupilIds", [])
	body.add_child(_label("%s · %s SCHOOL · %d / %d PUPIL SLOTS" % [
		str(teacher.get("name", "Doctore")), str(teacher.get("classId", "unknown")).to_upper(),
		current_pupils.size(), capacity
	], 9, Color("#e0cfad"), true))
	var configuration_row := HBoxContainer.new()
	configuration_row.add_theme_constant_override("separation", 8)
	body.add_child(configuration_row)
	var style_selector := OptionButton.new()
	style_selector.name = "DoctoreTeachingStyle"
	style_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var selected_style_index := 0
	for style in progression.TEACHING_STYLES:
		var option_index := style_selector.item_count
		style_selector.add_item(str(style.get("name", "")))
		style_selector.set_item_metadata(option_index, str(style.get("id", "")))
		if str(style.get("id", "")) == str(doctore.get("teachingStyle", "itinerant")):
			selected_style_index = option_index
	style_selector.select(selected_style_index)
	configuration_row.add_child(style_selector)
	var plan_selector := OptionButton.new()
	plan_selector.name = "DoctoreWeeklyLessonPlan"
	plan_selector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var selected_plan_index := 0
	for plan in progression.LESSON_PLANS:
		var option_index := plan_selector.item_count
		plan_selector.add_item(str(plan.get("name", "")))
		plan_selector.set_item_metadata(option_index, str(plan.get("id", "")))
		if str(plan.get("id", "")) == str(doctore.get("lessonPlanId", "tempo")):
			selected_plan_index = option_index
	plan_selector.select(selected_plan_index)
	configuration_row.add_child(plan_selector)
	var selected_plan: Dictionary = progression.lesson_plan(str(doctore.get("lessonPlanId", "tempo")))
	var description := _label(str(selected_plan.get("description", "Select a weekly lesson plan.")), 9, Color("#aaa08d"))
	description.name = "DoctoreLessonDescription"
	description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.add_child(description)
	var pupil_list := ItemList.new()
	pupil_list.name = "DoctorePupilSelection"
	pupil_list.custom_minimum_size = Vector2(0.0, 112.0)
	pupil_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	pupil_list.select_mode = ItemList.SELECT_MULTI
	pupil_list.add_theme_stylebox_override("panel", _panel_style(Color("#201c18"), Color("#574633"), 0))
	for fighter in roster:
		if str(fighter.get("id", "")) == str(doctore.get("fighterId", "")) or not progression.is_pupil_eligible(fighter):
			continue
		var fighter_id := str(fighter.get("id", ""))
		var index := pupil_list.item_count
		pupil_list.add_item("%s · %s%s" % [
			str(fighter.get("name", "Gladiator")), str(fighter.get("classId", "school")).to_upper(),
			" · INJURED" if int(fighter.get("injured", 0)) > 0 else ""
		])
		pupil_list.set_item_metadata(index, fighter_id)
		if current_pupils.has(fighter_id):
			pupil_list.select(index, false)
	body.add_child(pupil_list)
	var apply := _button("SET WEEKLY LESSON & PUPILS", Color("#526044"))
	apply.name = "ApplyDoctoreLesson"
	apply.pressed.connect(_on_configure_doctore_lesson.bind(style_selector, plan_selector, pupil_list))
	body.add_child(apply)
	var report: Dictionary = doctore.get("lastReport", {})
	if not report.is_empty():
		body.add_child(_label("LAST WEEK · %s · %d/%d PUPILS · +%d DOCTORE XP" % [
			str(report.get("text", "")), int(report.get("pupilsProcessed", 0)),
			current_pupils.size(), int(report.get("teachingXp", 0))
		], 8, Color("#b18b57")))
	_build_doctore_specializations(body, doctore, progression)


func _build_doctore_specializations(parent: VBoxContainer, doctore: Dictionary, progression) -> void:
	var section := VBoxContainer.new()
	section.name = "DoctoreSpecializations"
	section.add_theme_constant_override("separation", 6)
	parent.add_child(section)
	section.add_child(_label("DOCTORE SPECIALIZATIONS · %d SKILL POINTS" % int(doctore.get("skillPoints", 0)), 9, Color("#c4a16b"), true))
	section.add_child(_label("Choose how this instructor teaches. Each rank costs one Doctore skill point; prerequisites and current ranks remain visible.", 8, Color("#aaa08d")))
	var grid := GridContainer.new()
	grid.name = "DoctoreSpecializationGrid"
	grid.columns = 2
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 8)
	grid.add_theme_constant_override("v_separation", 6)
	section.add_child(grid)
	for skill_value in progression.SKILLS:
		var skill: Dictionary = skill_value
		var skill_id := str(skill.get("id", ""))
		var state: Dictionary = progression.skill_state(doctore, skill_id)
		var current_rank := int(state.get("rank", progression.rank(doctore, skill_id)))
		var maximum := int(skill.get("maxRank", 1))
		var card := PanelContainer.new()
		card.name = "DoctoreSkillCard_%s" % skill_id
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.add_theme_stylebox_override("panel", _panel_style(Color("#211d18"), Color("#574633"), 0))
		grid.add_child(card)
		var card_body := HBoxContainer.new()
		card_body.add_theme_constant_override("separation", 8)
		card.add_child(_with_margin(card_body, 7, 7))
		var details := VBoxContainer.new()
		details.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		details.add_theme_constant_override("separation", 3)
		card_body.add_child(details)
		details.add_child(_label("%s · %d/%d" % [str(skill.get("name", skill_id)), current_rank, maximum], 9, Color("#e0cfad"), true))
		var description := _label(str(skill.get("description", "")), 8, Color("#aaa08d"))
		description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		details.add_child(description)
		var state_text := ""
		match str(state.get("state", "locked")):
			"available":
				state_text = "READY TO LEARN"
			"points":
				state_text = "NEED 1 SKILL POINT"
			"maxed":
				state_text = "MAXIMUM RANK"
			"locked":
				var reason := str(state.get("reason", "locked"))
				if reason == "level":
					state_text = "REQUIRES DOCTORE LEVEL %d" % int(state.get("unlock", {}).get("requiredLevel", 1))
				elif reason == "prerequisite":
					var missing: Array = state.get("unlock", {}).get("missing", [])
					if not missing.is_empty():
						var required: Dictionary = missing[0]
						var required_skill: Dictionary = progression.find_skill(str(required.get("id", "")))
						state_text = "REQUIRES %s RANK %d" % [str(required_skill.get("name", required.get("id", "SKILL"))).to_upper(), int(required.get("rank", 1))]
					else:
						state_text = "PREREQUISITE REQUIRED"
				else:
					state_text = "UNAVAILABLE"
		details.add_child(_label(state_text, 7, Color("#b18b57")))
		var action := _button("MAXED" if current_rank >= maximum else "LEARN" if current_rank == 0 else "UPGRADE", Color("#745538"))
		action.name = "DoctoreSkill_%s" % skill_id
		action.disabled = str(state.get("state", "")) != "available"
		action.pressed.connect(_on_purchase_doctore_skill.bind(skill_id))
		card_body.add_child(action)


func _on_purchase_doctore_skill(skill_id: String) -> void:
	var result: Dictionary = campaign.purchase_doctore_skill(skill_id)
	if not bool(result.get("ok", false)):
		var messages := {
			"unknown-skill": "That Doctore specialization is not recognized.",
			"max-rank": "This specialization has reached its maximum rank.",
			"level": "The Doctore has not reached the required teaching level.",
			"prerequisite": "Learn the required teaching specialization first.",
			"points": "The Doctore needs an available skill point."
		}
		var reason := str(result.get("reason", "locked"))
		var notice := AcceptDialog.new()
		notice.dialog_text = str(messages.get(reason, "This specialization cannot be learned yet."))
		add_child(notice)
		notice.popup_centered()
		return
	campaign.save_campaign()
	show_view("training")

func _on_assign_doctore(selector: OptionButton) -> void:
	if selector == null or selector.selected < 0:
		return
	var fighter_id := str(selector.get_item_metadata(selector.selected))
	var result: Dictionary = campaign.assign_doctore(fighter_id)
	if not bool(result.get("ok", false)):
		var notice := AcceptDialog.new()
		notice.dialog_text = "Choose an available gladiator or an eligible retired instructor."
		add_child(notice)
		notice.popup_centered()
		return
	campaign.save_campaign()
	show_view("training")

func _on_configure_doctore_lesson(style_selector: OptionButton, plan_selector: OptionButton, pupil_list: ItemList) -> void:
	if style_selector == null or plan_selector == null or pupil_list == null:
		return
	var pupil_ids: Array = []
	for index in pupil_list.get_selected_items():
		pupil_ids.append(str(pupil_list.get_item_metadata(index)))
	var result: Dictionary = campaign.configure_doctore_lesson(
		str(style_selector.get_item_metadata(style_selector.selected)),
		str(plan_selector.get_item_metadata(plan_selector.selected)), pupil_ids
	)
	if not bool(result.get("ok", false)):
		var reasons := {
			"no-doctore": "Appoint a Doctore before planning lessons.",
			"unknown-style": "The selected teaching identity is not recognised.",
			"unknown-plan": "The selected lesson plan is not recognised.",
			"pupil-ineligible": "One selected gladiator is not eligible for instruction.",
			"school-mismatch": "Schoolmaster instruction accepts pupils of the Doctore's own fighting school only.",
			"capacity": "The selected pupils exceed the instructor's weekly teaching capacity.",
			"minimum-pupils": "This lesson requires at least %d pupils." % int(result.get("minimum", 2))
		}
		var notice := AcceptDialog.new()
		notice.dialog_text = str(reasons.get(str(result.get("reason", "")), "The weekly lesson could not be saved."))
		add_child(notice)
		notice.popup_centered()
		return
	campaign.save_campaign()
	show_view("training")

func _on_train_fighter(fighter_id: String) -> void:
	var target: Dictionary = {}
	for fighter in campaign.state.get("roster", []):
		if str(fighter.get("id", "")) == fighter_id:
			target = fighter
			break
	if target.is_empty():
		return
	if fighter_id == str(campaign.state.get("doctore", {}).get("fighterId", "")):
		campaign.state["eventLog"].append("The appointed Doctore instructs the household and cannot take pupil drills.")
		campaign.save_campaign()
		show_view("training")
		return
	if bool(target.get("fallen", false)) or bool(target.get("freed", false)) or bool(target.get("executed", false)) or int(target.get("injured", 0)) > 0 or int(target.get("hp", 0)) <= 0:
		campaign.state["eventLog"].append("%s cannot train until recovered and available." % str(target.get("name", "This fighter")))
		campaign.save_campaign()
		show_view("training")
		return
	if campaign.remaining_weekly_drills(fighter_id) <= 0:
		campaign.state["eventLog"].append("%s has already completed all focused drills this week. Advance the week to recover training actions." % str(target.get("name", "This fighter")))
		campaign.save_campaign()
		show_view("training")
		return
	campaign.award_fighter_experience(fighter_id, 12)
	var drill_result: Dictionary = campaign.record_weekly_drill(fighter_id)
	if not bool(drill_result.get("ok", false)):
		campaign.state["eventLog"].append("%s could not complete the focused drill." % str(target.get("name", "This fighter")))
		campaign.save_campaign()
		show_view("training")
		return
	var precision_gained := false
	for fighter_index in range(campaign.state.get("roster", []).size()):
		var fighter: Dictionary = campaign.state["roster"][fighter_index]
		if str(fighter.get("id", "")) != fighter_id:
			continue
		fighter["hp"] = mini(int(fighter.get("maxHp", 1)), int(fighter.get("hp", 0)) + 4)
		if bool(drill_result.get("precisionBonus", false)):
			var current_technique := int(fighter.get("technique", 0))
			fighter["technique"] = mini(10, current_technique + 1)
			precision_gained = int(fighter["technique"]) > current_technique
		campaign.state["roster"][fighter_index] = fighter
		break
	campaign.state["morale"] = mini(100, int(campaign.state.get("morale", 50)) + 1)
	var drill_message := "A focused drill was completed in the training yard."
	if precision_gained:
		drill_message += " The Doctore's Drillmaster doctrine added +1 Technique."
	campaign.state["eventLog"].append(drill_message)
	campaign.save_campaign()
	show_view("training")

func _on_assign_training_station(fighter_id: String, selector: OptionButton) -> void:
	if selector == null or selector.item_count == 0 or selector.selected < 0:
		return
	var station_id := str(selector.get_item_metadata(selector.selected))
	var result: Dictionary = campaign.assign_training_station(fighter_id, station_id)
	if bool(result.get("ok", false)):
		campaign.save_campaign()
		show_view("training")
		return
	var messages := {
		"fighter-ineligible": "This gladiator cannot be assigned to training.",
		"station-not-built": "Commission the corresponding station through the architect first.",
		"station-full": "Every place at this station is already assigned.",
		"stat-capped": "This attribute has reached the training ceiling of 10.",
		"unknown-station": "That training station is not recognised."
	}
	var notice := AcceptDialog.new()
	notice.dialog_text = str(messages.get(str(result.get("reason", "")), "The training assignment could not be changed."))
	add_child(notice)
	notice.popup_centered()

func _on_import_legacy() -> void:
	var dialog := FileDialog.new()
	dialog.file_mode = FileDialog.FILE_MODE_OPEN_FILE
	dialog.access = FileDialog.ACCESS_FILESYSTEM
	dialog.add_filter("*.json", "Blood & Laurel legacy save")
	dialog.file_selected.connect(_on_legacy_file_selected)
	add_child(dialog)
	dialog.popup_centered_ratio(0.72)


func _on_start_fresh_campaign() -> void:
	var confirmation := ConfirmationDialog.new()
	confirmation.title = "Preserve and replace campaign"
	confirmation.dialog_text = "The current campaign file will be copied to a separate recovery backup before a new ludus is created. Continue-"
	confirmation.confirmed.connect(_confirm_start_fresh_campaign)
	add_child(confirmation)
	confirmation.popup_centered()

func _confirm_start_fresh_campaign() -> void:
	if campaign.start_fresh_campaign(database):
		show_view("estate")
	else:
		var warning := AcceptDialog.new()
		warning.dialog_text = campaign.last_error
		add_child(warning)
		warning.popup_centered()

func _on_legacy_file_selected(path: String) -> void:
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return
	if campaign.import_legacy_save(file.get_as_text()):
		show_view("legacy")
	else:
		var warning := AcceptDialog.new()
		warning.dialog_text = campaign.last_error
		add_child(warning)
		warning.popup_centered()

func _refresh_header() -> void:
	if money_label:
		money_label.text = "DENARII  %d" % int(campaign.state.get("denarii", 0))
	if week_label:
		week_label.text = "YEAR %d  ·  WEEK %02d" % [int(campaign.state.get("year", 1)), int(campaign.state.get("week", 1))]

func _section_heading(title_text: String, subtitle: String) -> Control:
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 2)
	box.add_child(_label(title_text, 21, Color("#ead8b6"), true))
	box.add_child(_label(subtitle, 11, Color("#b2a187")))
	return box

func _metric(caption: String, value: String) -> Control:
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 1)
	box.add_child(_label(caption, 9, Color("#a98a5d"), true))
	box.add_child(_label(value, 15, Color("#e0cfad"), true))
	return box

func _info_card(title_text: String, body_text: String, accent: Color) -> Control:
	var panel := PanelContainer.new()
	panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	panel.add_theme_stylebox_override("panel", _panel_style(Color("#292722"), accent, 10))
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 6)
	panel.add_child(_with_margin(box, 12, 12))
	box.add_child(_label(title_text, 13, Color("#ead8b6"), true))
	var body := _label(body_text, 10, Color("#b9ad96"))
	body.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	box.add_child(body)
	return panel

func _label(text_value: String, font_size: int, color: Color, bold: bool = false) -> Label:
	var label := Label.new()
	label.text = text_value
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	if bold:
		label.add_theme_color_override("font_shadow_color", Color("#100e0d"))
	return label

func _button(text_value: String, color: Color) -> Button:
	var button := Button.new()
	button.text = text_value
	button.custom_minimum_size = Vector2(0, 32)
	button.add_theme_font_size_override("font_size", 10)
	button.add_theme_color_override("font_color", Color("#f0dfbd"))
	button.add_theme_color_override("font_hover_color", Color("#fff0d4"))
	button.add_theme_color_override("font_disabled_color", Color("#81745f"))
	button.add_theme_stylebox_override("normal", _panel_style(color, color.lightened(0.18), 0))
	button.add_theme_stylebox_override("hover", _panel_style(color.lightened(0.10), color.lightened(0.28), 0))
	button.add_theme_stylebox_override("pressed", _panel_style(color.darkened(0.12), color, 0))
	button.add_theme_stylebox_override("disabled", _panel_style(color.darkened(0.24), color.darkened(0.12), 0))
	button.add_theme_stylebox_override("focus", _panel_style(Color(0.0, 0.0, 0.0, 0.0), Color("#d8b46c"), 0))
	return button

func _panel_style(background: Color, border: Color, _radius: int) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = background
	style.border_color = border
	style.set_border_width_all(1)
	style.border_width_bottom = 2
	style.border_width_right = 2
	style.set_corner_radius_all(0)
	style.content_margin_left = 8
	style.content_margin_right = 8
	style.content_margin_top = 6
	style.content_margin_bottom = 6
	return style

func _with_margin(child: Control, horizontal: int, vertical: int) -> MarginContainer:
	var margin := MarginContainer.new()
	margin.size_flags_horizontal = child.size_flags_horizontal
	margin.size_flags_vertical = child.size_flags_vertical
	margin.add_theme_constant_override("margin_left", horizontal)
	margin.add_theme_constant_override("margin_right", horizontal)
	margin.add_theme_constant_override("margin_top", vertical)
	margin.add_theme_constant_override("margin_bottom", vertical)
	margin.add_child(child)
	return margin
