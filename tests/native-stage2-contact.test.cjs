'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/stage2_animations.json'), 'utf8'));
const simulator = fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8');
const library = fs.readFileSync(path.join(root, 'scripts/combat_animation_library.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(root, 'scripts/pixel_fighter.gd'), 'utf8');
const arena = fs.readFileSync(path.join(root, 'scripts/arena_stage.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const captureScript = fs.readFileSync(path.join(root, 'tools/capture_stage2_contact_review.gd'), 'utf8');

test('Stage 2 preserves the source timing and the marked final wind-up contact frame', () => {
  for (const school of ['murmillo', 'thraex']) {
    const actions = data.schools[school].actions;
    assert.deepEqual(actions.tajo.durations_ms, [60, 70, 80, 35, 35, 60, 60, 70]);
    assert.deepEqual(actions.estocada.durations_ms, [60, 70, 90, 30, 50, 70, 60, 60]);
    assert.equal(actions.tajo.contact_frame_zero_based, 4);
    assert.equal(actions.tajo.contact_time_ms, 280);
    assert.equal(actions.estocada.contact_frame_zero_based, 4);
    assert.equal(actions.estocada.contact_time_ms, 300);
    assert.equal(actions.bloqueo.contact_time_ms, 40);
  }
});

test('root motion and contact geometry are explicit, mirrored and provenance-labelled', () => {
  assert.match(data.geometry_provenance, /hand-annotated/i);
  assert.match(data.root_motion_provenance, /approximate/i);
  for (const school of ['murmillo', 'thraex']) {
    for (const action of ['tajo', 'estocada']) {
      const entry = data.schools[school].actions[action];
      assert.equal(entry.root_dx_px.length, 8);
      assert.equal(entry.contact.weapon_base_px.length, 2);
      assert.equal(entry.contact.weapon_tip_px.length, 2);
      assert.deepEqual(entry.contact.target_hurtbox_px, [20, 16, 45, 60]);
      assert.ok(entry.contact.weapon_tip_px[0] > entry.contact.weapon_base_px[0]);
    }
  }
});

test('per-frame weapon geometry covers every attack frame and preserves P246 contact coordinates', () => {
  assert.match(data.weapon_frame_geometry_provenance, /approximate hand-annotated/i);
  for (const school of ['murmillo', 'thraex']) {
    for (const action of ['tajo', 'estocada']) {
      const entry = data.schools[school].actions[action];
      const count = entry.durations_ms.length;
      assert.equal(entry.weapon_base_by_frame_px.length, count);
      assert.equal(entry.weapon_tip_by_frame_px.length, count);
      assert.equal(entry.root_dx_px.length, count);
      for (const point of [...entry.weapon_base_by_frame_px, ...entry.weapon_tip_by_frame_px]) {
        assert.equal(point.length, 2);
        assert.ok(Number.isInteger(point[0]) && point[0] >= 0 && point[0] < 96);
        assert.ok(Number.isInteger(point[1]) && point[1] >= 0 && point[1] < 64);
      }
      const contactFrameIndex = entry.durations_ms.findIndex((_, index) =>
        entry.durations_ms.slice(0, index + 1).reduce((sum, duration) => sum + duration, 0) === entry.contact_time_ms
      ) + 1;
      assert.equal(contactFrameIndex, 5);
      assert.deepEqual(entry.weapon_base_by_frame_px[contactFrameIndex], entry.contact.weapon_base_px);
      assert.deepEqual(entry.weapon_tip_by_frame_px[contactFrameIndex], entry.contact.weapon_tip_px);
      assert.equal(entry.root_dx_px.at(-1), 0);
    }
  }
  assert.match(library, /static func frame_contact_geometry/);
  assert.match(simulator, /frame_contact_geometry\(school, action, contact_frame\)/);
});

test('P246 keeps its approved separate 64x64 and extended 96x64 pixel grid', () => {
  assert.deepEqual(data.grid.source_cell_px, [112, 96]);
  assert.deepEqual(data.grid.target_cell_px, [64, 64]);
  assert.deepEqual(data.grid.extended_attack_cell_px, [96, 64]);
  assert.deepEqual(data.grid.pivot_px, [32, 60]);
  assert.equal(data.grid.rescale, false);
  assert.equal(data.grid.arena_nearest_scale, 2);
});

test('only solo Murmillo and Thraex melee bouts use deferred Stage 2 contact', () => {
  assert.match(simulator, /func _should_use_stage2_contact/);
  assert.match(simulator, /not bool\(battle\.get\("teamBattle", false\)\)/);
  assert.match(simulator, /not bool\(battle\.get\("freeForAll", false\)\)/);
  assert.match(simulator, /not bool\(battle\.get\("beastEncounter", false\)\)/);
  assert.match(simulator, /\["murmillo", "thraex"\]/);
  assert.match(simulator, /_begin_stage2_attack\(actor, target, profile\)/);
});

test('damage and defense resolve at the exact pending contact boundary, not attack start', () => {
  assert.match(simulator, /func _next_stage2_contact_slice/);
  assert.match(simulator, /_next_stage2_contact_slice\(acting_order, remaining_dt\)/);
  assert.match(simulator, /_stage2_contact_geometry_valid\(actor, target, pending_action, gap\)/);
  assert.match(simulator, /_perform_attack\(actor, target, pending_profile, gap, true/);
  assert.match(simulator, /func _stage2_segment_intersects_rect/);
  assert.match(simulator, /_cancel_stage2_attack\(defender, false\)/);
});

test('Stage 2 visual playback follows simulator elapsed time in the solo arena', () => {
  assert.match(fighter, /const STAGE2_ANIMATION_SCRIPT = preload\("res:\/\/scripts\/combat_animation_library\.gd"\)/);
  assert.match(fighter, /func set_actor_visual_state\(actor: Dictionary\)/);
  assert.match(fighter, /func _set_stage2_attack_visual\(school: String, action: String, elapsed_ms: float\)/);
  assert.match(fighter, /STAGE2_ANIMATION_SCRIPT\.frame_index\(school, action, elapsed_ms\)/);
  assert.match(fighter, /if actor\.has\("stage2Facing"\):/);
  assert.match(fighter, /elif actor\.has\("facing"\):/);
  assert.match(fighter, /if stage2_external_clock or textures\.is_empty\(\) or animation_frames\.is_empty\(\)/);
  assert.match(arena, /player_sprite\.set_actor_visual_state\(player\)/);
  assert.match(arena, /enemy_sprite\.set_actor_visual_state\(enemy\)/);
  assert.match(arena, /fighter\.set_actor_visual_state\(fighter_data\)/);
});

test('the Stage 2 animation library resolves timing and frame-specific contact metadata', () => {
  assert.match(library, /FileAccess\.open\(DATA_PATH, FileAccess\.READ\)/);
  assert.match(library, /func frame_index/);
  assert.match(library, /func root_dx_px/);
  assert.match(library, /func contact_geometry/);
  assert.match(library, /func frame_contact_geometry/);
  assert.match(simulator, /frame_contact_geometry\(school, action, contact_frame\)/);
  assert.match(fighter, /func stage2_weapon_tip_global\(\)/);
  assert.match(fighter, /sprite\.to_global\(local_point\)/);
  assert.match(arena, /stage2_weapon_tip_global\(\)/);
  assert.match(workflow, /tests\/native-stage2-contact\.test\.cjs/);
});


test('the native CI captures the actual Stage 2 contact boundary for both schools and actions', () => {
  assert.match(workflow, /Capture deterministic Stage 2 Murmillo\/Thraex visual contact review/);
  assert.match(workflow, /tools\/capture_stage2_contact_review\.gd/);
  for (const slug of ['murmillo-tajo', 'murmillo-estocada', 'thraex-tajo', 'thraex-estocada']) {
    for (const suffix of ['before', 'contact', 'followthrough', 'sequence']) {
      assert.ok(workflow.includes(`stage2-contact-${slug}-${suffix}.png`));
    }
  }
  assert.match(captureScript, /_advance_stage2_attack_animation\(attacker, before_ms \/ 1000\.0\)/);
  assert.match(captureScript, /simulator\._advance_actor\(attacker, defender, CONTACT_STEP_SECONDS\)/);
  assert.match(captureScript, /expected_before_frame/);
  assert.match(captureScript, /expected_contact_frame/);
  assert.match(captureScript, /expected_followthrough_frame/);
  assert.match(captureScript, /stage2_visual_frame/);
  assert.match(captureScript, /followthrough_target_track/);
  assert.match(captureScript, /event_time_ms/);
});
