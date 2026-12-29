import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRAIN, TRAINS, trainAt, trainHead, trainKForPole } from '../src/views/daylight.ts';
import { LAYER } from '../src/views/layers.ts';
import { poleXs } from '../src/views/paint/fine/ground.ts';

// Mir: "the train seems to be magically in front of poles when tracks are behind".
test('the train is drawn over the land and under the poles and trees', () => {
  assert.ok(LAYER.train > LAYER.land, 'the train is over the fields and town behind it');
  assert.ok(LAYER.near > LAYER.train, 'the poles and roadside trees are in front of the train');
  assert.ok(LAYER.land > LAYER.sun, 'the land is in front of the sun');
});

test('there is a moment in the morning when a carriage passes in front of a pole and behind it', () => {
  for (const w of [160, 180, 195, 240, 320]) {
    for (const poleX of poleXs(w)) {
      const k = trainKForPole(w, poleX);
      assert.ok(k > TRAINS[0][0] && k < TRAINS[0][1], `the train is in its first run at ${w} wide`);
      assert.ok(trainAt(k) !== null);
      const head = trainHead(k, w)!;
      const under = [0, 1, 2, 3, 4, 5, 6].some((i) => { const from = head - (i + 1) * TRAIN.car; return poleX >= from && poleX <= from + TRAIN.car - 1; });
      assert.ok(under, `a carriage covers the pole at ${poleX} when ${w} wide`);
    }
  }
});
