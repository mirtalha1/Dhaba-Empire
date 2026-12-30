import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THINGS } from '../src/content/economy.ts';
import { open, priceOfThing, newGame, type Game } from '../src/rules/game.ts';
import { saveFor } from '../src/rules/shop.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, shop: View['shop']): View => ({
  g, tab: 'grow', shop, aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});
const rupees = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;

test('a thing you cannot afford has Save up, and the chosen one shows the real saving share', () => {
  const g: Game = { ...newGame(3, 0), day: 8, steps: [4], cash: 150, pot: { in: 130, part: 0.5 } };
  saveFor(g, 'radio');
  const html = panelHtml(view(g, 'comfort'));
  assert.ok(html.includes('Save up'));
  assert.ok(html.includes('Saving 16%'), 'saving for radio with Rs 280 of Rs 1,700 in hand is 16%');
  g.cash = 1400;
  assert.ok(panelHtml(view(g, 'comfort')).includes('Saving 90%'), 'the share follows the money in the box');
});

test('a helper with levels shows dots, what is owned, and the next level with its price', () => {
  const g: Game = { ...newGame(4, 0), day: 50, since: [30], things: ['bashir'] };
  const html = panelHtml(view(g, 'helpers'));
  const have = THINGS.find((t) => t.id === 'bashir')!, next = THINGS.find((t) => t.id === 'bashir2')!;
  assert.ok(html.includes('class="dots"'));
  assert.ok(html.includes(`You have: ${have.does}`));
  assert.ok(html.includes(`Next level: ${next.does}`));
  assert.ok(html.includes(rupees(priceOfThing(g, 'bashir2'))));
});

test('a helper not yet hired has no next level to speak of', () => {
  const g: Game = { ...newGame(4, 0), day: 50, since: [30], things: [] };
  assert.ok(!panelHtml(view(g, 'helpers')).includes('Next level:'));
});

test('the shop shows what can be bought first, locked ones next and owned ones last', () => {
  const g: Game = { ...newGame(5, 0), day: 20, steps: [4, 7], cash: 5000, things: ['matka'] };
  const html = panelHtml(view(g, 'comfort'));
  const at = (text: string): number => {
    const i = html.indexOf(text);
    assert.ok(i >= 0, `missing ${text}`);
    return i;
  };
  assert.ok(at('Radio') < at('After 350 cups sold and 9 days'));
  assert.ok(at('After 350 cups sold and 9 days') < at('Matka of cool water'));
  assert.match(html, /<span class="tag lock">Locked · After 350 cups sold and 9 days<\/span>/);
  assert.match(html, /<span class="tag">Yours<\/span>/);
});

test('a hired helper shows a working tag, and their own name rather than the hiring line', () => {
  const g: Game = { ...newGame(4, 0), day: 50, since: [30], things: ['bashir'] };
  const html = panelHtml(view(g, 'helpers'));
  assert.match(html, /<b>Bashir Chacha <span class="dots"/);
  assert.match(html, /<span class="tag good">Working<\/span>/);
});

test('open, the more-needed words count the takings too', () => {
  const g: Game = { ...newGame(3, 0), day: 8, steps: [4], cash: 100 };
  saveFor(g, 'radio');
  assert.ok(open(g));
  g.morning!.tally.took = 300;
  g.morning!.tally.tips = 50;
  assert.ok(panelHtml(view(g, 'comfort')).includes('Rs 1,250 more needed'));
});

// Mir, twice: "the recipe bars are not aligned", "bars not started at the same alignment"
test('a long label never squeezes the bars beside it', () => {
  const css = readFileSync(new URL('../src/screens/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.pips \{[^}]*flex: none/);
});

// Mir: "saving for onces clicked jsut reamins saving for"
test('saving can be stopped, and ends in a Buy button once the money is there', () => {
  const g: Game = { ...newGame(3, 0), day: 8, steps: [4], cash: 150 };
  saveFor(g, 'radio');
  for (const tab of ['grow', 'today'] as const) assert.ok(panelHtml({ ...view(g, 'comfort'), tab }).includes('data-save="">Stop saving'), tab);
  g.cash = 1700;
  const plan = panelHtml({ ...view(g, 'comfort'), tab: 'today' });
  assert.ok(plan.includes('Money ready for: Radio') && plan.includes('data-thing="radio"'), 'it is bought from the Plan tab');
});

test('what is not on sale yet never says saving once the money is there', () => {
  const g = newGame(3, 0);
  assert.match(panelHtml(view(g, 'comfort')), /disabled aria-label="A charpai, Rs 1200, not on sale yet">Not yet/);
  saveFor(g, 'charpai');
  const html = panelHtml(view(g, 'comfort'));
  assert.ok(html.includes('Money ready') && !html.includes('Saving 100%') && html.includes('Stop saving'));
});

test('the Plan names each new thing in a few words, and the Shop tells who brings it and why', () => {
  const matka = THINGS.find((t) => t.id === 'matka')!;
  const second = { ...newGame(1, 0), day: 2, cash: 2000 } as Game;
  const plan = panelHtml({ ...view(second, 'stall'), tab: 'today' });
  assert.ok(plan.includes(`New: ${matka.name}`));
  // the Plan says what it does in a few words; who brings it is told in the Shop
  assert.ok(plan.includes('A free drink of water, so people wait longer in the line.') && !plan.includes(matka.bringer));
  assert.ok(panelHtml(view(second, 'comfort')).includes(matka.bringer));

  const slate = THINGS.find((t) => t.id === 'slate')!;
  const first = panelHtml({ ...view(newGame(1, 0), 'stall'), tab: 'today' });
  assert.ok(first.includes(`For your stall: ${slate.name}`));
  assert.ok(panelHtml(view(newGame(1, 0), 'stall')).includes(slate.bringer));

  const radio = THINGS.find((t) => t.id === 'radio')!;
  const shop = { ...newGame(5, 0), day: 20, steps: [4, 7], cash: 5000 } as Game;
  assert.ok(panelHtml(view(shop, 'comfort')).includes(radio.bringer));

  const meter = THINGS.find((t) => t.id === 'meter')!;
  const big = { ...newGame(2, 0), day: 40, since: [10, 20], steps: [4, 7, 10], things: ['pakka'], cash: 2500 } as Game;
  const building = panelHtml(view(big, 'building'));
  assert.ok(building.includes(meter.bringer));

  const next = THINGS.find((t) => t.id === 'bashir2')!;
  const helpers = { ...newGame(4, 0), day: 50, since: [30], things: ['bashir'] } as Game;
  assert.ok(panelHtml(view(helpers, 'helpers')).includes(next.bringer));
});
