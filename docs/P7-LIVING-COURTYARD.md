# P7 — Living courtyard routines

This note describes the first courtyard-life slice. It is deliberately a deterministic presentation layer built on the existing gladiator systems, not a second simulation.

## What the player sees

The estate's palæstra now shows up to three living roster sprites with a short activity label. Beneath the courtyard map, a daily routine ledger lists up to six household members, their current activity, a brief contextual description and the place where that activity happens. When the household has more than six eligible people, the ledger reports how many additional routines are in progress.

Current routine types:

- **Recovering:** fighters with an active injury, zero HP or less than 55% health are shown resting, not drilling.
- **Leading the drill:** the appointed Doctore demonstrates their school.
- **Apprenticeship:** students with a saved mentorship record receive a lesson matching their progress.
- **Trusted partner drill:** fighters with reciprocal, high-trust bonds practise together.
- **Rival sparring:** reciprocal rival bonds or serious resentment become supervised sparring rather than friendly practice.
- **Disciplined forms, weapon practice, personal challenge and foundation drills:** individual routines are selected from the fighter's existing personality and active motivations.

## Inputs and deterministic rules

The pure `LudusCore.resolveCourtyardRoutines(fighters, day, weatherId, doctoreId)` helper uses:

- Fighter life/household status, HP, injuries and active Doctore assignment.
- Saved mentorship records and training-day milestones.
- Reciprocal bond affinity, trust, respect and resentment.
- Existing personality dimensions (discipline, aggression, ambition and patience) and active rivalry motivation.
- The current deterministic campaign weather.

The helper returns a read-only routine snapshot. It does not mutate the fighters, award XP, change bonds, advance mentorship, use `Math.random`, or change combat/campaign RNG. Refreshing the Estate screen several times on the same day therefore shows the same routine plan.

Weather changes the displayed location and contextual description only: rain/snow/frost move drills beneath cover, heat favours the shaded arcade, mud shifts balance work to the covered yard, wind is noted in the yard, and injured fighters recover in the appropriate care area. These are visual scene descriptions, not extra modifiers on top of P6's already-tested weather effects.

## Motion and accessibility

The courtyard uses the existing pixel-art sprites and equipped loadouts. Different routine classes receive subtle CSS-only motion cues. The existing `prefers-reduced-motion` rule disables these animations. The routine ledger itself is text-based, so the activity is not communicated by animation alone.

## Scope still open

This is not yet a full time-of-day schedule, pathfinding simulation, individual task queue or persistent activity history. It does not advance time or automatically train anyone; actual training and recovery continue through the existing weekly simulation. Browser/Electron visual testing at narrow widths and with reduced motion remains required.
