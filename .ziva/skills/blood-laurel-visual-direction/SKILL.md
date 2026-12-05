---
name: blood-laurel-visual-direction
description: Use when reviewing, designing or implementing Blood & Laurel gladiator sprites, armor, weapons, arena art, combat animations or visual effects in Godot.
---

# Blood & Laurel visual direction

Treat the root AGENTS.md as authoritative. The visual target is an original Roman arena game with Domina-like clarity and atmosphere, not copied assets.

## Before editing
- Inspect the current game and actual relevant scripts/scenes.
- Prefer Ziva screenshots and live Godot context to assumptions from source alone.
- Identify the school, body profile, armor, helmet, offhand, weapon family, facing and combat phase affected.
- Decide whether an idea is only concept art or a real native Godot implementation.

## Character art constraints
- Production fighters are native 32×40 pixel compositions.
- Preserve the 16-school identities, strong outline and readable silhouette at gameplay scale.
- Use restrained material ramps and deliberate pixels for plate, scale, mail, leather, skin and cloth.
- Keep head, torso, arms, weapon and feet readable as separate forms.
- Never paste a generated high-resolution image into the combat layer or blur a sprite to hide shape problems.
- Generated images are references only. Rebuild approved designs on the native pixel grid and verify the rendered atlas.

## Combat and animation
- Check anticipation, active strike, contact, recoil, balance loss, fall and recovery separately.
- Weapon trails must be weapon-family-specific and remain subordinate to the weapon and target.
- Movement must show foot lift, plant, body weight shift and recovery; do not equate more frames with better animation.
- Review both directions and different physiques; ensure the animation does not slide or float.

## Verification
- Use Ziva to launch scenes, send input and capture actual screenshots/errors.
- Do not claim the full-game Playtest Agent was used from an external MCP client; use its in-app flow when available.
- After production changes, run Godot native tests, renderer atlas export, Allegro atlas validation and desktop export through CI.
- Never claim 60 FPS sustained until rendered frame-time evidence meets the project's p95 requirement.