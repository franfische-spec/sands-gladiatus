
## P265 — 2026-12-23 native solo three-stage Beast Hunt card (CI contract fixes in progress)

- Repository: franfische-spec/sands-gladiatus; isolated branch chatgpt/p265-native-chained-beast-hunt. Code/test commit before contract cleanup: d671f55e170ae47c4ac01da93dd347a77360d22d.
- Implemented a solo one-gladiator / three-stage native card using the P206 single-beast CombatSimulator per stage. Card persistence, fixed beast/weather snapshots, deterministic seeds, battle/RNG resume, order log, ammo ledger, exactly-once stage settlement, +4 HP + Medicus recovery, optional salve, partial stage rewards and completion-only champion purse are included.
- Initial CI runs Game CI [51316276494](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276494) and Godot Native CI [51316276394](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276394) failed on stale migration/roadmap source contracts and one P265 assertion checking persistence in the wrong file. Godot import/parse passed; later native lifecycle test steps were not reached.
- Team cards, legacy political/patronage/crowd reward adjustments, deterministic chain matrix and owner-machine playthrough remain open. No gameplay/balance constants or art were tuned.
- Next: complete contract and docs cleanup, rerun exact-head CI, then update Issue #14 and preserve its open state.

## P265 verification follow-up - 2026-12-23

- Current branch `chatgpt/p265-native-chained-beast-hunt` and remote HEAD: `3ec54c02e54938b134d45b9097832f1c456a0e8e` (`fix: make Beast Hunt save transitions transactional`). The earlier contract failures above are historical and resolved.
- Exact-head Game CI [51320764471](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51320764471) and Godot Native CI [51320764516](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51320764516) both passed. Rule bootstrap test `node --test tests/editor-agent-integrations.test.cjs`: 18/18 passed.
- Changed paths: `scripts/main.gd`, `tests/native-beast-hunt-migration-contract.test.cjs`, `CHANGELOG.md`, `docs/ARGOS_HANDOFF_P265.md`, `docs/ARGOS_HANDOFF.md`. Beast Hunt intermission advance and stage start now roll back in-memory state when their save fails; no save schema, reward, balance or art change. No playthrough or target-GPU profile claimed.
- Focused local checks after the change: `node --test tests/native-beast-hunt-migration-contract.test.cjs tests/editor-agent-integrations.test.cjs` passed 24/24; `git diff --check` passed. Godot was unavailable locally, and remote CI for this new HEAD is pending.
- Prometheor Auto-Delegate is on, but no connected participant can start and this chat lacks its required `setup` tool. A local read-only agent review is in progress. Issue #14 has not been changed.
- Next: verify exact-head Game CI and Godot Native CI, then add a native CampaignStore settlement/retry integration test for exactly-once rewards and state persistence.
