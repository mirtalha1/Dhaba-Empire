import { test } from 'node:test';
import assert from 'node:assert/strict';
import { likelyCups, newGame, open, run, topUp, type Game } from '../src/rules/game.ts';
import { earnedToday } from '../src/rules/earned.ts';
import { PRICE } from '../src/content/economy.ts';

const day = (things: Game['things']): Game => {
  const g: Game = { ...newGame(3, 0), day: 5, things, stars: 3, cash: 50000, settings: { recipe: [3, 4, 3], price: PRICE.start } };
  topUp(g, likelyCups(g) + 40);
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  return g;
};

test('each thing is credited with what the day would have lost without it', async () => {
  const g = day(['rusks', 'slate', 'sacking']), before = JSON.stringify(g);
  const list = await earnedToday(g);
  assert.ok(list.find((x) => x.id === 'rusks')!.rupees > 0, JSON.stringify(list));
  assert.ok(!list.some((x) => x.id === 'sacking'), 'keeping milk overnight earns nothing on the day itself');
  assert.equal(JSON.stringify(g), before, 'looking back changes nothing');
  assert.deepEqual(await earnedToday(g), list);
});

test('there is nothing to look back on before a day has been run', async () => {
  assert.deepEqual(await earnedToday(newGame(1, 0)), []);
});
