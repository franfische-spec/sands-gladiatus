'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/\r\n/g, '\n');
const proficiency = read('scripts/combat_proficiency.gd');
const simulator = read('scripts/combat_simulator.gd');
const skill = read('scripts/skill_system.gd');
const store = read('scripts/campaign_store.gd');
const main = read('scripts/main.gd');
const workflow = read('.github/workflows/godot-native.yml');
const nativeTest = read('tests/combat_proficiency_native_test.gd');
const p260Handoff = read('docs/ARGOS_HANDOFF_P260.md');
const roadmap = read('ROADMAP.md');

function block(source, declaration) {
  const start = source.indexOf(declaration);
  assert.ok(start >= 0, 'missing ' + declaration);
  const end = source.indexOf('\nfunc ', start + declaration.length);
  return source.slice(start, end < 0 ? source.length : end);
}

test('eight proficiency tracks normalize to ten ranks and cap action awards', () => {
  for (const category of ['sword', 'spear', 'bow', 'crossbow', 'sling', 'dualWield', 'unarmed', 'disarm']) {
    assert.match(proficiency, new RegExp('"' + category + '"'));
  }
  assert.match(proficiency, /const MAX_PROFICIENCY := 100/);
  assert.match(proficiency, /const MAX_GAIN_PER_ACTION := 5/);
  assert.match(proficiency, /const RANK_SIZE := 10/);
  assert.match(proficiency, /func mastery_rank\(/);
  assert.match(proficiency, /func award\(/);
  assert.match(proficiency, /var requested := clampi\(amount, 0, MAX_GAIN_PER_ACTION\)/);
});

test('P285 is the unique current handoff and P271/P272/P273/P274/P275/P276/P277/P278/P279/P280/P281/P282 remain historical in the roadmap', () => {
  const pointer = '**Latest handoff supplement:** [docs/ARGOS_HANDOFF_P285.md](docs/ARGOS_HANDOFF_P285.md).';
  assert.equal(roadmap.split('**Latest handoff supplement:').length - 1, 1);
  assert.ok(roadmap.includes(pointer));
  assert.ok(roadmap.includes('**P271 historical handoff supplement:** [docs/ARGOS_HANDOFF_P271.md]'));
  assert.ok(roadmap.includes('**P272 historical handoff supplement:** [docs/ARGOS_HANDOFF_P272.md]'));
  assert.ok(roadmap.includes('**P273 historical handoff supplement:** [docs/ARGOS_HANDOFF_P273.md]'));
  assert.ok(roadmap.includes('**P274 historical handoff supplement:** [docs/ARGOS_HANDOFF_P274.md]'));
  assert.ok(roadmap.includes('**P275 historical handoff supplement:** [docs/ARGOS_HANDOFF_P275.md]'));
  assert.ok(roadmap.includes('**P276 historical handoff supplement:** [docs/ARGOS_HANDOFF_P276.md]'));
  assert.ok(roadmap.includes('**P277 historical handoff supplement:** [docs/ARGOS_HANDOFF_P277.md]'));
  assert.ok(roadmap.includes('**P278 historical handoff supplement:** [docs/ARGOS_HANDOFF_P278.md]'));
  assert.ok(roadmap.includes('**P279 historical handoff supplement:** [docs/ARGOS_HANDOFF_P279.md]'));
  assert.ok(roadmap.includes('**P280 historical handoff supplement:** [docs/ARGOS_HANDOFF_P280.md]'));
  assert.ok(roadmap.includes('**P281 historical handoff supplement:** [docs/ARGOS_HANDOFF_P281.md]'));
  assert.ok(roadmap.includes('**P282 historical handoff supplement:** [docs/ARGOS_HANDOFF_P282.md]'));
  assert.ok(roadmap.includes('**P270 historical handoff supplement:** [docs/ARGOS_HANDOFF_P270.md]'));
  assert.ok(roadmap.includes('**P269 historical handoff supplement:** [docs/ARGOS_HANDOFF_P269.md]'));
  assert.ok(roadmap.includes('**P264 historical handoff supplement:** [docs/ARGOS_HANDOFF_P264.md]'));
  assert.ok(roadmap.includes('**P259 historical handoff supplement:** [docs/ARGOS_HANDOFF_P259.md]'));
  assert.ok(roadmap.includes('**P260 historical handoff supplement:** [docs/ARGOS_HANDOFF_P260.md]'));
});

test('P260 records the validated offhand compatibility boundary', () => {
  assert.match(p260Handoff, /^# P260 — Validate offhand equipment before proficiency categories/m);
  assert.match(p260Handoff, /wrong-school offhand/);
  assert.match(p260Handoff, /empty list remains universal/);
  assert.match(p260Handoff, /No combat damage formula/);
  assert.match(p260Handoff, /normalize_fighter_loadout before calculate_bonuses/);
  assert.match(p260Handoff, /weaponMasteryDamage/);
  assert.match(p260Handoff, /legacy import ordering remains preserved/);
  assert.match(p260Handoff, /all supported loadout slots/);
});

test('offhand proficiency resolution requires a valid slot, weapon type and school', () => {
  const offhand = block(proficiency, 'func _offhand_weapon(');
  assert.match(offhand, /str\(offhand.get\("slot", ""\)\) != "offhandWeapon"/);
  assert.match(offhand, /not in \["dual", "sidearm"\]/);
  assert.match(offhand, /classes_value: Variant = offhand.get\("classes", null\)/);
  assert.match(offhand, /allowed_classes.has\(class_id\)/);
  assert.match(offhand, /not allowed_classes.is_empty\(\)/);
  const eligibility = block(proficiency, 'func is_dual_wield_eligible(');
  assert.match(eligibility, /var offhand := _offhand_weapon\(fighter, catalog\)/);
  assert.match(nativeTest, /wrong-school offhand sidearm incorrectly granted sword proficiency/);
  assert.match(nativeTest, /paired-blade offhand type was rejected/);
  assert.match(nativeTest, /primary-slot item stored in the offhand slot incorrectly granted sword proficiency/);
});

test('weapon category follows equipped weapon and eligible dual-wield loadout', () => {
  assert.match(proficiency, /func weapon_category\(/);
  assert.match(proficiency, /func is_dual_wield_eligible\(/);
  assert.match(proficiency, /const DUAL_WIELD_CLASSES: Array\[String\] = \["dimachaerus", "samurai"\]/);
  assert.match(proficiency, /func skill_mastery_category\(/);
  assert.match(proficiency, /func actor_category\(/);
});

test('only deliberate combat attacks award proficiency and persist on the actor', () => {
  assert.match(simulator, /func _prepare_actor\(/);
  assert.match(simulator, /actor\["proficiencies"\] = proficiency_system\.normalize/);
  assert.match(simulator, /proficiency_system\.award_actor_action\(attacker, 1\)/);
  assert.match(simulator, /A deliberate attack attempt earns use-based proficiency/);
  assert.match(store, /saved_fighter\["proficiencies"\] = proficiency_system\.normalize\(combat_actor\.get\("proficiencies"/);
  assert.match(store, /fighter_value\["proficiencies"\] = proficiency_system\.normalize/);
});

test('weapon mastery scales native and borrowed passives with legacy floor rounding', () => {
  assert.match(skill, /var mastery_scale := 1\.0 \+ float\(mastery_rank\) \* 0\.1/);
  assert.match(skill, /result\[key\] = int\(result\.get\(key, 0\)\) \+ int\(floor\(float\(bonus\[key\]\) \* mastery_scale\)\)/);
  assert.match(skill, /result\[key\] = int\(result\.get\(key, 0\)\) \+ int\(floor\(float\(borrowed_bonus\[key\]\) \* mastery_scale\)\)/);
  assert.match(skill, /result\["weaponMasteryDamage"\] = proficiency\.damage_mastery_bonus/);
  assert.match(simulator, /damage_bonus \+= float\(attack_bonuses\.get\("weaponMasteryDamage", 0\)\)/);
  const skillCalculation = main.indexOf('var bonuses: Dictionary = skill_system.calculate_bonuses');
  const doctoreApplication = main.indexOf('bonuses["techniqueDamage"] = int(bonuses.get("techniqueDamage", 0)) + int(doctore_effects.get("techniqueDamage", 0))');
  assert.ok(skillCalculation >= 0 && doctoreApplication > skillCalculation, 'Doctore Tactical Lessons must remain a separate, unscaled addition.');
});

test('the skill dossier exposes all eight tracks and native regressions run in CI', () => {
  assert.match(main, /func _build_weapon_mastery_panel\(/);
  assert.match(main, /WeaponMasteryGrid/);
  assert.match(main, /for category in COMBAT_PROFICIENCY_SCRIPT\.CATEGORIES/);
  assert.match(workflow, /native-combat-proficiency\.test\.cjs/);
  assert.match(workflow, /combat_proficiency_native_test\.gd/);
  assert.match(nativeTest, /COMBAT PROFICIENCY PASSED/);
});
