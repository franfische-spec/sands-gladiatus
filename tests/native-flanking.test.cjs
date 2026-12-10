'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const normalizeSourceText = value => value.replace(/\r\n/g, '\n');

const root = path.join(__dirname, '..');
const simulator = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts', 'combat_simulator.gd'), 'utf8'));
const native = normalizeSourceText(fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8'));

test('rear attacks create a bounded opening against forward-facing guards', () => {
  assert.match(simulator, /func _rear_attack_bonus\(attacker: Dictionary, defender: Dictionary\) -> float:/);
  assert.match(simulator, /return 0\.06 if attacker_side != defender_facing else 0\.0/);
  assert.match(simulator, /var rear_attack_bonus := _rear_attack_bonus\(attacker, defender\)/);
  assert.match(simulator, /pressure_bonus \* 0\.001 \+ rear_attack_bonus - weather_evasion/);
  assert.match(simulator, /if rear_attack_bonus > 0\.0:\n\s+parry_chance \*= 0\.65/);
  assert.match(simulator, /"rearAttack": rear_attack_bonus > 0\.0/);
  assert.match(native, /Native attack from behind did not receive the bounded 6% hit advantage/);
  assert.match(native, /Native rear-attack detection did not mirror for a left-facing defender/);
  assert.match(native, /Native front attack incorrectly received a rear-attack advantage/);
});
