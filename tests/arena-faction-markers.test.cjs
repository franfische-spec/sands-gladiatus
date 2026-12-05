'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('Grand Crucible faction markers remain stable and distinguish data-defined rival houses', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'arena_stage.gd'), 'utf8');
  assert.match(source, /func _faction_marker_color\(actor: Dictionary, is_enemy: bool\) -> Color:/);
  for (const faction of ['ludus', 'ashen_gate', 'iron_ring', 'bronze_gull', 'royal_lion']) {
    assert.ok(source.includes(`"${faction}":`), `known faction ${faction} should retain its authored color`);
  }
  assert.match(source, /var faction_hash := abs\(faction_id\.hash\(\)\)/);
  assert.match(source, /Color\.from_hsv\(hue, 0\.48, 0\.86\)/);
  assert.match(source, /if faction_id\.is_empty\(\):[\s\S]*?return Color\("#a35a50"\) if is_enemy else Color\("#c4a16b"\)/);
});
