import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FEAST_FOOD, type FeastFoodId } from '../src/content/feastfood.ts';
import { FESTIVALS } from '../src/content/calendar.ts';
import { change, getReady, newGame, open, run, type Game } from '../src/rules/game.ts';
import { feastPull, feastWant, feastWith } from '../src/rules/feastfood.ts';

test('every part is as wanted as the day says, and a plate made right draws more than one made wrong', () => {
  for (const id of Object.keys(FEAST_FOOD) as FeastFoodId[]) {
    const want = feastWant(id, 'heat', null);
    assert.equal(want.length, FEAST_FOOD[id].parts.length);
    const right = { feast: { [id]: want } }, wrong = { feast: { [id]: want.map((v) => (v > 2 ? 1 : 5)) } };
    assert.ok(feastPull(id, right, 'heat', null) > 2 * feastPull(id, wrong, 'heat', null));
    assert.deepEqual(feastWith(id, right, 0, 9)[id]![0], 5);
  }
});

test('how the iftari is made changes how many plates go', () => {
  const day = FESTIVALS.find((f) => f.id === 'ramzan')!.from;
  const plates = (levels: number[]): number => {
    let all = 0;
    for (let seed = 1; seed < 9; seed++) {
      const g: Game = Object.assign(newGame(seed, 0), { day, cash: 5000, stars: 3, shelf: { milk: 30000, patti: 30000, sugar: 30000, gur: 30000 }, settings: { recipe: [3, 3, 3], price: 40 } });
      change(g, { ...g.settings, feast: { ramzan: levels } });
      assert.ok(getReady(g));
      assert.ok(open(g));
      run(g, 5000);
      all += g.report!.extra ?? 0;
    }
    return all;
  };
  const good = plates([3, 3, 3, 3]), bad = plates([1, 1, 1, 1]);
  assert.ok(good > bad, `${good} against ${bad}`);
});
