extends Node2D
class_name PixelFighter

const GRID_W := 32
const GRID_H := 40
const DISPLAY_SCALE := 4.0

var fighter: Dictionary = {}
var kit: Dictionary = {}
var animation_phase := "guard"
var phase_time := 0.0
var facing_left := false
var motion_time := 0.0

func configure(fighter_data: Dictionary, visual_kit: Dictionary, face_left: bool = false) -> void:
	fighter = fighter_data.duplicate(true)
	kit = visual_kit.duplicate(true)
	facing_left = face_left
	scale = Vector2(DISPLAY_SCALE, DISPLAY_SCALE)
	z_index = 10
	queue_redraw()

func set_combat_pose(pose: String) -> void:
	if animation_phase != pose:
		animation_phase = pose
		phase_time = 0.0
		queue_redraw()

func _process(delta: float) -> void:
	motion_time += delta
	phase_time += delta
	if animation_phase in ["attack", "hit", "evade"] and phase_time > 0.32:
		animation_phase = "recover"
		phase_time = 0.0
		queue_redraw()
	elif animation_phase == "recover" and phase_time > 0.22:
		animation_phase = "guard"
		phase_time = 0.0
		queue_redraw()
	elif animation_phase in ["guard", "approach"] and delta > 0.0:
		queue_redraw()

func _draw() -> void:
	var cloth := Color(str(kit.get("cloth", "#71343a")))
	var cloth_shadow := Color(str(kit.get("shade", "#3c2329")))
	var cloth_light := Color(str(kit.get("light", "#a96a5b")))
	var bronze := Color(str(kit.get("metal", "#ad8953")))
	var bronze_shadow := Color(str(kit.get("metalShade", "#594a39")))
	var bronze_light := Color(str(kit.get("metalLight", "#d1b47a")))
	var skin := Color("#b87f60")
	var skin_shadow := Color("#704638")
	var ink := Color("#191719")
	var linen := Color("#d5c49e")
	var leg_motion := 0
	var torso_motion := 0
	var arm_motion := 0
	if animation_phase == "approach":
		leg_motion = int(round(sin(motion_time * 13.0) * 2.0))
		torso_motion = int(round(sin(motion_time * 6.5)))
	elif animation_phase == "attack":
		torso_motion = 1 if phase_time < 0.16 else 0
		arm_motion = -3 if phase_time < 0.12 else 2
	elif animation_phase == "hit":
		torso_motion = -2
		arm_motion = -2
	elif animation_phase == "evade":
		torso_motion = -2
		leg_motion = 2
	elif animation_phase == "recover":
		torso_motion = 1
	# Outline and rear leg.
	_block(13 + torso_motion, 22, 4, 9, ink)
	_block(14 + leg_motion, 24, 4, 8, bronze_shadow)
	_block(14 + leg_motion, 25, 2, 6, bronze)
	_block(12 + leg_motion, 31, 7, 2, ink)
	_block(12 + leg_motion, 32, 6, 1, bronze_shadow)
	# Forward leg and greave.
	_block(18 + torso_motion, 22, 4, 9, ink)
	_block(19 + leg_motion, 23, 3, 8, bronze_shadow)
	_block(20 + leg_motion, 24, 2, 6, bronze)
	_block(18 + leg_motion, 31, 7, 2, ink)
	_block(19 + leg_motion, 32, 5, 1, bronze_shadow)
	# Pelvis, tunic and pteruges.
	_block(11 + torso_motion, 20, 12, 5, ink)
	_block(12 + torso_motion, 20, 10, 4, cloth_shadow)
	_block(13 + torso_motion, 19, 7, 5, cloth)
	_block(14 + torso_motion, 19, 5, 2, cloth_light)
	for strip in range(5):
		_block(12 + strip * 2 + torso_motion, 23, 1, 3, cloth_light if strip % 2 == 0 else cloth_shadow)
	# Torso side silhouette.
	_block(10 + torso_motion, 11, 14, 11, ink)
	_block(11 + torso_motion, 12, 12, 9, cloth_shadow)
	_block(12 + torso_motion, 12, 9, 8, cloth)
	_block(13 + torso_motion, 12, 6, 3, cloth_light)
	_block(12 + torso_motion, 16, 10, 2, bronze_shadow)
	_block(12 + torso_motion, 17, 9, 1, bronze)
	# Rear arm and shoulder.
	_block(8 + torso_motion, 13, 5, 9, ink)
	_block(9 + torso_motion, 14, 3, 7, skin_shadow)
	_block(9 + torso_motion, 15, 2, 5, skin)
	# Neck and face, strict side profile.
	_block(15 + torso_motion, 8, 7, 6, ink)
	_block(16 + torso_motion, 9, 5, 4, skin_shadow)
	_block(17 + torso_motion, 9, 4, 3, skin)
	_block(20 + torso_motion, 10, 1, 1, linen)
	_block(19 + torso_motion, 12, 2, 1, skin_shadow)
	_block(16 + torso_motion, 13, 5, 2, bronze_shadow)
	# Helmet rim, crown and cheek guard.
	_block(14 + torso_motion, 5, 10, 5, ink)
	_block(15 + torso_motion, 5, 8, 3, bronze_shadow)
	_block(16 + torso_motion, 5, 6, 2, bronze)
	_block(16 + torso_motion, 5, 2, 1, bronze_light)
	_block(15 + torso_motion, 8, 8, 2, bronze)
	_block(15 + torso_motion, 9, 2, 4, bronze_shadow)
	_block(17 + torso_motion, 9, 1, 1, ink)
	_block(20 + torso_motion, 7, 2, 1, bronze_light)
	# Crest.
	if str(kit.get("helmet", "")) in ["crest", "attic", "kabuto"]:
		_block(17 + torso_motion, 2, 7, 3, ink)
		_block(18 + torso_motion, 2, 5, 1, Color("#873e35"))
		_block(19 + torso_motion, 1, 4, 1, Color("#b45b48"))
	# Chest armor catches.
	if str(kit.get("armor", "")) not in ["none", "mesh"]:
		_block(13 + torso_motion, 13, 7, 5, bronze_shadow)
		_block(14 + torso_motion, 13, 5, 3, bronze)
		_block(14 + torso_motion, 13, 3, 1, bronze_light)
		for row in range(3):
			_block(14 + torso_motion, 14 + row, 1, 1, bronze_light)
	# Shield arm and shield.
	_block(8 + torso_motion, 14, 4, 5, ink)
	_block(9 + torso_motion, 15, 2, 3, skin_shadow)
	_block(3 + torso_motion, 13, 8, 14, ink)
	_block(4 + torso_motion, 14, 6, 12, bronze_shadow)
	_block(5 + torso_motion, 15, 4, 10, bronze)
	_block(5 + torso_motion, 16, 3, 1, bronze_light)
	_block(6 + torso_motion, 19, 2, 3, cloth_shadow)
	_block(5 + torso_motion, 21, 4, 1, bronze_light)
	# Weapon arm and gauntlet.
	_block(21 + torso_motion, 13, 5, 8, ink)
	_block(22 + torso_motion, 14 + arm_motion, 3, 5, skin_shadow)
	_block(23 + torso_motion, 14 + arm_motion, 2, 3, skin)
	_block(21 + torso_motion, 19 + arm_motion, 4, 2, bronze_shadow)
	# Weapon silhouette differs by school family.
	var weapon := str(kit.get("weapon", "gladius"))
	if weapon in ["spear", "trident", "venabulum", "hasta", "pilum", "cranequin"]:
		_block(25 + torso_motion, 5 + arm_motion, 1, 18, ink)
		_block(26 + torso_motion, 5 + arm_motion, 1, 16, bronze)
		_block(25 + torso_motion, 3 + arm_motion, 3, 3, bronze_light)
		if weapon == "trident":
			_block(24 + torso_motion, 1 + arm_motion, 1, 4, bronze)
			_block(26 + torso_motion, 1 + arm_motion, 1, 4, bronze)
	else:
		_block(24 + torso_motion, 13 + arm_motion, 7, 2, ink)
		_block(25 + torso_motion, 13 + arm_motion, 5, 1, bronze)
		_block(29 + torso_motion, 12 + arm_motion, 3, 3, bronze_light)
	# Wounds remain presentation-only and do not imply a gameplay injury.
	if bool(fighter.get("visualWounded", false)):
		_block(16 + torso_motion, 17, 2, 1, Color("#a94f43"))
	# Pixel highlights and deep contour accents.
	_block(12 + torso_motion, 12, 1, 3, cloth_light)
	_block(22 + torso_motion, 15, 1, 3, bronze_light)
	if facing_left:
		# Reflect the pixel drawing around the 16 px centre without filtering.
		# draw_set_transform affects this node only and preserves integer coordinates.
		draw_set_transform(Vector2(32.0, 0.0), 0.0, Vector2(-1.0, 1.0))

func _block(x: int, y: int, width: int, height: int, color: Color) -> void:
	var rect := Rect2(Vector2(x, y), Vector2(width, height))
	draw_rect(rect, color, true)
