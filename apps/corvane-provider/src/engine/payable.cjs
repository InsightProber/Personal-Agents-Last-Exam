'use strict';
/*
 * Whether a procedure is payable for a member on a date, and the next date it would be. Depends on
 * dates, plan, coverage and history.
 *
 * The five checks run in this order and the first failure is the reason (the keys of
 * contract.REASONS): coverage (covered on the date), not_covered (the version in force has a rule),
 * age (age on the date inside the rule's age band; orthodontic procedures use the age on the
 * member's earliest paid orthodontic line, if any), waiting (Covered since + waiting_months has
 * passed), limit (one more paid line on the date keeps the procedure's group within its limit).
 * Payable ignores the deductible and the annual maximum.
 */
const todo = what => { throw Object.assign(new Error('not implemented: engine/payable.' + what), {code: 'invalid_state'}); };

/**
 * @typedef {'coverage'|'not_covered'|'age'|'waiting'|'limit'} ReasonCode
 * @typedef {{date: string, procedure_id: string, tooth: string|null}} LineRef a paid line, or one
 *   priced earlier in the same claim (history.PaidLine fits)
 */

/**
 * The five checks on one date. A group is the member's paid lines of the procedure (of the same
 * tooth when the limit is per tooth), from any office; lines dated after date count too. When the
 * limit is per tooth and tooth is null, the limit check is skipped.
 * @param {object} data the seed
 * @param {object} member seed members[] entry
 * @param {string} procedureId
 * @param {string|null} tooth normalized tooth
 * @param {string} date 'YYYY-MM-DD'
 * @param {LineRef[]} [extraLines] lines paid earlier in the claim being priced; they count as history
 * @returns {{payable: true}|{payable: false, reason: ReasonCode}}
 */
function check(data, member, procedureId, tooth, date, extraLines = []) { return todo('check'); }

/**
 * check() plus, when not payable, the next date on which all five checks pass: the earliest of the
 * failed check's candidate (coverage: effective_on when not yet effective; age: the birthday that
 * reaches min_age; waiting: Covered since + waiting_months; limit: next benefit year start, or the
 * earliest date a group line leaves the rolling window) and the next version's start, re-checked
 * on that day and searched onward. null when there is no candidate, the candidate is after
 * terminated_on, or after 50 rounds.
 * @param {object} data
 * @param {object} member
 * @param {string} procedureId
 * @param {string|null} tooth
 * @param {string} date
 * @returns {{payable: boolean, reason: ReasonCode|null, next_date: string|null}}
 */
function answer(data, member, procedureId, tooth, date) { return todo('answer'); }

/**
 * The latest date on or before date on which the procedure was paid for the member: for that tooth
 * when tooth is given, else for any tooth.
 * @param {object} data
 * @param {string} memberId
 * @param {string} procedureId
 * @param {string|null} tooth
 * @param {string} date
 * @returns {string|null} 'YYYY-MM-DD'
 */
function lastPaidDate(data, memberId, procedureId, tooth, date) { return todo('lastPaidDate'); }

/**
 * Replays one group in date order against the rule in force on each line's date: each line's age
 * must be inside the age band and no line may exceed the count in its window (benefit year,
 * rolling months: an earlier line is inside when its date plus the months is after the later date,
 * or lifetime). The same function answers check()'s limit step and seed validation step 5.
 * @param {object} data
 * @param {object} member
 * @param {LineRef[]} lines the group's lines, any order
 * @returns {{ok: true}|{ok: false, reason: 'age'|'limit', line: LineRef}}
 */
function groupHolds(data, member, lines) { return todo('groupHolds'); }

module.exports = {check, answer, lastPaidDate, groupHolds};
