import assert from 'node:assert/strict';
import { test } from 'node:test';
import { festivalOn, seasonOf } from '../src/rules/calendar.ts';
import { morningFor, newGame, open, run, type Game } from '../src/rules/game.ts';
import { asked, baratIn, cardTomorrow, setDeg, weddingOn } from '../src/rules/shadi.ts';
import { parse } from '../src/save.ts';

const barat = (): number => { for (let w = 3; ; w++) if (baratIn(w)) return baratIn(w); };
const stall = (day: number): Game => Object.assign(newGame(5, 0), { day, cash: 5000, stars: 3, shelf: { milk: 30000, patti: 30000, sugar: 30000, gur: 30000 }, settings: { recipe: [3, 3, 3], price: 40 } });

test('a wedding is three days about a Hafta or a Budh, never in the heat or across a feast', () => {
  let seen = 0;
  for (let w = 2; w < 30; w++) {
    const d = baratIn(w);
    if (!d) continue;
    seen++;
    assert.ok(seasonOf(d).id !== 'garmi' && [d - 1, d, d + 1].every((x) => !festivalOn(x)));
    assert.deepEqual([d - 1, d, d + 1].map((x) => weddingOn(x)!.n), [1, 2, 3]);
    assert.equal(weddingOn(d - 1)!.family.id, weddingOn(d + 1)!.family.id);
  }
  assert.ok(seen > 5);
  assert.equal(weddingOn(6), null);
});

test('the deg goes out without holding up the stove, pays at once and is taken off the shelf', () => {
  const g = stall(barat()), a = asked(g)!;
  assert.ok(setDeg(g, 2, 1));
  const m = morningFor(g, 3);
  assert.deepEqual(m.trays!.map((t) => t.id), ['shadi']);
  assert.ok(open(g));
  run(g, 5000);
  const w = g.report!.wedding!;
  assert.equal(w.of, a.cups);
  assert.equal(w.cups, a.cups);
  assert.ok(w.paid > 0);
  assert.equal(g.deg, undefined);
  assert.equal(g.shadi!.at, a.at);
});

test('Guddu carries only if he is there, and is missed while he is gone', () => {
  const g = stall(barat());
  assert.ok(!setDeg(g, 1, 1));
  g.things = ['guddu'];
  assert.ok(setDeg(g, 1, 2));
  assert.ok(open(g));
  run(g, 5000);
  assert.ok(g.morning!.gone! > 0);
});

test('three good days of one wedding bring the sehra', () => {
  const g = stall(barat() - 1);
  g.settings.recipe = [3, 4, 3];
  for (let i = 0; i < 3; i++) {
    assert.ok(setDeg(g, 2, 0), `day ${i + 1}`);
    assert.ok(open(g));
    run(g, 5000);
    g.day++;
    g.phase = 'before';
  }
  assert.equal(g.weds, 1);
  assert.ok(g.decor!.own.includes('sehra'));
});

test('said no to, they pay nothing, and the card comes the evening before', () => {
  const g = stall(barat() - 2);
  assert.ok(cardTomorrow(g)!.includes('wedding card'));
  g.day++;
  assert.ok(open(g));
  run(g, 5000);
  assert.equal(g.report!.wedding, undefined);
  assert.deepEqual((parse(JSON.stringify(g)) as Game).shadi, g.shadi);
});
