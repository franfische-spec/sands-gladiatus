'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');
const arena = fs.readFileSync(path.join(root, 'scripts/arena_stage.gd'), 'utf8').replace(/\r\n/g, '\n');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8').replace(/\r\n/g, '\n');

function floorBlock() {
  const start = renderer.indexOf('const PHYSIQUE_SILHOUETTE_FLOORS := {');
  assert.ok(start >= 0, 'missing PHYSIQUE_SILHOUETTE_FLOORS');
  const block = renderer.slice(start, renderer.indexOf('\n}', start));
  const result = {};
  for (const line of block.split('\n')) {
    const match = line.match(/^\s*"([a-z_]+)": \{([^}]*)\}/);
    if (!match) continue;
    const entry = {};
    for (const pair of match[2].matchAll(/"([A-Za-z]+)": (-?\d+)/g)) entry[pair[1]] = Number(pair[2]);
    result[match[1]] = entry;
  }
  return result;
}

test('P280 slimmer floors and bases keep one-step-lower width floors', () => {
  assert.deepEqual(floorBlock(), {
    lean: { torsoWidth: 7, waistWidth: 6, armWidth: 3, shoulderSpan: 13, legWidth: 3 },
    athletic: { torsoWidth: 9, waistWidth: 7, armWidth: 4, shoulderSpan: 15, legWidth: 4 },
    stocky: { torsoWidth: 10, waistWidth: 8, armWidth: 5, shoulderSpan: 17, legWidth: 5 },
    heavy: { torsoWidth: 11, waistWidth: 9, armWidth: 6, shoulderSpan: 19, legWidth: 6 }
  });
  for (const token of [
    '"torsoWidth": 8, "waistWidth": 5, "armWidth": 3, "shoulderSpan": 13, "legWidth": 4',
    '"torsoWidth": 10, "waistWidth": 7, "armWidth": 4, "shoulderSpan": 16, "legWidth": 5',
    '"torsoWidth": 11, "waistWidth": 9, "armWidth": 5, "shoulderSpan": 18, "legWidth": 6',
    '"torsoWidth": 12, "waistWidth": 10, "armWidth": 6, "shoulderSpan": 20, "legWidth": 7',
    'var profile_torso_width := clampi(torso_width - 2, 5, 11)',
    'var profile_waist_width := clampi(waist_width - 2, 4, 10)',
    'var profile_leg_width := clampi(leg_width, 3, 7)',
    'return clampi(int(physique.get("shoulderSpan", 16)) - 7, 6, 13)'
  ]) {
    assert.ok(renderer.includes(token), `renderer is missing P280 slimming token: ${token}`);
  }
});

test('P280 head sits one pixel smaller with chin anchoring preserved', () => {
  assert.match(renderer, /# P280: crown row removed and face stamped one pixel lower/);
  assert.match(renderer, /_stamp\(image, face_rows, head_x, head_y \+ 1, palette\)/);
  assert.match(renderer, /_stamp_scaled_rows\(image, helmet_rows, head_x, body_y \+ 1, palette, 8, 0, 0, 0, 6\)/);
  assert.ok(!renderer.includes('"..KKKK..", ".KHHMMK."'), 'old crown row must be gone');
});

test('P280 arena fighters render one integer step smaller', () => {
  assert.match(arena, /const SOLO_DISPLAY_SCALE := 5\.0/);
  assert.match(arena, /_team_display_scale = 4\.0 if maxi\(players\.size\(\), enemies\.size\(\)\) <= 3 else 2\.0/);
  assert.match(arena, /var enlarged_team_view := _team_display_scale >= 4\.0/);
  for (const token of [
    'Native 1v1 duelists did not use the enlarged 5x integer hero scale.',
    'Native 3v3 arena did not apply the 4x hero scale for desktop readability.',
    'Native 5v5 arena did not reduce to the 2x integer scale for team readability.'
  ]) {
    assert.ok(native.includes(token), `native suite is missing P280 scale guard: ${token}`);
  }
});

test('P280 weapon-arm guard survives silhouette fitting', () => {
  assert.ok(
    renderer.indexOf('_draw_profile_weapon_arm_guard(data, palette, arm_guard_style, mapped_elbow, mapped_wrist, arm_segment_width)') > renderer.indexOf('data = _fit_silhouette(data, 32)'),
    'weapon-arm guard must be drawn after silhouette fitting with remapped elbow/wrist'
  );
  assert.match(renderer, /var mapped_elbow := Vector2i\(elbow\.x, fit_target_top \+/);
  assert.match(renderer, /var mapped_wrist := Vector2i\(wrist\.x, fit_target_top \+/);
});
