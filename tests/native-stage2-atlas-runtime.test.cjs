'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/stage2_atlases.json'), 'utf8'));
const atlasLibrary = fs.readFileSync(path.join(root, 'scripts/stage2_atlas_library.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(root, 'scripts/pixel_fighter.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_stage2_contact_review.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');

test('Stage 2 atlas manifest exposes six derived tracks per supported school', () => {
  assert.deepEqual(manifest.derived.standard_cell_px, [64, 64]);
  assert.deepEqual(manifest.derived.extended_cell_px, [96, 64]);
  assert.deepEqual(manifest.derived.pivot_px, [32, 60]);
  for (const school of ['murmillo', 'thraex']) {
    assert.deepEqual(Object.keys(manifest.schools[school].tracks).sort(),
      ['bloqueo', 'correr', 'estocada', 'guardia', 'herido', 'tajo'].sort());
    for (const [track, item] of Object.entries(manifest.schools[school].tracks)) {
      assert.deepEqual(item.pivot_px, [32, 60], `${school}/${track} pivot`);
      assert.equal(item.frames, item.durations_ms.length, `${school}/${track} frame count`);
      assert.ok(item.sha256.length === 64, `${school}/${track} PNG checksum`);
      assert.equal(item.engine_target.playback, 'piecewise_time_warp');
    }
  }
});

test('runtime library maps the exact 280, 300 and 40ms contact boundaries', () => {
  assert.match(atlasLibrary, /func frame_index\(school: String, track: String, elapsed_ms: float\)/);
  assert.match(atlasLibrary, /if elapsed < engine_contact/);
  assert.match(atlasLibrary, /source_follow_elapsed := \(elapsed - engine_contact\)/);
  assert.match(atlasLibrary, /ResourceLoader\.load\(path\) as Texture2D/);
  assert.match(atlasLibrary, /texture\.get_width\(\) != int\(cell\[0\]\) \* frame_count/);
  assert.match(fighter, /STAGE2_ATLAS_SCRIPT\.frame_index\(stage2_atlas_school, stage2_atlas_track, stage2_atlas_elapsed_ms\)/);
  for (const school of ['murmillo', 'thraex']) {
    for (const [track, before, contact] of [
      ['tajo', 280, 280], ['estocada', 300, 300], ['bloqueo', 40, 40]
    ]) {
      const profile = manifest.schools[school].tracks[track];
      assert.equal(profile.engine_target.contact_time_ms, contact, `${school}/${track} contact`);
      assert.equal(profile.engine_target.total_ms, before === 280 ? 470 : before === 300 ? 490 : 250);
    }
  }
});

test('PixelFighter routes the six Stage 2 tracks without changing other schools', () => {
  for (const entry of [
    /"idle", "guard", "recover":\s*\n\s*track = "guardia"/,
    /"approach", "retreat", "evade":\s*\n\s*track = "correr"/,
    /"parry":\s*\n\s*track = "bloqueo"/,
    /"hit", "stagger":\s*\n\s*track = "herido"/,
    /sprite\.region_enabled = true/,
    /sprite\.region_rect = Rect2/,
    /sprite\.flip_h = facing_left/,
    /sprite\.scale = Vector2\(2\.0 \/ display_scale, 2\.0 \/ display_scale\)/
  ]) assert.match(fighter, entry);
  assert.match(fighter, /if stage2_atlas_active:\s*\n\s*_update_stage2_atlas_texture\(\)/);
  assert.match(fighter, /if school in \["murmillo", "thraex"\]/);
});

test('legacy weapon trails and footfall dust are suppressed for Stage 2 atlas playback', () => {
  const drawBody = fighter.slice(fighter.indexOf('func _draw() -> void:'));
  assert.match(drawBody, /if stage2_atlas_active:\\s*\\n\\s*return/);
  assert.ok(drawBody.indexOf('if stage2_atlas_active:') < drawBody.indexOf('_footfall_dust_profile()'));
  assert.ok(drawBody.indexOf('if stage2_atlas_active:') < drawBody.indexOf('_weapon_trail_profile()'));
});

test('native contact capture checks the real 96x64 impact cell before and at contact', () => {
  assert.match(capture, /before_cursor != 6/);
  assert.match(capture, /after_cursor != 7/);
  assert.match(capture, /region_rect\.position\.x\) != 6 \* 96/);
  assert.match(capture, /region_rect\.position\.x\) != 7 \* 96/);
  assert.match(capture, /event_time_ms/);
  assert.match(workflow, /tests\/stage2_atlas_runtime_native_test\.gd/);
  assert.match(workflow, /tools\/capture_stage2_contact_review\.gd/);
  assert.match(workflow, /Upload Stage 2 visual contact review/);
});
