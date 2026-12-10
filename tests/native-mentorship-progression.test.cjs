'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const normalizeSourceText = value => value.replace(/\r\n/g, '\n');
const mentorship = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/mentorship_progression.gd'), 'utf8'));
const store = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/campaign_store.gd'), 'utf8'));
const skill = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/skill_system.gd'), 'utf8'));
const main = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8'));
const simulator = normalizeSourceText(fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8'));
const nativeTest = normalizeSourceText(fs.readFileSync(path.join(root, 'tests/mentorship_progression_native_test.gd'), 'utf8'));
const workflow = normalizeSourceText(fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8'));
const capture = normalizeSourceText(fs.readFileSync(path.join(root, 'tools/capture_ui_review.gd'), 'utf8'));

test('mentorship advances once per campaign day and records 7/14/21-day milestones', () => {
  assert.match(mentorship, /const MILESTONES := \[7, 14, 21\]/);
  assert.match(mentorship, /func normalize\(raw: Variant, current_day: int = 1\)/);
  assert.match(mentorship, /func advance\(/);
  assert.match(mentorship, /day <= int\(current\.get\("lastDay", 0\)\)/);
  assert.match(mentorship, /training_days := mini\(MAX_TRAINING_DAYS, previous_days \+ 1\)/);
  assert.match(mentorship, /"bondDue": training_days > 0 and training_days % 7 == 0/);
  assert.match(mentorship, /"teacherMastered": teacher_mastered/);
});

test('foreign transfer requires a mastered level-IV teacher and is one-time per school', () => {
  assert.match(mentorship, /var teacher_mastered := maxi\(1, int\(teacher\.get\("level", 1\)\)\) >= 10 and mastered_schools\.has\(school_id\)/);
  assert.match(mentorship, /not bool\(current\.get\("knowledgeTransferred", false\)\) and not already_knows_school and not same_school and training_days >= 21 and teacher_mastered/);
  assert.match(mentorship, /var same_school_completed := same_school and training_days >= 21 and not was_completed/);
  assert.match(store, /pupil\["taughtSchools"\] = pupil_taught/);
  assert.match(store, /"knowledge_transfer"/);
  assert.match(store, /_sync_mastered_schools\(roster\)/);
});

test('weekly campaign ticks mentorship only for the Doctore pupil roster and timestamps bonds', () => {
  assert.match(store, /func _advance_daily_mentorships\(roster: Array, doctore: Dictionary, day: int, system\)/);
  assert.match(store, /var pupil_ids: Array = doctore\.get\("pupilIds", \[\]\)/);
  assert.match(store, /_advance_daily_mentorships\(roster, doctore, previous_day \+ day_index \+ 1, mentorship_system\)/);
  assert.match(store, /_apply_bond_event_to_roster\(roster, teacher_id, pupil_id, "mentorship", 1, day\)/);
  assert.match(store, /func _apply_bond_event_to_roster\([\s\S]*?event_day_override: int = -1/);
  assert.match(store, /func _append_fighter_career_event\([\s\S]*?event_day_override: int = -1/);
  assert.match(store, /"masteredSchools": \[\]/);
});

test('cross-school disciplines are limited to one borrowed passive and preserve native school skills', () => {
  for (const fn of ['available_foreign_schools', 'foreign_discipline_options', 'cross_school_discipline', 'equip_cross_school', 'clear_cross_school', 'calculate_bonuses']) {
    assert.match(skill, new RegExp('func ' + fn + '\\('));
  }
  assert.match(skill, /var taught: Array = taught_value if taught_value is Array else \[\]/);
  assert.match(skill, /fighter\["skillPoints"\] = points - 1/);
  assert.match(skill, /"reason": "already-equipped"/);
  assert.match(skill, /fighter\["crossSchool"\] = \{\}/);
  assert.match(skill, /var borrowed := cross_school_discipline\(fighter, catalog, mastered_schools\)/);
  assert.match(skill, /var mastery_scale := 1\.0 \+ float\(mastery_rank\) \* 0\.1/);
  assert.match(skill, /result\[key\] = int\(result\.get\(key, 0\)\) \+ int\(floor\(float\(bonus\[key\]\) \* mastery_scale\)\)/);
  assert.match(skill, /result\[key\] = int\(result\.get\(key, 0\)\) \+ int\(floor\(float\(borrowed_bonus\[key\]\) \* mastery_scale\)\)/);
  assert.match(store, /func equip_cross_school_discipline\(/);
  assert.match(store, /func clear_cross_school_discipline\(/);
  const equipStart = store.indexOf("func equip_cross_school_discipline");
  const equipEnd = store.indexOf("func clear_cross_school_discipline", equipStart);
  const clearEnd = store.indexOf("func assign_doctore", equipEnd);
  assert.match(store.slice(equipStart, equipEnd), /if _has_active_run\(\)/);
  assert.match(store.slice(equipEnd, clearEnd), /if _has_active_run\(\)/);
});

test('native skill view shows taught/mastered foreign school passive options and combat uses the borrowed bonus', () => {
  for (const id of ['CrossSchoolDisciplinePanel', 'ForeignDisciplineSelector', 'EquipCrossSchoolDiscipline', 'ClearCrossSchoolDiscipline']) {
    assert.ok(main.includes(id), 'missing cross-school interface element ' + id);
  }
  assert.match(main, /CrossSchoolMentorshipProgress/);
  assert.match(main, /KNOWLEDGE TRANSFERRED/);
  assert.match(main, /NATIVE SCHOOL APPRENTICESHIP COMPLETE/);
  assert.match(main, /func _on_equip_cross_school_discipline/);
  assert.match(main, /func _on_clear_cross_school_discipline/);
  assert.match(main, /skill_system\.calculate_bonuses\(fighter, database\.catalog, mastered_schools\)/);
  assert.match(main, /crossSchoolTechniqueName/);
  assert.match(simulator, /crossSchoolTechniqueSchoolId/);
  assert.match(simulator, /borrowed_school_id == "sagittarius" and weapon_type == "bow"/);
  assert.match(simulator, /borrowed_school_id == "ballistarius" and weapon_type == "crossbow"/);
  assert.match(nativeTest, /_ranged_signature_id/);
  assert.match(nativeTest, /MENTORSHIP PROGRESSION PASSED/);
  assert.match(workflow, /mentorship_progression_native_test\.gd/);
  assert.match(workflow, /native-mentorship-progression\.test\.cjs/);
  assert.match(capture, /CrossSchoolDisciplinePanel/);
});
