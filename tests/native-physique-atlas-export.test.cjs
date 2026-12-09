'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const exporter = fs.readFileSync(path.join(root, 'tools/export_gladiator_atlas.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');

test('art review exports all four body profiles for all sixteen schools and all twenty-four frames', () => {
  assert.match(exporter, /const PHYSIQUE_PROFILES := \["lean", "athletic", "stocky", "heavy"\]/);
  assert.match(exporter, /var atlas_height := CELL_HEIGHT \* schools\.size\(\) \* PHYSIQUE_PROFILES\.size\(\)/);
  assert.match(exporter, /"physique": physique_id/);
  assert.match(exporter, /var row := school_index \* PHYSIQUE_PROFILES\.size\(\) \+ physique_index/);
  assert.match(exporter, /for frame_index in range\(pose_frames\.size\(\)\)/);
  assert.match(exporter, /PHYSIQUE REVIEW: %d×%d px/);
  assert.match(exporter, /schools\.size\(\) \* PHYSIQUE_PROFILES\.size\(\) \* pose_frames\.size\(\)/);
});

test('both production and physique review atlases are validated and uploaded by CI', () => {
  assert.match(exporter, /gladiator-atlas-32x40\.png/);
  assert.match(exporter, /gladiator-physique-review-atlas-32x40\.png/);
  assert.match(exporter, /gladiator-locomotion-review-atlas-32x40\.png/);
  assert.match(exporter, /gladiator-silhouette-review-atlas-32x40\.png/);
  assert.match(exporter, /gladiator-impact-review-atlas-32x40\.png/);
  assert.match(exporter, /renderer\.render_silhouette\(fighter, 0\)/);
  assert.match(exporter, /renderer\.render_silhouette\(fighter, 12\)/);
  assert.ok(exporter.includes('_export_locomotion_review_atlas(renderer, schools, locomotion_frames, retreat_frames)'));
  assert.ok(exporter.includes('var locomotion_frames: Array = database.sprites.get("templates", {}).get("locomotionFrames", [])'));
  assert.ok(exporter.includes('var retreat_frames: Array = database.sprites.get("templates", {}).get("retreatFrames", [])'));
  assert.ok(exporter.includes('var atlas_width := CELL_WIDTH * movement_frames.size()'));
  assert.match(workflow, /allegro_sprite_lab --check art\/generated\/gladiator-atlas-32x40\.png 32 40/);
  assert.match(workflow, /allegro_sprite_lab --check art\/generated\/gladiator-physique-review-atlas-32x40\.png 32 40/);
  assert.match(workflow, /allegro_sprite_lab --check art\/generated\/gladiator-locomotion-review-atlas-32x40\.png 32 40/);
  assert.match(workflow, /allegro_sprite_lab --check art\/generated\/gladiator-silhouette-review-atlas-32x40\.png 32 40/);
  assert.match(workflow, /allegro_sprite_lab --check art\/generated\/gladiator-impact-review-atlas-32x40\.png 32 40/);
  assert.match(workflow, /art\/generated\/gladiator-atlas-32x40\.png[\s\S]*?art\/generated\/gladiator-physique-review-atlas-32x40\.png[\s\S]*?art\/generated\/gladiator-locomotion-review-atlas-32x40\.png[\s\S]*?art\/generated\/gladiator-impact-review-atlas-32x40\.png/);
});



test('native atlas exporter releases its database on success and every validation failure', () => {
  assert.match(exporter, /func _finish_export\\(database: Node, exit_code: int\\) -> void:/);
  assert.match(exporter, /database\\.queue_free\\(\\)\\s+await process_frame\\s+quit\\(exit_code\\)/);
  assert.match(exporter, /await _finish_export\\(database, 1\\)/);
  assert.match(exporter, /await _finish_export\\(database, 0\\)/);
  assert.equal((exporter.match(/^\\s*quit\\(/gm) || []).length, 1);
});


test('movement review atlas covers eight authored advance and retreat poses per school', () => {
  assert.match(exporter, /locomotion_frames\.size\(\) != 8 or retreat_frames\.size\(\) != 8/);
  assert.match(exporter, /locomotion_frames\.size\(\), retreat_frames\.size\(\)/);
});


test('impact review atlas exports six authored damage and knockdown poses for every school', () => {
  assert.match(exporter, /impact_frames\.size\(\) != 6/);
  assert.match(exporter, /_export_impact_review_atlas\(renderer, schools, impact_frames\)/);
});
