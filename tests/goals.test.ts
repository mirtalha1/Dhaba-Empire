import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHAPTERS } from '../src/content/chapters.ts';
import { THINGS } from '../src/content/economy.ts';
import { canAdvance, goals, newGame, open, run, type Game } from '../src/rules/game.ts';
import { goalFor, goalMet, goalSoFar, goalText, watchGoal } from '../src/rules/goals.ts';
import type { Morning } from '../src/rules/morning.ts';
import { actHtml, panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, tab: View['tab'] = 'goal'): View => ({
  g, tab, shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false, closing: false,
  erasing: false, person: null, said: null, looking: false, moving: null, visiting: false, hurry: false, earned: null,
});

test('each chapter goal shows have of need, capped when met, with a hint only where it helps', () => {
  const g = newGame(1, 0);
  const page = panelHtml(view(g));
  assert.ok(page.includes('Chapter 1 · Naya khokha'));
  for (const x of goals(g).filter((x) => x.how)) assert.ok(page.includes(`<small class="soft how">${x.how}</small>`), x.name);
  assert.ok(!page.includes('Sell more cups at the stall.'));
  assert.ok(page.includes('0 of 1,200'));
  assert.ok(page.includes('0 of 2.4'));
  assert.ok(page.includes('0 of 18'));
  g.served = 1300;
  g.stars = 2.6;
  g.things = THINGS.map((t) => t.id);
  const done = panelHtml(view(g));
  assert.ok(done.includes('1,200 of 1,200 <span class="tick" aria-label="Done">✓</span>'));
  assert.ok(done.includes('2.4 of 2.4 <span class="tick" aria-label="Done">✓</span>'));
  assert.ok(done.includes('18 of 18 <span class="tick" aria-label="Done">✓</span>'));
  assert.ok(!done.includes('1,300 of 1,200'));
  assert.ok(!done.includes('2.6 of 2.4'));
  assert.ok(!done.includes('66 of 18'));
  assert.ok(!done.includes('Serve a cup people like'), 'no hint under a finished goal');
  assert.ok(!done.includes('Buy in the Shop. Decorations do not count.'), 'no hint under a finished goal');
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
  const at = { likely: 200, rusk: 0.2, evening: false, serve: 200, giveUps: 20 };
  assert.deepEqual(goalFor(1, 4, at), { kind: 'line', target: 28, reward: 60 });
  // with a crowd that is bound to leave, it is a number of cups instead
  assert.equal(goalFor(1, 4, { ...at, giveUps: 70 }).kind, 'cups');
  assert.deepEqual(goalFor(1, 6, at), { kind: 'early', target: 24, reward: 70 });
  assert.equal(goalText({ kind: 'early', target: 24, reward: 70 }), 'Sell 24 cups before 9 am');
  assert.equal(goalText({ kind: 'line', target: 1, reward: 50 }), 'At most 1 person leaves the line');
  assert.equal(goalText({ kind: 'line', target: 4, reward: 50 }), 'At most 4 people leave the line');
  assert.equal(goalText({ kind: 'stock', target: 0, reward: 50 }), 'Don’t run out of anything you sell');
  const make = (sold: number, time: number): Morning => ({ time, seconds: 300, from: 6, until: 19, goal: { kind: 'early', target: 5, reward: 50 }, tally: { sold } }) as unknown as Morning;
  const failed = make(4, 100);
  watchGoal(failed);
  assert.equal(goalMet(failed), false, 'short of the target at nine is missed');
  assert.equal(goalSoFar(failed), 'missed');
  assert.equal(goalSoFar(make(3, 10)), '3 of 5 so far');
  assert.equal(goalSoFar(make(6, 10)), 'done', 'never more than was asked for, as in 6 of 5');
  const met = make(6, 100);
  watchGoal(met);
  assert.equal(goalMet(met), true, 'reaching the target by nine is done');
});

test('the Goal tab says what arrives next, and how far along it is', () => {
  const html = panelHtml(view(newGame(1, 0)));
  assert.ok(html.includes('<h3>Next to arrive</h3>'));
  assert.ok(html.includes('Jar of cake rusk and other new things come after 60 more cups sold and 3 more days.'));
  assert.match(html, /<div class="bar"><i style="width:0%"><\/i><\/div>/);
});

test('the Goal tab puts the ready chapter action in the fixed bar and folds the records under More', () => {
  const fresh = panelHtml(view(newGame(1, 0)));
  assert.ok(fresh.indexOf('Next to arrive') < fresh.indexOf('<details class="more" '), 'the next arrival comes before the records');
  assert.equal(actHtml(view(newGame(1, 0))), '', 'no chapter action is shown before one is ready');

  const g = { ...newGame(3, 0), served: 1200, stars: 2.4, things: THINGS.slice(0, 18).map((t) => t.id) };
  assert.ok(canAdvance(g));
  assert.match(actHtml(view(g)), /<button class="go" data-do="advance">Make it a pakka dhaba<\/button>/);
  const page = panelHtml(view(g));
  assert.ok(!page.includes('data-do="advance"'), 'the chapter action is not buried in the card');
  assert.ok(page.includes('Chapter 1 is finished.'));
  assert.ok(page.includes('<details class="more" '));
  assert.ok(!page.includes('<details class="more" open'), 'the records start folded');
  for (const text of ['Raunaq (the look)', 'Recipe notebook', 'Jantri · the week ahead']) assert.ok(page.includes(text), `${text} is still on Goal`);
});

test('the fixed Goal action pays the next Lahore part, and the card says what is missing first', () => {
  const g = { ...newGame(4, 0), day: 70, cash: 300000, stars: 4.2, served: 7000, since: [25, 45], things: THINGS.map((t) => t.id) };
  assert.match(actHtml(view(g)), /<button class="go" data-do="part">Pay Bayana · Rs 30,000<\/button>/);
  const short = { ...g, cash: 5000 };
  assert.equal(actHtml(view(short)), '');
  assert.ok(panelHtml(view(short)).includes('Needs Rs 30,000; Rs 25,000 more in the box.'));
  assert.match(actHtml(view({ ...g, paid: 4 })), /<button class="go" data-do="moving">Move to Lahore<\/button>/);
});

test('the Shop says when the next new thing arrives, by cups sold and by chapter', () => {
  assert.ok(panelHtml(view(newGame(1, 0), 'grow')).includes('Jar of cake rusk and other new things come after 60 more cups sold and 3 more days.'));
  const g = { ...newGame(3, 0), day: 40, steps: [4, 7, 10, 13], things: THINGS.filter((t) => !('ch' in t)).map((t) => t.id) };
  assert.ok(panelHtml(view(g, 'grow')).includes('More for the stall comes with Pakka dhaba.'));
});
