extends Control
class_name ArenaStage

const FIGHTER_SCRIPT = preload("res://scripts/pixel_fighter.gd")
const BEAST_RULES_SCRIPT = preload("res://scripts/beast_combat_rules.gd")
const STATUS_OVERLAY_SCRIPT = preload("res://scripts/arena_status_overlay.gd")
const CROWD_OVERLAY_SCRIPT = preload("res://scripts/arena_crowd_overlay.gd")
const STONE_DARK := Color("#302b29")
const STONE := Color("#625348")
const STONE_LIGHT := Color("#92775a")
const SAND := Color("#b68b56")
const SAND_LIGHT := Color("#d2aa70")
const RED := Color("#6d3537")
const FRAME_BUDGET_MICROSECONDS := 16667
const FRAME_BUDGET_REPORT_INTERVAL := 5.0
const MAX_ARENA_EFFECT_PARTICLES := 240
const MAX_BLOOD_STAINS := 90

var player_sprite: PixelFighter
var enemy_sprite: PixelFighter
var _team_sprites: Dictionary = {}
var _team_sprite_catalog: Dictionary = {}
var _status_overlay
var _crowd_overlay: ArenaCrowdOverlay
# P281: display scales restored for legibility after owner review;
# the richer arena carries the wider read instead.
const SOLO_DISPLAY_SCALE := 6.0
var _team_display_scale := 4.0
var _floor_y := 0.0
var _player_x := 0.0
var _enemy_x := 0.0
var _reduced_motion := false
var _clock := 0.0
var _backdrop_viewport: SubViewport
var _backdrop_renderer: ArenaStage
var _is_backdrop_renderer := false
var _backdrop_cache_ready := false
var _frame_budget_probe_enabled := OS.is_debug_build()
var _frame_budget_context := "arena"
var _frame_budget_window_elapsed := 0.0
var _frame_budget_samples_us := PackedInt64Array()
var _frame_budget_reports: Array[Dictionary] = []
var _last_event_count := 0
var _last_event_sequence := 0
var _effects: Array[Dictionary] = []
var _blood_stains: Array[Dictionary] = []
var _camera_shake := 0.0
var _impact_flash := 0.0
var _climate := "temperate"
var _season := "summer"
var _weather := "clear"

func _ready() -> void:
	custom_minimum_size = Vector2(680, 420)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	if _is_backdrop_renderer:
		return
	_crowd_overlay = CROWD_OVERLAY_SCRIPT.new()
	_crowd_overlay.name = "ArenaCrowdOverlay"
	_crowd_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_crowd_overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_crowd_overlay)
	player_sprite = FIGHTER_SCRIPT.new()
	enemy_sprite = FIGHTER_SCRIPT.new()
	add_child(player_sprite)
	add_child(enemy_sprite)
	_status_overlay = STATUS_OVERLAY_SCRIPT.new()
	_status_overlay.name = "CombatantStatusOverlay"
	_status_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_status_overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_status_overlay.clip_contents = false
	_status_overlay.z_as_relative = false
	_status_overlay.z_index = 2047
	add_child(_status_overlay)
	player_sprite.visible = false
	enemy_sprite.visible = false
	_player_x = size.x * 0.34
	_enemy_x = size.x * 0.66
	_initialize_backdrop_cache()


func _initialize_backdrop_cache() -> void:
	if _is_backdrop_renderer:
		return
	var viewport := SubViewport.new()
	viewport.name = "ArenaBackdropCache"
	viewport.disable_3d = true
	viewport.transparent_bg = false
	viewport.render_target_clear_mode = SubViewport.CLEAR_MODE_ALWAYS
	viewport.render_target_update_mode = SubViewport.UPDATE_ONCE
	viewport.size = Vector2i(maxi(1, int(roundf(size.x))), maxi(1, int(roundf(size.y))))
	add_child(viewport)
	_backdrop_viewport = viewport
	var renderer := ArenaStage.new()
	renderer.name = "ArenaBackdropRenderer"
	renderer._is_backdrop_renderer = true
	renderer.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	renderer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	renderer.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	viewport.add_child(renderer)
	_backdrop_renderer = renderer
	_refresh_backdrop_cache()


func _refresh_backdrop_cache() -> void:
	if _is_backdrop_renderer or not is_instance_valid(_backdrop_viewport) or not is_instance_valid(_backdrop_renderer):
		return
	_backdrop_cache_ready = false
	_backdrop_renderer._clock = _clock
	_backdrop_renderer._climate = _climate
	_backdrop_renderer._season = _season
	_backdrop_renderer._weather = _weather
	_backdrop_renderer.queue_redraw()
	if not RenderingServer.frame_post_draw.is_connected(_on_backdrop_cache_frame_drawn):
		RenderingServer.frame_post_draw.connect(_on_backdrop_cache_frame_drawn, CONNECT_ONE_SHOT)
	_backdrop_viewport.render_target_update_mode = SubViewport.UPDATE_ONCE


func _on_backdrop_cache_frame_drawn() -> void:
	if _is_backdrop_renderer or not is_instance_valid(_backdrop_viewport):
		return
	_backdrop_cache_ready = true
	queue_redraw()


func configure_frame_budget_probe(context: String) -> void:
	_frame_budget_probe_enabled = true
	var normalized_context := context.strip_edges()
	_frame_budget_context = normalized_context if not normalized_context.is_empty() else "arena"
	_frame_budget_window_elapsed = 0.0
	_frame_budget_samples_us.clear()
	_frame_budget_reports.clear()


func get_frame_budget_reports() -> Array:
	return _frame_budget_reports.duplicate(true)


func set_reduced_motion(value: bool) -> void:
	_reduced_motion = value
	if is_instance_valid(_crowd_overlay):
		_crowd_overlay.set_reduced_motion(value)

func set_environment(region_id: String, season_id: String, weather_id: String, world_data: Dictionary) -> void:
	_climate = str(world_data.get("arenaClimates", {}).get(region_id, "temperate"))
	_season = season_id
	_weather = weather_id
	var season_index := ["spring", "summer", "autumn", "winter"].find(season_id)
	if _climate == "arid":
		if _weather in ["snow", "mud"]:
			_weather = "rain"
		elif _weather == "frost":
			_weather = "clear"
		elif season_index == 1 and _weather in ["clear", "rain"]:
			_weather = "heat"
	elif _climate == "marsh" and _weather == "rain" and season_index != 3:
		_weather = "mud"
	_refresh_backdrop_cache()
	queue_redraw()

func setup_fighters(player: Dictionary, enemy: Dictionary, sprite_data: Dictionary) -> void:
	clear_fighters()
	player_sprite.configure(player, sprite_data, false, false, SOLO_DISPLAY_SCALE)
	enemy_sprite.configure(enemy, sprite_data, true, true, SOLO_DISPLAY_SCALE)
	player_sprite.visible = true
	enemy_sprite.visible = true
	_player_x = size.x * 0.34
	_enemy_x = size.x * 0.66
	_layout_fighters()
	queue_redraw()

func setup_team_fighters(players: Array, enemies: Array, sprite_data: Dictionary) -> void:
	clear_fighters()
	_team_sprite_catalog = sprite_data.duplicate(true)
	_last_event_count = 0
	_last_event_sequence = 0
	# Keep source pixels on an integer grid at every team size; lane depth remains in floor position and draw order.
	# Keep every team fighter prominent at desktop distance with a crisp, uniform pixel footprint.
	# 3v3 fighters stay prominent at a five-pixel grid; 5v5 uses a tighter integer grid to prevent crowding.
	_team_display_scale = 5.0 if maxi(players.size(), enemies.size()) <= 3 else 3.0
	for actor in players:
		if actor is Dictionary:
			_ensure_team_sprite(actor, false, sprite_data)
	for actor in enemies:
		if actor is Dictionary:
			_ensure_team_sprite(actor, true, sprite_data)
	update_battle({"teamBattle": true, "players": players, "enemies": enemies, "events": []})

func _ensure_team_sprite(actor: Dictionary, is_enemy: bool, sprite_data: Dictionary) -> PixelFighter:
	var actor_id := str(actor.get("id", ""))
	if actor_id.is_empty():
		return null
	if _team_sprites.has(actor_id):
		return _team_sprites[actor_id]
	var visual_catalog := sprite_data
	if visual_catalog.is_empty():
		visual_catalog = _team_sprite_catalog
	elif visual_catalog != _team_sprite_catalog:
		_team_sprite_catalog = visual_catalog.duplicate(true)
	var fighter: PixelFighter = FIGHTER_SCRIPT.new()
	fighter.configure(actor, visual_catalog, is_enemy, is_enemy, _team_display_scale)
	fighter.visible = true
	add_child(fighter)
	_team_sprites[actor_id] = fighter
	return fighter

func staged_actor_count() -> int:
	return _team_sprites.size() if not _team_sprites.is_empty() else int(player_sprite.visible) + int(enemy_sprite.visible)

func clear_fighters() -> void:
	player_sprite.visible = false
	enemy_sprite.visible = false
	for actor_id in _team_sprites.keys():
		var fighter: PixelFighter = _team_sprites[actor_id]
		if is_instance_valid(fighter):
			fighter.queue_free()
	_team_sprites.clear()
	_last_event_count = 0
	_last_event_sequence = 0
	_effects.clear()
	_blood_stains.clear()
	if _status_overlay != null and is_instance_valid(_status_overlay):
		_status_overlay.clear_statuses()
	queue_redraw()

func update_battle(battle: Dictionary) -> void:
	if battle.is_empty():
		return
	if bool(battle.get("teamBattle", false)):
		_update_team_battle(battle)
		return
	var players: Array = battle.get("players", [])
	var enemies: Array = battle.get("enemies", [])
	if players.is_empty() or enemies.is_empty():
		return
	var player: Dictionary = players[0]
	var enemy: Dictionary = enemies[0]
	var target_gap := maxf(50.0, absf(float(enemy.get("x", 760.0)) - float(player.get("x", 260.0))))
	var center := size.x * 0.5
	var far_spread := minf(size.x * 0.33, 305.0)
	var approach_ratio := clampf((target_gap - 58.0) / 442.0, 0.0, 1.0)
	var spread := lerpf(88.0, far_spread, approach_ratio)
	var next_player_x := center - spread
	var next_enemy_x := center + spread
	if _reduced_motion:
		_player_x = next_player_x
		_enemy_x = next_enemy_x
	else:
		_player_x = lerpf(_player_x, next_player_x, 0.34)
		_enemy_x = lerpf(_enemy_x, next_enemy_x, 0.34)
	player_sprite.set_actor_visual_state(player)
	enemy_sprite.set_actor_visual_state(enemy)
	_process_battle_events(battle, false)
	_layout_fighters()
	var status_entries: Array[Dictionary] = []
	status_entries.append(_build_actor_status_entry(player, player_sprite, false))
	status_entries.append(_build_actor_status_entry(enemy, enemy_sprite, true))
	_status_overlay.set_statuses(status_entries)
	queue_redraw()

func _update_team_battle(battle: Dictionary) -> void:
	var players: Array = battle.get("players", [])
	var enemies: Array = battle.get("enemies", [])
	var active_ids: Dictionary = {}
	var player_x_total := 0.0
	var enemy_x_total := 0.0
	var player_count := 0
	var enemy_count := 0
	var status_entries: Array[Dictionary] = []
	var enlarged_team_view := _team_display_scale >= 5.0
	var floor_line := size.y * (0.82 if enlarged_team_view else 0.80)
	var lane_depth_scale := 1.15 if enlarged_team_view else 0.88
	var stage2_team_view := _team_uses_stage2_atlas()
	if stage2_team_view:
		# 64x64 stage2 cells are much taller than the legacy 32x40 grid: widen the
		# sand-floor lanes so adjacent fighters keep their own silhouettes.
		floor_line = size.y * 0.735
		lane_depth_scale = 2.32 if enlarged_team_view else 2.02
	var placements: Array[Dictionary] = []
	for side_index in range(2):
		var actors: Array = players if side_index == 0 else enemies
		for actor in actors:
			if not (actor is Dictionary):
				continue
			var fighter_data: Dictionary = actor
			var actor_id := str(fighter_data.get("id", ""))
			if actor_id.is_empty():
				continue
			active_ids[actor_id] = true
			var fighter := _ensure_team_sprite(fighter_data, side_index == 1, {})
			if fighter == null:
				continue
			fighter.visible = true
			fighter.set_actor_visual_state(fighter_data)
			var world_x := clampf(float(fighter_data.get("x", 512.0)) / 1024.0, 0.08, 0.92)
			var lane_y := clampf(float(fighter_data.get("y", 185.0)), 105.0, 265.0)
			var screen_x := roundf(size.x * world_x)
			var screen_floor := roundf(floor_line + (lane_y - 185.0) * lane_depth_scale)
			if stage2_team_view:
				screen_x += _team_stage2_lane_stagger(int(fighter_data.get("teamLane", 0)), side_index, enlarged_team_view)
			placements.append({
				"actor": fighter_data,
				"fighter": fighter,
				"side": side_index,
				"lane": int(fighter_data.get("teamLane", 0)),
				"x": screen_x,
				"floor": screen_floor
			})
	if stage2_team_view:
		_separate_team_placements(placements)
	for placement in placements:
		var fighter_data: Dictionary = placement["actor"]
		var fighter: PixelFighter = placement["fighter"]
		var side_index := int(placement["side"])
		var screen_x := float(placement["x"])
		var screen_floor := float(placement["floor"])
		var actor_scale := _team_display_scale
		fighter.scale = Vector2(actor_scale, actor_scale)
		fighter.position = Vector2(roundf(screen_x - 16.0 * actor_scale), roundf(screen_floor - 40.0 * actor_scale))
		fighter.z_index = int(screen_floor)
		status_entries.append(_build_actor_status_entry(fighter_data, fighter, side_index == 1))
		if side_index == 0:
			player_x_total += screen_x
			player_count += 1
		else:
			enemy_x_total += screen_x
			enemy_count += 1
	for actor_id in _team_sprites.keys():
		if not active_ids.has(actor_id):
			var stale: PixelFighter = _team_sprites[actor_id]
			if is_instance_valid(stale):
				stale.queue_free()
			_team_sprites.erase(actor_id)
	if player_count > 0:
		_player_x = player_x_total / float(player_count)
	if enemy_count > 0:
		_enemy_x = enemy_x_total / float(enemy_count)
	_status_overlay.set_statuses(status_entries)
	_process_battle_events(battle, true)
	queue_redraw()

func _team_uses_stage2_atlas() -> bool:
	var stage2_count := 0
	var total := 0
	for fighter in _team_sprites.values():
		if not (fighter is PixelFighter) or not fighter.visible:
			continue
		total += 1
		if not fighter.stage2_visual_track.is_empty():
			stage2_count += 1
	return total > 0 and stage2_count * 2 >= total


func _team_stage2_lane_stagger(lane_index: int, side_index: int, enlarged_team_view: bool) -> float:
	var offset := 34.0 if enlarged_team_view else 26.0
	var sign := -1.0 if lane_index % 2 == 0 else 1.0
	return sign * offset * (1.0 if side_index == 0 else -1.0)


# Presentation-only visual nudge: keep same-side allies from stacking when they
# converge in the same floor lane, without touching simulator positions or rules.
func _separate_team_placements(placements: Array[Dictionary]) -> void:
	var minimum_gap := 96.0 if _team_display_scale >= 5.0 else 80.0
	for _pass in range(3):
		for left_index in range(placements.size()):
			for right_index in range(left_index + 1, placements.size()):
				var left: Dictionary = placements[left_index]
				var right: Dictionary = placements[right_index]
				if int(left["side"]) != int(right["side"]):
					continue
				var dx := float(right["x"]) - float(left["x"])
				var dy := float(right["floor"]) - float(left["floor"])
				if absf(dy) > 72.0:
					continue
				var distance := sqrt(dx * dx + dy * dy)
				if distance >= minimum_gap:
					continue
				var push := (minimum_gap - distance) * 0.5
				var sign := 1.0 if dx >= 0.0 else -1.0
				if absf(dx) < 0.5:
					sign = 1.0 if int(left["lane"]) <= int(right["lane"]) else -1.0
				left["x"] = float(left["x"]) - sign * push
				right["x"] = float(right["x"]) + sign * push


func _build_actor_status_entry(actor: Dictionary, fighter: PixelFighter, is_enemy: bool) -> Dictionary:
	if fighter == null or not is_instance_valid(fighter):
		return {}
	var actor_id := str(actor.get("id", "")).strip_edges()
	if actor_id.is_empty():
		return {}
	var fighter_scale := maxf(1.0, fighter.scale.x)
	var pose_screen_offset := fighter.pose_offset * fighter_scale
	return {
		"id": actor_id,
		"center": Vector2(
			fighter.position.x + 16.0 * fighter_scale + pose_screen_offset.x,
			maxf(4.0, fighter.position.y - 8.0 + pose_screen_offset.y)
		),
		"hp": float(actor.get("hp", 0.0)),
		"maxHp": float(actor.get("maxHp", actor.get("hp", 1.0))),
		"stamina": float(actor.get("stamina", 0.0)),
		"maxStamina": float(actor.get("maxStamina", 100.0)),
		"isEnemy": is_enemy,
		"barWidth": clampf(16.0 * fighter_scale, 48.0, 84.0)
	}

static func impact_hitstop_duration_ms(kind: String, critical: bool, weapon_type: String, weapon_damage: float, ranged: bool) -> int:
	if kind == "parry":
		return 45
	if kind == "fall":
		return 112 if critical else 94
	if kind not in ["hit", "stagger"]:
		return 0
	if critical:
		return 135
	if ranged or weapon_type in ["bow", "crossbow", "sling", "unarmed"]:
		return 40
	if weapon_damage >= 5.0:
		return 125
	if weapon_damage >= 4.0:
		return 105
	if weapon_damage <= 1.0:
		return 48
	return 78


func _process_battle_events(battle: Dictionary, team_mode: bool) -> void:
	var events: Array = battle.get("events", [])
	for index in range(events.size()):
		var event: Dictionary = events[index]
		var sequence := int(event.get("sequence", index + 1))
		if sequence <= _last_event_sequence:
			continue
		_last_event_sequence = sequence
		var kind := str(event.get("kind", ""))
		if kind not in ["hit", "parry", "stagger", "fall"]:
			continue
		var target_id := str(event.get("targetId", event.get("sourceId", "")))
		var source_id := str(event.get("sourceId", ""))
		var target_sprite := _event_actor_sprite(battle, target_id, team_mode)
		var source_sprite := _event_actor_sprite(battle, source_id, team_mode)
		var impact_damage := float(event.get("damage", 0.0))
		var impact_max_hp := float(event.get("maxHp", 0.0))
		var impact_critical := bool(event.get("critical", false))
		var impact_weapon_type := str(event.get("weaponType", "melee"))
		var impact_weapon_damage := float(event.get("weaponDamage", 2.0))
		var impact_ranged := bool(event.get("ranged", false))
		var impact_direction := Vector2.ZERO
		if source_sprite != null and target_sprite != null:
			impact_direction = target_sprite.position - source_sprite.position
		if kind == "parry":
			if source_sprite != null:
				source_sprite.set_impact_emphasis("parry")
				if not _reduced_motion:
					source_sprite.set_defensive_contact()
			if target_sprite != null:
				target_sprite.set_impact_emphasis("stagger", 0.0, 0.0, false, impact_direction, impact_weapon_type, impact_weapon_damage, impact_ranged)
		elif target_sprite != null:
			target_sprite.set_impact_emphasis(kind, impact_damage, impact_max_hp, impact_critical, impact_direction, impact_weapon_type, impact_weapon_damage, impact_ranged)
		var hitstop_duration_ms := impact_hitstop_duration_ms(kind, impact_critical, impact_weapon_type, impact_weapon_damage, impact_ranged)
		if hitstop_duration_ms > 0 and not _reduced_motion:
			if source_sprite != null:
				source_sprite.trigger_visual_hitstop(hitstop_duration_ms, -impact_direction, 0.85)
			if target_sprite != null:
				target_sprite.trigger_visual_hitstop(hitstop_duration_ms, impact_direction, 1.35 if impact_critical else 1.0)
				if kind == "hit":
					target_sprite.trigger_hit_flash(34)
		var damage_number_position := Vector2.ZERO
		if team_mode:
			var impact_position := _team_actor_impact_position(target_id, kind, source_id, impact_ranged)
			damage_number_position = impact_position
			_record_battle_aftermath(kind, impact_position, target_sprite, team_mode, impact_damage, impact_critical)
			if impact_position == Vector2.ZERO:
				_spawn_impact(kind, impact_damage, impact_max_hp, impact_critical, impact_direction, impact_weapon_type, impact_weapon_damage, impact_ranged)
			else:
				_spawn_impact_at(kind, impact_position, impact_damage, impact_max_hp, impact_critical, impact_direction, impact_weapon_type, impact_weapon_damage, impact_ranged)
		else:
			var solo_position := _solo_actor_impact_position(target_sprite, kind)
			damage_number_position = solo_position
			if kind == "hit" and not impact_ranged and source_sprite != null and target_sprite != null:
				var attacker_contact := _fighter_weapon_contact(source_sprite)
				if source_sprite.stage2_visual_track in ["tajo", "estocada"] and attacker_contact != Vector2.ZERO:
					solo_position = attacker_contact
				else:
					var defender_contact := _solo_actor_impact_position(target_sprite, "hit")
					solo_position = (attacker_contact + defender_contact) * 0.5
			elif kind == "parry" and source_sprite != null and target_sprite != null:
				var defender_weapon_contact := _fighter_weapon_contact(source_sprite)
				var attacker_weapon_contact := _fighter_weapon_contact(target_sprite)
				solo_position = (defender_weapon_contact + attacker_weapon_contact) * 0.5
			_record_battle_aftermath(kind, solo_position, target_sprite, team_mode, impact_damage, impact_critical)
			_spawn_impact_at(kind, solo_position if solo_position != Vector2.ZERO else Vector2((_player_x + _enemy_x) * 0.5, _floor_y - 84.0), impact_damage, impact_max_hp, impact_critical, impact_direction, impact_weapon_type, impact_weapon_damage, impact_ranged)
		if kind == "hit" and impact_damage > 0.0:
			if damage_number_position == Vector2.ZERO:
				damage_number_position = _solo_actor_impact_position(target_sprite, "hit")
			if damage_number_position == Vector2.ZERO:
				damage_number_position = Vector2(size.x * 0.5, _floor_y - 84.0)
			_spawn_damage_number_at(damage_number_position, impact_damage, impact_critical, impact_direction)

func _solo_actor_impact_position(fighter: PixelFighter, kind: String) -> Vector2:
	if fighter == null or not is_instance_valid(fighter):
		return Vector2.ZERO
	var local_scale := fighter.scale.x / 4.0
	var local_center := Vector2(64.0, 80.0) * local_scale
	if kind == "stagger":
		local_center.y = 118.0 * local_scale
	elif kind == "fall":
		local_center.y = 154.0 * local_scale
	var pose_screen_offset := Vector2(fighter.pose_offset.x * fighter.scale.x, fighter.pose_offset.y * fighter.scale.y)
	return fighter.position + pose_screen_offset + local_center

func _event_actor_sprite(battle: Dictionary, actor_id: String, team_mode: bool) -> PixelFighter:
	if actor_id.is_empty():
		return null
	if team_mode:
		var team_sprite = _team_sprites.get(actor_id)
		return team_sprite if is_instance_valid(team_sprite) else null
	for actor in battle.get("players", []):
		if str(actor.get("id", "")) == actor_id:
			return player_sprite
	for actor in battle.get("enemies", []):
		if str(actor.get("id", "")) == actor_id:
			return enemy_sprite
	return null

func _fighter_weapon_contact(fighter: PixelFighter) -> Vector2:
	if fighter == null or not is_instance_valid(fighter):
		return Vector2.ZERO
	if BEAST_RULES_SCRIPT.is_beast_actor(fighter.fighter_data):
		var muzzle := Vector2(29.0, 17.0)
		if fighter.facing_left:
			muzzle.x = 32.0 - muzzle.x
			muzzle.y -= 1.0
		muzzle += fighter.pose_offset
		return fighter.position + Vector2(muzzle.x * fighter.scale.x, muzzle.y * fighter.scale.y)
	if fighter.stage2_visual_track in ["tajo", "estocada"]:
		var stage2_tip := fighter.stage2_weapon_tip_global()
		if stage2_tip != Vector2.ZERO:
			return stage2_tip
	var profile: Dictionary = fighter._weapon_trail_profile()
	var tip := Vector2(profile.get("tip", Vector2i(30, 21)))
	if fighter.facing_left:
		tip.x = 32.0 - tip.x
	var pose_adjusted_tip := tip + fighter.pose_offset
	return fighter.position + Vector2(pose_adjusted_tip.x * fighter.scale.x, pose_adjusted_tip.y * fighter.scale.y)

func _team_actor_impact_position(actor_id: String, kind: String = "hit", source_id: String = "", ranged: bool = false) -> Vector2:
	if not _team_sprites.has(actor_id):
		return Vector2.ZERO
	var fighter: PixelFighter = _team_sprites[actor_id]
	if not is_instance_valid(fighter):
		return Vector2.ZERO
	var contact_offset := Vector2(16.0, 20.0)
	if kind == "stagger":
		contact_offset = Vector2(16.0, 27.0)
	elif kind == "fall":
		contact_offset = Vector2(16.0, 39.0)
	var pose_adjusted_contact := contact_offset + fighter.pose_offset
	var target_contact := fighter.position + Vector2(pose_adjusted_contact.x * fighter.scale.x, pose_adjusted_contact.y * fighter.scale.y)
	if kind == "parry" and _team_sprites.has(source_id):
		var source_fighter: PixelFighter = _team_sprites[source_id]
		if is_instance_valid(source_fighter):
			var source_contact := _fighter_weapon_contact(source_fighter)
			var target_weapon_contact := _fighter_weapon_contact(fighter)
			return (source_contact + target_weapon_contact) * 0.5
	if kind == "hit" and not ranged and _team_sprites.has(source_id):
		var attacker: PixelFighter = _team_sprites[source_id]
		if is_instance_valid(attacker):
			return (_fighter_weapon_contact(attacker) + target_contact) * 0.5
	return target_contact

func _record_battle_aftermath(kind: String, impact_position: Vector2, target_sprite: PixelFighter, team_mode: bool, damage: float, critical: bool) -> void:
	if target_sprite == null or not is_instance_valid(target_sprite):
		return
	if kind == "fall":
		var ground := _actor_ground_position(target_sprite, team_mode)
		# P285c: bigger fall pool plus satellite splatters so a knockdown
		# reads instantly from across the arena.
		_record_blood_stain(ground, 34.0, 0.70)
		_record_blood_stain(ground + Vector2(-18.0, 2.0), 12.0, 0.42)
		_record_blood_stain(ground + Vector2(16.0, -1.0), 10.0, 0.38)
	elif kind == "hit" and (damage > 0.0 or critical):
		var stain_position := impact_position
		if stain_position == Vector2.ZERO:
			stain_position = _actor_ground_position(target_sprite, team_mode)
		_record_blood_stain(stain_position, 20.0 if critical else 13.0, 0.66 if critical else 0.52)
		# P285c satellite splatters around every connecting hit.
		_record_blood_stain(stain_position + Vector2(-12.0, 3.0), 6.0, 0.34)
		_record_blood_stain(stain_position + Vector2(11.0, -2.0), 5.0, 0.30)
	elif kind == "stagger" and critical:
		var stagger_position := impact_position
		if stagger_position == Vector2.ZERO:
			stagger_position = _actor_ground_position(target_sprite, team_mode)
		_record_blood_stain(stagger_position, 8.0, 0.36)
		_record_blood_stain(stagger_position + Vector2(9.0, 2.0), 4.0, 0.25)


func _actor_ground_position(fighter: PixelFighter, team_mode: bool) -> Vector2:
	if fighter == null or not is_instance_valid(fighter):
		return Vector2.ZERO
	if team_mode:
		var actor_scale := float(fighter.scale.x)
		return (fighter.position + Vector2(16.0 * actor_scale, 39.0 * actor_scale - 3.0)).round()
	var floor_line := _floor_y if _floor_y > 0.0 else size.y * 0.80
	if fighter == player_sprite:
		return Vector2(roundf(_player_x), roundf(floor_line - 3.0))
	if fighter == enemy_sprite:
		return Vector2(roundf(_enemy_x), roundf(floor_line - 3.0))
	return Vector2(roundf(fighter.position.x + 16.0 * fighter.scale.x), roundf(fighter.position.y + 39.0 * fighter.scale.y - 3.0))


func _record_blood_stain(position: Vector2, radius: float, alpha: float) -> void:
	if size.x <= 0.0 or size.y <= 0.0 or position == Vector2.ZERO:
		return
	var seed_value := _blood_stains.size() * 53 + int(roundf(position.x)) + int(roundf(position.y * 3.0))
	var offset_x := float((seed_value % 7) - 3)
	var offset_y := float((seed_value % 3) - 1)
	var x_limit := maxf(11.0, size.x - 10.0)
	var stain_x := int(roundf(clampf(roundf(position.x) + offset_x, 10.0, x_limit)))
	var stain_y := int(roundf(clampf(roundf(position.y) + offset_y, size.y * 0.56, size.y * 0.97)))
	_blood_stains.append({
		"position": Vector2i(stain_x, stain_y),
		"seed": seed_value,
		"radius": int(roundf(radius)),
		"alpha": clampf(alpha, 0.0, 0.7)
	})
	while _blood_stains.size() > MAX_BLOOD_STAINS:
		_blood_stains.pop_front()


func _process(delta: float) -> void:
	if _is_backdrop_renderer:
		return
	_clock += delta
	# P281 camera shake and impact flash decay (presentation only).
	if _camera_shake > 0.05:
		_camera_shake = maxf(0.0, _camera_shake - delta * 26.0)
		position = Vector2(sin(_clock * 91.0), cos(_clock * 83.0)) * _camera_shake * 0.6
	elif position != Vector2.ZERO:
		position = Vector2.ZERO
	if _impact_flash > 0.0:
		_impact_flash = maxf(0.0, _impact_flash - delta * 2.4)
	if _frame_budget_probe_enabled:
		_frame_budget_window_elapsed += delta
		_frame_budget_samples_us.append(maxi(1, int(round(delta * 1000000.0))))
		if _frame_budget_window_elapsed >= FRAME_BUDGET_REPORT_INTERVAL and _frame_budget_samples_us.size() >= 60:
			var budget := _frame_budget_snapshot(_frame_budget_samples_us)
			_frame_budget_reports.append(budget.duplicate(true))
			print("ARENA_FRAME_BUDGET context=%s samples=%d p95=%.2fms p99=%.2fms max=%.2fms over_16_67ms=%d" % [
				_frame_budget_context,
				int(budget["sample_count"]),
				float(budget["p95_us"]) / 1000.0,
				float(budget["p99_us"]) / 1000.0,
				float(budget["max_us"]) / 1000.0,
				int(budget["over_budget_frames"])
			])
			_frame_budget_samples_us.clear()
			_frame_budget_window_elapsed = 0.0
	if _effects.is_empty() and _impact_flash <= 0.0 and _camera_shake <= 0.05:
		return
	for index in range(_effects.size() - 1, -1, -1):
		var effect: Dictionary = _effects[index]
		effect["life"] = float(effect.get("life", 0.0)) - delta
		var position: Vector2 = effect.get("position", Vector2.ZERO)
		var velocity: Vector2 = effect.get("velocity", Vector2.ZERO)
		velocity.y += float(effect.get("gravity", 28.0)) * delta
		position += velocity * delta
		effect["position"] = position
		effect["velocity"] = velocity
		_effects[index] = effect
		if float(effect["life"]) <= 0.0:
			_effects.remove_at(index)
	queue_redraw()

func _frame_budget_snapshot(samples: PackedInt64Array) -> Dictionary:
	if samples.is_empty():
		return {}
	var sorted_samples := samples.duplicate()
	sorted_samples.sort()
	var last_index := sorted_samples.size() - 1
	var p95_index := clampi(int(ceil(float(sorted_samples.size()) * 0.95)) - 1, 0, last_index)
	var p99_index := clampi(int(ceil(float(sorted_samples.size()) * 0.99)) - 1, 0, last_index)
	var over_budget_frames := 0
	for frame_time_us in sorted_samples:
		if frame_time_us > FRAME_BUDGET_MICROSECONDS:
			over_budget_frames += 1
	return {
		"sample_count": sorted_samples.size(),
		"p95_us": sorted_samples[p95_index],
		"p99_us": sorted_samples[p99_index],
		"max_us": sorted_samples[last_index],
		"over_budget_frames": over_budget_frames
	}

func _spawn_damage_number_at(center: Vector2, damage: float, critical: bool, direction: Vector2) -> void:
	if _reduced_motion or damage <= 0.0:
		return
	var horizontal_direction := -1.0 if direction.x < -0.001 else 1.0
	var number_label := Label.new()
	number_label.name = "DamageNumber"
	number_label.text = str(maxi(1, int(round(damage))))
	number_label.position = center + Vector2(-21.0, -25.0)
	number_label.size = Vector2(42.0, 20.0)
	number_label.z_index = 2048
	number_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	number_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	number_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	number_label.add_theme_font_size_override("font_size", 11 if critical else 8)
	number_label.add_theme_color_override("font_color", Color("#fff0b8") if critical else Color("#f1dfbf"))
	number_label.add_theme_color_override("font_outline_color", Color("#30251f"))
	number_label.add_theme_constant_override("outline_size", 1)
	add_child(number_label)
	var start_position := number_label.position
	var impact_peak := start_position + Vector2(horizontal_direction * 12.0, -18.0)
	var landing_position := start_position + Vector2(horizontal_direction * 24.0, 5.0)
	var motion := create_tween()
	motion.tween_property(number_label, "position", impact_peak, 0.26).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	motion.tween_property(number_label, "position", landing_position, 0.30).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	motion.tween_callback(number_label.queue_free)
	var fade := create_tween()
	fade.tween_interval(0.16)
	fade.tween_property(number_label, "modulate", Color(1.0, 1.0, 1.0, 0.0), 0.40)


func _spawn_impact(kind: String, damage: float = 0.0, max_hp: float = 0.0, critical: bool = false, direction: Vector2 = Vector2.ZERO, weapon_type: String = "melee", weapon_damage: float = 2.0, ranged: bool = false) -> void:
	var midpoint := (_player_x + _enemy_x) * 0.5
	var impact_y := _floor_y - 84.0
	if kind == "stagger":
		impact_y = _floor_y - 42.0
	elif kind == "fall":
		impact_y = _floor_y - 6.0
	_spawn_impact_at(kind, Vector2(midpoint, impact_y), damage, max_hp, critical, direction, weapon_type, weapon_damage, ranged)

func _spawn_impact_at(kind: String, center: Vector2, damage: float = 0.0, max_hp: float = 0.0, critical: bool = false, direction: Vector2 = Vector2.ZERO, weapon_type: String = "melee", weapon_damage: float = 2.0, ranged: bool = false) -> void:
	if _reduced_motion:
		return
	var impact_heading := direction.normalized() if direction.length_squared() > 0.001 else Vector2.ZERO
	var has_directional_heading := impact_heading.length_squared() > 0.001 and kind in ["hit", "stagger", "fall"]
	var spark_spread := 1.9
	var weapon_spark_scale := 1.0
	if ranged:
		spark_spread = 0.82
		weapon_spark_scale = 0.72
	elif weapon_type == "unarmed":
		spark_spread = 1.10
		weapon_spark_scale = 0.80
	elif weapon_type == "spear":
		spark_spread = 0.95
		weapon_spark_scale = 1.05
	elif weapon_damage >= 5.0:
		spark_spread = 2.35
		weapon_spark_scale = 1.22
	elif weapon_damage >= 4.0:
		spark_spread = 2.15
		weapon_spark_scale = 1.14
	var damage_ratio := clampf(damage / max_hp, 0.0, 1.0) if damage > 0.0 and max_hp > 0.0 else 0.0
	var impact_scale := clampf(1.0 + damage_ratio * 0.65, 1.0, 1.45)
	if critical:
		impact_scale = maxf(impact_scale, 1.18)
	# P281 hit juice: heavy/critical hits shake the camera and flash once.
	if kind in ["hit", "stagger", "fall"] and (critical or damage_ratio >= 0.25):
		_camera_shake = maxf(_camera_shake, 6.0 * impact_scale)
		_impact_flash = maxf(_impact_flash, 0.6 if critical else 0.4)
	elif kind == "hit":
		# P285c: every connecting hit gets a small camera kick so light
		# attacks still land with weight.
		_camera_shake = maxf(_camera_shake, 2.2 * impact_scale)
	var colors: Array[Color] = []
	var count := 8
	var gravity := 42.0
	var life_base := 0.22
	match kind:
		"parry":
			colors = [Color("#e8f1ed"), Color("#c8dcda"), Color("#f1d08a"), Color("#a9c6c7")]
			count = 7
			gravity = 58.0
			life_base = 0.16
		"stagger":
			colors = [Color("#d3b58a"), Color("#b98e67"), Color("#8b6a4d"), Color("#c4a47a")]
			count = 6
			gravity = 12.0
			life_base = 0.34
		"fall":
			colors = [Color("#d3b58a"), Color("#b98e67"), Color("#8b6a4d"), Color("#e0c394")]
			count = 12
			gravity = 36.0
			life_base = 0.30
		_:
			kind = "hit"
			colors = [Color("#f3a16b"), Color("#e9a75c"), Color("#d9d1b7"), Color("#a94a3e")]
			count = 9
			gravity = 42.0
			life_base = 0.22
	if kind in ["hit", "stagger", "fall"]:
		count = mini(16, count + int(round((impact_scale - 1.0) * 10.0)) + (2 if critical else 0))
	for index in range(count):
		var angle := TAU * float(index) / float(count) + _clock
		if has_directional_heading:
			var spread_position := float(index) / maxf(1.0, float(count - 1)) - 0.5
			angle = impact_heading.angle() + spread_position * spark_spread
		var speed := 20.0 + float((index * 7) % 19)
		var velocity := Vector2(cos(angle) * speed, sin(angle) * speed - 16.0)
		var particle_size := 2.0 if index % 3 == 0 else 1.0
		if has_directional_heading:
			velocity = Vector2(cos(angle), sin(angle)) * speed
		if kind == "parry":
			velocity = Vector2(cos(angle) * (27.0 + float(index % 3) * 5.0), sin(angle) * 25.0 - 5.0)
			particle_size = 2.0 if index % 2 == 0 else 1.0
		elif kind == "stagger" and not has_directional_heading:
			velocity = Vector2(cos(angle) * (10.0 + float(index % 3) * 4.0), -4.0 - float(index % 3) * 2.0)
			particle_size = 2.0 if index % 2 == 0 else 3.0
		elif kind == "fall" and not has_directional_heading:
			velocity = Vector2(cos(angle) * (15.0 + float(index % 4) * 4.0), -5.0 - absf(sin(angle)) * 12.0)
			particle_size = 2.0 if index % 2 == 0 else 3.0
		if kind != "parry":
			velocity *= impact_scale * weapon_spark_scale
			particle_size = maxf(1.0, roundf(particle_size * impact_scale * weapon_spark_scale))
		if _effects.size() >= MAX_ARENA_EFFECT_PARTICLES:
			_effects.pop_front()
		var particle_offset := Vector2(sin(angle) * 12.0, cos(angle) * 8.0)
		if has_directional_heading:
			particle_offset = Vector2(cos(angle), sin(angle)) * 4.0
		_effects.append({
			"kind": kind,
			"index": index,
			"origin": center,
			"heading": impact_heading,
			"position": center + particle_offset,
			"velocity": velocity,
			"gravity": gravity,
			"life": life_base + float(index % 3) * 0.07,
			"color": colors[index % colors.size()],
			"size": particle_size,
			"impactScale": impact_scale,
			"weaponSparkScale": weapon_spark_scale,
			"sparkSpread": spark_spread,
			"weaponType": weapon_type,
			"weaponDamage": weapon_damage,
			"ranged": ranged,
			"critical": critical
		})

	# P281/P285c blood jet: every hit/stagger/fall bleeds directionally;
	# heavy/critical hits keep the larger burst.
	if kind in ["hit", "stagger", "fall"]:
		var blood_count := 12 if critical else (8 if damage_ratio >= 0.25 else 5)
		var blood_colors: Array[Color] = [Color("#c33b32"), Color("#8f1f1f"), Color("#e0584a")]
		for blood_index in range(blood_count):
			if _effects.size() >= MAX_ARENA_EFFECT_PARTICLES:
				_effects.pop_front()
			var blood_angle := TAU * float(blood_index) / float(blood_count) + _clock
			if has_directional_heading:
				var blood_spread := float(blood_index) / maxf(1.0, float(blood_count - 1)) - 0.5
				blood_angle = impact_heading.angle() + blood_spread * spark_spread * 0.95
			var blood_speed := 42.0 + float((blood_index * 11) % 37)
			_effects.append({
				"kind": kind, "index": 100 + blood_index, "origin": center, "heading": impact_heading,
				"position": center + Vector2(cos(blood_angle), sin(blood_angle)) * 3.0,
				"velocity": Vector2(cos(blood_angle), sin(blood_angle)) * blood_speed * impact_scale * weapon_spark_scale,
				"gravity": 85.0, "life": 0.38 + float(blood_index % 3) * 0.09,
				"color": blood_colors[blood_index % blood_colors.size()],
				"size": 3.0 if blood_index % 3 == 0 else 2.0,
				"impactScale": impact_scale, "weaponSparkScale": weapon_spark_scale,
				"sparkSpread": spark_spread, "weaponType": weapon_type, "weaponDamage": weapon_damage,
				"ranged": ranged, "critical": critical
			})

func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED and is_node_ready() and not _is_backdrop_renderer:
		_layout_fighters()
		if is_instance_valid(_backdrop_viewport):
			_backdrop_viewport.size = Vector2i(maxi(1, int(roundf(size.x))), maxi(1, int(roundf(size.y))))
			_refresh_backdrop_cache()
		queue_redraw()

func _layout_fighters() -> void:
	_floor_y = size.y * 0.80
	if player_sprite:
		var player_scale := player_sprite.scale.x
		player_sprite.position = Vector2(roundf(_player_x - 16.0 * player_scale), roundf(_floor_y - 40.0 * player_scale))
	if enemy_sprite:
		var enemy_scale := enemy_sprite.scale.x
		enemy_sprite.position = Vector2(roundf(_enemy_x - 16.0 * enemy_scale), roundf(_floor_y - 40.0 * enemy_scale))

func _draw() -> void:
	if _is_backdrop_renderer:
		_draw_arena_backdrop()
		return
	if _backdrop_cache_ready and is_instance_valid(_backdrop_viewport):
		draw_texture(_backdrop_viewport.get_texture(), Vector2.ZERO, Color.WHITE)
	else:
		_draw_arena_backdrop()
	_draw_blood_stains()
	_draw_contact_shadows()
	_draw_effects()
	# P281 impact flash wash (behind fighters; decays in _process).
	if _impact_flash > 0.0:
		draw_rect(Rect2(Vector2.ZERO, size), Color(1.0, 0.85, 0.62, _impact_flash * 0.30))


func _draw_arena_backdrop() -> void:
	var w := size.x
	var h := size.y
	# The stable Roman scenery is rasterized once into a native-size SubViewport texture.
	# Fighters, contact shadows and impact effects remain on the live 60 FPS canvas.
	var backdrop_height := h * 0.64
	_draw_sky(w, backdrop_height)
	_draw_city(w, backdrop_height)
	_draw_amphitheatre(w, backdrop_height)
	_draw_track_wall(w, backdrop_height)
	_draw_sand_floor(w, h)

func _draw_sky(w: float, h: float) -> void:
	var sky_top := Color("#252d38")
	var sky_bottom := Color("#8f6349")
	if _climate == "arid":
		sky_top = Color("#30323a")
		sky_bottom = Color("#bd8051")
	elif _climate == "marsh":
		sky_top = Color("#2a3435")
		sky_bottom = Color("#7e7960")
	elif _season == "winter":
		sky_top = Color("#27313b")
		sky_bottom = Color("#827b75")
	elif _season == "spring":
		sky_top = Color("#39434a")
		sky_bottom = Color("#b58c68")
	draw_rect(Rect2(0, 0, w, h * 0.32), sky_top)
	for band in range(5):
		var t := float(band + 1) / 6.0
		var color := sky_top.lerp(sky_bottom, t)
		draw_rect(Rect2(0, h * 0.32 * t, w, h * 0.32 / 6.0 + 1.0), color)
	var sun_color := Color("#e4b36e") if _weather == "clear" else Color("#9a8e7d")
	if _weather == "rain":
		sun_color = Color("#a6a5a0")
	var sun_position := Vector2(w * 0.78, h * 0.15)
	draw_circle(sun_position, h * 0.10, Color(sun_color, 0.14))
	draw_circle(sun_position, h * 0.07, Color(sun_color, 0.26))
	draw_circle(sun_position, h * 0.032, sun_color)
	# Long late-afternoon sunrays, subdued so the combat silhouettes remain clear.
	if _weather == "clear" and _season in ["spring", "summer", "autumn"]:
		for ray in range(5):
			var x := w * 0.61 + float(ray) * w * 0.045
			draw_colored_polygon(PackedVector2Array([
				Vector2(x, h * 0.23), Vector2(x + 18.0, h * 0.23),
				Vector2(x - 80.0, h * 0.60), Vector2(x - 96.0, h * 0.60)
			]), Color(1.0, 0.76, 0.48, 0.035))

func _draw_city(w: float, h: float) -> void:
	var silhouette := Color("#292b2a")
	var highlight := Color("#51463b")
	for building in range(13):
		var x := float(building) * w / 12.0 - 8.0
		var height := h * (0.055 + float((building * 7) % 5) * 0.012)
		draw_rect(Rect2(x, h * 0.31 - height, w / 14.0, height), silhouette)
		if building % 3 == 0:
			draw_rect(Rect2(x + 5.0, h * 0.31 - height - 6.0, 3.0, 6.0), highlight)
	# Distant temple front: pediment, columns, stairs and a small standard.
	var temple := Vector2(w * 0.39, h * 0.25)
	draw_colored_polygon(PackedVector2Array([
		temple + Vector2(-48, 0), temple + Vector2(0, -22), temple + Vector2(48, 0)
	]), Color("#55483c"))
	draw_rect(Rect2(temple.x - 44, temple.y, 88, 4), Color("#6b5947"))
	for column in range(6):
		var cx := temple.x - 34.0 + float(column) * 13.5
		draw_rect(Rect2(cx, temple.y + 4, 4, 20), Color("#77634e"))
		draw_rect(Rect2(cx - 2, temple.y + 22, 8, 3), Color("#534638"))
	draw_rect(Rect2(temple.x - 50, temple.y + 25, 100, 4), Color("#4c4137"))
	draw_rect(Rect2(temple.x - 57, temple.y + 29, 114, 3), Color("#393632"))

func _draw_amphitheatre(w: float, h: float) -> void:
	# Stable seating masonry is baked once; moving spectators and arcade frontage render independently.
	for tier in range(6):
		var y := h * 0.285 + float(tier) * h * 0.056
		var height := h * 0.052
		var base := STONE_DARK if tier % 2 == 0 else STONE
		draw_rect(Rect2(0, y, w, height), base)
		draw_rect(Rect2(0, y, 2, height), STONE_LIGHT)
		draw_rect(Rect2(w - 2, y, 2, height), STONE_DARK)
		draw_line(Vector2(0, y), Vector2(w, y), STONE_LIGHT.darkened(0.15), 1.0)
		# Staggered ashlar seams and tiny worn highlights break up the broad flat tiers.
		for block in range(1, 15):
			var seam_offset := w / 28.0 if tier % 2 == 1 else 0.0
			var seam_x := roundf(fposmod(float(block) * w / 14.0 + seam_offset, w))
			draw_rect(Rect2(seam_x, y + 5.0, 1.0, height - 10.0), Color("#28221e", 0.22))
			if (block + tier) % 3 == 0:
				draw_rect(Rect2(seam_x + 3.0, y + height - 7.0, 5.0, 1.0), Color("#b59a76", 0.16))

func _draw_track_wall(w: float, h: float) -> void:
	# The red arena rail and the recessed wall separate crowd and combat floor.
	draw_rect(Rect2(0, h * 0.625, w, h * 0.022), Color("#4a2527"))
	draw_rect(Rect2(0, h * 0.647, w, h * 0.018), RED)
	draw_rect(Rect2(0, h * 0.665, w, h * 0.085), STONE_DARK)
	for i in range(36):
		var x := float(i) * w / 36.0
		draw_rect(Rect2(x, h * 0.675, 2, h * 0.065), STONE)
		if i % 3 == 0:
			draw_rect(Rect2(x + 2, h * 0.69, 3, 2), STONE_LIGHT)


func _draw_sand_floor(w: float, h: float) -> void:
	_floor_y = h * 0.80
	var top_y := h * 0.52
	# The arena sits inside the stone perimeter; fill the entire lower stage first so
	# the perspective wedge never exposes a black void at either side.
	var outer_ground := Color("#40352f")
	var outer_edge := Color("#2c2521")
	var sand := Color("#98764f")
	var shadow_sand := Color("#70563e")
	var light_sand := Color("#b4946b")
	if _weather == "rain":
		outer_ground = Color("#373532")
		outer_edge = Color("#242321")
		sand = Color("#74675b")
		shadow_sand = Color("#514a43")
		light_sand = Color("#938574")
	elif _climate == "arid":
		outer_ground = Color("#4b392c")
		outer_edge = Color("#30251f")
		sand = Color("#a98455")
		shadow_sand = Color("#795b3d")
		light_sand = Color("#c3a06d")
	elif _season == "winter":
		outer_ground = Color("#403b37")
		outer_edge = Color("#292726")
		sand = Color("#8b7966")
		shadow_sand = Color("#655847")
		light_sand = Color("#aa987f")
	draw_rect(Rect2(0.0, top_y - 2.0, w, h - top_y + 2.0), outer_ground)
	# Dark retaining shoulders frame the sand, with a worn inner lip on each side.
	draw_line(Vector2(w * 0.16, top_y), Vector2(0.0, h), outer_edge, 10.0, true)
	draw_line(Vector2(w * 0.84, top_y), Vector2(w, h), outer_edge, 10.0, true)
	draw_colored_polygon(PackedVector2Array([
		Vector2(w * 0.16, top_y), Vector2(w * 0.84, top_y),
		Vector2(w, h), Vector2(0, h)
	]), sand)
	# Slightly raised far edge, worn down toward the foreground rather than a bright flat stripe.
	draw_colored_polygon(PackedVector2Array([
		Vector2(w * 0.16, top_y), Vector2(w * 0.84, top_y),
		Vector2(w * 0.78, top_y + 6), Vector2(w * 0.22, top_y + 6)
	]), light_sand.darkened(0.10))
	# Broad, low-contrast rake bands establish depth without adding a centre-ring graphic.
	for band in range(7):
		var t0 := float(band) / 7.0
		var t1 := float(band + 1) / 7.0
		var y0 := lerpf(top_y + 14.0, h * 0.985, t0)
		var y1 := lerpf(top_y + 14.0, h * 0.985, t1)
		var half0 := lerpf(w * 0.30, w * 0.51, t0)
		var half1 := lerpf(w * 0.30, w * 0.51, t1)
		draw_colored_polygon(PackedVector2Array([
			Vector2(w * 0.5 - half0, y0), Vector2(w * 0.5 + half0, y0),
			Vector2(w * 0.5 + half1, y1), Vector2(w * 0.5 - half1, y1)
		]), Color(shadow_sand.r, shadow_sand.g, shadow_sand.b, 0.055 + t0 * 0.05))
	# Narrow edge highlights and shadows make the packed sand read as a bounded fighting floor.
	draw_line(Vector2(w * 0.16, top_y + 1), Vector2(0.0, h - 1.0), Color(light_sand, 0.30), 2.0, true)
	draw_line(Vector2(w * 0.84, top_y + 1), Vector2(w, h - 1.0), Color(outer_edge, 0.60), 3.0, true)
	# Sand rake lines converge toward the far end to support perspective.
	for line in range(30):
		var t := float(line) / 29.0
		var y := lerpf(top_y + 13.0, h * 0.98, t)
		var half_width := lerpf(w * 0.30, w * 0.51, t)
		var x_start := w * 0.5 - half_width
		for stroke in range(4):
			var x := x_start + float(stroke) * half_width * 0.45
			var end_x := minf(w * 0.5 + half_width, x + 16.0 + t * 28.0)
			draw_line(Vector2(x, y), Vector2(end_x, y + 1.0 + t), Color(shadow_sand, 0.22 + t * 0.14), 1.0)
	# Broken, low-contrast scuffs suggest repeated footwork without a tactical centre ring.
	_draw_arena_scuffs(w, h, top_y, shadow_sand, light_sand)
	_draw_sand_texture_patches(w, h, top_y, shadow_sand, light_sand)
	# Foreground edge blocks and scuff marks.
	for block in range(30):
		var x := float(block) * w / 30.0
		var width := 3.0 + float(block % 4)
		draw_rect(Rect2(x, h * 0.993 - float(block % 2) * 2.0, width, 2.0), shadow_sand)
	# A narrow far-edge seam grounds the sand without cutting across the combatants.
	draw_rect(Rect2(w * 0.16, top_y - 1.0, w * 0.68, 1.0), Color(shadow_sand, 0.45))
	_draw_sand_grain(w, h, top_y, shadow_sand, light_sand)
	# P281: warm wall light and a soft shadow thrown onto the far sand edge.
	draw_rect(Rect2(w * 0.16, top_y + 1.0, w * 0.68, 3.0), Color(1.0, 0.72, 0.42, 0.20))
	for shade_band in range(3):
		draw_rect(Rect2(w * 0.16, top_y + 4.0 + float(shade_band) * 4.0, w * 0.68, 4.0), Color(0.16, 0.10, 0.07, 0.16 - float(shade_band) * 0.045))
	# Corner vignette keeps the centre sand readable while the frame edges fall off.
	for vignette_step in range(3):
		var vignette_alpha := 0.20 - float(vignette_step) * 0.06
		var vignette_w := w * (0.05 + float(vignette_step) * 0.04)
		draw_rect(Rect2(0, top_y, vignette_w, h - top_y), Color(0.10, 0.07, 0.05, vignette_alpha))
		draw_rect(Rect2(w - vignette_w, top_y, vignette_w, h - top_y), Color(0.10, 0.07, 0.05, vignette_alpha))


func _draw_arena_scuffs(w: float, h: float, top_y: float, shadow_sand: Color, light_sand: Color) -> void:
	# Deterministic short scrape marks follow the floor perspective and remain below fighter contrast.
	for scuff_index in range(24):
		var seed_value := scuff_index * 47 + 23
		var depth := 0.22 + float(posmod(seed_value * 17, 73)) / 100.0
		var y := roundf(lerpf(top_y + 24.0, h * 0.94, depth))
		var half_width := lerpf(w * 0.30, w * 0.49, depth)
		var x_ratio := float(posmod(seed_value * 29 + 11, 97)) / 96.0
		var x := roundf(w * 0.5 + (x_ratio * 2.0 - 1.0) * half_width)
		var direction := -1.0 if scuff_index % 2 == 0 else 1.0
		var mark_length := 6.0 + float(scuff_index % 4) * 2.5
		var tilt := float((scuff_index % 3) - 1)
		draw_line(Vector2(x, y), Vector2(x + direction * mark_length, y + tilt), Color(light_sand.r, light_sand.g, light_sand.b, 0.22), 1.0)
		draw_line(Vector2(x + direction * 2.0, y + 1.0), Vector2(x + direction * (mark_length - 1.0), y + tilt + 1.0), Color(shadow_sand.r, shadow_sand.g, shadow_sand.b, 0.18), 1.0)

func _draw_sand_texture_patches(w: float, h: float, top_y: float, shadow_sand: Color, light_sand: Color) -> void:
	# Deterministic worn patches add depth without fractional geometry or filtering.
	for patch_index in range(26):
		var seed_value := patch_index * 61 + 17
		var depth := 0.16 + float(posmod(seed_value * 13, 79)) / 100.0
		var y := int(roundf(lerpf(top_y + 20.0, h * 0.96, depth)))
		var half_width := lerpf(w * 0.30, w * 0.50, depth)
		var x_ratio := float(posmod(seed_value * 23 + 7, 97)) / 96.0
		var center_x := int(roundf(w * 0.5 + (x_ratio * 2.0 - 1.0) * half_width))
		var patch_width := maxi(8, int(roundf((18.0 + float(patch_index % 5) * 7.0) * (0.65 + depth * 0.7))))
		var patch_height := maxi(2, int(roundf(float(patch_width) * 0.16)))
		var patch_color := Color(light_sand.r, light_sand.g, light_sand.b, 0.16 + depth * 0.07) if patch_index % 3 == 0 else Color(shadow_sand.r, shadow_sand.g, shadow_sand.b, 0.20 + depth * 0.08)
		var left_x := center_x - int(patch_width / 2)
		draw_rect(Rect2(Vector2(left_x, y), Vector2(patch_width, patch_height)), patch_color)
		var lobe_offset := int(roundf(float(patch_width) * 0.28))
		var lobe_y := y + (1 if patch_index % 2 == 0 else -1)
		var lobe_width := maxi(4, int(roundf(float(patch_width) * 0.45)))
		draw_rect(Rect2(Vector2(center_x - lobe_offset, lobe_y), Vector2(lobe_width, maxi(1, patch_height - 1))), patch_color)


func _draw_sand_grain(w: float, h: float, top_y: float, shadow_sand: Color, light_sand: Color) -> void:
	# Fixed integer hashes keep the sand texture deterministic across captures and saves.
	for grain_index in range(360):
		var seed_value := grain_index * 73 + 29
		var y_ratio := float(posmod(seed_value * 37, 997)) / 996.0
		var grain_y := roundf(lerpf(top_y + 12.0, h * 0.98, y_ratio))
		var depth := clampf((grain_y - top_y) / maxf(1.0, h - top_y), 0.0, 1.0)
		var half_width := lerpf(w * 0.30, w * 0.51, depth)
		var x_ratio := float(posmod(seed_value * 97 + 43, 991)) / 990.0
		var grain_x := roundf(w * 0.5 + (x_ratio * 2.0 - 1.0) * half_width)
		var grain_color: Color
		if grain_index % 3 == 0:
			grain_color = Color(shadow_sand.r, shadow_sand.g, shadow_sand.b, 0.26)
		else:
			grain_color = Color(light_sand.r, light_sand.g, light_sand.b, 0.22)
		var grain_width := 2.0 if grain_index % 5 == 0 else 1.0
		draw_rect(Rect2(grain_x, grain_y, grain_width, 1.0), grain_color)

func _draw_blood_stains() -> void:
	# Aftermath is tied to real hit/fall events; integer rectangles preserve crisp pixels.
	for stain in _blood_stains:
		var center: Vector2i = stain.get("position", Vector2i.ZERO)
		if center == Vector2i.ZERO:
			continue
		var seed_value := int(stain.get("seed", 0))
		var radius := maxi(1, int(stain.get("radius", 8)))
		var alpha := clampf(float(stain.get("alpha", 0.35)), 0.0, 0.7)
		var core_w := maxi(4, int(roundf(float(radius) * 1.35)))
		var core_h := maxi(2, int(roundf(float(radius) * 0.34)))
		var core_x := center.x - int(core_w / 2)
		var core_y := center.y - int(core_h / 2)
		draw_rect(Rect2(Vector2(core_x, core_y), Vector2(core_w, core_h)), Color("#5f161c", alpha))
		var inner_w := maxi(3, int(roundf(float(core_w) * 0.52)))
		var inner_h := maxi(1, int(roundf(float(core_h) * 0.55)))
		var inner_x := center.x - int(inner_w / 2)
		var inner_y := center.y - int(inner_h / 2)
		draw_rect(Rect2(Vector2(inner_x, inner_y), Vector2(inner_w, inner_h)), Color("#3d0d12", minf(0.78, alpha + 0.10)))
		var lobe_side := 1 if seed_value % 2 == 0 else -1
		var lobe_x := center.x + lobe_side * int(roundf(float(core_w) * 0.42))
		var lobe_y := center.y + ((seed_value % 3) - 1)
		draw_rect(Rect2(Vector2(lobe_x, lobe_y), Vector2(maxi(3, int(roundf(float(core_w) * 0.34))), maxi(1, int(roundf(float(core_h) * 0.62))))), Color("#57141b", alpha * 0.78))
		for speck in range(3):
			var speck_x := center.x + ((seed_value + speck * 13) % 17) - 8
			var speck_y := center.y + ((seed_value + speck * 7) % 7) - 3
			draw_rect(Rect2(Vector2(speck_x, speck_y), Vector2(2, 1)), Color("#57141b", alpha * 0.72))


func _draw_contact_shadows() -> void:
	if not _team_sprites.is_empty():
		for fighter in _team_sprites.values():
			if fighter is PixelFighter and fighter.visible:
				var actor_scale: float = float(fighter.scale.x)
				var ground: Vector2 = fighter.position + Vector2(16.0 * actor_scale, 39.0 * actor_scale - 3.0)
				var marker_color := _faction_marker_color(fighter.fighter_data, fighter.rival_tint)
				_draw_ground_shadow(ground, actor_scale, marker_color)
		return
	if player_sprite and player_sprite.visible:
		_draw_ground_shadow(Vector2(_player_x, _floor_y - 3.0), player_sprite.scale.x)
	if enemy_sprite and enemy_sprite.visible:
		_draw_ground_shadow(Vector2(_enemy_x, _floor_y - 3.0), enemy_sprite.scale.x)

func _draw_ground_shadow(ground: Vector2, actor_scale: float, marker_color: Color = Color.TRANSPARENT) -> void:
	# Domina-inspired grounding: a compact sand-darkened ellipse, not a tactical target ring.
	var shadow_radius := 26.0 * actor_scale / 4.0
	draw_set_transform(ground, 0.0, Vector2(1.0, 0.42))
	draw_circle(Vector2.ZERO, shadow_radius, Color(0.13, 0.09, 0.07, 0.38))
	draw_circle(Vector2.ZERO, shadow_radius * 0.58, Color(0.13, 0.09, 0.07, 0.20))
	draw_set_transform(Vector2.ZERO)
	if marker_color.a > 0.0:
		var marker_scale := actor_scale / 4.0
		var marker_width := 6.0 * marker_scale
		draw_rect(Rect2(
			roundf(ground.x - marker_width * 0.5),
			roundf(ground.y - marker_scale),
			marker_width,
			maxf(1.0, marker_scale)
		), marker_color)

func _faction_marker_color(actor: Dictionary, is_enemy: bool) -> Color:
	var faction_id := str(actor.get("factionId", ""))
	match faction_id:
		"ludus":
			return Color("#d8b46c")
		"ashen_gate":
			return Color("#b65c4f")
		"iron_ring":
			return Color("#a8b4bd")
		"bronze_gull":
			return Color("#62a6a0")
		"royal_lion":
			return Color("#c49a52")
		_:
			if faction_id.is_empty():
				return Color("#a35a50") if is_enemy else Color("#c4a16b")
			# Stable faction-derived hues keep large free-for-all fields readable,
			# including rival houses added by data without renderer changes.
			var faction_hash: int = absi(faction_id.hash())
			var hue: float = fposmod(float(faction_hash % 10000) / 10000.0 + 0.03, 1.0)
			return Color.from_hsv(hue, 0.48, 0.86)

func _draw_effects() -> void:
	for effect in _effects:
		var position: Vector2 = effect.get("position", Vector2.ZERO)
		var origin: Vector2 = effect.get("origin", position)
		var color: Color = effect.get("color", Color.WHITE)
		var pixel_size := float(effect.get("size", 2.0))
		var kind := str(effect.get("kind", "hit"))
		var life := clampf(float(effect.get("life", 0.0)), 0.0, 0.5)
		var impact_heading: Vector2 = effect.get("heading", Vector2.ZERO)
		var tint := Color(color.r, color.g, color.b, clampf(life * 4.0, 0.18, 1.0))
		match kind:
			"parry":
				draw_rect(Rect2(roundf(position.x), roundf(position.y), pixel_size, pixel_size), tint)
				if int(effect.get("index", -1)) == 0:
					var ray := 5.0 + life * 12.0
					draw_line(Vector2(roundf(origin.x - ray), roundf(origin.y)), Vector2(roundf(origin.x + ray), roundf(origin.y)), tint, 1.5)
					draw_line(Vector2(roundf(origin.x), roundf(origin.y - ray)), Vector2(roundf(origin.x), roundf(origin.y + ray)), tint, 1.5)
			"stagger":
				draw_rect(Rect2(roundf(position.x), roundf(position.y), pixel_size + 1.0, 1.0), tint)
			"fall":
				draw_rect(Rect2(roundf(position.x), roundf(position.y), pixel_size + 1.0, pixel_size), tint)
				if int(effect.get("index", -1)) == 0:
					var spread := 14.0 + life * 30.0
					draw_line(Vector2(roundf(origin.x - spread), roundf(origin.y + 2.0)), Vector2(roundf(origin.x + spread), roundf(origin.y + 2.0)), Color(tint.r, tint.g, tint.b, tint.a * 0.7), 2.0)
			_:
				draw_rect(Rect2(roundf(position.x), roundf(position.y), pixel_size, pixel_size), tint)
				if kind == "hit" and int(effect.get("index", -1)) == 0:
					var impact_scale := float(effect.get("impactScale", 1.0))
					var flash_size := 2.0 + impact_scale
					draw_rect(Rect2(roundf(origin.x - flash_size), roundf(origin.y - flash_size), flash_size * 2.0, flash_size * 2.0), tint)
					if impact_heading.length_squared() > 0.001:
						var slash_length := 4.0 + impact_scale * 2.0
						var slash_start := (origin - impact_heading * slash_length).round()
						var slash_end := (origin + impact_heading * slash_length * 1.25).round()
						var slash_normal := Vector2(-impact_heading.y, impact_heading.x)
						draw_line(slash_start, slash_end, Color("#8f4938", tint.a), 2.0, false)
						draw_line((slash_start - slash_normal).round(), (slash_end - slash_normal).round(), Color("#fff0c4", tint.a), 1.0, false)
					else:
						draw_line(Vector2(roundf(origin.x - 3.0), roundf(origin.y)), Vector2(roundf(origin.x + 3.0), roundf(origin.y)), Color("#fff0c4", tint.a), 1.0, false)
						draw_line(Vector2(roundf(origin.x), roundf(origin.y - 3.0)), Vector2(roundf(origin.x), roundf(origin.y + 3.0)), Color("#fff0c4", tint.a), 1.0, false)
					if bool(effect.get("critical", false)):
						var critical_ray := 5.0 * float(effect.get("impactScale", 1.0))
						var critical_tint := Color("#fff0b8", tint.a)
						draw_line(Vector2(roundf(origin.x - critical_ray), roundf(origin.y - critical_ray)), Vector2(roundf(origin.x + critical_ray), roundf(origin.y + critical_ray)), critical_tint, 1.0)
						draw_line(Vector2(roundf(origin.x - critical_ray), roundf(origin.y + critical_ray)), Vector2(roundf(origin.x + critical_ray), roundf(origin.y - critical_ray)), critical_tint, 1.0)
