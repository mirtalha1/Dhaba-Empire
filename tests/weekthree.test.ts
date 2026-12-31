// What was settled for days 15 to 21: the brick room comes free, a known name climbs slower, one new thing a day, days of
// about seven minutes, and training that pays once the stall is busy.
import assert from 'node:assert/strict';
import test from 'node:test';
import { APPETITE_SEATED, DAY, NAME, THINGS } from '../src/content/economy.ts';
import { risen, starsAfter } from '../src/rules/cup.ts';
import { advanceChapter, advice, dayForecast, goalToday, newGame, nextDay, offeredNow, pricesOf, run, stockAndOpen, asked, answerVisit, type Game } from '../src/rules/game.ts';
import { nextShop } from '../src/rules/bazaar.ts';
import type { Morning } from '../src/rules/morning.ts';
import { hungrier, takers } from '../src/rules/sides.ts';
import { nextBuy, wares } from '../src/rules/shop.ts';
import { newsOf, tell } from '../src/rules/today.ts';
import { perksOf, takesAway, type ThingId } from '../src/rules/things.ts';
import { parse } from '../src/save.ts';

const STALL: ThingId[] = ['slate', 'matka', 'sacking', 'rusks', 'packets', 'board', 'bench', 'bench2', 'mez', 'charpai', 'nasreen', 'chhappar', 'guddu', 'bashir', 'kettle', 'burner', 'meter', 'elaichi', 'adrak'];
const stall = (day: number, over: Partial<Game> = {}): Game => Object.assign(newGame(5, 0), { day, cash: 40000, stars: 3, served: 1300, steps: [4, 7, 10, 13], things: [...STALL], ...over });
const dayOf = (g: Game): Game => {
  assert.ok(stockAndOpen(g));
  while (g.phase === 'open') { run(g, 5); if (asked(g)) answerVisit(g, false); }
  return g;
};

test('making it a pakka dhaba builds the brick room, free, and it is never for sale', () => {
  const g = stall(18), cash = g.cash;
  assert.ok(!offeredNow(g).some((t) => (t.id as string) === 'pakka'));
  assert.match(wares(g).find((w) => w.id === 'pakka')!.lock!, /Comes with Pakka dhaba/);
  assert.equal(wares(g).find((w) => w.id === 'pakka')!.price, undefined);
  assert.ok(advanceChapter(g));
  assert.ok(g.things.includes('pakka'));
  assert.equal(g.cash, cash);
  // and what needs a room can be bought from that morning
  assert.ok(offeredNow(g).some((t) => t.id === 'samovar'));
});

test('a stall already in its second chapter is given the room when it is next opened', () => {
  const g = stall(25, { since: [20] });
  assert.ok((parse(JSON.stringify(g)) as Game).things.includes('pakka'));
  assert.ok(!(parse(JSON.stringify(stall(10))) as Game).things.includes('pakka'));
});

test('a name climbs as before to three stars, and slower from there; a bad day costs the same', () => {
  assert.equal(risen(2, 0.2), 2.2);
  assert.ok(Math.abs(risen(3.4, 0.2) - (3.4 + 0.2 * NAME.slows)) < 1e-9);
  assert.ok(Math.abs(risen(2.9, 0.2) - (3 + 0.1 * NAME.slows)) < 1e-9);
  assert.equal(risen(4, -0.1), 3.9);
  assert.ok(starsAfter(2.9, 1, 0, 2000) > 3 && starsAfter(4.98, 1, 0, 2000) <= 5);
});

test('one new thing has the morning, and the rest wait for a morning of their own', () => {
  const g = stall(19, { since: [18] });
  g.things.push('pakka');
  g.people.master.pending = g.people.amma.pending = true;
  g.people.master.scene = g.people.amma.scene = 1;
  const seen: string[] = [];
  for (let i = 0; i < 4; i++) { tell(g); seen.push(newsOf(g)!); g.day++; }
  // nothing comes twice while something else has not had its turn
  assert.equal(new Set(seen.slice(0, 3)).size, 3, seen.join());
});

test('a feast and a wedding take their first morning whatever else waits', () => {
  const g = stall(20, { since: [18] });
  g.people.master.pending = true;
  assert.equal(newsOf(g), 'fest', 'Basant begins on day 20');
});

test('a shop of the bazaar sends word on its own morning, and only one on it', () => {
  const g = stall(18, { since: [17], stars: 4 });
  g.things.push('pakka');
  for (let i = 0; i < 9; i++) {
    const before = Object.keys(g.bazaar ?? {}).length;
    dayOf(g);
    nextDay(g);
    const now = Object.keys(g.bazaar ?? {}).length;
    assert.equal(now - before, newsOf(g) === 'shop' ? 1 : 0, `day ${g.day}`);
  }
  assert.ok(Object.keys(g.bazaar ?? {}).length >= 1 && nextShop(g) !== 'darzi');
});

test('the goal of the day does not move with what is bought for the stall', () => {
  for (let day = 14; day < 22; day++) {
    const g = stall(day);
    dayOf(g);
    nextDay(g);
    const goal = goalToday(g);
    g.things.push('tin');
    assert.deepEqual(goalToday(g), goal);
  }
});

test('no goal asks for a crowd to be kept in the line', () => {
  for (let seed = 1; seed < 9; seed++) for (let day = 15; day < 29; day++) {
    const goal = goalToday(Object.assign(stall(day), { seed }));
    assert.ok(goal.kind !== 'line' || goal.target <= 35, `${goal.target}`);
  }
});

test('nobody takes two plates, and what is promised for food is what comes in', () => {
  const odds = { pakora: 0.3, paratha: 0.2, naan: 0.2 };
  const seated = hungrier(odds, 1.65), sum = Object.values(seated).reduce((a, v) => a + v, 0);
  assert.ok(Math.abs(sum - APPETITE_SEATED.plate) < 1e-9);
  assert.ok(Object.values(takers(seated)).reduce((a, v) => a + v, 0) < 1);
  let said = 0, took = 0;
  for (let seed = 1; seed < 9; seed++) {
    const g = Object.assign(stall(18), { seed, since: [18] });
    g.things.push('pakka', 'tawa', 'signboard', 'samovar', 'qehwa', 'tandoor');
    // for each cup, so that a busier or a quieter day than usual is no part of it
    const f = dayForecast(g);
    said += f.food / f.cups;
    const r = dayOf(g).report!;
    took += ((r.rusks ?? 0) + (r.snacks ?? 0) + (r.pakora ?? 0) + (r.pink ?? 0) + (r.naan ?? 0) + Object.values(r.sides ?? {}).reduce((a, v) => a + v, 0)) / r.sold;
  }
  assert.ok(said / took > 0.85 && said / took < 1.15, `${said} promised, ${took} taken`);
});

test('trained hands find room for more people, and are put forward only when many are leaving', () => {
  const plain = perksOf(STALL), both = perksOf([...STALL, 'bashir2', 'guddu2']);
  assert.ok(takesAway(both) > takesAway(plain) + 0.3);
  assert.ok(perksOf([...STALL, 'nasreen2']).plates! > 1);
  const quiet = stall(18, { since: [18], stars: 1 });
  quiet.things.push('pakka');
  for (let i = 0; i < 6; i++) {
    const t = nextBuy(quiet)!;
    assert.ok(!['bashir2', 'guddu2'].includes(t.id), t.id);
    quiet.things.push(t.id);
  }
});

test('the fridge makes milk cheaper as well as keeping it', () => {
  const g = stall(19, { since: [18] }), dear = pricesOf(g).milk;
  g.things.push('fridge');
  assert.ok(pricesOf(g).milk < dear * 0.9);
});

test('a little milk left over is not a fault', () => {
  const m = (left: number): Morning => ({ settings: { price: 50 }, opened: { shelf: { milk: 1000 }, things: [] }, shelf: { milk: left }, tally: { sold: 100, tooDear: 5, poorCup: 0, missed: 0, gaveUp: 0, grumbles: [[0, 0], [0, 0], [0, 0]], took: 5000 } }) as unknown as Morning;
  assert.doesNotMatch(advice(m(40), 40), /turned overnight/);
  assert.match(advice(m(500), 500), /turned overnight/);
});

test('a long day goes by in about seven minutes', () => {
  assert.equal(DAY.most, 420);
  assert.ok(THINGS.some((t) => t.id === 'meter') && DAY.seconds[1] * DAY.lit > DAY.most);
});
