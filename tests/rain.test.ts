import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inUse, peopleIn, perksOf } from '../src/rules/things.ts';
import { COTS, ENDS, overCot, TABLE, WAIT, wayRound } from '../src/rules/places.ts';

test('in the rain the charpais are stood up, and bring nobody and no tips', () => {
  const owned = ['charpai', 'charpai2', 'dari'] as const;
  assert.deepEqual(inUse(owned, 'rain'), ['dari']);
  assert.deepEqual(perksOf(inUse(owned, 'rain')), perksOf(['dari']));
});

test('when the rain stops they are out again', () => {
  for (const sky of ['clear', 'heat', 'fog', 'dust'] as const) assert.deepEqual(inUse(['charpai'], sky), ['charpai']);
});

test('under a tarpaulin the charpais stay in use in the rain, and more come out in rain, dust and heat', () => {
  const owned = ['charpai', 'charpai2'] as const, covered = ['charpai', 'charpai2', 'tarp'] as const;
  assert.deepEqual(inUse(covered, 'rain'), [...covered]);
  for (const sky of ['rain', 'dust', 'heat'] as const) assert.ok(peopleIn(sky, perksOf(covered)) > peopleIn(sky, perksOf(owned)), sky);
  assert.equal(peopleIn('clear', perksOf(covered)), peopleIn('clear', perksOf(owned)));
});

test('the tarpaulin does not reach the third charpai, so it is stood up in any rain', () => {
  assert.ok(!inUse(['charpai', 'charpai2', 'charpai3', 'tarp'], 'rain').includes('charpai3'));
  assert.ok(inUse(['charpai', 'charpai2', 'charpai3'], 'clear').includes('charpai3'));
});

test('nobody has to walk over a charpai or the table: there is a way round to every spot', () => {
  const spots = [...WAIT, ENDS.left, ENDS.right, { x: -2, y: 26 }, { x: 47, y: 26 }, { x: -120, y: 15 }, { x: 170, y: 15 }];
  for (const a of spots) for (const b of spots) {
    let at = a;
    for (let i = 0; i < 6 && (at.x !== b.x || at.y !== b.y); i++) {
      const next = wayRound(at, b, [TABLE, ...COTS]);
      assert.ok(![TABLE, ...COTS].some((cot) => overCot(at, next, cot)), `${JSON.stringify(a)} to ${JSON.stringify(b)}`);
      at = next;
    }
    assert.deepEqual(at, b);
  }
});
