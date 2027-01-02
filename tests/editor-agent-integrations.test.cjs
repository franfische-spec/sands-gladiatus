'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const agents = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8');
const continuity = fs.readFileSync(path.join(root, 'docs/CONTINUITY_PROTOCOL.md'), 'utf8');
const config = JSON.parse(fs.readFileSync(path.join(root, 'opencode.json'), 'utf8'));
const skill = fs.readFileSync(path.join(root, '.ziva/skills/blood-laurel-visual-direction/SKILL.md'), 'utf8');
const integration = fs.readFileSync(path.join(root, 'docs/EDITOR_AGENT_INTEGRATION.md'), 'utf8');
const ignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
const presets = fs.readFileSync(path.join(root, 'export_presets.cfg'), 'utf8');
const normalizeLineEndings = (content) => content.replace(/\r\n/g, '\n');
const workflow = normalizeLineEndings(fs.readFileSync(path.join(root, '.github/workflows/godot-native.yml'), 'utf8'));
const gameWorkflow = normalizeLineEndings(fs.readFileSync(path.join(root, '.github/workflows/ci.yml'), 'utf8'));
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const roadmap = fs.readFileSync(path.join(root, 'ROADMAP.md'), 'utf8');
const latestHandoffPath = roadmap.match(/\*\*Latest handoff supplement:\*\* \[[^\]]+\]\((docs\/ARGOS_HANDOFF_P\d+\.md)\)/)?.[1];
if (!latestHandoffPath) throw new Error('ROADMAP.md must link the newest numbered handoff supplement');
const handoffSupplement = fs.readFileSync(path.join(root, latestHandoffPath), 'utf8');
const p282Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P282.md'), 'utf8');
const p268Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P268.md'), 'utf8');
const p271Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P271.md'), 'utf8');
const p272Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P272.md'), 'utf8');
const p273Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P273.md'), 'utf8');
const p274Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P274.md'), 'utf8');
const p276Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P276.md'), 'utf8');
const p277Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P277.md'), 'utf8');
const p278Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P278.md'), 'utf8');
const p279Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P279.md'), 'utf8');
const p280Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P280.md'), 'utf8');
const p281Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P281.md'), 'utf8');
const p269Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P269.md'), 'utf8');
const p265Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P265.md'), 'utf8');
const p251Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P251.md'), 'utf8');
const p256Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P256.md'), 'utf8');
const p257Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P257.md'), 'utf8');
const p258Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P258.md'), 'utf8');
const p259Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P259.md'), 'utf8');
const p260Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P260.md'), 'utf8');
const p264Handoff = fs.readFileSync(path.join(root, 'docs/ARGOS_HANDOFF_P264.md'), 'utf8');
const architecture = fs.readFileSync(path.join(root, 'docs/ARCHITECTURE.md'), 'utf8');
const projectContext = fs.readFileSync(path.join(root, 'PROJECT_CONTEXT.md'), 'utf8');
const godotProject = fs.readFileSync(path.join(root, 'project.godot'), 'utf8');
const mainScene = fs.readFileSync(path.join(root, 'scenes/main.tscn'), 'utf8');
const nativeUi = fs.readFileSync(path.join(root, 'scripts/main.gd'), 'utf8');

test('OpenCode config enables Summer research and keeps GDAI opt-in until local installation', () => {
  assert.equal(config.mcp.servers['gdai-godot'].disabled, true);
  assert.equal(config.mcp.servers['gdai-godot'].protocol, 'legacy');
  assert.equal(config.mcp.servers['summer-engine'].type, 'remote');
  assert.notEqual(config.mcp.servers['summer-engine'].disabled, true);
  assert.equal(config.mcp.servers['summer-engine'].url, 'https://mcp.summerengine.com/mcp');
  assert.equal(config.mcp.servers.prometheor.type, 'remote');
  assert.equal(config.mcp.servers.prometheor.url, 'https://app.prometheor.com/mcp');
  assert.notEqual(config.mcp.servers.prometheor.disabled, true);
  assert.match(config.commands['toolchain-doctor'].template, /prometheor/);
  assert.deepEqual(config.permissions.slice(-2), [
    { action: 'summer-engine_*', resource: '*', effect: 'deny' },
    { action: 'summer-engine_summer_search', resource: '*', effect: 'allow' }
  ]);
  assert.deepEqual(config.mcp.servers['gdai-godot'].command.slice(0, 2), ['uv', 'run']);
  assert.ok(config.commands['arena-visual-review']);
  assert.ok(config.commands['combat-playtest']);
  assert.ok(config.commands['godot-regression']);
  assert.ok(config.commands['toolchain-doctor']);
  assert.ok(config.commands['summer-reference-search']);
  assert.match(config.commands['arena-visual-review'].template, /Never call both editor servers/);
  assert.match(config.commands['combat-playtest'].template, /Use ziva-godot first/);
  assert.match(config.commands['summer-reference-search'].template, /Do not generate images/);
  assert.ok(config.commands['toolchain-doctor'].template.includes('allow only `summer-engine_summer_search`'));
  assert.match(config.commands['toolchain-doctor'].template, /Do not install software/);
});

test('root agent rules preserve Godot, Domina-inspired originality and native pixel art', () => {
  assert.match(agents, /Godot 4\.7\.2/);
  assert.match(agents, /Never copy Domina sprites/);
  assert.match(agents, /32×40 pixel grid/);
  assert.match(agents, /P246 Stage 2 animation sheets are a separate[\s\S]*?64×64 cells[\s\S]*?96×64 extended Tajo\/Estocada cells/);
  assert.match(skill, /P246 Stage 2 Murmillo\/Thraex combat animations are an approved separate exception/);
  assert.match(integration, /P246 Murmillo\/Thraex Stage 2 animation exception at 64×64/);
  assert.match(agents, /p95 ≤16\.67 ms/);
  assert.match(agents, /Do not claim a playtest, screenshot, profiler result/);
  assert.match(agents, /Re-check the live agent list/);
});

test('Ziva skill and integration guide establish visual review and safe role boundaries', () => {
  assert.match(skill, /name: blood-laurel-visual-direction/);
  assert.match(skill, /native 32×40 pixel compositions/);
  assert.match(integration, /Do not run both as active editor writers at the same time/);
  assert.match(integration, /Settings → Models & Providers → Ziva as an MCP server/);
  assert.match(integration, /ziva-godot/);
  assert.ok(integration.includes('irm https://ziva.sh/install.ps1 | iex'));
  assert.ok(integration.includes('opencode mcp auth summer-engine'));
  assert.ok(integration.includes('Connect to Prometheor.'));
  assert.ok(integration.includes('https://app.prometheor.com/mcp'));
  assert.ok(integration.includes('enable `gdai-godot` only after installing the addon and choosing GDAI instead of Ziva'));
  assert.match(readme, /## Godot development tooling/);
  assert.match(readme, /docs\/EDITOR_AGENT_INTEGRATION\.md/);
});

test('local proprietary editor addons are ignored and excluded from both desktop exports', () => {
  for (const value of ['addons/gdai-mcp-plugin-godot/', 'addons/ziva_agent/', 'gdai_mcp_project_config.json']) {
    assert.ok(ignore.includes(value), 'missing ignore entry: ' + value);
  }
  const filters = presets.match(/^exclude_filter="([^"]+)"/gm) || [];
  assert.equal(filters.length, 2);
  for (const filter of filters) {
    assert.match(filter, /gdai-mcp-plugin-godot/);
    assert.match(filter, /ziva_agent/);
    assert.match(filter, /gdai_mcp_project_config\.json/);
  }
});

test('editor integration contracts are enforced in native Godot CI', () => {
  assert.match(workflow, /tests\/editor-agent-integrations\.test\.cjs/);
});

test('every agent must commit a durable handoff before ending a session', () => {
  assert.match(agents, /every conversation and autonomous agent must safeguard progress/i);
  assert.match(agents, /before every session ends/i);
  assert.match(continuity, /This protocol applies to \*\*every ChatGPT conversation, OpenCode session, Prometheor worker, editor agent and other autonomous contributor\*\*/);
  assert.match(continuity, /verify the resulting commit SHA/);
  assert.match(continuity, /Append a dated, numbered section to/);
  assert.match(continuity, /The next agent must begin by fetching the latest branch HEAD/);
});


test('every repository visit begins with a rule-enforcement bootstrap before implementation work', () => {
  assert.match(agents, /Mandatory repository bootstrap — first action on every visit/);
  assert.match(agents, /first task is to bootstrap and enforce the repository rules/i);
  assert.match(agents, /Only after the applicable rules are implemented, checked or clearly recorded as blocked/i);
  assert.match(continuity, /MANDATORY FIRST ACTION — RULE BOOTSTRAP/);
  assert.match(continuity, /audit and apply the repository's existing rules/i);
  assert.match(continuity, /Do not start ordinary game work until this audit is complete/i);
  assert.match(readme, /first action on every repository visit is the rule-enforcement bootstrap/i);
});


test('Domina is enforced as the whole-game visual north star, while Gladiatus informs systems only', () => {
  assert.match(agents, /Domina is the primary visual reference for the whole game/i);
  assert.match(agents, /Gladiatus primarily as a source of progression\/reward\/system inspiration, not as the visual target/i);
  assert.match(readme, /Domina\* is the primary visual and combat reference for the entire experience/);
  assert.match(skill, /Domina is the primary visual reference for the whole product/);
  assert.match(skill, /menus, ludus, roster, progression, markets, HUD, arena staging/);
  assert.match(skill, /All art, characters, interface and compositions must remain original/);
});

test('native UI uses compact square-cut Roman frames instead of modern rounded cards', () => {
  assert.match(nativeUi, /button\.custom_minimum_size = Vector2\(0, 32\)/);
  assert.match(nativeUi, /button\.add_theme_font_size_override\("font_size", 10\)/);
  assert.match(nativeUi, /button\.add_theme_stylebox_override\("disabled"/);
  assert.match(nativeUi, /button\.add_theme_stylebox_override\("focus"/);
  assert.match(nativeUi, /func _panel_style\(background: Color, border: Color, _radius: int\)/);
  assert.match(nativeUi, /style\.set_corner_radius_all\(0\)/);
  assert.match(nativeUi, /style\.border_width_bottom = 2/);
  assert.match(nativeUi, /style\.border_width_right = 2/);
});

test('Domina-first skill tree presentation preserves every progression node and unlock interaction', () => {
  assert.match(nativeUi, /func _render_skill_nodes\(school_id: String\)/);
  assert.match(nativeUi, /func _skill_node_card\(node: Dictionary, fighter: Dictionary, matching_fighter: bool\)/);
  assert.match(nativeUi, /skill_system\.node_state\(fighter, database\.catalog/);
  assert.match(nativeUi, /_on_learn_skill\.bind\(str\(fighter\.get\("id", ""\)\), str\(node\.get\("id", ""\)\)\)/);
  assert.match(nativeUi, /THE SHARED DOCTRINE OPENS TWO SPECIALIZATIONS/);
  assert.match(nativeUi, /branches\.add_child\(column\)/);
});

test('all agents minimize interruptions and keep owner-facing explanations brief without weakening technical handoffs', () => {
  assert.match(agents, /Minimize interruptions/i);
  assert.match(agents, /user-facing explanations brief and outcome-focused/i);
  assert.match(agents, /tests, evidence, changelog entries and technical handoffs must remain complete/i);
  assert.match(agents, /bootstrap must audit and enforce these communication rules/i);
  assert.match(continuity, /LOW-INTERRUPTION EXECUTION AND CONCISE COMMUNICATION/);
  assert.match(continuity, /Avoid filler, repetitive progress messages and unnecessary questions/i);
  assert.match(continuity, /This rule governs communication, not engineering rigor/i);
  assert.match(readme, /Minimize interruptions and keep owner-facing explanations brief/i);
});


test('Godot remains the only production runtime and legacy Electron handoffs are historical', () => {
  assert.match(godotProject, /; Production baseline: Godot 4\.7\.2 stable\./);
  assert.match(godotProject, /run\/main_scene="res:\/\/scenes\/main\.tscn"/);
  assert.match(mainScene, /res:\/\/scripts\/main\.gd/);
  assert.match(architecture, /Godot 4\.7\.2 is the only production runtime/i);
  assert.match(architecture, /do not treat old handoffs that call Electron the target runtime as current instructions/i);
  assert.match(architecture, /Allegro is used only for atlas\/bitmap validation/i);
  assert.match(projectContext, /Godot 4\.7\.2 is the only production runtime/i);
  assert.match(projectContext, /Do not treat Electron-target instructions in older handoffs as current/i);
  assert.match(agents, /Godot remains the only production runtime/i);
});

test('migration README identifies Godot as production runtime and Electron as temporary compatibility', () => {
  assert.match(readme, /On the `migration\/godot-4-runtime` branch, \*\*Godot 4\.7\.2 is the canonical production runtime\*\*/);
  assert.match(readme, /Electron\/browser implementation is retained as a temporary compatibility reference/i);
  assert.match(readme, /not the target shipping runtime/i);
  assert.doesNotMatch(readme.slice(0, 700), /packaged as an installable Electron game/);
});

test('agents maximize relevant connected tools while preserving skills, permissions and cost boundaries', () => {
  assert.match(agents, /Maximum useful use of available tools and integrations/i);
  assert.match(agents, /Maximize useful capability and evidence, not the number of tool calls/i);
  assert.match(agents, /load every required skill\/reference before invoking a tool/i);
  assert.match(agents, /Patch cloud Blender sessions\/renders consume credits/i);
  assert.match(agents, /Figma/);
  assert.match(agents, /GameGene/);
  assert.match(agents, /Context7/);
  assert.match(agents, /Superpowers/);
  assert.match(agents, /Prometheor/);
  assert.match(continuity, /TOOL AND SKILL MAXIMIZATION — MANDATORY/);
  assert.match(continuity, /Do not assume that an integration is installed or connected/i);
  assert.match(integration, /ChatGPT-side tools and verified access/);
  assert.match(integration, /Code Layers enabled/);
  assert.match(integration, /orchestration `on`/);
  assert.match(integration, /Argos access `off`/);
  assert.match(integration, /never claim an agent is available until `list_agents` confirms it/i);
  assert.match(integration, /Do not start\/resume a session or render without explicit approval/i);
  assert.match(integration, /GameGene/);
  assert.match(readme, /strongest relevant connected tools and their required skills/);
});




test('bootstrap reads and enforces the newest handoff supplement linked from the roadmap', () => {
  assert.ok(agents.includes('newest linked handoff supplement from `ROADMAP.md`'));
  assert.ok(continuity.includes('newest handoff supplement linked from `ROADMAP.md`'));
  assert.equal(latestHandoffPath, 'docs/ARGOS_HANDOFF_P285.md');
  assert.ok(roadmap.includes('preserve the historical docs/ARGOS_HANDOFF.md'));
  assert.match(handoffSupplement, /^# P285 — navigation icons and larger dossier portraits/m);
  assert.match(handoffSupplement, /claude\/menus-visual/);
  assert.match(handoffSupplement, /normal-scale portrait inspection/);
  assert.match(p282Handoff, /^# P282 — severed forearm and gut wound visibility/m);
  assert.match(p282Handoff, /all sixteen schools/);
  assert.match(p282Handoff, /severed forearm/);
  assert.match(p282Handoff, /gut wound/);
  assert.match(p282Handoff, /GTX 1080/);
  assert.match(p282Handoff, /P281/);
  assert.ok(roadmap.includes('**P275 historical handoff supplement:** [docs/ARGOS_HANDOFF_P275.md]'));
  assert.ok(roadmap.includes('**P276 historical handoff supplement:** [docs/ARGOS_HANDOFF_P276.md]'));
  assert.ok(roadmap.includes('**P277 historical handoff supplement:** [docs/ARGOS_HANDOFF_P277.md]'));
  assert.ok(roadmap.includes('**P278 historical handoff supplement:** [docs/ARGOS_HANDOFF_P278.md]'));
  assert.ok(roadmap.includes('**P279 historical handoff supplement:** [docs/ARGOS_HANDOFF_P279.md]'));
  assert.ok(roadmap.includes('**P280 historical handoff supplement:** [docs/ARGOS_HANDOFF_P280.md]'));
  assert.ok(roadmap.includes('**P281 historical handoff supplement:** [docs/ARGOS_HANDOFF_P281.md]'));
  assert.match(p274Handoff, /^# P274 — sequential P271→P272→P273 integration/m);
  assert.match(p276Handoff, /^# P276 — full-track physique pose readability/m);
  assert.match(p276Handoff, /all 24 pose frames for each of all sixteen schools/);
  assert.match(p276Handoff, /minimum acceptance gate is 80 body-region pixels per physique-pair comparison/);
  assert.match(p277Handoff, /^# P277 — arena physique readability/m);
  assert.match(p277Handoff, /Laquearius lean vs athletic/);
  assert.match(p278Handoff, /^# P278 — combat articulation weight transfer/m);
  assert.match(p278Handoff, /planted support/);
  assert.match(p278Handoff, /stride extremes/);
  assert.match(p279Handoff, /^# P279 — impact gore flecks/m);
  assert.match(p279Handoff, /gore flecks/);
  assert.match(p280Handoff, /^# P280 — slimmer proportions and wider arena/m);
  assert.match(p280Handoff, /smaller head/);
  assert.match(p281Handoff, /^# P281 — lethal-hit violence and living arena/m);
  assert.match(p281Handoff, /camera shake/);
  assert.match(p272Handoff, /^# P272 — native combat impact feedback/m);
  assert.match(p273Handoff, /^# P273 — gladiator body-model pass/m);
  assert.match(p271Handoff, /^# P271 — arena status plate connector visibility/m);
  assert.match(p271Handoff, /team-colored connector/);
  assert.ok(roadmap.includes('**P272 historical handoff supplement:** [docs/ARGOS_HANDOFF_P272.md]'));
  assert.ok(roadmap.includes('**P273 historical handoff supplement:** [docs/ARGOS_HANDOFF_P273.md]'));
  assert.ok(roadmap.includes('**P274 historical handoff supplement:** [docs/ARGOS_HANDOFF_P274.md]'));
  assert.match(p269Handoff, /screen-space lane-depth factor from 0\.88 to 1\.15/);
  assert.match(p269Handoff, /ProcessStartInfo/);
  assert.match(p268Handoff, /Correction recorded in P269/);
  assert.match(p265Handoff, /^# P265 — Native solo three-stage Beast Hunt card/m);
  assert.match(p265Handoff, /three-stage/);
  assert.match(p265Handoff, /exact Godot RNG state/);
  assert.ok(roadmap.includes('**P264 historical handoff supplement:** [docs/ARGOS_HANDOFF_P264.md]'));
  assert.match(p264Handoff, /^# P264 — Issue #4 legacy\/native Beast Hunt reconciliation/m);
  assert.match(p260Handoff, /^# P260 — Validate offhand equipment before proficiency categories/m);
  assert.match(p260Handoff, /_offhand_weapon/);
  assert.match(p260Handoff, /wrong-school/);
  assert.match(p259Handoff, /^# P259 — Primary weapon mastery uses compatible equipment/m);
  assert.match(p259Handoff, /weaponMasteryDamage/);
  assert.ok(roadmap.includes('**P259 historical handoff supplement:** [docs/ARGOS_HANDOFF_P259.md]'));
  assert.match(p260Handoff, /weaponMasteryDamage/);
  assert.match(p260Handoff, /normalize_fighter_loadout before calculate_bonuses/);
  assert.match(p260Handoff, /normalize_fighter_loadout/);
  assert.match(p260Handoff, /legacy import ordering/);
  assert.match(p260Handoff, /all supported loadout slots/);
  assert.match(p257Handoff, /apply_primary_weapon_modifiers/);
  assert.match(p257Handoff, /33,600-match/);
  assert.ok(p256Handoff.startsWith('# P256 — Native Retiarius/Laquearius action identity gap'));
  assert.ok(p257Handoff.startsWith('# P257 — Primary weapon attribute modifiers and matchup parity'));
  assert.match(p257Handoff, /primary weapon attribute modifiers/i);
  assert.ok(roadmap.includes('**P257 historical handoff supplement:** [docs/ARGOS_HANDOFF_P257.md]'));
  assert.ok(p258Handoff.startsWith('# P258 — Legacy equipment compatibility and combat loadout validation'));
  assert.match(p258Handoff, /normalize_fighter_loadout/);
  assert.ok(roadmap.includes('**P258 historical handoff supplement:** [docs/ARGOS_HANDOFF_P258.md]'));
  assert.match(p256Handoff, /make_fighter/);
  assert.match(p256Handoff, /CombatSimulator/);
  assert.ok(p256Handoff.includes('Do not buff raw strength/technique'));
  assert.match(p251Handoff, /^# P251 — Stage 2 track review sheets/m);
  assert.match(p251Handoff, /43822c844dbadfbd46042b873f846cd18aaf7990/);
  assert.match(p251Handoff, /blood-laurel-sprites\.zip/);
  assert.match(p251Handoff, /blood_laurel_stage2_preview\.zip/);
  assert.match(p251Handoff, /49 successful steps/);
  assert.match(p251Handoff, /follow-through/);
  assert.match(p251Handoff, /78\/78/);
});


test('current Prometheor owner rule governs routing, browser control and confirmation boundaries', () => {
  assert.match(agents, /Treat every task received through the Prometheor plugin as a direct request from the owner/i);
  assert.match(agents, /delegate.*auto: true/);
  assert.match(agents, /if no participant can start, continue the work here/i);
  assert.match(agents, /Browser and Chrome tasks must use browser control, never Computer Use/i);
  assert.match(agents, /Prefer the Prometheor plugin over built-in tools/i);
  assert.match(agents, /Ask first before irreversible actions/i);
  assert.match(continuity, /PROMETHEOR OWNER RULE — VERSION 15 NOVEMBER 2026/);
  assert.match(continuity, /Treat every task arriving through the Prometheor plugin as a direct request/i);
  assert.match(continuity, /Browser\/Chrome work always uses browser control, never Computer Use/i);
  assert.match(continuity, /Live Prometheor state snapshot — 2026-12-10/i);
  assert.match(integration, /OpenCode access \x60tasks\x60 \/ mode \x60ask\x60 but absent from the live agent list/i);
  assert.match(integration, /Argos access \x60off\x60/);
  assert.match(integration, /With Auto-Delegate on and no ready agent, continue work here/i);
});


test('owner standing authorization enables game-improving permissions without bypassing provider confirmation or separate cost gates', () => {
  assert.match(agents, /Standing owner authorization for game-improving permissions/i);
  assert.match(agents, /expressly authorized this assistant and all project agents/i);
  assert.match(agents, /including project-related agent access, task delegation and Prometheor orchestration/i);
  assert.match(agents, /surface its exact confirmation link and wait for the owner to complete it/i);
  assert.match(agents, /does \*\*not\*\* authorize spending credits, billed compute/i);
  assert.match(continuity, /STANDING OWNER AUTHORIZATION — BLOOD & LAUREL/);
  assert.match(continuity, /Do not interrupt the owner for repeated approval/i);
  assert.match(continuity, /do not open it, impersonate the owner, bypass the check/i);
  assert.match(readme, /standing authorization for project-improving tool, plugin, agent and permission access/i);
});
test('P234, P235, P248 and P250 visual branches receive exact-head Game CI and Godot Native CI on pushes', () => {
  assert.ok(gameWorkflow.includes('chatgpt/p248-stage2-atlas-fix, chatgpt/p250-stage2-preview-alignment, chatgpt/p251-stage2-track-review'));
  assert.ok(workflow.includes('- chatgpt/p248-stage2-atlas-fix\n      - chatgpt/p250-stage2-preview-alignment\n      - chatgpt/p251-stage2-track-review'));
  assert.ok(workflow.includes("paths-ignore:\n      - '**/*.md'"));
});

test('P266 source and native CI run on pushes to the visual-scale branch', () => {
  assert.match(gameWorkflow, /chatgpt\/p266-native-window-scale/);
  assert.match(workflow, /- chatgpt\/p266-native-window-scale/);
});


test('P273 gladiator model pass is registered for exact-head CI on pushes', () => {
  assert.ok(gameWorkflow.includes('chatgpt/p273-gladiator-model-pass'));
  assert.ok(workflow.includes('- chatgpt/p273-gladiator-model-pass'));
  assert.ok(workflow.includes('tests/native-school-body-profiles.test.cjs'));
});


test('P274 sequential integration runs P272 combat feedback and P273 school models in exact-head CI', () => {
  assert.ok(gameWorkflow.includes('chatgpt/p272-combat-impact-feedback'));
  assert.ok(gameWorkflow.includes('chatgpt/p273-gladiator-model-pass'));
  assert.ok(gameWorkflow.includes('chatgpt/p274-p271-p272-p273-integration'));
  assert.ok(workflow.includes('- chatgpt/p272-combat-impact-feedback'));
  assert.ok(workflow.includes('- chatgpt/p273-gladiator-model-pass'));
  assert.ok(workflow.includes('- chatgpt/p274-p271-p272-p273-integration'));
});


test('P275 four-physique readability branch receives exact-head Game and Godot Native CI', () => {
  assert.ok(gameWorkflow.includes('chatgpt/p275-physique-readability-pass'));
  assert.ok(workflow.includes('- chatgpt/p275-physique-readability-pass'));
});

test('P277 arena physique readability remains historical and registered for exact-head CI', () => {
  assert.ok(gameWorkflow.includes('opencode/p277-arena-physique-readability'));
  assert.ok(workflow.includes('- opencode/p277-arena-physique-readability'));
  assert.ok(workflow.includes('tests/native-physique-arena-readability.test.cjs'));
  assert.match(p277Handoff, /all sixteen schools/);
  assert.match(p277Handoff, /Laquearius lean vs athletic/);
});

test('P278 combat articulation weight transfer remains historical and registered for exact-head CI', () => {
  assert.ok(gameWorkflow.includes('opencode/p278-animation-articulation'));
  assert.ok(workflow.includes('- opencode/p278-animation-articulation'));
  assert.ok(workflow.includes('tests/native-locomotion-weight-transfer.test.cjs'));
  assert.match(p278Handoff, /planted support/);
  assert.match(p278Handoff, /stride extremes/);
});

test('P279 impact gore flecks remain historical and registered for exact-head CI', () => {
  assert.ok(gameWorkflow.includes('opencode/p279-impact-gore-flecks'));
  assert.ok(workflow.includes('- opencode/p279-impact-gore-flecks'));
  assert.ok(workflow.includes('tests/native-impact-gore-flecks.test.cjs'));
  assert.match(p279Handoff, /gore flecks/);
  assert.match(p279Handoff, /all sixteen schools/);
});

test('P280 slimmer proportions remain historical and registered for exact-head CI', () => {
  assert.ok(gameWorkflow.includes('opencode/p280-slimmer-proportions'));
  assert.ok(workflow.includes('- opencode/p280-slimmer-proportions'));
  assert.ok(workflow.includes('tests/native-slimmer-proportions.test.cjs'));
  assert.match(p280Handoff, /slimmer/);
  assert.match(p280Handoff, /smaller head/);
});

test('P281 lethal-hit violence and living arena remain historical and registered for exact-head CI', () => {
  assert.ok(gameWorkflow.includes('opencode/p281-lethal-gore-effects'));
  assert.ok(workflow.includes('- opencode/p281-lethal-gore-effects'));
  assert.ok(workflow.includes('tests/native-impact-gore-flecks.test.cjs'));
  assert.match(p281Handoff, /camera shake/);
  assert.match(p281Handoff, /severed forearm/);
});

test('P282 severed forearm and gut wound visibility receives exact-head Game and Godot Native CI', () => {
  assert.ok(gameWorkflow.includes('opencode/p282-severed-gore-visibility'));
  assert.ok(workflow.includes('- opencode/p282-severed-gore-visibility'));
  assert.ok(workflow.includes('tests/native-impact-gore-flecks.test.cjs'));
  assert.match(p282Handoff, /severed forearm/);
  assert.match(p282Handoff, /gut wound/);
});

test('P285 menu navigation receives exact-head Game and Godot Native CI', () => {
  assert.ok(gameWorkflow.includes('claude/menus-visual'));
  assert.ok(workflow.includes('- claude/menus-visual'));
  assert.ok(workflow.includes('tests/native-navigation-visual.test.cjs'));
});

test('P276 handoff remains historical with its measured Laquearius poses and pending target-GPU review', () => {
  assert.match(p276Handoff, /Laquearius lean versus athletic at source poses 5 and 15/);
  assert.match(p276Handoff, /GTX 1080 visual review remains pending/);
});
