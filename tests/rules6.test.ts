import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOODS } from '../src/content/economy.ts';
import { starCap, starsAfter } from '../src/rules/cup.ts';
import { DAY_RUSH, dayRush } from '../src/rules/day.ts';
import { weatherLikes } from '../src/rules/events.ts';
import { advice, buyingPrices, cupsReady, dayForecast, jarsLeft, larderNow, likelyCups, moreToBuy, move, newGame, pricesOf, stockQuote, topUp, type Game } from '../src/rules/game.ts';
import { advance, openMorning, tasteToday, usualStall, type Morning } from '../src/rules/morning.ts';
import { sideOdds } from '../src/rules/sides.ts';
import { perksOf } from '../src/rules/things.ts';
import { weekday } from '../src/rules/week.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, plan?: View['plan']): View => ({
  g, tab: 'today', plan, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

test('stock up buys the best-margin jars first, keeps a shelf floor, and says which jar stays short', () => {
  const g = {
    ...newGame(1, 0), day: 5, things: ['rusks', 'packets'], cash: 900,
    shelf: { milk: 0, patti: 0, sugar: 0, gur: 0 }, larder: { rusk: 0, packet: 0 },
  } as Game;
  const likely = likelyCups(g), quote = stockQuote(g), cash = g.cash;
  assert.deepEqual(jarsLeft(g), ['packet']);
  assert.ok(quote.cost > 0 && quote.udhaar === 0);
  assert.match(panelHtml(view(g, 'price')), /Stock up<small>Rs [\d,]+ · snack packets short<\/small>/);
  assert.ok(topUp(g, likely));
  assert.equal(cash - g.cash, quote.cost);
  assert.equal(larderNow(g).rusk, 20);
  assert.equal(larderNow(g).packet, 0);
  assert.ok(cupsReady(g) >= Math.ceil(likely / 2), 'the shelf still has half its cups');
  const more = moreToBuy(g, Infinity).packs;
  assert.equal(more.rusk ?? 0, 0);
  assert.ok(more.packet! >= 1);
});

test('star growth caps rise with cups served, and the kettle still speeds Bashir', () => {
  assert.deepEqual([0, 149, 150, 399, 400].map(starCap), [0.1, 0.1, 0.15, 0.15, 0.25]);
  assert.ok(starsAfter(0, 1, 0, 150) - 0 > 0.1);
  assert.ok(starsAfter(0, 1, 0, 400) - 0 <= 0.25 + 1e-9);
  assert.equal(perksOf(['kettle']).pour, 2.5);
  assert.equal(perksOf(['bashir']).pour, 1.1);
  assert.ok(Math.abs(perksOf(['kettle', 'bashir']).pour - 1.1 / 1.2) < 1e-9);
  assert.ok(perksOf(['kettle', 'bashir']).pour < perksOf(['bashir']).pour);
  const g = { ...newGame(1, 0), settings: { recipe: [3, 4, 3] as [number, number, number], price: 55 } };
  const young = dayForecast(g).stars;
  g.served = 400;
  assert.ok(dayForecast(g).stars > young);
});

test('weather moves what the road wants of the cup, and the plan forecast follows it', () => {
  assert.deepEqual(weatherLikes([3, 4, 3], 'rain'), [4, 4, 4]);
  assert.deepEqual(weatherLikes([3, 4, 3], 'fog'), [3, 5, 3]);
  assert.deepEqual(weatherLikes([3, 4, 3], 'heat'), [2, 3, 2]);
  assert.deepEqual(weatherLikes([3, 4, 3], 'dust'), [3, 5, 3]);
  const wet = { recipe: [3, 4, 3] as [number, number, number], price: 50 };
  const wetter = { recipe: [4, 4, 4] as [number, number, number], price: 50 };
  assert.ok(tasteToday(openMorning(1, usualStall(3, 'rain'), wetter)) > tasteToday(openMorning(1, usualStall(3, 'rain'), wet)));
});

test('Friday prayer empties the road and refills it, and Mangal and Budh bring more side food', () => {
  const peer = dayRush(DAY_RUSH, 1), friday = dayRush(DAY_RUSH, 5);
  assert.ok(friday[5] < peer[5] * 0.5);
  assert.ok(friday[6] > peer[6] * 1.4);
  assert.ok(Math.abs(friday.reduce((a, v) => a + v, 0) - peer.reduce((a, v) => a + v, 0)) < 1e-9);
  assert.equal(weekday(2).food, 1.12);
  assert.equal(weekday(3).food, 1.12);
  const rusk = perksOf(['rusks']);
  assert.ok((sideOdds(rusk, {}, 'clear', null, 1.12).rusk ?? 0) > (sideOdds(rusk, {}, 'clear', null, 1).rusk ?? 0) * 1.1);
  let mon = 0, tue = 0;
  for (let seed = 1; seed <= 20; seed++) {
    for (const [day, add] of [[1, (n: number) => { mon += n; }], [2, (n: number) => { tue += n; }]] as const) {
      const m = openMorning(seed, { ...usualStall(3), weekday: day, perks: perksOf(['rusks', 'packets']) }, { recipe: [3, 4, 3], price: 50 });
      advance(m, 10000);
      add(m.tally.rusks ?? 0);
    }
  }
  assert.ok(tue > mon, `Mangal rusks ${tue} > Peer ${mon}`);
});

test('Sunday bazaar dry goods are always cheaper, even with the market swing or the runner', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    for (const day of [7, 14, 21]) {
      const g = { ...newGame(seed, 0), day };
      const p = pricesOf(g);
      for (const good of ['patti', 'sugar', 'gur'] as const) assert.ok(p[good] < GOODS[good].rupees, `${seed} day ${day} ${good} ${p[good]}`);
      g.phase = 'open';
      const buying = buyingPrices(g);
      for (const good of ['patti', 'sugar', 'gur'] as const) assert.ok(buying[good] <= GOODS[good].rupees, `${seed} day ${day} runner ${good} ${buying[good]}`);
    }
  }
});

test('day-end advice names the bigger shortage, by lost rupees, not the first one', () => {
  const base = {
    settings: { recipe: [3, 3, 3], price: 50, sweet: 'gur' }, seconds: 300, from: 6, until: 19,
    soldOut: { good: 'gur', time: 120 },
    tally: { sold: 50, missed: 3, short: { rusk: 43 }, gaveUp: 0, tooDear: 0, poorCup: 0, grumbles: [[0, 0], [0, 0], [0, 0]], happiness: 0, took: 0, tips: 0, cost: 0 },
  };
  assert.match(advice(base as unknown as Morning, 0), /cake rusk ran out and 43 went without/);
  const big = { ...base, tally: { ...base.tally, missed: 100 } };
  assert.match(advice(big as unknown as Morning, 0), /gur \(jaggery\) ran out/);
});

test('the Lahore screen says Lahore, and the move mentions visiting home', () => {
  const g = { ...newGame(1, 0), paid: 4, cash: 50000, stars: 4.2, served: 7000 };
  const moving = movingHtml(g);
  assert.match(moving, /You can visit the old stall now and then\./);
  assert.doesNotMatch(moving, /no coming back/);
  assert.ok(move(g, 'anarkali', 'cousin', 10000));
  const goal = panelHtml({ ...view(g), tab: 'goal' });
  assert.ok(goal.includes('Lahore · Chapter 1 · Naya khokha'));
  assert.ok(goal.includes('Shoppers and students all day.'));
  assert.ok(!goal.includes('by the GT Road'));
});

function movingHtml(g: Game): string {
  return panelHtml({ ...view(g), moving: { spot: 'anarkali', manager: 'cousin', take: 10000 } });
}
