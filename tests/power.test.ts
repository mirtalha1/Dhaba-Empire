import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, open, run, topUp, type Game } from '../src/rules/game.ts';
import { coldKept, roomOf, runningOf, wireOf } from '../src/rules/power.ts';
import { GOODS, PRICE, WIRE } from '../src/content/economy.ts';

test('before the meter the wire carries two things, the fridge first, and each costs a little', () => {
  assert.deepEqual(wireOf(['garland']), { resting: null, fee: 0, on: 0 });
  assert.deepEqual(wireOf(['tv', 'bulbs']), { resting: null, fee: 2 * WIRE.each, on: 2 });
  assert.deepEqual(wireOf(['fridge', 'tv', 'bulbs']), { resting: 'tv', fee: 2 * WIRE.each, on: 2 });
  assert.equal(wireOf(['fridge', 'tv', 'bulbs'], 'tv').resting, 'bulbs');
  assert.deepEqual(runningOf(['fridge', 'tv', 'bulbs'], 'tv'), ['fridge', 'tv']);
  assert.deepEqual(wireOf(['fridge', 'tv', 'bulbs', 'meter']), { resting: null, fee: 0, on: 3 });
});

const night = (things: Game['things'], milk: number): Game => {
  const g: Game = { ...newGame(3, 0), day: 40, things, stars: 3, cash: 50000, settings: { recipe: [3, 4, 3], price: PRICE.start } };
  topUp(g, 20);
  g.shelf.milk += (milk * 1000) / GOODS.milk.step;
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  return g;
};

test('a fridge keeps only so much, a deep freezer three times that', () => {
  assert.equal(roomOf(['fridge']), 10);
  assert.equal(roomOf(['fridge', 'freezer']), 30);
  assert.equal(coldKept(4, { dahi: 8 }), 6);
  assert.equal(night(['fridge'], 2).report!.soured, 0);
  const small = night(['fridge'], 40), big = night(['fridge', 'freezer'], 40);
  assert.ok(small.report!.soured > big.report!.soured && big.report!.soured > 0, `${small.report!.soured} ${big.report!.soured}`);
});

test('the neighbour is paid for his wire at closing', () => {
  assert.equal(night(['tv'], 0).report!.wire, WIRE.each);
  assert.equal(night(['tv', 'meter'], 0).report!.wire, undefined);
});
