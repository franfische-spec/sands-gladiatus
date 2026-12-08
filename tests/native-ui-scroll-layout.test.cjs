const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const main = fs.readFileSync(path.join(root, "scripts/main.gd"), "utf8");
const capture = fs.readFileSync(path.join(root, "tools/capture_ui_review.gd"), "utf8");

test("main view margin propagates expand flags to the VBox shell", () => {
  assert.match(main, /var view_margin := _with_margin\(_view_container, 22, 14\)[\s\S]*?view_margin\.size_flags_vertical = Control\.SIZE_EXPAND_FILL[\s\S]*?shell\.add_child\(view_margin\)/);
  assert.match(main, /margin\.size_flags_vertical = child\.size_flags_vertical/);
  assert.match(main, /margin\.size_flags_horizontal = child\.size_flags_horizontal/);
});

test("skill tree rendering uses a root and two connected specialization columns", () => {
  assert.match(main, /var _skill_node_list: VBoxContainer/);
  assert.match(main, /_skill_node_list = node_list/);
  assert.match(main, /var list := _skill_node_list[\s\S]*?if not is_instance_valid\(list\):/);
  assert.match(main, /_skill_node_list = null/);
  assert.match(main, /var root_node: Dictionary = \{\}/);
  assert.match(main, /var path_nodes: Dictionary = \{\}/);
  assert.match(main, /var branches := HBoxContainer\.new\(\)/);
  assert.match(main, /branches\.add_child\(column\)/);
  assert.match(main, /func _skill_tree_link\(vertical: bool, length: float\) -> ColorRect/);
  assert.match(main, /panel\.name = "SkillNode_%s"/);
});


test("market equipment uses an expandable named content list", () => {
  assert.match(main, /equipment_list\.name = "EquipmentList"/);
  assert.match(main, /equipment_list\.size_flags_vertical = Control\.SIZE_EXPAND_FILL/);
});

test("native screenshot capture refuses empty skill trees or equipment shelves", () => {
  assert.match(capture, /skill_node_cards\.size\(\) < 20/);
  assert.match(capture, /SkillNode_\*/);
  assert.match(capture, /equipment_nodes\.get_child_count\(\) < 5/);
});

test("active bouts collapse deployment and return it when the bout resolves", () => {
  assert.match(main, /selection_panel\.visible = not combat\.is_active\(\)/);
  assert.match(main, /_arena_deployment_panel\.visible = false/);
  assert.match(main, /health_label\.visible = false/);
  assert.match(main, /health_label\.visible = true/);
  assert.match(main, /_arena_deployment_panel\.visible = true/);
  assert.match(main, /start\.disabled = combat\.is_active\(\)/);
});

test("native arena screenshot requires the expanded live battlefield", () => {
  assert.match(capture, /if arena\.size\.y < 410\.0/);
  assert.match(main, /arena_stage\.custom_minimum_size = Vector2\(680, 420\)/);
});

test("native skill tree capture verifies every root and specialization node, not container count", () => {
  assert.match(capture, /find_children\("SkillNode_\*", "PanelContainer", true, false\)/);
  assert.match(capture, /skill_node_cards\.size\(\) < 20/);
  assert.match(capture, /UI_SKILL_TREE_OK nodes=%d branches=%d/);
});


test("estate house plaque uses a compact heraldic pixel crest with aligned house metrics and actions", () => {
  const estate = main.slice(main.indexOf("func _build_estate_view"), main.indexOf("func _build_roster_view"));
  assert.match(main, /func _make_house_crest\(\) -> TextureRect/);
  assert.match(main, /crest\.name = "LaurelHouseCrest"/);
  assert.match(main, /Image\.create\(24, 32, false, Image\.FORMAT_RGBA8\)/);
  assert.match(main, /crest\.texture_filter = CanvasItem\.TEXTURE_FILTER_NEAREST/);
  assert.match(estate, /hero\.custom_minimum_size = Vector2\(0\.0, 126\.0\)/);
  assert.match(estate, /inside\.add_child\(_make_house_crest\(\)\)/);
  assert.match(estate, /HOUSE RENOWN/);
  assert.match(estate, /MORALE/);
  assert.match(estate, /actions\.add_child\(arena_button\)/);
  assert.match(capture, /UI_HOUSE_CREST_OK/);
});


test("gladiator roster uses connected 64x64 authored bust portraits with live condition, health, stats and navigation", () => {
  const roster = main.slice(main.indexOf("func _build_roster_view"), main.indexOf("func _on_open_fighter_skills"));
  assert.match(roster, /panel\.name = "RosterFighter_%s"/);
  assert.match(main, /const PORTRAIT_VIEW_SCRIPT = preload\("res:\/\/scripts\/fighter_portrait_view\.gd"\)/);
  assert.match(roster, /portrait\.configure\(fighter, database\.sprites, portrait_expression\)/);
  assert.match(roster, /RosterPortraitImage_%s/);
  assert.match(roster, /portrait_frame\.name = "RosterPortrait_%s"/);
  assert.match(roster, /health_bar\.name = "RosterHealth_%s"/);
  assert.match(roster, /ProgressBar\.new\(\)/);
  assert.match(roster, /"FALLEN · REMEMBERED"/);
  assert.match(roster, /"RECOVERING · %d DAYS"/);
  assert.match(roster, /stats\.columns = 3/);
  assert.match(roster, /stats_panel\.name = "RosterAttributes_%s"/);
  assert.match(roster, /career_panel\.name = "RosterCareer_%s"/);
  assert.match(roster, /career\.add_child\(condition_label\)/);
  assert.match(roster, /actions\.add_child\(doctrine_button\)/);
  assert.match(roster, /actions\.add_child\(equipment_button\)/);
  assert.match(roster, /equipped_names\.append/);
  assert.match(roster, /career_metrics\.add_child\(_metric\("LOYALTY"/);
  assert.match(main, /func _on_open_fighter_skills\(fighter_id: String\)/);
  assert.match(main, /func _on_open_fighter_market\(fighter_id: String\)/);
});

test("native UI review captures and validates the gladiator dossier screen", () => {
  assert.match(capture, /"gladiator-roster\.png"/);
  assert.match(capture, /RosterFighter_\*/);
  assert.match(capture, /RosterPortraitImage_\*/);
  assert.match(capture, /portrait_texture\.get_width\(\) != 64/);
  assert.match(capture, /RosterHealth_\*/);
  assert.match(capture, /UI_GLADIATOR_DOSSIERS_OK/);
});


test("market equipment rows carry authored pixel glyphs and stat-aware rarity labels", () => {
  const start = main.indexOf("func _build_market_view");
  const end = main.indexOf("func _on_shop_fighter_selected", start);
  const market = main.slice(start, end);
  assert.match(market, /ArmouryItem_%s/);
  assert.match(market, /_make_armoury_icon\(slot, rarity\)/);
  assert.match(market, /_equipment_modifier_summary/);
  assert.match(market, /rarity_border/);
  assert.match(market, /_on_purchase_equipment\.bind\(item_id, _selected_shop_fighter_id\)/);
});


test("training screen uses a scrollable progression dossier and retains focused drill actions", () => {
  const start = main.indexOf("func _build_training_view");
  const end = main.indexOf("func _build_arena_view", start);
  const training = main.slice(start, end);
  assert.match(training, /TrainingDossierList/);
  assert.match(training, /TrainingXP_%s/);
  assert.match(training, /TrainingHealth_%s/);
  assert.match(training, /drill\.pressed\.connect\(_on_train_fighter\.bind\(fighter_id\)\)/);
});
