'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8');
const arena = fs.readFileSync(path.join(root, 'scripts', 'arena_stage.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8');
const combat = fs.readFileSync(path.join(root, 'scripts', 'combat_simulator.gd'), 'utf8');

test('combat events apply directional emphasis to the actual solo or team fighter', () => {
  assert.match(arena, /func _event_actor_sprite\(battle: Dictionary, actor_id: String, team_mode: bool\)/);
  assert.match(arena, /impact_direction = target_sprite\.position - source_sprite\.position/);
  assert.match(arena, /target_sprite\.set_impact_emphasis\(kind, impact_damage, impact_max_hp, impact_critical, impact_direction\)/);
  assert.ok(arena.includes('func _spawn_impact_at(kind: String, center: Vector2, damage: float = 0.0, max_hp: float = 0.0, critical: bool = false, direction: Vector2 = Vector2.ZERO) -> void:'));
  assert.ok(arena.includes('var has_directional_heading := impact_heading.length_squared() > 0.001 and kind in ["hit", "stagger", "fall"]'));
  assert.ok(arena.includes('angle = impact_heading.angle() + spread_position * 1.9'));
  assert.ok(arena.includes('count = mini(16, count + int(round((impact_scale - 1.0) * 10.0)) + (2 if critical else 0))'));
  assert.ok(arena.includes('"impactScale": impact_scale'));
  assert.ok(arena.includes('"critical": critical'));
  assert.ok(arena.includes('if bool(effect.get("critical", false)):'));
  assert.ok(arena.includes('const MAX_ARENA_EFFECT_PARTICLES := 240'));
  assert.ok(arena.includes('if _effects.size() >= MAX_ARENA_EFFECT_PARTICLES:'));
  assert.ok(arena.includes('_effects.pop_front()'));
  assert.match(arena, /source_sprite\.set_impact_emphasis\("parry"\)/);
  assert.match(arena, /target_sprite\.set_impact_emphasis\("stagger", 0\.0, 0\.0, false, impact_direction\)/);
  assert.match(arena, /func _solo_actor_impact_position\(fighter: PixelFighter, kind: String\)/);
  assert.match(arena, /_spawn_impact_at\(kind, solo_position/);
  assert.match(arena, /_spawn_impact_at\(kind, impact_position, impact_damage, impact_max_hp, impact_critical, impact_direction\)/);
  assert.match(arena, /solo_position = \(defender_contact \+ attacker_contact\) \* 0\.5/);
});

test('hit, stagger and parry reactions scale the existing whole-pixel recoil', () => {
  assert.ok(fighter.includes('func set_impact_emphasis(kind: String, damage: float = 0.0, max_hp: float = 0.0, critical: bool = false, direction: Vector2 = Vector2.ZERO) -> void:'));
  assert.match(fighter, /"hit":\s*\n\s*impact_emphasis = 1\.18 \* severity_scale/);
  assert.match(fighter, /"stagger":\s*\n\s*impact_emphasis = 1\.32 \* severity_scale/);
  assert.match(fighter, /"parry":\s*\n\s*impact_emphasis = 1\.12/);
  assert.match(fighter, /return target \* impact_emphasis/);
  assert.ok(fighter.includes('severity_scale = clampf(1.0 + damage_ratio * 0.8, 1.0, 1.25)'));
  assert.ok(fighter.includes('if critical:'));
  assert.ok(combat.includes('"damage": damage'));
  assert.ok(combat.includes('"maxHp": int(defender.get("maxHp", current_hp))'));
  assert.ok(combat.includes('"critical": critical'));
  assert.ok(combat.includes('func _emit(kind: String, message: String, source_id: String = "", target_id: String = "", details: Dictionary = {}) -> void:'));
  assert.ok(combat.includes('for key in details:\n\t\tevent[key] = details[key]'));
  assert.ok(combat.includes(')), impact_details)'));
  assert.match(native, /Higher-damage hits did not produce stronger pixel recoil/);
  assert.match(native, /Critical hits did not receive a stronger recoil response/);
  assert.match(native, /Native hit recoil did not follow the actual incoming impact direction/);
  assert.ok(fighter.includes('impact_direction = direction.normalized() if direction.length_squared() > 0.001 else Vector2.ZERO'));
  assert.ok(fighter.includes('target = impact_direction * target.length()'));
  assert.match(native, /Combat hit events did not retain damage/);
  assert.match(native, /Heavier damage did not expand the impact particle burst/);
  assert.match(native, /Critical impact did not create a more emphatic particle burst/);
  assert.match(native, /Native hit emphasis did not increase the recoil displacement/);
  assert.match(native, /Native stagger emphasis did not exceed ordinary hit recoil/);
});
