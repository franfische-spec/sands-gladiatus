'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const pixelFighter = fs.readFileSync(path.join(root, 'scripts/pixel_fighter.gd'), 'utf8');
const animationLibrary = fs.readFileSync(path.join(root, 'scripts/combat_animation_library.gd'), 'utf8');
const arenaStage = fs.readFileSync(path.join(root, 'scripts/arena_stage.gd'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/stage2_atlases.json'), 'utf8'));
const contactCapture = fs.readFileSync(path.join(root, 'tools/capture_stage2_contact_review.gd'), 'utf8');

test('PixelFighter loads all six Stage 2 atlas tracks for both supported schools', () => {
  for (const school of ['murmillo', 'thraex']) {
    for (const track of ['guardia', 'correr', 'tajo', 'estocada', 'bloqueo', 'herido']) {
      assert.ok(manifest.schools[school].tracks[track], `${school}/${track} manifest entry`);
    }
  }
  assert.match(pixelFighter, /atlas_track_profile\(school, track\)/);
  assert.match(pixelFighter, /atlas_frame_texture\(stage2_visual_school, stage2_visual_track, next_frame\)/);
  assert.match(pixelFighter, /CanvasItem\.TEXTURE_FILTER_NEAREST/);
  assert.match(pixelFighter, /_stage2_art_pixel\(\) \/ parent_scale_x/);
  assert.match(pixelFighter, /_stage2_art_pixel\(\) \/ parent_scale_y/);
});

test('actor phases select guard, locomotion, attack, block and injury sheets', () => {
  assert.match(pixelFighter, /_set_stage2_track_visual\(school, "guardia", -1\.0, true, "guard"\)/);
  assert.match(pixelFighter, /_set_stage2_track_visual\(school, "correr", -1\.0, true, phase\)/);
  assert.match(pixelFighter, /_set_stage2_track_visual\(school, action, float\(actor\.get\("stage2AttackElapsedMs", 0\.0\)\)/);
  assert.match(pixelFighter, /_set_stage2_track_visual\(school, "bloqueo", bloqueo_elapsed_ms, false, "parry"\)/);
  assert.match(pixelFighter, /_set_stage2_track_visual\(school, "herido", injury_elapsed_ms, false, phase\)/);
  assert.match(pixelFighter, /not BEAST_RULES_SCRIPT\.is_beast_actor\(actor\)/);
  assert.match(pixelFighter, /_set_stage2_attack_visual\(school, action/);
});

test('atlas playback is driven externally and preserves the authored pivot and scale', () => {
  assert.match(pixelFighter, /stage2_external_clock = true/);
  assert.match(pixelFighter, /stage2_visual_elapsed_ms \+ delta \* 1000\.0/);
  assert.match(pixelFighter, /cell_width \* 0\.5 - pivot_x/);
  assert.match(pixelFighter, /cell_height \* 0\.5 - pivot_y/);
  assert.match(pixelFighter, /sprite\.flip_h = facing_left/);
  assert.match(animationLibrary, /static func atlas_frame_index/);
  assert.match(animationLibrary, /windup_scale/);
  assert.match(animationLibrary, /followthrough_scale/);
  assert.match(animationLibrary, /AtlasTexture\.new\(\)/);
  assert.match(animationLibrary, /frame\.filter_clip = true/);
});

test('solo and team arena paths both continue to pass simulator actor state', () => {
  assert.match(arenaStage, /player_sprite\.set_actor_visual_state\(player\)/);
  assert.match(arenaStage, /enemy_sprite\.set_actor_visual_state\(enemy\)/);
  assert.match(arenaStage, /fighter\.set_actor_visual_state\(fighter_data\)/);
});

test('Stage 2 weapon-tip presentation follows the selected atlas frame and mirrors left-facing fighters', () => {
  assert.match(pixelFighter, /func stage2_weapon_tip_global\(\)/);
  assert.match(pixelFighter, /frame_contact_geometry\(stage2_visual_school, stage2_visual_track, stage2_visual_frame\)/);
  assert.match(pixelFighter, /if facing_left:/);
  assert.match(pixelFighter, /point_x = float\(cell\[0\]\) - point_x/);
  assert.match(pixelFighter, /sprite\.to_global\(local_point\)/);
  assert.match(arenaStage, /source_sprite\.stage2_visual_track in \["tajo", "estocada"\]/);
});

test('Stage 2 contact boundaries remain aligned with the P246 simulator', () => {
  for (const school of ['murmillo', 'thraex']) {
    assert.equal(manifest.schools[school].tracks.tajo.engine_target.contact_time_ms, 280);
    assert.equal(manifest.schools[school].tracks.estocada.engine_target.contact_time_ms, 300);
    assert.equal(manifest.schools[school].tracks.tajo.engine_target.contact_frame_zero_based, 4);
    assert.equal(manifest.schools[school].tracks.estocada.engine_target.contact_frame_zero_based, 4);
  }
  assert.match(animationLibrary, /source_elapsed \/= maxf\(0\.001, float\(target\.get\("windup_scale"/);
});

test('deterministic contact capture validates actual atlas frames before, at and after impact', () => {
  assert.match(contactCapture, /stage2_visual_track != action/);
  assert.match(contactCapture, /stage2_visual_frame/);
  assert.match(contactCapture, /atlas_frame_index\(school, action, before_ms\)/);
  assert.match(contactCapture, /atlas_frame_index\(school, action, float\(contact_ms\)\)/);
  assert.match(contactCapture, /followthrough_elapsed_ms/);
  assert.match(contactCapture, /followthrough_file/);
  assert.match(contactCapture, /followthrough_target_track != "herido"/);
  assert.match(contactCapture, /simulator\.battle\.is_empty\(\)/);
  assert.doesNotMatch(contactCapture, /start_result\.get\("ok"/);
  assert.match(contactCapture, /three-phase contact sequence/);
  assert.doesNotMatch(contactCapture, /animation_frames\.size\(\)/);
  assert.doesNotMatch(contactCapture, /frame_cursor/);
});

test('nullable contact markers fall back to total-track scaling without int(null) conversion', () => {
  assert.match(animationLibrary, /source_contact_value: Variant/);
  assert.match(animationLibrary, /engine_contact_value: Variant/);
  assert.match(animationLibrary, /source_contact_value != null else -1/);
  assert.match(animationLibrary, /engine_contact_value != null else -1/);
});

test('curated preview frame selections map into the already committed P249 runtime strips', () => {
  assert.equal(manifest.schema_version, 3);
  assert.equal(manifest.source.package, 'blood_laurel_stage2_preview.zip');
  assert.equal(manifest.source.sha256, 'f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98');
  assert.equal(manifest.source.parent_sha256, 'b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03');
  assert.deepEqual(manifest.source.pixel_match, {compared_frames:78, exact_rgba_matches:78, translation_px:[-16,-28]});
  assert.equal(manifest.derived.playback, 'direct');
  assert.equal(manifest.derived.runtime_assets, 'reuse_p249_full_strips_with_curated_frame_indices');
  const expected = {
    guardia: [0,2,4,6,8,10],
    correr: [0,2,4,6,8,10,12,14],
    tajo: [0,1,2,4,5,8,11,14],
    estocada: [0,1,2,4,5,8,11,14],
    bloqueo: [1,2,4,6],
    herido: [0,2,4,6,8],
  };
  for (const school of ['murmillo','thraex']) {
    for (const track of Object.keys(expected)) {
      const entry = manifest.schools[school].tracks[track];
      assert.equal(entry.path, `art/gladiators/stage2/${school}/${track}.png`);
      assert.deepEqual(entry.selected_source_indices_zero_based, expected[track]);
      assert.equal(entry.frames, expected[track].length);
      assert.equal(entry.engine_target.playback, 'direct');
      assert.equal(entry.engine_target.total_scale, 1.0);
      assert.deepEqual(entry.engine_target.durations_ms, entry.durations_ms);
      assert.equal(entry.engine_target.total_ms, entry.total_ms);
    }
  }
  assert.match(animationLibrary, /selected_source_indices: Array = profile.get\("selected_source_indices_zero_based"/);
  assert.match(animationLibrary, /source_frame_index \* cell_width/);
  assert.match(animationLibrary, /source_frame_index >= source_frame_count/);
  assert.doesNotMatch(animationLibrary, /atlas_row/);
});
