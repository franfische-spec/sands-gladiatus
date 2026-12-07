const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const scene = fs.readFileSync(path.join(root, 'scripts/stables_scene.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ui_review.gd'), 'utf8');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog.json'), 'utf8'));

test('the Ludus opens the stables as a separate screen and provides a return route', () => {
  assert.match(main, /pressed\.connect\(show_view\.bind\("stables"\)\)/);
  assert.match(main, /"stables": _build_stables_view\(\)/);
  assert.match(main, /func _build_stables_view\(\)/);
  assert.match(main, /_button\("RETURN TO THE LUDUS"/);
  assert.match(main, /back_button\.pressed\.connect\(show_view\.bind\("estate"\)\)/);
  assert.match(main, /_button\("HOUSE IMPROVEMENTS"/);
  assert.match(main, /improvements_button\.pressed\.connect\(show_view\.bind\("improvements"\)\)/);
});

test('the stable view reflects the existing saved stable upgrade without inventing horse data', () => {
  assert.equal(catalog.upgrades.stable.maxLevel, 3);
  assert.match(main, /campaign\.state\.get\("upgrades", \{\}\)\.get\("stable", 0\)/);
  assert.match(main, /STABLES_SCRIPT\.new\(\)/);
  assert.match(main, /stable_scene\.call\("configure_stable", stable_level\)/);
  assert.match(main, /The native campaign does not yet store owned mounts or horse assignments/);
});

test('the stable interior is a separate sharp 480x270 pixel-art scene with three architectural bays', () => {
  assert.match(scene, /class_name StablesScene/);
  assert.match(scene, /const LOGICAL_SIZE := Vector2i\(480, 270\)/);
  assert.match(scene, /TEXTURE_FILTER_NEAREST/);
  assert.match(scene, /func configure_stable\(level: int\)/);
  assert.match(scene, /func get_stall_count\(\) -> int/);
  assert.match(scene, /func _draw_stall_bays\(\)/);
  assert.match(scene, /func _draw_feed_and_water\(\)/);
  assert.match(scene, /func _draw_tack_room\(\)/);
  assert.match(scene, /func _draw_groom\(\)/);
  assert.match(scene, /func _draw_closed_stable\(\)/);
  assert.match(scene, /if stable_level >= 2/);
  assert.match(scene, /if stable_level >= 3/);
  assert.match(scene, /no horse is fabricated in the absence of a horse roster/);
});

test('the native UI review opens the stables through the real Ludus button', () => {
  assert.match(capture, /"stables-area\.png"/);
  assert.match(capture, /_find_button_by_text\(_app, "VISIT THE STABLES"\)/);
  assert.match(capture, /_app\.call\("show_view", "estate"\)/);
  assert.match(capture, /stables_entry_button\.pressed\.emit\(\)/);
  assert.match(capture, /active_view.*"stables"/);
  assert.doesNotMatch(capture, /_app\.call\("show_view", "stables"\)/);
  assert.match(capture, /StablesInterior/);
  assert.match(capture, /STABLES_SCREEN_CAPTURE_OK/);
});
