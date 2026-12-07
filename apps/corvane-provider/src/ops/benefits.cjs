'use strict';
/*
 * Benefits summary and Limitations and exclusions.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** benefits.summary */
function summary(ctx, data, args) {
  return notImplemented('benefits.summary');
}

/** benefits.panel */
function panel(ctx, data, args) {
  return notImplemented('benefits.panel');
}

module.exports = {summary, panel};
