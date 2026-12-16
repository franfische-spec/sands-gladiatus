'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const sprites = JSON.parse(fs.readFileSync(path.join(root, 'data/sprites.json'), 'utf8'));
const fighter = fs.readFileSync(path.join(root, 'scripts/pixel_fighter.gd'), 'utf8');
const renderer = fs.readFileSync(path.join(root, 'scripts/pixel_template_renderer.gd'), 'utf8');
const native = fs.readFileSync(path.join(root, 'tests/godot_native_test.gd'), 'utf8');
const combat = fs.readFileSync(path.join(root, 'scripts/combat_simulator.gd'), 'utf8');
const project = fs.readFileSync(path.join(root, 'project.godot'), 'utf8');

test('locomotion has an eight-frame authored gait independent from the 24 combat poses', () => {
  const frames = sprites.templates.locomotionFrames;
  assert.equal(sprites.templates.frames.length, 24, 'combat atlas remains a 24-pose contract');
  assert.equal(frames.length, 8, 'walking has eight authored poses');
  assert.ok(frames.every(frame => frame.weaponPose === 'guard'), 'walk poses keep weapons in a non-striking guard');
  assert.ok(new Set(frames.map(frame => [frame.backX,frame.frontX,frame.backKnee,frame.frontKnee,frame.backFootY,frame.frontFootY].join(':'))).size >= 7, 'walking needs multiple distinct whole-pixel footfall poses');
  assert.ok(frames.some((frame,index) => index > 0 && frame.backFootY !== frames[index-1].backFootY), 'rear foot must lift and settle during the cycle');
  assert.ok(frames.some((frame,index) => index > 0 && frame.frontFootY !== frames[index-1].frontFootY), 'lead foot must lift and settle during the cycle');
  for (const frame of frames) {
    for (const key of ['backX', 'frontX', 'backKnee', 'frontKnee', 'backFootY', 'frontFootY', 'weaponArmY', 'supportArmY', 'torsoLean']) {
      assert.ok(Number.isFinite(frame[key]), `locomotion descriptor is missing numeric ${key}`);
    }
  }
});

test('the pixel renderer accepts a pose override without changing the combat atlas indexing', () => {
  assert.match(renderer, /func render_frame\(fighter: Dictionary, frame_index: int, rival: bool = false, pose_override: Dictionary = \{\}\)/);
  assert.match(renderer, /pose_override if not pose_override\.is_empty\(\) else frames\[normalized_index\]/);
  assert.match(fighter, /var locomotion_frames: Array = sprite_catalog\.get\("templates", \{\}\)\.get\("locomotionFrames", \[\]\)/);
  assert.match(renderer, /func locomotion_frame_descriptor\(fighter: Dictionary, frame_index: int, retreat: bool = false\) -> Dictionary/);
  assert.match(renderer, /func render_locomotion_frame\(fighter: Dictionary, frame_index: int, retreat: bool = false, rival: bool = false\) -> Image/);
  assert.match(renderer, /frame\["locomotionPhase"\] = "retreat" if retreat else "approach"/);
  assert.match(renderer, /if str\(frame\.get\("weaponPose", "guard"\)\) == "guard" and not frame\.has\("locomotionPhase"\)/);
  assert.match(renderer, /if BEAST_RULES_SCRIPT\.is_beast_actor\(fighter\):\s*return frame/);
  assert.match(fighter, /renderer\.render_locomotion_frame\(fighter_data, locomotion_index, false, rival_tint\)/);
  assert.ok(fighter.includes('return [24, 25, 26, 27, 28, 29, 30, 31]'));
  assert.match(fighter, /normalized in \["idle", "guard", "approach", "retreat"\]/);
});

test('retreat uses eight guarded reverse-step poses and stays separate from a dodge', () => {
  const frames = sprites.templates.retreatFrames;
  assert.equal(frames.length, 8, 'backpedaling has eight authored poses');
  assert.ok(frames.every(frame => frame.weaponPose === 'guard'), 'retreat keeps the weapon in guard');
  assert.ok(frames.every(frame => frame.torsoLean < 0), 'retreat shifts weight away from the opponent');
  assert.match(fighter, /var retreat_frames: Array = sprite_catalog\.get\("templates", \{\}\)\.get\("retreatFrames", \[\]\)/);
  assert.match(fighter, /renderer\.render_locomotion_frame\(fighter_data, retreat_index, true, rival_tint\)/);
  assert.match(fighter, /renderer\.render_locomotion_frame\(fighter_data, source_frame - base_frames\.size\(\), false, rival_tint\)/);
  assert.ok(fighter.includes('return [32, 33, 34, 35, 36, 37, 38, 39]'));
  assert.match(fighter, /normalized in \["idle", "guard", "approach", "retreat"\]/);
  assert.ok(combat.includes('actor["phase"] = "retreat"'), 'continuous retreat has its own combat phase');
  assert.ok(combat.includes('defender["phase"] = "evade"'), 'brief evasions keep their separate phase');
  assert.match(native, /Sustained retreat did not select and loop its dedicated eight-frame backpedal track/);
  assert.match(native, /Backpedal pose did not lean away from a right-facing opponent/);
});

test('approach animation uses a fluid stance-aware cadence rather than a slow-motion gait', () => {
  assert.doesNotMatch(fighter, /elif pose == "approach":\s*normalized = "idle"/);
  assert.match(fighter, /animation_phase in \["approach", "retreat"\][\s\S]*?return 0\.70[\s\S]*?return 0\.66[\s\S]*?return 0\.63/);
  assert.match(fighter, /"wide":[\s\S]*?return 0\.60/);
  assert.match(fighter, /"ranged":[\s\S]*?return 0\.58/);
  assert.doesNotMatch(fighter, /animation_phase in \["approach", "retreat"\][\s\S]*?return 0\.1[6-9]/);
  assert.match(fighter, /func _stance_locomotion_profile\(\) -> Dictionary/);
  assert.match(fighter, /var gait_key := "locomotionFrames" if animation_phase == "approach" else "retreatFrames"/);
  assert.match(fighter, /renderer\.locomotion_frame_descriptor\(fighter_data, frame_cursor, animation_phase == "retreat"\)/);
  assert.match(fighter, /renderer\._physique_profile\(fighter_data, kit\)/);
  assert.match(fighter, /renderer\._stance_profile\(fighter_data, kit\)/);
  assert.match(fighter, /var back_contact_y := int\(gait_frame\.get\("backY", 0\)\)/);
  assert.match(fighter, /var front_contact_y := int\(gait_frame\.get\("frontY", 0\)\)/);
  assert.match(fighter, /foot_x = 32\.0 - foot_x/);
  assert.doesNotMatch(fighter, /var foot_x := 9\.0 if frame_cursor == 2 else 23\.0/);
  assert.match(fighter, /"approach":[\s\S]*?target = Vector2\(forward \* float\(locomotion_profile\.get\("advance", 0\.28\)\), 0\.08\)/);
  assert.match(fighter, /"retreat":[\s\S]*?target = Vector2\(-forward \* float\(locomotion_profile\.get\("retreat", 0\.22\)\), 0\.12\)/);
  assert.match(native, /Mobile, hunting and planted-wide schools did not retain distinct forward footwork distances/);
  assert.match(native, /Ranged footwork did not favor a restrained advance and longer guarded backpedal/);
  assert.match(fighter, /return target \* impact_emphasis/);
  assert.match(native, /walking track/);
  assert.match(native, /Walking cadence fell below the fluid 13–19 fps locomotion target/);
  assert.match(native, /Walking lean did not reverse for a left-facing gladiator/);
});

test('each school stance and recruit physique changes its authored gait', () => {
  assert.match(renderer, /func _gait_profile\(fighter: Dictionary, kit: Dictionary\) -> Dictionary/);
  for (const profile of ['pressing','bladed','wide','mobile','hunter','compact','ranged']) {
    assert.match(renderer, new RegExp('"' + profile + '":?'));
  }
  assert.match(renderer, /var arm_swing := int\(profile\.get\("armSwing", 0\)\)/);
  assert.match(renderer, /var foot_lift := int\(profile\.get\("footLift", 0\)\)/);
  assert.match(native, /School-specific gait profiles collapsed into the same pixel composition/);
  assert.match(native, /Lean and heavy recruit physiques did not produce different locomotion weight/);
});

test('Godot native tests compare the rendered lower-body pixels throughout the gait', () => {
  assert.match(native, /var locomotion_descriptors: Array = database\.sprites\.get\("templates", \{\}\)\.get\("locomotionFrames", \[\]\)/);
  assert.match(native, /Adjacent locomotion gait frames %d and %d do not visibly change their leg and foot placement/);
  assert.match(native, /Walking animation did not advance at the expected 60 Hz render-step cadence/);
});


test('Godot runtime and combat physics target 60 updates per second', () => {
  assert.match(project, /^run\/max_fps=60$/m);
  assert.match(project, /^common\/physics_ticks_per_second=60$/m);
  assert.match(native, /Native runtime is not capped at the 60 FPS presentation target/);
  assert.match(native, /Native combat physics is not configured for 60 ticks per second/);
});


test('fighter preview viewports do not redraw static portraits every frame', () => {
  const view = fs.readFileSync(path.join(root, 'scripts/fighter_sprite_view.gd'), 'utf8');
  assert.match(view, /viewport\.render_target_update_mode = SubViewport\.UPDATE_WHEN_VISIBLE if animated else SubViewport\.UPDATE_ONCE/);
});


test('stagger is a finite reaction that holds its terminal frame instead of looping', () => {
  assert.match(fighter, /animation_loops = normalized in \["idle", "guard", "approach", "retreat"\]/);
  assert.match(native, /Native stagger did not select its finite balance-loss track/);
  assert.match(native, /Native stagger wrapped back upright instead of holding its terminal reaction pose/);
});
