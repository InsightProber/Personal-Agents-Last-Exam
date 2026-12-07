'use strict';
// 示例核对 (example check): every scene in tests/fixtures/examples/ passes the input and output
// schemas, and, for operations already implemented, the real result on the page-state seed equals
// the scene's result (Core's version and duplicate are not compared). A scene is skipped from its
// first call that answers "not implemented:". tools/refresh-examples.cjs rewrites the results.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {playScene, sceneProblems} = require('../harness.cjs');

const dir = path.resolve(__dirname, '../fixtures/examples');
const scenes = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();

test('示例核对', async t => {
  assert.ok(scenes.length > 0, 'no example scenes');
  for (const file of scenes) {
    await t.test(file.slice(0, -'.json'.length), st => {
      const scene = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      assert.deepEqual(sceneProblems(scene), []);
      const {results, stopped} = playScene(scene);
      results.forEach((result, i) => assert.deepEqual(result, scene.calls[i].result, 'call ' + (i + 1) + ' (' + scene.calls[i].name + ')'));
      if (stopped) st.skip('from call ' + (stopped.index + 1) + ': ' + stopped.message);
    });
  }
});
