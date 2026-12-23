# Legacy equipment compatibility audit — P258

**Date:** 2026-12-22  
**Repository:** `franfische-spec/sands-gladiatus`  
**Branch:** `chatgpt/p258-legacy-equipment-compatibility`

## Finding

The native market's `purchase_equipment()` path already rejects an item unless its `classes` list contains the fighter's school. The persisted-loadout paths did not apply an equivalent check:

- `CampaignStore._normalize_native_state()` normalized relationships, injuries, training and other campaign structures, but did not validate each fighter's `gear`.
- `import_legacy_save()` maps the old `fighters` array into the native `roster`; historically that mapping occurred after the normalization call.
- `main.gd::_prepare_combat_fighter()` trusted item IDs found in `gear` and applied every known head/chest/shoulders/waist/legs/shield/offhand modifier before checking whether an offhand item was actually a compatible sidearm. A primary item with a known catalogue ID but wrong class or wrong slot could also be treated as equipped.

This was a reproducible gameplay defect, not just malformed display data. Example: a Retiarius with an imported `offhandWeapon: "twinDagger"` received its +1 agility and −1 defense modifiers even though `twinDagger` is a dual weapon restricted to Dimachaerus/Samurai and the Retiarius' sidearm route would later reject it. A Retiarius with `weapon: "crossbow"` could similarly receive Ballistarius weapon stats/type rather than using its compatible trident fallback. A catalogue item stored under the wrong slot could also contribute its attributes.

## Fix

- Added `CombatEquipmentRules.normalize_fighter_loadout()` in `scripts/combat_equipment_rules.gd`. It works on a deep copy and checks all eight supported slots against the actual catalogue item slot and school compatibility.
- Unknown item IDs, malformed entries, wrong-slot items and items incompatible with the fighter's school are removed from the active `gear` dictionary. Empty offhand class lists retain the same universal-sidearm behavior already used by the native sidearm path. The special `__disarmed__` weapon sentinel remains supported.
- Non-item metadata such as `weaponLevel` and `armorLevel` is preserved; valid equipment IDs are retained. A malformed non-dictionary `gear` value becomes an empty dictionary.
- `CampaignStore.initialize(database)` stores a copy of the live equipment catalogue. `_normalize_native_state()` sanitizes each roster fighter, covering ordinary native load and legacy imports.
- `import_legacy_save()` now maps the legacy `fighters` array into `roster` before calling the normalizer, so old saves cannot reintroduce unsanitized gear after validation.
- `main.gd::_prepare_combat_fighter()` validates its temporary fighter copy again immediately before applying any armour/offhand or primary weapon attributes. This protects the live combat boundary even for transient or externally modified state.
- No save-schema migration is required. The preserved `legacyImport.payload` remains unchanged for data recovery; only the active native roster loadout is normalized.

## Regression coverage

- `tests/combat_equipment_native_test.gd`: wrong slot, wrong class, incompatible primary/sidearm, valid armour/shield, valid dual-wield pair, source immutability, and preservation of non-item level metadata.
- `tests/godot_native_test.gd`: imports a legacy fighter containing incompatible and compatible pieces; asserts invalid pieces are removed, valid pieces remain, metadata and unknown legacy payload survive, and the legacy backup remains present.
- `tests/native-equipment-compatibility.test.cjs`: contracts for the pre-modifier combat boundary, native load and legacy import normalization, slot/class checks, the disarmed sentinel and CI inclusion.
- Exact-head Game CI [51212319956](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319956) passed 9/9 on Ubuntu and Windows.
- Exact-head Godot Native CI [51212319955](https://github.com/franfische-spec/sands-gladiatus/actions/runs/51212319955) passed 54 steps, zero failures, one optional diagnostics upload skipped. It included legacy import/save tests, all combat/beast tests, the 33,600-match matrix, captures, frame-budget profiling and Windows/Linux exports.

## Scope boundaries

No base statistics, weapon damage, combat coefficients, AI choices, campaign economy, save schema, art, Arena timing or P257 matchup data changed. No invalid item was converted into a different item; the incompatible slot is cleared and a missing primary weapon falls back to the existing school-default weapon path. Compatible pieces remain equipped. This is a compatibility/data-sanitization fix only.

P256's native feint/signature implementation and Issue #14's three-stage Beast Hunt recovery/Medicus/ammunition/reward/save lifecycle remain separate approval-gated work. P252 owner-machine visual approval, manual Windows/Linux playthrough and target-GPU profiling also remain open.


## Follow-up read-only audit — 2026-12-23

A catalogue parity check after P260 reviewed all 220 native equipment records across the eight supported slots and all 16 school IDs. Every record has a known slot, an Array of class IDs containing only known schools, a modifiers dictionary, and valid offhand/primary weapon-type placement. No malformed catalogue entry was found.

One migration gap remains outside the P258–P260 compatibility scope:

- The legacy equipment catalogue defines `weightedSling` and `leadSling` with `weaponType: "sling"`. Their descriptions explicitly identify them as mid-range projectile weapons.
- The native `data/catalog.json` entries omit `weaponType`, so `main.gd::_prepare_combat_fighter()` defaults them to `"melee"`.
- `combat_simulator.gd::_weapon_profile()` has no sling profile and only treats bow/crossbow as ranged; `_prepare_actor()` consequently gives these items no projectile ammunition capacity, and their action proficiency resolves through the default sword category.
- This is a legacy-to-Godot behavior mismatch, not a malformed slot/class loadout. It requires a deliberate new ranged weapon family (profile, ammo/reload semantics, range, proficiency mapping and tests); relabeling the items as bows would be an inaccurate shortcut.
- `throwingAxe` was not classified as a confirmed defect: its legacy description explicitly allows both quick release and close hand-to-hand use, and its legacy type is `broad-axe`, so melee treatment may be intentional.

No production files or gameplay behavior were changed in this audit. The sling finding is deferred for a separately scoped design/implementation decision; do not fold it into a compatibility-only patch or silently alter cadence/balance.


## P262 — Native sling family restored

- weightedSling and leadSling now declare weaponType sling in the Godot equipment catalogue.
- Slings are a distinct ranged family: eight stones per bout, 66–222 effective range, 1.34-second base interval, no mid-bout reload, and compatible-sidearm/unarmed fallback when exhausted in solo duels.
- The separate sling proficiency category has ten ranks and normalizes missing legacy-save values to zero; no save-schema migration is needed.
- Slings use the generic damage skill channel; bow/crossbow-specific passives and signatures do not transfer to them.
- All seven native weather states now provide bounded sling drift. Bow/crossbow profiles and stats, fighter base stats, art assets and existing combat cadence remain unchanged.
