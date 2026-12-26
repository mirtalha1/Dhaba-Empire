import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WORKS } from '../src/content/town.ts';
import { morningFor, newGame, open, pricesOf, run } from '../src/rules/game.ts';
import { brought, build, canBuild, openWork, townOpen, workNight } from '../src/rules/town.ts';
import { parse } from '../src/save.ts';

const famous = (cash = 700_000) => Object.assign(newGame(5, 0), { day: 60, since: [20, 45], cash, things: ['pakka'], shelf: { milk: 9000, patti: 9000, sugar: 9000, gur: 9000 } });

test('the committee comes to a famous dhaba at home, once there is money for the first work', () => {
  assert.ok(!townOpen(Object.assign(newGame(5, 0), { cash: 100_000 })));
  assert.ok(!townOpen(famous(1000)));
  assert.ok(townOpen(famous(25000)));
  assert.ok(!townOpen(Object.assign(famous(), { city: 'anarkali' })));
});

test('one work at a time: paid, built over its nights, then given a name', () => {
  const g = famous();
  assert.ok(build(g, 'van'));
  assert.equal(g.cash, 580_000);
  assert.ok(!canBuild(g, 'nal'));
  assert.deepEqual(workNight(g), []);
  assert.equal(workNight(g).length, 1);
  assert.equal(g.works!.ready, 'van');
  assert.ok(!canBuild(g, 'nal'));
  assert.ok(openWork(g, 'none'));
  assert.ok(g.works!.done.van);
  assert.ok(canBuild(g, 'nal'));
  assert.ok(!canBuild(g, 'van'));
});

test('a day that is traded counts as a night’s building', () => {
  const g = famous();
  build(g, 'nal');
  assert.ok(open(g));
  run(g, 5000);
  assert.equal(g.works!.ready, 'nal');
  assert.ok(g.report!.choices!.some((c) => c.startsWith('Thanda pani is ready')));
});

test('each work does what its card says, and only at home', () => {
  const g = famous(), all = Object.fromEntries(WORKS.map((w) => [w.id, { day: 30, by: 'dada' as const }]));
  const milk = pricesOf(g).milk;
  g.works = { done: all };
  const hot = brought(g, 'heat', 0), dark = brought(g, 'clear', 0.5), plain = brought(g, 'clear', 0);
  assert.ok(hot.people > plain.people && dark.people > plain.people);
  assert.equal(Math.round(plain.stars * 100), 32);
  assert.ok(Math.abs(pricesOf(g).milk - milk * 0.9) <= 1);
  const m = morningFor(g, 7);
  assert.ok(m.perks.name! > 0.3 && m.townTalk!.length === 12);
  g.city = 'anarkali';
  assert.deepEqual(brought(g, 'heat', 0.5), { people: 1, stars: 0, tips: 1, milk: 1 });
});

test('the works are kept in the save', () => {
  const g = famous();
  build(g, 'pul');
  assert.deepEqual((parse(JSON.stringify(g)) as typeof g).works, g.works);
});
