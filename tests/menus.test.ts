import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { THINGS } from '../src/content/economy.ts';
import { eventOf, newGame, open, run, shortages, weatherOf, type Game } from '../src/rules/game.ts';
import { wares } from '../src/rules/shop.ts';
import { noStock } from '../src/rules/stock.ts';
import { TODAY, actHtml, panelHtml, tabName, tabsHtml, type PlanTab, type View } from '../src/screens/panel.ts';

const view = (g: Game, tab: View['tab'] = 'today', plan?: PlanTab): View => ({
  g, tab, plan, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

test('the morning plan opens with the forecast and the event, before the three tabs', () => {
  let g: Game | null = null;
  for (let day = 7; day < 80 && !g; day++) for (let seed = 1; seed < 120 && !g; seed++) {
    const x = { ...newGame(seed, 0), day };
    if (eventOf(x) && weatherOf(x) !== 'clear') g = x;
  }
  assert.ok(g, 'found an event day with weather');
  const event = eventOf(g)!;
  const html = panelHtml(view(g));
  const forecast = html.indexOf('class="fore"'), tabs = html.indexOf('data-do="plan.recipe"');
  assert.ok(forecast >= 0 && tabs >= 0 && forecast < tabs);
  assert.ok(html.indexOf(event.hint) > forecast && html.indexOf(event.hint) < tabs, 'event hint is above the tabs');
  assert.ok(html.includes(TODAY[weatherOf(g)][0]));
  assert.ok(html.includes('People want '), 'the forecast says what the weather does to what people want');
  assert.ok(html.indexOf('class="goal"') > tabs, 'the other rows are below the tabs');
});

test('the plan has its own three tabs, one open at a time, and price is one tap away', () => {
  const g = newGame(1, 0);
  const recipe = panelHtml(view(g, 'today', 'recipe'));
  for (const id of ['recipe', 'menu', 'price']) {
    assert.ok(recipe.includes(`data-do="plan.${id}"`));
    assert.ok(!recipe.includes(`data-tab="${id}"`), 'the plan tabs do not use the bottom tab action');
  }
  assert.ok(recipe.includes('aria-label="Doodh (milk) 3 of 5"'));
  assert.ok(recipe.includes('aria-label="Patti (tea) 3 of 5"'));
  assert.ok(recipe.includes('aria-label="Cheeni (sugar) 3 of 5"'));
  assert.ok(recipe.includes('Brewing'));
  assert.ok(!recipe.includes('data-price="1"'), 'price is in its own tab');

  const menu = panelHtml(view(g, 'today', 'menu'));
  assert.ok(menu.includes('Nothing else is sold beside the chai yet.'));
  assert.ok(!menu.includes('data-cup='));

  const price = panelHtml(view(g, 'today', 'price'));
  assert.ok(price.includes('data-price="1"'));
  assert.ok(price.includes('A cup like this costs you'));
  assert.ok(price.includes('On the shelf: enough for'));
  assert.ok(price.includes('data-do="market"'));
  assert.ok(!price.includes('aria-label="Doodh (milk) 3 of 5"'));
});

test('the recipe tab shows the best recipe for the day and how well it was liked', () => {
  const g = newGame(1, 0);
  const sky = weatherOf(g);
  g.book = { pages: { [sky]: { recipe: [4, 4, 4], masala: [], sweet: null, brew: null, taste: 0.87 } }, famous: [] };
  const html = panelHtml(view(g, 'today', 'recipe'));
  assert.ok(html.includes('Your best so far on a day like this: 87% liked'));
  assert.ok(html.includes('Use my best recipe for a day like this'));
  assert.ok(html.includes('data-do="recall"'));
  const empty = panelHtml(view(newGame(1, 0), 'today', 'recipe'));
  assert.ok(empty.includes('No best recipe for a day like this yet.'));
  assert.ok(!empty.includes('% liked'));
});

test('the open button stays at the foot on all three plan tabs', () => {
  const g = newGame(1, 0);
  for (const plan of ['recipe', 'menu', 'price'] as const) {
    const html = actHtml(view(g, 'today', plan));
    assert.ok(html.includes('data-do="open"'), plan);
    assert.ok(html.includes('Open the stall'), plan);
  }
});

test('the bottom tabs carry dots for low stock, something to buy and a ready chapter', () => {
  const low = { ...newGame(1, 0), shelf: noStock() };
  assert.ok(shortages(low));
  assert.ok(tabsHtml(view(low)).includes('<button data-tab="stock" aria-current="false" class="new">Stock</button>'));
  const buy = { ...newGame(2, 0), day: 2, cash: 10000 };
  assert.ok(wares(buy).some((w) => w.state === 'buy' && w.price! <= buy.cash));
  assert.ok(tabsHtml(view(buy)).includes('<button data-tab="grow" aria-current="false" class="new">Shop</button>'));
  const ready = newGame(1, 0);
  ready.served = 1200;
  ready.stars = 2.4;
  ready.things = THINGS.slice(0, 18).map((t) => t.id);
  assert.ok(tabsHtml(view(ready)).includes('<button data-tab="goal" aria-current="false" class="new">Goal</button>'));
});

test('no message says Plan tab while that tab reads Result', () => {
  const g = newGame(2, 0);
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  assert.equal(g.phase, 'done');
  assert.equal(tabName(g), 'Result');
  assert.ok(tabsHtml(view(g)).includes('>Result<'));
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.ok(!main.includes('Plan tab'));
  assert.ok(main.includes('${tabName(g)} tab'));
  const before = newGame(1, 0);
  assert.equal(tabName(before), 'Plan');
  assert.equal(tabName({ ...before, phase: 'open' }), 'Today');
});
