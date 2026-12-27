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
  const g: Game = { ...newGame(3, 0), day: 8, cash: 150, pot: { in: 130, part: 0.5 } };
  saveFor(g, 'radio');
  const html = panelHtml(view(g, 'comfort'));
  assert.ok(html.includes('Save up'));
  assert.ok(html.includes('Saving 40%'), 'saving for radio with Rs 280 of Rs 700 in hand is 40%');
  g.cash = 500;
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

test('a helper with nothing owned shows what it does, without Next level or the price in words', () => {
  const g: Game = { ...newGame(4, 0), day: 50, since: [30] };
  const html = panelHtml(view(g, 'helpers'));
  const first = THINGS.find((t) => t.id === 'bashir')!;
  assert.ok(html.includes(`<small>${first.does}</small>`));
  assert.ok(!html.includes('Next level:'));
  assert.ok(!html.includes('You have:'));
  assert.ok(!html.includes(`· ${rupees(priceOfThing(g, 'bashir'))}`));
});

test('open, the to-go words count the takings the same way the saving bar does', () => {
  const g: Game = { ...newGame(3, 0), day: 8, cash: 100, pot: { in: 0, part: 0 } };
  saveFor(g, 'radio');
  assert.ok(open(g));
  g.morning!.tally.took = 300;
  g.morning!.tally.tips = 50;
  const html = panelHtml(view(g, 'comfort'));
  assert.ok(html.includes(`Rs 250 to go`));
  assert.ok(html.includes('Saving 64%'));
  assert.ok(html.includes('Rs 250 more needed'), 'the card counts the takings in the box too');
});

test('open, a level card’s more-needed words also count the takings', () => {
  const g: Game = { ...newGame(4, 0), day: 50, since: [30], things: ['bashir'], cash: 100 };
  const price = priceOfThing(g, 'bashir2');
  assert.ok(open(g));
  g.morning!.tally.took = 300;
  g.morning!.tally.tips = 50;
  const html = panelHtml(view(g, 'helpers'));
  assert.ok(html.includes(`${rupees(price - 450)} more needed`));
  assert.ok(!html.includes(`${rupees(price - 100)} more needed`), 'the old count without the takings is gone');
});

test('the shop shows what can be bought first, locked ones next and owned ones last', () => {
  const g: Game = { ...newGame(5, 0), day: 20, cash: 5000, things: ['matka'] };
  const html = panelHtml(view(g, 'comfort'));
  const at = (text: string): number => {
    const i = html.indexOf(text);
    assert.ok(i >= 0, `missing ${text}`);
    return i;
  };
  assert.ok(at('Radio') < at('On sale from day 21'));
  assert.ok(at('On sale from day 21') < at('Matka of cool water'));
});
