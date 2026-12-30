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
  assert.match(renderer, /# P279 impact gore: deterministic flecks on the struck torso only/);
  assert.match(renderer, /if impact_index >= 0:/);
  assert.ok(
    renderer.indexOf('# P279 impact gore') > renderer.indexOf('data = _fit_silhouette(data, 32)'),
    'gore flecks must be drawn after silhouette fitting so scaling cannot merge them'
  );
  assert.match(renderer, /var gore_center := Vector2i\(\(gore_min_x \+ gore_max_x\) \/ 2, gore_min_y \+ int\(float\(gore_max_y - gore_min_y\) \* 0\.45\)\)/);
  assert.match(renderer, /palette\["r"\] if gore_i % 2 == 0 else palette\["R"\]/);
});

test('fleck count tapers hit to stagger to knockdown (P279)', () => {
  assert.match(renderer, /if impact_index <= 2:\s*\n\s*gore_count = 3/);
  assert.match(renderer, /elif impact_index <= 4:\s*\n\s*gore_count = 2/);
  assert.match(renderer, /var gore_count := 1/);
});

test('native suite guards visible gore on impact frames only (P279)', () => {
  for (const token of [
    'P279 impact frame %d is missing gore flecks on the struck torso.',
    'var gore_fighter: Dictionary = {"id": "p279-gore-retiarius"',
    'guard_gore_pixels + gore_minimum'
  ]) {
    assert.ok(native.includes(token), `native suite is missing P279 guard: ${token}`);
  }
});
