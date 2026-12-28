import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PRICE } from '../src/content/economy.ts';
import { buyLook, buyThing, likelyCups, newGame, nextDay, open, piecesNow, priceOfThing, run, topUp, type Game } from '../src/rules/game.ts';

const stall = (seed = 1): Game => ({ ...newGame(seed, 0), settings: { recipe: [3, 4, 3], price: PRICE.start } });
const play = (g: Game) => { topUp(g, likelyCups(g)); assert.ok(open(g)); while (g.phase === 'open') run(g, 10); };

test('what is bought in the Shop shows on the day-over page, and not in the day’s earnings', () => {
  const g = stall();
  play(g);
  const first = g.report!;
  nextDay(g);
  g.steps = [1, 1, 1];
  const thingPrice = priceOfThing(g, 'garland');
  const piece = piecesNow(g).find((p) => p.id === 'calendar')!;
  assert.ok(buyThing(g, 'garland'));
  assert.ok(buyLook(g, 'calendar'));
  assert.equal(g.fitted, thingPrice + piece.rupees!);
  play(g);
  const second = g.report!;
  assert.equal(second.before, first.after);
  assert.equal(second.fitted, thingPrice + piece.rupees!);
  const earned = second.after - (second.before - second.fitted!);
  assert.equal(g.takings!.at(-1), earned);
  assert.notEqual(g.takings!.at(-1), second.after - second.before);
  assert.equal(g.diary!.days.at(-1)!.made, earned);
  assert.equal(g.fitted, undefined);
  nextDay(g);
  play(g);
  assert.equal(g.report!.fitted, undefined);
  assert.equal(g.report!.before, second.after);
});

test('a purchase that fails adds nothing to what was fitted', () => {
  const g = stall();
  assert.equal(buyThing(g, 'rusks'), false);
  assert.equal(g.fitted, undefined);
  assert.equal(buyLook(g, 'patti'), false);
  assert.equal(g.fitted, undefined);
  assert.ok(buyThing(g, 'garland'));
  const paid = g.fitted;
  assert.equal(buyThing(g, 'garland'), false);
  assert.equal(buyLook(g, 'ajrak'), false);
  assert.equal(g.fitted, paid);
});
