const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const main = fs.readFileSync(path.join(root, "scripts/main.gd"), "utf8");
const portraitViewPath = path.join(root, "scripts/fighter_portrait_view.gd");
const portraitView = fs.existsSync(portraitViewPath) ? fs.readFileSync(portraitViewPath, "utf8") : "";
const capture = fs.readFileSync(path.join(root, "tools/capture_ui_review.gd"), "utf8");
const workflow = fs.readFileSync(path.join(root, ".github/workflows/godot-native.yml"), "utf8");

test("roster dossiers use authored 64x64 bust portraits, not enlarged 32x40 combat sprites", () => {
  assert.match(main, /const PORTRAIT_VIEW_SCRIPT = preload\("res:\/\/scripts\/fighter_portrait_view\.gd"\)/);
  assert.match(main, /portrait\.configure\(fighter, database\.sprites/);
  assert.match(main, /portrait_frame\.name = "RosterPortrait_%s"/);
  assert.match(main, /portrait_frame\.custom_minimum_size = Vector2\(144\.0, 164\.0\)/);
  assert.match(portraitView, /renderer\.render_portrait\(fighter, expression\)/);
  assert.match(portraitView, /TEXTURE_FILTER_NEAREST/);
});

test("roster dossier presents live fighter condition, health, attributes, equipment and career", () => {
  for (const token of [
    'panel.name = "RosterFighter_%s"',
    'health_bar.name = "RosterHealth_%s"',
    '"FIT FOR THE SAND"',
    '"FALLEN · REMEMBERED"',
    '"RECOVERING · %d DAYS"',
    'stats.columns = 3',
    'equipped_names.append',
    '_metric("LOYALTY"',
    '_metric("SKILL POINTS"',
    'fighter.get("record", "0–0")'
  ]) assert.ok(main.includes(token), "missing dossier contract: " + token);
});

test("roster shortcuts preserve the selected fighter when opening doctrines or equipment", () => {
  assert.match(main, /func _on_open_fighter_skills\(fighter_id: String\)[\s\S]*?_selected_skill_fighter_id = fighter_id[\s\S]*?show_view\("skills"\)/);
  assert.match(main, /func _on_open_fighter_market\(fighter_id: String\)[\s\S]*?_selected_shop_fighter_id = fighter_id[\s\S]*?show_view\("market"\)/);
});

test("native screenshot capture asserts the full roster dossier and the portrait image source", () => {
  assert.match(capture, /RosterFighter_\*/);
  assert.match(capture, /RosterPortraitImage_\*/);
  assert.match(capture, /RosterHealth_\*/);
  assert.match(capture, /RosterAttributes_\*/);
  assert.match(capture, /RosterCareer_\*/);
  assert.match(capture, /roster_cards\.size\(\) < 3/);
  assert.match(capture, /roster_portraits\.size\(\) < 3/);
  assert.match(capture, /portrait_texture\.get_width\(\) != 64/);
  assert.match(capture, /UI_GLADIATOR_DOSSIERS_OK/);
  assert.match(workflow, /tests\/native-roster-presentation\.test\.cjs/);
});
