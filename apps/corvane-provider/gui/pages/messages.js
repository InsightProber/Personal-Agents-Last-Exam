// Provider Services messages: placeholder until the pages land with their own pull request.
import * as ui from '../lib/ui.js';

function placeholder(ctx) {
  ctx.root.append(ui.notice({ kind: 'info', text: 'This page is not available yet.' }));
}

export const list = placeholder;
export const create = placeholder;
export const detail = placeholder;
