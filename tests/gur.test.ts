// Gur sweetens the cup in place of cheeni, never beside it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GUR } from '../src/content/economy.ts';
import { PAGES } from '../src/content/dada.ts';
import { buyThing, cupsReady, fetchOffer, newGame, open, run, shortages, topUp, VERSION, type Game } from '../src/rules/game.ts';
import { heirloom } from '../src/rules/dada.ts';
import { parse } from '../src/save.ts';

const stall = (): Game => {
  const g = newGame(7, 0);
  g.day = 15;
  g.cash = 5000;
  return g;
};

test('a new lump of gur comes onto the shelf', () => {
  const g = stall();
  // old enough, with what comes before it already bought
  g.day = 40;
  g.steps = [4, 7, 10, 13];
  g.things = ['elaichi', 'adrak'];
  assert.ok(buyThing(g, 'gur'));
  assert.equal(g.shelf.gur, GUR.first);
});

test('a cup sweetened with gur uses gur and leaves the cheeni alone', () => {
  const g = stall();
  g.things = ['gur'];
  g.shelf = { milk: 300, patti: 300, sugar: 80, gur: GUR.first };
  g.settings.sweet = 'gur';
  assert.ok(open(g));
  run(g, 60);
  const m = g.morning!;
  assert.ok(m.tally.sold > 0);
  assert.equal(m.shelf.sugar, 80);
  assert.equal(m.shelf.gur, GUR.first - m.tally.sold * g.settings.recipe[2]);
});

test('running out of gur is what is warned of, and what is fetched', () => {
  const g = stall();
  g.things = ['gur'];
  g.shelf = { milk: 300, patti: 300, sugar: 300, gur: 6 };
  g.settings.sweet = 'gur';
  assert.equal(cupsReady(g), 2);
  assert.deepEqual(shortages(g)!.goods.map((x) => x.good), ['gur']);
  assert.ok(open(g));
  run(g, 90);
  assert.equal(g.morning!.soldOut?.good, 'gur');
  const offer = fetchOffer(g)!;
  assert.ok(offer.packs.gur > 0);
  assert.equal(offer.packs.sugar, 0);
});

test('stocking up buys gur and not cheeni', () => {
  const g = stall();
  g.things = ['gur'];
  g.shelf = { milk: 0, patti: 0, sugar: 0, gur: 0 };
  g.settings.sweet = 'gur';
  topUp(g, 20);
  assert.ok(g.shelf.gur >= 60);
  assert.equal(g.shelf.sugar, 0);
});

test('a stall saved with gur in the pot now sweetens with it instead', () => {
  const g = stall() as Game & { shelf: Record<string, number>; larder?: Record<string, number> };
  (g as { v: number }).v = 3;
  g.things = ['gur'];
  delete (g.shelf as Record<string, number>).gur;
  delete (g.basket as Record<string, number>).gur;
  g.larder = { gur: 12 };
  (g.settings as { masala?: string }).masala = 'gur';
  const back = parse(JSON.stringify(g)) as Game;
  assert.equal(back.v, VERSION);
  assert.equal(back.settings.sweet, 'gur');
  assert.deepEqual(back.settings.masala, []);
  assert.equal(back.shelf.gur, 36);
  assert.equal(back.basket.gur, 0);
  assert.equal((back.larder as Record<string, number>).gur, undefined);
  // and reading it again changes nothing
  assert.deepEqual(parse(JSON.stringify(back)), back);
});

test('a stall without gur is left as it was', () => {
  const g = stall();
  (g as { v: number }).v = 3;
  delete (g.shelf as Record<string, number>).gur;
  g.settings.masala = ['adrak'];
  const back = parse(JSON.stringify(g)) as Game;
  assert.deepEqual([back.shelf.gur, back.settings.masala, back.settings.sweet], [0, ['adrak'], undefined]);
});

test('the dusty day page is answered with gur and no cheeni', () => {
  const g = stall();
  g.dada = { opened: true, n: 0, seen: [], done: ['dust'], near: {} };
  const page = PAGES.dust;
  assert.equal(heirloom(g, 'dust', { recipe: page.recipe, masala: null, sweet: 'gur' }), 'his');
  assert.equal(heirloom(g, 'dust', { recipe: page.recipe, masala: null }), null);
});
