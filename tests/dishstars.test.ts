import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LIFT, NAME, liftOf, needs, practise, starsOf, toNext } from '../src/rules/dishstars.ts';
import { fairSide } from '../src/rules/sides.ts';
import { newGame, nextPart, open, run } from '../src/rules/game.ts';

test('a star is earned exactly at each threshold and not one below', () => {
  assert.deepEqual([...needs('chai')], [150, 600, 2000]);
  assert.deepEqual([...needs('naan')], [40, 150, 500]);
  for (const id of ['chai', 'naan']) needs(id).forEach((n, k) => {
    assert.equal(starsOf({ [id]: n }, id), k + 1);
    assert.equal(starsOf({ [id]: n - 1 }, id), k);
    assert.equal(liftOf({ [id]: n }, id), 1 + LIFT[k + 1]);
  });
});

test('no tally or a missing dish has no stars, and nothing follows the third', () => {
  assert.equal(starsOf(undefined, 'chai'), 0);
  assert.equal(liftOf({ naan: 100 }, 'chai'), 1);
  assert.deepEqual(toNext(undefined, 'chai'), { stars: 0, have: 0, from: 0, need: 150 });
  assert.deepEqual(toNext({ naan: 149 }, 'naan'), { stars: 1, have: 149, from: 40, need: 150 });
  assert.equal(toNext({ chai: 2000 }, 'chai'), null);
});

test('a day adds to the count, lists each star passed, and leaves what it was given alone', () => {
  const made = { naan: 30 }, today = { naan: 130, chai: 0, lassi: -4 }, before = JSON.stringify([made, today]);
  const r = practise(made, today);
  assert.deepEqual(r.made, { naan: 160 });
  assert.deepEqual(r.earned, [{ id: 'naan', star: 1 }, { id: 'naan', star: 2 }]);
  assert.ok(Math.abs(r.name - NAME * 3) < 1e-9);
  assert.equal(JSON.stringify([made, today]), before);
});

test('people expect to pay more for a dish with stars', () => {
  assert.equal(fairSide('kabab', { stars: { kabab: 3 } }), Math.round(fairSide('kabab', {}) * 1.08));
});

const day = (recipe: [number, number, number], made: Record<string, number>) => {
  const g = newGame(7, 0);
  g.settings.recipe = recipe;
  g.shelf = { milk: 9999, patti: 9999, sugar: 9999, gur: 0 } as typeof g.shelf;
  g.made = made;
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  return g;
};

test('good cups are counted at closing, and the star is told and priced in from the next day', () => {
  const g = day([3, 4, 3], { chai: 149 });
  assert.ok(g.made!.chai > 149);
  assert.equal(g.settings.stars!.chai, 1);
  assert.ok(g.report!.choices!.some((c) => c.includes('earned its first star')));
});

test('badly made cups do not count', () => assert.equal(day([1, 5, 1], { chai: 149 }).made!.chai, 149));

test('a chai people know makes the key money in Lahore smaller', () => {
  const g = newGame(1, 0);
  Object.assign(g, { since: [2, 3], paid: 1 });
  const full = nextPart(g)!;
  if (full.id !== 'pagri') { g.paid = 0; while (nextPart(g) && nextPart(g)!.id !== 'pagri') g.paid!++; }
  const was = nextPart(g)!.cost;
  g.made = { chai: 600 };
  assert.equal(nextPart(g)!.cost, Math.round((was * 0.9) / 100) * 100);
});
