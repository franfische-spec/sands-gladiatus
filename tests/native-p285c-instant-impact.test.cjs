'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const normalize = value => value.replace(/\r\n/g, '\n');
const stage = normalize(fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8'));
const renderer = normalize(fs.readFileSync(path.join(root, 'scripts', 'pixel_template_renderer.gd'), 'utf8'));
const capture = normalize(fs.readFileSync(path.join(root, 'tools', 'capture_team_combat_review.gd'), 'utf8'));

test('every connecting hit bleeds and kicks the camera in the arena', () => {
  assert.match(stage, /P285c blood jet: every hit\/stagger\/fall bleeds directionally/);
  assert.match(stage, /var blood_count := 12 if critical else \(8 if damage_ratio >= 0\.25 else 5\)/);
  assert.match(stage, /_camera_shake = maxf\(_camera_shake, 2\.2 \* impact_scale\)/);
  // No heavy-only gate remains on the blood jet.
  assert.doesNotMatch(stage, /blood jet: extra directional burst on heavy\/critical hits only/);
});

test('hit and fall aftermath leaves larger pools with satellite splatters', () => {
  assert.match(stage, /_record_blood_stain\(ground, 34\.0, 0\.70\)/);
  assert.match(stage, /_record_blood_stain\(ground \+ Vector2\(-18\.0, 2\.0\), 12\.0, 0\.42\)/);
  assert.match(stage, /_record_blood_stain\(stain_position, 20\.0 if critical else 13\.0, 0\.66 if critical else 0\.52\)/);
  assert.match(stage, /P285c satellite splatters around every connecting hit/);
  assert.match(stage, /_record_blood_stain\(stain_position \+ Vector2\(-12\.0, 3\.0\), 6\.0, 0\.34\)/);
});

test('wounded fighters keep a persistent fitted wound stain with severe drips', () => {
  assert.match(renderer, /P285c persistent wound stain/);
  assert.match(renderer, /if wounded and impact_index < 0:/);
  assert.match(renderer, /var wound_offsets: Array\[Vector2i\] = \[Vector2i\.ZERO,/);
  assert.match(renderer, /data\.get_pixel\(wound_point\.x, wound_point\.y\)\.a > 0\.0/);
  assert.match(renderer, /var wound_severe := float\(int\(fighter\.get\("hp", wound_max_hp\)\)\) \/ float\(wound_max_hp\) < 0\.5/);
  assert.match(renderer, /palette\["R"\] if wound_i % 3 == 0 else palette\["r"\]/);
});

test('1v1 stagger capture accepts the Stage 2 guardia recovery contract', () => {
  assert.match(capture, /var uses_stage2_defender := target_view\.has_stage2_art\(/);
  assert.match(capture, /recovered_phase_ok = sampled_phases\[4\] == "guard" and sampled_phases\[5\] == "guard"/);
  assert.match(capture, /str\(target_view\.stage2_visual_track\) != "guardia"/);
  // Legacy pose-ID contract stays in place for non-Stage 2 defenders.
  assert.match(capture, /sampled_pose_ids\[2\] not in \[43, 44\]/);
});
