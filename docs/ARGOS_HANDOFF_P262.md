# P262 — Restore the native sling ranged family

**Date:** 2026-12-23  
**Repository:** franfische-spec/sands-gladiatus  
**Branch:** chatgpt/p262-sling-ranged-integration  
**Base:** P261 audit HEAD 3f568e46886bc62661b83ac7a90fedfbb0612ee7.

## Purpose

Restore weightedSling and leadSling as mid-range projectile weapons in the canonical Godot 4 runtime. Keep their identity distinct from bows and crossbows.

## Implementation

- Mark both native equipment entries as weaponType sling; retain their existing school restrictions and stat modifiers.
- Add an eighth, ten-rank sling proficiency category. Missing historical values normalize to zero; no save-schema migration is required.
- Use a distinct continuous-combat profile: range 66–222, base interval 1.34 seconds, damage scale 1.0, and eight stones per bout. Every shot consumes one stone; slings have no reload order.
- When solo-duel ammunition is exhausted, a compatible sidearm is drawn or the fighter falls back to unarmed combat.
- Arena Command ranged/sidearm orders and the duel ammunition HUD recognize slings.
- Add independent bounded sling drift in all seven native weather states.
- Sling attacks use the generic damage skill channel. Bow/crossbow-only passives and ranged signatures remain exclusive to their weapon families.
- Bow/crossbow profiles and existing behavior remain unchanged. No fighter base stats, art assets, animation tracks, economy or save schema changed.

## Tests

Native coverage includes the zero-default old-save path, separate category/mastery, ammunition capacity and consumption, manual ranged order, reload rejection, sidearm fallback and save round trip. Node contracts cover weapon catalogue typing, profile, ammunition, weather and UI wiring.

Exact-head verification checkpoint:
- Game CI [51304881199](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881199) passed on Ubuntu and Windows for code/test HEAD `312e9bf968721568800c048d60a8c2c3233b8b19`.
- Godot Native CI [51304881198](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198) remains in progress on the same HEAD. Import/parse, boot, pixel-art contracts, Allegro, native data/save/combat/renderer, Stage 2, Lanista/Doctore/mentorship, weapon proficiency/mastery, injury/save, beast controller and mitigation checks passed; the single-beast school/weather matrix is currently running. Captures, profiling and desktop exports are still pending.
- Hosted CI output does not replace owner-machine playtesting or target-GPU profiling. Hosted CI output does not replace owner-machine playtesting or target-GPU profiling.

## Boundaries

- No PR, merge, release or main change.
- Keep human/gladiator art paused; this branch adds no sprite or animation asset.
- Do not touch P256 approval-gated specialist actions or Issue #14's chained Beast Hunt lifecycle.
- Next: inspect exact-head Game CI and Godot Native CI; repair failures without changing established bow/crossbow behavior; then record the exact test evidence here.
