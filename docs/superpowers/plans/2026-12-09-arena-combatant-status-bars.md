# Arena Combatant Status Bars Implementation Plan

**Goal:** Make each combatant's remaining health and stamina readable during live 1v1, 3v3 and 5v5 Arena fights.

**Architecture:** Add a render-only Control overlay above fighter sprites. ArenaStage feeds it live actor dictionaries and current screen positions; the overlay clamps resource ratios and draws compact pixel-crisp bars. No combat calculations or character assets change.

**Tech Stack:** Godot 4.7.2 GDScript, Node.js source contracts, existing Godot Native CI.

**Spec:** Existing Arena handoff direction in docs/ARGOS_HANDOFF.md (combat readability and arena/training usability).

## Global Constraints

- Godot 4.7.2 remains the only production runtime.
- Preserve simulation, reward, school-stat, save and equipment values.
- Do not edit or generate human/gladiator sprites, portraits, anatomy or animation.
- Preserve mouse/input behavior and 60 FPS profiling instrumentation.
- Keep Beast Hunt multi-stage recovery/economy/save changes owner-gated.

## Review Focus

- Zero or malformed maximum resources produce an empty bar, never division errors.
- Overfilled or negative resources clamp to 100% or 0%.
- Bars track lane movement and fighter pose offsets rather than stale actor snapshots.
- The overlay renders above 1v1 and team sprites without intercepting Arena input.
- Clearing/replacing a fight removes stale status bars.
