'use strict';
/*
 * What a member has used in a benefit year, and what is left in each view. Depends on dates, plan
 * and history. Nothing here is stored: totals are sums over
 * history.paidLines.
 */
const todo = what => { throw Object.assign(new Error('not implemented: engine/totals.' + what), {code: 'invalid_state'}); };

/**
 * @typedef {object} Usage
 * @property {number} annual_max_used_cents paid_cents of the member's non-orthodontic lines in the year
 * @property {number} deductible_paid_member_cents deductible_cents of the member's lines in the year
 * @property {number} deductible_paid_family_cents the same over every member of the family
 * @property {number} ortho_lifetime_paid_cents paid_cents of all the member's orthodontic lines, any year
 */

/**
 * Sums the member's paid lines dated inside the benefit year (whatever their date relative to today).
 * @param {object} data the seed
 * @param {object} member seed members[] entry
 * @param {{start: string, end: string}} year a dates.benefitYear() result
 * @returns {Usage}
 */
function usage(data, member, year) { return todo('usage'); }

/**
 * What is left under one view's figures, never below zero: annual maximum less used; the lesser of
 * (individual deductible less the member's) and (family deductible less the family's); orthodontic
 * lifetime maximum less the orthodontic paid (null when the view has no orthodontic benefit).
 * @param {object} figures versions[].views[viewId]
 * @param {Usage} used
 * @returns {{annual_max_remaining_cents: number, deductible_remaining_cents: number, ortho_remaining_cents: number|null}}
 */
function remaining(figures, used) { return todo('remaining'); }

module.exports = {usage, remaining};
