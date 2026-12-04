# P4 — Career systems audit

**Audit date:** 4 December 2026  
**Repository baseline:** `efe50a9ba7a3d0cec6730bb366bf95957a1d4137`

## Existing systems found before extending P4

### Injuries and scars
- Arena damage already creates a generic recovery timer (`fighter.injured`) based on damage thresholds.
- The daily simulation restores HP and shortens that timer; Medicus upgrades improve recovery.
- Salves and Medicus care in the judgment panel restore HP and shorten the timer.
- Severe hits can create up to three permanent scars. Each scar identifies an affected attribute; the combat stat resolver applies one bounded penalty per affected attribute.
- The injury chronicle stores up to twelve text entries, but the roster only surfaces the latest one.

**Gap:** acute injuries are not yet named or differentiated. Scars are the chronic layer, but previously had no rehabilitation path.

### Doctore and mentorship
- The Doctore has an independent teaching level, XP, skill points, and six upgradeable specializations.
- Students gain additional experience, recovery, and focused-practice benefits; same-school instruction receives an extra XP bonus.
- Sustained teaching creates a relationship event between instructor and pupil.
- The Doctore is excluded from arena participation while appointed.
- Cross-school mastery already allows the house to study a mastered school's signature technique and one passive.

**Gap:** mentorship currently strengthens a bond, but does not track an individual apprenticeship or transfer techniques to a particular student. The existing cross-school mastery system should be reused, not duplicated.

### Freedom, retirement, and veterans
- Granting freedom already removes a gladiator from the active roster while retaining their record.
- Fallen and executed fighters also remain recorded.

**Gap:** there was no distinct retirement state, veteran-service role, or post-arena contribution.

## Implemented in this P4 pass

- Added paid scar rehabilitation. The scar and its history remain visible, but its lasting attribute penalty is lifted. Medicus facility levels reduce treatment cost.
- Added irreversible retirement for proven fighters (level 10, age 38, or at least two scars).
- Retired fighters remain in the save and gain a permanent career entry and bounded influence score; they no longer occupy active roster capacity.
- Added three exclusive veteran posts:
  - **Senior Instructor:** continues the existing Doctore teaching career and adds a small influence-scaled teaching bonus.
  - **Veteran Medicus:** improves daily HP recovery and shortens injury recovery.
  - **House Envoy:** adds weekly renown and improves relations with unlocked rival houses.
- Preserved retired instructors as valid Doctores on save/load and in the training interface.
- Added tests for scar rehabilitation and retirement-role integration.

## Still open in P4

- Named acute wounds, severity-specific recovery, and treatment choices before a wound becomes a chronic scar.
- Individual mentorship progress, taught techniques, and a clear student/mentor history.
- Further veteran roles, freedom after retirement, legacy events, and richer post-ludus influence.
- A fuller career chronicle aggregating arena record, injuries, scars, mentorship, and retirement.


## Follow-up implementation — acute wounds

The acute injury layer now distinguishes recoverable wounds from chronic scars:

- Five named wound families are recorded: laceration, deep contusion, joint sprain, hand trauma, and concussion. Each family has a relevant temporary attribute penalty from moderate severity onward.
- Severity is determined by damage and sets the initial recovery window. Repeated trauma aggravates the active wound, with a bounded recovery timer.
- The roster shows the wound, severity, recovery time, temporary effect, and its matching treatment. The medicus offers wound-specific care; Medicus facility levels reduce treatment cost.
- An untreated severe wound can leave a permanent scar when its recovery completes. Correct specialized treatment accelerates recovery and prevents that wound from becoming a chronic scar. Existing scar rehabilitation remains a separate long-term system.
- Legacy saves retain their numeric recovery timer. They are not assigned fabricated wound types; newly acquired wounds use the richer model. The original `fighter.injured` field remains the roster/arena eligibility compatibility field, synchronized with `fighter.acuteInjury`.

The next P4 work remains individualized apprenticeships and technique transfer, followed by freedom, legacy events, and a career chronicle that unifies arena, wounds, scars, mentorship, and veteran service.


## Follow-up implementation — individual mentorship and knowledge transfer

- Every gladiator now keeps a bounded apprenticeship history by instructor, including the teacher's fighting school, instruction days, milestones, and transfer date.
- Instruction milestones are based on days spent with that specific Doctore (not the fighter's lifetime practice counter): the first relationship milestone is at 7 days, school foundations at 14, and full apprenticeship at 21.
- A Doctore must have reached Technique Rank IV (fighter level 10) and mastered their school before passing its curriculum to a pupil. The transfer is individual: it adds that school to the pupil's personal taught-school list, not the house-wide mastered-school list.
- A pupil can then use the existing cross-school panel to select one signature technique and one passive from that taught school. Equipping it still costs one fighter skill point and remains subject to the existing one-foreign-discipline loadout limit.
- Existing Doctore skill specializations continue to provide their daily XP, recovery, practice, and morale effects; mentorship milestones add provenance and school-specific knowledge without duplicating those bonuses.
- Legacy saves normalize safely with empty mentorship/taught-school collections. Transferred knowledge is retained even if the bounded apprenticeship history is later pruned.


## Follow-up implementation — career chronicle and post-ludus influence

- Added a bounded, normalized personal career timeline (60 events) covering recruitment, arena cards, injuries, recovery, chronic scars, treatment, rehabilitation, mentorship milestones, individual school transfers, retirement, and freedom.
- Existing `injuryHistory` remains intact as the detailed medical record. Legacy saves seed the unified timeline from recruitment, injury, and retirement data; no old save is required to have the new fields.
- The roster and archive now expose a recent-events view for living gladiators, fallen fighters, retired veterans, and the freed. Retired-but-freed veterans appear under FREED rather than continuing to appear as active veterans.
- Granting freedom records the former veteran role and earned influence. Public reputation converts into a one-time household reward (renown and political influence), while the veteran's former post becomes available again. They remain in the archive, but their service bonuses stop immediately.
- The remaining P4 work is later-life legacy events and personal post-ludus encounters; this implementation establishes the durable individual history they can build upon.


## Follow-up implementation — post-ludus legacy encounters

- Freed gladiators can return to the Estate in a limited series of personal visits. Each former champion has a finite visit allowance (three, or four for exceptional influence), with a spaced 35–49 day return interval.
- The encounter is persisted and offers two choices shaped by former service: instructor, Medicus, envoy, or a freed champion without a formal veteran role.
- Instructor visits provide focused training or lanista counsel; Medicus visits replenish remedies or accelerate recovery; envoys renew rival relations or raise public standing; champions can stage an honour exhibition or support the house purse.
- Unanswered visits expire and are recorded. Accepted decisions update the house and the former gladiator's unified career timeline; active encounters survive reloads.
- The finite visit count prevents the legacy system from becoming an unlimited reward loop. Older freed saves migrate to a safe post-ludus record without retroactive rewards.
