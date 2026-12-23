'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const roadmap = fs.readFileSync('ROADMAP.md', 'utf8').replace(/\r\n/g, '\n');
const changelog = fs.readFileSync('CHANGELOG.md', 'utf8').replace(/\r\n/g, '\n');
const p256Handoff = fs.readFileSync('docs/ARGOS_HANDOFF_P256.md', 'utf8').replace(/\r\n/g, '\n');
const p256Audit = fs.readFileSync('docs/NATIVE-SPECIALIST-ACTION-GAP-AUDIT.md', 'utf8').replace(/\r\n/g, '\n');
const p257Handoff = fs.readFileSync('docs/ARGOS_HANDOFF_P257.md', 'utf8').replace(/\r\n/g, '\n');
const portContract = fs.readFileSync('docs/NATIVE-SPECIALIST-ACTION-PORT.md', 'utf8').replace(/\r\n/g, '\n');

test('P257 is the latest handoff and preserves P256/P255/P254 as historical checkpoints', () => {
  assert.ok(roadmap.includes('**Latest handoff supplement:** [docs/ARGOS_HANDOFF_P257.md](docs/ARGOS_HANDOFF_P257.md).'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P256.md](docs/ARGOS_HANDOFF_P256.md)'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P255.md](docs/ARGOS_HANDOFF_P255.md)'));
  assert.ok(roadmap.includes('[docs/ARGOS_HANDOFF_P254.md](docs/ARGOS_HANDOFF_P254.md)'));
  assert.match(p256Handoff, /^# P256 — Native Retiarius\/Laquearius action identity gap/m);
  assert.match(p257Handoff, /^# P257 — Native Retiarius\/Laquearius feint and signature action port/m);
  assert.match(changelog, /^## 2026-12-23 — P257 native Retiarius\/Laquearius specialist action port/m);
});

test('P256 remains a historical diagnostic; P257 records the bounded gameplay port and paired audit', () => {
  assert.match(p256Audit, /no feint action implementation/);
  assert.match(p256Audit, /not a proof that it explains the entire P255 win-rate gap/);
  assert.match(p256Audit, /Do not compensate by raising raw stats/);
  assert.match(p256Handoff, /read-only diagnostic, source-contract tests and CI wiring only/);
  assert.match(p257Handoff, /Entangling Net/);
  assert.match(p257Handoff, /Noose and Draw/);
  assert.match(p257Handoff, /Keep the P255 33,600-bout report immutable/);
  assert.match(portContract, /one-attack marker/);
  assert.match(portContract, /P255 source and report are immutable/);
  assert.match(p257Handoff, /Exact-head Game CI/);\n  assert.match(p257Handoff, /55\/55 steps/);\n  assert.match(p257Handoff, /32,484 \/ 33,600/);\n  assert.match(p257Handoff, /OpenCode has not yet rerun the exact P257 head/);
});
