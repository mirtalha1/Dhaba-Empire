import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { newGame, open, run, type Game } from '../src/rules/game.ts';
import { panelHtml, type StockTab, type View } from '../src/screens/panel.ts';

const view = (g: Game, stock?: StockTab): View => ({
  g, tab: 'stock', stock, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

test('the stock tab has its own Pantry and Market parts, one at a time, and opens on Pantry', () => {
  const g = newGame(1, 0);
  const pantry = panelHtml(view(g));
  assert.ok(pantry.includes('data-do="stock.pantry"'));
  assert.ok(pantry.includes('data-do="stock.market"'));
  assert.ok(!pantry.includes('data-tab="stock.pantry"') && !pantry.includes('data-tab="pantry"'));
  assert.ok(!pantry.includes('data-aisle="pantry"'));
  assert.ok(pantry.includes('class="groups plan-tabs stock-tabs"'));
  assert.ok(/aria-pressed="true">Pantry</.test(pantry));
  assert.ok(/aria-pressed="false">Market</.test(pantry));
  assert.ok(pantry.includes('data-copy="shelf"'));
  assert.ok(pantry.includes('Go to the market'));
  assert.ok(!pantry.includes('data-buy='));

  const market = panelHtml(view(g, 'market'));
  assert.ok(/aria-pressed="false">Pantry</.test(market));
  assert.ok(/aria-pressed="true">Market</.test(market));
  assert.ok(market.includes('data-buy='));
  assert.ok(market.includes('data-copy="market.chai"'));
  assert.ok(!market.includes('Go to the market'));
});

test('tapping the Stock tab shows Pantry, and the stock buttons have their own action', () => {
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /if \(next === 'stock'\) stockPart = 'pantry';/);
  assert.match(main, /what\?\.startsWith\('stock\.'\)/);
});

test('the market part is the market the stock tab had, and every Market button opens it directly', () => {
  const g = newGame(2, 0);
  const html = panelHtml(view(g, 'market'));
  assert.ok(html.includes('Market · day 1'));
  assert.ok(html.includes('data-copy="market.chai"'));
  assert.ok(html.includes('data-buy="milk.1"'));
  assert.ok(html.includes('data-buy="patti.1"'));
  assert.ok(html.includes('data-buy="sugar.1"'));
  assert.ok(html.includes('Enough to make'));
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /else if \(act === 'market'\) \{ zoomed = null; goTo\('stock'\); stockPart = 'market'; \}/);
});

test('after the day ends the stock tab shows the Pantry, and the Market part says it is shut', () => {
  const g = newGame(3, 0);
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  assert.equal(g.phase, 'done');

  const pantry = panelHtml(view(g));
  assert.ok(/aria-pressed="true">Pantry</.test(pantry));
  assert.ok(pantry.includes('Go to the market'));
  assert.ok(!pantry.includes('data-buy='));

  const market = panelHtml(view(g, 'market'));
  assert.ok(/aria-pressed="true">Market</.test(market));
  assert.ok(market.includes('The market opens again in the morning.'));
  assert.ok(!market.includes('data-buy='));

  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /changing = closing = false;\s*stockPart = 'pantry';/);
});

test('after the day ends the pantry does not say more will go sour', () => {
  const g = newGame(2, 0);
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  assert.equal(g.phase, 'done');
  assert.ok(!panelHtml({ ...view(g), tab: 'stock' }).includes('If not used today'));
});