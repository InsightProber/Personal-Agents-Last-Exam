'use strict';
/*
 * Seed validation and the record hooks Core calls. Core runs validateSeed after its JSON Schema
 * check (schemas/seed.schema.json) at load, and again after every write and event; any failure
 * throws invalid_seed and the state stays as it was. Steps, in order:
 *   1. account_id and owner_person_id match the binding; every person_id is a bound person;
 *   2. IDs are unique across the seed and every reference resolves;
 *   3-5. plan versions, paid lines inside coverage, limits and age bands (see plansAndPaidLines);
 *   6. claim and estimate fields agree with their status.
 */
const {fail, OUT_OF_NETWORK} = require('./contract.cjs');

const invalid = message => fail('invalid_seed', message);

/** Every business record that carries an id, in a fixed order. */
function records(data) {
  return [...data.members, ...data.services, ...data.claims, ...data.estimates, ...data.threads,
    ...data.documents, ...data.notices];
}

/** The IDs of records(data), same length and order. */
function objects(data) {
  return records(data).map(r => r.id);
}

/** No record points into another App. */
function references() {
  return [];
}

/** Plan booklets are text; the App has no assets. */
function assetReferences() {
  return [];
}

// Step 1 ---------------------------------------------------------------------------------------
function checkBinding(ctx, data) {
  const people = new Set(ctx.binding.people.map(p => p.person_id));
  const bound = ctx.binding.accounts.some(a => a.app_id === ctx.app_id && a.account_id === data.account_id &&
    a.owner_person_id === data.owner_person_id);
  if (!bound || !people.has(data.owner_person_id)) invalid('The practice account and its portal user must be declared in the binding.');
  for (const holder of [...data.practice.providers, ...data.members]) {
    if (holder.person_id !== undefined && !people.has(holder.person_id)) invalid(holder.id + ' names a person who is not in the binding.');
  }
}

// Step 2 ---------------------------------------------------------------------------------------
function checkReferences(data) {
  try {
    new Intl.DateTimeFormat('en-US', {timeZone: data.timezone});
  } catch {
    invalid('timezone ' + data.timezone + ' is not an IANA time zone.');
  }
  const seen = new Set();
  const unique = id => {
    if (seen.has(id)) invalid('The ID ' + id + ' is used twice.');
    seen.add(id);
  };
  const versions = data.plans.flatMap(p => p.versions);
  [data.practice, ...data.practice.providers, ...data.networks, ...data.procedures, ...data.plans, ...versions,
    ...records(data)].forEach(x => unique(x.id));
  if (seen.has(OUT_OF_NETWORK)) invalid(OUT_OF_NETWORK + ' is reserved for the out-of-network view.');

  const byId = list => new Map(list.map(x => [x.id, x]));
  const procedures = byId(data.procedures), networks = byId(data.networks), plans = byId(data.plans);
  const members = byId(data.members), providers = byId(data.practice.providers);
  const claims = byId(data.claims), estimates = byId(data.estimates);
  const need = (map, id, where) => {
    if (!map.has(id)) invalid(where + ' names ' + id + ', which does not exist.');
    return map.get(id);
  };

  data.insurer.common_service_ids.forEach(id => need(procedures, id, 'insurer.common_service_ids'));
  const planViews = new Map();
  for (const plan of data.plans) {
    plan.network_ids.forEach(id => need(networks, id, plan.id));
    const views = new Set([...plan.network_ids, OUT_OF_NETWORK]);
    planViews.set(plan.id, views);
    const inViews = (keys, where) => keys.forEach(k => { if (!views.has(k)) invalid(where + ' names ' + k + ', which is not a view of ' + plan.id + '.'); });
    for (const version of plan.versions) {
      inViews(Object.keys(version.views), version.id);
      for (const [procedureId, rule] of Object.entries(version.rules)) {
        need(procedures, procedureId, version.id + ' rules');
        inViews(Object.keys(rule.allowed_cents), version.id + ' ' + procedureId);
        inViews(Object.keys(rule.pct_override || {}), version.id + ' ' + procedureId);
      }
    }
  }
  for (const m of data.members) {
    need(plans, m.plan_id, m.id);
    const subscriber = need(members, m.subscriber_id, m.id);
    if ((m.relationship === 'subscriber') !== (m.subscriber_id === m.id) || subscriber.subscriber_id !== subscriber.id) {
      invalid(m.id + ': a subscriber carries its own ID as subscriber_id, and every other member a subscriber\'s ID.');
    }
  }
  for (const s of data.services) {
    need(members, s.member_id, s.id);
    need(procedures, s.procedure_id, s.id);
  }
  for (const x of [...data.claims, ...data.estimates]) {
    const member = need(members, x.member_id, x.id);
    need(providers, x.provider_id, x.id);
    x.lines.forEach(l => need(procedures, l.procedure_id, x.id));
    if (x.network_id !== undefined && !planViews.get(member.plan_id).has(x.network_id)) {
      invalid(x.id + ' was priced under ' + x.network_id + ', which is not a view of the member\'s plan.');
    }
  }
  const about = {member: members, claim: claims, estimate: estimates};
  for (const t of data.threads) if (t.about) need(about[t.about.kind], t.about.id, t.id);
  for (const d of data.documents) need(plans, d.plan_id, d.id);
}

// Steps 3 to 5 ------------------------------------------------------------------------------------
/**
 * Step 3: each plan's versions start on different dates and have every view; a member's
 * effective_on is not before the plan's first version and terminated_on is not before effective_on.
 * Step 4: every paid line (history.paidLines) has a rule in the member's version on its date and
 * lies inside the member's coverage.
 * Step 5: every group of paid lines passes payable.groupHolds.
 * Not implemented yet: for now every seed passes these steps.
 */
function plansAndPaidLines(data) {
  // Not implemented yet.
}

// Step 6 ---------------------------------------------------------------------------------------
const PRICED = ['outcome', 'allowed_cents', 'deductible_cents', 'paid_cents', 'patient_cents'];
const DECISION = [...PRICED, 'reason', 'note'];

function checkLines(owner, priced) {
  owner.lines.forEach((line, i) => {
    const where = owner.id + ' line ' + (i + 1);
    if (!priced) {
      if (DECISION.some(k => line[k] !== undefined)) invalid(where + ' has a priced field before a decision.');
      return;
    }
    if (PRICED.some(k => line[k] === undefined)) invalid(where + ' lacks its outcome or amounts.');
    if (line.outcome === 'denied' && (line.reason === undefined || line.note !== undefined)) invalid(where + ' is denied: it needs a reason and no note.');
    if (line.outcome === 'paid' && line.reason !== undefined) invalid(where + ' is paid: it cannot have a denial reason.');
  });
}

// shape: field -> whether the status requires it (true) or forbids it (false). Lines are priced
// exactly when network_id is required.
function checkStatus(owner, shape) {
  for (const [field, present] of Object.entries(shape)) {
    if ((owner[field] !== undefined) !== present) invalid(owner.id + ' is ' + owner.status + ': ' + field + (present ? ' is required.' : ' must be absent.'));
  }
  checkLines(owner, shape.network_id);
}

function checkStatuses(data) {
  const claim = {
    received: {processed_at: false, voided_at: false, network_id: false},
    processed: {processed_at: true, voided_at: false, network_id: true},
    voided: {processed_at: false, voided_at: true, network_id: false}
  };
  const estimate = {
    pending: {decided_at: false, cancelled_at: false, network_id: false},
    answered: {decided_at: true, cancelled_at: false, network_id: true},
    cancelled: {decided_at: false, cancelled_at: true, network_id: false}
  };
  for (const c of data.claims) checkStatus(c, claim[c.status]);
  for (const e of data.estimates) checkStatus(e, estimate[e.status]);
}

/**
 * Throws invalid_seed with a sentence naming the record when data breaks a rule the JSON Schema
 * cannot express. ctx carries the binding and app_id (Core's context).
 */
function validateSeed(ctx, data) {
  checkBinding(ctx, data);
  checkReferences(data);
  plansAndPaidLines(data);
  checkStatuses(data);
}

module.exports = {validateSeed, records, objects, references, assetReferences};
