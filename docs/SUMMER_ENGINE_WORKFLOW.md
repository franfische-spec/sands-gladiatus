# Summer Engine — design and asset workflow

**Status:** remote OpenCode MCP entry enabled; owner OAuth sign-in pending  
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

The current official Summer MCP address for ChatGPT and other supported clients is:

`https://mcp.summerengine.com/mcp`

Summer's current MCP catalog covers asset search and generation, engine operations, game/store metadata, analytics, publishing and other account actions. Do not assume a custom connector exposes a restricted asset-only tool set. The project now enables the remote MCP entry in OpenCode; complete OAuth with `opencode mcp auth summer-engine` or select it in `/mcps`, then verify with `opencode mcp list`. The OpenCode project permission rules deny every `summer-engine_*` tool by default and allow only `summer-engine_summer_search`; the later allow rule is intentional. The `/summer-reference-search` command permits read-only reference searches only. If the live server exposes a different search tool name, keep Summer blocked until the allowlist is reviewed; never widen it to generation or mutation tools as a shortcut. Cloud asset generation consumes credits; publishing, pricing, team, and live-game operations are out of scope for Blood & Laurel's reference workflow.

To connect it in ChatGPT separately, open Settings → Apps → Advanced settings → Developer mode → Create app, enter the URL above, then complete sign-in. The OpenCode project entry does not automatically connect the ChatGPT app.

Summer tools are not present in this ChatGPT session. Do not claim to have queried Summer or generated assets until its tools actually appear in the active app.

### 2. Local Summer Engine editor

The optional Summer desktop workflow uses a separate engine/editor and is not needed here. The official hosted MCP URL works directly in supported AI apps. The optional CLI requires Node.js 20+; its general setup flow is `npx -y summer-engine@latest setup <agent> --yes` for a specifically supported installer ID. Do not assume `opencode` is a supported CLI installer ID: use OpenCode's remote MCP configuration in this project instead. Do not run the desktop install/login commands for this Godot project unless the owner separately asks to use the Summer desktop editor.

The local editor is intentionally excluded. Do not install the desktop application or create a second project for Blood & Laurel. Summer's local editor tools drive the Summer Engine desktop app rather than stock Godot; Ziva is the preferred in-editor route for this existing Godot project.

## What to design first

Once the owner connects Summer and explicitly approves any credit spend, the first useful visual batch should be:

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

The GitHub repository is writable through the connected GitHub tools. The `summer-engine` remote MCP entry is enabled in `opencode.json`, but OAuth must still be completed in the owner's OpenCode app before its tools are available there. No Summer tools are present in this ChatGPT session. Summer is an optional read-only art/reference search companion only; Godot 4.7.2 remains the production runtime. Asset generation remains blocked on explicit per-batch credit approval.
