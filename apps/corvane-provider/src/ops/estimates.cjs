'use strict';
/*
 * Estimates.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** estimates.list */
function list(ctx, data, args) {
  return notImplemented('estimates.list');
}

/** estimates.get */
function get(ctx, data, args) {
  return notImplemented('estimates.get');
}

/** estimates.request */
function request(ctx, data, args) {
  return notImplemented('estimates.request');
}

/** estimates.cancel */
function cancel(ctx, data, args) {
  return notImplemented('estimates.cancel');
}

module.exports = {list, get, request, cancel};
