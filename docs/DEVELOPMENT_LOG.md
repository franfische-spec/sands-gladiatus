## Stable lane-based perspective scale — 2026-12-07

- Added a deterministic uniform scale gradient across team lanes, from 0.92× at the rear to 1.08× at the front. It is applied consistently rather than animated, preserving stable pixel edges and preventing scale shimmer.
- Repositioned scaled sprites from the floor anchor, and retained floor-based z-order so feet remain planted and nearer actors draw over rear actors.
- Added native perspective assertions for scale ordering, aspect ratio, exact foot contact tolerance and depth sort; wired a Node contract into CI.
- Reviewed updated 3v3/5v5 sequence strips. Depth reads a little more clearly, but gladiator sprites still need a separate full-screen readability/scale pass.
- Full Godot 4.7.2/native, Allegro, atlas, 3v3/5v5/sequence/UI and Windows/Linux CI passed (run 47810035146; commit bf5bc8e3).

