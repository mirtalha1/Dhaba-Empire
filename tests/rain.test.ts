import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inUse, perksOf } from '../src/rules/things.ts';

test('in the rain the charpais are stood up, and bring nobody and no tips', () => {
  const owned = ['charpai', 'charpai2', 'dari'] as const;
  assert.deepEqual(inUse(owned, 'rain'), ['dari']);
  assert.deepEqual(perksOf(inUse(owned, 'rain')), perksOf(['dari']));
});

test('when the rain stops they are out again', () => {
  for (const sky of ['clear', 'heat', 'fog', 'dust'] as const) assert.deepEqual(inUse(['charpai'], sky), ['charpai']);
});
