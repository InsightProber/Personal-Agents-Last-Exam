'use strict';
/*
 * Event estimate.decided. Payload, effect and errors: EVENTS in src/contract.cjs.
 * apply(ctx, data, event) -> data. ctx.virtual_now equals event.at while it runs; ctx.role is infra.
 * Throw not_found / invalid_input as listed; Core then validates the result (seed schema and
 * validateSeed), so the handler does not repeat those checks.
 */
const {notImplemented} = require('../contract.cjs');

function apply(ctx, data, event) {
  return notImplemented('estimate.decided');
}

module.exports = {apply};
