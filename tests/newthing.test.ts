import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comingNext, newThing, type ThingId } from '../src/rules/things.ts';

test('a bare stall gets garland on day 1 and rusks on day 2', () => {
  assert.equal(newThing([], 1)?.id, 'garland');
  assert.equal(newThing([], 2)?.id, 'rusks');
});

test('each morning from day 2 to 12 the new thing is the one announced the evening before, while it is not owned', () => {
  for (let day = 2; day <= 12; day++) {
    assert.deepEqual(newThing([], day), comingNext([], day - 1));
  }
  const owned: ThingId[] = ['garland', 'slate', 'matka'];
  for (let day = 2; day <= 12; day++) {
    const fresh = newThing(owned, day);
    if (fresh && !owned.includes(fresh.id)) assert.deepEqual(fresh, comingNext(owned, day - 1));
  }
});

test('on day 2 with rusks owned, newThing still returns rusks, so packets are not called new', () => {
  assert.equal(newThing(['rusks'], 2)?.id, 'rusks');
  assert.equal(comingNext(['rusks'], 1)?.id, 'packets');
});
