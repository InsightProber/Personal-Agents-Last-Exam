'use strict';
/*
 * Claims.
 * Handlers: (ctx, data, args) -> {data, result}; result has exactly the keys of the operation's output in
 * src/contract.cjs, without status, app_id and version (Core adds them). Writes change and return data.
 */
const {notImplemented} = require('../contract.cjs');

/** claims.list */
function list(ctx, data, args) {
  return notImplemented('claims.list');
}

/** claims.get */
function get(ctx, data, args) {
  return notImplemented('claims.get');
}

/** claims.submit */
function submit(ctx, data, args) {
  return notImplemented('claims.submit');
}

/** claims.void */
function voidClaim(ctx, data, args) {
  return notImplemented('claims.void');
}

module.exports = {list, get, submit, void: voidClaim};
