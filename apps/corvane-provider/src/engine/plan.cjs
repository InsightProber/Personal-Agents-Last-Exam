'use strict';
/*
 * Plan versions, views and procedure rules. Depends on dates.cjs only.
 * A view is a network ID of the plan or OUT_OF_NETWORK; plans[].network_ids gives the networks in
 * page order and the first is the default view.
 */
const todo = what => { throw Object.assign(new Error('not implemented: engine/plan.' + what), {code: 'invalid_state'}); };

/** The view ID of care outside every network. Equal to contract.OUT_OF_NETWORK (checked by a test). */
const OUT_OF_NETWORK = 'out-of-network';

/**
 * The plan's view IDs in page order: its networks, then OUT_OF_NETWORK.
 * @param {object} plan seed plans[] entry
 * @returns {string[]}
 */
function viewIds(plan) { return todo('viewIds'); }

/**
 * The version in force on date: the one with the latest effective_from on or before date. A version
 * has no end date; the last one stays in force for every later date.
 * @param {object} plan seed plans[] entry
 * @param {string} date 'YYYY-MM-DD'
 * @returns {object|null} plans[].versions[] entry; null when date is before the first version
 */
function versionOn(plan, date) { return todo('versionOn'); }

/**
 * The effective_from of the first version that starts after date, or null. One of the two sources
 * of candidates for the next payable date (a new version may change the rules).
 * @param {object} plan
 * @param {string} date 'YYYY-MM-DD'
 * @returns {string|null}
 */
function nextVersionStart(plan, date) { return todo('nextVersionStart'); }

/**
 * The version's rule for a procedure. A procedure without a rule is not covered.
 * @param {object} version plans[].versions[] entry
 * @param {string} procedureId
 * @returns {object|null} versions[].rules[procedureId]
 */
function procedureRule(version, procedureId) { return todo('procedureRule'); }

/**
 * The percentage Corvane pays for a procedure in a view: the view's ortho.pct for an orthodontic
 * procedure; otherwise rule.pct_override[viewId] when present, else the view's category_pct for the
 * procedure's category. The patient pays 100 minus this.
 * @param {object} version
 * @param {string} viewId
 * @param {object} procedure seed procedures[] entry
 * @returns {number|null} 0-100; null when the procedure has no rule, or no percentage applies
 */
function corvanePct(version, viewId, procedure) { return todo('corvanePct'); }

/**
 * The plan's allowed amount for a procedure in a view.
 * @param {object} rule versions[].rules[] entry
 * @param {string} viewId
 * @returns {number} cents
 */
function allowedCents(rule, viewId) { return todo('allowedCents'); }

module.exports = {OUT_OF_NETWORK, viewIds, versionOn, nextVersionStart, procedureRule, corvanePct, allowedCents};
