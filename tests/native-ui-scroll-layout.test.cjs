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

test("skill tree rendering retains the current list instead of searching queued old views", () => {
  assert.match(main, /var _skill_node_list: VBoxContainer/);
  assert.match(main, /_skill_node_list = node_list/);
  assert.match(main, /var list := _skill_node_list[\s\S]*?if not is_instance_valid\(list\):/);
  assert.match(main, /_skill_node_list = null/);
});

test("market equipment uses an expandable named content list", () => {
  assert.match(main, /equipment_list\.name = "EquipmentList"/);
  assert.match(main, /equipment_list\.size_flags_vertical = Control\.SIZE_EXPAND_FILL/);
});

test("native screenshot capture refuses empty skill trees or equipment shelves", () => {
  assert.match(capture, /skill_nodes\.get_child_count\(\) < 10/);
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
