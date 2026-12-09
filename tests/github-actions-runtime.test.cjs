const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const workflowDirectory = path.resolve(__dirname, "../.github/workflows");
const approved = new Map([
  ["actions/checkout", "actions/checkout@v7"],
  ["actions/setup-node", "actions/setup-node@v7"],
  ["actions/setup-python", "actions/setup-python@v7"],
  ["actions/upload-artifact", "actions/upload-artifact@v7"],
]);

test("active GitHub Actions workflows use Node 24-compatible action majors", () => {
  const files = fs.readdirSync(workflowDirectory)
    .filter((file) => file.endsWith(".yml") || file.endsWith(".yaml"))
    .sort();
  assert.ok(files.length > 0, "No active workflow files were found.");
  for (const file of files) {
    const source = fs.readFileSync(path.join(workflowDirectory, file), "utf8");
    for (const line of source.split("\n").map((value) => value.trim())) {
      if (!line.startsWith("uses: actions/")) continue;
      const ref = line.slice("uses: ".length);
      const separator = ref.lastIndexOf("@");
      if (separator < 0) continue;
      const action = ref.slice(0, separator);
      const expected = approved.get(action);
      if (expected) assert.equal(ref, expected, `${file} must use ${expected}.`);
    }
  }
});
