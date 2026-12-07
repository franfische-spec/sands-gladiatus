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
  assert.match(source, /var faction_hash: int = absi\(faction_id\.hash\(\)\)/);
  assert.match(source, /Color\.from_hsv\(hue, 0\.48, 0\.86\)/);
  assert.match(source, /if faction_id\.is_empty\(\):[\s\S]*?return Color\("#a35a50"\) if is_enemy else Color\("#c4a16b"\)/);
});


test('arena fighters use compact grounded shadows instead of tactical selection rings', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'arena_stage.gd'), 'utf8');
  const shadow = source.slice(source.indexOf('func _draw_contact_shadows()'), source.indexOf('func _faction_marker_color'));
  assert.match(shadow, /_draw_ground_shadow\(ground, actor_scale, marker_color\)/);
  assert.match(source, /func _draw_ground_shadow\(ground: Vector2, actor_scale: float, marker_color: Color = Color\.TRANSPARENT\)/);
  assert.match(source, /draw_set_transform\(ground, 0\.0, Vector2\(1\.0, 0\.42\)\)/);
  assert.match(source, /var shadow_radius := 22\.0 \* actor_scale \/ 4\.0/);
  assert.match(source, /var marker_width := 6\.0 \* marker_scale/);
  assert.doesNotMatch(shadow, /draw_arc\(/);
});
