'use strict';
/*
 * Line-by-line pricing of a claim or an estimate. The top of the engine: uses dates, plan, payable,
 * totals and history.
 */
const todo = what => { throw Object.assign(new Error('not implemented: engine/pricing.' + what), {code: 'invalid_state'}); };

/**
 * @typedef {object} PricedLine the priced fields of a claims[]/estimates[] line
 * @property {'paid'|'denied'} outcome
 * @property {number} allowed_cents
 * @property {number} deductible_cents
 * @property {number} paid_cents what Corvane pays (claim) or would pay (estimate)
 * @property {number} patient_cents allowed_cents - paid_cents
 * @property {import('./payable.cjs').ReasonCode|null} reason denied lines: the first failed check
 * @property {'annual_max'|'ortho_max'|null} note paid lines whose payment a maximum reduced (keys of contract.NOTES)
 */

/**
 * Prices lines in order under a view, as of date. Per line: payable.check (lines paid earlier in this
 * call count toward limits); a failure is denied with all amounts 0. Otherwise allowed = min(fee,
 * plan allowed); the deductible left (if the rule applies it) comes off first; Corvane pays
 * floor((rest * pct + 50) / 100), capped by the annual maximum left (orthodontic lines: by the
 * orthodontic lifetime maximum left, and they do not use the annual maximum); the line's deductible
 * and payment then count for the next line. Nothing in data changes.
 * @param {object} data the seed
 * @param {object} member seed members[] entry
 * @param {string} viewId a view of the member's plan
 * @param {string} date date_of_service or planned_date
 * @param {{procedure_id: string, tooth?: string, fee_cents: number}[]} lines claim or estimate lines
 * @returns {PricedLine[]} one per line, same order
 */
function price(data, member, viewId, date, lines) { return todo('price'); }

module.exports = {price};
