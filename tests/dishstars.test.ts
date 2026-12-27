import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GOOD_CUP, LIFT, NAME, NEEDS, liftOf, needs, practise, starsOf, toNext } from '../src/rules/dishstars.ts';

test('each dish uses its own thresholds', () => {
  assert.deepEqual(NEEDS, { chai: [150, 600, 2000], other: [40, 150, 500] });
  assert.equal(NAME, 0.02);
  assert.deepEqual([...needs('chai')], [150, 600, 2000]);
  assert.deepEqual([...needs('naan')], [40, 150, 500]);
  assert.equal(GOOD_CUP, 0.8);
  assert.deepEqual([...LIFT], [0, 0.02, 0.05, 0.08]);
});

test('a star is earned exactly at each threshold and not one below', () => {
  for (const id of ['chai', 'naan']) {
    const list = needs(id);
    list.forEach((n, k) => {
      assert.equal(starsOf({ [id]: n }, id), k + 1, `${id}: ${n} earns star ${k + 1}`);
      assert.equal(starsOf({ [id]: n - 1 }, id), k, `${id}: ${n - 1} does not earn star ${k + 1}`);
    });
  }
});

test('three stars is the most a dish can have and nothing follows it', () => {
  assert.equal(starsOf({ naan: 9999 }, 'naan'), 3);
  assert.equal(starsOf({ chai: 9999 }, 'chai'), 3);
  assert.equal(toNext({ naan: 500 }, 'naan'), null);
  assert.equal(toNext({ chai: 2000 }, 'chai'), null);
});

test('no tally or a missing dish has no stars and no progress', () => {
  assert.equal(starsOf(undefined, 'chai'), 0);
  assert.equal(starsOf({ naan: 100 }, 'chai'), 0);
  assert.equal(liftOf(undefined, 'chai'), 1);
  assert.deepEqual(toNext(undefined, 'chai'), { stars: 0, have: 0, from: 0, need: 150 });
});

test('lift follows the stars', () => {
  for (const id of ['chai', 'naan']) {
    const list = needs(id);
    assert.equal(liftOf({ [id]: 0 }, id), 1 + LIFT[0]);
    assert.equal(liftOf({ [id]: list[0] }, id), 1 + LIFT[1]);
    assert.equal(liftOf({ [id]: list[1] }, id), 1 + LIFT[2]);
    assert.equal(liftOf({ [id]: list[2] }, id), 1 + LIFT[3]);
  }
});

test('what the next star needs, and the number the last one took', () => {
  assert.deepEqual(toNext({ naan: 39 }, 'naan'), { stars: 0, have: 39, from: 0, need: 40 });
  assert.deepEqual(toNext({ naan: 40 }, 'naan'), { stars: 1, have: 40, from: 40, need: 150 });
  assert.deepEqual(toNext({ naan: 149 }, 'naan'), { stars: 1, have: 149, from: 40, need: 150 });
  assert.deepEqual(toNext({ naan: 150 }, 'naan'), { stars: 2, have: 150, from: 150, need: 500 });
  assert.deepEqual(toNext({ chai: 599 }, 'chai'), { stars: 1, have: 599, from: 150, need: 600 });
  assert.deepEqual(toNext({ chai: 600 }, 'chai'), { stars: 2, have: 600, from: 600, need: 2000 });
});

test('practise passes two stars in one day and lists both in order', () => {
  const made = { naan: 30 }, today = { naan: 130 };
  const before = JSON.stringify([made, today]);
  const r = practise(made, today);
  assert.equal(r.made.naan, 160);
  assert.deepEqual(r.earned, [{ id: 'naan', star: 1 }, { id: 'naan', star: 2 }]);
  const expected = NAME * 1 + NAME * 2;
  assert.ok(Math.abs(r.name - expected) < 1e-9, `name ${r.name} is near ${expected}`);
  assert.equal(JSON.stringify([made, today]), before, 'inputs are left alone');
  assert.notEqual(r.made, made, 'the tally returned is a new object');
});

test('practise counts up through three stars and ignores zero or negative entries', () => {
  const made = { chai: 140, naan: 10 }, today = { chai: 1860, naan: 0, lassi: -4 };
  const r = practise(made, today);
  assert.equal(r.made.chai, 2000);
  assert.equal(r.made.naan, 10);
  assert.equal(r.made.lassi, undefined);
  assert.deepEqual(r.earned, [
    { id: 'chai', star: 1 },
    { id: 'chai', star: 2 },
    { id: 'chai', star: 3 },
  ]);
  const expected = NAME * 1 + NAME * 2 + NAME * 3;
  assert.ok(Math.abs(r.name - expected) < 1e-9, `name ${r.name} is near ${expected}`);
});

test('practise with nothing new earns nothing and keeps the old counts', () => {
  const made = { naan: 40 }, today = {};
  const r = practise(made, today);
  assert.deepEqual(r.made, { naan: 40 });
  assert.deepEqual(r.earned, []);
  assert.equal(r.name, 0);
});
