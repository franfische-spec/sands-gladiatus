# Blood & Laurel — P233 handoff supplement

**Checkpoint date:** 2026-12-10  
**Project branch:** `argos/p228-lanista-progression`  
**PR:** [#31](https://github.com/franfische-spec/sands-gladiatus/pull/31), draft/open/unmerged  
**Last exact source/test verification head:** `fbe96c89e7a78f99f3db83fd9ce4f79a626fb1f2` (subsequent commits are documentation-only)

This is the newest continuation supplement. The historical `docs/ARGOS_HANDOFF.md` has grown to ~427 KB and GitHub's contents update wrapper rejected a full-file append. Preserve that historical file; read this supplement alongside its latest section. The current roadmap links here.

## P233 — complete

- Added seven persisted proficiency tracks: `sword`, `spear`, `bow`, `crossbow`, `dualWield`, `unarmed`, `disarm`; 0–100 points, ten ranks and a 0–5 award cap.
- Category derives from equipped main weapon; eligible Dimachaerus/Samurai sidearm setups use dual-wield. Offhand-only and truly unarmed categories follow legacy behavior.
- Each deliberate attack attempt grants one point, even when parried/evaded. Waiting, movement and passive damage grant none.
- Applied legacy `1 + rank × 0.1` to each learned native and borrowed passive with per-passive floor rounding. Kept Doctore Tactical Lessons separate and unscaled.
- Added `weaponMasteryDamage` to native combat damage and the seven-track dossier panel.
- Preserved existing skill IDs and cross-school state; CampaignStore normalizes and persists proficiency through saves.
- Added Node contracts and `tests/combat_proficiency_native_test.gd`: categories, rank/caps, award API, melee action award, dual-wield direct damage, native/borrowed scaling, Doctore separation and actual JSON disk save/load.
- Wired tests into `.github/workflows/godot-native.yml`.

**Known limitation:** the continuous native combat engine has no disarm move. The disarm track is normalized/displayed and the generic award API supports it, but no passive XP is granted. Wire awards when a native disarm action is designed.

## Verification

- Godot Native CI [48461400920](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48461400920) passed on exact source/test head `fbe96c89e7a78f99f3db83fd9ce4f79a626fb1f2`: Godot 4.7.2 import/parse/boot, all native data/save/combat/progression tests including proficiency disk round-trip, Allegro bitmap/alpha and atlas validation, configured Arena/Ludus/UI captures, Windows/Linux exports and uploads. Optional diagnostics upload was skipped. The earlier feature-only run [48460797122](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48460797122) also passed.
- Game CI [48461401241](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48461401241) remains red only on nine paused human/gladiator art contracts: 687/696 passed on both Ubuntu and Windows. The P233 and Prometheor-rule tests pass. No human/gladiator art or paused visual contract was changed.
- After `fbe96c89e7a78f99f3db83fd9ce4f79a626fb1f2`, only documentation files (`ROADMAP.md`, `CHANGELOG.md` and this supplement) were edited; no game source or test code changed.
- CI captures are not a manual desktop playthrough or a p95 60 FPS measurement; both remain pending.

## Prometheor and rule bootstrap

The 15-Nov-2026 owner rule is now in `AGENTS.md` and `docs/CONTINUITY_PROTOCOL.md`; `docs/EDITOR_AGENT_INTEGRATION.md` contains the live state and `tests/editor-agent-integrations.test.cjs` enforces it.

Latest settings snapshot: orchestration `on`, limit takeover `on`; ChatGPT access `tasks` / mode `auto`; OpenCode access `tasks` / mode `ask` but OpenCode is not in the live agent list; Argos access `off`, listed as scheduled. An owner-confirmation link to enable `Let Argos give tasks` was issued in chat. Do not delegate to Argos until the owner confirms and a fresh `list_agents` shows it ready. OpenCode must send `Connect to Prometheor.` from its own fresh project chat. No coding worker was available, so P233 was implemented directly; no delegation is claimed.

The Prometheor owner rule could not be saved to account Memory in this session because the Memory save capability was blocked while the Prometheor integration was active. It is durable in the repository instructions; the owner should also paste it into ChatGPT Custom Instructions if it must apply outside this repository.

## Next

1. Confirm `Let Argos give tasks` using the link already provided in chat; then re-check `list_agents`.
2. Connect OpenCode from its own fresh project chat with `Connect to Prometheor.`.
3. Continue relationship-history and bond-driven morale/combat work without duplicating mentorship or skill state.
4. Keep human/gladiator art paused. Leave disarm XP dormant until a native disarm action is designed.
5. Complete a manual desktop playthrough and measured p95 60 FPS profiling.
6. Keep PR #31 draft/unmerged; do not merge without owner approval.
