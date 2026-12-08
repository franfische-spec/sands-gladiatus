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
