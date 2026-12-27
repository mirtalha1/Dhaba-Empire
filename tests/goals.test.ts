import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHAPTERS } from '../src/content/chapters.ts';
import { PARTS_OF_LAHORE } from '../src/content/cities.ts';
import { THINGS } from '../src/content/economy.ts';
import { advanceChapter, canAdvance, goals, newGame, open, run, type Game } from '../src/rules/game.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, tab: View['tab'] = 'goal'): View => ({
  g, tab, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});
const fmt = (n: number): string => (Math.floor(n * 10) / 10).toLocaleString('en-PK');
const rupees = (n: number): string => `Rs ${n.toLocaleString('en-PK')}`;

test('the Goal tab shows the chapter, each goal row with have of need and a bar, and a how line while not done', () => {
  const g = newGame(1, 0);
  const html = panelHtml(view(g));
  assert.ok(html.includes('Chapter 1 · Naya khokha'));
  assert.ok(html.includes('One kettle and a table by the GT Road.'));
  for (const x of goals(g)) {
    assert.ok(html.includes(`<span>${x.name}</span>`), x.name);
    assert.ok(html.includes(`${fmt(x.have)} of ${fmt(x.need)}`), x.name);
    assert.ok(html.includes(`<small class="soft how">${x.how}</small>`), x.name);
  }
  assert.ok(html.includes('--w:'));
  assert.ok(html.includes('Sell more cups at the stall.'));
  assert.ok(html.includes('Serve a cup people like, and your name grows.'));
  assert.ok(html.includes('Buy more things for the stall in the Shop.'));

  g.served = 2000;
  const after = panelHtml(view(g));
  assert.ok(!after.includes('Sell more cups at the stall.'), 'a done goal has no how line');
  assert.ok(after.includes('Serve a cup people like, and your name grows.'), 'a goal still short keeps its how line');
});

test('a single thing goal shows 0 of 1 and says to buy it in the Shop', () => {
  const g = newGame(1, 0);
  g.day = 10;
  g.since = [5];
  g.served = 4000;
  g.stars = 4;
  g.things = ['bashir'];
  const html = panelHtml(view(g));
  assert.ok(html.includes('Chapter 2 · Pakka dhaba'));
  assert.ok(html.includes('0 of 1'));
  assert.ok(html.includes('<small class="soft how">Buy it in the Shop when it is on sale.</small>'));
});

test('the road to Lahore still shows its chapter number, name and how to pay each part', () => {
  const g = newGame(1, 0);
  g.day = 50;
  g.since = [10, 20];
  const html = panelHtml(view(g));
  assert.ok(html.includes('Chapter 3 · Mashhoor dhaba'));
  assert.ok(html.includes('The road to Lahore.'));
  assert.ok(html.includes(CHAPTERS[2].begins));
  assert.ok(html.includes(`Pay ${rupees(PARTS_OF_LAHORE[0].cost)} in the Goal tab once you have ${PARTS_OF_LAHORE[0].stars} stars.`));
  assert.ok(html.includes(`Pay the parts in order in the Goal tab; this one needs ${rupees(PARTS_OF_LAHORE[1].cost)} and ${PARTS_OF_LAHORE[1].stars} stars.`));
});

test('the end-of-day page shows the same chapter rows', () => {
  const g = newGame(2, 0);
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  assert.equal(g.phase, 'done');
  const html = panelHtml(view(g, 'today'));
  assert.ok(html.includes('class="note climb'));
  for (const x of goals(g)) {
    assert.ok(html.includes(`<span>${x.name}</span>`), x.name);
    assert.ok(html.includes(`${fmt(x.have)} of ${fmt(x.need)}`), x.name);
  }
  assert.ok(g.served! > 0, 'the day moved the cups row on');
});

test('finishing a chapter says so and names the next chapter and what it opens', () => {
  const g = newGame(1, 0);
  assert.ok(!panelHtml(view(g)).includes('is finished'));
  g.served = 1200;
  g.stars = 2.4;
  g.things = THINGS.slice(0, 18).map((t) => t.id);
  assert.ok(canAdvance(g));
  const first = panelHtml(view(g));
  assert.ok(first.includes('Chapter 1 is finished.'));
  assert.ok(first.includes('Next is Chapter 2 · Pakka dhaba.'));
  assert.ok(first.includes(CHAPTERS[1].begins));
  assert.ok(advanceChapter(g));

  g.served = 4000;
  g.stars = 4;
  g.things.push('bashir', 'guddu');
  assert.ok(canAdvance(g));
  const second = panelHtml(view(g));
  assert.ok(second.includes('Chapter 2 is finished.'));
  assert.ok(second.includes('Next is Chapter 3 · Mashhoor dhaba.'));
  assert.ok(second.includes(CHAPTERS[2].begins));
});

test('the Shop says when the next new thing arrives, by day or by its real condition', () => {
  const first = newGame(1, 0);
  const shop = panelHtml(view(first, 'grow'));
  assert.ok(shop.includes('More comes as your name spreads. Next on day 2.'));

  const g = newGame(3, 0);
  g.day = 40;
  g.things = THINGS.filter((t) => !('ch' in t)).map((t) => t.id);
  const chapter = panelHtml(view(g, 'grow'));
  assert.ok(chapter.includes('More comes as your name spreads. Next: Comes with Pakka dhaba.'));

  const needs = newGame(3, 0);
  needs.day = 40;
  needs.things = THINGS.filter((t) => !('ch' in t) && t.id !== 'charpai' && t.id !== 'tarp').map((t) => t.id);
  const condition = panelHtml(view(needs, 'grow'));
  assert.ok(condition.includes('More comes as your name spreads. Next: Needs a charpai first.'));
});

test('the evening that meets the last goal says the chapter is finished', () => {
  const g = newGame(2, 0);
  g.served = 1200;
  g.stars = 3;
  g.things = THINGS.slice(0, 18).map((t) => t.id);
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  assert.equal(g.phase, 'done');
  assert.ok(panelHtml(view(g, 'today')).includes('Chapter 1 is finished.'));
});