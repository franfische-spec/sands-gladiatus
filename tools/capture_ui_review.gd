extends SceneTree

const MAIN_SCRIPT = preload("res://scripts/main.gd")
const CAPTURE_SIZE := Vector2i(1600, 900)
const OUTPUT_DIRECTORY := "res://art/generated/ui-review"
const OUTPUT_NAMES := [
	"entry-screen.png",
	"villa-courtyard.png",
	"gladiator-roster.png",
	"relationships.png",
	"training-yard.png",
	"sanctuary.png",
	"hall-of-champions.png",
	"skill-trees.png",
	"lanista-doctrines.png",
	"stables-area.png",
	"market-shop.png",
	"arena-fight.png"
]

var _app: Control

func _initialize() -> void:
	call_deferred("_capture_review_screens")

func _capture_review_screens() -> void:
	root.size = CAPTURE_SIZE
	Engine.max_fps = 60
	var directory := ProjectSettings.globalize_path(OUTPUT_DIRECTORY)
	var directory_error := DirAccess.make_dir_recursive_absolute(directory)
	if directory_error != OK:
		_fail("Could not create UI review output directory: %s" % error_string(directory_error))
		return

	_app = MAIN_SCRIPT.new()
	_app.name = "BloodAndLaurelUIReview"
	root.add_child(_app)
	await _settle_frames(4)

	var house_crest := _app.find_child("LaurelHouseCrest", true, false) as TextureRect
	if house_crest == null or house_crest.texture == null or house_crest.texture.get_width() != 24 or house_crest.texture.get_height() != 32:
		_fail("The Estate page did not render its 24x32 native pixel house crest.")
		return
	print("UI_HOUSE_CREST_OK size=%dx%d" % [house_crest.texture.get_width(), house_crest.texture.get_height()])
	# The native build currently opens directly into The Estate; there is no
	# separate title/menu scene. Preserve the exact first-entry screen.
	if not await _save_view("entry-screen.png"):
		return

	# The courtyard is the villa/ludus location shown within the initial Estate
	# page. Capture the actual in-game control rather than inventing a new scene.
	var view_container := _app.get("_view_container") as VBoxContainer
	if view_container == null or view_container.get_child_count() < 3:
		_fail("The Estate page did not expose its Ludus courtyard control.")
		return
	var courtyard := view_container.get_child(2) as Control
	if courtyard == null:
		_fail("The Estate courtyard control was not a Control node.")
		return
	await _settle_frames(2)
	var full_image: Image = root.get_texture().get_image()
	var courtyard_rect := courtyard.get_global_rect()
	var crop_rect := Rect2i(
		Vector2i(floori(courtyard_rect.position.x), floori(courtyard_rect.position.y)),
		Vector2i(ceili(courtyard_rect.size.x), ceili(courtyard_rect.size.y))
	)
	crop_rect = crop_rect.intersection(Rect2i(Vector2i.ZERO, CAPTURE_SIZE))
	if crop_rect.size.x < 500 or crop_rect.size.y < 120:
		_fail("The Ludus courtyard capture region is unexpectedly small: %s" % str(crop_rect))
		return
	var courtyard_image := full_image.get_region(crop_rect)
	var courtyard_texture := courtyard.get("_yard_texture") as ImageTexture
	if courtyard_texture == null or courtyard_texture.get_width() != 320 or courtyard_texture.get_height() != 128:
		_fail("The native courtyard did not render its 320x128 low-resolution pixel texture.")
		return
	print("UI_LUDUS_PIXEL_ART_OK size=%dx%d crop=%dx%d" % [courtyard_texture.get_width(), courtyard_texture.get_height(), courtyard_image.get_width(), courtyard_image.get_height()])
	if not _save_image(courtyard_image, "villa-courtyard.png"):
		return

	_app.call("show_view", "roster")
	await _settle_frames(4)
	var roster_cards := _app.find_children("RosterFighter_*", "PanelContainer", true, false)
	var roster_bars := _app.find_children("RosterHealth_*", "ProgressBar", true, false)
	var roster_attributes := _app.find_children("RosterAttributes_*", "PanelContainer", true, false)
	var roster_career := _app.find_children("RosterCareer_*", "PanelContainer", true, false)
	if roster_cards.size() < 3 or roster_bars.size() < 3 or roster_attributes.size() < 3 or roster_career.size() < 3:
		_fail("The native Gladiators page did not render three complete dossiers (cards=%d bars=%d attributes=%d career=%d)." % [roster_cards.size(), roster_bars.size(), roster_attributes.size(), roster_career.size()])
		return
	print("UI_GLADIATOR_DOSSIERS_OK cards=%d health_bars=%d attributes=%d career=%d" % [roster_cards.size(), roster_bars.size(), roster_attributes.size(), roster_career.size()])
	if not await _save_view("gladiator-roster.png"):
		return

 	# Review-only fixture: create one real reciprocal tie without touching a save file.
	var relationship_review_campaign: Object = _app.get("campaign")
	var relationship_review_state: Dictionary = relationship_review_campaign.get("state")
	var relationship_review_roster: Array = relationship_review_state.get("roster", [])
	if relationship_review_roster.size() < 2:
		_fail("Relationship review capture requires at least two roster fighters.")
		return
	var first_relationship_fighter: Dictionary = relationship_review_roster[0].duplicate(true)
	var second_relationship_fighter: Dictionary = relationship_review_roster[1].duplicate(true)
	first_relationship_fighter["bonds"] = [{
		"partnerId": str(second_relationship_fighter.get("id", "")),
		"affinity": 63,
		"kind": "friend",
		"lastDay": 1,
		"events": 3,
		"trust": 86,
		"respect": 78,
		"resentment": 8,
		"admiration": 82,
		"obligation": 54,
		"history": [
			{"type": "training_respect", "day": 1, "delta": 8},
			{"type": "shared_victory", "day": 1, "delta": 5},
			{"type": "arena_rescue", "day": 1, "delta": 12}
		]
	}]
	second_relationship_fighter["bonds"] = [{
		"partnerId": str(first_relationship_fighter.get("id", "")),
		"affinity": 63,
		"kind": "friend",
		"lastDay": 1,
		"events": 3,
		"trust": 86,
		"respect": 78,
		"resentment": 8,
		"admiration": 82,
		"obligation": 54,
		"history": [
			{"type": "training_respect", "day": 1, "delta": 8},
			{"type": "shared_victory", "day": 1, "delta": 5},
			{"type": "arena_rescue", "day": 1, "delta": 12}
		]
	}]
	relationship_review_roster[0] = first_relationship_fighter
	relationship_review_roster[1] = second_relationship_fighter
	relationship_review_state["roster"] = relationship_review_roster
	relationship_review_campaign.set("state", relationship_review_state)
	_app.call("show_view", "relationships")
	await _settle_frames(4)
	var relationship_cards := _app.find_children("RelationshipBond_*", "PanelContainer", true, false)
	var relationship_bars := _app.find_children("Bond_*", "ProgressBar", true, false)
	if relationship_cards.size() != 1 or relationship_bars.size() < 5:
		_fail("Relationship history did not render a real reciprocal bond and all five dimensions.")
		return
	if not await _save_view("relationships.png"):
		return

	_app.call("show_view", "skills")
	await _settle_frames(4)
	var skill_nodes := _app.get("_skill_node_list") as VBoxContainer
	var skill_node_cards: Array[Node] = skill_nodes.find_children("SkillNode_*", "PanelContainer", true, false) if skill_nodes != null else []
	var skill_dossier := _app.find_child("SkillFighterDossier", true, false) as PanelContainer
	var skill_portraits := _app.find_children("SkillPortrait_*", "Control", true, false)
	var skill_xp := _app.find_children("SkillXP_*", "ProgressBar", true, false)
	var skill_vitality := _app.find_children("SkillVitality_*", "ProgressBar", true, false)
	var skill_learned := _app.find_children("SkillLearned_*", "Label", true, false)
	var cross_school_panel := _app.find_child("CrossSchoolDisciplinePanel", true, false) as PanelContainer
	var cross_school_panel := _app.find_child("CrossSchoolDisciplinePanel", true, false) as PanelContainer
	if skill_nodes == null or skill_node_cards.size() < 20:
		_fail("Skill tree graph did not render its root and both specialization branches (found %d nodes)." % skill_node_cards.size())
		return
	if skill_dossier == null or skill_portraits.size() < 1 or skill_xp.size() < 1 or skill_vitality.size() < 1 or skill_learned.size() < 1:
		_fail("Skill tree did not render the selected fighter dossier (portrait=%d xp=%d vitality=%d learned=%d)." % [skill_portraits.size(), skill_xp.size(), skill_vitality.size(), skill_learned.size()])
		return
	print("UI_SKILL_TREE_DOSSIER_OK portraits=%d xp=%d vitality=%d learned=%d" % [skill_portraits.size(), skill_xp.size(), skill_vitality.size(), skill_learned.size()])
	print("UI_SKILL_TREE_OK nodes=%d branches=%d" % [skill_node_cards.size(), 2])
	if cross_school_panel == null:
		_fail("Skill tree view did not expose the cross-school apprenticeship and borrowed-discipline panel.")
		return
	print("UI_CROSS_SCHOOL_DOSSIER_OK visible=true")
	if cross_school_panel == null:
		_fail("Skill tree view did not expose the cross-school apprenticeship and borrowed-discipline panel.")
		return
	print("UI_CROSS_SCHOOL_DOSSIER_OK visible=true")
	if not await _save_view("skill-trees.png"):
		return

	_app.call("show_view", "lanista")
	await _settle_frames(4)
	if not await _save_view("lanista-doctrines.png"):
		return

	# Review-only market state: one injured fighter with an already reciprocal companion bond.
	var care_review_campaign: Object = _app.get("campaign")
	var care_review_state: Dictionary = care_review_campaign.get("state")
	var care_review_roster: Array = care_review_state.get("roster", [])
	var care_patient: Dictionary = care_review_roster[0].duplicate(true)
	care_patient["hp"] = maxi(1, int(care_patient.get("maxHp", 1)) - 18)
	care_patient["injured"] = 2
	care_review_roster[0] = care_patient
	care_review_state["roster"] = care_review_roster
	var care_inventory: Dictionary = care_review_state.get("inventory", {})
	care_inventory["salves"] = 1
	care_review_state["inventory"] = care_inventory
	care_review_campaign.set("state", care_review_state)
	_app.set("_selected_shop_fighter_id", str(care_patient.get("id", "")))
	_app.call("show_view", "market")
	await _settle_frames(4)
	var care_selector := _app.find_child("MedicusCareCompanionSelector", true, false) as OptionButton
	if care_selector == null or care_selector.item_count < 2:
		_fail("The Market did not expose an existing relationship as a medical recovery companion option.")
		return
	var care_companion_id := str(care_selector.get_item_metadata(1))
	var care_companion_label := care_selector.get_item_text(1)
	if care_companion_id.is_empty() or care_companion_id == str(care_patient.get("id", "")) or not care_companion_label.begins_with("WITH · "):
		_fail("The Market medical selector did not offer a distinct existing bonded companion.")
		return
	care_selector.select(1)
	await _settle_frames(2)
	if care_selector.get_selected() != 1 or care_selector.text != care_companion_label:
		_fail("The Market companion selection did not update its visible OptionButton label before capture.")
		return
	print("UI_MEDICUS_COMPANION_OK %s" % care_selector.text)
	var equipment_nodes := _app.find_child("EquipmentList", true, false) as VBoxContainer
	var armoury_icons := _app.find_children("ArmouryIcon", "TextureRect", true, false)
	if equipment_nodes == null or equipment_nodes.get_child_count() < 5 or armoury_icons.size() < 5:
		_fail("Market armoury did not render five compatible pixel equipment icons (items=%d icons=%d)." % [equipment_nodes.get_child_count() if equipment_nodes else 0, armoury_icons.size()])
		return
	print("UI_MARKET_ARMOURY_OK items=%d pixel_icons=%d" % [equipment_nodes.get_child_count(), armoury_icons.size()])
	var all_filter := _app.find_child("ArmourySlotFilter_all", true, false) as Button
	var slot_filter_nodes := _app.find_children("ArmourySlotFilter_*", "Button", true, false)
	if all_filter == null or slot_filter_nodes.size() < 2:
		_fail("The Market did not render an ALL filter and at least one compatible equipment slot.")
		return
	var test_slot_filter: Button
	for filter_node in slot_filter_nodes:
		var candidate := filter_node as Button
		if candidate != null and candidate.name != "ArmourySlotFilter_all":
			test_slot_filter = candidate
			break
	if test_slot_filter == null:
		_fail("The Market slot filter row had no selectable equipment category.")
		return
	var test_slot_id := str(test_slot_filter.name).trim_prefix("ArmourySlotFilter_")
	test_slot_filter.button_pressed = true
	test_slot_filter.pressed.emit()
	await _settle_frames(3)
	var filtered_list := _app.find_child("EquipmentList", true, false) as VBoxContainer
	if filtered_list == null or filtered_list.get_child_count() <= 0:
		_fail("Selecting a Market equipment slot rendered no compatible entries.")
		return
	for equipment_node in filtered_list.get_children():
		if equipment_node is PanelContainer and str(equipment_node.get_meta("ArmourySlot", "")) != test_slot_id:
			_fail("The Market slot filter displayed an item outside the selected category.")
			return
	print("UI_MARKET_SLOT_FILTER_OK slot=%s items=%d" % [test_slot_id, filtered_list.get_child_count()])
	var all_filter_after := _app.find_child("ArmourySlotFilter_all", true, false) as Button
	if all_filter_after == null:
		_fail("The Market could not restore its ALL equipment filter.")
		return
	all_filter_after.button_pressed = true
	all_filter_after.pressed.emit()
	await _settle_frames(3)
	equipment_nodes = _app.find_child("EquipmentList", true, false) as VBoxContainer
	if equipment_nodes == null or equipment_nodes.get_child_count() < 5:
		_fail("Restoring the ALL equipment filter did not restore the full armoury list.")
		return
	if not await _save_view("market-shop.png"):
		return

	# Restore the review-only patient's health before later training/arena captures.
	# The salve companion selector stays visible in the saved Market screenshot,
	# but a separate view must not inherit the temporary medical scenario.
	var post_market_state: Dictionary = care_review_campaign.get("state")
	var post_market_roster: Array = post_market_state.get("roster", [])
	if not post_market_roster.is_empty():
		var post_market_patient: Dictionary = post_market_roster[0].duplicate(true)
		post_market_patient["hp"] = int(post_market_patient.get("maxHp", 1))
		post_market_patient["injured"] = 0
		post_market_roster[0] = post_market_patient
		post_market_state["roster"] = post_market_roster
		care_review_campaign.set("state", post_market_state)

	var doctore_review_campaign: Object = _app.get("campaign")
	var doctore_review_roster: Array = doctore_review_campaign.get("state").get("roster", [])
	if doctore_review_roster.size() >= 3:
		var appointed: Dictionary = doctore_review_campaign.call("assign_doctore", str(doctore_review_roster[0].get("id", "")))
		var configured: Dictionary = doctore_review_campaign.call("configure_doctore_lesson", "itinerant", "formation", [
			str(doctore_review_roster[1].get("id", "")), str(doctore_review_roster[2].get("id", ""))
		])
		if not bool(appointed.get("ok", false)) or not bool(configured.get("ok", false)):
			_fail("The native Doctore training review fixture could not appoint an instructor and configure a two-pupil formation.")
			return
	_app.call("show_view", "training")
	await _settle_frames(4)
	var doctore_panel := _app.find_child("DoctoreInstructionDossier", true, false)
	var doctore_pupils := _app.find_child("DoctorePupilSelection", true, false) as ItemList
	if doctore_panel == null or doctore_pupils == null or doctore_pupils.get_selected_items().size() != 2:
		_fail("Training yard did not render the Doctore identity and two selected pupils.")
		return
	print("UI_DOCTORE_DOSSIER_OK pupils=%d" % doctore_pupils.get_selected_items().size())
	var training_cards := _app.find_children("TrainingFighter_*", "PanelContainer", true, false)
	var training_xp := _app.find_children("TrainingXP_*", "ProgressBar", true, false)
	var training_health := _app.find_children("TrainingHealth_*", "ProgressBar", true, false)
	if training_cards.size() < 3 or training_xp.size() < 3 or training_health.size() < 3:
		_fail("Training yard did not render three complete progression dossiers (cards=%d xp=%d vitality=%d)." % [training_cards.size(), training_xp.size(), training_health.size()])
		return
	print("UI_TRAINING_DOSSIERS_OK cards=%d xp=%d vitality=%d" % [training_cards.size(), training_xp.size(), training_health.size()])
	if not await _save_view("training-yard.png"):
		return

	# Commission optional rooms only in this review-only in-memory campaign.
	var hall_review_campaign: Object = _app.get("campaign")
	var hall_review_state: Dictionary = hall_review_campaign.get("state")
	var hall_review_buildings: Dictionary = hall_review_state.get("ludusBuildings", {})
	hall_review_buildings["sanctuary"] = 1
	hall_review_buildings["hallOfChampions"] = 1
	hall_review_state["ludusBuildings"] = hall_review_buildings
	var hall_review_roster: Array = hall_review_state.get("roster", [])
	if not hall_review_roster.is_empty():
		var review_champion: Dictionary = hall_review_roster[0].duplicate(true)
		review_champion["level"] = maxi(8, int(review_champion.get("level", 1)))
		review_champion["record"] = "3–1"
		hall_review_roster[0] = review_champion
		hall_review_state["roster"] = hall_review_roster
	var hall_review_legacy: Dictionary = hall_review_state.get("legacy", {})
	var hall_review_hall: Dictionary = hall_review_legacy.get("hall", {})
	hall_review_hall["built"] = true
	hall_review_hall["builtDay"] = 1
	hall_review_hall["monuments"] = [{
		"fighterId": "glad-varro",
		"name": "Gaius Varro",
		"school": "Murmillo",
		"record": "3–1",
		"kind": "statue",
		"inscription": "Gaius Varro. A victor of the house, remembered in bronze.",
		"fate": "living",
		"day": 1
	}]
	hall_review_legacy["hall"] = hall_review_hall
	hall_review_state["legacy"] = hall_review_legacy
	hall_review_campaign.set("state", hall_review_state)

	_app.call("show_view", "sanctuary")
	await _settle_frames(4)
	var sanctuary_prayer_buttons := _app.find_children("SanctuaryPrayer_*", "Button", true, false)
	if sanctuary_prayer_buttons.size() < 3:
		_fail("The sanctuary did not render voluntary prayer actions for the living roster.")
		return
	if not await _save_view("sanctuary.png"):
		return

	_app.call("show_view", "hall")
	await _settle_frames(4)
	var memorial_cards := _app.find_children("ChampionMemorial_*", "PanelContainer", true, false)
	if memorial_cards.size() != 1:
		_fail("The Hall of Champions did not render the campaign memorial record.")
		return
	if not await _save_view("hall-of-champions.png"):
		return

	# A review-only state displays the built stables without changing the saved campaign.
	var review_campaign: Object = _app.get("campaign")
	var review_state: Dictionary = review_campaign.get("state")
	var review_upgrades: Dictionary = review_state.get("upgrades", {})
	review_upgrades["stable"] = 2
	review_state["upgrades"] = review_upgrades
	review_campaign.set("state", review_state)
	# The previous review capture was on the Training page; return to the
	# Ludus and let its real action button rebuild before exercising the route.
	_app.call("show_view", "estate")
	await _settle_frames(4)
	# Exercise the same button the player uses from the Ludus, rather than
	# jumping directly to the destination in the review harness.
	var stables_entry_button := _find_button_by_text(_app, "VISIT THE STABLES")
	if stables_entry_button == null:
		_fail("The Ludus did not expose its VISIT THE STABLES button.")
		return
	stables_entry_button.pressed.emit()
	await _settle_frames(4)
	if str(_app.get("active_view")) != "stables":
		_fail("VISIT THE STABLES did not navigate to the separate Stables screen.")
		return
	var stable_interior := _app.find_child("StablesInterior", true, false) as Control
	var stable_status := _app.find_child("StableFacilityStatus", true, false) as PanelContainer
	if stable_interior == null or stable_status == null:
		_fail("The independent Stables screen did not render its interior and facility status.")
		return
	if int(stable_interior.call("get_stable_level")) != 2:
		_fail("Stables review fixture did not render the expected level-two facility.")
		return
	print("STABLES_SCREEN_CAPTURE_OK level=2 stalls=%d" % int(stable_interior.call("get_stall_count")))
	if not await _save_view("stables-area.png"):
		return

	# The Doctore is correctly excluded from combat deployment while appointed.
	# Release the review-only instructor before capturing the three-a-side Arena.
	var arena_review_campaign: Object = _app.get("campaign")
	var released_doctore: Dictionary = arena_review_campaign.call("assign_doctore", "")
	if not bool(released_doctore.get("ok", false)):
		_fail("The review fixture could not release its Doctore before the Arena capture.")
		return

	_app.call("show_view", "arena")
	await _settle_frames(4)
	var format_selector := _app.get("_arena_format_selector") as OptionButton
	var roster_selector := _app.get("_arena_roster_selector") as ItemList
	if format_selector == null or roster_selector == null:
		_fail("The native Arena deployment controls were not created.")
		return
	var triple_index := -1
	for index in range(format_selector.item_count):
		if str(format_selector.get_item_metadata(index)) == "triple_melee":
			triple_index = index
			break
	if triple_index < 0:
		_fail("The native Arena did not expose the three-a-side format.")
		return
	format_selector.select(triple_index)
	_app.call("_on_arena_format_selected", triple_index)
	if roster_selector.get_selected_items().size() != 3:
		roster_selector.deselect_all()
		for index in range(mini(3, roster_selector.item_count)):
			roster_selector.select(index)
	if roster_selector.get_selected_items().size() != 3:
		_fail("The starting campaign did not provide three eligible gladiators.")
		return
	_app.call("_on_start_bout")
	var simulator = _app.get("combat")
	if simulator == null or not simulator.is_active():
		var status := _app.get("arena_status") as Label
		_fail("The native three-a-side bout did not start: %s" % (status.text if status else "no arena status"))
		return

	# Advance the actual campaign combat simulator at a fixed 20 Hz while the
	# arena and its sprite/effect nodes render through Godot's normal frame loop.
	_app.set_process(false)
	var arena := _app.get("arena_stage") as Control
	if arena == null:
		_fail("The ArenaStage renderer was not attached after starting the bout.")
		return
	for frame_index in range(64):
		simulator.step(0.05)
		arena.call("update_battle", simulator.battle)
		_app.call("_refresh_arena_hud")
		await process_frame
	await RenderingServer.frame_post_draw
	if arena.size.y < 410.0:
		_fail("Active arena viewport is too short after deployment collapse: %.1f px." % arena.size.y)
		return
	if not await _save_view("arena-fight.png"):
		return

	for file_name in OUTPUT_NAMES:
		var path := directory.path_join(file_name)
		if not FileAccess.file_exists(path) or FileAccess.get_file_as_bytes(path).is_empty():
			_fail("UI review screenshot is missing or empty: %s" % path)
			return
	print("UI_REVIEW_CAPTURE_OK resolution=%dx%d views=%d output=%s" % [
		CAPTURE_SIZE.x,
		CAPTURE_SIZE.y,
		OUTPUT_NAMES.size(),
		OUTPUT_DIRECTORY
	])
	quit(0)

func _find_button_by_text(node: Node, target_text: String) -> Button:
	if node is Button and str((node as Button).text) == target_text:
		return node as Button
	for child in node.get_children():
		var found := _find_button_by_text(child, target_text)
		if found != null:
			return found
	return null

func _settle_frames(count: int) -> void:
	for _index in range(count):
		await process_frame
	await RenderingServer.frame_post_draw

func _save_view(file_name: String) -> bool:
	var image: Image = root.get_texture().get_image()
	if image.is_empty() or image.get_width() != CAPTURE_SIZE.x or image.get_height() != CAPTURE_SIZE.y:
		_fail("Viewport returned an empty or incorrectly sized image for %s: empty=%s actual=%dx%d expected=%dx%d." % [file_name, str(image.is_empty()), image.get_width(), image.get_height(), CAPTURE_SIZE.x, CAPTURE_SIZE.y])
		return false
	return _save_image(image, file_name)

func _save_image(image: Image, file_name: String) -> bool:
	if image.is_empty():
		_fail("Cannot save an empty screenshot: %s" % file_name)
		return false
	var path := ProjectSettings.globalize_path(OUTPUT_DIRECTORY).path_join(file_name)
	var save_error := image.save_png(path)
	if save_error != OK:
		_fail("Could not save %s: %s" % [file_name, error_string(save_error)])
		return false
	print("UI_SCREENSHOT_OK name=%s size=%dx%d" % [file_name, image.get_width(), image.get_height()])
	return true

func _fail(message: String) -> void:
	push_error(message)
	quit(1)
