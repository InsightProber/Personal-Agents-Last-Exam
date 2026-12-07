'use strict';
/*
 * Provider Services messages.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** threads.list */
function list(ctx, data, args) {
  return notImplemented('threads.list');
}

/** threads.get */
function get(ctx, data, args) {
  return notImplemented('threads.get');
}

/** threads.send */
function send(ctx, data, args) {
  return notImplemented('threads.send');
}

module.exports = {list, get, send};
