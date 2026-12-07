'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const yard = fs.readFileSync(path.join(root, 'scripts', 'ludus_yard.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools', 'capture_ui_review.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');

test('ludus courtyard is authored on a low-resolution pixel grid and enlarged nearest-neighbour', () => {
  assert.match(yard, /const YARD_ART_WIDTH := 320/);
  assert.match(yard, /const YARD_ART_HEIGHT := 128/);
  assert.match(yard, /Image\.create\(YARD_ART_WIDTH, YARD_ART_HEIGHT, false, Image\.FORMAT_RGBA8\)/);
  assert.match(yard, /texture_filter = CanvasItem\.TEXTURE_FILTER_NEAREST/);
  assert.match(yard, /draw_texture_rect\(_yard_texture, Rect2\(Vector2\.ZERO, size\), false\)/);
  assert.match(yard, /func _yard_rect\(image: Image, x: int, y: int, width: int, height: int, color: Color\) -> void/);
  assert.doesNotMatch(yard, /draw_arc\(|draw_circle\(/);
});

test('Roman courtyard details remain seasonal and deterministic', () => {
  assert.match(yard, /for arch in range\(7\)/);
  assert.match(yard, /arch_insets: Array\[int\]/);
  assert.match(yard, /Staggered ashlar seams/);
  assert.match(yard, /Tesserae make a narrow/);
  assert.match(yard, /Spear rack, palus dummy/);
  assert.match(yard, /Seasonal olive planters/);
  assert.match(yard, /for grain in range\(220\)/);
  assert.match(yard, /func set_environment\(season: String, weather: String\)/);
  assert.match(native, /Native Ludus yard did not create a 320x128 pixel texture/);
  assert.match(native, /Native Ludus yard seasonal palette did not change the environment texture/);
  assert.match(capture, /UI_LUDUS_PIXEL_ART_OK/);
  assert.match(workflow, /tests\/native-ludus-yard-pixel-art\.test\.cjs/);
});
