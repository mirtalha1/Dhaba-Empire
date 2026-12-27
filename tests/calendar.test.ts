import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FESTIVALS, SEASONS } from '../src/content/calendar.ts';
import { EXTRAS, LASSI, THINGS } from '../src/content/economy.ts';
import { YEAR_DAYS, comingFestival, festivalOn, seasonOf } from '../src/rules/calendar.ts';
import { getReady, likelyCups, newGame, open, run, topUp, type Game } from '../src/rules/game.ts';
import { offered } from '../src/rules/things.ts';
import { weatherFor } from '../src/rules/weather.ts';
import { week } from '../tools/players.ts';

const finish = (g: Game) => { while (g.phase === 'open') run(g, 10); };

test('the year has six seasons of ten mornings and comes round again', () => {
  assert.equal(YEAR_DAYS, 60);
  assert.deepEqual(SEASONS.map((_, i) => seasonOf(i * 10 + 1).id), ['sardi', 'basant', 'bahar', 'garmi', 'barsaat', 'khizan']);
  assert.equal(seasonOf(61).id, 'sardi');
  assert.equal(festivalOn(78)?.festival.id, 'basant');
});

test('every season’s weather adds up, and only summer and the rains bring heat often', () => {
  for (const s of SEASONS) assert.ok(Math.abs(Object.values(s.weather).reduce((a, b) => a + b, 0) - 1) < 1e-9, s.id);
  const count = (from: number, weather: string) => Array.from({ length: 600 }, (_, i) => weatherFor(from + (i % 10), 1 + i * 13)).filter((w) => w === weather).length;
  assert.ok(count(31, 'heat') > 300);
  assert.equal(count(3, 'heat'), 0);
});

test('festivals never fall on top of one another, and Choti Eid follows Ramzan at once', () => {
  const days = new Set<number>();
  for (const f of FESTIVALS) for (let d = f.from; d < f.from + f.days; d++) { assert.ok(!days.has(d)); days.add(d); }
  assert.equal(festivalOn(32)?.festival.id, 'ramzan');
  assert.equal(festivalOn(33)?.festival.id, 'eid');
  assert.deepEqual([comingFestival(24).festival.id, comingFestival(24).in], ['ramzan', 3]);
  assert.equal(comingFestival(57).festival.id, 'basant');
});

test('what a festival sells is paid for once a day, and counted in the box', () => {
  const g = newGame(5, 0);
  g.day = 18;
  g.cash = 3000;
  assert.equal(getReady(g), true);
  assert.equal(getReady(g), false);
  assert.equal(g.cash, 2400);
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  finish(g);
  const r = g.report!;
  assert.equal(r.festival, 'basant');
  assert.ok(r.extra! > 0);
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) + r.extra! - r.gas - r.lent, r.after);
});

test('in Ramzan the rush comes at iftar', () => {
  const g = newGame(5, 0);
  g.day = 28;
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  const comes = g.morning!.due.map((a) => a.at);
  assert.ok(comes.filter((t: number) => t < 60).length > comes.length * 0.25);
});

test('things that hang from the roof wait for one', () => {
  assert.ok(!offered([], 30).some((t) => t.id === 'mitthu'));
  assert.ok(offered(['chhappar'], 30).some((t) => t.id === 'mitthu'));
});

test('a player who keeps buying has a whole year without going broke, and lassi earns in summer', () => {
  for (const seed of [1, 2, 3]) {
    const year = week(seed, { recipe: [3, 4, 3], price: 55 }, 62);
    for (const d of year.days) {
      assert.ok(d.after >= 0, `day ${d.day}`);
      const extra = (d.rusks ?? 0) + (d.snacks ?? 0) + (d.pakora ?? 0) + (d.lassi ?? 0) + (d.pink ?? 0) + (d.naan ?? 0) + (d.baba ?? 0) + Object.values(d.sides ?? {}).reduce((a, v) => a + v, 0) + (d.extra ?? 0) - (d.spice ?? 0) - (d.wage ?? 0);
      assert.equal(d.before - (d.fitted ?? 0) - d.bought + d.took + d.tips + (d.reward ?? 0) + (d.other ?? 0) + (d.repaid ?? 0) - (d.power ?? 0) - (d.wire ?? 0) + extra - d.gas - d.lent, d.after, `day ${d.day}`);
    }
    assert.ok(year.things.includes('lassi'));
    assert.ok(year.days.slice(30, 40).reduce((a, d) => a + (d.lassi ?? 0), 0) > 10 * (LASSI.price - EXTRAS.dahi.rupees / EXTRAS.dahi.pack));
    assert.ok(year.things.length >= THINGS.filter((t) => 'day' in t).length - 2);
  }
});

test('through the first month there is something new on offer every morning', () => {
  for (let day = 1; day <= 31; day++) assert.ok(THINGS.some((t) => 'day' in t && t.day === day), `day ${day}`);
});
