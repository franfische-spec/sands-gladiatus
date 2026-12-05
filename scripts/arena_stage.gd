extends Control
class_name ArenaStage

const FIGHTER_SCRIPT = preload("res://scripts/pixel_fighter.gd")
const INK := Color("#171719")
const MELEE_RANGE := 58.0
const STONE_DARK := Color("#302b29")
const STONE := Color("#625348")
const STONE_LIGHT := Color("#92775a")
const SAND := Color("#b68b56")
const SAND_LIGHT := Color("#d2aa70")
const RED := Color("#6d3537")

var player_sprite: PixelFighter
var enemy_sprite: PixelFighter
var _floor_y := 0.0
var _player_x := 0.0
var _enemy_x := 0.0
var _reduced_motion := false

func _ready() -> void:
	custom_minimum_size = Vector2(640, 350)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	player_sprite = FIGHTER_SCRIPT.new()
	enemy_sprite = FIGHTER_SCRIPT.new()
	add_child(player_sprite)
	add_child(enemy_sprite)
	player_sprite.visible = false
	enemy_sprite.visible = false

func set_reduced_motion(value: bool) -> void:
	_reduced_motion = value

func setup_fighters(player: Dictionary, enemy: Dictionary, kits: Dictionary) -> void:
	player_sprite.configure(player, kits.get(str(player.get("classId", "murmillo")), {}), false)
	enemy_sprite.configure(enemy, kits.get(str(enemy.get("classId", "thraex")), {}), true)
	player_sprite.visible = true
	enemy_sprite.visible = true
	_player_x = size.x * 0.34
	_enemy_x = size.x * 0.66
	_layout_fighters()
	queue_redraw()

func clear_fighters() -> void:
	player_sprite.visible = false
	enemy_sprite.visible = false
	queue_redraw()

func update_battle(battle: Dictionary) -> void:
	if battle.is_empty():
		return
	var players: Array = battle.get("players", [])
	var enemies: Array = battle.get("enemies", [])
	if players.is_empty() or enemies.is_empty():
		return
	var player: Dictionary = players[0]
	var enemy: Dictionary = enemies[0]
	var target_gap := maxf(58.0, absf(float(enemy.get("x", 760.0)) - float(player.get("x", 260.0))))
	var center := size.x * 0.5
	var far_spread := minf(size.x * 0.32, 300.0)
	var approach_ratio := clampf((target_gap - MELEE_RANGE) / 442.0, 0.0, 1.0)
	var spread := lerpf(94.0, far_spread, approach_ratio)
	var next_player_x := center - spread
	var next_enemy_x := center + spread
	if _reduced_motion:
		_player_x = next_player_x
		_enemy_x = next_enemy_x
	else:
		_player_x = lerpf(_player_x, next_player_x, 0.35)
		_enemy_x = lerpf(_enemy_x, next_enemy_x, 0.35)
	player_sprite.set_combat_pose(str(player.get("phase", "guard")))
	enemy_sprite.set_combat_pose(str(enemy.get("phase", "guard")))
	_layout_fighters()
	queue_redraw()

func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED and is_node_ready():
		_layout_fighters()
		queue_redraw()

func _layout_fighters() -> void:
	_floor_y = size.y * 0.79
	if player_sprite:
		player_sprite.position = Vector2(_player_x - 64.0, _floor_y - 160.0)
	if enemy_sprite:
		enemy_sprite.position = Vector2(_enemy_x - 64.0, _floor_y - 160.0)

func _draw() -> void:
	var w := size.x
	var h := size.y
	draw_rect(Rect2(Vector2.ZERO, size), Color("#191b1d"))
	# Late-afternoon sky and distant city silhouette.
	draw_rect(Rect2(0, 0, w, h * 0.30), Color("#3c3432"))
	draw_circle(Vector2(w * 0.77, h * 0.17), minf(w, h) * 0.055, Color("#c18b55"))
	for i in range(9):
		var bx := float(i) * w / 8.0
		var bh := h * (0.08 + float((i * 7) % 5) * 0.012)
		draw_rect(Rect2(bx, h * 0.31 - bh, w / 10.0, bh), Color("#2a2929"))
	# Amphitheatre seating tiers and repeated masonry arches.
	for tier in range(5):
		var y := h * 0.26 + float(tier) * h * 0.065
		var shade := STONE_DARK if tier % 2 == 0 else STONE
		draw_rect(Rect2(0, y, w, h * 0.055), shade)
		draw_line(Vector2(0, y), Vector2(w, y), STONE_LIGHT, 2.0)
	for i in range(12):
		var cx := w * 0.035 + float(i) * w * 0.084
		var radius := h * 0.055
		draw_arc(Vector2(cx, h * 0.31), radius, PI, TAU, 12, STONE_LIGHT, 2.0, false)
		draw_rect(Rect2(cx - 2.0, h * 0.31, 4.0, h * 0.20), STONE_DARK)
	# Railing and arena wall.
	draw_rect(Rect2(0, h * 0.56, w, h * 0.025), RED)
	draw_rect(Rect2(0, h * 0.59, w, h * 0.12), STONE_DARK)
	for i in range(24):
		var x := float(i) * w / 24.0
		draw_rect(Rect2(x, h * 0.60, 1.0, h * 0.10), STONE)
	# Sand floor with layered light.
	_floor_y = h * 0.79
	draw_rect(Rect2(0, h * 0.70, w, h * 0.30), SAND)
	draw_rect(Rect2(0, h * 0.70, w, 3.0), SAND_LIGHT)
	for i in range(26):
		var x := float(i) * w / 25.0
		var y := h * 0.73 + float((i * 13) % 11) * 2.0
		draw_line(Vector2(x, y), Vector2(minf(w, x + 22.0), y + 3.0), Color("#9b744a"), 1.0)
	# Contact shadows are anchored to each sprite's current foot position.
	if player_sprite and player_sprite.visible:
		draw_set_transform(Vector2(_player_x, _floor_y - 4.0))
		draw_circle(Vector2.ZERO, 15.0, Color(0.15, 0.11, 0.08, 0.32))
		draw_set_transform(Vector2.ZERO)
	if enemy_sprite and enemy_sprite.visible:
		draw_set_transform(Vector2(_enemy_x, _floor_y - 4.0))
		draw_circle(Vector2.ZERO, 15.0, Color(0.15, 0.11, 0.08, 0.32))
		draw_set_transform(Vector2.ZERO)
