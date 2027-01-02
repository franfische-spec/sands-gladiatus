'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const yard = fs.readFileSync(path.join(root, 'scripts', 'ludus_yard.gd'), 'utf8');
const view = fs.readFileSync(path.join(root, 'scripts', 'fighter_sprite_view.gd'), 'utf8');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
const library = fs.readFileSync(path.join(root, 'scripts', 'combat_animation_library.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data', 'stage2_atlases.json'), 'utf8'));

test('training yard selects atlas tracks from data/stage2_atlases.json for all sixteen schools', () => {
  assert.equal(Object.keys(manifest.schools).length, 16);
  for (const school of Object.keys(manifest.schools)) {
    const tracks = manifest.schools[school].tracks;
    assert.ok(tracks.guardia, `${school} guardia track`);
    assert.ok(tracks.correr, `${school} correr track`);
    assert.ok(Object.keys(tracks).some(k => ['tajo', 'estocada', 'directo', 'disparo', 'gancho', 'barrido', 'golpe_de_arco'].includes(k)), `${school} attack track`);
  }
  assert.match(library, /const atlas_path := "res:\/\/data\/stage2_atlases\.json"/);
  assert.match(library, /static func atlas_max_cell_px\(school: String\) -> Vector2i:/);
  assert.match(yard, /const STAGE2_ANIMATION_SCRIPT = preload\("res:\/\/scripts\/combat_animation_library\.gd"\)/);
  assert.match(yard, /const YARD_ATTACK_TRACKS: Array\[String\]/);
  assert.match(yard, /func _yard_atlas_track\(school: String, pose: String\) -> String:/);
  assert.match(yard, /func _apply_yard_atlas_pose\(index: int, pose: String\) -> bool:/);
  assert.match(yard, /STAGE2_ANIMATION_SCRIPT\.atlas_track_profile\(school, candidate\)/);
  assert.match(yard, /view\.apply_atlas_track\(school, track, pose, track in \["guardia", "correr"\]\)/);
  assert.match(yard, /portrait\.configure\(fighter, sprite_data, STATIONS\[index\]\.y > 0\.0, false, _art_scale\(\), pose, true, true\)/);
  assert.match(view, /func apply_atlas_track\(school: String, track: String, pose: String, loop: bool = true\) -> bool:/);
  assert.match(view, /STAGE2_ANIMATION_SCRIPT\.atlas_max_cell_px\(school\)/);
  assert.match(fighter, /func set_atlas_track\(school: String, track: String, pose: String, loop: bool = true\) -> bool:/);
  assert.match(native, /Native Ludus yard did not load unclipped stage2 atlas views from data\/stage2_atlases\.json/);
});

test('expanded stage2 yard portrait resizes its SubViewport without clipping the authored cell', () => {
  assert.match(view, /stretch = not expanded_stage2_view/);
  assert.match(view, /var art_pixel_scale := maxi\(2, roundi\(float\(scale_value\) \* 0\.5\)\)/);
  assert.match(view, /var stage2_width := maxi\(48 \* scale_value, 8 \* scale_value \+ max_cell\.x \* art_pixel_scale\)/);
  assert.match(view, /custom_minimum_size = Vector2\(stage2_width, stage2_height\)/);
  assert.match(view, /viewport\.size = Vector2i\(stage2_width, stage2_height\)/);
  assert.match(view, /fighter_sprite\.position\.x = 8\.0 \* scale_value/);
});
