import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inUse, peopleIn, perksOf } from '../src/rules/things.ts';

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
