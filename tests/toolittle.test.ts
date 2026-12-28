import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THINGS } from '../src/content/economy.ts';
import { leavesTooLittle, leavesTooLittleAt, likelyCups, newGame, topUpCost } from '../src/rules/game.ts';

test('a purchase that would leave too little for stock is asked about first', () => {
  const g = newGame(7, 0);
  g.shelf = { milk: 0, patti: 0, sugar: 0, gur: 0 };
  const shopping = topUpCost(g, likelyCups(g)), price = THINGS.find((t) => t.id === 'garland')!.rupees;
  g.cash = price + shopping * 2;
  assert.equal(leavesTooLittleAt(g, price), false, 'plenty left for stock');
  g.cash = price + Math.floor(shopping / 2);
  assert.equal(leavesTooLittleAt(g, price), true, 'too little would be left for stock');
  assert.equal(leavesTooLittle(g, 'garland'), true);
  g.cash = price - 1;
  assert.equal(leavesTooLittleAt(g, price), false, 'the box cannot pay for it at all');
  assert.equal(leavesTooLittle(g, 'garland'), false);
});
