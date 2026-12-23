# P6 — Living seasons and weather

Tracking: [issue #6](https://github.com/franfische-spec/sands-gladiatus/issues/6) · Working branch: `p6-seasons-weather-audio`

This note records the merged calendar, seasonal-world, deterministic-weather and procedural-audio implementation. It separates automated verification from the remaining manual visual/listening QA and the intentionally deferred time-of-day soundscape.

## 1. Campaign calendar

- The campaign uses a 364-day year: 52 weeks, 13 weeks per season and seven simulated days per weekly player turn.
- The seasons are spring (`ver`), summer (`aestas`), autumn (`autumnus`) and winter (`hiems`).
- `campaignDate().weekOfSeason` is the week within the current season (1–13), not the season number. The season boundary falls on a weekly turn.
- The calendar is derived from the existing campaign day; it does not add a separate persisted clock.

## 2. Deterministic weather model

`game-world.js` derives one weather state from `(weekOfYear, seasonIndex, year)` using an integer hash. Repeated inputs produce the same result, while later campaign years can produce a different sequence. The seven states are:

| State | World / arena character | Weekly effect |
|---|---|---|
| Clear | Dry, evenly raked sand | No modifier |
| Rain | Wet grips and slack bowstrings | Training yield −5% |
| Mud | Waterlogged ground after consecutive spring/autumn rain | Training yield −10% |
| Wind | Blown sand; drifting projectiles | No training/recovery modifier |
| Heat | Exhausting summer heat | Training yield −5%; recovery −1 HP/day |
| Snow | Cold, slippery arena | Training yield −10%; recovery −1 HP/day |
| Frost | Cold morning ground | Training yield −5%; recovery −1 HP/day |

Arena climates bend the weekly weather without creating another random weather roll:

- Rome, Capua, Pompeii, Nemausus, Tarraco and Pergamum are temperate.
- Ravenna is marshland; rain can become mud.
- Carthage, Alexandria and Antioch are arid; snow/frost/mud are converted to rain or clear conditions, and summer heat is more likely.

Mud is a ground state, not an independent sky state. It appears when rain follows rain in spring or autumn; winter ground does not become mud.

## 3. Tactical effects

Weather uses bounded probabilities instead of integer attribute penalties. The latter proved too volatile in damage formulas, so the implementation uses small, visible chances:

- **Slip:** an attack can lose footing and deal half damage (minimum 1).
- **Evasion:** the fighter's evasion chance shifts by a bounded amount (maximum ±10 percentage points).
- **Ranged drift:** bow, crossbow or sling projectiles can drift and deal half damage. Slings have their own bounded weather channel in `data/world.json`.

School weight is used for gladiators: heavy schools are Murmillo, Secutor, Hoplomachus, Provocator, Scissor and Norse Raider; light schools are Retiarius, Laquearius, Sagittarius, Pugilist and Dimachaerus. Other schools are medium. Generic arena opponents and beasts use their own modifier rows. An opponent with a gladiator `classId` uses the same school-weight rule as a player gladiator.

Current chance values are intentionally modest and surfaced through weather briefing chips. They are **initial balance values, not a completed balance certification**. The deterministic balance script accepts `--weather=<id>`, but the full seeded comparison across every weather, school and arena mode remains a required follow-up.

### 3.1 Deterministic roll handling

- Player attack slips reuse the upper end of the existing critical roll.
- Enemy attack slips reuse the upper end of the existing reaction roll, after the evasion check.
- Ranged drift reuses the upper end of the shot's critical roll.
- Criticals/evasion use the lower end, so the ranges do not overlap.
- Untagged combatants have no weather modifier and retain the previous random-number consumption.
- Weather tags are attached to temporary combatant copies. Player fighter records are never decorated with those tags. Team-run enemy records have the transient tags stripped before save write-back.

This avoids extra combat RNG calls and keeps historical saves compatible.

### 3.2 Automated balance audit

`scripts/combat-balance.cjs` supports `--json` output so the deterministic simulation can be consumed by CI without parsing display tables. `scripts/weather-balance.cjs` pairs each weather scenario with a clear-sky baseline using the same seeds and compares trained-profile clear rates across every school in Trial, Champion's Circuit and Beast Hunt.

The `Weather balance audit` workflow runs six parallel jobs (rain, mud, wind, heat, snow, frost), each with 1,500 seeded runs per school and mode. Its current acceptance thresholds are a mean absolute clear-rate change no greater than 5 percentage points per mode and no individual school change greater than 15 percentage points. A failing job is a balance investigation signal, not a reason to weaken the threshold automatically.

The six-weather matrix passed on 2026-12-04 (1,500 seeded runs per school/mode/weather) in [GitHub Actions run 47316542282](https://github.com/franfische-spec/sands-gladiatus/actions/runs/47316542282). The worst per-school delta in each weather was: rain 2.73 pp, mud 10.67 pp, wind 3.20 pp, heat 11.60 pp, snow 7.73 pp and frost 5.60 pp. All modes remained within both acceptance limits. The largest mean absolute delta was 2.95 pp (mud in Champion's Circuit). These results certify only the tested trained profile and seeded autonomous arena model; they do not replace human playtesting or prove every equipment/build matchup.

## 4. Weekly management consequences

The weekly weather affects daily training yield and recovery:

- Rain, mud, heat, snow and frost reduce training experience by their configured multipliers.
- Heat reduces daily recovery by 1 HP; a built Medicus facility negates this penalty.
- Snow and frost reduce daily recovery by 1 HP; built Baths (`baths`) negate this penalty.

The existing seven-day simulation still runs all daily systems. The weather is selected from the week that the player is advancing, and the weekly chronicle records notable weather and season changes.

## 5. Presentation

The current P6 slice includes:

- A Ludus season panel with season mood, year progress, the current week's management effects and a four-week augurs' forecast.
- A seasonal macellum banner with a regional weather treatment.
- Weather layers in the arena and team battlefield, plus weather briefings and forecast rows.
- Combat log feedback when footing or ranged drift changes an attack.
- CSS-only weather layers that do not intercept input and stop animating for the in-game reduced-motion option or the system reduced-motion preference.

Visual/browser/Electron playtesting is still required. The current CSS treatment is an initial presentation pass, not a final art or accessibility sign-off.

## 6. Adaptive procedural audio

The audio slice is implemented in `game-audio.js`. It uses the browser/Electron Web Audio API to synthesize an original score locally; it does not download, stream or bundle third-party recordings. No external music licensing is required for the generated tones, but all future imported samples or tracks must have documented usage rights.

### 6.1 Seasonal management soundscape

Each season has its own root, chord colors, scale, melodic contour and filter profile. The management layer combines soft sustained pads, a restrained bass foundation, sparse bell-like plucks and a very quiet noise texture. Seasonal changes glide between harmony profiles instead of abruptly restarting the music.

### 6.2 Arena and adaptive intensity

The score resolves the current scene into one of five states:

- **Management:** seasonal ambience while outside the arena.
- **Arena preparation:** the same seasonal palette with a small increase in tension.
- **Combat:** lower harmonic layers and restrained percussion, with intensity driven by the surviving fighters' health, injuries, round progression, boss presence and relative advantage.
- **Victory:** a short rising harmonic cue and a lighter return to the ambient bed.
- **Defeat:** a lower, sparse descending cue.

Team health is aggregated across living participants. The score follows the active view, so opening ledgers or other management screens during a bout returns to the management soundscape. Gain changes use ramps to avoid abrupt cuts.

### 6.3 Controls, privacy and accessibility

- Music is **off by default** and starts only after the player enables it in Options. This respects browser autoplay restrictions and avoids surprising audio on a fresh install.
- The enable choice and 0–100 master volume are saved in the existing local settings object. Older saves receive muted audio and a conservative 35% volume during normalization.
- A saved enabled preference resumes after the first player interaction when the app is reopened.
- Hiding the app suspends audio; returning to it resumes the current scene when the preference remains enabled.
- The audio engine creates no remote connections and stores no listening data. It does not affect combat RNG, campaign time, or game balance.
- If Web Audio is unavailable or blocked, the game remains playable and reports the audio limitation without failing startup.

The implementation has automated tests for seasonal profiles, scene mapping, adaptive intensity, volume normalization, explicit activation and unsupported browsers. Real listening tests remain necessary across browser/Electron builds, speakers/headphones, long sessions and devices with different audio policies.

The current campaign calendar has days and weeks, but no hour-of-day or daypart clock. The score therefore varies by season and gameplay scene rather than inventing a time-of-day schedule. Dawn/day/evening/night variations should be added only alongside a real persistent world-clock system.

## 7. Save compatibility

- The only new persistent arena field is optional `run.weatherId`, validated against the known weather IDs when loading.
- Old active runs without a valid weather ID derive their venue weather from the current campaign week.
- Weather tags (`weatherSlip`, `weatherEvasion`, `weatherRanged`) are transient and must not be stored on persistent gladiators or team opponents.
- No existing fighter attributes, personality, bonds, injuries, scar history or mentorship fields are replaced.
- The settings object gains optional `audioEnabled` (boolean) and `audioVolume` (integer 0–100). Older saves normalize to `false` and `35`, so they never unexpectedly start playing music.
- The procedural score has no external audio files and persists no generated buffers, listening history or audio-device data.
