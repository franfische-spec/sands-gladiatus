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
  assert.match(main, /list\\.add_child\\(_skill_fighter_dossier\\(fighter, school_id, matching_fighter\\)\\)/);
  assert.match(main, /func _skill_fighter_dossier\\(fighter: Dictionary, school_id: String, matching_fighter: bool\\)/);
  assert.match(main, /SkillFighterDossier/);
  assert.match(main, /portrait\\.configure\\(fighter, database\\.sprites, false, false, 3, "guard", false\\)/);
  assert.match(main, /SkillPortrait_%s/);
  assert.match(main, /SkillXP_%s/);
  assert.match(main, /SkillVitality_%s/);
});

test('dossier progress is read from the selected fighter and doctrine catalogue without changing saves', () => {
  assert.match(main, /fighter\\.get\\("xp", 0\\)/);
  assert.match(main, /fighter\\.get\\("hp", 0\\)/);
  assert.match(main, /fighter\\.get\\("maxHp", 1\\)/);
  assert.match(main, /database\\.skill_nodes\\(school_id\\)/);
  assert.match(main, /learned\\.has\\(node_id\\)/);
  assert.match(main, /SkillLearned_%s/);
  assert.match(main, /SkillPath_%s/);
  assert.match(main, /_skill_dossier_progress\\("SkillXP_%s"/);
  assert.match(main, /_skill_dossier_progress\\("SkillVitality_%s"/);
});

test('existing node unlock, path and learn/save actions remain connected', () => {
  assert.match(main, /skill_system\\.node_state\\(fighter, database\\.catalog, str\\(node\\.get\\("id", ""\\)\\)\\)/);
  assert.match(main, /learn_button\\.pressed\\.connect\\(_on_learn_skill\\.bind\\(str\\(fighter\\.get\\("id", ""\\)\\), str\\(node\\.get\\("id", ""\\)\\)\\)\\)/);
  assert.match(main, /func _on_learn_skill\\(fighter_id: String, skill_id: String\\)/);
  assert.match(main, /campaign\\.save_campaign\\(\\)/);
  assert.match(main, /THE SHARED DOCTRINE OPENS TWO SPECIALIZATIONS/);
});

test('native UI capture checks a rendered fighter portrait and both progress tracks', () => {
  assert.match(capture, /SkillFighterDossier/);
  assert.match(capture, /SkillPortrait_\\*/);
  assert.match(capture, /SkillXP_\\*/);
  assert.match(capture, /SkillVitality_\\*/);
  assert.match(capture, /SkillLearned_\\*/);
  assert.match(capture, /UI_SKILL_TREE_DOSSIER_OK/);
  assert.match(workflow, /tests\\/native-skill-tree-dossier\\.test\\.cjs/);
});
