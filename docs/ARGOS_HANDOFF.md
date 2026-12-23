
## P265 — 2026-12-23 native solo three-stage Beast Hunt card (CI contract fixes in progress)

- Repository: franfische-spec/sands-gladiatus; isolated branch chatgpt/p265-native-chained-beast-hunt. Code/test commit before contract cleanup: d671f55e170ae47c4ac01da93dd347a77360d22d.
- Implemented a solo one-gladiator / three-stage native card using the P206 single-beast CombatSimulator per stage. Card persistence, fixed beast/weather snapshots, deterministic seeds, battle/RNG resume, order log, ammo ledger, exactly-once stage settlement, +4 HP + Medicus recovery, optional salve, partial stage rewards and completion-only champion purse are included.
- Initial CI runs Game CI [51316276494](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276494) and Godot Native CI [51316276394](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276394) failed on stale migration/roadmap source contracts and one P265 assertion checking persistence in the wrong file. Godot import/parse passed; later native lifecycle test steps were not reached.
- Team cards, legacy political/patronage/crowd reward adjustments, deterministic chain matrix and owner-machine playthrough remain open. No gameplay/balance constants or art were tuned.
- Next: complete contract and docs cleanup, rerun exact-head CI, then update Issue #14 and preserve its open state.
