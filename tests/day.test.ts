import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { DAY, PRICE } from '../src/content/economy.ts';
import { weatherLikes } from '../src/rules/events.ts';
import { dayShape, hourAt, spanOf } from '../src/rules/day.ts';
import { buyThing, eventOf, leavesTooLittle, offeredNow, stockAndOpen, weatherOf, answerVisit, asked, canServe, cashNow, change, dayForecast, expectedGiveUps, fetchOffer, footfall, goalToday, likelyCups, newGame, nextDay, open, run, shortages, stockQuote, topUp, type Game } from '../src/rules/game.ts';
import { STAND, WAIT } from '../src/rules/places.ts';
import { goalFor, goalMet } from '../src/rules/goals.ts';
import { deedOf, outcome, planVisits, type VisitId } from '../src/rules/visits.ts';

const stall = (seed = 1): Game => ({ ...newGame(seed, 0), settings: { recipe: [3, 4, 3], price: PRICE.start } });
const start = (g: Game) => { topUp(g, likelyCups(g) + 20); assert.ok(open(g)); };
const finish = (g: Game) => { while (g.phase === 'open') run(g, 10); };
const sums = (g: Game) => { const r = g.report!; assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) + (r.rusks ?? 0) + (r.snacks ?? 0) + (r.baba ?? 0) - r.gas - r.lent, r.after, `day ${r.day}`); assert.equal(r.after, g.cash); };
/** Runs until this choice is at the counter. */
const until = (g: Game, id: VisitId) => { while (g.phase === 'open' && asked(g)?.id !== id) run(g, 1); assert.equal(asked(g)?.id, id); };

test('days start at two minutes and grow to five, and the night opens with the meter', () => {
  assert.deepEqual([1, 2, 3, 4, 7, 8].map((d) => dayShape(d, 1, false, false).seconds), [120, 180, 180, 240, 240, 300]);
  assert.ok(dayShape(30, 2, false, false).seconds > 300);
  const unlit = dayShape(30, 2, false, false), lit = dayShape(30, 2, true, false);
  assert.deepEqual([unlit.until, lit.until], [DAY.closes, DAY.night]);
  assert.ok(lit.seconds > unlit.seconds && lit.crowd > unlit.crowd);
  // the clock reads six at the start and sunset at the end, however long the day is
  for (const day of [1, 2, 5, 9]) {
    const g = stall();
    g.day = day;
    start(g);
    const m = g.morning!;
    assert.equal(hourAt(m, 0, false), 6);
    assert.equal(hourAt(m, spanOf(m), false), 19);
  }
});

test('the stock plan and the promise count only what the kettle and standing places can serve', () => {
  const g = newGame(2, 0);
  g.day = 30;
  g.stars = 5;
  g.since = [20];
  g.things = ['slate', 'board', 'garland', 'gulab', 'paint', 'jhandi', 'tin'];
  g.settings = { recipe: [3, 4, 3], price: 40, brew: 'dum' };
  const cap = canServe(g), f = dayForecast(g);
  assert.ok(f.stop > cap, `${f.stop} come by and ${cap} can be served`);
  assert.equal(likelyCups(g), cap, 'stock is planned for no more than can be served');
  assert.ok(f.cups < cap, 'some leave a line this long');
  assert.ok(expectedGiveUps(g) >= Math.round(cap * 0.2));
});

/** Plays days with this cup each morning, buying the cheapest thing on offer when there is enough left for stock. */
const played = (seed: number, days: number, cup: (g: Game) => [number, number, number]) => {
  const g = newGame(seed, 0), out: { promised: number; took: number; stars: number; profit: number; sold: number }[] = [];
  for (let d = 0; d < days; d++) {
    const was = g.cash;
    for (const t of [...offeredNow(g)].sort((a, b) => a.rupees - b.rupees)) if (!leavesTooLittle(g, t.id)) buyThing(g, t.id);
    g.settings = { ...g.settings, recipe: cup(g), price: 55 };
    const promised = dayForecast(g).takings;
    assert.ok(stockAndOpen(g));
    while (g.phase === 'open') { run(g, 1); if (asked(g)) answerVisit(g, false); }
    const r = g.report!;
    out.push({ promised, took: r.took, stars: g.stars, profit: g.cash - was + (r.fitted ?? 0), sold: r.sold });
    nextDay(g);
  }
  return out;
};
const wants = (g: Game): [number, number, number] => weatherLikes([3, 4, 3], weatherOf(g), eventOf(g));
const seeds = Array.from({ length: 40 }, (_, i) => i);
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

// Mir, 30 December: good days earn more stars, reading the day is worth it, and the first convoy is a big day
test('in the first week reading the day pays, good days make the name, and the promise is kept', () => {
  const reads = seeds.map((s) => played(s, 7, wants)), fixed = seeds.map((s) => played(s, 7, () => [3, 4, 3])), poor = seeds.map((s) => played(s, 7, () => [5, 1, 5]));
  const week = (all: typeof reads) => sum(all.flat().map((d) => d.profit)) / all.length, stars = (all: typeof reads) => sum(all.map((x) => x[6].stars)) / all.length;
  const gain = week(reads) / week(fixed);
  assert.ok(gain > 1.15 && gain < 1.4, `reading the day earns ${gain.toFixed(2)} times one fixed cup`);
  assert.ok(week(fixed) > 5000, 'one fixed cup still makes a living');
  assert.ok(stars(reads) > stars(fixed) * 1.5 && stars(poor) < 0.1, `stars ${stars(reads)}, ${stars(fixed)}, ${stars(poor)}`);
  const sold = (d: number) => sum(reads.map((x) => x[d].sold)) / reads.length;
  assert.ok(sold(2) > sold(0) * 1.6, 'the first convoy is a big day');
  assert.ok(sold(4) > sold(1), 'the longer days are busier too');
  const kept = (all: typeof reads) => sum(all.flat().map((d) => d.took)) / sum(all.flat().map((d) => d.promised));
  assert.ok(kept(reads) > 0.93 && kept(reads) < 1.07, `the right cup took ${kept(reads).toFixed(2)} of what was promised`);
  // what is promised of an unproven cup is the most it could take, so a cup that never changes falls short of it
  assert.ok(kept(fixed) < kept(reads), `one fixed cup took ${kept(fixed).toFixed(2)}`);
});

test('the first convoy is never rained off', () => {
  for (const seed of seeds) assert.notEqual(weatherOf({ ...newGame(seed, 0), day: 3 }), 'rain');
});

test('a night’s trading is charged for, and the box still adds up', () => {
  const g = stall();
  g.day = 40; // past Ramzan, when the day starts at sunset
  g.things.push('meter');
  g.cash = 4000;
  start(g);
  assert.equal(g.morning!.until, DAY.night);
  finish(g);
  assert.equal(g.report!.power, DAY.power);
  sums(g);
});

test('every day has two choices and a goal, the same before opening as after', () => {
  const seen: VisitId[] = [];
  for (let day = 1; day <= 14; day++) {
    const two = planVisits(7, day, 240, ['master']);
    assert.equal(two.length, 2, `day ${day}`);
    assert.notEqual(two[0].id, two[1].id);
    assert.ok(two[0].at > 0 && two[0].until <= two[1].at && two[1].until <= 240);
    seen.push(...two.map((v) => v.id));
  }
  assert.equal(new Set(seen).size, 12, 'all of them come round');
  const g = stall(3);
  topUp(g, likelyCups(g));
  const said = goalToday(g);
  assert.ok(open(g));
  assert.deepEqual(g.morning!.goal, said);
  assert.equal(g.morning!.visits!.length, 2);
});

test('an answer moves money, cups or the name, and says which', () => {
  const g = stall();
  start(g);
  until(g, 'faqir');
  const cups = g.morning!.shelf.patti;
  assert.match(answerVisit(g, true)!, /Stars \+0\.03/);
  assert.equal(g.morning!.shelf.patti, cups - g.settings.recipe[1]);
  assert.equal(g.morning!.nudge, 0.03);
  assert.equal(asked(g), null);
  until(g, 'milkman');
  const had = cashNow(g), milk = g.morning!.shelf.milk;
  answerVisit(g, true);
  assert.ok(cashNow(g) < had && g.morning!.shelf.milk > milk);
  finish(g);
  assert.equal(g.report!.deeds!.length, 2);
  assert.deepEqual(g.report!.deeds![0], { text: 'You gave a faqir a cup', stars: 0.03 });
  assert.ok(g.report!.deeds![1].rupees! < 0);
  assert.ok(g.report!.other! < 0);
  sums(g);
});

test('every caller can be answered either way, and the box never goes below nothing', () => {
  const ids: VisitId[] = ['family', 'inspector', 'wallet', 'vlogger', 'rival', 'qawwal', 'bikers', 'dor', 'salis'];
  for (const id of ids) for (const yes of [true, false]) for (let seed = 1; seed <= 6; seed++) {
    const g = stall(seed);
    start(g);
    g.morning!.visits = [{ id, at: 0, until: 100 }];
    run(g, 1);
    const offered = asked(g)!;
    assert.ok(offered.ask && offered.yes && offered.no, id);
    assert.ok(answerVisit(g, yes) !== null || offered.cant, `${id} ${yes}`);
    assert.ok(cashNow(g) >= 0, `${id} left ${cashNow(g)}`);
    finish(g);
    sums(g);
  }
});

test('a video that comes out brings more people the next day', () => {
  let hit = false;
  for (let seed = 1; seed <= 8 && !hit; seed++) {
    const g = stall(seed);
    start(g);
    g.morning!.visits = [{ id: 'vlogger', at: 0, until: 100 }];
    run(g, 1);
    if (!answerVisit(g, true) || g.buzz === undefined) continue;
    hit = true;
    assert.equal(g.buzz, g.day + 1);
    finish(g);
    nextDay(g);
    const busy = footfall(g);
    g.buzz = undefined;
    assert.ok(busy > footfall(g));
  }
  assert.ok(hit);
});

test('a festival brings its own caller first', () => {
  assert.equal(planVisits(7, 45, 240, [], 'bikers')[0].id, 'bikers');
  assert.equal(planVisits(7, 45, 240, [], 'bikers').length, 2);
});

test('a choice left alone costs nothing', () => {
  const g = stall(), other = stall();
  start(g);
  start(other);
  other.morning!.visits = [];
  finish(g);
  finish(other);
  assert.equal(g.stars, other.stars);
  assert.equal(g.cash, other.cash);
  assert.deepEqual(g.report!.choices, other.report!.choices);
  assert.equal(g.report!.deeds, undefined);
});

test('cups given on trust are paid for double the next day, or never are', () => {
  let paid = 0, never = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = stall(seed);
    g.day = 2;
    start(g);
    until(g, 'credit');
    answerVisit(g, true);
    finish(g);
    const owed = g.debts![0];
    assert.equal(owed.day, 3);
    while (g.day < 3) { nextDay(g); start(g); finish(g); sums(g); }
    if (owed.pays) { paid++; assert.equal(g.report!.repaid, owed.rupees); } else { never++; assert.ok(g.report!.deeds!.some((d) => /never paid his Rs/.test(d.text) && !d.rupees)); }
    assert.deepEqual(g.debts, []);
  }
  assert.ok(paid > 0 && never > 0, `${paid} paid, ${never} did not`);
});

test('a goal met pays once, at closing', () => {
  const g = stall();
  start(g);
  g.morning!.goal = goalFor(g.seed, 1, { likely: 20, rusk: 0, evening: false });
  assert.equal(g.morning!.goal.kind, 'cups');
  finish(g);
  assert.ok(g.report!.goal!.met, `${g.report!.sold} sold`);
  assert.equal(g.report!.reward, 50);
  sums(g);
});

test('a goal that must hold all day is not met by shutting early', () => {
  const g = stall();
  start(g);
  g.morning!.goal = { kind: 'line', target: 0, reward: 50 };
  run(g, 20);
  assert.equal(goalMet(g.morning!), false);
});

test('no two places to wait or to drink are on top of one another', () => {
  for (const list of [WAIT, STAND]) for (const [i, a] of list.entries()) for (const b of list.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= 15 || Math.abs(a.y - b.y) >= 14, `${JSON.stringify(a)} and ${JSON.stringify(b)}`);
});

test('a richer cup, a lower price or a missing spice says what will run short', () => {
  const g = stall();
  g.shelf = { milk: 0, patti: 0, sugar: 0, gur: 0 };
  g.settings.recipe = [3, 3, 3];
  assert.ok(topUp(g, likelyCups(g)));
  assert.equal(shortages(g), null);
  g.settings.recipe = [4, 4, 4];
  const short = shortages(g)!;
  assert.ok(short.goods.length && short.goods.every((x) => x.for < short.need), JSON.stringify(short));
  g.settings.recipe = [3, 3, 3];
  const usual = likelyCups(g);
  g.settings.price -= 20;
  assert.ok(likelyCups(g) > usual, 'more want a cheaper cup');
  g.settings.price += 40;
  assert.ok(likelyCups(g) < usual, 'fewer want a dearer one');
  g.settings.price -= 20;
  g.things.push('adrak');
  g.settings.masala = ['adrak'];
  g.larder = { adrak: 4 };
  assert.equal(shortages(g)!.extras[0].id, 'adrak');
});

test('while open, a cup made richer says it will run short and the boy can be sent', () => {
  const g = stall();
  g.shelf = { milk: 0, patti: 0, sugar: 0, gur: 0 };
  g.settings.recipe = [3, 3, 3];
  assert.ok(topUp(g, likelyCups(g)));
  assert.ok(open(g));
  run(g, 20);
  assert.equal(shortages(g), null);
  change(g, { recipe: [4, 4, 4], price: PRICE.start });
  const short = shortages(g)!;
  assert.ok(short.goods.length, JSON.stringify(short));
  assert.ok(fetchOffer(g)!.cups > fetchOffer(g)!.left);
});

test('the screens use plain words', () => {
  const root = new URL('../src/', import.meta.url);
  const old = /\bdearer\b|\b(too|is|are|was|were) dear\b|dear today|for want of|will not hear of|tinker|constable|walked on[.<’']/i;
  for (const file of readdirSync(root, { recursive: true }) as string[]) {
    if (!file.endsWith('.ts')) continue;
    const shown = readFileSync(new URL(file, root), 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line));
    assert.deepEqual(shown.filter((line) => old.test(line)), [], file);
  }
});

test('the evening names every visitor, short enough for one row, and never says only “he” or “they”', () => {
  const g = stall();
  start(g);
  const m = g.morning!, ids = ['faqir', 'milkman', 'bus', 'credit', 'family', 'friend', 'inspector', 'sipahi', 'wallet', 'vlogger', 'qawwal', 'rival', 'bikers', 'dor', 'salis', 'gosht'] as const;
  for (const id of ids) for (const yes of [true, false]) for (let seed = 1; seed <= 12; seed++) {
    const v = { id, at: 0, until: 99, who: 'master' as const }, o = outcome(v, yes, m, { money: 3000, seed, day: 9, milk: 160, likely: 50 });
    const { text } = deedOf(v, yes, o, m.settings.price);
    assert.ok(text.length <= 52, text);
    assert.doesNotMatch(text, /^(He|She|They|Everyone|One)\b|undefined/, text);
  }
});

test('a stall that stocked up is not told at once to send for more, and the button does not come and go', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = newGame(seed, 0);
    for (let day = 1; day <= 5 && g.phase === 'before'; day++) {
      const full = stockQuote(g).cups >= likelyCups(g);
      assert.ok(stockAndOpen(g));
      assert.equal(fetchOffer(g), null, `seed ${seed} day ${day}: asked for more at the door`);
      let was = false, turns = 0;
      while ((g.phase as string) === 'open') {
        run(g, 0.5);
        if (asked(g)) answerVisit(g, false);
        const on = !!fetchOffer(g);
        if (on && !was) turns++;
        if (full && on) assert.ok(g.morning!.time > 15, `seed ${seed} day ${day}: low after ${g.morning!.time} seconds`);
        was = on;
      }
      assert.ok(turns <= 3, `seed ${seed} day ${day}: the button came ${turns} times`);
      nextDay(g);
    }
  }
});
