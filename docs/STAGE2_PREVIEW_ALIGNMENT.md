# Stage 2 preview alignment — P250

The curated preview package is `blood_laurel_stage2_preview.zip` (SHA-256 `f16e57189e7651ec1d22f2f33e31ed6016a62b196a60150c2626821054e5af98`). Its README identifies `blood-laurel-sprites.zip` (SHA-256 `b4608ba08bd85f4ae9cd95df0ed76ebf8f2571c2dd78f8fed91a7e48e506fc03`) as its parent source. The preview therefore selects and reframes art from the existing source archive; it is not an independent art source.

P250 compares every selected preview PNG against the parent sprite-sheet crop using source cell 112×96, pivot (48,88), and translation (-16,-28) into the 64×64 standard or 96×64 extended target cell with pivot (32,60). Pixel comparison result: 78 of 78 selected frames are byte-identical in RGBA.

Runtime reuses the twelve full P249 strips. `data/stage2_atlases.json` schema 3 maps each curated output frame to `selected_source_indices_zero_based`; `CombatAnimationLibrary.atlas_frame_texture()` applies that selection without duplicating or uploading a second binary atlas. Direct timing, 2× nearest-neighbour scale and original attack cell width are preserved.

| Track | Curated frames | Timing | Contact |
|---|---:|---:|---:|
| Guardia | 6 | 6 × 110 ms | — |
| Correr | 8 | 8 × 70 ms | — |
| Tajo | 8 | 470 ms | 280 ms, frame index 4 |
| Estocada | 8 | 490 ms | 300 ms, frame index 4 |
| Bloqueo | 4 | 250 ms | 40 ms, frame index 0 |
| Herido | 5 | 360 ms | — |

The preview source does not provide frame-by-frame root displacement, weapon-tip positions, hitbox rectangles or sound/event channel mapping. P246's simulator still owns actual combat event timing. The preview package README requires owner visual approval; byte-identical sourcing does not constitute final art approval.
