import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STEPS } from '../src/content/economy.ts';
import { comingTomorrow, newGame, nextDay, offeredNow, piecesNow, townSize, type Game } from '../src/rules/game.ts';
import { nextNew } from '../src/rules/shop.ts';
import { stepsBy } from '../src/rules/things.ts';

/** The morning after a day closed with this many cups sold in all. */
const after = (g: Game, served: number): Game => { g.served = served; g.phase = 'done'; nextDay(g); return g; };
const sells = (g: Game, id: string): boolean => offeredNow(g).some((t) => t.id === id);

// Mir: "why is nasreen unlock at day 18 ? why is it locked to day?"
test('helpers come with cups sold, and selling more brings them sooner', () => {
  const quick = { ...newGame(1, 0), day: 6 }, slow = { ...newGame(1, 0), day: 30 };
  assert.ok(!sells(after(quick, 199), 'nasreen'));
  assert.ok(sells(after(quick, 200), 'nasreen') && sells(quick, 'guddu'));
  assert.ok(!sells(after(slow, 150), 'nasreen'), 'days alone do not bring her');
});

// Mir: "start should be th ebarebones dhaba and then slowly more", and "for some reasin theres a charpai from day one"
test('a new game starts bare, with only a few small things to buy, and nothing to sit on', () => {
  const g = newGame(1, 0), first = offeredNow(g);
  assert.deepEqual(g.things, []);
  assert.deepEqual(first.map((t) => t.id).sort(), ['elaichi', 'garland', 'slate']);
  assert.equal(comingTomorrow({ ...newGame(1, 0), phase: 'done' })?.id, 'matka');
  assert.ok(first.every((t) => t.rupees <= 500));
  assert.deepEqual(piecesNow(g), []);
  // a charpai and helpers take a week of trading at the least
  for (const id of ['charpai', 'bashir', 'guddu', 'nasreen', 'chhappar']) {
    assert.ok(!sells(after({ ...newGame(1, 0), day: 5 }, 5000), id), `${id} before day 7`);
    assert.ok(!sells(after({ ...newGame(1, 0), day: 30 }, 199), id), `${id} before 200 cups`);
  }
});

// Mir: "right now it already has market on the site, a big town"
test('a new stall stands in open country, and the village and then the town come up to it', () => {
  const g = newGame(1, 0);
  assert.equal(townSize(g), 0);
  assert.equal(townSize({ ...g, day: 9, steps: [4, 7] }), 0);
  assert.equal(townSize({ ...g, day: 10, steps: [4, 7, 10] }), 1);
  assert.equal(townSize({ ...g, day: 13, steps: [4, 7, 10, 13] }), 2);
  assert.equal(townSize({ ...g, day: 60, served: 4000, steps: undefined, arrived: undefined }), 2, 'an older game keeps its town');
});

test('both cups and days are needed, and what has come stays', () => {
  assert.deepEqual(stepsBy([], 5000, 2, 3), []);
  assert.deepEqual(stepsBy([], 5000, 6, 7), [7, 7]);
  assert.deepEqual(stepsBy([4], 0, 0, 9), [4]);
  assert.equal(stepsBy([], 1e6, 99, 1).length, STEPS.length - 1);
});

test('what is announced in the evening is there in the morning', () => {
  const g: Game = { ...newGame(1, 0), day: 3, served: 80, phase: 'done' };
  const soon = comingTomorrow(g)!;
  assert.equal(soon.id, 'rusks');
  assert.match(nextNew(g), /come tomorrow/);
  nextDay(g);
  assert.ok(sells(g, soon.id));
});

test('a game saved before there were steps has the ones it has earned', () => {
  const g: Game = { ...newGame(1, 0), day: 10, served: 260 };
  delete g.steps;
  assert.ok(sells(g, 'nasreen') && !sells(g, 'tarp'));
});
