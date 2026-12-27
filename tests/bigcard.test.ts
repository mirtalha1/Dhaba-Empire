import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THINGS } from '../src/content/economy.ts';
import { newGame, type Game } from '../src/rules/game.ts';
import { BIG_IDS, bigOf, savingShare } from '../src/rules/shop.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, shop: View['shop']): View => ({
  g, tab: 'grow', shop, aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});
const rupees = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;
const bigStall = (): Game => ({ ...newGame(2, 0), day: 40, since: [10, 20], things: ['pakka'], cash: 2500 });
const count = (html: string, text: string): number => (html.match(new RegExp(text, 'g')) ?? []).length;

test('the three big purchases take their chapter from the game data and list what they add', () => {
  assert.deepEqual([...BIG_IDS], ['meter', 'tandoor', 'hall']);
  for (const id of BIG_IDS) {
    const thing = THINGS.find((t) => t.id === id);
    assert.ok(thing && 'ch' in thing, id);
    const big = bigOf(id);
    assert.ok(big, id);
    assert.equal(big.chapter, thing.ch);
    assert.ok(big.adds.length >= 3);
  }
  assert.equal(bigOf('radio'), null);
});

test('on sale and not owned, a big purchase is a larger card at the top of its group and appears once', () => {
  const g = bigStall(), building = panelHtml(view(g, 'building'));
  assert.ok(building.includes('<canvas data-ware="meter"'));
  assert.ok(building.includes('The big one of chapter 2'));
  assert.ok(building.includes('An electricity meter'));
  for (const line of bigOf('meter')!.adds) assert.ok(building.includes(line), line);
  assert.equal(count(building, 'data-ware="meter"'), 1);
  assert.equal(count(building, 'data-thing="meter"'), 0);
  assert.ok(building.includes('data-save="meter"'));
  assert.equal(savingShare(g, 10000), 25);
  assert.ok(building.includes(`You have 25% of ${rupees(10000)}`));
  assert.ok(building.includes('width:25%'));
  assert.ok(building.includes('See it'));
  assert.ok(building.indexOf('The big one of chapter 2') < building.indexOf('data-ware="chhappar"'));
  assert.ok(building.includes('The big one of chapter 3'));
  assert.ok(building.includes('A family hall upstairs'));

  const kitchen = panelHtml(view(g, 'kitchen'));
  assert.ok(kitchen.includes('The big one of chapter 2'));
  assert.ok(kitchen.includes('A clay tandoor'));
  assert.ok(kitchen.includes('data-save="tandoor"'));
});

test('the big card uses the same Buy button as other cards once the money is there', () => {
  const g = bigStall();
  g.cash = 12000;
  const html = panelHtml(view(g, 'building'));
  assert.ok(html.includes('data-thing="meter"'));
  assert.ok(html.includes('aria-label="Buy An electricity meter for Rs 10000"'));
  assert.ok(html.includes('data-save="hall"'));
});

test('an owned big purchase goes back to the ordinary list', () => {
  const g = bigStall();
  g.things = ['pakka', 'meter'];
  const html = panelHtml(view(g, 'building'));
  assert.equal(count(html, 'data-ware="meter"'), 1);
  assert.ok(html.includes('class="ware yours"'));
  assert.equal(count(html, 'The big one of chapter 2'), 0);
  assert.ok(html.includes(rupees(40000)));
  assert.equal(count(html, 'The big one of chapter 3'), 1);
});
