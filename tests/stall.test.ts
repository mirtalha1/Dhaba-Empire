import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THINGS } from '../src/content/economy.ts';
import { layout } from '../src/views/layout.ts';
import { matkaIceAt, potJarSpots } from '../src/views/paint/fine/stall.ts';

test('pot spice jars sit on the front of the stall table, never on a second table', () => {
  const l = layout(200, 150);
  const x0 = l.stall.x, top = l.stall.base - 12, width = l.stall.width;
  const jars = ['elaichi', 'adrak', 'gur', 'pudina', 'malai', 'dalcheeni', 'zafran'];
  for (const id of jars) assert.ok(THINGS.some((t) => t.id === id), id);
  for (let n = 1; n <= jars.length; n++) {
    const spots = potJarSpots(x0, width, top, jars.slice(0, n));
    assert.equal(spots.length, n);
    for (const [i, s] of spots.entries()) {
      assert.ok(s.x >= x0 && s.x + s.w <= x0 + width, `${s.id} outside the table: ${JSON.stringify(s)}`);
      if (i) assert.ok(s.x >= spots[i - 1].x + spots[i - 1].w, `${s.id} overlaps ${spots[i - 1].id}`);
      assert.equal(s.y, top + 2.6);
    }
  }
  const one = potJarSpots(x0, width, top, ['elaichi']);
  assert.equal(one.length, 1);
  assert.ok(one[0].x > x0 + 10 && one[0].x + one[0].w < x0 + width);
});

test('the ice for the matka sits in its mouth, with no separate block on the ground', () => {
  const l = layout(200, 150), at = matkaIceAt(l.stall);
  assert.ok(at.x > l.stall.x - 11.8 && at.x < l.stall.x - 3.2, `ice x ${at.x}`);
  assert.ok(at.y > l.stall.base - 19 && at.y < l.stall.base - 15.5, `ice y ${at.y}`);
  assert.ok(at.y < l.stall.base, 'not on the ground beside the matka');
});
