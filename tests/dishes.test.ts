import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dishComplaint, dishPull, dishTaste, dishWith, levelsOf, partsOf } from '../src/rules/dishes.ts';

test('a side made the way the day wants draws more than one left plain or made wrong', () => {
  const plain = dishPull('pakora', {}, 'rain', null);
  const right = dishPull('pakora', { dishes: { pakora: [5, 4] } }, 'rain', null);
  const wrong = dishPull('pakora', { dishes: { pakora: [1, 1] } }, 'rain', null);
  assert.ok(right > plain && plain > wrong);
  assert.equal(dishTaste('pakora', { dishes: { pakora: [5, 4] } }, 'rain', null), 1);
  assert.equal(dishComplaint('pakora', { dishes: { pakora: [1, 4] } }, 'rain', null), 'Mirch kam hai!');
  assert.equal(dishComplaint('pakora', { dishes: { pakora: [5, 4] } }, 'rain', null), null);
});

test('salt lassi has salt where the sweet one has sugar, mango adds a part, and a kind that suits the day draws more', () => {
  assert.equal(partsOf('lassi', { lassi: 'namkeen' })[1].name, 'Namak');
  assert.equal(partsOf('lassi', { lassi: 'aam' }).length, 4);
  assert.ok(dishPull('lassi', { lassi: 'namkeen' }, 'heat', null) > dishPull('lassi', {}, 'heat', null));
});

test('changing one part keeps the rest, and a part is held between one and five', () => {
  assert.deepEqual(levelsOf('pink', {}), [3, 3, 3]);
  assert.deepEqual(dishWith('pink', { dishes: { pink: [2, 4, 1] } }, 1, 9).pink, [2, 5, 1]);
});
