'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
const contactOverlay = fs.readFileSync(path.join(root, 'scripts', 'pixel_contact_overlay.gd'), 'utf8');
const arena = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8');

test('successful parries trigger brief defensive marks on the defending fighter only', () => {
  const eventStart = arena.indexOf('func _process_battle_events');
  const eventEnd = arena.indexOf('\nfunc _solo_actor_impact_position', eventStart);
  const eventHandler = arena.slice(eventStart, eventEnd);
  assert.ok(eventStart >= 0 && eventEnd > eventStart, 'battle event handler exists');
  assert.match(eventHandler, /if kind == "parry":[\s\S]*?source_sprite\.set_impact_emphasis\("parry"\)[\s\S]*?source_sprite\.set_defensive_contact\(\)/);
  assert.match(eventHandler, /if not _reduced_motion:[\s\S]*?source_sprite\.set_defensive_contact\(\)/);
  assert.match(eventHandler, /if kind == "parry":[\s\S]*?target_sprite\.set_impact_emphasis\("stagger"/);
  assert.doesNotMatch(eventHandler, /target_sprite\.set_defensive_contact\(\)/);
});

test('shield, Scissor and Retiarius defences resolve distinct pixel-contact geometry', () => {
  assert.match(fighter, /func _defensive_contact_profile\(\) -> Dictionary/);
  assert.match(fighter, /class_id == "scissor" and weapon_style\.contains\("scissor"\)[\s\S]*?"kind": "scissor_catch"/);
  assert.match(fighter, /class_id == "retiarius"[\s\S]*?Vector2\(trident_weapon\.get\("tip", Vector2i\(32, 16\)\)\) \+ Vector2\(1\.0, 2\.0\)[\s\S]*?"kind": "net_control"/);
  assert.match(fighter, /Vector2\(-3\.0, -2\.0\), Vector2\(3\.0, 2\.0\)/);
  assert.match(fighter, /Vector2\(-1\.0, -2\.0\), Vector2\(-1\.0, 2\.0\)/);
  assert.match(native, /Retiarius net-control lattice was not centered on the active trident contact tip/);
  assert.match(fighter, /"kind": "shield_check"/);
  assert.match(fighter, /"segments": \[/);
  assert.match(fighter, /"edgeColor": Color\("#244d4a"\)/);
  assert.match(fighter, /"lightColor": Color\("#9bc4b2"\)/);
  assert.match(fighter, /func _defensive_contact_anchor\(\) -> Vector2/);
  assert.match(fighter, /if facing_left:[\s\S]*?anchor\.x = 32\.0 - anchor\.x/);
  assert.match(native, /Shield-bearing schools did not resolve the compact rim-check contact signature/);
  assert.match(native, /Scissor parries did not resolve the dedicated opposed-blade catch marks/);
  assert.match(native, /Retiarius trident parries did not resolve the compact net-control lattice/);
  assert.match(native, /Shield contact glint did not mirror to the opposite-facing pixel anchor/);
});

test('defensive contact marks use hard pixel lines, brief decay and reduced-motion gating', () => {
  assert.match(fighter, /func set_defensive_contact\(\) -> void/);
  assert.match(fighter, /defensive_contact_time = float\(profile\.get\("duration", 0\.16\)\)/);
  assert.match(fighter, /const DEFENSIVE_CONTACT_OVERLAY_SCRIPT = preload\("res:\/\/scripts\/pixel_contact_overlay\.gd"\)/);
  assert.match(fighter, /_ensure_defensive_contact_overlay\(\)/);
  assert.match(fighter, /defensive_contact_overlay\.z_index = 1/);
  assert.match(fighter, /defensive_contact_overlay\.set_contact\(defensive_contact_profile, defensive_contact_time, facing_left\)/);
  assert.match(contactOverlay, /func _draw\(\) -> void/);
  assert.match(contactOverlay, /draw_line\(start_point, end_point, edge_color, 2\.0, false\)/);
  assert.match(contactOverlay, /draw_line\(start_point, end_point, light_color, 1\.0, false\)/);
  assert.match(native, /Defensive contact marks were not ordered above the fighter sprite/);
  assert.match(native, /Defensive contact front-layer child did not receive the active profile/);
  assert.match(fighter, /defensive_contact_time = maxf\(0\.0, defensive_contact_time - delta\)/);
  assert.match(fighter, /defensive_contact_profile\.clear\(\)/);
  assert.match(native, /Defensive contact overlays did not cleanly expire/);
  assert.match(arena, /if not _reduced_motion:[\s\S]*?source_sprite\.set_defensive_contact\(\)/);
});

test('deterministic review captures exercise actual CombatSimulator parries for all defensive signatures', () => {
  const capture = fs.readFileSync(path.join(root, 'tools', 'capture_team_combat_review.gd'), 'utf8');
  assert.match(capture, /func _capture_defensive_contact_review\(database: Node, output_directory: String\) -> bool/);
  assert.match(capture, /simulator\._perform_attack\(attacker, defender_actor, attack_profile, 50\.0\)/);
  assert.match(capture, /str\(event\.get\("kind", ""\)\) == "parry"/);
  for (const kind of ['shield_check', 'scissor_catch', 'net_control']) {
    assert.ok(capture.includes('"kind": "' + kind + '"'), 'missing deterministic scenario ' + kind);
  }
  assert.ok(capture.includes('output_directory.path_join("defensive-contact-review-%s.png" % scenario_kind)'));
  assert.ok(capture.includes('output_directory.path_join("defensive-contact-sequence-review-%s.png" % scenario_kind)'));
  assert.match(capture, /defender_view\.defensive_contact_profile\.get\("kind", ""\)/);
  assert.match(workflow, /art\/generated\/defensive-contact-review-shield_check\.png/);
  assert.match(workflow, /art\/generated\/defensive-contact-sequence-review-net_control\.png/);
});
