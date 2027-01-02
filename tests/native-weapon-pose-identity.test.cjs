'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'sprites.json'), 'utf8'));
const renderer = fs.readFileSync(path.join(root, 'scripts', 'pixel_template_renderer.gd'), 'utf8').replace(/\r\n/g, '\n');
const fighter = fs.readFileSync(path.join(root, 'scripts', 'pixel_fighter.gd'), 'utf8').replace(/\r\n/g, '\n');
const native = fs.readFileSync(path.join(root, 'tests', 'godot_native_test.gd'), 'utf8').replace(/\r\n/g, '\n');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'godot-native.yml'), 'utf8').replace(/\r\n/g, '\n');
const exporter = fs.readFileSync(path.join(root, 'tools', 'export_gladiator_atlas.gd'), 'utf8').replace(/\r\n/g, '\n');
const roadmap = fs.readFileSync(path.join(root, 'ROADMAP.md'), 'utf8').replace(/\r\n/g, '\n');
const latestHandoffPath = roadmap.match(/\*\*Latest handoff supplement:\*\* \[[^\]]+\]\((docs\/ARGOS_HANDOFF_P\d+\.md)\)/)?.[1];
const latestHandoff = latestHandoffPath ? fs.readFileSync(path.join(root, latestHandoffPath), 'utf8') : '';
const p271Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P271.md'), 'utf8');
const p272Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P272.md'), 'utf8');
const p273Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P273.md'), 'utf8');
const p274Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P274.md'), 'utf8');
const p244Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P244.md'), 'utf8');
const p245Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P245.md'), 'utf8');
const p251Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P251.md'), 'utf8');
const p256Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P256.md'), 'utf8');
const p257Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P257.md'), 'utf8');
const p258Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P258.md'), 'utf8');
const p259Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P259.md'), 'utf8');
const p264Handoff = fs.readFileSync(path.join(root, 'docs', 'ARGOS_HANDOFF_P264.md'), 'utf8');


const expectedProfiles = {
  blade: 'gladius',
  thrust: 'hasta',
  heavy: 'northernAxe',
  rapid: 'twinBlades',
  punch: 'leatherCestus',
  ranged: 'recurvedBow',
  scissor: 'scissorBlade',
  control: 'weightedSling',
};

const expectedSchools = [
  'murmillo', 'secutor', 'thraex', 'hoplomachus', 'provocator', 'retiarius',
  'dimachaerus', 'bestiarius', 'laquearius', 'scissor', 'samurai', 'norse_raider',
  'sagittarius', 'ballistarius', 'pugilist', 'spartan',
];

test('authored weapon attack library covers eight weapon families with eleven key poses each', () => {
  const profiles = data.templates.weaponAttackProfiles;
  assert.deepEqual(Object.keys(profiles).sort(), Object.keys(expectedProfiles).sort());
  for (const [profileId, weaponId] of Object.entries(expectedProfiles)) {
    const profile = profiles[profileId];
    assert.equal(profile.frames.length, 11, `${profileId} must map source combat poses 6–16`);
    assert.ok(profile.riposteOffsets && Object.keys(profile.riposteOffsets).length > 0, `${profileId} needs its own riposte recovery accent`);
    for (const [index, frame] of profile.frames.entries()) {
      assert.ok(typeof frame.weaponPose === 'string', `${profileId} pose ${index} must choose a weapon geometry stage`);
      for (const [key, value] of Object.entries(frame)) {
        if (key === 'weaponPose') continue;
        assert.ok(Number.isInteger(value), `${profileId} pose ${index} offset ${key} must remain on whole pixels`);
      }
    }
    const visual = data.equipmentVisuals[weaponId];
    assert.ok(visual, `representative weapon ${weaponId} must exist in the equipment catalogue`);
    assert.equal(visual.slot, 'weapon', `${weaponId} must be a primary weapon`);
  }
});

test('all sixteen schools have authored numeric attack accents', () => {
  const accents = data.templates.schoolAttackAccents;
  assert.deepEqual(Object.keys(accents).sort(), [...expectedSchools].sort());
  for (const school of expectedSchools) {
    const offsets = accents[school];
    assert.ok(Object.keys(offsets).length > 0, `${school} must contribute an attack accent`);
    assert.ok(Object.values(offsets).every(Number.isInteger), `${school} accents must stay on whole pixels`);
    assert.ok(Object.values(offsets).some(value => value !== 0), `${school} accent must change at least one pose channel`);
  }
});

test('renderer composes weapon-family key poses, school accents and exact contact-tip geometry', () => {
  assert.match(renderer, /func weapon_attack_profile_id\(fighter: Dictionary\) -> String/);
  assert.match(renderer, /func weapon_attack_frame_descriptor\(fighter: Dictionary, frame_index: int, riposte: bool = false\) -> Dictionary/);
  assert.match(renderer, /func render_weapon_attack_frame\(fighter: Dictionary, frame_index: int, riposte: bool = false, rival: bool = false\) -> Image/);
  assert.match(renderer, /func weapon_tip_for_attack_frame\(fighter: Dictionary, frame_index: int, riposte: bool = false\) -> Vector2/);
  assert.match(renderer, /var school_accents: Dictionary = templates\.get\("schoolAttackAccents", \{\}\)/);
  assert.match(renderer, /frame\["weaponAttackProfile"\] = profile_id/);
  assert.match(renderer, /frame\["weaponAttackRiposte"\] = riposte/);
  assert.match(renderer, /_weapon_contact_tip\(style, _weapon_pose_geometry\(frame\)\)/);
  assert.match(renderer, /"backFootY": \[-2, 0\], "frontFootY": \[-2, 0\]/);
});

test('Arena and Ludus sprites use pre-rendered strike/riposte variants without changing combat frame IDs', () => {
  assert.match(fighter, /weapon_strike_texture_indices: Dictionary/);
  assert.match(fighter, /weapon_riposte_texture_indices: Dictionary/);
  assert.match(fighter, /renderer\.render_weapon_attack_frame\(fighter_data, attack_frame_index, false, rival_tint\)/);
  assert.match(fighter, /renderer\.render_weapon_attack_frame\(fighter_data, riposte_frame_index, true, rival_tint\)/);
  assert.match(fighter, /animation_phase == "strike" and weapon_strike_texture_indices\.has\(source_frame_index\)/);
  assert.match(fighter, /animation_phase == "riposte" and weapon_riposte_texture_indices\.has\(source_frame_index\)/);
  assert.match(fighter, /attack_trail_source_frames\[textures\.size\(\)\] = source_frame/);
  assert.match(fighter, /renderer\.weapon_tip_for_attack_frame\(fighter_data, attack_source_frame, animation_phase == "riposte"\)/);
  assert.match(fighter, /normalized in \["strike", "riposte"\] and source_frame >= 6 and source_frame <= 16/);
  assert.equal(data.templates.frames.length, 24, 'the original combat atlas remains 24 indexed poses');
  assert.equal(data.templates.locomotionFrames.length, 8);
  assert.equal(data.templates.retreatFrames.length, 8);
  assert.equal(data.templates.impactFrames.length, 6);
  assert.match(native, /eight authored weapon attack pose profiles/);
  assert.match(native, /own whole-pixel attack accent/);
  assert.match(native, /strike and riposte variants collapsed into the same pose/);
  assert.match(native, /Native sprite view did not preload 24 base poses, eight advance, eight retreat, six impact, eleven strike, eleven riposte, six school parry and six school\/weapon recovery textures/);
  assert.match(workflow, /tests\/native-weapon-pose-identity\.test\.cjs/);
  assert.match(workflow, /gladiator-weapon-attack-review-atlas-32x40\.png/);
  assert.match(workflow, /gladiator-school-attack-review-atlas-32x40\.png/);
  assert.match(exporter, /func _export_weapon_attack_review_atlas\(renderer\) -> int/);
  assert.match(exporter, /func _export_school_attack_review_atlas\(renderer, schools: Array\[String\]\) -> int/);
  assert.match(exporter, /renderer\.render_weapon_attack_frame\(fighter, 10, false, false\)/);
  assert.match(exporter, /renderer\.render_weapon_attack_frame\(fighter, 10, true, false\)/);
  assert.match(exporter, /WEAPON_ATTACK_CASES\.size\(\) != 8/);
});

test('pelvis-anchored legs follow torso motion and preserve foot contacts', () => {
  assert.match(renderer, /func _profile_leg_layout\(/);
  assert.match(renderer, /var waist_left := 14 \+ body_x/);
  assert.match(renderer, /waist_left - safe_width \+ 2 \+ rear_hip_sway/);
  assert.match(renderer, /waist_left \+ 2 \+ lead_hip_sway/);
  assert.match(renderer, /"farY": far_y/);
  assert.match(renderer, /"nearY": near_y/);
  assert.match(renderer, /"farFootFollow": far_foot_follow/);
  assert.match(renderer, /var far_foot_follow := back_foot_y - body_y \+ far_y_raw - far_y/);
  assert.match(renderer, /"nearFootFollow": near_foot_follow/);
  assert.match(renderer, /var near_foot_follow := front_foot_y - body_y \+ near_y_raw - near_y/);
  assert.match(renderer, /far_foot_follow, leg_height/);
  assert.match(renderer, /near_foot_follow, leg_height/);
  assert.match(renderer, /var hip_bottom_y := 24 \+ body_y/);
  assert.match(renderer, /var far_y_raw := leg_top_y \+ body_y \+ back_y \+ 1/);
  assert.match(renderer, /var near_y_raw := leg_top_y \+ body_y \+ front_y/);
  assert.match(renderer, /var far_y := mini\(far_y_raw, hip_bottom_y\)/);
  assert.match(renderer, /var near_y := mini\(near_y_raw, hip_bottom_y\)/);
  assert.match(native, /Upper thigh dropped below the pelvis bridge/);
  assert.match(renderer, /far_leg_y \+ 3/);
  assert.match(renderer, /near_leg_y \+ 4/);
  assert.match(renderer, /Bare-torso schools share this same single hip bridge/);
  assert.equal(renderer.split('_draw_profile_pelvis(data, palette, waist_left - 1, 22 + body_y').length - 1, 1);
  assert.match(native, /Rear thigh detached from the pelvis bridge/);
  assert.match(native, /Torso lift\/crouch shifted a planted ankle/);
  assert.match(native, /for anatomy_school in database.school_ids\(\)/);
  assert.match(native, /for anatomy_physique in anatomy_physiques/);
});

test('P285 is the unique latest menu handoff while P271/P272/P273/P274/P275/P276/P277/P278/P279/P280/P281/P282 remain historical', () => {
  assert.equal(latestHandoffPath, 'docs/ARGOS_HANDOFF_P285.md');
  assert.match(latestHandoff, /^# P285 — navigation icons and larger dossier portraits/);
  assert.match(latestHandoff, /claude\/menus-visual/);
  assert.match(latestHandoff, /normal-scale portrait inspection/);
  assert.ok(roadmap.includes('**P282 historical handoff supplement:** [docs/ARGOS_HANDOFF_P282.md]'));
  assert.match(p272Handoff, /^# P272 — native combat impact feedback/);
  assert.match(p273Handoff, /^# P273 — gladiator body-model pass/);
  assert.match(p274Handoff, /^# P274 — sequential P271→P272→P273 integration/);
  assert.ok(roadmap.includes('**P274 historical handoff supplement:** [docs/ARGOS_HANDOFF_P274.md]'));
  assert.ok(roadmap.includes('**P275 historical handoff supplement:** [docs/ARGOS_HANDOFF_P275.md]'));
  assert.ok(roadmap.includes('**P276 historical handoff supplement:** [docs/ARGOS_HANDOFF_P276.md]'));
  assert.ok(roadmap.includes('**P277 historical handoff supplement:** [docs/ARGOS_HANDOFF_P277.md]'));
  assert.ok(roadmap.includes('**P278 historical handoff supplement:** [docs/ARGOS_HANDOFF_P278.md]'));
  assert.ok(roadmap.includes('**P279 historical handoff supplement:** [docs/ARGOS_HANDOFF_P279.md]'));
  assert.ok(roadmap.includes('**P280 historical handoff supplement:** [docs/ARGOS_HANDOFF_P280.md]'));
  assert.ok(roadmap.includes('**P281 historical handoff supplement:** [docs/ARGOS_HANDOFF_P281.md]'));
  assert.match(p271Handoff, /^# P271 — arena status plate connector visibility/);
  assert.match(p271Handoff, /vertical row/);
  assert.match(p264Handoff, /^# P264 — Issue #4 legacy\/native Beast Hunt reconciliation/);
  assert.ok(roadmap.includes('**P271 historical handoff supplement:** [docs/ARGOS_HANDOFF_P271.md]'));
  assert.ok(roadmap.includes('**P272 historical handoff supplement:** [docs/ARGOS_HANDOFF_P272.md]'));
  assert.ok(roadmap.includes('**P273 historical handoff supplement:** [docs/ARGOS_HANDOFF_P273.md]'));
  assert.ok(roadmap.includes('**P264 historical handoff supplement:** [docs/ARGOS_HANDOFF_P264.md]'));
  assert.ok(roadmap.includes('**P260 historical handoff supplement:** [docs/ARGOS_HANDOFF_P260.md]'));
  assert.match(p259Handoff, /^# P259 — Primary weapon mastery uses compatible equipment/);
  assert.match(p259Handoff, /weaponMasteryDamage/);
  assert.ok(roadmap.includes('**P259 historical handoff supplement:** [docs/ARGOS_HANDOFF_P259.md]'));
  assert.match(p258Handoff, /^# P258 — Legacy equipment compatibility and combat loadout validation/);
  assert.match(p258Handoff, /normalize_fighter_loadout/);
  assert.ok(roadmap.includes('**P258 historical handoff supplement:** [docs/ARGOS_HANDOFF_P258.md]'));
  assert.match(p257Handoff, /^# P257 — Primary weapon attribute modifiers and matchup parity/);
  assert.match(p257Handoff, /primary weapon attribute modifiers/i);
  assert.ok(roadmap.includes('**P257 historical handoff supplement:** [docs/ARGOS_HANDOFF_P257.md]'));
  assert.match(p256Handoff, /^# P256 — Native Retiarius\/Laquearius action identity gap/);
  assert.match(p256Handoff, /Do not buff raw strength\/technique/);
  assert.ok(roadmap.includes('**P256 historical handoff supplement:** [docs/ARGOS_HANDOFF_P256.md]'));
  assert.match(p251Handoff, /^# P251 — Stage 2 track review sheets/);
  assert.match(p251Handoff, /78\/78/);
  assert.ok(roadmap.includes('**P245 historical handoff supplement:** [docs/ARGOS_HANDOFF_P245.md]'));
  assert.match(p245Handoff, /^# P245 — School-specific head and helmet silhouettes/);
  assert.ok(roadmap.includes('**P244 historical handoff supplement:** [docs/ARGOS_HANDOFF_P244.md]'));
  assert.match(p244Handoff, /^# P244 — School-specific riposte counterattacks/);
  assert.ok(roadmap.includes('preserve the historical docs/ARGOS_HANDOFF.md'));
});
