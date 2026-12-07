'use strict';
/*
 * Totals and Service history.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** totals.get */
function totals(ctx, data, args) {
  return notImplemented('totals.get');
}

/** history.list */
function history(ctx, data, args) {
  return notImplemented('history.list');
}

module.exports = {totals, history};
