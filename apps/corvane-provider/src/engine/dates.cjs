'use strict';
/*
 * Calendar arithmetic on 'YYYY-MM-DD' strings. The bottom of the engine: it imports nothing.
 * Dates compare as strings ('2026-03-01' < '2026-11-18'); no Date object leaves this file.
 * isDate and localDate are implemented; every operation needs them.
 */
const todo = what => { throw Object.assign(new Error('not implemented: engine/dates.' + what), {code: 'invalid_state'}); };

/**
 * Whether value is a 'YYYY-MM-DD' string naming a real calendar day ('2026-02-29' is not).
 * @param {unknown} value
 * @returns {boolean}
 */
function isDate(value) {
  if (typeof value !== 'string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const last = new Date(0);
  last.setUTCFullYear(y, m, 0);
  return m >= 1 && m <= 12 && d >= 1 && d <= last.getUTCDate();
}

const formatters = new Map();
/**
 * The calendar date of an instant in a time zone: localDate('2026-11-18T06:30:00Z', 'America/Phoenix')
 * is '2026-11-17'. "Today" everywhere in the App is localDate(ctx.virtual_now, data.timezone).
 * @param {string} instant ISO date-time with an offset
 * @param {string} timeZone IANA zone, for example 'America/Phoenix'
 * @returns {string} 'YYYY-MM-DD'
 */
function localDate(instant, timeZone) {
  if (!formatters.has(timeZone)) {
    formatters.set(timeZone, new Intl.DateTimeFormat('en-US', {timeZone, year: 'numeric', month: '2-digit', day: '2-digit'}));
  }
  const parts = formatters.get(timeZone).formatToParts(new Date(instant));
  const part = type => parts.find(p => p.type === type).value;
  return part('year').padStart(4, '0') + '-' + part('month') + '-' + part('day');
}

/**
 * date plus days (negative days go back).
 * @param {string} date 'YYYY-MM-DD'
 * @param {number} days whole days
 * @returns {string} 'YYYY-MM-DD'
 */
function addDays(date, days) { return todo('addDays'); }

/**
 * The same day months later; when the target month is shorter, its last day:
 * addMonths('2026-01-31', 1) is '2026-02-28', addMonths('2024-02-29', 12) is '2025-02-28'.
 * @param {string} date 'YYYY-MM-DD'
 * @param {number} months whole months, 0 or more
 * @returns {string} 'YYYY-MM-DD'
 */
function addMonths(date, months) { return todo('addMonths'); }

/**
 * Age in whole years on date. The birthday itself counts; someone born on February 29 turns a year
 * older on March 1 in common years.
 * @param {string} dateOfBirth 'YYYY-MM-DD'
 * @param {string} date 'YYYY-MM-DD', not before dateOfBirth
 * @returns {number}
 */
function ageOn(dateOfBirth, date) { return todo('ageOn'); }

/**
 * The date someone born on dateOfBirth reaches age (February 29 births: March 1 in common years).
 * Used for the next payable date when a member is below a limit's min_age.
 * @param {string} dateOfBirth 'YYYY-MM-DD'
 * @param {number} age whole years
 * @returns {string} 'YYYY-MM-DD'
 */
function birthday(dateOfBirth, age) { return todo('birthday'); }

/**
 * The benefit year containing date, for a plan whose benefit year starts on the first day of
 * startMonth: benefitYear('2026-03-10', 7) is {year: 2025, start: '2025-07-01', end: '2026-06-30'}.
 * year is the calendar year in which the benefit year starts (totals.get's benefit_year input).
 * @param {string} date 'YYYY-MM-DD'
 * @param {number} startMonth 1-12, plans[].benefit_year_start_month
 * @returns {{year: number, start: string, end: string}}
 */
function benefitYear(date, startMonth) { return todo('benefitYear'); }

/**
 * The benefit year that starts in year: benefitYearStarting(2026, 1) is
 * {year: 2026, start: '2026-01-01', end: '2026-12-31'}.
 * @param {number} year
 * @param {number} startMonth 1-12
 * @returns {{year: number, start: string, end: string}}
 */
function benefitYearStarting(year, startMonth) { return todo('benefitYearStarting'); }

module.exports = {isDate, localDate, addDays, addMonths, ageOn, birthday, benefitYear, benefitYearStarting};
