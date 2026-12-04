(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DeliveryExperiment = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const initials = ['default', 'environmental', 'driver_workload', 'monetary'];
  const followups = ['none', 'reconfirmation', 'alternative_offer'];
  const conditions = initials.flatMap(initial => followups.map(followup => ({id: `${initial}__${followup}`, initial, followup})));
  function shuffle(items, random) {
    const result = items.map(x => ({...x}));
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function orderDay(now = new Date()) {
    return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
  }
  function deliveryDateLabel(day,addDays,language='en') {
    const date=new Date(`${day}T12:00:00Z`);date.setUTCDate(date.getUTCDate()+addDays);
    return new Intl.DateTimeFormat(language==='ja'?'ja-JP':'en-GB',{month:language==='ja'?'numeric':'short',day:'numeric',weekday:'short',timeZone:'UTC'}).format(date);
  }
  function createStudy(participantId, version, random, uuid) {
    return {participant_id: participantId, session_id: uuid(), survey_version: version,
      started_at: new Date().toISOString(), sequence: shuffle(conditions, random), tasks: [],
      profile: {}, active: null, survey: null, completed_at: null, transmission: {}};
  }
  function newTask(study) {
    if (study.tasks.length >= study.sequence.length) return null;
    return {task_number: study.tasks.length + 1, survey_version: study.survey_version, condition: {...study.sequence[study.tasks.length]},
      started_at: new Date().toISOString(), order_date: new Date().toISOString(), current_step: 1,
      cart: {}, delivery: null, exposures: [], selection: null, express_window: null,
      initial_choice: null, initial_confirmed_at: null, followup_shown: false,
      followup_response: null, final_choice: null, final_confirmed_at: null,
      pending_followup: false, default_applied: false, events: []};
  }
  function fees(condition, config) {
    const flexible = config.baseFees.flexible - (condition.initial === 'monetary' ? config.monetaryDiscount : 0);
    return {express: config.baseFees.express,
      flexible,
      flexible_2d: Number.isFinite(config.alternativeOfferFee) ? config.alternativeOfferFee :
        (config.alternativeOfferPricing === 'same_as_flexible' ? flexible : null)};
  }
  function recordInitial(task, choice, windowId) {
    if (!['express','flexible_3d'].includes(choice)) throw Error('Choose a delivery service.');
    if (choice === 'express' && !windowId) throw Error('Choose a 2-hour delivery window.');
    if (task.initial_confirmed_at) throw Error('The initial choice has already been confirmed.');
    task.initial_choice = choice;
    task.initial_express_window = choice === 'express' ? windowId : null;
    task.initial_confirmed_at = new Date().toISOString();
    task.pending_followup = choice === 'express' && task.condition.followup !== 'none';
    task.followup_shown = false;
    task.final_choice = task.pending_followup ? null : choice;
    return task;
  }
  function respond(task, accept, offerFee) {
    if (!task.pending_followup || task.initial_choice !== 'express') throw Error('No follow-up is pending.');
    if (accept && task.condition.followup === 'alternative_offer' && !Number.isFinite(offerFee)) throw Error('The alternative-offer fee is not configured.');
    task.followup_response = accept ? 'accept' : 'keep_express';
    task.final_choice = accept ? (task.condition.followup === 'reconfirmation' ? 'flexible_3d' : 'flexible_2d') : 'express';
    task.pending_followup = false;
  }
  function completeTask(study) {
    const task = study.active;
    if (!task || !task.initial_confirmed_at || !task.final_choice || task.pending_followup) throw Error('Finish the delivery choice first.');
    if (task.final_confirmed_at || study.tasks.some(x => x.task_number === task.task_number)) return false;
    task.final_confirmed_at = new Date().toISOString();
    study.tasks.push(JSON.parse(JSON.stringify(task)));
    study.profile = {...task.delivery};
    study.active = null;
    return true;
  }
  return {orderDay, deliveryDateLabel, initials, followups, conditions, shuffle, createStudy, newTask, fees, recordInitial, respond, completeTask};
});
