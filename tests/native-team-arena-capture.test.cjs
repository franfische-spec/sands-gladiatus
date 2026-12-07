'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const capture = fs.readFileSync(path.join(root, 'tools', 'capture_team_combat_review.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');

test('native 3v3 arena capture uses the real deterministic combat and renderer paths', () => {
  assert.match(capture, /const COMBAT_SEED := 20261205/);
  assert.match(capture, /start_team_bout\(players, enemies, COMBAT_SEED, "triple_melee"\)/);
  assert.match(capture, /arena\.setup_team_fighters\(simulator\.battle\.get\("players", \[\]\), simulator\.battle\.get\("enemies", \[\]\), database\.sprites\)/);
  assert.match(capture, /simulator\.step\(1\.0 \/ 60\.0\)/);
  assert.match(capture, /RenderingServer\.frame_post_draw/);
  assert.match(capture, /arena-combat-review-3v3\.png/);
  assert.match(capture, /start_team_bout\(five_players, five_enemies, COMBAT_SEED \+ 5, "grand_melee"\)/);
  assert.match(capture, /arena-combat-review-5v5\.png/);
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
  assert.match(workflow, /blood-and-laurel-native-5v5-arena-review/);
  assert.match(workflow, /art\/generated\/arena-combat-review-5v5\.png/);
});
