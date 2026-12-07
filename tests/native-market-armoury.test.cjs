const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const main = fs.readFileSync(path.join(root, "scripts/main.gd"), "utf8");
const capture = fs.readFileSync(path.join(root, "tools/capture_ui_review.gd"), "utf8");
const workflow = fs.readFileSync(path.join(root, ".github/workflows/godot-native.yml"), "utf8");

test("armoury equipment uses original 24x24 nearest-neighbour pixel glyphs by slot", () => {
  assert.match(main, /func _make_armoury_icon\(slot: String, rarity: String\) -> TextureRect/);
  assert.match(main, /Image\.create\(24, 24, false, Image\.FORMAT_RGBA8\)/);
  assert.match(main, /icon\.texture_filter = CanvasItem\.TEXTURE_FILTER_NEAREST/);
  for (const slot of ['"weapon"', '"offhandWeapon"', '"head"', '"chest"', '"shoulders"', '"waist"', '"legs"', '"shield"']) {
    assert.ok(main.includes(slot), "missing armoury glyph family: " + slot);
  }
});

test("equipment rows expose rarity, attribute changes and retain compatibility and purchase behavior", () => {
  assert.match(main, /panel\.name = "ArmouryItem_%s"/);
  assert.match(main, /icon_frame\.add_child\(_with_margin\(_make_armoury_icon\(slot, rarity\)/);
  assert.match(main, /_equipment_modifier_summary\(item\.get\("modifiers", \{\}\)\)/);
  assert.match(main, /rarity\.to_upper\(\)/);
  assert.match(main, /item\.get\("classes", \[\]\)\.has\(str\(fighter\.get\("classId", ""\)\)\)/);
  assert.match(main, /buy\.pressed\.connect\(_on_purchase_equipment\.bind\(item_id, _selected_shop_fighter_id\)\)/);
  assert.match(main, /buy\.disabled = owned or int\(campaign\.state\.get\("denarii", 0\)\) < price/);
});

test("native market capture requires multiple authored pixel icons, not just text rows", () => {
  assert.match(capture, /find_children\("ArmouryIcon", "TextureRect", true, false\)/);
  assert.match(capture, /armoury_icons\.size\(\) < 5/);
  assert.match(capture, /UI_MARKET_ARMOURY_OK/);
  assert.match(workflow, /tests\/native-market-armoury\.test\.cjs/);
});
