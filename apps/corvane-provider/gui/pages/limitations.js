// Limitations and exclusions: placeholder until the page lands with its own pull request.
import * as ui from '../lib/ui.js';

export function render(ctx) {
  ctx.root.append(ui.notice({ kind: 'info', text: 'This page is not available yet.' }));
}
