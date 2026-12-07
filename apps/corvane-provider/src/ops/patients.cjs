'use strict';
/*
 * Patient search and Eligibility.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** members.search */
function search(ctx, data, args) {
  return notImplemented('members.search');
}

/** eligibility.get */
function eligibility(ctx, data, args) {
  return notImplemented('eligibility.get');
}

module.exports = {search, eligibility};
