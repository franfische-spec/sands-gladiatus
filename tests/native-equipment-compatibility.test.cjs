'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const campaignStore = fs.readFileSync(path.join(root, 'scripts/campaign_store.gd'), 'utf8');
const equipmentRules = fs.readFileSync(path.join(root, 'scripts/combat_equipment_rules.gd'), 'utf8');
const p259Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P259.md'), 'utf8');
const p260Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P260.md'), 'utf8');
const proficiency = fs.readFileSync(path.join(root, 'scripts/combat_proficiency.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');
const equipmentNative = fs.readFileSync(path.join(root, 'tests/combat_equipment_native_test.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');
const gameWorkflow = fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8');

function block(source, declaration) {
  const start = source.indexOf(declaration);
  assert.ok(start >= 0, 'missing ' + declaration);
  const end = source.indexOf('\nfunc ', start + declaration.length);
  return source.slice(start, end < 0 ? source.length : end);
}

test('combat preparation sanitizes the copied loadout before applying any equipment attributes', () => {
  const prepare = block(main, 'func _prepare_combat_fighter(');
  const sanitizeIndex = prepare.indexOf('normalize_fighter_loadout(fighter, equipment)');
  const fallbackIndex = prepare.indexOf('_default_weapon_for(str(fighter.get("classId", "murmillo")))');
  const fallbackAssignIndex = prepare.indexOf('gear["weapon"] = default_weapon_id');
  const masteryIndex = prepare.indexOf('skill_system.calculate_bonuses(fighter, database.catalog, mastered_schools)');
  const armourIndex = prepare.indexOf('for slot in ["head", "chest", "shoulders", "waist", "legs", "shield", "offhandWeapon"]');
  const primaryIndex = prepare.indexOf('apply_primary_weapon_modifiers(fighter, weapon)');
  assert.ok(sanitizeIndex >= 0 && sanitizeIndex < fallbackIndex, 'loadout validation must happen before primary fallback selection');
  assert.ok(fallbackIndex < fallbackAssignIndex && fallbackAssignIndex < masteryIndex, 'the school fallback must be assigned before mastery bonuses are calculated');
  assert.ok(sanitizeIndex < masteryIndex && masteryIndex < armourIndex, 'equipment mastery must derive from normalized gear');
  assert.ok(sanitizeIndex < primaryIndex, 'loadout validation must happen before primary weapon modifiers');
  assert.match(prepare, /_default_weapon_for\(str\(fighter\.get\("classId", "murmillo"\)\)\)/);
});

test('P259 handoff makes the loadout-before-mastery order explicit', () => {
  assert.match(p259Handoff, /^# P259 — Primary weapon mastery uses compatible equipment/m);
  assert.match(p259Handoff, /normalize_fighter_loadout before calculate_bonuses/);
  assert.match(p259Handoff, /weaponMasteryDamage/);
  assert.match(p259Handoff, /Ballistarius-only crossbow/);
  assert.match(p259Handoff, /legacy import ordering remains preserved/);
  assert.match(p259Handoff, /all supported loadout slots/);
});

test('incompatible primary weapons cannot leak school mastery into combat damage', () => {
  const prepare = block(main, 'func _prepare_combat_fighter(');
  const sanitizeIndex = prepare.indexOf('normalize_fighter_loadout(fighter, equipment)');
  const masteryIndex = prepare.indexOf('skill_system.calculate_bonuses(fighter, database.catalog, mastered_schools)');
  assert.ok(sanitizeIndex >= 0 && sanitizeIndex < masteryIndex);
  const mainWeapon = block(proficiency, 'func _main_weapon(');
  assert.match(mainWeapon, /classes_value: Variant = weapon.get\("classes", null\)/);
  assert.match(mainWeapon, /if not classes_value is Array:/);
  assert.match(mainWeapon, /allowed_classes: Array = classes_value/);
  assert.match(mainWeapon, /not allowed_classes.has\(str\(fighter.get\("classId", ""\)\)\)/);
  assert.match(equipmentNative, /Ballistarius-only crossbow changed Retiarius weapon mastery category/);
  assert.match(equipmentNative, /incompatible primary weapon leaked its crossbow proficiency damage/);
  assert.match(equipmentNative, /school-default Retiarius trident/);
});

test('native save loading and legacy imports normalize gear against the live catalogue', () => {
  assert.match(campaignStore, /var equipment_catalog: Dictionary = \{\}/);
  assert.match(campaignStore, /func configure_equipment_catalog\(catalog: Dictionary\)/);
  const initialize = block(campaignStore, 'func initialize(database: GameDatabase)');
  assert.match(initialize, /configure_equipment_catalog\(database\.catalog\.get\("equipment", \{\}\)\)/);
  const normalizer = block(campaignStore, 'func _normalize_native_state(source: Dictionary)');
  assert.match(normalizer, /normalize_fighter_loadout\(normalized_roster\[fighter_index\], equipment_catalog\)/);
  assert.match(campaignStore, /state = _normalize_native_state\(parser\.data\)/);
  const importer = block(campaignStore, 'func import_legacy_save(json_text: String)');
  assert.ok(importer.indexOf('campaign["roster"] = campaign["fighters"]') < importer.indexOf('_normalize_native_state(campaign)'));
  assert.match(importer, /var mapped := _normalize_native_state\(campaign\)/);
});

test('the loadout validator requires both the catalogue slot and school compatibility', () => {
  assert.match(equipmentRules, /static func normalize_fighter_loadout\(/);
  assert.match(equipmentRules, /str\(item\.get\("slot", ""\)\) != slot or not classes_value is Array/);
  assert.match(equipmentRules, /allowed_classes\.has\(class_id\)/);
  assert.match(equipmentRules, /slot == "offhandWeapon" and allowed_classes\.is_empty\(\)/);
  assert.match(equipmentRules, /gear\.erase\(slot\)/);
  assert.match(equipmentRules, /item_id == "__disarmed__"/);
});

test('native regressions cover incompatible legacy pieces and preserve valid equipment and metadata', () => {
  for (const itemId of ['"head": "trident"', '"chest": "lorica"', '"weapon": "crossbow"', '"offhandWeapon": "twinDagger"']) {
    assert.ok(equipmentNative.includes(itemId), 'missing invalid loadout fixture: ' + itemId);
  }
  for (const itemId of ['"head": "leatherCap"', '"chest": "lorica"', '"weapon": "crossbow"', '"offhandWeapon": "twinDagger"']) {
    assert.ok(native.includes(itemId), 'missing persisted legacy fixture: ' + itemId);
  }
  for (const itemId of ['"shoulders": "paddedMantle"', '"waist": "pteruges"', '"legs": "leatherGreaves"', '"shield": "wickerHunterShield"']) {
    assert.ok(equipmentNative.includes(itemId), 'missing compatible loadout fixture: ' + itemId);
  }
  assert.match(native, /Legacy import kept incompatible/);
  assert.match(native, /Legacy import discarded compatible/);
  assert.match(native, /Legacy importer discarded unknown fields/);
  assert.match(equipmentNative, /A compatible dual-wield school lost its primary or dual offhand weapon/);
  assert.ok(workflow.includes('tests/native-equipment-compatibility.test.cjs'));
  assert.ok(gameWorkflow.includes('chatgpt/p258-legacy-equipment-compatibility'));
  assert.ok(gameWorkflow.includes('chatgpt/p259-equipment-mastery-order'));
  assert.ok(workflow.includes('chatgpt/p260-offhand-proficiency-validation'));
  assert.ok(gameWorkflow.includes('chatgpt/p260-offhand-proficiency-validation'));
  assert.match(p260Handoff, /^# P260 — Validate offhand equipment before proficiency categories/m);
});
