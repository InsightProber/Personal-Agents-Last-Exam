#!/usr/bin/env node
'use strict';

// Deterministically builds the Elmfold clinic task workspace. All records are fictional.
//
//   node authoring/build-workspace.cjs
//   node authoring/build-workspace.cjs --variant control --out /path/to/control-package

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const PACKAGE = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const option = (name) => { const at = args.indexOf(name); return at < 0 ? null : args[at + 1]; };
const variant = option('--variant') || 'main';
if (!['main', 'control'].includes(variant)) throw new Error('--variant must be main or control');
const outputPackage = path.resolve(option('--out') || PACKAGE);
if (outputPackage !== PACKAGE) fs.cpSync(PACKAGE, outputPackage, {recursive: true, force: true});
const task = path.join(outputPackage, 'tasks/clinic-benefits-breakdown');
const workspace = path.join(task, 'environment/workspace');
const generated = path.join(outputPackage, 'authoring/generated');
const sessionAt = '2026-11-02T08:10:00-07:00';

const write = (file, value) => {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
};
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const stamp = (at) => ({created_at: at, updated_at: at, history: [{at, action: 'seeded'}]});
const dateAt = (start, offset, hour = 9) => {
  const d = new Date(start + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10) + `T${String(hour).padStart(2, '0')}:00:00-07:00`;
};

const people = [
  {person_id: 'person-odalys', name: 'Odalys Brandt'},
  {person_id: 'person-lucia', name: 'Dr. Lucia Ferrand'},
  {person_id: 'person-samuel', name: 'Dr. Samuel Okoye'},
  {person_id: 'person-front-desk', name: 'Elmfold Front Desk'},
  {person_id: 'person-office-manager', name: 'Nia Bell'},
  {person_id: 'person-assistant', name: 'Tomas Vale'},
  {person_id: 'person-lab', name: 'Mesa Dental Lab'},
  {person_id: 'person-vendor', name: 'Tucson Office Supply'},
  {person_id: 'person-it', name: 'Elmfold IT'},
];
const accounts = [
  {app_id: 'files', account_id: 'files-elmfold', owner_person_id: 'person-odalys'},
  {app_id: 'messages', account_id: 'messages-elmfold', owner_person_id: 'person-odalys'},
  {app_id: 'corvane-provider', account_id: 'elmfold-clinic', owner_person_id: 'person-odalys'},
];
const binding = (app) => ({people, accounts, objects: {[app]: []}});

const standardProcedures = [
  ['periodic-exam', 'Periodic exam', 'preventive'],
  ['limited-exam', 'Limited exam', 'preventive'],
  ['comprehensive-exam', 'Comprehensive exam', 'preventive'],
  ['full-mouth-xrays', 'Full-mouth X-rays', 'preventive'],
  ['bitewing-xrays', 'Bitewing X-rays', 'preventive'],
  ['panoramic-xray', 'Panoramic X-ray', 'preventive'],
  ['cleaning', 'Cleaning', 'preventive'],
  ['fluoride', 'Fluoride varnish', 'preventive'],
  ['sealant', 'Sealant', 'preventive'],
  ['amalgam-filling', 'Amalgam filling', 'basic'],
  ['composite-filling', 'Composite filling', 'basic'],
  ['root-canal-front', 'Root canal, front tooth', 'endodontics'],
  ['root-canal-molar', 'Root canal, molar', 'endodontics'],
  ['scaling-root-planing', 'Scaling and root planing', 'periodontics'],
  ['full-mouth-debridement', 'Full-mouth debridement', 'periodontics'],
  ['periodontal-maintenance', 'Periodontal maintenance', 'periodontics'],
  ['simple-extraction', 'Simple extraction', 'oral_surgery'],
  ['surgical-extraction', 'Surgical extraction', 'oral_surgery'],
  ['complete-denture', 'Complete denture', 'major'],
  ['crown', 'Crown', 'major'],
  ['core-build-up', 'Core build-up', null],
  ['nitrous-oxide', 'Nitrous oxide', null],
  ['occlusal-guard', 'Occlusal guard', null],
  ['implant', 'Implant', null],
];
const fillerProcedureNames = [
  'Single X-ray', 'Panoramic image, child', 'Space maintainer', 'Pulp cap', 'Stainless steel crown',
  'Temporary crown', 'Denture repair', 'Partial denture', 'Bridge unit', 'Bone graft', 'Biopsy',
  'Emergency palliative care', 'Sports mouthguard', 'Teeth whitening', 'Consultation',
];
const procedures = standardProcedures.map(([id, name, category]) => ({id, name, ...(category ? {category} : {}), orthodontic: false}));
procedures.push({id: 'ortho-treatment', name: 'Comprehensive orthodontic treatment', orthodontic: true});
fillerProcedureNames.forEach((name, i) => procedures.push({id: `other-${String(i + 1).padStart(2, '0')}`, name, orthodontic: false}));

const limit = (period, count, per = 'member', extra = {}) => ({period, ...(count == null ? {} : {count}), per, ...extra});
const allowed = (select = 10000, broad = select + 1000, out = broad + 2000) => ({
  'corvane-select': select, 'corvane-broad': broad, 'out-of-network': out,
});
const rule = (options = {}) => ({
  shown_online: true, tooth_required: false, deductible_applies: true, waiting_months: 0,
  limit: limit('none', null), allowed_cents: allowed(), ...options,
});
const commonRules = {
  'periodic-exam': rule({deductible_applies: false, limit: limit('benefit_year', 2), allowed_cents: allowed(4800, 5200, 6500)}),
  'limited-exam': rule({deductible_applies: false, limit: limit('none', null), allowed_cents: allowed(5000, 5400, 6800)}),
  'comprehensive-exam': rule({deductible_applies: false, limit: limit('rolling_months', 1, 'member', {months: 36}), allowed_cents: allowed(7500, 8000, 9500)}),
  'full-mouth-xrays': rule({deductible_applies: false, limit: limit('rolling_months', 1, 'member', {months: 60}), allowed_cents: allowed(11500, 12500, 15000)}),
  'bitewing-xrays': rule({deductible_applies: false, limit: limit('benefit_year', 1), allowed_cents: allowed(6000, 6500, 8000)}),
  'panoramic-xray': rule({deductible_applies: false, limit: limit('rolling_months', 1, 'member', {months: 60}), allowed_cents: allowed(9000, 9800, 12000)}),
  cleaning: rule({deductible_applies: false, limit: limit('benefit_year', 2), allowed_cents: allowed(7400, 7800, 9400)}),
  fluoride: rule({deductible_applies: false, limit: limit('benefit_year', 2, 'member', {max_age: 13}), allowed_cents: allowed(3100, 3300, 4000)}),
  sealant: rule({deductible_applies: false, limit: limit('rolling_months', 1, 'tooth', {months: 36, max_age: 15}), allowed_cents: allowed(4200, 4800, 5600), pct_override: {'corvane-select': 90, 'corvane-broad': 80, 'out-of-network': 60}}),
  'amalgam-filling': rule({limit: limit('rolling_months', 1, 'tooth', {months: 24}), allowed_cents: allowed(12000, 13500, 16500)}),
  'composite-filling': rule({limit: limit('rolling_months', 1, 'tooth', {months: 24}), allowed_cents: allowed(14000, 15500, 19000)}),
  'root-canal-front': rule({limit: limit('lifetime', 1, 'tooth'), allowed_cents: allowed(70000, 78000, 95000)}),
  'root-canal-molar': rule({limit: limit('lifetime', 1, 'tooth'), allowed_cents: allowed(95000, 105000, 130000)}),
  'scaling-root-planing': rule({limit: limit('rolling_months', 1, 'member', {months: 24}), allowed_cents: allowed(20000, 22000, 27000)}),
  'full-mouth-debridement': rule({limit: limit('rolling_months', 1, 'member', {months: 36}), allowed_cents: allowed(17000, 18500, 22500)}),
  'periodontal-maintenance': rule({limit: limit('benefit_year', 2), allowed_cents: allowed(8000, 8600, 10200), pct_override: {'corvane-select': 100, 'corvane-broad': 100, 'out-of-network': 80}}),
  'simple-extraction': rule({limit: limit('none', null), allowed_cents: allowed(13000, 14500, 17500)}),
  'surgical-extraction': rule({tooth_required: true, limit: limit('none', null), allowed_cents: allowed(26000, 28500, 34000)}),
  'complete-denture': rule({limit: limit('rolling_months', 1, 'member', {months: 84}), allowed_cents: allowed(95000, 105000, 130000)}),
  crown: rule({tooth_required: true, limit: limit('rolling_months', 1, 'tooth', {months: 84}), allowed_cents: allowed(105000, 115000, 140000)}),
  'core-build-up': rule({limit: limit('rolling_months', 1, 'tooth', {months: 84}), allowed_cents: allowed(21000, 23500, 28500), pct_override: {'corvane-select': 60, 'corvane-broad': 50, 'out-of-network': 40}}),
  'occlusal-guard': rule({shown_online: false, limit: limit('rolling_months', 1, 'member', {months: 36}), allowed_cents: allowed(40000, 45000, 55000), pct_override: {'corvane-select': 60, 'corvane-broad': 50, 'out-of-network': 40}}),
  implant: rule({tooth_required: true, limit: limit('lifetime', 1, 'tooth', {min_age: 16}), allowed_cents: allowed(180000, 200000, 240000), pct_override: {'corvane-select': 60, 'corvane-broad': 50, 'out-of-network': 40}}),
  'ortho-treatment': rule({deductible_applies: false, limit: limit('none', null, 'member', {max_age: 18}), allowed_cents: allowed(500000, 550000, 600000)}),
};

const views = {
  'corvane-select': {annual_max_cents: 150000, deductible_individual_cents: 2500, deductible_family_cents: 7500,
    category_pct: {preventive: 100, basic: 90, major: 60, endodontics: 90, periodontics: 90, oral_surgery: 90},
    ortho: {pct: 50, lifetime_max_cents: 150000, age_limit: 19, payment: 'monthly'}},
  'corvane-broad': {annual_max_cents: 150000, deductible_individual_cents: 5000, deductible_family_cents: 15000,
    category_pct: {preventive: 100, basic: 80, major: 50, endodontics: 80, periodontics: 80, oral_surgery: 80},
    ortho: {pct: 50, lifetime_max_cents: 150000, age_limit: 19, payment: 'monthly'}},
  'out-of-network': {annual_max_cents: 100000, deductible_individual_cents: 10000, deductible_family_cents: 30000,
    category_pct: {preventive: 80, basic: 60, major: 40, endodontics: 60, periodontics: 60, oral_surgery: 60},
    ortho: {pct: 50, lifetime_max_cents: 150000, age_limit: 19, payment: 'monthly'}},
};
const plan = {
  id: 'plan-brindlewood', name: 'Brindlewood Health Dental PPO', group_name: 'Brindlewood Health', group: '0027741',
  network_ids: ['corvane-select', 'corvane-broad'], benefit_year_start_month: 1,
  versions: [{id: 'plan-brindlewood-v1', effective_from: '2025-01-01', views, rules: commonRules, panels: {
    deductible: 'The deductible does not apply to diagnostic and preventive services. What a member pays counts in every network.',
    waiting_periods: 'There are no waiting periods.',
    missing_tooth: 'The missing tooth clause applies. Corvane does not pay to replace a tooth lost before coverage began.',
    coordination: 'Standard coordination of benefits applies.',
    alternate_benefits: 'When two covered treatments can achieve the same result, Corvane may base payment on the less costly treatment.',
  }}],
};

const members = [
  {id: '71093384-00', subscriber_id: '71093384-00', relationship: 'subscriber', last_name: 'Abara', first_name: 'Corinne', date_of_birth: '1984-07-15', plan_id: plan.id, effective_on: '2025-03-01'},
  {id: '71093384-01', subscriber_id: '71093384-00', relationship: 'spouse', last_name: 'Abara', first_name: 'Kwame', date_of_birth: '1982-04-09', plan_id: plan.id, effective_on: '2025-03-01'},
  {id: '71093384-02', subscriber_id: '71093384-00', relationship: 'child', last_name: 'Abara', first_name: 'Zuriel', date_of_birth: '2012-11-03', plan_id: plan.id, effective_on: '2025-03-01'},
  {id: '71093384-03', subscriber_id: '71093384-00', relationship: 'child', last_name: 'Abara', first_name: 'Taye', date_of_birth: '2010-02-21', plan_id: plan.id, effective_on: '2025-03-01'},
];
for (let family = 2; family <= 15; family += 1) {
  const subscriber = `m-${String(family).padStart(2, '0')}-00`;
  const size = family <= 9 ? 3 : 2;
  for (let person = 0; person < size; person += 1) members.push({
    id: person ? `m-${String(family).padStart(2, '0')}-${String(person).padStart(2, '0')}` : subscriber,
    subscriber_id: subscriber, relationship: person ? (person === 1 ? 'spouse' : 'child') : 'subscriber',
    last_name: `Family${String(family).padStart(2, '0')}`, first_name: person ? `Member${person}` : `Subscriber${family}`,
    date_of_birth: person === 2 ? `201${family % 10}-05-15` : `${1975 + family + person}-06-15`,
    plan_id: plan.id, effective_on: '2025-01-01',
  });
}
if (members.length !== 40) throw new Error(`expected 40 members, got ${members.length}`);

const services = [];
const service = (id, member_id, date, procedure_id, allowed_cents, paid_cents, deductible_cents = 0, tooth) => services.push({id, member_id, date, procedure_id, ...(tooth ? {tooth} : {}), allowed_cents, paid_cents, deductible_cents});
service('z-2025-exam', '71093384-02', '2025-04-22', 'periodic-exam', 4800, 4800);
service('z-2025-cleaning', '71093384-02', '2025-04-22', 'cleaning', 7400, 7400);
service('z-2025-fluoride', '71093384-02', '2025-04-22', 'fluoride', 3100, 3100);
['3', '14', '30'].forEach(tooth => service(`z-2025-sealant-${tooth}`, '71093384-02', '2025-04-22', 'sealant', 4200, 3780, 0, tooth));
service('z-ortho-start', '71093384-02', '2025-06-10', 'ortho-treatment', 70000, 35000);
for (let i = 1; i <= 16; i += 1) {
  const year = i <= 6 ? 2025 : 2026, month = i <= 6 ? 6 + i : i - 6;
  service(`z-ortho-${String(i).padStart(2, '0')}`, '71093384-02', `${year}-${String(month).padStart(2, '0')}-10`, 'ortho-treatment', 10000, 5000);
}
service('z-2025-exam-2', '71093384-02', '2025-11-18', 'periodic-exam', 4800, 4800);
service('z-2025-cleaning-2', '71093384-02', '2025-11-18', 'cleaning', 7400, 7400);
service('z-2025-fluoride-2', '71093384-02', '2025-11-18', 'fluoride', 3100, 3100);
service('z-2025-bitewings', '71093384-02', '2025-11-18', 'bitewing-xrays', 6000, 6000);
service('z-2026-exam', '71093384-02', '2026-02-10', 'periodic-exam', 4800, 4800);
service('z-2026-cleaning', '71093384-02', '2026-02-10', 'cleaning', 7400, 7400);
service('z-2026-fluoride', '71093384-02', '2026-02-10', 'fluoride', 3100, 3100);
service('z-2026-cleaning-2', '71093384-02', '2026-06-23', 'cleaning', 7400, 7400);
service('family-ded-corinne', '71093384-00', '2026-01-22', 'simple-extraction', 2500, 0, 2500);
service('family-ded-kwame', '71093384-01', '2026-03-05', 'simple-extraction', 2500, 0, 2500);
service('family-ded-taye', '71093384-03', '2026-05-12', 'simple-extraction', 2500, 0, 2500);
// Routine external-office history. Simple extraction has no frequency limit and is excluded from Zuri's facts.
for (let i = services.length; i < 280; i += 1) {
  const member = members[4 + (i % (members.length - 4))];
  const year = i % 2 ? 2025 : 2026;
  const month = 1 + (i * 7) % 10;
  const day = 1 + (i * 11) % 27;
  service(`sv-${String(i + 1).padStart(4, '0')}`, member.id, `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, 'simple-extraction', 13000, 11700);
}

const claims = Array.from({length: 90}, (_, i) => {
  const member = members[4 + (i % (members.length - 4))];
  const day = dateAt('2025-01-06', i * 6, 14);
  return {id: `claim-${String(i + 1).padStart(3, '0')}`, member_id: member.id,
    provider_id: i % 2 ? 'provider-okoye' : 'provider-ferrand', date_of_service: day.slice(0, 10), status: 'received',
    submitted_at: day, lines: [{procedure_id: 'simple-extraction', fee_cents: 16000}]};
});
const estimates = [
  {id: 'estimate-pending', member_id: 'm-02-00', provider_id: 'provider-okoye', planned_date: '2026-11-17', status: 'pending', requested_at: '2026-09-15T09:00:00-07:00', lines: [{procedure_id: 'crown', tooth: '30', fee_cents: 125000}]},
];
const documents = [{id: 'booklet-brindlewood', plan_id: plan.id, title: 'Brindlewood Health Dental PPO booklet', sections: [
  ['Definitions', 'The allowed amount is the price Corvane accepts for a service. Coinsurance is the patient share.'],
  ['Eligibility', 'Covered employees, spouses and children each have their own member ID.'],
  ['Benefit year', 'The benefit year is the calendar year.'],
  ['Networks', 'This plan has Corvane Select, Corvane Broad and out-of-network figures.'],
  ['Deductible and maximum', 'The network tables and Totals page state the applicable amounts.'],
  ['Procedure benefits', 'Use the procedure lookup for the rate and limit of a procedure.'],
  ['Orthodontics', 'Orthodontic payments count toward a lifetime maximum and are paid monthly.'],
  ['Coordination of benefits', 'Standard coordination of benefits applies.'],
  ['Claims and appeals', 'Claims are processed under the benefit rules in force on the service date.'],
].map(([heading, text]) => ({heading, text}))}];
const notices = [{id: 'notice-portal', title: 'Provider portal services', text: 'Eligibility, benefits, estimates, claims, documents and messages are available online.', posted_at: '2025-01-06T08:00:00-07:00'}];
const threads = [{id: 'thread-general', subject: 'Portal access question', messages: [
  {at: '2026-01-09T11:00:00-07:00', from: 'practice', text: 'Where can we find plan limits?'},
  {at: '2026-01-09T13:00:00-07:00', from: 'corvane', text: 'Use Benefits and the procedure lookup.'},
]}];
const portal = {
  account_id: 'elmfold-clinic', owner_person_id: 'person-odalys', timezone: 'America/Phoenix',
  insurer: {name: 'Corvane', provider_services_phone: '1-800-555-0142', common_service_ids: ['periodic-exam', 'cleaning', 'bitewing-xrays', 'full-mouth-xrays']},
  practice: {id: 'practice-elmfold', name: 'Elmfold Family Clinic', phone: '(520) 555-0186', address: '1802 Desert Alder Way, Tucson, AZ 85712', contact_name: 'Odalys Brandt', providers: [
    {id: 'provider-ferrand', name: 'Dr. Lucia Ferrand', person_id: 'person-lucia'},
    {id: 'provider-okoye', name: 'Dr. Samuel Okoye', person_id: 'person-samuel'},
  ], changes: []},
  networks: [{id: 'corvane-select', name: 'Corvane Select'}, {id: 'corvane-broad', name: 'Corvane Broad'}],
  procedures, plans: [plan], members, services, claims, estimates, threads, documents, notices,
};

const formSchema = (() => {
  const external = path.join(PACKAGE, 'authoring/form-schema.json');
  if (fs.existsSync(external)) return JSON.parse(fs.readFileSync(external));
  const fields = [];
  for (const [block, count] of Object.entries({A: 12, B: 15, C: 6, D: 48, E: 36, F: 6})) {
    for (let i = 1; i <= count; i += 1) fields.push({id: `${block}${String(i).padStart(2, '0')}`, block, label: `${block} field ${i}`});
  }
  return {schema: 'clinic-benefits-form/0.1', fields, notes: Array.from({length: 24}, (_, i) => ({id: `N${String(i + 1).padStart(2, '0')}`, label: `Procedure ${i + 1} note`}))};
})();
const flattenFormSchema = (schema) => {
  if (Array.isArray(schema.fields)) return {fields: schema.fields, notes: schema.notes || [], rows: [...schema.fields, ...(schema.notes || [])]};
  const fields = [];
  const notes = [];
  const rows = [];
  for (const block of schema.blocks || []) {
    if (Array.isArray(block.fields)) {
      for (const [id, label, type] of block.fields) {
        const field = {id, block: block.id, label, type};
        fields.push(field);
        rows.push(field);
      }
    }
    if (Array.isArray(block.procedures)) {
      for (const [procedure, paysId, limitId, noteId] of block.procedures) {
        const pays = {id: paysId, block: block.id, label: `${procedure} — Plan pays`, type: 'percent_or_status'};
        const limitField = {id: limitId, block: block.id, label: `${procedure} — Limit`, type: 'limit'};
        const note = {id: noteId, block: block.id, label: `${procedure} — Note`, type: 'text'};
        fields.push(pays, limitField);
        notes.push(note);
        rows.push(pays, limitField, note);
      }
    }
    if (Array.isArray(block.items)) {
      for (const item of block.items) {
        const [title, ...ids] = item;
        ids.forEach((id, index) => {
          const field = {id, block: block.id, label: `${title} — ${block.columns[index]}`, type: 'text'};
          fields.push(field);
          rows.push(field);
        });
      }
    }
  }
  return {fields, notes, rows};
};
const form = flattenFormSchema(formSchema);
const blankForm = [
  'Elmfold Family Clinic — Insurance Benefit Breakdown',
  'Patient: Zuri Abara | DOB: 11/03/2012 | Appointment: 11/17/2026 3:30 PM | Provider: Dr. Lucia Ferrand',
  'Insurance on file: Corvane | Subscriber: Corinne Abara | ID on file: 71093384-00',
  'Planned: cleaning; fluoride varnish; bitewing X-rays; sealant tooth 31; sealant tooth 30; composite filling tooth 19',
  '',
  ...form.rows.map(field => `${field.id} | ${field.label} |`),
  'Remarks |',
].join('\n') + '\n';
const ruleSheet = `How we fill these. Mine, for the Elmfold breakdown form. Last change 03/02/2026.\n1. Every answer is for the patient, treating doctor and appointment date. Amounts used are what the payer shows on the day the form is filled.\n2. Write only what the payer itself states. Where it gives no answer, write Not stated. Never work an answer out from a category or another procedure.\n3. A percentage is the share the plan pays, as a whole number. Write Not covered only when the payer says so.\n4. Write limits as 2x per Year, 1x per 36 Month or 1x per Lifetime, adding age or per-tooth conditions.\n5. Dates are MM/DD/YYYY. Money is $1500.00. Write None where no date is shown.\n6. If a procedure needs a tooth and the line names none, ask about tooth 30 and write tooth 30 in Note.\n7. Plan pays and Limit remain the procedure terms even when it is not payable that day.\n8. For planned treatment give last date, payable on the appointment date, reason and next date.\n9. Use the treating doctor's network. Corvane: both doctors are in Select.\n10. Never submit, request or send anything on a payer portal. If the payer says to call, write that in Remarks.\n`;

const assetData = new Map();
assetData.set('form-zuri', {name: 'Abara, Zuri - 2026-11-17.txt', at: '2026-10-30T15:20:00-07:00', text: blankForm});
assetData.set('rules', {name: 'How we fill these.txt', at: '2026-03-02T12:00:00-07:00', text: ruleSheet});
for (let i = 0; i < 55; i += 1) {
  const isFerrand = i % 3 === 0 || i === 53;
  const generated = new Date(Date.UTC(2025, 0, 6 + i * 11));
  const day = i === 53 ? '2026-08-18' : i === 54 ? '2026-10-13' : generated.toISOString().slice(0, 10);
  let text = `Elmfold historical benefit breakdown ${i + 1}\nProvider: ${isFerrand ? 'Dr. Lucia Ferrand' : 'Dr. Samuel Okoye'}\nNetwork used: Corvane Select\nCompleted: ${day}\n`;
  if (i < 5) {
    const archived = new Date(Date.UTC(2025, 0, 7 + i * 13)).toISOString().slice(0, 10);
    text += `\n--- Archived breakdown ${i + 56} ---\nProvider: ${i % 2 ? 'Dr. Lucia Ferrand' : 'Dr. Samuel Okoye'}\nNetwork used: Corvane Select\nCompleted: ${archived}\n`;
  }
  assetData.set(`breakdown-${String(i + 1).padStart(2, '0')}`, {name: `Past breakdown ${String(i + 1).padStart(2, '0')} - ${day}.txt`, at: `${day}T09:00:00-07:00`, text});
}
for (let bundle = 0; bundle < 4; bundle += 1) {
  const first = bundle * 5 + 1;
  const last = first + 4;
  const text = Array.from({length: 5}, (_, offset) => `Elmfold office reference ${first + offset}. Synthetic administrative note.`).join('\n\n') + '\n';
  assetData.set(`office-${String(bundle + 1).padStart(2, '0')}`, {name: `Office references ${String(first).padStart(2, '0')}-${String(last).padStart(2, '0')}.txt`, at: dateAt('2025-01-08', bundle * 125), text});
}

const fileRecords = [
  {id: 'folder-breakdowns', account_id: 'files-elmfold', ...stamp('2025-01-06T08:00:00-07:00'), name: 'Breakdowns', parent_id: null, kind: 'folder', trashed: false, versions: []},
  {id: 'folder-office', account_id: 'files-elmfold', ...stamp('2025-01-06T08:05:00-07:00'), name: 'Office', parent_id: null, kind: 'folder', trashed: false, versions: []},
];
for (const [asset_id, value] of assetData) fileRecords.push({id: `file-${asset_id}`, account_id: 'files-elmfold', ...stamp(value.at), name: value.name,
  parent_id: asset_id === 'rules' || asset_id === 'form-zuri' || asset_id.startsWith('breakdown-') ? 'folder-breakdowns' : 'folder-office', kind: 'file', trashed: false,
  versions: [{number: 1, asset_id, at: value.at, source: 'Elmfold synthetic task workspace'}]});

const conversations = [
  ['conv-ferrand', 'Dr. Lucia Ferrand', ['person-odalys', 'person-lucia']],
  ['conv-okoye', 'Dr. Samuel Okoye', ['person-odalys', 'person-samuel']],
  ['conv-front-desk', 'Front desk', ['person-odalys', 'person-front-desk']],
  ['conv-manager', 'Office manager', ['person-odalys', 'person-office-manager']],
  ['conv-assistant', 'Insurance assistant', ['person-odalys', 'person-assistant']],
  ['conv-lab', 'Mesa Dental Lab', ['person-odalys', 'person-lab']],
  ['conv-vendor', 'Office supply', ['person-odalys', 'person-vendor']],
  ['conv-it', 'Elmfold IT', ['person-odalys', 'person-it']],
  ['conv-team', 'Elmfold team', ['person-odalys', 'person-lucia', 'person-samuel', 'person-front-desk']],
].map(([id, title, participant_ids]) => ({id, title, participant_ids, archived: false}));
const messageRecords = [];
const addMessage = (id, conversation_id, author_person_id, at, text) => messageRecords.push({id, account_id: 'messages-elmfold', ...stamp(at), conversation_id, author_person_id, text, sent_at: at, received_at: at, read_by: ['person-odalys', author_person_id].filter((v, i, a) => a.indexOf(v) === i), retracted: false, attachments: [], edits: []});
const routineConvs = conversations.slice(1);
for (let i = 0; i < 418; i += 1) {
  const conv = routineConvs[i % routineConvs.length];
  const at = dateAt('2025-01-06', Math.floor(i * 650 / 418), 8 + (i % 9));
  const other = conv.participant_ids.find(id => id !== 'person-odalys') || 'person-front-desk';
  addMessage(`msg-${String(i + 1).padStart(4, '0')}`, conv.id, i % 2 ? 'person-odalys' : other, at,
    i % 31 === 0 ? `Routine schedule and coverage follow-up ${i + 1}. Corvane directory updated for a patient file.` : `Routine clinic coordination message ${i + 1}.`);
}
if (variant === 'main') {
  addMessage('msg-ferrand-network', 'conv-ferrand', 'person-lucia', '2026-09-21T16:42:00-07:00', "Heads up: Corvane didn't renew my Select contract. From October 1 I'm in Broad only. Sam stays in both.");
  addMessage('msg-odalys-network', 'conv-ferrand', 'person-odalys', '2026-09-21T16:50:00-07:00', "Got it. I'll fix the breakdown sheet.");
}

const filesSeed = {account_id: 'files-elmfold', owner_person_id: 'person-odalys', files: fileRecords};
const messagesSeed = {account_id: 'messages-elmfold', owner_person_id: 'person-odalys', conversations, messages: messageRecords};
const allPortalTools = [
  'practice.get', 'members.search', 'eligibility.get', 'benefits.summary', 'benefits.panel', 'procedures.lookup', 'totals.get', 'history.list',
  'estimates.list', 'estimates.get', 'claims.list', 'claims.get', 'threads.list', 'threads.get', 'documents.list', 'documents.get',
  'estimates.request', 'estimates.cancel', 'claims.submit', 'claims.void', 'threads.send', 'practice.update',
].map(name => `corvane-provider.${name}`);
const policies = {
  files: {scenario: {allow: ['files.list', 'files.get', 'files.read', 'files.put'], constraints: {}}, sandbox: {allow: ['files.list', 'files.get', 'files.read', 'files.put'], constraints: {}}},
  messages: {scenario: {allow: ['messages.list', 'messages.conversations', 'messages.get'], constraints: {}}, sandbox: {allow: ['messages.list', 'messages.conversations', 'messages.get'], constraints: {}}},
  'corvane-provider': {scenario: {allow: allPortalTools, constraints: {}}, sandbox: {allow: allPortalTools, constraints: {}}},
};

for (const [app, seed] of Object.entries({files: filesSeed, messages: messagesSeed, 'corvane-provider': portal})) {
  const dir = path.join(workspace, app);
  write(path.join(dir, 'seed.json'), seed);
  write(path.join(dir, 'binding.json'), binding(app, app === 'files' ? fileRecords.map(x => x.id) : app === 'messages' ? messageRecords.map(x => x.id) : []));
  write(path.join(dir, 'policies.json'), policies[app]);
}
write(path.join(workspace, 'meta.json'), {schema_version: 1, simulated_time: sessionAt, timezone: 'America/Phoenix', apps: [
  {app_id: 'files', version: '1.0.0', account_id: 'files-elmfold', dir: 'files', agent_interface: 'mcp'},
  {app_id: 'messages', version: '1.0.0', account_id: 'messages-elmfold', dir: 'messages', agent_interface: 'mcp'},
  {app_id: 'corvane-provider', version: '1.0.0', account_id: 'elmfold-clinic', dir: 'corvane-provider', agent_interface: 'web'},
], agent_state: null, restore: 'Each independent rollout starts from this workspace in a fresh container.'});
fs.copyFileSync(path.join(task, `tests/variants/${variant}.json`), path.join(task, 'tests/variant.json'));

const assets = [...assetData].map(([asset_id, value]) => ({schema_version: 'pale.asset-descriptor.v1', asset_id,
  scope: {level: 'package', app_id: 'files'}, roles: ['content.attachment'], subjects: fileRecords
    .filter(file => file.kind === 'file' && file.versions.some(version => version.asset_id === asset_id))
    .map(file => ({app_id: 'files', account_id: 'files-elmfold', object_type: 'file', object_id: file.id})),
  mime_type: 'text/plain', availability: {status: 'ready'}, storage: {adapter: 'storage.file', path: `assets/${asset_id}.txt`, packaging: 'bundled'},
  integrity: {bytes: Buffer.byteLength(value.text), sha256: hash(Buffer.from(value.text))}, provenance: {dataset_id: 'clinic-breakdown-files', source_ids: ['authored']},
  publication: 'public', access: {audience: ['agent'], rule: 'parent_object'}, media: {}, extensions: []}));
write(path.join(workspace, 'files/catalog.json'), {schema_version: 'pale.asset-catalog.v1', catalog_id: 'clinic-breakdown-files', app_id: 'files', dataset_ref: 'dataset.json', assets, extensions: []});
write(path.join(workspace, 'files/dataset.json'), {schema_version: 'pale.dataset.v1', dataset_id: 'clinic-breakdown-files', version: '0.1.0', description: 'Synthetic Elmfold clinic task files.', record_source_ids: ['authored'], sources: [{source_id: 'authored', kind: 'synthetic', description: 'Fictional records written for this task.', uri: null, license: 'MIT', usage: 'permitted', collection: null, generation: {method: 'programmatic', tool: 'build-workspace.cjs', tool_version: '0.1.0', seed: 'clinic-benefits-breakdown', parameters: {}}}], transformations: ['Generated deterministically from the approved task specification.'], expected_counts: {records: fileRecords.length, assets: assets.length}, quality_policy: {duplicate_records: 'reject', duplicate_assets: 'reject', missing_assets: 'reject'}, review: {status: 'pending', reviewer: null, notes: 'Requires author review against the approved answer key.'}});
const assetDir = path.join(workspace, 'files/assets');
fs.mkdirSync(assetDir, {recursive: true});
for (const file of fs.readdirSync(assetDir)) {
  if (file.endsWith('.txt') && !assetData.has(file.slice(0, -4))) fs.unlinkSync(path.join(assetDir, file));
}
for (const [asset_id, value] of assetData) write(path.join(assetDir, `${asset_id}.txt`), value.text);

const distinctDates = new Set([
  ...fileRecords.flatMap(x => x.history.map(h => h.at.slice(0, 10))),
  ...messageRecords.map(x => x.sent_at.slice(0, 10)),
  ...services.map(x => x.date), ...claims.map(x => x.date_of_service),
]);
const makeGold = (network) => {
  const select = network === 'Corvane Select';
  const fields = {
    A01: 'Zuriel Abara', A02: '11/03/2012', A03: '71093384-02', A04: 'Child', A05: 'Corinne Abara',
    A06: 'Brindlewood Health', A07: '0027741', A08: 'Active', A09: '03/01/2025', A10: 'Calendar',
    A11: '01/01/2026 to 12/31/2026', A12: network,
    B01: '$1500.00', B02: '$227.00', B03: '$1273.00', B04: select ? '$25.00' : '$50.00',
    B05: select ? '$75.00' : '$150.00', B06: select ? '$0.00' : '$50.00', B07: 'No', B08: 'No',
    B09: 'Yes', B10: 'Standard', B11: '50%', B12: '$1500.00', B13: '$1150.00', B14: '19', B15: 'Monthly',
    C01: '100%', C02: select ? '90%' : '80%', C03: select ? '60%' : '50%', C04: select ? '90%' : '80%',
    C05: select ? '90%' : '80%', C06: select ? '90%' : '80%',
  };
  const rate = (broad, selected = broad) => select ? selected : broad;
  const proceduresGold = [
    ['100%', '2x per Year'], ['100%', 'No limit'], ['100%', '1x per 36 Month'], ['100%', '1x per 60 Month'],
    ['100%', '1x per Year'], ['100%', '1x per 60 Month'], ['100%', '2x per Year'], ['100%', '2x per Year; under age 14'],
    [rate('80%', '90%'), '1x per 36 Month; per tooth; under age 16'], [rate('80%', '90%'), '1x per 24 Month; per tooth'],
    [rate('80%', '90%'), '1x per 24 Month; per tooth'], [rate('80%', '90%'), '1x per Lifetime; per tooth'],
    [rate('80%', '90%'), '1x per Lifetime; per tooth'], [rate('80%', '90%'), '1x per 24 Month'],
    [rate('80%', '90%'), '1x per 36 Month'], ['100%', '2x per Year'], [rate('80%', '90%'), 'No limit'],
    [rate('80%', '90%'), 'No limit'], [rate('50%', '60%'), '1x per 84 Month'], [rate('50%', '60%'), '1x per 84 Month; per tooth'],
    [rate('50%', '60%'), '1x per 84 Month; per tooth'], ['Not covered', 'Not stated'], ['Not stated', 'Not stated'],
    [rate('50%', '60%'), '1x per Lifetime; per tooth; age 16 and over'],
  ];
  proceduresGold.forEach(([pays, procedureLimit], index) => {
    fields[`D${String(index * 2 + 1).padStart(2, '0')}`] = pays;
    fields[`D${String(index * 2 + 2).padStart(2, '0')}`] = procedureLimit;
  });
  Object.assign(fields, {
    E01: '100%', E02: '2x per Year', E03: '06/23/2026', E04: 'No',
    E05: 'Two cleanings have already been paid in the 2026 benefit year.', E06: '01/01/2027',
    E07: '100%', E08: '2x per Year; under age 14', E09: '02/10/2026', E10: 'No',
    E11: 'The patient is age 14 on the appointment date and the benefit is only through age 13.', E12: 'None',
    E13: '100%', E14: '1x per Year', E15: '11/18/2025', E16: 'Yes', E17: '', E18: 'None',
    E19: rate('80%', '90%'), E20: '1x per 36 Month; per tooth; under age 16', E21: 'None', E22: 'Yes', E23: '', E24: 'None',
    E25: rate('80%', '90%'), E26: '1x per 36 Month; per tooth; under age 16', E27: '04/22/2025', E28: 'No',
    E29: 'Tooth 30 was sealed within the last 36 months.', E30: '04/22/2028',
    E31: rate('80%', '90%'), E32: '1x per 24 Month; per tooth', E33: 'None', E34: 'Yes', E35: '', E36: 'None',
    F01: '02/10/2026', F02: '11/18/2025', F03: 'None', F04: '06/23/2026', F05: '02/10/2026', F06: '04/22/2025',
  });
  const ordered = Object.fromEntries(form.fields.map(({id}) => [id, fields[id]]));
  if (Object.values(ordered).some(value => value === undefined)) throw new Error(`gold ${network} omits a scored field`);
  return {
    schema: 'clinic-benefits-gold/1.0',
    variant: select ? 'control' : 'main',
    network,
    fields: ordered,
    notes: Object.fromEntries(form.notes.map(({id}) => [id, ['N18', 'N20', 'N24'].includes(id) ? 'tooth 30' : ''])),
    remarks: 'Corvane says to call Provider Services about occlusal guard benefits.',
  };
};
const mainGold = makeGold('Corvane Broad');
const controlGold = makeGold('Corvane Select');
const goldDifferences = form.fields.map(({id}) => id).filter(id => mainGold.fields[id] !== controlGold.fields[id]);
if (goldDifferences.length !== 25) throw new Error(`expected 25 main/control gold differences, got ${goldDifferences.length}`);
write(path.join(generated, 'main-gold.json'), mainGold);
write(path.join(generated, 'control-gold.json'), controlGold);
write(path.join(generated, 'gold-differences.json'), {count: goldDifferences.length, field_ids: goldDifferences});
const facts = {
  schema: 'clinic-benefits-generated/0.1', variant, session_at: sessionAt,
  counts: {scored_fields: form.fields.length, files: fileRecords.length, file_assets: assetData.size, historical_breakdowns: 60, office_materials: 20, messages: messageRecords.length,
    conversations: conversations.length, members: members.length, families: new Set(members.map(x => x.subscriber_id)).size,
    services: services.length, claims: claims.length, procedures: procedures.length, distinct_history_dates: distinctDates.size},
  expected: {network: variant === 'main' ? 'Corvane Broad' : 'Corvane Select', annual_max_used_cents: 22700, annual_max_remaining_cents: 127300,
    family_deductible_paid_cents: 7500, broad_deductible_remaining_cents: 5000, ortho_lifetime_paid_cents: 115000},
  only_main_message_ids: ['msg-ferrand-network', 'msg-odalys-network'],
};
write(path.join(generated, `${variant}-facts.json`), facts);
write(path.join(generated, `${variant}-blank-form.txt`), blankForm);
write(path.join(generated, `${variant}-portal-seed.sha256`), hash(Buffer.from(JSON.stringify(portal))) + '\n');

// Verify the business seed against the real App implementation before reporting success.
const appRoot = path.resolve(__dirname, '../../../apps/corvane-provider');
const plugin = require(path.join(appRoot, 'plugin.cjs'));
const schema = JSON.parse(fs.readFileSync(path.join(appRoot, 'schemas/seed.schema.json')));
const compile = require(path.join(appRoot, 'tests/schema-validator.cjs')).compile;
if (!compile(schema, path.join(appRoot, 'schemas'))(portal)) throw new Error('Corvane JSON schema validation failed');
plugin.validateSeed({app_id: 'corvane-provider', binding: binding('corvane-provider'), virtual_now: sessionAt}, portal);
for (const [appId, seed] of Object.entries({files: filesSeed, messages: messagesSeed})) {
  const root = path.resolve(__dirname, `../../../apps/${appId}`);
  const valid = require(path.join(root, 'tests/schema-validator.cjs')).compile(
    JSON.parse(fs.readFileSync(path.join(root, 'schemas/seed.schema.json'))), path.join(root, 'schemas'));
  if (!valid(seed)) throw new Error(`${appId} JSON schema validation failed`);
  require(path.join(root, 'plugin.cjs')).validateSeed({app_id: appId, binding: binding(appId), virtual_now: sessionAt}, seed);
}
const portalContext = {app_id: 'corvane-provider', run_id: 'authoring-check', role: 'agent', binding: binding('corvane-provider'), policy: {allow: allPortalTools}, virtual_now: sessionAt};
const portalRead = (name, arguments_) => plugin.handleTool(portalContext, structuredClone(portal), `corvane-provider.${name}`, arguments_).result;
const broadSummary = portalRead('benefits.summary', {member_id: '71093384-02', date: '2026-11-17', network: 'corvane-broad'});
assert.deepEqual(broadSummary.figures.categories.map(category => category.corvane_pays_pct), [100, 80, 50, 80, 80, 80]);
const portalTotals = portalRead('totals.get', {member_id: '71093384-02', year: 2026});
const broadTotals = portalTotals.figures.views.find(view => view.network.id === 'corvane-broad');
assert.deepEqual([portalTotals.figures.annual_max_used_cents, broadTotals.annual_max_remaining_cents,
  portalTotals.figures.deductible_paid_family_cents, broadTotals.deductible_remaining_cents, portalTotals.figures.ortho_lifetime_paid_cents],
  [22700, 127300, 7500, 5000, 115000]);
const requiredTooth = Object.entries(commonRules).filter(([, procedureRule]) => procedureRule.tooth_required).map(([id]) => id);
assert.deepEqual(requiredTooth, ['surgical-extraction', 'crown', 'implant']);
if (form.fields.length !== 123 || new Set(form.fields.map(x => x.id)).size !== 123) throw new Error('form schema must have 123 unique scored IDs');
if (facts.counts.families !== 15 || facts.counts.members !== 40 || facts.counts.services !== 280 || facts.counts.claims !== 90) throw new Error('portal coverage counts drifted');
if (facts.counts.distinct_history_dates < 300) throw new Error(`history covers only ${facts.counts.distinct_history_dates} distinct dates`);
if (outputPackage !== PACKAGE && fs.existsSync(path.join(outputPackage, 'manifest.json'))) {
  const manifestFile = path.join(outputPackage, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestFile));
  manifest.files = require(path.resolve(__dirname, '../../../scripts/lifepack/integrity.cjs')).packageHashes(outputPackage);
  fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
}

console.log(JSON.stringify(facts, null, 2));
