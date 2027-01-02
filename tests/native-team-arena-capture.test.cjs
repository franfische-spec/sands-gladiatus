'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const capture = fs.readFileSync(path.join(root, 'tools', 'capture_team_combat_review.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');
const stage = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');

test('native 3v3 arena capture uses the real deterministic combat and renderer paths', () => {
  assert.match(capture, /const COMBAT_SEED := 20261205/);
  assert.match(capture, /start_team_bout\(players, enemies, COMBAT_SEED, "triple_melee"\)/);
  assert.match(capture, /arena\.setup_team_fighters\(simulator\.battle\.get\("players", \[\]\), simulator\.battle\.get\("enemies", \[\]\), database\.sprites\)/);
  assert.match(capture, /simulator\.step\(1\.0 \/ 60\.0\)/);
  assert.match(capture, /RenderingServer\.frame_post_draw/);
  assert.match(capture, /arena-combat-review-3v3\.png/);
  assert.match(capture, /arena-combat-sequence-review-3v3\.png/);
  assert.match(capture, /_save_sequence_strip\(sequence_frames, sequence_output_path\)/);
  assert.match(capture, /_sequence_shows_motion/);
  assert.match(capture, /changed_pixels >= 12/);
  assert.match(capture, /var reference: Image = frames\[sample_index - 1\]/);
  assert.match(capture, /previous sample/);
  assert.match(capture, /consecutive_motion_samples=%d cadence_frames=12/);
  assert.match(capture, /cadence_frames=12/);
  assert.match(capture, /var sequence_frames: Array\[Image\] = \[\]/);
  assert.match(capture, /sequence_capture_start_frame := -1/);
  assert.match(capture, /frame_index - sequence_capture_start_frame\) % 12 == 0/);
  assert.match(capture, /sequence_frames\.size\(\) < 6/);
  assert.match(capture, /ARENA_SEQUENCE_TRIGGER_3V3/);
  assert.match(capture, /start_team_bout\(five_players, five_enemies, COMBAT_SEED \+ 5, "grand_melee"\)/);
  assert.match(capture, /_equip_fighter\(database, "scissor", "Lucius Varo", "capture-5-blue-5", "scissorBlade"\)/);
  assert.match(capture, /_equip_fighter\(database, "pugilist", "Crispus", "capture-5-red-5", "leatherCestus"\)/);

  assert.match(capture, /arena-combat-review-5v5\.png/);
  assert.match(capture, /arena-combat-sequence-review-5v5\.png/);
  assert.match(capture, /_save_sequence_strip\(five_sequence_frames, five_sequence_output_path\)/);
  assert.match(capture, /var five_sequence_frames: Array\[Image\] = \[\]/);
  assert.match(capture, /five_sequence_capture_start_frame := -1/);
  assert.match(capture, /frame_index - five_sequence_capture_start_frame\) % 12 == 0/);
  assert.match(capture, /five_sequence_frames\.size\(\) < 6/);
  assert.match(capture, /ARENA_SEQUENCE_TRIGGER_5V5/);
  assert.match(capture, /five_horizontal_span < 180\.0/);
  assert.match(capture, /five_players_alive < 3 or five_enemies_alive < 3/);
  assert.match(native, /Native 5v5 blue lane %d did not initially select its matching red opponent/);
  assert.match(native, /Native 5v5 red lane %d did not initially select its matching blue opponent/);
  assert.match(capture, /varied_pixels < 1200/);
  assert.match(capture, /if impact_events == 0/);
  assert.match(capture, /players_alive < 2 or enemies_alive < 2/);
  assert.match(capture, /terminal pile-up/);
  assert.match(capture, /impacts=%d.*varied_samples=%d/);
  assert.match(workflow, /xvfb-run -a -s "-screen 0 1600x900x24"/);
  assert.match(workflow, /art\/generated\/arena-combat-review-3v3\.png/);
  assert.match(workflow, /arena-combat-sequence-review-3v3\.png/);
  assert.match(workflow, /blood-and-laurel-native-5v5-arena-review/);
  assert.match(workflow, /art\/generated\/arena-combat-review-5v5\.png/);
  assert.match(workflow, /arena-combat-sequence-review-5v5\.png/);
});


test('3v3 and 5v5 captures use crisp integer fighter scales', () => {
  assert.match(stage, /_team_display_scale = 5\.0 if maxi\(players\.size\(\), enemies\.size\(\)\) <= 3 else 3\.0/);
  assert.match(stage, /var actor_scale := _team_display_scale/);
  assert.match(stage, /screen_floor - 40\.0 \* actor_scale/);
  assert.doesNotMatch(stage, /lerpf\(0\.92, 1\.08/);
  assert.match(native, /Native 3v3 arena did not apply the 5x hero scale for desktop readability/);
  assert.match(native, /Native 5v5 arena did not reduce to the 3x integer scale for team readability/);
  assert.match(native, /Native 5v5 enlarged sprites lost exact foot contact/);
});


test('1v1 camera uses a larger integer hero scale with matching origins, effects and ground shadows', () => {
  assert.match(stage, /const SOLO_DISPLAY_SCALE := 6\.0/);
  assert.match(stage, /player_sprite\.configure\(player, sprite_data, false, false, SOLO_DISPLAY_SCALE\)/);
  assert.match(stage, /enemy_sprite\.configure\(enemy, sprite_data, true, true, SOLO_DISPLAY_SCALE\)/);
  assert.match(stage, /_player_x - 16\.0 \* player_scale/);
  assert.match(stage, /_floor_y - 40\.0 \* player_scale/);
  assert.match(stage, /var local_scale := fighter\.scale\.x \/ 4\.0/);
  assert.match(stage, /_draw_ground_shadow\(Vector2\(_player_x, _floor_y - 3\.0\), player_sprite\.scale\.x\)/);
  assert.match(stage, /_draw_ground_shadow\(Vector2\(_enemy_x, _floor_y - 3\.0\), enemy_sprite\.scale\.x\)/);
});

test('arena sand uses subtle footwork scuffs instead of a dominant centre ring', () => {
  const floorStart = stage.indexOf('func _draw_sand_floor');
  const floorEnd = stage.indexOf('func _draw_arena_scuffs', floorStart);
  const floor = stage.slice(floorStart, floorEnd);
  assert.match(floor, /draw_rect\(Rect2\(0\.0, top_y - 2\.0, w, h - top_y \+ 2\.0\), outer_ground\)/);
  assert.match(floor, /outer_edge = Color/);
  assert.match(floor, /var sand := Color\("#98764f"\)/);
  assert.match(floor, /draw_line\(Vector2\(w \* 0\.16, top_y\), Vector2\(0\.0, h\), outer_edge, 10\.0, true\)/);
  assert.match(floor, /for band in range\(7\)/);
  assert.match(floor, /_draw_arena_scuffs\(w, h, top_y, shadow_sand, light_sand\)/);
  assert.doesNotMatch(floor, /draw_arc\(/);
  assert.match(stage, /func _draw_arena_scuffs\(w: float, h: float, top_y: float, shadow_sand: Color, light_sand: Color\)/);
  assert.match(stage, /for scuff_index in range\(24\)/);
  assert.match(stage, /Color\(light_sand\.r, light_sand\.g, light_sand\.b, 0\.22\)/);
  assert.match(stage, /Color\(shadow_sand\.r, shadow_sand\.g, shadow_sand\.b, 0\.18\)/);
});


test('native 1v1 review captures the deterministic stagger hold and recovery restart', () => {
  const start = capture.indexOf('func _capture_solo_stagger_review');
  const end = capture.indexOf('func _sequence_shows_motion', start);
  const solo = capture.slice(start, end);
  assert.ok(start >= 0 && end > start, 'dedicated 1v1 phase review exists');
  assert.match(solo, /simulator\.start_bout\(player_source, enemy_source, COMBAT_SEED \+ 11\)/);
  assert.match(solo, /simulator\._perform_attack\(attacker, defender, profile, 50\.0\)/);
  assert.match(solo, /target_view\.set_process\(false\)/);
  assert.match(solo, /defender\["manualOrder"\] = "autonomous"/);
  assert.match(solo, /defender\["cooldown"\] = 10\.0/);
  assert.match(solo, /simulator\.step\(0\.05\)/);
  assert.match(solo, /for _render_tick in range\(3\)/);
  assert.doesNotMatch(solo, /simulator\.step\(1\.0 \/ 60\.0\)/);
  assert.match(solo, /target_view\._process\(1\.0 \/ 60\.0\)/);
  assert.match(solo, /sampled_pose_ids\[2\] not in \[43, 44\] or sampled_pose_ids\[3\] != 44/);
  assert.match(solo, /125 ms heavy-hit hitstop/);
  assert.match(solo, /100 ms capture interval/);
  assert.match(solo, /var recovered_phase_ok := sampled_phases\[4\] == "recover" and sampled_phases\[5\] == "recover"/);
  assert.match(solo, /recovered_phase_ok = sampled_phases\[4\] == "guard" and sampled_phases\[5\] == "guard"/);
  assert.match(solo, /var uses_stage2_defender := target_view\.has_stage2_art\(/);
  assert.match(solo, /str\(target_view\.stage2_visual_track\) != "guardia"/);
  assert.match(solo, /arena-combat-review-1v1\.png/);
  assert.match(solo, /arena-combat-sequence-review-1v1\.png/);
  assert.match(workflow, /blood-and-laurel-native-1v1-arena-review/);
  assert.match(workflow, /art\/generated\/arena-combat-review-1v1\.png/);
  assert.match(workflow, /arena-combat-sequence-review-1v1\.png/);
});
