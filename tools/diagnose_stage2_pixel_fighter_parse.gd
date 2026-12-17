extends SceneTree

const DEPENDENCY_PATHS: Array[String] = [
	"res://scripts/beast_combat_rules.gd",
	"res://scripts/combat_animation_library.gd",
	"res://scripts/pixel_template_renderer.gd",
	"res://scripts/pixel_contact_overlay.gd",
]

func _initialize() -> void:
	print("STAGE2_PIXEL_FIGHTER_DIAGNOSTIC_BEGIN")
	for dependency_path in DEPENDENCY_PATHS:
		var dependency: Resource = load(dependency_path)
		print("STAGE2_PIXEL_FIGHTER_DEPENDENCY path=%s loaded=%s" % [dependency_path, dependency != null])
	var pixel_fighter_script: Resource = load("res://scripts/pixel_fighter.gd")
	print("STAGE2_PIXEL_FIGHTER_SCRIPT loaded=%s" % (pixel_fighter_script != null))
	quit(0 if pixel_fighter_script != null else 1)
