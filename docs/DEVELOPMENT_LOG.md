## Multi-frame arena combat review strips — 2026-12-07

- Added six time-spaced full-resolution image samples to each deterministic 3v3 and 5v5 capture. The images compose into 3×2 sequence strips without resampling the underlying 1440×810 frames.
- Added checks for all six samples and workflow upload paths. The strips sit beside the final-frame captures in the same artifacts.
- Reviewed the resulting strips: the 3v3 exchanges move across separate sectors; 5v5 begins as five lanes and consolidates when combatants fall. The denser upper-left scrum remains an art-direction target.
- Full Godot 4.7.2/native, Allegro, atlas, sequence capture, UI capture and Windows/Linux CI passed (run 47808687092; commit 9be46edb).

