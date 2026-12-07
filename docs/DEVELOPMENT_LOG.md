## Fighter-specific animation phasing — 2026-12-07

- Inspection of the exported 16-school physique/locomotion/impact atlases confirmed the discrete 32×40 authored pose system remains intact. The remaining risk was synchronized looping starts when several fighters shared similar stance cadence.
- PixelFighter now selects a deterministic initial cursor for guard/idle and approach/retreat from each fighter's visualSeed. This offsets the same authored cycle by identity without introducing RNG or changing its cadence.
- Finite attack and reaction tracks continue from their first authored frame. Native tests assert varied guard/walk cursors and attack reset; Node source contracts check the policy.
- Full Godot/Allegro/atlas/3v3/5v5/UI/Windows/Linux CI passed (run 47807986690; commit 992fa565).
- Still required: multi-frame capture review of gait, foot plants, weapon trails and hit→stagger→recovery sequences; static screenshots alone do not prove fluid animation quality.

