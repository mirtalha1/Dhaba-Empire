import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHAPTERS } from '../src/content/chapters.ts';
import { THINGS } from '../src/content/economy.ts';
import { goals, newGame, open, run, type Game } from '../src/rules/game.ts';
import { goalFor, goalMet, goalSoFar, goalText, watchGoal } from '../src/rules/goals.ts';
import type { Morning } from '../src/rules/morning.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, tab: View['tab'] = 'goal'): View => ({
  g, tab, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

test('each chapter goal shows have of need, and how to move it only while short', () => {
  const g = newGame(1, 0);
  const html = panelHtml(view(g));
  assert.ok(html.includes('Chapter 1 · Naya khokha'));
  for (const x of goals(g)) assert.ok(html.includes(`<small class="soft how">${x.how}</small>`), x.name);
  g.served = 2000;
  assert.ok(!panelHtml(view(g)).includes('Sell more cups at the stall.'));
});

test('the road to Lahore keeps its chapter number and name', () => {
  const g = { ...newGame(1, 0), day: 50, since: [10, 20] };
  const html = panelHtml(view(g));
  assert.ok(html.includes('Chapter 3 · Mashhoor dhaba'));
  assert.ok(html.includes('The road to Lahore.'));
});

test('the end of the day shows the chapter rows, and says when the chapter is finished', () => {
  const g = newGame(2, 0);
  g.served = 1200;
  g.stars = 3;
  g.things = THINGS.slice(0, 18).map((t) => t.id);
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  const html = panelHtml(view(g, 'today'));
  assert.ok(html.includes('class="note climb'));
  assert.ok(html.includes('Chapter 1 is finished.'));
  assert.ok(html.includes(`Next is Chapter 2 · ${CHAPTERS[1].name}.`));
});

test('the line goal allows for expected give-ups, and early asks for cups before nine', () => {
  const at = { likely: 200, rusk: 0.2, evening: false, serve: 200, giveUps: 70 };
  assert.deepEqual(goalFor(1, 4, at), { kind: 'line', target: 70, reward: 60 });
  assert.deepEqual(goalFor(1, 6, at), { kind: 'early', target: 24, reward: 70 });
  assert.equal(goalText({ kind: 'early', target: 24, reward: 70 }), 'Sell 24 cups before 9 am');
  assert.equal(goalText({ kind: 'line', target: 1, reward: 50 }), 'At most 1 person leaves the line');
  assert.equal(goalText({ kind: 'line', target: 4, reward: 50 }), 'At most 4 people leave the line');
  assert.equal(goalText({ kind: 'stock', target: 0, reward: 50 }), 'Don’t run out of anything you sell');
  const make = (sold: number, time: number): Morning => ({ time, seconds: 300, from: 6, until: 19, goal: { kind: 'early', target: 5, reward: 50 }, tally: { sold } }) as unknown as Morning;
  const failed = make(4, 100);
  watchGoal(failed);
  assert.equal(goalMet(failed), false, 'short of the target at nine is missed');
  assert.equal(goalSoFar(failed), 'not met today');
  const met = make(6, 100);
  watchGoal(met);
  assert.equal(goalMet(met), true, 'reaching the target by nine is done');
});

test('the Goal tab says what arrives next, and how far along it is', () => {
  const html = panelHtml(view(newGame(1, 0)));
  assert.ok(html.includes('<h3>Next to arrive</h3>'));
  assert.ok(html.includes('Jar of cake rusk and other new things.'));
  assert.ok(html.includes('60 more cups sold and 3 more days'));
  assert.match(html, /<div class="bar"><i style="width:0%"><\/i><\/div>/);
});

test('the Shop says when the next new thing arrives, by cups sold and by chapter', () => {
  assert.ok(panelHtml(view(newGame(1, 0), 'grow')).includes('Jar of cake rusk and other new things come after 60 more cups sold and 3 more days.'));
  const g = { ...newGame(3, 0), day: 40, steps: [4, 7, 10, 13], things: THINGS.filter((t) => !('ch' in t)).map((t) => t.id) };
  assert.ok(panelHtml(view(g, 'grow')).includes('More for the stall comes with Pakka dhaba.'));
});
