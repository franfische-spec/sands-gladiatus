'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const stage = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');

test('arena masonry uses staggered pixel-scale ashlar details', () => {
  assert.match(stage, /Staggered ashlar seams and tiny worn highlights/);
  assert.match(stage, /for block in range\(1, 15\)/);
  assert.match(stage, /Color\("#28221e", 0\.22\)/);
  assert.match(stage, /Color\("#b59a76", 0\.16\)/);
});

test('arena sand uses deterministic, bounded pixel grain instead of a flat fill', () => {
  assert.match(stage, /_draw_sand_grain\(w, h, top_y, shadow_sand, light_sand\)/);
  assert.match(stage, /func _draw_sand_grain\(w: float, h: float, top_y: float, shadow_sand: Color, light_sand: Color\)/);
  assert.match(stage, /for grain_index in range\(240\)/);
  assert.match(stage, /var seed_value := grain_index \* 73 \+ 29/);
  assert.match(stage, /var grain_width := 2\.0 if grain_index % 5 == 0 else 1\.0/);
  assert.match(workflow, /tests\/native-arena-surface-detail\.test\.cjs/);
});
