'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const renderer = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'pixel_template_renderer.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'pixel_fighter.gd'), 'utf8');
const native = fs.readFileSync(path.join(__dirname, '..', 'tests', 'godot_native_test.gd'), 'utf8');

test('native strike and riposte draw crisp weapon-family trails on the pixel grid', () => {
  assert.match(fighter, /func _weapon_trail_profile\(\) -> Dictionary/);
  assert.match(fighter, /func _draw\(\) -> void:[\s\S]*?animation_phase not in \["strike", "riposte"\]/);
  assert.match(fighter, /var path_points: Array\[Vector2\] = \[\]/);
  assert.match(fighter, /var border_width := 3\.0 if family == "heavy" else 2\.0 if family in \["blade", "thrust", "rapid", "curved", "scissor"\] else 1\.0/);
  assert.match(fighter, /draw_line\(path_points\[point_index\], path_points\[point_index \+ 1\], edge_color, border_width, false\)/);
  assert.match(fighter, /draw_line\(path_points\[point_index\], path_points\[point_index \+ 1\], trail_color, trail_width, false\)/);
  assert.match(fighter, /if facing_left:[\s\S]*?point\.x = 32\.0 - point\.x/);
  assert.match(fighter, /queue_redraw\(\)/);
});

test('the native renderer distinguishes blade, spear, heavy and rapid weapon trails', () => {
  for (const family of ['"blade"', '"thrust"', '"heavy"', '"rapid"', '"projectile"', '"curved"', '"scissor"', '"punch"', '"short"']) {
    assert.ok(fighter.includes('"family": ' + family), 'missing trail family ' + family);
  }
  assert.match(native, /Sword attacks did not select the distinct curved slash trail/);
  assert.match(native, /Spear attacks did not select the straight thrust trail/);
  assert.match(native, /Heavy weapon attacks did not select the committed arc trail/);
  assert.match(native, /Dual-blade attacks did not select the paired rapid-cut trails/);
});

test('weapon trails use visible authored multi-point pixel arcs per weapon family', () => {
  assert.ok(fighter.includes('"path": [Vector2i(15, 5), Vector2i(21, 3), Vector2i(27, 9), Vector2i(31, 18)]'));
  assert.ok(fighter.includes('"path": [Vector2i(18, 22), Vector2i(23, 19), Vector2i(28, 17), Vector2i(32, 16)]'));
  assert.ok(fighter.includes('"path": [Vector2i(14, 4), Vector2i(20, 2), Vector2i(27, 8), Vector2i(31, 21)]'));
  assert.match(fighter, /0\.95 - progress/);
  assert.match(fighter, /Color\("#fff0c4", 0\.90 \* fade\)/);
  assert.match(native, /Sword slash arc was too short to read at arena scale/);
  assert.match(native, /Heavy impact trail did not retain its wider committed stroke/);
  assert.ok(fighter.includes('"path": [Vector2i(15, 10), Vector2i(21, 6), Vector2i(27, 8), Vector2i(30, 14), Vector2i(28, 20)]'));
  assert.ok(fighter.includes('"path": [Vector2i(19, 8), Vector2i(25, 7), Vector2i(29, 11), Vector2i(30, 17), Vector2i(26, 21)]'));
  assert.ok(fighter.includes('"path": [Vector2i(17, 19), Vector2i(20, 16), Vector2i(24, 16), Vector2i(28, 19)]'));
  assert.match(fighter, /family == "punch" and not path_points\.is_empty\(\)/);
  assert.match(fighter, /knuckle shock marks replace the long blade arc/);
  assert.match(native, /Single sica attacks did not use the dedicated curved-hook trail/);
  assert.match(native, /Scissor catches did not use their short crescent control trail/);
  assert.match(native, /Cestus strikes did not use the compact knuckle-impact trail/);
  assert.match(native, /Single dagger attacks did not retain a compact one-blade slash trail/);
});



test('impact tip and weapon sprite share the active authored frame geometry', () => {
  assert.match(renderer, /func _frame_for_texture_index\(frame_index: int\) -> Dictionary/);
  assert.match(renderer, /func _weapon_pose_geometry\(frame: Dictionary\) -> Dictionary/);
  assert.match(renderer, /"guard": \[hx, hy, hx \+ 8, hy - 4\]/);
  assert.match(renderer, /func _draw_weapon_grip\(image: Image, palette: Dictionary, hand_x: int, hand_y: int, kind: String\)/);
  assert.match(renderer, /func weapon_tip_for_frame\(fighter: Dictionary, frame_index: int\) -> Vector2/);
  assert.match(renderer, /var geometry := _weapon_pose_geometry\(frame\)/);
  assert.match(renderer, /_pixel_line\(image, x0, y0, x1, y1, shaft_color\)/);
  assert.match(renderer, /func _weapon_contact_tip\(style: String, geometry: Dictionary\) -> Vector2/);
  assert.match(renderer, /func _last_visible_line_point\(start_value: Vector2, end_value: Vector2\) -> Vector2/);
  assert.match(fighter, /pose_tip = renderer\.weapon_tip_for_frame\(fighter_data, texture_index\)/);
  assert.match(fighter, /pose_tip = renderer\.weapon_tip_for_attack_frame\(fighter_data, attack_source_frame, animation_phase == "riposte"\)/);
  assert.match(renderer, /func weapon_tip_for_attack_frame\(fighter: Dictionary, frame_index: int, riposte: bool = false\) -> Vector2/);
  assert.match(fighter, /var trail_shift := \(pose_tip - authored_tip\)\.round\(\)/);
  assert.match(fighter, /profile\["tip"\] = pose_tip\.round\(\)/);
});

test('all texture atlas sections map into the same weapon-frame lookup as Sprite2D', () => {
  assert.match(renderer, /for key in \["frames", "locomotionFrames", "retreatFrames", "impactFrames"\]/);
  assert.match(fighter, /texture_index = posmod\(animation_frames\[track_cursor\], textures\.size\(\)\)/);
});
