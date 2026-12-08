'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const simulator = fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');

function block(source, declaration) {
  const start = source.indexOf(declaration);
  assert.ok(start >= 0, 'missing ' + declaration);
  const end = source.indexOf('\nfunc ', start + declaration.length);
  return source.slice(start, end < 0 ? source.length : end);
}

test('Sagittarius and Ballistarius receive only their native ranged signature technique', () => {
  assert.match(simulator, /func _ranged_signature_id\(actor: Dictionary\) -> String/);
  const resolver = block(simulator, 'func _ranged_signature_id(');
  assert.match(resolver, /"sagittarius"/);
  assert.match(resolver, /"bow"/);
  assert.match(resolver, /"piercing_volley"/);
  assert.match(resolver, /"ballistarius"/);
  assert.match(resolver, /"crossbow"/);
  assert.match(resolver, /"crushing_bolt"/);
  assert.match(simulator, /actor\["rangedSignature"\] = _ranged_signature_id\(actor\)/);
});

test('each ranged signature is a once-per-bout action with distinct tactical effects', () => {
  assert.match(simulator, /func _ranged_signature_hit_bonus\(signature_id: String\) -> float/);
  assert.match(simulator, /func _ranged_signature_balance_bonus\(signature_id: String\) -> float/);
  assert.match(simulator, /attacker\["signatureShotUsed"\]/);
  assert.match(simulator, /"signatureTechnique"/);
  assert.match(simulator, /signature_balance_bonus/);
  assert.match(simulator, /signature_hit_bonus/);
  const attack = block(simulator, 'func _perform_attack(');
  assert.match(attack, /signature_shot/);
  assert.match(attack, /signatureShotUsed/);
  assert.match(attack, /manualOrder.*ranged/);
  assert.match(attack, /base_damage/);
  assert.match(attack, /balance_damage/);
  assert.match(attack, /ammo/);
});

test('signature orders require a native solo ranged school, live ammo and a loaded crossbow', () => {
  const orders = block(simulator, 'func set_actor_order(');
  assert.match(orders, /"signature"/);
  assert.match(orders, /solo-only-order/);
  assert.match(orders, /signature-not-ready/);
  assert.match(orders, /signatureShotUsed/);
  assert.match(orders, /loaded/);
  assert.match(orders, /ammo/);
});

test('Arena Command exposes and gates a signature shot against the selected fighter state', () => {
  assert.match(main, /\["SIGNATURE SHOT", "signature"\]/);
  const validation = block(main, 'func _update_arena_command_apply_state()');
  assert.match(validation, /order == "signature"/);
  assert.match(validation, /rangedSignature/);
  assert.match(validation, /signatureShotUsed/);
  assert.match(validation, /ammo/);
  assert.match(validation, /loaded/);
  const hud = block(main, 'func _arena_side_hud(');
  assert.match(hud, /rangedSignature/);
  assert.match(hud, /signatureShotUsed/);
});

test('native combat verifies both signatures, one-shot limits and preservation of the base weapon rules', () => {
  assert.match(native, /Sagittarius signature did not use Piercing Volley/);
  assert.match(native, /Ballistarius signature did not use Crushing Bolt/);
  assert.match(native, /Piercing Volley did not consume exactly one arrow/);
  assert.match(native, /Crushing Bolt did not consume one loaded bolt/);
  assert.match(native, /A ranged signature was reused in the same bout/);
  assert.match(native, /Signature shot changed the primary weapon damage/);
  assert.match(native, /Team combat accepted a solo-only ranged signature/);
  assert.match(workflow, /tests\/native-ranged-signatures\.test\.cjs/);
});

test('the ranged signature additions do not retune weapon damage or ammunition capacity', () => {
  const prepare = block(simulator, 'func _prepare_actor(');
  assert.match(prepare, /ranged_capacity := 4 if actor\["weaponType"\] == "crossbow" else 6 if actor\["weaponType"\] == "bow"/);
  assert.match(simulator, /var base_damage := 2\.0 \+ strength \* 0\.72 \+ technique \* 0\.22 \+ float\(active_weapon_damage\)/);
  assert.match(simulator, /var damage := maxi\(1, int\(round\(\(base_damage - effective_defense\) \* rng\.randf_range\(0\.84, 1\.18\)\)\)\)/);
});
