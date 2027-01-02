'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const roadmap = fs.readFileSync('ROADMAP.md', 'utf8').replace(/\r\n/g, '\n');
const changelog = fs.readFileSync('CHANGELOG.md', 'utf8').replace(/\r\n/g, '\n');
const handoff = fs.readFileSync('docs/ARGOS_HANDOFF_P256.md', 'utf8').replace(/\r\n/g, '\n');
const audit = fs.readFileSync('docs/NATIVE-SPECIALIST-ACTION-GAP-AUDIT.md', 'utf8').replace(/\r\n/g, '\n');

test('P256 remains historical and preserves its native specialist-action diagnostic', () => {
  assert.ok(roadmap.includes('**P276 historical handoff supplement:** [docs/ARGOS_HANDOFF_P276.md](docs/ARGOS_HANDOFF_P276.md).'));
  assert.ok(roadmap.includes('**P277 historical handoff supplement:** [docs/ARGOS_HANDOFF_P277.md](docs/ARGOS_HANDOFF_P277.md).'));
  assert.ok(roadmap.includes('**P278 historical handoff supplement:** [docs/ARGOS_HANDOFF_P278.md](docs/ARGOS_HANDOFF_P278.md).'));
  assert.ok(roadmap.includes('**P279 historical handoff supplement:** [docs/ARGOS_HANDOFF_P279.md](docs/ARGOS_HANDOFF_P279.md).'));
  assert.ok(roadmap.includes('**P280 historical handoff supplement:** [docs/ARGOS_HANDOFF_P280.md](docs/ARGOS_HANDOFF_P280.md).'));
  assert.ok(roadmap.includes('**P281 historical handoff supplement:** [docs/ARGOS_HANDOFF_P281.md](docs/ARGOS_HANDOFF_P281.md).'));
  assert.ok(roadmap.includes('**Latest handoff supplement:** [docs/ARGOS_HANDOFF_P285.md](docs/ARGOS_HANDOFF_P285.md).'));
  assert.ok(roadmap.includes('**P282 historical handoff supplement:** [docs/ARGOS_HANDOFF_P282.md](docs/ARGOS_HANDOFF_P282.md).'));
  assert.ok(roadmap.includes('**P271 historical handoff supplement:** [docs/ARGOS_HANDOFF_P271.md]'));
  assert.ok(roadmap.includes('**P272 historical handoff supplement:** [docs/ARGOS_HANDOFF_P272.md]'));
  assert.ok(roadmap.includes('**P273 historical handoff supplement:** [docs/ARGOS_HANDOFF_P273.md]'));
  assert.ok(roadmap.includes('**P274 historical handoff supplement:** [docs/ARGOS_HANDOFF_P274.md]'));
  assert.ok(roadmap.includes('**P275 historical handoff supplement:** [docs/ARGOS_HANDOFF_P275.md]'));
  assert.ok(roadmap.includes('**P264 historical handoff supplement:** [docs/ARGOS_HANDOFF_P264.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P259.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P258.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P257.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P256.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P255.md]'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P254.md]'));
  assert.match(handoff, /^# P256 — Native Retiarius\/Laquearius action identity gap/m);
  assert.match(changelog, /^## 2026-12-19 — P256 native specialist feint\/action identity gap/m);
});

test('P256 is a source-level diagnostic only and does not claim the native feint feature is implemented', () => {
  assert.match(audit, /no feint action implementation/);
  assert.match(audit, /not a proof that it explains the entire P255 win-rate gap/);
  assert.match(audit, /Do not compensate by raising raw stats/);
  assert.match(audit, /Do not buff raw strength\/technique/);
  assert.match(handoff, /read-only diagnostic, source-contract tests and CI wiring only/);
  assert.match(handoff, /No raw school stats/);
});
