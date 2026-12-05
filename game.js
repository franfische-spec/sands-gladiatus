(() => {
  const SAVE_KEY = 'blood-and-laurel-save-v1';
  const FIGHTERS = [
    { name: 'Marcus Varro', archetype: 'Former legionary', stats: [5, 4, 3], trait: 'Disciplined' },
    { name: 'Livia Sabina', archetype: 'The arena-born', stats: [3, 6, 3], trait: 'Quick-footed' },
    { name: 'Dacian Ox', archetype: 'Captured champion', stats: [6, 2, 4], trait: 'Iron hide' }
  ];
  const TRAINING = {
    strength: { label: 'Strength', stat: 'strength', cost: 8, description: 'Build power for heavier, harder strikes.' },
    technique: { label: 'Technique', stat: 'technique', cost: 8, description: 'Sharpen timing to land more reliable blows.' },
    defense: { label: 'Defense', stat: 'defense', cost: 8, description: 'Condition the body to withstand punishment.' },
    agility: { label: 'Agility', stat: 'agility', cost: 10, description: 'Improve footwork and the chance to evade a counter.' },
    luck: { label: 'Luck', stat: 'luck', cost: 12, description: 'Raise the tightly capped chance of a punishing critical hit.' },
    reflexes: { label: 'Reflexes', stat: 'reflexes', cost: 10, description: 'Sharpen reactions to dodge incoming attacks.' },
    intelligence: { label: 'Intelligence', stat: 'intelligence', cost: 12, description: 'Find openings through an opponent’s guard and improve autonomous tactics.' },
    endurance: { label: 'Endurance', stat: 'endurance', cost: 10, description: 'Improve the damage reduction gained while guarding.' },
    vitality: { label: 'Vitality', stat: 'vitality', cost: 12, description: 'Increase maximum health by 2 for every point gained.' },
    perception: { label: 'Perception', stat: 'perception', cost: 10, description: 'Read an attack earlier and improve evasion.' },
    discipline: { label: 'Discipline', stat: 'discipline', cost: 10, description: 'Help autonomous fighters choose safer tactics under pressure.' },
    charisma: { label: 'Charisma', stat: 'charisma', cost: 12, description: 'Win crowd favor for slightly greater purse and renown.' }
  };
  const {
    MODES, CLASSES, BIRTHRIGHTS, getBirthright, rollBirthright, REGIONS, COMBAT_FORMATS, getCombatFormat, createRivalHouses, createWeeklyArenaOpportunities, createCombatSides, resolveTeamRound, resolveFreeForAllRound, resolveContinuousCombatFrame, POLITICAL_OFFICES, POLITICAL_ISSUES, GEAR, EQUIPMENT, FIGHTER_STAT_FIELDS, ACUTE_INJURY_TYPES, UPGRADES, MARKET_ITEMS, LANISTA_SKILLS, lanistaSkillUnlock, CLASS_SKILL_TREES, classSkillUnlock, DOCTORE_SKILLS, doctoreSkillUnlock, getMode, getRegion, createEnemy,
    getClass, startingMaxHp, rollWandererEncounter, isRegionUnlocked, canEquip, getEquipment, equipmentBonuses, marketStock, hasManualControl, chooseAutonomousMove, rehabilitateScar, createAcuteInjury, normalizeAcuteInjury, mergeAcuteInjuries, treatAcuteInjury, resolveDailyBond, normalizeCombatProficiencies,
    fighterDefense, resolvePlayerAttack, techniqueResult, criticalChance, evasionChance, classMasteryRank, classSkillBonuses, doctoreEffects, normalizeMentorshipRecord, advanceMentorship, normalizeCareerHistory, appendCareerEvent, doctoreDailyExperience, politicalPlatformSupport, politicalEffects, crowdFavor, marketCost, upgradeCost,
    dailyRecovery, maxRosterCapacity, dailyKitchenProvision, arenaEntryCost, dailyExperience, remainingInjuryDays, dailyGrain, betweenBoutHealing, resolveEnemyAttack, boutReward, boutRenown
  } = window.LudusCore;
  const Mythology = window.LudusMythology;
  const audioController = window.LudusAudio.createAudioController(window);
  let audioUnlockAttempted = false;
  const $ = (selector) => document.querySelector(selector);
  const roman = (number) => ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][number] || String(number);
  const DEFAULT_POLITICAL_POSITIONS = { grain: 'merchantContracts', games: 'measuredLudi', provinces: 'municipalCharters', veterans: 'veteranContracts' };
  const VETERAN_ROLES = Object.freeze([
    { id: 'instructor', name: 'Senior Instructor', description: 'Leaves arena combat but continues the house Doctore’s teaching career.' },
    { id: 'medicus', name: 'Veteran Medicus', description: 'Improves daily recovery and helps active gladiators heal acute wounds.' },
    { id: 'envoy', name: 'House Envoy', description: 'Uses a proven name to strengthen rival relations and bring renown each week.' }
  ]);
  const EQUIPMENT_SLOTS = ['weapon', 'offhandWeapon', 'head', 'chest', 'shoulders', 'waist', 'legs', 'shield'];
  const SOCIAL_VISITORS = [
    { id:'grain_merchant', group:'merchants', title:'Negotiator of the Aventine', concern:'A grain factor offers a private supply contract before prices rise in the city.', names:['Gaius Lartius','Publius Naso','Decimus Fronto'], choices:[
      {id:'secure_grain',label:'Secure the supply',description:'Pay 16 denarii for 14 grain portions and reassure the household.',cost:16,effects:{food:14,morale:5,influence:2,standing:8},result:'You secured grain before the market tightened. The household feels the relief.'},
      {id:'sell_contacts',label:'Sell him your arena contacts',description:'Gain 12 denarii and political influence, but no food enters the storehouse.',effects:{denarii:12,influence:7,renown:2,standing:3},result:'Your contacts opened doors in the grain trade. The merchant left with a profitable lead.'}]},
    { id:'senator', group:'senate', title:'A Senator’s Emissary', concern:'A senator seeks a visible ally for his public programme and wants the ludus name attached to it.', names:['Lucius Aemilius','Tiberius Marcellus','Quintus Fabius'], choices:[
      {id:'endorse_games',label:'Endorse his public games',description:'Receive 28 denarii and 12 influence; the house becomes tied to his faction.',effects:{denarii:28,influence:12,renown:4,standing:8},result:'The senator’s faction now regards your ludus as a useful ally.'},
      {id:'remain_neutral',label:'Remain publicly neutral',description:'Gain 5 morale and 4 renown by appearing above factional quarrels.',effects:{morale:5,renown:4,standing:2},result:'You declined to become a factional instrument. The household appreciates your restraint.'}]},
    { id:'centurion', group:'veterans', title:'A Veteran of the Legions', concern:'A retired centurion seeks a place for himself and two discharged soldiers who need honest work.', names:['Marcus Vibius','Sextus Longinus','Aulus Celer'], choices:[
      {id:'hire_veterans',label:'Hire the veterans as instructors',description:'Pay 20 denarii. Gain morale, renown and training experience for living gladiators.',cost:20,effects:{morale:10,renown:8,fighterXp:12,influence:2,standing:8},result:'The veterans joined your household staff. Their drills brought fresh discipline to the yard.'},
      {id:'offer_pension',label:'Offer a modest pension',description:'Pay 8 denarii and earn mercy, loyalty and goodwill without adding staff.',cost:8,effects:{morale:4,mercy:5,loyalty:4,influence:2,standing:5},result:'The centurion accepted a modest pension and spoke well of your house.'}]},
    { id:'augur', group:'cult', title:'The Augur’s Warning', concern:'An augur claims the omens over the arena are unsettled and asks for support before the next public games.', names:['Gnaeus Soranus','Vettius Herennius','Spurius Labeo'], choices:[
      {id:'fund_rites',label:'Fund the public rites',description:'Spend 14 denarii for morale, influence and renown.',cost:14,effects:{morale:8,influence:6,renown:3,standing:8},result:'The rites were held before witnesses. The city’s religious circles remember your generosity.'},
      {id:'dismiss_omens',label:'Respectfully dismiss the omen',description:'Keep your purse, but lose 3 household morale.',effects:{morale:-3,renown:2,standing:-3},result:'You declined the expense without insulting the augur. Some in the household remain uneasy.'}]},
    { id:'magistrate', group:'civic', title:'The Aedile’s Request', concern:'A city magistrate wants the ludus to help stage a public exhibition and attract the crowd.', names:['Aulus Calpurnius','Marcus Tullius','Gaius Petronius'], choices:[
      {id:'sponsor_exhibition',label:'Sponsor the exhibition',description:'Spend 22 denarii for 24 renown and 8 political influence.',cost:22,effects:{renown:24,influence:8,morale:3,standing:8},result:'The exhibition filled the stands. Your ludus gained public prestige and a useful civic ally.'},
      {id:'provide_champion',label:'Provide a champion without funding',description:'A living gladiator earns experience and the house gains renown.',effects:{renown:10,fighterXp:18,loyalty:2,standing:3},result:'Your champion represented the house. The crowd remembers the spectacle.'}]},
    { id:'rival_lanista', group:'arena', title:'A Rival Lanista’s Challenge', concern:'A neighbouring lanista proposes an exhibition to settle a dispute over prestige and contracts.', names:['Titus Scorpus','Bato of Capua','Numerius Priscus'], choices:[
      {id:'accept_exhibition',label:'Accept the exhibition',description:'Gain prestige and influence, but pay 10 denarii in appearance fees.',cost:10,effects:{renown:18,influence:6,morale:3,standing:8},result:'The exhibition settled the dispute in public. Your house gained prestige and the rival agreed to respect your contracts.'},
      {id:'settle_privately',label:'Settle the matter privately',description:'Pay 6 denarii to avoid a public feud and gain morale.',cost:6,effects:{morale:5,influence:3,standing:4},result:'You settled the dispute without bloodshed. The rival left wary, but satisfied.'}]},
    { id:'matron', group:'plebs', title:'A Patroness of the Esquiline', concern:'A wealthy Roman matron wants to sponsor a charitable banquet for the city’s poor in your ludus’s name.', names:['Cornelia Severa','Aurelia Prisca','Livia Drusa'], choices:[
      {id:'host_banquet',label:'Host the banquet together',description:'Spend 12 denarii; receive patron gifts, morale and renown.',cost:12,effects:{denarii:12,morale:8,renown:8,mercy:3,standing:8},result:'The banquet was a success. The patroness praised your house and the poor remembered the meal.'},
      {id:'decline_patronage',label:'Decline the public obligation',description:'Gain 4 denarii from a private introduction, but lose 2 renown.',effects:{denarii:4,renown:-2,standing:-2},result:'You declined the obligation and accepted only a private introduction. The opportunity passed quietly.'}]}
  ];

  const baseGear = (classId) => {
    const weapon = Object.values(EQUIPMENT).find((item) => item.slot === 'weapon' && item.classes.includes(classId));
    return { weapon: weapon ? weapon.id : null, offhandWeapon: null, weaponLevel: 0, armorLevel: 0, head: null, chest: null, shoulders: null, waist: null, legs: null, shield: classId === 'spartan' ? 'hoplon' : null };
  };
  const profileGladiator = (fighter, day = 1) => ({ ...fighter, ...window.LudusCore.createGladiatorProfile(fighter, day) });
  let autoCombatTimer = null;
  const defaultState = () => ({
    day: 1, denarii: 75, food: 12, morale: 65, renown: 0, wins: 0,
    weeklyAgenda: Array(7).fill('none'),
    selectedMode: 'trial', selectedRegion: 'rome', selectedCombatFormat: 'duel', selectedTeamIds: [], selectedTitanTeamIds: [],
    arenaOpportunities: [], selectedArenaOpportunityId: null, masteredSchools: [],
    rivalHouses: createRivalHouses({ week: 1, year: 1, playerRenown: 0 }),
    titanCrucible: { status: 'locked', attempts: 0, completedDay: null, championId: null },
    upgrades: { medicus: 0, trainingYard: 0, granary: 0, armory: 0, doctore: 0, baths: 0, barracks: 0, kitchen: 0, stable: 0 },
    settings: { reducedMotion: false, animationSpeed: 'normal', confirmReset: true, theme: 'imperial', bloodEffects: 'full', damageNumbers: true, compactUi: false, audioEnabled: false, audioVolume: 35 },
    lanista: { level: 1, xp: 0, skillPoints: 1, skills: {} },
    doctore: { fighterId: null, level: 1, xp: 0, skillPoints: 0, skills: Object.fromEntries(DOCTORE_SKILLS.map((skill) => [skill.id, 0])) },
    politics: { officeTier: 0, influence: 0, issuePositions: { ...DEFAULT_POLITICAL_POSITIONS }, campaign: null, lastElection: null },
    inventory: { salves: 0, manuals: 0 },
    judgment: { mercy: 0, cruelty: 0, familyHouseholds: 0, familyUpkeep: 0, decisions: [] },
    visitors: { nextVisitDay: 6, active: null, history: [], visitsHosted: 0, standing: { merchants: 0, senate: 0, veterans: 0, cult: 0, civic: 0, arena: 0, plebs: 0 } },
    legacy: { nextCheckDay: 35, active: null, history: [], family: [], honors: [], hall: { built: false, builtDay: null, monuments: [] } },
    mythology: Mythology.defaultState(),
    marketSeed: Math.floor(Math.random() * 0xffffffff),
    markets: {}, rareRecruitOffer: null,
    rosterFilter: 'all', rosterSort: 'level', shopFighterId: null, marketRecruitClass: 'murmillo',
    fighters: FIGHTERS.map((fighter, index) => {
      const classId = ['murmillo', 'retiarius', 'thraex'][index];
      const maxHp = startingMaxHp(classId);
      return profileGladiator({
        id: `glad-${index + 1}`, name: fighter.name, archetype: fighter.archetype, classId,
        trait: fighter.trait, ...CLASSES[classId].stats, strength: fighter.stats[0],
        technique: fighter.stats[1], defense: fighter.stats[2], maxHp, hp: maxHp, level: 1, xp: 0,
        gear: baseGear(classId), proficiencies: normalizeCombatProficiencies(), skills: [], skillPoints: 0,
        focus: 'strength', injured: 0, acuteInjury: null, scars: [], injuryHistory: [], bonds: [], mentorships: [], taughtSchools: [],
        careerHistory: [{ id: 'recruited-1-' + index, type: 'recruited', day: 1, text: 'Joined the new ludus as a contracted gladiator.' }],
        practiceDays: 0, practiceSessions: 0, fallen: false, record: '0–0'
      }, 1);
    }),
    run: null, lastResult: null, log: ['A new gladiator school opens its doors in Rome.']
  });
  let state = load();
  function refreshArenaOpportunities(force = false) {
    const calendar = window.LudusWorld.campaignDate(state.day);
    const weekKey = calendar.year + '-' + calendar.weekOfYear;
    const current = Array.isArray(state.arenaOpportunities) ? state.arenaOpportunities : [];
    const valid = current.length === 3 && current.every((offer) => offer && offer.weekKey === weekKey);
    if (force || !valid) {
      const healthy = availableFighters().filter((fighter) =>
        fighter && fighter.id !== state.doctore.fighterId && fighter.hp > 0 && !fighter.fallen && !fighter.freed && !fighter.executed && fighter.injured <= 0
      ).length;
      state.arenaOpportunities = createWeeklyArenaOpportunities({
        week: calendar.weekOfYear,
        year: calendar.year,
        renown: state.renown,
        rosterCount: healthy,
        stableLevel: state.upgrades && state.upgrades.stable,
        rivalHouses: state.rivalHouses && state.rivalHouses.houses
      });
      state.selectedArenaOpportunityId = state.arenaOpportunities[0] ? state.arenaOpportunities[0].id : null;
      return;
    }
    const selected = current.find((offer) => offer.id === state.selectedArenaOpportunityId && offer.status === 'open');
    if (!selected) {
      const next = current.find((offer) => offer.status === 'open');
      state.selectedArenaOpportunityId = next ? next.id : null;
    }
  }

  function selectedArenaOpportunity() {
    return (state.arenaOpportunities || []).find((offer) =>
      offer && offer.id === state.selectedArenaOpportunityId && offer.status === 'open'
    ) || null;
  }

  refreshArenaOpportunities();

  let activeView = 'estate';

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (saved && Array.isArray(saved.fighters) && saved.fighters.length) {
        const defaults = defaultState();
        saved.selectedMode = MODES[saved.selectedMode] ? saved.selectedMode : 'trial';
        saved.selectedRegion = REGIONS[saved.selectedRegion] && isRegionUnlocked(saved.selectedRegion, Number(saved.renown) || 0)
          ? saved.selectedRegion : 'rome';
        saved.selectedCombatFormat = COMBAT_FORMATS[saved.selectedCombatFormat] ? saved.selectedCombatFormat : 'duel';
        saved.selectedTeamIds = Array.isArray(saved.selectedTeamIds)
          ? saved.selectedTeamIds.filter((id) => saved.fighters.some((fighter) => fighter.id === id)).slice(0, saved.run.formatId === 'free_for_all' ? 12 : 8) : [];
        saved.arenaOpportunities = Array.isArray(saved.arenaOpportunities) ? saved.arenaOpportunities.filter((offer) =>
          offer && typeof offer.id === 'string' && COMBAT_FORMATS[offer.formatId] && MODES[offer.modeId] && REGIONS[offer.regionId]
        ).slice(0, 4).map((offer) => ({
          ...offer,
          status: ['open', 'accepted', 'completed'].includes(offer.status) ? offer.status : 'open',
          entryFee: Math.max(1, Math.min(10000, Math.floor(Number(offer.entryFee) || 1))),
          rewardMultiplier: Math.max(0.25, Math.min(5, Number(offer.rewardMultiplier) || 1)),
          renownMultiplier: Math.max(0.25, Math.min(5, Number(offer.renownMultiplier) || 1)),
          weekKey: String(offer.weekKey || '').slice(0, 24)
        })) : [];
        saved.selectedArenaOpportunityId = typeof saved.selectedArenaOpportunityId === 'string' ? saved.selectedArenaOpportunityId : null;
        const rivalCalendar = window.LudusWorld.campaignDate(saved.day);
        saved.rivalHouses = window.LudusCore.normalizeRivalHouses(saved.rivalHouses, { week: rivalCalendar.weekOfYear, year: rivalCalendar.year, playerRenown: Number(saved.renown) || 0 });
        saved.titanCrucible = { ...defaults.titanCrucible, ...(saved.titanCrucible || {}) };
        saved.titanCrucible.status = ['locked', 'available', 'defeated'].includes(saved.titanCrucible.status) ? saved.titanCrucible.status : 'locked';
        saved.titanCrucible.attempts = Math.max(0, Math.min(100, Math.floor(Number(saved.titanCrucible.attempts) || 0)));
        saved.titanCrucible.completedDay = saved.titanCrucible.status === 'defeated'
          ? Math.max(1, Math.min(saved.day, Math.floor(Number(saved.titanCrucible.completedDay) || saved.day))) : null;
        saved.titanCrucible.championId = typeof saved.titanCrucible.championId === 'string' ? saved.titanCrucible.championId.slice(0, 80) : null;
        if (saved.titanCrucible.status === 'locked' && Number(saved.renown) >= 600
          && saved.rivalHouses.houses.length === 4
          && saved.rivalHouses.houses.every((house) => Number(saved.renown) >= Number(house.requiredRenown || 0))) {
          saved.titanCrucible.status = 'available';
        }
        saved.selectedTitanTeamIds = Array.isArray(saved.selectedTitanTeamIds)
          ? saved.selectedTitanTeamIds.filter((id) => saved.fighters.some((fighter) => fighter && fighter.id === id)).slice(0, 3) : [];
        saved.weeklyAgenda = window.LudusCore.normalizeWeeklyAgenda(saved.weeklyAgenda);
        saved.upgrades = { ...defaults.upgrades, ...saved.upgrades };
        saved.settings = { ...defaults.settings, ...saved.settings };
        saved.settings.reducedMotion = Boolean(saved.settings.reducedMotion);
        saved.settings.confirmReset = saved.settings.confirmReset !== false;
        saved.settings.animationSpeed = saved.settings.animationSpeed === 'fast' ? 'fast' : 'normal';
        saved.settings.theme = ['imperial', 'ember', 'marble'].includes(saved.settings.theme) ? saved.settings.theme : 'imperial';
        saved.settings.bloodEffects = ['full', 'reduced', 'off'].includes(saved.settings.bloodEffects) ? saved.settings.bloodEffects : 'full';
        saved.settings.damageNumbers = saved.settings.damageNumbers !== false;
        saved.settings.compactUi = Boolean(saved.settings.compactUi);
        saved.settings.audioEnabled = Boolean(saved.settings.audioEnabled);
        saved.settings.audioVolume = Math.max(0, Math.min(100, Math.round(Number(saved.settings.audioVolume ?? 35) || 0)));
        saved.lanista = { ...defaults.lanista, ...saved.lanista };
        saved.lanista.level = Math.max(1, Math.floor(Number(saved.lanista.level) || 1));
        saved.lanista.xp = Math.max(0, Math.floor(Number(saved.lanista.xp) || 0));
        saved.lanista.skillPoints = Math.max(0, Math.floor(Number(saved.lanista.skillPoints) || 0));
        saved.lanista.skills = { ...(saved.lanista.skills || {}) };
        for (const skill of LANISTA_SKILLS) {
          saved.lanista.skills[skill.id] = Math.max(0, Math.min(skill.maxRank, Math.floor(Number(saved.lanista.skills[skill.id]) || 0)));
        }
        saved.inventory = { ...defaults.inventory, ...saved.inventory };
        saved.judgment = { ...defaults.judgment, ...(saved.judgment || {}) };
        saved.judgment.mercy = Math.max(0, Math.floor(Number(saved.judgment.mercy) || 0));
        saved.judgment.cruelty = Math.max(0, Math.floor(Number(saved.judgment.cruelty) || 0));
        saved.judgment.familyHouseholds = Math.max(0, Math.floor(Number(saved.judgment.familyHouseholds) || 0));
        saved.judgment.familyUpkeep = Math.max(0, Math.floor(Number(saved.judgment.familyUpkeep) || saved.judgment.familyHouseholds));
        saved.judgment.decisions = Array.isArray(saved.judgment.decisions) ? saved.judgment.decisions.slice(0, 30) : [];
        saved.visitors = { ...defaults.visitors, ...(saved.visitors || {}) };
        saved.visitors.nextVisitDay = Math.max(2, Math.floor(Number(saved.visitors.nextVisitDay) || defaults.visitors.nextVisitDay));
        saved.visitors.visitsHosted = Math.max(0, Math.floor(Number(saved.visitors.visitsHosted) || 0));
        saved.visitors.standing = { ...defaults.visitors.standing, ...(saved.visitors.standing || {}) };
        for (const group of Object.keys(defaults.visitors.standing)) saved.visitors.standing[group] = Math.max(-100, Math.min(100, Math.floor(Number(saved.visitors.standing[group]) || 0)));
        saved.visitors.history = Array.isArray(saved.visitors.history) ? saved.visitors.history.filter((entry) => entry && typeof entry.name === 'string' && typeof entry.text === 'string').slice(0, 8) : [];
        const activeVisitor = saved.visitors.active;
        const visitorTemplate = activeVisitor && SOCIAL_VISITORS.find((entry) => entry.id === activeVisitor.templateId);
        saved.visitors.active = visitorTemplate && typeof activeVisitor.name === 'string'
          ? { id: String(activeVisitor.id || '').slice(0, 80), templateId: visitorTemplate.id, name: activeVisitor.name.slice(0, 80), rivalHouseId: saved.rivalHouses.houses.some((house) => house.id === activeVisitor.rivalHouseId) ? activeVisitor.rivalHouseId : null, arrivalDay: Math.max(1, Math.floor(Number(activeVisitor.arrivalDay) || saved.day)), expiresDay: Math.max(saved.day + 7, Math.floor(Number(activeVisitor.expiresDay) || saved.day + 13)) }
          : null;
        saved.legacy = { ...defaults.legacy, ...(saved.legacy || {}) };
        saved.legacy.nextCheckDay = Math.max(saved.day + 1, Math.floor(Number(saved.legacy.nextCheckDay) || defaults.legacy.nextCheckDay));
        saved.legacy.history = Array.isArray(saved.legacy.history)
          ? saved.legacy.history.filter((entry) => entry && typeof entry.name === 'string' && typeof entry.text === 'string').slice(0, 8)
          : [];
        const knownFighterIds = new Set(saved.fighters.filter(Boolean).map((fighter) => fighter.id));
        saved.legacy.family = Array.isArray(saved.legacy.family) ? saved.legacy.family.filter((entry) =>
          entry && knownFighterIds.has(entry.fighterId) && ['household', 'formal'].includes(entry.relation)
        ).slice(0, 40).map((entry) => ({ fighterId: entry.fighterId, name: String(entry.name || '').slice(0, 80), relation: entry.relation, day: Math.max(1, Math.min(saved.day, Math.floor(Number(entry.day) || saved.day))) })) : [];
        saved.legacy.honors = Array.isArray(saved.legacy.honors) ? saved.legacy.honors.filter((entry) =>
          entry && knownFighterIds.has(entry.fighterId) && ['purse', 'laurel', 'retirement'].includes(entry.kind)
        ).slice(0, 120).map((entry) => ({ fighterId: entry.fighterId, name: String(entry.name || '').slice(0, 80), kind: entry.kind, day: Math.max(1, Math.min(saved.day, Math.floor(Number(entry.day) || saved.day))), value: Math.max(0, Math.min(10000, Math.floor(Number(entry.value) || 0))) })) : [];
        const savedHall = saved.legacy.hall && typeof saved.legacy.hall === 'object' ? saved.legacy.hall : {};
        saved.legacy.hall = {
          built: Boolean(savedHall.built),
          builtDay: savedHall.built ? Math.max(1, Math.min(saved.day, Math.floor(Number(savedHall.builtDay) || saved.day))) : null,
          monuments: Array.isArray(savedHall.monuments) ? savedHall.monuments.filter((entry) => entry && typeof entry.fighterId === 'string' && ['plaque', 'bust', 'statue'].includes(entry.kind) && typeof entry.name === 'string').slice(0, 80).map((entry) => ({ fighterId: entry.fighterId.slice(0, 80), name: entry.name.slice(0, 80), school: String(entry.school || '').slice(0, 40), record: String(entry.record || '0–0').slice(0, 24), kind: entry.kind, inscription: String(entry.inscription || '').slice(0, 240), fate: ['living', 'fallen', 'freed', 'retired'].includes(entry.fate) ? entry.fate : 'living', day: Math.max(1, Math.min(saved.day, Math.floor(Number(entry.day) || saved.day))) })) : []
        };
        const activeLegacy = saved.legacy.active;
        const legacyVisitorFighter = activeLegacy && saved.fighters.find((fighter) =>
          fighter && fighter.id === activeLegacy.fighterId && fighter.freed && !fighter.fallen && !fighter.executed
        );
        saved.legacy.active = legacyVisitorFighter
          ? {
            id: String(activeLegacy.id || '').slice(0, 100),
            fighterId: legacyVisitorFighter.id,
            arrivalDay: Math.max(1, Math.min(saved.day, Math.floor(Number(activeLegacy.arrivalDay) || saved.day))),
            expiresDay: Math.max(saved.day, Math.min(saved.day + 13, Math.floor(Number(activeLegacy.expiresDay) || saved.day + 13)))
          }
          : null;
        saved.mythology = Mythology.normalize(saved.mythology);
        for (const item of Object.keys(saved.inventory)) saved.inventory[item] = Math.max(0, Math.floor(Number(saved.inventory[item]) || 0));
        saved.doctore = { ...defaults.doctore, ...saved.doctore };
        saved.doctore.level = Math.max(1, Math.floor(Number(saved.doctore.level) || 1));
        saved.doctore.xp = Math.max(0, Math.floor(Number(saved.doctore.xp) || 0));
        saved.doctore.skillPoints = Math.max(0, Math.floor(Number(saved.doctore.skillPoints) || 0));
        saved.doctore.skills = { ...defaults.doctore.skills, ...(saved.doctore.skills || {}) };
        for (const skill of DOCTORE_SKILLS) {
          saved.doctore.skills[skill.id] = Math.max(0, Math.min(skill.maxRank, Math.floor(Number(saved.doctore.skills[skill.id]) || 0)));
        }
        saved.politics = { ...defaults.politics, ...(saved.politics || {}) };
        saved.politics.officeTier = Math.max(0, Math.min(POLITICAL_OFFICES.length, Math.floor(Number(saved.politics.officeTier) || 0)));
        saved.politics.influence = Math.max(0, Math.floor(Number(saved.politics.influence) || 0));
        saved.politics.issuePositions = { ...DEFAULT_POLITICAL_POSITIONS, ...(saved.politics.issuePositions || {}) };
        for (const issue of POLITICAL_ISSUES) {
          if (!issue.stances.some((stance) => stance.id === saved.politics.issuePositions[issue.id])) {
            saved.politics.issuePositions[issue.id] = DEFAULT_POLITICAL_POSITIONS[issue.id];
          }
        }
        saved.politics.lastElection = typeof saved.politics.lastElection === 'string' ? saved.politics.lastElection.slice(0, 180) : null;
        const savedCampaign = saved.politics.campaign;
        const campaignOffice = savedCampaign && POLITICAL_OFFICES.find((office) => office.tier === Number(savedCampaign.targetTier));
        saved.politics.campaign = campaignOffice && campaignOffice.tier === saved.politics.officeTier + 1
          ? {
            targetTier: campaignOffice.tier,
            daysRemaining: Math.max(1, Math.min(3, Math.floor(Number(savedCampaign.daysRemaining) || 1))),
            support: Math.max(0, Math.floor(Number(savedCampaign.support) || 0)),
            actionsToday: Math.max(0, Math.min(1, Math.floor(Number(savedCampaign.actionsToday) || 0)))
          }
          : null;
        saved.marketSeed = Math.max(1, Math.floor(Number(saved.marketSeed) || defaults.marketSeed));
        saved.markets = saved.markets && typeof saved.markets === 'object' ? saved.markets : {};
        const rareOffer = saved.rareRecruitOffer;
        saved.rareRecruitOffer = rareOffer && ['samurai', 'norse_raider'].includes(rareOffer.classId)
          && typeof rareOffer.name === 'string' && Number.isFinite(Number(rareOffer.cost))
          ? { ...rareOffer, cost: Math.max(1, Math.floor(Number(rareOffer.cost))), discoveredDay: Math.max(1, Math.floor(Number(rareOffer.discoveredDay) || 1)) } : null;
        saved.rosterFilter = saved.rosterFilter === 'all' || CLASSES[saved.rosterFilter] ? saved.rosterFilter : 'all';
        saved.rosterSort = ['level', 'health', 'name', 'class'].includes(saved.rosterSort) ? saved.rosterSort : 'level';
        saved.marketRecruitClass = CLASSES[saved.marketRecruitClass] && !CLASSES[saved.marketRecruitClass].anachronistic ? saved.marketRecruitClass : 'murmillo';
        saved.fighters = saved.fighters.map((fighter, index) => {
          const legacyClass = fighter.archetype && fighter.archetype.toLowerCase().includes('retiarius')
            ? 'retiarius'
            : (fighter.archetype && fighter.archetype.toLowerCase().includes('secutor') ? 'secutor' : null);
          const classId = CLASSES[fighter.classId] ? fighter.classId : legacyClass || defaults.fighters[index % defaults.fighters.length].classId;
          const legacyGear = fighter.gear && typeof fighter.gear === 'object' ? fighter.gear : {};
          const gear = baseGear(classId);
          gear.weaponLevel = Math.max(0, Math.min(GEAR.weaponLevel.costs.length, Math.floor(Number(legacyGear.weaponLevel ?? (typeof legacyGear.weapon === 'number' ? legacyGear.weapon : 0)) || 0)));
          gear.armorLevel = Math.max(0, Math.min(GEAR.armorLevel.costs.length, Math.floor(Number(legacyGear.armorLevel ?? (typeof legacyGear.armor === 'number' ? legacyGear.armor : 0)) || 0)));
          for (const slot of EQUIPMENT_SLOTS) {
            const equipmentId = slot === 'weapon' && typeof legacyGear.weapon === 'number' ? gear.weapon : legacyGear[slot];
            if (canEquip({ classId, gear }, equipmentId) && getEquipment(equipmentId).slot === slot) gear[slot] = equipmentId;
          }
          const stats = {};
          for (const stat of FIGHTER_STAT_FIELDS) {
            const oldValue = Number(fighter[stat]);
            stats[stat] = Math.max(0, Math.min(30, Math.floor(Number.isFinite(oldValue) ? oldValue : CLASSES[classId].stats[stat] || 3)));
          }
          const knownSkills = CLASS_SKILL_TREES[classId] || [];
          const skills = Array.isArray(fighter.skills) ? fighter.skills.filter((id) => knownSkills.some((skill) => skill.id === id)) : [];
          const learnedPaths = [...new Set(knownSkills.filter((skill) => skill.path && skills.includes(skill.id)).map((skill) => skill.path))];
          const schoolPath = learnedPaths.length === 1 ? learnedPaths[0]
            : knownSkills.some((skill) => skill.path === fighter.schoolPath) ? fighter.schoolPath : null;
          const birthrightId = getBirthright(fighter.birthright) ? fighter.birthright : null;
          const normalizedBaseHp = startingMaxHp(classId, birthrightId);
          const maxHp = Math.max(normalizedBaseHp, Math.floor(Number(fighter.maxHp) || normalizedBaseHp));
          const hp = Math.max(0, Math.min(maxHp, Math.floor(Number(fighter.hp ?? maxHp) || 0)));
          const retirement = fighter.retired && fighter.retirement && VETERAN_ROLES.some((role) => role.id === fighter.retirement.role)
            ? {
              day: Math.max(1, Math.min(saved.day, Math.floor(Number(fighter.retirement.day) || saved.day))),
              role: fighter.retirement.role,
              influence: Math.max(1, Math.min(100, Math.floor(Number(fighter.retirement.influence) || 1)))
            }
            : null;
          const acuteInjury = window.LudusCore.normalizeAcuteInjury(fighter.acuteInjury);
          const mentorships = Array.isArray(fighter.mentorships)
            ? fighter.mentorships.map((entry) => window.LudusCore.normalizeMentorshipRecord(entry, saved.day)).filter(Boolean).slice(-8)
            : [];
          const taughtSchools = [...new Set([
            ...(Array.isArray(fighter.taughtSchools) ? fighter.taughtSchools : []),
            ...mentorships.filter((entry) => entry.knowledgeTransferred).map((entry) => entry.schoolId)
          ])].filter((schoolId) => CLASSES[schoolId] && schoolId !== classId).slice(0, Object.keys(CLASSES).length);
          let careerHistory = window.LudusCore.normalizeCareerHistory(fighter.careerHistory, saved.day);
          if (!careerHistory.length) {
            const legacyEvents = [];
            if (Number(fighter.recruitmentDay) > 0) legacyEvents.push({ type: 'recruited', day: fighter.recruitmentDay, text: 'Joined the ludus under a new contract.' });
            for (const entry of Array.isArray(fighter.injuryHistory) ? fighter.injuryHistory : []) {
              const text = String(entry.text || '');
              const type = /scar rehabilitat/i.test(text) ? 'scar_rehabilitation'
                : /permanent scar|left a permanent scar/i.test(text) ? 'scar'
                  : /recover/i.test(text) ? 'recovery'
                    : /treat|medicus|splint|compress|stitch|immobil/i.test(text) ? 'treatment' : 'injury';
              legacyEvents.push({ type, day: entry.day, text });
            }
            for (const entry of mentorships) {
              if (entry.trainingDays >= 7) legacyEvents.push({ type: 'mentorship', day: entry.lastDay, text: entry.knowledgeTransferred ? 'Completed a school apprenticeship and received personal knowledge transfer.' : 'Established a recorded mentorship with ' + entry.teacherName + '.' });
            }
            if (retirement) legacyEvents.push({ type: 'retirement', day: retirement.day, text: 'Retired from arena combat as ' + ((VETERAN_ROLES.find((role) => role.id === retirement.role) || {}).name || 'a veteran') + '.' });
            if (fighter.freed) legacyEvents.push({ type: 'freedom', day: saved.day, text: 'Freedom was granted; their name and arena record remain in the house chronicle.' });
            if (fighter.fallen) legacyEvents.push({ type: 'fallen', day: saved.day, text: 'Fell in the arena; their career is preserved in the house chronicle.' });
            careerHistory = window.LudusCore.normalizeCareerHistory(legacyEvents, saved.day);
          }
          const adoptiveTie = (saved.legacy.family || []).find((entry) => entry.fighterId === fighter.id) || null;
          const freedom = fighter.freed
            ? {
              day: Math.max(1, Math.min(saved.day, Math.floor(Number(fighter.freedom && fighter.freedom.day) || saved.day))),
              influence: Math.max(1, Math.min(100, Math.floor(Number(fighter.freedom && fighter.freedom.influence) || Number(retirement && retirement.influence) || 1))),
              formerRole: VETERAN_ROLES.some((role) => role.id === (fighter.freedom && fighter.freedom.formerRole || retirement && retirement.role))
                ? (fighter.freedom && fighter.freedom.formerRole || retirement.role) : null,
              renownGain: Math.max(0, Math.min(10, Math.floor(Number(fighter.freedom && fighter.freedom.renownGain) || 0))),
              politicalInfluenceGain: Math.max(0, Math.min(10, Math.floor(Number(fighter.freedom && fighter.freedom.politicalInfluenceGain) || 0))),
              visits: Math.max(0, Math.min(4, Math.floor(Number(fighter.freedom && fighter.freedom.visits) || 0))),
              lastVisitDay: Math.max(0, Math.min(saved.day, Math.floor(Number(fighter.freedom && fighter.freedom.lastVisitDay) || 0))),
              nextVisitDay: Math.max(saved.day + 1, Math.floor(Number(fighter.freedom && fighter.freedom.nextVisitDay) || saved.day + 35))
            }
            : null;
          return {
            ...fighter,
            classId,
            birthright: birthrightId,
            proficiencies: normalizeCombatProficiencies(fighter.proficiencies),
            rangedState: window.LudusCore.createRangedState({ ...fighter, classId, gear }),
            ...stats,
            maxHp,
            hp,
            gear,
            skills,
            schoolPath,
            skillPoints: Math.max(0, Math.floor(Number(fighter.skillPoints) || Math.max(0, (Number(fighter.level) || 1) - 1 - skills.length))),
            injured: Math.max(0, Math.floor(Number(fighter.injured) || 0), acuteInjury ? acuteInjury.daysRemaining : 0),
            acuteInjury,
            mentorships,
            taughtSchools,
            careerHistory,
            freedom,
            scars: Array.isArray(fighter.scars) ? fighter.scars.filter((scar) => scar && typeof scar.id === 'string' && typeof scar.name === 'string' && FIGHTER_STAT_FIELDS.includes(scar.stat)).slice(0, 3).map((scar) => ({ ...scar, rehabilitated: Boolean(scar.rehabilitated) })) : [],
            injuryHistory: Array.isArray(fighter.injuryHistory) ? fighter.injuryHistory.filter((entry) => entry && typeof entry.text === 'string').slice(-12) : [],
            bonds: Array.isArray(fighter.bonds) ? fighter.bonds.filter((bond) => bond && typeof bond.partnerId === 'string').map((bond) => window.LudusCore.normalizeBond(bond)).filter(Boolean).slice(-8) : [],
            practiceDays: Math.max(0, Math.floor(Number(fighter.practiceDays) || 0)),
            practiceSessions: Math.max(0, Math.floor(Number(fighter.practiceSessions) || 0)),
            focus: FIGHTER_STAT_FIELDS.includes(fighter.focus) ? fighter.focus : 'strength',
            loyalty: Math.max(0, Math.min(100, Math.floor(Number(fighter.loyalty ?? 50) || 0))),
            fear: Math.max(0, Math.min(100, Math.floor(Number(fighter.fear) || 0))),
            familyReunited: Boolean(fighter.familyReunited), freed: Boolean(fighter.freed), executed: Boolean(fighter.executed),
            adoptedFamily: adoptiveTie ? { relation: adoptiveTie.relation, day: adoptiveTie.day } : null,
            personalSavings: Math.max(0, Math.min(10000, Math.floor(Number(fighter.personalSavings) || 0))),
            retirementFund: Math.max(0, Math.min(10000, Math.floor(Number(fighter.retirementFund) || 0))),
            honorTitle: fighter.honorTitle === 'Laureate' ? 'Laureate' : null,
            retired: Boolean(retirement), retirement
          };
        }).map((fighter) => profileGladiator(fighter, fighter.recruitmentDay || saved.day || 1));
        const rememberedMasteries = Array.isArray(saved.masteredSchools) ? saved.masteredSchools.filter((schoolId) => CLASSES[schoolId]) : [];
        const earnedMasteries = saved.fighters.filter((fighter) => classMasteryRank(fighter.level) >= 4).map((fighter) => fighter.classId);
        saved.masteredSchools = [...new Set([...rememberedMasteries, ...earnedMasteries])];
        saved.fighters = saved.fighters.map((fighter) => {
          const loadout = fighter.crossSchool;
          const schoolId = loadout && loadout.schoolId;
          const passiveSkillId = loadout && loadout.passiveSkillId;
          const valid = typeof schoolId === 'string' && schoolId !== fighter.classId
            && (saved.masteredSchools.includes(schoolId) || (fighter.taughtSchools || []).includes(schoolId))
            && (CLASS_SKILL_TREES[schoolId] || []).some((skill) => skill.id === passiveSkillId);
          return { ...fighter, crossSchool: valid ? { schoolId, passiveSkillId } : null };
        });

        saved.doctore.fighterId = saved.fighters.some((fighter) => fighter.id === saved.doctore.fighterId && !fighter.fallen && !fighter.freed && !fighter.executed && (!fighter.retired || fighter.retirement?.role === 'instructor'))
          ? saved.doctore.fighterId : null;
        while (saved.doctore.xp >= 100) {
          saved.doctore.xp -= 100;
          saved.doctore.level += 1;
          saved.doctore.skillPoints += 1;
        }
        if (!Array.isArray(saved.log)) saved.log = defaults.log;
        for (const [id, upgrade] of Object.entries(UPGRADES)) {
          saved.upgrades[id] = Math.max(0, Math.min(upgrade.maxLevel, Math.floor(Number(saved.upgrades[id]) || 0)));
        }
        if (saved.run) {
          if (saved.run.phase === 'death') saved.run = null;
          else {
            saved.run.rivalHouseId = saved.rivalHouses.houses.some((house) => house.id === saved.run.rivalHouseId) ? saved.run.rivalHouseId : null;
            saved.run.rivalBoutRecords = Array.isArray(saved.run.rivalBoutRecords) ? saved.run.rivalBoutRecords.filter((key) => typeof key === 'string').slice(-12) : [];
            saved.run.modeId = MODES[saved.run.modeId] ? saved.run.modeId : saved.selectedMode;
            saved.run.regionId = REGIONS[saved.run.regionId] && isRegionUnlocked(saved.run.regionId, Number(saved.renown) || 0)
              ? saved.run.regionId : saved.selectedRegion;
            saved.run.control = saved.run.control === 'manual' && hasManualControl(saved.lanista.skills) ? 'manual' : 'auto';
            saved.run.weatherId = typeof saved.run.weatherId === 'string' && window.LudusWorld.WEATHER[saved.run.weatherId] ? saved.run.weatherId : null;
            saved.run.animating = false;
            saved.run.damage = null;
            saved.run.bloodBurst = null;
            if (saved.run.teamBattle) {
              const format = getCombatFormat(saved.run.formatId);
              const playerIds = Array.isArray(saved.run.playerIds)
                ? [...new Set(saved.run.playerIds.filter((id) => saved.fighters.some((fighter) => fighter.id === id)))].slice(0, 8) : [];
              const enemies = Array.isArray(saved.run.enemies)
                ? saved.run.enemies.filter((enemy) => enemy && typeof enemy.id === 'string' && Number.isFinite(Number(enemy.hp)) && Number.isFinite(Number(enemy.maxHp))).slice(0, format.enemyCount) : [];
              if (format.id === 'duel' || playerIds.length !== format.playerCount || enemies.length !== format.enemyCount) {
                saved.run = null;
              } else {
                saved.run.formatId = format.id;
                saved.run.combatVariant = format.variant || null;
                saved.run.playerIds = playerIds;
                saved.run.enemies = enemies.map((enemy) => ({
                  ...enemy, hp: Math.max(0, Math.min(Number(enemy.maxHp) || 1, Math.floor(Number(enemy.hp) || 0))),
                  maxHp: Math.max(1, Math.floor(Number(enemy.maxHp) || 1)),
                  bossPhase: enemy.boss ? Math.max(1, Math.min(3, Math.floor(Number(enemy.bossPhase) || 1))) : 0,
                  rangeBand: Math.max(1, Math.min(4, Math.floor(Number(enemy.rangeBand) || 1)))
                }));
                const enemyIds = new Set(enemies.map((enemy) => enemy.id));
                const validSavedMoves = ['strike', 'guard', 'feint', 'technique', 'disarm', 'pickup', 'chain-yank', 'shoot', 'reload', 'advance', 'retreat', 'steer', 'charge', 'brake', 'right-chariot'];
                saved.run.playerActions = Object.fromEntries(Object.entries(saved.run.playerActions || {}).filter(([id, action]) =>
                  playerIds.includes(id) && action && validSavedMoves.includes(action.move)
                ).map(([id, action]) => [id, { move: action.move, targetId: enemyIds.has(action.targetId) ? action.targetId : null }]));
                saved.run.specialUsed = saved.run.specialUsed && typeof saved.run.specialUsed === 'object' ? { ...saved.run.specialUsed } : {};
                saved.run.continuousCombat = true;
                saved.run.combatTempo = saved.run.combatTempo && typeof saved.run.combatTempo === 'object' ? saved.run.combatTempo : {};
                saved.run.playerOrders = Object.fromEntries(Object.entries(saved.run.playerOrders || {}).filter(([id, order]) =>
                  playerIds.includes(id) && order && validSavedMoves.includes(order.move)
                ).map(([id, order]) => [id, { move: order.move, targetId: enemyIds.has(order.targetId) ? order.targetId : null }]));
                if (format.variant === 'chariots') {
                  const defaults = window.LudusCore.createChariotState(playerIds, enemies.map((enemy) => enemy.id));
                  const savedCarts = saved.run.chariotState && typeof saved.run.chariotState === 'object' ? saved.run.chariotState : {};
                  const clampVehicle = (value, fallback, maximum = 100) => {
                    if (value === null || value === undefined || value === '') return fallback;
                    const number = Number(value);
                    return Math.max(0, Math.min(maximum, Number.isFinite(number) ? number : fallback));
                  };
                  const normalizeCart = (base, source, memberIds) => {
                    const cart = source && typeof source === 'object' ? source : {};
                    const horseSource = cart.horses && typeof cart.horses === 'object' ? cart.horses : {};
                    const horseDefaults = base.horses || {};
                    const savedHorses = Array.isArray(horseSource.horses) && horseSource.horses.length === 2
                      ? horseSource.horses : horseDefaults.horses;
                    const horses = savedHorses.map((horse, index) => {
                      const fallback = horseDefaults.horses[index] || {};
                      const entry = horse && typeof horse === 'object' ? horse : {};
                      return {
                        id: index === 0 ? 'near' : 'off',
                        name: typeof entry.name === 'string' ? entry.name.slice(0, 48) : fallback.name,
                        endurance: clampVehicle(entry.endurance, fallback.endurance),
                        speed: clampVehicle(entry.speed, fallback.speed),
                        strength: clampVehicle(entry.strength, fallback.strength),
                        temperament: clampVehicle(entry.temperament, fallback.temperament)
                      };
                    });
                    const average = (key) => Math.round((horses[0][key] + horses[1][key]) / 2);
                    const driverId = memberIds.includes(cart.driverId) ? cart.driverId : (memberIds[0] || null);
                    const supportId = memberIds.includes(cart.crew && cart.crew.supportId) && cart.crew.supportId !== driverId
                      ? cart.crew.supportId : (memberIds.find((id) => id !== driverId) || null);
                    const crewRole = supportId
                      ? (['archer', 'shield-guard', 'spotter'].includes(cart.crew && cart.crew.supportRole) ? cart.crew.supportRole : 'spotter')
                      : null;
                    const integrity = clampVehicle(cart.integrity, base.integrity);
                    return {
                      ...base, ...cart,
                      integrity,
                      horseStamina: clampVehicle(cart.horseStamina, base.horseStamina),
                      handling: clampVehicle(cart.handling, base.handling),
                      speed: clampVehicle(cart.speed, base.speed, 5),
                      horses: {
                        ...horseDefaults, ...horseSource, horses,
                        endurance: clampVehicle(horseSource.endurance, average('endurance')),
                        speed: clampVehicle(horseSource.speed, average('speed')),
                        strength: clampVehicle(horseSource.strength, average('strength')),
                        temperament: clampVehicle(horseSource.temperament, average('temperament')),
                        bond: clampVehicle(horseSource.bond, horseDefaults.bond)
                      },
                      crew: { ...(base.crew || {}), ...(cart.crew || {}), driverId, supportId, supportRole: crewRole },
                      driverId,
                      overturned: Boolean(cart.overturned),
                      disabled: integrity <= 0
                    };
                  };
                  const tracks = new Set(['packed-sand', 'deep-sand', 'rutted-sand', 'damp-sand']);
                  const savedTrack = savedCarts.track && typeof savedCarts.track === 'object' && tracks.has(savedCarts.track.id)
                    ? savedCarts.track : defaults.track;
                  saved.run.chariotState = {
                    players: normalizeCart(defaults.players, savedCarts.players, playerIds),
                    enemies: normalizeCart(defaults.enemies, savedCarts.enemies, enemies.map((enemy) => enemy.id)),
                    track: {
                      ...defaults.track, ...savedTrack,
                      grip: clampVehicle(savedTrack.grip, defaults.track.grip),
                      firmness: clampVehicle(savedTrack.firmness, defaults.track.firmness),
                      ruts: clampVehicle(savedTrack.ruts, defaults.track.ruts)
                    }
                  };
                } else {
                  saved.run.chariotState = null;
                }
                saved.run.combatEvents = [];
                saved.run.round = Math.max(1, Math.floor(Number(saved.run.round) || 1));
                saved.run.wins = Math.max(0, Math.floor(Number(saved.run.wins) || 0));
                saved.run.fighterWins = Object.fromEntries(playerIds.map((id) => [id, Math.max(0, Math.floor(Number(saved.run.fighterWins && saved.run.fighterWins[id]) || (saved.run.wins && !saved.run.fighterWins ? saved.run.wins : 0)))]));
                saved.run.freeForAll = Boolean(saved.run.freeForAll && saved.run.formatId === 'free_for_all');
                saved.run.titanDefeatedByPlayer = Boolean(saved.run.titanDefeatedByPlayer);
                saved.run.boutsTotal = saved.run.freeForAll ? 1 : Math.max(1, Math.min(getMode(saved.run.modeId).enemies.length, Math.floor(Number(saved.run.boutsTotal) || getMode(saved.run.modeId).enemies.length)));
              }
            } else {
              saved.run.specialUsed = Boolean(saved.run.specialUsed);
              saved.run.continuousCombat = true;
              saved.run.combatTempo = saved.run.combatTempo && typeof saved.run.combatTempo === 'object' ? saved.run.combatTempo : {};
              const validSoloMoves = ['strike', 'guard', 'feint', 'technique', 'disarm', 'shoot', 'reload', 'advance', 'retreat'];
              const soloEnemyId = saved.run.enemy && typeof saved.run.enemy.id === 'string' ? saved.run.enemy.id : null;
              const soloOrder = saved.run.playerOrders && saved.run.playerOrders[saved.run.fighterId];
              saved.run.playerOrders = soloOrder && validSoloMoves.includes(soloOrder.move)
                ? { [saved.run.fighterId]: { move: soloOrder.move, targetId: soloOrder.targetId === soloEnemyId ? soloEnemyId : null } }
                : {};
              saved.run.combatEvents = [];
              saved.run.animation = saved.run.enemy && saved.run.enemy.hp <= 0 ? 'enemy-fall' : 'idle';
              saved.run.bloodMarks = {
                player: Math.min(5, Math.max(0, Math.floor(Number(saved.run.bloodMarks && saved.run.bloodMarks.player) || 0))),
                enemy: Math.min(5, Math.max(0, Math.floor(Number(saved.run.bloodMarks && saved.run.bloodMarks.enemy) || 0)))
              };
            }
          }
        }
        return saved;
      }
    } catch (error) {
      console.warn('Could not load saved ludus:', error);
    }
    return defaultState();
  }

  function save() {
    if (state.run && state.run.pendingResolution) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Could not save ludus:', error);
      toast('Progress could not be saved in this browser.');
    }
  }

  function getMarketStock(regionId = state.selectedRegion) {
    const stock = marketStock(state.day, regionId, state.marketSeed);
    const saved = state.markets[regionId];
    if (saved && saved.day === state.day && saved.regionId === regionId && Array.isArray(saved.offers)) {
      const quantities = new Map(saved.offers.filter((offer) => offer && getEquipment(offer.id)).map((offer) => [offer.id, offer.quantity]));
      stock.offers = stock.offers.map((offer) => ({
        ...offer,
        quantity: Math.max(0, Math.min(1, Math.floor(Number(quantities.has(offer.id) ? quantities.get(offer.id) : offer.quantity) || 0)))
      }));
    }
    state.markets[regionId] = stock;
    return stock;
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function toast(message) {
    const item = document.createElement('div');
    item.className = 'toast';
    item.textContent = message;
    $('#toast-region').append(item);
    window.setTimeout(() => item.remove(), 3000);
  }

  function log(message) {
    state.log.unshift(message);
    state.log = state.log.slice(0, 5);
  }

  function recordCareerEvent(fighter, type, text) {
    return window.LudusCore.appendCareerEvent(fighter, type, text, state.day);
  }

  function grantFighterXp(fighter, amount) {
    state.masteredSchools = Array.isArray(state.masteredSchools) ? state.masteredSchools : [];
    fighter.xp = Math.max(0, Number(fighter.xp) || 0) + amount;
    while (fighter.xp >= 100) {
      fighter.xp -= 100;
      fighter.level += 1;
      fighter.skillPoints = (fighter.skillPoints || 0) + 1;
      fighter.maxHp += 5;
      fighter.hp = Math.min(fighter.maxHp, fighter.hp + 5);
      state.renown += 10;
      log(`${fighter.name} reached level ${fighter.level}, gained a class-skill point, and earned house renown.`);
      if (classMasteryRank(fighter.level) === 4 && !state.masteredSchools.includes(fighter.classId)) {
        state.masteredSchools.push(fighter.classId);
        log(`${getClass(fighter.classId).name} is now a mastered school. Its signature technique and passives can be studied by other gladiators.`);
      }
    }
  }

  function grantLanistaXp(amount) {
    state.lanista.xp += amount;
    while (state.lanista.xp >= 100) {
      state.lanista.xp -= 100;
      state.lanista.level += 1;
      state.lanista.skillPoints += 1;
      log(`Your reputation as a lanista grows. You reached level ${state.lanista.level}.`);
    }
  }

  function buyLanistaSkill(id) {
    if (state.run) return toast('Finish or leave the active arena run before investing in lanista skills.');
    const skill = LANISTA_SKILLS.find((entry) => entry.id === id);
    if (!skill) return toast('That lanista discipline is unavailable.');
    const rank = state.lanista.skills[id] || 0;
    if (rank >= skill.maxRank) return toast('That discipline is already mastered.');
    const unlock = lanistaSkillUnlock(id, state.lanista.level, state.lanista.skills);
    if (!unlock.available && unlock.reason === 'level') return toast(`Reach lanista level ${skill.requiresLevel} to study this discipline.`);
    if (!unlock.available && unlock.reason === 'prerequisite') {
      const missing = unlock.missing.map((requirement) => {
        const prerequisite = LANISTA_SKILLS.find((entry) => entry.id === requirement.id);
        return (prerequisite ? prerequisite.name : requirement.id) + ' rank ' + requirement.rank;
      }).join(', ');
      return toast('First master: ' + missing + '.');
    }
    if (!unlock.available) return toast('That Lanista path is unavailable.');
    if (state.lanista.skillPoints < 1) return toast('Earn a lanista level to gain another skill point.');
    state.lanista.skillPoints -= 1;
    state.lanista.skills[id] = rank + 1;
    log(`${skill.name} advanced to rank ${rank + 1}.`);
    render();
    toast(`${skill.name} advanced to rank ${rank + 1}.`);
  }

  function buyClassSkill(fighterId, skillId) {
    if (state.run) return toast('Finish or leave the active arena run before changing a fighter’s skills.');
    const fighter = fighterById(fighterId);
    const skill = (CLASS_SKILL_TREES[fighter && fighter.classId] || []).find((entry) => entry.id === skillId);
    if (!fighter || !skill) return toast('That fighter or class discipline is unavailable.');
    if (fighter.skills.includes(skillId)) return toast('This class skill is already learned.');
    const unlock = classSkillUnlock(fighter, skillId);
    if (!unlock.available && unlock.reason === 'level') return toast(`Reach fighter level ${skill.requiredLevel} to learn ${skill.name}.`);
    if (!unlock.available && unlock.reason === 'prerequisite') {
      const missing = unlock.missing.map((requirement) => (CLASS_SKILL_TREES[fighter.classId] || []).find((entry) => entry.id === requirement.id)?.name || requirement.id).join(', ');
      return toast('First learn: ' + missing + '.');
    }
    if (!unlock.available && unlock.reason === 'path') return toast('This gladiator has committed to the ' + unlock.selectedPathName + ' path.');
    if (!unlock.available) return toast('That school discipline is unavailable.');
    if (fighter.skillPoints < 1) return toast('Earn a fighter level to gain another class-skill point.');
    fighter.skills.push(skillId);
    if (skill.path && !fighter.schoolPath) fighter.schoolPath = skill.path;
    fighter.skillPoints -= 1;
    log(`${fighter.name} learned ${skill.name}.`);
    render();
    toast(`${fighter.name} learned ${skill.name}.`);
  }

  function buyDoctoreSkill(skillId) {
    const skill = DOCTORE_SKILLS.find((candidate) => candidate.id === skillId);
    if (!skill || state.doctore.skillPoints < 1 || state.doctore.skills[skillId] >= skill.maxRank) return;
    const unlock = doctoreSkillUnlock(skillId, state.doctore.skills);
    if (!unlock.available) {
      const missing = unlock.missing.map((requirement) => {
        const prerequisite = DOCTORE_SKILLS.find((entry) => entry.id === requirement.id);
        return (prerequisite ? prerequisite.name : requirement.id) + ' rank ' + requirement.rank;
      }).join(', ');
      return toast('First master: ' + missing + '.');
    }
    state.doctore.skillPoints -= 1;
    state.doctore.skills[skillId] += 1;
    log(`The Doctore mastered a rank of ${skill.name}.`);
    render();
    toast(`${skill.name} improved to rank ${state.doctore.skills[skillId]}.`);
  }

  function buyMarketItem(id) {
    if (state.run) return toast('Finish or leave the active arena run before visiting the market.');
    const item = MARKET_ITEMS[id];
    if (!item) return toast('That vendor has no such stock.');
    const cost = currentMarketPrice(item.cost);
    if (state.denarii < cost) return toast(`You need ${cost} denarii for ${item.name}.`);
    state.denarii -= cost;
    if (id === 'grain') state.food += item.stock;
    else if (id === 'salve') state.inventory.salves += 1;
    else if (id === 'manual') state.inventory.manuals += 1;
    log(`Bought ${item.name} for ${cost} denarii in ${getRegion(state.selectedRegion).name}.`);
    render();
    toast(`${item.name} added to your stores.`);
  }

  function buyEquipment(id) {
    if (state.run) return toast('Finish or leave the active arena run before visiting the smithy.');
    const item = getEquipment(id);
    const fighterSelect = $('#smith-fighter');
    const fighter = fighterById(fighterSelect && fighterSelect.value || state.shopFighterId);
    const stock = getMarketStock(state.selectedRegion);
    const offer = stock.offers.find((entry) => entry.id === id);
    if (!item || !fighter || fighter.fallen || !offer || offer.quantity < 1) return toast('That piece is no longer available from the smithy.');
    if (!canEquip(fighter, item.id)) return toast(`${item.name} is not compatible with the ${getClass(fighter.classId).name} school.`);
    const cost = currentMarketPrice(offer.cost);
    if (state.denarii < cost) return toast(`You need ${cost} denarii for ${item.name}.`);
    state.denarii -= cost;
    fighter.gear[item.slot] = item.id;
    offer.quantity -= 1;
    state.shopFighterId = fighter.id;
    log(`${fighter.name} equipped ${item.name} from the ${getRegion(state.selectedRegion).name} smithy.`);
    render();
    toast(`${item.name} fitted to ${fighter.name}'s ${item.slot}.`);
  }

  function appendInjuryHistory(fighter, text) {
    fighter.injuryHistory = Array.isArray(fighter.injuryHistory) ? fighter.injuryHistory : [];
    fighter.injuryHistory.push({ day: state.day, text });
    fighter.injuryHistory = fighter.injuryHistory.slice(-12);
  }

  function recordChronicScar(fighter, scar, woundName = 'an untreated wound') {
    if (!fighter || !scar) return;
    fighter.scars = Array.isArray(fighter.scars) ? fighter.scars : [];
    if (fighter.scars.length >= 3) return;
    fighter.scars.push({ ...scar, day: scar.day || state.day, healedDay: state.day });
    appendInjuryHistory(fighter, 'The untreated ' + woundName.toLowerCase() + ' left a permanent scar: ' + scar.name + '. ' + scar.detail);
    recordCareerEvent(fighter, 'scar', woundName + ' left a permanent scar: ' + scar.name + '.');
    log(fighter.name + ' bears a permanent scar after recovering from ' + woundName.toLowerCase() + '.');
  }

  function receiveAcuteInjury(fighter, damage) {
    if (!fighter || fighter.hp <= 0) return null;
    const incoming = window.LudusCore.createAcuteInjury(damage, fighter.vitality, Math.random(), Math.random(), Math.random(), state.day);
    if (!incoming) return null;
    const current = window.LudusCore.normalizeAcuteInjury(fighter.acuteInjury);
    const merged = window.LudusCore.mergeAcuteInjuries(current, incoming);
    const legacyDays = current ? 0 : Math.max(0, Math.floor(Number(fighter.injured) || 0));
    const totalDays = Math.min(6, Math.max(merged.daysRemaining, legacyDays));
    fighter.acuteInjury = { ...merged, daysRemaining: totalDays };
    fighter.injured = totalDays;
    appendInjuryHistory(fighter, 'Suffered ' + merged.name.toLowerCase() + ' (' + merged.severityLabel.toLowerCase() + '); ' + totalDays + ' days of recovery required.');
    recordCareerEvent(fighter, 'injury', merged.name + ' · ' + merged.severityLabel + ' · ' + totalDays + ' recovery days.');
    log(fighter.name + ' suffered ' + merged.name.toLowerCase() + ' · ' + merged.severityLabel.toLowerCase() + '.');
    return fighter.acuteInjury;
  }

  function recoverFighterInjury(fighter, remainingDays) {
    if (!fighter) return;
    const previousDays = Math.max(0, Math.floor(Number(fighter.injured) || 0));
    const nextDays = Math.max(0, Math.min(previousDays, Math.floor(Number(remainingDays) || 0)));
    fighter.injured = nextDays;
    if (!fighter.acuteInjury) return;
    const woundName = fighter.acuteInjury.name || 'acute wound';
    const recoveredDays = Math.max(0, previousDays - nextDays);
    const outcome = window.LudusCore.recoverAcuteInjury(fighter.acuteInjury, recoveredDays);
    fighter.acuteInjury = outcome.injury;
    if (outcome.scar) recordChronicScar(fighter, outcome.scar, woundName);
    if (outcome.recovered) {
      appendInjuryHistory(fighter, 'Recovered from ' + woundName.toLowerCase() + '.');
      recordCareerEvent(fighter, 'recovery', 'Recovered from ' + woundName.toLowerCase() + '.');
    }
  }

  function shortenFighterInjury(fighter, days) {
    if (!fighter) return;
    const current = Math.max(0, Math.floor(Number(fighter.injured) || 0));
    recoverFighterInjury(fighter, Math.max(0, current - Math.max(0, Math.floor(Number(days) || 0))));
  }

  function useSalve(fighterId) {
    if (state.run) return toast('Finish or leave the active arena run before treating a fighter.');
    const fighter = fighterById(fighterId);
    if (!fighter || fighter.fallen || state.inventory.salves < 1) return toast('Choose a living fighter and a salve from your stores.');
    if (fighter.hp >= fighter.maxHp && fighter.injured <= 0) return toast('This fighter does not need treatment.');
    state.inventory.salves -= 1;
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + 18);
    shortenFighterInjury(fighter, 1);
    log(`${fighter.name} received a medicus salve.`);
    render();
    toast(`${fighter.name} recovered under the medicus's care.`);
  }

  function studyManual(fighterId) {
    if (state.run) return toast('Finish or leave the active arena run before training a fighter.');
    const fighter = fighterById(fighterId);
    if (!fighter || fighter.fallen || state.inventory.manuals < 1) return toast('Choose a living fighter and a wax-tablet manual from your stores.');
    state.inventory.manuals -= 1;
    grantFighterXp(fighter, 30);
    log(`${fighter.name} studied the Doctore’s wax tablets.`);
    render();
    toast(`${fighter.name} gained 30 training XP.`);
  }

  function fighterById(id) {
    return state.fighters.find((fighter) => fighter.id === id);
  }

  function availableFighters() {
    return state.fighters.filter((fighter) => !fighter.fallen && !fighter.freed && !fighter.executed && !fighter.retired);
  }

  function veteranForRole(roleId) {
    return state.fighters.find((fighter) => fighter.retired && !fighter.freed && !fighter.fallen && !fighter.executed && fighter.retirement && fighter.retirement.role === roleId) || null;
  }

  function veteranRoleTaken(roleId, exceptFighterId = null) {
    if (roleId === 'instructor' && state.doctore.fighterId && state.doctore.fighterId !== exceptFighterId) return true;
    return state.fighters.some((fighter) => fighter.retired && !fighter.freed && !fighter.fallen && !fighter.executed && fighter.id !== exceptFighterId && fighter.retirement && fighter.retirement.role === roleId);
  }

  function canRetireFighter(fighter) {
    if (!fighter || fighter.fallen || fighter.freed || fighter.executed || fighter.retired) return false;
    const age = Number(fighter.identity && fighter.identity.age) || 0;
    const scars = Array.isArray(fighter.scars) ? fighter.scars.length : 0;
    return Number(fighter.level) >= 10 || age >= 38 || scars >= 2;
  }

  function veteranInfluence(fighter) {
    if (!fighter) return 1;
    const level = Math.max(1, Number(fighter.level) || 1);
    const age = Math.max(0, Number(fighter.identity && fighter.identity.age) || 0);
    const wins = Math.max(0, Number(String(fighter.record || '0–0').split(/[–-]/)[0]) || 0);
    const scars = Array.isArray(fighter.scars) ? fighter.scars.length : 0;
    return Math.max(1, Math.min(100, Math.floor(level * 3 + Math.min(20, wins) * 1.5 + scars * 4 + Math.max(0, age - 30) / 4)));
  }

  function trainingStudents() {
    return availableFighters().filter((fighter) => fighter.id !== state.doctore.fighterId);
  }

  function activeDoctore() {
    const fighter = fighterById(state.doctore.fighterId);
    return fighter && !fighter.fallen && !fighter.freed && !fighter.executed && (!fighter.retired || fighter.retirement?.role === 'instructor') ? fighter : null;
  }

  function currentMarketPrice(baseCost, regionId = state.selectedRegion) {
    const politics = politicalEffects(state.politics, regionId);
    const divine = Mythology.getActiveEffects(state.mythology).effects;
    politics.marketDiscount = (politics.marketDiscount || 0) + (divine.marketDiscount || 0) - (divine.marketSurcharge || 0);
    return marketCost(baseCost, state.lanista.skills, regionId, politics);
  }

  function fighterContractPrice() {
    return currentMarketPrice(35);
  }

  function improveFighterStat(fighter, stat, amount = 1) {
    if (!fighter || !FIGHTER_STAT_FIELDS.includes(stat)) return false;
    const requested = Math.max(1, Math.min(3, Math.floor(Number(amount) || 1)));
    const current = Math.max(0, Math.floor(Number(fighter[stat]) || 0));
    const gain = Math.min(requested, Math.max(0, 30 - current));
    if (gain <= 0) return false;
    fighter[stat] = current + gain;
    if (stat === 'vitality') {
      fighter.maxHp += gain * 2;
      fighter.hp = Math.min(fighter.maxHp, fighter.hp + gain * 2);
    }
    return true;
  }

  function grantDoctoreXp(amount) {
    state.doctore.xp += Math.max(0, Math.floor(Number(amount) || 0));
    while (state.doctore.xp >= 100) {
      state.doctore.xp -= 100;
      state.doctore.level += 1;
      state.doctore.skillPoints += 1;
      log(`The Doctore's teaching earns respect. Teaching rank ${state.doctore.level} reached.`);
    }
  }

  function fighterHealth(fighter) {
    return Math.max(0, Math.min(100, Math.round((fighter.hp / fighter.maxHp) * 100)));
  }

  function effectiveStat(fighter, stat) {
    if (stat === 'defense') return fighterDefense(fighter);
    const equipment = equipmentBonuses(fighter);
    const classSkillStatBonus = FIGHTER_STAT_FIELDS.includes(stat)
      ? (classSkillBonuses(fighter)[stat] || 0) : 0;
    return Math.max(0, fighter[stat] + (equipment[stat] || 0) + classSkillStatBonus);
  }

  function renderHeader() {
    document.documentElement.classList.toggle('user-reduced-motion', state.settings.reducedMotion);
    document.documentElement.classList.toggle('compact-ui', state.settings.compactUi);
    document.documentElement.style.setProperty('--fight-speed', state.settings.animationSpeed === 'fast' ? '0.6' : '1');
    document.documentElement.dataset.theme = state.settings.theme;
    $('#top-resources').innerHTML = `
      <div class="resource"><span class="resource-symbol">◈</span><span><strong>${state.denarii}</strong><small>DENARII</small></span></div>
      <div class="resource"><span class="resource-symbol">✿</span><span><strong>${state.food}</strong><small>GRAIN STORES</small></span></div>
      <div class="resource"><span class="resource-symbol">♧</span><span><strong>${state.morale}%</strong><small>HOUSE MORALE</small></span></div>
      <div class="resource lanista-resource"><span class="resource-symbol">♜</span><span><strong>LV ${state.lanista.level}</strong><small>LANISTA · ${state.lanista.skillPoints} POINT${state.lanista.skillPoints === 1 ? '' : 'S'}</small></span></div>`;
    const calendar = window.LudusWorld.campaignDate(state.day);
    const weather = window.LudusWorld.weatherForWeek(calendar.weekOfYear, calendar.seasonIndex, calendar.year);
    const shell = document.querySelector('.app-shell');
    shell.dataset.season = calendar.season;
    shell.dataset.weather = weather.id;
    document.documentElement.dataset.season = calendar.season;
    document.documentElement.dataset.weather = weather.id;
    $('#day-label').textContent = `WEEK ${roman(calendar.weekOfYear)} / 52`;
    $('#advance-week').disabled = Boolean(state.run);
    $('#advance-week').title = state.run ? 'Complete or leave the active arena run before advancing the week.' : 'Resolve seven days of training, recovery, household upkeep, visitors and world events.';
    $('#footer-day').textContent = `YEAR ${roman(calendar.year)} · WEEK ${roman(calendar.weekOfYear)} · ${state.wins} ARENA ${state.wins === 1 ? 'VICTORY' : 'VICTORIES'}`;
    $('#roster-count').textContent = availableFighters().length;
    $('#renown-label').textContent = state.renown;
    $('#renown-fill').style.width = `${Math.min(100, (state.renown % 100))}%`;
    $('#renown-next').textContent = `${100 - (state.renown % 100)} renown to next house rank`;
    $('#arena-alert').hidden = !(state.run && state.run.phase === 'combat');
    $('#season-label').textContent = `YEAR ${roman(calendar.year)} · ${calendar.seasonLabel} · WEEK ${calendar.weekOfSeason}/13`;
    $('#weather-label').textContent = `${weather.icon} ${weather.label}`;
  }

  function heading(kicker, title, subtitle, meta = '') {
    return `<div class="view-heading"><div><div class="section-kicker">${kicker}</div><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${meta ? `<div class="heading-meta">${meta}</div>` : ''}</div>`;
  }

  function fighterRow(fighter) {
    return `<div class="fighter-row">
      <div class="fighter-avatar">${esc(fighter.name.charAt(0))}</div>
      <div class="fighter-info"><strong>${esc(fighter.name)}</strong><small>${esc(fighter.archetype)} · LV ${fighter.level}</small>
        <div class="health-line"><div class="meter"><i style="width:${fighterHealth(fighter)}%;background:${fighter.hp < fighter.maxHp * .35 ? '#b76551' : '#879b6e'}"></i></div><small>${fighter.hp}/${fighter.maxHp} HP</small></div>
      </div>
      <div class="fighter-stats"><b>STR ${fighter.strength}</b><br>AGI ${fighter.agility} · REF ${fighter.reflexes}</div>
    </div>`;
  }

  function fighterSprite(side, classId = 'murmillo', wounded = false, gear = {}, seed = null, birthrightId = null, pose = 'idle') {
    const safePose = ['strike','riposte','parry','evade','hit','guard'].includes(pose) ? pose : 'idle';
    const fighterClass = Object.prototype.hasOwnProperty.call(CLASSES, classId) ? classId : 'murmillo';
    const visualGear = gear && gear.disarmedWeapon ? { ...gear, weapon: '__disarmed__' } : (gear || {});
    const gearClasses = EQUIPMENT_SLOTS.map((slot) => getEquipment(visualGear && visualGear[slot])).filter(Boolean).map((item) => `kit-${item.id}`).join(' ');
    if (typeof window !== 'undefined' && window.LudusSprites) {
      const spriteOptions = { classId: fighterClass, seed: seed || classId, wounded, birthright: birthrightId, gear: visualGear, equipmentCatalog: EQUIPMENT, weaponLevel: visualGear && visualGear.weaponLevel || 0, armorLevel: visualGear && visualGear.armorLevel || 0, rival: side === 'enemy', pose: safePose };
      const src = typeof window.LudusSprites.renderSequence === 'function'
        ? window.LudusSprites.renderSequence(spriteOptions)
        : window.LudusSprites.render(spriteOptions);
      const motionDuration = (window.LudusSprites.KITS[fighterClass] || {}).build === 'heavy' ? '1.04s' : '.92s';
      return `<div class="fighter-sprite pixel-sprite pose-${safePose} ${side}-sprite ${fighterClass}-sprite ${birthrightId ? 'birthright-' + birthrightId + '-sprite' : ''} ${gearClasses} ${wounded ? 'wounded' : ''}" aria-hidden="true"><span class="sprite-art pixel-art sprite-sequence-art" style="--fighter-sequence:url('${src}');--fighter-motion-duration:${motionDuration}" role="presentation"></span></div>`;
    }
    const helmet = fighterClass === 'samurai'
      ? `<path class="helmet-shell head-wrap" d="M76 43 Q96 31 116 43 L111 49 Q96 43 81 50Z"/><path class="helmet-detail" d="M78 45 L114 45"/>`
      : fighterClass === 'retiarius'
      ? `<path class="helmet-shell head-wrap" d="M76 44 Q79 24 97 25 Q111 27 116 43 L108 47 Q94 41 80 49Z"/><path class="helmet-detail" d="M78 40 Q96 46 114 39"/>`
      : `<path class="helmet-shell" d="M76 48 Q74 24 96 20 Q118 22 118 47 L109 56 L80 54Z"/><path class="helmet-detail" d="M77 42 L116 42 M83 32 Q96 26 110 32 M81 50 L111 50"/>`;
    const crest = ['secutor', 'samurai', 'norse_raider'].includes(fighterClass)
      ? ''
      : `<path class="helmet-crest" d="M91 23 Q87 8 98 4 Q109 8 105 23Z"/>`;
    const plume = ['secutor', 'samurai', 'norse_raider'].includes(fighterClass)
      ? ''
      : `<path class="helmet-plume" d="M91 19 L100 10"/>`;
    const guard = fighterClass === 'retiarius'
      ? `<path class="net-guard" d="M50 101 L18 84 L7 99 L40 123 M18 84 L20 112 M30 91 L32 118 M10 99 L40 101 M16 108 L37 111"/>`
        : fighterClass === 'laquearius'
          ? `<path class="lasso-guard" d="M48 110 Q10 83 18 61 Q23 46 37 53 Q52 62 41 74 Q33 81 27 71 M47 111 L54 118"/>`
          : fighterClass === 'bestiarius'
            ? ''
            : fighterClass === 'scissor'
              ? `<path class="scissor-guard" d="M45 107 L18 89 L14 104 L40 123 M21 91 L31 111"/>`
              : fighterClass === 'norse_raider'
                ? `<g class="sprite-shield"><path class="shield-plate" d="M15 76 Q40 67 62 81 L58 128 Q38 145 18 126Z"/><path class="shield-boss" d="M29 91 Q38 84 47 91 L45 113 Q38 120 30 113Z"/><path class="shield-rim" d="M15 76 Q40 67 62 81 L58 128 Q38 145 18 126Z"/></g>`
                : fighterClass === 'samurai' ? '' : `<g class="sprite-shield"><path class="shield-plate" d="${fighterClass === 'murmillo' ? 'M15 76 Q40 67 62 81 L58 128 Q38 145 18 126Z' : fighterClass === 'thraex' ? 'M24 83 Q39 75 54 84 L51 119 Q38 131 25 119Z' : 'M21 79 Q41 72 59 83 L56 126 Q40 139 23 125Z'}"/><path class="shield-boss" d="M29 91 Q38 84 47 91 L45 113 Q38 120 30 113Z"/><path class="shield-rim" d="M15 76 Q40 67 62 81 L58 128 Q38 145 18 126Z"/></g>`;
    const weapon = fighterClass === 'retiarius'
      ? `<g class="sprite-weapon trident"><path d="M139 76 L160 25"/><path d="M153 43 L148 28 L145 44 M153 43 L161 31 L160 46"/></g>`
        : fighterClass === 'hoplomachus' || fighterClass === 'bestiarius'
          ? `<g class="sprite-weapon spear"><path d="M139 76 L157 20"/><path d="M157 20 L153 32 L162 29Z"/></g>`
          : fighterClass === 'laquearius'
            ? `<g class="sprite-weapon sica"><path d="M139 76 Q156 53 157 27 Q169 44 156 66 L144 83Z"/><path d="M134 78 L145 84"/></g>`
            : fighterClass === 'scissor'
              ? `<g class="sprite-weapon crescent"><path d="M137 76 Q153 54 153 28 Q172 48 158 70 L143 84Z"/><path d="M132 78 L145 84"/></g>`
              : fighterClass === 'samurai'
                ? `<g class="sprite-weapon foreign-blade"><path d="M139 76 Q152 49 163 19 Q166 44 145 82Z"/><path d="M133 76 L148 84"/><path d="M141 72 L148 76"/></g>`
                : fighterClass === 'norse_raider'
                  ? `<g class="sprite-weapon northern-axe"><path d="M140 78 L160 23"/><path d="M160 23 Q176 19 170 43 Q164 55 153 45 L160 34Z"/><path d="M134 75 L146 82"/></g>`
      : fighterClass === 'thraex'
        ? `<g class="sprite-weapon sica"><path d="M139 76 Q156 53 157 27 Q169 44 156 66 L144 83Z"/><path d="M134 78 L145 84"/></g>`
        : `<g class="sprite-weapon gladius"><path d="M139 76 L161 31"/><path d="M156 34 L164 20 L165 39Z"/><path d="M133 74 L145 80"/></g>`;
    const secondBlade = fighterClass === 'dimachaerus'
      ? `<g class="sprite-weapon offhand-blade"><path d="M48 109 L13 68"/><path d="M13 68 L8 55 L20 64Z"/><path d="M45 107 L53 111"/></g>`
      : '';
    const woundMarks = wounded
      ? `<g class="blood-wounds"><path d="M77 81 L87 93 L82 101 M104 91 L96 103 L102 111"/><circle cx="111" cy="116" r="2"/></g>`
      : '';
    const equipmentArt = `<g class="equipped-kit">
      ${gear.chest ? '<path class="equip-chest" d="M77 70 L106 69 L111 104 L94 116 L72 103Z"/>' : ''}
      ${gear.shoulders ? '<path class="equip-shoulder" d="M72 71 L84 69 L81 84 L68 91 L62 85Z M104 69 L115 74 L123 87 L111 90 L106 81Z"/>' : ''}
      ${gear.waist ? '<path class="equip-waist" d="M73 109 L110 109 L106 132 L100 121 L94 137 L88 121 L81 134 L78 119Z"/>' : ''}
      ${gear.legs ? '<path class="equip-greaves" d="M64 161 L77 164 L67 192 L53 190Z M111 160 L124 158 L147 176 L140 186Z"/>' : ''}
      ${gear.head ? '<path class="equip-head" d="M79 42 Q96 23 115 41 M82 50 L109 51"/>' : ''}
      ${gear.shield ? '<path class="equip-shield" d="M16 77 Q39 69 60 82 L57 127 Q39 142 19 126Z"/>' : ''}
    </g>`;
    return `<div class="fighter-sprite pose-${safePose} ${side}-sprite ${fighterClass}-sprite ${gearClasses} ${wounded ? 'wounded' : ''}" aria-hidden="true"><svg class="sprite-art" viewBox="0 0 180 220" focusable="false">
      <ellipse class="sprite-shadow" cx="92" cy="204" rx="58" ry="9"/>
      <g class="sprite-limbs"><path class="limb" d="M82 124 L69 161 L53 190"/><path class="limb" d="M101 124 L114 160 L143 177"/>
        <path class="limb" d="M78 78 L54 96 L42 119"/><path class="limb weapon-arm" d="M106 78 L128 91 L141 72"/></g>
      <g class="limb-inlay"><path d="M82 124 L69 161 L53 190"/><path d="M101 124 L114 160 L143 177"/>
        <path d="M78 78 L54 96 L42 119"/><path d="M106 78 L128 91 L141 72"/></g>
      <path class="greave" d="M65 157 L77 162 L62 196 L48 191Z"/><path class="greave" d="M112 157 L124 156 L151 174 L143 187Z"/>
      <path class="body-cloth" d="M74 67 L108 65 L117 119 L94 139 L67 120Z"/>
      <path class="cuirass" d="M77 68 L106 67 L112 105 L94 119 L71 104Z"/>
      <path class="armor-detail" d="M81 76 L103 75 M80 86 L105 85 M77 97 L108 96 M89 71 L94 112"/>
      <path class="belt" d="M70 105 L112 105 L114 113 L69 113Z"/>
      ${equipmentArt}
      <path class="head" d="M84 37 Q95 29 106 39 L109 55 Q102 66 90 61 L82 52Z"/>
      <g class="sprite-helmet">${helmet}${crest}${plume}</g>
      <g class="sprite-shield-arm"><path class="limb" d="M78 82 L57 99 L46 119"/><circle class="bracer" cx="47" cy="117" r="8"/></g>
      ${guard}${woundMarks}
      ${weapon}${secondBlade}
      <path class="glove" d="M135 68 L145 72 L140 81 L132 77Z"/>
    </svg></div>`;
  }

  // P6: seasonal atmosphere and the week's weather as readable ludus consequences.
  function seasonPanel() {
    const World = window.LudusWorld;
    const calendar = World.campaignDate(state.day);
    const season = World.SEASONS[calendar.seasonIndex];
    const weather = World.weatherForWeek(calendar.weekOfYear, calendar.seasonIndex, calendar.year);
    const conditions = World.weeklyConditions(weather, state.upgrades);
    const yardNotes = [];
    if (conditions.training < 1) yardNotes.push('<li class="weather-chip bane">Training yield −' + Math.round((1 - conditions.training) * 100) + '%</li>');
    if (conditions.recovery < 0) yardNotes.push('<li class="weather-chip bane">Recovery −' + Math.abs(conditions.recovery) + ' HP / day · build the ' + (conditions.mitigatedBy === 'baths' ? 'Thermae' : 'Medicus quarters') + ' to negate</li>');
    if (conditions.mitigated) yardNotes.push('<li class="weather-chip boon">The ' + (conditions.mitigatedBy === 'baths' ? 'Thermae keep the cold' : 'Medicus quarters keep the heat') + ' from slowing recovery</li>');
    if (!yardNotes.length) yardNotes.push('<li class="weather-chip neutral">No effect on training or recovery this week</li>');
    const wheel = World.SEASONS.map((entry, index) => '<span class="season-wheel-segment season-' + entry.id + (index === calendar.seasonIndex ? ' current' : '') + '"><b>' + entry.latin + '</b></span>').join('');
    const progress = ((calendar.weekOfYear - 0.5) / World.WEEKS_PER_YEAR) * 100;
    const upcoming = World.forecast(state.day + 7, 4).map((entry) => '<li><span>W' + entry.weekOfYear + '</span><b aria-label="' + esc(entry.weather.label) + '">' + entry.weather.icon + '</b><small>' + esc(entry.weather.short) + '</small></li>').join('');
    return '<section class="season-panel panel season-' + season.id + ' weather-' + weather.id + '"><div class="season-panel-art" aria-hidden="true"><span class="season-sun"></span><span class="season-hills"></span><span class="season-tree"></span>' + weatherLayer(weather) + '</div>' +
      '<div class="season-panel-copy"><div class="section-kicker">' + season.latin + ' · WEEK ' + calendar.weekOfSeason + ' OF ' + World.WEEKS_PER_SEASON + ' · YEAR ' + roman(calendar.year) + '</div><h2>' + season.label.charAt(0) + season.label.slice(1).toLowerCase() + ' in the ludus</h2><p>' + esc(season.mood) + '</p>' +
      '<div class="season-wheel" role="img" aria-label="Campaign year progress: week ' + calendar.weekOfYear + ' of 52">' + wheel + '<i class="season-wheel-marker" style="left:' + progress.toFixed(1) + '%"></i></div>' +
      '<div class="season-weather"><strong>' + weather.icon + ' ' + esc(weather.label) + '</strong><span>' + esc(weather.summary) + '</span><ul class="weather-chips">' + yardNotes.join('') + '</ul></div>' +
      '<div class="weather-forecast inline"><span class="section-kicker">AUGURS’ FORECAST</span><ul>' + upcoming + '</ul></div></div></section>';
  }

  function renderEstate() {
    const roster = availableFighters();
    const strongest = roster.slice().sort((a, b) => (b.strength + b.technique + b.defense) - (a.strength + a.technique + a.defense))[0];
    const dailyUpkeep = dailyGrain(roster.length, state.upgrades, state.lanista.skills);
    const activeHousehold = state.fighters.filter((fighter) => fighter && !fighter.fallen && !fighter.freed && !fighter.executed && !fighter.retired).length;
    const capacity = maxRosterCapacity(state.upgrades);
    const siteNames = { granary: 'Granary', kitchen: 'Kitchen', baths: 'Baths', armory: 'Armory', medicus: 'Medicus', barracks: 'Barracks', doctore: 'Doctore quarters', stable: 'Stables' };
    if (state.legacy.hall.built) siteNames.hall = 'Hall of Champions';
    const estateSites = Object.entries(siteNames).map(([id, name]) => {
      const level = state.upgrades[id] || 0;
      return `<div class="ludus-site site-${id} level-${level}"><span class="site-roof" aria-hidden="true"></span><span class="site-mark" aria-hidden="true">${({ granary:'▤', kitchen:'♨', baths:'♨', armory:'⚒', medicus:'✚', barracks:'⌂', doctore:'♜', stable:'♞', hall:'♜' })[id]}</span><strong>${name}</strong><small>${id === 'hall' ? state.legacy.hall.monuments.length + ' MONUMENTS' : 'LEVEL ' + level}</small></div>`;
    }).join('');
    const yardLevel = state.upgrades.trainingYard || 0;
    const yardWeather = window.LudusWorld.weatherForDay(state.day).id;
    const courtyardRoutines = window.LudusCore.resolveCourtyardRoutines(state.fighters, state.day, yardWeather, state.doctore.fighterId);
    const appointedDoctore = activeDoctore();
    const veteranMedicus = veteranForRole('medicus');
    const daySchedule = window.LudusCore.resolveCourtyardDaySchedule(courtyardRoutines, {
      upgrades: state.upgrades,
      doctoreName: appointedDoctore ? appointedDoctore.name : '',
      veteranMedicusName: veteranMedicus ? veteranMedicus.name : ''
    });
    const routineLocations = {
      yard: 'TRAINING YARD', covered_yard: 'COVERED YARD', portico: 'PORTICO',
      shade: 'SHADED ARCADE', armory: 'ARMORY', medicus: 'MEDICUS',
      baths: 'THERMAE'
    };
    const routineSymbols = {
      recovering: '✚', teaching: '♜', mentorship: '✦', paired_drill: '⟷',
      rivalry_drill: '⚔', forms_drill: '⌁', weapon_practice: '⚒',
      challenge_drill: '✹', fundamentals: '◈'
    };
    const featuredRoutines = courtyardRoutines.slice(0, 3);
    const heroCalendar = window.LudusWorld.campaignDate(state.day);
    const heroSeason = window.LudusWorld.SEASONS[heroCalendar.seasonIndex].id;
    const heroStage = featuredRoutines.slice(0, 2).map((activity, index) => {
      const fighter = fighterById(activity.fighterId);
      if (!fighter) return '';
      return `<div class="hero-stage-fighter hero-actor-${index + 1}">
        ${fighterSprite('player', fighter.classId, fighter.injured > 0 || fighter.hp < fighter.maxHp, fighter.gear, fighter.id, fighter.birthright)}
        <span>${esc(fighter.name)}</span><small>${esc(activity.shortLabel)}</small>
      </div>`;
    }).join('');
    const yardFighters = featuredRoutines.map((activity, index) => {
      const fighter = fighterById(activity.fighterId);
      if (!fighter) return '';
      const routineClass = 'routine-' + activity.routine;
      const partnerNote = activity.partnerName ? ' · with ' + activity.partnerName : '';
      return `<div class="yard-live-fighter actor-${index + 1} ${esc(activity.routine)} ${esc(routineClass)} tone-${esc(activity.tone)}" title="${esc(activity.fighterName)} · ${esc(activity.label)}${esc(partnerNote)}">${fighterSprite('player', fighter.classId, fighter.injured > 0 || fighter.hp < fighter.maxHp, fighter.gear, fighter.id, fighter.birthright)}<span>${esc(fighter.name.split(' ')[0])}</span><small class="yard-routine-label">${esc(activity.shortLabel)}</small></div>`;
    }).join('');
    const courtyardSchedule = courtyardRoutines.slice(0, 6).map((activity) => {
      const location = routineLocations[activity.location] || 'THE YARD';
      const mentorNote = activity.routine === 'mentorship' && activity.partnerName
        ? ' · Learning from ' + esc(activity.partnerName) : '';
      return `<article class="courtyard-routine tone-${esc(activity.tone)}"><span class="courtyard-routine-symbol" aria-hidden="true">${routineSymbols[activity.routine] || '◈'}</span><span class="courtyard-routine-copy"><strong>${esc(activity.fighterName)}</strong><small>${esc(activity.detail)}${mentorNote}</small></span><span class="courtyard-routine-place">${esc(location)}</span></article>`;
    }).join('');
    const remainingRoutines = Math.max(0, courtyardRoutines.length - 6);
    const dayScheduleHtml = daySchedule.map((part) => `<article class="courtyard-daypart"><header><strong>${esc(part.label)}</strong><small>${esc(part.window)}</small></header><div>${part.entries.map((entry) => `<div class="courtyard-daypart-entry"><b>${esc(entry.role)}</b><span>${esc(entry.detail)}</span><small>${esc(entry.location)}</small></div>`).join('')}</div></article>`).join('');
    const weeklyAgenda = window.LudusCore.normalizeWeeklyAgenda(state.weeklyAgenda);
    const weeklyAgendaHtml = weeklyAgenda.map((orderId, index) => {
      const order = window.LudusCore.resolveDailyHouseOrder(orderId);
      return `<article class="courtyard-agenda-day"><div><small>DAY ${roman(index + 1)}</small><strong>${esc(order.label)}</strong><span>${esc(order.effect)}</span></div><button class="button-secondary" data-action="cycle-house-order" data-offset="${index}" aria-label="Change the lanista's order for day ${index + 1}">CHANGE</button></article>`;
    }).join('');
    const courtyardWeatherNote = yardWeather === 'clear'
      ? 'The sand is dry and the yard is open.'
      : window.LudusWorld.WEATHER[yardWeather].summary;
    return `${heading('THE HOUSE', 'A school of your own', 'From dusty barracks to the most feared ludus in Rome.', `HOUSE RANK <strong>${Math.floor(state.renown / 100) + 1}</strong>`)}
      <section class="hero hero-scene season-${heroSeason} weather-${yardWeather}">
        <div class="hero-copy"><div class="section-kicker">FORTUNE FAVORS THE BOLD · ROMA</div><h2>Earn your name in the sand.</h2><p>Train a stable of fighters, keep the household fed, and send your champion into the arena. Every victory builds renown. Every bout could be their last.</p>
          <div class="hero-actions"><button class="button-primary" data-action="go-arena">${state.run ? 'RETURN TO THE ARENA →' : 'ENTER THE ARENA →'}</button><button class="button-secondary" data-action="go-training">VISIT THE TRAINING YARD</button></div>
        </div>
        <div class="hero-stage" aria-hidden="true">${heroStage || '<div class="hero-stage-empty"><span>PALÆSTRA</span><small>THE YARD AWAITS ITS FIRST CHAMPION</small></div>'}</div>
        <div class="hero-vista-caption"><span>DOMUS · PALÆSTRA</span><i></i><span>ROMA</span></div>
      </section>
      ${seasonPanel()}
      <section class="ludus-overview panel"><div class="panel-head"><div><div class="section-kicker">A VIEW OVER YOUR DOMAIN</div><h2>The ludus courtyard</h2></div><small>ROME · YOUR HOUSE</small></div><div class="ludus-map" role="img" aria-label="A bird's-eye view of the ludus: granary, kitchen, baths, armory, medicus, barracks, doctore quarters, stables and central training yard."><div class="ludus-map-wall wall-north"></div><div class="ludus-map-wall wall-south"></div><div class="ludus-map-wall wall-west"></div><div class="ludus-map-wall wall-east"></div>${estateSites}<div class="ludus-yard level-${yardLevel}"><span class="yard-sand"></span><span class="yard-post post-one"></span><span class="yard-post post-two"></span><span class="yard-water-trough" aria-hidden="true"></span><span class="yard-weapon-rack" aria-hidden="true"></span><div class="yard-live-fighters" aria-label="Gladiators training in the courtyard">${yardFighters || '<span class="yard-dummy"></span><span class="yard-figure figure-one"></span><span class="yard-figure figure-two"></span>'}</div><span class="yard-pennant" aria-hidden="true"></span><strong>PALÆSTRA</strong><small>TRAINING YARD · LEVEL ${yardLevel}</small></div><div class="ludus-map-gate">PORTA</div><div class="ludus-map-caption">A working household. Every corner has a purpose.</div></div>
        <section class="courtyard-life" aria-label="Today's courtyard routines"><div class="courtyard-life-heading"><span><span class="section-kicker">DAY ${roman(state.day)} · THE HOUSEHOLD IN MOTION</span><strong>Today's routine</strong></span><small>${esc(courtyardWeatherNote)}</small></div>
          <div class="courtyard-routine-list">${courtyardSchedule || '<div class="courtyard-routine-empty">The yard is quiet. Recruit or appoint an instructor to begin the day’s work.</div>'}</div>
          ${remainingRoutines ? '<div class="courtyard-more">+ ' + remainingRoutines + ' more household routine' + (remainingRoutines === 1 ? '' : 's') + ' in progress</div>' : ''}
          <div class="courtyard-dayparts" aria-label="The household's daily timetable"><div class="courtyard-subheading"><span class="section-kicker">FROM FIRST LIGHT TO NIGHTFALL</span><strong>The daily timetable</strong></div><div class="courtyard-daypart-grid">${dayScheduleHtml}</div><small class="courtyard-schedule-note">Staff roles appear when the matching facility or veteran post exists. They are household routines, not additional simulation characters.</small></div>
          <div class="courtyard-agenda"><div class="courtyard-subheading"><span class="section-kicker">THE LANISTA'S HAND</span><strong>Plan the next seven days</strong></div><p>Choose one special order for each simulated day. All seven days still resolve together when you close the week.</p><div class="courtyard-agenda-grid">${weeklyAgendaHtml}</div></div>
        </section></section>
      <section class="estate-grounds panel"><div class="panel-head"><div><div class="section-kicker">THE COMPOUND · YOUR PROPERTY</div><h2>Life inside the ludus</h2></div><small>FACILITIES & EXPANSIONS</small></div>
     <div class="estate-building-grid">${Object.entries(UPGRADES).map(([id, upgrade]) => {
       const level = state.upgrades[id] || 0;
       const cost = upgradeCost(state.upgrades, id);
       const icons = { medicus: '✚', trainingYard: '⚔', granary: '▤', armory: '⚒', doctore: '♜', baths: '♨', barracks: '⌂', kitchen: '♨', stable: '♞' };
       return `<article class="estate-building building-${id} level-${level}"><div class="building-art" aria-hidden="true"><span>${icons[id] || "⌂"}</span><i></i><b></b></div><div class="building-info"><span class="building-level">LEVEL ${level}/${upgrade.maxLevel}</span><strong>${esc(upgrade.name)}</strong><small>${esc(upgrade.description)}</small><button class="text-link" data-action="buy-upgrade" data-upgrade="${id}" ${cost === null || state.denarii < cost ? "disabled" : ""}>${cost === null ? "FULLY BUILT" : "EXPAND · " + cost + " ◈"}</button></div></article>`;
     }).join("")}</div>
     <div class="estate-expansion-note"><span>HOUSE CAPACITY</span><strong>${activeHousehold} / ${capacity} gladiators</strong><span>DAILY PROVISIONS</span><strong>+${dailyKitchenProvision(state.upgrades)} kitchen portions · ${dailyUpkeep} grain upkeep</strong></div></section>
       ${renderHouseholdLegacy()}
      ${renderSocialVisitors()}
      ${renderLegacyEncounter()}
   <div class="overview-grid"><section class="panel"><div class="panel-head"><h2>Your Gladiators</h2><button class="text-link" data-action="go-roster">VIEW ROSTER →</button></div>
        <div class="fighter-list">${roster.length ? roster.slice(0, 3).map(fighterRow).join('') : `<div class="empty-state"><strong>The barracks are quiet.</strong>Recruit a fighter to restore the glory of your house.<button class="button-primary empty-action" data-action="recruit">RECRUIT A GLADIATOR · 35 ◈</button></div>`}</div></section>
        <div><section class="panel"><div class="panel-head"><h2>House Ledger</h2><small>DAILY UPKEEP</small></div><div class="ledger">
          <div class="ledger-line"><span>Food stores</span><strong>${state.food} portions</strong></div>          <div class="ledger-line"><span>Daily grain</span><strong class="${state.food >= dailyUpkeep ? 'negative' : ''}">−${dailyUpkeep} portions</strong></div>
          <div class="ledger-line"><span>Market supplies</span><button class="text-link" data-action="buy-grain" ${state.denarii < 10 ? 'disabled' : ''}>BUY 12 · 10 ◈</button></div>
          <div class="ledger-line"><span>Merchants</span><button class="text-link" data-action="go-market">VISIT THE MACELLUM →</button></div>
          <div class="ledger-line"><span>Lanista discipline</span><button class="text-link" data-action="go-skills">${state.lanista.skillPoints} POINT${state.lanista.skillPoints === 1 ? '' : 'S'} · STUDY →</button></div>
          <div class="ledger-line"><span>Facilities</span><button class="text-link" data-action="go-management">IMPROVE →</button></div>
          <div class="ledger-line"><span>Barracks capacity</span><strong>${activeHousehold} / ${capacity}</strong></div>
           <div class="ledger-line"><span>Strongest fighter</span><strong>${strongest ? esc(strongest.name.split(' ')[0]) : '—'}</strong></div>
          <div class="ledger-line"><span>Career victories</span><strong class="positive">${state.wins}</strong></div>
        </div></section><section class="panel activity"><div class="panel-head"><h2>Chronicle</h2><small>RECENT DAYS</small></div><div class="activity-list">${state.log.map((entry, index) => `<div class="activity-line"><span class="activity-day">${index === 0 ? 'TODAY' : `DAY ${roman(Math.max(1, state.day - index))}`}</span><span><i class="activity-mark">✦</i> ${esc(entry)}</span></div>`).join('') || '<div class="activity-line empty">Your story is yet unwritten.</div>'}</div></section></div></div>`;
  }

  function renderCrossSchoolPanel(fighter) {
    const schools = [...new Set([...(state.masteredSchools || []), ...(fighter.taughtSchools || [])])].filter((schoolId) => CLASSES[schoolId] && schoolId !== fighter.classId);
    if (!schools.length) return '';
    const options = schools.flatMap((schoolId) => (CLASS_SKILL_TREES[schoolId] || []).map((skill) => {
      const value = schoolId + '|' + skill.id;
      const selected = fighter.crossSchool && fighter.crossSchool.schoolId === schoolId && fighter.crossSchool.passiveSkillId === skill.id;
      const source = (fighter.taughtSchools || []).includes(schoolId) && !(state.masteredSchools || []).includes(schoolId) ? ' · MENTOR-TAUGHT' : ' · HOUSE MASTERY';
      const label = getClass(schoolId).name + ' · ' + getClass(schoolId).technique + ' + ' + skill.name + source;
      return '<option value="' + esc(value) + '" ' + (selected ? 'selected' : '') + '>' + esc(label) + '</option>';
    })).join('');
    const active = fighter.crossSchool && CLASSES[fighter.crossSchool.schoolId]
      ? '<small class="cross-school-equipped">ACTIVE · ' + esc(getClass(fighter.crossSchool.schoolId).technique) + ' · PASSIVE · ' + esc(((CLASS_SKILL_TREES[fighter.crossSchool.schoolId] || []).find((skill) => skill.id === fighter.crossSchool.passiveSkillId) || {}).name || 'Unknown') + '</small>'
      : '';
    const clear = fighter.crossSchool
      ? '<button class="text-link" data-action="clear-cross-school" data-id="' + esc(fighter.id) + '">REMOVE DISCIPLINE</button>'
      : '';
    return '<details class="cross-school-tree"><summary>FOREIGN DISCIPLINE <b>' + (fighter.crossSchool ? esc(getClass(fighter.crossSchool.schoolId).name) : 'NOT EQUIPPED') + '</b></summary>' +
      '<p>Study one signature technique and one passive from a house-mastered school or a school personally taught by this gladiator’s Doctore. Equipping a discipline costs one fighter skill point.</p>' +
      '<select id="cross-school-loadout-' + esc(fighter.id) + '" aria-label="Choose a cross-school discipline"><option value="">Choose a foreign discipline</option>' + options + '</select>' +
      '<div class="cross-school-actions"><button class="button-secondary" data-action="equip-cross-school" data-id="' + esc(fighter.id) + '" ' + (fighter.skillPoints < 1 ? 'disabled' : '') + '>STUDY · 1 POINT</button>' + clear + '</div>' + active + '</details>';
  }

  function activeTechniqueSchool(fighter) {
    const borrowed = fighter && fighter.crossSchool;
    const valid = borrowed && borrowed.schoolId !== fighter.classId && CLASSES[borrowed.schoolId]
      && (CLASS_SKILL_TREES[borrowed.schoolId] || []).some((skill) => skill.id === borrowed.passiveSkillId);
    return getClass(valid ? borrowed.schoolId : fighter.classId);
  }

  function renderApprenticeshipPanel(fighter) {
    const records = Array.isArray(fighter.mentorships) ? fighter.mentorships.slice(-4).reverse() : [];
    if (!records.length) return '';
    const entries = records.map((entry) => {
      const school = CLASSES[entry.schoolId];
      const status = entry.knowledgeTransferred ? 'DISCIPLINE TRANSMITTED'
        : entry.completedDay ? 'NATIVE SCHOOL APPRENTICESHIP COMPLETE'
          : entry.trainingDays >= 21 ? 'AWAITING INSTRUCTOR MASTERY'
            : 'IN TRAINING · ' + Math.min(21, entry.trainingDays) + '/21 DAYS';
      return '<div class="mentorship-entry"><div><strong>' + esc(entry.teacherName) + ' · ' + esc(school ? school.name : 'Unknown school') + '</strong><small>' + entry.trainingDays + ' DAYS · ' + status + '</small></div>' +
        (entry.knowledgeTransferred ? '<small class="mentorship-transfer">TAUGHT · ' + esc(school ? school.technique : 'Signature technique') + '</small>' : '') +
        '</div>';
    }).join('');
    return '<details class="mentorship-note"><summary>APPRENTICESHIP HISTORY <b>' + records.length + '</b></summary><div class="mentorship-history">' + entries + '</div></details>';
  }

  function championRecordWins(fighter) {
    const match = String(fighter && fighter.record || '0–0').match(/^(\d+)/);
    return match ? Math.max(0, Number(match[1]) || 0) : 0;
  }

  function isChampionCandidate(fighter) {
    return Boolean(fighter && (championRecordWins(fighter) >= 3 || Number(fighter.level) >= 8
      || Number(fighter.retirement && fighter.retirement.influence) >= 65));
  }

  function renderHouseholdLegacy() {
    const familyIds = new Set((state.legacy.family || []).map((entry) => entry.fighterId));
    const honoredIds = new Set((state.legacy.hall.monuments || []).map((entry) => entry.fighterId));
    const candidates = state.fighters.filter((fighter) => fighter && !fighter.fallen && !fighter.executed && !familyIds.has(fighter.id));
    const champions = state.fighters.filter(isChampionCandidate);
    const hall = state.legacy.hall;
    const familyRows = (state.legacy.family || []).map((entry) =>
      '<div class="legacy-family-row"><span><strong>' + esc(entry.name) + '</strong><small>' + (entry.relation === 'formal' ? 'FORMALLY ADOPTED' : 'HOUSEHOLD / FOSTER SON') + ' · DAY ' + entry.day + '</small></span></div>'
    ).join('');
    const adoptionRows = candidates.map((fighter) => {
      const relation = fighter.freed ? 'formal' : 'household';
      const score = Math.max(0, Math.min(100, Number(fighter.loyalty ?? 50) - Math.floor(Number(fighter.fear || 0) * 0.6)));
      const eligible = !state.run && score >= 55;
      const label = relation === 'formal' ? 'OFFER FORMAL ADOPTION' : 'OFFER A PLACE AS SON';
      const note = relation === 'formal' ? 'Free legal standing allows a formal family tie.' : 'A household bond does not alter legal status or end their arena career.';
      return '<article class="legacy-family-candidate"><div><strong>' + esc(fighter.name) + '</strong><small>' + esc(getClass(fighter.classId).name) + ' · LOYALTY ' + Math.round(fighter.loyalty ?? 50) + ' · FEAR ' + Math.round(fighter.fear || 0) + '</small><p>' + note + '</p></div><button class="button-secondary" data-action="offer-adoption" data-id="' + esc(fighter.id) + '"' + (eligible ? '' : ' disabled') + '>' + (eligible ? label : state.run ? 'ARENA ACTIVE' : 'TRUST NOT YET EARNED') + '</button></article>';
    }).join('');
    const monumentRows = (hall.monuments || []).slice().reverse().map((entry) =>
      '<div class="legacy-monument-row"><span><strong>' + esc(entry.name) + '</strong><small>' + esc(entry.kind.toUpperCase()) + ' · ' + esc(entry.school) + ' · ' + esc(entry.record) + ' · ' + esc(entry.fate.toUpperCase()) + '</small><p>' + esc(entry.inscription) + '</p></span></div>'
    ).join('');
    const championRows = champions.map((fighter) => {
      const alreadyHonored = honoredIds.has(fighter.id);
      const hasReward = (kind) => (state.legacy.honors || []).some((entry) => entry.fighterId === fighter.id && entry.kind === kind);
      const rewardButtons = [
        ['purse', 'PERSONAL PURSE · 30 ◈', 30],
        ['laurel', 'LAUREL HONOR · 60 ◈', 60],
        ['retirement', 'RETIREMENT FUND · 100 ◈', 100]
      ].map(([kind, label, cost]) => '<button class="text-link" data-action="champion-reward" data-id="' + esc(fighter.id) + '" data-reward="' + kind + '"' + (hasReward(kind) || state.denarii < cost || state.run || fighter.fallen || fighter.executed ? ' disabled' : '') + '>' + (hasReward(kind) ? kind.toUpperCase() + ' AWARDED' : label) + '</button>').join('');
      const memorialButtons = ['plaque', 'bust', 'statue'].map((kind) => {
        const cost = ({ plaque: 45, bust: 110, statue: 240 })[kind];
        return '<button class="text-link" data-action="commission-monument" data-id="' + esc(fighter.id) + '" data-kind="' + kind + '"' + (!hall.built || alreadyHonored || state.denarii < cost ? ' disabled' : '') + '>' + kind.toUpperCase() + ' · ' + cost + ' ◈</button>';
      }).join('');
      return '<article class="legacy-champion-row"><div><strong>' + esc(fighter.name) + '</strong><small>' + esc(getClass(fighter.classId).name) + ' · ' + esc(fighter.record || '0–0') + (fighter.fallen ? ' · FALLEN' : '') + '</small></div><div class="legacy-champion-actions">' + rewardButtons + memorialButtons + '</div></article>';
    }).join('');
    const buildHall = hall.built
      ? '<div class="legacy-hall-built"><strong>THE HALL OF CHAMPIONS · ESTABLISHED DAY ' + hall.builtDay + '</strong><p>Living champions and the fallen are remembered here. Every monument is tied to a verified career record.</p>' + (monumentRows || '<small>The pedestals are still empty. Commission the first memorial below.</small>') + '</div>'
      : '<div class="legacy-hall-project"><strong>THE HALL OF CHAMPIONS</strong><p>Build a permanent memorial wing for living champions and fallen heroes. Requires 100 house renown and 300 denarii; monuments are commissioned separately.</p><button class="button-primary" data-action="build-champion-hall"' + (state.renown < 100 || state.denarii < 300 || state.run ? ' disabled' : '') + '>FOUND THE HALL · 300 ◈</button></div>';
    return '<section class="panel household-legacy-panel"><div class="panel-head"><div><div class="section-kicker">BLOOD, HONOUR & MEMORY</div><h2>Household legacy</h2></div><small>' + (state.legacy.family || []).length + ' FAMILY TIES · ' + (state.legacy.honors || []).length + ' HONOURS</small></div><div class="legacy-family-section"><h3>Adoption & belonging</h3><p>Earned trust may become family. Active gladiators can accept a household bond without losing their identity or career; formal adoption is reserved for those who have been freed.</p>' + (familyRows || '<small>No adoptive family ties have been made yet.</small>') + adoptionRows + '</div><div class="legacy-hall-section"><h3>Champion honours</h3><p>Recognize proven careers with personal savings, a laurel title, or a retirement fund. These rewards create lasting security and standing, not inflated combat stats.</p>' + (championRows || '<small>No champion has yet met the house’s recognition standard.</small>') + '</div><div class="legacy-hall-section">' + buildHall + (hall.built ? '<h3>Commission a monument</h3><p>Choose a plaque, bust, or full statue for each eligible champion. A fighter can receive one monument, living or fallen.</p>' : '') + '</div></section>';
  }

  function offerAdoption(fighterId) {
    if (state.run) return toast('Finish the active arena engagement before making a family decision.');
    const fighter = fighterById(fighterId);
    if (!fighter || fighter.fallen || fighter.executed || (state.legacy.family || []).some((entry) => entry.fighterId === fighter.id)) return toast('That gladiator cannot enter another adoptive family tie.');
    const acceptance = Math.max(0, Math.min(100, Number(fighter.loyalty ?? 50) - Math.floor(Number(fighter.fear || 0) * 0.6)));
    if (acceptance < 55) return toast('They do not yet trust the household enough to accept. Build trust without coercion.');
    const relation = fighter.freed ? 'formal' : 'household';
    state.legacy.family.unshift({ fighterId: fighter.id, name: fighter.name, relation, day: state.day });
    state.legacy.family = state.legacy.family.slice(0, 40);
    fighter.adoptedFamily = { relation, day: state.day };
    fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 3);
    state.morale = Math.min(100, state.morale + 2);
    recordCareerEvent(fighter, 'adoption', relation === 'formal' ? 'Formally adopted into the lanista’s family after gaining freedom.' : 'Welcomed as an adoptive son of the household; their legal status and arena career remain unchanged.');
    state.legacy.history.unshift({ day: state.day, name: fighter.name, title: 'ADOPTIVE FAMILY', text: relation === 'formal' ? 'Formally adopted into the lanista’s family.' : 'Welcomed as a household son.' });
    state.legacy.history = state.legacy.history.slice(0, 8);
    save();
    render();
    toast(fighter.name + ' has been welcomed into your family.');
  }

  function grantChampionReward(fighterId, rewardKind) {
    if (state.run) return toast('Champion honours are settled outside active arena engagements.');
    const fighter = fighterById(fighterId);
    const rewards = { purse: { cost: 30, value: 25, title: 'Personal purse', text: 'A private purse was placed in their keeping.' }, laurel: { cost: 60, value: 0, title: 'Laureate', text: 'A laurel honour recognized their service and victories.' }, retirement: { cost: 100, value: 100, title: 'Retirement fund', text: 'A protected retirement fund was set aside in their name.' } };
    const reward = rewards[rewardKind];
    if (!fighter || fighter.fallen || fighter.executed || !isChampionCandidate(fighter) || !reward) return toast('Only a living proven champion can receive this honour.');
    if ((state.legacy.honors || []).some((entry) => entry.fighterId === fighter.id && entry.kind === rewardKind)) return toast('That honour has already been granted to this champion.');
    if (state.denarii < reward.cost) return toast('The house cannot afford this honour.');
    state.denarii -= reward.cost;
    state.legacy.honors.unshift({ fighterId: fighter.id, name: fighter.name, kind: rewardKind, day: state.day, value: reward.value });
    state.legacy.honors = state.legacy.honors.slice(0, 120);
    if (rewardKind === 'purse') fighter.personalSavings = Math.min(10000, Math.max(0, Number(fighter.personalSavings) || 0) + reward.value);
    if (rewardKind === 'laurel') fighter.honorTitle = 'Laureate';
    if (rewardKind === 'retirement') fighter.retirementFund = Math.min(10000, Math.max(0, Number(fighter.retirementFund) || 0) + reward.value);
    fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 2);
    recordCareerEvent(fighter, 'honor', reward.text);
    recordJudgment(fighter.name + ' received ' + reward.title + '.');
    save();
    render();
    toast(reward.title + ' granted to ' + fighter.name + '.');
  }

  function buildChampionHall() {
    if (state.run) return toast('Construction is unavailable during an arena engagement.');
    if (state.legacy.hall.built) return toast('The Hall of Champions already stands.');
    if (state.renown < 100 || state.denarii < 300) return toast('The Hall requires 100 renown and 300 denarii.');
    state.denarii -= 300;
    state.legacy.hall.built = true;
    state.legacy.hall.builtDay = state.day;
    state.morale = Math.min(100, state.morale + 2);
    recordJudgment('The Hall of Champions was founded. Its empty pedestals await the names the house earns.');
    save();
    render();
    toast('The Hall of Champions has been founded.');
  }

  function commissionChampionMonument(fighterId, kind) {
    if (state.run) return toast('A monument cannot be commissioned during an active engagement.');
    const fighter = fighterById(fighterId);
    const costs = { plaque: 45, bust: 110, statue: 240 };
    if (!state.legacy.hall.built || !fighter || !isChampionCandidate(fighter) || !costs[kind]) return toast('That champion cannot be commemorated here.');
    if ((state.legacy.hall.monuments || []).some((entry) => entry.fighterId === fighter.id)) return toast('This champion already has a monument in the hall.');
    if (state.denarii < costs[kind]) return toast('The house cannot afford this monument.');
    state.denarii -= costs[kind];
    const fate = fighter.fallen ? 'fallen' : fighter.freed ? 'freed' : fighter.retired ? 'retired' : 'living';
    const inscription = fighter.honorTitle ? fighter.name + ', ' + fighter.honorTitle + '. ' + fighter.record + ' in the arena.' : fighter.name + ', ' + getClass(fighter.classId).name + '. ' + fighter.record + ' recorded victories and defeats.';
    state.legacy.hall.monuments.push({ fighterId: fighter.id, name: fighter.name, school: getClass(fighter.classId).name, record: fighter.record || '0–0', kind, inscription, fate, day: state.day });
    state.legacy.hall.monuments = state.legacy.hall.monuments.slice(0, 80);
    recordCareerEvent(fighter, 'memorial', 'A ' + kind + ' was commissioned in the Hall of Champions.');
    recordJudgment('A ' + kind + ' was commissioned for ' + fighter.name + ' in the Hall of Champions.');
    save();
    render();
    toast(fighter.name + ' will be remembered in the Hall of Champions.');
  }

  function renderCareerChronicle(fighter) {
    const events = window.LudusCore.normalizeCareerHistory(fighter.careerHistory, state.day).slice().reverse().slice(0, 8);
    if (!events.length) return '';
    const record = String(fighter.record || '0–0');
    const status = fighter.freed ? 'FREED' : fighter.fallen || fighter.executed ? 'FALLEN' : fighter.retired ? 'RETIRED' : 'ACTIVE';
    const eventRows = events.map((entry) => '<div class="career-event career-event-' + esc(entry.type) + '"><span>DAY ' + entry.day + '</span><p>' + esc(entry.text) + '</p></div>').join('');
    const departure = fighter.freedom
      ? '<p class="career-departure">DEPARTED WITH ' + fighter.freedom.influence + '/100 INFLUENCE · HOUSE GAINED +' + fighter.freedom.renownGain + ' RENOWN / +' + fighter.freedom.politicalInfluenceGain + ' POLITICAL INFLUENCE</p>'
      : '';
    return '<details class="career-chronicle"><summary>CAREER CHRONICLE <b>' + events.length + ' RECENT · ' + esc(record) + '</b></summary><div class="career-chronicle-body"><div class="career-chronicle-meta">' + status + (fighter.retirement ? ' · FORMER ' + esc((VETERAN_ROLES.find((role) => role.id === fighter.retirement.role) || {}).name || 'VETERAN') : '') + ' · AGE ' + Math.max(0, Number(fighter.identity && fighter.identity.age) || 0) + '</div>' + departure + '<div class="career-event-list">' + eventRows + '</div></div></details>';
  }

  function renderRelationshipHistory(fighter) {
    const bonds = (fighter.bonds || []).map((bond) => ({
      bond,
      partner: state.fighters.find((entry) => entry.id === bond.partnerId)
    })).filter((entry) => entry.partner)
      .sort((a, b) => Math.abs(b.bond.affinity) - Math.abs(a.bond.affinity)).slice(0, 3);
    if (!bonds.length) return '';
    const eventNames = {
      training_respect: 'Shared training',
      drill_conflict: 'Training conflict',
      shared_victory: 'Shared victory',
      arena_rescue: 'Arena rescue',
      betrayal: 'Betrayal',
      partner_death: 'Partner fell',
      fair_reward: 'Fair reward',
      medicus_care: 'Medical care',
      mentorship: 'Mentorship'
    };
    const dimensions = [
      ['trust', 'TRUST'], ['respect', 'RESPECT'], ['resentment', 'RESENTMENT'],
      ['admiration', 'ADMIRATION'], ['obligation', 'OBLIGATION']
    ];
    const rows = bonds.map(({ bond, partner }) => {
      const classification = bond.affinity >= 45 ? 'FRIEND' : bond.affinity <= -45 ? 'RIVAL' : 'ACQUAINTANCE';
      const metrics = dimensions.map(([key, label]) =>
        '<span><small>' + label + '</small><b>' + Math.round(bond[key] ?? 0) + '</b></span>'
      ).join('');
      const history = (bond.history || []).slice().reverse().slice(0, 4).map((event) => {
        const delta = Number(event.delta) || 0;
        return '<li><span>' + esc(eventNames[event.type] || 'Shared event') + '</span><small>DAY ' + Math.max(1, Math.floor(Number(event.day) || 1)) + ' · ' + (delta > 0 ? '+' : '') + delta + ' AFFINITY</small></li>';
      }).join('');
      return '<article class="relationship-entry"><div class="relationship-entry-head"><strong>' + esc(partner.name) + '</strong><small>' + classification + ' · ' + bond.events + ' EVENTS</small></div><div class="relationship-metrics">' + metrics + '</div><ul class="relationship-events">' + (history || '<li><span>No shared history recorded yet</span></li>') + '</ul></article>';
    }).join('');
    return '<details class="relationship-history"><summary>RELATIONSHIP HISTORY <b>' + bonds.length + ' BONDS</b></summary><div class="relationship-list">' + rows + '</div></details>';
  }

  function renderRoster() {
    const fighters = availableFighters();
    const combatReadyCount = fighters.filter((fighter) => fighter.id !== state.doctore.fighterId).length;
    const living = fighters.filter((fighter) => state.rosterFilter === 'all' || fighter.classId === state.rosterFilter);
    const compare = {
      level: (a, b) => b.level - a.level || a.name.localeCompare(b.name),
      health: (a, b) => fighterHealth(b) - fighterHealth(a) || a.name.localeCompare(b.name),
      name: (a, b) => a.name.localeCompare(b.name),
      class: (a, b) => getClass(a.classId).name.localeCompare(getClass(b.classId).name) || a.name.localeCompare(b.name)
    }[state.rosterSort] || ((a, b) => a.name.localeCompare(b.name));
    living.sort(compare);
    return `${heading('THE BARRACKS', 'Gladiator roster', 'Commission fighters, inspect their school, and direct every hard-won skill point.', `<strong>${combatReadyCount}</strong> FIGHTERS · ${state.doctore.fighterId ? '1 DOCTORE · ' : ''}${state.fighters.filter((fighter) => fighter.fallen).length} FALLEN`)}
      ${(state.masteredSchools || []).length ? '' : '<div class="cross-school-unlock-note panel">MASTER A SCHOOL · Reach technique rank IV at fighter level 10. Once mastered, other gladiators may study its signature technique and one passive skill.</div>'}
      <div class="roster-toolbar panel"><label>FIGHTING SCHOOL<select id="roster-filter"><option value="all" ${state.rosterFilter === 'all' ? 'selected' : ''}>All schools</option>${Object.values(CLASSES).map((combatClass) => `<option value="${combatClass.id}" ${state.rosterFilter === combatClass.id ? 'selected' : ''}>${esc(combatClass.name)}</option>`).join('')}</select></label><label>ORDER BY<select id="roster-sort"><option value="level" ${state.rosterSort === 'level' ? 'selected' : ''}>Highest level</option><option value="health" ${state.rosterSort === 'health' ? 'selected' : ''}>Health</option><option value="name" ${state.rosterSort === 'name' ? 'selected' : ''}>Name</option><option value="class" ${state.rosterSort === 'class' ? 'selected' : ''}>School</option></select></label></div>
      <div class="cards-grid">${living.map((fighter) => `<article class="gladiator-card"><div class="card-art roster-portrait-stage ${fighter.classId}-card-art ${fighter.injured > 0 ? 'portrait-wounded' : ''}">
            <span class="roster-portrait-school">${esc(getClass(fighter.classId).name)}</span><span class="level-badge">LEVEL ${fighter.level}</span>
            <span class="fighter-portrait">${fighterSprite('player', fighter.classId, fighter.injured > 0, fighter.gear, fighter.id, fighter.birthright)}</span>
            <div class="roster-portrait-footer"><strong>${esc(fighter.name)}</strong><small>${esc(fighter.trait)} · ${fighter.injured > 0 ? 'RECOVERING' : state.doctore.fighterId === fighter.id ? 'MASTER INSTRUCTOR' : 'ARENA READY'}</small></div>
          </div><div class="card-body">
          <div class="card-title"><h3>${esc(fighter.name)}</h3><small>${state.doctore.fighterId === fighter.id ? 'DOCTORE' : esc(fighter.trait.toUpperCase())}</small></div><p class="card-subtitle">${esc(fighter.archetype)} · ${fighter.record}</p>${fighter.birthright ? '<div class="birthright-mark birthright-' + esc(fighter.birthright) + '">✦ ' + esc(getBirthright(fighter.birthright)?.name || 'BIRTHRIGHT').toUpperCase() + ' · INBORN</div>' : ''}<div class="bond-readout"><span>LOYALTY <b>${fighter.loyalty ?? 50}</b></span><span>FEAR <b>${fighter.fear || 0}</b></span></div>
          <div class="personality-readout"><span>AGE <b>${fighter.identity.age}</b></span><span>ORIGIN <b>${esc(fighter.identity.origin)}</b></span><span>DRIVE <b>${esc((window.LudusCore.MOTIVATIONS.find((item) => item.id === fighter.motivations[0]?.id) || { label: 'Unknown' }).label)} · ${Math.round(fighter.motivations[0]?.progress || 0)}%</b></span><span>TEMPERAMENT <b>${esc(window.LudusCore.PERSONALITY_FIELDS.slice().sort((a, b) => fighter.personality[b] - fighter.personality[a]).slice(0, 3).map((key) => key.replace(/([A-Z])/g, ' $1').toUpperCase() + ' ' + fighter.personality[key]).join(' · '))}</b></span></div>
          <p class="biography-note">${esc(fighter.biography)}</p>
          ${renderCareerChronicle(fighter)}
          ${renderApprenticeshipPanel(fighter)}
          ${renderRelationshipHistory(fighter)}
          <div class="class-line"><strong>${esc(getClass(fighter.classId).name)}</strong><span>${esc(getClass(fighter.classId).style)}</span><small>${esc(getClass(fighter.classId).passive)}</small></div>
          <div class="mastery-line"><span>TECHNIQUE RANK ${roman(classMasteryRank(fighter.level))}</span><small>${classMasteryRank(fighter.level) === 4 ? 'MASTERED' : `NEXT AT LEVEL ${classMasteryRank(fighter.level) * 3 + 1}`}</small></div>
          <div class="mastery-line"><span>COMBAT PROFICIENCIES</span><small>${Object.entries(normalizeCombatProficiencies(fighter.proficiencies)).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([key, value]) => `${key.toUpperCase()} ${Math.floor(value / 10)}/10`).join(' · ') || 'UNTRAINED'}</small></div>
          <details class="fighter-skill-tree"><summary>CLASS DOCTRINES <b>${(CLASS_SKILL_TREES[fighter.classId] || []).filter((skill) => fighter.skills.includes(skill.id)).length}/${(CLASS_SKILL_TREES[fighter.classId] || []).length} · ${fighter.skillPoints} SKILL POINTS</b></summary><div class="skill-node-list">${fighter.schoolPath ? `<p class="class-path-status">PATH COMMITTED · ${esc(((CLASS_SKILL_TREES[fighter.classId] || []).find((entry) => entry.path === fighter.schoolPath) || {}).pathName || fighter.schoolPath)}</p>` : '<p class="class-path-status">CORE DISCIPLINE · CHOOSE ONE SPECIALIZATION AT LEVEL 4</p>'}${(CLASS_SKILL_TREES[fighter.classId] || []).slice().sort((a, b) => (a.path || '').localeCompare(b.path || '') || a.requiredLevel - b.requiredLevel).map((skill) => {
            const learned = fighter.skills.includes(skill.id);
            const unlock = classSkillUnlock(fighter, skill.id);
            const canBuy = unlock.available && fighter.skillPoints > 0 && !learned;
            const missingText = unlock.missing.map((requirement) => (CLASS_SKILL_TREES[fighter.classId] || []).find((entry) => entry.id === requirement.id)?.name || requirement.id).join(' + ');
            const lockedText = unlock.reason === 'level' ? 'UNLOCKS AT LEVEL ' + skill.requiredLevel
              : unlock.reason === 'prerequisite' ? 'REQUIRES ' + missingText
                : unlock.reason === 'path' ? 'PATH COMMITTED · ' + unlock.selectedPathName.toUpperCase() : '';
            const pathLabel = skill.pathName ? 'PATH · ' + skill.pathName : 'CORE DISCIPLINE';
            const branchHeading = skill.path && skill.requiredLevel === 4 ? `<p class="class-path-status specialization-branch-heading">SPECIALIZATION · ${esc(skill.pathName || skill.path)}</p>` : '';
            return `${branchHeading}<div class="skill-node ${learned ? 'learned' : ''} ${!unlock.available ? 'locked' : ''}"><span><strong>${esc(skill.name)}</strong><small>LV ${skill.requiredLevel} · ${esc(pathLabel)} · ${esc(skill.description)}</small>${lockedText ? `<small class="skill-prerequisite">${esc(lockedText)}</small>` : ''}</span><button class="button-secondary" data-action="buy-class-skill" data-id="${esc(fighter.id)}" data-skill="${skill.id}" ${learned || !canBuy ? 'disabled' : ''}>${learned ? 'LEARNED' : canBuy ? '1 POINT' : 'LOCKED'}</button></div>`;
          }).join('')}</div></details>
          ${renderCrossSchoolPanel(fighter)}
          ${fighter.acuteInjury ? `<div class="injury-note"><strong>${esc(fighter.acuteInjury.name.toUpperCase())} · SEVERITY ${roman(fighter.acuteInjury.severity)} · ${fighter.injured}D</strong><small>${esc(fighter.acuteInjury.detail)} ${fighter.acuteInjury.temporaryPenalty ? `Temporary ${fighter.acuteInjury.stat.toUpperCase()} penalty until recovery. ` : ''}${fighter.acuteInjury.severity >= 3 ? 'Untreated severe trauma may leave a permanent scar.' : ''}</small><button class="text-link" data-action="treat-injury" data-id="${esc(fighter.id)}" ${state.denarii < acuteInjuryTreatmentCost(fighter.acuteInjury) ? 'disabled' : ''}>${esc(fighter.acuteInjury.treatmentName.toUpperCase())} · ${acuteInjuryTreatmentCost(fighter.acuteInjury)} ◈</button></div>` : fighter.injured > 0 ? `<div class="injury-note">WOUNDED · ${fighter.injured} DAY${fighter.injured === 1 ? '' : 'S'} TO RECOVER</div>` : ''}
          ${(fighter.scars || []).length ? `<details class="scar-note"><summary>SCARS · ${fighter.scars.length}</summary><div class="scar-rehabilitation-list">${fighter.scars.map((scar, index) => `<div class="scar-rehabilitation-row"><span><strong>${esc(scar.name)}</strong><small>${esc(scar.detail)}</small></span>${scar.rehabilitated ? '<small class="rehabilitated-mark">REHABILITATED</small>' : `<button class="text-link" data-action="rehabilitate-scar" data-id="${esc(fighter.id)}" data-scar-index="${index}" ${state.denarii < scarRehabilitationCost() ? 'disabled' : ''}>TREAT · ${scarRehabilitationCost()} ◈</button>`}</div>`).join('')}</div></details>` : ''}
          ${(fighter.injuryHistory || []).length ? `<div class="career-note">LAST WOUND · ${esc(fighter.injuryHistory[fighter.injuryHistory.length - 1].text)}</div>` : ''}
          <div class="health-line"><div class="meter"><i style="width:${fighterHealth(fighter)}%;background:${fighter.hp < fighter.maxHp * .35 ? '#b76551' : '#879b6e'}"></i></div><small>${fighter.hp}/${fighter.maxHp} HP</small></div>
          <div class="stat-grid fighter-stat-grid">${FIGHTER_STAT_FIELDS.map((stat) => `<div class="stat-cell"><span>${stat === 'intelligence' ? 'IQ' : esc(stat.toUpperCase())}</span><strong>${effectiveStat(fighter, stat)}</strong></div>`).join('')}</div>
          <small class="stat-explainer">AGILITY, REFLEXES + PERCEPTION aid evasion · ENDURANCE strengthens guards · VITALITY adds health · DISCIPLINE steadies autonomous tactics · CHARISMA raises crowd favor.</small>
          <div class="loadout-grid"><div class="section-kicker">PERSONAL LOADOUT · CLASS COMPATIBLE</div>${EQUIPMENT_SLOTS.map((slot) => {
            const item = getEquipment(fighter.gear[slot]);
            return `<div class="loadout-slot ${item ? `rarity-${esc(item.rarity)}` : 'loadout-empty'}" title="${item ? esc(item.description) : 'No equipment issued'}"><span>${esc(slot.toUpperCase())}</span><strong>${item ? esc(item.name) : 'Unissued'}</strong>${item ? `<small>${esc(item.rarity.toUpperCase())} · VISIBLE ON FIGHTER</small>` : ''}</div>`;
          }).join('')}<button class="text-link" data-action="go-market">VISIT THE SMITHY →</button></div>
          <div class="card-actions"><button class="button-secondary" data-action="rest" data-id="${fighter.id}" ${fighter.hp >= fighter.maxHp || fighter.injured > 0 ? 'disabled' : ''}>${fighter.injured > 0 ? `RECOVER · ${fighter.injured}D` : 'REST · 5 ◈'}</button><button class="button-primary" data-action="focus-fighter" data-id="${fighter.id}">TRAIN →</button></div>
          ${canRetireFighter(fighter) ? `<details class="veteran-retirement"><summary>RETIRE AS VETERAN</summary><p>End this gladiator’s arena career and preserve their earned influence in a permanent house role.</p><div class="veteran-role-actions">${VETERAN_ROLES.map((role) => `<button class="button-secondary" data-action="retire-veteran" data-id="${esc(fighter.id)}" data-role="${role.id}" ${state.run || availableFighters().length <= 1 || veteranRoleTaken(role.id, fighter.id) ? 'disabled' : ''}><strong>${esc(role.name)}</strong><small>${esc(role.description)}</small></button>`).join('')}</div></details>` : ''}
        </div></article>`).join('')}
        ${state.fighters.filter((fighter) => fighter.retired && fighter.retirement && !fighter.freed && !fighter.fallen && !fighter.executed).map((fighter) => { const role = VETERAN_ROLES.find((entry) => entry.id === fighter.retirement.role); return `<article class="gladiator-card veteran-card"><div class="card-art roster-portrait-stage veteran-portrait"><span class="roster-portrait-school">VETERAN</span><span class="fighter-portrait">${fighterSprite('player', fighter.classId, fighter.injured > 0, fighter.gear, fighter.id, fighter.birthright)}</span><div class="roster-portrait-footer"><strong>${esc(fighter.name)}</strong><small>RETIRED · ${esc(role ? role.name.toUpperCase() : 'VETERAN')}</small></div></div><div class="card-body"><div class="card-title"><h3>${esc(fighter.name)}</h3><small>RETIRED · ${esc(role ? role.name.toUpperCase() : 'VETERAN')}</small></div><p class="card-subtitle">${esc(fighter.archetype)} · ${fighter.record}</p><p class="contract-note">Left arena combat on day ${fighter.retirement.day}. Veteran influence: ${fighter.retirement.influence}/100.</p>${renderCareerChronicle(fighter)}</div></article>`; }).join('')}
        ${state.fighters.filter((fighter) => (fighter.fallen || fighter.freed) && (!fighter.retired || fighter.freed)).map((fighter) => `<article class="gladiator-card"><div class="card-art roster-portrait-stage memorial-portrait"><span class="roster-portrait-school">HOUSE CHRONICLE</span><span class="fighter-portrait">${fighterSprite('player', fighter.classId, true, fighter.gear, fighter.id, fighter.birthright)}</span><div class="roster-portrait-footer"><strong>${esc(fighter.name)}</strong><small>${fighter.freed ? 'FREED' : fighter.executed ? 'EXECUTED' : 'FALLEN IN THE ARENA'}</small></div></div><div class="card-body"><div class="card-title"><h3>${esc(fighter.name)}</h3><small>${fighter.freed ? 'FREED' : fighter.executed ? 'EXECUTED' : 'FALLEN'}</small></div><p class="card-subtitle">${fighter.freed ? 'Granted freedom by the lanista' : fighter.executed ? 'Executed by order of the lanista' : `Fell in the arena · ${fighter.record}`}</p>${fighter.freedom ? `<p class="contract-note">Their public influence contributed +${fighter.freedom.renownGain} renown and +${fighter.freedom.politicalInfluenceGain} political influence to the house.</p>` : '<p class="contract-note">Their name is recorded in the house chronicle.</p>'}${renderCareerChronicle(fighter)}</div></article>`).join('')}
        <article class="gladiator-card recruit-card"><div class="card-art recruit-art"><span class="level-badge">NEW CONTRACT</span></div><div class="card-body"><div class="card-title"><h3>Find a contender</h3></div><p class="card-subtitle">Choose from sixteen fighting schools</p><p class="contract-note">A new recruit costs 35 denarii. Their school shapes combat identity, signature technique, and future class skills.</p><select class="class-select" id="recruit-class" aria-label="Choose a gladiator class">${Object.values(CLASSES).filter((combatClass) => !combatClass.anachronistic && !combatClass.special).map((combatClass) => `<option value="${combatClass.id}">${esc(combatClass.name)} · ${esc(combatClass.style)}</option>`).join('')}</select><div class="card-actions"><button class="button-primary" data-action="recruit" ${state.denarii < 35 ? 'disabled' : ''}>RECRUIT · 35 ◈</button></div></div></article>
      </div>`;
  }

  function renderTraining() {
    const living = trainingStudents();
    const options = living.map((fighter) => `<option value="${fighter.id}">${esc(fighter.name)} · LV ${fighter.level}</option>`).join('');
    const teacher = activeDoctore();
    const candidates = availableFighters().concat(teacher && teacher.retired ? [teacher] : []);
    const trainingWeather = window.LudusWorld.weatherForDay(state.day).id;
    const trainingCalendar = window.LudusWorld.campaignDate(state.day);
    const trainingSeason = window.LudusWorld.SEASONS[trainingCalendar.seasonIndex].id;
    const trainingRoutines = window.LudusCore.resolveCourtyardRoutines(state.fighters, state.day, trainingWeather, state.doctore.fighterId).slice(0, 3);
    const trainingFigures = trainingRoutines.map((activity, index) => {
      const fighter = fighterById(activity.fighterId);
      if (!fighter) return '';
      return `<div class="training-stage-fighter training-actor-${index + 1}">
        ${fighterSprite('player', fighter.classId, fighter.injured > 0 || fighter.hp < fighter.maxHp, fighter.gear, fighter.id, fighter.birthright)}
        <span>${esc(fighter.name)}</span><small>${esc(activity.shortLabel)}</small>
      </div>`;
    }).join('');
    const skillNodes = DOCTORE_SKILLS.map((skill) => {
      const rank = state.doctore.skills[skill.id] || 0;
      const unlock = doctoreSkillUnlock(skill.id, state.doctore.skills);
      const canBuy = unlock.available && rank < skill.maxRank && state.doctore.skillPoints > 0;
      const missingText = unlock.missing.map((requirement) => {
        const prerequisite = DOCTORE_SKILLS.find((entry) => entry.id === requirement.id);
        return (prerequisite ? prerequisite.name : requirement.id) + ' ' + requirement.rank;
      }).join(' + ');
      return `<div class="skill-node ${rank ? 'learned' : ''} ${!unlock.available ? 'locked' : ''}"><span><strong>${esc(skill.name)} · ${rank}/${skill.maxRank}</strong><small>${esc(skill.description)}</small>${missingText ? `<small class="skill-prerequisite">REQUIRES ${esc(missingText)}</small>` : ''}</span><button class="button-secondary" data-action="buy-doctore-skill" data-skill="${skill.id}" ${canBuy ? '' : 'disabled'}>${rank >= skill.maxRank ? 'MASTERED' : canBuy ? '1 POINT' : 'LOCKED'}</button></div>`;
    }).join('');
    return `${heading('THE TRAINING YARD', 'Sharpen the blade', 'Focused drills improve attributes; each fighting style adds its own signature technique.', living.length + ' PUPILS · <strong>' + state.denarii + ' ◈</strong>')}
      <section class="training-yard-stage season-${trainingSeason} weather-${trainingWeather}">
        <div class="training-stage-copy"><div class="section-kicker">PALÆSTRA · DAY ${roman(state.day)}</div><h2>The yard is alive.</h2><p>Every drill, lesson and rivalry leaves its mark. The figures here are your actual pupils, following today's household routine.</p><div class="training-stage-details"><span>${living.length} ACTIVE PUPILS</span><span>${teacher ? 'DOCTORE · ' + esc(teacher.name) : 'SELF-DIRECTED DRILLS'}</span></div></div>
        <div class="training-stage-figures">${trainingFigures || '<div class="training-stage-empty">THE YARD AWAITS ITS FIRST PUPIL</div>'}</div>
      </section>
      <div class="training-layout"><section class="panel">${living.length ? Object.entries(TRAINING).map(([key, item]) => `<div class="training-card"><div class="training-top"><strong>${item.label} drills</strong><select aria-label="${item.label} training fighter" data-focus="${key}">${options}</select></div><p>${item.description} Train now for an immediate stat increase, or assign this focus for steady daily practice.</p>
          <div class="training-actions"><small>Cost: ${item.cost} denarii · +1 ${item.stat.toUpperCase()}</small><button class="button-secondary" data-action="train" data-focus="${key}" ${state.denarii < item.cost ? 'disabled' : ''}>TRAIN NOW</button></div></div>`).join('') : '<div class="empty-state">Recruit a gladiator to train, or appoint one living fighter as Doctore.</div>'}</section>
        <aside class="panel training-aside"><div class="section-kicker">THE LANISTA'S METHOD</div><h2>Consistency wins bouts.</h2><p>Choose a daily focus for each pupil. Advancing a day grants experience, recovery, and a focused stat increase. Attributes cap at 30.</p>
          <div class="bonus-row"><span>Daily experience</span><strong>+${dailyExperience(state.upgrades)} XP base</strong></div><div class="bonus-row"><span>Focused practice</span><strong>Every 3 days base</strong></div><div class="bonus-row"><span>Recovery</span><strong>+${dailyRecovery(state.upgrades, state.lanista.skills)} HP / day base</strong></div><div class="bonus-row"><span>Upkeep</span><strong>${Math.max(0, 2 - state.upgrades.granary - (state.lanista.skills.stewardship || 0))} grain / fighter</strong></div>
          <button class="button-secondary" data-action="go-management">IMPROVE YOUR FACILITIES →</button><button class="button-secondary" data-action="go-skills">STUDY THE CLASS TREES →</button>
          <p class="contract-note">A fighter who reaches 100 XP advances a level, gains maximum health, and earns a point of house renown.</p>
          <div class="doctore-panel"><div class="section-kicker">THE DOCTORE · TEACHING RANK ${state.doctore.level}</div><p>Appoint a gladiator to leave the active arena roster and teach the rest of the school. Teaching experience earns skill points for a specialized mentor; the instructor needs at least one pupil.</p>
            <label class="setting-row"><span><strong>Instructor</strong><small>${teacher ? `${esc(getClass(teacher.classId).name)} · teaching ${living.length} pupil${living.length === 1 ? '' : 's'}` : 'No gladiator is currently assigned.'}</small></span><select id="doctore-select" ${state.run ? 'disabled' : ''}><option value="">No Doctore</option>${candidates.map((fighter) => `<option value="${esc(fighter.id)}" ${fighter.id === state.doctore.fighterId ? 'selected' : ''}>${esc(fighter.name)} · ${esc(getClass(fighter.classId).name)}</option>`).join('')}</select></label>
            <p class="apprenticeship-guide">A pupil’s instruction is recorded individually: a first bond after 7 days, school foundations after 14, and — after 21 days — a master Doctore (Technique Rank IV, level 10) can transfer personal access to their school’s signature technique and passive tree. Each pupil must still spend a skill point to equip a foreign discipline.</p>
            <div class="health-line"><div class="meter"><i style="width:${Math.min(100, state.doctore.xp)}%"></i></div><small>${state.doctore.xp}/100 TEACHING XP · ${state.doctore.skillPoints} POINT${state.doctore.skillPoints === 1 ? '' : 'S'}</small></div>
            <div class="skill-node-list">${skillNodes}</div>
          </div></aside></div>`;
  }

  function renderManagement() {
    const roster = availableFighters();
    const dailyFood = dailyGrain(roster.length, state.upgrades, state.lanista.skills);
    return `${heading('THE LUDUS', 'Improve your house', 'Invest in care, instruction, and stores. Each facility changes your day-to-day economy.', `${state.denarii} DENARII AVAILABLE`)}
      <div class="upgrade-grid">${Object.entries(UPGRADES).map(([id, upgrade]) => {
        const level = state.upgrades[id];
        const cost = upgradeCost(state.upgrades, id);
        const effect = id === 'medicus'
          ? `Daily recovery: +${dailyRecovery(state.upgrades, state.lanista.skills)} HP · between-bout healing improved`
          : id === 'baths'
            ? `Thermae: +${(state.upgrades.baths || 0) * 2} daily recovery HP`
            : id === 'trainingYard'
              ? `Daily practice: +${dailyExperience(state.upgrades)} XP per living fighter`
              : id === 'doctore'
                ? `Doctore lessons: +${dailyExperience(state.upgrades)} daily XP per fighter`
                : id === 'granary'
                  ? `Daily grain: ${dailyFood} portions for ${roster.length} fighters`
                  : id === 'kitchen'
                    ? `Daily provisions: +${dailyKitchenProvision(state.upgrades)} food portions`
                    : id === 'barracks'
                      ? `Roster capacity: ${maxRosterCapacity(state.upgrades)} active gladiators`
                      : id === 'stable'
                        ? `Arena entry: ${arenaEntryCost(state.upgrades)} denarii per run`
                        : `Personal gear: ${state.upgrades.armory * 10}% lower forge costs`;
        const icon = { medicus: '✚', trainingYard: '✦', granary: '▤', armory: '⚒', doctore: '⚔', baths: '♨', barracks: '⌂', kitchen: '♨', stable: '♞' }[id];
        return `<article class="panel upgrade-card"><div class="upgrade-visual building-${id}" aria-hidden="true"><span>${icon}</span><i></i></div><div class="upgrade-icon">${icon}</div>
          <div class="section-kicker">FACILITY · LEVEL ${level}/${upgrade.maxLevel}</div><h2>${esc(upgrade.name)}</h2><p>${esc(upgrade.description)}</p>
          <div class="upgrade-effect">${esc(effect)}</div><div class="upgrade-footer"><span>${cost === null ? 'MAX LEVEL' : `NEXT LEVEL · ${cost} ◈`}</span>
          <button class="button-primary" data-action="buy-upgrade" data-upgrade="${id}" ${cost === null || state.denarii < cost ? 'disabled' : ''}>${cost === null ? 'FULLY BUILT' : 'INVEST IN FACILITY'}</button></div></article>`;
      }).join('')}</div>
      ${renderCultPanel()}
      <section class="panel management-note"><div class="panel-head"><h2>Why improve?</h2><small>COMPOUND RETURNS</small></div><div class="ledger">
        <div class="ledger-line"><span>Medicus</span><strong>More health at daybreak and between bouts</strong></div>
        <div class="ledger-line"><span>Training yard</span><strong>More experience each day</strong></div>
        <div class="ledger-line"><span>Granary</span><strong>Less grain consumed per fighter</strong></div>
      </div></section>`;
  }

  function renderJudgment() {
    const candidates = availableFighters();
    const selectedId = candidates.some((fighter) => fighter.id === state.judgment.selectedFighterId)
      ? state.judgment.selectedFighterId : (candidates[0] && candidates[0].id);
    const fighter = candidates.find((entry) => entry.id === selectedId);
    state.judgment.selectedFighterId = selectedId || null;
    const decisions = state.judgment.decisions.length
      ? state.judgment.decisions.map((entry) => `<div class="activity-line"><span class="activity-day">DAY ${roman(entry.day)}</span><span><i class="activity-mark">⚖</i> ${esc(entry.text)}</span></div>`).join('')
      : '<div class="activity-line empty">Your judgments have yet to be recorded.</div>';
    const familyCost = 55;
    return `${heading('THE LANISTA’S CONSCIENCE', 'Judgment & consequence', 'A household is held together by more than iron. Mercy, fear, loyalty and reputation all leave a mark.', `${state.judgment.mercy} MERCY · ${state.judgment.cruelty} CRUELTY`)}
      <div class="judgment-intro panel"><div class="judgment-emblem">⚖</div><div><div class="section-kicker">THE HUMAN COST OF THE LUDUS</div><h2>Power is what you do with those who cannot refuse.</h2><p>There is no single morality score. Your conduct builds a reputation for mercy or cruelty, while each gladiator remembers how you treated them. These choices are permanent.</p></div></div>
      <div class="judgment-meters"><section class="panel judgment-meter"><span>REPUTATION FOR MERCY</span><strong>${state.judgment.mercy}</strong><small>Acts of care, freedom and family</small></section><section class="panel judgment-meter judgment-dark"><span>REPUTATION FOR CRUELTY</span><strong>${state.judgment.cruelty}</strong><small>Violence, terror and arbitrary power</small></section><section class="panel judgment-meter"><span>FAMILIES UNDER YOUR ROOF</span><strong>${state.judgment.familyHouseholds}</strong><small>Households reunited with their kin</small></section></div>
      <section class="panel judgment-console"><div class="panel-head"><h2>Hear a gladiator’s petition</h2><small>ONE PERSON · ONE DECISION</small></div>
      ${fighter ? `<div class="judgment-selector"><label for="judgment-fighter">CHOOSE A PETITIONER</label><select id="judgment-fighter">${candidates.map((entry) => `<option value="${esc(entry.id)}" ${entry.id === fighter.id ? 'selected' : ''}>${esc(entry.name)} · ${esc(getClass(entry.classId).name)}</option>`).join('')}</select></div><div class="judgment-subject"><div class="judgment-avatar">${esc(fighter.name.charAt(0))}</div><div><h3>${esc(fighter.name)}</h3><p>${esc(getClass(fighter.classId).name)} · ${esc(fighter.archetype)}</p><div class="bond-readout"><span>LOYALTY <b>${fighter.loyalty ?? 50}</b></span><span>FEAR <b>${fighter.fear || 0}</b></span><span>CONDITION <b>${fighter.injured > 0 ? `WOUNDED · ${fighter.injured}D` : `${fighter.hp}/${fighter.maxHp} HP`}</b></span><span>FAMILY <b>${fighter.familyReunited ? 'REUNITED' : 'SEPARATED'}</b></span></div></div></div>
      <div class="judgment-actions">
        <article class="judgment-choice merciful"><span class="choice-kicker">MERCY · ${familyCost} DENARII</span><h3>Buy their family’s freedom</h3><p>Honor a request to purchase their relatives’ freedom and bring them to work in your villa. The household gains workers; you take on their upkeep.</p><button class="button-primary" data-action="reunite-family" data-id="${esc(fighter.id)}" ${fighter.familyReunited || state.denarii < familyCost ? 'disabled' : ''}>${fighter.familyReunited ? 'FAMILY REUNITED' : `PAY ${familyCost} ◈`}</button></article>
        <article class="judgment-choice merciful"><span class="choice-kicker">MERCY · RELEASE A FIGHTER</span><h3>Grant their freedom</h3><p>Remove them from the roster permanently. Their name remains in the chronicle, and the rest of the ludus will remember this act.</p><button class="button-secondary" data-action="free-fighter" data-id="${esc(fighter.id)}">GRANT FREEDOM</button></article>
        <article class="judgment-choice balanced"><span class="choice-kicker">DUTY · 15 DENARII</span><h3>Pay a fair bonus</h3><p>Reward their work without changing their legal status. A modest investment in loyalty and household morale.</p><button class="button-secondary" data-action="fair-bonus" data-id="${esc(fighter.id)}" ${state.denarii < 15 ? 'disabled' : ''}>PAY 15 ◈</button></article>
        <article class="judgment-choice merciful"><span class="choice-kicker">CARE · 12 DENARII</span><h3>Pay for proper treatment</h3><p>Bring the medicus to tend their wounds. Restore health, shorten recovery, and show the barracks that a fighter’s life has value.</p><button class="button-secondary" data-action="medicus-care" data-id="${esc(fighter.id)}" ${state.denarii < 12 || (fighter.hp >= fighter.maxHp && fighter.injured <= 0) ? 'disabled' : ''}>TREAT · 12 ◈</button></article>
        <article class="judgment-choice balanced"><span class="choice-kicker">FAIRNESS · 20 DENARII</span><h3>Share the house’s winnings</h3><p>Give them a meaningful share of the ludus purse. It costs more, but builds trust without buying obedience.</p><button class="button-secondary" data-action="share-purse" data-id="${esc(fighter.id)}" ${state.denarii < 20 ? 'disabled' : ''}>PAY 20 ◈</button></article>
        <article class="judgment-choice cruel"><span class="choice-kicker">EXPLOITATION · PROFIT</span><h3>Confiscate their savings</h3><p>Take money earned through their victories. The house gains coin, but trust erodes and fear spreads through the barracks.</p><button class="button-danger" data-action="confiscate-savings" data-id="${esc(fighter.id)}">CONFISCATE 12 ◈</button></article>
        <article class="judgment-choice cruel"><span class="choice-kicker">CRUELTY · COERCION</span><h3>Order a torture session</h3><p>Use terror to punish or extract obedience. Fear rises, but loyalty and the wider household’s morale suffer.</p><button class="button-danger" data-action="torture-fighter" data-id="${esc(fighter.id)}">ORDER TORTURE</button></article>
        <article class="judgment-choice cruel"><span class="choice-kicker">CRUELTY · IRREVERSIBLE</span><h3>Execute the gladiator</h3><p>End their life and career by your order. The roster loses a fighter; fear may spread, but morale and the house’s standing are damaged.</p><button class="button-danger" data-action="execute-fighter" data-id="${esc(fighter.id)}">ORDER EXECUTION</button></article>
      </div>` : '<div class="empty-state"><strong>No gladiator can petition you.</strong>Recruit a fighter to make a judgment.</div>'}</section>
      <section class="panel judgment-chronicle"><div class="panel-head"><h2>Chronicle of judgments</h2><small>THE HOUSE REMEMBERS</small></div><div class="activity-list">${decisions}</div></section>`;
  }

  function recordJudgment(text) {
    state.judgment.decisions.unshift({ day: state.day, text });
    state.judgment.decisions = state.judgment.decisions.slice(0, 30);
    log(text);
  }

  function affectWitnesses(loyaltyDelta, fearDelta, excludedId = null) {
    state.fighters.filter((entry) => entry.id !== excludedId && !entry.fallen && !entry.freed).forEach((witness) => {
      witness.loyalty = Math.max(0, Math.min(100, (witness.loyalty ?? 50) + loyaltyDelta));
      witness.fear = Math.max(0, Math.min(100, (witness.fear || 0) + fearDelta));
    });
  }

  function applyJudgment(action, fighterId) {
    const fighter = fighterById(fighterId);
    if (!fighter || fighter.fallen || fighter.freed) return toast('That gladiator is no longer under your authority.');
    if (action === 'reunite-family') {
      if (fighter.familyReunited) return toast('Their family already lives under your roof.');
      if (state.denarii < 55) return toast('You need 55 denarii to purchase their family’s freedom.');
      state.denarii -= 55;
      fighter.familyReunited = true;
      window.LudusCore.applyGladiatorEvent(fighter, 'reunite_family');
      fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 25);
      state.judgment.familyHouseholds += 1;
      state.judgment.mercy += 10;
      state.morale = Math.min(100, state.morale + 5);
      recordJudgment(`${fighter.name}’s family was freed and welcomed to the villa. Their household will require an extra grain portion each day.`);
      state.judgment.familyUpkeep = (state.judgment.familyUpkeep || 0) + 1;
      toast('Their family is free. The villa’s daily upkeep has increased.');
    } else if (action === 'free-fighter') {
      if (state.run && state.run.fighterId === fighter.id) return toast('A fighter in an active arena run cannot be released.');
      window.LudusCore.applyGladiatorEvent(fighter, 'freedom_granted');
      const formerRole = fighter.retired && fighter.retirement ? fighter.retirement.role : null;
      const influence = Math.max(1, Math.min(100, Math.floor(Number(fighter.retirement && fighter.retirement.influence) || veteranInfluence(fighter))));
      const renownGain = Math.floor(influence / 25);
      const politicalInfluenceGain = Math.floor(influence / 20);
      fighter.freedom = { day: state.day, influence, formerRole, renownGain, politicalInfluenceGain, visits: 0, lastVisitDay: 0, nextVisitDay: state.day + 35 };
      fighter.freed = true;
      fighter.loyalty = 100;
      state.judgment.mercy += 15;
      state.morale = Math.min(100, state.morale + 4);
      state.renown += renownGain;
      state.politics.influence = Math.min(999999, (Number(state.politics.influence) || 0) + politicalInfluenceGain);
      if (state.doctore.fighterId === fighter.id) state.doctore.fighterId = null;
      recordCareerEvent(fighter, 'freedom', 'Granted freedom with ' + influence + '/100 earned influence; the ludus gained ' + renownGain + ' renown and ' + politicalInfluenceGain + ' political influence from their public reputation.');
      recordJudgment(`${fighter.name} was granted freedom and left the ludus with ${influence} influence.`);
      toast(`${fighter.name} is free. Their influence brought the house +${renownGain} renown and +${politicalInfluenceGain} political influence.`);
    } else if (action === 'fair-bonus') {
      if (state.denarii < 15) return toast('You need 15 denarii for a fair bonus.');
      state.denarii -= 15;
      window.LudusCore.applyGladiatorEvent(fighter, 'fair_bonus');
      fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 12);
      state.morale = Math.min(100, state.morale + 2);
      recordJudgment(`${fighter.name} received a fair bonus for service to the house.`);
      toast('The bonus was paid. Loyalty increased.');
    } else if (action === 'medicus-care') {
      if (state.run && state.run.fighterId === fighter.id) return toast('A gladiator in the arena cannot receive treatment.');
      if (state.denarii < 12) return toast('You need 12 denarii to pay the medicus.');
      if (fighter.hp >= fighter.maxHp && fighter.injured <= 0) return toast('This fighter does not need treatment.');
      state.denarii -= 12;
      window.LudusCore.applyGladiatorEvent(fighter, 'medicus_care');
      fighter.hp = Math.min(fighter.maxHp, fighter.hp + 14);
      shortenFighterInjury(fighter, 1);
      fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 8);
      state.morale = Math.min(100, state.morale + 2);
      state.judgment.mercy += 3;
      recordJudgment(`${fighter.name} received proper treatment from the medicus. Their wounds eased and the barracks took notice.`);
      toast('The medicus has treated your gladiator.');
    } else if (action === 'share-purse') {
      if (state.denarii < 20) return toast('You need 20 denarii to share the purse.');
      state.denarii -= 20;
      window.LudusCore.applyGladiatorEvent(fighter, 'share_purse');
      fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 15);
      state.morale = Math.min(100, state.morale + 3);
      state.judgment.mercy += 4;
      recordJudgment(`${fighter.name} received a share of the house’s winnings. Trust grew without coercion.`);
      toast('The share was paid. Trust increased.');
    } else if (action === 'confiscate-savings') {
      state.denarii += 12;
      window.LudusCore.applyGladiatorEvent(fighter, 'confiscate_savings');
      fighter.fear = Math.min(100, (fighter.fear || 0) + 8);
      fighter.loyalty = Math.max(0, (fighter.loyalty ?? 50) - 12);
      state.judgment.cruelty += 5;
      state.morale = Math.max(0, state.morale - 3);
      affectWitnesses(-2, 2, fighter.id);
      recordJudgment(`${fighter.name} had their savings confiscated by the lanista. The house gained coin at the cost of trust.`);
      toast('The savings were confiscated. Loyalty fell.');
    } else if (action === 'torture-fighter') {
      window.LudusCore.applyGladiatorEvent(fighter, 'torture');
      fighter.fear = Math.min(100, (fighter.fear || 0) + 30);
      fighter.loyalty = Math.max(0, (fighter.loyalty ?? 50) - 25);
      state.judgment.cruelty += 12;
      state.morale = Math.max(0, state.morale - 8);
      affectWitnesses(-5, 8, fighter.id);
      recordJudgment(`${fighter.name} was tortured on the lanista’s orders. Fear spread through the barracks.`);
      toast('Fear has risen; loyalty and household morale have fallen.');
    } else if (action === 'execute-fighter') {
      if (state.run && state.run.fighterId === fighter.id) return toast('You cannot execute a gladiator while they are in the arena.');
      if (!window.confirm(`Execute ${fighter.name}? This decision is irreversible.`)) return;
      window.LudusCore.applyGladiatorEvent(fighter, 'execution');
      fighter.fallen = true;
      fighter.executed = true;
      fighter.hp = 0;
      fighter.fear = Math.min(100, (fighter.fear || 0) + 15);
      state.judgment.cruelty += 20;
      state.morale = Math.max(0, state.morale - 15);
      affectWitnesses(-8, 12, fighter.id);
      if (state.doctore.fighterId === fighter.id) state.doctore.fighterId = null;
      recordJudgment(`${fighter.name} was executed by order of the lanista. Their name will remain in the house chronicle.`);
      toast('The execution is recorded. The ludus will remember.');
    }
    render();
  }

  function renderCultPanel() {
    const entries = Object.values(Mythology.DEITIES).map((deity) => {
      const favor = state.mythology.favor[deity.id] || 0;
      const shrine = state.mythology.shrines[deity.id] || 0;
      const status = Mythology.blessingFor(state.mythology, deity.id).tier;
      return `<div class="ledger-line"><span><strong>${esc(deity.name)}</strong><small>${esc(deity.sphere)}</small></span><strong>${favor > 0 ? '+' : ''}${favor} · ${status.toUpperCase()} · SHRINE ${shrine}/3</strong></div>`;
    }).join('');
    return `<section class="panel management-note"><div class="panel-head"><h2>Cults of the household</h2><small>FAVOR · RITES · CONSEQUENCES</small></div>
      <p>Favor grows through the way the house acts. Offerings can help, but they cannot replace conduct. A favored deity may bless the ludus; a displeased one may burden it.</p>
      <div class="ledger">${entries}</div>
      <div class="contract-controls"><label>Choose a deity <select id="cult-deity">${Object.values(Mythology.DEITIES).map((deity) => `<option value="${deity.id}">${esc(deity.name)}</option>`).join('')}</select></label>
      <button class="button-secondary" data-action="make-offering" ${state.denarii < 5 || state.day <= state.mythology.lastRitualDay ? 'disabled' : ''}>MAKE OFFERING · 5 ◈</button>
      <button class="button-secondary" data-action="build-shrine" ${state.denarii < 25 ? 'disabled' : ''}>IMPROVE SHRINE · 25 ◈</button></div>
      <small>Offerings are limited to one per day. Shrines have three levels; active blessings depend on both favor and shrine development.</small></section>`;
  }

  function makeCultOffering() {
    const deityId = $('#cult-deity')?.value;
    if (state.denarii < 5) return toast('You need 5 denarii for an offering.');
    const result = Mythology.offer(state.mythology, deityId, state.day, 5);
    if (!result.ok) return toast(result.reason === 'already_offered_today' ? 'The household has already made an offering today.' : 'That offering cannot be made.');
    state.denarii -= 5;
    state.mythology = result.state;
    log(`The household offered 5 denarii to ${Mythology.DEITIES[deityId].name}. Favor increased by ${result.gain}.`);
    render();
    toast(`${Mythology.DEITIES[deityId].name} receives the offering.`);
  }

  function improveCultShrine() {
    const deityId = $('#cult-deity')?.value;
    if (state.denarii < 25) return toast('You need 25 denarii to improve a shrine.');
    const result = Mythology.buildShrine(state.mythology, deityId, state.day, 25);
    if (!result.ok) return toast(result.reason === 'max_level' ? 'That shrine has reached its maximum level.' : 'That shrine cannot be improved.');
    state.denarii -= result.cost;
    state.mythology = result.state;
    log(`The shrine to ${Mythology.DEITIES[deityId].name} was improved to level ${result.level}.`);
    render();
    toast(`${Mythology.DEITIES[deityId].name}'s shrine has been improved.`);
  }

  function renderSkills() {
    const groups = [...new Set(LANISTA_SKILLS.map((skill) => skill.branch))];
    const classSkillPointCount = availableFighters().reduce((total, fighter) => total + fighter.skillPoints, 0);
    return `${heading('THE DOMUS', 'The lanista’s art', 'Build a house that wins with preparation, influence, and a name the crowd remembers.', `LEVEL ${state.lanista.level} · <strong>${state.lanista.skillPoints} POINT${state.lanista.skillPoints === 1 ? '' : 'S'}</strong>`)}
      <section class="lanista-progress panel"><div><div class="section-kicker">REPUTATION OF THE HOUSE</div><h2>Command is earned, not inherited.</h2><p>Victories, training, and the rhythm of each day teach the lanista as surely as the sand teaches the fighters.</p></div><div class="lanista-xp"><strong>LEVEL ${state.lanista.level}</strong><div class="meter"><i style="width:${state.lanista.xp}%"></i></div><small>${state.lanista.xp}/100 XP · ${classSkillPointCount} fighter skill point${classSkillPointCount === 1 ? '' : 's'} unspent</small></div></section>
      <div class="lanista-branches">${groups.map((branch) => `<section class="skill-branch"><div class="branch-heading"><span>${branch}</span><small>LANISTA DISCIPLINE</small></div>${LANISTA_SKILLS.filter((skill) => skill.branch === branch).map((skill) => {
        const rank = state.lanista.skills[skill.id] || 0;
        const unlock = lanistaSkillUnlock(skill.id, state.lanista.level, state.lanista.skills);
        const canBuy = unlock.available && state.lanista.skillPoints > 0 && rank < skill.maxRank;
        const missingText = unlock.missing.map((requirement) => {
          const prerequisite = LANISTA_SKILLS.find((entry) => entry.id === requirement.id);
          return (prerequisite ? prerequisite.name : requirement.id) + ' ' + requirement.rank;
        }).join(' + ');
        const lockedReason = unlock.reason === 'level'
          ? 'UNLOCKS AT LANISTA LEVEL ' + skill.requiresLevel
          : unlock.reason === 'prerequisite' ? 'REQUIRES ' + missingText : '';
        return `<article class="lanista-skill ${rank ? 'learned' : ''} ${!unlock.available ? 'locked' : ''}"><div class="skill-rank">${rank}/${skill.maxRank}</div><div class="skill-copy"><h3>${esc(skill.name)}</h3><p>${esc(skill.effect)}</p>${lockedReason ? `<small>${esc(lockedReason)}</small>` : ''}</div><button class="button-secondary" data-action="buy-lanista-skill" data-skill="${skill.id}" ${canBuy ? '' : 'disabled'}>${rank >= skill.maxRank ? 'MASTERED' : canBuy ? 'INVEST · 1 POINT' : 'LOCKED'}</button></article>`;
      }).join('')}</section>`).join('')}</div>
      <section class="panel schools-catalog"><div class="panel-head"><h2>Schools of the arena</h2><small>ARENA SCHOOLS · TWO FANTASY OUTSIDERS · ONE SEALED SPECIAL</small></div><div class="school-catalog-grid">${Object.values(CLASSES).map((combatClass) => `<details class="school-entry ${combatClass.special ? 'school-sealed' : ''}"><summary><strong>${esc(combatClass.name)}</strong><small>${combatClass.special ? 'SPECIAL · SEALED' : esc(combatClass.style)}</small></summary><p>${esc(combatClass.special ? combatClass.style + '. Unlock conditions to be defined.' : combatClass.passive)} Signature: ${esc(combatClass.technique)}.</p><div class="school-skill-list">${(CLASS_SKILL_TREES[combatClass.id] || []).map((skill) => `<span><b>LV ${skill.requiredLevel}</b> ${esc(skill.name)} <small>${esc(skill.description)}</small></span>`).join('')}</div></details>`).join('')}</div><div class="contract-note">Each gladiator gains one class-skill point per level. A gladiator reaching technique rank IV at level 10 masters their school for the entire house. Other gladiators may spend a skill point to equip that school’s signature technique and one chosen passive in the Barracks.</div></section>`;
  }

  function renderMarket() {
    const fighters = availableFighters();
    const region = getRegion(state.selectedRegion);
    const stock = getMarketStock(region.id);
    const policyEffects = politicalEffects(state.politics, region.id);
    const quartermasterDiscount = Math.round((state.lanista.skills.quartermaster || 0) * 5);
    const effectiveMarketRate = Math.round((region.marketMultiplier || 1) * Math.max(0.45, 1 - quartermasterDiscount / 100 - policyEffects.marketDiscount) * 100);
    const selectedFighter = fighterById(state.shopFighterId) || fighters[0] || null;
    const fighterOptions = fighters.length
      ? fighters.map((fighter) => `<option value="${esc(fighter.id)}" ${selectedFighter && selectedFighter.id === fighter.id ? 'selected' : ''}>${esc(fighter.name)} · ${esc(getClass(fighter.classId).name)}</option>`).join('')
      : '<option value="">No living fighters</option>';
    const offer = (id, vendor, symbol, note, actionLabel) => {
      const item = MARKET_ITEMS[id];
      const cost = currentMarketPrice(item.cost);
      return `<article class="market-offer"><div class="vendor-stamp">${symbol}</div><div class="section-kicker">${vendor}</div><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p><div class="market-stock">${note}</div><button class="button-primary" data-action="buy-market-item" data-item="${id}" ${state.denarii < cost ? 'disabled' : ''}>${actionLabel} · ${cost} ◈</button></article>`;
    };
    const equipmentOffers = stock.offers.map((offer) => {
      const item = getEquipment(offer.id);
      if (!item) return '';
      const compatible = selectedFighter && canEquip(selectedFighter, item.id);
      const equipped = compatible && selectedFighter.gear[item.slot] === item.id;
      const cost = currentMarketPrice(offer.cost, region.id);
      const modifiers = Object.entries(item.modifiers).map(([stat, value]) => `${value > 0 ? '+' : ''}${value} ${stat === 'damage' ? 'DMG' : stat === 'intelligence' ? 'IQ' : stat.toUpperCase()}`).join(' · ');
      const previewGear = selectedFighter ? { ...selectedFighter.gear, [item.slot]: item.id } : null;
      const previewArt = compatible && previewGear ? fighterSprite('player', selectedFighter.classId, false, previewGear, `${selectedFighter.id}-${item.id}-market`, selectedFighter.birthright) : '';
      return `<article class="equipment-offer ${compatible ? '' : 'incompatible'}"><div class="equipment-preview">${previewArt}</div><div class="equipment-offer-copy"><div class="equipment-tag">${esc(item.slot.toUpperCase())} · ${esc(item.rarity.toUpperCase())}</div><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p><small>${esc(modifiers)}</small><button class="button-primary" data-action="buy-equipment" data-item="${item.id}" ${!compatible || equipped || offer.quantity < 1 || state.denarii < cost ? 'disabled' : ''}>${equipped ? 'EQUIPPED' : !compatible ? 'WRONG SCHOOL' : offer.quantity < 1 ? 'SOLD' : `BUY & EQUIP · ${cost} ◈`}</button></div></article>`;
    }).join('');
    const rareOffer = state.rareRecruitOffer;
    const rareRecruitPanel = rareOffer ? `<section class="vendor-panel rare-recruit-vendor"><div class="vendor-sign"><span>✦ · AN IMPOSSIBLE ENCOUNTER · DAY ${roman(rareOffer.discoveredDay)}</span><strong>${esc(rareOffer.epithet)}</strong><small>${esc(rareOffer.origin)}</small></div><div class="section-kicker">UNUSUAL CAPTIVE · ${esc(getClass(rareOffer.classId).name.toUpperCase())}</div><h3>${esc(rareOffer.name)}</h3><p>${esc(rareOffer.description)}</p><p class="contract-note">${esc(getClass(rareOffer.classId).style)}. This recruit belongs to a deliberate fantasy/anachronism layer, not the historical roster.</p><button class="button-primary market-use" data-action="recruit-wanderer" ${state.denarii < rareOffer.cost ? 'disabled' : ''}>RECRUIT · ${rareOffer.cost} ◈</button><button class="button-secondary market-use" data-action="decline-wanderer">LET THE CARAVAN PASS</button></section>` : '';
    const cityCalendar = window.LudusWorld.campaignDate(state.day);
    const citySeason = window.LudusWorld.SEASONS[cityCalendar.seasonIndex];
    const cityWeather = arenaWeather(region.id);
    const cityLines = { spring: 'Flower sellers crowd the steps and the first ships of the sailing season unload.', summer: 'Awnings shade the stalls; water-sellers shout over the noon heat.', autumn: 'New wine and harvest grain fill the stalls before the roads turn to mud.', winter: 'Braziers glow under the colonnades and the traders bargain hard for warmth.' };
    return `${heading('THE MACELLUM', `Markets of ${esc(region.name)}`, 'Barter for food, medicine, instruction, and the steel that keeps a champion alive.', 'FIVE INDEPENDENT VENDORS')}
      <section class="city-season-banner season-${citySeason.id} weather-${cityWeather.id}"><div class="city-skyline" aria-hidden="true"><span class="city-roofs"></span><span class="city-awnings"></span>${weatherLayer(cityWeather)}</div><div class="city-season-copy"><span class="section-kicker">${esc(region.name.toUpperCase())} · ${citySeason.latin}</span><strong>${cityWeather.icon} ${esc(cityWeather.label)}</strong><p>${esc(cityLines[citySeason.id])}</p></div></section>
      <div class="market-city-note panel"><span class="market-seal">✦</span><span><strong>${esc(region.epithet)} · local prices</strong><small>City index ${Math.round((region.marketMultiplier || 1) * 100)}% · Quartermaster discount ${quartermasterDiscount}% · stock is fixed until dawn, then rotates.</small></span><b>${effectiveMarketRate}%<small>effective rate</small></b></div>
      <div class="market-grid">
        <section class="vendor-panel macellum"><div class="vendor-sign"><span>01 · GRAIN MERCHANT</span><strong>The Macellum</strong><small>Feed the household before the purse runs dry.</small></div>${offer('grain', 'PROVISIONS', '✣', `${state.food} portions in the granary · +${MARKET_ITEMS.grain.stock} portions`, 'BUY GRAIN')}</section>
        <section class="vendor-panel medicus-vendor"><div class="vendor-sign"><span>02 · MEDICUS</span><strong>Salves &amp; linen</strong><small>Patch the living; the arena leaves its mark.</small></div>${offer('salve', 'TREATMENT', '✚', `${state.inventory.salves} salve${state.inventory.salves === 1 ? '' : 's'} in stores`, 'BUY SALVE')}<select id="shop-fighter" class="market-select" aria-label="Choose a fighter for treatment">${fighterOptions}</select><button class="button-secondary market-use" data-action="use-salve" data-id="${selectedFighter ? esc(selectedFighter.id) : ''}" ${!selectedFighter || !state.inventory.salves || (selectedFighter.hp >= selectedFighter.maxHp && selectedFighter.injured <= 0) ? 'disabled' : ''}>TREAT SELECTED FIGHTER</button></section>
        <section class="vendor-panel scribe-vendor"><div class="vendor-sign"><span>03 · DOCTORE</span><strong>Wax &amp; wisdom</strong><small>Study the old drills; carry knowledge into every bout.</small></div>${offer('manual', 'TRAINING', '⌘', `${state.inventory.manuals} tablet${state.inventory.manuals === 1 ? '' : 's'} in stores · +30 XP`, 'BUY TABLETS')}<select id="manual-fighter" class="market-select" aria-label="Choose a fighter for study">${fighterOptions}</select><button class="button-secondary market-use" data-action="study-manual" data-id="${selectedFighter ? esc(selectedFighter.id) : ''}" ${!selectedFighter || !state.inventory.manuals ? 'disabled' : ''}>STUDY WITH SELECTED FIGHTER</button></section>
        <section class="vendor-panel contract-vendor"><div class="vendor-sign"><span>04 · CONTRACT BROKER</span><strong>New blood</strong><small>Choose the discipline before signing the contract.</small></div><select id="market-recruit-class" class="market-select" aria-label="Choose a contract school" data-recruit-class>${Object.values(CLASSES).filter((combatClass) => !combatClass.anachronistic && !combatClass.special).map((combatClass) => `<option value="${combatClass.id}" ${combatClass.id === state.marketRecruitClass ? 'selected' : ''}>${esc(combatClass.name)}</option>`).join('')}</select><button class="button-primary market-use" data-action="recruit" ${state.denarii < 35 ? 'disabled' : ''}>SIGN CONTRACT · 35 ◈</button></section>
        ${rareRecruitPanel}<section class="vendor-panel armorer-vendor"><div class="vendor-sign"><span>05 · FABER · DAY ${roman(stock.day)}</span><strong>The Smithy</strong><small>Rotating, class-specific weapons and armor. Unsold stock changes at dawn.</small></div><select id="smith-fighter" class="market-select" aria-label="Choose a fighter for equipment">${fighterOptions}</select><div class="equipment-market-grid">${selectedFighter ? equipmentOffers : '<p class="market-empty">Recruit a living fighter before buying equipment.</p>'}</div></section>
      </div>
      <section class="contract-exchange panel"><div><div class="section-kicker">HOUSE CONTRACTS</div><h2>Fresh blood, a new school.</h2><p>Each contract costs 35 denarii; class skills belong to the fighter who earns them.</p></div><div class="contract-controls"><button class="button-secondary" data-action="go-roster">VIEW ACTIVE ROSTER →</button></div></section>`;
  }

  function renderRivals() {
    const rivalState = state.rivalHouses || window.LudusCore.createRivalHouses({ playerRenown: state.renown });
    const houses = rivalState.houses || [];
    const accessible = houses.filter((house) => state.renown >= house.requiredRenown);
    const cards = houses.map((house) => {
      const region = getRegion(house.homeRegion);
      const locked = state.renown < house.requiredRenown;
      const relationship = Number(house.relationship) || 0;
      const rivalry = Number(house.rivalry) || 0;
      const relationLabel = relationship >= 35 ? 'FRIENDLY' : relationship <= -30 ? 'HOSTILE' : 'WARY';
      const roster = house.roster.map((fighter) => '<div class="rival-fighter-row"><span class="rival-fighter-level">LV ' + fighter.level + '</span><span><strong>' + esc(fighter.name) + '</strong><small>' + esc(getClass(fighter.classId).name) + ' · ' + fighter.wins + '–' + fighter.losses + '</small></span><b>' + fighter.hp + '/' + fighter.maxHp + ' HP</b></div>').join('');
      const metrics = '<div class="rival-metrics"><span><small>TREASURY</small><b>' + house.denarii + ' ◈</b></span><span><small>HOUSE RENOWN</small><b>' + house.renown + '</b></span><span><small>MORALE</small><b>' + house.morale + '%</b></span><span><small>RECORD</small><b>' + house.wins + '–' + house.losses + '</b></span><span><small>RELATION</small><b>' + relationLabel + ' · ' + (relationship > 0 ? '+' : '') + relationship + '</b></span><span><small>RIVALRY</small><b>' + rivalry + '/100</b></span></div>';
      const actions = '<div class="rival-actions"><button class="button-secondary" data-action="rival-greeting" data-rival="' + house.id + '" ' + (state.denarii < 8 ? 'disabled' : '') + '>SEND AN ENVOY · 8 ◈</button><button class="button-secondary" data-action="rival-provoke" data-rival="' + house.id + '">PROVOKE THE HOUSE</button></div>';
      const lockedNote = '<div class="rival-locked-note">Your house needs ' + house.requiredRenown + ' renown to enter this regional circuit. Current renown: ' + state.renown + '.</div>';
      return '<article class="panel rival-house-card ' + (locked ? 'locked' : '') + '"><div class="rival-house-banner"><div><div class="section-kicker">' + (locked ? 'DISTANT HOUSE · NOT YET REACHED' : esc(region.name.toUpperCase()) + ' · RIVAL LUDUS') + '</div><h2>' + esc(house.name) + '</h2><p>' + esc(house.epithet) + '</p></div><span class="rival-crest">' + esc(house.motto.slice(0,1)) + '</span></div><div class="rival-owner-line"><strong>' + esc(house.owner) + '</strong><span>' + esc(house.temperament) + '</span></div><p class="rival-ambition">' + esc(house.ambition) + '</p>' + (locked ? lockedNote : metrics + '<div class="rival-roster"><div class="section-kicker">THEIR GLADIATORS · ' + house.roster.length + ' UNDER CONTRACT</div>' + roster + '</div><div class="rival-last-move"><small>LAST WEEK</small><p>' + esc(house.lastAction) + '</p></div>' + actions) + '</article>';
    }).join('');
    const chronicle = rivalState.history.slice(0, 12).map((entry) => {
      const house = houses.find((candidate) => candidate.id === entry.houseId);
      return '<div class="rival-chronicle-row"><span>' + esc(entry.weekKey) + '</span><div><strong>' + esc(house ? house.name : 'A rival house') + '</strong><small>' + esc(entry.text) + '</small></div></div>';
    }).join('');
    return heading('THE RIVAL CIRCUIT', 'Other houses are rising', 'Lanistae recruit, train, win, spend, stumble and remember what happens between your own arena visits.', accessible.length + ' OF ' + houses.length + ' HOUSES WITHIN YOUR REACH') +
      '<div class="rival-intro panel"><div><div class="section-kicker">A WORLD THAT DOES NOT WAIT</div><h2>Five gladiators. One house. A hundred ambitions.</h2><p>Each weekly turn advances every rival ludus. Their fighters improve, their treasuries change, their records grow and their owners remember whether your house treated them with respect or contempt.</p></div></div>' +
      '<div class="rival-house-grid">' + cards + '</div>' +
      '<section class="panel rival-chronicle"><div class="panel-head"><div><div class="section-kicker">CAMPAIGN MEMORY</div><h2>Rival-house chronicle</h2></div><small>LAST 24 EVENTS</small></div>' + (chronicle || '<p class="arena-empty-note">The rival houses are preparing for the opening week.</p>') + '</section>';
  }

  function renderOptions() {
    return `${heading('PREFERENCES', 'Options', 'Tune presentation, combat readability, and the level of visual intensity.', 'SAVED ON THIS DEVICE')}
      <section class="panel options-panel"><div class="panel-head"><h2>Look &amp; readability</h2><small>PERSONAL PRESENTATION</small></div>
        <label class="setting-row"><span><strong>House colors</strong><small>Choose the palette used by panels, highlights, and city details.</small></span><select id="setting-theme"><option value="imperial" ${state.settings.theme === 'imperial' ? 'selected' : ''}>Imperial wine</option><option value="ember" ${state.settings.theme === 'ember' ? 'selected' : ''}>Cinder and bronze</option><option value="marble" ${state.settings.theme === 'marble' ? 'selected' : ''}>Marble and olive</option></select></label>
        <label class="setting-row"><span><strong>Compact ledgers</strong><small>Fit more roster, training, and market information on screen.</small></span><input id="setting-compact-ui" type="checkbox" ${state.settings.compactUi ? 'checked' : ''}></label>
      </section>
      <section class="panel options-panel"><div class="panel-head"><h2>Presentation</h2><small>ACCESSIBILITY</small></div>
        <label class="setting-row"><span><strong>Reduce motion</strong><small>Use near-instant combat transitions and disable idle movement.</small></span><input id="setting-reduced-motion" type="checkbox" ${state.settings.reducedMotion ? 'checked' : ''}></label>
        <label class="setting-row"><span><strong>Combat animation speed</strong><small>Fast shortens each exchange; reduced motion overrides both speeds.</small></span><select id="setting-animation-speed"><option value="normal" ${state.settings.animationSpeed === 'normal' ? 'selected' : ''}>Cinematic</option><option value="fast" ${state.settings.animationSpeed === 'fast' ? 'selected' : ''}>Fast</option></select></label>
        <label class="setting-row"><span><strong>Blood effects</strong><small>Choose full arena splashes, reduced lasting marks, or no visible blood.</small></span><select id="setting-blood-effects"><option value="full" ${state.settings.bloodEffects === 'full' ? 'selected' : ''}>Full</option><option value="reduced" ${state.settings.bloodEffects === 'reduced' ? 'selected' : ''}>Reduced</option><option value="off" ${state.settings.bloodEffects === 'off' ? 'selected' : ''}>Off</option></select></label>
        <label class="setting-row"><span><strong>Floating damage numbers</strong><small>Keep hit values visible during exchanges or rely on health bars and the combat log.</small></span><input id="setting-damage-numbers" type="checkbox" ${state.settings.damageNumbers ? 'checked' : ''}></label>
      </section>
      <section class="panel options-panel audio-options"><div class="panel-head"><h2>Adaptive soundscape</h2><small>ORIGINAL PROCEDURAL SCORE</small></div>
        <label class="setting-row" id="audio-enabled-row"><span><strong>Enable original music</strong><small>Seasonal ambient layers in the ludus; heavier, reactive layers in the arena. Playback begins only after you enable it.</small></span><input id="setting-audio-enabled" type="checkbox" ${state.settings.audioEnabled ? 'checked' : ''}></label>
        <label class="setting-row audio-volume-row"><span><strong>Music volume</strong><small>Master level for the generated soundtrack.</small></span><span class="audio-volume-control"><input id="setting-audio-volume" type="range" min="0" max="100" step="1" value="${state.settings.audioVolume}" ${state.settings.audioEnabled ? '' : 'disabled'}><output id="setting-audio-volume-value" for="setting-audio-volume">${state.settings.audioVolume}%</output></span></label>
        <div class="audio-status" id="audio-status" role="status" aria-live="polite">${state.settings.audioEnabled ? 'SCORE ENABLED · WAITING FOR PLAYBACK' : 'SCORE MUTED · ENABLE TO HEAR'}</div>
        <p class="audio-provenance">The score is synthesized locally from original tones and rhythms. It uses no streamed tracks, third-party recordings, or external audio services. A saved enabled preference resumes after your first interaction when reopening the game.</p>
      </section>
      <section class="panel options-panel"><div class="panel-head"><h2>Save safety</h2><small>LOCAL DATA</small></div>
        <label class="setting-row"><span><strong>Confirm before abandoning the ludus</strong><small>Ask before erasing this browser’s local save.</small></span><input id="setting-confirm-reset" type="checkbox" ${state.settings.confirmReset ? 'checked' : ''}></label>
        <div class="contract-note">Progress is stored locally in this app profile. Clearing site/app data removes the save; there is no cloud sync.</div>
      </section>`;
  }

  function renderArenaCrowd(fighter = null, run = state.run) {
    const activeFighter = fighter || (run && !run.teamBattle ? fighterById(run.fighterId) : null);
    const mode = getMode((run && run.modeId) || state.selectedMode);
    const region = getRegion((run && run.regionId) || state.selectedRegion);
    const teamImpacts = run && Array.isArray(run.lastDamage) ? run.lastDamage : [];
    const combatMoments = run && Array.isArray(run.combatEvents) ? run.combatEvents : [];
    const cleanEvasion = Boolean(run && (
      (run.animation && run.animation.includes('evaded'))
      || teamImpacts.some((hit) => hit && hit.evaded)
      || combatMoments.some((event) => event && event.type === 'evade')
    ));
    const cleanParry = combatMoments.some((event) => event && event.type === 'parry');
    const decisiveImpact = Boolean(run && (
      (run.damage && run.damage.critical)
      || teamImpacts.some((hit) => hit && (hit.critical || Number(hit.amount) >= 8))
      || combatMoments.some((event) => event && event.critical)
    ));
    const crowdImpact = teamImpacts.some((hit) => hit && Number(hit.amount) > 0)
      || combatMoments.some((event) => event && ['hit', 'technique-hit', 'feint-hit', 'ranged-hit', 'stagger', 'fall'].includes(event.type));
    let mood = 'expectant';
    if (run) {
      if (run.phase === 'between') mood = 'roaring';
      else if (run.phase === 'death' || run.animation === 'player-fall') mood = 'stunned';
      else if (cleanParry) mood = 'roaring';
      else if (cleanEvasion) mood = 'cheering';
      else if (decisiveImpact) mood = 'roaring';
      else if (run.animation && run.animation.includes('enemy-strike')) mood = 'anxious';
      else if (run.animation === 'player-strike' || run.animation === 'player-technique' || crowdImpact) mood = 'cheering';
      else if (run.phase === 'combat') mood = 'tense';
    } else if (state.lastResult) {
      mood = state.lastResult.won ? 'roaring' : 'disappointed';
    }
    const charismaFervor = Math.round(crowdFavor(activeFighter) * 10);
    const boutScale = Math.min(2, Math.floor(Math.max(0, (mode.enemies || []).length - 1) / 2));
    const regionalScale = Math.round(Math.max(0, (region.reward || 1) - 1) * 1.5);
    const fervor = Math.min(3, charismaFervor + boutScale + regionalScale);
    const rows = [
      { name: 'upper', count: 25 },
      { name: 'middle', count: 31 },
      { name: 'lower', count: 37 }
    ];
    return `<div class="arena-crowd crowd-${mood} crowd-fervor-${fervor}" style="--crowd-fervor:${fervor}" aria-hidden="true">
      <div class="arena-velarium"></div>
      <div class="arena-arches"></div>
      <div class="arena-crowd-seats">${rows.map((row, rowIndex) => `<div class="crowd-row crowd-row-${row.name}">${Array.from({ length: row.count }, (_, index) => {
        const pose = (index * 7 + rowIndex * 3) % 5;
        const cloth = (index * 11 + rowIndex * 5) % 8;
        return `<i class="spectator pose-${pose} cloth-${cloth}" style="--spectator-delay:${(index % 9) * -0.17}s"></i>`;
      }).join('')}</div>`).join('')}</div>
      <div class="arena-crowd-rail"></div>
      <div class="arena-banner banner-left"></div><div class="arena-banner banner-right"></div>
    </div>`;
  }

  function renderArena() {
    if (state.run) return renderCombat();
    refreshArenaOpportunities();
    const living = availableFighters();
    const combatants = living.filter((fighter) => fighter.id !== state.doctore.fighterId);
    const ready = combatants.filter((fighter) => fighter.injured <= 0 && fighter.hp > 0 && !fighter.freed && !fighter.executed);
    const offers = state.arenaOpportunities || [];
    const selectedOffer = selectedArenaOpportunity();
    const format = selectedOffer ? getCombatFormat(selectedOffer.formatId) : getCombatFormat('duel');
    const mode = selectedOffer ? getMode(selectedOffer.modeId) : getMode('trial');
    const region = selectedOffer ? getRegion(selectedOffer.regionId) : getRegion('rome');
    const teamReady = ready.filter((fighter) => fighter.id !== state.doctore.fighterId);
    const titanStatus = updateTitanCrucibleAvailability();
    const titanSelected = (state.selectedTitanTeamIds || []).filter((id) => teamReady.some((fighter) => fighter.id === id));
    const titanCruciblePanel = titanStatus === 'defeated'
      ? '<section class="titan-crucible-panel titan-crucible-complete"><div class="titan-crucible-crest">✦</div><div class="section-kicker">THE GRAND CRUCIBLE · CONQUERED DAY ' + roman(state.titanCrucible.completedDay || state.day) + '</div><h2>The Titan has fallen</h2><p>Your house endured the all-house melee and personally delivered the final blow. The Titan birthright may now appear in future contracts at an even rarer rate.</p><div class="titan-crucible-reward">TITAN-SLAYER · 3,500 DENARII · 650 RENOWN · +20 MORALE</div></section>'
      : titanStatus === 'available'
        ? '<section class="titan-crucible-panel"><div class="titan-crucible-crest">♜</div><div class="titan-crucible-copy"><div class="section-kicker">ONE-TIME LEGENDARY EVENT · ALL FIVE FACTIONS</div><h2>The Grand Crucible</h2><p>Three of your champions enter a free-for-all against two gladiators from each of the four rival houses. A colossal Titan waits alone in the centre. Every house acts independently; alliances are temporary, and the final blow on the Titan must be yours.</p><div class="titan-crucible-reward">ENTRY 450 ◈ · REWARD 3,500 ◈ · 650 RENOWN · TITAN BIRTHRIGHT UNLOCK</div></div><div class="titan-lineup"><div class="section-kicker">CHOOSE THREE CHAMPIONS</div><div class="titan-lineup-grid">' + teamReady.map((fighter) => '<button class="titan-lineup-choice ' + (titanSelected.includes(fighter.id) ? 'selected' : '') + '" data-action="toggle-titan-fighter" data-id="' + esc(fighter.id) + '" aria-pressed="' + titanSelected.includes(fighter.id) + '" ' + (titanSelected.length >= 3 && !titanSelected.includes(fighter.id) ? 'disabled' : '') + '><strong>' + esc(fighter.name) + '</strong><small>' + esc(getClass(fighter.classId).name) + ' · ' + fighter.hp + '/' + fighter.maxHp + ' HP' + (fighter.birthright ? ' · ' + esc(getBirthright(fighter.birthright)?.name || fighter.birthright) : '') + '</small></button>').join('') + '</div><small class="team-selection-count">' + titanSelected.length + ' / 3 SELECTED</small><button class="button-primary" data-action="start-titan-crucible" ' + (titanSelected.length === 3 && teamReady.length >= 3 && state.denarii >= 450 ? '' : 'disabled') + '>ENTER THE GRAND CRUCIBLE · 450 ◈</button></div></section>'
        : '<section class="titan-crucible-panel titan-crucible-locked"><div class="titan-crucible-crest">♜</div><div class="section-kicker">A LEGEND STILL SEALED</div><h2>The Grand Crucible</h2><p>The four rival houses have not yet agreed to risk their entire fighting strength in one arena. Earn 600 renown and bring every house within reach to receive the bronze invitation.</p><div class="titan-crucible-reward">REQUIRES 600 RENOWN · ALL FOUR RIVAL HOUSES UNLOCKED</div><small>ATTEMPTS SO FAR · ' + (state.titanCrucible.attempts || 0) + '</small></section>';
    const selectedTeam = state.selectedTeamIds.filter((id) => teamReady.some((fighter) => fighter.id === id));
    const arenaStyle = region.palette ? 'style="--arena-sky:' + region.palette.sky + ';--arena-sand:' + region.palette.sand + '"' : '';
    const sparringFighter = ready[0] || combatants[0] || living[0] || defaultState().fighters[0];
    const sparringEnemy = createEnemy(mode.id, 0, region.id);
    const cards = offers.map((offer) => {
      const offerFormat = getCombatFormat(offer.formatId);
      const offerMode = getMode(offer.modeId);
      const offerRegion = getRegion(offer.regionId);
      const selected = selectedOffer && selectedOffer.id === offer.id;
      const completed = offer.status === 'completed';
      const accepted = offer.status === 'accepted';
      const label = offer.kind === 'pits' ? 'THE PITS' : offer.kind === 'featured' ? 'FEATURED GAMES' : 'PUBLIC ARENA';
      const status = completed ? '<span class="opportunity-status">COMPLETED</span>' : accepted ? '<span class="opportunity-status">UNDERWAY</span>' : '';
      return '<button class="opportunity-card ' + (selected ? 'selected' : '') + (completed ? ' completed' : '') + '" data-action="select-arena-opportunity" data-opportunity-id="' + esc(offer.id) + '" ' + (offer.status !== 'open' ? 'disabled' : '') + '>' +
        '<span class="opportunity-kicker">' + label + status + '</span>' +
        '<strong>' + esc(offer.title) + '</strong>' +
        '<small>' + esc(offer.host) + '</small>' +
        '<p>' + esc(offer.description) + '</p>' +
        '<span class="opportunity-meta">' + offerFormat.playerCount + ' vs ' + offerFormat.enemyCount + ' · ' + offerMode.enemies.length + ' bout' + (offerMode.enemies.length === 1 ? '' : 's') + ' · ' + esc(offerRegion.name) + '</span>' +
        '<span class="opportunity-footer"><span>ENTRY ' + offer.entryFee + ' ◈</span><b>PURSE ×' + offer.rewardMultiplier.toFixed(2) + '</b></span>' +
        '</button>';
    }).join('');
    const teamPicker = selectedOffer && format.playerCount > 1
      ? '<section class="team-lineup compact-team-lineup"><div class="section-kicker">YOUR LINEUP · CHOOSE ' + format.playerCount + '</div>' +
        '<div class="team-roster-picker">' + teamReady.map((fighter) =>
          '<button class="team-roster-choice ' + (selectedTeam.includes(fighter.id) ? 'selected' : '') + '" data-action="toggle-team-fighter" data-id="' + esc(fighter.id) + '" aria-pressed="' + selectedTeam.includes(fighter.id) + '" ' +
          (selectedTeam.length >= format.playerCount && !selectedTeam.includes(fighter.id) ? 'disabled' : '') + '><strong>' + esc(fighter.name) + '</strong><small>' + esc(getClass(fighter.classId).name) + ' · ' + fighter.hp + '/' + fighter.maxHp + ' HP</small></button>'
        ).join('') + '</div><small class="team-selection-count">' + selectedTeam.length + ' / ' + format.playerCount + ' SELECTED</small></section>'
      : '';
    const fighterPrompt = !selectedOffer
      ? 'Choose one of this week’s invitations to prepare your gladiators.'
      : !ready.length
        ? 'No healthy gladiator is ready. Your invitations remain open until the week closes.'
        : format.playerCount > ready.length
          ? 'This engagement requires ' + format.playerCount + ' healthy gladiators. Your current roster has ' + ready.length + ' ready.'
          : mode.name + ': ' + mode.summary;
    const selectedRivalHouse = selectedOffer && selectedOffer.rivalHouseId ? rivalHouseById(selectedOffer.rivalHouseId) : null;
    const selectedStages = selectedOffer ? mode.enemies.map((enemy, index) => {
      const regionalEnemy = createEnemy(mode.id, index, region.id);
      const rivalOpponents = selectedRivalHouse ? Array.from({ length: format.enemyCount }, (_, enemyIndex) => createRivalArenaOpponent(selectedRivalHouse, index * format.enemyCount + enemyIndex, region.id, index)) : [];
      const opponentName = selectedRivalHouse ? rivalOpponents.map((opponent) => opponent && opponent.name).filter(Boolean).join(', ') : regionalEnemy.name;
      const opponentStyle = selectedRivalHouse ? selectedRivalHouse.name + ' · ' + rivalOpponents.map((opponent) => opponent && getClass(opponent.classId).name).filter(Boolean).join(', ') : regionalEnemy.style;
      return '<div class="stage-row"><span class="stage-number">' + (index + 1) + '</span><span><strong>' + esc(opponentName) + '</strong><small>' + esc(opponentStyle) + (format.enemyCount > 1 ? ' · ' + format.enemyCount + ' fighters in this bout' : '') + '</small></span></div>';
    }).join('') : '<p class="arena-empty-note">Select an invitation to see its opponents, location and reward.</p>';
    const canStart = Boolean(selectedOffer && selectedOffer.status === 'open' && ready.length >= format.playerCount &&
      (format.playerCount === 1 || selectedTeam.length === format.playerCount) && state.denarii >= selectedOffer.entryFee);
    const result = state.lastResult ? '<div class="result-banner ' + (state.lastResult.won ? '' : 'loss') + '">' + esc(state.lastResult.message) + '</div>' : '';
    const calendar = window.LudusWorld.campaignDate(state.day);
    const openCount = offers.filter((offer) => offer.status === 'open').length;
    const venueWeather = arenaWeather(region.id);
    const forecastRows = window.LudusWorld.forecast(state.day + 7, 3).map((entry) => '<li><span>WEEK ' + entry.weekOfYear + '</span><b>' + entry.weather.icon + ' ' + esc(entry.weather.label) + '</b></li>').join('');
    return heading('THE AMPHITHEATRE', 'Weekly fight docket', region.epithet + ' · ' + region.description, 'WEEK ' + calendar.weekOfYear + ' · YEAR ' + calendar.year) +
      result +
      '<div class="arena-layout"><section class="panel arena-main">' +
        '<div class="arena-scene sparring-scene arena-' + region.id + ' weather-' + venueWeather.id + '" ' + arenaStyle + '>' +
          renderArenaCrowd(sparringFighter, null) + weatherLayer(venueWeather) +
          '<div class="arena-torch torch-left" aria-hidden="true"></div><div class="arena-torch torch-right" aria-hidden="true"></div>' +
          '<div class="sparring-caption">LIVE SPARRING · ' + esc(getClass(sparringFighter.classId).name) + ' VS ' + esc(sparringEnemy.name) + '</div>' +
          '<div class="combatant sparring-player"><div class="combat-icon">' + fighterSprite('player', sparringFighter.classId, sparringFighter.injured > 0, sparringFighter.gear, sparringFighter.id, sparringFighter.birthright) + '</div><strong>Your champion</strong><small>' + esc(getClass(sparringFighter.classId).name) + ' · ' + esc(getClass(sparringFighter.classId).technique) + '</small></div>' +
          '<span class="versus">VS</span><div class="combatant enemy sparring-enemy"><div class="combat-icon">' + fighterSprite('enemy', sparringEnemy.classId || 'secutor', false, {}, sparringEnemy.id || sparringEnemy.name) + '</div><strong>' + esc(sparringEnemy.name) + '</strong><small>' + esc(sparringEnemy.style) + '</small></div>' +
          '<div class="sparring-impact" aria-hidden="true">✦</div></div>' +
        '<div class="opportunity-board-head"><div><div class="section-kicker">THIS WEEK · THE CITY IS OFFERING</div><h2>' + openCount + ' of ' + offers.length + ' opportunities remaining</h2></div><span class="opportunity-week">WEEK ' + calendar.weekOfYear + '</span></div>' +
        '<div class="opportunity-grid">' + cards + '</div>' +
        titanCruciblePanel +
        (selectedOffer ? '<section class="selected-engagement"><div class="section-kicker">SELECTED ENGAGEMENT</div><h3>' + esc(selectedOffer.title) + '</h3><p>' + esc(selectedOffer.description) + '</p><div class="engagement-facts"><span>' + format.playerCount + ' GLADIATOR' + (format.playerCount === 1 ? '' : 'S') + ' · ' + format.enemyCount + ' OPPONENT' + (format.enemyCount === 1 ? '' : 'S') + '</span><span>' + esc(region.name) + '</span><span>' + mode.enemies.length + ' BOUT' + (mode.enemies.length === 1 ? '' : 'S') + '</span></div></section>' : '') +
        teamPicker +
        '<div class="fight-log">' + esc(fighterPrompt) + '</div>' +
        '<div class="fight-actions"><select class="select-fighter" id="arena-fighter" aria-label="Choose your arena champion" ' + (!selectedOffer || format.playerCount !== 1 || ready.length === 0 ? 'disabled' : '') + '>' +
          (ready.length ? ready.map((fighter) => '<option value="' + esc(fighter.id) + '">' + esc(fighter.name) + ' · ' + fighter.hp + '/' + fighter.maxHp + ' HP</option>').join('') : '<option value="">No fighter ready</option>') +
        '</select><button class="button-primary" data-action="start-run" ' + (canStart ? '' : 'disabled') + '>ACCEPT ENGAGEMENT' + (selectedOffer ? ' · ' + selectedOffer.entryFee + ' ◈' : '') + '</button></div>' +
      '</section><aside class="panel arena-side">' +
        (selectedOffer ? weatherBriefing(venueWeather, region.name) : '') +
        '<div class="section-kicker">THE WEEKLY PROGRAMME</div><h2>' + (selectedOffer ? esc(selectedOffer.title) : 'Choose your next fight') + '</h2>' +
        '<div class="stage-list">' + selectedStages + '</div>' +
        '<div class="weather-forecast"><span class="section-kicker">AUGURS’ FORECAST · ROMA</span><ul>' + forecastRows + '</ul></div>' +
        (selectedOffer ? '<div class="arena-reward"><strong>ENTRY · ' + selectedOffer.entryFee + ' DENARII</strong><br>Potential rewards are adjusted by the event purse and prestige. Injuries and deaths remain permanent campaign consequences.</div>' : '') +
        '<div class="organize-games-note"><span class="section-kicker">A FUTURE PRIVILEGE</span><strong>Organize our own games</strong><p>As the ludus gains standing and civic influence, you will be able to sponsor spectacles, set the programme, invite rival houses and shape the prizes.</p><small>NOT YET AVAILABLE</small></div>' +
      '</aside></div>';
  }

  function renderCombat() {
    const run = state.run;
    if (run && run.teamBattle) return renderTeamCombat();
    const fighter = fighterById(run.fighterId);
    if (!fighter || (fighter.fallen && run.phase !== 'death')) {
      state.run = null;
      return renderArena();
    }
    const enemy = run.enemy;
    const duelPairKey = [String(fighter.id), String(enemy.id || enemy.name)].sort().join('::');
    const duelEngagement = run.combatTempo && run.combatTempo.engagements && run.combatTempo.engagements[duelPairKey];
    const duelDistanceValue = duelEngagement ? Number(duelEngagement.distance) : (Number(enemy.rangeBand) || 2);
    const duelDistance = Math.max(1, Math.min(4, Number.isFinite(duelDistanceValue) ? duelDistanceValue : 2));
    const duelApproach = (4 - duelDistance) * 18;
    const duelRangeLabel = ['CLOSE', 'ENGAGED', 'LONG', 'EXTREME'][Math.max(0, Math.min(3, Math.round(duelDistance) - 1))];
    const cleared = run.wins;
    const mode = getMode(run.modeId);
    const region = getRegion(run.regionId);
    const weather = runWeather(run);
    const combatClass = getClass(fighter.classId);
    const techniqueClass = activeTechniqueSchool(fighter);
    const disabled = run.animating ? 'disabled' : '';
    const manualControlUnlocked = hasManualControl(state.lanista.skills);
    const manualControl = run.control === 'manual';
    const phaseButtons = run.phase === 'death' ? ''
      : run.phase === 'between'
        ? manualControl ? `<button class="button-primary" data-action="next-bout" ${disabled}>${cleared >= mode.enemies.length ? "CLAIM CHAMPION'S PURSE →" : 'NEXT CHALLENGER →'}</button><button class="button-secondary" data-action="end-run" ${disabled}>LEAVE THE SAND</button>` : '<span class="autonomy-note">Your champion chooses when to press the next bout.</span>'
        : manualControl
          ? `<button class="button-primary" data-action="fight" data-move="strike" ${disabled}>PRESS ATTACK</button><button class="button-secondary" data-action="fight" data-move="guard" ${disabled}>HOLD GUARD</button><button class="button-secondary" data-action="fight" data-move="feint" ${disabled}>FEINT</button><button class="button-secondary" data-action="fight" data-move="disarm" ${disabled}>DISARM</button><button class="button-secondary" data-action="fight" data-move="advance" ${disabled}>ADVANCE</button><button class="button-secondary" data-action="fight" data-move="retreat" ${disabled}>RETREAT</button><button class="button-technique" data-action="fight" data-move="technique" ${disabled || run.specialUsed ? 'disabled' : ''}>${run.specialUsed ? 'USED THIS BOUT' : `${esc(techniqueClass.technique)} · ${roman(classMasteryRank(fighter.level))}`}</button>`
          : '<span class="autonomy-note">The gladiator is reading the sand and fighting on instinct.</span>';
    const controlBar = run.phase === 'death' ? '' : `<div class="combat-command-bar"><span>${manualControl ? 'DIRECT COMMAND · ARENA COMMAND' : 'AUTONOMOUS FIGHTING'}</span>${manualControlUnlocked
      ? `<button class="button-secondary" data-action="toggle-control" ${disabled}>${manualControl ? 'LET THE GLADIATOR FIGHT' : 'TAKE COMMAND'}</button>`
      : '<small>Arena Command is a one-point lanista skill.</small>'}</div>`;
    const foeHp = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
    const bloodMarks = run.bloodMarks || { player: 0, enemy: 0 };
    const bloodStains = state.settings.bloodEffects === 'off' ? '' : ['player', 'enemy'].map((target) => Array.from(
      { length: Math.min(5, Math.max(0, Math.floor(Number(bloodMarks[target]) || 0))) },
      (_, index) => `<span class="blood-stain ${target} blood-mark-${index + 1}" aria-hidden="true"></span>`
    ).join('')).join('');
    const bloodSplash = state.settings.bloodEffects === 'full' && (run.bloodBurst === 'player' || run.bloodBurst === 'enemy')
      ? `<span class="blood-splash ${run.bloodBurst}" aria-hidden="true"></span>`
      : '';
    const fightImpact = run.damage
      ? `<span class="fight-impact ${run.damage.target} ${run.damage.critical ? 'critical' : ''}" aria-hidden="true"><i></i><b></b></span>`
      : run.animation && run.animation.includes('evaded')
        ? '<span class="fight-impact player evaded" aria-hidden="true"><i></i><b></b></span>'
        : run.animation === 'guard'
          ? '<span class="fight-impact player block" aria-hidden="true"><i></i><b></b></span>'
          : '';
    const soloAnimation = String(run.animation || '');
    const soloPlayerPose = soloAnimation === 'guard' ? 'guard'
      : soloAnimation.includes('enemy-strike')
        ? (soloAnimation.includes('evaded') ? 'evade' : soloAnimation.includes('guarded') ? 'parry' : 'hit')
        : (soloAnimation.includes('player-strike') || soloAnimation.includes('player-technique') ? 'strike' : 'idle');
    const soloEnemyPose = soloAnimation.includes('enemy-strike') ? 'strike'
      : (soloAnimation.includes('player-strike') || soloAnimation.includes('player-technique')
        || soloAnimation.includes('player-feint') || soloAnimation === 'enemy-stagger' ? 'hit' : 'idle');
    return `${heading('THE AMPHITHEATRE', `${esc(region.name)} · ${esc(mode.name)}`, `BOUT ${Math.min(cleared + 1, mode.enemies.length)} OF ${mode.enemies.length} · LIVE · ${run.clock ? run.clock.toFixed(1) + 's' : '0.0s'} · ${esc(fighter.name)} VS ${esc(enemy.name)}`, `<strong>${cleared} / ${mode.enemies.length}</strong> VICTORIES`)}
      <div class="arena-layout"><section class="panel arena-main"><div class="arena-scene fight-scene arena-${region.id} weather-${weather.id} blood-${state.settings.bloodEffects} school-${fighter.classId} foe-school-${enemy.classId || 'secutor'} ${fighter.disarmedWeapon ? 'player-disarmed' : ''} ${enemy.disarmedWeapon ? 'enemy-disarmed' : ''} ${run.animation || 'idle'}" style="${region.palette ? `--arena-sky:${region.palette.sky};--arena-sand:${region.palette.sand};` : ''}--duel-player-offset:${duelApproach.toFixed(1)}px;--duel-enemy-offset:-${duelApproach.toFixed(1)}px">${renderArenaCrowd(fighter, run)}${weatherLayer(weather)}<div class="arena-fight-atmosphere" aria-hidden="true"><i class="arena-fight-light"></i><i class="arena-fight-track"></i><i class="arena-fight-dust"></i></div><div class="arena-torch torch-left" aria-hidden="true"></div><div class="arena-torch torch-right" aria-hidden="true"></div><span class="arena-sand-dust" aria-hidden="true"></span><div class="combatant"><div class="combat-icon">${fighterSprite('player', fighter.classId, fighter.injured > 0 || fighter.hp < fighter.maxHp, { ...(fighter.gear || {}), disarmedWeapon: fighter.disarmedWeapon }, fighter.id, fighter.birthright, soloPlayerPose)}</div><strong>${esc(fighter.name)}</strong><small>LV ${fighter.level} · ${esc(combatClass.name)}${fighter.birthright ? ' · ' + esc(getBirthright(fighter.birthright)?.name || fighter.birthright).toUpperCase() : ''} · ${fighter.archetype}</small><div class="meter"><i style="width:${fighterHealth(fighter)}%;background:${fighter.hp < fighter.maxHp * .35 ? '#b76551' : '#879b6e'}"></i></div><small>${fighter.hp} / ${fighter.maxHp} HP${fighter.disarmedWeapon ? ' · DISARMED' : ''}</small><small class="combat-readout">AGI ${fighter.agility} · REF ${fighter.reflexes} · EVA ${Math.round(window.LudusCore.weatherEvasionChance(withWeather(fighter, run)) * 100)}% · LUCK ${fighter.luck} · CRIT ${Math.round(criticalChance(fighter) * 100)}% · IQ ${fighter.intelligence}</small><div class="combat-tempo solo-tempo"><div class="tempo-meter"><i style="width:${Math.round(((run.combatTempo && run.combatTempo[fighter.id] ? run.combatTempo[fighter.id].stamina / Math.max(1,run.combatTempo[fighter.id].maxStamina) : 1))*100)}%"></i></div><small>STAMINA ${Math.round(100 * (run.combatTempo && run.combatTempo[fighter.id] ? run.combatTempo[fighter.id].stamina / Math.max(1, run.combatTempo[fighter.id].maxStamina) : 1))}% · PACE ×${(run.combatTempo && run.combatTempo[fighter.id] && run.combatTempo[fighter.id].pace || 1).toFixed(2)} · BAL ${Math.round(run.combatTempo && run.combatTempo[fighter.id] ? run.combatTempo[fighter.id].balance : 100)} · ${run.combatTempo && run.combatTempo[fighter.id] && run.combatTempo[fighter.id].guardActive ? 'GUARDING' : run.combatTempo && run.combatTempo[fighter.id] && run.combatTempo[fighter.id].recovery > 0.05 ? 'RECOVERING' : 'READY'}</small></div><small class="combat-readout combat-bond-readout">LOYALTY ${fighter.loyalty ?? 50}% · FEAR ${fighter.fear || 0}%</small></div>
        <span class="versus"><b>VS</b><small>${duelRangeLabel}</small></span><div class="combatant enemy"><div class="combat-icon">${fighterSprite('enemy', enemy.classId || 'secutor', enemy.hp < enemy.maxHp, { ...(enemy.gear || {}), disarmedWeapon: enemy.disarmedWeapon }, enemy.id || enemy.name, enemy.birthright, soloEnemyPose)}</div><strong>${esc(enemy.name)}</strong><small>${esc(enemy.style)}</small><div class="meter"><i style="width:${foeHp}%;background:#ba6652"></i></div><small>${enemy.hp} / ${enemy.maxHp} HP${enemy.disarmedWeapon ? ' · DISARMED' : ''}</small><div class="combat-tempo enemy-tempo"><div class="tempo-meter"><i style="width:${Math.round(100 * (run.combatTempo && run.combatTempo[enemy.id] ? run.combatTempo[enemy.id].stamina / Math.max(1, run.combatTempo[enemy.id].maxStamina) : 1))}%"></i></div><small>STAMINA ${Math.round(100 * (run.combatTempo && run.combatTempo[enemy.id] ? run.combatTempo[enemy.id].stamina / Math.max(1, run.combatTempo[enemy.id].maxStamina) : 1))}% · PACE ×${(run.combatTempo && run.combatTempo[enemy.id] && run.combatTempo[enemy.id].pace || 1).toFixed(2)} · BAL ${Math.round(run.combatTempo && run.combatTempo[enemy.id] ? run.combatTempo[enemy.id].balance : 100)} · ${run.combatTempo && run.combatTempo[enemy.id] && run.combatTempo[enemy.id].guardActive ? 'GUARDING' : run.combatTempo && run.combatTempo[enemy.id] && run.combatTempo[enemy.id].recovery > 0.05 ? 'RECOVERING' : 'READY'}</small></div></div>
        ${bloodStains}${fightImpact}<div class="sparring-impact" aria-hidden="true">✦</div>${bloodSplash}${run.damage && Number(run.damage.value) > 0 && state.settings.damageNumbers ? `<span class="damage-pop ${run.damage.target}">−${run.damage.value}</span>` : ''}</div>
        <div class="fight-log">${esc(run.message)}</div>${controlBar}<div class="fight-actions">${phaseButtons}</div></section>
        <aside class="panel arena-side">${weatherBriefing(weather, region.name, true)}<div class="section-kicker">${esc(region.name.toUpperCase())} · ${esc(mode.name.toUpperCase())}</div><h2>Path to glory</h2><div class="stage-list">${mode.enemies.map((item, index) => {
          const regionalEnemy = createEnemy(mode.id, index, region.id);
          return `<div class="stage-row ${index < cleared ? 'cleared' : index === cleared ? 'current' : ''}"><span class="stage-number">${index < cleared ? '✓' : index + 1}</span><span><strong>${esc(regionalEnemy.name)}</strong><small>${esc(regionalEnemy.style)}</small></span></div>`;
        }).join('')}</div>
          <div class="arena-reward"><strong>${cleared >= mode.enemies.length ? `CHAMPION'S PURSE: ${Math.round(mode.championPurse * region.reward * (1 + (state.lanista.skills.patronage || 0) * 0.05) * (1 + crowdFavor(fighter)))} DENARII` : `REWARD: ${boutReward(mode.id, cleared + 1, region.id, state.lanista.skills, fighter)} DENARII`}</strong><br>${esc(mode.rule)} · ${esc(region.description)}</div></aside></div>`;
  }

  function getAudioContextData() {
    const calendar = window.LudusWorld.campaignDate(state.day);
    const run = state.run;
    const players = !run ? [] : run.teamBattle
      ? run.playerIds.map(fighterById).filter(Boolean)
      : [fighterById(run.fighterId)].filter(Boolean);
    const enemies = !run ? [] : run.teamBattle
      ? (run.enemies || [])
      : [run.enemy].filter(Boolean);
    const injuredRatio = players.length
      ? players.filter((fighter) => Number(fighter.injured || 0) > 0 || Number(fighter.hp) / Math.max(1, Number(fighter.maxHp) || 1) < 0.4).length / players.length
      : 0;
    return {
      view: activeView,
      season: calendar.season,
      run,
      players,
      enemies,
      injuredRatio,
      boss: enemies.some((enemy) => enemy && enemy.boss),
      result: state.lastResult
    };
  }

  function render() {
    renderHeader();
    const renderers = { estate: renderEstate, roster: renderRoster, training: renderTraining, arena: renderArena, rivals: renderRivals, management: renderManagement, market: renderMarket, skills: renderSkills, options: renderOptions, judgment: renderJudgment };
    $('#view-root').innerHTML = renderers[activeView]();
    document.body.classList.toggle('compact-ui', Boolean(state.settings.compactUi));
    document.querySelectorAll('.nav-link').forEach((button) => button.classList.toggle('active', button.dataset.view === activeView));
    audioController.update(getAudioContextData(), state.settings);
    const audioStatus = $('#audio-status');
    if (audioStatus) {
      const audioState = audioController.status();
      if (!state.settings.audioEnabled) audioStatus.textContent = 'SCORE MUTED · ENABLE TO HEAR';
      else if (!audioState.supported) audioStatus.textContent = 'AUDIO UNAVAILABLE · WEB AUDIO IS NOT SUPPORTED';
      else if (audioState.error) audioStatus.textContent = 'AUDIO PAUSED · CHECK YOUR DEVICE SETTINGS';
      else if (!audioState.enabled) audioStatus.textContent = 'SCORE ENABLED · CLICK ANYWHERE TO RESUME';
      else if (audioState.running) audioStatus.textContent = 'SCORE ACTIVE · ADAPTING TO THE CURRENT SCENE';
      else audioStatus.textContent = 'SCORE STARTING · PREPARING THE CURRENT SCENE';
    }
    save();
    scheduleAutoCombat();
  }


  function advanceContinuousRunFrame() {
    const run = state.run;
    if (!run || run.phase !== 'combat' || run.animating || !run.continuousCombat) return;
    const teamBattle = Boolean(run.teamBattle);
    const fighters = teamBattle ? run.playerIds.map(fighterById).filter(Boolean) : [fighterById(run.fighterId)].filter(Boolean);
    const activeFighters = fighters.filter((fighter) => fighter && fighter.hp > 0 && !fighter.fallen);
    if (!activeFighters.length) return finishRun(false, 'Your gladiators have no one left standing.', true);
    const divineEffects = Mythology.getActiveEffects(state.mythology).effects;
    const teacher = activeDoctore();
    const combatFighters = fighters.map((fighter) => withWeather({
      ...fighter,
      discipline: Number(fighter.discipline || 0) + (divineEffects.fighterDiscipline || 0),
      lanistaSkills: state.lanista.skills,
      doctoreSkills: teacher && teacher.id !== fighter.id ? state.doctore.skills : {}
    }, run));
    const enemies = teamBattle ? run.enemies.map((enemy) => withWeather(enemy, run)) : [withWeather(run.enemy, run)];
    const playerOrders = run.control === 'manual'
      ? { ...(run.playerOrders || {}) }
      : {};
    const tempoState = {
      ...(run.combatTempo || {}),
      specialUsed: teamBattle
        ? { ...(run.specialUsed || {}) }
        : { [run.fighterId]: Boolean(run.specialUsed) }
    };
    const result = resolveContinuousCombatFrame(
      combatFighters, enemies, tempoState, playerOrders, 0.2, Math.random,
      { freeForAll: Boolean(run.freeForAll), combatVariant: run.combatVariant || null, chariotState: run.chariotState || null }
    );
    if (!result.ok) return toast('The arena simulation could not advance. Check both fighting lines.');
    run.combatTempo = result.tempo;
    run.clock = result.clock;
    run.combatEvents = (Array.isArray(result.events) ? result.events : []).slice(-14);
    run.lastDamage = result.damage || [];
    run.specialUsed = teamBattle ? result.specialUsed : Boolean(result.specialUsed && result.specialUsed[run.fighterId]);
    run.chariotState = result.chariotState || run.chariotState || null;
    run.titanDefeatedByPlayer = Boolean(run.titanDefeatedByPlayer || result.titanDefeatedByPlayer);
    run.playerOrders = playerOrders;
    if (teamBattle) {
      run.enemies = result.enemies;
    } else {
      run.enemy = result.enemies[0];
      run.damage = null;
    }

    const receivedByPlayer = new Map();
    for (const hit of result.damage || []) {
      if (fighters.some((fighter) => fighter.id === hit.targetId)) {
        receivedByPlayer.set(hit.targetId, (receivedByPlayer.get(hit.targetId) || 0) + Number(hit.amount || 0));
      }
    }
    const newlyFallen = [];
    for (const updated of result.players) {
      const fighter = fighterById(updated.id);
      if (!fighter) continue;
      fighter.hp = Math.max(0, Math.min(fighter.maxHp, updated.hp));
      fighter.proficiencies = normalizeCombatProficiencies(updated.proficiencies);
      fighter.rangedState = updated.rangedState ? { ...updated.rangedState } : null;
      fighter.gear = updated.gear && typeof updated.gear === 'object' ? { ...updated.gear } : fighter.gear;
      fighter.disarmedWeapon = updated.disarmedWeapon || null;
      const received = receivedByPlayer.get(fighter.id) || 0;
      if (received >= 4 && fighter.hp > 0) receiveAcuteInjury(fighter, received);
      if (fighter.hp <= 0 && !fighter.fallen) {
        fighter.fallen = true;
        newlyFallen.push(fighter);
        window.LudusCore.applyGladiatorEvent(fighter, 'arena_death', teamBattle ? 1 : run.wins + 1);
        state.mythology = Mythology.recordActions(state.mythology, ['honor_fallen'], state.day);
        state.morale = Math.max(0, state.morale - 18);
        state.renown = Math.max(0, state.renown - 5);
        recordCareerEvent(fighter, 'fallen', 'Fell in the arena after ' + (teamBattle ? 'the team melee' : run.wins + ' bout victories') + '.');
        log(fighter.name + ' has fallen in the arena. The ludus mourns a lost champion.');
      }
    }
    for (const fallen of newlyFallen) {
      const partnerIds = [...new Set((fallen.bonds || []).map((bond) => bond && bond.partnerId).filter(Boolean))];
      for (const partnerId of partnerIds) {
        const partner = state.fighters.find((fighter) => fighter.id === partnerId && !fighter.fallen && !fighter.freed && !fighter.executed);
        if (partner) window.LudusCore.applyBondEvent(fallen, partner, 'partner_death', state.day);
      }
    }

    const events = result.events || [];
    const latestEvent = events[events.length - 1];
    if (latestEvent && !teamBattle) {
      const playerId = run.fighterId;
      const lastDamage = (result.damage || []).filter((hit) => hit.targetId === latestEvent.targetId).slice(-1)[0];
      if (latestEvent.actorId === playerId) {
        run.animation = latestEvent.type === 'technique-hit' ? 'player-technique'
          : latestEvent.type === 'feint-hit' ? 'player-feint'
            : latestEvent.type === 'disarm' ? 'player-disarm'
              : latestEvent.type === 'advance' ? 'player-advance'
                : latestEvent.type === 'retreat' ? 'player-retreat' : 'player-strike';
      } else if (latestEvent.targetId === playerId) {
        run.animation = latestEvent.type === 'parry' ? 'guard'
          : latestEvent.type === 'school-riposte' ? 'player-hit'
            : latestEvent.type === 'evade' ? 'enemy-strike evaded'
              : latestEvent.type === 'stagger' ? 'player-hit' : 'enemy-strike';
      } else if (latestEvent.type === 'stagger') {
        run.animation = 'enemy-stagger';
      }
      const hit = (result.damage || []).slice(-1)[0];
      if (hit) run.damage = {
        target: hit.targetId === playerId ? 'player' : 'enemy',
        value: Number(hit.amount) || 0,
        critical: Boolean(hit.critical),
        evaded: Boolean(hit.evaded),
        parried: Boolean(hit.parried)
      };
      if (hit && hit.amount > 0) {
        const side = hit.targetId === playerId ? 'player' : 'enemy';
        run.bloodMarks = run.bloodMarks || { player: 0, enemy: 0 };
        run.bloodMarks[side] = Math.min(5, Number(run.bloodMarks[side] || 0) + 1);
        run.bloodBurst = side;
      }
    }
    run.message = result.logs.length
      ? result.logs.slice(-3).join(' ')
      : run.message || 'The gladiators circle, measuring distance and waiting for the next opening.';

    if (result.outcome === 'players_win') {
      if (teamBattle && run.freeForAll) {
        const recordHouseConsequences = (playerWon) => {
          for (const house of (state.rivalHouses && state.rivalHouses.houses) || []) {
            const members = run.enemies.filter((enemy) => enemy && enemy.rivalHouseId === house.id && enemy.rivalFighterId);
            if (!members.length) continue;
            let knockedOut = 0;
            for (const enemy of members) {
              const rivalFighter = house.roster.find((entry) => entry.id === enemy.rivalFighterId);
              if (!rivalFighter) continue;
              const ratio = Math.max(0, Math.min(1, Number(enemy.hp) / Math.max(1, Number(enemy.maxHp) || 1)));
              rivalFighter.hp = Math.max(1, Math.round(rivalFighter.maxHp * (ratio > 0 ? ratio : 0.22)));
              if (enemy.hp <= 0) {
                knockedOut += 1;
                rivalFighter.losses = Math.max(0, Number(rivalFighter.losses) || 0) + 1;
                rivalFighter.injuredWeeks = Math.max(Number(rivalFighter.injuredWeeks) || 0, 2);
              }
            }
            if (knockedOut) house.losses = Math.max(0, Number(house.losses) || 0) + knockedOut;
            house.morale = Math.max(0, Math.min(100, Number(house.morale) + (playerWon ? -10 : -4)));
            const eventText = playerWon
              ? 'The Grand Crucible ended with your house standing. Their champions were carried from the sand.'
              : 'The Grand Crucible cost the house fighters and prestige; the survivors are recovering.';
            house.lastAction = eventText;
            house.history.unshift(eventText);
            house.history = house.history.slice(0, 8);
          }
          state.rivalHouses.history.unshift({
            weekKey: 'W' + window.LudusWorld.campaignDate(state.day).weekOfYear,
            houseId: 'grand_crucible',
            text: playerWon ? 'Your house survived the Grand Crucible and personally slew its central Titan.' : 'The Grand Crucible claimed fighters from every house; the Titan remains undefeated by your ludus.'
          });
          state.rivalHouses.history = state.rivalHouses.history.slice(0, 24);
        };
        if (!run.titanDefeatedByPlayer) {
          recordHouseConsequences(false);
          finishRun(false, 'The other factions have fallen, but the Titan was slain by a rival house. Your ludus survived the Crucible, yet has not earned the Titan-Slayer mark.');
          return;
        }
        const survivors = activeFighters.filter((fighter) => fighter.hp > 0 && !fighter.fallen);
        const champion = survivors.slice().sort((a, b) =>
          (b.hp / Math.max(1, b.maxHp)) - (a.hp / Math.max(1, a.maxHp))
        )[0] || survivors[0];
        recordHouseConsequences(true);
        state.titanCrucible.status = 'defeated';
        state.titanCrucible.completedDay = state.day;
        state.titanCrucible.championId = champion ? champion.id : null;
        state.denarii += 3500;
        state.renown += 650;
        state.morale = Math.min(100, state.morale + 20);
        state.wins += 1;
        for (const fighter of survivors) {
          grantFighterXp(fighter, 160);
          run.fighterWins[fighter.id] = Math.max(0, Number(run.fighterWins[fighter.id]) || 0) + 1;
        }
        for (let i = 0; i < survivors.length; i += 1) {
          for (let j = i + 1; j < survivors.length; j += 1) {
            window.LudusCore.applyBondEvent(survivors[i], survivors[j], 'shared_victory', state.day);
          }
        }
        if (champion) {
          champion.trait = 'Titan-Slayer';
          recordCareerEvent(champion, 'legendary_victory', 'Personally slew the Titan at the centre of the Grand Crucible and became the first champion of the united houses.');
        }
        for (const fighter of survivors) {
          if (fighter !== champion) recordCareerEvent(fighter, 'legendary_victory', 'Survived the Grand Crucible and fought beside the gladiator who personally slew the Titan.');
        }
        grantLanistaXp(120);
        state.mythology = Mythology.recordActions(state.mythology, ['honorable_victory', 'arena_champion'], state.day);
        finishRun(true, 'THE TITAN HAS FALLEN. Your ludus outlasted all four rival houses and struck the final blow on the central colossus. The house claims 3,500 denarii, 650 renown, +20 morale, a permanent Titan-Slayer champion, and the rare Titan birthright is now possible in future contracts.');
        return;
      }
      if (teamBattle) {
        run.wins += 1;
        if (run.rivalHouseId) recordRivalBoutResult(run, true, 'team-' + run.wins);
        state.mythology = Mythology.recordActions(state.mythology, 'honorable_victory', state.day);
        const reward = Math.round(boutReward(run.modeId, run.wins, run.regionId, state.lanista.skills, activeFighters[0]) * getCombatFormat(run.formatId).rewardMultiplier);
        const renown = Math.round(boutRenown(run.modeId, run.wins, run.regionId, state.lanista.skills, activeFighters[0]) * getCombatFormat(run.formatId).rewardMultiplier);
        state.denarii += reward;
        state.renown += renown;
        const survivors = activeFighters.filter((fighter) => fighter.hp > 0 && !fighter.fallen);
        for (const fighter of survivors) {
          grantFighterXp(fighter, 25);
          run.fighterWins[fighter.id] = Math.max(0, Number(run.fighterWins[fighter.id]) || 0) + 1;
        }
        grantLanistaXp(12);
        for (let i = 0; i < survivors.length; i += 1) {
          for (let j = i + 1; j < survivors.length; j += 1) {
            window.LudusCore.applyBondEvent(survivors[i], survivors[j], 'shared_victory', state.day);
          }
        }
        run.phase = 'between';
        run.message += ' The opposing line breaks. Your ludus earns ' + reward + ' denarii and ' + renown + ' renown.';
      } else {
        const fighter = fighterById(run.fighterId);
        if (!fighter) return finishRun(false, 'Your champion can no longer be found in the arena.', false);
        run.wins += 1;
        if (run.rivalHouseId) recordRivalBoutResult(run, true, 'single-' + run.wins);
        state.mythology = Mythology.recordActions(state.mythology, 'honorable_victory', state.day);
        state.denarii += boutReward(run.modeId, run.wins, run.regionId, state.lanista.skills, fighter);
        state.renown += boutRenown(run.modeId, run.wins, run.regionId, state.lanista.skills, fighter);
        grantFighterXp(fighter, 25);
        grantLanistaXp(12);
        fighter.hp = Math.min(fighter.maxHp, fighter.hp + 4);
        run.phase = 'between';
        run.message += ' ' + run.enemy.name + ' falls. The crowd hails your champion.';
      }
    } else if (result.outcome === 'enemies_win') {
      if (teamBattle && run.freeForAll) {
        for (const house of (state.rivalHouses && state.rivalHouses.houses) || []) {
          const members = run.enemies.filter((enemy) => enemy && enemy.rivalHouseId === house.id && enemy.rivalFighterId);
          for (const enemy of members) {
            const rivalFighter = house.roster.find((entry) => entry.id === enemy.rivalFighterId);
            if (!rivalFighter) continue;
            const ratio = Math.max(0, Math.min(1, Number(enemy.hp) / Math.max(1, Number(enemy.maxHp) || 1)));
            rivalFighter.hp = Math.max(1, Math.round(rivalFighter.maxHp * (ratio > 0 ? ratio : 0.22)));
            if (enemy.hp <= 0) {
              rivalFighter.losses = Math.max(0, Number(rivalFighter.losses) || 0) + 1;
              rivalFighter.injuredWeeks = Math.max(Number(rivalFighter.injuredWeeks) || 0, 2);
            }
          }
          house.morale = Math.max(0, house.morale - 4);
          house.history.unshift('The Grand Crucible cost the house fighters and prestige; surviving gladiators are recovering.');
          house.history = house.history.slice(0, 8);
        }
        state.rivalHouses.history.unshift({
          weekKey: 'W' + window.LudusWorld.campaignDate(state.day).weekOfYear,
          houseId: 'grand_crucible',
          text: 'The Grand Crucible claimed fighters from every house; the Titan remains undefeated by your ludus.'
        });
        state.rivalHouses.history = state.rivalHouses.history.slice(0, 24);
        finishRun(false, 'The Grand Crucible swallows your formation. The surviving rival houses leave with the glory; the Titan remains an undefeated centrepiece.');
      } else if (teamBattle) {
        finishRun(false, 'The opposing formation overwhelms your team. The survivors are carried back to the ludus.');
      }
      if (!teamBattle) {
        const fallen = fighterById(run.fighterId);
        if (fallen) {
          if (run.wins > 0) window.LudusCore.applyGladiatorEvent(fallen, 'arena_victory', run.wins);
          const record = String(fallen.record || '0–0').split('–').map(Number);
          fallen.record = (Number(record[0]) || 0) + run.wins + '–' + ((Number(record[1]) || 0) + 1);
          window.LudusCore.applyGladiatorEvent(fallen, 'arena_defeat', 1);
          recordCareerEvent(fallen, 'arena', 'Completed an arena card: ' + run.wins + ' bout victories, one recorded defeat; fell in the arena.');
          state.lastResult = { won: false, message: fallen.name + ' fell in the arena. The house mourns a brave fighter.' };
          log(state.lastResult.message);
          run.message = fallen.name + ' has fallen after ' + run.clock.toFixed(1) + ' seconds of continuous combat.';
          run.phase = 'death';
          run.animation = 'player-fall';
          render();
          window.setTimeout(() => {
            if (state.run !== run) return;
            state.run = null;
            render();
            toast(state.lastResult.message);
          }, motionDelay(950, 300));
        }
      }
      return;
    }

    const shouldRefresh = events.length > 0 || Math.floor((run.clock || 0) * 2) > Math.floor((Number(run.uiRefreshClock) || 0) * 2);
    run.uiRefreshClock = run.clock || 0;
    if (shouldRefresh) render();
    else scheduleAutoCombat();
  }

  function scheduleAutoCombat() {
    if (autoCombatTimer !== null) window.clearTimeout(autoCombatTimer);
    autoCombatTimer = null;
    const run = state.run;
    if (activeView !== 'arena' || !run || run.animating || run.phase === 'death') return;
    if (run.phase === 'between') {
      if (run.control === 'auto') {
        autoCombatTimer = window.setTimeout(() => {
          autoCombatTimer = null;
          if (state.run === run && run.phase === 'between' && run.control === 'auto') nextBout();
        }, 1200);
      }
      return;
    }
    if (run.phase !== 'combat') return;
    autoCombatTimer = window.setTimeout(() => {
      autoCombatTimer = null;
      if (state.run !== run || run.phase !== 'combat') return;
      advanceContinuousRunFrame();
    }, 200);
  }

  function setView(view) {
    activeView = view;
    render();
  }

  function toggleCombatControl() {
    const run = state.run;
    if (!run || run.animating || !hasManualControl(state.lanista.skills)) return;
    run.control = run.control === 'manual' ? 'auto' : 'manual';
    if (run.control === 'manual' && !run.teamBattle && !run.playerOrders?.[run.fighterId]) {
      run.playerOrders = { ...(run.playerOrders || {}), [run.fighterId]: { move: 'guard' } };
    }
    run.message = run.control === 'manual'
      ? 'Arena Command is active. Choose an action; the fighters keep moving while your order remains active.'
      : 'Your champion returns to autonomous combat.';
    render();
  }

  function createSocialVisitor() {
    let template = SOCIAL_VISITORS[Math.floor(Math.random() * SOCIAL_VISITORS.length)];
    const availableRivals = (state.rivalHouses && state.rivalHouses.houses || []).filter((house) => house && state.renown >= house.requiredRenown);
    if (template.id === 'rival_lanista' && !availableRivals.length) {
      const alternatives = SOCIAL_VISITORS.filter((entry) => entry.id !== 'rival_lanista');
      template = alternatives[Math.floor(Math.random() * alternatives.length)];
    }
    const rivalHouse = template.id === 'rival_lanista' && availableRivals.length ? availableRivals[Math.floor(Math.random() * availableRivals.length)] : null;
    const name = rivalHouse ? rivalHouse.owner : template.names[Math.floor(Math.random() * template.names.length)];
    const visitor = { id: `visitor-${state.day}-${Math.random().toString(36).slice(2, 8)}`, templateId: template.id, name, rivalHouseId: rivalHouse ? rivalHouse.id : null, arrivalDay: state.day, expiresDay: state.day + 13 };
    state.visitors.active = visitor;
    state.visitors.nextVisitDay = state.day + 7 + Math.floor(Math.random() * 6);
    log(`${name}, ${template.title.toLowerCase()}, has arrived at the ludus with a matter for the lanista.`);
    return visitor;
  }

  function processSocialVisitors() {
    const active = state.visitors.active;
    if (active && state.day > active.expiresDay) {
      const template = SOCIAL_VISITORS.find((entry) => entry.id === active.templateId);
      state.visitors.history.unshift({ day: state.day, name: active.name, title: template ? template.title : 'Visitor', text: 'Departed without an agreement.' });
      state.visitors.history = state.visitors.history.slice(0, 8);
      state.visitors.active = null;
      log(`${active.name} departed without an agreement. The opportunity has passed.`);
    }
    if (!state.visitors.active && state.day >= state.visitors.nextVisitDay) createSocialVisitor();
  }

  function resolveVisitorDecision(visitorId, choiceId) {
    const visitor = state.visitors.active;
    if (!visitor || visitor.id !== visitorId) return toast('This visitor is no longer waiting for an audience.');
    const template = SOCIAL_VISITORS.find((entry) => entry.id === visitor.templateId);
    const choice = template && template.choices.find((entry) => entry.id === choiceId);
    if (!template || !choice) return toast('That agreement is no longer available.');
    if (choice.cost && state.denarii < choice.cost) return toast(`You need ${choice.cost} denarii to accept this agreement.`);
    const effects = choice.effects || {};
    const previousStanding = Math.max(-100, Math.min(100, Number(state.visitors.standing[template.group]) || 0));
    if (previousStanding >= 25) state.politics.influence += 2;
    if (previousStanding <= -25) state.morale = Math.max(0, state.morale - 2);
    state.visitors.standing[template.group] = Math.max(-100, Math.min(100, previousStanding + (Number(effects.standing) || 0)));
    const visitingRival = visitor.rivalHouseId && rivalHouseById(visitor.rivalHouseId);
    if (visitingRival) {
      const goodwill = choice.id === 'accept_exhibition' ? 8 : 4;
      visitingRival.relationship = Math.max(-100, Math.min(100, visitingRival.relationship + goodwill));
      visitingRival.respect = Math.max(-100, Math.min(100, visitingRival.respect + 3));
      visitingRival.rivalry = Math.max(0, visitingRival.rivalry - (choice.id === 'accept_exhibition' ? 1 : 3));
      visitingRival.history.unshift(choice.id === 'accept_exhibition' ? 'The lanista accepted a public exhibition with our house.' : 'The lanista settled a dispute privately and avoided a public feud.');
      visitingRival.history = visitingRival.history.slice(0, 8);
    }
    state.denarii = Math.max(0, state.denarii + (Number(effects.denarii) || 0) - (choice.cost || 0));
    state.food = Math.max(0, state.food + (Number(effects.food) || 0));
    state.morale = Math.max(0, Math.min(100, state.morale + (Number(effects.morale) || 0)));
    state.renown = Math.max(0, state.renown + (Number(effects.renown) || 0));
    state.politics.influence = Math.max(0, state.politics.influence + (Number(effects.influence) || 0));
    state.judgment.mercy = Math.max(0, state.judgment.mercy + (Number(effects.mercy) || 0));
    if (effects.loyalty) state.fighters.filter((fighter) => fighter && !fighter.fallen && !fighter.freed && !fighter.executed).forEach((fighter) => { fighter.loyalty = Math.max(0, Math.min(100, (Number(fighter.loyalty) || 50) + effects.loyalty)); });
    if (effects.fighterXp) availableFighters().forEach((fighter) => grantFighterXp(fighter, effects.fighterXp));
    state.visitors.history.unshift({ day: state.day, name: visitor.name, title: template.title, text: choice.result });
    state.visitors.history = state.visitors.history.slice(0, 8);
    state.visitors.visitsHosted += 1;
    state.visitors.active = null;
    log(`${visitor.name}: ${choice.result}`);
    render();
    toast(`Agreement concluded with ${visitor.name}.`);
  }

  function renderSocialVisitors() {
    const visitor = state.visitors.active;
    const template = visitor && SOCIAL_VISITORS.find((entry) => entry.id === visitor.templateId);
    const standing = Object.entries(state.visitors.standing).map(([group, value]) => `<span class="social-standing ${value >= 25 ? 'favored' : value <= -25 ? 'strained' : ''}"><small>${esc(group)}</small><b>${value > 0 ? '+' : ''}${value}</b></span>`).join('');
    const history = state.visitors.history.slice(0, 3).map((entry) => `<div class="visitor-history-row"><span>DAY ${roman(entry.day)}</span><div><strong>${esc(entry.name)}</strong><small>${esc(entry.title)} · ${esc(entry.text)}</small></div></div>`).join('');
    if (!visitor || !template) {
      const days = Math.max(0, state.visitors.nextVisitDay - state.day);
      return `<section class="panel visitor-panel visitor-empty"><div class="visitor-emblem">⚖</div><div class="visitor-main"><div class="section-kicker">THE SOCIAL CIRCUIT · ROME</div><h2>No audience today</h2><p>Merchants, magistrates, veterans, priests and patrons periodically seek an audience at your ludus. The next expected visit is in ${days} day${days === 1 ? '' : 's'}.</p><div class="social-standing-list">${standing}</div>${history ? `<div class="visitor-history">${history}</div>` : ''}</div></section>`;
    }
    const remaining = Math.max(0, visitor.expiresDay - state.day + 1);
    const choices = template.choices.map((choice) => `<article class="visitor-choice"><div><span class="visitor-choice-kicker">${choice.cost ? `COST · ${choice.cost} DENARII` : 'DIPLOMATIC CHOICE'}</span><h3>${esc(choice.label)}</h3><p>${esc(choice.description)}</p></div><button class="${choice.cost ? 'button-primary' : 'button-secondary'}" data-action="visitor-decision" data-visitor="${esc(visitor.id)}" data-choice="${esc(choice.id)}" ${choice.cost && state.denarii < choice.cost ? 'disabled' : ''}>${choice.cost ? `AGREE · ${choice.cost} ◈` : 'CHOOSE THIS COURSE'}</button></article>`).join('');
    return `<section class="panel visitor-panel"><div class="visitor-banner"><div class="visitor-emblem">✦</div><div><div class="section-kicker">A VISITOR SEEKS AN AUDIENCE · ${remaining} DAY${remaining === 1 ? '' : 'S'} REMAINING</div><h2>${esc(visitor.name)}</h2><strong>${esc(template.title)}</strong></div></div><p class="visitor-concern">${esc(template.concern)}</p><div class="visitor-choices">${choices}</div><div class="social-standing-list">${standing}</div>${history ? `<div class="visitor-history"><div class="section-kicker">RECENT DEALINGS</div>${history}</div>` : ''}</section>`;
  }

  function legacyVisitLimit(fighter) {
    return fighter && fighter.freedom && Number(fighter.freedom.influence) >= 85 ? 4 : 3;
  }

  function legacyVisitorChoices(fighter) {
    const role = fighter && fighter.freedom && fighter.freedom.formerRole;
    if (role === 'instructor') return [
      { id: 'legacy-lesson', label: 'Hold a lesson for the pupils', description: 'The former Doctore offers a demanding masterclass to the active roster.', cost: 12, result: 'The retired instructor shared advanced drills with the next generation.' },
      { id: 'legacy-counsel', label: 'Ask for a lanista’s counsel', description: 'A private conversation sharpens your command of the ludus.', cost: 0, result: 'Their advice strengthened the lanista’s authority and judgement.' }
    ];
    if (role === 'medicus') return [
      { id: 'legacy-remedies', label: 'Restock the medicus', description: 'The veteran brings practical remedies and clean bandages.', cost: 8, result: 'The former Medicus replenished the house medical stores.' },
      { id: 'legacy-triage', label: 'Request a recovery round', description: 'They inspect the injured and supervise a careful day of recovery.', cost: 0, result: 'The former Medicus helped the wounded recover more quickly.' }
    ];
    if (role === 'envoy') return [
      { id: 'legacy-letters', label: 'Renew the old connections', description: 'The veteran carries letters to the houses that once respected their name.', cost: 8, result: 'Old diplomatic ties were renewed through the veteran’s reputation.' },
      { id: 'legacy-testimony', label: 'Hear their public testimony', description: 'Their account reminds the circuit what your house has built.', cost: 0, result: 'The veteran’s public testimony raised the house profile.' }
    ];
    return [
      { id: 'legacy-exhibition', label: 'Stage a small honour bout', description: 'The old champion appears as guest of honour, drawing attention to the ludus.', cost: 10, result: 'A modest exhibition celebrated the champion’s name and the house that forged it.' },
      { id: 'legacy-purse', label: 'Accept their contribution', description: 'They return part of their winnings to support the next generation.', cost: 0, result: 'The freed champion donated a portion of their purse to the ludus.' }
    ];
  }

  function processLegacyEncounters() {
    const active = state.legacy.active;
    if (active && state.day > active.expiresDay) {
      const fighter = state.fighters.find((entry) => entry && entry.id === active.fighterId);
      const title = fighter && fighter.freedom && fighter.freedom.formerRole
        ? (VETERAN_ROLES.find((role) => role.id === fighter.freedom.formerRole) || {}).name || 'Former veteran'
        : 'Freed champion';
      const text = 'Departed without an audience; their post-ludus life continues beyond the house.';
      state.legacy.history.unshift({ day: state.day, name: fighter ? fighter.name : 'Former gladiator', title, text });
      state.legacy.history = state.legacy.history.slice(0, 8);
      if (fighter) recordCareerEvent(fighter, 'legacy_visit', text);
      state.legacy.active = null;
      log((fighter ? fighter.name : 'A former gladiator') + ' departed after an unanswered visit.');
    }
    if (state.legacy.active || state.day < state.legacy.nextCheckDay) return;
    state.legacy.nextCheckDay = state.day + 7;
    if (state.visitors.active) return;
    const candidates = state.fighters.filter((fighter) =>
      fighter && fighter.freed && fighter.freedom && !fighter.fallen && !fighter.executed
      && fighter.freedom.visits < legacyVisitLimit(fighter)
      && state.day >= fighter.freedom.nextVisitDay
    ).sort((a, b) => a.freedom.nextVisitDay - b.freedom.nextVisitDay || b.freedom.influence - a.freedom.influence);
    if (!candidates.length || Math.random() >= 0.55) return;
    const fighter = candidates[0];
    const freedom = fighter.freedom;
    freedom.visits += 1;
    freedom.lastVisitDay = state.day;
    freedom.nextVisitDay = state.day + 35 + Math.floor(Math.random() * 15);
    state.legacy.active = { id: 'legacy-' + fighter.id + '-' + state.day, fighterId: fighter.id, arrivalDay: state.day, expiresDay: state.day + 13 };
    const role = freedom.formerRole && VETERAN_ROLES.find((entry) => entry.id === freedom.formerRole);
    log(fighter.name + ', ' + (role ? role.name.toLowerCase() : 'a former champion') + ', has returned to visit the ludus.');
  }

  function resolveLegacyDecision(visitId, choiceId) {
    const visit = state.legacy.active;
    if (!visit || visit.id !== visitId) return toast('This former gladiator is no longer waiting at the ludus.');
    const fighter = state.fighters.find((entry) => entry && entry.id === visit.fighterId && entry.freed && entry.freedom);
    if (!fighter) {
      state.legacy.active = null;
      render();
      return toast('The visitor has already continued their journey.');
    }
    const choice = legacyVisitorChoices(fighter).find((entry) => entry.id === choiceId);
    if (!choice) return toast('That legacy encounter is no longer available.');
    if (state.denarii < choice.cost) return toast('You need ' + choice.cost + ' denarii for this arrangement.');
    state.denarii -= choice.cost;
    const influence = Math.max(1, Number(fighter.freedom.influence) || 1);
    const tier = Math.min(3, Math.floor(influence / 35));
    if (choiceId === 'legacy-lesson') {
      const xp = 5 + tier * 2;
      availableFighters().forEach((student) => grantFighterXp(student, xp));
      state.morale = Math.min(100, state.morale + 3);
    } else if (choiceId === 'legacy-counsel') {
      grantLanistaXp(10 + tier * 3);
      state.politics.influence = Math.min(999999, state.politics.influence + 1 + tier);
    } else if (choiceId === 'legacy-remedies') {
      state.inventory.salves = Math.min(99, state.inventory.salves + 2 + (tier > 1 ? 1 : 0));
      state.morale = Math.min(100, state.morale + 2);
    } else if (choiceId === 'legacy-triage') {
      const patients = state.fighters.filter((entry) => entry && !entry.freed && !entry.fallen && !entry.executed && !entry.retired && entry.injured > 0).slice(0, 3);
      patients.forEach((patient) => {
        shortenFighterInjury(patient, 1);
        patient.hp = Math.min(patient.maxHp, patient.hp + 3 + tier);
      });
      state.morale = Math.min(100, state.morale + 2);
    } else if (choiceId === 'legacy-letters') {
      (state.rivalHouses && state.rivalHouses.houses || []).filter((house) => house && house.unlocked).forEach((house) => {
        house.relationship = Math.max(-100, Math.min(100, Number(house.relationship || 0) + 2 + tier));
        house.respect = Math.max(-100, Math.min(100, Number(house.respect || 0) + 1));
      });
      state.politics.influence = Math.min(999999, state.politics.influence + 2 + tier);
    } else if (choiceId === 'legacy-testimony') {
      state.renown += 2 + tier;
      state.morale = Math.min(100, state.morale + 2);
    } else if (choiceId === 'legacy-exhibition') {
      state.renown += 3 + tier;
      state.morale = Math.min(100, state.morale + 3);
      availableFighters().forEach((student) => grantFighterXp(student, 3 + tier));
    } else if (choiceId === 'legacy-purse') {
      state.denarii += 12 + tier * 4;
      state.food += 4 + tier;
    }
    const result = choice.result + ' Their influence (' + influence + '/100) shaped the outcome.';
    recordCareerEvent(fighter, 'legacy_visit', result);
    state.legacy.history.unshift({ day: state.day, name: fighter.name, title: fighter.freedom.formerRole
      ? ((VETERAN_ROLES.find((entry) => entry.id === fighter.freedom.formerRole) || {}).name || 'Former veteran')
      : 'Freed champion', text: result });
    state.legacy.history = state.legacy.history.slice(0, 8);
    state.legacy.active = null;
    log(fighter.name + ': ' + result);
    render();
    toast('The former gladiator’s visit has been recorded in their career.');
  }

  function renderLegacyEncounter() {
    const freed = state.fighters.filter((fighter) => fighter && fighter.freed && fighter.freedom && !fighter.fallen && !fighter.executed);
    const visit = state.legacy.active;
    const visitor = visit && freed.find((fighter) => fighter.id === visit.fighterId);
    const history = state.legacy.history.slice(0, 3).map((entry) =>
      '<div class="legacy-history-row"><span>DAY ' + entry.day + '</span><div><strong>' + esc(entry.name) + '</strong><small>' + esc(entry.title) + ' · ' + esc(entry.text) + '</small></div></div>'
    ).join('');
    if (!freed.length && !history) return '';
    if (!visitor) {
      const next = freed.reduce((minimum, fighter) => {
        if (fighter.freedom.visits >= legacyVisitLimit(fighter)) return minimum;
        return Math.min(minimum, fighter.freedom.nextVisitDay);
      }, Infinity);
      const countdown = Number.isFinite(next) ? Math.max(0, next - state.day) : null;
      return '<section class="panel legacy-encounter-panel legacy-encounter-idle"><div class="legacy-encounter-mark">✦</div><div class="legacy-encounter-main"><div class="section-kicker">OLD NAMES · NEW GENERATIONS</div><h2>The road beyond the ludus</h2><p>' +
        (countdown === null ? 'Every former champion who wished to return has already made their final visit.' : freed.length + ' freed ' + (freed.length === 1 ? 'gladiator retains' : 'gladiators retain') + ' ties to the house. A familiar face may return in about ' + countdown + ' day' + (countdown === 1 ? '' : 's') + '.') +
        (history ? '<div class="legacy-visit-history">' + history + '</div>' : '') + '</div></section>';
    }
    const role = visitor.freedom.formerRole && VETERAN_ROLES.find((entry) => entry.id === visitor.freedom.formerRole);
    const title = role ? role.name : 'Freed champion';
    const choices = legacyVisitorChoices(visitor).map((choice) =>
      '<article class="legacy-encounter-choice"><div><span>' + (choice.cost ? 'COST · ' + choice.cost + ' DENARII' : 'A PERSONAL REQUEST') + '</span><h3>' + esc(choice.label) + '</h3><p>' + esc(choice.description) + '</p></div><button class="' + (choice.cost ? 'button-primary' : 'button-secondary') + '" data-action="legacy-decision" data-visit="' + esc(visit.id) + '" data-choice="' + esc(choice.id) + '"' + (choice.cost && state.denarii < choice.cost ? ' disabled' : '') + '>' + (choice.cost ? 'AGREE · ' + choice.cost + ' ◈' : 'ACCEPT') + '</button></article>'
    ).join('');
    return '<section class="panel legacy-encounter-panel"><div class="visitor-banner"><div class="legacy-encounter-mark">✦</div><div><div class="section-kicker">A FAMILIAR FACE RETURNS · ' + Math.max(0, visit.expiresDay - state.day + 1) + ' DAYS REMAINING</div><h2>' + esc(visitor.name) + '</h2><strong>' + esc(title) + ' · FORMER GLADIATOR</strong></div></div><p class="visitor-concern">They have come back to see what became of the house they once called home. Their visit is one of a handful they will make beyond the arena.</p><div class="legacy-encounter-choices">' + choices + '</div>' + (history ? '<div class="legacy-visit-history">' + history + '</div>' : '') + '</section>';
  }

  function simulateCampaignDay(orderId = 'none') {
    state.day += 1;
    const houseOrder = window.LudusCore.resolveDailyHouseOrder(orderId);
    processSocialVisitors();
    processLegacyEncounters();
    if (!state.rareRecruitOffer) {
      const wanderer = rollWandererEncounter(state.day, Math.random());
      if (wanderer) {
        state.rareRecruitOffer = wanderer;
        log(`A strange slaver’s caravan has arrived. ${wanderer.name}, known as ${wanderer.epithet}, is offered to the ludus.`);
      }
    }
    for (const regionId of Object.keys(state.markets)) {
      if (REGIONS[regionId]) state.markets[regionId] = marketStock(state.day, regionId, state.marketSeed);
    }
    const roster = availableFighters();
    const divineEffects = Mythology.getActiveEffects(state.mythology).effects;
    const veteranMedic = veteranForRole('medicus');
    const medicusBonus = veteranMedic ? 2 + Math.floor((veteranMedic.retirement?.influence || 0) / 60) : 0;
    const recoverInjuryDays = (days) => Math.max(0, remainingInjuryDays(days, state.upgrades) - (veteranMedic ? 1 : 0));
    // The day counter advances at the start of this step, so state.day - 1 is the
    // campaign day whose weekly weather the player saw before pressing "advance".
    const dayWeather = window.LudusWorld.weatherForDay(Math.max(1, state.day - 1));
    const conditions = window.LudusWorld.weeklyConditions(dayWeather, state.upgrades);
    const recovery = Math.max(0, dailyRecovery(state.upgrades, state.lanista.skills) + (divineEffects.recovery || 0) + medicusBonus + conditions.recovery + houseOrder.recoveryBonus);
    const experience = Math.max(0, Math.round(dailyExperience(state.upgrades) * (1 + (divineEffects.trainingXp || 0)) * conditions.training * houseOrder.experienceMultiplier));
    const teacher = activeDoctore();
    const students = roster.filter((fighter) => !teacher || fighter.id !== teacher.id);
    for (const fighter of roster) {
      if (teacher && fighter.id === teacher.id) {
        fighter.hp = Math.min(fighter.maxHp, fighter.hp + recovery);
        if (fighter.injured > 0) recoverFighterInjury(fighter, recoverInjuryDays(fighter.injured));
        continue;
      }
      const lesson = teacher
        ? doctoreEffects(state.doctore.skills, teacher.classId, fighter.classId)
        : { experience: 0, recovery: 0, practiceInterval: 3, practiceBonusEvery: 0, morale: 0 };
      // Stable temperament affects daily effort modestly; Doctore lessons remain additive.
      const bondEffort = window.LudusCore.bondTrainingMultiplier(fighter, roster);
      grantFighterXp(fighter, dailyTrainingExperience(fighter, (experience + lesson.experience) * bondEffort));
      window.LudusCore.applyGladiatorEvent(fighter, 'training_day');
      fighter.hp = Math.min(fighter.maxHp, fighter.hp + recovery + lesson.recovery);
      fighter.practiceDays = (fighter.practiceDays || 0) + 1;
      if (teacher) {
        fighter.mentorships = Array.isArray(fighter.mentorships) ? fighter.mentorships : [];
        fighter.taughtSchools = Array.isArray(fighter.taughtSchools) ? fighter.taughtSchools : [];
        const existing = fighter.mentorships.find((entry) => entry && entry.teacherId === teacher.id);
        const progress = window.LudusCore.advanceMentorship(existing, teacher, fighter, state.day, state.masteredSchools);
        if (progress) {
          const index = fighter.mentorships.findIndex((entry) => entry && entry.teacherId === teacher.id);
          if (index >= 0) fighter.mentorships[index] = progress.mentorship;
          else fighter.mentorships.push(progress.mentorship);
          fighter.mentorships = fighter.mentorships.slice(-8);
          if (progress.milestonesReached.includes(7)) {
            log(teacher.name + ' has established a lasting apprenticeship with ' + fighter.name + '.');
            recordCareerEvent(fighter, 'mentorship', 'Began a lasting apprenticeship under ' + teacher.name + '.');
          }
          if (progress.milestonesReached.includes(14)) {
            log(fighter.name + ' has learned the foundations of the ' + getClass(teacher.classId).name + ' school.');
            recordCareerEvent(fighter, 'mentorship', 'Learned the foundations of the ' + getClass(teacher.classId).name + ' school under ' + teacher.name + '.');
          }
          if (progress.sameSchoolCompleted) {
            log(fighter.name + ' completed an intensive native-school apprenticeship under ' + teacher.name + '.');
            recordCareerEvent(fighter, 'mentorship', 'Completed a native-school apprenticeship under ' + teacher.name + '.');
          }
          if (progress.transferGranted) {
            fighter.taughtSchools = [...new Set([...fighter.taughtSchools, teacher.classId])].slice(0, Object.keys(CLASSES).length);
            recordCareerEvent(fighter, 'knowledge_transfer', teacher.name + ' transmitted the ' + getClass(teacher.classId).technique + ' and ' + getClass(teacher.classId).name + ' school curriculum.');
            log(teacher.name + ' passed the ' + getClass(teacher.classId).technique + ' and personal ' + getClass(teacher.classId).name + ' school curriculum to ' + fighter.name + '. A foreign discipline can now be equipped with one skill point.');
          }
          if (progress.bondDue) {
            const mentorshipBond = window.LudusCore.applyBondEvent(teacher, fighter, 'mentorship', state.day);
            if (mentorshipBond) log(teacher.name + "'s steady instruction has deepened the bond with " + fighter.name + '.');
          }
        }
      }
      if (fighter.injured > 0) recoverFighterInjury(fighter, recoverInjuryDays(fighter.injured));
      if (fighter.practiceDays % lesson.practiceInterval === 0) {
        fighter.practiceSessions = Math.max(0, Math.floor(Number(fighter.practiceSessions) || 0)) + 1;
        const precisionEvery = Math.max(0, Math.floor(Number(lesson.practiceBonusEvery) || 0));
        const precisionBonus = precisionEvery > 0 && fighter.practiceSessions % precisionEvery === 0 ? 1 : 0;
        improveFighterStat(fighter, fighter.focus, 1 + precisionBonus);
      }
    }
    const socialEvent = resolveDailyBond(roster, state.day, Math.random(), Math.random(), Math.random(), Math.random());
    if (socialEvent) log(socialEvent.text);
    if (teacher && students.length) {
      const legacyTeachingBonus = teacher.retired && teacher.retirement ? Math.floor(teacher.retirement.influence / 35) : 0;
      grantDoctoreXp(doctoreDailyExperience(students.length, legacyTeachingBonus));
    }
    grantLanistaXp(3);
    state.food += dailyKitchenProvision(state.upgrades);
    const grainSpent = Math.max(0, dailyGrain(roster.length, state.upgrades, state.lanista.skills) + roster.length * (divineEffects.grainUse || 0) + (state.judgment.familyUpkeep || 0));
    const orderFoodAffordable = houseOrder.extraFood === 0 || state.food >= grainSpent + houseOrder.extraFood;
    const totalGrainSpent = grainSpent + (orderFoodAffordable ? houseOrder.extraFood : 0);
    const supperPostponed = houseOrder.extraFood > 0 && !orderFoodAffordable;
    if (supperPostponed) {
      log('The planned household supper was postponed because the stores could not cover its extra ration.');
    }
    if (state.food >= totalGrainSpent) {
      state.food -= totalGrainSpent;
      const inspiration = teacher ? doctoreEffects(state.doctore.skills).morale : 0;
      state.morale = Math.min(100, state.morale + 2 + inspiration + (orderFoodAffordable ? houseOrder.moraleBonus : 0));
      if (houseOrder.id !== 'none' && !supperPostponed) log(houseOrder.result);
    } else {
      state.food = 0;
      state.morale = Math.max(0, state.morale - 12);
      log('The household ran short on grain. Morale has fallen.');
    }
    const bondMorale = window.LudusCore.bondMoraleAdjustment(roster);
    if (bondMorale !== 0) {
      state.morale = Math.max(0, Math.min(100, state.morale + bondMorale));
      log(bondMorale > 0
        ? 'A close-knit circle in the barracks lifts household morale (+1).'
        : 'Unresolved grievances between gladiators weigh on household morale (-1).');
    }
    if (state.judgment.familyHouseholds > 0) state.denarii += state.judgment.familyHouseholds * 2;
    if (state.morale < 25) {
      state.denarii = Math.max(0, state.denarii - 3);
      log('Low morale is hurting the house purse.');
    }
    return { recovery, experience, weather: dayWeather.id, conditions };
  }

  function advanceWeek() {
    if (state.run) return toast('Finish or leave the arena run before closing the week.');
    const startingCalendar = window.LudusWorld.campaignDate(state.day);
    const plannedAgenda = window.LudusCore.normalizeWeeklyAgenda(state.weeklyAgenda);
    let totalRecovery = 0;
    let totalExperience = 0;
    for (let offset = 0; offset < 7; offset += 1) {
      const result = simulateCampaignDay(plannedAgenda[offset]);
      totalRecovery += result.recovery;
      totalExperience += result.experience;
    }
    state.weeklyAgenda = Array(7).fill('none');
    const endingCalendar = window.LudusWorld.campaignDate(state.day);
    const rivalProgress = window.LudusCore.advanceRivalHouses(state.rivalHouses, { week: endingCalendar.weekOfYear, year: endingCalendar.year, playerRenown: state.renown });
    state.rivalHouses = rivalProgress.state;
    const envoy = veteranForRole('envoy');
    if (envoy) {
      const envoyInfluence = Math.max(1, Math.floor(envoy.retirement.influence / 35));
      state.renown += envoyInfluence;
      for (const house of state.rivalHouses.houses) {
        if (house.unlocked) house.relationship = Math.max(-100, Math.min(100, Number(house.relationship ?? 0) + envoyInfluence));
      }
      log(`${envoy.name} used a veteran’s reputation to strengthen the ludus abroad (+${envoyInfluence} renown).`);
    }
    if (rivalProgress.advanced) {
      const firstNews = rivalProgress.events.find((entry) => state.rivalHouses.houses.some((house) => house.id === entry.houseId && house.unlocked));
      if (firstNews) log(firstNews.text);
    }
    refreshArenaOpportunities(true);
    const closedWeather = window.LudusWorld.weatherForWeek(startingCalendar.weekOfYear, startingCalendar.seasonIndex, startingCalendar.year);
    const closedConditions = window.LudusWorld.weeklyConditions(closedWeather, state.upgrades);
    if (closedWeather.id !== 'clear') {
      const notes = [];
      if (closedConditions.training < 1) notes.push(`training yield −${Math.round((1 - closedConditions.training) * 100)}%`);
      if (closedConditions.recovery < 0) notes.push(`recovery ${closedConditions.recovery} HP per day`);
      if (closedConditions.mitigated) notes.push(`the ${closedConditions.mitigatedBy === 'baths' ? 'Thermae' : 'Medicus quarters'} spared the fighters`);
      log(`${closedWeather.label.charAt(0) + closedWeather.label.slice(1).toLowerCase()} marked the week${notes.length ? ': ' + notes.join(', ') : ''}.`);
    }
    if (endingCalendar.season !== startingCalendar.season) {
      const nextSeason = window.LudusWorld.SEASONS[endingCalendar.seasonIndex];
      log(`${nextSeason.label.charAt(0) + nextSeason.label.slice(1).toLowerCase()} (${nextSeason.latin}) arrives. ${nextSeason.mood}`);
    }
    log(`Week ${startingCalendar.weekOfYear} closes. The house advances into week ${endingCalendar.weekOfYear} of year ${endingCalendar.year}; three new arena invitations arrive.`);
    render();
    toast(`Week ${startingCalendar.weekOfYear} complete. Seven days simulated · ${totalRecovery} recovery HP · ${totalExperience} training XP granted across the week.`);
  }

  function recruit() {
    const householdCount = state.fighters.filter((fighter) => fighter && !fighter.fallen && !fighter.freed && !fighter.executed && !fighter.retired).length;
    const capacity = maxRosterCapacity(state.upgrades);
    if (householdCount >= capacity) return toast(`Your barracks hold ${capacity} active gladiators. Expand the barracks before signing another contract.`);
    const cost = fighterContractPrice();
    if (state.denarii < cost) return toast(`You need ${cost} denarii to sign a new fighter.`);
    const recruits = [
      { name: 'Cassia Vindex', archetype: 'Arena-born net fighter', classId: 'retiarius', trait: 'Fleet-footed', strength: 3, technique: 6, defense: 3 },
      { name: 'Titus Scaeva', archetype: 'Auxiliary veteran', classId: 'secutor', trait: 'Steadfast', strength: 5, technique: 4, defense: 4 },
      { name: 'Nero of Nemausus', archetype: 'Gaulish sica duelist', classId: 'thraex', trait: 'Showman', strength: 6, technique: 4, defense: 3 },
      { name: 'Sura the Swift', archetype: 'Eastern dual-sword fighter', classId: 'dimachaerus', trait: 'Quick-footed', strength: 4, technique: 6, defense: 2 },
      { name: 'Hector of Pompeii', archetype: 'Shield-wall veteran', classId: 'murmillo', trait: 'Unbroken', strength: 5, technique: 3, defense: 5 },
      { name: 'Gnaeus Calvus', archetype: 'Parmula-and-spear veteran', classId: 'hoplomachus', trait: 'Patient', strength: 4, technique: 6, defense: 4 },
      { name: 'Aulus Varo', archetype: 'Arena challenge specialist', classId: 'provocator', trait: 'Unflinching', strength: 5, technique: 4, defense: 5 },
      { name: 'Marius Ferox', archetype: 'Venator from the provinces', classId: 'bestiarius', trait: 'Fearless', strength: 5, technique: 5, defense: 3 },
      { name: 'Tertia Nassa', archetype: 'Rope-and-blade performer', classId: 'laquearius', trait: 'Cunning', strength: 3, technique: 7, defense: 2 },
      { name: 'Vibius the Hook', archetype: 'Scissor of the harbor games', classId: 'scissor', trait: 'Relentless', strength: 7, technique: 4, defense: 3 }
    ];
    const classSelect = $('#recruit-class') || $('#market-recruit-class');
    const selectedClass = classSelect ? classSelect.value : null;
    const availableRecruits = recruits.filter((candidate) => !selectedClass || candidate.classId === selectedClass);
    if (!availableRecruits.length) return toast('That school is sealed from ordinary contracts.');
    const recruitData = availableRecruits[Math.floor(Math.random() * availableRecruits.length)];
    const birthright = rollBirthright(Math.random, state.titanCrucible && state.titanCrucible.status === 'defeated');
    const birthrightName = getBirthright(birthright)?.name || null;
    const recruitMaxHp = startingMaxHp(recruitData.classId, birthright);
    state.denarii -= cost;
    const classStats = getClass(recruitData.classId).stats;
    const recruit = { id: `glad-${Date.now()}`, ...classStats, ...recruitData, birthright, maxHp: recruitMaxHp, hp: recruitMaxHp, level: 1, xp: 0, gear: baseGear(recruitData.classId), skills: [], skillPoints: 0, focus: 'technique', injured: 0, acuteInjury: null, scars: [], injuryHistory: [], bonds: [], practiceDays: 0, practiceSessions: 0, fallen: false, record: '0–0', recruitmentDay: state.day };
    const signedFighter = profileGladiator(recruit, state.day);
    state.fighters.push(signedFighter);
    recordCareerEvent(signedFighter, 'recruited', 'Signed a new contract with the ludus as a ' + getClass(recruit.classId).name + '.');
    if (birthrightName) {
      const birthrightStory = birthright === 'duelist'
        ? 'Born with the rare Duelist birthright: a prodigious mind, unusual adaptability, and a natural gift for combat.'
        : 'Born with the legendary Titan birthright after the Crucible; the body is immense, resilient, and terrifyingly strong.';
      recordCareerEvent(signedFighter, 'birthright', birthrightStory);
      log(signedFighter.name + ' was born with the exceedingly rare ' + birthrightName + ' birthright.');
    }
    grantLanistaXp(10);
    log(`${recruitData.name} signed a contract with your ludus.`);
    render();
    toast(birthrightName ? `${recruitData.name} joins your house · BIRTHRIGHT: ${birthrightName}.` : `${recruitData.name} joins your house.`);
  }

  function recruitWanderer() {
    const householdCount = state.fighters.filter((fighter) => fighter && !fighter.fallen && !fighter.freed && !fighter.executed && !fighter.retired).length;
    const capacity = maxRosterCapacity(state.upgrades);
    if (householdCount >= capacity) return toast(`Your barracks hold ${capacity} active gladiators. Expand the barracks before signing another contract.`);
    const offer = state.rareRecruitOffer;
    if (!offer || !['samurai', 'norse_raider'].includes(offer.classId)) return toast('That unusual contract is no longer available.');
    if (state.denarii < offer.cost) return toast(`You need ${offer.cost} denarii to secure this rare recruit.`);
    const combatClass = getClass(offer.classId);
    if (!combatClass) return toast('This foreign fighting discipline is unavailable.');
    state.denarii -= offer.cost;
    const fighter = {
      id: `glad-${Date.now()}-${state.fighters.length}`, name: offer.name, archetype: offer.archetype,
      classId: offer.classId, trait: offer.trait, ...combatClass.stats,
      maxHp: startingMaxHp(offer.classId), hp: startingMaxHp(offer.classId), level: 1, xp: 0,
      gear: baseGear(offer.classId), skills: [], skillPoints: 0, focus: 'technique',
      injured: 0, acuteInjury: null, scars: [], injuryHistory: [], bonds: [], practiceDays: 0, practiceSessions: 0, fallen: false, record: '0–0', exoticOrigin: offer.origin,
      recruitmentDay: state.day
    };
    state.fighters.push(profileGladiator(fighter, state.day));
    recordCareerEvent(state.fighters[state.fighters.length - 1], 'recruited', 'Joined the ludus through a rare contract from ' + offer.origin + '.');
    state.rareRecruitOffer = null;
    grantLanistaXp(20);
    log(`${fighter.name}, the ${combatClass.name}, joined the ludus. Their foreign discipline is unlike any Roman school.`);
    render();
    toast(`${fighter.name} joins your ludus as a rare ${combatClass.name}.`);
  }

  function declineWanderer() {
    if (!state.rareRecruitOffer) return;
    log(`The lanista declined the contract for ${state.rareRecruitOffer.name}. The caravan moved on.`);
    state.rareRecruitOffer = null;
    render();
  }

  function train(focus) {
    const select = document.querySelector(`[data-focus="${focus}"]`);
    const fighter = select && fighterById(select.value);
    const lesson = TRAINING[focus];
    if (!fighter || fighter.id === state.doctore.fighterId || !lesson || state.denarii < lesson.cost) return toast('Not enough denarii for this training session.');
    if (fighter[lesson.stat] >= 30) return toast(`${fighter.name} has reached the training cap for ${lesson.label.toLowerCase()}.`);
    state.denarii -= lesson.cost;
    improveFighterStat(fighter, lesson.stat);
    grantFighterXp(fighter, 12);
    grantLanistaXp(5);
    if (activeDoctore()) grantDoctoreXp(4);
    state.mythology = Mythology.recordActions(state.mythology, ['strength', 'technique', 'defense', 'agility', 'reflexes', 'endurance', 'vitality'].includes(focus) ? 'train_combat' : (focus === 'intelligence' ? 'train_tactics' : 'study'), state.day);
    log(`${fighter.name} completed ${lesson.label.toLowerCase()} drills.`);
    render();
    toast(`${fighter.name} gains +1 ${lesson.label.toLowerCase()}.`);
  }

  function acuteInjuryTreatmentCost(injury) {
    const family = injury && ACUTE_INJURY_TYPES.find((entry) => entry.id === injury.typeId);
    if (!family) return 0;
    return Math.max(5, family.treatmentBaseCost + Math.max(0, Number(injury.severity) - 1) * 4 - Math.max(0, Number(state.upgrades.medicus) || 0) * 2);
  }

  function treatFighterInjury(fighterId) {
    if (state.run) return toast('Finish or leave the active arena bout before treating an acute wound.');
    const fighter = fighterById(fighterId);
    if (!fighter || fighter.fallen || fighter.freed || fighter.executed || fighter.retired || !fighter.acuteInjury) {
      return toast('Choose an active gladiator with a recorded acute injury.');
    }
    const wound = fighter.acuteInjury;
    const family = ACUTE_INJURY_TYPES.find((entry) => entry.id === wound.typeId);
    const cost = acuteInjuryTreatmentCost(wound);
    if (!family) return toast('The medicus cannot identify this wound in the current save.');
    if (state.denarii < cost) return toast('You need ' + cost + ' denarii for ' + family.treatmentName.toLowerCase() + '.');
    const treated = window.LudusCore.treatAcuteInjury(wound, family.treatmentId);
    if (!treated) return toast('That treatment is not appropriate for this wound.');
    state.denarii -= cost;
    fighter.acuteInjury = treated.daysRemaining > 0 ? treated : null;
    fighter.injured = treated.daysRemaining;
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + 4 + wound.severity * 3);
    fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 3);
    appendInjuryHistory(fighter, 'The medicus applied ' + family.treatmentName.toLowerCase() + ' to ' + wound.name.toLowerCase() + '. Recovery was accelerated and chronic scarring risk was prevented.');
    recordCareerEvent(fighter, 'treatment', 'Medicus performed ' + family.treatmentName.toLowerCase() + ' for ' + wound.name.toLowerCase() + '.');
    log(fighter.name + ' received specialized care for ' + wound.name.toLowerCase() + '.');
    render();
    toast(family.treatmentName + ' completed. ' + (fighter.injured ? fighter.injured + ' recovery day remains.' : 'The wound has healed.'));
  }

  function scarRehabilitationCost() {
    return Math.max(16, 28 - Math.max(0, Number(state.upgrades.medicus) || 0) * 4);
  }

  function rehabilitateFighterScar(fighterId, scarIndex) {
    if (state.run) return toast('Finish or leave the active arena bout before rehabilitation.');
    const fighter = fighterById(fighterId);
    const scar = fighter && Array.isArray(fighter.scars) ? fighter.scars[scarIndex] : null;
    if (!fighter || fighter.retired || fighter.fallen || fighter.freed || fighter.executed || !scar) return toast('Choose a living gladiator with a recorded scar.');
    if (scar.rehabilitated) return toast('That old injury has already been rehabilitated.');
    const cost = scarRehabilitationCost();
    if (state.denarii < cost) return toast(`You need ${cost} denarii for a course of scar rehabilitation.`);
    const treated = rehabilitateScar(scar, state.day);
    if (!treated) return toast('The medicus could not treat that recorded injury.');
    state.denarii -= cost;
    fighter.scars[scarIndex] = treated;
    fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 4);
    fighter.injuryHistory = Array.isArray(fighter.injuryHistory) ? fighter.injuryHistory : [];
    fighter.injuryHistory.push({ day: state.day, text: `The medicus rehabilitated ${scar.name}. The mark remains, but its lasting ${scar.stat} penalty has eased.` });
    fighter.injuryHistory = fighter.injuryHistory.slice(-12);
    recordCareerEvent(fighter, 'scar_rehabilitation', 'Rehabilitated the lasting effects of ' + scar.name + '; the scar remains part of the record.');
    log(`${fighter.name} completed scar rehabilitation for ${scar.name}.`);
    render();
    toast(`${scar.name} remains part of ${fighter.name}’s story, but no longer limits their ${scar.stat}.`);
  }

  function retireFighter(id, roleId) {
    if (state.run) return toast('Finish or leave the active arena bout before retiring a gladiator.');
    const fighter = fighterById(id);
    const role = VETERAN_ROLES.find((entry) => entry.id === roleId);
    if (!fighter || !availableFighters().some((entry) => entry.id === id) || !role) return toast('That gladiator or veteran post is no longer available.');
    if (!canRetireFighter(fighter)) return toast('A gladiator needs level 10, age 38, or two scars to retire with veteran standing.');
    if (availableFighters().length <= 1) return toast('Keep at least one active gladiator in the arena roster.');
    if (veteranRoleTaken(roleId, fighter.id)) return toast('That veteran post is already occupied.');
    if (!window.confirm(`Retire ${fighter.name} as ${role.name}? This permanently ends their arena career.`)) return;
    const influence = veteranInfluence(fighter);
    fighter.retired = true;
    fighter.retirement = { day: state.day, role: roleId, influence };
    fighter.injuryHistory = Array.isArray(fighter.injuryHistory) ? fighter.injuryHistory : [];
    fighter.injuryHistory.push({ day: state.day, text: `Retired from the arena as ${role.name}. Their service influence was recorded at ${influence}.` });
    recordCareerEvent(fighter, 'retirement', 'Retired from arena combat as ' + role.name + ' with ' + influence + '/100 service influence.');
    fighter.injuryHistory = fighter.injuryHistory.slice(-12);
    fighter.loyalty = Math.min(100, (fighter.loyalty ?? 50) + 5);
    if (roleId === 'instructor') state.doctore.fighterId = fighter.id;
    else if (state.doctore.fighterId === fighter.id) state.doctore.fighterId = null;
    state.morale = Math.min(100, state.morale + 2);
    log(`${fighter.name} retired from arena combat and became ${role.name.toLowerCase()} of the ludus.`);
    render();
    toast(`${fighter.name} leaves the sand with ${influence} influence and a new role in the house.`);
  }

  function rest(id) {
    const fighter = fighterById(id);
    if (!fighter || fighter.injured > 0 || fighter.hp >= fighter.maxHp) return;
    if (state.denarii < 5) return toast('Not enough denarii to arrange a healer.');
    state.denarii -= 5;
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + 15);
    log(`${fighter.name} rested under a healer's care.`);
    render();
    toast(`${fighter.name} recovered 15 HP.`);
  }

  function buyUpgrade(id) {
    const cost = upgradeCost(state.upgrades, id);
    if (cost === null) return toast('That facility is already at maximum level.');
    if (state.denarii < cost) return toast(`You need ${cost} denarii to invest in this facility.`);
    state.denarii -= cost;
    state.upgrades[id] += 1;
    log(`${UPGRADES[id].name} improved to level ${state.upgrades[id]}.`);
    render();
    toast(`${UPGRADES[id].name} is now level ${state.upgrades[id]}.`);
  }

  function updateSetting(key, value) {
    if (!Object.prototype.hasOwnProperty.call(state.settings, key)) return;
    state.settings[key] = value;
    if (key === 'audioEnabled') {
      const result = audioController.setEnabled(Boolean(value), getAudioContextData(), state.settings);
      if (!result.ok) {
        state.settings.audioEnabled = false;
        render();
        toast(result.error || 'Audio could not be started on this device.');
        return;
      }
    }
    if (key === 'audioVolume') audioController.setVolume(value);
    render();
    toast('Preference saved.');
  }

  function motionDelay(normal, fast) {
    if (state.settings.reducedMotion) return 0;
    return state.settings.animationSpeed === 'fast' ? fast : normal;
  }

  // P6: venue weather is derived once, then frozen on the run record.
  function arenaWeather(regionId, day = state.day) {
    const calendar = window.LudusWorld.campaignDate(day);
    const base = window.LudusWorld.weatherForWeek(calendar.weekOfYear, calendar.seasonIndex, calendar.year);
    return window.LudusWorld.weatherForArena(base, regionId, calendar.seasonIndex);
  }

  function runWeather(run) {
    if (run && run.weatherId && window.LudusWorld.WEATHER[run.weatherId]) return window.LudusWorld.WEATHER[run.weatherId];
    return arenaWeather(run && run.regionId || 'rome');
  }

  function withWeather(combatant, run) {
    return window.LudusWorld.applyWeatherToCombatant(combatant, runWeather(run));
  }

  function weatherLayer(weather) {
    const id = weather && weather.id || 'clear';
    return '<div class="weather-layer weather-' + id + '" aria-hidden="true"><i class="weather-far"></i><i class="weather-near"></i><i class="weather-ground"></i></div>';
  }

  function weatherBriefing(weather, regionName, compact = false) {
    const chips = window.LudusWorld.describeWeather(weather).filter((chip) => chip.group !== 'week');
    return '<div class="weather-briefing weather-' + weather.id + (compact ? ' compact' : '') + '" role="note"><div class="weather-briefing-head"><span class="weather-glyph" aria-hidden="true">' + weather.icon + '</span><span><span class="section-kicker">ARENA CONDITIONS' + (regionName ? ' · ' + esc(regionName.toUpperCase()) : '') + '</span><strong>' + esc(weather.label) + '</strong></span></div>' +
      '<p>' + esc(compact ? weather.summary : weather.arena + ' ' + weather.summary) + '</p>' +
      (chips.length ? '<ul class="weather-chips">' + chips.map((chip) => '<li class="weather-chip ' + chip.tone + '">' + esc(chip.text) + '</li>').join('') + '</ul>' : '') + '</div>';
  }

  function startRun() {
    const opportunity = selectedArenaOpportunity();
    if (!opportunity || opportunity.status !== 'open') return toast('Choose an open weekly engagement before entering the sand.');
    const format = getCombatFormat(opportunity.formatId);
    if (format && format.id !== 'duel') return startTeamRun(format, opportunity);
    const entryCost = opportunity.entryFee;
    if (state.denarii < entryCost) return toast('You need ' + entryCost + ' denarii for this engagement.');
    const ready = availableFighters().filter((fighter) => fighter.id !== state.doctore.fighterId && fighter.injured <= 0 && fighter.hp > 0 && !fighter.fallen && !fighter.freed && !fighter.executed);
    if (!ready.length) return toast('Your eligible fighters need time to recover, or your Doctore must be reassigned before entering the arena.');
    const selected = $('#arena-fighter') && $('#arena-fighter').value;
    const fighter = fighterById(selected);
    if (!fighter || !ready.some((candidate) => candidate.id === fighter.id)) return toast('Choose a healthy champion before entering the arena.');
    const mode = getMode(opportunity.modeId);
    const region = getRegion(opportunity.regionId);
    if (state.renown < Math.max(mode.requiredRenown || 0, region.requiredRenown || 0)) return toast('Your house has not yet earned access to this engagement.');
    state.denarii -= entryCost;
    opportunity.status = 'accepted';
    state.run = {
      fighterId: selected, modeId: mode.id, regionId: region.id, weatherId: arenaWeather(region.id).id, phase: 'combat', control: 'auto', continuousCombat: true, combatTempo: {}, playerOrders: {}, combatEvents: [],
      wins: 0, specialUsed: false, lastMove: null, bloodMarks: { player: 0, enemy: 0 },
      enemy: opportunity.rivalHouseId && rivalHouseById(opportunity.rivalHouseId) ? createRivalArenaOpponent(rivalHouseById(opportunity.rivalHouseId), 0, region.id, 0) : createEnemy(mode.id, 0, region.id),
      rivalHouseId: opportunity.rivalHouseId || null,
      opportunityId: opportunity.id, opportunityRewardMultiplier: opportunity.rewardMultiplier,
      opportunityRenownMultiplier: opportunity.renownMultiplier,
      message: 'The gate rises. Your gladiator studies the opening and enters the fight.'
    };
    state.lastResult = null;
    render();
  }

  function rivalHouseById(id) {
    return (state.rivalHouses && state.rivalHouses.houses || []).find((house) => house && house.id === id) || null;
  }

  function recordRivalBoutResult(run, playerWon, encounterKey) {
    if (!run || !run.rivalHouseId || !encounterKey) return;
    run.rivalBoutRecords = Array.isArray(run.rivalBoutRecords) ? run.rivalBoutRecords : [];
    if (run.rivalBoutRecords.includes(encounterKey)) return;
    const house = rivalHouseById(run.rivalHouseId);
    if (!house) return;
    const enemies = run.teamBattle ? (run.enemies || []) : (run.enemy ? [run.enemy] : []);
    const seen = new Set();
    for (const enemy of enemies) {
      const fighterId = enemy && enemy.rivalFighterId;
      if (!fighterId || seen.has(fighterId)) continue;
      seen.add(fighterId);
      const fighter = house.roster.find((entry) => entry.id === fighterId);
      if (!fighter) continue;
      if (playerWon) {
        fighter.losses = Math.max(0, Number(fighter.losses) || 0) + 1;
        fighter.injuredWeeks = Math.max(1, Number(fighter.injuredWeeks) || 0);
        fighter.hp = Math.max(1, Math.round(fighter.maxHp * 0.55));
      } else {
        fighter.wins = Math.max(0, Number(fighter.wins) || 0) + 1;
        const ratio = Math.max(0.2, Math.min(1, Number(enemy.hp) / Math.max(1, Number(enemy.maxHp) || 1)));
        fighter.hp = Math.max(1, Math.min(fighter.maxHp, Math.round(fighter.maxHp * ratio)));
        if (ratio < 0.45) fighter.injuredWeeks = Math.max(1, Number(fighter.injuredWeeks) || 0);
      }
    }
    if (playerWon) {
      house.losses = Math.max(0, Number(house.losses) || 0) + 1;
      house.morale = Math.max(0, house.morale - 3);
      house.lastAction = 'Their arena fighters returned injured after a public defeat against your ludus.';
      house.history.unshift('Their fighters lost a public contest against your house and returned with injuries.');
    } else {
      house.wins = Math.max(0, Number(house.wins) || 0) + 1;
      house.morale = Math.min(100, house.morale + 2);
      house.lastAction = 'Their gladiators held the sand against your house and returned with a hard-earned victory.';
      house.history.unshift('Their fighters defeated your champions in a public contest.');
    }
    house.history = house.history.slice(0, 8);
    run.rivalBoutRecords.push(encounterKey);
    run.rivalBoutRecords = run.rivalBoutRecords.slice(-12);
  }

  function createRivalArenaOpponent(house, fighterIndex, regionId, boutIndex = 0) {
    if (!house || !Array.isArray(house.roster) || !house.roster.length) return null;
    const roster = house.roster;
    const fighter = roster[Math.max(0, fighterIndex) % roster.length];
    const region = getRegion(regionId);
    const progression = 1 + Math.max(0, boutIndex) * 0.06;
    const moraleFactor = 1 + ((Number(house.morale) || 50) - 50) * 0.002;
    const injured = Number(fighter.injuredWeeks || 0) > 0;
    const conditionFactor = injured ? 0.78 : 1;
    const maxHp = Math.max(1, Math.round((Number(fighter.maxHp) || 42) * (region.enemyHealth || 1) * progression * conditionFactor));
    const currentRatio = Math.max(0.45, Math.min(1, Number(fighter.hp) / Math.max(1, Number(fighter.maxHp) || 42)));
    return {
      ...fighter,
      id: 'rival-' + house.id + '-' + fighter.id + '-' + state.day + '-' + boutIndex + '-' + Math.random().toString(36).slice(2, 7),
      name: fighter.name,
      classId: fighter.classId,
      style: house.name + ' · ' + getClass(fighter.classId).name,
      hp: Math.max(1, Math.round(maxHp * currentRatio)),
      maxHp,
      strength: Math.max(1, Math.round((Number(fighter.strength) || 3) * (region.enemyStrength || 1) * progression * moraleFactor * conditionFactor)),
      defense: Math.max(0, Math.round((Number(fighter.defense) || 2) * progression)),
      boss: false, bossPhase: 0, beast: false,
      rivalHouseId: house.id, rivalFighterId: fighter.id
    };
  }

  function createTeamOpponents(format, modeId, regionId, boutIndex = 0, rivalHouse = null) {
    const poolSize = Math.max(1, getMode(modeId).enemies.length);
    const waveScale = 1 + Math.max(0, boutIndex) * 0.1;
    const boss = Boolean(format.boss) && format.enemyCount === 1;
    return Array.from({ length: format.enemyCount }, (_, index) => {
      const templateIndex = (boutIndex * format.enemyCount + index) % poolSize;
      const rivalIndex = (boutIndex * format.enemyCount + index) % Math.max(1, rivalHouse && rivalHouse.roster ? rivalHouse.roster.length : 1);
      const enemy = rivalHouse ? createRivalArenaOpponent(rivalHouse, rivalIndex, regionId, boutIndex) : createEnemy(modeId, templateIndex, regionId);
      if (!enemy) return null;
      const bossScale = boss ? 1.6 : 1;
      const maxHp = Math.max(1, Math.round((Number(enemy.maxHp) || Number(enemy.hp) || 1) * waveScale * bossScale));
      return {
        ...enemy,
        id: `arena-${state.day}-${boutIndex + 1}-${index + 1}-${Math.random().toString(36).slice(2, 8)}`,
        name: `${boss ? 'Arena Champion' : enemy.name} · ${boutIndex + 1}.${index + 1}`,
        style: boss ? `CHAMPION · ${enemy.style || 'Elite gladiator'}` : enemy.style,
        boss,
        bossPhase: boss ? 1 : 0,
        maxHp,
        hp: enemy.rivalFighterId ? Math.max(1, Math.round(maxHp * (Number(enemy.hp) / Math.max(1, Number(enemy.maxHp) || maxHp)))) : maxHp,
        strength: Math.max(1, Math.round((Number(enemy.strength) || 1) * (1 + boutIndex * 0.07) * (boss ? 1.25 : 1))),
        defense: Math.max(0, Math.round((Number(enemy.defense) || 0) * (1 + boutIndex * 0.05) * (boss ? 1.2 : 1)))
      };
    }).filter(Boolean);
  }

  function startTeamRun(format, opportunity) {
    if (!opportunity || opportunity.status !== 'open') return toast('Choose an open team engagement first.');
    const entryCost = opportunity.entryFee;
    const mode = getMode(opportunity.modeId);
    const region = getRegion(opportunity.regionId);
    if (state.denarii < entryCost) return toast('You need ' + entryCost + ' denarii for this engagement.');
    if (state.renown < Math.max(format.requiredRenown, mode.requiredRenown || 0, region.requiredRenown || 0)) return toast('Your house has not yet earned access to this engagement.');
    const ready = availableFighters().filter((fighter) => fighter.id !== state.doctore.fighterId && fighter.injured <= 0);
    const selected = state.selectedTeamIds.filter((id) => ready.some((fighter) => fighter.id === id));
    if (selected.length !== format.playerCount) return toast(`Select exactly ${format.playerCount} healthy gladiators for this match.`);
    const players = selected.map(fighterById);
    const rivalHouse = opportunity.rivalHouseId ? rivalHouseById(opportunity.rivalHouseId) : null;
    const enemies = createTeamOpponents(format, mode.id, region.id, 0, rivalHouse);
    const sides = createCombatSides(format.id, players, enemies, { doctoreId: state.doctore.fighterId });
    if (!sides.ok) return toast('The chosen teams are not eligible for this arena card.');
    state.denarii -= entryCost;
    opportunity.status = 'accepted';
    state.run = {
      teamBattle: true, formatId: format.id, playerIds: sides.activePlayerIds, enemies: sides.enemies,
      modeId: mode.id, regionId: region.id, weatherId: arenaWeather(region.id).id, opportunityId: opportunity.id, rivalHouseId: rivalHouse ? rivalHouse.id : null,
      opportunityRewardMultiplier: opportunity.rewardMultiplier, opportunityRenownMultiplier: opportunity.renownMultiplier,
      phase: 'combat', control: 'auto', continuousCombat: true, combatTempo: {}, playerOrders: {}, combatEvents: [],
      wins: 0, fighterWins: {}, arenaWeapons: [], combatVariant: format.variant || null, chariotState: format.variant === 'chariots' ? window.LudusCore.createChariotState(sides.activePlayerIds, sides.activeEnemyIds) : null, boutsTotal: Math.max(1, mode.enemies.length), playerActions: {}, specialUsed: {}, message: 'The gates rise. Your ludus enters the arena as a single fighting line.',
      animating: false, round: 1, lastDamage: []
    };
    state.lastResult = null;
    render();
  }


  function updateTitanCrucibleAvailability() {
    state.titanCrucible = state.titanCrucible || { status: 'locked', attempts: 0, completedDay: null, championId: null };
    if (state.titanCrucible.status === 'locked') {
      const houses = state.rivalHouses && state.rivalHouses.houses || [];
      if (state.renown >= 600 && houses.length === 4
        && houses.every((house) => state.renown >= Number(house.requiredRenown || 0))) {
        state.titanCrucible.status = 'available';
        log('An invitation sealed in bronze arrives: all four rival houses will enter the Grand Crucible, where a Titan waits at the centre.');
      }
    }
    return state.titanCrucible.status;
  }

  function startTitanCrucible() {
    if (state.run) return toast('Finish the current arena engagement before entering the Grand Crucible.');
    if (updateTitanCrucibleAvailability() !== 'available') return toast('The Grand Crucible is either still sealed or already conquered.');
    const entryCost = 450;
    if (state.denarii < entryCost) return toast('The Grand Crucible requires a 450 denarii entry offering.');
    const eligible = availableFighters().filter((fighter) =>
      fighter && fighter.id !== state.doctore.fighterId && fighter.hp > 0 && fighter.injured <= 0
      && !fighter.fallen && !fighter.freed && !fighter.executed && !fighter.retired
    );
    const selected = (state.selectedTitanTeamIds || []).filter((id) => eligible.some((fighter) => fighter.id === id));
    if (selected.length !== 3) return toast('Choose exactly three healthy gladiators for the Grand Crucible.');
    const houses = (state.rivalHouses && state.rivalHouses.houses || []).filter((house) =>
      house && Array.isArray(house.roster) && house.roster.length >= 2 && state.renown >= Number(house.requiredRenown || 0)
    );
    if (houses.length !== 4) return toast('All four rival houses must be present before the Crucible can open.');
    const playerFighters = selected.map(fighterById);
    const opponents = [];
    for (const house of houses) {
      const houseRosterIndexes = [0, Math.min(2, house.roster.length - 1)];
      for (const rosterIndex of houseRosterIndexes) {
        const opponent = createRivalArenaOpponent(house, rosterIndex, 'rome', 0);
        if (!opponent) continue;
        opponents.push({ ...opponent, factionId: house.id, factionName: house.name, rivalHouseId: house.id });
      }
    }
    const titan = {
      id: 'grand-crucible-central-titan',
      name: 'The Titan of the Crucible',
      classId: 'scissor',
      birthright: 'titan',
      factionId: 'central_titan',
      factionName: 'The Titan',
      style: 'CENTRAL CHAMPION · THE LAST COLOSSUS',
      boss: true,
      bossPhase: 1,
      strength: 19, technique: 11, defense: 17, agility: 5, luck: 5,
      reflexes: 8, intelligence: 8, endurance: 21, vitality: 22,
      perception: 9, discipline: 12, charisma: 10,
      maxHp: 720, hp: 720,
      gear: { ...baseGear('scissor'), weapon: 'scissorBlade' },
      skills: [], bonds: [], proficiencies: normalizeCombatProficiencies(),
      rangeBand: 1
    };
    opponents.push(titan);
    const format = getCombatFormat('free_for_all');
    const sides = createCombatSides(format.id, playerFighters, opponents, { doctoreId: state.doctore.fighterId });
    if (!sides.ok) return toast('The Crucible roster is incomplete; every house must field two fighters beside the Titan.');
    state.denarii -= entryCost;
    state.titanCrucible.attempts = Math.min(100, (Number(state.titanCrucible.attempts) || 0) + 1);
    state.titanCrucible.lastAttemptDay = state.day;
    state.run = {
      teamBattle: true,
      freeForAll: true,
      specialEvent: 'titan_crucible',
      formatId: format.id,
      playerIds: sides.activePlayerIds,
      enemies: sides.enemies,
      modeId: 'trial',
      regionId: 'rome',
      weatherId: arenaWeather('rome').id,
      phase: 'combat',
      control: hasManualControl(state.lanista.skills) ? 'manual' : 'auto',
      continuousCombat: true, combatTempo: {}, playerOrders: {}, combatEvents: [],
      wins: 0,
      fighterWins: {},
      arenaWeapons: [],
      combatVariant: null,
      boutsTotal: 1,
      playerActions: {},
      specialUsed: {},
      titanDefeatedByPlayer: false,
      message: 'THE GRAND CRUCIBLE OPENS. Four rival houses turn on one another as the Titan waits in the centre. Survive, and land the final blow on the colossus yourself.',
      animating: false,
      round: 1,
      lastDamage: []
    };
    state.lastResult = null;
    log('Three champions entered the Grand Crucible. The four rival houses and the central Titan have joined the same blood-soaked melee.');
    render();
  }

  function resolveTeamBout() {
    const run = state.run;
    if (!run || !run.teamBattle || run.phase !== 'combat' || run.animating) return;
    const fighters = run.playerIds.map(fighterById).filter(Boolean);
    const activeFighters = fighters.filter((fighter) => fighter.hp > 0 && !fighter.fallen);
    if (!activeFighters.length) return finishRun(false, 'Your ludus has no gladiators left standing.', true);
    const divineEffects = Mythology.getActiveEffects(state.mythology).effects;
    const teacher = activeDoctore();
    const combatFighters = fighters.map((fighter) => withWeather({
      ...fighter,
      discipline: Number(fighter.discipline || 0) + (divineEffects.fighterDiscipline || 0),
      lanistaSkills: state.lanista.skills,
      doctoreSkills: teacher && teacher.id !== fighter.id ? state.doctore.skills : {}
    }, run));
    run.enemies = run.enemies.map((enemy) => withWeather(enemy, run));
    const result = run.freeForAll
      ? resolveFreeForAllRound(combatFighters, run.enemies, run.playerActions || {}, Math.random, run.specialUsed || {})
      : resolveTeamRound(combatFighters, run.enemies, run.playerActions || {}, Math.random, run.specialUsed || {}, { arenaWeapons: run.arenaWeapons || [], crowdWeapons: true, variant: run.combatVariant, round: run.round || 1, chariotState: run.chariotState });
    if (!result.ok) return toast('The arena could not resolve this round. Check both lineups.');
    run.enemies = result.enemies.map((enemy) => {
      const { weatherId, weatherSlip, weatherEvasion, weatherRanged, ...persistentEnemy } = enemy;
      return persistentEnemy;
    });
    run.arenaWeapons = result.arenaWeapons || [];
    run.chariotState = result.chariotState || run.chariotState;
    run.specialUsed = result.specialUsed;
    run.lastDamage = result.damage;
    run.titanDefeatedByPlayer = Boolean(run.titanDefeatedByPlayer || result.titanDefeatedByPlayer);
    run.playerActions = {};
    run.round += 1;
    const damageByTarget = new Map();
    const newlyFallen = [];
    for (const hit of result.damage) {
      if (hit.side === 'enemies') damageByTarget.set(hit.targetId, (damageByTarget.get(hit.targetId) || 0) + hit.amount);
    }
    for (const updated of result.players) {
      const fighter = fighterById(updated.id);
      if (!fighter) continue;
      fighter.hp = Math.max(0, Math.min(fighter.maxHp, updated.hp));
      fighter.proficiencies = normalizeCombatProficiencies(updated.proficiencies);
      fighter.rangedState = updated.rangedState ? { ...updated.rangedState } : null;
      fighter.gear = updated.gear && typeof updated.gear === 'object' ? { ...updated.gear } : fighter.gear;
      if (updated.disarmedWeapon) fighter.disarmedWeapon = updated.disarmedWeapon;
      const received = damageByTarget.get(fighter.id) || 0;
      if (received >= 3 && fighter.hp > 0) receiveAcuteInjury(fighter, received);
      if (fighter.hp <= 0 && !fighter.fallen) {
        fighter.fallen = true;
        newlyFallen.push(fighter);
        window.LudusCore.applyGladiatorEvent(fighter, 'arena_death', 1);
        state.mythology = Mythology.recordActions(state.mythology, ['honor_fallen'], state.day);
        state.morale = Math.max(0, state.morale - 18);
        state.renown = Math.max(0, state.renown - 5);
        log(`${fighter.name} has fallen in the team arena. The ludus mourns a lost champion.`);
      }
    }
    for (const fallen of newlyFallen) {
      const partnerIds = [...new Set((fallen.bonds || []).map((bond) => bond && bond.partnerId).filter(Boolean))];
      for (const partnerId of partnerIds) {
        const partner = fighters.find((fighter) => fighter.id === partnerId && !fighter.fallen && !fighter.freed && !fighter.executed);
        if (partner) window.LudusCore.applyBondEvent(fallen, partner, 'partner_death', state.day);
      }
    }
    const bossTransitions = [];
    for (const enemy of run.enemies) {
      if (!enemy.boss || enemy.hp <= 0) continue;
      const healthRatio = enemy.hp / Math.max(1, enemy.maxHp);
      const targetPhase = healthRatio <= 0.3 ? 3 : healthRatio <= 0.65 ? 2 : 1;
      const currentPhase = Math.max(1, Math.floor(Number(enemy.bossPhase) || 1));
      for (let phase = currentPhase + 1; phase <= targetPhase; phase += 1) {
        enemy.bossPhase = phase;
        if (phase === 2) {
          enemy.strength += 2;
          enemy.defense += 1;
          enemy.style = 'CHAMPION · BLOODIED RESOLVE';
          bossTransitions.push(`${enemy.name} enters Bloodied Resolve. Its guard tightens and its attacks grow heavier.`);
        } else if (phase === 3) {
          enemy.strength += 3;
          enemy.defense += 2;
          enemy.style = 'CHAMPION · LAST STAND';
          bossTransitions.push(`${enemy.name} enters its Last Stand. The champion fights with desperate force.`);
        }
      }
    }
    run.message = [result.logs.join(' '), ...bossTransitions].filter(Boolean).join(' ');
    if (run.freeForAll) {
      const recordHouseConsequences = (playerWon) => {
        for (const house of (state.rivalHouses && state.rivalHouses.houses) || []) {
          const members = run.enemies.filter((enemy) => enemy && enemy.rivalHouseId === house.id && enemy.rivalFighterId);
          if (!members.length) continue;
          let knockedOut = 0;
          for (const enemy of members) {
            const rivalFighter = house.roster.find((entry) => entry.id === enemy.rivalFighterId);
            if (!rivalFighter) continue;
            const ratio = Math.max(0, Math.min(1, Number(enemy.hp) / Math.max(1, Number(enemy.maxHp) || 1)));
            rivalFighter.hp = Math.max(1, Math.round(rivalFighter.maxHp * (ratio > 0 ? ratio : 0.22)));
            if (enemy.hp <= 0) {
              knockedOut += 1;
              rivalFighter.losses = Math.max(0, Number(rivalFighter.losses) || 0) + 1;
              rivalFighter.injuredWeeks = Math.max(Number(rivalFighter.injuredWeeks) || 0, 2);
            }
          }
          if (knockedOut) house.losses = Math.max(0, Number(house.losses) || 0) + knockedOut;
          house.morale = Math.max(0, Math.min(100, Number(house.morale) + (playerWon ? -10 : -4)));
          const eventText = playerWon
            ? 'The Grand Crucible ended with your house standing. Their champions were carried from the sand.'
            : 'The Grand Crucible cost the house fighters and prestige; the survivors are recovering.';
          house.lastAction = eventText;
          house.history.unshift(eventText);
          house.history = house.history.slice(0, 8);
        }
        state.rivalHouses.history.unshift({
          weekKey: 'W' + window.LudusWorld.campaignDate(state.day).weekOfYear,
          houseId: 'grand_crucible',
          text: playerWon ? 'Your house survived the Grand Crucible and personally slew its central Titan.' : 'The Grand Crucible claimed fighters from every house; the Titan remains undefeated by your ludus.'
        });
        state.rivalHouses.history = state.rivalHouses.history.slice(0, 24);
      };

      if (result.outcome === 'players_win') {
        if (!run.titanDefeatedByPlayer) {
          recordHouseConsequences(false);
          finishRun(false, 'The other factions have fallen, but the Titan was slain by a rival house. You survived the melee, yet the Crucible has not granted your ludus the Titan-Slayer mark.');
          return;
        }
        const champion = activeFighters.slice().sort((a, b) => fighterHealth(b) - fighterHealth(a))[0] || activeFighters[0];
        recordHouseConsequences(true);
        state.titanCrucible.status = 'defeated';
        state.titanCrucible.completedDay = state.day;
        state.titanCrucible.championId = champion ? champion.id : null;
        state.denarii += 3500;
        state.renown += 650;
        state.morale = Math.min(100, state.morale + 20);
        state.wins += 1;
        for (const fighter of activeFighters) {
          grantFighterXp(fighter, 160);
          run.fighterWins[fighter.id] = Math.max(0, Number(run.fighterWins[fighter.id]) || 0) + 1;
        }
        for (let i = 0; i < activeFighters.length; i += 1) {
          for (let j = i + 1; j < activeFighters.length; j += 1) {
            window.LudusCore.applyBondEvent(activeFighters[i], activeFighters[j], 'shared_victory', state.day);
          }
        }
        if (champion) {
          champion.trait = 'Titan-Slayer';
          recordCareerEvent(champion, 'legendary_victory', 'Personally slew the Titan at the centre of the Grand Crucible and became the first champion of the united houses.');
        }
        for (const fighter of activeFighters) {
          if (fighter !== champion) recordCareerEvent(fighter, 'legendary_victory', 'Survived the Grand Crucible and fought beside the gladiator who personally slew the Titan.');
        }
        grantLanistaXp(120);
        state.mythology = Mythology.recordActions(state.mythology, ['honorable_victory', 'arena_champion'], state.day);
        finishRun(true, 'THE TITAN HAS FALLEN. Your ludus outlasted all four rival houses and struck the final blow on the central colossus. The house claims 3,500 denarii, 650 renown, +20 morale, a permanent Titan-Slayer champion, and the rare Titan birthright is now possible in future contracts.');
        return;
      }
      if (result.outcome === 'enemies_win') {
        recordHouseConsequences(false);
        finishRun(false, 'The Grand Crucible swallows your formation. The surviving rival houses leave with the glory; the Titan remains an undefeated centrepiece.');
        return;
      }
      render();
      return;
    }
    if (result.outcome === 'players_win') {
      run.wins += 1;
      if (run.rivalHouseId) recordRivalBoutResult(run, true, 'team-' + run.wins);
      state.mythology = Mythology.recordActions(state.mythology, 'honorable_victory', state.day);
      const reward = Math.round(boutReward(run.modeId, run.wins, run.regionId, state.lanista.skills, activeFighters[0]) * getCombatFormat(run.formatId).rewardMultiplier);
      const renown = Math.round(boutRenown(run.modeId, run.wins, run.regionId, state.lanista.skills, activeFighters[0]) * getCombatFormat(run.formatId).rewardMultiplier);
      state.denarii += reward;
      state.renown += renown;
      for (const fighter of activeFighters) {
        grantFighterXp(fighter, 25);
        run.fighterWins[fighter.id] = Math.max(0, Number(run.fighterWins[fighter.id]) || 0) + 1;
      }
      grantLanistaXp(12);
      for (let i = 0; i < activeFighters.length; i += 1) {
        for (let j = i + 1; j < activeFighters.length; j += 1) window.LudusCore.applyBondEvent(activeFighters[i], activeFighters[j], 'shared_victory', state.day);
      }
      run.phase = 'between';
      run.message += ` Wave ${run.wins}/${run.boutsTotal} cleared. Your gladiators hold the sand; the ludus earns ${reward} denarii.`;
    } else if (result.outcome === 'enemies_win') {
      finishRun(false, `The enemy line overwhelms your team after ${run.round - 1} rounds. The survivors are carried back to the ludus.`);
      return;
    }
    render();
  }

  function renderTeamCombat() {
    const run = state.run;
    const format = getCombatFormat(run.formatId);
    const region = getRegion(run.regionId);
    const players = run.playerIds.map(fighterById).filter(Boolean);
    const disabled = run.animating ? 'disabled' : '';
    const manual = run.control === 'manual';
    const livingEnemies = run.enemies.filter((enemy) => enemy.hp > 0);
    const engagementDistance = (left, right) => {
      const key = [String(left), String(right)].sort().join('::');
      const distance = run.combatTempo && run.combatTempo.engagements && run.combatTempo.engagements[key]
        ? Number(run.combatTempo.engagements[key].distance) : null;
      return Number.isFinite(distance) ? ['CLOSE', 'ENGAGED', 'LONG', 'EXTREME'][Math.max(0, Math.min(3, Math.round(distance) - 1))] : 'MEASURING';
    };
    const impactRecords = Array.isArray(run.lastDamage) ? run.lastDamage : [];
    const combatMoments = Array.isArray(run.combatEvents) ? run.combatEvents : [];
    const combatantImpactClass = (id) => {
      const dealt = impactRecords.some((hit) => hit.sourceId === id && Number(hit.amount) > 0)
        || combatMoments.some((event) => event.actorId === id && ['hit', 'technique-hit', 'feint-hit', 'ranged-hit'].includes(event.type));
      const received = impactRecords.some((hit) => hit.targetId === id && Number(hit.amount) > 0)
        || combatMoments.some((event) => event.targetId === id && ['hit', 'technique-hit', 'feint-hit', 'stagger', 'fall'].includes(event.type));
      const evaded = impactRecords.some((hit) => hit.targetId === id && hit.evaded)
        || combatMoments.some((event) => event.targetId === id && event.type === 'evade');
      const parrying = combatMoments.some((event) => event.actorId === id && event.type === 'parry');
      const riposting = combatMoments.some((event) => event.actorId === id && event.type === 'school-riposte');
      const staggered = combatMoments.some((event) => event.targetId === id && event.type === 'stagger');
      const disarming = combatMoments.some((event) => event.type === 'disarm' && event.actorId === id);
      const disarmed = combatMoments.some((event) => event.type === 'disarm' && event.targetId === id);
      const chainDragged = combatMoments.some((event) =>
        (event.type === 'chain-yank' && (event.targetId === id || event.linkedTargetId === id))
        || (event.type === 'chain-spill' && event.targetId === id)
      );
      const chariotActing = combatMoments.some((event) => event.type === 'chariot-maneuver' && event.actorId === id);
      const chariotHit = combatMoments.some((event) => event.type === 'chariot-collision' && event.targetId === id);
      const chariotOverturned = combatMoments.some((event) => event.type === 'chariot-overturn' && event.targetId === id);
      return [
        dealt ? 'combatant-striking' : '',
        received ? 'combatant-hit' : '',
        evaded ? 'combatant-evading' : '',
        parrying ? 'combatant-parrying' : '',
        riposting ? 'combatant-riposting' : '',
        staggered ? 'combatant-staggered' : '',
        disarming ? 'combatant-disarming' : '',
        disarmed ? 'combatant-disarmed' : '',
        chainDragged ? 'combatant-chain-dragged' : '',
        chariotActing ? 'combatant-chariot-driving' : '',
        chariotHit ? 'combatant-chariot-hit' : '',
        chariotOverturned ? 'combatant-chariot-overturned' : ''
      ].filter(Boolean).join(' ');
    };
    const combatantPose = (impactClass, hp, tempo = {}) => {
      if (Number(hp) <= 0) return 'idle';
      if (impactClass.includes('combatant-parrying')) return 'parry';
      if (impactClass.includes('combatant-riposting')) return 'riposte';
      if (impactClass.includes('combatant-striking')) return 'strike';
      if (impactClass.includes('combatant-evading')) return 'evade';
      if (impactClass.includes('combatant-hit') || impactClass.includes('combatant-staggered')
        || impactClass.includes('combatant-chain-dragged') || impactClass.includes('combatant-chariot-hit')) return 'hit';
      if (tempo.guardActive) return 'guard';
      return 'idle';
    };
    const stageList = Array.from({ length: run.boutsTotal }, (_, index) => `<div class="stage-row ${index < run.wins ? 'cleared' : index === run.wins ? 'current' : ''}"><span class="stage-number">${index < run.wins ? '✓' : index + 1}</span><span><strong>Team wave ${index + 1}</strong><small>${index < run.wins ? 'Cleared' : index === run.wins ? 'Awaiting the next bout' : 'Ahead on the card'}</small></span></div>`).join('');
    const chariotStatus = run.combatVariant === 'chariots' && run.chariotState
      ? '<div class="chariot-status"><strong>YOUR CHARIOT</strong><span>Frame ' + run.chariotState.players.integrity + '% · Horse stamina ' + run.chariotState.players.horseStamina + '% · Handling ' + run.chariotState.players.handling + '% · Speed ' + run.chariotState.players.speed + '/5</span><span class="chariot-horses">TEAM: ' + ((run.chariotState.players.horses && run.chariotState.players.horses.horses) || []).map((horse) => esc(horse.name) + ' · END ' + horse.endurance + ' / SPD ' + horse.speed + ' / STR ' + horse.strength + ' / TMP ' + horse.temperament).join(' · ') + ' · BOND ' + ((run.chariotState.players.horses && run.chariotState.players.horses.bond) || 50) + '</span><span class="chariot-track">TRACK: ' + esc((run.chariotState.track && run.chariotState.track.name) || 'Unknown') + ' · CREW: ' + esc((run.chariotState.players.crew && run.chariotState.players.crew.supportRole) || 'spotter') + '</span><small>' + (run.chariotState.players.overturned ? 'OVERTURNED · DRIVER MUST RIGHT THE CHARIOT' : run.chariotState.players.disabled ? 'DISABLED · CONTINUE ON FOOT' : 'DRIVER: ' + esc((players.find((fighter) => fighter.id === run.chariotState.players.driverId) || {}).name || 'Unknown')) + '</small></div>'
      : '';
    const variantBanner = run.combatVariant === 'chained'
      ? '<div class="combat-variant-banner chained-banner"><strong>⛓ THE CHAIN GANG</strong><span>Pairs are shackled together. A strike can drag a partner into danger.</span></div>'
      : run.combatVariant === 'chariots'
        ? '<div class="combat-variant-banner chariot-banner"><strong>🐎 CHARIOT CLASH</strong><span>Control the reins, build speed, brake, and risk a collision or overturn. The opposing driver adapts.</span><div class="chariot-silhouette" aria-hidden="true">🐎 🐎 ━━━ 🛞</div></div>'
        : '';
    const playerCards = players.map((fighter) => {
      const action = (run.playerOrders && run.playerOrders[fighter.id]) || run.playerActions[fighter.id];
      const techniqueClass = activeTechniqueSchool(fighter);
      const isChariotDriver = run.combatVariant === 'chariots' && run.chariotState && run.chariotState.players.driverId === fighter.id;
      const chariotOrders = isChariotDriver ? (run.chariotState.players.disabled ? [] : run.chariotState.players.overturned ? ['right-chariot'] : ['steer', 'charge', 'brake']) : [];
      const rangedWeapon = EQUIPMENT[fighter.gear && fighter.gear.weapon];
      const rangedState = fighter.rangedState || window.LudusCore.createRangedState(fighter);
      const isRanged = rangedWeapon && ['bow', 'crossbow'].includes(rangedWeapon.weaponType);
      const rangedMoves = isRanged ? (rangedWeapon.weaponType === 'crossbow' ? [rangedState && rangedState.loaded ? 'shoot' : 'reload'] : ['shoot']) : [];
      const choices = (run.combatVariant === 'chariots' ? ['strike', 'guard', 'feint', 'technique', 'disarm', ...rangedMoves, ...chariotOrders] : run.combatVariant === 'chained' ? ['strike', 'guard', 'feint', 'technique', 'disarm', ...rangedMoves, 'advance', 'retreat', 'chain-yank'] : ['strike', 'guard', 'feint', 'technique', 'disarm', ...rangedMoves, 'advance', 'retreat']).map((move) => `<button class="button-secondary" data-action="team-set-action" data-fighter="${esc(fighter.id)}" data-move="${move}" ${disabled || !manual || fighter.hp <= 0 || (move === 'technique' && run.specialUsed[fighter.id]) || (move === 'shoot' && rangedState && rangedState.ammo <= 0) || (move === 'reload' && rangedState && rangedState.ammo <= 0) ? 'disabled' : ''}>${move === 'technique' ? esc(techniqueClass.technique) : move === 'pickup' ? 'PICK UP ARMS' : move === 'chain-yank' ? 'YANK CHAIN' : move === 'right-chariot' ? 'RIGHT CHARIOT' : move === 'shoot' ? 'FIRE' : move === 'reload' ? 'RELOAD' : move === 'advance' ? 'ADVANCE' : move === 'retreat' ? 'RETREAT' : move.toUpperCase()}</button>`).join('');
      const selectedTargetId = action && action.targetId && livingEnemies.some((enemy) => enemy.id === action.targetId) ? action.targetId : livingEnemies[0] && livingEnemies[0].id;
      const selectedDistance = selectedTargetId ? engagementDistance(fighter.id, selectedTargetId) : '—';
      const targetPicker = `<label class="team-target-picker">TARGET <select data-target-fighter="${esc(fighter.id)}" ${!manual || fighter.hp <= 0 || !livingEnemies.length ? 'disabled' : ''}>${livingEnemies.map((enemy) => `<option value="${esc(enemy.id)}" ${action && action.targetId === enemy.id ? 'selected' : ''}>${esc(enemy.name)}</option>`).join('')}</select></label>`;
      return `<article class="team-combatant school-${fighter.classId} ${fighter.hp <= 0 ? 'fallen' : ''} ${combatantImpactClass(fighter.id)}"><div class="team-combatant-art">${fighterSprite('player', fighter.classId, fighter.hp < fighter.maxHp || fighter.injured > 0, fighter.gear, fighter.id, fighter.birthright)}</div><div class="team-combatant-heading"><strong>${esc(fighter.name)}</strong><span>LV ${fighter.level} · ${esc(getClass(fighter.classId).name)}${fighter.birthright ? ' · ' + esc(getBirthright(fighter.birthright)?.name || fighter.birthright).toUpperCase() : ''}${isChariotDriver ? ' · CHARIOT DRIVER' : ''}</span></div><div class="meter"><i style="width:${fighterHealth(fighter)}%"></i></div><small>${fighter.hp}/${fighter.maxHp} HP · ${fighter.injured ? `WOUNDED · ${fighter.injured} DAYS` : 'FIT'}${fighter.disarmedWeapon ? ' · DISARMED' : ''}${rangedState ? ` · ${rangedState.ammo} ${rangedState.weaponType === 'crossbow' ? 'BOLTS' : 'ARROWS'}${rangedState.weaponType === 'crossbow' && !rangedState.loaded ? ' · UNLOADED' : ''}` : ''}</small><div class="combat-tempo"><div class="tempo-meter"><i style="width:${Math.round(((run.combatTempo && run.combatTempo[fighter.id] ? run.combatTempo[fighter.id].stamina / Math.max(1,run.combatTempo[fighter.id].maxStamina) : 1))*100)}%"></i></div><small>STAMINA ${Math.round(100 * (run.combatTempo && run.combatTempo[fighter.id] ? run.combatTempo[fighter.id].stamina / Math.max(1, run.combatTempo[fighter.id].maxStamina) : 1))}% · PACE ×${(run.combatTempo && run.combatTempo[fighter.id] && run.combatTempo[fighter.id].pace || 1).toFixed(2)} · BAL ${Math.round(run.combatTempo && run.combatTempo[fighter.id] ? run.combatTempo[fighter.id].balance : 100)} · ${run.combatTempo && run.combatTempo[fighter.id] && run.combatTempo[fighter.id].guardActive ? 'GUARDING' : run.combatTempo && run.combatTempo[fighter.id] && run.combatTempo[fighter.id].recovery > 0.05 ? 'RECOVERING' : 'READY'} · COMBO ×${run.combatTempo && run.combatTempo[fighter.id] ? run.combatTempo[fighter.id].combo : 0}</small></div>${targetPicker}<div class="team-action-row">${choices}</div>${(run.arenaWeapons || []).length ? `<small class="arena-loot">ARMS IN THE SAND: ${(run.arenaWeapons || []).map((item) => esc((EQUIPMENT[item.weaponId] || {}).name || item.weaponId)).join(' · ')}</small>` : ''}<small class="team-action-state">${action ? `ORDER: ${esc(action.move.toUpperCase())}` : 'AI INTENT · ADAPTING'} · RANGE ${selectedDistance}</small></article>`;
    }).join('');
    const renderEnemyCard = (enemy) => `<article class="team-combatant enemy school-${enemy.classId || 'secutor'} ${enemy.hp <= 0 ? 'fallen' : ''} ${combatantImpactClass(enemy.id)}"><div class="team-combatant-art">${fighterSprite('enemy', enemy.classId || 'secutor', enemy.hp < enemy.maxHp, { ...(enemy.gear || {}), disarmedWeapon: enemy.disarmedWeapon }, enemy.id || enemy.name)}</div><div class="team-combatant-heading"><strong>${esc(enemy.name)}</strong><span>${esc(enemy.birthright === 'titan' ? 'THE CENTRAL TITAN · COLOSSUS' : enemy.boss ? `BOSS · PHASE ${enemy.bossPhase || 1}` : enemy.style || 'Arena opponent')}</span></div><div class="meter"><i style="width:${Math.max(0, Math.round(enemy.hp / Math.max(1, enemy.maxHp) * 100))}%"></i></div><small>${Math.max(0, enemy.hp)}/${enemy.maxHp} HP · ${['CLOSE', 'ENGAGED', 'LONG', 'EXTREME'][Math.max(0, Math.min(3, (enemy.rangeBand || 1) - 1))]} RANGE${enemy.disarmedWeapon ? ' · DISARMED' : ''}</small><div class="combat-tempo enemy-tempo"><div class="tempo-meter"><i style="width:${Math.round(((run.combatTempo && run.combatTempo[enemy.id] ? run.combatTempo[enemy.id].stamina / Math.max(1,run.combatTempo[enemy.id].maxStamina) : 1))*100)}%"></i></div><small>STAMINA ${Math.round(100 * (run.combatTempo && run.combatTempo[enemy.id] ? run.combatTempo[enemy.id].stamina / Math.max(1, run.combatTempo[enemy.id].maxStamina) : 1))}% · ${run.combatTempo && run.combatTempo[enemy.id] && run.combatTempo[enemy.id].guardActive ? 'GUARDING' : run.combatTempo && run.combatTempo[enemy.id] && run.combatTempo[enemy.id].recovery > 0.05 ? 'RECOVERING' : 'READY'}</small></div></article>`;
    const titanEnemy = run.freeForAll ? run.enemies.find((enemy) => enemy.birthright === 'titan' && enemy.factionId === 'central_titan') : null;
    const titanCenterCard = titanEnemy
      ? '<div class="ffa-titan-center"><div class="section-kicker">THE COLOSSUS · CENTRE OF THE SAND</div>' + renderEnemyCard(titanEnemy) + '</div>'
      : '';
    const ffaGroups = new Map();
    if (run.freeForAll) {
      for (const enemy of run.enemies.filter((entry) => entry !== titanEnemy)) {
        const key = enemy.factionId || 'unknown';
        if (!ffaGroups.has(key)) ffaGroups.set(key, { name: enemy.factionName || enemy.style || 'Rival house', members: [] });
        ffaGroups.get(key).members.push(enemy);
      }
    }
    const enemyCards = run.freeForAll
      ? '<div class="ffa-rival-groups">' + [...ffaGroups.entries()].map(([id, group]) => '<section class="ffa-faction-group" data-faction="' + esc(id) + '"><div class="ffa-faction-heading">' + esc(group.name) + '</div>' + group.members.map(renderEnemyCard).join('') + '</section>').join('') + '</div>'
      : run.enemies.map(renderEnemyCard).join('');

    // Spatial staging is presentation-only: each token reads the live pairwise
    // engagement distance from the continuous resolver and eases across the sand.
    const arenaPairDistance = (left, right) => {
      const key = [String(left.id), String(right.id)].sort().join('::');
      const entry = run.combatTempo && run.combatTempo.engagements && run.combatTempo.engagements[key];
      const distance = entry ? Number(entry.distance) : NaN;
      if (Number.isFinite(distance)) return Math.max(1, Math.min(4, distance));
      return Math.max(1, Math.min(4, Number(right.rangeBand) || Number(left.rangeBand) || 2));
    };
    const arenaTokenPosition = (fighter, side, index, count, action = null) => {
      const opponents = (side === 'player' ? run.enemies : players).filter((entry) => entry.hp > 0);
      const recentTarget = [...combatMoments].reverse().find((event) => event.actorId === fighter.id && event.targetId);
      const preferredTargetId = (action && action.targetId) || (recentTarget && recentTarget.targetId);
      let opponent = opponents.find((entry) => entry.id === preferredTargetId) || null;
      if (!opponent && opponents.length) {
        opponent = opponents.reduce((best, entry) => (
          !best || arenaPairDistance(fighter, entry) < arenaPairDistance(fighter, best) ? entry : best
        ), null);
      }
      const distance = opponent ? arenaPairDistance(fighter, opponent) : 2;
      const isTitan = run.freeForAll && fighter === titanEnemy;
      let x;
      let y;
      if (run.freeForAll && side === 'player') {
        x = 22 + index * 11;
        y = 72 + (index % 2) * 12;
      } else if (run.freeForAll && isTitan) {
        x = 50;
        y = 46;
      } else if (run.freeForAll) {
        const angle = Math.PI * 2 * (index / Math.max(1, count)) - Math.PI / 2;
        x = 50 + Math.cos(angle) * 31;
        y = 50 + Math.sin(angle) * 31;
      } else {
        x = side === 'player' ? 21 + (4 - distance) * 7 : 79 - (4 - distance) * 7;
        const spread = Math.min(64, Math.max(18, (count - 1) * 18));
        y = count <= 1 ? 50 : 50 - spread / 2 + index * (spread / (count - 1));
      }
      return { x, y, distance, opponent };
    };
    const makeArenaToken = (fighter, side, index, count) => {
      const action = side === 'player'
        ? ((run.playerOrders && run.playerOrders[fighter.id]) || (run.playerActions && run.playerActions[fighter.id]))
        : null;
      const { x, y, distance } = arenaTokenPosition(fighter, side, index, count, action);
      const isTitan = run.freeForAll && fighter === titanEnemy;
      const hp = Math.max(0, Number(fighter.hp) || 0);
      const maxHp = Math.max(1, Number(fighter.maxHp) || 1);
      const health = Math.max(0, Math.min(100, Math.round(hp / maxHp * 100)));
      const tempo = run.combatTempo && run.combatTempo[fighter.id] || {};
      const stateLabel = hp <= 0 ? 'DOWN' : tempo.guardActive ? 'GUARD' : tempo.recovery > 0.05 ? 'RECOVER' : action ? action.move.toUpperCase() : 'AUTONOMOUS';
      const fighterClass = fighter.classId || 'secutor';
      const impactClass = combatantImpactClass(fighter.id);
      const pose = combatantPose(impactClass, hp, tempo);
      const contactFx = hp <= 0 ? '' : impactClass.includes('combatant-parrying')
        ? 'parry'
        : (impactClass.includes('combatant-hit') || impactClass.includes('combatant-staggered')
          || impactClass.includes('combatant-chain-dragged') || impactClass.includes('combatant-chariot-hit'))
          ? 'hit' : '';
      const sprite = fighterSprite(
        side === 'player' ? 'player' : 'enemy',
        fighterClass,
        hp < maxHp || Boolean(fighter.injured),
        side === 'enemy' ? { ...(fighter.gear || {}), disarmedWeapon: fighter.disarmedWeapon } : fighter.gear,
        fighter.id || fighter.name,
        fighter.birthright,
        pose
      );
      const name = esc(fighter.name);
      const range = ['CLOSE', 'ENGAGED', 'LONG', 'EXTREME'][Math.max(0, Math.min(3, Math.round(distance) - 1))];
      const cartSide = side === 'player' ? 'players' : 'enemies';
      const cart = run.combatVariant === 'chariots' && run.chariotState ? run.chariotState[cartSide] : null;
      const isChariotDriver = Boolean(cart && cart.driverId === fighter.id);
      const cartMembers = side === 'player' ? players : run.enemies;
      const supportFighter = cart && cart.crew && cart.crew.supportId
        ? cartMembers.find((member) => member.id === cart.crew.supportId) || null
        : null;
      const isChariotSupport = Boolean(supportFighter && supportFighter.id === fighter.id);
      if (isChariotSupport) return '';
      const supportStateClass = supportFighter ? combatantImpactClass(supportFighter.id) : '';
      const supportTempo = supportFighter && run.combatTempo && run.combatTempo[supportFighter.id] || {};
      const supportPose = supportFighter ? combatantPose(supportStateClass, supportFighter.hp, supportTempo) : 'idle';
      const supportSprite = isChariotDriver && supportFighter
        ? fighterSprite(
          side === 'player' ? 'player' : 'enemy',
          supportFighter.classId || 'secutor',
          supportFighter.hp < supportFighter.maxHp || Boolean(supportFighter.injured),
          side === 'enemy' ? { ...(supportFighter.gear || {}), disarmedWeapon: supportFighter.disarmedWeapon } : supportFighter.gear,
          supportFighter.id,
          supportFighter.birthright,
          supportPose
        )
        : '';
      const cartSpeed = cart ? Math.max(0, Math.min(5, Number(cart.speed) || 0)) : 0;
      const cartMotion = Math.max(.7, Math.min(1.45, .7 + cartSpeed * .15));
      const chariotRig = isChariotDriver ? `
        <div class="team-chariot-rig ${cart.overturned ? 'is-overturned' : ''} ${cart.disabled ? 'is-disabled' : ''} ${side === 'enemy' ? 'faces-left' : 'faces-right'}" style="--cart-motion:${cartMotion.toFixed(2)}">
          <svg viewBox="0 0 250 142" role="img" aria-label="Two-horse Roman chariot" focusable="false">
            <defs><linearGradient id="cartBronze-${side}" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#e2c184"/><stop offset=".48" stop-color="#9c6535"/><stop offset="1" stop-color="#513523"/></linearGradient></defs>
            <g class="team-chariot-horses">
              <g class="team-chariot-horse horse-near">
                <path d="M125 61 Q137 41 153 40 L165 28 Q174 24 178 31 L174 45 L188 51 L191 60 L179 63 L171 55 Q158 60 148 72 L134 80 L120 77Z" fill="#6c4934" stroke="#211912" stroke-width="4" stroke-linejoin="round"/>
                <path d="M162 33 Q174 25 183 32 L190 40 L180 44 L173 40" fill="none" stroke="#d1b184" stroke-width="3"/>
                <path d="M132 74 L128 105 L121 126 L129 128 L142 104 L148 83 M158 62 L165 91 L164 121 L173 124 L178 91 L171 56" fill="none" stroke="#38251b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M127 126L121 130 M169 122L164 129" stroke="#2c2119" stroke-width="5" stroke-linecap="round"/>
                <path d="M130 48 Q115 35 119 29" fill="none" stroke="#39271d" stroke-width="5" stroke-linecap="round"/>
              </g>
              <g class="team-chariot-horse horse-far" opacity=".88" transform="translate(-8 -24) scale(.94)">
                <path d="M125 61 Q137 41 153 40 L165 28 Q174 24 178 31 L174 45 L188 51 L191 60 L179 63 L171 55 Q158 60 148 72 L134 80 L120 77Z" fill="#b08a5e" stroke="#392a1d" stroke-width="4" stroke-linejoin="round"/>
                <path d="M162 33 Q174 25 183 32 L190 40 L180 44 L173 40" fill="none" stroke="#ead1a2" stroke-width="3"/>
                <path d="M132 74 L128 105 L121 126 L129 128 L142 104 L148 83 M158 62 L165 91 L164 121 L173 124 L178 91 L171 56" fill="none" stroke="#4b3524" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M130 48 Q115 35 119 29" fill="none" stroke="#59402b" stroke-width="5" stroke-linecap="round"/>
              </g>
              <path d="M178 53 L203 65 L201 78 L188 78 M177 60 L202 72" fill="none" stroke="#c9a46b" stroke-width="3"/>
            </g>
            <g class="team-chariot-frame">
              <path d="M27 73 L111 73 L105 95 L40 95Z" fill="url(#cartBronze-${side})" stroke="#211912" stroke-width="5"/>
              <path d="M34 72 L43 49 L96 49 L108 73" fill="#6c4932" stroke="#2a1c14" stroke-width="5" stroke-linejoin="round"/>
              <path d="M39 52 L100 52 M46 61 L91 61" stroke="#e1c18b" stroke-width="3" opacity=".8"/>
              <path d="M34 74 L23 91 L25 97 L111 97 L117 87" fill="none" stroke="#b88b53" stroke-width="5"/>
              <circle class="team-chariot-wheel" cx="69" cy="104" r="25" fill="#302018" stroke="#d3ad72" stroke-width="6"/>
              <circle cx="69" cy="104" r="5" fill="#d7bc89"/>
              <path d="M69 81V127 M46 104H92 M52 87L86 121 M86 87L52 121" stroke="#c69d64" stroke-width="3"/>
              <path d="M26 76L10 63 M111 77L125 68" stroke="#c9a46b" stroke-width="4"/>
              <path d="M104 79L127 65" stroke="#d5b77f" stroke-width="2"/>
            </g>
            <path class="team-chariot-dust" d="M10 112 Q-2 105 2 96 M18 123 Q3 120 0 110 M20 96 Q9 87 8 78" fill="none" stroke="#ead0a0" stroke-width="5" stroke-linecap="round"/>
          </svg>
          <div class="team-chariot-riders"><div class="team-chariot-support-rider ${supportStateClass}">${supportSprite}</div></div>
        </div>` : '';
      const rigState = isChariotDriver
        ? (cart.overturned ? 'OVERTURNED' : cart.disabled ? 'WRECKED' : 'PACE ' + cartSpeed.toFixed(1) + '/5')
        : stateLabel;
      const rigClass = isChariotDriver ? 'is-chariot-driver' : '';
      return '<div class="team-arena-token team-arena-token-' + side + ' ' + rigClass + ' ' +
        (hp <= 0 ? 'fallen ' : '') + (isTitan ? 'is-titan ' : '') +
        impactClass +
        '" data-fighter-id="' + esc(fighter.id) +
        '" aria-label="' + name + ', ' + rigState + ', ' + range +
        '" style="--token-x:' + x.toFixed(1) + '%;--token-y:' + y.toFixed(1) +
        '%;--token-z:' + Math.round(y) + ';--token-scale:' + (isTitan ? '1.42' : '1') + '">' +
        '<div class="team-arena-token-sprite">' + chariotRig + sprite +
        (contactFx ? '<span class="team-combat-impact-fx ' + contactFx + '" aria-hidden="true"></span>' : '') +
        '</div>' +
        '<div class="team-arena-token-info"><strong>' + name + '</strong>' +
        '<span>' + esc(rigState) + ' · ' + range + '</span>' +
        (isChariotDriver ? '<small class="team-chariot-token-readout">HORSES ' + Math.round(Number(cart.horseStamina) || 0) + '% · FRAME ' + Math.round(Number(cart.integrity) || 0) + '%</small>' : '') +
        (isChariotDriver && supportFighter ? '<small class="team-chariot-crew-readout">CREW · ' + esc(supportFighter.name) + ' · ' + Math.round(Math.max(0, supportFighter.hp) / Math.max(1, supportFighter.maxHp) * 100) + '%</small>' : '') +
        '<i class="team-arena-token-health"><b style="width:' + health + '%"></b></i>' +
        '</div></div>';
    };
    const stageEnemies = run.freeForAll ? run.enemies.filter((enemy) => enemy !== titanEnemy) : run.enemies;
    const arenaTokens = players.map((fighter, index) => makeArenaToken(fighter, 'player', index, players.length)).join('') +
      stageEnemies.map((enemy, index) => makeArenaToken(enemy, 'enemy', index, stageEnemies.length)).join('') +
      (titanEnemy ? makeArenaToken(titanEnemy, 'enemy', 0, 1) : '');
    const chainLinkMarkup = (members, side) => {
      const links = [];
      for (let index = 0; index + 1 < members.length; index += 2) {
        const left = members[index];
        const right = members[index + 1];
        const leftAction = side === 'player'
          ? ((run.playerOrders && run.playerOrders[left.id]) || (run.playerActions && run.playerActions[left.id]))
          : null;
        const rightAction = side === 'player'
          ? ((run.playerOrders && run.playerOrders[right.id]) || (run.playerActions && run.playerActions[right.id]))
          : null;
        const a = arenaTokenPosition(left, side, index, members.length, leftAction);
        const b = arenaTokenPosition(right, side, index + 1, members.length, rightAction);
        const x1 = a.x * 10;
        const y1 = Math.max(0, a.y * 10 - 150);
        const x2 = b.x * 10;
        const y2 = Math.max(0, b.y * 10 - 150);
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
        const key = side + ':' + Math.floor(index / 2);
        const expiry = run.combatTempo && run.combatTempo.chainState && run.combatTempo.chainState.exposedPairs
          ? Number(run.combatTempo.chainState.exposedPairs[key]) : 0;
        const taut = expiry > (Number(run.combatTempo && run.combatTempo.clock) || 0);
        links.push('<g class="team-chain-pair ' + (taut ? 'is-taut' : '') + '" aria-hidden="true"><path class="team-chain-shadow" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + midX.toFixed(1) + ' ' + (midY + (taut ? 0 : 7)).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/><path class="team-chain-span" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + midX.toFixed(1) + ' ' + (midY + (taut ? 0 : 7)).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/><g class="team-chain-links">' + Array.from({ length: 7 }, (_, linkIndex) => {
          const t = (linkIndex + 1) / 8;
          const cx = x1 + (x2 - x1) * t;
          const cy = y1 + (y2 - y1) * t + (taut ? 0 : Math.sin(t * Math.PI) * 7);
          return '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="5.4" ry="2.7" transform="rotate(' + angle.toFixed(1) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')"/>';
        }).join('') + '</g></g>');
      }
      return links.join('');
    };
    const chainOverlay = run.combatVariant === 'chained'
      ? '<svg class="team-chain-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">' + chainLinkMarkup(players, 'player') + chainLinkMarkup(run.enemies, 'enemy') + '</svg>'
      : '';
    const arenaFloorEffects = run.combatVariant === 'chariots'
      ? '<div class="team-chariot-track-marks" aria-hidden="true"><i></i><i></i><i></i><b></b><b></b></div>'
      : '';
    const control = `<div class="combat-command-bar"><span>${manual ? 'DIRECT TEAM COMMAND' : 'AUTONOMOUS TEAM FIGHTING'}</span>${hasManualControl(state.lanista.skills) ? `<button class="button-secondary" data-action="toggle-control">${manual ? 'RETURN TO AUTONOMY' : 'TAKE COMMAND'}</button>` : '<small>Arena Command unlocks direct orders.</small>'}</div>`;
    const actions = run.phase === 'between'
      ? `<button class="button-primary" data-action="next-bout">${run.wins >= run.boutsTotal ? "CLAIM CHAMPION'S PURSE →" : 'NEXT TEAM BOUT →'}</button><button class="button-secondary" data-action="end-run">LEAVE THE SAND</button>`
      : manual ? '<span class="autonomy-note">Your orders remain active while the whole arena keeps moving.</span>' : '<span class="autonomy-note">Your gladiators act independently, adapting their rhythm and recovery.</span>';
    return `${heading('THE AMPHITHEATRE', run.freeForAll ? 'The Grand Crucible' : `${esc(region.name)} · ${esc(format.name)}`, run.freeForAll ? `FREE-FOR-ALL · LIVE MELEE · FOUR RIVAL HOUSES · THE CENTRAL TITAN` : `${run.phase === 'between' ? `${run.wins}/${run.boutsTotal} BOUTS CLEARED` : `BOUT ${run.wins + 1} OF ${run.boutsTotal} · LIVE FIGHT`} · ${players.length} GLADIATORS AGAINST ${run.enemies.length} FOES`, `${players.filter((fighter) => fighter.hp > 0).length} STANDING`)}
      <div class="arena-layout"><section class="panel arena-main">${variantBanner}${chariotStatus}<div class="team-battlefield arena-${region.id} variant-${run.combatVariant || 'standard'} weather-${runWeather(run).id} ${run.freeForAll ? 'free-for-all-battlefield' : ''}">${renderArenaCrowd(players[0], run)}${weatherLayer(runWeather(run))}<div class="team-fight-atmosphere" aria-hidden="true"><i class="team-arena-light"></i><i class="team-arena-ground"></i><i class="team-arena-trails"></i></div><div class="team-arena-stage">${arenaFloorEffects}${chainOverlay}${arenaTokens}</div></div><div class="team-formation-controls ${run.freeForAll ? 'ffa-team-controls' : ''}"><div class="team-side"><div class="section-kicker">THE LUDUS</div>${playerCards}</div>${run.freeForAll ? titanCenterCard : ''}<div class="team-side enemy-side"><div class="section-kicker">${run.freeForAll ? 'FOUR RIVAL HOUSES · NO ALLIANCES' : 'THE OPPOSING LINE'}</div>${enemyCards}</div></div><div class="fight-log">${esc(run.message)}</div>${control}<div class="fight-actions">${actions}</div></section>
      <aside class="panel arena-side">${weatherBriefing(runWeather(run), region.name, true)}<div class="section-kicker">THE ARENA CARD</div><h2>Path to glory</h2><div class="stage-list">${stageList}</div><p>Every fighter moves on an independent tempo. Agility, reflexes, weapon weight, stamina, balance and recovery decide who can seize the next opening.</p><div class="arena-reward">The wounds, injuries, fallen champions and bonds from this campaign remain part of your ludus history.</div></aside></div>`;
  }

  function finishRun(won, message, recordLoss = true) {
    if (state.run && !won && recordLoss && state.run.phase !== 'between' && state.run.rivalHouseId) {
      const run = state.run;
      const key = (run.teamBattle ? 'team-' : 'single-') + 'loss-' + (Number(run.wins) + 1);
      recordRivalBoutResult(run, false, key);
    }
    if (state.run && state.run.teamBattle) {
      const participants = state.run.playerIds.map(fighterById).filter(Boolean);
      for (const fighter of participants) {
        const fighterWins = Math.max(0, Math.floor(Number(state.run.fighterWins && state.run.fighterWins[fighter.id]) || 0));
        if (fighterWins > 0) window.LudusCore.applyGladiatorEvent(fighter, 'arena_victory', fighterWins);
        if (!won && recordLoss && !fighter.fallen) window.LudusCore.applyGladiatorEvent(fighter, 'arena_defeat', 1);
        const record = String(fighter.record || '0–0').split('–').map(Number);
        fighter.record = `${(record[0] || 0) + fighterWins}–${(record[1] || 0) + (fighter.fallen || (!won && recordLoss) ? 1 : 0)}`;
        if (fighterWins > 0 || (!won && recordLoss) || fighter.fallen) {
          recordCareerEvent(fighter, 'arena', 'Completed a team card: ' + fighterWins + ' bout victories' + (!won && recordLoss ? ', one recorded defeat' : '') + (fighter.fallen ? '; fell in the arena' : '') + '.');
        }
        if (fighter.fallen && state.doctore.fighterId === fighter.id) state.doctore.fighterId = null;
      }
    } else {
      const fighter = fighterById(state.run.fighterId);
      if (fighter) {
      const completedBouts = Math.max(0, Math.floor(Number(state.run.wins) || 0));
      if (completedBouts) window.LudusCore.applyGladiatorEvent(fighter, 'arena_victory', completedBouts);
      if (!won && recordLoss && !fighter.fallen) window.LudusCore.applyGladiatorEvent(fighter, 'arena_defeat', 1);
      const record = fighter.record.split('–').map(Number);
      fighter.record = `${record[0] + state.run.wins}–${record[1] + (!won && recordLoss ? 1 : 0)}`;
      if (state.run.wins > 0 || (!won && recordLoss) || fighter.fallen) {
        recordCareerEvent(fighter, 'arena', 'Completed an arena card: ' + state.run.wins + ' bout victories' + (!won && recordLoss ? ', one recorded defeat' : '') + (fighter.fallen ? '; fell in the arena' : '') + '.');
      }
      if (fighter.fallen && state.doctore.fighterId === fighter.id) state.doctore.fighterId = null;
    }
    }
    const completedOpportunityId = state.run && state.run.opportunityId;
    const completedOpportunity = (state.arenaOpportunities || []).find((offer) => offer.id === completedOpportunityId);
    if (completedOpportunity) {
      completedOpportunity.status = 'completed';
      completedOpportunity.result = won ? 'won' : 'lost';
      completedOpportunity.completedDay = state.day;
    }
    const rivalHouse = state.run && state.run.rivalHouseId ? rivalHouseById(state.run.rivalHouseId) : null;
    if (rivalHouse && (won || recordLoss)) {
      if (won) {
        rivalHouse.relationship = Math.max(-100, Math.min(100, rivalHouse.relationship + 3));
        rivalHouse.respect = Math.max(-100, Math.min(100, rivalHouse.respect + 5));
        rivalHouse.rivalry = Math.min(100, rivalHouse.rivalry + 4);
        rivalHouse.lastAction = 'Their gladiators were defeated by your house; the owner publicly acknowledged the result.';
        rivalHouse.history.unshift('Your house defeated their fighters in a public engagement. Respect grew, but the rivalry sharpened.');
      } else {
        rivalHouse.relationship = Math.max(-100, rivalHouse.relationship - 6);
        rivalHouse.respect = Math.max(-100, Math.min(100, rivalHouse.respect - 3));
        rivalHouse.rivalry = Math.min(100, rivalHouse.rivalry + 9);
        rivalHouse.lastAction = 'Their owner celebrated a victory over your house and now expects a rematch.';
        rivalHouse.history.unshift('Their house defeated your fighters in a public engagement. The rivalry became more bitter.');
      }
      rivalHouse.history = rivalHouse.history.slice(0, 8);
      state.rivalHouses.history.unshift({ weekKey: 'W' + window.LudusWorld.campaignDate(state.day).weekOfYear, houseId: rivalHouse.id, text: won ? 'Their gladiators lost to your house; respect and rivalry both increased.' : 'They defeated your fighters and now demand greater recognition.' });
      state.rivalHouses.history = state.rivalHouses.history.slice(0, 24);
    }
    state.selectedArenaOpportunityId = (state.arenaOpportunities || []).find((offer) => offer.status === 'open')?.id || null;
    state.lastResult = { won, message };
    state.run = null;
    log(message);
    render();
    toast(message);
  }

  function clearFightAnimation(run) {
    window.setTimeout(() => {
      if (state.run !== run) return;
      run.animation = run.enemy && run.enemy.hp <= 0 ? 'enemy-fall' : 'idle';
      run.animating = false;
      run.damage = null;
      run.bloodBurst = null;
      render();
    }, motionDelay(1200, 520));
  }

  function nextBout() {
    const run = state.run;
    if (!run || run.phase !== 'between') return;
    if (run.teamBattle) {
      const format = getCombatFormat(run.formatId);
      const mode = getMode(run.modeId);
      const region = getRegion(run.regionId);
      if (run.wins >= run.boutsTotal) {
        const champion = run.playerIds.map(fighterById).find((fighter) => fighter && !fighter.fallen);
        const crowdBonus = champion ? crowdFavor(champion) : 0;
        const purse = Math.round(mode.championPurse * region.reward * (1 + (state.lanista.skills.patronage || 0) * 0.05) * (1 + crowdBonus) * format.rewardMultiplier * (Number(run.opportunityRewardMultiplier) || 1));
        const renown = Math.round(35 * mode.renownMultiplier * region.reward * (1 + (state.lanista.skills.oratory || 0) * 0.05) * (1 + crowdBonus) * format.rewardMultiplier * (Number(run.opportunityRenownMultiplier) || 1));
        state.denarii += purse;
        state.renown += renown;
        state.wins += 1;
        grantLanistaXp(25);
        finishRun(true, `A perfect team campaign! Your ${format.name} formation conquered all ${run.boutsTotal} bouts. The ludus claims ${purse} denarii and ${renown} renown.`);
        return;
      }
      run.lastDamage = [];
      const recovered = [];
      for (const id of run.playerIds) {
        const fighter = fighterById(id);
        if (!fighter || fighter.fallen || fighter.hp <= 0) continue;
        const healing = betweenBoutHealing(fighter.maxHp, mode.id, state.upgrades);
        fighter.hp = Math.min(fighter.maxHp, fighter.hp + healing);
        if (healing > 0) recovered.push(`${fighter.name} +${healing} HP`);
      }
      run.enemies = createTeamOpponents(format, run.modeId, run.regionId, run.wins, rivalHouseById(run.rivalHouseId));
      if (run.combatVariant === 'chariots' && run.chariotState && run.enemies[0]) run.chariotState.enemies.driverId = run.enemies[0].id;
      run.phase = 'combat';
      run.round = 1;
      run.playerActions = {};
      run.playerOrders = {};
      run.combatTempo = {};
      run.combatEvents = [];
      run.continuousCombat = true;
      run.specialUsed = {};
      run.message = `The next arena wave approaches. ${run.wins}/${run.boutsTotal} bouts cleared. ${recovered.length ? recovered.join(', ') + ' recover between bouts.' : 'The surviving gladiators press on without respite.'}`;
      render();
      return;
    }
    const mode = getMode(run.modeId);
    const region = getRegion(run.regionId);
    if (run.wins >= mode.enemies.length) {
      const fighter = fighterById(run.fighterId);
      const crowdBonus = crowdFavor(fighter);
      state.denarii += Math.round(mode.championPurse * region.reward * (1 + (state.lanista.skills.patronage || 0) * 0.05) * (1 + crowdBonus) * (Number(run.opportunityRewardMultiplier) || 1));
      state.renown += Math.round(35 * mode.renownMultiplier * region.reward * (1 + (state.lanista.skills.oratory || 0) * 0.05) * (1 + crowdBonus) * (Number(run.opportunityRenownMultiplier) || 1));
      state.wins += 1;
      if (fighter) grantFighterXp(fighter, 35);
      grantLanistaXp(35);
      finishRun(true, `A perfect run! Your champion conquered all ${mode.enemies.length} bouts in ${mode.name}.`);
      return;
    }
    const fighter = fighterById(run.fighterId);
    fighter.hp = Math.min(fighter.maxHp, fighter.hp + betweenBoutHealing(fighter.maxHp, mode.id, state.upgrades));
    const enemyData = run.rivalHouseId && rivalHouseById(run.rivalHouseId) ? createRivalArenaOpponent(rivalHouseById(run.rivalHouseId), run.wins, region.id, run.wins) : createEnemy(mode.id, run.wins, region.id);
    run.enemy = enemyData;
    run.phase = 'combat';
    run.specialUsed = false;
    run.lastMove = null;
    run.playerOrders = {};
    run.combatTempo = {};
    run.combatEvents = [];
    run.continuousCombat = true;
    run.message = `${fighter.name} catches their breath. ${enemyData.name} steps into the sand.`;
    render();
  }

  function fight(move, autonomous = false) {
    const run = state.run;
    if (!run || run.phase !== 'combat' || run.animating) return;
    if (!autonomous && run.control !== 'manual') return toast('Unlock Arena Command before issuing direct orders.');
    if (!['strike', 'guard', 'feint', 'technique', 'advance', 'retreat', 'disarm'].includes(move)) return toast('Choose a valid combat intent.');
    const fighter = fighterById(run.fighterId);
    if (!fighter) return;
    if (move === 'technique' && run.specialUsed) return toast('This fighter has already spent their signature technique in this bout.');
    run.continuousCombat = true;
    run.playerOrders = run.playerOrders && typeof run.playerOrders === 'object' ? run.playerOrders : {};
    run.playerOrders[fighter.id] = { ...(run.playerOrders[fighter.id] || {}), move };
    run.lastMove = move;
    run.message = move === 'strike'
      ? fighter.name + ' presses forward, looking to maintain the attack.'
      : move === 'guard'
        ? fighter.name + ' commits to a defensive guard and waits for an opening.'
        : move === 'feint'
          ? fighter.name + ' begins probing the opponent with feints.'
          : move === 'technique'
            ? fighter.name + ' prepares their signature technique.'
            : move === 'advance'
              ? fighter.name + ' moves forward to close the distance.'
              : move === 'retreat'
                ? fighter.name + ' gives ground to reset the range.'
                : fighter.name + ' seeks to break the opponent’s weapon grip.';
    render();
  }

  function handleAction(button) {
    const action = button.dataset.action;
    if (action === 'go-arena') return setView('arena');
    if (action === 'go-roster') return setView('roster');
    if (action === 'go-training') return setView('training');
    if (action === 'go-management') return setView('management');
    if (action === 'go-market') return setView('market');
    if (action === 'go-skills') return setView('skills');
    if (action === 'retire-veteran') return retireFighter(button.dataset.id, button.dataset.role);
    if (action === 'offer-adoption') return offerAdoption(button.dataset.id);
    if (action === 'champion-reward') return grantChampionReward(button.dataset.id, button.dataset.reward);
    if (action === 'build-champion-hall') return buildChampionHall();
    if (action === 'commission-monument') return commissionChampionMonument(button.dataset.id, button.dataset.kind);
    if (action === 'rehabilitate-scar') return rehabilitateFighterScar(button.dataset.id, Number(button.dataset.scarIndex));
    if (action === 'treat-injury') return treatFighterInjury(button.dataset.id);
    if (['reunite-family', 'free-fighter', 'fair-bonus', 'medicus-care', 'share-purse', 'confiscate-savings', 'torture-fighter', 'execute-fighter'].includes(action)) return applyJudgment(action, button.dataset.id);
    if (action === 'go-options') return setView('options');
    if (action === 'select-mode') {
      if (!MODES[button.dataset.mode]) return;
      if (state.renown < (MODES[button.dataset.mode].requiredRenown || 0)) return toast(`Earn ${MODES[button.dataset.mode].requiredRenown} renown to unlock ${MODES[button.dataset.mode].name}.`);
      state.selectedMode = button.dataset.mode;
      state.lastResult = null;
      render();
      return;
    }
    if (action === 'select-region') {
      if (!REGIONS[button.dataset.region] || !isRegionUnlocked(button.dataset.region, state.renown)) {
        return toast('Earn more house renown before challenging that arena region.');
      }
      state.selectedRegion = button.dataset.region;
      state.lastResult = null;
      render();
      return;
    }
    if (action === 'rival-greeting' || action === 'rival-provoke') {
      const house = rivalHouseById(button.dataset.rival);
      if (!house || state.renown < house.requiredRenown) return toast('That house is not yet within your circuit.');
      if (action === 'rival-greeting') {
        if (state.denarii < 8) return toast('You need 8 denarii to send a formal envoy.');
        state.denarii -= 8;
        house.relationship = Math.max(-100, Math.min(100, house.relationship + 10));
        house.respect = Math.max(-100, Math.min(100, house.respect + 2));
        house.rivalry = Math.max(0, house.rivalry - 4);
        house.lastAction = 'A formal envoy from your ludus arrived with greetings and an offer of peaceful dealings.';
        house.history.unshift('Your lanista sent an envoy and paid for a respectful audience.');
        house.history = house.history.slice(0, 8);
        state.politics.influence += 1;
        state.log.unshift('You sent an envoy to ' + house.name + '. Relations improved and the public feud cooled.');
        toast('Your envoy was received by ' + house.owner + '.');
      } else {
        house.relationship = Math.max(-100, Math.min(100, house.relationship - 10));
        house.respect = Math.max(-100, Math.min(100, house.respect - 4));
        house.rivalry = Math.min(100, house.rivalry + 14);
        house.lastAction = 'Your public insult spread through the arena circuit. The owner is unlikely to forget it.';
        house.history.unshift('Your lanista publicly provoked the house and turned a wary relationship into a feud.');
        house.history = house.history.slice(0, 8);
        state.renown += 3;
        state.log.unshift('You publicly provoked ' + house.owner + '. Your name spread, but the house will remember the insult.');
        toast('The insult has reached ' + house.owner + '. Rivalry intensified.');
      }
      state.rivalHouses.history.unshift({ weekKey: 'W' + window.LudusWorld.campaignDate(state.day).weekOfYear, houseId: house.id, text: action === 'rival-greeting' ? 'Your envoy reopened peaceful relations.' : 'Your public provocation intensified the feud.' });
      state.rivalHouses.history = state.rivalHouses.history.slice(0, 24);
      render();
      return;
    }
    if (action === 'visitor-decision') return resolveVisitorDecision(button.dataset.visitor, button.dataset.choice);
    if (action === 'legacy-decision') return resolveLegacyDecision(button.dataset.visit, button.dataset.choice);
    if (action === 'recruit') return recruit();
    if (action === 'recruit-wanderer') return recruitWanderer();
    if (action === 'decline-wanderer') return declineWanderer();
    if (action === 'cycle-house-order') {
      if (state.run) return toast('Finish or leave the arena run before planning household orders.');
      const offset = Number(button.dataset.offset);
      if (!Number.isInteger(offset) || offset < 0 || offset > 6) return;
      const agenda = window.LudusCore.normalizeWeeklyAgenda(state.weeklyAgenda);
      agenda[offset] = window.LudusCore.nextDailyHouseOrder(agenda[offset]);
      state.weeklyAgenda = agenda;
      save();
      render();
      return;
    }
    if (action === 'buy-grain') {
      if (state.denarii < 10) return toast('Not enough denarii to buy grain.');
      state.denarii -= 10;
      state.food += 12;
      log('The lanista bought 12 portions of grain at the market.');
      render();
      return toast('The storehouse gains 12 portions of grain.');
    }
    if (action === 'train') return train(button.dataset.focus);
    if (action === 'rest') return rest(button.dataset.id);
    if (action === 'buy-upgrade') return buyUpgrade(button.dataset.upgrade);
    if (action === 'make-offering') return makeCultOffering();
    if (action === 'build-shrine') return improveCultShrine();
    if (action === 'buy-market-item') return buyMarketItem(button.dataset.item);
    if (action === 'buy-equipment') return buyEquipment(button.dataset.item);
    if (action === 'use-salve') return useSalve(button.dataset.id);
    if (action === 'study-manual') return studyManual(button.dataset.id);
    if (action === 'buy-lanista-skill') return buyLanistaSkill(button.dataset.skill);
    if (action === 'equip-cross-school') {
      if (state.run) return toast('Finish or leave the active arena run before changing a gladiator’s school disciplines.');
      const fighter = fighterById(button.dataset.id);
      const select = fighter && $('#cross-school-loadout-' + fighter.id);
      if (!fighter || !select) return toast('That gladiator is no longer available.');
      const [schoolId, passiveSkillId] = String(select.value || '').split('|');
      const passive = (CLASS_SKILL_TREES[schoolId] || []).find((skill) => skill.id === passiveSkillId);
      if (!schoolId || !passive || schoolId === fighter.classId || !((state.masteredSchools || []).includes(schoolId) || (fighter.taughtSchools || []).includes(schoolId))) {
        return toast('Choose a passive from a different mastered or personally taught school.');
      }
      if (fighter.crossSchool && fighter.crossSchool.schoolId === schoolId && fighter.crossSchool.passiveSkillId === passiveSkillId) {
        return toast('That foreign discipline is already equipped.');
      }
      if (fighter.skillPoints < 1) return toast('A cross-school discipline costs one fighter skill point.');
      fighter.skillPoints -= 1;
      fighter.crossSchool = { schoolId, passiveSkillId };
      log(fighter.name + ' studied ' + getClass(schoolId).name + ': ' + getClass(schoolId).technique + ' and ' + passive.name + '.');
      render();
      toast(fighter.name + ' adopted ' + getClass(schoolId).name + ' discipline.');
      return;
    }
    if (action === 'clear-cross-school') {
      if (state.run) return toast('Finish or leave the active arena run before changing a gladiator’s school disciplines.');
      const fighter = fighterById(button.dataset.id);
      if (!fighter || !fighter.crossSchool) return;
      fighter.crossSchool = null;
      log(fighter.name + ' returned to their native school techniques.');
      render();
      toast('Foreign discipline removed.');
      return;
    }
    if (action === 'buy-class-skill') return buyClassSkill(button.dataset.id, button.dataset.skill);
    if (action === 'buy-doctore-skill') return buyDoctoreSkill(button.dataset.skill);
    if (action === 'select-arena-opportunity') {
      const offer = (state.arenaOpportunities || []).find((entry) => entry.id === button.dataset.opportunityId && entry.status === 'open');
      if (!offer) return toast('That weekly opportunity has already passed or been accepted.');
      const format = getCombatFormat(offer.formatId);
      state.selectedArenaOpportunityId = offer.id;
      state.selectedMode = offer.modeId;
      state.selectedRegion = offer.regionId;
      state.selectedCombatFormat = format.id;
      state.selectedTeamIds = availableFighters()
        .filter((fighter) => fighter.id !== state.doctore.fighterId && fighter.injured <= 0 && fighter.hp > 0 && !fighter.fallen && !fighter.freed && !fighter.executed)
        .slice(0, format.playerCount).map((fighter) => fighter.id);
      state.lastResult = null;
      render();
      return;
    }
    if (action === 'select-combat-format') {
      const format = getCombatFormat(button.dataset.format);
      if (!format || state.renown < format.requiredRenown) return;
      state.selectedCombatFormat = format.id;
      state.selectedTeamIds = availableFighters().filter((fighter) => fighter.id !== state.doctore.fighterId && fighter.injured <= 0).slice(0, format.playerCount).map((fighter) => fighter.id);
      state.lastResult = null;
      render();
      return;
    }
    if (action === 'toggle-titan-fighter') {
      if (state.run) return;
      const eligible = availableFighters().filter((fighter) =>
        fighter && fighter.id !== state.doctore.fighterId && fighter.hp > 0 && fighter.injured <= 0
        && !fighter.fallen && !fighter.freed && !fighter.executed && !fighter.retired
      );
      const id = button.dataset.id;
      if (!eligible.some((fighter) => fighter.id === id)) return;
      const selected = new Set(state.selectedTitanTeamIds || []);
      if (selected.has(id)) selected.delete(id);
      else if (selected.size < 3) selected.add(id);
      state.selectedTitanTeamIds = [...selected];
      render();
      return;
    }
    if (action === 'start-titan-crucible') return startTitanCrucible();
    if (action === 'toggle-team-fighter') {
      const format = getCombatFormat(state.selectedCombatFormat);
      const id = button.dataset.id;
      if (!format || !id) return;
      const selected = new Set(state.selectedTeamIds);
      if (selected.has(id)) selected.delete(id);
      else if (selected.size < format.playerCount) selected.add(id);
      state.selectedTeamIds = [...selected];
      render();
      return;
    }
    if (action === 'team-set-action') {
      const run = state.run;
      if (!run || !run.teamBattle || run.phase !== 'combat' || run.control !== 'manual') return;
      const fighterId = button.dataset.fighter;
      const move = button.dataset.move;
      if (!run.playerIds.includes(fighterId) || !['strike', 'guard', 'feint', 'technique', 'disarm', 'pickup', 'chain-yank', 'shoot', 'reload', 'advance', 'retreat', 'steer', 'charge', 'brake', 'right-chariot'].includes(move) || (move === 'chain-yank' && run.combatVariant !== 'chained') || (['steer', 'charge', 'brake', 'right-chariot'].includes(move) && (run.combatVariant !== 'chariots' || !run.chariotState || run.chariotState.players.driverId !== fighterId))) return;
      if (move === 'technique' && run.specialUsed[fighterId]) return toast('That gladiator has already used their signature technique this round.');
      run.continuousCombat = true;
      run.playerOrders = run.playerOrders && typeof run.playerOrders === 'object' ? run.playerOrders : {};
      run.playerOrders[fighterId] = { ...(run.playerOrders[fighterId] || {}), move };
      if (run.combatVariant) {
        run.playerActions = run.playerActions || {};
        run.playerActions[fighterId] = { ...(run.playerActions[fighterId] || {}), move };
      }
      render();
      return;
    }
    if (action === 'team-resolve-round') return advanceContinuousRunFrame();
    if (action === 'start-run') return startRun();
    if (action === 'fight') return fight(button.dataset.move);
    if (action === 'toggle-control') return toggleCombatControl();
    if (action === 'next-bout') return nextBout();
    if (action === 'end-run') return finishRun(false, `Your champion leaves the sand with ${state.run.wins} ${state.run.wins === 1 ? 'victory' : 'victories'} and hard-won coin.`, false);
    if (action === 'focus-fighter') {
      const fighter = fighterById(button.dataset.id);
      if (fighter) {
        document.querySelector('.nav-link[data-view="training"]').click();
        window.setTimeout(() => {
          document.querySelectorAll('[data-focus]').forEach((select) => { select.value = fighter.id; });
        }, 0);
      }
    }
  }

  document.addEventListener('change', (event) => {
    const control = event.target;
    if (control.id === 'setting-reduced-motion') updateSetting('reducedMotion', control.checked);
    if (control.id === 'setting-audio-enabled') updateSetting('audioEnabled', control.checked);
    if (control.id === 'setting-audio-volume') updateSetting('audioVolume', Number(control.value));
    if (control.dataset.targetFighter) {
      const run = state.run;
      if (run && run.teamBattle && run.control === 'manual' && run.playerIds.includes(control.dataset.targetFighter)) {
        const fighterId = control.dataset.targetFighter;
        run.playerOrders = run.playerOrders && typeof run.playerOrders === 'object' ? run.playerOrders : {};
        run.playerOrders[fighterId] = { ...(run.playerOrders[fighterId] || {}), targetId: control.value };
        if (run.combatVariant) {
          run.playerActions = run.playerActions || {};
          run.playerActions[fighterId] = { ...(run.playerActions[fighterId] || {}), targetId: control.value };
        }
        render();
      }
    }
    if (control.id === 'setting-animation-speed') updateSetting('animationSpeed', control.value);
    if (control.id === 'setting-confirm-reset') updateSetting('confirmReset', control.checked);
    if (control.id === 'setting-theme') updateSetting('theme', control.value);
    if (control.id === 'setting-blood-effects') updateSetting('bloodEffects', control.value);
    if (control.id === 'setting-damage-numbers') updateSetting('damageNumbers', control.checked);
    if (control.id === 'setting-compact-ui') updateSetting('compactUi', control.checked);
    if (control.id === 'doctore-select') {
      if (state.run) return toast('Finish the active arena run before changing the Doctore.');
      const candidate = control.value ? fighterById(control.value) : null;
      if (control.value && (!candidate || candidate.fallen || candidate.freed || candidate.executed || (candidate.retired && candidate.retirement?.role !== 'instructor'))) return toast('Only a living gladiator or retired Senior Instructor can serve as Doctore.');
      if (candidate && !availableFighters().some((fighter) => fighter.id !== candidate.id)) return toast('The Doctore needs at least one other living gladiator to teach.');
      state.doctore.fighterId = candidate ? candidate.id : null;
      log(candidate ? `${candidate.name} took up the Doctore’s teaching rod.` : 'The Doctore position is now vacant.');
      render();
    }
    if (control.id === 'judgment-fighter') { state.judgment.selectedFighterId = control.value; render(); }
    if (control.id === 'roster-filter') { state.rosterFilter = control.value; render(); }
    if (control.id === 'roster-sort') { state.rosterSort = control.value; render(); }
    if (['shop-fighter', 'manual-fighter', 'smith-fighter'].includes(control.id)) { state.shopFighterId = control.value || null; render(); }
    if (control.id === 'market-recruit-class') { state.marketRecruitClass = control.value; }
  });

  document.addEventListener('input', (event) => {
    const control = event.target;
    if (control.id === 'setting-audio-volume') {
      const volume = Math.max(0, Math.min(100, Number(control.value) || 0));
      const output = $('#setting-audio-volume-value');
      if (output) output.textContent = volume + '%';
      audioController.setVolume(volume);
    }
  });

  function unlockSavedAudio(event) {
    if (!state.settings.audioEnabled || audioUnlockAttempted) return;
    if (event && event.target && event.target.closest && event.target.closest('#audio-enabled-row')) return;
    audioUnlockAttempted = true;
    const result = audioController.setEnabled(true, getAudioContextData(), state.settings);
    if (!result.ok) {
      state.settings.audioEnabled = false;
      save();
      toast(result.error || 'Audio could not be resumed on this device.');
      render();
    } else {
      const audioStatus = $('#audio-status');
      if (audioStatus) audioStatus.textContent = 'SCORE ACTIVE · ADAPTING TO THE CURRENT SCENE';
    }
  }

  document.addEventListener('pointerdown', unlockSavedAudio);
  document.addEventListener('keydown', unlockSavedAudio);
  window.addEventListener('pageshow', () => { audioUnlockAttempted = false; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audioController.suspend();
    else audioController.resume(getAudioContextData(), state.settings);
  });
  window.addEventListener('pagehide', () => audioController.destroy());

  document.addEventListener('click', (event) => {
    const nav = event.target.closest('.nav-link');
    if (nav) return setView(nav.dataset.view);
    const action = event.target.closest('[data-action]');
    if (action) handleAction(action);
  });
  $('#advance-week').addEventListener('click', advanceWeek);
  $('#reset-game').addEventListener('click', () => {
    if (state.settings.confirmReset && !window.confirm('Abandon this ludus and erase its local save?')) return;
    state = defaultState();
    activeView = 'estate';
    save();
    render();
    toast('A new ludus rises from the dust.');
  });

  render();
})();
