# Allegro Pixel Atlas Lab

This is a developer-side art pipeline utility, not a second runtime renderer.
Godot remains the only game engine. Allegro is used here for bitmap loading,
pixel inspection, alpha analysis, frame-grid validation, and a lightweight
pixel preview window.

The visual target uses hand-authored small pixel templates and multi-frame
character atlases. This tool verifies that frame dimensions divide a sheet
exactly, counts palette colours, checks opaque/transparent coverage, and
provides an integer-scale preview before an asset is accepted into the game.

## Build

Linux (Debian/Ubuntu):

```sh
sudo apt-get install build-essential cmake pkg-config liballegro5-dev
cmake -S tools/allegro_sprite_lab -B build/allegro_sprite_lab -DCMAKE_BUILD_TYPE=Release
cmake --build build/allegro_sprite_lab --config Release
```

## Use

```sh
# Validate a sheet composed of 32x40 cells.
build/allegro_sprite_lab/allegro_sprite_lab --check path/to/murmillo.png 32 40

# Open an inspection window (Esc closes it; PgUp/PgDn changes integer zoom).
build/allegro_sprite_lab/allegro_sprite_lab --preview path/to/murmillo.png 32 40

# Exercise the library integration without project art.
build/allegro_sprite_lab/allegro_sprite_lab --self-test
```

## Supported checks

- Positive image and frame dimensions; exact cell-grid divisibility.
- Frame count derived from atlas width/height and cell size.
- Number of distinct RGBA colours.
- Opaque and transparent pixel counts.
- Optional frame-grid preview.

The self-test creates and reloads a temporary two-frame PNG through Allegro's
image add-on, then checks dimensions, palette/alpha coverage, and grid layout.
The tool is currently standalone: it does not link Allegro into the exported
Godot application or take over production input, audio, timing, or rendering.
