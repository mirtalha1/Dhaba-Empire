import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { newGame, open, run, type Game } from '../src/rules/game.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, stock?: View['stock']): View => ({
  g, tab: 'stock', stock, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

// Mir: "why does stock page show market instead of pantry ?"
test('the Stock tab opens on the pantry, before, during and after the day', () => {
  const g: Game = { ...newGame(5, 0), day: 12, things: ['rusks', 'packets'], shelf: { milk: 15, patti: 15, sugar: 15, gur: 0 }, larder: { rusk: 7, packet: 0 } };
  const before = panelHtml(view(g));
  assert.match(before, /<h2>Pantry<\/h2>/);
  assert.match(before, /Shelf covers <b>\d+ cups<\/b> · about <b>\d+<\/b> may want one/);
  assert.match(before, /<span class="tag warn">Short by/);
  assert.match(before, /7 rusks/);
  assert.match(before, /None left/);
  assert.match(before, /<span class="tag warn">Out<\/span>/);
  assert.ok(!before.includes('data-buy='), 'nothing is bought in the pantry');
  assert.match(before, /data-do="stock.market"[^>]*>Go to the market/);
  assert.ok(open(g));
  assert.match(panelHtml(view(g)), /<h2>Pantry<\/h2>/);
  while (g.phase === 'open') run(g, 10);
  assert.match(panelHtml(view(g)), /<h2>Pantry<\/h2>/);
});

test('the market is one tap away, and the Market buttons go straight to it', () => {
  assert.ok(panelHtml(view(newGame(5, 0), 'market')).includes('data-buy='));
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /act === 'market'\) \{ zoomed = null; goTo\('stock'\); stockPart = 'market'; \}/);
});
