import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APPETITE, EXTRAS, FOOD, NAAN, THINGS } from '../src/content/economy.ts';
import { likelyCups, newGame, open, run, topUp } from '../src/rules/game.ts';
import { keeps } from '../src/rules/larder.ts';
import { note } from '../src/rules/notebook.ts';
import { countSide, SIDE_IDS, SIDES, sideOdds, soldOf, takenFor } from '../src/rules/sides.ts';
import { perksOf, type ThingId } from '../src/rules/things.ts';

const all = THINGS.map((t) => t.id) as ThingId[];

test('everything sold beside the chai has something on the shelf to make it from', () => {
  const kept = keeps(all);
  for (const id of SIDE_IDS) assert.ok(kept.includes(SIDES[id].good), id);
  for (const id of SIDE_IDS) assert.ok(SIDES[id].price > EXTRAS[SIDES[id].good].rupees / EXTRAS[SIDES[id].good].pack, `${id} earns something`);
});

test('a stall with every plate and drink does not make anyone eat them all', () => {
  const odds = sideOdds(perksOf(all), {}, 'heat', null), sum = (c: string) => SIDE_IDS.filter((id) => SIDES[id].course === c).reduce((a, id) => a + (odds[id] ?? 0), 0);
  assert.ok(sum('drink') <= APPETITE.drink + 1e-9 && sum('plate') <= APPETITE.plate + 1e-9);
});

test('nimbu pani sells on a hot day, and less where there is lassi', () => {
  const alone = sideOdds(perksOf(['nimbu']), {}, 'heat', null).nimbu!;
  assert.ok(alone > 0.2);
  assert.ok(perksOf(['nimbu']).heat > perksOf([]).heat);
  assert.ok(sideOdds(perksOf(['nimbu', 'lassi']), {}, 'heat', null).nimbu! < alone);
  assert.equal(FOOD.nimbu.odds.rain, 0);
});

test('a filling is paid for on top of the plain one', () => {
  const t = { sold: 0 } as unknown as Parameters<typeof countSide>[0];
  countSide(t, 'naan', 0);
  countSide(t, 'naan', 60);
  countSide(t, 'paratha', 25);
  assert.equal(soldOf(t, 'naan'), 2);
  assert.equal(takenFor(t, 'naan'), 2 * NAAN.price + 60);
  assert.equal(takenFor(t, 'paratha'), FOOD.paratha.price + 25);
});

test('a day with the new food on the stall adds up, and no buyer takes two plates', () => {
  const g = newGame(3, 0);
  g.things = ['rusks', 'nasreen', 'tawa', 'samosa', 'kabab', 'nimbu', 'qehwa', 'kulfi'];
  g.day = 40;
  g.cash = 50000;
  g.stars = 4;
  g.settings = { ...g.settings, paratha: 'anda' };
  topUp(g, likelyCups(g) + 40);
  for (const id of keeps(g.things)) g.larder = { ...g.larder, [id]: 400 };
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  const r = g.report!, sides = r.sides ?? {};
  assert.ok((sides.paratha ?? 0) > 0, 'parathas sold');
  const plates = (r.pakora ?? 0) / 80 + (sides.samosa ?? 0) / 70 + (sides.kabab ?? 0) / 240 + (sides.paratha ?? 0) / 95;
  assert.ok(plates <= r.sold, 'one plate each at the most');
  const more = (r.rusks ?? 0) + (r.pakora ?? 0) + Object.values(sides).reduce((a, v) => a + v, 0);
  assert.equal(r.before - r.bought + r.took + r.tips + (r.reward ?? 0) + (r.other ?? 0) + (r.repaid ?? 0) - (r.power ?? 0) - (r.wire ?? 0) + more - (r.spice ?? 0) - (r.wage ?? 0) - r.gas - r.lent, r.after);
});

test('the notebook keeps which paratha went down well', () => {
  const book = { pages: {}, famous: [] as string[] };
  const g = newGame(3, 0);
  g.things = ['tawa'];
  g.settings = { ...g.settings, paratha: 'aloo' };
  const m = { settings: g.settings, weather: 'clear', event: null, tally: { sold: 20, sides: { paratha: 4 } }, likes: [3, 3, 3] } as unknown as Parameters<typeof note>[1];
  note(book, m);
  assert.equal((book.pages as { clear?: { dishes?: { paratha?: { kind?: string } } } }).clear?.dishes?.paratha?.kind, 'aloo');
});

test('a morning saved before there were so many dishes still sells what it had', () => {
  const { sides: _, ...old } = perksOf(['rusks', 'nasreen']);
  const odds = sideOdds(old as ReturnType<typeof perksOf>, {}, 'rain', null);
  assert.ok(odds.pakora! > 0 && odds.rusk! > 0 && odds.lassi === undefined);
});
