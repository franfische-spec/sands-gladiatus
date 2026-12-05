const LudusCore = (() => {
  const MODES = {
    exhibition: {
      id: 'exhibition',
      requiredRenown: 0,
      name: "Patron's Exhibition",
      summary: 'A two-bout showcase arranged by a local patron.',
      rule: 'Two bouts · moderate entry fee · reputation with local sponsors',
      recovery: 0.12,
      rewardMultiplier: 0.9,
      renownMultiplier: 0.8,
      championPurse: 30,
      enemies: [
        { name: 'The Syrian Falcon', style: 'Retiarius exhibitionist', classId: 'retiarius', hp: 31, strength: 4, defense: 1 },
        { name: 'Korr of the Danube', style: 'Thraex challenger', classId: 'thraex', hp: 36, strength: 5, defense: 2 }
      ]
    },
    pit: {
      id: 'pit',
      requiredRenown: 0,
      name: 'Pits After Dusk',
      summary: 'A single rough bout in a close, unforgiving fighting pit.',
      rule: 'One bout · low entry fee · modest purse and renown',
      recovery: 0,
      rewardMultiplier: 0.72,
      renownMultiplier: 0.55,
      championPurse: 18,
      enemies: [
        { name: 'The Pit Regular', style: 'Bare-knuckle brawler', classId: 'pugilist', hp: 34, strength: 5, defense: 1 }
      ]
    },
    trial: {
      id: 'trial',
      requiredRenown: 0,
      name: 'House Trial',
      summary: 'A balanced three-bout card against Rome’s rising contenders.',
      rule: '20% recovery between bouts · standard rewards',
      recovery: 0.2,
      rewardMultiplier: 1,
      renownMultiplier: 1,
      championPurse: 45,
      enemies: [
        { name: 'Brutus the Red', style: 'Veteran murmillo', classId: 'murmillo', hp: 30, strength: 4, defense: 1 },
        { name: 'The Syracusan', style: 'Trident fighter', classId: 'retiarius', hp: 37, strength: 5, defense: 2 },
        { name: 'Aquila', style: 'Champion of Capua', classId: 'secutor', hp: 44, strength: 6, defense: 2 }
      ]
    },
    circuit: {
      id: 'circuit',
      name: 'Champion’s Circuit',
      requiredRenown: 100,
      summary: 'Five increasingly dangerous veterans. A proving ground for a true champion.',
      rule: '30% recovery between bouts · 1.35× bout rewards · 100 denarii purse',
      recovery: 0.3,
      rewardMultiplier: 1.35,
      renownMultiplier: 1.35,
      championPurse: 100,
      enemies: [
        { name: 'Publius Crabbe', style: 'Arena regular', classId: 'thraex', hp: 36, strength: 4, defense: 1 },
        { name: 'The Macedonian', style: 'Spear-and-shield master', classId: 'hoplomachus', hp: 42, strength: 5, defense: 2 },
        { name: 'Rufus the Hook', style: 'Retired champion', classId: 'dimachaerus', hp: 48, strength: 6, defense: 2 },
        { name: 'Gaius the Wall', style: 'Armored provocator', classId: 'provocator', hp: 55, strength: 7, defense: 3 },
        { name: 'Decimus Invictus', style: 'Scissor champion of Rome', classId: 'scissor', hp: 63, strength: 8, defense: 3 }
      ]
    },
    beasts: {
      id: 'beasts',
      name: 'Beast Hunt',
      requiredRenown: 160,
      summary: 'Three dangerous beasts that punish careless guards and reward specialized hunters.',
      rule: 'Beasts hit harder and blunt armor · 15% recovery · 1.6× rewards',
      recovery: 0.15,
      rewardMultiplier: 1.6,
      renownMultiplier: 1.5,
      championPurse: 85,
      enemies: [
        { name: 'Syrian Wolf', style: 'Starved arena beast', hp: 28, strength: 6, defense: 1, beast: true },
        { name: 'Numidian Lion', style: 'Full-grown lion', hp: 36, strength: 7, defense: 2, beast: true },
        { name: 'The Old Lion', style: 'Arena terror', hp: 46, strength: 8, defense: 2, beast: true }
      ]
    }
  };

  const CLASSES = {
    murmillo: {
      id: 'murmillo',
      name: 'Murmillo',
      style: 'Shielded heavy infantry',
      stats: { strength: 6, technique: 3, defense: 4, agility: 3, luck: 3, reflexes: 4, intelligence: 4, endurance: 6, vitality: 6, perception: 4, discipline: 6, charisma: 4, maxHp: 46 },
      passive: 'Shield discipline: +1 defense and stronger guards.',
      technique: 'Shield Rush',
      attackBonus: 0,
      defenseBonus: 1,
      guardBonus: 1,
      guardHealing: 1,
      techniqueEarlyThreshold: 0.75
    },
    retiarius: {
      id: 'retiarius',
      name: 'Retiarius',
      style: 'Net-and-trident skirmisher',
      stats: { strength: 3, technique: 7, defense: 2, agility: 7, luck: 4, reflexes: 7, intelligence: 5, endurance: 4, vitality: 3, perception: 7, discipline: 4, charisma: 5, maxHp: 38 },
      passive: 'Openings: feints deal +3 damage.',
      technique: 'Entangling Net',
      attackBonus: 0,
      feintBonus: 3,
      defenseBonus: 0
    },
    thraex: {
      id: 'thraex',
      name: 'Thraex',
      style: 'Curved-sica and parmula light duelist',
      stats: { strength: 5, technique: 5, defense: 5, agility: 6, luck: 4, reflexes: 6, intelligence: 4, endurance: 6, vitality: 5, perception: 6, discipline: 5, charisma: 5, maxHp: 43 },
      passive: 'Relentless: strikes deal +1 damage.',
      technique: 'Curved-Sica Assault',
      attackBonus: 1,
      defenseBonus: 0
    },
    secutor: {
      id: 'secutor',
      name: 'Secutor',
      style: 'Armored pursuit specialist',
      stats: { strength: 6, technique: 4, defense: 4, agility: 3, luck: 3, reflexes: 4, intelligence: 4, endurance: 6, vitality: 6, perception: 4, discipline: 6, charisma: 4, maxHp: 50 },
      passive: 'Unyielding: +1 defense and +2 maximum health.',
      technique: 'Relentless Pursuit',
      attackBonus: 1,
      defenseBonus: 1,
      maxHpBonus: 2,
      techniqueEarlyThreshold: 0.9
    },
    dimachaerus: {
      id: 'dimachaerus',
      name: 'Dimachaerus',
      style: 'Aggressive dual-sword fighter',
      stats: { strength: 7, technique: 5, defense: 5, agility: 5, luck: 4, reflexes: 5, intelligence: 4, endurance: 6, vitality: 5, perception: 5, discipline: 3, charisma: 6, maxHp: 46 },
      passive: 'Blood tempo: strikes deal +1 damage, but defense is lower.',
      technique: 'Whirling Blades',
      attackBonus: 1,
      defenseBonus: 0
    },
    hoplomachus: {
      id: 'hoplomachus',
      name: 'Hoplomachus',
      style: 'Spear-and-parmula specialist',
      stats: { strength: 4, technique: 6, defense: 4, agility: 4, luck: 3, reflexes: 5, intelligence: 6, endurance: 6, vitality: 5, perception: 6, discipline: 6, charisma: 4, maxHp: 42 },
      passive: 'Long reach: precise attacks pierce one point of defense.',
      technique: 'Spear-Line Thrust',
      attackBonus: 1,
      defenseBonus: 1,
      defensePierce: 1
    },
    provocator: {
      id: 'provocator',
      name: 'Provocator',
      style: 'Armored arena duelist',
      stats: { strength: 5, technique: 4, defense: 4, agility: 4, luck: 4, reflexes: 5, intelligence: 6, endurance: 6, vitality: 6, perception: 5, discipline: 7, charisma: 6, maxHp: 44 },
      passive: 'Measured guard: recover 5 HP when guarding, before other bonuses.',
      technique: 'Challenge and Riposte',
      defenseBonus: 0,
      guardBonus: 0,
      guardHealing: 2,
      techniqueEarlyThreshold: 0.75
    },
    bestiarius: {
      id: 'bestiarius',
      name: 'Bestiarius',
      style: 'Beast-hunter with a venabulum',
      stats: { strength: 6, technique: 5, defense: 5, agility: 5, luck: 4, reflexes: 6, intelligence: 5, endurance: 6, vitality: 5, perception: 7, discipline: 6, charisma: 5, maxHp: 46 },
      passive: 'Beast lore: deal extra damage to arena beasts.',
      technique: 'Beast-Slayer Lunge',
      attackBonus: 0,
      beastBonus: 3
    },
    laquearius: {
      id: 'laquearius',
      name: 'Laquearius',
      style: 'Lasso-and-blade skirmisher',
      stats: { strength: 3, technique: 7, defense: 2, agility: 7, luck: 5, reflexes: 7, intelligence: 6, endurance: 4, vitality: 3, perception: 7, discipline: 5, charisma: 6, maxHp: 37 },
      passive: 'Snare craft: feints weaken opponents.',
      technique: 'Noose and Draw',
      feintBonus: 2
    },
    scissor: {
      id: 'scissor',
      name: 'Scissor',
      style: 'Armored crescent-blade fighter',
      stats: { strength: 7, technique: 4, defense: 5, agility: 4, luck: 3, reflexes: 4, intelligence: 3, endurance: 7, vitality: 6, perception: 4, discipline: 4, charisma: 5, maxHp: 44 },
      passive: 'Crescent edge: strikes are especially punishing.',
      technique: 'Crescent Sweep',
      attackBonus: 2,
      defenseBonus: 0
    },
    samurai: {
      id: 'samurai',
      name: 'Samurai',
      anachronistic: true,
      style: 'Foreign sword-school master (deliberately anachronistic)',
      stats: { strength: 5, technique: 6, defense: 4, agility: 6, luck: 3, reflexes: 7, intelligence: 6, endurance: 5, vitality: 4, perception: 7, discipline: 7, charisma: 4, maxHp: 43 },
      passive: 'Measured draw: precise attacks gain a small damage bonus; poor defense makes mistakes costly.',
      technique: 'Iaijutsu Draw',
      attackBonus: 0,
      defenseBonus: 0,
      defensePierce: 1
    },
    norse_raider: {
      id: 'norse_raider',
      name: 'Norse Raider',
      anachronistic: true,
      style: 'Foreign axe-and-shield berserker (deliberately anachronistic)',
      stats: { strength: 7, technique: 4, defense: 4, agility: 3, luck: 3, reflexes: 4, intelligence: 3, endurance: 7, vitality: 6, perception: 4, discipline: 3, charisma: 6, maxHp: 46 },
      passive: 'Fury: heavy strikes hit harder, but low discipline makes autonomous tactics less reliable.',
      technique: 'Shield-Breaking Hew',
      attackBonus: 1,
      defenseBonus: 0,
      guardBonus: 1,
      techniqueEarlyThreshold: 0.75
    },
    sagittarius: {
      id: 'sagittarius', name: 'Sagittarius', style: 'Mobile archer with a sidearm',
      stats: { strength: 4, technique: 6, defense: 2, agility: 7, luck: 5, reflexes: 7, intelligence: 5, endurance: 4, vitality: 4, perception: 8, discipline: 5, charisma: 5, maxHp: 38 },
      passive: 'Ranged discipline: accurate bow work and quick sidearm transitions.', technique: 'Piercing Volley', attackBonus: 0, defenseBonus: 0
    },
    ballistarius: {
      id: 'ballistarius', name: 'Ballistarius', style: 'Crossbow and heavy-bolt specialist',
      stats: { strength: 5, technique: 7, defense: 3, agility: 3, luck: 4, reflexes: 5, intelligence: 7, endurance: 5, vitality: 4, perception: 7, discipline: 6, charisma: 4, maxHp: 40 },
      passive: 'Measured reload: powerful ranged strikes with slower repositioning.', technique: 'Crushing Bolt', attackBonus: 1, defenseBonus: 0
    },
    pugilist: {
      id: 'pugilist', name: 'Pugilist', style: 'Unarmed grappler and disarm specialist',
      stats: { strength: 6, technique: 7, defense: 4, agility: 6, luck: 4, reflexes: 7, intelligence: 5, endurance: 7, vitality: 6, perception: 6, discipline: 6, charisma: 5, maxHp: 45 },
      passive: 'Empty-hand mastery: improved unarmed strikes, clinches and disarms.', technique: 'Disarming Clinch', attackBonus: 0, defenseBonus: 0
    },
    spartan: {
      id: 'spartan', name: 'Spartan', special: true, recruitable: false, unlockStatus: 'sealed',
      style: 'Elite hoplite and shield-wall champion',
      stats: { strength: 7, technique: 6, defense: 8, agility: 4, luck: 4, reflexes: 6, intelligence: 7, endurance: 9, vitality: 8, perception: 6, discipline: 10, charisma: 7, maxHp: 54 },
      passive: 'Agoge discipline: exceptional guard, formation training, and unwavering composure under pressure.',
      technique: 'Phalanx Oath', attackBonus: 1, defenseBonus: 2, guardBonus: 2, guardHealing: 2, techniqueEarlyThreshold: 0.9
    }
  };


  // Birthrights are inherited from birth; they are not fighting schools or trainable specializations.
  const BIRTHRIGHTS = Object.freeze({
    duelist: Object.freeze({
      id: 'duelist', name: 'Duelist', rarity: 'mythic',
      description: 'A once-in-a-generation combat prodigy: intelligent, adaptable, and unusually receptive to every school.',
      stats: Object.freeze({ technique: 1, intelligence: 2, reflexes: 2, perception: 1, agility: 1 }),
      maxHpBonus: 0
    }),
    titan: Object.freeze({
      id: 'titan', name: 'Titan', rarity: 'legendary',
      description: 'A colossal natural constitution: immense strength, extraordinary endurance, and almost inhuman resilience.',
      stats: Object.freeze({ strength: 6, defense: 4, endurance: 6, vitality: 7, agility: -1 }),
      maxHpBonus: 70
    })
  });
  function getBirthright(id) { return BIRTHRIGHTS[id] || null; }
  function rollBirthright(random = Math.random, titanUnlocked = false) {
    const source = typeof random === 'function' ? random : Math.random;
    const value = Number(source());
    const roll = Number.isFinite(value) ? Math.max(0, Math.min(0.999999, value)) : 0.5;
    if (roll < 0.0025) return 'duelist'; // 0.25% of ordinary recruit births.
    if (titanUnlocked && roll >= 0.0025 && roll < 0.0035) return 'titan'; // 0.10%, after the central Titan falls.
    return null;
  }

  const REGIONS = {
    rome: {
      id: 'rome',
      name: 'Rome',
      epithet: 'The Capital Arena',
      requiredRenown: 0,
      enemyHealth: 1,
      enemyStrength: 1,
      reward: 1,
      description: 'Prove the house on the capital’s sand.'
    },
    capua: {
      id: 'capua',
      name: 'Capua',
      epithet: 'The Old School',
      requiredRenown: 60,
      enemyHealth: 1.15,
      enemyStrength: 1.1,
      reward: 1.2,
      description: 'Face veteran schools where gladiators are forged.'
    },
    carthage: {
      id: 'carthage',
      name: 'Carthage',
      epithet: 'The Punic Arena',
      requiredRenown: 180,
      enemyHealth: 1.32,
      enemyStrength: 1.2,
      reward: 1.45,
      description: 'Survive foreign champions and the beasts of Africa.'
    },
    alexandria: {
      id: 'alexandria',
      name: 'Alexandria',
      epithet: 'The Grand Hippodrome',
      requiredRenown: 360,
      enemyHealth: 1.55,
      enemyStrength: 1.35,
      reward: 1.8,
      description: 'A distant, high-stakes circuit for renowned houses.'
    },
    pompeii: {
      id: 'pompeii',
      name: 'Pompeii',
      epithet: 'The Ashen Amphitheatre',
      requiredRenown: 30,
      enemyHealth: 1.08,
      enemyStrength: 1.04,
      reward: 1.08,
      marketMultiplier: 1.1,
      description: 'Win the favor of Campania before the great circuit calls.',
      palette: { sky: '#49332b', sand: '#b57a43' },
      rivals: ['Sabina of the Ashen Gate', 'Felix the Oathkeeper', 'Crispus Red-Sash']
    },
    ravenna: {
      id: 'ravenna',
      name: 'Ravenna',
      epithet: 'The Marshland Arena',
      requiredRenown: 120,
      enemyHealth: 1.2,
      enemyStrength: 1.12,
      reward: 1.25,
      marketMultiplier: 1,
      description: 'A coastal crowd prizes discipline, spectacle, and nerve.',
      palette: { sky: '#29434a', sand: '#a6784d' },
      rivals: ['Aulus of the Lagoon', 'The Bronze Gull', 'Vibius the Quiet']
    },
    nemausus: {
      id: 'nemausus',
      name: 'Nemausus',
      epithet: 'The Nemausus Amphitheatre',
      requiredRenown: 240,
      enemyHealth: 1.28,
      enemyStrength: 1.18,
      reward: 1.38,
      marketMultiplier: 0.95,
      description: 'Gaulish schools test even champions from the capital.',
      palette: { sky: '#34433b', sand: '#986b43' },
      rivals: ['Nero of Nemausus', 'Lucterius the Red', 'The Tarnished Laurel']
    },
    tarraco: {
      id: 'tarraco',
      name: 'Tarraco',
      epithet: 'The Iberian Circus',
      requiredRenown: 520,
      enemyHealth: 1.4,
      enemyStrength: 1.27,
      reward: 1.58,
      marketMultiplier: 1.05,
      description: 'Iberian champions fight for honor beneath a salt-bright sky.',
      palette: { sky: '#4d302a', sand: '#c0844a' },
      rivals: ['Viriatus of Tarraco', 'Lupa the Unbroken', 'Cassian Salt-Wind']
    },
    antioch: {
      id: 'antioch',
      name: 'Antioch',
      epithet: 'The Orontes Arena',
      requiredRenown: 760,
      enemyHealth: 1.5,
      enemyStrength: 1.32,
      reward: 1.72,
      marketMultiplier: 1.2,
      description: 'A wealthy eastern circuit draws exotic styles and dangerous wagers.',
      palette: { sky: '#3e354e', sand: '#ae784b' },
      rivals: ['Mithras of the East', 'The Blue Scorpion', 'Diodoros Flame-Hand']
    },
    pergamum: {
      id: 'pergamum',
      name: 'Pergamum',
      epithet: 'The Royal Games',
      requiredRenown: 1050,
      enemyHealth: 1.65,
      enemyStrength: 1.42,
      reward: 2,
      marketMultiplier: 1.15,
      description: 'The final eastern games offer a fortune and a legend’s risk.',
      palette: { sky: '#40394a', sand: '#c08c50' },
      rivals: ['Attalus the Crowned', 'Helena of Pergamum', 'The King’s Shadow']
    }
  };

  const LANISTA_SKILLS = [
    { id: 'mindControl', name: 'Arena Command', branch: 'COMMAND', maxRank: 1, requiresLevel: 1, effect: 'Unlock direct combat commands. Before this, fighters act on their own.' },
    { id: 'tactician', name: 'Arena Tactician', branch: 'COMMAND', maxRank: 3, requiresLevel: 1, requiresSkills: [{ id: 'mindControl', rank: 1 }], effect: '+1 fighter damage per rank.' },
    { id: 'fieldcraft', name: 'Field Commander', branch: 'COMMAND', maxRank: 3, requiresLevel: 2, requiresSkills: [{ id: 'mindControl', rank: 1 }], effect: '+1 fighter defense per rank.' },
    { id: 'fieldMedic', name: 'Field Medic', branch: 'COMMAND', maxRank: 3, requiresLevel: 2, requiresSkills: [{ id: 'fieldcraft', rank: 1 }], effect: '+2 daily recovery per rank.' },
    { id: 'patronage', name: 'Patron Network', branch: 'INFLUENCE', maxRank: 3, requiresLevel: 2, effect: '+5% bout rewards per rank.' },
    { id: 'oratory', name: 'Voice of the Crowd', branch: 'INFLUENCE', maxRank: 3, requiresLevel: 3, requiresSkills: [{ id: 'patronage', rank: 1 }], effect: '+5% renown per rank.' },
    { id: 'quartermaster', name: 'Clever Quartermaster', branch: 'HOUSEHOLD', maxRank: 3, requiresLevel: 1, effect: 'Market goods cost 5% less per rank.' },
    { id: 'stewardship', name: 'House Steward', branch: 'HOUSEHOLD', maxRank: 2, requiresLevel: 3, requiresSkills: [{ id: 'quartermaster', rank: 1 }], effect: 'Reduce daily grain upkeep by 1 per fighter per rank.' }
  ];

  const CLASS_SKILL_TREES = {
    murmillo: [
      { id: 'murmillo-iron-wall', name: 'Iron Wall', description: '+1 defense.', requiredLevel: 2, bonus: { defense: 1 } },
      { id: 'murmillo-shield-catch', name: 'Shield Catch', description: '+2 guard strength.', requiredLevel: 4, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'murmillo-iron-wall', rank: 1 }], bonus: { guardBonus: 2 } },
      { id: 'murmillo-second-wind', name: 'Second Wind', description: '+2 technique healing.', requiredLevel: 6, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'murmillo-shield-catch', rank: 1 }], bonus: { healing: 2 } },
      { id: 'murmillo-steel-breath', name: 'Steel Breath', description: '+1 endurance.', requiredLevel: 8, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'murmillo-second-wind', rank: 1 }], bonus: { endurance: 1 } },
      { id: 'murmillo-bastion-heart', name: 'Bastion Heart', description: '+1 vitality.', requiredLevel: 10, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'murmillo-steel-breath', rank: 1 }], bonus: { vitality: 1 } },
      { id: 'murmillo-shield-bash', name: 'Shield Bash', description: '+1 strike damage.', requiredLevel: 4, path: 'counterguard', pathName: 'Counterguard', requiresSkills: [{ id: 'murmillo-iron-wall', rank: 1 }], bonus: { damage: 1 } },
      { id: 'murmillo-unbroken-riposte', name: 'Unbroken Riposte', description: '+2 signature damage.', requiredLevel: 6, path: 'counterguard', pathName: 'Counterguard', requiresSkills: [{ id: 'murmillo-shield-bash', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'murmillo-shoulder-counter', name: 'Shoulder Counter', description: '+1 reflexes.', requiredLevel: 8, path: 'counterguard', pathName: 'Counterguard', requiresSkills: [{ id: 'murmillo-unbroken-riposte', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'murmillo-iron-reply', name: 'Iron Reply', description: '+1 technique.', requiredLevel: 10, path: 'counterguard', pathName: 'Counterguard', requiresSkills: [{ id: 'murmillo-shoulder-counter', rank: 1 }], bonus: { technique: 1 } }
    ],
    retiarius: [
      { id: 'retiarius-barbed-net', name: 'Barbed Net', description: '+2 signature damage.', requiredLevel: 2, bonus: { techniqueDamage: 2 } },
      { id: 'retiarius-quick-step', name: 'Quick Step', description: '+1 defense.', requiredLevel: 4, path: 'entangler', pathName: 'Entangler', requiresSkills: [{ id: 'retiarius-barbed-net', rank: 1 }], bonus: { defense: 1 } },
      { id: 'retiarius-entangle', name: 'Weighted Mesh', description: '+2 weakening strength.', requiredLevel: 6, path: 'entangler', pathName: 'Entangler', requiresSkills: [{ id: 'retiarius-quick-step', rank: 1 }], bonus: { weaken: 2 } },
      { id: 'retiarius-tighten-the-net', name: 'Tighten the Net', description: '+1 discipline.', requiredLevel: 8, path: 'entangler', pathName: 'Entangler', requiresSkills: [{ id: 'retiarius-entangle', rank: 1 }], bonus: { discipline: 1 } },
      { id: 'retiarius-web-of-steel', name: 'Web of Steel', description: '+1 perception.', requiredLevel: 10, path: 'entangler', pathName: 'Entangler', requiresSkills: [{ id: 'retiarius-tighten-the-net', rank: 1 }], bonus: { perception: 1 } },
      { id: 'retiarius-hooking-line', name: 'Hooking Line', description: '+4 disarm rating.', requiredLevel: 4, path: 'harrier', pathName: 'Harrier', requiresSkills: [{ id: 'retiarius-barbed-net', rank: 1 }], bonus: { disarm: 4 } },
      { id: 'retiarius-tidal-feint', name: 'Tidal Feint', description: '+1 reflexes.', requiredLevel: 6, path: 'harrier', pathName: 'Harrier', requiresSkills: [{ id: 'retiarius-hooking-line', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'retiarius-flowing-line', name: 'Flowing Line', description: '+1 agility.', requiredLevel: 8, path: 'harrier', pathName: 'Harrier', requiresSkills: [{ id: 'retiarius-tidal-feint', rank: 1 }], bonus: { agility: 1 } },
      { id: 'retiarius-untouchable-step', name: 'Untouchable Step', description: '+1 reflexes.', requiredLevel: 10, path: 'harrier', pathName: 'Harrier', requiresSkills: [{ id: 'retiarius-flowing-line', rank: 1 }], bonus: { reflexes: 1 } }
    ],
    thraex: [
      { id: 'thraex-sica-edge', name: 'Sica Edge', description: '+1 strike damage.', requiredLevel: 2, bonus: { damage: 1 } },
      { id: 'thraex-high-guard', name: 'High Guard', description: '+1 defense.', requiredLevel: 4, path: 'duelist', pathName: 'Duelist', requiresSkills: [{ id: 'thraex-sica-edge', rank: 1 }], bonus: { defense: 1 } },
      { id: 'thraex-flurry', name: 'Flurry Drill', description: '+2 signature damage.', requiredLevel: 6, path: 'duelist', pathName: 'Duelist', requiresSkills: [{ id: 'thraex-high-guard', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'thraex-measured-cut', name: 'Measured Cut', description: '+1 perception.', requiredLevel: 8, path: 'duelist', pathName: 'Duelist', requiresSkills: [{ id: 'thraex-flurry', rank: 1 }], bonus: { perception: 1 } },
      { id: 'thraex-perfect-angle', name: 'Perfect Angle', description: '+1 technique.', requiredLevel: 10, path: 'duelist', pathName: 'Duelist', requiresSkills: [{ id: 'thraex-measured-cut', rank: 1 }], bonus: { technique: 1 } },
      { id: 'thraex-hooked-footwork', name: 'Hooked Footwork', description: '+1 reflexes.', requiredLevel: 4, path: 'aggressor', pathName: 'Aggressor', requiresSkills: [{ id: 'thraex-sica-edge', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'thraex-sica-pressure', name: 'Sica Pressure', description: '+2 strike damage.', requiredLevel: 6, path: 'aggressor', pathName: 'Aggressor', requiresSkills: [{ id: 'thraex-hooked-footwork', rank: 1 }], bonus: { damage: 2 } },
      { id: 'thraex-relentless-hunt', name: 'Relentless Hunt', description: '+1 strength.', requiredLevel: 8, path: 'aggressor', pathName: 'Aggressor', requiresSkills: [{ id: 'thraex-sica-pressure', rank: 1 }], bonus: { strength: 1 } },
      { id: 'thraex-open-flank', name: 'Open Flank', description: '+1 agility.', requiredLevel: 10, path: 'aggressor', pathName: 'Aggressor', requiresSkills: [{ id: 'thraex-relentless-hunt', rank: 1 }], bonus: { agility: 1 } }
    ],
    secutor: [
      { id: 'secutor-iron-helm', name: 'Iron Helm', description: '+2 defense.', requiredLevel: 2, bonus: { defense: 2 } },
      { id: 'secutor-pursuit', name: 'Relentless Pursuit', description: '+1 signature damage.', requiredLevel: 4, path: 'pursuer', pathName: 'Pursuer', requiresSkills: [{ id: 'secutor-iron-helm', rank: 1 }], bonus: { techniqueDamage: 1 } },
      { id: 'secutor-counter', name: 'Counterweight', description: '+2 guard strength.', requiredLevel: 6, path: 'pursuer', pathName: 'Pursuer', requiresSkills: [{ id: 'secutor-pursuit', rank: 1 }], bonus: { guardBonus: 2 } },
      { id: 'secutor-closing-helm', name: 'Closing Helm', description: '+1 agility.', requiredLevel: 8, path: 'pursuer', pathName: 'Pursuer', requiresSkills: [{ id: 'secutor-counter', rank: 1 }], bonus: { agility: 1 } },
      { id: 'secutor-final-distance', name: 'Final Distance', description: '+1 strength.', requiredLevel: 10, path: 'pursuer', pathName: 'Pursuer', requiresSkills: [{ id: 'secutor-closing-helm', rank: 1 }], bonus: { strength: 1 } },
      { id: 'secutor-interlocking-guard', name: 'Interlocking Guard', description: '+1 guard strength.', requiredLevel: 4, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'secutor-iron-helm', rank: 1 }], bonus: { guardBonus: 1 } },
      { id: 'secutor-shoulder-press', name: 'Shoulder Press', description: '+2 weakening strength.', requiredLevel: 6, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'secutor-interlocking-guard', rank: 1 }], bonus: { weaken: 2 } },
      { id: 'secutor-iron-formation', name: 'Iron Formation', description: '+1 vitality.', requiredLevel: 8, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'secutor-shoulder-press', rank: 1 }], bonus: { vitality: 1 } },
      { id: 'secutor-unbroken-vanguard', name: 'Unbroken Vanguard', description: '+1 endurance.', requiredLevel: 10, path: 'bulwark', pathName: 'Bulwark', requiresSkills: [{ id: 'secutor-iron-formation', rank: 1 }], bonus: { endurance: 1 } }
    ],
    dimachaerus: [
      { id: 'dimachaerus-crosscut', name: 'Crosscut', description: '+2 strike damage.', requiredLevel: 2, bonus: { damage: 2 } },
      { id: 'dimachaerus-flow', name: 'Blade Flow', description: '+2 signature damage.', requiredLevel: 4, path: 'twinblade', pathName: 'Twinblade', requiresSkills: [{ id: 'dimachaerus-crosscut', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'dimachaerus-deflect', name: 'Deflecting Blades', description: '+1 defense.', requiredLevel: 6, path: 'twinblade', pathName: 'Twinblade', requiresSkills: [{ id: 'dimachaerus-flow', rank: 1 }], bonus: { defense: 1 } },
      { id: 'dimachaerus-flowing-guard', name: 'Flowing Guard', description: '+1 reflexes.', requiredLevel: 8, path: 'twinblade', pathName: 'Twinblade', requiresSkills: [{ id: 'dimachaerus-deflect', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'dimachaerus-dual-rhythm', name: 'Dual Rhythm', description: '+1 agility.', requiredLevel: 10, path: 'twinblade', pathName: 'Twinblade', requiresSkills: [{ id: 'dimachaerus-flowing-guard', rank: 1 }], bonus: { agility: 1 } },
      { id: 'dimachaerus-whirling-step', name: 'Whirling Step', description: '+1 reflexes.', requiredLevel: 4, path: 'dervish', pathName: 'Dervish', requiresSkills: [{ id: 'dimachaerus-crosscut', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'dimachaerus-rending-pair', name: 'Rending Pair', description: '+2 strike damage.', requiredLevel: 6, path: 'dervish', pathName: 'Dervish', requiresSkills: [{ id: 'dimachaerus-whirling-step', rank: 1 }], bonus: { damage: 2 } },
      { id: 'dimachaerus-whirl-step', name: 'Whirl Step', description: '+1 agility.', requiredLevel: 8, path: 'dervish', pathName: 'Dervish', requiresSkills: [{ id: 'dimachaerus-rending-pair', rank: 1 }], bonus: { agility: 1 } },
      { id: 'dimachaerus-perfect-storm', name: 'Perfect Storm', description: '+1 technique.', requiredLevel: 10, path: 'dervish', pathName: 'Dervish', requiresSkills: [{ id: 'dimachaerus-whirl-step', rank: 1 }], bonus: { technique: 1 } }
    ],
    hoplomachus: [
      { id: 'hoplomachus-spearhead', name: 'Spearhead', description: '+2 signature damage.', requiredLevel: 2, bonus: { techniqueDamage: 2 } },
      { id: 'hoplomachus-parmula', name: 'Parmula Guard', description: '+1 defense.', requiredLevel: 4, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'hoplomachus-spearhead', rank: 1 }], bonus: { defense: 1 } },
      { id: 'hoplomachus-pinning-thrust', name: 'Pinning Thrust', description: '+2 weakening strength.', requiredLevel: 6, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'hoplomachus-parmula', rank: 1 }], bonus: { weaken: 2 } },
      { id: 'hoplomachus-locked-shield', name: 'Locked Shield', description: '+1 endurance.', requiredLevel: 8, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'hoplomachus-pinning-thrust', rank: 1 }], bonus: { endurance: 1 } },
      { id: 'hoplomachus-pillar-line', name: 'Pillar Line', description: '+1 defense.', requiredLevel: 10, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'hoplomachus-locked-shield', rank: 1 }], bonus: { defense: 1 } },
      { id: 'hoplomachus-long-measure', name: 'Long Measure', description: '+1 perception.', requiredLevel: 4, path: 'lancer', pathName: 'Lancer', requiresSkills: [{ id: 'hoplomachus-spearhead', rank: 1 }], bonus: { perception: 1 } },
      { id: 'hoplomachus-impaling-line', name: 'Impaling Line', description: '+2 signature damage.', requiredLevel: 6, path: 'lancer', pathName: 'Lancer', requiresSkills: [{ id: 'hoplomachus-long-measure', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'hoplomachus-measured-reach', name: 'Measured Reach', description: '+1 perception.', requiredLevel: 8, path: 'lancer', pathName: 'Lancer', requiresSkills: [{ id: 'hoplomachus-impaling-line', rank: 1 }], bonus: { perception: 1 } },
      { id: 'hoplomachus-spear-tempo', name: 'Spear Tempo', description: '+1 agility.', requiredLevel: 10, path: 'lancer', pathName: 'Lancer', requiresSkills: [{ id: 'hoplomachus-measured-reach', rank: 1 }], bonus: { agility: 1 } }
    ],
    provocator: [
      { id: 'provocator-pavis', name: 'Pavis Drill', description: '+1 defense.', requiredLevel: 2, bonus: { defense: 1 } },
      { id: 'provocator-riposte', name: 'Riposte', description: '+2 signature damage.', requiredLevel: 4, path: 'riposte', pathName: 'Riposte', requiresSkills: [{ id: 'provocator-pavis', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'provocator-breath', name: 'Measured Breath', description: '+2 technique healing.', requiredLevel: 6, path: 'riposte', pathName: 'Riposte', requiresSkills: [{ id: 'provocator-riposte', rank: 1 }], bonus: { healing: 2 } },
      { id: 'provocator-calm-answer', name: 'Calm Answer', description: '+1 discipline.', requiredLevel: 8, path: 'riposte', pathName: 'Riposte', requiresSkills: [{ id: 'provocator-breath', rank: 1 }], bonus: { discipline: 1 } },
      { id: 'provocator-deadly-patience', name: 'Deadly Patience', description: '+1 perception.', requiredLevel: 10, path: 'riposte', pathName: 'Riposte', requiresSkills: [{ id: 'provocator-calm-answer', rank: 1 }], bonus: { perception: 1 } },
      { id: 'provocator-inside-line', name: 'Inside Line', description: '+2 strike damage.', requiredLevel: 4, path: 'pressure', pathName: 'Pressure', requiresSkills: [{ id: 'provocator-pavis', rank: 1 }], bonus: { damage: 2 } },
      { id: 'provocator-rhythm-break', name: 'Rhythm Break', description: '+2 weakening strength.', requiredLevel: 6, path: 'pressure', pathName: 'Pressure', requiresSkills: [{ id: 'provocator-inside-line', rank: 1 }], bonus: { weaken: 2 } },
      { id: 'provocator-unbroken-pace', name: 'Unbroken Pace', description: '+1 endurance.', requiredLevel: 8, path: 'pressure', pathName: 'Pressure', requiresSkills: [{ id: 'provocator-rhythm-break', rank: 1 }], bonus: { endurance: 1 } },
      { id: 'provocator-pressing-line', name: 'Pressing Line', description: '+1 strength.', requiredLevel: 10, path: 'pressure', pathName: 'Pressure', requiresSkills: [{ id: 'provocator-unbroken-pace', rank: 1 }], bonus: { strength: 1 } }
    ],
    bestiarius: [
      { id: 'bestiarius-venabulum', name: 'Venabulum Point', description: '+2 signature damage.', requiredLevel: 2, bonus: { techniqueDamage: 2 } },
      { id: 'bestiarius-beast-lore', name: 'Beast Lore', description: '+2 damage against beasts.', requiredLevel: 4, path: 'beastHunter', pathName: 'Beast Hunter', requiresSkills: [{ id: 'bestiarius-venabulum', rank: 1 }], bonus: { beastDamage: 2 } },
      { id: 'bestiarius-hunter-guard', name: 'Hunter’s Guard', description: '+1 defense.', requiredLevel: 6, path: 'beastHunter', pathName: 'Beast Hunter', requiresSkills: [{ id: 'bestiarius-beast-lore', rank: 1 }], bonus: { defense: 1 } },
      { id: 'bestiarius-tracker-instinct', name: 'Tracker Instinct', description: '+1 reflexes.', requiredLevel: 8, path: 'beastHunter', pathName: 'Beast Hunter', requiresSkills: [{ id: 'bestiarius-hunter-guard', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'bestiarius-final-strike', name: 'Final Strike', description: '+1 strength.', requiredLevel: 10, path: 'beastHunter', pathName: 'Beast Hunter', requiresSkills: [{ id: 'bestiarius-tracker-instinct', rank: 1 }], bonus: { strength: 1 } },
      { id: 'bestiarius-read-the-beast', name: 'Read the Beast', description: '+1 perception.', requiredLevel: 4, path: 'tracker', pathName: 'Tracker', requiresSkills: [{ id: 'bestiarius-venabulum', rank: 1 }], bonus: { perception: 1 } },
      { id: 'bestiarius-crippling-thrust', name: 'Crippling Thrust', description: '+2 weakening strength.', requiredLevel: 6, path: 'tracker', pathName: 'Tracker', requiresSkills: [{ id: 'bestiarius-read-the-beast', rank: 1 }], bonus: { weaken: 2 } },
      { id: 'bestiarius-scent-of-weakness', name: 'Scent of Weakness', description: '+1 perception.', requiredLevel: 8, path: 'tracker', pathName: 'Tracker', requiresSkills: [{ id: 'bestiarius-crippling-thrust', rank: 1 }], bonus: { perception: 1 } },
      { id: 'bestiarius-trail-memory', name: 'Trail Memory', description: '+1 intelligence.', requiredLevel: 10, path: 'tracker', pathName: 'Tracker', requiresSkills: [{ id: 'bestiarius-scent-of-weakness', rank: 1 }], bonus: { intelligence: 1 } }
    ],
    laquearius: [
      { id: 'laquearius-snare', name: 'Snare Timing', description: '+2 weakening strength.', requiredLevel: 2, bonus: { weaken: 2 } },
      { id: 'laquearius-draw', name: 'Hook and Draw', description: '+2 signature damage.', requiredLevel: 4, path: 'trapper', pathName: 'Trapper', requiresSkills: [{ id: 'laquearius-snare', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'laquearius-distance', name: 'Keep Distance', description: '+1 defense.', requiredLevel: 6, path: 'trapper', pathName: 'Trapper', requiresSkills: [{ id: 'laquearius-draw', rank: 1 }], bonus: { defense: 1 } },
      { id: 'laquearius-set-the-ground', name: 'Set the Ground', description: '+1 intelligence.', requiredLevel: 8, path: 'trapper', pathName: 'Trapper', requiresSkills: [{ id: 'laquearius-distance', rank: 1 }], bonus: { intelligence: 1 } },
      { id: 'laquearius-snaring-step', name: 'Snaring Step', description: '+1 reflexes.', requiredLevel: 10, path: 'trapper', pathName: 'Trapper', requiresSkills: [{ id: 'laquearius-set-the-ground', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'laquearius-ankle-bind', name: 'Ankle Bind', description: '+4 disarm rating.', requiredLevel: 4, path: 'lasso', pathName: 'Lasso', requiresSkills: [{ id: 'laquearius-snare', rank: 1 }], bonus: { disarm: 4 } },
      { id: 'laquearius-netted-prey', name: 'Netted Prey', description: '+2 signature damage.', requiredLevel: 6, path: 'lasso', pathName: 'Lasso', requiresSkills: [{ id: 'laquearius-ankle-bind', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'laquearius-coiled-strength', name: 'Coiled Strength', description: '+1 strength.', requiredLevel: 8, path: 'lasso', pathName: 'Lasso', requiresSkills: [{ id: 'laquearius-netted-prey', rank: 1 }], bonus: { strength: 1 } },
      { id: 'laquearius-capturing-eye', name: 'Capturing Eye', description: '+1 perception.', requiredLevel: 10, path: 'lasso', pathName: 'Lasso', requiresSkills: [{ id: 'laquearius-coiled-strength', rank: 1 }], bonus: { perception: 1 } }
    ],
    scissor: [
      { id: 'scissor-crescent', name: 'Crescent Edge', description: '+2 strike damage.', requiredLevel: 2, bonus: { damage: 2 } },
      { id: 'scissor-gauntlet', name: 'Gauntlet Guard', description: '+2 defense.', requiredLevel: 4, path: 'armored', pathName: 'Armored Executioner', requiresSkills: [{ id: 'scissor-crescent', rank: 1 }], bonus: { defense: 2 } },
      { id: 'scissor-sweep', name: 'Low Sweep', description: '+2 signature damage.', requiredLevel: 6, path: 'armored', pathName: 'Armored Executioner', requiresSkills: [{ id: 'scissor-gauntlet', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'scissor-iron-shell', name: 'Iron Shell', description: '+1 endurance.', requiredLevel: 8, path: 'armored', pathName: 'Armored Executioner', requiresSkills: [{ id: 'scissor-sweep', rank: 1 }], bonus: { endurance: 1 } },
      { id: 'scissor-executioner-frame', name: 'Executioner Frame', description: '+1 vitality.', requiredLevel: 10, path: 'armored', pathName: 'Armored Executioner', requiresSkills: [{ id: 'scissor-iron-shell', rank: 1 }], bonus: { vitality: 1 } },
      { id: 'scissor-ankle-sever', name: 'Ankle Sever', description: '+2 weakening strength.', requiredLevel: 4, path: 'severer', pathName: 'Severer', requiresSkills: [{ id: 'scissor-crescent', rank: 1 }], bonus: { weaken: 2 } },
      { id: 'scissor-bloodletting', name: 'Bloodletting', description: '+2 strike damage.', requiredLevel: 6, path: 'severer', pathName: 'Severer', requiresSkills: [{ id: 'scissor-ankle-sever', rank: 1 }], bonus: { damage: 2 } },
      { id: 'scissor-low-line', name: 'Low Line', description: '+1 agility.', requiredLevel: 8, path: 'severer', pathName: 'Severer', requiresSkills: [{ id: 'scissor-bloodletting', rank: 1 }], bonus: { agility: 1 } },
      { id: 'scissor-deep-cut', name: 'Deep Cut', description: '+1 technique.', requiredLevel: 10, path: 'severer', pathName: 'Severer', requiresSkills: [{ id: 'scissor-low-line', rank: 1 }], bonus: { technique: 1 } }
    ],
    samurai: [
      { id: 'samurai-quick-draw', name: 'Quick Draw', description: '+2 signature damage.', requiredLevel: 2, bonus: { techniqueDamage: 2 } },
      { id: 'samurai-reading', name: 'Read the Opening', description: '+1 defense and +2 guard strength.', requiredLevel: 4, path: 'measuredBlade', pathName: 'Measured Blade', requiresSkills: [{ id: 'samurai-quick-draw', rank: 1 }], bonus: { defense: 1, guardBonus: 2 } },
      { id: 'samurai-perfect-cut', name: 'Perfect Cut', description: '+2 strike damage.', requiredLevel: 6, path: 'measuredBlade', pathName: 'Measured Blade', requiresSkills: [{ id: 'samurai-reading', rank: 1 }], bonus: { damage: 2 } },
      { id: 'samurai-single-breath', name: 'Single Breath', description: '+1 perception.', requiredLevel: 8, path: 'measuredBlade', pathName: 'Measured Blade', requiresSkills: [{ id: 'samurai-perfect-cut', rank: 1 }], bonus: { perception: 1 } },
      { id: 'samurai-perfect-interval', name: 'Perfect Interval', description: '+1 technique.', requiredLevel: 10, path: 'measuredBlade', pathName: 'Measured Blade', requiresSkills: [{ id: 'samurai-single-breath', rank: 1 }], bonus: { technique: 1 } },
      { id: 'samurai-empty-mind', name: 'Empty Mind', description: '+1 reflexes.', requiredLevel: 4, path: 'fencer', pathName: 'Fencer', requiresSkills: [{ id: 'samurai-quick-draw', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'samurai-hundred-fold', name: 'Hundred-Fold Strike', description: '+2 signature damage.', requiredLevel: 6, path: 'fencer', pathName: 'Fencer', requiresSkills: [{ id: 'samurai-empty-mind', rank: 1 }], bonus: { techniqueDamage: 2 } },
      { id: 'samurai-empty-distance', name: 'Empty Distance', description: '+1 agility.', requiredLevel: 8, path: 'fencer', pathName: 'Fencer', requiresSkills: [{ id: 'samurai-hundred-fold', rank: 1 }], bonus: { agility: 1 } },
      { id: 'samurai-unbroken-focus', name: 'Unbroken Focus', description: '+1 reflexes.', requiredLevel: 10, path: 'fencer', pathName: 'Fencer', requiresSkills: [{ id: 'samurai-empty-distance', rank: 1 }], bonus: { reflexes: 1 } }
    ],
    norse_raider: [
      { id: 'norse-raider-cleave', name: 'Axe Cleave', description: '+2 strike damage.', requiredLevel: 2, bonus: { damage: 2 } },
      { id: 'norse-raider-hardiness', name: 'Sea-Hardened', description: '+1 defense and +2 guard strength.', requiredLevel: 4, path: 'seaVeteran', pathName: 'Sea Veteran', requiresSkills: [{ id: 'norse-raider-cleave', rank: 1 }], bonus: { defense: 1, guardBonus: 2 } },
      { id: 'norse-raider-berserk', name: 'Battle Fury', description: '+3 signature damage, but no defensive bonus.', requiredLevel: 6, path: 'seaVeteran', pathName: 'Sea Veteran', requiresSkills: [{ id: 'norse-raider-hardiness', rank: 1 }], bonus: { techniqueDamage: 3 } },
      { id: 'norse-raider-sea-legs', name: 'Sea Legs', description: '+1 endurance.', requiredLevel: 8, path: 'seaVeteran', pathName: 'Sea Veteran', requiresSkills: [{ id: 'norse-raider-berserk', rank: 1 }], bonus: { endurance: 1 } },
      { id: 'norse-raider-deep-resolve', name: 'Deep Resolve', description: '+1 vitality.', requiredLevel: 10, path: 'seaVeteran', pathName: 'Sea Veteran', requiresSkills: [{ id: 'norse-raider-sea-legs', rank: 1 }], bonus: { vitality: 1 } },
      { id: 'norse-raider-raiding-footwork', name: 'Raiding Footwork', description: '+1 reflexes.', requiredLevel: 4, path: 'raider', pathName: 'Raider', requiresSkills: [{ id: 'norse-raider-cleave', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'norse-raider-bone-breaker', name: 'Bone Breaker', description: '+2 strike damage.', requiredLevel: 6, path: 'raider', pathName: 'Raider', requiresSkills: [{ id: 'norse-raider-raiding-footwork', rank: 1 }], bonus: { damage: 2 } },
      { id: 'norse-raider-fast-raid', name: 'Fast Raid', description: '+1 agility.', requiredLevel: 8, path: 'raider', pathName: 'Raider', requiresSkills: [{ id: 'norse-raider-bone-breaker', rank: 1 }], bonus: { agility: 1 } },
      { id: 'norse-raider-axe-flow', name: 'Axe Flow', description: '+1 technique.', requiredLevel: 10, path: 'raider', pathName: 'Raider', requiresSkills: [{ id: 'norse-raider-fast-raid', rank: 1 }], bonus: { technique: 1 } }
    ],
    sagittarius: [
      { id: 'sagittarius-quick-nock', name: 'Quick Nock', description: '+2 bow damage.', requiredLevel: 2, bonus: { bowDamage: 2 } },
      { id: 'sagittarius-keen-eye', name: 'Keen Eye', description: '+1 perception.', requiredLevel: 4, path: 'deadeye', pathName: 'Deadeye', requiresSkills: [{ id: 'sagittarius-quick-nock', rank: 1 }], bonus: { perception: 1 } },
      { id: 'sagittarius-volley', name: 'Volley Drill', description: '+3 signature damage.', requiredLevel: 6, path: 'deadeye', pathName: 'Deadeye', requiresSkills: [{ id: 'sagittarius-keen-eye', rank: 1 }], bonus: { techniqueDamage: 3 } },
      { id: 'sagittarius-long-sight', name: 'Long Sight', description: '+1 perception.', requiredLevel: 8, path: 'deadeye', pathName: 'Deadeye', requiresSkills: [{ id: 'sagittarius-volley', rank: 1 }], bonus: { perception: 1 } },
      { id: 'sagittarius-still-hand', name: 'Still Hand', description: '+1 reflexes.', requiredLevel: 10, path: 'deadeye', pathName: 'Deadeye', requiresSkills: [{ id: 'sagittarius-long-sight', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'sagittarius-retreating-shot', name: 'Retreating Shot', description: '+1 defense.', requiredLevel: 4, path: 'skirmisher', pathName: 'Skirmisher', requiresSkills: [{ id: 'sagittarius-quick-nock', rank: 1 }], bonus: { defense: 1 } },
      { id: 'sagittarius-range-finder', name: 'Range Finder', description: '+2 bow damage.', requiredLevel: 6, path: 'skirmisher', pathName: 'Skirmisher', requiresSkills: [{ id: 'sagittarius-retreating-shot', rank: 1 }], bonus: { bowDamage: 2 } },
      { id: 'sagittarius-moving-mark', name: 'Moving Mark', description: '+1 agility.', requiredLevel: 8, path: 'skirmisher', pathName: 'Skirmisher', requiresSkills: [{ id: 'sagittarius-range-finder', rank: 1 }], bonus: { agility: 1 } },
      { id: 'sagittarius-fieldcraft', name: 'Fieldcraft', description: '+1 discipline.', requiredLevel: 10, path: 'skirmisher', pathName: 'Skirmisher', requiresSkills: [{ id: 'sagittarius-moving-mark', rank: 1 }], bonus: { discipline: 1 } }
    ],
    ballistarius: [
      { id: 'ballistarius-heavy-bolt', name: 'Heavy Bolt', description: '+2 crossbow damage.', requiredLevel: 2, bonus: { crossbowDamage: 2 } },
      { id: 'ballistarius-steady-stock', name: 'Steady Stock', description: '+1 reflexes.', requiredLevel: 4, path: 'siegeEngineer', pathName: 'Siege Engineer', requiresSkills: [{ id: 'ballistarius-heavy-bolt', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'ballistarius-piercing-shot', name: 'Piercing Shot', description: '+3 signature damage.', requiredLevel: 6, path: 'siegeEngineer', pathName: 'Siege Engineer', requiresSkills: [{ id: 'ballistarius-steady-stock', rank: 1 }], bonus: { techniqueDamage: 3 } },
      { id: 'ballistarius-crank-mastery', name: 'Crank Mastery', description: '+1 strength.', requiredLevel: 8, path: 'siegeEngineer', pathName: 'Siege Engineer', requiresSkills: [{ id: 'ballistarius-piercing-shot', rank: 1 }], bonus: { strength: 1 } },
      { id: 'ballistarius-steady-breath', name: 'Steady Breath', description: '+1 endurance.', requiredLevel: 10, path: 'siegeEngineer', pathName: 'Siege Engineer', requiresSkills: [{ id: 'ballistarius-crank-mastery', rank: 1 }], bonus: { endurance: 1 } },
      { id: 'ballistarius-anchored-frame', name: 'Anchored Frame', description: '+1 defense.', requiredLevel: 4, path: 'crewmaster', pathName: 'Crewmaster', requiresSkills: [{ id: 'ballistarius-heavy-bolt', rank: 1 }], bonus: { defense: 1 } },
      { id: 'ballistarius-splintering-bolt', name: 'Splintering Bolt', description: '+2 crossbow damage.', requiredLevel: 6, path: 'crewmaster', pathName: 'Crewmaster', requiresSkills: [{ id: 'ballistarius-anchored-frame', rank: 1 }], bonus: { crossbowDamage: 2 } },
      { id: 'ballistarius-powder-eye', name: 'Powder Eye', description: '+1 perception.', requiredLevel: 8, path: 'crewmaster', pathName: 'Crewmaster', requiresSkills: [{ id: 'ballistarius-splintering-bolt', rank: 1 }], bonus: { perception: 1 } },
      { id: 'ballistarius-crew-focus', name: 'Crew Focus', description: '+1 discipline.', requiredLevel: 10, path: 'crewmaster', pathName: 'Crewmaster', requiresSkills: [{ id: 'ballistarius-powder-eye', rank: 1 }], bonus: { discipline: 1 } }
    ],
    pugilist: [
      { id: 'pugilist-iron-fist', name: 'Iron Fist', description: '+2 unarmed damage.', requiredLevel: 2, bonus: { unarmedDamage: 2 } },
      { id: 'pugilist-wrist-control', name: 'Wrist Control', description: '+8 disarm rating.', requiredLevel: 4, path: 'grappler', pathName: 'Grappler', requiresSkills: [{ id: 'pugilist-iron-fist', rank: 1 }], bonus: { disarm: 8 } },
      { id: 'pugilist-clinch', name: 'Arena Clinch', description: '+3 signature damage.', requiredLevel: 6, path: 'grappler', pathName: 'Grappler', requiresSkills: [{ id: 'pugilist-wrist-control', rank: 1 }], bonus: { techniqueDamage: 3 } },
      { id: 'pugilist-locking-grip', name: 'Locking Grip', description: '+1 strength.', requiredLevel: 8, path: 'grappler', pathName: 'Grappler', requiresSkills: [{ id: 'pugilist-clinch', rank: 1 }], bonus: { strength: 1 } },
      { id: 'pugilist-close-control', name: 'Close Control', description: '+1 technique.', requiredLevel: 10, path: 'grappler', pathName: 'Grappler', requiresSkills: [{ id: 'pugilist-locking-grip', rank: 1 }], bonus: { technique: 1 } },
      { id: 'pugilist-body-blow', name: 'Body Blow', description: '+2 weakening strength.', requiredLevel: 4, path: 'boxer', pathName: 'Boxer', requiresSkills: [{ id: 'pugilist-iron-fist', rank: 1 }], bonus: { weaken: 2 } },
      { id: 'pugilist-slip-counter', name: 'Slip Counter', description: '+1 reflexes.', requiredLevel: 6, path: 'boxer', pathName: 'Boxer', requiresSkills: [{ id: 'pugilist-body-blow', rank: 1 }], bonus: { reflexes: 1 } },
      { id: 'pugilist-light-feet', name: 'Light Feet', description: '+1 agility.', requiredLevel: 8, path: 'boxer', pathName: 'Boxer', requiresSkills: [{ id: 'pugilist-slip-counter', rank: 1 }], bonus: { agility: 1 } },
      { id: 'pugilist-counter-reading', name: 'Counter Reading', description: '+1 reflexes.', requiredLevel: 10, path: 'boxer', pathName: 'Boxer', requiresSkills: [{ id: 'pugilist-light-feet', rank: 1 }], bonus: { reflexes: 1 } }
    ],
    spartan: [
      { id: 'spartan-agoge', name: 'Agoge Conditioning', description: '+1 endurance and +1 vitality.', requiredLevel: 2, bonus: { endurance: 1, vitality: 1 } },
      { id: 'spartan-wall', name: 'Shield Wall', description: '+2 guard strength and +1 defense.', requiredLevel: 4, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'spartan-agoge', rank: 1 }], bonus: { guardBonus: 2, defense: 1 } },
      { id: 'spartan-locked-line', name: 'Locked Line', description: '+2 technique healing.', requiredLevel: 6, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'spartan-wall', rank: 1 }], bonus: { healing: 2 } },
      { id: 'spartan-iron-agoge', name: 'Iron Agoge', description: '+1 endurance.', requiredLevel: 8, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'spartan-locked-line', rank: 1 }], bonus: { endurance: 1 } },
      { id: 'spartan-wall-of-oaths', name: 'Wall of Oaths', description: '+1 vitality.', requiredLevel: 10, path: 'phalanx', pathName: 'Phalanx', requiresSkills: [{ id: 'spartan-iron-agoge', rank: 1 }], bonus: { vitality: 1 } },
      { id: 'spartan-countermarch', name: 'Countermarch', description: '+1 reflexes and +1 perception.', requiredLevel: 4, path: 'countermarch', pathName: 'Countermarch', requiresSkills: [{ id: 'spartan-agoge', rank: 1 }], bonus: { reflexes: 1, perception: 1 } },
      { id: 'spartan-oath', name: 'Oath of the Three Hundred', description: '+3 signature damage.', requiredLevel: 6, path: 'countermarch', pathName: 'Countermarch', requiresSkills: [{ id: 'spartan-countermarch', rank: 1 }], bonus: { techniqueDamage: 3 } },
      { id: 'spartan-turning-shield', name: 'Turning Shield', description: '+1 agility.', requiredLevel: 8, path: 'countermarch', pathName: 'Countermarch', requiresSkills: [{ id: 'spartan-oath', rank: 1 }], bonus: { agility: 1 } },
      { id: 'spartan-final-command', name: 'Final Command', description: '+1 discipline.', requiredLevel: 10, path: 'countermarch', pathName: 'Countermarch', requiresSkills: [{ id: 'spartan-turning-shield', rank: 1 }], bonus: { discipline: 1 } }
    ]
  };

  const FIGHTER_STAT_FIELDS = Object.freeze([
    'strength', 'technique', 'defense', 'agility', 'luck', 'reflexes', 'intelligence',
    'endurance', 'vitality', 'perception', 'discipline', 'charisma'
  ]);


  // Deep school specializations. Existing nine-node trees and all old skill IDs stay intact;
  // the two school doctrines add their own ten- or eleven-node branch extensions.
  const SPECIALIZATION_SUFFIXES = [
    { id: 'veteran-footwork', label: 'Veteran Footwork' },
    { id: 'tempered-rhythm', label: 'Tempered Rhythm' },
    { id: 'master-measure', label: 'Master Measure' },
    { id: 'unbroken-stance', label: 'Unbroken Stance' },
    { id: 'grand-doctrine', label: 'Grand Doctrine' },
    { id: 'perfected-form', label: 'Perfected Form' },
    { id: 'apex-discipline', label: 'Apex Discipline' }
  ];
  const SPECIALIZATION_TIER_REWARDS = [
    { level: 12, attribute: 1, packageScale: 1.0, extraEffects: {} },
    { level: 14, attribute: 1, packageScale: 1.2, extraEffects: { staminaRecovery: 2 } },
    { level: 16, attribute: 1, packageScale: 1.4, extraEffects: { tempo: 2, evasion: 2, critChance: 1 } },
    { level: 18, attribute: 2, packageScale: 1.6, extraEffects: { pressure: 2, parry: 2, guardPierce: 2, staminaRecovery: 2 } },
    { level: 20, attribute: 2, packageScale: 1.8, extraEffects: { riposte: 4, critChance: 3, guardPierce: 3, evasion: 2, critDamage: 1 } },
    { level: 22, attribute: 3, packageScale: 2.1, extraEffects: { balanceDamage: 4, staminaEfficiency: 4, techniqueEfficiency: 4, pressure: 3 } },
    { level: 24, attribute: 4, packageScale: 2.4, extraEffects: { damage: 3, critDamage: 3, staminaRecovery: 4, reach: 3, guardPierce: 2, riposte: 2 } }
  ];
  const SPECIALIZATION_PACKAGES = {
    guard: { staminaRecovery: 2, guardBonus: 1 },
    counter: { parry: 2, riposte: 1 },
    stamina: { staminaEfficiency: 2, staminaRecovery: 1 },
    control: { balanceDamage: 2, pressure: 2 },
    tempo: { tempo: 2, evasion: 1 },
    pierce: { guardPierce: 2, reach: 1 },
    precision: { critChance: 2, critDamage: 1 },
    mobility: { evasion: 2, tempo: 1 },
    power: { damage: 1, pressure: 2 },
    technique: { techniqueDamage: 2, techniqueEfficiency: 1 },
    disarm: { disarm: 2, weaken: 1 },
    riposte: { riposte: 2, parry: 1 },
    pressure: { pressure: 3, balanceDamage: 1 },
    beast: { beastDamage: 2, critDamage: 1 },
    bow: { bowDamage: 2, critChance: 1 },
    crossbow: { crossbowDamage: 2, guardPierce: 1 },
    grapple: { disarm: 2, balanceDamage: 2 },
    deflect: { parry: 1, evasion: 2 },
    discipline: { tempo: 1, staminaRecovery: 2 },
    endurance: { staminaRecovery: 2, staminaEfficiency: 1 },
    reach: { reach: 2, evasion: 1, tempo: 1 },
    formation: { guardBonus: 2, staminaRecovery: 1, balanceDamage: 1 }
  };
  const SPECIALIZATION_PROFILES = {
    bastion: { packages: ['guard', 'counter', 'endurance', 'control', 'tempo', 'stamina', 'riposte'], stats: ['endurance', 'vitality', 'defense', 'discipline', 'strength', 'endurance', 'vitality'] },
    counter: { packages: ['counter', 'precision', 'tempo', 'riposte', 'stamina', 'control', 'precision'], stats: ['reflexes', 'technique', 'perception', 'discipline', 'agility', 'technique', 'perception'] },
    entangler: { packages: ['control', 'disarm', 'pressure', 'tempo', 'pierce', 'technique', 'riposte'], stats: ['technique', 'perception', 'intelligence', 'reflexes', 'discipline', 'agility', 'technique'] },
    harrier: { packages: ['mobility', 'tempo', 'stamina', 'precision', 'pierce', 'counter', 'mobility'], stats: ['agility', 'reflexes', 'perception', 'technique', 'endurance', 'agility', 'reflexes'] },
    duelist: { packages: ['precision', 'counter', 'tempo', 'control', 'technique', 'stamina', 'riposte'], stats: ['technique', 'perception', 'reflexes', 'intelligence', 'agility', 'technique', 'luck'] },
    aggressor: { packages: ['power', 'control', 'tempo', 'pierce', 'pressure', 'stamina', 'precision'], stats: ['strength', 'agility', 'technique', 'endurance', 'discipline', 'strength', 'luck'] },
    pursuer: { packages: ['mobility', 'tempo', 'power', 'reach', 'stamina', 'control', 'precision'], stats: ['agility', 'strength', 'reflexes', 'perception', 'endurance', 'strength', 'technique'] },
    lancer: { packages: ['pierce', 'precision', 'tempo', 'control', 'technique', 'stamina', 'power'], stats: ['perception', 'technique', 'strength', 'reflexes', 'discipline', 'agility', 'luck'] },
    formation: { packages: ['guard', 'endurance', 'counter', 'discipline', 'control', 'stamina', 'riposte'], stats: ['endurance', 'vitality', 'discipline', 'defense', 'strength', 'endurance', 'vitality'] },
    dervish: { packages: ['mobility', 'tempo', 'precision', 'counter', 'stamina', 'control', 'riposte'], stats: ['agility', 'reflexes', 'technique', 'perception', 'endurance', 'agility', 'luck'] },
    riposte: { packages: ['counter', 'riposte', 'precision', 'stamina', 'tempo', 'deflect', 'control'], stats: ['reflexes', 'technique', 'perception', 'discipline', 'agility', 'technique', 'luck'] },
    pressure: { packages: ['power', 'control', 'pierce', 'stamina', 'tempo', 'precision', 'riposte'], stats: ['strength', 'endurance', 'technique', 'discipline', 'agility', 'strength', 'luck'] },
    beastHunter: { packages: ['beast', 'control', 'guard', 'precision', 'tempo', 'stamina', 'power'], stats: ['strength', 'perception', 'endurance', 'technique', 'discipline', 'agility', 'luck'] },
    tracker: { packages: ['precision', 'tempo', 'mobility', 'control', 'pierce', 'stamina', 'counter'], stats: ['perception', 'intelligence', 'reflexes', 'agility', 'technique', 'discipline', 'luck'] },
    trapper: { packages: ['disarm', 'control', 'pierce', 'tempo', 'stamina', 'counter', 'precision'], stats: ['intelligence', 'perception', 'technique', 'reflexes', 'discipline', 'agility', 'luck'] },
    lasso: { packages: ['grapple', 'disarm', 'control', 'stamina', 'tempo', 'riposte', 'precision'], stats: ['strength', 'technique', 'endurance', 'reflexes', 'discipline', 'perception', 'agility'] },
    armored: { packages: ['guard', 'endurance', 'counter', 'stamina', 'control', 'tempo', 'riposte'], stats: ['endurance', 'vitality', 'defense', 'strength', 'discipline', 'endurance', 'vitality'] },
    severer: { packages: ['power', 'control', 'precision', 'pierce', 'tempo', 'stamina', 'riposte'], stats: ['strength', 'technique', 'agility', 'perception', 'endurance', 'strength', 'luck'] },
    measuredBlade: { packages: ['precision', 'counter', 'tempo', 'riposte', 'stamina', 'control', 'deflect'], stats: ['technique', 'perception', 'reflexes', 'discipline', 'agility', 'technique', 'luck'] },
    fencer: { packages: ['mobility', 'tempo', 'counter', 'precision', 'stamina', 'riposte', 'deflect'], stats: ['agility', 'reflexes', 'perception', 'technique', 'endurance', 'agility', 'luck'] },
    seaVeteran: { packages: ['endurance', 'guard', 'stamina', 'counter', 'pressure', 'tempo', 'riposte'], stats: ['endurance', 'vitality', 'strength', 'defense', 'discipline', 'endurance', 'vitality'] },
    raider: { packages: ['power', 'mobility', 'pressure', 'tempo', 'precision', 'stamina', 'control'], stats: ['strength', 'agility', 'endurance', 'technique', 'reflexes', 'strength', 'luck'] },
    deadeye: { packages: ['bow', 'precision', 'tempo', 'pierce', 'stamina', 'control', 'riposte'], stats: ['perception', 'technique', 'intelligence', 'reflexes', 'agility', 'perception', 'luck'] },
    skirmisher: { packages: ['mobility', 'tempo', 'bow', 'stamina', 'precision', 'control', 'deflect'], stats: ['agility', 'reflexes', 'perception', 'endurance', 'intelligence', 'agility', 'discipline'] },
    siegeEngineer: { packages: ['crossbow', 'precision', 'stamina', 'pierce', 'tempo', 'power', 'control'], stats: ['strength', 'perception', 'technique', 'endurance', 'discipline', 'strength', 'luck'] },
    crewmaster: { packages: ['crossbow', 'discipline', 'guard', 'stamina', 'tempo', 'counter', 'precision'], stats: ['discipline', 'perception', 'endurance', 'reflexes', 'intelligence', 'technique', 'luck'] },
    grappler: { packages: ['grapple', 'control', 'counter', 'stamina', 'pressure', 'tempo', 'riposte'], stats: ['strength', 'technique', 'endurance', 'reflexes', 'discipline', 'strength', 'agility'] },
    boxer: { packages: ['deflect', 'mobility', 'counter', 'tempo', 'precision', 'stamina', 'riposte'], stats: ['agility', 'reflexes', 'technique', 'perception', 'endurance', 'agility', 'luck'] },
    countermarch: { packages: ['formation', 'counter', 'tempo', 'stamina', 'control', 'precision', 'riposte'], stats: ['discipline', 'reflexes', 'perception', 'endurance', 'technique', 'agility', 'vitality'] }
  };
  const SCHOOL_SPECIALIZATION_DOCTRINES = {
    murmillo: [['Bastion of the Scutum', 'bastion'], ['Measured Reprisal', 'counter']],
    retiarius: [['Master of the Mesh', 'entangler'], ['Tidal Harrier', 'harrier']],
    thraex: [['Sica Duelist', 'duelist'], ['Hooked Aggressor', 'aggressor']],
    secutor: [['Relentless Pursuit', 'pursuer'], ['Iron Bastion', 'bastion']],
    dimachaerus: [['Twinblade Cadence', 'duelist'], ['Whirling Dervish', 'dervish']],
    hoplomachus: [['Shield Phalanx', 'formation'], ['Spear Lancer', 'lancer']],
    provocator: [['Patient Riposte', 'riposte'], ['Pressure Duel', 'pressure']],
    bestiarius: [['Beast Breaker', 'beastHunter'], ['Spoor Tracker', 'tracker']],
    laquearius: [['Trap Geometry', 'trapper'], ['Binding Hand', 'lasso']],
    scissor: [['Armored Executioner', 'armored'], ['Severing Art', 'severer']],
    samurai: [['Measured Blade', 'measuredBlade'], ['Empty Distance', 'fencer']],
    norse_raider: [['Sea-Hardened Veteran', 'seaVeteran'], ['Raider Fury', 'raider']],
    sagittarius: [['Deadeye Discipline', 'deadeye'], ['Skirmisher Craft', 'skirmisher']],
    ballistarius: [['Siege Engineer', 'siegeEngineer'], ['Crewmaster Doctrine', 'crewmaster']],
    pugilist: [['Grappling Craft', 'grappler'], ['Ring Boxer', 'boxer']],
    spartan: [['Phalanx Oath', 'formation'], ['Spartan Countermarch', 'countermarch']]
  };
  const SPECIALIZATION_STAT_LABELS = {
    strength: 'strength', technique: 'technique', agility: 'agility', defense: 'defence',
    luck: 'luck', reflexes: 'reflexes', intelligence: 'intelligence', endurance: 'endurance',
    vitality: 'vitality', perception: 'perception', discipline: 'discipline', charisma: 'charisma'
  };
  const mergeSpecializationBonuses = (...sources) => sources.reduce((merged, source) => {
    for (const [effect, value] of Object.entries(source || {})) {
      merged[effect] = (Number(merged[effect]) || 0) + (Number(value) || 0);
    }
    return merged;
  }, {});
  const SPECIALIZATION_EFFECT_LABELS = {
    damage: 'strike damage', bowDamage: 'bow damage', crossbowDamage: 'crossbow damage',
    unarmedDamage: 'unarmed damage', techniqueDamage: 'signature damage', guardBonus: 'guard strength',
    healing: 'signature healing', weaken: 'weakening power', beastDamage: 'damage against beasts',
    disarm: 'disarm rating', tempo: 'initiative cadence', staminaEfficiency: 'attack stamina efficiency',
    staminaRecovery: 'stamina recovery', techniqueEfficiency: 'signature stamina efficiency',
    parry: 'parry skill', evasion: 'evasion skill', riposte: 'riposte damage',
    balanceDamage: 'balance damage', pressure: 'pressure on impact', guardPierce: 'guard penetration',
    reach: 'melee reach', critChance: 'critical chance', critDamage: 'critical impact'
  };
  const describeSpecializationNode = (bonus) => Object.entries(bonus).map(([effect, value]) => {
    if (SPECIALIZATION_STAT_LABELS[effect]) return '+' + value + ' ' + SPECIALIZATION_STAT_LABELS[effect];
    const label = SPECIALIZATION_EFFECT_LABELS[effect] || effect;
    return '+' + value + ' ' + label;
  }).join('; ');

  for (const [schoolId, doctrines] of Object.entries(SCHOOL_SPECIALIZATION_DOCTRINES)) {
    const tree = CLASS_SKILL_TREES[schoolId];
    if (!Array.isArray(tree) || doctrines.length !== 2) throw new Error('Invalid school specialization setup: ' + schoolId);
    const schoolIndex = Object.keys(SCHOOL_SPECIALIZATION_DOCTRINES).indexOf(schoolId);
    const extraPathIndex = schoolIndex < 14 ? (schoolIndex % 2) : -1;
    for (let pathIndex = 0; pathIndex < 2; pathIndex += 1) {
      const [doctrineName, profileId] = doctrines[pathIndex];
      const profile = SPECIALIZATION_PROFILES[profileId];
      const pathNodes = tree.filter((skill) => skill.path && skill.path === [...new Set(tree.filter((entry) => entry.path).map((entry) => entry.path))][pathIndex])
        .sort((a, b) => a.requiredLevel - b.requiredLevel);
      if (!profile || pathNodes.length !== 4 || pathNodes[pathNodes.length - 1].requiredLevel !== 10) {
        throw new Error('Unexpected base school tree: ' + schoolId + '/' + doctrineName);
      }
      const count = 6;
      let predecessorId = pathNodes[pathNodes.length - 1].id;
      for (let index = 0; index < count; index += 1) {
        const level = 12 + index * 2;
        const suffix = SPECIALIZATION_SUFFIXES[index];
        const packageId = profile.packages[index];
        const rewardTier = SPECIALIZATION_TIER_REWARDS[index];
        const scaledPackage = Object.fromEntries(Object.entries(SPECIALIZATION_PACKAGES[packageId]).map(([effect, value]) =>
          [effect, Math.max(1, Math.round(value * rewardTier.packageScale))]
        ));
        const bonus = mergeSpecializationBonuses(
          { [profile.stats[index]]: rewardTier.attribute },
          scaledPackage,
          rewardTier.extraEffects
        );
        const id = schoolId + '-' + pathNodes[0].path + '-' + suffix.id;
        const node = {
          id, name: doctrineName + ' · ' + suffix.label,
          description: describeSpecializationNode(bonus) + '.',
          requiredLevel: level, path: pathNodes[0].path, pathName: pathNodes[0].pathName,
          requiresSkills: [{ id: predecessorId, rank: 1 }], bonus
        };
        tree.push(node);
        predecessorId = id;
      }
    }
  }

  // Seven schools receive a level-24 capstone in both specializations.
  // This keeps the two paths equally deep within a school while holding the
  // global catalogue at exactly 350 nodes.
  const SPECIALIZATION_APEX = [
    ['murmillo', 0], ['murmillo', 1],
    ['retiarius', 0], ['retiarius', 1],
    ['thraex', 0], ['thraex', 1],
    ['hoplomachus', 0], ['hoplomachus', 1],
    ['bestiarius', 0], ['bestiarius', 1],
    ['sagittarius', 0], ['sagittarius', 1],
    ['pugilist', 0], ['pugilist', 1]
  ];
  for (const [schoolId, pathIndex] of SPECIALIZATION_APEX) {
    const tree = CLASS_SKILL_TREES[schoolId];
    const pathId = [...new Set(tree.filter((entry) => entry.path).map((entry) => entry.path))][pathIndex];
    const pathNodes = tree.filter((entry) => entry.path === pathId).sort((a, b) => a.requiredLevel - b.requiredLevel);
    const profileId = SCHOOL_SPECIALIZATION_DOCTRINES[schoolId][pathIndex][1];
    const profile = SPECIALIZATION_PROFILES[profileId];
    const apexTier = SPECIALIZATION_TIER_REWARDS[6];
    const apexPackage = Object.fromEntries(Object.entries(SPECIALIZATION_PACKAGES[profile.packages[6]]).map(([effect, value]) =>
      [effect, Math.max(1, Math.round(value * apexTier.packageScale))]
    ));
    const bonus = mergeSpecializationBonuses(
      { [profile.stats[6]]: apexTier.attribute },
      apexPackage,
      apexTier.extraEffects
    );
    const suffix = SPECIALIZATION_SUFFIXES[6];
    const id = schoolId + '-' + pathId + '-' + suffix.id;
    tree.push({
      id, name: SCHOOL_SPECIALIZATION_DOCTRINES[schoolId][pathIndex][0] + ' · ' + suffix.label,
      description: describeSpecializationNode(bonus) + '.',
      requiredLevel: 24, path: pathId, pathName: pathNodes[0].pathName,
      requiresSkills: [{ id: pathNodes[pathNodes.length - 1].id, rank: 1 }], bonus
    });
  }
  const SCHOOL_TREE_NODE_COUNT = Object.values(CLASS_SKILL_TREES).reduce((total, tree) => total + tree.length, 0);
  if (SCHOOL_TREE_NODE_COUNT !== 350) throw new Error('Expected exactly 350 school specialization nodes; found ' + SCHOOL_TREE_NODE_COUNT);

  const DOCTORE_SKILLS = Object.freeze([
    { id: 'patientTeacher', name: 'Patient Teacher', maxRank: 3, description: 'Each rank grants every pupil +2 training XP per day.' },
    { id: 'drillmaster', name: 'Drillmaster', maxRank: 3, description: 'Rank I accelerates focused drills; ranks II–III add precision practice every second session, with rank III training daily.' },
    { id: 'conditioning', name: 'Conditioning', maxRank: 3, description: 'Each rank restores +2 HP to every pupil per day.' },
    { id: 'tacticalLessons', name: 'Tactical Lessons', maxRank: 3, requiresSkills: [{ id: 'drillmaster', rank: 1 }], description: 'Each rank adds +1 damage to every pupil’s signature technique while this Doctore is assigned.' },
    { id: 'schoolmaster', name: 'Schoolmaster', maxRank: 3, requiresSkills: [{ id: 'patientTeacher', rank: 1 }], description: 'Each rank grants matching-school pupils +2 additional daily XP.' },
    { id: 'inspiration', name: 'Inspiration', maxRank: 3, requiresSkills: [{ id: 'conditioning', rank: 1 }], description: 'Each rank restores +1 household morale per fed day.' }
  ]);

  const POLITICAL_OFFICES = Object.freeze([
    { tier: 1, id: 'quaestor', name: 'Quaestor', requiredRenown: 100, campaignCost: 80, supportTarget: 35, description: 'Win a magistracy and enter the Senate among Rome’s governing elite.' },
    { tier: 2, id: 'aedile', name: 'Aedile', requiredRenown: 260, campaignCost: 130, supportTarget: 46, description: 'Oversee public works and spectacles; your name fills the Forum and the arena.' },
    { tier: 3, id: 'praetor', name: 'Praetor', requiredRenown: 520, campaignCost: 210, supportTarget: 58, description: 'Preside over justice and command; every patron now watches your judgment.' },
    { tier: 4, id: 'consul', name: 'Consul', requiredRenown: 900, campaignCost: 320, supportTarget: 70, description: 'Stand at the summit of the cursus honorum and lead the Republic.' }
  ]);

  const POLITICAL_ISSUES = Object.freeze([
    {
      id: 'grain',
      name: 'Grain & the urban plebs',
      description: 'Rome’s crowded insulae depend on grain ships, market contracts, and public distributions.',
      stances: [
        { id: 'grainRelief', name: 'Relief for the people', appeal: 8, description: 'A modest morale lift when the stores are full, at the cost of less favorable market terms.', effects: { dailyMorale: 1, marketDiscount: -0.03 } },
        { id: 'merchantContracts', name: 'Contracts with merchants', appeal: 4, description: 'Use your household’s connections to secure better prices in the markets.', effects: { marketDiscount: 0.08 } }
      ]
    },
    {
      id: 'games',
      name: 'Public games & munera',
      description: 'A magistrate’s spectacles can win the crowd, but ostentation has a price.',
      stances: [
        { id: 'publicMunera', name: 'Grand public munera', appeal: 8, description: 'Larger crowds mean richer arena purses and more public renown, but merchants charge more.', effects: { arenaReward: 0.1, renownReward: 0.08, marketDiscount: -0.04 } },
        { id: 'measuredLudi', name: 'Measured civic games', appeal: 4, description: 'Favor restraint and sound accounts: arena prizes shrink slightly while market terms improve.', effects: { arenaReward: -0.04, marketDiscount: 0.06 } }
      ]
    },
    {
      id: 'provinces',
      name: 'Italy & the provinces',
      description: 'Balance the claims of Rome with the growing wealth and ambitions of allied cities.',
      stances: [
        { id: 'municipalCharters', name: 'Municipal charters', appeal: 6, description: 'Provincial partners grant better market access, though Roman prizes are less generous.', effects: { marketDiscount: 0.1, romanReward: -0.04 } },
        { id: 'romanPrimacy', name: 'Rome’s primacy', appeal: 6, description: 'Focus your influence at the capital for richer Roman arena rewards, at a market premium elsewhere.', effects: { romanReward: 0.12, marketDiscount: -0.03 } }
      ]
    },
    {
      id: 'veterans',
      name: 'Veterans & service',
      description: 'Reward service with land and training, or bind proven fighters to new contracts.',
      stances: [
        { id: 'veteranLand', name: 'Land for veterans', appeal: 7, description: 'The school’s pupils gain extra daily training experience; recruit contracts cost more.', effects: { dailyTrainingXp: 2, recruitDiscount: -0.05 } },
        { id: 'veteranContracts', name: 'Veteran contracts', appeal: 4, description: 'Use veteran networks to find recruits cheaply, in exchange for slower daily training.', effects: { recruitDiscount: 0.15, dailyTrainingXp: -1 } }
      ]
    }
  ]);

  function doctoreDailyExperience(studentCount, legacyTeachingBonus = 0) {
    const pupils = Math.max(0, Math.min(11, Math.floor(Number(studentCount) || 0)));
    if (pupils === 0) return 0;
    const veteranBonus = Math.max(0, Math.min(1, Math.floor(Number(legacyTeachingBonus) || 0)));
    // Seven daily steps are resolved per weekly turn; cap teaching growth at twice the Lanista's baseline pace.
    return 2 + Math.min(2, Math.floor((pupils - 1) / 4)) + veteranBonus;
  }

  function doctoreEffects(skills = {}, teacherClassId = null, studentClassId = null) {
    const rank = (id) => Math.max(0, Math.min(3, Math.floor(Number(skills[id]) || 0)));
    const patientTeacher = rank('patientTeacher');
    const drillmaster = rank('drillmaster');
    const conditioning = rank('conditioning');
    const tacticalLessons = rank('tacticalLessons');
    const schoolmaster = rank('schoolmaster');
    const inspiration = rank('inspiration');
    const sameSchool = Boolean(teacherClassId && teacherClassId === studentClassId);
    return {
      experience: patientTeacher * 2 + (sameSchool ? schoolmaster * 2 : 0),
      recovery: conditioning * 2,
      practiceInterval: drillmaster >= 3 ? 1 : drillmaster >= 1 ? 2 : 3,
      practiceBonusEvery: drillmaster >= 2 ? 2 : drillmaster === 1 ? 3 : 0,
      morale: inspiration,
      techniqueDamage: tacticalLessons
    };
  }

  function politicalPlatformSupport(positions = {}) {
    return POLITICAL_ISSUES.reduce((total, issue) => {
      const stance = issue.stances.find((entry) => entry.id === positions[issue.id]);
      return total + (stance ? stance.appeal : 0);
    }, 0);
  }

  function politicalEffects(politics = {}, regionId = 'rome') {
    const effects = {
      dailyMorale: 0,
      dailyTrainingXp: 0,
      arenaReward: 0,
      renownReward: 0,
      romanReward: 0,
      marketDiscount: 0,
      recruitDiscount: 0
    };
    if (Math.max(0, Math.floor(Number(politics.officeTier) || 0)) < 1) return effects;
    for (const issue of POLITICAL_ISSUES) {
      const stance = issue.stances.find((entry) => entry.id === (politics.issuePositions || {})[issue.id]);
      if (!stance) continue;
      for (const [effect, value] of Object.entries(stance.effects)) effects[effect] += value;
    }
    if (regionId === 'rome') effects.arenaReward += effects.romanReward;
    return effects;
  }

  const EQUIPMENT = {
    gladius: { id: 'gladius', name: 'Balanced gladius', slot: 'weapon', classes: ['murmillo', 'secutor', 'provocator'], cost: 36, rarity: 'common', modifiers: { damage: 2 }, description: 'A dependable short sword with no handling penalty.' },
    trident: { id: 'trident', name: 'Barbed trident', slot: 'weapon', weaponType: 'spear', classes: ['retiarius'], cost: 39, rarity: 'common', modifiers: { damage: 1, agility: 1 }, description: 'Long reach and nimble footwork; lighter striking power.' },
    sica: { id: 'sica', name: 'Curved sica', slot: 'weapon', classes: ['thraex', 'laquearius'], cost: 38, rarity: 'common', modifiers: { damage: 2, agility: 1 }, description: 'A hooking blade made for slipping past a guard.' },
    twinBlades: { id: 'twinBlades', name: 'Matched twin blades', slot: 'weapon', classes: ['dimachaerus'], cost: 45, rarity: 'uncommon', modifiers: { damage: 3, defense: -1 }, description: 'A brutal flurry at the cost of a secure guard.' },
    hasta: { id: 'hasta', name: 'Ash-haft hasta', slot: 'weapon', weaponType: 'spear', classes: ['hoplomachus'], cost: 40, rarity: 'common', modifiers: { damage: 2, reflexes: 1 }, description: 'A balanced spear that rewards measured timing.' },
    venabulum: { id: 'venabulum', name: 'Boar-hunting venabulum', slot: 'weapon', weaponType: 'spear', classes: ['bestiarius'], cost: 42, rarity: 'uncommon', modifiers: { damage: 2, intelligence: 1 }, description: 'A heavy hunting spear, useful against beasts and men.' },
    scissorBlade: { id: 'scissorBlade', name: 'Crescent scissor', slot: 'weapon', classes: ['scissor'], cost: 46, rarity: 'uncommon', modifiers: { damage: 3, agility: -1 }, description: 'A punishing crescent blade that slows its bearer.' },
    foreignKatana: { id: 'foreignKatana', name: 'Foreign curved sword', slot: 'weapon', classes: ['samurai'], cost: 78, rarity: 'rare', modifiers: { damage: 3, technique: 1, defense: -1 }, description: 'An unfamiliar single-edged blade, balanced for a precise draw. A fantasy-era outsider weapon.' },
    recurvedBow: { id: 'recurvedBow', name: 'Composite recurved bow', slot: 'weapon', classes: ['sagittarius'], cost: 68, rarity: 'uncommon', weaponType: 'bow', modifiers: { damage: 2, agility: 1, perception: 1 }, description: 'A mobile ranged weapon that rewards perception and quick footwork.' },
    huntingBow: { id: 'huntingBow', name: 'Long hunting bow', slot: 'weapon', classes: ['sagittarius', 'bestiarius'], cost: 82, rarity: 'rare', weaponType: 'bow', modifiers: { damage: 3, perception: 1, agility: -1 }, description: 'A powerful bow with a slower draw and greater reach.' },
    crossbow: { id: 'crossbow', name: 'Cranequin crossbow', slot: 'weapon', classes: ['ballistarius'], cost: 96, rarity: 'rare', weaponType: 'crossbow', modifiers: { damage: 5, strength: 1, agility: -2 }, description: 'A heavy mechanical bow with punishing bolts and a slow reload.' },
    shortSword: { id: 'shortSword', name: 'Foreign short sword', slot: 'offhandWeapon', classes: ['sagittarius', 'ballistarius', 'dimachaerus', 'samurai', 'murmillo', 'secutor', 'provocator'], cost: 32, rarity: 'common', weaponType: 'sidearm', modifiers: { damage: 1, technique: 1 }, description: 'A compact sidearm that can be drawn when a ranged fighter is pressed.' },
    parryingDagger: { id: 'parryingDagger', name: 'Parrying dagger', slot: 'offhandWeapon', classes: ['sagittarius', 'ballistarius', 'dimachaerus', 'samurai', 'thraex', 'laquearius'], cost: 36, rarity: 'uncommon', weaponType: 'sidearm', modifiers: { damage: 1, defense: 1, reflexes: 1 }, description: 'A light secondary blade for close defense and quick counters.' },
    twinDagger: { id: 'twinDagger', name: 'Matched fighting daggers', slot: 'offhandWeapon', classes: ['dimachaerus', 'samurai'], cost: 44, rarity: 'uncommon', weaponType: 'dual', modifiers: { damage: 2, agility: 1, defense: -1 }, description: 'A second blade for rapid alternating attacks.' },
    katanaOffhand: { id: 'katanaOffhand', name: 'Short wakizashi', slot: 'offhandWeapon', classes: ['samurai', 'dimachaerus'], cost: 62, rarity: 'rare', weaponType: 'dual', modifiers: { damage: 2, technique: 1, defense: -1 }, description: 'A short companion blade for paired sword forms.' },
    northernAxe: { id: 'northernAxe', name: 'Northern broad axe', slot: 'weapon', classes: ['norse_raider'], cost: 72, rarity: 'rare', modifiers: { damage: 4, agility: -1 }, description: 'A heavy bearded axe that rewards strength over speed. A fantasy-era outsider weapon.' },
    galea: { id: 'galea', name: 'Bronze galea', slot: 'head', classes: ['murmillo', 'secutor', 'provocator', 'hoplomachus', 'spartan'], cost: 34, rarity: 'common', modifiers: { defense: 1, reflexes: -1 }, description: 'A cheek-guarded helmet; protection narrows awareness.' },
    leatherCap: { id: 'leatherCap', name: 'Padded leather cap', slot: 'head', classes: ['retiarius', 'thraex', 'dimachaerus', 'bestiarius', 'laquearius', 'scissor', 'samurai', 'norse_raider'], cost: 22, rarity: 'common', modifiers: { defense: 1 }, description: 'Light head protection that keeps a clear field of view.' },
    lorica: { id: 'lorica', name: 'Bronze-scale cuirass', slot: 'chest', classes: ['murmillo', 'secutor', 'provocator', 'scissor', 'spartan'], cost: 58, rarity: 'uncommon', modifiers: { defense: 2, agility: -1 }, description: 'Reliable torso armor, heavy but resilient.' },
    linenCuirass: { id: 'linenCuirass', name: 'Layered linen cuirass', slot: 'chest', classes: ['retiarius', 'thraex', 'dimachaerus', 'hoplomachus', 'bestiarius', 'laquearius', 'samurai', 'norse_raider'], cost: 42, rarity: 'common', modifiers: { defense: 1, agility: 1 }, description: 'Flexible protection favored by mobile schools.' },
    bronzePauldron: { id: 'bronzePauldron', name: 'Bronze shoulder guard', slot: 'shoulders', classes: ['murmillo', 'secutor', 'provocator', 'scissor'], cost: 31, rarity: 'uncommon', modifiers: { defense: 1, agility: -1 }, description: 'A single reinforced pauldron for the exposed shoulder.' },
    paddedMantle: { id: 'paddedMantle', name: 'Padded shoulder mantle', slot: 'shoulders', classes: ['retiarius', 'thraex', 'dimachaerus', 'hoplomachus', 'bestiarius', 'laquearius', 'samurai', 'norse_raider'], cost: 24, rarity: 'common', modifiers: { defense: 1 }, description: 'A light mantle that softens glancing blows.' },
    pteruges: { id: 'pteruges', name: 'Leather pteruges', slot: 'waist', classes: Object.keys(CLASSES), cost: 20, rarity: 'common', modifiers: { agility: 1 }, description: 'Layered leather strips protect the hips without binding movement.' },
    reinforcedPteruges: { id: 'reinforcedPteruges', name: 'Reinforced pteruges', slot: 'waist', classes: Object.keys(CLASSES), cost: 33, rarity: 'uncommon', modifiers: { defense: 1 }, description: 'Overlapping scales trade a little freedom for dependable coverage.' },
    greaves: { id: 'greaves', name: 'Bronze greaves', slot: 'legs', classes: ['murmillo', 'secutor', 'provocator', 'hoplomachus', 'scissor', 'samurai', 'norse_raider'], cost: 32, rarity: 'uncommon', modifiers: { defense: 1, agility: -1 }, description: 'Shin guards built to endure shield-to-shield pressure.' },
    leatherGreaves: { id: 'leatherGreaves', name: 'Leather shin wraps', slot: 'legs', classes: ['retiarius', 'thraex', 'dimachaerus', 'bestiarius', 'laquearius'], cost: 21, rarity: 'common', modifiers: { agility: 1 }, description: 'Flexible wraps preserve stride and quick changes of direction.' },
    scutum: { id: 'scutum', name: 'Tall scutum', slot: 'shield', classes: ['murmillo', 'secutor', 'provocator'], cost: 44, rarity: 'uncommon', modifiers: { defense: 2, agility: -1 }, description: 'A broad shield that turns aside heavy blows.' },
    parmula: { id: 'parmula', name: 'Light parmula', slot: 'shield', classes: ['thraex', 'hoplomachus', 'bestiarius'], cost: 30, rarity: 'common', modifiers: { defense: 1, reflexes: 1 }, description: 'A small shield that supports quick counters.' },

    spatha: { id:'spatha', name:'Campanian spatha', slot:'weapon', classes:['murmillo','secutor','provocator','scissor'], cost:61, rarity:'uncommon', modifiers:{damage:3,agility:-1,perception:1}, description:'A longer, weight-forward blade. Greater reach and cutting weight, but slower recovery.' },
    falcata: { id:'falcata', name:'Iberian falcata', slot:'weapon', classes:['thraex','bestiarius','laquearius'], cost:64, rarity:'rare', modifiers:{damage:3,strength:1,technique:-1}, description:'A forward-curved chopping blade that rewards committed attacks over finesse.' },
    pugio: { id:'pugio', name:'Ring-hilt pugio', slot:'weapon', classes:['retiarius','dimachaerus','laquearius','sagittarius','ballistarius'], cost:35, rarity:'uncommon', modifiers:{damage:1,agility:2,reflexes:1,defense:-1}, description:'A compact thrusting dagger. Very quick in close quarters, but offers little reach.' },
    ironHasta: { id:'ironHasta', name:'Iron-leaf hasta', slot:'weapon', weaponType:'spear', classes:['hoplomachus','bestiarius'], cost:59, rarity:'uncommon', modifiers:{damage:3,strength:1,agility:-1}, description:'A reinforced spear with a broad iron leaf-head; forceful, but slower to redirect.' },
    pilum: { id:'pilum', name:'Weighted pilum', slot:'weapon', weaponType:'spear', classes:['murmillo','secutor','provocator','hoplomachus','spartan'], cost:55, rarity:'uncommon', modifiers:{damage:2,technique:1,perception:1}, description:'A balanced military spear with a narrow iron shank, suited to deliberate attacks.' },
    barbedTrident: { id:'barbedTrident', name:'Three-hook trident', slot:'weapon', weaponType:'spear', classes:['retiarius'], cost:67, rarity:'rare', modifiers:{damage:2,strength:1,agility:-1,perception:1}, description:'A heavier three-pronged head with hooked tips. More punishing on a catch, slower to recover.' },
    shortCompositeBow: { id:'shortCompositeBow', name:'Compact horn bow', slot:'weapon', weaponType:'bow', classes:['sagittarius','bestiarius'], cost:75, rarity:'rare', modifiers:{damage:2,agility:2,perception:1}, description:'A short reflex bow built for quick handling and rapid repositioning.' },
    yewLongbow: { id:'yewLongbow', name:'Yew war bow', slot:'weapon', weaponType:'bow', classes:['sagittarius','bestiarius'], cost:112, rarity:'rare', modifiers:{damage:4,perception:2,agility:-2,strength:1}, description:'A tall, demanding bow with heavy draw weight and excellent accuracy in trained hands.' },
    siegeCrossbow: { id:'siegeCrossbow', name:'Heavy windlass arbalest', slot:'weapon', weaponType:'crossbow', classes:['ballistarius'], cost:138, rarity:'rare', modifiers:{damage:6,strength:2,agility:-3,reflexes:-1}, description:'A heavy spanning mechanism trades handling speed for exceptional bolt force.' },
    ironGalea: { id:'ironGalea', name:'Blackened iron galea', slot:'head', classes:['murmillo','secutor','provocator','hoplomachus','scissor'], cost:65, rarity:'uncommon', modifiers:{defense:2,reflexes:-2}, description:'A deep-visored iron helmet with reinforced cheek guards. Strong protection, reduced peripheral awareness.' },
    featheredGalea: { id:'featheredGalea', name:'Parade galea with crest', slot:'head', classes:['murmillo','provocator','hoplomachus','bestiarius'], cost:78, rarity:'rare', modifiers:{defense:1,perception:1,charisma:1}, description:'A polished ceremonial helm with a tall dyed crest. Lighter than a full visor and striking in the arena.' },
    leatherHood: { id:'leatherHood', name:'Padded hunter hood', slot:'head', classes:['retiarius','thraex','dimachaerus','bestiarius','laquearius','sagittarius','ballistarius'], cost:29, rarity:'common', modifiers:{defense:1,agility:1}, description:'A close-fitting padded hood with a reinforced brow, favouring mobility over full coverage.' },
    muscleCuirass: { id:'muscleCuirass', name:'Anatomical bronze cuirass', slot:'chest', classes:['murmillo','secutor','provocator','hoplomachus'], cost:112, rarity:'rare', modifiers:{defense:3,agility:-2,endurance:1}, description:'A sculpted bronze breastplate with broad coverage and heavy shoulder line.' },
    mailCuirass: { id:'mailCuirass', name:'Riveted mail shirt', slot:'chest', classes:['murmillo','secutor','provocator','scissor','norse_raider'], cost:124, rarity:'rare', modifiers:{defense:3,agility:-2,reflexes:-1}, description:'Interlocked iron rings protect the torso and upper arms, at the cost of weight.' },
    reinforcedLinen: { id:'reinforcedLinen', name:'Waxed layered linothorax', slot:'chest', classes:['retiarius','thraex','dimachaerus','hoplomachus','bestiarius','laquearius','samurai','norse_raider','sagittarius','ballistarius'], cost:57, rarity:'uncommon', modifiers:{defense:2,agility:1,endurance:1}, description:'Laminated linen with overlapping shoulder flaps. Better coverage without the weight of metal.' },
    manica: { id:'manica', name:'Segmented bronze manica', slot:'shoulders', classes:['murmillo','secutor','provocator','scissor','hoplomachus'], cost:58, rarity:'uncommon', modifiers:{defense:2,agility:-1}, description:'Articulated bronze strips guard the weapon arm from shoulder to forearm.' },
    scaleMantle: { id:'scaleMantle', name:'Scale shoulder mantle', slot:'shoulders', classes:['murmillo','secutor','provocator','bestiarius','norse_raider'], cost:73, rarity:'rare', modifiers:{defense:2,endurance:1,agility:-1}, description:'Overlapping metal scales cover both shoulders and the upper back.' },
    armoredManica: { id:'armoredManica', name:'Reinforced iron manica', slot:'shoulders', classes:['murmillo','secutor','provocator','scissor'], cost:91, rarity:'rare', modifiers:{defense:3,strength:1,agility:-2}, description:'A heavy iron-and-leather arm guard built for close shield pressure.' },
    lamellarPteruges: { id:'lamellarPteruges', name:'Lamellar hip skirt', slot:'waist', classes:Object.keys(CLASSES), cost:59, rarity:'rare', modifiers:{defense:2,agility:-1}, description:'Small overlapping plates reinforce the hips and upper thighs.' },
    chainPteruges: { id:'chainPteruges', name:'Mail-linked pteruges', slot:'waist', classes:Object.keys(CLASSES), cost:69, rarity:'rare', modifiers:{defense:2,endurance:1,agility:-1}, description:'Leather strips edged with chain links protect the hips without forming a rigid shell.' },
    ironGreaves: { id:'ironGreaves', name:'Forged iron greaves', slot:'legs', classes:['murmillo','secutor','provocator','hoplomachus','scissor','samurai','norse_raider'], cost:76, rarity:'rare', modifiers:{defense:2,agility:-2,endurance:1}, description:'Thick iron shin plates with raised ridges. Excellent protection, noticeably heavy.' },
    paddedGreaves: { id:'paddedGreaves', name:'Quilted combat chausses', slot:'legs', classes:['retiarius','thraex','dimachaerus','bestiarius','laquearius','sagittarius','ballistarius'], cost:39, rarity:'uncommon', modifiers:{defense:1,agility:1,endurance:1}, description:'Layered quilted wraps absorb glancing blows and preserve footwork.' },
    scaleGreaves: { id:'scaleGreaves', name:'Scale-riveted greaves', slot:'legs', classes:['murmillo','secutor','provocator','hoplomachus','bestiarius','norse_raider'], cost:84, rarity:'rare', modifiers:{defense:2,reflexes:1,agility:-1}, description:'Curved shin guards with overlapping scales and articulated ankle plates.' },
    hoplon: { id:'hoplon', name:'Argive bronze hoplon', slot:'shield', classes:['hoplomachus','murmillo','secutor','spartan'], cost:70, rarity:'rare', modifiers:{defense:2,reflexes:1,agility:-1}, description:'A broad round shield with a bronze boss. Strong coverage while retaining a mobile profile.' },
    ovalScutum: { id:'ovalScutum', name:'Auxiliary oval scutum', slot:'shield', classes:['murmillo','secutor','provocator','bestiarius'], cost:63, rarity:'uncommon', modifiers:{defense:2,perception:1,agility:-1}, description:'An elongated oval shield with a curved spine, balancing reach and sightlines.' },
    reinforcedParmula: { id:'reinforcedParmula', name:'Rim-bound parmula', slot:'shield', classes:['thraex','hoplomachus','bestiarius'], cost:54, rarity:'uncommon', modifiers:{defense:1,reflexes:2}, description:'A light duelling shield with a reinforced rim and fast wrist response.' },
    ironScutum: { id:'ironScutum', name:'Iron-ribbed scutum', slot:'shield', classes:['murmillo','secutor','provocator'], cost:94, rarity:'rare', modifiers:{defense:3,agility:-2,strength:1}, description:'A reinforced full-height shield with iron bands and a deep central boss.' }
  };

  // Expanded armory: 165 curated additions bring the complete catalogue to 220 pieces.
  // Each entry carries an explicit school fit, stat trade-off and sprite material family.
  const ARCHIVE_EQUIPMENT_SPECS = [
  [
    "capuanGladius",
    "Capuan veteran's gladius",
    "weapon",
    "murmillo|secutor|provocator",
    58,
    "uncommon",
    {
      "damage": 3,
      "discipline": 1
    },
    "A broad-backed Campanian blade with a stout point, favoured by arena veterans.",
    "gladius"
  ],
  [
    "veteranGladius",
    "Veteran's ring-pommel gladius",
    "weapon",
    "murmillo|secutor|provocator",
    72,
    "rare",
    {
      "damage": 3,
      "reflexes": 1,
      "agility": -1
    },
    "A well-balanced sword whose reinforced pommel steadies a decisive thrust.",
    "gladius"
  ],
  [
    "broadSpatha",
    "Broad-bladed spatha",
    "weapon",
    "murmillo|secutor|scissor",
    83,
    "rare",
    {
      "damage": 4,
      "strength": 1,
      "agility": -2
    },
    "A long cavalry-derived blade adapted for forceful arena cuts.",
    "spatha"
  ],
  [
    "cavalrySpatha",
    "Rider's narrow spatha",
    "weapon",
    "secutor|sagittarius|bestiarius",
    76,
    "uncommon",
    {
      "damage": 3,
      "agility": 1,
      "perception": 1
    },
    "A narrower sword that trades some cutting mass for quicker recovery.",
    "spatha"
  ],
  [
    "serratedFalx",
    "Serrated Dacian falx",
    "weapon",
    "bestiarius|thraex",
    92,
    "rare",
    {
      "damage": 4,
      "strength": 1,
      "defense": -1
    },
    "A hooked two-handed blade with a vicious inward edge; difficult to use defensively.",
    "falx"
  ],
  [
    "dacianFalx",
    "Curved Dacian falx",
    "weapon",
    "bestiarius|norse_raider",
    88,
    "rare",
    {
      "damage": 4,
      "strength": 2,
      "technique": -1
    },
    "A heavy forward-curved blade built to pull through shields and armour.",
    "falx"
  ],
  [
    "iberianFalcata",
    "Forged Iberian falcata",
    "weapon",
    "thraex|bestiarius|laquearius",
    78,
    "rare",
    {
      "damage": 3,
      "strength": 1,
      "agility": -1
    },
    "A forward-weighted Iberian cutter with a reinforced spine.",
    "falcata"
  ],
  [
    "boarSpear",
    "Boar-spear with crossbar",
    "weapon",
    "bestiarius|hoplomachus",
    67,
    "uncommon",
    {
      "damage": 2,
      "perception": 2,
      "defense": 1
    },
    "A hunting spear with a crossbar to keep a wounded beast at a distance.",
    "venabulum",
    "spear"
  ],
  [
    "bronzeHasta",
    "Bronze-leaf hasta",
    "weapon",
    "hoplomachus|murmillo",
    64,
    "uncommon",
    {
      "damage": 2,
      "technique": 1,
      "discipline": 1
    },
    "A leaf-shaped spearhead mounted on a seasoned ash shaft.",
    "spear",
    "spear"
  ],
  [
    "longPilum",
    "Long-shafted pilum",
    "weapon",
    "murmillo|secutor|provocator|hoplomachus",
    71,
    "rare",
    {
      "damage": 3,
      "perception": 1,
      "agility": -1
    },
    "A heavy, balanced pilum suited to deliberate thrusts in a tight formation.",
    "pilum",
    "spear"
  ],
  [
    "threeHookTrident",
    "Three-hook arena trident",
    "weapon",
    "retiarius",
    73,
    "rare",
    {
      "damage": 2,
      "strength": 1,
      "perception": 1,
      "agility": -1
    },
    "A broad three-pronged head with inward barbs that punish a trapped opponent.",
    "trident",
    "spear"
  ],
  [
    "weightedTrident",
    "Weighted-shaft trident",
    "weapon",
    "retiarius",
    81,
    "rare",
    {
      "damage": 3,
      "strength": 1,
      "agility": -2
    },
    "A reinforced trident with a weighted butt for controlling distance.",
    "trident",
    "spear"
  ],
  [
    "triHookTrident",
    "Tri-hook bronze trident",
    "weapon",
    "retiarius",
    95,
    "rare",
    {
      "damage": 3,
      "technique": 1,
      "reflexes": -1
    },
    "A finely forged three-hook head designed to catch shield rims and limbs.",
    "trident",
    "spear"
  ],
  [
    "thraexSica",
    "Thracian hooked sica",
    "weapon",
    "thraex|laquearius",
    57,
    "uncommon",
    {
      "damage": 2,
      "agility": 2,
      "reflexes": 1
    },
    "A compact recurved blade made for attacks around a shield edge.",
    "sica"
  ],
  [
    "hookedSica",
    "Long-reach hooked sica",
    "weapon",
    "thraex|laquearius",
    72,
    "rare",
    {
      "damage": 3,
      "agility": 1,
      "technique": 1
    },
    "A longer inward-curving blade that can pull an opponent off balance.",
    "sica"
  ],
  [
    "bronzeScissor",
    "Bronze-rimmed scissor",
    "weapon",
    "scissor",
    79,
    "rare",
    {
      "damage": 3,
      "defense": 1,
      "agility": -1
    },
    "A reinforced crescent guard with a sharpened outer arc.",
    "scissor"
  ],
  [
    "doubleCrescent",
    "Double-edged crescent blade",
    "weapon",
    "scissor|dimachaerus",
    91,
    "rare",
    {
      "damage": 4,
      "agility": -2,
      "discipline": 1
    },
    "A heavier crescent weapon that rewards a controlled, committed swing.",
    "scissor"
  ],
  [
    "ironMace",
    "Iron-headed arena mace",
    "weapon",
    "norse_raider|murmillo|secutor",
    73,
    "uncommon",
    {
      "damage": 3,
      "strength": 1,
      "technique": -1
    },
    "A compact iron mace that transfers force through padded and metal defences.",
    "mace"
  ],
  [
    "arenaHammer",
    "Riveted war hammer",
    "weapon",
    "norse_raider|scissor",
    88,
    "rare",
    {
      "damage": 4,
      "strength": 1,
      "agility": -2
    },
    "A short haft and narrow peen deliver concentrated impact at close range.",
    "hammer"
  ],
  [
    "spikedClub",
    "Oak club with iron studs",
    "weapon",
    "norse_raider|bestiarius",
    48,
    "common",
    {
      "damage": 2,
      "strength": 1,
      "technique": -1
    },
    "A sturdy oak cudgel reinforced with iron studs along its striking face.",
    "club"
  ],
  [
    "beardedAxe",
    "Bearded northern axe",
    "weapon",
    "norse_raider",
    89,
    "rare",
    {
      "damage": 4,
      "strength": 1,
      "defense": -1
    },
    "A broad beard-hook can drag a guard aside before the edge lands.",
    "broad-axe"
  ],
  [
    "crescentAxe",
    "Crescent-bladed axe",
    "weapon",
    "norse_raider|bestiarius",
    96,
    "rare",
    {
      "damage": 4,
      "strength": 2,
      "agility": -2
    },
    "A forward-weighted crescent head with a long cutting edge.",
    "broad-axe"
  ],
  [
    "throwingAxe",
    "Balanced throwing axe",
    "weapon",
    "norse_raider|bestiarius",
    61,
    "uncommon",
    {
      "damage": 2,
      "agility": 1,
      "perception": 1
    },
    "A lighter axe balanced for a quick release or close hand-to-hand use.",
    "broad-axe"
  ],
  [
    "kopis",
    "Greek kopis",
    "weapon",
    "thraex|bestiarius|laquearius",
    69,
    "uncommon",
    {
      "damage": 3,
      "technique": 1,
      "agility": -1
    },
    "A forward-curved single edge with a pronounced chopping belly.",
    "kopis"
  ],
  [
    "khopesh",
    "Bronze khopesh",
    "weapon",
    "laquearius|bestiarius",
    84,
    "rare",
    {
      "damage": 3,
      "technique": 1,
      "perception": 1
    },
    "An ancient sickle-sword whose hooked tip can catch a shield or wrist.",
    "khopesh"
  ],
  [
    "ringPommelSword",
    "Ring-pommel cavalry sword",
    "weapon",
    "secutor|murmillo|sagittarius",
    74,
    "uncommon",
    {
      "damage": 3,
      "reflexes": 1
    },
    "A straight, narrow sword with a distinctive ring pommel and balanced grip.",
    "gladius"
  ],
  [
    "legionarySpatha",
    "Legionary pattern spatha",
    "weapon",
    "murmillo|secutor|provocator",
    86,
    "rare",
    {
      "damage": 3,
      "defense": 1,
      "agility": -1
    },
    "A long service sword with a broad fuller and reinforced tang.",
    "spatha"
  ],
  [
    "curvedDagger",
    "Curved utility dagger",
    "weapon",
    "retiarius|laquearius|sagittarius|ballistarius",
    39,
    "common",
    {
      "damage": 1,
      "agility": 2,
      "reflexes": 1
    },
    "A quick inward-curved knife worn for close defence and utility.",
    "pugio"
  ],
  [
    "leafDagger",
    "Leaf-bladed thrusting dagger",
    "weapon",
    "thraex|dimachaerus|samurai",
    45,
    "uncommon",
    {
      "damage": 2,
      "technique": 1,
      "agility": 1
    },
    "A broad leaf-shaped point with a narrow waist for precise thrusts.",
    "pugio"
  ],
  [
    "falcataShort",
    "Short Iberian falcata",
    "weapon",
    "thraex|laquearius",
    63,
    "uncommon",
    {
      "damage": 2,
      "agility": 2,
      "strength": 1
    },
    "A compact falcata that keeps its forward-weighted cutting action in tight quarters.",
    "falcata"
  ],
  [
    "warPike",
    "Long arena pike",
    "weapon",
    "hoplomachus",
    82,
    "rare",
    {
      "damage": 3,
      "perception": 2,
      "agility": -2
    },
    "An unusually long pike that dominates open lanes but is awkward at close quarters.",
    "pike",
    "spear"
  ],
  [
    "ashLance",
    "Ash-wood lance",
    "weapon",
    "hoplomachus|bestiarius",
    59,
    "uncommon",
    {
      "damage": 2,
      "reflexes": 1,
      "discipline": 1
    },
    "A light lance with a narrow iron point for quick, measured thrusts.",
    "lance",
    "spear"
  ],
  [
    "hunterSpear",
    "Broad hunter's spear",
    "weapon",
    "bestiarius|hoplomachus",
    77,
    "rare",
    {
      "damage": 3,
      "perception": 1,
      "endurance": 1
    },
    "A robust hunting spear designed to hold a charging animal at bay.",
    "venabulum",
    "spear"
  ],
  [
    "serpentSpear",
    "Serpent-headed spear",
    "weapon",
    "hoplomachus|retiarius",
    93,
    "rare",
    {
      "damage": 3,
      "technique": 1,
      "perception": 1
    },
    "A decorative bronze socket conceals a narrow, tapered spearhead.",
    "spear",
    "spear"
  ],
  [
    "shortHornBow",
    "Short horn-and-sinew bow",
    "weapon",
    "sagittarius|bestiarius",
    77,
    "uncommon",
    {
      "damage": 2,
      "agility": 2,
      "reflexes": 1
    },
    "A compact composite bow built for fast handling on a crowded sand.",
    "short-composite-bow",
    "bow"
  ],
  [
    "compositeBowMk2",
    "Reinforced composite bow",
    "weapon",
    "sagittarius",
    91,
    "rare",
    {
      "damage": 3,
      "perception": 2,
      "agility": 1
    },
    "Layered horn, wood and sinew provide a powerful draw in a short frame.",
    "composite-bow",
    "bow"
  ],
  [
    "easternLongbow",
    "Eastern recurved longbow",
    "weapon",
    "sagittarius|bestiarius",
    104,
    "rare",
    {
      "damage": 4,
      "perception": 2,
      "agility": -1
    },
    "A tall recurved bow with a strong draw and excellent reach.",
    "longbow",
    "bow"
  ],
  [
    "nomadReflexBow",
    "Nomad reflex bow",
    "weapon",
    "sagittarius",
    87,
    "rare",
    {
      "damage": 3,
      "agility": 2,
      "perception": 1
    },
    "A compact reflex bow whose limbs snap back quickly after release.",
    "short-composite-bow",
    "bow"
  ],
  [
    "yewWarBow",
    "Heavy yew war bow",
    "weapon",
    "sagittarius",
    119,
    "rare",
    {
      "damage": 5,
      "strength": 1,
      "agility": -2
    },
    "A powerful long stave that demands strength and deliberate footwork.",
    "yew-longbow",
    "bow"
  ],
  [
    "lightCrossbow",
    "Light spanning crossbow",
    "weapon",
    "ballistarius",
    94,
    "uncommon",
    {
      "damage": 3,
      "perception": 1,
      "agility": -1
    },
    "A compact crossbow with a simple spanning stirrup and quick reload.",
    "cranequin",
    "crossbow"
  ],
  [
    "huntingCrossbow",
    "Hunting windlass crossbow",
    "weapon",
    "ballistarius|bestiarius",
    121,
    "rare",
    {
      "damage": 5,
      "strength": 1,
      "agility": -2
    },
    "A hunting crossbow with a reinforced prod and a controlled bolt release.",
    "siege-crossbow",
    "crossbow"
  ],
  [
    "windlassCrossbow",
    "Iron windlass arbalest",
    "weapon",
    "ballistarius",
    147,
    "rare",
    {
      "damage": 6,
      "strength": 2,
      "agility": -3
    },
    "A heavy spanning mechanism made for penetrating layered protection.",
    "siege-crossbow",
    "crossbow"
  ],
  [
    "arbalestCrossbow",
    "Compact steel arbalest",
    "weapon",
    "ballistarius",
    133,
    "rare",
    {
      "damage": 5,
      "perception": 2,
      "agility": -2
    },
    "A shorter steel-prod arbalest with a precise trigger and compact stock.",
    "cranequin",
    "crossbow"
  ],
  [
    "weightedSling",
    "Leather-and-lead sling",
    "weapon",
    "sagittarius|bestiarius",
    42,
    "common",
    {
      "damage": 2,
      "perception": 1,
      "agility": 1
    },
    "A braided sling with matched lead glandes for accurate mid-range fire.",
    "sling"
  ],
  [
    "leadSling",
    "Reinforced shepherd's sling",
    "weapon",
    "sagittarius|bestiarius",
    54,
    "uncommon",
    {
      "damage": 2,
      "perception": 2,
      "technique": 1
    },
    "A longer sling with a reinforced pouch and a carefully balanced cord.",
    "sling"
  ],
  [
    "barbedJavelin",
    "Barbed hunting javelin",
    "weapon",
    "bestiarius|hoplomachus",
    51,
    "uncommon",
    {
      "damage": 2,
      "perception": 1,
      "agility": 1
    },
    "A light throwing spear with a backward barb that resists easy removal.",
    "javelin",
    "spear"
  ],
  [
    "leatherCestus",
    "Leather-wrapped cestus",
    "weapon",
    "pugilist",
    46,
    "common",
    {
      "damage": 1,
      "technique": 2,
      "agility": 1
    },
    "Layered leather hand-wraps protect the knuckles while preserving grappling feel.",
    "cestus",
    "unarmed"
  ],
  [
    "bronzeCestus",
    "Bronze-studded cestus",
    "weapon",
    "pugilist",
    72,
    "uncommon",
    {
      "damage": 2,
      "strength": 1,
      "agility": -1
    },
    "A reinforced leather cestus with small bronze studs for punishing close strikes.",
    "cestus",
    "unarmed"
  ],
  [
    "weightedCestus",
    "Weighted training cestus",
    "weapon",
    "pugilist",
    83,
    "rare",
    {
      "damage": 2,
      "strength": 1,
      "endurance": 1,
      "reflexes": -1
    },
    "A heavy training glove that builds force but slows rapid hand recovery.",
    "cestus-heavy",
    "unarmed"
  ],
  [
    "knuckleWraps",
    "Padded pugilist wraps",
    "weapon",
    "pugilist",
    59,
    "uncommon",
    {
      "damage": 1,
      "technique": 1,
      "defense": 1
    },
    "Dense linen wraps cushion the fists and support safe clinch work.",
    "hand-wraps",
    "unarmed"
  ],
  [
    "bronzePugio",
    "Bronze-hilt pugio",
    "offhandWeapon",
    "sagittarius|ballistarius|dimachaerus|samurai|thraex|laquearius",
    33,
    "common",
    {
      "damage": 1,
      "agility": 1
    },
    "A compact sidearm with a bronze ring pommel and a narrow point.",
    "parrying-dagger",
    "sidearm"
  ],
  [
    "legionaryPugio",
    "Legionary belt dagger",
    "offhandWeapon",
    "sagittarius|ballistarius|dimachaerus|samurai",
    39,
    "uncommon",
    {
      "damage": 1,
      "defense": 1,
      "reflexes": 1
    },
    "A service dagger with a broad triangular blade and sturdy scabbard.",
    "parrying-dagger",
    "sidearm"
  ],
  [
    "hookDagger",
    "Hooked parrying knife",
    "offhandWeapon",
    "dimachaerus|samurai|thraex|laquearius",
    46,
    "uncommon",
    {
      "damage": 1,
      "technique": 1,
      "agility": 1
    },
    "A hooked secondary blade made to catch an attacking weapon.",
    "parrying-dagger",
    "dual"
  ],
  [
    "leafParryDagger",
    "Leaf-bladed parrying dagger",
    "offhandWeapon",
    "dimachaerus|samurai|sagittarius|ballistarius",
    48,
    "uncommon",
    {
      "damage": 1,
      "defense": 1,
      "technique": 1
    },
    "A broad leaf blade and swept guard protect the weapon hand.",
    "parrying-dagger",
    "sidearm"
  ],
  [
    "crescentParryingKnife",
    "Crescent parrying knife",
    "offhandWeapon",
    "dimachaerus|samurai|thraex",
    52,
    "rare",
    {
      "damage": 2,
      "agility": 1,
      "defense": -1
    },
    "A crescent-edged companion blade suited to aggressive counters.",
    "twin-daggers",
    "dual"
  ],
  [
    "gladiusOffhand",
    "Short off-hand gladius",
    "offhandWeapon",
    "dimachaerus|samurai",
    59,
    "rare",
    {
      "damage": 2,
      "strength": 1,
      "defense": -1
    },
    "A shortened gladius balanced for alternating paired cuts.",
    "short-sword",
    "dual"
  ],
  [
    "kopisOffhand",
    "Paired kopis",
    "offhandWeapon",
    "dimachaerus|samurai",
    66,
    "rare",
    {
      "damage": 2,
      "agility": 1,
      "defense": -1
    },
    "A compact forward-curved blade for paired close-quarters attacks.",
    "wakizashi",
    "dual"
  ],
  [
    "twinShortSwords",
    "Matched short swords",
    "offhandWeapon",
    "dimachaerus|samurai",
    76,
    "rare",
    {
      "damage": 2,
      "technique": 1,
      "defense": -2
    },
    "A matched pair of short blades that rewards tempo over a stable guard.",
    "twin-daggers",
    "dual"
  ],
  [
    "pairedSica",
    "Paired Thracian sicae",
    "offhandWeapon",
    "dimachaerus|thraex",
    72,
    "rare",
    {
      "damage": 2,
      "agility": 2,
      "defense": -1
    },
    "A second recurved sica for alternating hooks and rapid cuts.",
    "twin-daggers",
    "dual"
  ],
  [
    "pairedFalcata",
    "Short paired falcata",
    "offhandWeapon",
    "dimachaerus|samurai",
    81,
    "rare",
    {
      "damage": 2,
      "strength": 1,
      "agility": -1
    },
    "A shortened forward-weighted blade matched to a primary sword.",
    "short-sword",
    "dual"
  ],
  [
    "wakizashiOffhand",
    "Forged wakizashi",
    "offhandWeapon",
    "samurai|dimachaerus",
    68,
    "rare",
    {
      "damage": 2,
      "technique": 1,
      "reflexes": 1
    },
    "A short companion sword with a curved edge and wrapped grip.",
    "wakizashi",
    "dual"
  ],
  [
    "samuraiTanto",
    "Foreign tanto",
    "offhandWeapon",
    "samurai|sagittarius|ballistarius",
    54,
    "uncommon",
    {
      "damage": 1,
      "technique": 1,
      "agility": 1
    },
    "A compact single-edged knife carried as a reserve weapon.",
    "parrying-dagger",
    "sidearm"
  ],
  [
    "archerSideKnife",
    "Archer's belt knife",
    "offhandWeapon",
    "sagittarius|ballistarius|bestiarius",
    28,
    "common",
    {
      "damage": 1,
      "agility": 1,
      "perception": 1
    },
    "A light knife for emergencies when an opponent closes the distance.",
    "short-sword",
    "sidearm"
  ],
  [
    "archerGladius",
    "Short archer's gladius",
    "offhandWeapon",
    "sagittarius|ballistarius",
    41,
    "uncommon",
    {
      "damage": 1,
      "defense": 1
    },
    "A short straight sword with a reinforced grip for one-handed use.",
    "short-sword",
    "sidearm"
  ],
  [
    "crossbowDagger",
    "Ballistarius utility dagger",
    "offhandWeapon",
    "ballistarius|sagittarius",
    36,
    "common",
    {
      "damage": 1,
      "technique": 1,
      "reflexes": 1
    },
    "A narrow utility blade worn beside the spanning mechanism.",
    "parrying-dagger",
    "sidearm"
  ],
  [
    "capuanGalea",
    "Capuan bronze galea",
    "head",
    "murmillo|secutor|provocator|hoplomachus",
    48,
    "common",
    {
      "defense": 1,
      "reflexes": -1
    },
    "A rounded bronze arena helm with cheek plates and a low brow.",
    "helmet-bronze"
  ],
  [
    "murmilloBoarCrest",
    "Boar-crested murmillo helm",
    "head",
    "murmillo",
    91,
    "rare",
    {
      "defense": 2,
      "charisma": 1,
      "perception": -1
    },
    "A heavy crest helm bearing a boar emblem above a deep brow.",
    "helmet-crest"
  ],
  [
    "secutorVisor",
    "Secutor enclosed visor",
    "head",
    "secutor|provocator",
    88,
    "rare",
    {
      "defense": 2,
      "reflexes": -2,
      "endurance": 1
    },
    "A smooth enclosed visor with narrow eye openings and broad cheek plates.",
    "helmet-closed"
  ],
  [
    "thraexPhrygianHelm",
    "Phrygian thraex helmet",
    "head",
    "thraex",
    64,
    "uncommon",
    {
      "defense": 1,
      "agility": 1,
      "perception": 1
    },
    "A high-backed helmet with a forward-curving crest and open face.",
    "helmet-phrygian"
  ],
  [
    "hopliteAtticHelm",
    "Attic bronze helmet",
    "head",
    "hoplomachus|murmillo",
    73,
    "uncommon",
    {
      "defense": 1,
      "discipline": 1,
      "perception": 1
    },
    "An open-faced Attic helm with raised cheek guards and a clean brow ridge.",
    "helmet-attic"
  ],
  [
    "provocatorOpenHelm",
    "Provocator open-face helm",
    "head",
    "provocator",
    61,
    "uncommon",
    {
      "defense": 1,
      "reflexes": 1,
      "perception": 1
    },
    "A light open-face helmet designed to preserve awareness during exchanges.",
    "helmet-open"
  ],
  [
    "retiariusLeatherCap",
    "Retiarius padded skullcap",
    "head",
    "retiarius|laquearius",
    24,
    "common",
    {
      "defense": 1,
      "agility": 1
    },
    "A soft padded cap that protects the crown without restricting vision.",
    "helmet-cap"
  ],
  [
    "bestiariusHuntingHood",
    "Bestiarius reinforced hood",
    "head",
    "bestiarius",
    39,
    "uncommon",
    {
      "defense": 1,
      "perception": 2,
      "agility": 1
    },
    "A close leather hood with a reinforced brow and animal-hide lining.",
    "helmet-hood"
  ],
  [
    "laqueariusPaddedHood",
    "Laquearius padded hood",
    "head",
    "laquearius",
    31,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "reflexes": 1
    },
    "A supple hood that keeps the face clear while moving with a thrown lasso.",
    "helmet-hood"
  ],
  [
    "scissorIronMask",
    "Scissor iron face-mask",
    "head",
    "scissor",
    85,
    "rare",
    {
      "defense": 2,
      "discipline": 1,
      "perception": -1
    },
    "An angular iron mask with a reinforced lower rim and narrow eye line.",
    "helmet-mask"
  ],
  [
    "sagittariusHood",
    "Sagittarius leather coif",
    "head",
    "sagittarius",
    36,
    "common",
    {
      "defense": 1,
      "perception": 1,
      "agility": 1
    },
    "A light leather coif that protects the scalp but leaves the ears open.",
    "helmet-coif"
  ],
  [
    "ballistaNasalHelm",
    "Ballistarius nasal helmet",
    "head",
    "ballistarius",
    69,
    "uncommon",
    {
      "defense": 2,
      "reflexes": -1
    },
    "A sturdy helmet with a central nasal bar and reinforced crown.",
    "helmet-nasal"
  ],
  [
    "pugilistOpenHelm",
    "Pugilist open brow guard",
    "head",
    "pugilist",
    42,
    "uncommon",
    {
      "defense": 1,
      "perception": 1,
      "agility": 1
    },
    "A compact brow guard leaves the jaw and ears clear for clinch work.",
    "helmet-open"
  ],
  [
    "gladiatorBronzeMask",
    "Bronze arena mask",
    "head",
    "murmillo|secutor|scissor|provocator",
    102,
    "rare",
    {
      "defense": 3,
      "perception": -2,
      "discipline": 1
    },
    "A decorative bronze face guard with cheek plates and a reinforced brow.",
    "helmet-mask"
  ],
  [
    "legionaryMontefortino",
    "Montefortino-style helmet",
    "head",
    "murmillo|secutor|hoplomachus",
    74,
    "uncommon",
    {
      "defense": 2,
      "reflexes": -1
    },
    "A rounded helmet with a raised crown and modest cheek protection.",
    "helmet-bronze"
  ],
  [
    "samniteHelmet",
    "Samnite feathered helmet",
    "head",
    "murmillo|provocator|bestiarius",
    89,
    "rare",
    {
      "defense": 1,
      "charisma": 2,
      "perception": 1
    },
    "A ceremonial helm with a tall feather crest and polished cheek pieces.",
    "helmet-crest"
  ],
  [
    "scaleSkullcap",
    "Scale-lined skullcap",
    "head",
    "retiarius|thraex|dimachaerus|laquearius|sagittarius",
    58,
    "uncommon",
    {
      "defense": 1,
      "agility": 1,
      "endurance": 1
    },
    "A flexible leather cap with small overlapping metal scales.",
    "helmet-scale"
  ],
  [
    "leatherCoif",
    "Layered leather coif",
    "head",
    "bestiarius|laquearius|pugilist|retiarius",
    34,
    "common",
    {
      "defense": 1,
      "endurance": 1
    },
    "A close-fitting coif made from layered, waxed leather.",
    "helmet-coif"
  ],
  [
    "ironRidgeHelmet",
    "Ridge-crested iron helmet",
    "head",
    "murmillo|secutor|hoplomachus|norse_raider",
    98,
    "rare",
    {
      "defense": 3,
      "agility": -1,
      "reflexes": -1
    },
    "A heavy iron crown with a raised central ridge and riveted cheek guards.",
    "helmet-iron"
  ],
  [
    "easternConicalHelm",
    "Eastern conical helmet",
    "head",
    "sagittarius|ballistarius|samurai|bestiarius",
    79,
    "uncommon",
    {
      "defense": 1,
      "perception": 2,
      "agility": -1
    },
    "A tall conical helmet with a nasal strip and layered neck protection.",
    "helmet-conical"
  ],
  [
    "segmentataHarness",
    "Segmented iron harness",
    "chest",
    "murmillo|secutor|provocator",
    119,
    "rare",
    {
      "defense": 3,
      "agility": -2,
      "endurance": 1
    },
    "Overlapping iron bands protect the torso while leaving the arms mobile.",
    "chest-segmentata"
  ],
  [
    "scaleCuirassBlue",
    "Blue-steel scale cuirass",
    "chest",
    "murmillo|secutor|bestiarius",
    104,
    "rare",
    {
      "defense": 3,
      "agility": -1,
      "perception": 1
    },
    "A close cuirass of small blue-grey scales stitched to a leather backing.",
    "chest-scale"
  ],
  [
    "mailShirtBronzeRim",
    "Mail shirt with bronze edging",
    "chest",
    "murmillo|secutor|scissor|norse_raider",
    128,
    "rare",
    {
      "defense": 3,
      "agility": -2,
      "reflexes": -1
    },
    "A dense iron mail shirt with bronze edging at the neck and hem.",
    "chest-mail"
  ],
  [
    "lamellarVest",
    "Lamellar cuirass",
    "chest",
    "hoplomachus|bestiarius|norse_raider",
    98,
    "uncommon",
    {
      "defense": 2,
      "strength": 1,
      "agility": -1
    },
    "Small overlapping plates are laced to a fitted leather vest.",
    "chest-lamellar"
  ],
  [
    "linenPectoral",
    "Linen pectoral vest",
    "chest",
    "retiarius|thraex|laquearius|sagittarius|pugilist",
    39,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "endurance": 1
    },
    "A light layered-linen vest that protects the ribs without restricting movement.",
    "chest-linen"
  ],
  [
    "leatherScaleVest",
    "Leather scale vest",
    "chest",
    "bestiarius|laquearius|pugilist|retiarius",
    49,
    "common",
    {
      "defense": 1,
      "agility": 1
    },
    "A supple leather vest reinforced with small hardened scales.",
    "chest-leather"
  ],
  [
    "muscleCuirassSilver",
    "Silvered anatomical cuirass",
    "chest",
    "murmillo|provocator|hoplomachus",
    136,
    "rare",
    {
      "defense": 3,
      "charisma": 1,
      "agility": -2
    },
    "A sculpted breastplate with raised musculature and a silvered finish.",
    "chest-muscle"
  ],
  [
    "quiltedJack",
    "Quilted arena jack",
    "chest",
    "retiarius|thraex|dimachaerus|pugilist",
    55,
    "uncommon",
    {
      "defense": 1,
      "agility": 2,
      "endurance": 1
    },
    "A densely stitched padded jack that absorbs blunt impacts.",
    "chest-quilted"
  ],
  [
    "reinforcedLinothoraxBlue",
    "Reinforced blue linothorax",
    "chest",
    "hoplomachus|bestiarius|sagittarius|ballistarius",
    67,
    "uncommon",
    {
      "defense": 2,
      "agility": 1,
      "perception": 1
    },
    "A layered linen cuirass with blue-dyed shoulder flaps and a waxed finish.",
    "chest-linen"
  ],
  [
    "bronzeRibCuirass",
    "Ribbed bronze cuirass",
    "chest",
    "murmillo|secutor|provocator|scissor",
    111,
    "rare",
    {
      "defense": 3,
      "discipline": 1,
      "agility": -2
    },
    "A rigid bronze torso shell with raised ribs and reinforced edges.",
    "chest-ribbed"
  ],
  [
    "hunterHideVest",
    "Boar-hide hunter vest",
    "chest",
    "bestiarius|laquearius|norse_raider",
    61,
    "uncommon",
    {
      "defense": 1,
      "perception": 1,
      "endurance": 1
    },
    "A layered hide vest with tough shoulder seams and a fur-lined collar.",
    "chest-hide"
  ],
  [
    "chainVest",
    "Short chain vest",
    "chest",
    "dimachaerus|thraex|samurai|norse_raider",
    88,
    "uncommon",
    {
      "defense": 2,
      "agility": -1,
      "reflexes": 1
    },
    "A short mail vest protects the torso while keeping the hips free.",
    "chest-mail"
  ],
  [
    "paddedTorsoWrap",
    "Padded torso wraps",
    "chest",
    "retiarius|pugilist|sagittarius",
    31,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "reflexes": 1
    },
    "Cross-layered linen wraps offer modest protection with minimal weight.",
    "chest-quilted"
  ],
  [
    "bronzeLaminateCuirass",
    "Bronze-laminate cuirass",
    "chest",
    "murmillo|secutor|hoplomachus",
    122,
    "rare",
    {
      "defense": 3,
      "strength": 1,
      "agility": -2
    },
    "Bronze laminates backed by leather form a rigid protective shell.",
    "chest-lamellar"
  ],
  [
    "scaleVestRed",
    "Red-backed scale vest",
    "chest",
    "bestiarius|norse_raider|provocator",
    93,
    "uncommon",
    {
      "defense": 2,
      "endurance": 1,
      "agility": -1
    },
    "Overlapping iron scales are sewn to a dark red leather foundation.",
    "chest-scale"
  ],
  [
    "paddedLeatherJerkin",
    "Padded leather jerkin",
    "chest",
    "laquearius|retiarius|thraex|pugilist",
    44,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "technique": 1
    },
    "A fitted leather jerkin with quilted seams for flexible protection.",
    "chest-leather"
  ],
  [
    "laminatedLinenCuirass",
    "Laminated linen cuirass",
    "chest",
    "samurai|sagittarius|ballistarius|hoplomachus",
    72,
    "uncommon",
    {
      "defense": 2,
      "agility": 1,
      "discipline": 1
    },
    "Waxed linen layers are pressed into a stiff but light torso guard.",
    "chest-linen"
  ],
  [
    "ironScaleBrigandine",
    "Iron-scale brigandine",
    "chest",
    "murmillo|secutor|scissor|norse_raider",
    143,
    "rare",
    {
      "defense": 4,
      "agility": -2,
      "reflexes": -1
    },
    "Dense iron scales are riveted beneath a tough outer leather shell.",
    "chest-scale"
  ],
  [
    "bronzeMuscleCuirass",
    "Bronze muscle cuirass",
    "chest",
    "provocator|murmillo|hoplomachus",
    128,
    "rare",
    {
      "defense": 3,
      "charisma": 1,
      "endurance": 1,
      "agility": -2
    },
    "A polished anatomical cuirass with broad chest plates and raised shoulders.",
    "chest-muscle"
  ],
  [
    "mailAndLeatherVest",
    "Mail-and-leather vest",
    "chest",
    "norse_raider|bestiarius|secutor",
    109,
    "rare",
    {
      "defense": 2,
      "strength": 1,
      "endurance": 1,
      "agility": -1
    },
    "A mail core is protected by leather panels over the ribs and shoulders.",
    "chest-mail"
  ],
  [
    "reedLaminateVest",
    "Reed-laminate vest",
    "chest",
    "retiarius|sagittarius|pugilist",
    36,
    "common",
    {
      "defense": 1,
      "agility": 2
    },
    "A light reed-and-linen vest designed for fast movement in the arena.",
    "chest-laminate"
  ],
  [
    "hunterScaleCuirass",
    "Hunter's scale cuirass",
    "chest",
    "bestiarius|hoplomachus|laquearius",
    82,
    "uncommon",
    {
      "defense": 2,
      "perception": 1,
      "endurance": 1
    },
    "A flexible scale vest with reinforced ribs for dangerous hunts.",
    "chest-scale"
  ],
  [
    "samnitePectoral",
    "Samnite bronze pectoral",
    "chest",
    "provocator|murmillo|scissor",
    96,
    "rare",
    {
      "defense": 2,
      "charisma": 1,
      "discipline": 1
    },
    "A broad bronze pectoral with a raised central boss and engraved border.",
    "chest-ribbed"
  ],
  [
    "pugilistGuardVest",
    "Pugilist's padded guard vest",
    "chest",
    "pugilist",
    48,
    "uncommon",
    {
      "defense": 1,
      "endurance": 2,
      "agility": 1
    },
    "A close padded vest protects the ribs while keeping the shoulders free.",
    "chest-quilted"
  ],
  [
    "hardenedHideCuirass",
    "Hardened hide cuirass",
    "chest",
    "bestiarius|norse_raider|laquearius",
    68,
    "uncommon",
    {
      "defense": 2,
      "strength": 1,
      "agility": -1
    },
    "Boiled hide panels are stitched over a flexible leather foundation.",
    "chest-hide"
  ],
  [
    "ironScaleManica",
    "Iron-scale manica",
    "shoulders",
    "murmillo|secutor|scissor",
    74,
    "uncommon",
    {
      "defense": 2,
      "agility": -1
    },
    "Overlapping iron scales protect the weapon arm from shoulder to wrist.",
    "shoulder-manica"
  ],
  [
    "bronzeLamellarPauldron",
    "Bronze lamellar pauldron",
    "shoulders",
    "murmillo|provocator|hoplomachus",
    67,
    "uncommon",
    {
      "defense": 2,
      "reflexes": -1
    },
    "A single curved bronze shoulder plate with overlapping lames.",
    "shoulder-pauldron"
  ],
  [
    "leatherArmGuard",
    "Layered leather arm guard",
    "shoulders",
    "retiarius|thraex|laquearius|pugilist",
    28,
    "common",
    {
      "defense": 1,
      "agility": 1
    },
    "A padded leather sleeve protects the forearm without slowing the wrist.",
    "shoulder-leather"
  ],
  [
    "mailShoulderMantle",
    "Mail shoulder mantle",
    "shoulders",
    "secutor|murmillo|norse_raider",
    88,
    "rare",
    {
      "defense": 2,
      "endurance": 1,
      "agility": -1
    },
    "A short mail mantle drapes over both shoulders and the upper back.",
    "shoulder-mail"
  ],
  [
    "scaleShoulderCape",
    "Scale shoulder cape",
    "shoulders",
    "bestiarius|norse_raider|provocator",
    81,
    "rare",
    {
      "defense": 2,
      "charisma": 1,
      "agility": -1
    },
    "Small bronze scales overlap across a short shoulder cape.",
    "shoulder-scale"
  ],
  [
    "paddedArmSleeve",
    "Quilted arm sleeve",
    "shoulders",
    "sagittarius|ballistarius|pugilist|retiarius",
    35,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "endurance": 1
    },
    "A quilted linen sleeve absorbs glancing blows on the bow arm.",
    "shoulder-quilted"
  ],
  [
    "bronzeBicepGuard",
    "Bronze biceps guard",
    "shoulders",
    "murmillo|secutor|provocator|scissor",
    53,
    "uncommon",
    {
      "defense": 1,
      "strength": 1
    },
    "A sculpted bronze plate protects the upper arm and shoulder joint.",
    "shoulder-bronze"
  ],
  [
    "ironRerebrace",
    "Iron rerebrace",
    "shoulders",
    "murmillo|secutor|norse_raider",
    92,
    "rare",
    {
      "defense": 3,
      "agility": -2
    },
    "A curved iron rerebrace protects the upper arm beneath the shoulder.",
    "shoulder-iron"
  ],
  [
    "hideShoulderMantle",
    "Hide shoulder mantle",
    "shoulders",
    "bestiarius|laquearius|norse_raider",
    43,
    "common",
    {
      "defense": 1,
      "endurance": 1,
      "perception": 1
    },
    "Layered hide panels protect the shoulders and upper spine.",
    "shoulder-hide"
  ],
  [
    "linenShoulderFlaps",
    "Linen shoulder flaps",
    "shoulders",
    "hoplomachus|sagittarius|ballistarius|thraex",
    31,
    "common",
    {
      "defense": 1,
      "agility": 1
    },
    "Overlapping linen flaps shield the shoulders while preserving reach.",
    "shoulder-linen"
  ],
  [
    "rivetedManica",
    "Riveted segmented manica",
    "shoulders",
    "scissor|murmillo|secutor",
    102,
    "rare",
    {
      "defense": 3,
      "strength": 1,
      "agility": -2
    },
    "Articulated metal plates are riveted to a leather sleeve for hard engagements.",
    "shoulder-manica"
  ],
  [
    "pugilistHandGuard",
    "Pugilist's forearm guard",
    "shoulders",
    "pugilist",
    39,
    "uncommon",
    {
      "defense": 1,
      "technique": 1,
      "endurance": 1
    },
    "Padded guards shield the forearms during blocks, parries and clinches.",
    "shoulder-quilted"
  ],
  [
    "samniteShoulderPlate",
    "Samnite shoulder plate",
    "shoulders",
    "provocator|murmillo|hoplomachus",
    64,
    "uncommon",
    {
      "defense": 2,
      "discipline": 1,
      "agility": -1
    },
    "A single broad bronze plate with a raised ridge and leather ties.",
    "shoulder-pauldron"
  ],
  [
    "mailAndScaleShoulders",
    "Mail-and-scale shoulder guards",
    "shoulders",
    "norse_raider|bestiarius|secutor",
    96,
    "rare",
    {
      "defense": 2,
      "endurance": 2,
      "agility": -1
    },
    "Mail-backed scales combine flexible coverage with a reinforced outer edge.",
    "shoulder-scale"
  ],
  [
    "archerBracerMantle",
    "Archer's padded mantle",
    "shoulders",
    "sagittarius|ballistarius",
    46,
    "uncommon",
    {
      "defense": 1,
      "perception": 1,
      "agility": 1
    },
    "A light shoulder mantle leaves the drawing arm free and cushions the bow arm.",
    "shoulder-linen"
  ],
  [
    "blueLeatherPteruges",
    "Blue leather pteruges",
    "waist",
    "all",
    27,
    "common",
    {
      "agility": 1,
      "charisma": 1
    },
    "Dyed leather strips hang from a broad waist belt in alternating lengths.",
    "waist-leather"
  ],
  [
    "bronzeEdgedPteruges",
    "Bronze-edged pteruges",
    "waist",
    "all",
    39,
    "uncommon",
    {
      "defense": 1,
      "agility": 1
    },
    "Leather hip strips finished with narrow bronze edging and riveted tabs.",
    "waist-leather"
  ],
  [
    "lamellarWaistGuard",
    "Lamellar waist guard",
    "waist",
    "all",
    71,
    "rare",
    {
      "defense": 2,
      "agility": -1
    },
    "Small iron lames overlap across the hips and upper thighs.",
    "waist-lamellar"
  ],
  [
    "mailFringe",
    "Mail-fringed belt skirt",
    "waist",
    "all",
    78,
    "rare",
    {
      "defense": 2,
      "endurance": 1,
      "agility": -1
    },
    "Mail panels hang from a reinforced belt to protect the groin and hips.",
    "waist-mail"
  ],
  [
    "quiltedHipWrap",
    "Quilted hip wrap",
    "waist",
    "all",
    33,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "endurance": 1
    },
    "A padded wrap protects the hip joints without rigid plates.",
    "waist-quilted"
  ],
  [
    "scaleTabard",
    "Scale-tabbed tabard",
    "waist",
    "all",
    62,
    "uncommon",
    {
      "defense": 2,
      "agility": -1
    },
    "Short scale-covered tabs overlap a coloured cloth underlayer.",
    "waist-scale"
  ],
  [
    "bronzeTassetSkirt",
    "Bronze tasset skirt",
    "waist",
    "all",
    84,
    "rare",
    {
      "defense": 2,
      "strength": 1,
      "agility": -2
    },
    "Articulated bronze tassets protect the hips and upper thighs.",
    "waist-tasset"
  ],
  [
    "redPteruges",
    "Red officer's pteruges",
    "waist",
    "all",
    46,
    "uncommon",
    {
      "agility": 1,
      "discipline": 1,
      "charisma": 1
    },
    "Broad crimson leather strips with a decorated central buckle.",
    "waist-leather"
  ],
  [
    "chainLinkedHipGuard",
    "Chain-linked hip guard",
    "waist",
    "all",
    92,
    "rare",
    {
      "defense": 2,
      "endurance": 1,
      "agility": -1
    },
    "Short chain panels are fixed beneath a leather belt for flexible coverage.",
    "waist-mail"
  ],
  [
    "linenBattleSkirt",
    "Linen battle skirt",
    "waist",
    "all",
    24,
    "common",
    {
      "agility": 1,
      "perception": 1
    },
    "Layered linen panels protect the hips while keeping the legs free.",
    "waist-linen"
  ],
  [
    "hideTassetWrap",
    "Boar-hide tasset wrap",
    "waist",
    "all",
    41,
    "uncommon",
    {
      "defense": 1,
      "endurance": 1,
      "strength": 1
    },
    "Tough hide tabs protect the hips and soften glancing impacts.",
    "waist-hide"
  ],
  [
    "reinforcedBeltApron",
    "Reinforced belt apron",
    "waist",
    "all",
    36,
    "common",
    {
      "defense": 1,
      "discipline": 1
    },
    "A thick leather apron with riveted overlaps and a broad buckle.",
    "waist-leather"
  ],
  [
    "laminatedHipFlaps",
    "Laminated hip flaps",
    "waist",
    "all",
    54,
    "uncommon",
    {
      "defense": 1,
      "agility": 1,
      "reflexes": 1
    },
    "Waxed linen flaps overlap across the hips in light protective layers.",
    "waist-linen"
  ],
  [
    "ironScaleTassets",
    "Iron-scale tassets",
    "waist",
    "all",
    97,
    "rare",
    {
      "defense": 3,
      "agility": -2
    },
    "Dense iron scales hang from a reinforced leather belt.",
    "waist-scale"
  ],
  [
    "pugilistWaistWrap",
    "Pugilist's padded waist wrap",
    "waist",
    "pugilist|retiarius|thraex|laquearius",
    29,
    "common",
    {
      "agility": 1,
      "endurance": 1
    },
    "A close linen wrap cushions the hips during throws and falls.",
    "waist-quilted"
  ],
  [
    "ironRibGreaves",
    "Ribbed iron greaves",
    "legs",
    "murmillo|secutor|provocator|scissor",
    83,
    "rare",
    {
      "defense": 2,
      "agility": -1,
      "endurance": 1
    },
    "Iron shin plates with raised central ribs and a reinforced ankle.",
    "legs-iron"
  ],
  [
    "bronzeKneeGreaves",
    "Bronze knee-and-shin guards",
    "legs",
    "hoplomachus|murmillo|provocator",
    72,
    "uncommon",
    {
      "defense": 2,
      "agility": -1
    },
    "A bronze knee cup joins a shaped shin plate with leather straps.",
    "legs-bronze"
  ],
  [
    "scaleAnkleGreaves",
    "Scale ankle guards",
    "legs",
    "bestiarius|norse_raider|hoplomachus",
    68,
    "uncommon",
    {
      "defense": 1,
      "reflexes": 1,
      "endurance": 1
    },
    "Overlapping scales protect the lower leg while leaving the knee free.",
    "legs-scale"
  ],
  [
    "quiltedLegWraps",
    "Quilted leg wraps",
    "legs",
    "retiarius|thraex|laquearius|pugilist",
    34,
    "common",
    {
      "agility": 1,
      "endurance": 1
    },
    "Dense quilted wraps protect the shins while preserving footwork.",
    "legs-quilted"
  ],
  [
    "leatherShinGuards",
    "Hardened leather shin guards",
    "legs",
    "bestiarius|sagittarius|ballistarius|laquearius",
    42,
    "common",
    {
      "defense": 1,
      "agility": 1
    },
    "Boiled leather guards are shaped to the shin and secured with cross straps.",
    "legs-leather"
  ],
  [
    "mailLegSkirts",
    "Mail-linked lower-leg skirts",
    "legs",
    "murmillo|secutor|norse_raider",
    99,
    "rare",
    {
      "defense": 2,
      "endurance": 1,
      "agility": -1
    },
    "Short mail curtains cover the outer calves beneath a leather tie.",
    "legs-mail"
  ],
  [
    "samniteGreaves",
    "Samnite engraved greaves",
    "legs",
    "provocator|murmillo|hoplomachus",
    91,
    "rare",
    {
      "defense": 2,
      "charisma": 1,
      "discipline": 1
    },
    "Bronze greaves bear engraved borders and a raised shin ridge.",
    "legs-bronze"
  ],
  [
    "ironScaleGreaves",
    "Iron-scale greaves",
    "legs",
    "secutor|scissor|norse_raider|bestiarius",
    107,
    "rare",
    {
      "defense": 3,
      "agility": -2
    },
    "Overlapping iron scales protect both shins and the front of the ankle.",
    "legs-scale"
  ],
  [
    "archerAnkleWraps",
    "Archer's ankle wraps",
    "legs",
    "sagittarius|ballistarius",
    25,
    "common",
    {
      "agility": 1,
      "reflexes": 1
    },
    "Light linen wraps support the ankles without hindering a quick stance.",
    "legs-wraps"
  ],
  [
    "hunterHideGreaves",
    "Hunter's hide greaves",
    "legs",
    "bestiarius|laquearius|norse_raider",
    49,
    "uncommon",
    {
      "defense": 1,
      "perception": 1,
      "endurance": 1
    },
    "Layered hide guards are light, quiet and resilient against brush and claws.",
    "legs-leather"
  ],
  [
    "bronzeToeGreaves",
    "Bronze-toed greaves",
    "legs",
    "murmillo|secutor|provocator",
    76,
    "uncommon",
    {
      "defense": 2,
      "agility": -1,
      "strength": 1
    },
    "Bronze shin plates extend over the instep for extra protection.",
    "legs-bronze"
  ],
  [
    "paddedPugilistShins",
    "Pugilist's padded shin guards",
    "legs",
    "pugilist",
    37,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "endurance": 1
    },
    "Soft padded guards protect the shins during close-range drills and bouts.",
    "legs-quilted"
  ],
  [
    "lamellarCalfGuards",
    "Lamellar calf guards",
    "legs",
    "hoplomachus|bestiarius|norse_raider",
    85,
    "rare",
    {
      "defense": 2,
      "reflexes": 1,
      "agility": -1
    },
    "Small lames articulate around the calf and ankle for flexible coverage.",
    "legs-scale"
  ],
  [
    "leatherCrossGreaves",
    "Cross-laced leather greaves",
    "legs",
    "thraex|dimachaerus|samurai|retiarius",
    39,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "reflexes": 1
    },
    "Cross-laced leather strips cover the shins while keeping the ankles free.",
    "legs-wraps"
  ],
  [
    "blackenedIronGreaves",
    "Blackened iron greaves",
    "legs",
    "secutor|scissor|murmillo",
    116,
    "rare",
    {
      "defense": 3,
      "strength": 1,
      "agility": -2
    },
    "Heavy blackened iron guards with a bright central ridge and ankle lames.",
    "legs-iron"
  ],
  [
    "reinforcedOvalShield",
    "Reinforced oval scutum",
    "shield",
    "murmillo|secutor|provocator|bestiarius",
    72,
    "uncommon",
    {
      "defense": 2,
      "perception": 1,
      "agility": -1
    },
    "An oval shield with a reinforced spine and a raised central boss.",
    "shield-oval"
  ],
  [
    "paintedParmula",
    "Painted Thracian parmula",
    "shield",
    "thraex|hoplomachus|bestiarius",
    43,
    "common",
    {
      "defense": 1,
      "reflexes": 1,
      "charisma": 1
    },
    "A light parmula with a painted face and reinforced leather rim.",
    "shield-parmula"
  ],
  [
    "ironBossScutum",
    "Iron-boss scutum",
    "shield",
    "murmillo|secutor|provocator",
    105,
    "rare",
    {
      "defense": 3,
      "strength": 1,
      "agility": -2
    },
    "A full-height scutum with iron edging and a heavy central boss.",
    "shield-iron-scutum"
  ],
  [
    "roundWoodenShield",
    "Round ash-wood shield",
    "shield",
    "norse_raider|hoplomachus",
    54,
    "common",
    {
      "defense": 1,
      "strength": 1,
      "agility": -1
    },
    "A round wooden shield with a rawhide rim and iron boss.",
    "shield-round"
  ],
  [
    "wickerHunterShield",
    "Wicker hunting shield",
    "shield",
    "bestiarius|retiarius",
    32,
    "common",
    {
      "defense": 1,
      "agility": 1,
      "perception": 1
    },
    "A light wicker shield faced with hide for fast movement around beasts.",
    "shield-wicker"
  ],
  [
    "smallBronzeBuckler",
    "Bronze-faced buckler",
    "shield",
    "thraex|laquearius|pugilist",
    49,
    "uncommon",
    {
      "defense": 1,
      "reflexes": 2
    },
    "A small buckler with a bronze face and reinforced hand grip.",
    "shield-buckler"
  ],
  [
    "curvedCavalryShield",
    "Curved cavalry shield",
    "shield",
    "sagittarius|secutor|bestiarius",
    66,
    "uncommon",
    {
      "defense": 2,
      "agility": 1
    },
    "A narrow curved shield that protects the flank without blocking the bow arm.",
    "shield-oval"
  ],
  [
    "laminatedHoplon",
    "Laminated round hoplon",
    "shield",
    "hoplomachus|murmillo|norse_raider",
    89,
    "rare",
    {
      "defense": 2,
      "strength": 1,
      "discipline": 1
    },
    "A layered wooden hoplon with bronze rim, boss and radial reinforcement.",
    "shield-round"
  ],
  [
    "reinforcedNetGuard",
    "Reinforced net-guard frame",
    "shield",
    "retiarius",
    41,
    "uncommon",
    {
      "defense": 1,
      "agility": 1,
      "technique": 1
    },
    "A light reinforced guard frame protects the hand while controlling the net.",
    "shield-net"
  ],
  [
    "ironParmula",
    "Iron-rimmed parmula",
    "shield",
    "thraex|hoplomachus|bestiarius",
    69,
    "rare",
    {
      "defense": 2,
      "reflexes": 1,
      "agility": 1
    },
    "A small duelling shield with iron rim, leather face and a raised boss.",
    "shield-parmula"
  ]
];
  const VALID_EQUIPMENT_SLOTS = new Set(['weapon','offhandWeapon','head','chest','shoulders','waist','legs','shield']);
  const VALID_GLADIATOR_CLASSES = new Set(Object.keys(CLASSES));
  for (const [id, name, slot, classText, cost, rarity, modifiers, description, visualStyle, weaponType] of ARCHIVE_EQUIPMENT_SPECS) {
    if (Object.prototype.hasOwnProperty.call(EQUIPMENT, id)) throw new Error('Duplicate equipment id: ' + id);
    const classes = classText === 'all' ? Object.keys(CLASSES) : classText.split('|');
    if (!id || !name || !VALID_EQUIPMENT_SLOTS.has(slot)) throw new Error('Invalid equipment identity or slot: ' + id);
    if (!Number.isFinite(cost) || cost <= 0 || !['common','uncommon','rare'].includes(rarity)) throw new Error('Invalid equipment economy or rarity: ' + id);
    if (!Array.isArray(classes) || classes.length === 0 || classes.some((classId) => !VALID_GLADIATOR_CLASSES.has(classId))) {
      throw new Error('Unknown or missing gladiator school for equipment: ' + id);
    }
    if (!modifiers || typeof modifiers !== 'object' || Object.values(modifiers).some((value) => !Number.isFinite(value))) {
      throw new Error('Invalid combat modifiers for equipment: ' + id);
    }
    if (!description || typeof visualStyle !== 'string' || !visualStyle) throw new Error('Missing equipment description or appearance family: ' + id);
    EQUIPMENT[id] = {
      id, name, slot,
      classes,
      cost, rarity, modifiers, description, visualStyle,
      ...(weaponType ? { weaponType } : {})
    };
  }

  const GEAR = {
    weaponLevel: { name: 'Legacy weapon training', costs: [35, 70, 125], description: 'Adds +1 damage per level.' },
    armorLevel: { name: 'Legacy armor training', costs: [30, 65, 110], description: 'Adds +1 defense per level.' }
  };

  const MARKET_ITEMS = {
    grain: { name: 'Barley and spelt', cost: 10, stock: 24, description: 'Keep the household fed through the next stretch of training.' },
    salve: { name: 'Medicus salve', cost: 24, stock: 1, description: 'Restore 18 HP and shorten a gladiator’s injury by one day.' },
    manual: { name: 'Doctore’s wax tablets', cost: 32, stock: 1, description: 'Grant a selected fighter 30 training XP.' }
  };

  function getEquipment(id) {
    return Object.prototype.hasOwnProperty.call(EQUIPMENT, id) ? EQUIPMENT[id] : null;
  }

  function canEquip(fighter, equipmentId) {
    const item = getEquipment(equipmentId);
    if (!item || !fighter || !item.classes.includes(fighter.classId)) return false;
    if (item.slot === 'offhandWeapon') {
      const main = getEquipment(fighter.gear && fighter.gear.weapon);
      if (!main) return false;
      if (main.weaponType === 'bow' || main.weaponType === 'crossbow') {
        return ['sagittarius', 'ballistarius'].includes(fighter.classId) && item.weaponType === 'sidearm';
      }
      return ['dimachaerus', 'samurai'].includes(fighter.classId) && ['dual', 'sidearm'].includes(item.weaponType);
    }
    return true;
  }

  function equipmentBonuses(fighter) {
    const bonuses = { damage: 0, defense: 0, agility: 0, luck: 0, reflexes: 0, intelligence: 0, strength: 0, technique: 0, perception: 0, endurance: 0, vitality: 0, discipline: 0, charisma: 0 };
    const gear = fighter && fighter.gear || {};
    for (const [slot, equipmentId] of Object.entries(gear)) {
      const item = getEquipment(equipmentId);
      if (!item || item.slot !== slot || !canEquip(fighter, equipmentId)) continue;
      const scale = slot === 'offhandWeapon' ? 0.5 : 1;
      for (const [stat, value] of Object.entries(item.modifiers)) bonuses[stat] += stat === 'damage' && slot === 'offhandWeapon' ? Math.ceil(value * scale) : Math.trunc(value * scale);
    }
    bonuses.damage += Math.max(0, Math.floor(Number(gear.weaponLevel) || 0));
    bonuses.defense += Math.max(0, Math.floor(Number(gear.armorLevel) || 0));
    return bonuses;
  }

  const COMBAT_PROFICIENCIES = Object.freeze(['sword', 'spear', 'bow', 'crossbow', 'dualWield', 'unarmed', 'disarm']);

  function normalizeCombatProficiencies(proficiencies = {}) {
    const source = proficiencies && typeof proficiencies === 'object' ? proficiencies : {};
    return Object.fromEntries(COMBAT_PROFICIENCIES.map((key) => {
      const value = Number(source[key]);
      return [key, Math.max(0, Math.min(100, Number.isFinite(value) ? Math.floor(value) : 0))];
    }));
  }

  // Ten visible mastery ranks: every ten proficiency points unlock another rank.
  function combatMasteryRank(fighter, category) {
    if (!COMBAT_PROFICIENCIES.includes(category)) return 0;
    return Math.floor(normalizeCombatProficiencies(fighter && fighter.proficiencies)[category] / 10);
  }

  function fighterWeaponMasteryCategory(fighter) {
    const mainWeapon = getEquipment(fighter && fighter.gear && fighter.gear.weapon);
    return mainWeapon && mainWeapon.weaponType === 'bow' ? 'bow'
      : mainWeapon && mainWeapon.weaponType === 'crossbow' ? 'crossbow'
        : mainWeapon && mainWeapon.weaponType === 'spear' ? 'spear'
          : mainWeapon && mainWeapon.weaponType === 'unarmed' ? 'unarmed'
            : !mainWeapon ? 'unarmed' : 'sword';
  }

  function fighterSkillMasteryCategory(fighter) {
    const offhandWeapon = getEquipment(fighter && fighter.gear && fighter.gear.offhandWeapon);
    const isDualWielding = fighter && ['dimachaerus', 'samurai'].includes(fighter.classId)
      && offhandWeapon && ['dual', 'sidearm'].includes(offhandWeapon.weaponType)
      && canEquip(fighter, offhandWeapon.id);
    return isDualWielding ? 'dualWield' : fighterWeaponMasteryCategory(fighter);
  }

  function gainCombatProficiency(fighter, category, amount = 1) {
    if (!fighter || !COMBAT_PROFICIENCIES.includes(category)) return null;
    fighter.proficiencies = normalizeCombatProficiencies(fighter.proficiencies);
    const increase = Math.max(0, Math.min(5, Number(amount) || 0));
    fighter.proficiencies[category] = Math.min(100, fighter.proficiencies[category] + increase);
    return fighter.proficiencies[category];
  }

  function disarmAttempt(attacker, defender, roll = 0.5) {
    if (!attacker || !defender || attacker === defender) return { success: false, reason: 'invalid-combatants', weaponId: null, chance: 0 };
    const equippedWeapon = defender.gear && defender.gear.weapon;
    if (!equippedWeapon) return { success: false, reason: 'no-weapon', weaponId: null, chance: 0 };
    const attackerProf = normalizeCombatProficiencies(attacker.proficiencies);
    const defenderProf = normalizeCombatProficiencies(defender.proficiencies);
    const skillBonus = classSkillBonuses(attacker).disarm || 0;
    const chance = Math.max(0.05, Math.min(0.75,
      0.12 + attackerProf.unarmed * 0.003 + attackerProf.disarm * 0.003
      + statValue(attacker, 'technique') * 0.012 + statValue(attacker, 'agility') * 0.008
      + skillBonus * 0.01 - statValue(defender, 'strength') * 0.012
      - defenderProf.sword * 0.0015));
    const safeRoll = Math.max(0, Math.min(0.999999, Number.isFinite(Number(roll)) ? Number(roll) : 0.5));
    if (safeRoll >= chance) return { success: false, reason: 'resisted', weaponId: null, chance };
    const weaponId = equippedWeapon;
    defender.disarmedWeapon = weaponId;
    delete defender.gear.weapon;
    return { success: true, reason: 'disarmed', weaponId, chance };
  }

  function marketStock(day, regionId = 'rome', seed = 1) {
    const region = getRegion(regionId);
    const safeDay = Math.max(1, Math.floor(Number(day) || 1));
    const pool = Object.values(EQUIPMENT);
    const hash = (value) => {
      let result = (Number(seed) || 1) >>> 0;
      const text = `${region.id}:${safeDay}:${value}`;
      for (let index = 0; index < text.length; index += 1) result = Math.imul(result ^ text.charCodeAt(index), 16777619) >>> 0;
      return result >>> 0;
    };
    const chosen = [];
    for (const slot of ['weapon', 'offhandWeapon', 'head', 'chest', 'waist', 'shoulders', 'legs', 'shield']) {
      const options = pool.filter((item) => item.slot === slot).sort((a, b) => hash(a.id) - hash(b.id));
      if (options.length) chosen.push(options[0]);
    }
    const remaining = pool.filter((item) => !chosen.includes(item)).sort((a, b) => hash(a.id) - hash(b.id));
    chosen.push(...remaining.slice(0, 3));
    return {
      day: safeDay,
      regionId: region.id,
      offers: chosen.map((item) => ({
        id: item.id,
        quantity: 1,
        cost: Math.max(1, Math.round(item.cost * (region.marketMultiplier || 1) * (90 + (hash(item.id) % 21)) / 100))
      }))
    };
  }

  const ACUTE_INJURY_TYPES = Object.freeze([
    Object.freeze({ id: 'laceration', name: 'Laceration', detail: 'An open cut that needs cleaning and careful dressing.', stat: 'endurance', treatmentId: 'dress', treatmentName: 'Clean & stitch', treatmentBaseCost: 8 }),
    Object.freeze({ id: 'contusion', name: 'Deep contusion', detail: 'A heavy impact has bruised the muscle and restricted force.', stat: 'strength', treatmentId: 'compress', treatmentName: 'Cold compress', treatmentBaseCost: 8 }),
    Object.freeze({ id: 'sprain', name: 'Joint sprain', detail: 'A damaged joint makes footwork and balance unreliable.', stat: 'agility', treatmentId: 'splint', treatmentName: 'Set a splint', treatmentBaseCost: 10 }),
    Object.freeze({ id: 'hand-trauma', name: 'Hand trauma', detail: 'Swelling and damaged tendons make weapon handling difficult.', stat: 'technique', treatmentId: 'immobilize', treatmentName: 'Immobilize hand', treatmentBaseCost: 12 }),
    Object.freeze({ id: 'concussion', name: 'Concussion', detail: 'A sharp blow has left the fighter dazed and slow to read danger.', stat: 'perception', treatmentId: 'quiet', treatmentName: 'Quiet recovery', treatmentBaseCost: 14 })
  ]);

  function statValue(fighter, stat) {
    const value = Number(fighter && fighter[stat]);
    const base = Number.isFinite(value) ? value : getClass(fighter && fighter.classId).stats[stat] || 3;
    const equipment = equipmentBonuses(fighter)[stat] || 0;
    const loyalty = Math.max(0, Math.min(100, Number((fighter && fighter.loyalty) ?? 50)));
    const fear = Math.max(0, Math.min(100, Number(fighter && fighter.fear) || 0));
    const moraleEdge = ['strength', 'technique', 'discipline'].includes(stat) ? Math.round((loyalty - 50) / 25) - Math.floor(fear / 50) : 0;
    const scarPenalty = Array.isArray(fighter && fighter.scars)
      && fighter.scars.some((scar) => scar && !scar.rehabilitated && scar.stat === stat) ? 1 : 0;
    const bonds = Array.isArray(fighter && fighter.bonds) ? fighter.bonds : [];
    const bondEdge = stat === 'discipline'
      ? (bonds.some((bond) => bond && (Number(bond.respect) >= 70 || Number(bond.affinity) >= 45)) ? 1
        : bonds.some((bond) => bond && (Number(bond.resentment) >= 70 || Number(bond.affinity) <= -45)) ? -1 : 0)
      : 0;
    const acuteInjury = fighter && fighter.acuteInjury;
    const acutePenalty = acuteInjury && Number(acuteInjury.daysRemaining) > 0 && acuteInjury.stat === stat
      ? Math.max(0, Math.floor(Number(acuteInjury.temporaryPenalty) || 0)) : 0;
    const classSkillStatBonus = fighter && FIGHTER_STAT_FIELDS.includes(stat)
      ? (classSkillBonuses(fighter)[stat] || 0) : 0;
    const birthrightBonus = getBirthright(fighter && fighter.birthright)?.stats[stat] || 0;
    return Math.max(0, Math.floor(base + equipment + moraleEdge + bondEdge + classSkillStatBonus + birthrightBonus - scarPenalty - acutePenalty));
  }

  // Severe arena trauma can leave a permanent, legible mark on a fighter's career.
  // A scar never stacks the same attribute penalty; it records history without
  // turning a veteran into an unusable character.
  function createScar(damage, vitality, scarRoll, typeRoll) {
    const hit = Math.max(0, Number(damage) || 0);
    const vital = Math.max(0, Number(vitality) || 0);
    const roll = Number(scarRoll);
    const type = Number(typeRoll);
    if (hit < 8 || !Number.isFinite(roll) || roll < 0 || roll >= 1 || !Number.isFinite(type)) return null;
    const chance = Math.max(0.04, Math.min(0.32, 0.08 + (hit - 8) * 0.045 - Math.max(0, vital - 5) * 0.015));
    if (roll >= chance) return null;
    const scars = [
      { id: 'split-brow', name: 'Split brow', detail: 'A pale line across the brow; depth perception is slightly impaired.', stat: 'perception' },
      { id: 'damaged-knee', name: 'Damaged knee', detail: 'An old arena wound stiffens the fighter’s footwork.', stat: 'agility' },
      { id: 'bruised-ribs', name: 'Rib trauma', detail: 'A badly healed blow makes sustained exertion harder.', stat: 'endurance' },
      { id: 'nerve-damage', name: 'Nerve damage', detail: 'A hand never fully recovered its precision.', stat: 'technique' },
      { id: 'shield-arm', name: 'Shield-arm injury', detail: 'The old wound weakens force behind a committed strike.', stat: 'strength' }
    ];
    return { ...scars[Math.abs(Math.floor(type * scars.length)) % scars.length], acquiredDamage: hit };
  }

  function rehabilitateScar(scar, day = null) {
    if (!scar || typeof scar.id !== 'string' || !FIGHTER_STAT_FIELDS.includes(scar.stat) || scar.rehabilitated) return null;
    return {
      ...scar,
      rehabilitated: true,
      rehabilitationDay: day === null || day === undefined ? null : Math.max(1, Math.floor(Number(day) || 1))
    };
  }

  // Daily barracks encounters create persistent, reciprocal relationships.
  // Rolls are injected so the social simulation can be tested deterministically.
  function createAcuteInjury(damage, vitality, typeRoll, scarRoll, scarTypeRoll, day = null) {
    const hit = Math.max(0, Number(damage) || 0);
    const vital = Math.max(0, Number(vitality) || 0);
    const type = Number(typeRoll), scarChanceRoll = Number(scarRoll), scarType = Number(scarTypeRoll);
    if (hit < 3 || !Number.isFinite(type) || type < 0 || type >= 1
      || !Number.isFinite(scarChanceRoll) || scarChanceRoll < 0 || scarChanceRoll >= 1
      || !Number.isFinite(scarType) || scarType < 0 || scarType >= 1) return null;
    const family = ACUTE_INJURY_TYPES[Math.floor(type * ACUTE_INJURY_TYPES.length)];
    const severity = hit >= 8 ? 3 : hit >= 5 ? 2 : 1;
    const createdDay = Math.max(1, Math.floor(Number(day) || 1));
    return {
      id: family.id + '-' + createdDay + '-' + Math.floor(type * 1000),
      typeId: family.id, name: family.name, detail: family.detail, stat: family.stat,
      severity, severityLabel: ['Unknown', 'Mild', 'Moderate', 'Severe'][severity],
      daysRemaining: severity, temporaryPenalty: severity >= 2 ? 1 : 0,
      treatmentId: family.treatmentId, treatmentName: family.treatmentName,
      damage: hit, vitality: vital, scarDamage: hit, scarVitality: vital,
      scarRoll: scarChanceRoll, scarTypeRoll: scarType, createdDay,
      treated: false, aggravations: 0
    };
  }

  function normalizeAcuteInjury(injury) {
    if (!injury || typeof injury !== 'object') return null;
    const family = ACUTE_INJURY_TYPES.find((entry) => entry.id === injury.typeId);
    if (!family) return null;
    const severity = Math.max(1, Math.min(3, Math.floor(Number(injury.severity) || 1)));
    const daysRemaining = Math.max(0, Math.min(6, Math.floor(Number(injury.daysRemaining) || 0)));
    if (daysRemaining <= 0) return null;
    const safeRoll = (value, fallback) => {
      const number = Number(value);
      return Number.isFinite(number) && number >= 0 && number < 1 ? number : fallback;
    };
    const damage = Math.max(0, Number(injury.damage) || 0), vitality = Math.max(0, Number(injury.vitality) || 0);
    return {
      id: typeof injury.id === 'string' ? injury.id.slice(0, 80) : family.id,
      typeId: family.id, name: family.name, detail: family.detail, stat: family.stat,
      severity, severityLabel: ['Unknown', 'Mild', 'Moderate', 'Severe'][severity],
      daysRemaining, temporaryPenalty: severity >= 2 ? 1 : 0,
      treatmentId: family.treatmentId, treatmentName: family.treatmentName,
      damage, vitality,
      scarDamage: Math.max(0, Number(injury.scarDamage ?? damage) || 0),
      scarVitality: Math.max(0, Number(injury.scarVitality ?? vitality) || 0),
      scarRoll: safeRoll(injury.scarRoll, 1), scarTypeRoll: safeRoll(injury.scarTypeRoll, 0),
      createdDay: Math.max(1, Math.floor(Number(injury.createdDay) || 1)),
      treated: Boolean(injury.treated),
      aggravations: Math.max(0, Math.min(8, Math.floor(Number(injury.aggravations) || 0)))
    };
  }

  function mergeAcuteInjuries(current, incoming) {
    const left = normalizeAcuteInjury(current), right = normalizeAcuteInjury(incoming);
    if (!left) return right;
    if (!right) return left;
    const primary = right.severity > left.severity ? right : left;
    const scarSource = right.scarRoll < left.scarRoll ? right : left;
    return {
      ...primary,
      severity: Math.max(left.severity, right.severity),
      severityLabel: ['Unknown', 'Mild', 'Moderate', 'Severe'][Math.max(left.severity, right.severity)],
      daysRemaining: Math.min(6, Math.max(left.daysRemaining, right.daysRemaining) + 1),
      temporaryPenalty: Math.max(left.temporaryPenalty, right.temporaryPenalty),
      scarDamage: scarSource.scarDamage, scarVitality: scarSource.scarVitality,
      scarRoll: scarSource.scarRoll, scarTypeRoll: scarSource.scarTypeRoll,
      createdDay: Math.min(left.createdDay, right.createdDay),
      treated: left.treated && right.treated,
      aggravations: Math.min(8, Math.max(left.aggravations, right.aggravations) + 1)
    };
  }

  function treatAcuteInjury(injury, treatmentId) {
    const wound = normalizeAcuteInjury(injury);
    if (!wound || typeof treatmentId !== 'string' || treatmentId !== wound.treatmentId) return null;
    const reduction = wound.severity >= 3 ? 2 : 1;
    return { ...wound, daysRemaining: Math.max(0, wound.daysRemaining - reduction), treated: true };
  }

  function recoverAcuteInjury(injury, recoveredDays = 1) {
    const wound = normalizeAcuteInjury(injury);
    if (!wound) return { injury: null, recovered: false, scar: null };
    const recovery = Math.max(0, Math.min(6, Math.floor(Number(recoveredDays) || 0)));
    const daysRemaining = Math.max(0, wound.daysRemaining - recovery);
    if (daysRemaining > 0) return { injury: { ...wound, daysRemaining }, recovered: false, scar: null };
    const scarRoll = wound.treated ? Math.max(wound.scarRoll, 0.4) : wound.scarRoll;
    const scar = createScar(wound.scarDamage, wound.scarVitality, scarRoll, wound.scarTypeRoll);
    return { injury: null, recovered: true, scar: scar ? { ...scar, day: wound.createdDay } : null };
  }

  const BOND_DIMENSIONS = Object.freeze(['trust', 'respect', 'resentment', 'admiration', 'obligation']);

  function clampBondValue(value, fallback = 50) {
    const number = Number(value);
    return Math.max(0, Math.min(100, Number.isFinite(number) ? number : fallback));
  }

  function normalizeBond(bond, partnerId = null) {
    if (!bond || typeof bond !== 'object') return null;
    const affinity = Math.max(-100, Math.min(100, Math.floor(Number(bond.affinity) || 0)));
    const history = Array.isArray(bond.history) ? bond.history
      .filter((entry) => entry && typeof entry.type === 'string')
      .slice(-6)
      .map((entry) => ({
        type: entry.type.slice(0, 32),
        day: Math.max(1, Math.floor(Number(entry.day) || 1)),
        delta: Math.max(-20, Math.min(20, Math.floor(Number(entry.delta) || 0)))
      })) : [];
    return {
      partnerId: typeof partnerId === 'string' ? partnerId : String(bond.partnerId || ''),
      affinity,
      kind: ['friend', 'rival', 'acquaintance'].includes(bond.kind)
        ? bond.kind : affinity >= 45 ? 'friend' : affinity <= -45 ? 'rival' : 'acquaintance',
      lastDay: Math.max(1, Math.floor(Number(bond.lastDay) || 1)),
      events: Math.max(0, Math.min(99, Math.floor(Number(bond.events) || 0))),
      trust: clampBondValue(bond.trust, 50 + affinity * 0.25),
      respect: clampBondValue(bond.respect, 50 + affinity * 0.3),
      resentment: clampBondValue(bond.resentment, Math.max(0, -affinity * 0.5), 0),
      admiration: clampBondValue(bond.admiration, 50 + Math.max(0, affinity) * 0.2),
      obligation: clampBondValue(bond.obligation, 0),
      history
    };
  }

  const BOND_EVENT_EFFECTS = Object.freeze({
    training_respect: { affinity: 8, trust: 2, respect: 5, resentment: -1, admiration: 3, obligation: 1 },
    drill_conflict: { affinity: -8, trust: -2, respect: 0, resentment: 5, admiration: -1, obligation: 0 },
    shared_victory: { affinity: 5, trust: 4, respect: 3, resentment: -1, admiration: 4, obligation: 1 },
    arena_rescue: { affinity: 12, trust: 9, respect: 4, resentment: -3, admiration: 8, obligation: 12 },
    betrayal: { affinity: -14, trust: -12, respect: -3, resentment: 12, admiration: -5, obligation: -4 },
    partner_death: { affinity: 0, trust: 0, respect: 3, resentment: 0, admiration: 5, obligation: 2 },
    fair_reward: { affinity: 3, trust: 2, respect: 2, resentment: -1, admiration: 2, obligation: 0 },
    medicus_care: { affinity: 4, trust: 4, respect: 1, resentment: -2, admiration: 2, obligation: 2 },
    mentorship: { affinity: 6, trust: 5, respect: 7, resentment: -1, admiration: 6, obligation: 5 }
  });

  function applyBondEvent(first, second, eventId, day, magnitude = 1) {
    const effect = BOND_EVENT_EFFECTS[eventId];
    if (!first || !second || first === second || !effect) return null;
    const count = Math.max(1, Math.min(3, Math.floor(Number(magnitude) || 1)));
    const eventDay = Math.max(1, Math.floor(Number(day) || 1));
    const pair = [];
    for (const [owner, partner] of [[first, second], [second, first]]) {
      owner.bonds = Array.isArray(owner.bonds) ? owner.bonds : [];
      let bond = owner.bonds.find((entry) => entry && entry.partnerId === partner.id);
      if (!bond) {
        bond = normalizeBond({ partnerId: partner.id, affinity: 0, kind: 'acquaintance', lastDay: eventDay, events: 0 });
        owner.bonds.push(bond);
      } else {
        bond = normalizeBond(bond, partner.id);
        const index = owner.bonds.findIndex((entry) => entry && entry.partnerId === partner.id);
        owner.bonds[index] = bond;
      }
      bond.affinity = Math.max(-100, Math.min(100, bond.affinity + effect.affinity * count));
      for (const key of BOND_DIMENSIONS) {
        bond[key] = clampBondValue(bond[key] + (effect[key] || 0) * count, bond[key]);
      }
      bond.kind = bond.affinity >= 45 ? 'friend' : bond.affinity <= -45 ? 'rival' : 'acquaintance';
      bond.lastDay = eventDay;
      bond.events = Math.min(99, bond.events + 1);
      bond.history.push({ type: eventId, day: eventDay, delta: effect.affinity * count });
      bond.history = bond.history.slice(-6);
      owner.bonds = owner.bonds.slice(-8);
      pair.push(bond);
    }
    return { eventId, firstId: first.id, secondId: second.id, affinityDelta: effect.affinity * count };
  }

  // Daily barracks encounters create persistent, reciprocal relationships.
  // Rolls are injected so the social simulation can be tested deterministically.
  function resolveDailyBond(fighters, day, triggerRoll, firstRoll, secondRoll, outcomeRoll) {
    const roster = Array.isArray(fighters)
      ? fighters.filter((fighter) => fighter && !fighter.fallen && !fighter.freed && !fighter.executed)
      : [];
    const livingIds = new Set(roster.map((fighter) => fighter.id));
    roster.forEach((fighter) => {
      fighter.bonds = Array.isArray(fighter.bonds)
        ? fighter.bonds.filter((bond) => bond && livingIds.has(bond.partnerId)).map((bond) => normalizeBond(bond)) : [];
    });
    if (roster.length < 2 || !Number.isFinite(Number(triggerRoll)) || Number(triggerRoll) >= 0.22) return null;
    const firstIndex = Math.min(roster.length - 1, Math.floor(Math.max(0, Number(firstRoll) || 0) * roster.length));
    const first = roster[firstIndex];
    const others = roster.filter((fighter) => fighter.id !== first.id);
    const secondIndex = Math.min(others.length - 1, Math.floor(Math.max(0, Number(secondRoll) || 0) * others.length));
    const second = others[secondIndex];
    if (!first || !second) return null;

    const socialTendency = (personalityValue(first, 'sociability') + personalityValue(second, 'sociability')) / 2;
    const restraint = (personalityValue(first, 'selfControl') + personalityValue(second, 'selfControl')) / 2;
    const positiveChance = Math.max(0.58, Math.min(0.86,
      0.72 + (socialTendency - 50) * 0.002 + (restraint - 50) * 0.001));
    const positive = Number(outcomeRoll) < positiveChance;
    const eventId = positive ? 'training_respect' : 'drill_conflict';
    const delta = positive ? 8 : -8;
    const text = positive
      ? `${first.name} shared a quiet training lesson with ${second.name}. Respect is growing between them.`
      : `${first.name} and ${second.name} clashed during drills. Their rivalry has sharpened.`;
    applyBondEvent(first, second, eventId, day);
    return { firstId: first.id, secondId: second.id, delta, positive, text };
  }

  function criticalChance(fighter) {
    const doctrine = classSkillBonuses(fighter);
    return Math.min(0.29, 0.04 + Math.max(0, statValue(fighter, 'luck') - 3) * 0.025
      + Math.min(0.05, doctrine.critChance * 0.005));
  }

  function evasionChance(fighter) {
    const agility = statValue(fighter, 'agility');
    const reflexes = statValue(fighter, 'reflexes');
    const perception = statValue(fighter, 'perception');
    const doctrine = classSkillBonuses(fighter);
    return Math.min(0.32, 0.01 + Math.max(0, agility - 3) * 0.022 + Math.max(0, reflexes - 3) * 0.015
      + Math.max(0, perception - 3) * 0.008 + Math.min(0.04, doctrine.evasion * 0.006));
  }

  function resolveCritical(damage, fighter, criticalRoll) {
    const doctrine = classSkillBonuses(fighter);
    const multiplier = 1.5 + Math.min(0.25, doctrine.critDamage * 0.02);
    const critical = Number(criticalRoll) >= 0 && Number(criticalRoll) < criticalChance(fighter);
    return { damage: critical ? Math.ceil(damage * multiplier) : damage, critical };
  }

  // P6 weather uses the upper end of rolls; criticals/evasion use the lower end.
  // Untagged combatants therefore keep the old RNG sequence and outcomes.
  function weatherSlipChance(combatant) {
    return Math.max(0, Math.min(0.2, Number(combatant && combatant.weatherSlip) || 0));
  }

  function weatherSlipped(chance, roll) {
    const value = Number(roll);
    return chance > 0 && value < 1 && value >= 1 - chance;
  }

  function applyWeatherSlip(result, combatant, roll, chance = weatherSlipChance(combatant)) {
    if (!weatherSlipped(chance, roll)) return result;
    return { ...result, damage: Math.max(1, Math.floor(result.damage / 2)), slipped: true, critical: false };
  }

  function weatherEvasionChance(fighter) {
    const shift = Math.max(-0.1, Math.min(0.1, Number(fighter && fighter.weatherEvasion) || 0));
    return Math.max(0, Math.min(0.3, evasionChance(fighter) + shift));
  }

  const UPGRADES = {
    medicus: {
      name: 'Medicus quarters',
      maxLevel: 3,
      costs: [55, 100, 175],
      description: 'Improve daily recovery by 4 HP per level and add 5% between-bout recovery.'
    },
    trainingYard: {
      name: 'Training yard',
      maxLevel: 3,
      costs: [50, 95, 160],
      description: 'Each level grants every living fighter 4 additional experience per day.'
    },
    granary: {
      name: 'Granary',
      maxLevel: 2,
      costs: [70, 145],
      description: 'Reduce daily grain upkeep by 1 portion per fighter per level.'
    },
    armory: {
      name: 'Armory',
      maxLevel: 3,
      costs: [75, 140, 230],
      description: 'Make personal weapons and armor 10% cheaper per level.'
    },
    doctore: {
      name: 'Doctore’s quarters',
      maxLevel: 3,
      costs: [90, 155, 255],
      description: 'Improve daily fighter experience by 2 XP per level.'
    },
    baths: { name: 'Thermae · bathhouse', maxLevel: 3, costs: [65, 120, 205], description: 'Warm baths and massage improve daily recovery by 2 HP per level.' },
    barracks: { name: 'Expanded barracks', maxLevel: 3, costs: [85, 150, 250], description: 'Add room for two more active gladiators per level.' },
    kitchen: { name: 'Communal kitchen', maxLevel: 3, costs: [55, 105, 180], description: 'Organized kitchens prepare two extra grain portions each day per level.' },
    stable: { name: 'Stables and tack room', maxLevel: 3, costs: [95, 170, 280], description: 'Stable staff lower arena entry costs by one denarius per level, to a minimum of two.' }
  };

  function getClass(id) {
    return CLASSES[id] || CLASSES.murmillo;
  }

  function startingMaxHp(classId, birthrightId = null) {
    const combatClass = getClass(classId);
    const birthright = getBirthright(birthrightId);
    return Math.max(1, combatClass.stats.maxHp + (combatClass.maxHpBonus || 0) + (birthright ? birthright.maxHpBonus : 0));
  }

  function getRegion(id) {
    return REGIONS[id] || REGIONS.rome;
  }

  function isRegionUnlocked(id, renown) {
    return (REGIONS[id] || REGIONS.rome).requiredRenown <= renown;
  }

  function marketCost(baseCost, lanistaSkills = {}, regionId = 'rome', politics = {}) {
    const discount = Math.max(0.45, 1 - (lanistaSkills.quartermaster || 0) * 0.05 - (politics.marketDiscount || 0));
    return Math.max(1, Math.ceil(baseCost * discount * (getRegion(regionId).marketMultiplier || 1)));
  }

  function gearCost(fighter, slot, upgrades = {}, regionId = 'rome', politics = {}) {
    const gear = GEAR[slot];
    if (!gear) return null;
    const level = Math.max(0, Math.floor(Number(fighter.gear && fighter.gear[slot]) || 0));
    if (level >= gear.costs.length) return null;
    const discount = Math.max(0.45, 1 - (upgrades.armory || 0) * 0.1 - ((fighter.lanistaSkills || {}).quartermaster || 0) * 0.05 - (politics.marketDiscount || 0));
    return Math.max(1, Math.ceil(gear.costs[level] * discount * (getRegion(regionId).marketMultiplier || 1)));
  }

  function crossSchoolDiscipline(fighter) {
    const loadout = fighter && fighter.crossSchool;
    if (!loadout || typeof loadout.schoolId !== 'string' || loadout.schoolId === fighter.classId) return null;
    if (!CLASSES[loadout.schoolId]) return null;
    const skill = (CLASS_SKILL_TREES[loadout.schoolId] || []).find((entry) => entry.id === loadout.passiveSkillId);
    return skill ? { schoolId: loadout.schoolId, skill } : null;
  }

  function classSkillBonuses(fighter) {
    const skills = new Set(Array.isArray(fighter.skills) ? fighter.skills : []);
    const bonuses = { damage: 0, bowDamage: 0, crossbowDamage: 0, unarmedDamage: 0, defense: 0, techniqueDamage: 0, guardBonus: 0, healing: 0, weaken: 0, beastDamage: 0, disarm: 0, strength: 0, technique: 0, agility: 0, luck: 0, reflexes: 0, intelligence: 0, endurance: 0, vitality: 0, perception: 0, discipline: 0, charisma: 0, tempo: 0, staminaEfficiency: 0, staminaRecovery: 0, techniqueEfficiency: 0, parry: 0, evasion: 0, riposte: 0, balanceDamage: 0, pressure: 0, guardPierce: 0, reach: 0, critChance: 0, critDamage: 0 };
    // Weapon mastery deepens learned class techniques as well as raw attack damage.
    // A fully mastered discipline can add up to 100% to the effects of trained skills.
    const mastery = combatMasteryRank(fighter, fighterSkillMasteryCategory(fighter));
    const skillScale = 1 + mastery * 0.1;
    for (const skill of CLASS_SKILL_TREES[fighter.classId] || []) {
      if (!skills.has(skill.id)) continue;
      for (const [effect, value] of Object.entries(skill.bonus)) bonuses[effect] += Math.floor(value * skillScale);
    }
    const borrowed = crossSchoolDiscipline(fighter);
    if (borrowed) {
      for (const [effect, value] of Object.entries(borrowed.skill.bonus)) bonuses[effect] += Math.floor(value * skillScale);
    }
    // Tactical Lessons are instructor doctrine, not a school passive: they do not scale with weapon mastery.
    bonuses.techniqueDamage += doctoreEffects(fighter && fighter.doctoreSkills).techniqueDamage;
    return bonuses;
  }

  function fighterDefense(fighter) {
    const classBonus = getClass(fighter.classId).defenseBonus || 0;
    const skillBonus = classSkillBonuses(fighter).defense;
    const commandBonus = (fighter.lanistaSkills || {}).fieldcraft || 0;
    return Math.max(0, statValue(fighter, 'defense') + classBonus + skillBonus + commandBonus);
  }

  function playerDamage(fighter, enemy, move, randomRoll) {
    const roll = Math.max(0, Math.min(3, Math.floor(randomRoll)));
    const combatClass = getClass(fighter.classId);
    const equipment = equipmentBonuses(fighter);
    const classSkills = classSkillBonuses(fighter);
    const lanistaBonus = (fighter.lanistaSkills || {}).tactician || 0;
    const targetBonus = enemy.beast ? (combatClass.beastBonus || 0) + classSkills.beastDamage : 0;
    const tacticalPierce = Math.floor(Math.max(0, statValue(fighter, 'intelligence') - 3) / 3);
    const proficiencies = normalizeCombatProficiencies(fighter.proficiencies);
    const mainWeapon = getEquipment(fighter.gear && fighter.gear.weapon);
    const offhandWeapon = getEquipment(fighter.gear && fighter.gear.offhandWeapon);
    const weaponCategory = fighterWeaponMasteryCategory(fighter);
    const weaponMasteryBonus = combatMasteryRank(fighter, weaponCategory);
    const unarmedBonus = !mainWeapon ? weaponMasteryBonus : 0;
    const dualWieldBonus = offhandWeapon && canEquip(fighter, offhandWeapon.id)
      && ['dimachaerus', 'samurai'].includes(fighter.classId)
      && ['dual', 'sidearm'].includes(offhandWeapon.weaponType)
      ? combatMasteryRank(fighter, 'dualWield') : 0;
    const weaponFamilyBonus = mainWeapon && mainWeapon.weaponType === 'bow' ? classSkills.bowDamage
      : mainWeapon && mainWeapon.weaponType === 'crossbow' ? classSkills.crossbowDamage
        : !mainWeapon || mainWeapon.weaponType === 'unarmed' ? classSkills.unarmedDamage : 0;
    const damageBonus = classSkills.damage + weaponFamilyBonus + lanistaBonus + targetBonus + equipment.damage + unarmedBonus
      + (mainWeapon ? weaponMasteryBonus : 0) + dualWieldBonus;
    if (move === 'feint') {
      return Math.max(1, Math.floor(statValue(fighter, 'technique') * 1.7 + roll)
        + (combatClass.feintBonus || 0) + damageBonus - Math.max(0, Math.floor(enemy.defense / 2) - (combatClass.defensePierce || 0) - tacticalPierce));
    }
    return Math.max(2, statValue(fighter, 'strength') + roll + (combatClass.attackBonus || 0) + damageBonus
      - Math.max(0, enemy.defense - (combatClass.defensePierce || 0) - tacticalPierce));
  }

  function resolvePlayerAttack(fighter, enemy, move, randomRoll, criticalRoll = 1) {
    const result = resolveCritical(playerDamage(fighter, enemy, move, randomRoll), fighter, criticalRoll);
    return applyWeatherSlip(result, fighter, criticalRoll);
  }

  function techniqueResult(fighter, enemy, randomRoll, criticalRoll = 1) {
    const borrowed = crossSchoolDiscipline(fighter);
    const combatClass = getClass(borrowed ? borrowed.schoolId : fighter.classId);
    const normal = playerDamage(fighter, enemy, combatClass.id === 'retiarius' ? 'feint' : 'strike', randomRoll);
    const mastery = classMasteryRank(fighter.level) - 1;
    const result = { damage: normal, healing: 0, guardBonus: 0, weaken: 0, name: 'Signature technique' };
    if (combatClass.id === 'murmillo') {
      result.name = 'Shield Rush';
      result.damage += 2 + mastery;
      result.healing = 3 + mastery;
    } else if (combatClass.id === 'retiarius') {
      result.name = 'Entangling Net';
      result.damage += mastery;
      result.weaken = 3 + mastery;
    } else if (combatClass.id === 'thraex') {
      result.name = 'Curved-Sica Assault';
      result.damage = Math.ceil(result.damage * (1.32 + mastery * 0.1));
    } else if (combatClass.id === 'secutor') {
      result.name = 'Relentless Pursuit';
      result.damage += 2 + mastery;
      result.guardBonus = 3 + mastery;
    } else if (combatClass.id === 'hoplomachus') {
      result.name = 'Spear-Line Thrust';
      result.damage += 2 + mastery;
      result.weaken = 1 + mastery;
    } else if (combatClass.id === 'provocator') {
      result.name = 'Challenge and Riposte';
      result.damage += 1 + mastery;
      result.healing = 2 + mastery;
      result.guardBonus = 2 + mastery;
    } else if (combatClass.id === 'bestiarius') {
      result.name = 'Beast-Slayer Lunge';
      result.damage += 3 + mastery + (enemy.beast ? 4 : 0);
    } else if (combatClass.id === 'laquearius') {
      result.name = 'Noose and Draw';
      result.damage += mastery;
      result.weaken = 4 + mastery;
    } else if (combatClass.id === 'scissor') {
      result.name = 'Crescent Sweep';
      result.damage = Math.ceil(result.damage * (1.35 + mastery * 0.14));
    } else if (combatClass.id === 'samurai') {
      result.name = 'Iaijutsu Draw';
      result.damage = Math.ceil(result.damage * (1.38 + mastery * 0.08));
    } else if (combatClass.id === 'norse_raider') {
      result.name = 'Shield-Breaking Hew';
      result.damage += 4 + mastery;
      result.weaken = 1 + mastery;
    } else {
      result.name = combatClass.technique;
      result.damage = Math.ceil(result.damage * (1.25 + mastery * 0.1));
    }
    const skills = classSkillBonuses(fighter);
    result.damage += skills.techniqueDamage;
    result.healing += skills.healing;
    result.guardBonus += skills.guardBonus;
    result.weaken += skills.weaken;
    const critical = resolveCritical(result.damage, fighter, criticalRoll);
    return applyWeatherSlip({ ...result, damage: critical.damage, critical: critical.critical }, fighter, criticalRoll);
  }

  function classMasteryRank(level) {
    const fighterLevel = Math.max(1, Math.floor(Number(level) || 1));
    return Math.min(4, Math.floor((fighterLevel - 1) / 3) + 1);
  }

  function normalizeMentorshipRecord(record, currentDay = 1) {
    if (!record || typeof record !== 'object' || typeof record.teacherId !== 'string'
      || !record.teacherId || !CLASSES[record.schoolId]) return null;
    const dayLimit = Math.max(1, Math.floor(Number(currentDay) || 1));
    const trainingDays = Math.max(0, Math.min(5000, Math.floor(Number(record.trainingDays) || 0)));
    const startedDay = Math.max(1, Math.min(dayLimit, Math.floor(Number(record.startedDay) || dayLimit)));
    const lastDay = Math.max(startedDay, Math.min(dayLimit, Math.floor(Number(record.lastDay) || startedDay)));
    const completedDayValue = Number(record.completedDay);
    const transferDayValue = Number(record.transferDay);
    return {
      teacherId: record.teacherId.slice(0, 80),
      teacherName: typeof record.teacherName === 'string' ? record.teacherName.slice(0, 80) : 'Unknown instructor',
      schoolId: record.schoolId,
      startedDay,
      lastDay,
      trainingDays,
      milestones: [7, 14, 21].filter((milestone) => trainingDays >= milestone),
      completedDay: Number.isFinite(completedDayValue) && completedDayValue >= 1
        ? Math.max(startedDay, Math.min(dayLimit, Math.floor(completedDayValue))) : null,
      knowledgeTransferred: Boolean(record.knowledgeTransferred),
      transferDay: Number.isFinite(transferDayValue) && transferDayValue >= 1
        ? Math.max(startedDay, Math.min(dayLimit, Math.floor(transferDayValue))) : null
    };
  }

  function advanceMentorship(record, teacher, student, day, masteredSchools = []) {
    if (!teacher || !student || typeof teacher.id !== 'string' || typeof student.id !== 'string'
      || teacher.id === student.id || !CLASSES[teacher.classId] || !CLASSES[student.classId]) return null;
    const currentDay = Math.max(1, Math.floor(Number(day) || 1));
    let current = normalizeMentorshipRecord(record, currentDay);
    if (!current || current.teacherId !== teacher.id || current.schoolId !== teacher.classId) {
      current = normalizeMentorshipRecord({
        teacherId: teacher.id, teacherName: teacher.name, schoolId: teacher.classId,
        startedDay: currentDay, lastDay: currentDay, trainingDays: 0
      }, currentDay);
    }
    const trainingDays = Math.min(5000, current.trainingDays + 1);
    const teacherMastered = classMasteryRank(teacher.level) >= 4
      && Array.isArray(masteredSchools) && masteredSchools.includes(teacher.classId);
    const sameSchool = student.classId === teacher.classId;
    const alreadyKnowsSchool = Array.isArray(student.taughtSchools) && student.taughtSchools.includes(teacher.classId);
    const transferGranted = !current.knowledgeTransferred && !alreadyKnowsSchool
      && !sameSchool && trainingDays >= 21 && teacherMastered;
    const knowledgeTransferred = current.knowledgeTransferred || alreadyKnowsSchool || transferGranted;
    const completed = sameSchool ? trainingDays >= 21 : knowledgeTransferred;
    const milestoneDays = [7, 14, 21];
    const milestonesReached = milestoneDays.filter((milestone) => trainingDays >= milestone && !current.milestones.includes(milestone));
    const mentorship = {
      ...current,
      teacherName: typeof teacher.name === 'string' ? teacher.name.slice(0, 80) : current.teacherName,
      lastDay: currentDay,
      trainingDays,
      milestones: milestoneDays.filter((milestone) => trainingDays >= milestone),
      completedDay: current.completedDay || (completed ? currentDay : null),
      knowledgeTransferred,
      transferDay: current.transferDay || (transferGranted ? currentDay : null)
    };
    return {
      mentorship,
      bondDue: trainingDays > 0 && trainingDays % 7 === 0,
      milestonesReached,
      transferGranted,
      sameSchoolCompleted: sameSchool && !current.completedDay && trainingDays >= 21
    };
  }

  function normalizeCareerHistory(history, currentDay = 1) {
    if (!Array.isArray(history)) return [];
    const dayLimit = Math.max(1, Math.floor(Number(currentDay) || 1));
    return history
      .filter((entry) => entry && typeof entry === 'object' && typeof entry.text === 'string' && entry.text.trim())
      .slice(-60)
      .map((entry, index) => {
        const day = Math.max(1, Math.min(dayLimit, Math.floor(Number(entry.day) || 1)));
        const type = typeof entry.type === 'string' && /^[a-z0-9_-]{1,40}$/i.test(entry.type) ? entry.type.toLowerCase() : 'note';
        return {
          id: typeof entry.id === 'string' ? entry.id.slice(0, 80) : type + '-' + day + '-' + index,
          type,
          day,
          text: entry.text.trim().slice(0, 240)
        };
      });
  }

  function appendCareerEvent(fighter, type, text, day = 1) {
    if (!fighter || typeof fighter !== 'object' || typeof text !== 'string' || !text.trim()) return null;
    const eventType = typeof type === 'string' && /^[a-z0-9_-]{1,40}$/i.test(type) ? type.toLowerCase() : 'note';
    const currentDay = Math.max(1, Math.floor(Number(day) || 1));
    const history = normalizeCareerHistory(fighter.careerHistory, currentDay);
    const event = {
      id: eventType + '-' + currentDay + '-' + (history.length + 1),
      type: eventType,
      day: currentDay,
      text: text.trim().slice(0, 240)
    };
    fighter.careerHistory = [...history, event].slice(-60);
    return event;
  }

  function lanistaSkillUnlock(skillId, lanistaLevel = 1, ranks = {}) {
    const skill = LANISTA_SKILLS.find((entry) => entry.id === skillId);
    if (!skill) return { available: false, reason: 'unknown', missing: [] };
    const level = Math.max(1, Math.floor(Number(lanistaLevel) || 1));
    if (level < skill.requiresLevel) return { available: false, reason: 'level', requiredLevel: skill.requiresLevel, missing: [] };
    const missing = (skill.requiresSkills || []).filter((requirement) =>
      Math.max(0, Math.floor(Number(ranks && ranks[requirement.id]) || 0)) < requirement.rank
    );
    return { available: missing.length === 0, reason: missing.length ? 'prerequisite' : null, requiredLevel: skill.requiresLevel, missing };
  }

  function doctoreSkillUnlock(skillId, ranks = {}) {
    const skill = DOCTORE_SKILLS.find((entry) => entry.id === skillId);
    if (!skill) return { available: false, reason: 'unknown', missing: [] };
    const missing = (skill.requiresSkills || []).filter((requirement) =>
      Math.max(0, Math.floor(Number(ranks && ranks[requirement.id]) || 0)) < requirement.rank
    );
    return { available: missing.length === 0, reason: missing.length ? 'prerequisite' : null, missing };
  }

  function classSkillUnlock(fighter, skillId) {
    if (!fighter || !CLASSES[fighter.classId]) return { available: false, reason: 'fighter', missing: [] };
    const tree = CLASS_SKILL_TREES[fighter.classId] || [];
    const skill = tree.find((entry) => entry.id === skillId);
    if (!skill) return { available: false, reason: 'unknown', missing: [] };
    const level = Math.max(1, Math.floor(Number(fighter.level) || 1));
    if (level < skill.requiredLevel) return { available: false, reason: 'level', requiredLevel: skill.requiredLevel, missing: [] };
    const learned = new Set(Array.isArray(fighter.skills) ? fighter.skills : []);
    const learnedPaths = [...new Set(tree.filter((entry) => entry.path && learned.has(entry.id)).map((entry) => entry.path))];
    const savedPath = tree.some((entry) => entry.path === fighter.schoolPath) ? fighter.schoolPath : null;
    const selectedPath = savedPath || (learnedPaths.length === 1 ? learnedPaths[0] : null);
    if (skill.path && selectedPath && selectedPath !== skill.path) {
      const selected = tree.find((entry) => entry.path === selectedPath);
      return { available: false, reason: 'path', selectedPath, selectedPathName: selected ? selected.pathName : selectedPath, missing: [] };
    }
    const missing = (skill.requiresSkills || []).filter((requirement) => !learned.has(requirement.id));
    if (missing.length) return { available: false, reason: 'prerequisite', missing };
    return { available: true, reason: null, selectedPath, missing: [] };
  }

  function getMode(id) {
    return MODES[id] || MODES.trial;
  }

  function createEnemy(modeId, index, regionId = 'rome') {
    const enemy = getMode(modeId).enemies[index];
    if (!enemy) return null;
    const region = getRegion(regionId);
    const scaled = {
      ...enemy,
      hp: Math.round(enemy.hp * region.enemyHealth),
      strength: Math.round(enemy.strength * region.enemyStrength),
      style: `${enemy.style} · ${region.name}`
    };
    if (region.rivals && region.rivals.length) scaled.name = region.rivals[index % region.rivals.length];
    else if (region.id !== 'rome') scaled.name = `${region.name} ${enemy.name}`;
    return { ...scaled, maxHp: scaled.hp };
  }

  function upgradeCost(upgrades, id) {
    const upgrade = UPGRADES[id];
    const level = upgrades[id] || 0;
    return upgrade && level < upgrade.maxLevel ? upgrade.costs[level] : null;
  }

  function dailyRecovery(upgrades, lanistaSkills = {}) {
    return 8 + (upgrades.medicus || 0) * 4 + (upgrades.baths || 0) * 2 + (lanistaSkills.fieldMedic || 0) * 2;
  }

  function maxRosterCapacity(upgrades = {}) {
    return 6 + Math.min(3, Math.max(0, Math.floor(Number(upgrades.barracks) || 0))) * 2;
  }

  function dailyKitchenProvision(upgrades = {}) {
    return Math.min(3, Math.max(0, Math.floor(Number(upgrades.kitchen) || 0))) * 2;
  }

  function arenaEntryCost(upgrades = {}) {
    return Math.max(2, 5 - Math.min(3, Math.max(0, Math.floor(Number(upgrades.stable) || 0))));
  }

  function dailyExperience(upgrades) {
    return 8 + (upgrades.trainingYard || 0) * 4 + (upgrades.doctore || 0) * 2;
  }

  function remainingInjuryDays(days, upgrades) {
    const treatment = 1 + Math.floor((upgrades.medicus || 0) / 2);
    return Math.max(0, Math.floor(Number(days) || 0) - treatment);
  }

  function dailyGrain(fighterCount, upgrades, lanistaSkills = {}) {
    const perFighter = Math.max(0, 2 - (upgrades.granary || 0) - (lanistaSkills.stewardship || 0));
    return fighterCount * perFighter;
  }

  function betweenBoutHealing(maxHp, modeId, upgrades) {
    const fraction = Math.min(0.5, getMode(modeId).recovery + (upgrades.medicus || 0) * 0.05);
    return Math.ceil(maxHp * fraction);
  }

  function enemyDamage(enemy, defense, guarding, randomRoll, guardBonus = 0) {
    const roll = Math.max(0, Math.min(3, Math.floor(randomRoll)));
    // Beasts partially bypass armor, but do not make defensive schools' core identity irrelevant.
    const effectiveDefense = enemy.beast ? Math.floor(defense * 0.65) : Math.floor(defense * 0.7);
    const guardValue = guarding ? (enemy.beast ? 1 : 3) + guardBonus : 0;
    const beastBonus = enemy.beast ? 1 : 0;
    return Math.max(1, enemy.strength + roll + beastBonus - effectiveDefense - guardValue);
  }

  function resolveEnemyAttack(enemy, fighter, guarding, randomRoll, guardBonus = 0, reactionRoll = 1) {
    if (Number(reactionRoll) >= 0 && Number(reactionRoll) < weatherEvasionChance(fighter)) {
      return { damage: 0, evaded: true };
    }
    const enduranceBonus = guarding ? Math.floor(Math.max(0, statValue(fighter, 'endurance') - 3) / 3) : 0;
    const result = {
      damage: enemyDamage(enemy, fighterDefense(fighter), guarding, randomRoll, guardBonus + enduranceBonus),
      evaded: false
    };
    return applyWeatherSlip(result, enemy, reactionRoll);
  }

  function personalityValue(fighter, key) {
    if (!fighter || !fighter.personality) return 50;
    const value = Number(fighter.personality[key]);
    return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 50;
  }

  function bondTrainingMultiplier(fighter, roster) {
    if (!fighter || !Array.isArray(fighter.bonds) || !Array.isArray(roster)) return 1;
    const activeIds = new Set(roster.filter((entry) => entry && !entry.fallen && !entry.freed && !entry.executed).map((entry) => entry.id));
    const relevant = fighter.bonds.filter((bond) => bond && activeIds.has(bond.partnerId));
    if (!relevant.length) return 1;
    const cooperative = relevant.some((bond) => Number(bond.trust) >= 70 && Number(bond.respect) >= 70 && Number(bond.resentment) < 60);
    const strained = relevant.some((bond) => Number(bond.trust) < 25 || Number(bond.resentment) >= 75);
    if (cooperative && !strained) return 1.04;
    if (strained && !cooperative) return 0.96;
    return 1;
  }

  // Reciprocal household ties shape the barracks' daily atmosphere.
  // Require multiple strong ties so one exceptional friendship or feud cannot
  // swing the whole ludus; the total effect is capped at one morale point/day.
  function bondMoraleAdjustment(fighters) {
    const roster = Array.isArray(fighters)
      ? fighters.filter((fighter) => fighter && fighter.id != null
        && !fighter.fallen && !fighter.freed && !fighter.executed && !fighter.retired)
      : [];
    const activeById = new Map(roster.map((fighter) => [String(fighter.id), fighter]));
    const countedPairs = new Set();
    let supportivePairs = 0;
    let strainedPairs = 0;

    for (const owner of roster) {
      const ownerId = String(owner.id);
      for (const rawBond of Array.isArray(owner.bonds) ? owner.bonds : []) {
        if (!rawBond || rawBond.partnerId == null) continue;
        const partnerId = String(rawBond.partnerId);
        const partner = activeById.get(partnerId);
        if (!partner || partnerId === ownerId) continue;
        const pairKey = [ownerId, partnerId].sort().join('\\u0000');
        if (countedPairs.has(pairKey)) continue;
        countedPairs.add(pairKey);

        const reciprocalRaw = (Array.isArray(partner.bonds) ? partner.bonds : [])
          .find((entry) => entry && String(entry.partnerId) === ownerId);
        if (!reciprocalRaw) continue;
        const bond = normalizeBond(rawBond, partnerId);
        const reciprocal = normalizeBond(reciprocalRaw, ownerId);
        if (!bond || !reciprocal) continue;

        const trust = Math.min(bond.trust, reciprocal.trust);
        const respect = Math.min(bond.respect, reciprocal.respect);
        const resentment = Math.max(bond.resentment, reciprocal.resentment);
        if (trust >= 70 && respect >= 65 && resentment < 50) supportivePairs += 1;
        else if (trust < 30 || resentment >= 70) strainedPairs += 1;
      }
    }

    if (supportivePairs >= 2 && supportivePairs > strainedPairs) return 1;
    if (strainedPairs >= 2 && strainedPairs > supportivePairs) return -1;
    return 0;
  }

  function bondCombatSupportBonus(bond, reciprocal, partnerHpRatio = 1) {
    if (!bond || !reciprocal || typeof bond !== 'object' || typeof reciprocal !== 'object') return 0;
    const trust = Math.min(clampBondValue(bond.trust), clampBondValue(reciprocal.trust));
    const respect = Math.min(clampBondValue(bond.respect), clampBondValue(reciprocal.respect));
    const resentment = Math.max(clampBondValue(bond.resentment), clampBondValue(reciprocal.resentment));
    if (trust < 65 || respect < 65 || resentment >= 60) return 0;
    const admiration = (clampBondValue(bond.admiration) + clampBondValue(reciprocal.admiration)) / 2;
    const obligation = (clampBondValue(bond.obligation) + clampBondValue(reciprocal.obligation)) / 2;
    const partnerIsWounded = Number.isFinite(Number(partnerHpRatio)) && Number(partnerHpRatio) <= 0.35;
    return Math.min(2, 1 + (admiration >= 75 ? 1 : 0) + (obligation >= 80 && partnerIsWounded ? 1 : 0));
  }

  function dailyTrainingExperience(fighter, baseExperience) {
    const base = Math.max(0, Number(baseExperience) || 0);
    const effort = 1 + (personalityValue(fighter, 'discipline') - 50) * 0.001
      + (personalityValue(fighter, 'ambition') - 50) * 0.0007;
    return Math.max(0, Math.round(base * Math.max(0.9, Math.min(1.1, effort))));
  }

  const COURTYARD_ROUTINE_META = Object.freeze({
    recovering: Object.freeze({ label: 'RESTING', shortLabel: 'REST', location: 'medicus', tone: 'rest' }),
    teaching: Object.freeze({ label: 'LEADING THE DRILL', shortLabel: 'DOCTORE', location: 'yard', tone: 'mentor' }),
    mentorship: Object.freeze({ label: 'APPRENTICESHIP', shortLabel: 'LESSON', location: 'yard', tone: 'mentor' }),
    paired_drill: Object.freeze({ label: 'TRUSTED PARTNER DRILL', shortLabel: 'PARTNERS', location: 'yard', tone: 'bond' }),
    rivalry_drill: Object.freeze({ label: 'RIVAL SPARRING', shortLabel: 'RIVALS', location: 'yard', tone: 'rival' }),
    forms_drill: Object.freeze({ label: 'DISCIPLINED FORMS', shortLabel: 'FORMS', location: 'yard', tone: 'focus' }),
    weapon_practice: Object.freeze({ label: 'WEAPON PRACTICE', shortLabel: 'WEAPONS', location: 'armory', tone: 'focus' }),
    challenge_drill: Object.freeze({ label: 'PERSONAL CHALLENGE', shortLabel: 'CHALLENGE', location: 'yard', tone: 'drive' }),
    fundamentals: Object.freeze({ label: 'FOUNDATION DRILLS', shortLabel: 'DRILLS', location: 'yard', tone: 'neutral' })
  });

  const COURTYARD_WEATHER_NOTES = Object.freeze({
    rain: 'The rain drives footwork practice beneath the covered colonnade.',
    mud: 'The sand is churned, so the yard keeps to balance drills and equipment care.',
    wind: 'Dust gusts across the yard; loose kit is checked between exercises.',
    heat: 'The shade is crowded and the drills are kept measured in the heat.',
    snow: 'The cold sends the school to sheltered exercises between warm-ups.',
    frost: 'The stones are slick; the first drills are slow and deliberate.'
  });

  function courtyardBondScore(bond) {
    if (!bond || typeof bond !== 'object') return null;
    const affinity = Math.max(-100, Math.min(100, Number(bond.affinity) || 0));
    const trust = clampBondValue(bond.trust, 50 + affinity * 0.25);
    const respect = clampBondValue(bond.respect, 50 + affinity * 0.3);
    const resentment = clampBondValue(bond.resentment, Math.max(0, -affinity * 0.5), 0);
    const friendly = (affinity >= 25 || (trust >= 72 && respect >= 70)) && resentment < 60;
    const rivalry = affinity <= -25 || resentment >= 68 || bond.kind === 'rival';
    if (!friendly && !rivalry) return null;
    return {
      kind: friendly && !rivalry ? 'friend' : 'rival',
      score: friendly
        ? affinity + trust * 0.45 + respect * 0.35 - resentment * 0.5
        : -affinity + resentment * 0.8 + (100 - trust) * 0.25
    };
  }

  /*
   * A presentation-only daily snapshot for the ludus courtyard. It never
   * mutates fighters, advances the calendar or consumes simulation RNG.
   * Every assignment is derived from existing injuries, the Doctore,
   * mentorships, reciprocal bonds, personality and active motivations.
   */
  function resolveCourtyardRoutines(fighters, day = 1, weatherId = 'clear', doctoreId = null) {
    const currentDay = Math.max(1, Math.floor(Number(day) || 1));
    const weather = ['clear', 'rain', 'mud', 'wind', 'heat', 'snow', 'frost'].includes(weatherId) ? weatherId : 'clear';
    const roster = Array.isArray(fighters)
      ? fighters.filter((fighter) => fighter && typeof fighter.id === 'string'
        && !fighter.fallen && !fighter.freed && !fighter.executed
        && (!fighter.retired || fighter.id === doctoreId))
      : [];
    const byId = new Map(roster.map((fighter) => [fighter.id, fighter]));
    const assigned = new Map();
    const active = roster.filter((fighter) => {
      const maxHp = Math.max(1, Number(fighter.maxHp) || 1);
      const hp = Math.max(0, Math.min(maxHp, Number(fighter.hp) || 0));
      return !(Number(fighter.injured) > 0 || hp <= 0 || hp / maxHp < 0.55);
    });

    for (const fighter of roster) {
      const maxHp = Math.max(1, Number(fighter.maxHp) || 1);
      const hp = Math.max(0, Math.min(maxHp, Number(fighter.hp) || 0));
      if (fighter.injured > 0 || hp <= 0 || hp / maxHp < 0.55) {
        const detail = fighter.injured > 0
          ? 'Recovering from an injury before returning to the sand.'
          : 'Resting until strength returns before the next drill.';
        assigned.set(fighter.id, { routine: 'recovering', detail, partnerId: null, teacherId: null });
      }
    }

    const teacher = byId.get(doctoreId) || null;
    if (teacher && !assigned.has(teacher.id)) {
      assigned.set(teacher.id, {
        routine: 'teaching',
        detail: 'Demonstrating the ' + (CLASSES[teacher.classId] ? CLASSES[teacher.classId].name : 'school') + ' school to the pupils.',
        partnerId: null,
        teacherId: teacher.id
      });
    }

    if (teacher) {
      for (const fighter of active) {
        if (fighter.id === teacher.id || assigned.has(fighter.id)) continue;
        const records = Array.isArray(fighter.mentorships) ? fighter.mentorships : [];
        const record = records
          .map((item) => normalizeMentorshipRecord(item, currentDay))
          .filter((item) => item && item.teacherId === teacher.id)
          .sort((a, b) => b.trainingDays - a.trainingDays)[0];
        if (!record) continue;
        const milestone = record.trainingDays >= 21 ? 'The senior lesson continues with advanced technique.' :
          record.trainingDays >= 14 ? 'The apprentice is learning the foundations of a school.' :
            record.trainingDays >= 7 ? 'The apprentice is settling into a regular teaching bond.' :
              'The apprentice is still learning the Doctore’s rhythm.';
        assigned.set(fighter.id, {
          routine: 'mentorship',
          detail: milestone,
          partnerId: teacher.id,
          teacherId: teacher.id
        });
      }
    }

    const pairCandidates = [];
    const seenPairs = new Set();
    for (const fighter of active) {
      if (assigned.has(fighter.id)) continue;
      const bonds = Array.isArray(fighter.bonds) ? fighter.bonds : [];
      for (const bond of bonds) {
        const partner = bond && byId.get(bond.partnerId);
        if (!partner || partner.id === fighter.id || assigned.has(partner.id)) continue;
        const key = [fighter.id, partner.id].sort().join('|');
        if (seenPairs.has(key)) continue;
        const ownScore = courtyardBondScore(bond);
        const reciprocal = Array.isArray(partner.bonds)
          ? partner.bonds.find((entry) => entry && entry.partnerId === fighter.id) : null;
        const otherScore = courtyardBondScore(reciprocal);
        if (!ownScore || !otherScore || ownScore.kind !== otherScore.kind) continue;
        seenPairs.add(key);
        pairCandidates.push({
          first: fighter.id < partner.id ? fighter : partner,
          second: fighter.id < partner.id ? partner : fighter,
          kind: ownScore.kind,
          score: (ownScore.score + otherScore.score) / 2
        });
      }
    }
    pairCandidates.sort((a, b) => b.score - a.score
      || (a.first.id < b.first.id ? -1 : a.first.id > b.first.id ? 1 : 0)
      || (a.second.id < b.second.id ? -1 : a.second.id > b.second.id ? 1 : 0));
    for (const pair of pairCandidates) {
      if (assigned.has(pair.first.id) || assigned.has(pair.second.id)) continue;
      const routine = pair.kind === 'friend' ? 'paired_drill' : 'rivalry_drill';
      assigned.set(pair.first.id, {
        routine,
        detail: pair.kind === 'friend'
          ? 'Working through paired footwork with ' + pair.second.name + '.'
          : teacher
            ? 'Testing each other under ' + teacher.name + '’s watchful eye against ' + pair.second.name + '.'
            : 'Trading measured bouts against ' + pair.second.name + '.',
        partnerId: pair.second.id,
        teacherId: teacher ? teacher.id : null
      });
      assigned.set(pair.second.id, {
        routine,
        detail: pair.kind === 'friend'
          ? 'Working through paired footwork with ' + pair.first.name + '.'
          : teacher
            ? 'Testing each other under ' + teacher.name + '’s watchful eye against ' + pair.first.name + '.'
            : 'Trading measured bouts against ' + pair.first.name + '.',
        partnerId: pair.first.id,
        teacherId: teacher ? teacher.id : null
      });
    }

    for (const fighter of active) {
      if (assigned.has(fighter.id)) continue;
      const personality = fighter.personality || {};
      const discipline = personalityValue(fighter, 'discipline');
      const aggression = personalityValue(fighter, 'aggression');
      const ambition = personalityValue(fighter, 'ambition');
      const patience = personalityValue(fighter, 'patience');
      const activeMotivations = Array.isArray(fighter.motivations)
        ? fighter.motivations.filter((item) => item && item.status === 'active').map((item) => item.id) : [];
      let routine = 'fundamentals';
      if (activeMotivations.includes('rivalry') || (ambition >= 78 && aggression >= 62)) routine = 'challenge_drill';
      else if (discipline >= 72 && patience >= 48) routine = 'forms_drill';
      else if (patience >= 72 || (personalityValue(fighter, 'selfControl') >= 72 && discipline >= 58)) routine = 'weapon_practice';
      assigned.set(fighter.id, {
        routine,
        detail: routine === 'challenge_drill'
          ? 'Repeating a demanding sequence to prove a personal point.'
          : routine === 'forms_drill'
            ? 'Repeating measured forms until every movement is precise.'
            : routine === 'weapon_practice'
              ? 'Working on grip, balance and the feel of the weapon.'
              : 'Practising the foundational movements of the school.',
        partnerId: null,
        teacherId: teacher ? teacher.id : null
      });
    }

    return roster.map((fighter) => {
      const assignment = assigned.get(fighter.id) || { routine: 'fundamentals', detail: 'Waiting for the next lesson.', partnerId: null, teacherId: null };
      const meta = COURTYARD_ROUTINE_META[assignment.routine] || COURTYARD_ROUTINE_META.fundamentals;
      let location = meta.location;
      let detail = assignment.detail;
      if (assignment.routine === 'recovering') {
        location = weather === 'heat' ? 'baths' : 'medicus';
      } else if (weather === 'heat') {
        location = 'shade';
        detail += ' The lanista keeps the exercise beneath the shaded arcade.';
      } else if (weather === 'rain' || weather === 'snow' || weather === 'frost') {
        location = assignment.routine === 'weapon_practice' ? 'armory' : 'portico';
        detail += ' The pupils have moved beneath cover.';
      } else if (weather === 'mud') {
        location = assignment.routine === 'weapon_practice' ? 'armory' : 'covered_yard';
        detail += ' The slick ground makes balance work the priority.';
      } else if (weather === 'wind') {
        detail += ' Dust blows across the yard between exercises.';
      }
      return Object.freeze({
        fighterId: fighter.id,
        fighterName: String(fighter.name || 'Gladiator'),
        classId: CLASSES[fighter.classId] ? fighter.classId : 'murmillo',
        routine: assignment.routine,
        label: meta.label,
        shortLabel: meta.shortLabel,
        tone: meta.tone,
        location,
        detail,
        partnerId: assignment.partnerId,
        partnerName: assignment.partnerId && byId.has(assignment.partnerId) ? String(byId.get(assignment.partnerId).name || 'Gladiator') : null,
        teacherId: assignment.teacherId
      });
    });
  }


  const DAILY_HOUSE_ORDER_META = Object.freeze({
    none: Object.freeze({
      id: 'none', label: 'Ordinary rhythm', effect: 'No special intervention.',
      experienceMultiplier: 1, recoveryBonus: 0, moraleBonus: 0, extraFood: 0,
      result: 'The household followed its ordinary daily rhythm.'
    }),
    supervised_drill: Object.freeze({
      id: 'supervised_drill', label: 'Supervised drill', effect: '+15% training experience for this day.',
      experienceMultiplier: 1.15, recoveryBonus: 0, moraleBonus: 0, extraFood: 0,
      result: 'The lanista ordered an additional supervised drill. Training was more focused.'
    }),
    recovery_watch: Object.freeze({
      id: 'recovery_watch', label: 'Recovery watch', effect: '+3 HP recovery for this day.',
      experienceMultiplier: 1, recoveryBonus: 3, moraleBonus: 0, extraFood: 0,
      result: 'The lanista gave the Medicus priority over the day. Recovery improved.'
    }),
    household_supper: Object.freeze({
      id: 'household_supper', label: 'Household supper', effect: '+5 morale; costs 2 extra food if stores allow.',
      experienceMultiplier: 1, recoveryBonus: 0, moraleBonus: 5, extraFood: 2,
      result: 'The household shared a fuller evening meal. Spirits rose.'
    })
  });
  const DAILY_HOUSE_ORDER_IDS = Object.freeze(['none', 'supervised_drill', 'recovery_watch', 'household_supper']);

  function normalizeWeeklyAgenda(value) {
    const source = Array.isArray(value) ? value : [];
    return Array.from({ length: 7 }, (_, index) =>
      Object.prototype.hasOwnProperty.call(DAILY_HOUSE_ORDER_META, source[index]) ? source[index] : 'none'
    );
  }

  function resolveDailyHouseOrder(orderId) {
    const meta = DAILY_HOUSE_ORDER_META[orderId] || DAILY_HOUSE_ORDER_META.none;
    return { ...meta };
  }

  function nextDailyHouseOrder(orderId) {
    const current = DAILY_HOUSE_ORDER_IDS.indexOf(orderId);
    return DAILY_HOUSE_ORDER_IDS[(current + 1 + DAILY_HOUSE_ORDER_IDS.length) % DAILY_HOUSE_ORDER_IDS.length];
  }

  /**
   * Returns a descriptive four-part timetable. Staff entries are household-role
   * abstractions driven by built facilities and veteran appointments; no new
   * named NPCs or simulation ticks are created by this presentation layer.
   */
  function resolveCourtyardDaySchedule(routines, options = {}) {
    const activities = Array.isArray(routines) ? routines : [];
    const upgrades = options && options.upgrades && typeof options.upgrades === 'object' ? options.upgrades : {};
    const level = (id) => Math.max(0, Math.min(5, Math.floor(Number(upgrades[id]) || 0)));
    const doctoreName = typeof options.doctoreName === 'string' ? options.doctoreName.trim().slice(0, 80) : '';
    const veteranMedicusName = typeof options.veteranMedicusName === 'string' ? options.veteranMedicusName.trim().slice(0, 80) : '';
    const parts = [
      { id: 'dawn', label: 'Dawn', window: 'First light', entries: [] },
      { id: 'morning', label: 'Morning', window: 'The first exercises', entries: [] },
      { id: 'afternoon', label: 'Afternoon', window: 'Care and maintenance', entries: [] },
      { id: 'evening', label: 'Evening', window: 'After the last drill', entries: [] }
    ];
    const add = (partId, role, detail, location) => {
      const part = parts.find((entry) => entry.id === partId);
      if (part) part.entries.push(Object.freeze({ role, detail, location }));
    };

    add('dawn', level('kitchen') > 0 ? 'Kitchen hands' : 'Household attendants',
      level('kitchen') > 0 ? 'Measure grain and prepare the morning ration.' : 'Open the barracks and prepare the household for the day.',
      level('kitchen') > 0 ? 'Kitchen' : 'Barracks');
    if (level('stable') > 0) {
      add('dawn', 'Stable hands', 'Water, brush and settle the horses before the yard opens.', 'Stables');
    }
    add('dawn', 'Gladiators', 'Wash, eat and prepare their equipment before the first lesson.', 'Barracks');

    const visibleActivities = activities.slice(0, 4);
    for (const activity of visibleActivities) {
      const name = String(activity && activity.fighterName || 'Gladiator').slice(0, 80);
      const role = activity && activity.routine === 'teaching' && doctoreName ? 'Doctore · ' + doctoreName : name;
      const label = String(activity && activity.label || 'School practice').slice(0, 60);
      const detail = String(activity && activity.detail || 'Practises the school curriculum.').slice(0, 180);
      const location = String(activity && activity.location || 'yard').replace(/_/g, ' ').slice(0, 40);
      add('morning', role, label + ' · ' + detail, location);
    }
    if (activities.length > visibleActivities.length) {
      add('morning', 'Remaining pupils', (activities.length - visibleActivities.length) + ' more gladiators follow their individual routine.', 'Training yard');
    }
    if (!activities.length) {
      add('morning', 'The palæstra', 'The yard is quiet until the household recruits or appoints an instructor.', 'Training yard');
    }

    if (level('medicus') > 0 || veteranMedicusName) {
      add('afternoon', veteranMedicusName ? 'Veteran Medicus · ' + veteranMedicusName : 'Medicus staff',
        'Examine wounds, supervise rehabilitation and prepare treatment for the next day.', 'Medicus');
    }
    if (level('armory') > 0) {
      add('afternoon', 'Armory hands', 'Check straps, sharpen edges and return the school’s equipment to its racks.', 'Armory');
    }
    if (level('stable') > 0) {
      add('afternoon', 'Stable hands', 'Exercise the horses and inspect harnesses after the morning work.', 'Stables');
    }
    if (parts[2].entries.length === 0) {
      add('afternoon', 'Household attendants', 'Sweep the sand, reset the practice posts and prepare the barracks.', 'Training yard');
    }

    if (level('kitchen') > 0) {
      add('evening', 'Kitchen hands', 'Serve the evening ration and account for the remaining stores.', 'Kitchen');
    } else {
      add('evening', 'Household attendants', 'Distribute the evening ration and close the stores.', 'Barracks');
    }
    if (level('baths') > 0) {
      add('evening', 'Thermae attendants', 'Prepare the baths for cooling down and ordinary recovery.', 'Thermae');
    }
    add('evening', 'The household', 'Gladiators return to the barracks; friendships and old rivalries continue away from the sand.', 'Barracks');

    return parts.map((part) => Object.freeze({
      id: part.id, label: part.label, window: part.window, entries: Object.freeze(part.entries.slice())
    }));
  }

  function chooseAutonomousMove(fighter, enemy, specialUsed = false, lastMove = null, opponentRead = null) {
    const health = fighter.maxHp > 0 ? fighter.hp / fighter.maxHp : 1;
    const intelligence = statValue(fighter, 'intelligence');
    const discipline = statValue(fighter, 'discipline');
    const adaptability = personalityValue(fighter, 'adaptability');
    const combatClass = getClass(fighter.classId);
    const doctrine = classSkillBonuses(fighter);
    const hasGuardRecovery = (combatClass.guardHealing || 0) + doctrine.healing > 0 || doctrine.staminaRecovery >= 3;
    const tacticalAwareness = statValue(fighter, 'reflexes') + discipline >= 10;
    const baseGuardThreshold = hasGuardRecovery ? 0.48 : tacticalAwareness ? 0.44 : 0.38;
    const defensiveDoctrine = Math.min(0.08, doctrine.parry * 0.002 + doctrine.riposte * 0.003);
    const mobileDoctrine = Math.min(0.035, doctrine.tempo * 0.0015 + doctrine.evasion * 0.001);
    const guardThreshold = Math.max(0.3, Math.min(0.6, baseGuardThreshold + defensiveDoctrine - mobileDoctrine
      + (50 - personalityValue(fighter, 'courage')) * 0.001
      + (50 - personalityValue(fighter, 'selfControl')) * 0.0004));
    // Guarding restores health, but consecutive guards can create an AI stalemate
    // against low-damage opponents. Force the fighter to re-engage after one guard.
    if (health <= guardThreshold && lastMove !== 'guard') return 'guard';
    const samples = Math.max(0, Math.floor(Number(opponentRead && opponentRead.samples) || 0));
    const readable = samples >= 3 && intelligence + statValue(fighter, 'perception') + adaptability * 0.08 >= 9;
    const repeated = readable ? Math.max(0, Math.floor(Number(opponentRead.streak) || 0)) : 0;
    const observedMove = readable ? opponentRead.lastMove : null;
    // Fighters with enough tactical awareness start answering repeated habits:
    // punish a stationary guard, protect against repeated heavy attacks, and
    // avoid wasting the same feint into an opponent who has learned to expect it.
    if (repeated >= 2 && observedMove === 'guard') {
      if (!specialUsed && (intelligence >= 4 || adaptability >= 65)) return 'technique';
      return 'strike';
    }
    if (repeated >= 2 && observedMove === 'strike' && health < 0.82) return 'guard';
    if (repeated >= 2 && observedMove === 'feint') return 'strike';
    if (repeated >= 2 && observedMove === 'technique' && health < 0.9) return 'guard';
    const signatureThreshold = Math.max(0.3, Math.min(0.62, (combatClass.techniqueEarlyThreshold || 0.4)
      + Math.min(0.07, doctrine.tempo * 0.002 + doctrine.critChance * 0.003 + doctrine.techniqueEfficiency * 0.002)
      + (personalityValue(fighter, 'aggression') - 50) * 0.0008
      + (personalityValue(fighter, 'ambition') - 50) * 0.0004));
    if (!specialUsed && (intelligence >= 5 || enemy.hp / Math.max(1, enemy.maxHp) <= signatureThreshold || health <= 0.55)) return 'technique';
    const strike = playerDamage(fighter, enemy, 'strike', 1.5);
    const feint = playerDamage(fighter, enemy, 'feint', 1.5);
    const feintPreference = (personalityValue(fighter, 'patience') - 50) * 0.02
      + (adaptability - 50) * 0.01;
    if ((combatClass.feintBonus || 0) > 0 || feint >= strike + 1 - feintPreference) return 'feint';
    if (health <= 0.2) return 'guard';
    return 'strike';
  }

  function hasManualControl(lanistaSkills = {}) {
    return Math.max(0, Math.floor(Number(lanistaSkills.mindControl) || 0)) > 0;
  }

  function crowdFavor(fighter) {
    if (!fighter) return 0;
    return Math.min(0.2, Math.max(0, statValue(fighter, 'charisma') - 3) * 0.02);
  }

  function boutReward(modeId, wins, regionId = 'rome', lanistaSkills = {}, fighter = null, politics = {}) {
    return Math.round((8 + wins * 5) * getMode(modeId).rewardMultiplier * getRegion(regionId).reward
      * (1 + (lanistaSkills.patronage || 0) * 0.05) * (1 + crowdFavor(fighter)) * Math.max(0.5, 1 + (politics.arenaReward || 0)));
  }

  function boutRenown(modeId, wins, regionId = 'rome', lanistaSkills = {}, fighter = null, politics = {}) {
    return Math.round((10 + wins * 3) * getMode(modeId).renownMultiplier * getRegion(regionId).reward
      * (1 + (lanistaSkills.oratory || 0) * 0.05) * (1 + crowdFavor(fighter))
      * Math.max(0.5, 1 + (politics.arenaReward || 0) + (politics.renownReward || 0)));
  }

  // Rare, intentionally anachronistic recruits are a fantasy sandbox feature, not a claim of Roman-era accuracy.
  function rollWandererEncounter(day, roll) {
    const chance = 0.035;
    const value = Number(roll);
    if (!Number.isFinite(value) || value < 0 || value >= chance) return null;
    const candidates = [
      {
        id: 'wandering-swordmaster', name: 'Kaito', epithet: 'The Far-Eastern Swordmaster',
        classId: 'samurai', origin: 'Japan, reached through an impossible voyage beyond the maps known to Roman merchants',
        archetype: 'Enslaved foreign captive and wandering sword-school master', trait: 'Disciplined',
        cost: 110, description: 'A captive from an impossible tale, carrying an unfamiliar single-edged sword and a discipline unlike any Roman school.'
      },
      {
        id: 'northern-axe-captive', name: 'Eirik', epithet: 'The Northern Axe',
        classId: 'norse_raider', origin: 'The far northern seas of Scandinavia, reached through an impossible voyage',
        archetype: 'Enslaved foreign captive and northern raider', trait: 'Fierce',
        cost: 105, description: 'A broad-shouldered axe fighter captured after a shipwreck, whose brutal style unsettles even veteran gladiators.'
      }
    ];
    const index = Math.abs(Math.floor(Number(day) || 1)) % candidates.length;
    return { ...candidates[index], discoveredDay: Math.max(1, Math.floor(Number(day) || 1)) };
  }


  const PERSONALITY_FIELDS = Object.freeze([
    'courage', 'ambition', 'pride', 'discipline', 'aggression',
    'patience', 'sociability', 'selfControl', 'adaptability'
  ]);
  const MOTIVATIONS = Object.freeze([
    { id: 'freedom', label: 'Freedom' }, { id: 'glory', label: 'Glory' },
    { id: 'wealth', label: 'Wealth' }, { id: 'survival', label: 'Survival' },
    { id: 'revenge', label: 'Revenge' }, { id: 'protection', label: 'Protect someone' },
    { id: 'recognition', label: 'Recognition' }, { id: 'rivalry', label: 'Defeat a rival' },
    { id: 'authority', label: 'Authority' }, { id: 'legacy', label: 'Leave a legacy' }
  ]);
  function identitySeed(value) {
    const source = String(value ?? 'unknown'); let hash = 2166136261;
    for (let index = 0; index < source.length; index += 1) { hash ^= source.charCodeAt(index); hash = Math.imul(hash, 16777619); }
    return hash >>> 0;
  }
  function identityRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6D2B79F5; let next = value;
      next = Math.imul(next ^ (next >>> 15), next | 1);
      next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
      return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
    };
  }
  function createGladiatorProfile(fighter, recruitmentDay = 1) {
    const source = fighter && typeof fighter === 'object' ? fighter : {};
    const id = String(source.id || ('glad-' + identitySeed((source.name || 'unknown') + ':' + (source.classId || 'unknown'))));
    const classId = CLASSES[source.classId] ? source.classId : 'murmillo';
    const birthright = BIRTHRIGHTS[source.birthright] ? source.birthright : null;
    const random = identityRandom(identitySeed(id + '|' + (source.name || '') + '|' + classId + '|' + (source.archetype || '')));
    const archetype = String(source.archetype || 'Unknown background');
    const legacyTrait = String(source.trait || '').toLowerCase();
    const origin = typeof source.exoticOrigin === 'string' ? source.exoticOrigin.split(',')[0]
      : /gaul/i.test(archetype) ? 'Gaul' : /daci/i.test(archetype) ? 'Dacia'
        : /eastern|sura|syrian/i.test(archetype) ? 'The eastern provinces'
          : /auxiliary|legion/i.test(archetype) ? 'A Roman frontier province'
            : /arena-born/i.test(archetype) ? 'Italia' : 'Italia (record uncertain)';
    const socialStatus = /captive|enslaved|slave/i.test(archetype) ? 'Enslaved captive'
      : /freed|freedman/i.test(archetype) ? 'Freed person'
        : /legion|auxiliary|veteran/i.test(archetype) ? 'Former soldier' : 'Unrecorded';
    const experience = /arena|champion|duelist|fighter|veteran|venator/i.test(archetype)
      ? 'Prior fighting experience' : 'No recorded arena experience';
    const age = 18 + Math.floor(random() * 18);
    const stat = (key) => Math.max(0, Math.min(30, Number(source[key]) || CLASSES[classId].stats[key] || 4));
    const combined = legacyTrait + ' ' + archetype;
    const bias = {
      courage: /fearless|unflinching|unbroken/i.test(legacyTrait) ? 16 : 0,
      ambition: /showman|relentless/i.test(legacyTrait) ? 13 : 0,
      pride: /showman|champion/i.test(combined) ? 12 : 0,
      discipline: /disciplined|steadfast/i.test(legacyTrait) ? 16 : 0,
      aggression: /fierce|relentless/i.test(legacyTrait) ? 16 : 0,
      patience: /patient|steadfast/i.test(legacyTrait) ? 16 : 0,
      sociability: /showman|arena-born/i.test(combined) ? 12 : 0,
      selfControl: /disciplined|patient|steadfast/i.test(legacyTrait) ? 13 : 0,
      adaptability: /cunning|quick-footed|fleet-footed/i.test(legacyTrait) ? 15 : 0
    };
    const personality = {
      courage: Math.round(43 + stat('vitality') * 2 + random() * 16 - 8 + bias.courage),
      ambition: Math.round(42 + stat('charisma') * 2 + random() * 18 - 9 + bias.ambition),
      pride: Math.round(40 + stat('charisma') * 2 + random() * 20 - 10 + bias.pride),
      discipline: Math.round(38 + stat('discipline') * 3 + random() * 16 - 8 + bias.discipline),
      aggression: Math.round(40 + stat('strength') * 2 + random() * 18 - 9 + bias.aggression),
      patience: Math.round(45 + stat('intelligence') * 2 + random() * 16 - 8 + bias.patience),
      sociability: Math.round(40 + stat('charisma') * 2 + random() * 18 - 9 + bias.sociability),
      selfControl: Math.round(42 + stat('discipline') * 2 + random() * 18 - 9 + bias.selfControl),
      adaptability: Math.round(40 + stat('intelligence') * 2 + stat('agility') + random() * 16 - 8 + bias.adaptability)
    };
    for (const key of PERSONALITY_FIELDS) personality[key] = Math.max(0, Math.min(100, personality[key]));
    const motivationPools = {
      murmillo: ['protection', 'legacy', 'survival', 'freedom', 'authority'],
      secutor: ['glory', 'wealth', 'recognition', 'rivalry', 'legacy'],
      retiarius: ['freedom', 'recognition', 'wealth', 'survival', 'revenge'],
      thraex: ['rivalry', 'glory', 'recognition', 'wealth', 'freedom'],
      dimachaerus: ['revenge', 'glory', 'survival', 'wealth', 'rivalry'],
      hoplomachus: ['recognition', 'legacy', 'wealth', 'authority', 'glory'],
      provocator: ['authority', 'glory', 'rivalry', 'recognition', 'legacy'],
      bestiarius: ['survival', 'legacy', 'freedom', 'wealth', 'protection'],
      laquearius: ['freedom', 'wealth', 'recognition', 'survival', 'revenge'],
      scissor: ['glory', 'revenge', 'rivalry', 'wealth', 'survival'],
      samurai: ['legacy', 'recognition', 'revenge', 'freedom', 'glory'],
      norse_raider: ['revenge', 'wealth', 'glory', 'survival', 'freedom']
    };
    const availableGoals = (motivationPools[classId] || ['survival', 'freedom']).slice();
    const primary = availableGoals.splice(Math.floor(random() * availableGoals.length), 1)[0];
    const secondary = availableGoals.splice(Math.floor(random() * availableGoals.length), 1)[0];
    const day = Math.max(1, Math.floor(Number(recruitmentDay) || 1));
    const generatedMotivations = [primary, secondary].map((goal, index) => ({
      id: goal, intensity: Math.round(58 + random() * 28), progress: 0,
      status: 'active', sinceDay: day, priority: index + 1
    }));
    const existing = source.identity && typeof source.identity === 'object' ? source.identity : {};
    const identity = {
      id, age: Math.max(16, Math.min(60, Math.floor(Number(existing.age) || age))),
      origin: typeof existing.origin === 'string' && existing.origin ? existing.origin.slice(0,100) : origin,
      socialStatus: typeof existing.socialStatus === 'string' && existing.socialStatus ? existing.socialStatus.slice(0,60) : socialStatus,
      experience: typeof existing.experience === 'string' && existing.experience ? existing.experience.slice(0,100) : experience,
      recruitmentDay: Math.max(1, Math.floor(Number(existing.recruitmentDay) || Number(source.recruitmentDay) || day))
    };
    const savedMotivations = Array.isArray(source.motivations) ? source.motivations.slice(0,2).map((entry,index) => {
      if (!entry || typeof entry !== 'object' || !MOTIVATIONS.some((item) => item.id === entry.id)) return null;
      return {
        id: entry.id, intensity: Math.max(0,Math.min(100,Math.floor(Number(entry.intensity) || 60))),
        progress: Math.max(0,Math.min(100,Math.floor(Number(entry.progress) || 0))),
        status: ['active','fulfilled','abandoned'].includes(entry.status) ? entry.status : 'active',
        sinceDay: Math.max(1,Math.floor(Number(entry.sinceDay) || day)), priority: index + 1
      };
    }).filter(Boolean) : [];
    const savedPersonality = source.personality && typeof source.personality === 'object' ? source.personality : null;
    const normalizedPersonality = savedPersonality ? Object.fromEntries(PERSONALITY_FIELDS.map((key) => {
      const value = Number(savedPersonality[key]);
      return [key, Math.max(0,Math.min(100,Math.floor(Number.isFinite(value) ? value : personality[key])))];
    })) : personality;
    const biography = typeof source.biography === 'string' && source.biography.trim()
      ? source.biography.slice(0,240)
      : (source.name || 'This fighter') + ' came to the ludus from ' + identity.origin.toLowerCase() + ' as ' + identity.socialStatus.toLowerCase() + '. ' + identity.experience + '.';
    const savedDevelopment = source.development && typeof source.development === 'object' ? source.development : {};
    const development = Object.fromEntries(['trainingDays', 'arenaVictories', 'arenaDefeats'].map((key) => {
      const value = Number(savedDevelopment[key]);
      return [key, Math.max(0, Math.min(1000000, Math.floor(Number.isFinite(value) ? value : 0)))];
    }));
    return { identity, personality: normalizedPersonality, motivations: savedMotivations.length ? savedMotivations : generatedMotivations, biography, development, birthright };
  }

  function applyGladiatorEvent(fighter, eventId, amount = 1) {
    if (!fighter || typeof fighter !== 'object') return { motivationChanges: [], traitChanges: [] };
    const parsedAmount = Number(amount);
    const count = Math.max(0, Math.min(10, Math.floor(Number.isFinite(parsedAmount) ? parsedAmount : 1)));
    if (!count) return { motivationChanges: [], traitChanges: [] };
    const progressByEvent = {
      training_day: { legacy: 1, authority: 1 },
      arena_victory: { glory: 8, recognition: 7, rivalry: 6, legacy: 5, wealth: 2 },
      arena_defeat: { survival: 8, revenge: 6, freedom: 2 },
      arena_death: { revenge: 10, legacy: 8, freedom: 6 },
      freedom_granted: { freedom: 30, legacy: 8, recognition: 4 },
      reunite_family: { protection: 12, legacy: 6 },
      fair_bonus: { wealth: 12, recognition: 6 },
      medicus_care: { protection: 15, survival: 8 },
      share_purse: { wealth: 15, recognition: 8 },
      confiscate_savings: { revenge: 12, freedom: 4, survival: 3 },
      torture: { revenge: 15, survival: 8, freedom: 6 },
      execution: { revenge: 20, survival: 15, freedom: 8 }
    };
    const weights = progressByEvent[eventId] || {};
    const motivationChanges = [];
    if (Array.isArray(fighter.motivations)) {
      for (const motivation of fighter.motivations) {
        if (!motivation || motivation.status !== 'active') continue;
        const gain = (weights[motivation.id] || 0) * count;
        if (!gain) continue;
        const previous = Math.max(0, Math.min(100, Number(motivation.progress) || 0));
        motivation.progress = Math.min(100, previous + gain);
        if (motivation.progress >= 100) motivation.status = 'fulfilled';
        motivationChanges.push({ id: motivation.id, gained: motivation.progress - previous, progress: motivation.progress, status: motivation.status });
      }
    }
    if (!fighter.personality || typeof fighter.personality !== 'object') {
      fighter.personality = Object.fromEntries(PERSONALITY_FIELDS.map((key) => [key, 50]));
    } else {
      for (const key of PERSONALITY_FIELDS) {
        const value = Number(fighter.personality[key]);
        fighter.personality[key] = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 50));
      }
    }
    if (!fighter.development || typeof fighter.development !== 'object') {
      fighter.development = { trainingDays: 0, arenaVictories: 0, arenaDefeats: 0 };
    }
    const development = fighter.development;
    const previousCount = (key) => Math.max(0, Math.min(1000000, Math.floor(Number(development[key]) || 0)));
    const addTrait = (key, delta) => {
      const previous = Math.max(0, Math.min(100, Number.isFinite(Number(fighter.personality[key])) ? Number(fighter.personality[key]) : 50));
      fighter.personality[key] = Math.max(0, Math.min(100, previous + delta));
      if (fighter.personality[key] !== previous) traitChanges.push({ id: key, from: previous, to: fighter.personality[key] });
    };
    const traitChanges = [];
    if (eventId === 'training_day') {
      const before = previousCount('trainingDays');
      const after = Math.min(1000000, before + count);
      development.trainingDays = after;
      const milestones = Math.floor(after / 14) - Math.floor(before / 14);
      if (milestones) addTrait('discipline', milestones);
    } else if (eventId === 'arena_victory') {
      const before = previousCount('arenaVictories');
      const after = Math.min(1000000, before + count);
      development.arenaVictories = after;
      const milestones = Math.floor(after / 3) - Math.floor(before / 3);
      if (milestones) { addTrait('pride', milestones); addTrait('ambition', milestones); }
    } else if (eventId === 'arena_defeat') {
      const before = previousCount('arenaDefeats');
      const after = Math.min(1000000, before + count);
      development.arenaDefeats = after;
      const milestones = Math.floor(after / 3) - Math.floor(before / 3);
      if (milestones) { addTrait('courage', -milestones); addTrait('patience', milestones); }
    }
    return { motivationChanges, traitChanges };
  }


  // Arena formats support unequal sides; custom cards are bounded to eight per side.
  const COMBAT_FORMATS = (() => {
    const formats = {
      duel: { id: 'duel', name: 'Single combat', playerCount: 1, enemyCount: 1, category: 'standard', description: 'A classic champion against champion bout.', requiredRenown: 0, rewardMultiplier: 1 },
      pairs: { id: 'pairs', name: 'Paired combat', playerCount: 2, enemyCount: 2, category: 'team', description: 'Two gladiators must cover one another and survive as a pair.', requiredRenown: 20, rewardMultiplier: 1.35 },
      triple_melee: { id: 'triple_melee', name: 'Three against three', playerCount: 3, enemyCount: 3, category: 'team', description: 'A compact melee where target choice and team cohesion matter.', requiredRenown: 45, rewardMultiplier: 1.7 },
      grand_melee: { id: 'grand_melee', name: 'Five against five', playerCount: 5, enemyCount: 5, category: 'team', description: 'A full team engagement that tests the depth of a ludus roster.', requiredRenown: 90, rewardMultiplier: 2.4 },
      arena_champion: { id: 'arena_champion', name: 'Champion hunt', playerCount: 3, enemyCount: 1, category: 'boss', boss: true, description: 'Three of your fighters face one renowned arena champion.', requiredRenown: 120, rewardMultiplier: 2.8 },
      chained_pairs: { id: 'chained_pairs', name: 'The Chain Gang', playerCount: 2, enemyCount: 2, category: 'special', variant: 'chained', description: 'Both teams are shackled in pairs. Every blow can drag a linked fighter into danger.', requiredRenown: 65, rewardMultiplier: 2.1 },
      chariot_pairs: { id: 'chariot_pairs', name: 'Chariot Clash', playerCount: 2, enemyCount: 2, category: 'special', variant: 'chariots', description: 'Two chariots meet at speed. The driver manages reins, momentum, horse stamina, handling and collision risk.', requiredRenown: 100, rewardMultiplier: 2.6 },
      free_for_all: { id: 'free_for_all', name: 'The Grand Crucible', playerCount: 3, enemyCount: 9, category: 'special', description: 'Three champions face all four rival houses and a central Titan. Every faction fights every other faction until one ludus remains.', requiredRenown: 600, rewardMultiplier: 8 }
    };
    for (let players = 1; players <= 5; players += 1) {
      for (let opponents = 1; opponents <= 5; opponents += 1) {
        if (players === 1 && opponents === 1) continue;
        const id = 'teams_' + players + 'v' + opponents;
        const total = players + opponents;
        formats[id] = {
          id, name: players + ' vs ' + opponents,
          playerCount: players, enemyCount: opponents, category: 'uneven',
          description: players === opponents + 1
            ? 'Your outnumbered champions must turn coordination into an advantage.'
            : opponents === players + 1
              ? 'Fight while outnumbered; protect the vulnerable and break the enemy line.'
              : 'An uneven arena card where numbers change the risk and reward.',
          requiredRenown: Math.max(0, (total - 2) * 12 + Math.abs(players - opponents) * 8),
          rewardMultiplier: Math.round((1 + total * 0.12 + Math.abs(players - opponents) * 0.16) * 100) / 100
        };
      }
    }
    return Object.freeze(Object.fromEntries(Object.entries(formats).map(([id, format]) => [id, Object.freeze(format)])));
  })();



  const RIVAL_HOUSE_BLUEPRINTS = Object.freeze([
    { id: 'ashen_gate', name: 'The Ashen Gate', owner: 'Sabina Vibia', epithet: 'The patron of Campania', homeRegion: 'pompeii', style: 'Disciplined shield fighters', temperament: 'Measured and pragmatic', ambition: 'Win the Campanian circuit without bankrupting the house', motto: 'The patient blade outlasts the flame', denarii: 185, renown: 92, morale: 72, respect: 18, rivalry: 12, staff: 2,
      roster: [['Vibius Cato','provocator',4,6,5,5],['Rufia Nassa','thraex',3,5,7,4],['Dento of Nola','murmillo',4,7,4,6],['Tertia Vale','pugilist',3,6,5,7],['Afer the Quiet','secutor',4,6,6,5]] },
    { id: 'iron_ring', name: 'The Iron Ring', owner: 'Bato of Capua', epithet: 'The old arena’s hard hand', homeRegion: 'capua', style: 'Heavy infantry and close combat', temperament: 'Proud and confrontational', ambition: 'Restore the old supremacy of Capua', motto: 'No retreat from the sand', denarii: 260, renown: 148, morale: 66, respect: 10, rivalry: 25, staff: 3,
      roster: [['Brennus Var','murmillo',5,7,5,6],['Maro Scaeva','secutor',4,7,5,5],['Galla Ferox','scissor',4,8,4,6],['Naso the Wall','provocator',5,6,7,4],['Sexta Bruta','pugilist',3,7,4,8]] },
    { id: 'bronze_gull', name: 'The Bronze Gull', owner: 'Aulus Varenus', epithet: 'The harbour’s clever patron', homeRegion: 'ravenna', style: 'Mobile fighters and ranged specialists', temperament: 'Cautious and opportunistic', ambition: 'Control the coastal games and shipping contracts', motto: 'The tide chooses its moment', denarii: 315, renown: 235, morale: 78, respect: 22, rivalry: 8, staff: 4,
      roster: [['Neria Tideborn','retiarius',5,6,8,7],['Lentulus Reed','hoplomachus',4,6,6,5],['Crispa of Ravenna','sagittarius',4,7,6,8],['Musa Net-Hand','laquearius',3,5,8,7],['Varro Blue-Sash','secutor',4,7,5,6]] },
    { id: 'royal_lion', name: 'The Royal Lion', owner: 'Leontios of Alexandria', epithet: 'The eastern court favourite', homeRegion: 'alexandria', style: 'Exotic schools and costly spectacles', temperament: 'Cultured and ambitious', ambition: 'Become the most celebrated house east of Rome', motto: 'Glory is a language every city understands', denarii: 520, renown: 430, morale: 81, respect: 30, rivalry: 5, staff: 5,
      roster: [['Diodoros Flame-Hand','bestiarius',6,8,7,7],['Myrrine of Rhodes','dimachaerus',6,7,9,8],['Pankrates','pugilist',5,9,6,8],['Nikanor Spear-Song','hoplomachus',5,7,8,6],['Cassia Lykos','retiarius',5,6,9,9]] }
  ]);
  const RIVAL_RECRUITS = Object.freeze([
    { name: 'Aulus Celer', classId: 'murmillo' }, { name: 'Sura Quickstep', classId: 'dimachaerus' },
    { name: 'Titus Naso', classId: 'secutor' }, { name: 'Livia of Nola', classId: 'retiarius' },
    { name: 'Dama the Bold', classId: 'pugilist' }, { name: 'Gnaeus Longspear', classId: 'hoplomachus' }
  ]);

  function rivalWeekSeed(weekKey, houseId) {
    const value = weekKey + ':' + houseId;
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) { hash ^= value.charCodeAt(index); hash = Math.imul(hash, 16777619); }
    return hash >>> 0;
  }

  function createRivalHouses(options = {}) {
    const week = Math.max(1, Math.floor(Number(options.week) || 1));
    const year = Math.max(1, Math.floor(Number(options.year) || 1));
    const renown = Math.max(0, Math.floor(Number(options.playerRenown ?? options.renown) || 0));
    return {
      schemaVersion: 1,
      lastSimulatedWeekKey: year + '-' + week,
      houses: RIVAL_HOUSE_BLUEPRINTS.map((blueprint) => {
        const region = REGIONS[blueprint.homeRegion];
        return {
          id: blueprint.id, name: blueprint.name, owner: blueprint.owner, epithet: blueprint.epithet,
          homeRegion: blueprint.homeRegion, style: blueprint.style, temperament: blueprint.temperament,
          ambition: blueprint.ambition, motto: blueprint.motto, requiredRenown: region ? region.requiredRenown : 0,
          unlocked: Boolean(region && renown >= region.requiredRenown),
          denarii: blueprint.denarii, renown: blueprint.renown, morale: blueprint.morale,
          relationship: -4, respect: blueprint.respect, rivalry: blueprint.rivalry, staff: blueprint.staff,
          wins: 0, losses: 0, lastAction: 'The house prepares its gladiators for the coming season.',
          roster: blueprint.roster.map((fighter, index) => ({
            id: blueprint.id + '-fighter-' + (index + 1), name: fighter[0], classId: fighter[1],
            level: fighter[2], strength: fighter[3], technique: fighter[4], defense: fighter[5],
            maxHp: 38 + fighter[2] * 4 + fighter[3], hp: 38 + fighter[2] * 4 + fighter[3],
            xp: 0, injuredWeeks: 0, wins: 0, losses: 0
          })),
          history: ['The house is known for: ' + blueprint.style.toLowerCase() + '.']
        };
      }),
      history: []
    };
  }

  function normalizeRivalHouses(saved, options = {}) {
    const defaults = createRivalHouses(options);
    if (!saved || typeof saved !== 'object' || !Array.isArray(saved.houses)) return defaults;
    const savedById = new Map(saved.houses.filter((house) => house && typeof house.id === 'string').map((house) => [house.id, house]));
    const houses = defaults.houses.map((base) => {
      const source = savedById.get(base.id);
      if (!source) return base;
      const sourceRoster = new Map((Array.isArray(source.roster) ? source.roster : []).filter((fighter) => fighter && typeof fighter.id === 'string').map((fighter) => [fighter.id, fighter]));
      const roster = base.roster.map((fighter) => {
        const old = sourceRoster.get(fighter.id);
        if (!old) return fighter;
        const level = Math.max(1, Math.min(30, Math.floor(Number(old.level) || fighter.level)));
        const maxHp = Math.max(1, Math.min(250, Math.floor(Number(old.maxHp) || fighter.maxHp)));
        return {
          ...fighter, level, maxHp,
          strength: Math.max(1, Math.min(30, Math.floor(Number(old.strength) || fighter.strength))),
          technique: Math.max(1, Math.min(30, Math.floor(Number(old.technique) || fighter.technique))),
          defense: Math.max(0, Math.min(30, Math.floor(Number(old.defense) || fighter.defense))),
          hp: Math.max(0, Math.min(maxHp, Math.floor(Number(old.hp ?? maxHp)))),
          xp: Math.max(0, Math.min(99, Math.floor(Number(old.xp) || 0))),
          injuredWeeks: Math.max(0, Math.min(8, Math.floor(Number(old.injuredWeeks) || 0))),
          wins: Math.max(0, Math.floor(Number(old.wins) || 0)),
          losses: Math.max(0, Math.floor(Number(old.losses) || 0))
        };
      });
      const recruits = (Array.isArray(source.roster) ? source.roster : []).filter((fighter) => fighter && typeof fighter.id === 'string' && fighter.id.startsWith(base.id + '-recruit-')).slice(0, 2).map((fighter) => ({
        id: fighter.id, name: String(fighter.name || 'Unknown gladiator').slice(0, 60),
        classId: CLASSES[fighter.classId] ? fighter.classId : 'murmillo',
        level: Math.max(1, Math.min(30, Math.floor(Number(fighter.level) || 1))),
        strength: Math.max(1, Math.min(30, Math.floor(Number(fighter.strength) || 3))),
        technique: Math.max(1, Math.min(30, Math.floor(Number(fighter.technique) || 3))),
        defense: Math.max(0, Math.min(30, Math.floor(Number(fighter.defense) || 3))),
        maxHp: Math.max(1, Math.min(250, Math.floor(Number(fighter.maxHp) || 42))),
        hp: Math.max(0, Math.min(250, Math.floor(Number(fighter.hp ?? fighter.maxHp) || 0))),
        xp: Math.max(0, Math.min(99, Math.floor(Number(fighter.xp) || 0))),
        injuredWeeks: Math.max(0, Math.min(8, Math.floor(Number(fighter.injuredWeeks) || 0))),
        wins: Math.max(0, Math.floor(Number(fighter.wins) || 0)),
        losses: Math.max(0, Math.floor(Number(fighter.losses) || 0))
      }));
      const homeRegion = REGIONS[base.homeRegion];
      return {
        ...base,
        denarii: Math.max(0, Math.min(1000000, Math.floor(Number(source.denarii) || 0))),
        renown: Math.max(0, Math.min(1000000, Math.floor(Number(source.renown) || base.renown))),
        morale: Math.max(0, Math.min(100, Math.floor(Number(source.morale) || 0))),
        relationship: Math.max(-100, Math.min(100, Math.floor(Number.isFinite(Number(source.relationship)) ? Number(source.relationship) : Number(base.relationship) || -4))),
        respect: Math.max(-100, Math.min(100, Math.floor(Number(source.respect) || 0))),
        rivalry: Math.max(0, Math.min(100, Math.floor(Number(source.rivalry) || 0))),
        staff: Math.max(0, Math.min(12, Math.floor(Number(source.staff) || 0))),
        wins: Math.max(0, Math.floor(Number(source.wins) || 0)),
        losses: Math.max(0, Math.floor(Number(source.losses) || 0)),
        unlocked: Boolean(homeRegion && Number(options.playerRenown ?? options.renown ?? 0) >= homeRegion.requiredRenown),
        roster: [...roster, ...recruits],
        lastAction: String(source.lastAction || base.lastAction).slice(0, 180),
        history: Array.isArray(source.history) ? source.history.filter((entry) => typeof entry === 'string').slice(0, 8).map((entry) => entry.slice(0, 180)) : base.history
      };
    });
    const history = Array.isArray(saved.history) ? saved.history.filter((entry) => entry && typeof entry.weekKey === 'string' && typeof entry.houseId === 'string' && typeof entry.text === 'string').slice(0, 24).map((entry) => ({
      weekKey: entry.weekKey.slice(0, 24), houseId: entry.houseId.slice(0, 40), text: entry.text.slice(0, 180)
    })) : [];
    const lastSimulatedWeekKey = /^\d{1,4}-\d{1,2}$/.test(saved.lastSimulatedWeekKey || '') ? saved.lastSimulatedWeekKey : defaults.lastSimulatedWeekKey;
    return { schemaVersion: 1, lastSimulatedWeekKey, houses, history };
  }

  function advanceRivalHouses(saved, options = {}) {
    const week = Math.max(1, Math.floor(Number(options.week) || 1));
    const year = Math.max(1, Math.floor(Number(options.year) || 1));
    const playerRenown = Math.max(0, Math.floor(Number(options.playerRenown) || 0));
    const weekKey = year + '-' + week;
    const next = normalizeRivalHouses(saved, { week, year, playerRenown });
    if (next.lastSimulatedWeekKey === weekKey) return { state: next, advanced: false, events: [] };
    const events = [];
    for (const house of next.houses) {
      const seed = rivalWeekSeed(weekKey, house.id);
      const action = seed % 6;
      const income = 9 + house.roster.length * 2 + Math.floor(house.renown / 120);
      const upkeep = 6 + house.roster.length * 2 + house.staff;
      house.denarii = Math.max(0, house.denarii + income - upkeep);
      for (const fighter of house.roster) {
        if (fighter.injuredWeeks > 0) {
          fighter.injuredWeeks -= 1;
          fighter.hp = Math.min(fighter.maxHp, fighter.hp + Math.max(1, Math.ceil(fighter.maxHp * 0.18)));
        } else if ((seed + fighter.id.length) % 3 === 0) {
          fighter.xp += 8;
          if (fighter.xp >= 100 && fighter.level < 30) {
            fighter.xp -= 100; fighter.level += 1; fighter.maxHp += 3;
            fighter.hp = Math.min(fighter.maxHp, fighter.hp + 3);
          }
        }
      }
      let text;
      if (action === 0) {
        const fighter = house.roster[seed % house.roster.length];
        house.wins += 1; house.renown += 3; house.denarii += 14; house.morale = Math.min(100, house.morale + 3);
        if (fighter) fighter.wins += 1;
        text = house.name + ' won a public bout and drew fresh patrons to its gates.';
      } else if (action === 1) {
        house.renown += 1; house.morale = Math.min(100, house.morale + 2);
        text = house.name + ' held an intensive training week and sharpened its fighting line.';
      } else if (action === 2) {
        house.denarii += 12; house.renown += 2;
        text = house.name + ' secured a sponsor and strengthened its standing with local patrons.';
      } else if (action === 3) {
        const fighter = house.roster[seed % house.roster.length];
        house.losses += 1; house.morale = Math.max(0, house.morale - 4);
        if (fighter) { fighter.losses += 1; fighter.injuredWeeks = Math.max(fighter.injuredWeeks, 1); fighter.hp = Math.max(1, Math.floor(fighter.maxHp * 0.55)); }
        text = house.name + ' suffered a costly arena setback and must nurse an injured gladiator.';
      } else if (action === 4) {
        house.denarii = Math.max(0, house.denarii - 16); house.morale = Math.max(0, house.morale - 2);
        text = house.name + ' faced a difficult supply bill and postponed a planned improvement.';
      } else {
        const candidate = RIVAL_RECRUITS[seed % RIVAL_RECRUITS.length];
        if (house.roster.length < 7 && house.denarii >= 24) {
          house.denarii -= 24;
          const id = house.id + '-recruit-' + weekKey.replace('-', '_');
          if (!house.roster.some((fighter) => fighter.id === id)) house.roster.push({
            id, name: candidate.name, classId: candidate.classId, level: 1,
            strength: 4 + (seed % 3), technique: 4 + ((seed >>> 3) % 3), defense: 3 + ((seed >>> 6) % 3),
            maxHp: 44, hp: 44, xp: 0, injuredWeeks: 0, wins: 0, losses: 0
          });
        }
        text = house.name + ' signed a new prospect to deepen its roster.';
      }
      house.unlocked = playerRenown >= house.requiredRenown;
      house.lastAction = text; house.history.unshift(text); house.history = house.history.slice(0, 8);
      events.push({ weekKey, houseId: house.id, text });
    }
    next.lastSimulatedWeekKey = weekKey;
    next.history = [...events, ...next.history].slice(0, 24);
    return { state: next, advanced: true, events };
  }
  function createWeeklyArenaOpportunities(options = {}) {
    const week = Math.max(1, Math.floor(Number(options.week) || 1));
    const year = Math.max(1, Math.floor(Number(options.year) || 1));
    const renown = Math.max(0, Math.floor(Number(options.renown) || 0));
    const rosterCount = Math.max(0, Math.min(8, Math.floor(Number(options.rosterCount) || 0)));
    const stableLevel = Math.max(0, Math.min(5, Math.floor(Number(options.stableLevel) || 0)));
    const weekKey = year + '-' + week;
    const unlockedRegions = Object.values(REGIONS).filter((region) => renown >= (region.requiredRenown || 0));
    const regionAt = (offset) => (unlockedRegions[(week + year + offset) % Math.max(1, unlockedRegions.length)] || REGIONS.rome).id;
    const publicMode = renown >= 160 ? 'beasts' : renown >= 100 ? 'circuit' : 'trial';
    const featuredMode = renown >= 160 ? 'beasts' : renown >= 100 ? 'circuit' : 'exhibition';
    const eligibleRivals = (Array.isArray(options.rivalHouses) ? options.rivalHouses : []).filter((house) => house && typeof house.id === 'string' && REGIONS[house.homeRegion] && renown >= REGIONS[house.homeRegion].requiredRenown).sort((a, b) => a.id.localeCompare(b.id));
    const rival = eligibleRivals.length ? eligibleRivals[(week + year) % eligibleRivals.length] : null;
    const rivalRelationship = rival && Number.isFinite(Number(rival.relationship)) ? Number(rival.relationship) : -4;
    const rivalFeud = Boolean(rival && (rivalRelationship <= -25 || Number(rival.rivalry) >= 45));
    const rivalFriendly = Boolean(rival && !rivalFeud && rivalRelationship >= 35);
    let publicFormat = 'duel';
    if (renown >= 90 && rosterCount >= 5) publicFormat = 'grand_melee';
    else if (renown >= 45 && rosterCount >= 3) publicFormat = 'triple_melee';
    else if (renown >= 20 && rosterCount >= 2) publicFormat = 'pairs';
    let featuredFormat = publicFormat;
    if (renown >= 120 && rosterCount >= 3) featuredFormat = 'arena_champion';
    else if (renown >= 65 && rosterCount >= 2) featuredFormat = 'chained_pairs';
    const event = (suffix, kind, title, host, description, formatId, modeId, regionId, fee, reward, renownReward) => {
      const format = COMBAT_FORMATS[formatId] || COMBAT_FORMATS.duel;
      const mode = MODES[modeId] || MODES.trial;
      const region = REGIONS[regionId] || REGIONS.rome;
      return {
        id: 'arena-' + weekKey + '-' + suffix,
        weekKey,
        kind,
        title,
        host,
        description,
        formatId: format.id,
        modeId: mode.id,
        regionId: region.id,
        playerCount: format.playerCount,
        enemyCount: format.enemyCount,
        bouts: mode.enemies.length,
        entryFee: Math.max(1, fee - stableLevel),
        rewardMultiplier: reward,
        renownMultiplier: renownReward,
        requiredRenown: Math.max(format.requiredRenown || 0, mode.requiredRenown || 0, region.requiredRenown || 0),
        status: 'open'
      };
    };
    return [
      event('pits', 'pits', 'Pits After Dusk', 'The backstreet promoters', 'A quick, hard-fought contest with little prestige but a purse worth earning. The pit offers no time to recover between rounds.', 'duel', 'pit', 'rome', 2, 0.78, 0.55),
      event('public', 'public', 'Public Arena Card', 'The city games office', 'A formal engagement with a larger crowd, better pay and a chance to raise the standing of your ludus.', publicFormat, publicMode, regionAt(0), 5, 1.08, 1),
      (() => {
        const title = !rival ? 'Featured Games Invitation' : rivalFeud ? rival.name + ' Feud Challenge' : rivalFriendly ? rival.name + ' Joint Exhibition' : rival.name + ' Challenge';
        const host = rival ? rival.owner : 'A civic patron and local sponsors';
        const description = !rival
          ? 'A high-profile invitation. Greater rewards come with tougher opponents, higher fees and more severe consequences.'
          : rivalFeud
            ? rival.owner + ' refuses to let the insult stand. Their house demands a public contest with a larger purse and greater risk.'
            : rivalFriendly
              ? rival.owner + ' proposes a joint exhibition. Both houses will share the crowd and show their fighting schools in a spirit of mutual respect.'
              : rival.owner + ' of ' + rival.name + ' has entered their house in the public programme. Their own gladiators will defend the house colours.';
        const fee = rivalFeud ? 10 : rivalFriendly ? 6 : 8;
        const purse = rivalFeud ? 1.65 : rivalFriendly ? 1.1 : 1.38;
        const prestige = rivalFeud ? 1.5 : rivalFriendly ? 1.05 : 1.25;
        const offer = event('featured', 'featured', title, host, description, featuredFormat, featuredMode, rival ? rival.homeRegion : regionAt(1), fee, purse, prestige);
        if (rival) { offer.rivalHouseId = rival.id; offer.rivalMood = rivalFeud ? 'feud' : rivalFriendly ? 'friendly' : 'rival'; }
        return offer;
      })()
    ];
  }

  function createCustomCombatFormat(playerCount, enemyCount, options = {}) {
    const rawPlayers = Number(playerCount);
    const rawOpponents = Number(enemyCount);
    const players = Math.floor(rawPlayers);
    const opponents = Math.floor(rawOpponents);
    if (!Number.isInteger(rawPlayers) || !Number.isInteger(rawOpponents) || players < 1 || opponents < 1 || players > 8 || opponents > 8) return null;
    const config = options && typeof options === 'object' ? options : {};
    const boss = Boolean(config.boss) && opponents === 1;
    const id = 'custom_' + players + 'v' + opponents + (boss ? '_boss' : '');
    return Object.freeze({
      id, name: (boss ? 'Boss · ' : '') + players + ' vs ' + opponents,
      playerCount: players, enemyCount: opponents, category: boss ? 'boss' : 'custom', boss,
      description: typeof config.description === 'string' ? config.description : 'A custom arena match with unequal or equal sides.',
      requiredRenown: Math.max(0, (players + opponents - 2) * 10 + Math.abs(players - opponents) * 8),
      rewardMultiplier: Math.round((1 + (players + opponents) * 0.12 + Math.abs(players - opponents) * 0.16) * 100) / 100
    });
  }

  function getCombatFormat(id) {
    if (id && typeof id === 'object') return createCustomCombatFormat(id.playerCount, id.enemyCount, id);
    return COMBAT_FORMATS[id] || COMBAT_FORMATS.duel;
  }

  function createCombatSides(formatId, playerFighters, enemies, options = {}) {
    const format = getCombatFormat(formatId);
    if (!format || !Array.isArray(playerFighters) || !Array.isArray(enemies)) return { ok: false, reason: 'invalid-roster', format: format || null };
    const doctoreId = options && typeof options.doctoreId === 'string' ? options.doctoreId : null;
    const uniquePlayers = [];
    const seenPlayers = new Set();
    for (const fighter of playerFighters) {
      const hp = Number(fighter && fighter.hp);
      if (!fighter || typeof fighter.id !== 'string' || seenPlayers.has(fighter.id) || fighter.id === doctoreId
        || fighter.fallen || fighter.freed || fighter.executed || !Number.isFinite(hp) || hp <= 0 || Number(fighter.injured) > 0) continue;
      seenPlayers.add(fighter.id);
      uniquePlayers.push(fighter);
    }
    const uniqueEnemies = [];
    const seenEnemies = new Set();
    for (const enemy of enemies) {
      const hp = Number(enemy && enemy.hp);
      if (!enemy || typeof enemy.id !== 'string' || seenEnemies.has(enemy.id) || !Number.isFinite(hp) || hp <= 0) continue;
      seenEnemies.add(enemy.id);
      uniqueEnemies.push(enemy);
    }
    if (uniquePlayers.length < format.playerCount) return { ok: false, reason: 'insufficient-fighters', required: format.playerCount, available: uniquePlayers.length, format };
    if (uniquePlayers.length > format.playerCount) return { ok: false, reason: 'too-many-fighters', required: format.playerCount, available: uniquePlayers.length, format };
    if (uniqueEnemies.length < format.enemyCount) return { ok: false, reason: 'insufficient-enemies', required: format.enemyCount, available: uniqueEnemies.length, format };
    if (uniqueEnemies.length > format.enemyCount) return { ok: false, reason: 'too-many-enemies', required: format.enemyCount, available: uniqueEnemies.length, format };
    return { ok: true, format, players: uniquePlayers, enemies: uniqueEnemies, activePlayerIds: uniquePlayers.map((fighter) => fighter.id), activeEnemyIds: uniqueEnemies.map((enemy) => enemy.id) };
  }


  function createChariotState(playerIds = [], enemyIds = []) {
    const makeHorseTeam = (ids) => {
      const identity = Array.isArray(ids) ? ids.join('|') : String(ids || 'unknown');
      const random = identityRandom(identitySeed('chariot-horses:' + identity));
      const stat = () => 35 + Math.floor(random() * 61);
      const horses = [
        { id: 'near', name: 'Near-side horse', endurance: stat(), speed: stat(), strength: stat(), temperament: stat() },
        { id: 'off', name: 'Off-side horse', endurance: stat(), speed: stat(), strength: stat(), temperament: stat() }
      ];
      const average = (key) => Math.round((horses[0][key] + horses[1][key]) / 2);
      return {
        horses,
        endurance: average('endurance'),
        speed: average('speed'),
        strength: average('strength'),
        temperament: average('temperament'),
        bond: 45 + Math.floor(random() * 51)
      };
    };
    const makeCart = (ids) => {
      const members = Array.isArray(ids) ? ids : [];
      const supportId = members[1] || null;
      return {
        integrity: 100, horseStamina: 100, handling: 60, speed: 0,
        horses: makeHorseTeam(members),
        crew: { driverId: members[0] || null, supportId, supportRole: 'spotter' },
        overturned: false, disabled: false, driverId: members[0] || null
      };
    };
    const trackRandom = identityRandom(identitySeed('chariot-track:' + [playerIds, enemyIds].map((ids) => Array.isArray(ids) ? ids.join('|') : String(ids || '')).join('::')));
    const tracks = [
      { id: 'packed-sand', name: 'Packed sand', grip: 82, firmness: 88, ruts: 12 },
      { id: 'deep-sand', name: 'Deep sand', grip: 68, firmness: 42, ruts: 18 },
      { id: 'rutted-sand', name: 'Rutted sand', grip: 48, firmness: 72, ruts: 86 },
      { id: 'damp-sand', name: 'Damp sand', grip: 38, firmness: 64, ruts: 30 }
    ];
    const track = tracks[Math.floor(trackRandom() * tracks.length)];
    return { players: makeCart(playerIds), enemies: makeCart(enemyIds), track: { ...track } };
  }

  function createRangedState(fighter) {
    const weapon = getEquipment(fighter && fighter.gear && fighter.gear.weapon);
    if (!weapon || !['bow', 'crossbow'].includes(weapon.weaponType)) return null;
    const crossbow = weapon.weaponType === 'crossbow';
    const saved = fighter && fighter.rangedState && typeof fighter.rangedState === 'object' ? fighter.rangedState : {};
    return {
      weaponType: weapon.weaponType,
      ammo: Math.max(0, Math.min(crossbow ? 4 : 6, Math.floor(Number(saved.ammo ?? (crossbow ? 4 : 6))))),
      loaded: crossbow ? (saved.loaded === undefined ? true : Boolean(saved.loaded)) : true,
      reserve: 0
    };
  }

  function rangedDamage(fighter, target, randomRoll, criticalRoll = 1) {
    const weapon = getEquipment(fighter && fighter.gear && fighter.gear.weapon);
    const type = weapon && weapon.weaponType;
    const rangedTarget = type === 'crossbow'
      ? { ...target, defense: Math.max(0, Number(target.defense || 0) - 2) }
      : target;
    const base = playerDamage(fighter, rangedTarget, 'strike', randomRoll);
    const precision = type === 'bow' ? Math.max(0, Math.floor((statValue(fighter, 'perception') - 4) / 3)) : 0;
    const scaled = type === 'crossbow' ? Math.ceil(base * 1.3) : Math.max(1, Math.floor(base * 0.85));
    const drift = Math.max(0, Math.min(0.3, Number(fighter && fighter.weatherRanged && fighter.weatherRanged[type]) || 0));
    return applyWeatherSlip(resolveCritical(scaled + precision, fighter, criticalRoll), fighter, criticalRoll, drift);
  }


  function resolveFreeForAllRound(playerFighters, enemies, playerActions = {}, random = Math.random, specialUsed = {}) {
    if (!Array.isArray(playerFighters) || !playerFighters.length || !Array.isArray(enemies) || enemies.length < 2) {
      return { ok: false, reason: 'invalid-factions', players: [], enemies: [], logs: [], damage: [], outcome: 'invalid' };
    }
    const rng = typeof random === 'function' ? random : Math.random;
    const roll = () => {
      const value = Number(rng());
      return Math.max(0, Math.min(0.999999, Number.isFinite(value) ? value : 0.5));
    };
    const prepare = (fighter, factionId, isPlayer) => {
      const enemyClass = getClass(fighter && fighter.classId);
      const defaultWeapon = enemyClass && Object.values(EQUIPMENT).find((item) => item.slot === 'weapon' && item.classes.includes(fighter.classId));
      const prepared = {
        ...fighter,
        factionId: factionId || (isPlayer ? 'ludus' : 'unknown'),
        factionName: fighter.factionName || (isPlayer ? 'Your Ludus' : 'Rival House'),
        gear: fighter && fighter.gear && typeof fighter.gear === 'object' ? { ...fighter.gear } : (defaultWeapon ? { weapon: defaultWeapon.id } : {}),
        skills: Array.isArray(fighter && fighter.skills) ? fighter.skills : [],
        bonds: Array.isArray(fighter && fighter.bonds) ? fighter.bonds : [],
        proficiencies: normalizeCombatProficiencies(fighter && fighter.proficiencies),
        hp: Math.max(0, Number(fighter && fighter.hp) || 0),
        maxHp: Math.max(1, Number(fighter && fighter.maxHp) || Number(fighter && fighter.hp) || 1),
        guarding: Boolean(fighter && fighter.guarding)
      };
      prepared.defense = fighterDefense(prepared);
      return prepared;
    };
    const players = playerFighters.map((fighter) => prepare(fighter, 'ludus', true));
    const opponents = enemies.map((enemy) => prepare(enemy, enemy && enemy.factionId, false));
    const combatants = [...players, ...opponents];
    const logs = [];
    const damage = [];
    const usedSpecials = { ...(specialUsed && typeof specialUsed === 'object' ? specialUsed : {}) };
    let titanDefeatedByPlayer = false;
    const order = combatants.filter((fighter) => fighter.hp > 0);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(roll() * (index + 1));
      [order[index], order[swap]] = [order[swap], order[index]];
    }
    for (const fighter of order) {
      if (fighter.hp <= 0) continue;
      const targets = combatants.filter((candidate) => candidate.hp > 0 && candidate.factionId !== fighter.factionId);
      if (!targets.length) continue;
      const isPlayer = fighter.factionId === 'ludus';
      const requested = isPlayer ? playerActions && playerActions[fighter.id] : null;
      const requestedMove = typeof requested === 'string' ? requested : requested && requested.move;
      const requestedTarget = requested && typeof requested === 'object' ? requested.targetId : null;
      let target = targets.find((candidate) => candidate.id === requestedTarget);
      if (!target) {
        target = targets.map((candidate) => ({
          candidate,
          score: candidate.hp / Math.max(1, candidate.maxHp) + (candidate.birthright === 'titan' ? 0.28 : 0) + roll() * 0.18
        })).sort((a, b) => a.score - b.score)[0].candidate;
      }
      const selectedMove = ['strike', 'feint', 'technique', 'guard'].includes(requestedMove) ? requestedMove : null;
      const move = isPlayer && selectedMove
        ? selectedMove
        : chooseAutonomousMove(fighter, target, Boolean(usedSpecials[fighter.id]), null);
      const combatClass = getClass(fighter.classId);
      const skills = classSkillBonuses(fighter);
      if (move === 'guard') {
        fighter.guarding = true;
        const healing = 3 + (combatClass.guardHealing || 0) + skills.healing;
        fighter.hp = Math.min(fighter.maxHp, fighter.hp + healing);
        logs.push(fighter.name + ' braces in the Crucible and recovers ' + healing + ' HP.');
        continue;
      }
      let attack;
      if (move === 'technique' && !usedSpecials[fighter.id]) {
        attack = techniqueResult(fighter, target, roll() * 4, roll());
        usedSpecials[fighter.id] = true;
      } else {
        attack = resolvePlayerAttack(fighter, target, move === 'feint' ? 'feint' : 'strike', roll() * 4, roll());
      }
      const guardReduction = target.guarding ? Math.max(2, 3 + (getClass(target.classId).guardBonus || 0)) : 0;
      const dealt = Math.max(0, Math.floor(Number(attack.damage) || 0) - guardReduction);
      const before = target.hp;
      target.hp = Math.max(0, target.hp - dealt);
      damage.push({
        sourceId: fighter.id, targetId: target.id, amount: dealt,
        side: isPlayer ? 'players' : 'enemies',
        sourceFactionId: fighter.factionId, targetFactionId: target.factionId,
        critical: Boolean(attack.critical), evaded: Boolean(attack.evaded)
      });
      logs.push(fighter.name + ' (' + fighter.factionName + ') attacks ' + target.name + ' of ' + target.factionName + ' for ' + dealt + ' damage.'
        + (attack.critical ? ' Critical hit!' : '') + (guardReduction ? ' Their guard absorbs ' + guardReduction + '.' : ''));
      if (target.hp <= 0 && before > 0) {
        logs.push(target.name + ' falls from the Crucible.');
        if (target.birthright === 'titan' && isPlayer) titanDefeatedByPlayer = true;
      }
    }
    const playerStanding = players.some((fighter) => fighter.hp > 0);
    const anyoneElseStanding = opponents.some((fighter) => fighter.hp > 0);
    const outcome = !playerStanding ? 'enemies_win' : !anyoneElseStanding ? 'players_win' : 'ongoing';
    return { ok: true, players, enemies: opponents, logs, damage, specialUsed: usedSpecials, outcome, titanDefeatedByPlayer };
  }


  /*
   * Continuous arena simulation. Time advances in short frames rather than
   * alternating team rounds. Every fighter owns initiative, recovery,
   * stamina, balance and combo state; a faster fighter can act again while
   * a slower opponent is still recovering.
   */
  function resolveContinuousCombatFrame(playerFighters, enemies, tempoState = {}, orders = {}, deltaSeconds = 0.2, random = Math.random, options = {}) {
    if (!Array.isArray(playerFighters) || !Array.isArray(enemies) || !playerFighters.length || !enemies.length) {
      return { ok: false, reason: 'invalid-combatants', players: [], enemies: [], tempo: {}, events: [], logs: [], damage: [], outcome: 'invalid' };
    }
    const rng = typeof random === 'function' ? random : Math.random;
    const roll = () => {
      const value = Number(rng());
      return Math.max(0, Math.min(0.999999, Number.isFinite(value) ? value : 0.5));
    };
    const dt = Math.max(0.05, Math.min(0.4, Number(deltaSeconds) || 0.2));
    const config = options && typeof options === 'object' ? options : {};
    const players = playerFighters.map((fighter) => ({
      ...fighter,
      hp: Math.max(0, Number(fighter.hp) || 0),
      maxHp: Math.max(1, Number(fighter.maxHp) || Number(fighter.hp) || 1),
      gear: fighter.gear && typeof fighter.gear === 'object' ? { ...fighter.gear } : {},
      bonds: Array.isArray(fighter.bonds) ? fighter.bonds : [],
      rangedState: fighter.rangedState || createRangedState(fighter)
    }));
    const opponents = enemies.map((enemy) => {
      const enemyClass = getClass(enemy && enemy.classId);
      const defaultWeapon = enemyClass && Object.values(EQUIPMENT).find((item) => item.slot === 'weapon' && item.classes.includes(enemy.classId));
      return {
        ...enemy,
        hp: Math.max(0, Number(enemy.hp) || 0),
        maxHp: Math.max(1, Number(enemy.maxHp) || Number(enemy.hp) || 1),
        gear: enemy.gear && typeof enemy.gear === 'object' ? { ...enemy.gear } : (defaultWeapon ? { weapon: defaultWeapon.id } : {}),
        bonds: Array.isArray(enemy.bonds) ? enemy.bonds : [],
        rangedState: enemy.rangedState || createRangedState(enemy)
      };
    });
    const all = [...players, ...opponents];
    const playerIds = new Set(players.map((fighter) => fighter.id));
    const baseChariotState = config.combatVariant === 'chariots'
      ? createChariotState(players.map((fighter) => fighter.id), opponents.map((enemy) => enemy.id))
      : null;
    const savedChariotState = config.chariotState && typeof config.chariotState === 'object' ? config.chariotState : {};
    const cloneChariotCart = (base, saved) => {
      const source = saved && typeof saved === 'object' ? saved : {};
      const horseTeam = source.horses && typeof source.horses === 'object' ? source.horses : base.horses || {};
      return {
        ...base,
        ...source,
        horses: {
          ...(base.horses || {}),
          ...horseTeam,
          horses: Array.isArray(horseTeam.horses) ? horseTeam.horses.map((horse) => ({ ...horse })) : []
        },
        crew: { ...(base.crew || {}), ...(source.crew || {}) }
      };
    };
    const chariotState = baseChariotState ? {
      ...baseChariotState,
      ...savedChariotState,
      players: cloneChariotCart(baseChariotState.players, savedChariotState.players),
      enemies: cloneChariotCart(baseChariotState.enemies, savedChariotState.enemies),
      track: { ...baseChariotState.track, ...(savedChariotState.track || {}) }
    } : null;
    const workingTempo = { ...(tempoState && typeof tempoState === 'object' ? tempoState : {}) };
    const priorLearning = workingTempo.learning && typeof workingTempo.learning === 'object' ? workingTempo.learning : {};
    const learning = {};
    for (const [observerId, observed] of Object.entries(priorLearning)) {
      if (!observed || typeof observed !== 'object') continue;
      learning[observerId] = {};
      for (const [targetId, record] of Object.entries(observed)) {
        if (!record || typeof record !== 'object') continue;
        const moves = {};
        for (const [moveId, count] of Object.entries(record.moves || {})) {
          if (typeof moveId === 'string' && Number.isFinite(Number(count))) moves[moveId] = Math.max(0, Math.min(20, Math.floor(Number(count))));
        }
        learning[observerId][targetId] = {
          moves,
          samples: Math.max(0, Math.min(20, Math.floor(Number(record.samples) || 0))),
          lastMove: typeof record.lastMove === 'string' ? record.lastMove : null,
          streak: Math.max(0, Math.min(8, Math.floor(Number(record.streak) || 0)))
        };
      }
    }
    workingTempo.learning = learning;
    const engagements = { ...(workingTempo.engagements || {}) };
    const events = [];
    const logs = [];
    const damage = [];
    const usedSpecials = { ...(workingTempo.specialUsed || {}) };
    const chained = config.combatVariant === 'chained';
    const priorChainState = workingTempo.chainState && typeof workingTempo.chainState === 'object' ? workingTempo.chainState : {};
    const chainState = chained ? {
      exposedPairs: { ...(priorChainState.exposedPairs || {}) },
      pairTargets: { ...(priorChainState.pairTargets || {}) }
    } : null;
    const chainPartners = new Map();
    const chainPairKeys = new Map();
    if (chained) {
      const registerPairs = (members, side) => {
        for (let index = 0; index + 1 < members.length; index += 2) {
          const left = members[index];
          const right = members[index + 1];
          const key = side + ':' + Math.floor(index / 2);
          chainPartners.set(left.id, right);
          chainPartners.set(right.id, left);
          chainPairKeys.set(left.id, key);
          chainPairKeys.set(right.id, key);
        }
      };
      registerPairs(players, 'players');
      registerPairs(opponents, 'opponents');
    }
    const chainClock = Math.max(0, Number(workingTempo.clock) || 0) + dt;
    if (chainState) {
      for (const [key, expiry] of Object.entries(chainState.exposedPairs)) {
        if (!Number.isFinite(Number(expiry)) || Number(expiry) <= chainClock) delete chainState.exposedPairs[key];
      }
      for (const [key, value] of Object.entries(chainState.pairTargets)) {
        if (!value || !Number.isFinite(Number(value.expiresAt)) || Number(value.expiresAt) <= chainClock) delete chainState.pairTargets[key];
      }
    }
    const actionFor = (fighter) => {
      const value = orders && orders[fighter.id];
      return typeof value === 'string' ? { move: value } : value && typeof value === 'object' ? value : null;
    };
    const weaponProfile = (fighter) => {
      const weapon = getEquipment(fighter.gear && fighter.gear.weapon);
      const family = weapon && weapon.weaponType;
      const weight = family === 'crossbow' ? 1.32 : family === 'spear' ? 1.08
        : family === 'bow' ? 0.94 : family === 'unarmed' ? 0.78
          : fighter.classId === 'scissor' ? 1.2
            : ['murmillo', 'secutor', 'provocator', 'spartan', 'norse_raider'].includes(fighter.classId) ? 1.1 : 1;
      return { weapon, family, weight };
    };
    const getTempo = (fighter) => {
      const prior = workingTempo[fighter.id] && typeof workingTempo[fighter.id] === 'object' ? workingTempo[fighter.id] : {};
      const endurance = Math.max(1, statValue(fighter, 'endurance'));
      const maxStamina = Math.max(70, 64 + endurance * 5 + statValue(fighter, 'vitality') * 1.5);
      const stamina = Number.isFinite(Number(prior.stamina)) ? Math.max(0, Math.min(maxStamina, Number(prior.stamina))) : maxStamina;
      const tempo = {
        stamina,
        maxStamina,
        initiative: Math.max(0, Math.min(1.5, Number(prior.initiative) || 0)),
        recovery: Math.max(0, Number(prior.recovery) || 0),
        balance: Math.max(0, Math.min(100, Number.isFinite(Number(prior.balance)) ? Number(prior.balance) : 100)),
        combo: Math.max(0, Math.min(5, Math.floor(Number(prior.combo) || 0))),
        guardTime: Math.max(0, Number(prior.guardTime) || (prior.guardActive ? 0.35 : 0)),
        guardActive: Boolean(prior.guardActive),
        pressure: Math.max(0, Math.min(100, Number(prior.pressure) || 0)),
        lastAction: typeof prior.lastAction === 'string' ? prior.lastAction : 'idle',
        totalActions: Math.max(0, Math.floor(Number(prior.totalActions) || 0)),
        lastTargetId: typeof prior.lastTargetId === 'string' ? prior.lastTargetId : null,
        lastTargetClock: Math.max(0, Number(prior.lastTargetClock) || 0),
        lastTargetAssistUsed: Boolean(prior.lastTargetAssistUsed)
      };
      workingTempo[fighter.id] = tempo;
      return tempo;
    };
    all.forEach(getTempo);
    const alive = (fighter) => fighter.hp > 0 && !fighter.fallen;
    const factionFor = (fighter) => fighter.factionId || (playerIds.has(fighter.id) ? 'ludus' : 'opposition');
    const targetsFor = (fighter) => all.filter((candidate) => alive(candidate) && candidate.id !== fighter.id && factionFor(candidate) !== factionFor(fighter));
    const observeAction = (actor, move) => {
      if (!actor || !move) return;
      for (const observer of all) {
        if (observer.id === actor.id || factionFor(observer) === factionFor(actor)) continue;
        if (!learning[observer.id]) learning[observer.id] = {};
        const memory = learning[observer.id];
        const prior = memory[actor.id] || { moves: {}, samples: 0, lastMove: null, streak: 0 };
        if (prior.samples >= 20) {
          for (const key of Object.keys(prior.moves)) prior.moves[key] = Math.floor(prior.moves[key] / 2);
          prior.samples = Math.floor(prior.samples / 2);
        }
        prior.moves[move] = Math.min(20, (prior.moves[move] || 0) + 1);
        prior.samples = Math.min(20, prior.samples + 1);
        prior.streak = prior.lastMove === move ? Math.min(8, prior.streak + 1) : 1;
        prior.lastMove = move;
        memory[actor.id] = prior;
      }
    };
    const pairKey = (a, b) => [String(a.id), String(b.id)].sort().join('::');
    const getDistance = (a, b) => {
      const key = pairKey(a, b);
      const prior = engagements[key];
      if (prior && Number.isFinite(Number(prior.distance))) return Math.max(1, Math.min(4, Number(prior.distance)));
      const initial = Math.max(1, Math.min(4, Number(b.rangeBand) || Number(a.rangeBand) || 1));
      engagements[key] = { distance: initial };
      return initial;
    };
    const setDistance = (a, b, value) => {
      engagements[pairKey(a, b)] = { distance: Math.max(1, Math.min(4, Number(value) || 1)) };
    };
    const applyChainedSpill = (source, target, amount, sourceSide) => {
      if (!chained || amount <= 0 || !alive(target)) return;
      const linked = chainPartners.get(target.id);
      if (!linked || !alive(linked)) return;
      const spill = Math.max(1, Math.floor(amount * 0.2));
      const before = linked.hp;
      linked.hp = Math.max(0, linked.hp - spill);
      const linkedTempo = workingTempo[linked.id];
      if (linkedTempo) {
        linkedTempo.balance = Math.max(0, linkedTempo.balance - Math.min(24, spill * 2));
        linkedTempo.pressure = Math.min(100, linkedTempo.pressure + spill);
        if (linkedTempo.balance < 24) linkedTempo.recovery = Math.max(linkedTempo.recovery, 0.32);
      }
      damage.push({
        sourceId: source.id, targetId: linked.id, amount: spill, side: sourceSide,
        sourceFactionId: factionFor(source), targetFactionId: factionFor(linked),
        chained: true, linkedFrom: target.id
      });
      events.push({ type: 'chain-spill', actorId: source.id, targetId: linked.id, linkedFrom: target.id, amount: spill });
      logs.push('The chain drags ' + linked.name + ' into the impact for ' + spill + ' damage.');
      if (linked.hp <= 0 && before > 0) events.push({ type: 'fall', actorId: source.id, targetId: linked.id, amount: spill, chained: true });
    };
    const clampChariot = (cart) => {
      if (!cart) return;
      cart.integrity = Math.max(0, Math.min(100, Number.isFinite(Number(cart.integrity)) ? Number(cart.integrity) : 100));
      cart.horseStamina = Math.max(0, Math.min(100, Number.isFinite(Number(cart.horseStamina)) ? Number(cart.horseStamina) : 100));
      cart.handling = Math.max(0, Math.min(100, Number.isFinite(Number(cart.handling)) ? Number(cart.handling) : 60));
      cart.speed = Math.max(0, Math.min(5, Number.isFinite(Number(cart.speed)) ? Number(cart.speed) : 0));
      cart.disabled = cart.integrity <= 0;
      if (cart.disabled) cart.speed = 0;
    };
    const chariotCrewRole = (fighter) => {
      const weapon = getEquipment(fighter && fighter.gear && fighter.gear.weapon);
      const type = weapon && weapon.weaponType;
      if (type === 'bow' || type === 'crossbow') return 'archer';
      if (['murmillo', 'secutor', 'provocator'].includes(fighter && fighter.classId)) return 'shield-guard';
      return 'spotter';
    };
    const refreshChariotCrew = () => {
      if (!chariotState) return;
      for (const side of ['players', 'enemies']) {
        const members = side === 'players' ? players : opponents;
        const cart = chariotState[side];
        let driver = members.find((fighter) => fighter.id === cart.driverId && alive(fighter));
        if (!driver) {
          const previous = cart.driverId;
          driver = members.find(alive) || null;
          cart.driverId = driver ? driver.id : null;
          cart.crew = { ...(cart.crew || {}), driverId: cart.driverId };
          if (driver && previous !== driver.id) {
            events.push({ type: 'chariot-driver-change', actorId: driver.id, previousDriverId: previous, side });
            logs.push(driver.name + ' takes the reins after the previous driver falls.');
          }
        }
        const support = members.find((fighter) => fighter.hp > 0 && !fighter.fallen && fighter.id !== cart.driverId) || null;
        cart.crew = {
          ...(cart.crew || {}),
          driverId: cart.driverId,
          supportId: support ? support.id : null,
          supportRole: support ? chariotCrewRole(support) : null
        };
      }
    };
    const chooseChariotManeuver = (cart, targetCart) => {
      if (!cart || cart.disabled) return null;
      if (cart.overturned) return 'right-chariot';
      const track = chariotState.track || {};
      if (cart.horseStamina < 24) return 'brake';
      if (cart.handling < 30 || (Number(track.ruts) > 65 && cart.speed >= 2)) return 'steer';
      if (cart.horseStamina >= 42 && cart.speed < 5 && targetCart && !targetCart.disabled && !targetCart.overturned) return 'charge';
      return cart.speed > 0 ? 'steer' : 'brake';
    };
    const damageChariotDriver = (sourceId, targetDriver, amount, sourceSide, label) => {
      if (!targetDriver || !alive(targetDriver) || amount <= 0) return;
      const before = targetDriver.hp;
      targetDriver.hp = Math.max(0, targetDriver.hp - amount);
      damage.push({ sourceId, targetId: targetDriver.id, amount, side: sourceSide, chariotImpact: true });
      if (targetDriver.hp <= 0 && before > 0) {
        events.push({ type: 'fall', actorId: sourceId, targetId: targetDriver.id, amount, chariotImpact: true });
      }
      if (label) logs.push(label);
    };
    const performChariotManeuver = (actor, move) => {
      if (!chariotState) return false;
      const ownSide = playerIds.has(actor.id) ? 'players' : 'enemies';
      const targetSide = ownSide === 'players' ? 'enemies' : 'players';
      const cart = chariotState[ownSide];
      const targetCart = chariotState[targetSide];
      if (!cart || cart.driverId !== actor.id || cart.disabled) return false;
      const targetMembers = targetSide === 'players' ? players : opponents;
      const targetDriver = targetMembers.find((fighter) => fighter.id === targetCart.driverId && alive(fighter))
        || targetMembers.find(alive) || null;
      const horseTeam = cart.horses || { endurance: 50, speed: 50, strength: 50, temperament: 50, bond: 50 };
      const targetHorses = targetCart.horses || { temperament: 50, bond: 50 };
      const track = chariotState.track || { id: 'packed-sand', grip: 80, firmness: 80, ruts: 10 };
      const supportRole = cart.crew && cart.crew.supportRole;
      if (cart.overturned) {
        if (move !== 'right-chariot') return false;
        cart.overturned = false;
        cart.speed = 0;
        cart.handling = Math.min(100, cart.handling + 10);
        damageChariotDriver('chariot-right', actor, 4, 'environment', actor.name + ' rights the overturned chariot and takes 4 damage climbing back aboard.');
        clampChariot(cart);
        events.push({ type: 'chariot-right', actorId: actor.id, targetId: actor.id, amount: 4 });
        return true;
      }
      if (move === 'steer') {
        cart.speed = Math.max(0, cart.speed - 1);
        const guardAssist = supportRole === 'shield-guard' ? 5 : supportRole === 'spotter' ? 2 : 0;
        cart.handling = Math.min(100, cart.handling + 18 + guardAssist);
        cart.horseStamina = Math.max(0, cart.horseStamina - 3);
        events.push({ type: 'chariot-steer', actorId: actor.id, side: ownSide, speed: cart.speed, handling: cart.handling });
        logs.push(actor.name + ' steers wide, sacrificing speed to improve control.');
      } else if (move === 'brake') {
        cart.speed = Math.max(0, cart.speed - 2);
        cart.handling = Math.min(100, cart.handling + 12);
        cart.horseStamina = Math.min(100, cart.horseStamina + 8);
        events.push({ type: 'chariot-brake', actorId: actor.id, side: ownSide, speed: cart.speed, handling: cart.handling });
        logs.push(actor.name + ' checks the reins and brakes; the horses regain their breath.');
      } else if (move === 'charge') {
        if (cart.horseStamina < 12) {
          cart.speed = Math.max(0, cart.speed - 1);
          cart.horseStamina = Math.min(100, cart.horseStamina + 4);
          events.push({ type: 'chariot-charge-failed', actorId: actor.id, side: ownSide });
          logs.push(actor.name + ' cannot charge: the horses are spent and need to recover.');
        } else {
          const speedGain = Math.max(1, Math.min(3, 1 + Math.floor(horseTeam.speed / 40) - (track.id === 'deep-sand' ? 1 : 0)));
          const staminaCost = Math.max(8, 18 - Math.floor(horseTeam.endurance / 10) + (track.id === 'deep-sand' ? 3 : 0));
          cart.speed = Math.min(5, cart.speed + speedGain);
          cart.horseStamina = Math.max(0, cart.horseStamina - staminaCost);
          cart.handling = Math.max(0, cart.handling - Math.max(4,
            12 - Math.floor(horseTeam.temperament / 15) - Math.floor(horseTeam.bond / 30)
            + (track.ruts > 60 ? 5 : 0) + (track.grip < 45 ? 4 : 0)));
          events.push({ type: 'chariot-charge', actorId: actor.id, side: ownSide, speed: cart.speed, stamina: cart.horseStamina, handling: cart.handling });
          if (!targetCart.disabled && !targetCart.overturned) {
            const supportImpact = supportRole === 'archer' ? 2 : 0;
            const impact = Math.max(4, cart.speed * 5 + Math.floor(cart.handling / 20)
              + Math.floor(horseTeam.strength / 25) + Math.floor(track.firmness / 35) + supportImpact);
            targetCart.integrity = Math.max(0, targetCart.integrity - impact);
            targetCart.handling = Math.max(0, targetCart.handling - 8);
            let impactDamage = 0;
            if (targetDriver) {
              impactDamage = Math.max(2, Math.floor(impact / 4));
              damageChariotDriver(actor.id, targetDriver, impactDamage, ownSide,
                actor.name + ' crashes into the opposing chariot for ' + impact + ' vehicle damage; ' + targetDriver.name + ' takes ' + impactDamage + ' impact damage.');
            }
            clampChariot(targetCart);
            events.push({ type: 'chariot-collision', actorId: actor.id, targetId: targetDriver ? targetDriver.id : null, side: targetSide, vehicleDamage: impact, amount: impactDamage });
            const overturnRisk = Math.max(0.01, 0.04 + cart.speed * 0.025
              + Math.max(0, 50 - cart.handling) * 0.002
              - Math.floor(targetHorses.temperament / 35) * 0.005
              - Math.floor(targetHorses.bond / 25) * 0.004);
            if (roll() < overturnRisk) {
              targetCart.overturned = true;
              targetCart.speed = 0;
              targetCart.integrity = Math.max(0, targetCart.integrity - 12);
              if (targetDriver) damageChariotDriver(actor.id, targetDriver, 6, ownSide,
                'The impact overturns the opposing chariot! Its driver is thrown from the platform.');
              clampChariot(targetCart);
              events.push({ type: 'chariot-overturn', actorId: actor.id, targetId: targetDriver ? targetDriver.id : null, side: targetSide });
            }
          } else logs.push(actor.name + ' surges forward in a charging run, building speed for the next collision.');
          const crewSafety = supportRole === 'shield-guard' ? 0.008 : supportRole === 'spotter' ? 0.004 : 0;
          const trackRisk = track.id === 'rutted-sand' ? 0.018 : track.id === 'damp-sand' ? 0.022 : track.id === 'deep-sand' ? 0.01 : 0;
          const ownRisk = Math.max(0.005, 0.02 + cart.speed * 0.018 + Math.max(0, 35 - cart.handling) * 0.002
            - Math.floor(horseTeam.temperament / 30) * 0.004
            - Math.floor(horseTeam.bond / 25) * 0.003 - crewSafety + trackRisk);
          if (roll() < ownRisk) {
            cart.overturned = true;
            cart.speed = 0;
            cart.integrity = Math.max(0, cart.integrity - 18);
            damageChariotDriver('chariot-overturn', actor, 8, 'environment', actor.name + ' loses control and overturns! The driver is thrown hard into the sand.');
            clampChariot(cart);
            events.push({ type: 'chariot-overturn', actorId: actor.id, targetId: actor.id, side: ownSide, selfInflicted: true });
          } else logs.push(actor.name + ' drives the chariot into a full-speed charge.');
        }
      } else {
        return false;
      }
      clampChariot(cart);
      clampChariot(targetCart);
      return true;
    };
    const speedRateFor = (fighter, tempo) => {
      const equipment = equipmentBonuses(fighter);
      const profile = weaponProfile(fighter);
      const fatigue = 1 - Math.max(0, 65 - tempo.stamina) * 0.0048;
      const injury = fighter.acuteInjury && Number(fighter.acuteInjury.daysRemaining) > 0 ? 0.88 : 1;
      const burden = Math.max(0, -Number(equipment.agility || 0)) * 0.025;
      const skill = 0.62 + statValue(fighter, 'agility') * 0.052
        + statValue(fighter, 'reflexes') * 0.031
        + statValue(fighter, 'technique') * 0.014;
      const birthright = fighter.birthright === 'duelist' ? 0.11 : fighter.birthright === 'titan' ? -0.08 : 0;
      const doctrineTempo = 1 + Math.min(0.16, classSkillBonuses(fighter).tempo * 0.01);
      return Math.max(0.48, Math.min(1.78, (skill + birthright - profile.weight * 0.12 - burden) * fatigue * injury * doctrineTempo));
    };

    // Carts coast and recover continuously between each driver's independent maneuvers.
    if (chariotState) {
      refreshChariotCrew();
      for (const cart of [chariotState.players, chariotState.enemies]) {
        if (cart.disabled || cart.overturned) continue;
        cart.speed = Math.max(0, cart.speed - 0.8 * dt);
        cart.horseStamina = Math.min(100, cart.horseStamina + 1.4 * dt);
        cart.handling = Math.min(100, cart.handling + 0.8 * dt);
        clampChariot(cart);
      }
    }

    // Regeneration and initiative accumulate simultaneously for both sides.
    for (const fighter of all) {
      if (!alive(fighter)) continue;
      const tempo = workingTempo[fighter.id];
      const action = actionFor(fighter);
      const wantsGuard = action && action.move === 'guard';
      tempo.recovery = Math.max(0, tempo.recovery - dt);
      tempo.guardTime = Math.max(0, tempo.guardTime - dt);
      if (!wantsGuard && tempo.guardTime <= 0) tempo.guardActive = false;
      const endurance = statValue(fighter, 'endurance');
      const restRate = 1.6 + endurance * 0.15 + Math.min(2.5, classSkillBonuses(fighter).staminaRecovery * 0.12) + (tempo.guardActive ? -0.4 : 0);
      tempo.stamina = Math.min(tempo.maxStamina, tempo.stamina + Math.max(0.5, restRate) * dt);
      tempo.balance = Math.min(100, tempo.balance + (2.8 + statValue(fighter, 'discipline') * 0.12) * dt);
      tempo.pressure = Math.max(0, tempo.pressure - 3.5 * dt);
      if (wantsGuard) {
        tempo.guardActive = true;
        tempo.guardTime = Math.max(tempo.guardTime, 0.35);
        tempo.stamina = Math.max(0, tempo.stamina - 1.8 * dt);
      }
      tempo.pace = speedRateFor(fighter, tempo);
      tempo.initiative = Math.min(1.5, tempo.initiative + tempo.pace * dt);
    }

    const ready = all.filter((fighter) => alive(fighter) && workingTempo[fighter.id].recovery <= 0
      && workingTempo[fighter.id].initiative >= 1);
    ready.sort((a, b) => workingTempo[b.id].initiative - workingTempo[a.id].initiative);
    for (const actor of ready) {
      if (!alive(actor)) continue;
      const actorTempo = workingTempo[actor.id];
      const targets = targetsFor(actor);
      if (!targets.length) continue;
      const command = actionFor(actor);
      const requestedTarget = command && command.targetId;
      const explicitTarget = targets.find((candidate) => candidate.id === requestedTarget);
      const bondedFocus = !explicitTarget ? all.filter((ally) => ally.id !== actor.id && alive(ally)
        && factionFor(ally) === factionFor(actor) && workingTempo[ally.id].lastTargetId
        && !workingTempo[ally.id].lastTargetAssistUsed && chainClock - workingTempo[ally.id].lastTargetClock <= 4).map((ally) => {
        const bond = actor.bonds.find((entry) => entry && entry.partnerId === ally.id);
        const reciprocal = ally.bonds.find((entry) => entry && entry.partnerId === actor.id);
        const support = bondCombatSupportBonus(bond, reciprocal, ally.hp / Math.max(1, ally.maxHp));
        return { target: targets.find((candidate) => candidate.id === workingTempo[ally.id].lastTargetId), support };
      }).filter((entry) => entry.target && entry.support > 0)
        .sort((a, b) => b.support - a.support)[0]?.target : null;
      const target = explicitTarget || bondedFocus || targets.slice().sort((a, b) => {
        const scoreA = a.hp / Math.max(1, a.maxHp) + (a.boss ? -0.2 : 0) + (a.birthright === 'titan' ? 0.26 : 0) + roll() * 0.2;
        const scoreB = b.hp / Math.max(1, b.maxHp) + (b.boss ? -0.2 : 0) + (b.birthright === 'titan' ? 0.26 : 0) + roll() * 0.2;
        return scoreA - scoreB;
      })[0];
      const ownPlayer = playerIds.has(actor.id);
      const manualOrder = ownPlayer ? command && command.move : null;
      const specialAlreadyUsed = Boolean(usedSpecials[actor.id]);
      const opponentRead = learning[actor.id] && learning[actor.id][target.id] ? learning[actor.id][target.id] : null;
      let move = manualOrder || chooseAutonomousMove(actor, target, specialAlreadyUsed, actorTempo.lastAction, opponentRead);
      if (chained && !manualOrder && !['guard', 'technique'].includes(move)) {
        const targetPair = chainPairKeys.get(target.id);
        const linkedTarget = chainPartners.get(target.id);
        const pairExposed = targetPair && Number(chainState.exposedPairs[targetPair]) > chainClock;
        const hasAlly = all.some((ally) => ally.id !== actor.id && alive(ally) && factionFor(ally) === factionFor(actor));
        const tacticalSense = statValue(actor, 'intelligence') + statValue(actor, 'technique') + statValue(actor, 'discipline');
        const chainChance = Math.max(0.06, Math.min(0.28, 0.04 + tacticalSense * 0.008));
        if (targetPair && linkedTarget && alive(linkedTarget) && hasAlly && !pairExposed
          && actorTempo.stamina / Math.max(1, actorTempo.maxStamina) > 0.38 && roll() < chainChance) {
          move = 'chain-yank';
        }
      }
      if (!['strike', 'feint', 'technique', 'guard', 'advance', 'retreat', 'disarm', 'shoot', 'reload', 'chain-yank', 'steer', 'charge', 'brake', 'right-chariot'].includes(move)) move = 'strike';
      if (chariotState) {
        refreshChariotCrew();
        const ownSide = ownPlayer ? 'players' : 'enemies';
        const cart = chariotState[ownSide];
        if (cart && cart.driverId === actor.id && !cart.disabled) {
          let vehicleMove = null;
          if (cart.overturned) vehicleMove = 'right-chariot';
          else if (['steer', 'charge', 'brake'].includes(manualOrder)) vehicleMove = manualOrder;
          else if (!manualOrder) vehicleMove = chooseChariotManeuver(cart, chariotState[ownSide === 'players' ? 'enemies' : 'players']);
          if (vehicleMove && performChariotManeuver(actor, vehicleMove)) {
            actorTempo.stamina = Math.max(0, actorTempo.stamina - 3.5);
            actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
            actorTempo.recovery = Math.max(0.3, 0.38 / Math.max(0.5, speedRateFor(actor, actorTempo)));
            actorTempo.combo = 0;
            actorTempo.lastAction = vehicleMove;
            actorTempo.totalActions += 1;
            observeAction(actor, vehicleMove);
            events.push({ type: 'chariot-maneuver', actorId: actor.id, targetId: null, move: vehicleMove, side: ownSide });
            continue;
          }
        }
      }
      if (move === 'chain-yank') {
        const targetPair = chainPairKeys.get(target.id);
        const linkedTarget = chainPartners.get(target.id);
        if (!chained || !targetPair || !linkedTarget || !alive(linkedTarget)
          || Number(chainState.exposedPairs[targetPair]) > chainClock) move = 'strike';
      }
      if (move === 'technique' && specialAlreadyUsed) move = 'strike';
      const weapon = weaponProfile(actor);
      const distance = getDistance(actor, target);
      const doctrineReach = weapon.family === 'bow' || weapon.family === 'crossbow' ? 0 : Math.min(1, Math.floor(classSkillBonuses(actor).reach / 5));
      const rangedMax = Math.min(4, (weapon.family === 'crossbow' ? 4 : weapon.family === 'bow' ? 3 : weapon.family === 'spear' ? 2 : 1) + doctrineReach);
      const targetTempo = workingTempo[target.id];
      if (!manualOrder && !['guard', 'technique'].includes(move) && weapon.family !== 'bow' && weapon.family !== 'crossbow') {
        const staminaRatio = actorTempo.stamina / Math.max(1, actorTempo.maxStamina);
        if (actorTempo.balance < 22) move = distance <= 1 ? 'retreat' : 'guard';
        else if (staminaRatio < 0.2) move = distance <= 1 ? 'retreat' : 'guard';
        else if (targetTempo.balance < 20 && distance <= 1) move = 'strike';
        else if (targetTempo.guardActive && actorTempo.combo > 0 && roll() < 0.24) move = 'feint';
      }
      if (move === 'advance' && distance <= 1) move = 'strike';
      if (!manualOrder && (weapon.family === 'bow' || weapon.family === 'crossbow')) {
        const rangedState = actor.rangedState || createRangedState(actor);
        move = distance > rangedMax ? 'advance'
          : weapon.family === 'crossbow' && (!rangedState.loaded || rangedState.ammo <= 0) ? (rangedState.ammo > 0 ? 'reload' : 'strike')
            : rangedState.ammo > 0 ? 'shoot' : 'strike';
      } else if (manualOrder === 'strike' && (weapon.family === 'bow' || weapon.family === 'crossbow')) {
        move = distance > rangedMax ? 'advance'
          : weapon.family === 'crossbow' && actor.rangedState && !actor.rangedState.loaded ? 'reload' : 'shoot';
      } else if (manualOrder === 'shoot' && distance > rangedMax) {
        move = 'advance';
      }

      if (move === 'chain-yank' && chained) {
        const targetPair = chainPairKeys.get(target.id);
        const linkedTarget = chainPartners.get(target.id);
        if (targetPair && linkedTarget && alive(linkedTarget)) {
          chainState.exposedPairs[targetPair] = chainClock + 4;
          for (const exposed of [target, linkedTarget]) {
            const exposedTempo = workingTempo[exposed.id];
            exposedTempo.balance = Math.max(0, exposedTempo.balance - 22);
            exposedTempo.pressure = Math.min(100, exposedTempo.pressure + 8);
            exposedTempo.initiative = Math.max(0, exposedTempo.initiative - 0.12);
            exposedTempo.recovery = Math.max(exposedTempo.recovery, 0.28);
          }
          actorTempo.stamina = Math.max(0, actorTempo.stamina - 9 * weapon.weight * (1 - Math.min(0.18, classSkillBonuses(actor).staminaEfficiency * 0.01)));
          actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
          actorTempo.recovery = Math.max(0.48, 0.58 / Math.max(0.5, speedRateFor(actor, actorTempo)));
          actorTempo.combo = 0;
          actorTempo.lastAction = 'chain-yank';
          actorTempo.lastTargetId = target.id;
          actorTempo.totalActions += 1;
          observeAction(actor, 'chain-yank');
          events.push({ type: 'chain-yank', actorId: actor.id, targetId: target.id, linkedTargetId: linkedTarget.id, duration: 4 });
          logs.push(actor.name + ' hauls the chain taut, pulling ' + target.name + ' and ' + linkedTarget.name + ' off balance. The next allied strike against either gains +2 damage.');
          continue;
        }
      }
      if (move === 'guard') {
        actorTempo.guardActive = true;
        actorTempo.guardTime = 0.95;
        actorTempo.combo = 0;
        actorTempo.lastAction = 'guard';
        actorTempo.totalActions += 1;
        observeAction(actor, 'guard');
        actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
        actorTempo.recovery = Math.max(actorTempo.recovery, 0.24 / Math.max(0.5, speedRateFor(actor, actorTempo)));
        events.push({ type: 'guard', actorId: actor.id, targetId: target.id, stamina: Math.round(actorTempo.stamina) });
        logs.push(actor.name + ' settles into a committed guard, waiting for an opening.');
        continue;
      }
      if (move === 'advance' || (!rangedMax || distance > rangedMax) && weapon.family !== 'bow' && weapon.family !== 'crossbow') {
        const nextDistance = Math.max(1, distance - 1);
        setDistance(actor, target, nextDistance);
        actorTempo.guardActive = false;
        actorTempo.stamina = Math.max(0, actorTempo.stamina - 2.4);
        actorTempo.combo = 0;
        actorTempo.lastAction = 'advance';
        actorTempo.totalActions += 1;
        observeAction(actor, 'advance');
        actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
        actorTempo.recovery = Math.max(0.2, 0.32 / Math.max(0.5, speedRateFor(actor, actorTempo)));
        events.push({ type: 'advance', actorId: actor.id, targetId: target.id, distance: nextDistance });
        logs.push(actor.name + ' advances, cutting the distance to ' + target.name + '.');
        continue;
      }
      if (move === 'retreat') {
        setDistance(actor, target, Math.min(4, distance + 1));
        actorTempo.stamina = Math.max(0, actorTempo.stamina - 1.8);
        actorTempo.combo = 0;
        actorTempo.lastAction = 'retreat';
        actorTempo.totalActions += 1;
        observeAction(actor, 'retreat');
        actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
        actorTempo.recovery = Math.max(0.22, 0.34 / Math.max(0.5, speedRateFor(actor, actorTempo)));
        events.push({ type: 'retreat', actorId: actor.id, targetId: target.id, distance: Math.min(4, distance + 1) });
        logs.push(actor.name + ' yields ground and resets the fighting distance.');
        continue;
      }
      if (move === 'shoot' && distance > rangedMax) move = 'advance';
      if (move === 'shoot' || move === 'reload') {
        const rangedState = actor.rangedState || createRangedState(actor);
        if (move === 'reload') {
          const reload = rangedState.weaponType === 'crossbow';
          if (reload && rangedState.ammo > 0) {
            rangedState.loaded = true;
            actor.rangedState = rangedState;
            actorTempo.stamina = Math.max(0, actorTempo.stamina - 4);
            actorTempo.recovery = 0.55;
            actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
            actorTempo.combo = 0;
            actorTempo.lastAction = 'reload';
            actorTempo.totalActions += 1;
            observeAction(actor, 'reload');
            events.push({ type: 'reload', actorId: actor.id, targetId: target.id });
            logs.push(actor.name + ' reloads their crossbow while watching the opponent.');
            continue;
          }
          move = 'strike';
        } else if (rangedState.ammo > 0 && distance <= rangedMax) {
          const shot = rangedDamage(actor, target, roll() * 4, roll());
          const evaded = roll() < Math.min(0.3, evasionChance(target) * (workingTempo[target.id].stamina / workingTempo[target.id].maxStamina));
          const dealt = evaded ? 0 : Math.max(0, Math.floor(shot.damage) - (workingTempo[target.id].guardActive ? 3 : 0));
          target.hp = Math.max(0, target.hp - dealt);
          rangedState.ammo = Math.max(0, rangedState.ammo - 1);
          if (rangedState.weaponType === 'crossbow') rangedState.loaded = false;
          actor.rangedState = rangedState;
          actorTempo.stamina = Math.max(0, actorTempo.stamina - 11);
          actorTempo.recovery = Math.max(0.48, 0.8 / Math.max(0.5, speedRateFor(actor, actorTempo)));
          actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
          actorTempo.combo = dealt > 0 ? actorTempo.combo + 1 : 0;
          actorTempo.lastAction = 'shoot';
          actorTempo.totalActions += 1;
          observeAction(actor, 'shoot');
          if (dealt > 0) {
            workingTempo[target.id].balance = Math.max(0, workingTempo[target.id].balance - Math.min(30, dealt * 1.8));
            workingTempo[target.id].pressure = Math.min(100, workingTempo[target.id].pressure + dealt * 1.1);
          }
          damage.push({ sourceId: actor.id, targetId: target.id, amount: dealt, side: ownPlayer ? 'players' : 'enemies', evaded, ranged: true, critical: Boolean(shot.critical) });
          events.push({ type: evaded ? 'evade' : 'ranged-hit', actorId: actor.id, targetId: target.id, amount: dealt, critical: Boolean(shot.critical) });
          logs.push(evaded ? target.name + ' slips the incoming shot.' : actor.name + ' lands a ranged hit on ' + target.name + ' for ' + dealt + ' damage.');
          continue;
        }
      }

      if (move === 'disarm') {
        const attempt = disarmAttempt(actor, target, roll());
        actorTempo.stamina = Math.max(0, actorTempo.stamina - 13 * weapon.weight);
        actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
        actorTempo.recovery = Math.max(0.5, 0.62 / Math.max(0.48, speedRateFor(actor, actorTempo)));
        actorTempo.combo = 0;
        actorTempo.lastAction = 'disarm';
        actorTempo.totalActions += 1;
        observeAction(actor, 'disarm');
        if (attempt.success) {
          targetTempo.balance = Math.max(0, targetTempo.balance - 34);
          targetTempo.recovery = Math.max(targetTempo.recovery, 0.4);
          events.push({ type: 'disarm', actorId: actor.id, targetId: target.id, weaponId: attempt.weaponId });
          logs.push(actor.name + ' wrenches ' + getEquipment(attempt.weaponId).name + ' from ' + target.name + ' and sends it skidding across the sand.');
        } else {
          events.push({ type: 'disarm-resisted', actorId: actor.id, targetId: target.id });
          logs.push(actor.name + ' reaches for ' + target.name + '’s weapon, but the grip holds.');
        }
        continue;
      }
      const technique = move === 'technique';
      const attackMove = move === 'feint' ? 'feint' : 'strike';
      const baseCost = technique ? 22 : move === 'feint' ? 8.5 : 11;
      const comboCost = Math.max(0, actorTempo.combo) * 2.2;
      const actorDoctrine = classSkillBonuses(actor);
      const staminaEfficiency = Math.min(0.18, actorDoctrine.staminaEfficiency * 0.01);
      const techniqueEfficiency = technique ? Math.min(0.12, actorDoctrine.techniqueEfficiency * 0.01) : 0;
      const staminaCost = (baseCost * weapon.weight + comboCost) * (1 - staminaEfficiency - techniqueEfficiency);
      if (actorTempo.stamina < staminaCost + 2) {
        actorTempo.combo = 0;
        actorTempo.recovery = Math.max(0.65, actorTempo.recovery);
        actorTempo.lastAction = 'winded';
        actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
        events.push({ type: 'winded', actorId: actor.id, stamina: Math.round(actorTempo.stamina) });
        logs.push(actor.name + ' runs out of breath and has to disengage for a moment.');
        continue;
      }

      const defenderCommand = actionFor(target);
      const holdingGuard = targetTempo.guardActive || (defenderCommand && defenderCommand.move === 'guard');
      const fatigueRatio = targetTempo.stamina / Math.max(1, targetTempo.maxStamina);
      const evadeChanceNow = Math.min(0.36, evasionChance(target) * (0.45 + fatigueRatio * 0.7) * (targetTempo.balance / 100));
      if (roll() < evadeChanceNow) {
        actorTempo.lastTargetId = null;
        actorTempo.lastTargetClock = 0;
        actorTempo.lastTargetAssistUsed = false;
        actorTempo.stamina = Math.max(0, actorTempo.stamina - staminaCost * 0.38);
        actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
        actorTempo.recovery = Math.max(0.5, 0.62 / Math.max(0.48, speedRateFor(actor, actorTempo)));
        actorTempo.combo = 0;
        actorTempo.balance = Math.max(0, actorTempo.balance - 13);
        targetTempo.initiative = Math.min(1.5, targetTempo.initiative + 0.22);
        targetTempo.balance = Math.min(100, targetTempo.balance + 5);
        targetTempo.guardActive = false;
        targetTempo.pressure = Math.max(0, targetTempo.pressure - 5);
        events.push({ type: 'evade', actorId: actor.id, targetId: target.id, amount: 0 });
        logs.push(target.name + ' slips the strike with sharp footwork; ' + actor.name + ' overextends.');
        continue;
      }

      let attack;
      let techniqueEffects = null;
      if (technique) {
        attack = techniqueResult(actor, target, roll() * 4, roll());
        techniqueEffects = attack;
        usedSpecials[actor.id] = true;
      } else if (ownPlayer) {
        attack = resolvePlayerAttack(actor, target, attackMove, roll() * 4, roll());
      } else {
        const enemyStrengthPenalty = Number(actor.enemyWeakening) || 0;
        const weakened = enemyStrengthPenalty > 0 ? { ...actor, strength: Math.max(1, Number(actor.strength) - enemyStrengthPenalty) } : actor;
        const result = resolveEnemyAttack(weakened, target, holdingGuard, roll() * 4,
          holdingGuard ? (getClass(target.classId).guardBonus || 0) + classSkillBonuses(target).guardBonus : 0, 1);
        actor.enemyWeakening = 0;
        const critical = roll() < criticalChance(actor);
        attack = { damage: critical ? Math.ceil(result.damage * 1.5) : result.damage, critical, slipped: Boolean(result.slipped) };
      }
      const rawDamage = Math.max(0, Math.floor(Number(attack.damage) || 0));
      const guardBonus = holdingGuard ? (getClass(target.classId).guardBonus || 0) + classSkillBonuses(target).guardBonus : 0;
      const guardPierce = Math.min(5, Math.floor(actorDoctrine.guardPierce * 0.5));
      const guardReduction = holdingGuard && ownPlayer
        ? Math.max(0, Math.max(2, 2 + Math.floor(statValue(target, 'endurance') / 3) + guardBonus) - guardPierce)
        : 0;
      const parryChance = holdingGuard
        ? Math.max(0.035, Math.min(0.42, 0.04 + (statValue(target, 'technique') + statValue(target, 'reflexes')) * 0.012
          + guardBonus * 0.025 + Math.min(0.08, classSkillBonuses(target).parry * 0.008)
          + targetTempo.balance * 0.0012 - actorTempo.pressure * 0.0008))
        : 0;
      const parried = holdingGuard && roll() < parryChance;
      const targetPairKey = chained ? chainPairKeys.get(target.id) : null;
      const actorPairKey = chained ? chainPairKeys.get(actor.id) : null;
      const exposedOpening = Boolean(chained && ownPlayer && targetPairKey
        && Number(chainState.exposedPairs[targetPairKey]) > chainClock);
      const priorPairTarget = actorPairKey ? chainState.pairTargets[actorPairKey] : null;
      const coordinatedStrike = Boolean(chained && priorPairTarget
        && priorPairTarget.partnerId === actor.id
        && priorPairTarget.targetId === target.id
        && Number(priorPairTarget.expiresAt) > chainClock);
      const chainBonus = (exposedOpening ? 2 : 0) + (coordinatedStrike ? 2 : 0);
      const bondedSupportPartner = all.filter((ally) => ally.id !== actor.id && alive(ally)
        && factionFor(ally) === factionFor(actor) && workingTempo[ally.id].lastTargetId === target.id
        && !workingTempo[ally.id].lastTargetAssistUsed
        && chainClock - workingTempo[ally.id].lastTargetClock <= 4).map((ally) => {
        const bond = actor.bonds.find((entry) => entry && entry.partnerId === ally.id);
        const reciprocal = ally.bonds.find((entry) => entry && entry.partnerId === actor.id);
        return { ally, bonus: bondCombatSupportBonus(bond, reciprocal, ally.hp / Math.max(1, ally.maxHp)) };
      }).filter((entry) => entry.bonus > 0).sort((a, b) => b.bonus - a.bonus)[0] || null;
      const bondedSupport = bondedSupportPartner ? bondedSupportPartner.bonus : 0;
      const dealt = parried ? 0 : Math.max(0, rawDamage - guardReduction) + chainBonus + bondedSupport;
      if (dealt > 0 && exposedOpening) delete chainState.exposedPairs[targetPairKey];
      if (dealt > 0 && coordinatedStrike) delete chainState.pairTargets[actorPairKey];
      if (chained && actorPairKey) {
        const chainPartner = chainPartners.get(actor.id);
        if (chainPartner) chainState.pairTargets[actorPairKey] = {
          targetId: target.id, partnerId: chainPartner.id, expiresAt: chainClock + 3.5
        };
      }
      const targetHpBefore = target.hp;
      target.hp = Math.max(0, target.hp - dealt);
      if (bondedSupport > 0 && dealt > 0) {
        bondedSupportPartner.ally && (workingTempo[bondedSupportPartner.ally.id].lastTargetAssistUsed = true);
        events.push({ type: 'bond-assist', actorId: actor.id, targetId: target.id, amount: bondedSupport });
        logs.push(actor.name + ' follows the opening created by a trusted ally for +' + bondedSupport + ' coordinated damage.');
      }
      if (techniqueEffects && Number(techniqueEffects.healing) > 0) actor.hp = Math.min(actor.maxHp, actor.hp + Math.floor(techniqueEffects.healing));
      if (techniqueEffects && Number(techniqueEffects.guardBonus) > 0) {
        actorTempo.guardActive = true;
        actorTempo.guardTime = Math.max(actorTempo.guardTime, 0.7);
      }
      if (techniqueEffects && Number(techniqueEffects.weaken) > 0) target.enemyWeakening = Math.max(Number(target.enemyWeakening) || 0, Number(techniqueEffects.weaken));
      actorTempo.stamina = Math.max(0, actorTempo.stamina - staminaCost);
      actorTempo.initiative = Math.max(0, actorTempo.initiative - 1);
      actorTempo.totalActions += 1;
      actorTempo.lastTargetId = dealt > 0 ? target.id : null;
      actorTempo.lastTargetClock = dealt > 0 ? chainClock : 0;
      actorTempo.lastTargetAssistUsed = false;
      actorTempo.lastAction = move;
      observeAction(actor, move);
      actorTempo.recovery = Math.max(0.18, (technique ? 0.9 : move === 'feint' ? 0.42 : 0.55) * weapon.weight
        / Math.max(0.48, speedRateFor(actor, actorTempo)) - Math.min(0.22, actorTempo.combo * 0.045));
      if (dealt > 0 && !parried) {
        actorTempo.combo = Math.min(5, actorTempo.combo + 1);
        actorTempo.pressure = Math.min(100, actorTempo.pressure + 5);
        targetTempo.balance = Math.max(0, targetTempo.balance - Math.min(48,
          dealt * 2.2 + statValue(actor, 'strength') * 0.8 + Math.min(18, actorDoctrine.balanceDamage * 1.5)));
        targetTempo.pressure = Math.min(100, targetTempo.pressure + dealt * 1.4 + Math.min(18, actorDoctrine.pressure * 0.9));
        targetTempo.guardActive = false;
        targetTempo.guardTime = 0;
        if (targetTempo.balance < 24) {
          targetTempo.recovery = Math.max(targetTempo.recovery, 0.5);
          targetTempo.initiative = Math.max(0, targetTempo.initiative - 0.25);
          events.push({ type: 'stagger', actorId: actor.id, targetId: target.id, amount: dealt });
          logs.push(target.name + ' staggers under the impact and loses their footing.');
        }
      } else {
        actorTempo.combo = 0;
        targetTempo.balance = Math.min(100, targetTempo.balance + 3);
        if (parried) {
          actorTempo.recovery = Math.max(actorTempo.recovery, 0.75);
          actorTempo.balance = Math.max(0, actorTempo.balance - 22);
          events.push({ type: 'parry', actorId: target.id, targetId: actor.id, amount: 0 });
          logs.push(target.name + ' parries and interrupts ' + actor.name + ' before the next attack.');
          const riposteDamage = Math.min(8, Math.floor(classSkillBonuses(target).riposte * 0.6));
          if (riposteDamage > 0 && alive(actor)) {
            const beforeRiposte = actor.hp;
            actor.hp = Math.max(0, actor.hp - riposteDamage);
            damage.push({
              sourceId: target.id, targetId: actor.id, amount: riposteDamage,
              side: ownPlayer ? 'enemies' : 'players',
              sourceFactionId: factionFor(target), targetFactionId: factionFor(actor), riposte: true
            });
            events.push({ type: 'school-riposte', actorId: target.id, targetId: actor.id, amount: riposteDamage });
            logs.push(target.name + ' answers with a trained riposte for ' + riposteDamage + ' damage.');
            if (actor.hp <= 0 && beforeRiposte > 0) events.push({ type: 'fall', actorId: target.id, targetId: actor.id, amount: riposteDamage, riposte: true });
          }
        }
      }
      damage.push({
        sourceId: actor.id, targetId: target.id, amount: dealt, side: ownPlayer ? 'players' : 'enemies',
        sourceFactionId: factionFor(actor), targetFactionId: factionFor(target),
        critical: Boolean(attack.critical), parried, guarded: holdingGuard,
        chainOpening: dealt > 0 && exposedOpening, chainCoordination: dealt > 0 && coordinatedStrike
      });
      if (dealt > 0) applyChainedSpill(actor, target, dealt, ownPlayer ? 'players' : 'enemies');
      if (dealt > 0 && exposedOpening) {
        events.push({ type: 'chain-opening', actorId: actor.id, targetId: target.id, amount: 2 });
        logs.push('The taut chain leaves ' + target.name + ' exposed to a coordinated follow-up (+2 damage).');
      }
      if (dealt > 0 && coordinatedStrike) {
        events.push({ type: 'chain-coordination', actorId: actor.id, targetId: target.id, amount: 2 });
        logs.push(actor.name + ' and their chained partner synchronize the attack (+2 damage).');
      }
      const eventType = parried ? 'parried' : holdingGuard && dealt === 0 ? 'blocked' : move === 'feint' ? 'feint-hit' : technique ? 'technique-hit' : 'hit';
      events.push({ type: eventType, actorId: actor.id, targetId: target.id, amount: dealt, critical: Boolean(attack.critical), combo: actorTempo.combo, stamina: Math.round(actorTempo.stamina) });
      if (dealt > 0) logs.push(actor.name + ' ' + (move === 'feint' ? 'feints into' : 'strikes') + ' ' + target.name + ' for ' + dealt + ' damage.'
        + (attack.critical ? ' Critical impact!' : '') + (holdingGuard ? ' Their guard absorbs ' + guardReduction + '.' : ''));
      if (target.hp <= 0 && targetHpBefore > 0) {
        events.push({ type: 'fall', actorId: actor.id, targetId: target.id, amount: dealt });
      }
    }

    const playerStanding = players.filter(alive);
    const opponentStanding = opponents.filter(alive);
    const outcome = !playerStanding.length ? 'enemies_win' : !opponentStanding.length ? 'players_win' : 'ongoing';
    const titanDefeatedByPlayer = events.some((event) => event.type === 'fall' && event.targetId === 'grand-crucible-central-titan' && playerIds.has(event.actorId));
    workingTempo.engagements = engagements;
    workingTempo.specialUsed = usedSpecials;
    workingTempo.clock = chainClock;
    if (chained) workingTempo.chainState = chainState;
    return {
      ok: true,
      players,
      enemies: opponents,
      tempo: workingTempo,
      events,
      logs,
      damage,
      outcome,
      titanDefeatedByPlayer,
      specialUsed: usedSpecials,
      chariotState,
      clock: chainClock
    };
  }

  function resolveTeamRound(playerFighters, enemies, playerActions = {}, random = Math.random, specialUsed = {}, options = {}) {
    if (!Array.isArray(playerFighters) || !Array.isArray(enemies) || !playerFighters.length || !enemies.length) {
      return { ok: false, reason: 'invalid-teams', players: [], enemies: [], logs: [], outcome: 'invalid' };
    }
    const rng = typeof random === 'function' ? random : Math.random;
    const roll = () => {
      const value = Number(rng());
      return Math.max(0, Math.min(0.999999, Number.isFinite(value) ? value : 0.5));
    };
    const players = playerFighters.map((fighter) => ({ ...fighter, hp: Math.max(0, Number(fighter.hp) || 0), bonds: Array.isArray(fighter.bonds) ? fighter.bonds : [], rangedState: createRangedState(fighter) }));
    const hasRangedCombatant = players.some((fighter) => { const weapon = getEquipment(fighter.gear && fighter.gear.weapon); return weapon && ['bow', 'crossbow'].includes(weapon.weaponType); });
    const opponents = enemies.map((enemy) => {
      const enemyClass = getClass(enemy && enemy.classId);
      const defaultWeapon = enemyClass && Object.values(EQUIPMENT).find((item) => item.slot === 'weapon' && item.classes.includes(enemy.classId));
      return {
      ...enemy,
      gear: enemy && enemy.gear && typeof enemy.gear === 'object' ? { ...enemy.gear } : (defaultWeapon ? { weapon: defaultWeapon.id } : {}),
      hp: Math.max(0, Number(enemy.hp) || 0),
      maxHp: Math.max(1, Number(enemy.maxHp) || Number(enemy.hp) || 1),
      strength: Math.max(1, Number(enemy.strength) || 1),
      defense: Math.max(0, Number(enemy.defense) || 0),
      rangeBand: Math.max(1, Math.min(4, Math.floor(Number(enemy.rangeBand) || (hasRangedCombatant ? 2 : 1))))
    };
    });
    const logs = [];
    const damage = [];
    const usedSpecials = { ...specialUsed };
    const config = options && typeof options === 'object' ? options : {};
    const arenaWeapons = Array.isArray(config.arenaWeapons) ? config.arenaWeapons.filter((item) => item && getEquipment(item.weaponId) && ['weapon', 'offhandWeapon'].includes(getEquipment(item.weaponId).slot)).map((item) => ({ ...item })) : [];
    const variant = ['chained', 'chariots'].includes(config.variant) ? config.variant : null;
    const chariotDefaults = variant === 'chariots' ? createChariotState(players.map((fighter) => fighter.id), opponents.map((enemy) => enemy.id)) : null;
    const chariotState = variant === 'chariots'
      ? {
          ...chariotDefaults,
          ...(config.chariotState || {}),
          players: { ...chariotDefaults.players, ...(config.chariotState && config.chariotState.players || {}) },
          enemies: { ...chariotDefaults.enemies, ...(config.chariotState && config.chariotState.enemies || {}) },
          track: { ...chariotDefaults.track, ...(config.chariotState && config.chariotState.track || {}) }
        }
      : null;
    const chariotRound = Math.max(1, Math.floor(Number(config.round) || 1));
    const chariotLog = [];
    const clampChariot = (cart) => {
      cart.integrity = Math.max(0, Math.min(100, Math.floor(Number(cart.integrity) || 0)));
      cart.horseStamina = Math.max(0, Math.min(100, Math.floor(Number(cart.horseStamina) || 0)));
      cart.handling = Math.max(0, Math.min(100, Math.floor(Number(cart.handling) || 0)));
      cart.speed = Math.max(0, Math.min(5, Math.floor(Number(cart.speed) || 0)));
      cart.disabled = cart.integrity <= 0;
      if (cart.disabled) cart.speed = 0;
    };
    const maneuver = (cart, action, label, targetCart, targetDriver, sourceDriver) => {
      if (!cart || cart.disabled) return;
      if (cart.overturned) {
        if (action === 'right-chariot') {
          cart.overturned = false;
          cart.speed = 0;
          cart.handling = Math.min(100, cart.handling + 10);
          if (sourceDriver && sourceDriver.hp > 0) sourceDriver.hp = Math.max(0, sourceDriver.hp - 4);
          chariotLog.push(label + ' rights the overturned chariot; the driver takes 4 damage climbing back aboard.');
        }
        return;
      }
      if (action === 'steer') {
        cart.speed = Math.max(0, cart.speed - 1);
        const supportRole = cart.crew && cart.crew.supportRole;
        const guardAssist = supportRole === 'shield-guard' ? 5 : supportRole === 'spotter' ? 2 : 0;
        cart.handling = Math.min(100, cart.handling + 18 + guardAssist);
        cart.horseStamina = Math.max(0, cart.horseStamina - 3);
        chariotLog.push(label + ' steers wide, sacrificing speed to improve control.');
      } else if (action === 'brake') {
        cart.speed = Math.max(0, cart.speed - 2);
        cart.handling = Math.min(100, cart.handling + 12);
        cart.horseStamina = Math.min(100, cart.horseStamina + 8);
        chariotLog.push(label + ' checks the reins and brakes; the horses regain their breath.');
      } else if (action === 'charge' && cart.horseStamina < 12) {
        cart.speed = Math.max(0, cart.speed - 1);
        cart.horseStamina = Math.min(100, cart.horseStamina + 4);
        chariotLog.push(label + ' cannot charge: the horses are spent and need to recover.');
      } else if (action === 'charge' && cart.horseStamina >= 12) {
        const horseTeam = cart.horses || { endurance: 50, speed: 50, strength: 50, temperament: 50, bond: 50 };
        const track = chariotState.track || { id: 'packed-sand', grip: 80, firmness: 80, ruts: 10 };
        const supportRole = cart.crew && cart.crew.supportRole;
        const speedGain = Math.max(1, Math.min(3, 1 + Math.floor(horseTeam.speed / 40) - (track.id === 'deep-sand' ? 1 : 0)));
        const staminaCost = Math.max(8, 18 - Math.floor(horseTeam.endurance / 10) + (track.id === 'deep-sand' ? 3 : 0));
        cart.speed = Math.min(5, cart.speed + speedGain);
        cart.horseStamina = Math.max(0, cart.horseStamina - staminaCost);
        cart.handling = Math.max(0, cart.handling - Math.max(4, 12 - Math.floor(horseTeam.temperament / 15) - Math.floor(horseTeam.bond / 30) + (track.ruts > 60 ? 5 : 0) + (track.grip < 45 ? 4 : 0)));
        if (targetCart && !targetCart.disabled && !targetCart.overturned) {
          const supportImpact = supportRole === 'archer' ? 2 : 0;
          const impact = Math.max(4, cart.speed * 5 + Math.floor(cart.handling / 20) + Math.floor(horseTeam.strength / 25) + Math.floor(track.firmness / 35) + supportImpact);
          targetCart.integrity = Math.max(0, targetCart.integrity - impact);
          targetCart.handling = Math.max(0, targetCart.handling - 8);
          if (targetDriver && targetDriver.hp > 0) {
            const impactDamage = Math.max(2, Math.floor(impact / 4));
            targetDriver.hp = Math.max(0, targetDriver.hp - impactDamage);
            damage.push({ sourceId: sourceDriver && sourceDriver.id || 'chariot', targetId: targetDriver.id, amount: impactDamage, side: cart === chariotState.players ? 'players' : 'enemies', chariotImpact: true });
            chariotLog.push(label + ' crashes into the opposing chariot for ' + impact + ' vehicle damage; ' + targetDriver.name + ' takes ' + impactDamage + ' impact damage.');
          } else chariotLog.push(label + ' crashes into the opposing chariot for ' + impact + ' vehicle damage.');
          clampChariot(targetCart);
          const targetHorses = targetCart.horses || { temperament: 50, bond: 50 };
          const overturnRisk = Math.max(0.01, 0.04 + cart.speed * 0.025 + Math.max(0, 50 - cart.handling) * 0.002 - Math.floor(targetHorses.temperament / 35) * 0.005 - Math.floor(targetHorses.bond / 25) * 0.004);
          if (roll() < overturnRisk) {
            targetCart.overturned = true;
            targetCart.speed = 0;
            targetCart.integrity = Math.max(0, targetCart.integrity - 12);
            if (targetDriver && targetDriver.hp > 0) {
              targetDriver.hp = Math.max(0, targetDriver.hp - 6);
              damage.push({ sourceId: sourceDriver && sourceDriver.id || 'chariot', targetId: targetDriver.id, amount: 6, side: cart === chariotState.players ? 'players' : 'enemies', chariotImpact: true });
            }
            chariotLog.push('The impact overturns the opposing chariot! Its driver is thrown from the platform.');
            clampChariot(targetCart);
          }
        } else {
          chariotLog.push(label + ' surges forward in a charging run, building speed for the next collision.');
        }
        const crewSafety = supportRole === 'shield-guard' ? 0.008 : supportRole === 'spotter' ? 0.004 : 0;
        const trackRisk = track.id === 'rutted-sand' ? 0.018 : track.id === 'damp-sand' ? 0.022 : track.id === 'deep-sand' ? 0.01 : 0;
        const ownRisk = Math.max(0.005, 0.02 + cart.speed * 0.018 + Math.max(0, 35 - cart.handling) * 0.002 - Math.floor(horseTeam.temperament / 30) * 0.004 - Math.floor(horseTeam.bond / 25) * 0.003 - crewSafety + trackRisk);
        if (roll() < ownRisk) {
          cart.overturned = true;
          cart.speed = 0;
          cart.integrity = Math.max(0, cart.integrity - 18);
          if (sourceDriver && sourceDriver.hp > 0) {
            sourceDriver.hp = Math.max(0, sourceDriver.hp - 8);
            damage.push({ sourceId: 'chariot-overturn', targetId: sourceDriver.id, amount: 8, side: cart === chariotState.players ? 'enemies' : 'players', chariotImpact: true });
          }
          chariotLog.push(label + ' loses control and overturns! The driver is thrown hard into the sand.');
        } else chariotLog.push(label + ' drives the chariot into a full-speed charge.');
      } else {
        cart.speed = Math.max(0, cart.speed - 1);
        cart.horseStamina = Math.min(100, cart.horseStamina + 5);
        cart.handling = Math.min(100, cart.handling + 2);
      }
      clampChariot(cart);
    };
    if (chariotState) {
      let playerDriver = players.find((fighter) => fighter.id === chariotState.players.driverId) || players[0];
      let enemyDriver = opponents.find((enemy) => enemy.id === chariotState.enemies.driverId) || opponents[0];
      if (!playerDriver || playerDriver.hp <= 0) {
        playerDriver = players.find((fighter) => fighter.hp > 0 && !fighter.fallen) || null;
        chariotState.players.driverId = playerDriver ? playerDriver.id : null;
        if (playerDriver) chariotLog.push(playerDriver.name + ' takes the reins after the previous driver falls.');
      }
      if (!enemyDriver || enemyDriver.hp <= 0) {
        enemyDriver = opponents.find((enemy) => enemy.hp > 0) || null;
        chariotState.enemies.driverId = enemyDriver ? enemyDriver.id : null;
        if (enemyDriver) chariotLog.push(enemyDriver.name + ' takes control of the opposing reins.');
      }
      const crewRoleFor = (fighter) => {
        const weapon = getEquipment(fighter && fighter.gear && fighter.gear.weapon);
        const weaponType = weapon && weapon.weaponType;
        if (weaponType === 'bow' || weaponType === 'crossbow') return 'archer';
        if (['murmillo', 'secutor', 'provocator'].includes(fighter && fighter.classId)) return 'shield-guard';
        return 'spotter';
      };
      chariotState.players.crew = { driverId: chariotState.players.driverId, supportId: players.find((fighter) => fighter.id !== chariotState.players.driverId && fighter.hp > 0)?.id || null, supportRole: crewRoleFor(players.find((fighter) => fighter.id !== chariotState.players.driverId && fighter.hp > 0)) };
      chariotState.enemies.crew = { driverId: chariotState.enemies.driverId, supportId: opponents.find((fighter) => fighter.id !== chariotState.enemies.driverId && fighter.hp > 0)?.id || null, supportRole: crewRoleFor(opponents.find((fighter) => fighter.id !== chariotState.enemies.driverId && fighter.hp > 0)) };
      const driverAction = playerActions && playerActions[playerDriver && playerDriver.id];
      const requestedManeuver = typeof driverAction === 'string' ? driverAction : driverAction && driverAction.move;
      const validManeuvers = ['steer', 'charge', 'brake', 'right-chariot'];
      const playerManeuver = validManeuvers.includes(requestedManeuver) ? requestedManeuver : 'hold';
      const enemyManeuver = chariotRound % 3 === 0 && chariotState.enemies.horseStamina >= 12 ? 'charge' : chariotState.enemies.handling < 30 ? 'steer' : 'hold';
      maneuver(chariotState.players, playerManeuver, playerDriver ? playerDriver.name : 'The ludus driver', chariotState.enemies, enemyDriver, playerDriver);
      maneuver(chariotState.enemies, enemyManeuver, enemyDriver ? enemyDriver.name : 'The opposing driver', chariotState.players, playerDriver, enemyDriver);
      clampChariot(chariotState.players);
      clampChariot(chariotState.enemies);
      chariotLog.push('Track · ' + chariotState.track.name + ' (grip ' + chariotState.track.grip + ', firmness ' + chariotState.track.firmness + ', ruts ' + chariotState.track.ruts + '). Crew roles · Ludus ' + (chariotState.players.crew && chariotState.players.crew.supportRole || 'none') + ', opponents ' + (chariotState.enemies.crew && chariotState.enemies.crew.supportRole || 'none') + '.');
      chariotLog.push('Chariots · Ludus ' + chariotState.players.integrity + '% integrity, horses ' + chariotState.players.horseStamina + '% stamina, speed ' + chariotState.players.speed + '/5' + (chariotState.players.overturned ? ', overturned' : chariotState.players.disabled ? ', disabled' : '') + ' · Opponents ' + chariotState.enemies.integrity + '% integrity, horses ' + chariotState.enemies.horseStamina + '% stamina, speed ' + chariotState.enemies.speed + '/5' + (chariotState.enemies.overturned ? ', overturned' : chariotState.enemies.disabled ? ', disabled' : '') + '.');
    }
    if (config.crowdWeapons && arenaWeapons.length === 0 && roll() < 0.28) {
      const publicWeapons = Object.values(EQUIPMENT).filter((item) => ['weapon', 'offhandWeapon'].includes(item.slot));
      const tossed = publicWeapons[Math.floor(roll() * publicWeapons.length)];
      if (tossed) {
        arenaWeapons.push({ id: 'crowd-' + Math.floor(roll() * 1e9).toString(36), weaponId: tossed.id, source: 'crowd' });
        logs.push('A weapon tumbles from the stands and lands in the sand: ' + tossed.name + '.');
      }
    }
    const dropWeapons = (owner, source) => {
      if (!owner || !owner.gear) return;
      for (const slot of ['weapon', 'offhandWeapon']) {
        const weaponId = owner.gear[slot];
        if (!weaponId || !getEquipment(weaponId)) continue;
        if (!arenaWeapons.some((item) => item.weaponId === weaponId)) {
          arenaWeapons.push({ id: 'fallen-' + owner.id + '-' + slot + '-' + weaponId, weaponId, source, ownerId: owner.id, slot });
        }
        delete owner.gear[slot];
      }
    };
    const livingPlayers = () => players.filter((fighter) => fighter.hp > 0 && !fighter.fallen);
    const livingEnemies = () => opponents.filter((enemy) => enemy.hp > 0);
    const chainedTargets = new Map();
    const chainedExposed = new Set();
    const retreatedTargets = new Set();

    for (const fighter of players) {
      if (fighter.hp <= 0 || fighter.fallen || !livingEnemies().length) continue;
      const livingTargets = livingEnemies();
      const requested = playerActions && playerActions[fighter.id];
      const requestedMove = typeof requested === 'string' ? requested : requested && requested.move;
      const requestedTarget = requested && typeof requested === 'object' ? requested.targetId : null;
      if (chariotState && fighter.id === chariotState.players.driverId && ['steer', 'charge', 'brake', 'right-chariot'].includes(requestedMove)) {
        logs.push(fighter.name + ' takes the reins: ' + requestedMove.replace('-', ' ') + '.');
        continue;
      }
      const target = livingTargets.find((enemy) => enemy.id === requestedTarget) || livingTargets.slice().sort((a, b) => (a.hp / Math.max(1, a.maxHp || a.hp)) - (b.hp / Math.max(1, b.maxHp || b.hp)))[0];
      const ranged = fighter.rangedState;
      const rangedWeapon = getEquipment(fighter.gear && fighter.gear.weapon);
      const rangedType = rangedWeapon && rangedWeapon.weaponType;
      const maxRangedBand = rangedType === 'crossbow' ? 4 : 3;
      const inRangedBand = rangedType === 'bow' ? target.rangeBand >= 1 && target.rangeBand <= 3 : rangedType === 'crossbow' ? target.rangeBand >= 1 && target.rangeBand <= 4 : false;
      const autoRangedMove = rangedType
        ? !inRangedBand ? (target.rangeBand > maxRangedBand ? 'advance' : 'retreat')
          : rangedType === 'crossbow' && !ranged.loaded ? (ranged.ammo > 0 ? 'reload' : 'strike')
            : ranged.ammo > 0 ? 'shoot' : 'strike'
        : target.rangeBand > 1 ? 'advance' : chooseAutonomousMove(fighter, target, Boolean(usedSpecials[fighter.id]), null);
      const move = ['strike', 'feint', 'technique', 'guard', 'disarm', 'pickup', 'chain-yank', 'shoot', 'reload', 'advance', 'retreat'].includes(requestedMove) && (requestedMove !== 'chain-yank' || variant === 'chained')
        ? requestedMove : autoRangedMove;
      const combatClass = getClass(fighter.classId);
      const skills = classSkillBonuses(fighter);
      let guarding = false;
      let guardBonus = (combatClass.guardBonus || 0) + skills.guardBonus;
      let healing = 0;
      let weaken = 0;
      let dealt = 0;
      if (move === 'chain-yank' && variant === 'chained') {
        const targetIndex = opponents.indexOf(target);
        const linked = opponents.find((enemy) => enemy.id !== target.id && enemy.hp > 0 && Math.floor(opponents.indexOf(enemy) / 2) === Math.floor(targetIndex / 2));
        if (linked) {
          chainedExposed.add(target.id);
          chainedExposed.add(linked.id);
          logs.push(fighter.name + ' hauls the chain taut, pulling ' + target.name + ' and ' + linked.name + ' off balance. The next allied strike against either gains +2 damage.');
        } else {
          logs.push(fighter.name + ' yanks the chain, but no living partner is close enough to exploit the opening.');
        }
      } else if (move === 'pickup') {
        const requestedWeapon = requested && typeof requested === 'object' ? requested.weaponId : null;
        const index = arenaWeapons.findIndex((item) => !requestedWeapon || item.id === requestedWeapon);
        const loot = index >= 0 ? arenaWeapons[index] : null;
        const item = loot && getEquipment(loot.weaponId);
        if (!item || !canEquip(fighter, item.id)) {
          logs.push(fighter.name + ' cannot use a weapon from the sand.');
        } else {
          fighter.gear = { ...(fighter.gear || {}) };
          const slot = item.slot === 'offhandWeapon'
            ? canEquip(fighter, item.id) && !fighter.gear.offhandWeapon ? 'offhandWeapon' : null
            : item.slot === 'weapon' ? 'weapon' : null;
          if (!slot) logs.push(fighter.name + ' cannot fit that weapon to their fighting style.');
          else {
            if (slot === 'weapon' && fighter.gear.weapon) {
              const oldWeapon = fighter.gear.weapon;
              if (getEquipment(oldWeapon) && !arenaWeapons.some((entry) => entry.weaponId === oldWeapon)) arenaWeapons.push({ id: 'swapped-' + fighter.id + '-' + oldWeapon, weaponId: oldWeapon, source: 'swapped', ownerId: fighter.id });
            }
            fighter.gear[slot] = item.id;
            if (slot === 'weapon') {
              fighter.rangedState = null;
              fighter.rangedState = createRangedState(fighter);
            }
            arenaWeapons.splice(index, 1);
            gainCombatProficiency(fighter, item.weaponType === 'bow' ? 'bow' : item.weaponType === 'crossbow' ? 'crossbow' : item.weaponType === 'spear' ? 'spear' : 'sword', 1);
            logs.push(fighter.name + ' claims ' + item.name + ' from the sand.');
          }
        }
      } else if (move === 'disarm') {
        const disarm = disarmAttempt(fighter, target, roll());
        gainCombatProficiency(fighter, 'unarmed', 1);
        gainCombatProficiency(fighter, 'disarm', 1);
        if (disarm.success) logs.push(fighter.name + ' wrenches the ' + disarm.weaponId + ' from ' + target.name + '’s grasp.');
        else logs.push(fighter.name + ' attempts to disarm ' + target.name + (disarm.reason === 'no-weapon' ? ', but the opponent carries no weapon.' : ' but the opponent keeps their weapon.'));
      } else if (move === 'advance') {
        target.rangeBand = Math.max(1, target.rangeBand - 1);
        logs.push(fighter.name + ' advances toward ' + target.name + ', closing to ' + ['close', 'engaged', 'long', 'extreme'][target.rangeBand - 1] + ' range.');
      } else if (move === 'retreat') {
        target.rangeBand = Math.min(4, target.rangeBand + 1);
        retreatedTargets.add(target.id);
        logs.push(fighter.name + ' gives ground against ' + target.name + ', opening to ' + ['close', 'engaged', 'long', 'extreme'][target.rangeBand - 1] + ' range.');
      } else if (move === 'reload') {
        if (!ranged || ranged.weaponType !== 'crossbow' || ranged.loaded || ranged.ammo <= 0) {
          logs.push(fighter.name + ' cannot reload: the crossbow is already loaded or its bolt case is empty.');
        } else {
          ranged.loaded = true;
          logs.push(fighter.name + ' spends the round cranking and loading a heavy crossbow bolt. ' + ranged.ammo + ' bolt(s) remain.');
        }
      } else if (move === 'shoot') {
        const validBand = ranged && (ranged.weaponType === 'bow' ? target.rangeBand <= 3 : target.rangeBand >= 1 && target.rangeBand <= 4);
        if (!validBand) {
          logs.push(fighter.name + ' cannot bring the ' + (ranged && ranged.weaponType === 'crossbow' ? 'crossbow' : 'bow') + ' to bear at ' + ['close', 'engaged', 'long', 'extreme'][target.rangeBand - 1] + ' range.');
        } else if (!ranged || ranged.ammo <= 0 || (ranged.weaponType === 'crossbow' && !ranged.loaded)) {
          logs.push(fighter.name + ' has no loaded projectile and must prepare another shot.');
        } else {
          const shot = rangedDamage(fighter, target, roll() * 4, roll());
          dealt = shot.damage;
          ranged.ammo -= 1;
          if (ranged.weaponType === 'crossbow') ranged.loaded = false;
          gainCombatProficiency(fighter, ranged.weaponType === 'crossbow' ? 'crossbow' : 'bow', 1);
          target.hp = Math.max(0, target.hp - dealt);
          if (target.hp <= 0) dropWeapons(target, 'fallen');
          logs.push(fighter.name + ' fires ' + (ranged.weaponType === 'crossbow' ? 'a heavy bolt' : 'an arrow') + ' at ' + target.name + ' for ' + dealt + ' damage. ' + ranged.ammo + ' projectile(s) remain.' + (ranged.weaponType === 'crossbow' ? ' The crossbow must be cranked before another shot.' : '') + (shot.critical ? ' Critical hit!' : '') + (shot.slipped ? ' The weather drags the shot off line.' : ''));
          damage.push({ sourceId: fighter.id, targetId: target.id, amount: dealt, side: 'players', ranged: true, projectile: ranged.weaponType });
        }
      } else if (move === 'guard') {
        guarding = true;
        healing = 3 + (combatClass.guardHealing || 0) + skills.healing;
        fighter.hp = Math.min(Number(fighter.maxHp) || fighter.hp, fighter.hp + healing);
        logs.push(fighter.name + ' braces behind their guard and recovers ' + healing + ' HP.');
      } else {
        if (target.rangeBand > 1) {
          logs.push(fighter.name + ' cannot reach ' + target.name + ' with a melee attack from ' + ['close', 'engaged', 'long', 'extreme'][target.rangeBand - 1] + ' range. Advance first.');
          continue;
        }
        let attack;
        if (move === 'technique' && !usedSpecials[fighter.id]) {
          attack = techniqueResult(fighter, target, roll() * 4, roll());
          usedSpecials[fighter.id] = true;
          healing = attack.healing || 0;
          guardBonus += attack.guardBonus || 0;
          guarding = (attack.guardBonus || 0) > 0;
          weaken = attack.weaken || 0;
        } else {
          attack = resolvePlayerAttack(fighter, target, move === 'feint' ? 'feint' : 'strike', roll() * 4, roll());
        }
        const bondedAlly = fighter.bonds.some((bond) => livingPlayers().some((ally) => ally.id === bond.partnerId && ally.id !== fighter.id)
          && Number(bond.trust) >= 70 && Number(bond.respect) >= 70 && Number(bond.resentment) < 60);
        const mainWeapon = fighter.gear && fighter.gear.weapon ? EQUIPMENT[fighter.gear.weapon] : null;
        const secondaryWeapon = fighter.gear && fighter.gear.offhandWeapon ? EQUIPMENT[fighter.gear.offhandWeapon] : null;
        const weaponType = mainWeapon && mainWeapon.weaponType;
        const proficiency = weaponType === 'bow' ? 'bow'
          : weaponType === 'crossbow' ? 'crossbow'
            : weaponType === 'spear' ? 'spear'
              : secondaryWeapon && ['dual', 'sidearm'].includes(secondaryWeapon.weaponType) && ['dimachaerus', 'samurai'].includes(fighter.classId) ? 'dualWield'
                : !mainWeapon && !secondaryWeapon ? 'unarmed' : 'sword';
        gainCombatProficiency(fighter, proficiency, 1);
        dealt = Math.max(0, attack.damage + (bondedAlly ? 1 : 0));
        const chainOpening = variant === 'chained' && chainedExposed.has(target.id);
        if (chainOpening) {
          dealt += 2;
          chainedExposed.delete(target.id);
        }
        let chainCoordination = false;
        if (variant === 'chained') {
          const fighterIndex = players.indexOf(fighter);
          const partner = players.find((ally) => ally.id !== fighter.id && Math.floor(players.indexOf(ally) / 2) === Math.floor(fighterIndex / 2));
          chainCoordination = Boolean(partner && chainedTargets.get(partner.id) === target.id);
          chainedTargets.set(fighter.id, target.id);
          if (chainCoordination) dealt += 2;
        }

        target.hp = Math.max(0, target.hp - dealt);
        if (target.hp <= 0) dropWeapons(target, 'fallen');
        if (healing) fighter.hp = Math.min(Number(fighter.maxHp) || fighter.hp, fighter.hp + healing);
        logs.push(fighter.name + ' uses ' + move + ' against ' + target.name + ' for ' + dealt + ' damage.' + (attack.critical ? ' Critical hit!' : '') + (attack.slipped ? ' The footing gives way and the blow only glances.' : '') + (chainCoordination ? ' The chain pair synchronizes their strikes for +2 damage!' : '') + (chainOpening ? ' The target is caught off balance by the taut chain (+2 damage)!' : ''));
        damage.push({ sourceId: fighter.id, targetId: target.id, amount: dealt, side: 'players' });
        if (variant === 'chained' && target.hp > 0) {
          const targetIndex = opponents.indexOf(target);
          const linked = opponents.find((enemy) => enemy.id !== target.id && enemy.hp > 0 && Math.floor(opponents.indexOf(enemy) / 2) === Math.floor(targetIndex / 2));
          if (linked) {
            const spill = Math.max(1, Math.floor(dealt * 0.2));
            linked.hp = Math.max(0, linked.hp - spill);
            logs.push('The chain yanks ' + linked.name + ' into the blow for ' + spill + ' damage.');
            if (linked.hp <= 0) dropWeapons(linked, 'fallen');
          }
        }
      }
      fighter.guarding = guarding;
      fighter.guardBonus = guardBonus;
      if (weaken) target.enemyWeakening = Math.max(Number(target.enemyWeakening) || 0, weaken);
    }

    for (const enemy of opponents) {
      if (enemy.hp <= 0 || !livingPlayers().length) continue;
      // Arena loot is contested: opponents can also seize a compatible fallen or crowd-thrown weapon.
      if ((!enemy.gear || !enemy.gear.weapon) && arenaWeapons.length) {
        const lootIndex = arenaWeapons.findIndex((item) => {
          const weapon = getEquipment(item.weaponId);
          return weapon && weapon.slot === 'weapon' && canEquip(enemy, weapon.id);
        });
        if (lootIndex >= 0 && roll() < 0.65) {
          const loot = arenaWeapons.splice(lootIndex, 1)[0];
          enemy.gear = { ...(enemy.gear || {}), weapon: loot.weaponId };
          logs.push(enemy.name + ' snatches ' + getEquipment(loot.weaponId).name + ' from the sand!');
        }
      }
      const targets = livingPlayers();
      const target = targets[Math.min(targets.length - 1, Math.floor(roll() * targets.length))];
      if (enemy.rangeBand > 1) {
        if (!retreatedTargets.has(enemy.id)) enemy.rangeBand = Math.max(1, enemy.rangeBand - 1);
        logs.push(retreatedTargets.has(enemy.id)
          ? enemy.name + ' cannot close the gap before the round ends (' + ['close', 'engaged', 'long', 'extreme'][enemy.rangeBand - 1] + ' range).'
          : enemy.name + ' advances to close the distance (' + ['close', 'engaged', 'long', 'extreme'][enemy.rangeBand - 1] + ' range).');
        continue;
      }
      const enemyStrengthPenalty = (Number(enemy.enemyWeakening) || 0) + (enemy.disarmedWeapon ? 2 : 0);
      const weakenedEnemy = enemyStrengthPenalty > 0
        ? { ...enemy, strength: Math.max(1, Number(enemy.strength) - enemyStrengthPenalty) }
        : enemy;
      const counter = resolveEnemyAttack(weakenedEnemy, target, Boolean(target.guarding), roll() * 4, Number(target.guardBonus) || 0, roll());
      let received = counter.damage;
      target.hp = Math.max(0, target.hp - received);
      logs.push(enemy.name + ' attacks ' + target.name + ' for ' + received + ' damage.' + (counter.evaded ? ' The blow is evaded.' : '') + (counter.slipped ? ' They lose their footing mid-swing.' : ''));
      damage.push({ sourceId: enemy.id, targetId: target.id, amount: received, side: 'enemies', evaded: counter.evaded });
      if (variant === 'chained') {
        const index = players.indexOf(target);
        const linked = players.find((ally) => ally.hp > 0 && players.indexOf(ally) !== index && Math.floor(players.indexOf(ally) / 2) === Math.floor(index / 2));
        if (linked && received > 0) {
          const spill = Math.max(1, Math.floor(received * 0.2));
          linked.hp = Math.max(0, linked.hp - spill);
          logs.push('The chain drags ' + linked.name + ' into the impact for ' + spill + ' damage.');
          damage.push({ sourceId: enemy.id, targetId: linked.id, amount: spill, side: 'enemies', chained: true });
        }
      }
      if (target.hp <= 0) dropWeapons(target, 'fallen');
    }

    for (const fighter of players) {
      delete fighter.guarding;
      delete fighter.guardBonus;
      if (fighter.hp <= 0) dropWeapons(fighter, 'fallen');
    }
    for (const enemy of opponents) delete enemy.enemyWeakening;
    const outcome = livingPlayers().length === 0 ? 'enemies_win' : livingEnemies().length === 0 ? 'players_win' : 'ongoing';
    if (chariotState) logs.unshift(...chariotLog);
    return { ok: true, players, enemies: opponents, logs, damage, outcome, specialUsed: usedSpecials, arenaWeapons, chariotState };
  }

  return Object.freeze({
    MODES,
    CLASSES,
    BIRTHRIGHTS,
    getBirthright,
    rollBirthright,
    COMBAT_FORMATS,
    createRivalHouses,
    normalizeRivalHouses,
    advanceRivalHouses,
    createWeeklyArenaOpportunities,
    createCustomCombatFormat,
    getCombatFormat,
    createCombatSides,
    resolveTeamRound,
    resolveFreeForAllRound,
    resolveContinuousCombatFrame,
    createRangedState,
    rangedDamage,
    createChariotState,
    PERSONALITY_FIELDS,
    MOTIVATIONS,
    createGladiatorProfile,
    applyGladiatorEvent,
    REGIONS,
    POLITICAL_OFFICES,
    POLITICAL_ISSUES,
    GEAR,
    EQUIPMENT,
    COMBAT_PROFICIENCIES,
    combatMasteryRank,
    normalizeCombatProficiencies,
    gainCombatProficiency,
    disarmAttempt,
    DOCTORE_SKILLS,
    FIGHTER_STAT_FIELDS,
    UPGRADES,
    MARKET_ITEMS,
    LANISTA_SKILLS,
    lanistaSkillUnlock,
    CLASS_SKILL_TREES,
    SCHOOL_TREE_NODE_COUNT,
    getClass,
    startingMaxHp,
    rollWandererEncounter,
    getRegion,
    isRegionUnlocked,
    marketCost,
    gearCost,
    getEquipment,
    canEquip,
    equipmentBonuses,
    doctoreEffects,
    doctoreSkillUnlock,
    doctoreDailyExperience,
    politicalPlatformSupport,
    politicalEffects,
    crowdFavor,
    marketStock,
    criticalChance,
    evasionChance,
    weatherEvasionChance,
    classSkillBonuses,
    classSkillUnlock,
    crossSchoolDiscipline,
    fighterDefense,
    statValue,
    createScar,
    rehabilitateScar,
    ACUTE_INJURY_TYPES,
    createAcuteInjury,
    normalizeAcuteInjury,
    mergeAcuteInjuries,
    treatAcuteInjury,
    recoverAcuteInjury,
    resolveDailyBond,
    normalizeBond,
    applyBondEvent,
    playerDamage,
    resolvePlayerAttack,
    techniqueResult,
    classMasteryRank,
    normalizeMentorshipRecord,
    advanceMentorship,
    normalizeCareerHistory,
    appendCareerEvent,
    getMode,
    createEnemy,
    upgradeCost,
    dailyRecovery,
    maxRosterCapacity,
    dailyKitchenProvision,
    arenaEntryCost,
    dailyExperience,
    remainingInjuryDays,
    dailyGrain,
    betweenBoutHealing,
    enemyDamage,
    resolveEnemyAttack,
    chooseAutonomousMove,
    dailyTrainingExperience,
    bondTrainingMultiplier,
    bondMoraleAdjustment,
    bondCombatSupportBonus,
    resolveCourtyardRoutines,
    resolveCourtyardDaySchedule,
    DAILY_HOUSE_ORDER_IDS,
    normalizeWeeklyAgenda,
    resolveDailyHouseOrder,
    nextDailyHouseOrder,
    hasManualControl,
    boutReward,
    boutRenown
  });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = LudusCore;
if (typeof window !== 'undefined') window.LudusCore = LudusCore;
