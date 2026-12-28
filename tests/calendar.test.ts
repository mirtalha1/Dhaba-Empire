import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SEASONS } from '../src/content/calendar.ts';
import { EXTRAS, LASSI, STEPS, THINGS } from '../src/content/economy.ts';
import { YEAR_DAYS, comingFestival, festivalOn, mandiOn, seasonOf } from '../src/rules/calendar.ts';
import { getReady, likelyCups, newGame, open, run, topUp, type Game } from '../src/rules/game.ts';
import { offered } from '../src/rules/things.ts';
import { weatherFor } from '../src/rules/weather.ts';
import { week } from '../tools/players.ts';

const finish = (g: Game) => { while (g.phase === 'open') run(g, 10); };

test('the year has six seasons of a week each, starts in autumn and comes round again', () => {
  assert.equal(YEAR_DAYS, 42);
  assert.deepEqual(SEASONS.map((_, i) => seasonOf(i * 7 + 1).id), ['khizan', 'sardi', 'basant', 'bahar', 'garmi', 'barsaat']);
  assert.equal(seasonOf(43).id, 'khizan');
});

test('every season’s weather adds up, and only summer and the rains bring heat often', () => {
  for (const s of SEASONS) assert.ok(Math.abs(Object.values(s.weather).reduce((a, b) => a + b, 0) - 1) < 1e-9, s.id);
  const count = (from: number, weather: string) => Array.from({ length: 600 }, (_, i) => weatherFor(from + (i % 7), 1 + i * 13)).filter((w) => w === weather).length;
  assert.ok(count(29, 'heat') > 300);
  assert.equal(count(8, 'heat'), 0);
});

const from = (id: string, least = 1): number => { for (let d = least; ; d++) if (festivalOn(d)?.festival.id === id && festivalOn(d)!.n === 1) return d; };

test('the feasts come when they did in the first game', () => {
  assert.deepEqual(['basant', 'ramzan', 'eid', 'azha', 'azadi'].map((id) => from(id)), [20, 22, 29, 36, 39]);
  assert.deepEqual([33, 34, 35].map(mandiOn), [true, true, true]);
  assert.ok(!mandiOn(32) && !mandiOn(36));
  // the moon brings Ramzan back a week earlier in the year, and Basant makes way for it
  assert.equal(from('ramzan', 30), 57);
  assert.equal(from('basant', 30), 55);
});

test('every feast lasts its full length, year after year, and Choti Eid follows Ramzan at once', () => {
  for (let d = 1; d < 420; d++) {
    const on = festivalOn(d);
    if (!on || festivalOn(d + 1)?.festival.id === on.festival.id) continue;
    assert.equal(on.n, on.festival.days, `${on.festival.id} ending on day ${d}`);
    if (on.festival.id === 'ramzan') assert.equal(festivalOn(d + 1)?.festival.id, 'eid');
  }
  assert.deepEqual([comingFestival(17).festival.id, comingFestival(17).in], ['basant', 3]);
  assert.deepEqual([comingFestival(24).festival.id, comingFestival(24).in], ['eid', 5]);
});

test('what a festival sells is paid for once a day, and counted in the box', () => {
  const g = newGame(5, 0);
  g.day = 20;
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
  g.day = 23;
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  const comes = g.morning!.due.map((a) => a.at);
  assert.ok(comes.filter((t: number) => t < 60).length > comes.length * 0.25);
});

test('things that hang from the roof wait for one', () => {
  assert.ok(!offered([], 30, { steps: [1, 1, 1, 1] }).some((t) => t.id === 'mitthu'));
  assert.ok(offered(['chhappar'], 30, { steps: [1, 1, 1, 1] }).some((t) => t.id === 'mitthu'));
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
    assert.ok(year.days.slice(28, 42).reduce((a, d) => a + (d.lassi ?? 0), 0) > 10 * (LASSI.price - EXTRAS.dahi.rupees / EXTRAS.dahi.pack));
    assert.ok(year.things.length >= THINGS.filter((t) => 'step' in t).length - 2);
  }
});

test('every step of the first chapter brings several things', () => {
  for (let n = 0; n < STEPS.length; n++) assert.ok(THINGS.filter((t) => 'step' in t && t.step === n).length >= 2, `step ${n}`);
});
