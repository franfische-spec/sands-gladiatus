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

## Exact-head verification — 2026-12-23

Tested code/test HEAD: `312e9bf968721568800c048d60a8c2c3233b8b19`.

- Game CI [51304881199](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881199): **success**, Ubuntu 9/9 and Windows 9/9.
- Godot Native CI [51304881198](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198): **success**, 55 successful steps, zero failures and one optional Godot diagnostics upload skipped. Godot 4.7.2 import/parse/boot, pixel-art contracts, Allegro validation, native save/combat/renderer suites, Stage 2, progression/mentorship, weapon proficiency/mastery, injury/save compatibility, beast rules/mitigation and the full school/weather audit passed. Native Arena/Ludus/UI captures, atlas export, Allegro atlas validation, frame-budget profiling, Windows/Linux desktop exports and artifact uploads completed.
- Sling-specific native tests covered old-save zero-default normalization, separate category/mastery, eight-stone capacity, stone consumption, manual ranged order, crossbow-only reload rejection, solo sidearm fallback and proficiency save/load round trip. Node contracts cover catalog, weather and UI wiring.
- Existing beast audit artifact [17651371383](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17651371383): 336 cells / 33,600 single-bout simulations, zero timeouts. It validates the preserved standard class starting-weapon paths, not sling-specific balance (Sagittarius and Bestiarius still use their existing default weapons in that audit).
- Arena frame-budget artifact [17651651103](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17651651103): Mesa llvmpipe software rendering. Warmed-window p95 was 16.67 ms for 1v1, 3v3 and 5v5. Warmed 5v5 p99 was 17.15 ms, max 23.57 ms, with four samples over 16.67 ms. First-window warm-up spikes reached 150.00 ms (1v1), 139.32 ms (3v3) and 149.20 ms (5v5). The CI environment could not set V-Sync. This is hosted software-renderer evidence, not certification of 60 FPS on the owner's GPU.
- Windows/Linux desktop export artifact [17649519863](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17649519863). Arena reviews: [1v1 17649619385](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17649619385), [3v3 17650756875](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650756875), [5v5 17650902434](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650902434). UI review [17650932480](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650932480); pixel atlas [17650283300](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17650283300); beast arena review [17649684411](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51304881198/artifacts/17649684411).
- The optional diagnostics upload was skipped; the native workflow itself completed successfully.

The exact-head CI proves the automated source/runtime/build contract. It does not replace manual owner-machine Windows/Linux playthrough, manual sling-control review or target-GPU profiling. Human/gladiator art remains paused and this branch adds no sling sprite or animation.
## Boundaries

- No PR, merge, release or main change.
- Keep human/gladiator art paused; this branch adds no sprite or animation asset.
- Do not touch P256 approval-gated specialist actions or Issue #14's chained Beast Hunt lifecycle.
- Next: inspect exact-head Game CI and Godot Native CI; repair failures without changing established bow/crossbow behavior; then record the exact test evidence here.
