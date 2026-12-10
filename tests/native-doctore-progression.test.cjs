const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const progression = fs.readFileSync(path.join(root, "scripts/doctore_progression.gd"), "utf8");
const store = fs.readFileSync(path.join(root, "scripts/campaign_store.gd"), "utf8");
const main = fs.readFileSync(path.join(root, "scripts/main.gd"), "utf8");
const workflow = fs.readFileSync(path.join(root, ".github/workflows/godot-native.yml"), "utf8");
const capture = fs.readFileSync(path.join(root, "tools/capture_ui_review.gd"), "utf8");

test("Doctore has distinct capacity-based teaching identities and weekly lesson plans", () => {
  for (const id of ["itinerant", "schoolmaster", "tempo", "guard", "weapon_handling", "formation", "recovery"]) {
    assert.match(progression, new RegExp('"id": "' + id + '"'));
  }
  assert.match(progression, /func pupil_capacity/);
  assert.match(progression, /func configure/);
  assert.match(progression, /func award_weekly_experience/);
});

test("campaign validates instructor and pupils, then resolves one bounded weekly lesson", () => {
  assert.match(store, /func assign_doctore\(fighter_id: String\) -> Dictionary/);
  assert.match(store, /func configure_doctore_lesson\(style_id: String, plan_id: String, pupil_ids: Array\) -> Dictionary/);
  assert.match(store, /func _advance_doctore_lesson\(roster: Array\) -> void/);
  assert.match(store, /_advance_doctore_lesson\(roster\)/);
  assert.match(store, /mini\(10, current \+ 1 \+ bonus\)/);
  assert.match(store, /_recover_fighter_injury\(fighter, 1\)/);
  assert.match(store, /"teachingXp"/);
});

test("Training page exposes instructor, teaching identity, weekly plan and capacity-limited pupils", () => {
  for (const id of ["DoctoreInstructionDossier", "DoctoreInstructorSelector", "DoctoreTeachingStyle", "DoctoreWeeklyLessonPlan", "DoctorePupilSelection", "SET WEEKLY LESSON & PUPILS"]) {
    assert.ok(main.includes(id), "missing Doctore UI contract: " + id);
  }
  assert.match(main, /campaign\.configure_doctore_lesson/);
  const arenaStart = main.indexOf("func _eligible_arena_roster");
  const arenaEnd = main.indexOf("func _available_ffa_houses", arenaStart);
  const arena = main.slice(arenaStart, arenaEnd);
  assert.match(arena, /appointed_doctore_id/);
  assert.match(arena, /fighter\.get\("id", ""\).*appointed_doctore_id|fighter\.get\("id", ""\).*== appointed_doctore_id/);
  const chamberStart = main.indexOf("ASSIGN PRIVATE CHAMBERS");
  const chamberEnd = main.indexOf("func ", chamberStart + 1);
  const chambers = main.slice(chamberStart, chamberEnd);
  assert.doesNotMatch(chambers, /appointed_doctore_id/);
  assert.match(workflow, /tests\/native-doctore-progression\.test\.cjs/);
  assert.match(workflow, /doctore_progression_native_test\.gd/);
  assert.match(capture, /UI_DOCTORE_DOSSIER_OK/);
  assert.match(capture, /DoctorePupilSelection/);
  assert.match(main, /DOCTORE · TEACHES HOUSEHOLD/);
  assert.match(main, /INSTRUCTOR · NOT ASSIGNED TO A PUPIL STATION/);
});


test("Doctore offers six rankable native specializations with prerequisite-gated branches", () => {
  for (const id of ["patientTeacher", "drillmaster", "conditioning", "tacticalLessons", "schoolmaster", "inspiration"]) {
    assert.match(progression, new RegExp('"id": "' + id + '"'));
  }
  assert.match(progression, /func unlock_status\(raw: Dictionary, skill_id: String\)/);
  assert.match(progression, /func purchase_skill\(raw: Dictionary, skill_id: String\)/);
  assert.match(progression, /func effects\(raw: Dictionary/);
  assert.match(progression, /"precisionEvery": precision_every/);
  assert.match(store, /func purchase_doctore_skill\(skill_id: String\) -> Dictionary/);
});

test("Doctore daily teaching bonuses are limited to assigned pupils and fed-day care", () => {
  assert.match(store, /var is_doctore_pupil := doctore_pupil_ids\.has\(fighter_id\)/);
  assert.match(store, /base_xp \+= int\(teaching_effects\.get\("experience", 0\)\)/);
  assert.match(store, /if fed_today and is_doctore_pupil:[\s\S]*?healing \+= int\(teaching_effects\.get\("recovery", 0\)\)/);
  assert.match(store, /if fed_today and has_active_doctore_pupil:[\s\S]*?get\("morale", 0\)/);
  assert.match(main, /doctore_effects\.get\("techniqueDamage", 0\)/);
});

test("Drillmaster precision preserves the native three-drill weekly cap", () => {
  assert.match(store, /const WEEKLY_DRILL_LIMIT := 3/);
  assert.match(store, /"precisionBonus": precision_bonus/);
  assert.match(main, /drill_result\.get\("precisionBonus", false\)/);
  assert.match(main, /fighter\["technique"\] = mini\(10, current_technique \+ 1\)/);
});

test("Training Yard exposes purchasable Doctore specialization ranks and lock reasons", () => {
  for (const id of ["DoctoreSpecializations", "DoctoreSpecializationGrid", "DoctoreSkill_patientTeacher", "DoctoreSkill_drillmaster", "DoctoreSkill_conditioning"]) {
    assert.ok(main.includes(id), "missing native Doctore specialization UI: " + id);
  }
  assert.match(main, /func _on_purchase_doctore_skill\(skill_id: String\)/);
  assert.match(main, /campaign\.purchase_doctore_skill\(skill_id\)/);
  assert.match(main, /REQUIRES %s RANK %d/);
});
