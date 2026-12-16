---
name: blood-laurel-visual-direction
description: Use when reviewing, designing or implementing Blood & Laurel gladiator sprites, armor, weapons, arena art, combat animations or visual effects in Godot.
---

# Blood & Laurel visual direction

Treat the root AGENTS.md as authoritative. **Domina is the primary visual reference for the whole product**, including menus, ludus, roster, progression, markets, HUD, arena staging, fighter proportions, pixel-art scale, atmosphere and combat effects. Aim for a recognizable closeness in the overall visual language, not just generic "pixel art" or readable silhouettes. Gladiatus informs progression/reward ideas only. All art, characters, interface and compositions must remain original; never copy Domina assets, icons, layouts or compositions.

## Whole-game visual target
- Review the game as a coherent set of screens: title/menu, villa/ludus, roster and fighter detail, skill trees, shops, arena preparation, live combat and results.
- Use a restrained Roman palette built around dark stone/iron, warm sand/parchment, muted bronze and deep house colors; maintain consistent panel framing, ornament, typography hierarchy, lighting and transitions. Prefer compact square-cut frames, thin bronze/iron borders and crisp inset edges over rounded modern cards; keep navigation and action controls low-profile and information-dense.
- Prioritize authored pixel-art character/environment shapes, compact purposeful interface layouts and arena compositions where fighters remain the immediate focal point.
- Reject vector-clipart silhouettes, glossy gradient-heavy UI, generic oversized cards, mobile-dashboard styling, photorealistic/high-resolution combat cutouts and gratuitous glows or particles.
- Use screenshots of Domina only as high-level visual reference; translate principles into original Blood & Laurel assets and layouts.

## Before editing
- Inspect the current game and actual relevant scripts/scenes.
- Prefer Ziva screenshots and live Godot context to assumptions from source alone.
- Identify the school, body profile, armor, helmet, offhand, weapon family, facing and combat phase affected.
- Decide whether an idea is only concept art or a real native Godot implementation.

## Character art constraints
- The legacy production fighter renderer builds native 32×40 pixel compositions. P246 Stage 2 Murmillo/Thraex combat animations are an approved separate exception: 64×64 cells with pivot (32,60), 96×64 extended attack cells, no rescaling and nearest-neighbour 2× display. Preserve that reframe and do not normalize the new attack sheets back to 32×40.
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