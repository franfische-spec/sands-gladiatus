const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const main = fs.readFileSync(path.join(root, "scripts/main.gd"), "utf8");
const store = fs.readFileSync(path.join(root, "scripts/campaign_store.gd"), "utf8");
const capture = fs.readFileSync(path.join(root, "tools/capture_ui_review.gd"), "utf8");
const workflow = fs.readFileSync(path.join(root, ".github/workflows/godot-native.yml"), "utf8");

test("training yard presents a scrollable Roman fighter progression dossier for each roster member", () => {
  const start = main.indexOf("func _build_training_view");
  const end = main.indexOf("func _build_arena_view", start);
  const training = main.slice(start, end);
  assert.match(training, /TrainingDossierList/);
  assert.match(training, /TrainingFighter_%s/);
  assert.match(training, /TrainingPortrait_%s/);
  assert.match(training, /portrait\.configure\(fighter, database\.sprites, false, false, 4/);
  assert.match(training, /TrainingXP_%s/);
  assert.match(training, /TrainingHealth_%s/);
  assert.match(training, /FALLEN · REMEMBERED/);
  assert.match(training, /RECOVERING · %d DAYS/);
  assert.match(training, /_metric\("SKILL POINTS"/);
  assert.match(training, /_metric\("CAREER RECORD"/);
  assert.match(training, /TrainingStation_%s/);
  assert.match(training, /NO SPECIALIST STATION ASSIGNED/);
  assert.match(training, /SET \/ CHANGE STATION/);
});

test("focused drill keeps its original campaign callback and states its real reward", () => {
  const start = main.indexOf("func _build_training_view");
  const end = main.indexOf("func _build_arena_view", start);
  const training = main.slice(start, end);
  assert.match(training, /FOCUSED DRILL · \+12 XP \/ \+4 HP/);
  assert.match(training, /drill\.pressed\.connect\(_on_train_fighter\.bind\(fighter_id\)\)/);
  assert.match(main, /campaign\.award_fighter_experience\(fighter_id, 12\)/);
  assert.match(main, /fighter\["hp"\] = mini\(int\(fighter\.get\("maxHp", 1\)\), int\(fighter\.get\("hp", 0\)\) \+ 4\)/);
});

test("focused drills are capped per fighter and reset on week advance", () => {
  assert.match(store, /const WEEKLY_DRILL_LIMIT := 3/);
  assert.match(store, /func remaining_weekly_drills\(fighter_id: String\) -> int/);
  assert.match(store, /func record_weekly_drill\(fighter_id: String\) -> Dictionary/);
  assert.match(store, /state\["weeklyDrills"\] = \{\}/);
  assert.match(store, /if not \(drill_value is int or drill_value is float\)/);
  assert.match(main, /var drills_left := campaign\.remaining_weekly_drills\(fighter_id\)/);
  assert.match(main, /drill\.disabled = not can_practise or drills_left <= 0/);
  assert.match(main, /campaign\.record_weekly_drill\(fighter_id\)/);
  assert.match(main, /already completed all focused drills this week/);
});

test("native training screenshot requires three dossiers with both progression bars", () => {
  assert.match(capture, /"training-yard\.png"/);
  assert.match(capture, /TrainingFighter_\*/);
  assert.match(capture, /TrainingXP_\*/);
  assert.match(capture, /TrainingHealth_\*/);
  assert.match(capture, /UI_TRAINING_DOSSIERS_OK/);
  assert.match(workflow, /tests\/native-training-dossier\.test\.cjs/);
  assert.match(workflow, /art\/generated\/ui-review\/training-yard\.png/);
});
