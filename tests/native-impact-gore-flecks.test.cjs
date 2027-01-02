'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8').replace(/\r\n/g, '\n');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));

test('gore flecks are confined to the six authored impact descriptors (P279)', () => {
  assert.equal(sprites.templates.impactFrames.length, 6, 'six authored impact poses remain');
  assert.equal(sprites.templates.frames.length, 24, 'combat pose IDs/order unchanged');
  assert.match(renderer, /var impact_frames: Array = templates\.get\("impactFrames", \[\]\)/);
  assert.match(renderer, /impact_index = impact_frames\.find\(pose_override\)/);
  assert.match(renderer, /# P279\/P281 impact gore: deterministic spray on the struck torso/);
  assert.match(renderer, /if impact_index >= 0:/);
  assert.ok(
    renderer.indexOf('# P279/P281 impact gore') > renderer.indexOf('data = _fit_silhouette(data, 32)'),
    'gore flecks must be drawn after silhouette fitting so scaling cannot merge them'
  );
  assert.match(renderer, /var gore_center := Vector2i\(\(gore_min_x \+ gore_max_x\) \/ 2, gore_min_y \+ int\(float\(gore_max_y - gore_min_y\) \* 0\.45\)\)/);
  assert.match(renderer, /palette\["r"\] if gore_i % 2 == 0 else palette\["R"\]/);
});

test('fleck count tapers hit to stagger to knockdown (P279/P281)', () => {
  assert.match(renderer, /if impact_index <= 2:\s*\n\s*gore_count = 7/);
  assert.match(renderer, /elif impact_index <= 4:\s*\n\s*gore_count = 5/);
  assert.match(renderer, /var gore_count := 3/);
  assert.match(renderer, /Vector2i\(2, 0\), Vector2i\(-2, -1\), Vector2i\(0, 2\), Vector2i\(1, 1\)/);
});

test('fall frames drop a severed forearm on the ground (P281/P282)', () => {
  assert.match(renderer, /if impact_index >= 4:/);
  assert.match(renderer, /var severed_anchor := Vector2i\(gore_center\.x - 6, gore_max_y - 1\)/);
  assert.match(renderer, /var severed_colors: Array = \[palette\["K"\], palette\["s"\], palette\["m"\], palette\["m"\], palette\["s"\], palette\["K"\]\]/);
  assert.match(renderer, /_set_pixel_safe\(data, severed_anchor\.x \+ 2, severed_anchor\.y - 1, palette\["R"\]\)/);
  assert.match(renderer, /_set_pixel_safe\(data, severed_anchor\.x \+ 3, severed_anchor\.y - 1, palette\["r"\]\)/);
  assert.match(renderer, /gut wound|exposed gut wound/);
  assert.match(renderer, /_set_pixel_safe\(data, gore_center\.x, gore_center\.y \+ 4, palette\["s"\]\)/);
  assert.match(renderer, /_set_pixel_safe\(data, gore_center\.x - 1, gore_center\.y \+ 5, palette\["R"\]\)/);
});

test('fall frames remove the weapon arm from the body and expose its bloody stump (P282 follow-up)', () => {
  assert.match(renderer, /var severed_weapon_arm := impact_index >= 4/);
  assert.match(renderer, /if not severed_weapon_arm:\s*\n\s*_draw_articulated_arm_segment\(data, shoulder, elbow, palette, arm_segment_width\)/);
  assert.match(renderer, /if not severed_weapon_arm and arm_guard_side in \["weapon", "both"\]/);
  assert.match(renderer, /if weapon != "none" and not severed_weapon_arm:/);
  assert.ok(
    renderer.indexOf('if severed_weapon_arm and fit_bottom >= fit_top:') > renderer.indexOf('data = _fit_silhouette(data, 32)'),
    'the stump must be drawn after fitting so it remains visible at native pixel scale'
  );
  assert.match(renderer, /_set_pixel_safe\(data, stump_x \+ 2, stump_y \+ 1, palette\["R"\]\)/);
  assert.match(renderer, /_set_pixel_safe\(data, stump_x \+ 3, stump_y \+ 1, palette\["r"\]\)/);
});

test('native suite guards visible gore on impact frames only (P279)', () => {
  for (const token of [
    'P279 impact frame %d is missing gore flecks on the struck torso.',
    'P282 fall frame %d is missing the severed-arm stump on the shoulder.',
    'var gore_fighter: Dictionary = {"id": "p279-gore-retiarius"',
    'guard_gore_pixels + gore_minimum'
  ]) {
    assert.ok(native.includes(token), `native suite is missing P279 guard: ${token}`);
  }
});
