'use strict';
/*
 * Documents and notices.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** documents.list */
function list(ctx, data, args) {
  return notImplemented('documents.list');
}

/** documents.get */
function get(ctx, data, args) {
  return notImplemented('documents.get');
}

module.exports = {list, get};
