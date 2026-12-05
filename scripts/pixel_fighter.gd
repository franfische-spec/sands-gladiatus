extends Node2D
class_name PixelFighter

const RENDERER_SCRIPT = preload("res://scripts/pixel_template_renderer.gd")

var fighter_data: Dictionary = {}
var sprite_catalog: Dictionary = {}
var renderer
var sprite: Sprite2D
var animation_phase := "guard"
var frame_clock := 0.0
var frame_cursor := 0
var animation_frames: Array[int] = []
var animation_loops := true
var facing_left := false
var rival_tint := false
var frames_per_second := 24.0
var textures: Array[Texture2D] = []

func _ready() -> void:
	if sprite == null:
		sprite = Sprite2D.new()
		sprite.centered = false
		sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		add_child(sprite)

func configure(data: Dictionary, visual_data: Dictionary, face_left: bool = false, is_rival: bool = false, display_scale: float = 4.0) -> void:
	fighter_data = data.duplicate(true)
	sprite_catalog = visual_data
	facing_left = face_left
	rival_tint = is_rival
	scale = Vector2(maxf(1.0, display_scale), maxf(1.0, display_scale))
	if sprite == null:
		sprite = Sprite2D.new()
		sprite.centered = false
		sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		add_child(sprite)
	sprite.flip_h = facing_left
	sprite.centered = false
	sprite.position = Vector2.ZERO
	sprite.rotation = 0.0
	renderer = RENDERER_SCRIPT.new()
	renderer.configure(sprite_catalog)
	textures.clear()
	var frame_count := int(sprite_catalog.get("pixelArt", {}).get("width", 32))
	var frames: Array = sprite_catalog.get("templates", {}).get("frames", [])
	frame_count = frames.size()
	if frame_count <= 0:
		frame_count = 24
	for index in range(frame_count):
		var image: Image = renderer.render_frame(fighter_data, index, rival_tint)
		textures.append(ImageTexture.create_from_image(image))
	var kit: Dictionary = sprite_catalog.get("kits", {}).get(str(fighter_data.get("classId", "murmillo")), {})
	frames_per_second = 23.0 if str(kit.get("build", "lean")) == "heavy" else 26.0
	frame_cursor = 0
	frame_clock = 0.0
	animation_phase = ""
	set_combat_pose("guard")
	queue_redraw()

func set_facing(direction: int) -> void:
	facing_left = direction < 0
	if sprite != null:
		sprite.flip_h = facing_left
		_apply_pose_transform()

func set_combat_pose(pose: String) -> void:
	var normalized := pose
	if pose == "attack":
		normalized = "strike"
	elif pose == "approach":
		normalized = "idle"
	if animation_phase == normalized:
		return
	animation_phase = normalized
	frame_clock = 0.0
	frame_cursor = 0
	animation_frames = _track_for_phase(normalized)
	animation_loops = normalized in ["idle", "guard", "stagger"]
	_apply_pose_transform()
	_update_texture()

func _track_for_phase(phase: String) -> Array[int]:
	match phase:
		"idle":
			return [0, 1, 2, 1, 3, 19]
		"guard":
			return [0, 1, 2, 1, 3, 19]
		"strike":
			return [6, 7, 8, 9, 10, 11]
		"riposte":
			return [6, 8, 10, 12, 13, 15]
		"recover":
			return [12, 13, 14, 15, 16, 17]
		"parry":
			return [3, 4, 5, 7, 10, 11]
		"hit":
			return [17, 18, 18, 19]
		"stagger":
			return [17, 18, 17, 16, 18]
		"evade":
			return [20, 21, 22, 21, 20, 23]
		"fallen":
			return [17, 18, 18, 18]
		"reload":
			return [14, 15, 16, 17, 18, 19]
		_:
			return [0, 1, 2, 1, 3, 19]

func _apply_pose_transform() -> void:
	if sprite == null:
		return
	if animation_phase == "fallen":
		sprite.centered = true
		sprite.position = Vector2(16.0, 24.0)
		sprite.rotation = PI * 0.5 if facing_left else -PI * 0.5
	else:
		sprite.centered = false
		sprite.position = Vector2.ZERO
		sprite.rotation = 0.0

func _process(delta: float) -> void:
	if textures.is_empty() or animation_frames.is_empty():
		return
	frame_clock += delta
	var frame_duration := 1.0 / frames_per_second
	while frame_clock >= frame_duration:
		frame_clock -= frame_duration
		if frame_cursor + 1 < animation_frames.size():
			frame_cursor += 1
		elif animation_loops:
			frame_cursor = 0
		else:
			frame_clock = 0.0
			break
		_update_texture()

func _update_texture() -> void:
	if sprite == null or textures.is_empty() or animation_frames.is_empty():
		return
	var track_cursor := clampi(frame_cursor, 0, animation_frames.size() - 1)
	var texture_index := posmod(animation_frames[track_cursor], textures.size())
	sprite.texture = textures[texture_index]

