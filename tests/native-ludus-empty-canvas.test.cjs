const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const scene = fs.readFileSync(path.join(root, 'scenes/ludus.tscn'), 'utf8');
const script = fs.readFileSync(path.join(root, 'scripts/ludus_scene.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ludus_canvas.gd'), 'utf8');

test('Ludus scene remains a dedicated native Godot pixel canvas', () => {
  assert.match(scene, /path="res:\/\/scripts\/ludus_scene\.gd"/);
  assert.match(scene, /\[node name="Ludus" type="Control"\]/);
  assert.match(script, /LOGICAL_SIZE := Vector2i\(480, 270\)/);
  assert.match(script, /TEXTURE_FILTER_NEAREST/);
  assert.match(script, /floori\(minf\(available\.x \/ float\(LOGICAL_SIZE\.x\), available\.y \/ float\(LOGICAL_SIZE\.y\)\)\)/);
});

test('Step 2 retains the six flat zone-band definitions on the 480x270 logical canvas', () => {
  const expected = [
    ['top_hud', '0, 0, 480, 16', '#201b17'],
    ['sky', '0, 16, 480, 38', '#5a3446'],
    ['upper_floor', '0, 54, 480, 51', '#6a2f2c'],
    ['ground_floor', '0, 105, 480, 67', '#6d5a45'],
    ['training_yard', '0, 172, 480, 78', '#b98d58'],
    ['bottom_navigation', '0, 250, 480, 20', '#201b17'],
  ];
  for (const [name, rect, color] of expected) {
    assert.match(script, new RegExp('"name": "' + name + '"'));
    assert.match(script, new RegExp('Rect2i\\(' + rect.replaceAll(', ', ',\\s*') + '\\)'));
    assert.ok(script.includes('Color("' + color + '")'), 'missing ' + color);
  }
  assert.equal((script.match(/"name":/g) || []).length, 6);
});

test('Step 3 composes the roofline, sky, upper walls, columns, banners and balustrade as separate draw layers', () => {
  const draw = script.slice(script.indexOf('func _draw()'), script.indexOf('func _draw_zone_bands()'));
  const orderedLayers = [
    '_draw_zone_bands()',
    '_draw_sky()',
    '_draw_roof()',
    '_draw_upper_floor_walls()',
    '_draw_columns()',
    '_draw_banners()',
    '_draw_balustrade()',
  ];
  let previous = -1;
  for (const layer of orderedLayers) {
    const position = draw.indexOf(layer);
    assert.ok(position > previous, 'draw layer out of order: ' + layer);
    previous = position;
  }

  for (const fn of [
    '_draw_sky',
    '_draw_roof',
    '_draw_upper_floor_walls',
    '_draw_columns',
    '_draw_banners',
    '_draw_balustrade',
  ]) assert.match(script, new RegExp('func ' + fn + '\\(\\)'));

  assert.ok(script.includes('SKY_COLORS: Array[Color]'));
  for (const color of ['#3b2a3f', '#5a3446', '#7d3f45', '#a55440', '#c97440', '#e09a4e']) {
    assert.ok(script.includes('Color("' + color + '")'), 'missing sky color ' + color);
  }
  assert.match(script, /skyline_random\.seed = 7/);
  assert.match(script, /for x in range\(0, LOGICAL_SIZE\.x, 3\)/);
  assert.match(script, /_fill_rect\(52, 24, 376, 4, Color\("#7a3226"\)\)/);
  assert.match(script, /_fill_rect\(40, 40, 400, 3, Color\("#d2bb8e"\)\)/);
  assert.match(script, /_fill_rect\(46, 45, 388, 50, Color\("#6a2f2c"\)\)/);
  assert.match(script, /COLUMN_POSITIONS: Array\[int\] = \[50, 122, 172, 302, 352, 424\]/);
  assert.match(script, /HOUSE_BANNER_POSITIONS: Array\[int\] = \[146, 328\]/);
  assert.match(script, /_fill_rect\(40, 86, 400, 3, Color\("#efe0ba"\)\)/);
  assert.match(script, /func _fill_rect\(x: int, y: int, width: int, height: int, color: Color\)/);
  assert.doesNotMatch(script, /draw_(?:line|circle|string|texture)/);
});

test('capture script proves centered integer scaling at both required resolutions', () => {
  assert.match(capture, /Vector2i\(1600, 900\)/);
  assert.match(capture, /Vector2i\(1920, 1080\)/);
  assert.match(capture, /expected_scale := 3 if capture_size\.x == 1600 else 4/);
  assert.match(script, /func get_canvas_rect\(\)/);
  assert.match(capture, /SubViewport\.new\(\)/);
  assert.match(capture, /capture_viewport\.size = capture_size/);
  assert.match(capture, /capture_viewport\.get_texture\(\)\.get_image\(\)/);
});
