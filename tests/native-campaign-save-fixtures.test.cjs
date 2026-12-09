const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const fixturePath = path.resolve(__dirname, "fixtures/campaign-save-v1.json");
const workflowPath = path.resolve(__dirname, "../.github/workflows/godot-native.yml");

test("a representative campaign snapshot is committed as a real JSON fixture", () => {
  const fixture = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  assert.equal(fixture.schemaVersion, 1);
  assert.equal(fixture.week, 18);
  assert.equal(fixture.year, 2);
  assert.equal(fixture.roster.length, 1);
  assert.equal(fixture.roster[0].id, "fixture-varro");
  assert.equal(fixture.roster[0].acuteInjury.typeId, "sprain");
  assert.equal(fixture.roster[0].combatMemory["thraex|melee"].samples, 12);
  assert.equal(fixture.legacy.hall.monuments.length, 1);
  assert.equal(fixture.legacyImport.payload.opaqueCampaignData.branch, "preserved");
});

test("Godot Native CI executes the campaign save fixture round-trip test", () => {
  const workflow = fs.readFileSync(workflowPath, "utf8");
  assert.match(
    workflow,
    /godot --headless --path \. --script res:\/\/tests\/campaign_save_fixtures_native_test\.gd/,
    "Godot Native CI must execute the native campaign save fixture test.",
  );
});
