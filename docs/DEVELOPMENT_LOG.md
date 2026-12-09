## P229 — Mutually exclusive Household training policy — 2026-12-09

- Added Yard Prefect as the faster-training alternative to House Steward. It requires Quartermaster rank I and Lanista level 4; each rank reduces the number of weekly facility sessions needed to improve an assigned fighter by one, with a four-session minimum.
- Each Yard Prefect rank consumes one extra food per trainee completing that week's supervised facility drill. When the household cannot pay, that fighter's progress pauses and the extra food is not taken.
- House Steward and Yard Prefect are a one-time exclusive policy choice. The native Lanista screen explains the lock after one is selected.
- Extended the Lanista native suite and Node contracts to cover both selection directions, the training floor, resource payment and the no-food case.
- Verification against exact source head `f2f2577dd4eea34aff090d64f26c96751bba63f4`: 11 targeted source-consistency checks passed. No GitHub Actions run/status was surfaced for this P229 head; exact-head Godot Native CI remains pending. Local Godot is not installed and the public Git clone could not resolve GitHub DNS, so neither the native GDScript suite nor the Node test runner was executed locally. No manual playtest is claimed.

## P228 — Native Lanista progression port — 2026-12-09

- Added `scripts/lanista_progression.gd` with the existing eight disciplines grouped into Command, Household and Influence; safe save normalization; rank/prerequisite/level checks; XP thresholds; and one doctrine point per Lanista level.
- Added a native Lanista doctrine view from the Skill Trees screen. Doctrine purchases are disabled during live bouts and persist through `CampaignStore`.
- Connected all eight effects: Arena Command unlocks direct orders; Tactician/Field Commander improve fighter combat values; Field Medic and House Steward affect weekly recovery/upkeep; Patron Network and Voice of the Crowd improve bout purse/renown; Quartermaster discounts market/equipment purchases.
- Added native and Node contract tests; CI now captures the actual `lanista-doctrines.png` screen at 1600×900.
- Exact-head Godot Native CI [48413207575](https://github.com/franfische-spec/sands-gladiatus/actions/runs/48413207575) passed on `1eb2c57d6b68dbb0f6ac844527fc8c17c75dc92d` (236/236 Node contracts, dedicated Lanista native regression, full native captures and Windows/Linux exports).
- Scope is a Godot parity port of the legacy eight skills, not the complete expansion. Personnel specializations and stronger strategic trade-offs remain open. Gladiator art remains paused.

## Stable lane-based perspective scale — 2026-12-07

- Added a deterministic uniform scale gradient across team lanes, from 0.92× at the rear to 1.08× at the front. It is applied consistently rather than animated, preserving stable pixel edges and preventing scale shimmer.
- Repositioned scaled sprites from the floor anchor, and retained floor-based z-order so feet remain planted and nearer actors draw over rear actors.
- Added native perspective assertions for scale ordering, aspect ratio, exact foot contact tolerance and depth sort; wired a Node contract into CI.
- Reviewed updated 3v3/5v5 sequence strips. Depth reads a little more clearly, but gladiator sprites still need a separate full-screen readability/scale pass.
- Full Godot 4.7.2/native, Allegro, atlas, 3v3/5v5/sequence/UI and Windows/Linux CI passed (run 47810035146; commit bf5bc8e3).



## Retiarius support-side manica correction — 2026-12-08

- The P189 follow-up exposed that the Retiarius' support-side heavy manica bands were placed too close to the trident hand and hidden by the weapon arm. Moved the three bands to 25% along the articulated forearm (elbow-side); steel-manica and all other guard placements remain unchanged.
- Added a Node source contract for the heavy-manica placement. Wrist, grip, contact geometry, combat rules, save data and atlas indices are preserved.
- Exact-head CI `48176877835` passed on `8677b676d027fe5c3e080b33e84bbf1ec641168e`: 173/173 Node tests; native Godot suite; Allegro self-test and atlas validation; Ludus progression/persistence tests; atlas, arena, UI and Ludus captures; Windows/Linux desktop exports.
