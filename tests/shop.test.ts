import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THINGS } from '../src/content/economy.ts';
import { PIECES } from '../src/content/decor.ts';
import { buyThing, newGame, offeredNow, open, type Game } from '../src/rules/game.ts';
import { byShopOrder, chainOf, earning, GROUPS, levelOf, orderOf, saveFor, saving, savingShare, TRY_ROAD, tryFocus, wares } from '../src/rules/shop.ts';

const stall = (day = 1): Game => ({ ...newGame(1, 0), day, cash: 100, steps: day > 3 ? [4] : [] });

test('everything the stall can have is in the shop, in a group, with a price or the way to win it', () => {
  const all = wares(stall());
  assert.deepEqual(all.map((w) => w.id).sort(), [...THINGS, ...PIECES].map((x) => x.id).sort());
  for (const w of all) {
    assert.ok(GROUPS.some((x) => x.id === w.group), w.id);
    assert.ok(w.price! > 0 || w.lock, w.id);
    if (w.state === 'later') assert.ok(w.lock, w.id);
  }
});

test('every unlock names who brings it and why', () => {
  for (const t of THINGS) {
    assert.ok(typeof t.bringer === 'string' && t.bringer.length >= 30, `${t.id}: ${t.bringer}`);
    assert.notEqual(t.bringer, t.does, t.id);
  }
  assert.equal(new Set(THINGS.map((t) => t.bringer)).size, THINGS.length, 'no two things share a bringer line');
  assert.equal(THINGS.find((t) => t.id === 'rusks')!.does, 'About one buyer in four takes a rusk with their chai. Comes with 10; refills are in the market.');
  for (const w of wares(stall()).filter((w) => w.of === 'thing')) assert.ok(w.bringer, w.id);
});

test('things that stand far from the stall are tried on from the road, not the close view', () => {
  for (const id of TRY_ROAD) assert.equal(tryFocus(id), 'road', id);
  for (const id of ['calendar', 'matka', 'tandoor', 'tin']) assert.equal(tryFocus(id), 'stall', id);
  assert.equal(tryFocus(null), 'road');
});

test('what the shop calls on sale is what can be bought, and something small is there on the first morning', () => {
  for (const day of [1, 4, 12, 30]) {
    const g = stall(day);
    assert.deepEqual(wares(g).filter((w) => w.of === 'thing' && w.state === 'buy').map((w) => w.id).sort(), offeredNow(g).map((t) => t.id).sort());
  }
  assert.ok(wares(stall()).some((w) => w.state === 'buy' && w.price! <= 200));
  // a thing still to come says what it waits for
  assert.equal(wares(stall(2)).find((w) => w.id === 'radio')!.lock, 'After 60 cups sold and 3 days');
});

test('saving for something says what is still to go, and about how many days at the last few days’ earnings', () => {
  const g = stall(6);
  saveFor(g, 'radio');
  assert.equal(earning(g), null);
  assert.deepEqual([saving(g)!.short, saving(g)!.days], [1600, null]);
  g.takings = [200, 300, 250];
  assert.equal(saving(g)!.days, 7);
  g.cash = 1900;
  assert.deepEqual([saving(g)!.short, saving(g)!.days], [0, 0]);
  assert.ok(buyThing(g, 'radio'));
  assert.equal(saving(g), null, 'nothing is saved for once it is owned');
  saveFor(g, 'nothing-there');
  assert.equal(g.saving, undefined);
});

test('the shop puts what can be bought first, what is locked next, and what is owned last', () => {
  const g = stall(20);
  g.things = ['garland'];
  const sorted = wares(g).sort(byShopOrder);
  const order = sorted.map(orderOf);
  for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `item ${i} is out of order`);
  const first = (state: string) => sorted.findIndex((w) => w.state === state);
  assert.ok(first('buy') < first('later') && first('later') < first('yours'));
});

test('each helper’s training is a line of three levels, and nothing else has levels', () => {
  assert.deepEqual(['bashir', 'bashir2', 'bashir3'].map(levelOf), [1, 2, 3]);
  assert.deepEqual(chainOf('nasreen2'), ['nasreen', 'nasreen2', 'nasreen3']);
  assert.equal(levelOf('radio'), 0);
  assert.deepEqual(chainOf('radio'), ['radio']);
});

test('the saving share is the real share of the price in the box plus the gullak', () => {
  const g = stall(6);
  g.cash = 150;
  g.pot = { in: 130, part: 0.5 };
  assert.equal(savingShare(g, 700), 40);
  g.cash = 900;
  assert.equal(savingShare(g, 700), 100);
  g.cash = 568;
  assert.equal(savingShare(g, 700), 99);
});

test('the saving share rounds down, so it never says 100% while still short', () => {
  const g = stall(6);
  g.cash = 699;
  assert.equal(savingShare(g, 700), 99);
  g.cash = 700;
  assert.equal(savingShare(g, 700), 100);
});

test('while the stall is open, what is still to go counts the takings as cash on hand', () => {
  const g = stall(6);
  saveFor(g, 'radio');
  g.cash = 100;
  assert.ok(open(g));
  g.morning!.tally.took = 300;
  g.morning!.tally.tips = 50;
  assert.equal(saving(g)!.short, 1250);
  assert.equal(savingShare(g, 700), 64);
});

test('a day’s trading is remembered for the estimate', async () => {
  const { open, run, topUp } = await import('../src/rules/game.ts');
  const g = newGame(3, 0);
  for (let day = 0; day < 4; day++) {
    topUp(g, 20);
    assert.ok(open(g));
    while (g.phase === 'open') run(g, 10);
    const { nextDay } = await import('../src/rules/game.ts');
    nextDay(g);
  }
  assert.equal(g.takings!.length, 3);
});
