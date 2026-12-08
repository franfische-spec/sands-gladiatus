'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const yard = fs.readFileSync(path.join(root, 'scripts/ludus_training_yard.gd'), 'utf8');
const ludus = fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ludus_canvas.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/ludus_training_yard_native_test.gd'), 'utf8');
const architectNative = fs.readFileSync(path.join(root, 'tests/ludus_architect_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');

test('Step 6 renders a separate 480x78 hard-pixel yard with the requested stations', () => {
  assert.match(yard, /const LOGICAL_SIZE := Vector2i\(480, 78\)/);
  assert.match(yard, /const BASE_YARD_CAPACITY := 15/);
  assert.match(yard, /const MAX_VISIBLE_FIGHTERS := 50/);
  assert.match(yard, /Image\.create\(LOGICAL_SIZE\.x, LOGICAL_SIZE\.y, false, Image\.FORMAT_RGBA8\)/);
  assert.match(yard, /texture_filter = CanvasItem\.TEXTURE_FILTER_NEAREST/);
  for (const method of ['_draw_palus_posts', '_draw_sparring_ring', '_draw_weights_station', '_draw_water_trough', '_draw_practice_weapon_rack']) {
    assert.match(yard, new RegExp('func ' + method + '\\('));
  }
  assert.doesNotMatch(yard, /draw_arc\(|draw_circle\(/);
  assert.doesNotMatch(yard, /_draw_stable|horse|stable building/i);
});

test('the real roster uses native PixelFighter at 1x with foot-contact shadows and Y sorting', () => {
  assert.match(yard, /PIXEL_FIGHTER_SCRIPT\.new\(\)/);
  assert.match(yard, /fighter_visual\.configure_yard_preview\(fighter, sprite_data, face_left, pose\)/);
  const pixelFighter = fs.readFileSync(path.join(root, "scripts/pixel_fighter.gd"), "utf8");
  assert.match(pixelFighter, /func configure_yard_preview\(/);
  assert.match(pixelFighter, /func compact_yard_preview\(target_size: Vector2i = Vector2i\(16, 20\)\)/);
  assert.match(pixelFighter, /Image\.INTERPOLATE_NEAREST/);
  assert.match(yard, /fighter_visual\.position = Vector2\(-16, -40\)/);
  assert.match(yard, /fighter_layer\.y_sort_enabled = true/);
  assert.match(yard, /draw_rect\(Rect2\(-10, 0, 20, 1\)/);
  assert.match(yard, /draw_rect\(Rect2\(-7, 1, 14, 1\)/);
  assert.match(yard, /get_sprite_foot_offset\(\)/);
  assert.match(yard, /fighter_visual\.sprite\.texture\.get_height\(\)/);
  assert.match(yard, /fallen/);
  assert.match(yard, /freed/);
  assert.match(yard, /executed/);
});

test('LudusScene places the new yard below the ground-floor edge using the common integer canvas scale', () => {
  assert.match(ludus, /YARD_SCRIPT = preload\("res:\/\/scripts\/ludus_training_yard\.gd"\)/);
  assert.match(ludus, /func _create_yard_layer\(\)/);
  assert.match(ludus, /_yard_layer\.position = get_canvas_rect\(\)\.position \+ Vector2\(0, 172 \* scale_value\)/);
  assert.match(ludus, /_yard_layer\.scale = Vector2\.ONE \* scale_value/);
  assert.match(ludus, /campaign_state\.get\("roster", \[\]\)/);
  assert.match(ludus, /str\(campaign_state\.get\("season", "summer"\)\)/);
});

test('the review fixture uses real database fighters and captures both logical-scale desktop sizes', () => {
  assert.match(capture, /DATABASE_SCRIPT = preload\("res:\/\/scripts\/game_database\.gd"\)/);
  assert.match(capture, /make_fighter\("murmillo"/);
  assert.match(capture, /make_fighter\("retiarius"/);
  assert.match(capture, /make_fighter\("thraex"/);
  assert.match(capture, /scene\.configure_campaign_state\(review_state, _database\.sprites\)/);
  assert.match(capture, /Vector2i\(1600, 900\)/);
  assert.match(capture, /Vector2i\(1920, 1080\)/);
  assert.match(capture, /ludus-step6-yard-%dx%d\.png/);
  assert.match(capture, /yard\.call\("get_fighter_count"\)/);
  assert.match(capture, /get_y_sorted_fighter_ids/);
  assert.match(capture, /get_visible_fighter_ids/);
  assert.match(capture, /get_sprite_foot_offset/);
  assert.match(native, /STEP6_NATIVE_YARD_PASSED/);
  assert.match(native, /exact 1x logical scale/);
  assert.match(native, /rendered shadow\/sand contact line/);
  assert.match(workflow, /tests\/native-ludus-training-yard\.test\.cjs/);
  assert.match(workflow, /blood-and-laurel-ludus-step6-training-yard/);
});

test('large rosters use true 16x20 nearest-neighbour fighter textures at 1x instead of fractional sprite scaling', () => {
  assert.match(yard, /var compact_previews := visible_count > 26/);
  assert.match(yard, /var _compact_fighter_count := 0/);
  assert.match(yard, /func get_sprite_bounds\(\)/);
  assert.match(architectNative, /get_compact_fighter_count/);
  assert.match(architectNative, /exact 16x20 nearest-neighbour texture/);
  assert.match(architectNative, /compact fighter sprite was clipped/);
});


test('the living yard cycles more fighters through looping footwork and retreat poses', () => {
  const retreats = [...yard.matchAll(/"pose": "retreat", "station": "footwork"/g)];
  assert.ok(retreats.length >= 2, 'expanded roster should include multiple retreat/footwork assignments');
  const pixelFighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
  assert.match(pixelFighter, /"retreat":\s*return \[32, 33, 34, 35, 36, 37, 38, 39\]/);
  assert.match(pixelFighter, /animation_loops = normalized in \["idle", "guard", "approach", "retreat"\]/);
  assert.match(yard, /"pose": str\(base\.get\("pose", "guard"\)\)/);
});
