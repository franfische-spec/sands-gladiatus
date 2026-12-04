# Save Compatibility and Migration Rules

This document is based on inspection of the recovered Iteration 07 archive. Re-check it against the source whenever persistence changes.

## Current persistence mechanism
- Browser/Electron renderer storage key: `blood-and-laurel-save-v1`.
- State is serialized as JSON through `localStorage`.
- There is no separate, explicit numeric schema-version field in the recovered state. Compatibility is handled by normalizing defaults and validating nested fields during load.
- If parsing or normalization throws, the loader logs a warning and starts from a new default state; this fallback should be improved before release so players are not silently left without recovery options.

## Current top-level state areas
The recovered default state includes day/economy/morale/renown/progression, selected arena mode and region, upgrades, settings, lanista progression, Doctore progression, politics, inventory, judgment, mythology, deterministic market seed and stock, recruit offers, roster filters, fighters, active run, last result, and event log.

## Fighter state areas
Fighters include stable IDs, names, archetype, class, combat attributes, health, level/XP, equipment, class skills, skill points, training focus, injury duration, scars, injury history, barracks bonds, practice days, fallen status, record, loyalty/fear, and family/freedom/execution flags.

## Existing normalization behavior
The recovered loader already merges default settings and upgrades, validates selected mode/region, clamps many progression values, normalizes lanista and Doctore skills, validates political stances, limits judgment history, normalizes mythology state, validates rare recruit offers, maps legacy class/gear values, clamps fighter attributes/health, filters known skills, limits scars and injury history, bounds relationship affinity, normalizes loyalty/fear, and repairs active combat state after loading.

## Rules for future schema changes
1. Introduce an explicit `schemaVersion` before the next substantial persistence expansion; keep the current v1 key readable during transition.
2. Use ordered, idempotent migrations (`v1 → v2 → v3`) before normalization. A migration must be safe to run more than once.
3. Never replace an unreadable or partially valid save without first preserving the original payload or offering a recovery/export path.
4. Keep stable entity IDs; do not use array indices as long-term identity.
5. Clamp numeric values and validate enums, arrays, nested objects, and references to existing entities.
6. Bound event/relationship histories or archive summaries so endless campaigns do not grow saves without limit.
7. Add fixtures for representative old saves and round-trip tests for every migration.
8. Test corrupted JSON, missing fields, unknown enum values, duplicate IDs, dangling relationship references, and oversized history.
9. Keep browser and Electron save namespaces clearly separated or provide an explicit import/export flow.
10. Never claim backward compatibility without testing actual legacy fixtures.

## Phase 01 implications
Gladiator identity, personality, and motivations must be added through a migration that preserves current loyalty, fear, scars, injury history, bonds, equipment, skills, Doctore assignment, and active arena state. Do not make a new fighter model that discards or duplicates these fields.