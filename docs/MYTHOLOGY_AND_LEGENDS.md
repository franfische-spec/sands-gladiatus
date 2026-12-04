# Blood & Laurel — Roman Religion, Gods and Legendary Traditions

## Design principle

Religion is a living social system before it is a supernatural power system. A Roman household does not simply equip a god for a stat bonus: it maintains obligations, observances, reputation, shrines, vows and relationships with the wider community. The player should be able to interpret signs, disagree with priests, exploit public belief, or act from sincere devotion. The simulation must never assume that every omen is objectively divine.

The supernatural tone is configurable by campaign rules:

- **Historical / ambiguous:** omens, dreams, coincidences and political interpretations are common; objectively miraculous effects are exceptionally rare or absent.
- **Legendary:** divine intervention is possible but costly, unusual and narratively consequential.
- **Mythic:** gods can intervene openly, while still respecting their domains, rivalries and limits.

These are campaign rules, not a binary setting that changes the historical foundations of the world.

## The religious layer

### 1. Household religion

A ludus is a household and workplace. Its religious life should grow from that fact: a lararium or modest shrine, Lares, Penates, the household Genius where appropriate, offerings, libations, funeral observances, vows, purification and feast days. The player can improve a shrine, maintain a household rite, hire or consult a ritual specialist, and choose which practices receive resources. Lares and Penates are not to be treated as interchangeable major Olympian gods; their household role is distinct.

### 2. Deity affinity

Each deity has an affinity score from -100 to +100, starting neutral. It changes through repeated conduct, vows kept or broken, ritual observance, public actions, and events. Offerings are one route, never the dominant route. A single payment must not erase a history of betrayal.

Thresholds are intentionally slow:

- **Favored:** sustained conduct and observance may unlock a small, domain-specific benefit.
- **Neutral:** no persistent mechanical effect.
- **Displeased:** sustained violations may create a small burden, warning or social consequence.

A shrine can reinforce a relationship but cannot purchase immunity. Multiple gods may favor the same ludus, and their interests may conflict. The game should avoid a single optimal pantheon build.

### 3. Roman divine identities

The first implementation includes Jupiter, Juno, Minerva, Mars, Venus, Mercury, Apollo, Diana, Ceres, Vesta, Neptune, Vulcan, Fortuna, Dis Pater/Pluto and Janus. Their spheres are deliberately narrower than generic fantasy portfolios. Deity names, local epithets, cult availability and public importance should vary by period and region as the historical simulation expands. Imported and regional cults (for example, Cybele, Isis and Mithras) belong in a later, period-aware expansion rather than being presented as timelessly uniform across Roman history.

### 4. Omens and intervention

Every divine-looking event has a classification:

- **Omen:** an observation that invites interpretation, not a guaranteed prediction.
- **Coincidence:** an event that may be attributed to divine favor by the household.
- **Warning:** a practical problem interpreted through religious belief.
- **Possible intervention:** an unusually fortunate or unfortunate event whose cause remains uncertain.
- **Confirmed intervention:** reserved for Legendary/Mythic campaigns and extremely rare.

Even an intervention must not erase player agency or reverse permanent death casually. A god may offer an opportunity, impose a trial, protect a threshold, send a dream, or demand a vow; the player chooses whether to accept the obligation.

## Legendary traditions as playable situations

Legends are not just lore pop-ups. They should become dilemmas with human stakes, costs, competing virtues and persistent consequences. The initial event catalogue uses traditions associated with:

- **Aeneas:** pietas, hospitality, exile, family and the preservation of household gods.
- **Romulus and Remus:** founding, rivalry, auspices and the divine ancestry attributed to Mars.
- **Numa Pompilius:** ritual order, calendars, sacred law and the organization of worship.
- **Horatius Cocles:** courage, sacrifice and the defense of a narrow passage.
- **Cloelia:** courage, hostages, honor and negotiated trust.
- **Mucius Scaevola:** resolve, sacrifice and the danger of confusing courage with needless self-harm.
- **Cincinnatus:** civic duty, restraint, reputation and voluntary return to private life.
- **Lucretia:** justice, abuse of power, testimony and the cost of silence.

These are presented as Roman legendary traditions, not as uniformly verifiable historical events. Their versions differ across authors and periods; the game should identify them as traditions and avoid claiming certainty where the sources do not support it.

## System interactions

The religion layer should connect to existing systems without replacing them:

- **Gladiators:** vows before a bout, memorials for the fallen, discipline, morale, injury recovery and the social status of champions.
- **Economy:** grain offerings, market trust, craft patronage, funerals, public festivals and shrine upkeep.
- **Politics:** public vows, auspices, priestly influence, civic cults and accusations of impiety. Political effects must vary between Republic, Principate and later imperial periods.
- **World simulation:** local festivals, cult popularity, regional epithets, traveling priests, imported cults and rival schools with different religious identities.
- **Chronicle:** every meaningful vow, ritual, omen and legendary choice should leave a trace in the household history.

Benefits should be modest and contextual. For example, Ceres may slightly reduce grain pressure after sustained household generosity; Mercury may improve honest market access; Mars may strengthen discipline while increasing the risk that the player overvalues aggressive solutions. These are examples of systemic trade-offs, not unconditional buffs.

## Historical safeguards

1. Roman religion was ritual, civic and domestic; do not reduce it to a private fantasy spell system.
2. Roman religion was not static. Availability, emphasis and interpretation of cults changed over centuries and across regions.
3. Greek and Roman gods have overlapping identities, but the equation is not a license to erase Italic and local traditions.
4. Lares, Penates, Genius, major state gods and foreign cults are distinct categories.
5. Do not treat every Roman myth as a single canonical story. Record variants and source confidence in the content database.
6. Divine intervention should be rare and governed by the selected campaign tone.

## First code slice

`game-mythology.js` is a pure, isolated rules module. It currently provides:

- A bounded, versioned affinity state for the initial pantheon.
- Conduct-based affinity changes.
- Once-per-day offerings and shrine improvements.
- Modest threshold-based blessing / displeasure effects.
- Deterministic five-day event rolls with persisted seed.
- A first set of legendary dilemma definitions and choice consequences.

The module deliberately does not yet alter the main save, economy, UI or daily simulation. Integration must happen only after the full project structure, tests, desktop shell and save migration behavior are available. This avoids silently breaking existing saves or charging resources twice.

## Next implementation sequence

1. Integrate the module into the main state with a versioned save migration and backup behavior.
2. Add a dedicated Cult & Omens view, with shrine upkeep, offerings, vows and a chronicle.
3. Connect action tags to real gameplay outcomes; do not award affinity for a button label alone.
4. Add period/region filters for cults, festivals, priests and legendary events.
5. Add event choice UI and apply costs/effects through the main economy transaction layer.
6. Add tests for save migration, event idempotency, economic costs, event frequency, and all campaign tones.
7. Balance through long automated runs; measure whether one deity or strategy dominates.
