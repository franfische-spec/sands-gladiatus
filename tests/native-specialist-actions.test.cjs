'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const simulator = fs.readFileSync('scripts/combat_simulator.gd', 'utf8').replace(/\r\n/g, '\n');
const database = fs.readFileSync('scripts/game_database.gd', 'utf8').replace(/\r\n/g, '\n');
const nativeTest = fs.readFileSync('tests/native_specialist_actions_native_test.gd', 'utf8').replace(/\r\n/g, '\n');
const audit = fs.readFileSync('tools/run_native_specialist_action_audit.gd', 'utf8').replace(/\r\n/g, '\n');
const p255Audit = fs.readFileSync('tools/run_native_beast_matchup_audit.gd', 'utf8').replace(/\r\n/g, '\n');
const nativeWorkflow = fs.readFileSync('.github/workflows/godot-native.yml', 'utf8').replace(/\r\n/g, '\n');

function functionBlock(source, signature) {
  const start = source.indexOf(signature);
  assert.notEqual(start, -1, `missing ${signature}`);
  const next = source.indexOf('\nfunc ', start + signature.length);
  return source.slice(start, next === -1 ? source.length : next);
}

test('the native specialist actor receives immutable school identity fields', () => {
  const makeFighter = functionBlock(database, 'func make_fighter(');
  assert.match(makeFighter, /"schoolPassive": str\(school\.get\("passive"/);
  assert.match(makeFighter, /"feintBonus": maxi\(0, int\(school\.get\("feintBonus"/);
  assert.match(makeFighter, /"strength": int\(stats\.get\("strength"/);
  assert.match(makeFighter, /"technique": int\(stats\.get\("technique"/);
  assert.match(makeFighter, /"maxHp": max_hp/);
});

test('Retiarius/Laquearius manual and autonomous actions stay school-scoped', () => {
  assert.match(simulator, /func _is_specialist_action_actor\(actor: Dictionary\)/);
  assert.match(simulator, /in \["retiarius", "laquearius"\]/);
  const orders = functionBlock(simulator, 'func set_actor_order(');
  assert.match(orders, /"signature", "feint", "technique"/);
  assert.match(orders, /order == "feint" and \(not specialist_actor or found_side != "players"\)/);
  assert.match(orders, /order in \["signature", "technique"\] and specialist_actor/);
  const selector = functionBlock(simulator, 'func _choose_specialist_action(');
  assert.match(selector, /if order == "feint":\s*\n\s*return "feint"/);
  assert.match(selector, /if order in \["technique", "signature"\]/);
  assert.match(selector, /target_health <= 0\.55/);
  assert.match(selector, /feint_value >= strike_value \+ 1\.0 - feint_preference/);
  assert.match(selector, /float\(actor\.get\("feintBonus", 0\)\) > 0\.0/);
});

test('feint and signatures use the existing native hit, stamina and weapon pipeline', () => {
  const attack = functionBlock(simulator, 'func _perform_attack(');
  assert.match(attack, /var specialist_feint := _is_specialist_action_actor\(attacker\) and attack_action == "feint"/);
  assert.match(attack, /var specialist_technique := _is_specialist_action_actor\(attacker\) and attack_action == "technique"/);
  assert.match(attack, /attacker\["signatureTechniqueUsed"\] = true/);
  assert.match(attack, /base_damage := 2\.0 \+ strength \* 0\.72 \+ technique \* 0\.22 \+ float\(active_weapon_damage\)/);
  assert.match(attack, /base_damage \*= float\(profile\.get\("damageScale", 1\.0\)\)/);
  assert.match(attack, /attacker\["cooldown"\] = maxf\(0\.30, attack_speed \/ maxf\(0\.68, fatigue\)/);
  assert.match(attack, /stamina_cost := float\(profile\.get\("staminaCost"/);
  assert.match(attack, /specialist_weaken = \(3 if class_id == "retiarius" else 4\) \+ specialist_mastery/);
  assert.match(attack, /specialist_feint and class_id == "laquearius"/);
  assert.match(attack, /"attackAction": resolved_action/);
  assert.match(attack, /impact_details\["weakenApplied"\] = specialist_weaken/);
});

test('weakening is one-shot for human actors and passes through BeastCombatRules unchanged', () => {
  const attack = functionBlock(simulator, 'func _perform_attack(');
  const beast = functionBlock(simulator, 'func _resolve_beast_attack(');
  assert.match(attack, /strength_penalty := maxi\(0, int\(attacker\.get\("enemyWeakening", 0\)\)\)/);
  assert.match(attack, /strength = maxf\(1\.0, strength - float\(strength_penalty\)\)/);
  assert.match(attack, /attacker\["enemyWeakening"\] = 0/);
  assert.match(beast, /attacking_beast = beast\.duplicate\(true\)/);
  assert.match(beast, /BEAST_RULES_SCRIPT\.resolve_beast_attack\(\s*attacking_beast/);
  assert.match(beast, /beast\["enemyWeakening"\] = 0/);
  assert.match(beast, /"strengthPenalty": strength_penalty/);
  assert.match(nativeTest, /_check_beast_weakening_route/);
  assert.match(nativeTest, /beast\.get\("strength", 0\)\) != original_strength/);
});

test('P257 audit preserves the paired P255 matrix and baseline as a separate report', () => {
  assert.match(p255Audit, /const SEED_START := 255000/);
  assert.match(p255Audit, /const SAMPLES_PER_CELL := 100/);
  assert.match(audit, /const SEED_START := 255000/);
  assert.match(audit, /const SAMPLES_PER_CELL := 100/);
  assert.match(audit, /native-specialist-action-single-beast-school-weather/);
  assert.match(audit, /"sourceCommit": "ef59c55223e549aa2005d86f935a5428b72f5cde"/);
  assert.match(audit, /"retiarius": \{"wins": 1594, "matches": 2100/);
  assert.match(audit, /"laquearius": \{"wins": 1755, "matches": 2100/);
  assert.match(audit, /specialist-action-audit/);
  assert.match(audit, /P257 paired rerun/);
});

test('the focused native specialist test and paired audit are wired into Godot Native CI', () => {
  assert.match(nativeWorkflow, /chatgpt\/p257-native-specialist-action-port/);
  assert.match(nativeWorkflow, /tests\/native_specialist_actions_native_test\.gd/);
  assert.match(nativeWorkflow, /tools\/run_native_specialist_action_audit\.gd/);
  assert.match(nativeWorkflow, /Upload native P257 specialist-action paired audit/);
});
