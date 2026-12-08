# Roster portrait articulation — design

Date: 2026-12-08  
Repository: franfische-spec/sands-gladiatus  
Branch: migration/godot-4-runtime

## Intent

Replace the roster's enlarged 32×40 combat sprite with a purpose-authored 64×64 bust portrait. The portrait must keep the anatomy visually connected: head, neck, shoulders, torso, upper arms, hands and any attached school equipment must form one contiguous opaque silhouette. It should make a fighter recognisable as an individual and as a school, without borrowing the combat animation frame as a static portrait.

## Why

ART-SPEC.md §5 explicitly requires 64×64 authored busts for roster and sheets and says not to enlarge the combat sprite. Its connection test requires a solid outline to form one shape; only thrown projectiles may float. The current roster violates the portrait direction by putting FighterSpriteView over the 32×40 combat renderer into a 144×164 panel. A separate output pipeline lets portrait anatomy, expressions and framing be authored without changing combat frame indices or arena composition.

## Approaches considered

1. Enlarge or crop the 32×40 combat sprite. Rejected: it directly contradicts §5, preserves full-body limb separation and creates a poor bust crop.
2. Add an independent 64×64 portrait renderer using the existing palette, kit identities and deterministic fighter seed. Chosen: it reuses material and identity data but authors a connected bust, portrait-specific equipment and four expressions. It preserves the combat renderer and atlas unchanged.
3. Ship one static image per school. Rejected for this pass: it loses per-fighter face/skin/hair variation and the healthy/hurt/proud/broken states, and would require a separate asset pipeline before solving the anatomical issue.

## Scope and constraints

- Add PixelTemplateRenderer.render_portrait(fighter, expression) returning a native 64×64 Image.
- Add a dedicated nearest-neighbour FighterPortraitView TextureRect.
- Use it only in the roster dossier; training, combat, skill-tree and yard sprites remain on their current view paths.
- Draw connected bust anatomy first, then skin/cloth/armour, school equipment, individual marks and expression details. Every non-transparent component must remain joined to the bust or an attached held object.
- Keep all 16 school identities, stable per-fighter variation and expression states healthy, hurt, proud and broken.
- Keep combat 32×40 frames, 24-pose indices, atlas exports, combat resolution, saves and equipment mechanics unchanged.
- Do not copy Domina art. Follow the project's original grounded pixel-art language.

## Acceptance

- Native renderer tests confirm 64×64 output and exactly one 8-neighbour connected opaque component for all 16 schools.
- Four expressions are visibly distinct and deterministic for the same fighter identity.
- Roster UI uses FighterPortraitView, not FighterSpriteView, and captures three actual 64×64 portrait textures.
- Existing roster dossier, combat, save and atlas tests remain green.
- Visual review checks the roster capture at native screen scale and at 6× nearest-neighbour. CI evidence is not final owner art approval.
