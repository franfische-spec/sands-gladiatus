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
    ['upper_floor', '0, 54, 480, 51', '#40352b'],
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

test('Step 3 composes the roofline and architectural layers in the mockup order', () => {
  const draw = script.slice(script.indexOf('func _draw()'), script.indexOf('func _draw_zone_bands()'));
  const orderedLayers = [
    '_draw_zone_bands()',
    '_draw_sky()',
    '_draw_exterior_hills_and_outer_wall()',
    '_draw_roof()',
    '_draw_upper_floor_walls()',
    '_draw_upper_side_rooms()',
    '_draw_tribune_backdrop()',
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
    '_draw_exterior_hills_and_outer_wall',
    '_draw_roof',
    '_draw_upper_floor_walls',
    '_draw_upper_side_rooms',
    '_draw_tablinum',
    '_draw_triclinium',
    '_draw_tribune_backdrop',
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
});

test('ART-SPEC 1.1 confines the villa wall and restores the upper-side environments and Dominus stage', () => {
  assert.match(script, /func _draw_exterior_hills_and_outer_wall\(\)/);
  assert.match(script, /func _draw_upper_side_rooms\(\)/);
  assert.match(script, /func _draw_tablinum\(\)/);
  assert.match(script, /func _draw_triclinium\(\)/);
  assert.match(script, /_fill_rect\(46, 45, 388, 50, Color\("#6a2f2c"\)\)/);
  assert.match(script, /_fill_rect\(side_x, 75, 40, 30, Color\("#6d5a45"\)\)/);
  assert.match(script, /_fill_rect\(60, 52, 56, 43, Color\("#2a1a18"\)\)/);
  assert.match(script, /_fill_rect\(364, 52, 56, 43, Color\("#2a1a18"\)\)/);
  assert.match(script, /_fill_rect\(72, 78, 31, 4, Color\("#4a2f1c"\)\)/);
  assert.match(script, /_fill_rect\(91, 72, 13, 7, Color\("#3b3b3a"\)\)/);
  assert.match(script, /_fill_rect\(108, 61, 1, 2, Color\("#e09a4e"\)\)/);
  assert.match(script, /_fill_rect\(370, 72, 15, 12, Color\("#4a2f1c"\)\)/);
  assert.match(script, /_fill_rect\(406, 63, 7, 2, Color\("#7d4429"\)\)/);
  assert.match(script, /_fill_rect\(221, 52, 38, 32, Color\("#2b201a"\)\)/);
  assert.match(script, /_fill_rect\(204, 44, 72, 4, Color\("#4a1c1f"\)\)/);
  assert.match(script, /_pixel\(5, 28, 11, 2, Color\("#b88a4c"\)\)/);
  assert.match(script, /TribuneCurtainLeft/, 'left curtain node remains independent');
  assert.match(script, /TribuneCurtainRight/, 'right curtain node remains independent');
  assert.match(script, /right_curtain\.scale = Vector2\(-1\.0, 1\.0\)/);
  assert.match(script, /_add_tribune_element\("TribuneCurtainLeft", "curtain", Vector2\(177, 45\), 0\)/);
});

test('Step 4 creates curtains, three distinct character nodes and a foreground rail at 32x40 pixel density', () => {
  assert.match(script, /class TribuneElement extends Node2D/);
  assert.match(script, /const PIXEL_GRID_SIZE := Vector2i\(32, 40\)/);
  assert.match(script, /func _create_tribune_layer\(\)/);
  assert.match(script, /TribuneCurtainLeft/);
  assert.match(script, /TribuneCurtainRight/);
  assert.match(script, /TribuneAttendant/);
  assert.match(script, /"Domina", "domina"/);
  assert.match(script, /"Dominus", "dominus"/);
  assert.match(script, /TribuneBalustradeFront/);
  assert.match(script, /right_curtain\.scale = Vector2\(-1\.0, 1\.0\)/);
  assert.match(script, /_add_tribune_element\("Dominus", "dominus", Vector2\(224, 50\), 2\)/);
  assert.match(script, /_add_tribune_element\("Domina", "domina", Vector2\(250, 55\), 1\)/);
  assert.match(script, /_add_tribune_element\("TribuneAttendant", "attendant", Vector2\(202, 57\), 0\)/);
  assert.match(script, /func _sync_tribune_layer_transform\(\)/);
  assert.match(script, /_tribune_layer\.scale = Vector2\.ONE \* float\(get_integer_scale\(\)\)/);
  for (const drawMethod of ['_draw_curtain', '_draw_dominus', '_draw_domina', '_draw_attendant', '_draw_rail_front']) {
    assert.match(script, new RegExp('func ' + drawMethod + '\\(\\)'));
  }
  assert.match(script, /Color\("#e6dbc0"\)/);
  assert.match(script, /Color\("#8e3033"\)/);
  assert.match(script, /Color\("#71884a"\)/);
  assert.match(script, /Color\("#52766d"\)/);
  assert.match(script, /Color\("#8d6844"\)/);
  assert.match(script, /func get_tribune_element\(node_name: String\) -> Node2D/);
});

test('capture script proves centered integer scaling at both required resolutions', () => {
  assert.match(capture, /Vector2i\(1600, 900\)/);
  assert.match(capture, /Vector2i\(1920, 1080\)/);
  assert.match(capture, /expected_scale := 3 if capture_size\.x == 1600 else 4/);
  assert.match(script, /func get_canvas_rect\(\)/);
  assert.match(capture, /SubViewport\.new\(\)/);
  assert.match(capture, /capture_viewport\.size = capture_size/);
  assert.match(capture, /capture_viewport\.get_texture\(\)\.get_image\(\)/);
  assert.match(capture, /ludus-ground-floor-step5-%dx%d\.png/);
});
