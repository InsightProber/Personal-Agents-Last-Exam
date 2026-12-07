'use strict';
/*
 * Procedure lookup.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** procedures.lookup */
function lookup(ctx, data, args) {
  return notImplemented('procedures.lookup');
}

module.exports = {lookup};
