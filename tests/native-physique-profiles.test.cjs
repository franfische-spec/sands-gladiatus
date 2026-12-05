'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');

test('native pixel renderer composes four intentionally different physique silhouettes', () => {
  for (const physique of ['lean', 'athletic', 'stocky', 'heavy']) {
    assert.ok(renderer.includes(`"${physique}"`), `missing ${physique} physique profile`);
  }
  assert.match(renderer, /"torsoHeight": 13, "legHeight": 11/);
  assert.match(renderer, /"torsoHeight": 14, "legHeight": 10/);
  assert.match(renderer, /"torsoHeight": 14, "legHeight": 9/);
  assert.match(renderer, /"torsoHeight": 15, "legHeight": 9/);
  assert.match(renderer, /var torso_top_y: int = 27 - torso_height/);
  assert.match(renderer, /var leg_top_y: int = 37 - leg_height/);
});

test('vertical pixel resampling preserves both ends of every contour', () => {
  assert.match(renderer, /source_row_index: int = mini\(rows\.size\(\) - 1, int\(round\(float\(draw_row \* source_last_row\) \/ float\(output_last_row\)\)\)\)/);
  assert.match(renderer, /target_height: int = 0/);
  assert.match(renderer, /start_y \+ draw_row \+ row_foot_lift/);
});

test('Godot native tests compare all four physique profiles at original sprite resolution', () => {
  assert.match(native, /var physique_images: Array\[Image\] = \[lean_image, athletic_image, stocky_image, heavy_image\]/);
  assert.match(native, /Physique profiles %s and %s are not visibly distinct at native pixel scale/);
  assert.match(native, /Lean fighters do not have a longer leg proportion than heavy fighters/);
  assert.match(native, /Heavy fighters do not have a deeper torso proportion than stocky fighters/);
});
