// Mir: "also what about credit ledger?"
import assert from 'node:assert/strict';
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
const nasreenOwes = (owes: number) => ({ n: 5, beat: 3, at: 2, kind: 'yes' as const, gone: 0, owes, glad: 0, sulk: 0, log: '', asked: 0 });
const round = (owe: number) => ({
  n: 0, at: 0, gifts: [],
  on: { size: 1000, order: ['me', 'amma', 'darzi', 'hajjam', 'painter', 'master', 'shabana', 'latif'], day: 0, in: 0, owe, got: 0 },
}) as Game['kam'];

test('a new stall owes nothing and is owed nothing, and shows no khata row', () => {
  const g = newGame(1, 0);
  assert.deepEqual(khata(g), { due: [], owed: [], theyOwe: 0, youOwe: 0 });
  assert.ok(!panelHtml(view(g)).includes('Udhaar khata'));
});

test('truck drivers are dated in days, and whether one will pay is never read', () => {
  const g = newGame(1, 0);
  g.day = 5;
  g.debts = [{ day: 5, rupees: 150, pays: true }, { day: 8, rupees: 200, pays: false }];
  const a = khata(g);
  assert.deepEqual(a.due, [{ name: 'Truck driver', rupees: 150, days: 0 }, { name: 'Truck driver', rupees: 200, days: 3 }]);
  assert.equal(a.theyOwe, 350);
  assert.deepEqual(a.due.map((e) => dayWords(e.days!)), ['today', 'in 3 days']);
  const trap: Debt = { day: 7, rupees: 90, pays: false };
  Object.defineProperty(trap, 'pays', { get() { throw new Error('pays was read'); } });
  assert.equal(khata({ ...g, debts: [trap] }).theyOwe, 90);
});

test('bazaar shops with money owed are listed by name and due on payday', () => {
  const g = newGame(2, 0);
  g.day = 3; // Wednesday: Jumerat is tomorrow
  g.bazaar = { darzi: account(270), hajjam: account(0), adda: account(90) };
  assert.deepEqual(khata(g).due.map((e) => [e.name, e.rupees, e.days]), [['Rafiq Darzi', 270, daysToPayday(3)], ['Bus adda', 90, daysToPayday(3)]]);
  assert.equal(dayWords(khata(g).due[0].days!), 'tomorrow');
  g.day = 4;
  assert.equal(dayWords(khata(g).due[0].days!), 'today');
});

test('a helper paying back an advance is listed only while working here', () => {
  const g = newGame(3, 0);
  g.things = ['nasreen'];
  g.crew = { hands: { nasreen: nasreenOwes(2400), bashir: nasreenOwes(500) }, told: 0, next: 999, turn: 0 };
  const { due } = khata(g);
  assert.deepEqual(due.map((e) => [e.name, e.rupees, e.days]), [['Nasreen Apa', 2400, undefined]]);
  assert.match(due[0].how!, /each night’s wage/);
});

test('the shopkeeper and an unpaid kameti evening are on the stall’s side', () => {
  const g = newGame(4, 0);
  g.owed = 400;
  g.lent = 100;
  assert.deepEqual(khata(g).owed.map((e) => [e.name, e.rupees]), [['The shopkeeper', 500]]);
  assert.match(khata(g).owed[0].how!, /takings/);
  g.owed = g.lent = 0;
  g.kam = round(300);
  assert.equal(khata(g).youOwe, 300);
  assert.match(khata(g).owed[0].how!, /your share/);
});

test('the Plan screen has one khata row with both totals, and the page lists each debt', () => {
  const g = newGame(6, 0);
  g.day = 3;
  g.debts = [{ day: 5, rupees: 150, pays: true }];
  g.bazaar = { darzi: account(270, true) };
  g.owed = 120;
  const plan = panelHtml(view(g));
  assert.equal(plan.split('Udhaar khata').length, 2);
  assert.ok(plan.includes('Owed to you Rs 420 · You owe Rs 120') && plan.includes('data-do="khata"'));
  const html = panelHtml(view(g, true));
  for (const words of ['<h3>Owed to you</h3>', '<h3>You owe</h3>', 'Truck driver', 'in 2 days', 'Rs 150', 'Rafiq Darzi', 'tomorrow', 'Rs 270', 'The shopkeeper', 'data-do="closekhata"']) assert.ok(html.includes(words), words);
});

test('two drivers due the same day each get their own line, paid or not', () => {
  const g: Game = { ...newGame(1, 0), settings: { recipe: [3, 4, 3], price: PRICE.start }, day: 5 };
  g.debts = [{ day: 5, rupees: 175, pays: true }, { day: 5, rupees: 260, pays: false }];
  topUp(g, likelyCups(g));
  assert.ok(open(g));
  while (g.phase === 'open') run(g, 10);
  const lines = (g.report!.deeds ?? []).filter((l) => l.text.startsWith('The truck driver'));
  assert.deepEqual(lines, [{ text: 'The truck driver came back and paid', rupees: 175 }, { text: 'The truck driver never paid his Rs 260' }]);
  assert.equal(g.report!.repaid, 175);
  assert.deepEqual(g.debts, []);
});
