'use strict';
/*
 * A member's paid service lines: services[] (paid to other offices) plus the paid lines of the
 * practice's processed claims. Depends on dates.cjs only.
 */
const todo = what => { throw Object.assign(new Error('not implemented: engine/history.' + what), {code: 'invalid_state'}); };

/**
 * @typedef {object} PaidLine
 * @property {string} date 'YYYY-MM-DD' (the service date or the claim's date_of_service)
 * @property {string} procedure_id
 * @property {string|null} tooth
 * @property {number} allowed_cents
 * @property {number} deductible_cents
 * @property {number} paid_cents
 * @property {{kind: 'service', id: string}|{kind: 'claim', id: string, line_no: number}} source
 */

/**
 * The member's paid lines, newest date first. Lines of the same date keep seed order: services in
 * array order, then claim lines in claim and line order. Denied lines and lines of claims that are
 * not processed are not history.
 * @param {object} data the seed
 * @param {string} memberId
 * @returns {PaidLine[]}
 */
function paidLines(data, memberId) { return todo('paidLines'); }

/**
 * The IDs of every member on the member's subscriber ID (the family), the member included, in seed
 * order. Family deductible sums over them.
 * @param {object} data
 * @param {object} member seed members[] entry
 * @returns {string[]}
 */
function familyIds(data, member) { return todo('familyIds'); }

module.exports = {paidLines, familyIds};
