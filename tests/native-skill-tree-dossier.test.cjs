'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');
const capture = fs.readFileSync(path.join(root, 'tools/capture_ui_review.gd'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8');

test('skill tree places a fighter-specific Roman dossier above the specialization graph', () => {
  assert.ok(main.includes('list.add_child(_skill_fighter_dossier(fighter, school_id, matching_fighter))'));
  assert.ok(main.includes('func _skill_fighter_dossier(fighter: Dictionary, school_id: String, matching_fighter: bool)'));
  assert.ok(main.includes('SkillFighterDossier'));
  assert.ok(main.includes('portrait.configure(fighter, database.sprites, false, false, 3, "guard", false)'));
  assert.ok(main.includes('SkillPortrait_%s'));
  assert.ok(main.includes('SkillXP_%s'));
  assert.ok(main.includes('SkillVitality_%s'));
  assert.ok(main.indexOf('func _skill_fighter_dossier') < main.indexOf('func _skill_tree_link'));
});

test('dossier progress is read from the selected fighter and doctrine catalogue without changing saves', () => {
  assert.ok(main.includes('fighter.get("xp", 0)'));
  assert.ok(main.includes('fighter.get("hp", 0)'));
  assert.ok(main.includes('fighter.get("maxHp", 1)'));
  assert.ok(main.includes('database.skill_nodes(school_id)'));
  assert.ok(main.includes('learned.has(node_id)'));
  assert.ok(main.includes('SkillLearned_%s'));
  assert.ok(main.includes('SkillPath_%s'));
  assert.ok(main.includes('_skill_dossier_progress("SkillXP_%s"'));
  assert.ok(main.includes('_skill_dossier_progress("SkillVitality_%s"'));
});

test('existing node unlock, path and learn/save actions remain connected', () => {
  assert.ok(main.includes('skill_system.node_state(fighter, database.catalog, str(node.get("id", "")))'));
  assert.ok(main.includes('learn_button.pressed.connect(_on_learn_skill.bind(str(fighter.get("id", "")), str(node.get("id", ""))))'));
  assert.ok(main.includes('func _on_learn_skill(fighter_id: String, skill_id: String)'));
  assert.ok(main.includes('campaign.save_campaign()'));
  assert.ok(main.includes('THE SHARED DOCTRINE OPENS TWO SPECIALIZATIONS'));
});

test('native UI capture checks a rendered fighter portrait and both progress tracks', () => {
  assert.ok(capture.includes('SkillFighterDossier'));
  assert.ok(capture.includes('SkillPortrait_*'));
  assert.ok(capture.includes('SkillXP_*'));
  assert.ok(capture.includes('SkillVitality_*'));
  assert.ok(capture.includes('SkillLearned_*'));
  assert.ok(capture.includes('UI_SKILL_TREE_DOSSIER_OK'));
  assert.ok(workflow.includes('tests/native-skill-tree-dossier.test.cjs'));
});
