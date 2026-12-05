# Summer Engine — design and asset workflow

**Status:** companion workflow prepared; Summer MCP connection pending  
**Project:** Blood & Laurel  
**Primary runtime:** Godot 4.7.2  
**Pixel-art production grid:** 32×40, integer placement, nearest-neighbour

## Role in this project

Summer Engine is an optional design and asset-production companion. It is built on Godot and describes compatibility with Godot projects, but Blood & Laurel's existing Godot repository remains the canonical source of truth. Summer must not fork the game, replace the current runtime, rewrite project settings, or introduce a second gameplay implementation.

Use Summer where it provides a concrete advantage:

- **Visual exploration:** Roman arena architecture, stadium dressing, crowd silhouettes, lighting, weather, banners, props, and environmental palettes.
- **Gladiator concepts:** original silhouette directions, armor families, helmet shapes, shields, weapon profiles, school identity, scars, and champion ornament.
- **Combat reference:** readable wind-up, thrust, slash, parry, hit reaction, stagger, knockdown, and recovery studies.
- **Supplementary assets:** sound, motion, and other reference material when the output can be evaluated and safely integrated.

Domina remains a high-level reference for readability, pacing, palette restraint, and combat presentation. Do not copy Domina's sprites, portraits, UI, source assets, or exact compositions. Final art must be original to Blood & Laurel.

## Two separate ways to use Summer

### 1. ChatGPT asset/design connector

The curated ChatGPT connector is:

`https://mcp.summerengine.com/chatgpt`

Summer documents this endpoint as the ChatGPT connector for games, assets, and generation. Its reviewed tool set is narrower than the full Summer MCP server and excludes publishing and billing links. Asset generation can still consume Summer credits.

To connect it in ChatGPT, open Settings → Connectors, choose the option to add a custom connector (when available), enter the URL above, and complete Summer sign-in/authorization. Connector availability and labels can vary by account.

This connection is not currently available in the active ChatGPT tool set. Do not pretend to have called Summer or to have generated assets until the connector is connected and its tools appear in the session.

### 2. Local Summer Engine editor

The full editor workflow uses the local `summer mcp` server to build scenes, run the game, capture screenshots, and inspect diagnostics. The Summer CLI can set up that local server for a supported agent. It requires a local Node.js 22+ environment and downloads the Summer Engine desktop application if it is not present.

The local editor is optional. Do not install the desktop application, alter the user's machine, or create a second project as part of this repository-only workflow. Before any future editor-driven work, verify the installed Summer build and its Godot compatibility against this project's Godot 4.7.2 baseline.

## What to design first

When the ChatGPT connector is available, the first useful visual batch should be:

1. **Arena environment board:** original side-on Roman amphitheatre variations, sand, stone, stands, distant city/temple silhouettes, standards, crowd shapes, and lighting states. Favor the restrained earthy palette and strong staging needed behind small fighters.
2. **School identity board:** distinct full-body silhouette and equipment concepts for the sixteen combat schools. Show the weapon, shield, helmet, armor material, and body profile clearly; avoid tiny ornamental noise.
3. **Combat choreography board:** separate readable studies for neutral guard, committed strike, thrust, parry, hit recoil, balance loss, knockdown, and recovery. Include weapon-family differences.
4. **Material and prop board:** plate, segmented armor, mail, scale, leather, shields, helmets, standards, arena props, and champion memorial details.

These are design references, not automatic production sprites. Generate only the subset that can answer a specific open art question; avoid producing giant generic asset packs without a clear use.

## Production import gates

1. Keep original Summer exports as references in Summer's asset library or in a reviewed external artifact. Do not silently overwrite production art.
2. Record the generation prompt, asset/library identifier, date, returned usage/license terms, file format, SHA-256, intended use, and review state in a manifest entry.
3. Mark each reference `pending_review` until its design has been examined. Do not infer or invent license rights; record the exact terms returned by Summer.
4. Approved references may guide a hand-authored production pass. Rebuild final gladiators as native 32×40 pixel compositions and update the existing Godot sprite catalogue/renderer.
5. Preserve hard edges, limited color ramps, distinctive school silhouettes, weapon readability, and integer-only pose changes. No blurred upscaling, smoothing, or high-resolution image dropped directly into the combat layer.
6. Re-export the production, physique, locomotion, silhouette, and impact review atlases. Validate each atlas with Allegro and pass the complete Godot CI before merging.
7. Only mark an asset `integrated` when its production implementation and tests are in the repository. Concept art alone is not an integration.

## Spending and publishing boundaries

- Before any credit-consuming generation, state exactly which assets will be generated and obtain approval for that batch.
- Do not enable auto-top-up or change agent permissions.
- Do not publish the game, create a store release, change prices, start a paid build, or invite/contact people as part of design work.
- Do not delete Summer library assets or project data.

## Current connection boundary

This session can edit and validate the GitHub repository through its connected GitHub tools, but no Summer Engine tools are presently connected. The workflow and manifest template are prepared in the repository; direct Summer asset generation and live-editor inspection remain pending the user's connector setup.
