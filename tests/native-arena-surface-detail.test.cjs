'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const normalizeSourceText = value => value.replace(/\r\n/g, '\n');
const stage = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8'));
const workflow = normalizeSourceText(fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8'));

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


test('arena framing compresses the galleries so the sand and fighters own the combat frame', () => {
  assert.match(stage, /var backdrop_height := h \* 0\.64/);
  assert.match(stage, /_draw_amphitheatre\(w, backdrop_height\)/);
  assert.match(stage, /_draw_track_wall\(w, backdrop_height\)/);
  assert.match(stage, /var top_y := h \* 0\.52/);
  assert.match(stage, /var floor_line := size\.y \* \(0\.82 if enlarged_team_view else 0\.80\)/);
  assert.match(stage, /var lane_depth_scale := 1\.15 if enlarged_team_view else 0\.88/);
  assert.match(stage, /_team_display_scale = 5\.0/);
  assert.match(stage, /var actor_scale := _team_display_scale/);
  assert.doesNotMatch(stage, /lerpf\(0\.92, 1\.08/);
});


test('sand horizon seam stays inside the arena apron instead of crossing combatants', () => {
  assert.match(stage, /draw_rect\(Rect2\(w \* 0\.16, top_y - 1\.0, w \* 0\.68, 1\.0\), Color\(shadow_sand, 0\.45\)\)/);
  assert.doesNotMatch(stage, /Rect2\(0, h \* 0\.70, w, 1\.0\)/);
});

test('arena aftermath is tied to real combat events, bounded and drawn on the integer pixel grid', () => {
  assert.match(stage, /const MAX_BLOOD_STAINS := 90/);
  assert.match(stage, /func _record_battle_aftermath\(kind: String, impact_position: Vector2, target_sprite: PixelFighter/);
  assert.match(stage, /if target_sprite == null or not is_instance_valid\(target_sprite\):/);
  assert.match(stage, /if size\.x <= 0\.0 or size\.y <= 0\.0 or position == Vector2\.ZERO/);
  assert.match(stage, /while _blood_stains\.size\(\) > MAX_BLOOD_STAINS:[\s\S]*?_blood_stains\.pop_front\(\)/);
  assert.match(stage, /_draw_blood_stains\(\)/);
  const drawStart = stage.indexOf('func _draw_blood_stains()');
  const drawEnd = stage.indexOf('func _draw_contact_shadows()', drawStart);
  assert.ok(drawStart >= 0 && drawEnd > drawStart, 'blood renderer should have a bounded function block');
  const drawBlock = stage.slice(drawStart, drawEnd);
  assert.match(drawBlock, /draw_rect\(Rect2\(Vector2\(core_x, core_y\), Vector2\(core_w, core_h\)\)/);
  assert.doesNotMatch(drawBlock, /draw_circle|draw_colored_polygon/);
  assert.doesNotMatch(stage, /_fallen_remains|MAX_FALLEN_REMAINS|func _draw_fallen_remains/);
});

test('team aftermath hook stays inside the team-mode block and before impact fallback', () => {
  assert.match(stage, /if team_mode:\n\t\t\tvar impact_position := _team_actor_impact_position\([\s\S]*?\n\t\t\t_record_battle_aftermath\([\s\S]*?\n\t\t\tif impact_position == Vector2.ZERO:/);
});


test('audience motion stays on an independent layer above cached seating and below fighters', () => {
  const crowd = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts', 'arena_crowd_overlay.gd'), 'utf8'));
  const amphitheatreStart = stage.indexOf('func _draw_amphitheatre(');
  const amphitheatreEnd = stage.indexOf('func _draw_track_wall(', amphitheatreStart);
  assert.ok(amphitheatreStart >= 0 && amphitheatreEnd > amphitheatreStart);
  assert.match(stage, /# Staggered ashlar seams and tiny worn highlights/);
  assert.doesNotMatch(stage.slice(amphitheatreStart, amphitheatreEnd), /_draw_audience_row/);
  assert.match(stage, /_crowd_overlay = CROWD_OVERLAY_SCRIPT\.new\(\)/);
  assert.match(crowd, /func _draw\(\) -> void:[\s\S]*?_draw_gallery_arches[\s\S]*?for tier in range\(6\):[\s\S]*?_draw_audience_row[\s\S]*?_draw_house_banners[\s\S]*?_draw_torches/);
  assert.match(crowd, /_ambient_redraw_clock >= 1\.0 \/ 12\.0[\s\S]*?queue_redraw\(\)/);
});

