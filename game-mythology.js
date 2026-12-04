/*
 * Blood & Laurel — Roman religion and legendary event engine.
 * Pure functions only: the caller owns persistence, money, UI and event delivery.
 */
'use strict';

const LudusMythology = (() => {
  const DEITIES = Object.freeze({
    jupiter: { id: 'jupiter', name: 'Jupiter', sphere: 'Oaths, authority, storms, public order', favors: ['keep_oath', 'public_duty', 'fair_judgment'], displeasedBy: ['perjury', 'broken_vow', 'sacrilege'], tension: ['juno'], blessing: { renown: 0.04 }, burden: { politicsRisk: 0.03 } },
    juno: { id: 'juno', name: 'Juno', sphere: 'Marriage, women, family and civic protection', favors: ['protect_household', 'honor_family', 'protect_women'], displeasedBy: ['betray_household', 'abuse_dependents'], tension: ['venus'], blessing: { morale: 2 }, burden: { morale: -2 } },
    minerva: { id: 'minerva', name: 'Minerva', sphere: 'Wisdom, crafts, strategy and skilled work', favors: ['study', 'train_tactics', 'craft_quality'], displeasedBy: ['wasteful_pride', 'neglect_training'], tension: [], blessing: { trainingXp: 0.05 }, burden: { trainingXp: -0.04 } },
    mars: { id: 'mars', name: 'Mars', sphere: 'War, courage, discipline and the protection of Rome', favors: ['train_combat', 'protect_comrades', 'honorable_victory'], displeasedBy: ['cowardice', 'betray_comrade', 'needless_cruelty'], tension: ['venus'], blessing: { fighterDiscipline: 1 }, burden: { injuryRisk: 0.03 } },
    venus: { id: 'venus', name: 'Venus', sphere: 'Desire, lineage, prosperity and reconciliation', favors: ['reconcile', 'honor_lineage', 'public_generosity'], displeasedBy: ['betrayal', 'humiliate_guest'], tension: ['mars', 'juno'], blessing: { recruitmentAppeal: 0.04 }, burden: { loyaltyRisk: 0.03 } },
    mercury: { id: 'mercury', name: 'Mercury', sphere: 'Trade, travel, messages, luck and exchange', favors: ['honest_trade', 'aid_traveler', 'pay_debt'], displeasedBy: ['cheat_merchant', 'break_contract'], tension: [], blessing: { marketDiscount: 0.04 }, burden: { marketSurcharge: 0.04 } },
    apollo: { id: 'apollo', name: 'Apollo', sphere: 'Healing, prophecy, music and purification', favors: ['treat_wounded', 'purify', 'support_music'], displeasedBy: ['neglect_wounded', 'pollute_shrine'], tension: ['diana'], blessing: { recovery: 1 }, burden: { recovery: -1 } },
    diana: { id: 'diana', name: 'Diana', sphere: 'Wilderness, hunting, animals and boundaries', favors: ['respect_beasts', 'protect_wildlife', 'hunt_cleanly'], displeasedBy: ['wasteful_hunt', 'break_sanctuary'], tension: ['apollo'], blessing: { beastDefense: 1 }, burden: { beastDamageTaken: 1 } },
    ceres: { id: 'ceres', name: 'Ceres', sphere: 'Grain, harvest, fertility and the plebs', favors: ['feed_household', 'fair_grain_trade', 'aid_poor'], displeasedBy: ['waste_food', 'hoard_during_famine'], tension: [], blessing: { grainUse: -1 }, burden: { grainUse: 1 } },
    vesta: { id: 'vesta', name: 'Vesta', sphere: 'Hearth, continuity, sacred fire and home', favors: ['tend_hearth', 'keep_house_order', 'honor_ancestors'], displeasedBy: ['abandon_household', 'profane_hearth'], tension: [], blessing: { householdStability: 1 }, burden: { householdStability: -1 } },
    neptune: { id: 'neptune', name: 'Neptune', sphere: 'Sea, earthquakes, horses and journeys', favors: ['respect_sea', 'care_for_horses', 'complete_voyage'], displeasedBy: ['neglect_sailors', 'profane_water'], tension: [], blessing: { travelRisk: -0.04 }, burden: { travelRisk: 0.04 } },
    vulcan: { id: 'vulcan', name: 'Vulcan', sphere: 'Fire, smiths, furnaces and destructive force', favors: ['repair_equipment', 'honor_craftsman', 'maintain_forge'], displeasedBy: ['neglect_forge', 'unsafe_fire'], tension: [], blessing: { equipmentDurability: 0.04 }, burden: { fireRisk: 0.03 } },
    fortuna: { id: 'fortuna', name: 'Fortuna', sphere: 'Chance, fate, reversals and opportunity', favors: ['accept_risk', 'share_windfall', 'honor_vow'], displeasedBy: ['arrogance_after_victory', 'renege_after_windfall'], tension: [], blessing: { eventLuck: 0.04 }, burden: { eventRisk: 0.04 } },
    pluto: { id: 'pluto', name: 'Dis Pater / Pluto', sphere: 'Underworld, wealth beneath the earth and the dead', favors: ['honor_fallen', 'proper_funeral', 'keep_memory'], displeasedBy: ['deny_funeral', 'rob_grave', 'mock_dead'], tension: [], blessing: { legacy: 0.05 }, burden: { mourning: 1 } },
    janus: { id: 'janus', name: 'Janus', sphere: 'Beginnings, endings, gates and transitions', favors: ['honor_new_beginning', 'close_old_debt', 'mark_transition'], displeasedBy: ['leave_vow_unfinished', 'betray_guest_right'], tension: [], blessing: { transitionStability: 1 }, burden: { transitionRisk: 1 } }
  });

  const ACTION_PENALTIES = Object.freeze({
    perjury: { jupiter: 5, minerva: 2 }, broken_vow: { jupiter: 5, fortuna: 2 }, sacrilege: { jupiter: 4, vesta: 3 },
    betray_household: { juno: 5, vesta: 4 }, abuse_dependents: { juno: 5 }, betrayal: { venus: 4, juno: 2 }, humiliate_guest: { venus: 3, jupiter: 2 },
    cowardice: { mars: 3 }, betray_comrade: { mars: 5 }, needless_cruelty: { mars: 4, diana: 3 }, wasteful_pride: { minerva: 2 }, neglect_training: { minerva: 2 },
    cheat_merchant: { mercury: 5 }, break_contract: { mercury: 4, jupiter: 2 }, neglect_wounded: { apollo: 5 }, pollute_shrine: { apollo: 3, vesta: 3 },
    wasteful_hunt: { diana: 4 }, break_sanctuary: { diana: 5 }, waste_food: { ceres: 4 }, hoard_during_famine: { ceres: 5 },
    abandon_household: { vesta: 5 }, profane_hearth: { vesta: 5 }, neglect_sailors: { neptune: 3 }, profane_water: { neptune: 3 },
    neglect_forge: { vulcan: 3 }, unsafe_fire: { vulcan: 4 }, arrogance_after_victory: { fortuna: 3 }, renege_after_windfall: { fortuna: 5 },
    deny_funeral: { pluto: 6 }, rob_grave: { pluto: 6 }, mock_dead: { pluto: 4 }, leave_vow_unfinished: { janus: 3 }, betray_guest_right: { janus: 3, venus: 2 }
  });

  const ACTION_WEIGHTS = Object.freeze({
    keep_oath: { jupiter: 3, fortuna: 1 }, public_duty: { jupiter: 2, minerva: 1 }, fair_judgment: { jupiter: 2, minerva: 1 },
    protect_household: { juno: 3, vesta: 2 }, honor_family: { juno: 2, venus: 1 }, protect_women: { juno: 2 },
    study: { minerva: 3, apollo: 1 }, train_tactics: { minerva: 2, mars: 1 }, craft_quality: { minerva: 1, vulcan: 2 },
    train_combat: { mars: 3, minerva: 1 }, protect_comrades: { mars: 2, juno: 1 }, honorable_victory: { mars: 2, jupiter: 1 },
    reconcile: { venus: 2, juno: 1 }, honor_lineage: { venus: 2, vesta: 1 }, public_generosity: { venus: 1, ceres: 1 },
    honest_trade: { mercury: 3, jupiter: 1 }, aid_traveler: { mercury: 2, neptune: 1 }, pay_debt: { mercury: 1, janus: 1 },
    treat_wounded: { apollo: 3, juno: 1 }, purify: { apollo: 2, vesta: 1 }, support_music: { apollo: 2, venus: 1 },
    respect_beasts: { diana: 3 }, protect_wildlife: { diana: 2 }, hunt_cleanly: { diana: 2, mars: 1 },
    feed_household: { ceres: 3, vesta: 1 }, fair_grain_trade: { ceres: 2, mercury: 1 }, aid_poor: { ceres: 2, venus: 1 },
    tend_hearth: { vesta: 3 }, keep_house_order: { vesta: 2, juno: 1 }, honor_ancestors: { vesta: 2, pluto: 1 },
    respect_sea: { neptune: 2 }, care_for_horses: { neptune: 2, mars: 1 }, complete_voyage: { neptune: 2, mercury: 1 },
    repair_equipment: { vulcan: 2, minerva: 1 }, honor_craftsman: { vulcan: 2 }, maintain_forge: { vulcan: 3 },
    accept_risk: { fortuna: 2, mars: 1 }, share_windfall: { fortuna: 2, venus: 1 }, honor_vow: { fortuna: 1, jupiter: 2 },
    honor_fallen: { pluto: 3, mars: 1 }, proper_funeral: { pluto: 3, vesta: 1 }, keep_memory: { pluto: 2, vesta: 1 },
    honor_new_beginning: { janus: 2, vesta: 1 }, close_old_debt: { janus: 2, mercury: 1 }, mark_transition: { janus: 3 }
  });

  const LEGENDARY_EVENTS = Object.freeze([
    { id: 'aeneas_guest-right', title: 'The Exile at the Gate', tradition: 'Aeneas', era: 'regal', tags: ['hospitality', 'lineage', 'duty'], description: 'A displaced noble asks for shelter. The tale recalls Aeneas, whose pietas carried household gods and family through ruin.', choices: [{ id: 'shelter', label: 'Offer shelter and protection', actions: ['honor_lineage', 'protect_household'], cost: 8 }, { id: 'trade', label: 'Offer aid for a formal contract', actions: ['honest_trade', 'keep_oath'], cost: 3 }, { id: 'refuse', label: 'Turn the stranger away', actions: ['betray_guest_right'], cost: 0 }] },
    { id: 'twins-and-the-wolf', title: 'The Foundling Sign', tradition: 'Romulus and Remus', era: 'regal', tags: ['mars', 'founding', 'omens'], description: 'A shepherd reports twins found beside the river. The household debates whether the story is a warning, a blessing, or a useful political fiction.', choices: [{ id: 'protect', label: 'Protect the children', actions: ['protect_household', 'public_duty'], cost: 5 }, { id: 'consult', label: 'Consult an augur', actions: ['study', 'mark_transition'], cost: 6 }, { id: 'dismiss', label: 'Dismiss the tale', actions: ['wasteful_pride'], cost: 0 }] },
    { id: 'numa-and-the-rites', title: 'The King’s Sacred Calendar', tradition: 'Numa Pompilius', era: 'regal', tags: ['rites', 'vesta', 'janus'], description: 'A ritual specialist offers to establish regular observances and settle disputes over sacred days, recalling the legendary piety of Numa.', choices: [{ id: 'establish', label: 'Establish household rites', actions: ['tend_hearth', 'purify'], cost: 10 }, { id: 'calendar', label: 'Commission a calendar', actions: ['study', 'mark_transition'], cost: 7 }, { id: 'decline', label: 'Decline the expense', actions: ['neglect_training'], cost: 0 }] },
    { id: 'horatius-bridge', title: 'Hold the Narrow Passage', tradition: 'Horatius Cocles', era: 'republic', tags: ['courage', 'sacrifice', 'mars'], description: 'A veteran volunteers to hold a dangerous passage while others escape. The household must weigh courage against the value of a living champion.', choices: [{ id: 'honor', label: 'Honor the volunteer and prepare support', actions: ['protect_comrades', 'honorable_victory'], cost: 8 }, { id: 'withdraw', label: 'Order a disciplined withdrawal', actions: ['public_duty', 'train_tactics'], cost: 3 }, { id: 'exploit', label: 'Exploit the story for fame', actions: ['arrogance_after_victory'], cost: 0 }] },
    { id: 'cloelia-hostage', title: 'The Hostage Who Returned', tradition: 'Cloelia', era: 'regal', tags: ['courage', 'honor', 'juno'], description: 'A young captive escapes and returns to danger to keep a promise. Her story challenges the lanista’s ideas about courage and obligation.', choices: [{ id: 'ransom', label: 'Pay for the captives’ safe return', actions: ['protect_women', 'keep_oath'], cost: 12 }, { id: 'negotiate', label: 'Negotiate a public exchange', actions: ['honest_trade', 'fair_judgment'], cost: 5 }, { id: 'ignore', label: 'Treat it as someone else’s affair', actions: ['betray_comrade'], cost: 0 }] },
    { id: 'mucius-fire', title: 'The Hand in the Flame', tradition: 'Mucius Scaevola', era: 'republic', tags: ['resolve', 'mars', 'vulcan'], description: 'A young Roman imitates the legendary resolve of Mucius Scaevola. The spectacle of self-harm unsettles the household; courage need not mean waste.', choices: [{ id: 'redirect', label: 'Praise resolve, forbid needless injury', actions: ['train_combat', 'protect_comrades'], cost: 4 }, { id: 'ritual', label: 'Offer a rite for safe endurance', actions: ['purify', 'maintain_forge'], cost: 7 }, { id: 'encourage', label: 'Encourage the dangerous display', actions: ['needless_cruelty'], cost: 0 }] },
    { id: 'cincinnatus-plough', title: 'The Ploughman’s Refusal', tradition: 'Cincinnatus', era: 'republic', tags: ['virtue', 'duty', 'jupiter'], description: 'A celebrated veteran is offered honors and wealth but wishes to return to his farm. The story asks whether reputation is worth more than restraint.', choices: [{ id: 'release', label: 'Respect his wish and release him', actions: ['public_duty', 'honor_ancestors'], cost: 5 }, { id: 'reward', label: 'Reward him and invite him to teach', actions: ['honor_lineage', 'study'], cost: 10 }, { id: 'bind', label: 'Use his fame to bind him to the house', actions: ['betray_household'], cost: 0 }] },
    { id: 'lucretia-oath', title: 'A Name Under Oath', tradition: 'Lucretia', era: 'regal', tags: ['justice', 'juno', 'jupiter'], description: 'A respected family asks the ludus to testify in a matter of abuse and honor. Silence would be profitable; speaking may be dangerous.', choices: [{ id: 'testify', label: 'Give truthful testimony', actions: ['fair_judgment', 'protect_women'], cost: 6 }, { id: 'mediate', label: 'Seek a protected settlement', actions: ['reconcile', 'keep_oath'], cost: 4 }, { id: 'silence', label: 'Stay silent for payment', actions: ['perjury'], cost: 0 }] }
  ]);

  const DIVINE_EVENTS = Object.freeze([
    { id: 'jupiter-auspice', deity: 'jupiter', title: 'A Sign in the Sky', kind: 'omen', text: 'A sudden flash splits the clouds above the training yard. The augur refuses to call it either blessing or warning.', effects: { renown: 0.02 }, weight: 3 },
    { id: 'mars-red-dream', deity: 'mars', title: 'The Red Dream', kind: 'ambiguous', text: 'Several fighters report the same dream: a bronze figure standing in a field of ash. Their courage rises, but so does their appetite for risk.', effects: { morale: 2, injuryRisk: 0.02 }, weight: 2 },
    { id: 'apollo-healer', deity: 'apollo', title: 'The Stranger’s Remedy', kind: 'possible_intervention', text: 'An unfamiliar healer arrives with a treatment that works better than expected. No one agrees on who sent them.', effects: { recovery: 2 }, weight: 2 },
    { id: 'fortuna-found-coin', deity: 'fortuna', title: 'Fortune in the Dust', kind: 'coincidence', text: 'A purse is found beneath the benches after the crowd has left. Its owner cannot be identified.', effects: { denarii: 9 }, weight: 3 },
    { id: 'ceres-empty-bin', deity: 'ceres', title: 'The Empty Measure', kind: 'warning', text: 'A grain measure cracks during distribution. The storekeeper insists the amount was correct; the household is less certain.', effects: { food: -2 }, weight: 2 },
    { id: 'pluto-unquiet', deity: 'pluto', title: 'The Unquiet Name', kind: 'warning', text: 'A fallen fighter’s name is omitted from the memorial list. That night, the barracks are restless until the omission is corrected.', effects: { morale: -2 }, weight: 1 },
    { id: 'vesta-hearth', deity: 'vesta', title: 'The Steady Flame', kind: 'possible_intervention', text: 'The household hearth burns steadily through a violent storm. The servants take it as reassurance that the house will endure.', effects: { morale: 2 }, weight: 2 },
    { id: 'mercury-bad-bargain', deity: 'mercury', title: 'The False Broker', kind: 'warning', text: 'A broker vanishes after taking a deposit. The loss is small, but the insult travels quickly through the market.', effects: { denarii: -7 }, weight: 2 }
  ]);

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const validId = (id) => Object.prototype.hasOwnProperty.call(DEITIES, id);
  const defaultState = () => ({ version: 1, favor: Object.fromEntries(Object.keys(DEITIES).map((id) => [id, 0])), shrines: {}, vows: [], history: [], lastRitualDay: 0, eventSeed: 1 });

  function normalize(input) {
    const base = defaultState();
    if (!input || typeof input !== 'object') return base;
    const favor = { ...base.favor };
    for (const id of Object.keys(DEITIES)) favor[id] = clamp(Math.floor(Number(input.favor && input.favor[id]) || 0), -100, 100);
    const shrines = {};
    for (const id of Object.keys(DEITIES)) shrines[id] = clamp(Math.floor(Number(input.shrines && input.shrines[id]) || 0), 0, 3);
    return {
      version: 1, favor, shrines,
      vows: Array.isArray(input.vows) ? input.vows.filter((v) => v && validId(v.deity) && typeof v.text === 'string').slice(-12).map((v) => ({ deity: v.deity, text: v.text.slice(0, 120), dueDay: Math.max(1, Math.floor(Number(v.dueDay) || 1)), fulfilled: Boolean(v.fulfilled) })) : [],
      history: Array.isArray(input.history) ? input.history.filter((entry) => entry && typeof entry.text === 'string').slice(-30).map((entry) => ({ day: Math.max(1, Math.floor(Number(entry.day) || 1)), text: entry.text.slice(0, 180), deity: validId(entry.deity) ? entry.deity : null, type: String(entry.type || 'record').slice(0, 30) })) : [],
      lastRitualDay: Math.max(0, Math.floor(Number(input.lastRitualDay) || 0)),
      eventSeed: Math.max(1, Math.floor(Number(input.eventSeed) || 1))
    };
  }

  function recordActions(input, actions, day = 1) {
    const state = normalize(input);
    for (const action of Array.isArray(actions) ? actions : [actions]) {
      const weights = ACTION_WEIGHTS[action] || {};
      const penalties = ACTION_PENALTIES[action] || {};
      for (const [deity, amount] of Object.entries(weights)) state.favor[deity] = clamp(state.favor[deity] + amount, -100, 100);
      for (const [deity, amount] of Object.entries(penalties)) state.favor[deity] = clamp(state.favor[deity] - amount, -100, 100);
    }
    if (actions && (Array.isArray(actions) ? actions.length : true)) state.history.unshift({ day: Math.max(1, Math.floor(Number(day) || 1)), text: `Actions recorded: ${(Array.isArray(actions) ? actions : [actions]).join(', ')}.`, deity: null, type: 'action' });
    state.history = state.history.slice(0, 30);
    return state;
  }

  function offer(input, deityId, day, cost = 5) {
    const state = normalize(input);
    if (!validId(deityId)) return { ok: false, reason: 'unknown_deity', state };
    if (!Number.isFinite(cost) || cost < 1) return { ok: false, reason: 'invalid_cost', state };
    if (day <= state.lastRitualDay) return { ok: false, reason: 'already_offered_today', state };
    const gain = clamp(Math.floor(cost / 3) + 1, 1, 12);
    state.favor[deityId] = clamp(state.favor[deityId] + gain, -100, 100);
    state.lastRitualDay = Math.max(1, Math.floor(day));
    state.history.unshift({ day: state.lastRitualDay, text: `A modest offering was made to ${DEITIES[deityId].name}.`, deity: deityId, type: 'offering' });
    state.history = state.history.slice(0, 30);
    return { ok: true, state, gain };
  }

  function buildShrine(input, deityId, day, cost = 25) {
    const state = normalize(input);
    if (!validId(deityId)) return { ok: false, reason: 'unknown_deity', state };
    const level = state.shrines[deityId] || 0;
    if (level >= 3) return { ok: false, reason: 'max_level', state };
    if (!Number.isFinite(cost) || cost < 1) return { ok: false, reason: 'invalid_cost', state };
    state.shrines[deityId] = level + 1;
    state.favor[deityId] = clamp(state.favor[deityId] + 2, -100, 100);
    state.history.unshift({ day: Math.max(1, Math.floor(day)), text: `The household improved its shrine to ${DEITIES[deityId].name}.`, deity: deityId, type: 'shrine' });
    state.history = state.history.slice(0, 30);
    return { ok: true, state, cost, level: level + 1 };
  }

  function blessingFor(input, deityId) {
    const state = normalize(input);
    if (!validId(deityId)) return null;
    const favor = state.favor[deityId];
    const shrine = state.shrines[deityId] || 0;
    if (favor >= 35 || (favor >= 20 && shrine >= 2)) return { tier: 'favored', effects: DEITIES[deityId].blessing };
    if (favor <= -35) return { tier: 'displeased', effects: DEITIES[deityId].burden };
    return { tier: 'neutral', effects: {} };
  }

  function getActiveEffects(input) {
    const state = normalize(input);
    const effects = {};
    const sources = [];
    for (const deityId of Object.keys(DEITIES)) {
      const blessing = blessingFor(state, deityId);
      if (!blessing || blessing.tier === 'neutral') continue;
      for (const [key, value] of Object.entries(blessing.effects)) effects[key] = (effects[key] || 0) + value;
      sources.push({ deity: deityId, tier: blessing.tier });
    }
    return { effects, sources };
  }

  function nextRandom(state) {
    // Mulberry32 step; deterministic and persisted through eventSeed.
    let t = (state.eventSeed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function rollDivineEvent(input, day, context = {}) {
    const state = normalize(input);
    if (day < 1 || day % 5 !== 0) return { state, event: null, reason: 'not_event_day' };
    const pool = DIVINE_EVENTS.filter((event) => {
      if (event.deity === 'diana' && context.beastsUnlocked === false) return false;
      if (event.deity === 'neptune' && context.inlandOnly) return false;
      return true;
    });
    const candidates = pool.map((event) => {
      const favor = state.favor[event.deity] || 0;
      const shrine = state.shrines[event.deity] || 0;
      return { event, weight: event.weight * (1 + Math.max(-0.5, favor / 100) + shrine * 0.12) };
    });
    const total = candidates.reduce((sum, item) => sum + item.weight, 0);
    const strongestFavor = Math.max(0, ...candidates.map((item) => state.favor[item.event.deity] || 0));
    const strongestShrine = Math.max(0, ...candidates.map((item) => state.shrines[item.event.deity] || 0));
    const eventChance = clamp(0.08 + strongestFavor / 1000 + strongestShrine * 0.01, 0.03, 0.2);
    if (nextRandom(state) >= eventChance) return { state, event: null, reason: 'no_event' };
    let roll = nextRandom(state) * total;
    let selected = candidates[candidates.length - 1].event;
    for (const candidate of candidates) { roll -= candidate.weight; if (roll <= 0) { selected = candidate.event; break; } }
    const favor = state.favor[selected.deity] || 0;
    const kind = favor >= 35 ? 'possible_intervention' : selected.kind;
    const event = { ...selected, kind, day: Math.floor(day), divineFavor: favor >= 35 };
    state.history.unshift({ day: event.day, text: event.text, deity: event.deity, type: event.kind });
    state.history = state.history.slice(0, 30);
    return { state, event, reason: 'event_rolled' };
  }

  function applyChoice(input, eventId, choiceId, day) {
    const state = normalize(input);
    const event = LEGENDARY_EVENTS.find((item) => item.id === eventId);
    const choice = event && event.choices.find((item) => item.id === choiceId);
    if (!choice) return { ok: false, reason: 'unknown_choice', state };
    const updated = recordActions(state, choice.actions, day);
    updated.history.unshift({ day: Math.max(1, Math.floor(day)), text: `In “${event.title}”, the household chose: ${choice.label}.`, deity: null, type: 'legend' });
    updated.history = updated.history.slice(0, 30);
    return { ok: true, state: updated, cost: choice.cost };
  }

  return Object.freeze({ DEITIES, ACTION_WEIGHTS, ACTION_PENALTIES, LEGENDARY_EVENTS, DIVINE_EVENTS, defaultState, normalize, recordActions, offer, buildShrine, blessingFor, getActiveEffects, rollDivineEvent, applyChoice });
})();

if (typeof module !== 'undefined' && module.exports) module.exports = LudusMythology;
if (typeof window !== 'undefined') window.LudusMythology = LudusMythology;
