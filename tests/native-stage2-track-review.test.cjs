'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/stage2_atlases.json'), 'utf8'));
const capture = fs.readFileSync(path.join(root, 'tools/capture_stage2_track_review.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P252.md'), 'utf8');

const schools = ['murmillo', 'thraex'];
const tracks = ['guardia', 'correr', 'tajo', 'estocada', 'bloqueo', 'herido'];

test('P252 handoff records the approved scope and explicit next actions', () => {
  assert.match(handoff, /^# P252 — Stage 2 frame geometry and impact alignment/m);
  assert.match(handoff, /^## Next 1–3 actions/m);
  assert.match(handoff, /280 ms Tajo \/ 300 ms Estocada/);
  assert.match(handoff, /approximate hand-annotated/);
  assert.match(handoff, /target-GPU profiling/);
  assert.match(handoff, /No PR, merge, release or/);
});

test('Stage 2 review covers only the curated Murmillo and Thraex runtime tracks', () => {
  assert.deepEqual(Object.keys(manifest.schools).sort(), schools.slice().sort());
  assert.match(capture, /const SCHOOL_ORDER := \["murmillo", "thraex"\]/);
  assert.match(capture, /const TRACK_ORDER := \["guardia", "correr", "tajo", "estocada", "bloqueo", "herido"\]/);
  assert.match(capture, /const DISPLAY_SCALE := 2/);
});

for (const school of schools) {
  for (const track of tracks) {
    test('review selection ' + school + '/' + track + ' matches the manifest source and timing', () => {
      const entry = manifest.schools[school].tracks[track];
      assert.ok(entry, 'missing manifest track ' + school + '/' + track);
      assert.equal(entry.frames, entry.selected_source_indices_zero_based.length);
      assert.equal(entry.frames, entry.durations_ms.length);
      assert.equal(entry.total_ms, entry.durations_ms.reduce((sum, value) => sum + value, 0));
      assert.ok(entry.selected_source_indices_zero_based.every((value, index, values) => Number.isInteger(value) && value >= 0 && (index === 0 || value > values[index - 1])));
      assert.equal(entry.engine_target.playback, 'direct');
      assert.deepEqual(entry.engine_target.durations_ms, entry.durations_ms);
      assert.match(capture, /selected_source_indices_zero_based/);
      assert.match(capture, /elapsed_start_ms/);
      assert.match(capture, /elapsed_end_ms/);
      assert.ok(capture.includes('"frame_count": frames'));
      assert.ok(capture.includes('"frame_map": frame_metadata'));
      assert.ok(capture.includes('var selected_metadata: Array[int] = []'));
      assert.ok(capture.includes('selected_metadata.append(source_index)'));
      assert.ok(capture.includes('draw_texture_rect(texture_value as Texture2D'));
    });
  }
}

test('contact marker is drawn after the authored contact frame without changing combat logic', () => {
  for (const school of schools) {
    for (const track of ['tajo', 'estocada']) {
      const entry = manifest.schools[school].tracks[track];
      const contactFrame = entry.contact_frame_zero_based;
      const expectedTime = entry.durations_ms.slice(0, contactFrame + 1).reduce((sum, value) => sum + value, 0);
      assert.equal(entry.contact_time_ms, expectedTime);
      assert.equal(entry.engine_target.contact_time_ms, expectedTime);
      assert.equal(entry.engine_target.contact_frame_zero_based, contactFrame);
    }
  }
  assert.match(capture, /card_after_contact_x/);
  assert.match(capture, /contact_boundary_after_frame/);
  assert.match(capture, /draw_line\(Vector2\(card_after_contact_x/);
  assert.doesNotMatch(capture, /_begin_stage2_attack|_advance_actor|apply_damage|CombatSimulator/);
});

test('P252 review overlays per-frame weapon geometry and cumulative root motion without editing source art', () => {
  assert.match(capture, /ANIMATION_DATA_PATH/);
  assert.match(capture, /weapon_base_by_frame_px/);
  assert.match(capture, /weapon_tip_by_frame_px/);
  assert.match(capture, /draw_line\(base_point, tip_point/);
  assert.match(capture, /draw_circle\(tip_point/);
  assert.match(capture, /root_offset_px/);
  assert.match(capture, /geometry_overlay/);
  assert.match(capture, /var has_weapon_geometry: bool = track in/);
  assert.doesNotMatch(capture, /apply_damage|CombatSimulator|_advance_actor/);
});

test('review uses native source strips and nearest-neighbour viewport rendering', () => {
  assert.match(capture, /Image\.load_from_file/);
  assert.match(capture, /get_region\(Rect2i/);
  assert.match(capture, /ImageTexture\.create_from_image/);
  assert.match(capture, /TEXTURE_FILTER_NEAREST/);
  assert.match(capture, /RenderingServer\.frame_post_draw/);
  assert.match(capture, /save_png/);
  assert.match(capture, /source_image\.convert\(Image\.FORMAT_RGBA8\)/);
});

test('Godot Native CI creates and uploads both school review sheets plus metadata', () => {
  assert.match(workflow, /capture_stage2_track_review\.gd/);
  assert.match(workflow, /stage2-track-review-murmillo\.png/);
  assert.match(workflow, /stage2-track-review-thraex\.png/);
  assert.match(workflow, /stage2-track-review\.json/);
  assert.match(workflow, /blood-and-laurel-stage2-track-review/);
});
