import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, PRICE } from '../src/content/economy.ts';
import { dayShape, hourAt, spanOf } from '../src/rules/day.ts';
import { answerVisit, asked, cashNow, goalToday, likelyCups, newGame, nextDay, open, run, topUp, type Game } from '../src/rules/game.ts';
import { goalFor, goalMet } from '../src/rules/goals.ts';
import { planVisits, type VisitId } from '../src/rules/visits.ts';

const stall = (seed = 1): Game => ({ ...newGame(seed, 0), settings: { recipe: [3, 4, 3], price: PRICE.start } });
const start = (g: Game) => { topUp(g, likelyCups(g) + 20); assert.ok(open(g)); };
const finish = (g: Game) => { while (g.phase === 'open') run(g, 10); };
const sums = (g: Game) => { const r = g.report!; assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) + (r.rusks ?? 0) - r.gas - r.lent, r.after, `day ${r.day}`); assert.equal(r.after, g.cash); };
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
  for (let day = 1; day <= 12; day++) {
    const two = planVisits(7, day, 240, ['master']);
    assert.equal(two.length, 2, `day ${day}`);
    assert.notEqual(two[0].id, two[1].id);
    assert.ok(two[0].at > 0 && two[0].until <= two[1].at && two[1].until <= 240);
    seen.push(...two.map((v) => v.id));
  }
  assert.equal(new Set(seen).size, 7, 'all of them come round');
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
  assert.equal(g.report!.choices!.length, 2);
  assert.ok(g.report!.other! < 0);
  sums(g);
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
  assert.equal(g.report!.choices, undefined);
});

test('cups given on trust are paid for three days later, or never are', () => {
  let paid = 0, never = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = stall(seed);
    g.day = 2;
    start(g);
    until(g, 'credit');
    answerVisit(g, true);
    finish(g);
    const owed = g.debts![0];
    assert.equal(owed.day, 5);
    while (g.day < 5) { nextDay(g); start(g); finish(g); sums(g); }
    if (owed.pays) { paid++; assert.equal(g.report!.repaid, owed.rupees); } else { never++; assert.match(g.report!.choices!.at(-1)!, /did not come back/); }
    assert.deepEqual(g.debts, []);
  }
  assert.ok(paid > never && never > 0, `${paid} paid, ${never} did not`);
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
