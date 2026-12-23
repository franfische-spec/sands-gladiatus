# P265 — Native solo three-stage Beast Hunt card

Date: 2026-12-23  
Repository: franfische-spec/sands-gladiatus  
Branch: chatgpt/p265-native-chained-beast-hunt  
Base: P264 documentation head 9e4c9f891710b89d77f163bf9bf3eb7e4c06d979  
Code/test head before contract cleanup: d671f55e170ae47c4ac01da93dd347a77360d22d

## Scope and implementation

P265 adds a first playable solo one-gladiator / three-stage Beast Hunt card. It composes the existing P206 native one-beast Arena controller; it does not change the standalone one-bout simulator's combat equations.

- The card locks the selected gladiator, three ordered region-scaled beast snapshots and one weather snapshot at acceptance. Renown unlock remains 160; no entry fee was invented because the legacy mode has no fee field.
- Intermission advancement and stage-start saves restore the previous campaign state on persistence failure, leaving the stage retryable instead of stranded without a live bout.
- Each stage has a deterministic seed. The active campaign state stores the card, bounded history, stage results, unique settled IDs, accepted Arena orders, ranged ammo/loaded ledger, live battle dictionary, exact Godot RNG state and elapsed checkpoint.
- The running battle is saved at approximately one simulated second and after a manual Arena Command order. Startup restores the battle and RNG state; if the first snapshot does not yet exist, the accepted fixed stage is rebuilt from the same seed and opponent snapshot.
- After each successful single-fighter stage, apply the legacy +4 HP victory heal. Before stages 2 and 3 only, apply base 15% max HP recovery plus 5 percentage points per Medicus level, capped at 50%; the final victory receives +4 HP but has no following inter-stage recovery. Existing salves remain an optional intermission consumable.
- Each stage's denarii/renown reward is settled once with mode multipliers 1.6×/1.5× and stored region reward scalar. The 85-denarii champion purse/final renown bonus is paid only after three wins. Previous stage rewards remain after a later loss or voluntary forfeit.
- Ammunition/loaded state carries into the next bout. The same native CombatSimulator path resolves watched and quick combat, with the same 80-second time cap. Timeout is a stage loss.
- Normal standalone beast challenges and other Arena starts are blocked while a chained card is active.

## Explicit limitations

- P265 is solo-only. Team cards, per-member recovery, team casualties/replacement and watched/team settlement parity remain open.
- Political/patronage/crowd reward additions from the full legacy settlement are not included in this first slice. Current payout uses the legacy base multipliers and stored region reward scalar. No entry fee exists in the source rule.
- No new chained balance matrix is included yet. P255/P257 standalone win rates are not chained card clear rates.
- Native automation must pass exact-head CI. Owner-machine rendered Windows/Linux playthrough and target-GPU frame profiling remain separate.
- No character art, sprites, animations, renderer, base stats, weapon damage or balance coefficients changed.

## Code and test commits

- Card state machine and native lifecycle test: 514909c89abb2b4bee8e956505d07d7c4c1069a3.
- Campaign card persistence: 3389757f8491d425d2c98985a4b2bce787610b75.
- Fixed stage snapshots and recovery log: b176bbac1ce88a425dc5d4ae0d04136604961ba2.
- Arena integration: 1e37dbe5f85d104b3263dda159c709c6cff71f40.
- Save/resume and recovery regression updates: 7109e5d4c048ed46da359616cc6576b345824356.
- Shared watched/quick beast timeout: b0f2891b1d14c8c849f22b0e0a1e96cce26a39ee.
- CI triggers and source/native contract updates: d671f55e170ae47c4ac01da93dd347a77360d22d.

## Initial exact-head CI findings

- Game CI [51316276494](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276494) failed on both Ubuntu and Windows: 779/787 passed. Failures exposed stale migration assertions that still required no native stage controller, latest-handoff assertions that still named P262, and a missing P264 supplement linked by the Roadmap.
- Godot Native CI [51316276394](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51316276394) imported/parsed the project successfully, then its early Node source-contract step failed before the new native card lifecycle test could run. The first reported contract issues were the same stale migration/roadmap assertions plus one P265 assertion that checked activeArenaCard in the card script instead of CampaignStore.
- Those CI runs validate only code/test head d671f55e170ae47c4ac01da93dd347a77360d22d; they are recorded as failures and are not accepted verification.

## Next actions

1. Add native CampaignStore settlement/retry integration coverage for exactly-once rewards, XP, record, ammo and card history; current local checks only enforce transition rollback source contracts.
2. Preserve team/reward parity and manual owner-machine review as open work. No issue was edited in this checkpoint.

## Verification follow-up — 2026-12-23

- The initial failures above are historical and were resolved in follow-up contract/docs commits. The current remote HEAD is `3285bda716cb44b074eb89a7b5e2981cbc188044`; the local checkpoint tree contains the same rollback fix and corrected source regression.
- Intermediate exact-head runs Game CI [51335223631](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335223631) and Godot Native CI [51335223632](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335223632) failed on a stale test expectation (`P265 -` vs the document's `P265 —`); that source contract is now corrected.
- Final exact-head Game CI [51335725594](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335725594) and Godot Native CI [51335725677](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51335725677) passed. No runtime visual playthrough or target-GPU profiling is claimed.
- Rule bootstrap contract: `node --test tests/editor-agent-integrations.test.cjs` passed 18/18 tests locally.
- Prometheor reports Auto-Delegate on, but no connected agent can start; its required `setup` tool is absent from this chat. The local read-only agent review found no concrete state-machine defect in a quick pass and recommended deeper CampaignStore settlement/retry coverage.
- The fix changes Beast Hunt save-failure handling and adds source coverage; it does not change save schema, payout/balance values, art, PRs or external issues. Local focused Node checks passed 24/24 (`native-beast-hunt-migration-contract` and `editor-agent-integrations`); Godot is not installed/available in this shell.
