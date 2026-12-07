const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const scene = fs.readFileSync(path.join(root, 'scenes/ludus.tscn'), 'utf8');
const script = fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ludus_canvas.gd'), 'utf8');

test('Ludus empty canvas is a dedicated native Godot scene', () => {
  assert.match(scene, /path="res:\/\/scripts\/ludus_scene\.gd"/);
  assert.match(scene, /\[node name="Ludus" type="Control"\]/);
  assert.match(script, /LOGICAL_SIZE := Vector2i\(480, 270\)/);
  assert.match(script, /TEXTURE_FILTER_NEAREST/);
  assert.match(script, /floori\(minf\(available\.x \/ float\(LOGICAL_SIZE\.x\), available\.y \/ float\(LOGICAL_SIZE\.y\)\)\)/);
});

test('Step 2 draws only six flat zone bands on the 480x270 logical canvas', () => {
  const expected = [
    ['top_hud', '0, 0, 480, 16', '#201b17'],
    ['sky', '0, 16, 480, 38', '#5a3446'],
    ['upper_floor', '0, 54, 480, 51', '#6a2f2c'],
    ['ground_floor', '0, 105, 480, 67', '#6d5a45'],
    ['training_yard', '0, 172, 480, 78', '#b98d58'],
    ['bottom_navigation', '0, 250, 480, 20', '#201b17'],
  ];
  for (const [name, rect, color] of expected) {
    assert.match(script, new RegExp(`"name": "${name}"`));
    assert.match(script, new RegExp(`Rect2i\\(${rect.replaceAll(', ', ',\\s*')}\\)`));
    assert.ok(script.includes(`Color("${color}")`), `missing ${color}`);
  }
  assert.equal((script.match(/"name":/g) || []).length, 6);
  assert.doesNotMatch(script, /draw_(?:line|circle|string|texture)|Label\.new|Sprite2D/);
});

test('capture script proves centered integer scaling at both required resolutions', () => {
  assert.match(capture, /Vector2i\(1600, 900\)/);
  assert.match(capture, /Vector2i\(1920, 1080\)/);
  assert.match(capture, /expected_scale := 3 if capture_size\.x == 1600 else 4/);
  assert.match(script, /func get_canvas_rect\(\)/);
  assert.match(capture, /SubViewport\.new\(\)/);\n  assert.match(capture, /capture_viewport\.size = capture_size/);\n  assert.match(capture, /capture_viewport\.get_texture\(\)\.get_image\(\)/);
});
