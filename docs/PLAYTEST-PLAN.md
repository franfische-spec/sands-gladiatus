# Gameplay Playtest Plan

Use this checklist after the source is imported and the app can be launched. Record version/commit, platform, campaign age, setup, and reproducible steps for every finding.

## Core ludus loop
- [ ] Start a new house and complete the first recruit/train/equip/fight/recover cycle.
- [ ] Confirm denarii, food, morale, renown, XP, and rewards change consistently.
- [ ] Compare each arena mode's opponent count, recovery, danger, and reward profile.
- [ ] Verify regional unlocks and region-specific prices/rivals.
- [ ] Confirm market stock rotation is deterministic for the same seed/day/region.

## Gladiator lifecycle
- [ ] Recruit, train, equip, injure, recover, and level multiple gladiators.
- [ ] Appoint a Doctore and verify the instructor leaves the active roster as intended.
- [ ] Verify pupils gain experience and Doctore specializations have visible effects.
- [ ] Form friendships/rivalries and verify reciprocal persistence and discipline effects.
- [ ] Test severe injuries, scars, retirement/freeing/execution, and chronicle retention.
- [ ] Confirm loyalty/fear changes have understandable causes and bounded effects.

## Combat
- [ ] Run autonomous combat across every standard school and arena mode.
- [ ] Exercise direct commands after unlocking Arena Command.
- [ ] Test low-health behavior, guard/recovery loops, armor, evasion, criticals, and class techniques.
- [ ] Verify defeat, victory, draw/edge cases, and reload during an active bout.
- [ ] Check animation, blood settings, reduced motion, and damage-number settings.

## Household, ethics, and mythology
- [ ] Test every judgment option and verify its cost, state changes, and chronicle entry.
- [ ] Verify family reunification upkeep and income over multiple days.
- [ ] Verify cruelty consequences affect witnesses rather than only the target.
- [ ] Test shrine construction, offerings, favor caps, blessings, and divine-event cadence.
- [ ] Verify mythology history remains bounded and old saves receive defaults.

## Persistence and long campaigns
- [ ] Save/reload after each major gameplay subsystem changes state.
- [ ] Reload during an active arena run and confirm combat resumes safely.
- [ ] Load a legacy save missing recent fields.
- [ ] Test corrupted and partially missing save data without destructive overwrite.
- [ ] Run a long campaign and monitor performance, save size, event history, and relationship references.

## Presentation and accessibility
- [ ] Check supported desktop resolutions and narrow-window behavior.
- [ ] Navigate core flows with keyboard only.
- [ ] Verify focus visibility, readable contrast, and clear disabled/selected states.
- [ ] Test reduced motion, compact UI, themes, animation speed, and blood intensity.
- [ ] Check for missing assets, remote dependencies, layout overflow, and clipped text.

## Reporting template
- Build/commit:
- Platform and resolution:
- Campaign day / relevant state:
- Steps to reproduce:
- Expected result:
- Actual result:
- Frequency:
- Save fixture available (sanitized):
- Screenshot/video: