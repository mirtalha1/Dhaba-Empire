import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PRICE } from '../src/content/economy.ts';
import type { Debt } from '../src/rules/visits.ts';
import { daysToPayday } from '../src/rules/week.ts';
import { dayWords, khata } from '../src/rules/khata.ts';
import { likelyCups, newGame, open, run, topUp, type Game } from '../src/rules/game.ts';
import { panelHtml, type View } from '../src/screens/panel.ts';

const view = (g: Game, khataOpen = false): View => ({
  g, tab: 'today', plan: 'recipe', shop: 'stall', aisle: 'chai', trying: null, reading: false, changing: false,
  closing: false, erasing: false, person: null, khata: khataOpen, said: null, looking: false, moving: null,
  visiting: false, hurry: false, earned: null,
});
const account = (owed: number, on = false) => ({ on, fresh: false, more: 0, good: 0, bad: 0, owed, cups: 0, back: 0 });
const stall = (seed = 1): Game => ({ ...newGame(seed, 0), settings: { recipe: [3, 4, 3], price: PRICE.start } });
const play = (g: Game) => { topUp(g, likelyCups(g)); assert.ok(open(g)); while (g.phase === 'open') run(g, 10); };
const nasreenOwes = (owes: number) => ({ n: 5, beat: 3, at: 2, kind: 'yes' as const, gone: 0, owes, glad: 0, sulk: 0, log: '', asked: 0 });

test('a new stall owes nothing and is owed nothing, and shows no khata row', () => {
  const g = newGame(1, 0);
  assert.deepEqual(khata(g), { due: [], owed: [], theyOwe: 0, youOwe: 0 });
  assert.ok(!panelHtml(view(g)).includes('Udhaar khata'));
});

test('truck drivers are named Truck driver, dated in days, and their pays is never read', () => {
  const g = newGame(1, 0);
  g.day = 5;
  g.debts = [{ day: 5, rupees: 150, pays: true }, { day: 8, rupees: 200, pays: false }];
  const a = khata(g);
  assert.deepEqual(a.due, [
    { name: 'Truck driver', rupees: 150, days: 0 },
    { name: 'Truck driver', rupees: 200, days: 3 },
  ]);
  assert.equal(a.theyOwe, 350);
  assert.equal(dayWords(a.due[0].days!), 'today');
  assert.equal(dayWords(a.due[1].days!), 'in 3 days');
  const flipped = { ...g, debts: [{ day: 5, rupees: 150, pays: false }, { day: 8, rupees: 200, pays: true }] };
  assert.deepEqual(khata(flipped), a);
  const trap: Debt = { day: 7, rupees: 90, pays: false };
  Object.defineProperty(trap, 'pays', { get() { throw new Error('pays was read'); } });
  assert.equal(khata({ ...g, debts: [trap] }).theyOwe, 90);
});

test('bazaar shops with money owed are listed by name and due on payday', () => {
  const g = newGame(2, 0);
  g.day = 3; // Wednesday: Jumerat is tomorrow
  g.bazaar = { darzi: account(270), hajjam: account(0), adda: account(90) };
  const k = khata(g);
  assert.deepEqual(k.due.map((e) => [e.name, e.rupees, e.days]), [
    ['Rafiq Darzi', 270, daysToPayday(3)],
    ['Bus adda', 90, daysToPayday(3)],
  ]);
  assert.equal(dayWords(k.due[0].days!), 'tomorrow');
  assert.equal(k.theyOwe, 360);
  g.day = 4; // Thursday: paid tonight
  assert.equal(dayWords(khata(g).due[0].days!), 'today');
});

test('a helper paying back an advance is listed by name, with how it comes back', () => {
  const g = newGame(3, 0);
  g.things = ['nasreen'];
  g.crew = {
    hands: {
      nasreen: nasreenOwes(2400),
      bashir: nasreenOwes(500),
    },
    told: 0, next: 999, turn: 0,
  };
  const k = khata(g);
  assert.equal(k.due.length, 1, 'only the helper who works here');
  assert.equal(k.due[0].name, 'Nasreen Apa');
  assert.equal(k.due[0].rupees, 2400);
  assert.equal(k.due[0].days, undefined);
  assert.match(k.due[0].how!, /wage/);
  assert.match(k.due[0].how!, /night/);
  assert.equal(k.theyOwe, 2400);
});

test('the shopkeeper and an unpaid kameti evening are on the stall’s side', () => {
  const g = newGame(4, 0);
  g.owed = 400;
  g.lent = 100;
  const shop = khata(g);
  assert.equal(shop.owed.length, 1);
  assert.equal(shop.owed[0].name, 'The shopkeeper');
  assert.equal(shop.owed[0].rupees, 500);
  assert.equal(shop.owed[0].days, undefined);
  assert.match(shop.owed[0].how!, /takings/);
  assert.equal(shop.youOwe, 500);
  assert.equal(shop.theyOwe, 0);

  g.owed = 0;
  g.lent = 0;
  assert.equal(khata(g).owed.length, 0);

  g.kam = {
    n: 0, at: 0, gifts: [],
    on: { size: 1000, order: ['me', 'amma', 'darzi', 'hajjam', 'painter', 'master', 'shabana', 'latif'], day: 0, in: 0, owe: 300, got: 0 },
  };
  const k = khata(g);
  assert.equal(k.owed.length, 1);
  assert.match(k.owed[0].name, /kameti/);
  assert.equal(k.owed[0].rupees, 300);
  assert.equal(k.owed[0].days, undefined);
  assert.match(k.owed[0].how!, /your share/);
  assert.equal(k.youOwe, 300);
});

test('the Plan screen has one Udhaar khata row with both totals, below the plan tabs', () => {
  const g = newGame(5, 0);
  assert.ok(!panelHtml(view(g)).includes('Udhaar khata'));
  g.day = 5;
  g.debts = [{ day: 6, rupees: 150, pays: true }];
  g.owed = 100;
  g.lent = 20;
  const html = panelHtml(view(g));
  assert.equal((html.match(/Udhaar khata/g) ?? []).length, 1);
  assert.ok(html.includes('Owed to you Rs 150'));
  assert.ok(html.includes('You owe Rs 120'));
  assert.ok(html.includes('data-do="khata"'));
  assert.ok(html.indexOf('data-do="plan.recipe"') < html.indexOf('Udhaar khata'));
});

test('the khata page has two headings, plain due words, how the rest are paid, and a close button', () => {
  const g = newGame(6, 0);
  g.day = 3; // Wednesday, bazaar pays tomorrow
  g.debts = [{ day: 5, rupees: 150, pays: true }];
  g.bazaar = { darzi: account(270, true) };
  g.things = ['nasreen'];
  g.crew = { hands: { nasreen: nasreenOwes(400) }, told: 0, next: 999, turn: 0 };
  g.owed = 100;
  g.lent = 20;
  g.kam = {
    n: 0, at: 0, gifts: [],
    on: { size: 1000, order: ['me', 'amma', 'darzi', 'hajjam', 'painter', 'master', 'shabana', 'latif'], day: 0, in: 0, owe: 300, got: 0 },
  };
  const html = panelHtml(view(g, true));
  assert.ok(html.includes('<h2>Udhaar khata</h2>'));
  assert.ok(html.includes('<h3>Owed to you</h3>'));
  assert.ok(html.includes('<h3>You owe</h3>'));
  assert.ok(html.includes('Truck driver') && html.includes('in 2 days') && html.includes('Rs 150'));
  assert.ok(html.includes('Rafiq Darzi') && html.includes('tomorrow') && html.includes('Rs 270'));
  assert.ok(html.includes('Nasreen Apa') && html.includes('Rs 400') && /wage/.test(html));
  assert.ok(html.includes('The shopkeeper') && html.includes('Rs 120') && /takings/.test(html));
  assert.ok(/kameti/.test(html) && html.includes('Rs 300') && /your share/.test(html));
  assert.ok(html.includes('data-do="closekhata"'));
  const other = panelHtml(view({ ...g, debts: [{ day: 5, rupees: 150, pays: false }] }, true));
  assert.equal(html, other, 'the page does not depend on whether he will pay');
});

test('the khata page opens and closes through the same guarded actions as the other pages', () => {
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /else if \(act === 'khata'\) khataOpen = true;/);
  assert.match(main, /else if \(act === 'closekhata'\) khataOpen = false;/);
  assert.match(main, /'page', 'closepage', 'khata', 'closekhata'/);
  assert.match(main, /khata: khataOpen/);
});

test('a driver who pays is named with his amount on the result page', () => {
  const g = stall();
  g.day = 5;
  g.debts = [{ day: 5, rupees: 175, pays: true }];
  play(g);
  const choices = g.report!.choices ?? [];
  assert.ok(choices.includes('The truck driver came back and paid his Rs 175.'));
  assert.ok(panelHtml(view(g)).includes('The truck driver came back and paid his Rs 175.'));
  assert.equal(g.report!.repaid, 175);
  assert.deepEqual(g.debts, []);
});

test('two drivers due the same day each get their own line, paid or not, with name and amount', () => {
  const g = stall();
  g.day = 5;
  g.debts = [{ day: 5, rupees: 175, pays: true }, { day: 5, rupees: 260, pays: false }];
  play(g);
  const choices = g.report!.choices ?? [];
  assert.equal(choices.filter((l) => l.includes('The truck driver came back and paid his Rs 175.')).length, 1);
  assert.equal(choices.filter((l) => l.includes('The truck driver you trusted did not come back with your Rs 260.')).length, 1);
  assert.equal(choices.filter((l) => l.includes('truck driver')).length, 2);
  assert.equal(g.report!.repaid, 175);
});
