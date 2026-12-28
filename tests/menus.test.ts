import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { newGame, type Game } from '../src/rules/game.ts';
import { actHtml, panelHtml, tabName, type View } from '../src/screens/panel.ts';

const view = (g: Game, plan?: View['plan']): View => ({
  g, tab: 'today', plan, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

test('the morning plan shows one of three parts at a time, under the forecast', () => {
  const g = newGame(1, 0);
  const recipe = panelHtml(view(g)), price = panelHtml(view(g, 'price')), menu = panelHtml(view(g, 'menu'));
  assert.ok(recipe.includes('data-cup=') && !recipe.includes('data-price='));
  assert.ok(price.includes('data-price=') && !price.includes('data-cup='));
  assert.ok(menu.includes('Nothing else is sold beside the chai yet.'));
  for (const html of [recipe, price, menu]) assert.ok(html.indexOf('class="fore"') < html.indexOf('plan-tabs'));
});

test('the bottom tab is named for what it shows', () => {
  const g = newGame(1, 0);
  assert.equal(tabName(g), 'Plan');
  assert.equal(tabName({ ...g, phase: 'done' }), 'Result');
});

// Mir: "menu topup doesnt show as a button"
test('running low on the menu dishes always leaves a top up button on the Menu tab', () => {
  const g = { ...newGame(5, 0), day: 12, things: ['rusks', 'packets'], larder: { rusk: 0, packet: 0 }, cash: 5000 } as Game;
  const page = panelHtml(view(g, 'menu'));
  assert.match(page, /Left: rusks none, snack packets none/);
  assert.match(page + actHtml(view(g, 'menu')), /<button[^>]*data-do="topup"/);
  // and it is drawn as a button, not as plain text on the same dark ground
  const css = readFileSync(new URL('../src/screens/style.css', import.meta.url), 'utf8');
  assert.match(css, /button\[data-do="topup"\] \{ background: var\(--gold\)/);
});
