## P72 — Native management UI viewport and scroll repair (2026-12-06)
- Root cause: the main VBoxContainer expanded _view_container, but _with_margin() returned a MarginContainer whose own size flags remained at the default fill-only state. Its parent therefore allocated only minimum content height, leaving nested skill/equipment ScrollContainers with effectively no viewport. The same layout pressure compressed the Arena page.
- Fixed the view wrapper to propagate its child's horizontal/vertical expand flags. The helper now consistently carries expansion through nested margin wrappers.
- Skill-tree refresh uses _skill_node_list directly and clears that reference when switching views, avoiding a descendant search that could find a queued-for-deletion list during rapid navigation.
- The market gear shelf is now a named, expanding EquipmentList. The native screenshot tool refuses to pass with fewer than 10 skill rows or fewer than 5 compatible equipment rows.
- Actual screenshots confirm the Murmillo tree shows its doctrine, Gaius Varro's level/skill points and the 23 school nodes; the market now displays compatible armour, weapons and clothing with costs. Villa and entry screens also render.
- Full Godot 4.7.2 import/native tests, pixel contracts, Allegro bitmap/alpha checks, five atlas exports/validations, 3v3 capture, five UI screenshots and Windows/Linux desktop exports passed in CI run 47585426274.
- Commit: d72c08e3e4c3307f254b0576b48c979a1cdfe56e. UI artifact: blood-and-laurel-native-ui-review (artifact 15960097210). Combat artifact: blood-and-laurel-native-3v3-arena-review (artifact 15959973100).
- Visual review is not complete: the full Arena page still gives the battlefield too little vertical space, while the 3v3 fighters cluster in the centre and leave too much unused sand. Next: fix Arena layout/lanes, rerender, then add a 5v5 capture. Do not claim visual or FPS sign-off yet.

