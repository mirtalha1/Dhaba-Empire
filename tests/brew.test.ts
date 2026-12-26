// The pot takes two, malai goes on top, and the chai can be hurried or left to brew.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRICE, SPICES } from '../src/content/economy.ts';
import { blendOf, cupLift, potWith } from '../src/rules/things.ts';
import { openMorning, pourOf, usualStall } from '../src/rules/morning.ts';
import { buyMore, change, cupCostOf, newGame, open, run, shortages, type Game } from '../src/rules/game.ts';
import { parse } from '../src/save.ts';

test('the pot takes two, a third pushes out the first, and malai goes on top of them', () => {
  assert.deepEqual(potWith([], 'adrak'), ['adrak']);
  assert.deepEqual(potWith(['adrak'], 'elaichi'), ['adrak', 'elaichi']);
  assert.deepEqual(potWith(['adrak', 'elaichi'], 'pudina'), ['elaichi', 'pudina']);
  assert.deepEqual(potWith(['adrak', 'elaichi'], 'malai'), ['adrak', 'elaichi', 'malai']);
  assert.deepEqual(potWith(['adrak', 'elaichi'], 'adrak'), ['elaichi']);
});

test('pairs that go well together have a name and are worth a little more', () => {
  assert.equal(blendOf(['elaichi', 'adrak'], null), 'Masala chai');
  assert.equal(blendOf(['dalcheeni'], 'gur'), 'Gur wali chai');
  assert.equal(blendOf(['dalcheeni'], null), '');
  assert.equal(blendOf(['pudina', 'adrak', 'malai'], null), '');
  assert.ok(cupLift({ masala: ['elaichi', 'adrak'] }, 'clear') > SPICES.elaichi.love.clear + SPICES.adrak.love.clear);
});

test('a hurried cup pours faster and is liked less, and slow dum the other way', () => {
  const m = openMorning(1, usualStall(3), { recipe: [3, 4, 3], price: PRICE.start });
  const usual = pourOf(m);
  m.settings.brew = 'quick';
  assert.ok(pourOf(m) < usual);
  m.settings.brew = 'dum';
  assert.ok(pourOf(m) > usual);
  assert.ok(cupLift({ brew: 'dum' }, 'clear') > 0 && cupLift({ brew: 'quick' }, 'clear') < 0);
});

test('on a packed day quick serves more cups than slow dum', () => {
  const sold = (brew: 'quick' | 'dum') => {
    const m = openMorning(3, { ...usualStall(5), perks: { ...usualStall(5).perks, more: 2.5 } }, { recipe: [3, 4, 3], price: PRICE.start, brew });
    const g = { ...newGame(3, 0), phase: 'open' as const, morning: m } as Game;
    change(g, m.settings);
    while (g.phase === 'open') run(g, 10);
    return g.report!.sold;
  };
  assert.ok(sold('quick') > sold('dum') * 1.15, `${sold('quick')} against ${sold('dum')}`);
});

test('each thing in the pot is used by the cup, costs money and is warned of', () => {
  const g = newGame(7, 0);
  g.day = 20;
  g.cash = 5000;
  g.things = ['elaichi', 'adrak', 'malai'];
  g.shelf = { milk: 900, patti: 900, sugar: 900, gur: 0 };
  const plain = cupCostOf(g);
  g.settings.masala = ['elaichi', 'adrak', 'malai'];
  assert.equal(cupCostOf(g), plain + SPICES.elaichi.cup + SPICES.adrak.cup + SPICES.malai.cup);
  g.larder = { elaichi: 200, adrak: 2, malai: 2 };
  assert.deepEqual(shortages(g)!.extras.map((x) => x.id).sort(), ['adrak', 'malai']);
  assert.ok(buyMore(g, 'adrak', 1));
  assert.ok(open(g));
  run(g, 60);
  const m = g.morning!;
  assert.equal(m.larder!.elaichi, 200 - m.tally.sold);
});

test('a stall saved with one thing in the pot keeps it', () => {
  const g = newGame(7, 0);
  (g as { v: number }).v = 4;
  (g.settings as { masala?: unknown }).masala = 'adrak';
  const back = parse(JSON.stringify(g)) as Game;
  assert.deepEqual(back.settings.masala, ['adrak']);
});
